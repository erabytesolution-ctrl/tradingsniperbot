import { connection, NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getRedis } from "@/lib/redis";

export async function GET() {
  await connection();
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const key = `trading:kill-switch:${session.walletAddress}`;
  const enabled = await getRedis().get<boolean>(key);
  return NextResponse.json({ killSwitchEnabled: enabled === true });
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
  const payload = body as { enabled?: unknown };
  if (typeof payload.enabled !== "boolean") return NextResponse.json({ error: "enabled must be boolean" }, { status: 400 });

  const key = `trading:kill-switch:${session.walletAddress}`;
  if (payload.enabled) {
    await getRedis().set(key, true);
  } else {
    await getRedis().del(key);
  }
  return NextResponse.json({ killSwitchEnabled: payload.enabled });
}
