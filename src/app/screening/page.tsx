"use client";

import { useEffect, useMemo, useState } from "react";
import { Filter, ShieldCheck, TriangleAlert, Zap } from "lucide-react";
import { Card, Sparkline } from "@/components/ui/Primitives";
import { useAppStore } from "@/store/app-store";
import { MockSolanaStream } from "@/lib/ws-mock";

const filters = ["All", "Pump.fun", "Raydium", "Mint Revoked", "Freeze Off", "High Vol"];

export default function ScreeningPage() {
  const quotes = useAppStore((state) => state.quotes);
  const setQuotes = useAppStore((state) => state.setQuotes);
  const [active, setActive] = useState("All");
  const [sheet, setSheet] = useState(false);

  useEffect(() => {
    const initialQuotes = useAppStore.getState().quotes;
    const stream = new MockSolanaStream(initialQuotes);
    return stream.start(setQuotes);
  }, [setQuotes]); // starts once; stream captures initial quotes

  const visible = useMemo(() => active === "All" ? quotes : quotes.filter((quote) => quote.dex === active), [active, quotes]);

  return (
    <div className="mx-auto max-w-7xl p-4 md:p-6">
      <div className="mb-4 flex items-center justify-between"><div><p className="text-xs text-zinc-500">DEX Discovery</p><h1 className="mt-1 text-xl font-bold">Early Coins</h1></div><button type="button" onClick={() => setSheet(true)} className="flex h-10 items-center gap-2 rounded-xl border border-white/[0.08] px-3 text-xs font-bold"><Filter className="h-4 w-4" />Filters</button></div>
      <div className="sticky top-16 z-20 -mx-4 mb-4 overflow-x-auto border-y border-white/[0.06] bg-[#080808]/95 px-4 py-2 md:mx-0 md:rounded-xl md:border md:px-2">
        <div className="flex w-max gap-2">{filters.map((filter) => <button key={filter} type="button" onClick={() => setActive(filter)} className={`h-9 whitespace-nowrap rounded-lg px-3 text-xs font-bold ${active === filter ? "bg-[#D4AF37] text-white" : "border border-white/[0.08] text-zinc-400"}`}>{filter}</button>)}</div>
      </div>
      <div className="space-y-2">
        {visible.map((quote) => (
          <Card key={quote.id} className="grid grid-cols-[1fr_auto] items-center gap-3 p-3 md:grid-cols-[1.4fr_0.7fr_0.7fr_0.7fr_auto_auto]">
            <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-[#D4AF37] to-[#AA820A] text-xs font-bold text-black">{quote.ticker.slice(0, 2)}</span><div><p className="text-sm font-bold">{quote.name} <span className="text-zinc-500">${quote.ticker}</span></p><p className="mt-1 text-xs text-zinc-500">{quote.age} ago · {quote.dex}</p></div></div>
            <div className="hidden text-xs md:block"><p className="text-zinc-500">Liquidity</p><p className="mt-1 font-semibold">${(quote.liquidity / 1000).toFixed(1)}K</p></div>
            <div className="hidden text-xs md:block"><p className="text-zinc-500">Market Cap</p><p className="mt-1 font-semibold">${(quote.marketCap / 1000000).toFixed(2)}M</p></div>
            <div className="hidden md:block"><Sparkline data={quote.sparkline} positive={quote.change24h >= 0} /></div>
            <div className="hidden items-center gap-1 md:flex">{quote.security === "Safe" ? <span className="flex items-center gap-1 rounded-full bg-[#D4AF37]/10 px-2 py-1 text-[10px] font-bold text-[#D4AF37]"><ShieldCheck className="h-3 w-3" />Safe</span> : <span className="flex items-center gap-1 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2 py-1 text-[10px] font-bold text-[#F3E5AB]"><TriangleAlert className="h-3 w-3" />Warn</span>}</div>
            <div className="text-right"><Sparkline data={quote.sparkline} positive={quote.change24h >= 0} /><button className="mt-1 flex h-9 items-center justify-center gap-1 rounded-lg bg-[#D4AF37] px-3 text-xs font-bold md:mt-0"><Zap className="h-3 w-3" />Snipe</button></div>
          </Card>
        ))}
      </div>
      {sheet && <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" onClick={() => setSheet(false)}><div onClick={(event) => event.stopPropagation()} className="absolute inset-x-0 bottom-0 rounded-t-3xl border-t border-white/[0.08] bg-[#080808] p-5 md:left-auto md:top-0 md:w-[380px] md:rounded-none"><div className="mx-auto mb-5 h-1 w-12 rounded-full bg-zinc-700 md:hidden" /><h2 className="text-lg font-bold">Advanced Filters</h2><div className="mt-5 space-y-4">{[{ label: "Min Liquidity", value: "$25K" }, { label: "Max Market Cap", value: "$5M" }, { label: "Min Holders", value: "500" }, { label: "Dev Holding", value: "< 10%" }].map((item) => <label key={item.label} className="flex items-center justify-between text-sm"><span className="text-zinc-400">{item.label}</span><input defaultValue={item.value} className="h-10 w-28 rounded-lg border border-white/[0.08] bg-black px-3 text-right text-sm outline-none" /></label>)}</div><button type="button" onClick={() => setSheet(false)} className="mt-6 h-12 w-full rounded-xl bg-[#D4AF37] font-bold">Apply Filters</button></div></div>}
    </div>
  );
}
