import { connection, NextResponse } from "next/server";
import { clearSession, getSession } from "@/lib/auth";

export async function GET() {
  await connection();
  const session = await getSession();
  return NextResponse.json({ authenticated: Boolean(session), walletAddress: session?.walletAddress ?? null });
}

export async function DELETE() {
  await connection();
  await clearSession();
  return NextResponse.json({ authenticated: false });
}
