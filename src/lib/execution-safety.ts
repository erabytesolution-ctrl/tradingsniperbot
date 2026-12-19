import { getRedis } from "@/lib/redis";

export interface SafetyResult {
  allowed: boolean;
  reason: string;
  retryAfterSeconds?: number;
}

function utcDayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function enforceRequestRateLimit(
  walletAddress: string,
  operation: "evaluate" | "position",
): Promise<SafetyResult> {
  const redis = getRedis();
  const windowSeconds = 60;
  const limit = operation === "evaluate" ? 20 : 5;
  const key = `rate:${operation}:${walletAddress}:${Math.floor(Date.now() / 1000 / windowSeconds)}`;
  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, windowSeconds);
  if (count > limit) {
    return {
      allowed: false,
      reason: `Rate limit exceeded for ${operation}`,
      retryAfterSeconds: windowSeconds,
    };
  }
  return { allowed: true, reason: "Within request limit" };
}

export async function enforceDailyExposure(
  walletAddress: string,
  marginSol: number,
): Promise<SafetyResult> {
  const redis = getRedis();
  const limit = Number(process.env.DAILY_MARGIN_LIMIT_SOL ?? "5");
  const key = `exposure:daily:${walletAddress}:${utcDayKey()}`;
  const current = Number(await redis.get<number>(key) ?? 0);
  if (current + marginSol > limit) {
    return {
      allowed: false,
      reason: `Daily margin limit reached (${limit} SOL)`,
    };
  }
  await redis.set(key, current + marginSol, { ex: 172800 });
  return { allowed: true, reason: "Within daily exposure limit" };
}

export async function auditEvent(
  walletAddress: string | null,
  eventType: string,
  payload: Record<string, unknown>,
): Promise<void> {
  const { getDatabase } = await import("@/lib/database");
  const sql = getDatabase();
  if (walletAddress) {
    await sql`
      INSERT INTO audit_events (user_id, event_type, payload)
      SELECT id, ${eventType}, ${JSON.stringify(payload)}::jsonb
      FROM users
      WHERE wallet_address = ${walletAddress}
    `;
  } else {
    await sql`
      INSERT INTO audit_events (event_type, payload)
      VALUES (${eventType}, ${JSON.stringify(payload)}::jsonb)
    `;
  }
}
