import { connection, NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDatabase } from "@/lib/database";

interface StrategyPayload {
  name?: unknown;
  market?: unknown;
  riskMode?: unknown;
  confidenceThreshold?: unknown;
  leverage?: unknown;
  marginSol?: unknown;
  takeProfitPercent?: unknown;
  stopLossPercent?: unknown;
  active?: unknown;
}

function validateStrategy(body: StrategyPayload): string | null {
  if (typeof body.name !== "string" || body.name.trim().length < 2) return "Name is required";
  if (typeof body.market !== "string") return "Market is required";
  if (!["Conservative", "Balanced", "Degen"].includes(String(body.riskMode))) return "Invalid risk mode";
  if (typeof body.confidenceThreshold !== "number" || body.confidenceThreshold < 0 || body.confidenceThreshold > 100) return "Invalid confidence threshold";
  if (typeof body.leverage !== "number" || body.leverage < 1 || body.leverage > 20) return "Invalid leverage";
  if (typeof body.marginSol !== "number" || body.marginSol <= 0) return "Invalid margin";
  if (typeof body.takeProfitPercent !== "number" || body.takeProfitPercent <= 0) return "Invalid take profit";
  if (typeof body.stopLossPercent !== "number" || body.stopLossPercent <= 0) return "Invalid stop loss";
  if (typeof body.active !== "boolean") return "Active status is required";
  return null;
}

export async function GET() {
  await connection();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sql = getDatabase();
  const strategies = await sql`
    SELECT s.*
    FROM ai_strategies s
    JOIN users u ON u.id = s.user_id
    WHERE u.wallet_address = ${session.walletAddress}
    ORDER BY s.created_at DESC
  `;
  return NextResponse.json({ strategies });
}

export async function POST(request: NextRequest) {
  await connection();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const payload = body as StrategyPayload;
  const validationError = validateStrategy(payload);
  if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });

  const sql = getDatabase();
  const rows = await sql`
    INSERT INTO ai_strategies (
      user_id, name, market, risk_mode, confidence_threshold, leverage,
      margin_sol, take_profit_percent, stop_loss_percent, active
    )
    SELECT id, ${payload.name as string}, ${payload.market as string}, ${payload.riskMode as string},
      ${payload.confidenceThreshold as number}, ${payload.leverage as number},
      ${payload.marginSol as number}, ${payload.takeProfitPercent as number},
      ${payload.stopLossPercent as number}, ${payload.active as boolean}
    FROM users
    WHERE wallet_address = ${session.walletAddress}
    RETURNING *
  `;
  if (rows.length === 0) return NextResponse.json({ error: "User not found" }, { status: 404 });
  return NextResponse.json({ strategy: rows[0] }, { status: 201 });
}
