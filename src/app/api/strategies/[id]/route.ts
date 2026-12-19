import { connection, NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getDatabase } from "@/lib/database";

interface StrategyUpdate {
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

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  await connection();
  await connection();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const update = body as StrategyUpdate;

  if (update.name !== undefined && (typeof update.name !== "string" || update.name.trim().length < 2)) return NextResponse.json({ error: "Invalid name" }, { status: 400 });
  if (update.market !== undefined && typeof update.market !== "string") return NextResponse.json({ error: "Invalid market" }, { status: 400 });
  if (update.riskMode !== undefined && !["Conservative", "Balanced", "Degen"].includes(String(update.riskMode))) return NextResponse.json({ error: "Invalid risk mode" }, { status: 400 });
  if (update.confidenceThreshold !== undefined && (typeof update.confidenceThreshold !== "number" || update.confidenceThreshold < 0 || update.confidenceThreshold > 100)) return NextResponse.json({ error: "Invalid confidence threshold" }, { status: 400 });
  if (update.leverage !== undefined && (typeof update.leverage !== "number" || update.leverage < 1 || update.leverage > 20)) return NextResponse.json({ error: "Invalid leverage" }, { status: 400 });
  if (update.marginSol !== undefined && (typeof update.marginSol !== "number" || update.marginSol <= 0)) return NextResponse.json({ error: "Invalid margin" }, { status: 400 });
  if (update.takeProfitPercent !== undefined && (typeof update.takeProfitPercent !== "number" || update.takeProfitPercent <= 0)) return NextResponse.json({ error: "Invalid take profit" }, { status: 400 });
  if (update.stopLossPercent !== undefined && (typeof update.stopLossPercent !== "number" || update.stopLossPercent <= 0)) return NextResponse.json({ error: "Invalid stop loss" }, { status: 400 });
  if (update.active !== undefined && typeof update.active !== "boolean") return NextResponse.json({ error: "Invalid active status" }, { status: 400 });

  const sql = getDatabase();
  const rows = await sql`
    UPDATE ai_strategies s
    SET
      name = COALESCE(${typeof update.name === "string" ? update.name : null}, s.name),
      market = COALESCE(${typeof update.market === "string" ? update.market : null}, s.market),
      risk_mode = COALESCE(${typeof update.riskMode === "string" ? update.riskMode : null}, s.risk_mode),
      confidence_threshold = COALESCE(${typeof update.confidenceThreshold === "number" ? update.confidenceThreshold : null}, s.confidence_threshold),
      leverage = COALESCE(${typeof update.leverage === "number" ? update.leverage : null}, s.leverage),
      margin_sol = COALESCE(${typeof update.marginSol === "number" ? update.marginSol : null}, s.margin_sol),
      take_profit_percent = COALESCE(${typeof update.takeProfitPercent === "number" ? update.takeProfitPercent : null}, s.take_profit_percent),
      stop_loss_percent = COALESCE(${typeof update.stopLossPercent === "number" ? update.stopLossPercent : null}, s.stop_loss_percent),
      active = COALESCE(${typeof update.active === "boolean" ? update.active : null}, s.active),
      updated_at = NOW()
    FROM users u
    WHERE s.id = ${id}
      AND s.user_id = u.id
      AND u.wallet_address = ${session.walletAddress}
    RETURNING s.*
  `;
  if (rows.length === 0) return NextResponse.json({ error: "Strategy not found" }, { status: 404 });
  return NextResponse.json({ strategy: rows[0] });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const sql = getDatabase();
  const rows = await sql`
    DELETE FROM ai_strategies s
    USING users u
    WHERE s.id = ${id}
      AND s.user_id = u.id
      AND u.wallet_address = ${session.walletAddress}
    RETURNING s.id
  `;
  if (rows.length === 0) return NextResponse.json({ error: "Strategy not found" }, { status: 404 });
  return NextResponse.json({ deleted: true });
}
