import { connection, NextResponse } from "next/server";
import { getDatabase } from "@/lib/database";
import { getRedis } from "@/lib/redis";
import type { DataServiceStatus } from "@/types/data";

export async function GET() {
  await connection();
  const statuses: {
    neon: DataServiceStatus;
    redis: DataServiceStatus;
  } = {
    neon: { configured: Boolean(process.env.DATABASE_URL), connected: false },
    redis: {
      configured: Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN),
      connected: false,
    },
  };

  if (statuses.neon.configured) {
    try {
      await getDatabase()`SELECT 1`;
      statuses.neon.connected = true;
    } catch (error) {
      statuses.neon.error = error instanceof Error ? error.message : "Neon connection failed";
    }
  }

  if (statuses.redis.configured) {
    try {
      await getRedis().ping();
      statuses.redis.connected = true;
    } catch (error) {
      statuses.redis.error = error instanceof Error ? error.message : "Redis connection failed";
    }
  }

  const healthy = statuses.neon.connected && statuses.redis.connected;
  return NextResponse.json({ healthy, services: statuses }, { status: healthy ? 200 : 503 });
}
