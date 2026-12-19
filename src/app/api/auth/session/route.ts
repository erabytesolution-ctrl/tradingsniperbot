import { NextResponse } from "next/server";
import { clearSession, getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  return NextResponse.json({ authenticated: Boolean(session), walletAddress: session?.walletAddress ?? null });
}

export async function DELETE() {
  await clearSession();
  return NextResponse.json({ authenticated: false });
}
