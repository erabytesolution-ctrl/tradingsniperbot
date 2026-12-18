import type { TokenQuote } from "@/types";

export type QuoteListener = (quotes: TokenQuote[]) => void;

export class MockSolanaStream {
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(private readonly initialQuotes: TokenQuote[]) {}

  start(listener: QuoteListener): () => void {
    this.timer = setInterval(() => {
      const next = this.initialQuotes.map((quote) => {
        const drift = (Math.random() - 0.43) * 0.018;
        const nextLiquidity = Math.max(1000, quote.liquidity * (1 + drift));
        const nextMarketCap = Math.max(10000, quote.marketCap * (1 + drift * 0.8));
        const nextPoint = quote.sparkline.at(-1)! * (1 + (Math.random() - 0.5) * 0.06);
        return {
          ...quote,
          liquidity: nextLiquidity,
          marketCap: nextMarketCap,
          change24h: quote.change24h + (Math.random() - 0.5) * 0.8,
          sparkline: [...quote.sparkline.slice(-11), Math.max(1, nextPoint)],
        };
      });
      listener(next);
    }, 1400);

    return () => {
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
    };
  }
}
