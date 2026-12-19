"use client";

import { Activity, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Card, Sparkline } from "@/components/ui/Primitives";
import { useAppStore } from "@/store/app-store";
import type { MarketTicker } from "@/types/data";

export default function MarketPage() {
  const setSolPrice = useAppStore((state) => state.setSolPrice);
  const [liveSol, setLiveSol] = useState<MarketTicker | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch("/api/market/live", { cache: "no-store" });
        if (!response.ok) throw new Error(`Market feed unavailable (${response.status})`);
        const payload = await response.json() as { tickers: MarketTicker[] };
        if (!active) return;
        const sol = payload.tickers.find((ticker) => ticker.symbol === "SOL");
        setLiveSol(sol ?? null);
        if (sol) setSolPrice(sol.price);
        setLiveError(null);
      } catch (error) {
        if (active) setLiveError(error instanceof Error ? error.message : "Market feed unavailable");
      }
    };
    void refresh();
    const timer = setInterval(() => void refresh(), 30_000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [setSolPrice]);

  const solPrice = liveSol?.price ?? 204.18;
  const solChange = liveSol?.change24h ?? 4.82;
  const trending = [
    ["SOL", "$204.18", "+4.8%", [42,45,44,51,49,58,63]],
    ["JUP", "$0.842", "+2.1%", [48,50,49,52,55,54,58]],
    ["BONK", "$0.000024", "+12.4%", [30,35,33,46,51,49,62]],
  ] as const;

  const news = [
    { title: "Solana DEX volume hits 30-day high", source: "Solana Daily", time: "4m ago", sentiment: "Bullish" },
    { title: "Major whale rotates capital into early memecoins", source: "ChainWire", time: "11m ago", sentiment: "Neutral" },
    { title: "Network fees rise after validator update", source: "CryptoBrief", time: "24m ago", sentiment: "Bearish" },
  ];

  return (
    <div className="mx-auto max-w-7xl p-4 md:p-6">
      <div className="mb-5"><p className="text-xs text-zinc-500">Live Market</p><h1 className="mt-1 text-xl font-bold">Solana Market</h1></div>
      <Card className="relative overflow-hidden p-5">
        <div className="absolute right-0 top-0 h-28 w-28 rounded-full bg-[#D4AF37]/10 blur-3xl" />
        <div className="flex items-end justify-between"><div><p className="text-xs text-zinc-500">SOL / USD</p><p className="mt-2 text-3xl font-bold">${solPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}</p><p className="mt-1 flex items-center gap-1 text-sm font-bold text-[#D4AF37]"><TrendingUp className="h-4 w-4" />{solChange >= 0 ? "+" : ""}{solChange.toFixed(2)}% <span className="font-normal text-zinc-500">24h</span></p>{liveError && <p className="mt-2 text-xs text-red-400">{liveError}</p>}</div><Sparkline data={[30,32,31,38,42,40,48,53,51,60,64]} positive /></div>
      </Card>
      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_1.4fr]">
        <Card className="overflow-hidden"><div className="border-b border-white/[0.07] px-4 py-3"><h2 className="text-sm font-bold">Trending Tokens</h2></div>{trending.map(([ticker, price, change, data]) => <div key={ticker} className="flex items-center justify-between border-b border-white/[0.05] px-4 py-3 last:border-0"><div><p className="text-sm font-bold">{ticker}</p><p className="text-xs text-zinc-500">{price}</p></div><Sparkline data={[...data]} positive /><span className="text-sm font-bold text-[#D4AF37]">{change}</span></div>)}</Card>
        <Card className="overflow-hidden"><div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-3"><Activity className="h-4 w-4 text-[#F3E5AB]" /><h2 className="text-sm font-bold">Crypto News & Sentiment</h2></div>{news.map((item) => <article key={item.title} className="border-b border-white/[0.05] p-4 last:border-0"><div className="mb-2 flex items-center gap-2"><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${item.sentiment === "Bullish" ? "bg-[#D4AF37]/10 text-[#D4AF37]" : item.sentiment === "Bearish" ? "bg-red-500/10 text-red-400" : "bg-zinc-500/10 text-zinc-400"}`}>{item.sentiment}</span><span className="text-[10px] text-zinc-600">{item.time}</span></div><h3 className="text-sm font-semibold">{item.title}</h3><p className="mt-1 text-xs text-zinc-500">{item.source}</p></article>)}</Card>
      </div>
    </div>
  );
}
