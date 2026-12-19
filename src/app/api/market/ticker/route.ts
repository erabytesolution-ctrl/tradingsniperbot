import { connection, NextRequest, NextResponse } from "next/server";
import { getRedis } from "@/lib/redis";
import type { MarketTicker } from "@/types/data";

function isMarketTicker(value: unknown): value is MarketTicker {
  if (!value || typeof value !== "object") return false;
  const ticker = value as Partial<MarketTicker>;
  return typeof ticker.symbol === "string"
    && typeof ticker.price === "number"
    && typeof ticker.change24h === "number"
    && typeof ticker.updatedAt === "number";
}

export async function GET(request: NextRequest) {
  await connection();
  const symbol = request.nextUrl.searchParams.get("symbol")?.toUpperCase();
  if (!symbol) return NextResponse.json({ error: "symbol query parameter is required" }, { status: 400 });

  try {
    const ticker = await getRedis().get<MarketTicker>(`market:ticker:${symbol}`);
    if (!ticker) return NextResponse.json({ error: "Ticker not found" }, { status: 404 });
    return NextResponse.json(ticker);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Redis unavailable" },
      { status: 503 },
    );
  }
}

export async function POST(request: NextRequest) {
  await connection();
  if (process.env.MARKET_INGEST_SECRET && request.headers.get("x-ingest-secret") !== process.env.MARKET_INGEST_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!process.env.MARKET_INGEST_SECRET) {
    return NextResponse.json({ error: "MARKET_INGEST_SECRET is not configured" }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!isMarketTicker(body)) {
    return NextResponse.json({ error: "Invalid ticker payload" }, { status: 400 });
  }

  try {
    await getRedis().set(`market:ticker:${body.symbol.toUpperCase()}`, body, { ex: 30 });
    return NextResponse.json({ stored: true, symbol: body.symbol.toUpperCase() });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Redis unavailable" },
      { status: 503 },
    );
  }
}
