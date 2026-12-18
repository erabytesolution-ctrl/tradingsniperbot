"use client";

import { useState } from "react";
import { Bot, BrainCircuit, Gauge, Pause, Play, TrendingDown, TrendingUp } from "lucide-react";
import { Card, Toggle } from "@/components/ui/Primitives";

export default function AiTradingPage() {
  const [confidence, setConfidence] = useState(78);
  const [risk, setRisk] = useState("Balanced");
  const [active, setActive] = useState(true);
  const [leverage, setLeverage] = useState(5);
  const [margin, setMargin] = useState("0.50");
  const [autoClose, setAutoClose] = useState(true);
  const futuresSignals = [
    { id: "f1", action: "LONG", ticker: "SOL-PERP", confidence: 94, reason: "Breakout above 204.2 + funding momentum", time: "Now", pnl: "+2.84%" },
    { id: "f2", action: "SHORT", ticker: "JUP-PERP", confidence: 86, reason: "Resistance rejection + volume decline", time: "32s ago", pnl: "+1.12%" },
    { id: "f3", action: "LONG", ticker: "BONK-PERP", confidence: 79, reason: "Perpetual basis flip + bullish whale flow", time: "1m ago", pnl: "-0.38%" },
  ] as const;

  return (
    <div className="mx-auto max-w-7xl p-4 md:p-6">
      <div className="mb-5 flex items-end justify-between">
        <div><p className="text-xs text-zinc-500">Automation / AI Futures</p><h1 className="mt-1 text-xl font-bold">AI Futures Trading</h1></div>
        <button type="button" onClick={() => setActive((value) => !value)} className={`flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold ${active ? "bg-[#D4AF37] text-black" : "border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#F3E5AB]"}`}>
          {active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}{active ? "AI Running" : "AI Paused"}
        </button>
      </div>

      {active && (
        <Card className="mb-4 border-[#D4AF37]/20 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-wider text-[#D4AF37]">OPEN POSITION · SOL-PERP</p>
              <p className="mt-1 text-lg font-bold">LONG <span className="text-zinc-500">/</span> 5.00×</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-bold text-[#D4AF37]">+$42.18</p>
              <p className="text-xs text-zinc-500">Entry $201.24 · Mark $204.18</p>
            </div>
          </div>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5"><div className="flex items-center justify-between"><div><p className="text-xs text-zinc-500">AI Confidence Score</p><p className="mt-1 text-3xl font-bold">{confidence}%</p></div><div className="relative grid h-20 w-20 place-items-center rounded-full" style={{ background: `conic-gradient(#D4AF37 ${confidence * 3.6}deg, #27272a 0deg)` }}><div className="grid h-14 w-14 place-items-center rounded-full bg-[#080808]"><BrainCircuit className="h-6 w-6 text-[#F3E5AB]" /></div></div></div><input type="range" min="0" max="100" value={confidence} onChange={(event) => setConfidence(Number(event.target.value))} className="mt-5 w-full accent-[#D4AF37]" /><div className="mt-2 flex justify-between text-[10px] text-zinc-600"><span>0%</span><span>Execution threshold</span><span>100%</span></div></Card>
        <Card className="p-5"><p className="text-xs text-zinc-500">Risk Mode</p><div className="mt-3 grid grid-cols-3 gap-2">{["Conservative", "Balanced", "Degen"].map((mode) => <button key={mode} type="button" onClick={() => setRisk(mode)} className={`h-12 rounded-xl text-xs font-bold ${risk === mode ? "bg-[#D4AF37] text-black" : "border border-white/[0.08] text-zinc-400"}`}>{mode}</button>)}</div><p className="mt-4 rounded-xl bg-white/[0.03] p-3 text-xs leading-5 text-zinc-400">{risk === "Conservative" ? "Small futures size, 2–3× leverage, strict stop-loss protection." : risk === "Degen" ? "High leverage, aggressive entries, and tight risk limits." : "Balanced 3–5× futures leverage with momentum confirmation."}</p></Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <Card className="p-4">
          <div className="flex items-center gap-2"><Gauge className="h-4 w-4 text-[#D4AF37]" /><h2 className="text-sm font-bold">Futures Execution</h2></div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="text-xs text-zinc-500">Market<div className="mt-2 flex h-11 items-center rounded-xl border border-white/[0.08] px-3"><select className="w-full bg-transparent text-sm text-white outline-none"><option className="bg-black">SOL-PERP</option><option className="bg-black">JUP-PERP</option><option className="bg-black">BONK-PERP</option></select></div></label>
            <label className="text-xs text-zinc-500">Margin<div className="mt-2 flex h-11 items-center rounded-xl border border-white/[0.08] px-3"><input value={margin} onChange={(event) => setMargin(event.target.value)} type="number" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /><span className="text-xs text-zinc-500">SOL</span></div></label>
          </div>
          <label className="mt-4 block text-xs text-zinc-500">Leverage: <span className="font-bold text-[#D4AF37]">{leverage}×</span><input type="range" min="1" max="20" value={leverage} onChange={(event) => setLeverage(Number(event.target.value))} className="mt-3 w-full accent-[#D4AF37]" /></label>
          <div className="mt-4 flex items-center justify-between"><div><p className="text-sm font-semibold">Auto Close / TP & SL</p><p className="text-xs text-zinc-500">Close automatically at AI targets</p></div><Toggle checked={autoClose} onChange={() => setAutoClose((value) => !value)} label="Auto close futures positions" /></div>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-3"><Bot className="h-4 w-4 text-[#F3E5AB]" /><h2 className="text-sm font-bold">Live Futures AI Signals</h2><span className="ml-auto flex items-center gap-1 text-[10px] text-[#D4AF37]"><span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />AUTO</span></div>
          {futuresSignals.map((signal) => (
            <div key={signal.id} className="flex items-center gap-3 border-b border-white/[0.05] p-4 last:border-0">
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${signal.action === "LONG" ? "bg-[#D4AF37]/10 text-[#D4AF37]" : "bg-white/[0.06] text-white"}`}>{signal.action === "LONG" ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}</span>
              <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><p className="text-sm font-bold">{signal.action} {signal.ticker}</p><span className="text-[10px] text-zinc-600">{signal.time}</span></div><p className="mt-1 truncate text-xs text-zinc-400">{signal.reason}</p></div>
              <div className="text-right"><p className={`text-sm font-bold ${signal.pnl.startsWith("+") ? "text-[#D4AF37]" : "text-red-400"}`}>{signal.pnl}</p><p className="text-xs text-[#F3E5AB]">{signal.confidence}%</p></div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
