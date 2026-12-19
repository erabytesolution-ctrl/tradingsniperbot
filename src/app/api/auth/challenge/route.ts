import { connection, NextRequest, NextResponse } from "next/server";
import { PublicKey } from "@solana/web3.js";
import { getRedis } from "@/lib/redis";

export async function POST(request: NextRequest) {
  await connection();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || typeof (body as { walletAddress?: unknown }).walletAddress !== "string") {
    return NextResponse.json({ error: "walletAddress is required" }, { status: 400 });
  }

  const walletAddress = (body as { walletAddress: string }).walletAddress;
  try {
    new PublicKey(walletAddress);
  } catch {
    return NextResponse.json({ error: "Invalid Solana wallet address" }, { status: 400 });
  }

  const nonce = crypto.randomUUID();
  const message = `Sign in to SniperBot\nWallet: ${walletAddress}\nNonce: ${nonce}\nThis signature proves wallet ownership and does not authorize a transaction.`;
  await getRedis().set(`auth:challenge:${walletAddress}`, nonce, { ex: 300 });
  return NextResponse.json({ nonce, message });
}
