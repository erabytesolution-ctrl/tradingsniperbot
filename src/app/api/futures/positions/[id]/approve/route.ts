import { connection, NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getRedis } from "@/lib/redis";
import { getDatabase } from "@/lib/database";
import { auditEvent } from "@/lib/execution-safety";
import { testnetExecutionAdapter, type FuturesApprovalRequest } from "@/lib/futures-provider";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  await connection();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (process.env.FUTURES_EXECUTION_MODE?.toUpperCase() !== "TESTNET") {
    return NextResponse.json({ error: "Only testnet approval is enabled" }, { status: 403 });
  }

  const { id } = await context.params;
  const positions = await getRedis().lrange<FuturesApprovalRequest>(
    `futures:positions:${session.walletAddress}`,
    0,
    49,
  );
  const current = positions.find((position) => position.id === id);
  if (!current) return NextResponse.json({ error: "Position not found" }, { status: 404 });
  if (current.status !== "PENDING_APPROVAL") return NextResponse.json({ error: "Position is not pending approval" }, { status: 409 });

  const approved = await testnetExecutionAdapter.approve(current);
  const remaining = positions.filter((position) => position.id !== id);
  await getRedis().del(`futures:positions:${session.walletAddress}`);
  if (remaining.length > 0) await getRedis().lpush(`futures:positions:${session.walletAddress}`, ...remaining.reverse());

  await getRedis().lpush(`futures:positions:${session.walletAddress}`, approved);
  const sql = getDatabase();
  await sql`
    UPDATE futures_approval_requests r
    SET status = 'TESTNET_OPEN', approved_at = NOW()
    FROM users u
    WHERE r.id = ${id}::uuid
      AND r.user_id = u.id
      AND u.wallet_address = ${session.walletAddress}
  `;
  await auditEvent(session.walletAddress, "testnet_position_approved", { id, symbol: approved.symbol, side: approved.side });
  return NextResponse.json({ position: approved });
}
