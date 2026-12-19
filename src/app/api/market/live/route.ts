import { connection, NextResponse } from "next/server";
import { getRedis } from "@/lib/redis";
import { getDatabase } from "@/lib/database";
import type { MarketTicker } from "@/types/data";

interface CoinGeckoResponse {
  solana?: { usd?: number; usd_24h_change?: number };
  "jupiter-exchange-solana"?: { usd?: number; usd_24h_change?: number };
  bonk?: { usd?: number; usd_24h_change?: number };
}

const ASSETS: ReadonlyArray<{ id: keyof CoinGeckoResponse; symbol: "SOL" | "JUP" | "BONK" }> = [
  { id: "solana", symbol: "SOL" },
  { id: "jupiter-exchange-solana", symbol: "JUP" },
  { id: "bonk", symbol: "BONK" },
];

export async function GET() {
  await connection();
  const redis = getRedis();
  const circuitKey = "market:coingecko:circuit-open";
  const circuitOpen = await redis.get<boolean>(circuitKey);
  if (circuitOpen) {
    return NextResponse.json(
      { error: "Market provider circuit breaker is open" },
      { status: 503 },
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const ids = ASSETS.map((asset) => asset.id).join(",");
    const response = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`,
      {
        headers: { Accept: "application/json" },
        cache: "no-store",
        signal: controller.signal,
      },
    );
    if (!response.ok) {
      const failureKey = "market:coingecko:failures";
      const failures = await redis.incr(failureKey);
      if (failures === 1) await redis.expire(failureKey, 300);
      if (failures >= 3) await redis.set(circuitKey, true, { ex: 60 });
      return NextResponse.json(
        { error: `Market provider returned ${response.status}` },
        { status: 502 },
      );
    }

    const payload = await response.json() as CoinGeckoResponse;
    const updatedAt = Date.now();
    const tickers: MarketTicker[] = [];
    await redis.del("market:coingecko:failures");

    for (const asset of ASSETS) {
      const quote = payload[asset.id];
      const price = quote?.usd;
      if (typeof price !== "number") continue;
      const ticker: MarketTicker = {
        symbol: asset.symbol,
        price,
        change24h: typeof quote?.usd_24h_change === "number" ? quote.usd_24h_change : 0,
        updatedAt,
      };
      tickers.push(ticker);
      await getRedis().set(`market:ticker:${ticker.symbol}`, ticker, { ex: 30 });
    }

    if (tickers.length > 0) {
      const sql = getDatabase();
      await Promise.all(tickers.map((ticker) =>
        sql`
          INSERT INTO market_snapshots (symbol, price_usd, change_24h, source)
          VALUES (${ticker.symbol}, ${ticker.price}, ${ticker.change24h}, 'coingecko')
        `,
      ));
    }

    return NextResponse.json({ tickers });
  } catch (error) {
    const failureKey = "market:coingecko:failures";
    const failures = await redis.incr(failureKey);
    if (failures === 1) await redis.expire(failureKey, 300);
    if (failures >= 3) await redis.set("market:coingecko:circuit-open", true, { ex: 60 });
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Market ingestion failed" },
      { status: 502 },
    );
  } finally {
    clearTimeout(timeout);
  }
}
