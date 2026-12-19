import { connection, NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getRedis } from "@/lib/redis";
import { auditEvent, enforceDailyExposure, enforceRequestRateLimit } from "@/lib/execution-safety";
import { getDatabase } from "@/lib/database";

export async function GET() {
  await connection();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const executionMode = process.env.FUTURES_EXECUTION_MODE?.toUpperCase() === "TESTNET" ? "TESTNET_APPROVAL_ONLY" : "APPROVAL_ONLY";
  const rateLimit = await enforceRequestRateLimit(session.walletAddress, "position");
  if (!rateLimit.allowed) {
    await auditEvent(session.walletAddress, "position_request_rate_limited", { reason: rateLimit.reason });
    return NextResponse.json({ error: rateLimit.reason }, { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds ?? 60) } });
  }

  const positions = await getRedis().lrange<Record<string, unknown>>(
    `futures:positions:${session.walletAddress}`,
    0,
    49,
  );
  return NextResponse.json({ positions, executionMode });
}

export async function POST(request: NextRequest) {
  await connection();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const executionMode = process.env.FUTURES_EXECUTION_MODE?.toUpperCase() === "TESTNET" ? "TESTNET_APPROVAL_ONLY" : "APPROVAL_ONLY";
  const killSwitchEnabled = await getRedis().get<boolean>(`trading:kill-switch:${session.walletAddress}`);
  if (killSwitchEnabled === true) {
    return NextResponse.json({ error: "Emergency kill-switch is enabled" }, { status: 423 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const payload = body as {
    symbol?: unknown;
    side?: unknown;
    entryPrice?: unknown;
    marginSol?: unknown;
    leverage?: unknown;
  };
  if (typeof payload.symbol !== "string" || (payload.side !== "LONG" && payload.side !== "SHORT")) {
    return NextResponse.json({ error: "Valid symbol and side are required" }, { status: 400 });
  }
  if (typeof payload.entryPrice !== "number" || typeof payload.marginSol !== "number" || typeof payload.leverage !== "number") {
    return NextResponse.json({ error: "Invalid position values" }, { status: 400 });
  }
  if (payload.marginSol <= 0 || payload.entryPrice <= 0 || payload.leverage < 1 || payload.leverage > 20) {
    return NextResponse.json({ error: "Invalid position risk values" }, { status: 400 });
  }
  const exposure = await enforceDailyExposure(session.walletAddress, payload.marginSol);
  if (!exposure.allowed) {
    await auditEvent(session.walletAddress, "daily_exposure_rejected", { marginSol: payload.marginSol, reason: exposure.reason });
    return NextResponse.json({ error: exposure.reason }, { status: 429 });
  }

  const position = {
    id: crypto.randomUUID(),
    symbol: payload.symbol,
    side: payload.side,
    entryPrice: payload.entryPrice,
    marginSol: payload.marginSol,
    leverage: payload.leverage,
    status: "PENDING_APPROVAL",
    executionMode,
    createdAt: Date.now(),
  };
  if (executionMode !== "TESTNET_APPROVAL_ONLY") {
    await auditEvent(session.walletAddress, "live_execution_blocked", { symbol: position.symbol, reason: "Testnet approval-only safety mode" });
    return NextResponse.json({ error: "Live execution is disabled. Configure TESTNET mode first." }, { status: 403 });
  }
  await getRedis().lpush(`futures:positions:${session.walletAddress}`, position);
  await getRedis().ltrim(`futures:positions:${session.walletAddress}`, 0, 49);
  const sql = getDatabase();
  await sql`
    INSERT INTO futures_approval_requests (
      id, user_id, symbol, side, entry_price, margin_sol, leverage, status, execution_mode
    )
    SELECT
      ${position.id}::uuid,
      u.id,
      ${position.symbol},
      ${position.side},
      ${position.entryPrice},
      ${position.marginSol},
      ${position.leverage},
      'PENDING_APPROVAL',
      ${executionMode}
    FROM users u
    WHERE u.wallet_address = ${session.walletAddress}
  `;
  await auditEvent(session.walletAddress, "pending_position_created", position);
  return NextResponse.json({ position }, { status: 201 });
}
