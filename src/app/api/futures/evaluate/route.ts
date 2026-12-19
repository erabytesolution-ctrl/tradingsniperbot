import { connection, NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDatabase } from "@/lib/database";
import { getRedis } from "@/lib/redis";
import { evaluateFuturesRisk, type FuturesSide, type RiskMode } from "@/lib/risk-engine";
import { auditEvent, enforceRequestRateLimit } from "@/lib/execution-safety";

interface EvaluationPayload {
  strategyId?: unknown;
  symbol?: unknown;
  side?: unknown;
  riskMode?: unknown;
  confidence?: unknown;
  leverage?: unknown;
  marginSol?: unknown;
  takeProfitPercent?: unknown;
  stopLossPercent?: unknown;
}

export async function POST(request: NextRequest) {
  await connection();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const executionMode = process.env.FUTURES_EXECUTION_MODE?.toUpperCase() === "TESTNET" ? "TESTNET_APPROVAL_ONLY" : "APPROVAL_ONLY";
  const rateLimit = await enforceRequestRateLimit(session.walletAddress, "evaluate");
  if (!rateLimit.allowed) {
    await auditEvent(session.walletAddress, "risk_evaluation_rate_limited", { reason: rateLimit.reason });
    return NextResponse.json({ error: rateLimit.reason }, { status: 429, headers: rateLimit.retryAfterSeconds ? { "Retry-After": String(rateLimit.retryAfterSeconds) } : undefined });
  }
  const killSwitchEnabled = await getRedis().get<boolean>(`trading:kill-switch:${session.walletAddress}`);
  if (killSwitchEnabled === true) {
    return NextResponse.json({
      decision: {
        approved: false,
        reason: "Emergency kill-switch is enabled",
        effectiveLeverage: 1,
        effectiveMarginSol: 0,
        effectiveTakeProfitPercent: 0,
        effectiveStopLossPercent: 0,
      },
      executionMode: "APPROVAL_ONLY",
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid payload" }, { status: 400 });

  const payload = body as EvaluationPayload;
  if (typeof payload.symbol !== "string" || payload.symbol.trim().length === 0) return NextResponse.json({ error: "Symbol is required" }, { status: 400 });
  if (payload.side !== "LONG" && payload.side !== "SHORT") return NextResponse.json({ error: "Invalid side" }, { status: 400 });
  if (!["Conservative", "Balanced", "Degen"].includes(String(payload.riskMode))) return NextResponse.json({ error: "Invalid risk mode" }, { status: 400 });
  if (typeof payload.confidence !== "number" || typeof payload.leverage !== "number" || typeof payload.marginSol !== "number") return NextResponse.json({ error: "Invalid numeric risk values" }, { status: 400 });
  if (typeof payload.takeProfitPercent !== "number" || typeof payload.stopLossPercent !== "number") return NextResponse.json({ error: "Invalid TP/SL values" }, { status: 400 });

  const decision = evaluateFuturesRisk({
    riskMode: payload.riskMode as RiskMode,
    confidence: payload.confidence,
    leverage: payload.leverage,
    marginSol: payload.marginSol,
    side: payload.side as FuturesSide,
    takeProfitPercent: payload.takeProfitPercent,
    stopLossPercent: payload.stopLossPercent,
  });

  const sql = getDatabase();
  await sql`
    INSERT INTO risk_decisions (
      strategy_id, symbol, side, risk_mode, confidence, leverage, margin_sol, approved, reason
    )
    VALUES (
      ${typeof payload.strategyId === "string" ? payload.strategyId : null},
      ${payload.symbol},
      ${payload.side},
      ${payload.riskMode as string},
      ${payload.confidence},
      ${decision.effectiveLeverage},
      ${decision.effectiveMarginSol},
      ${decision.approved},
      ${decision.reason}
    )
  `;

  await auditEvent(session.walletAddress, "futures_risk_evaluated", {
    symbol: payload.symbol,
    side: payload.side,
    riskMode: payload.riskMode,
    confidence: payload.confidence,
    approved: decision.approved,
  });
  return NextResponse.json({ decision, executionMode });
}
