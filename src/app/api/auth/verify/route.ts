import { connection, NextRequest, NextResponse } from "next/server";
import { PublicKey } from "@solana/web3.js";
import nacl from "tweetnacl";
import { getRedis } from "@/lib/redis";
import { createSession } from "@/lib/auth";
import { getDatabase } from "@/lib/database";

export async function POST(request: NextRequest) {
  await connection();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const payload = body as { walletAddress?: unknown; signature?: unknown };
  if (typeof payload.walletAddress !== "string" || typeof payload.signature !== "string") {
    return NextResponse.json({ error: "walletAddress and signature are required" }, { status: 400 });
  }

  let publicKey: PublicKey;
  try {
    publicKey = new PublicKey(payload.walletAddress);
  } catch {
    return NextResponse.json({ error: "Invalid Solana wallet address" }, { status: 400 });
  }

  const nonce = await getRedis().get<string>(`auth:challenge:${payload.walletAddress}`);
  if (!nonce) return NextResponse.json({ error: "Challenge expired. Request a new challenge." }, { status: 401 });

  const message = `Sign in to SniperBot\nWallet: ${payload.walletAddress}\nNonce: ${nonce}\nThis signature proves wallet ownership and does not authorize a transaction.`;
  let signatureBytes: Uint8Array;
  try {
    signatureBytes = Uint8Array.from(Buffer.from(payload.signature, "base64"));
  } catch {
    return NextResponse.json({ error: "Invalid signature encoding" }, { status: 400 });
  }

  const valid = nacl.sign.detached.verify(
    new TextEncoder().encode(message),
    signatureBytes,
    publicKey.toBytes(),
  );
  if (!valid) return NextResponse.json({ error: "Invalid wallet signature" }, { status: 401 });

  await getRedis().del(`auth:challenge:${payload.walletAddress}`);
  await getDatabase()`INSERT INTO users (wallet_address) VALUES (${payload.walletAddress}) ON CONFLICT (wallet_address) DO UPDATE SET updated_at = NOW()`;
  await createSession(payload.walletAddress);

  return NextResponse.json({ authenticated: true, walletAddress: payload.walletAddress });
}
