"use client";

import { useState } from "react";
import { Bot, BrainCircuit, TrendingDown, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/Primitives";
import { useAppStore } from "@/store/app-store";

export default function AiTradingPage() {
  const [confidence, setConfidence] = useState(78);
  const [risk, setRisk] = useState("Balanced");
  const signals = useAppStore((state) => state.signals);

  return (
    <div className="mx-auto max-w-7xl p-4 md:p-6">
      <div className="mb-5"><p className="text-xs text-zinc-500">Automation / AI</p><h1 className="mt-1 text-xl font-bold">AI Auto Trading</h1></div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5"><div className="flex items-center justify-between"><div><p className="text-xs text-zinc-500">AI Confidence Score</p><p className="mt-1 text-3xl font-bold">{confidence}%</p></div><div className="relative grid h-20 w-20 place-items-center rounded-full" style={{ background: `conic-gradient(#D4AF37 ${confidence * 3.6}deg, #27272a 0deg)` }}><div className="grid h-14 w-14 place-items-center rounded-full bg-[#080808]"><BrainCircuit className="h-6 w-6 text-[#F3E5AB]" /></div></div></div><input type="range" min="0" max="100" value={confidence} onChange={(event) => setConfidence(Number(event.target.value))} className="mt-5 w-full accent-[#D4AF37]" /><div className="mt-2 flex justify-between text-[10px] text-zinc-600"><span>0%</span><span>Execution threshold</span><span>100%</span></div></Card>
        <Card className="p-5"><p className="text-xs text-zinc-500">Risk Mode</p><div className="mt-3 grid grid-cols-3 gap-2">{["Conservative", "Balanced", "Degen"].map((mode) => <button key={mode} type="button" onClick={() => setRisk(mode)} className={`h-12 rounded-xl text-xs font-bold ${risk === mode ? "bg-[#D4AF37] text-white" : "border border-white/[0.08] text-zinc-400"}`}>{mode}</button>)}</div><p className="mt-4 rounded-xl bg-white/[0.03] p-3 text-xs leading-5 text-zinc-400">{risk === "Conservative" ? "Low position sizing, strict security checks, and higher confidence threshold." : risk === "Degen" ? "Aggressive sizing and faster entries for high-volatility early launches." : "Balanced sizing with moderate security filters and momentum confirmation."}</p></Card>
      </div>
      <Card className="mt-4 overflow-hidden"><div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-3"><Bot className="h-4 w-4 text-[#F3E5AB]" /><h2 className="text-sm font-bold">Live AI Signal Feed</h2><span className="ml-auto flex items-center gap-1 text-[10px] text-[#D4AF37]"><span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />LIVE</span></div>{signals.map((signal) => <div key={signal.id} className="flex items-center gap-3 border-b border-white/[0.05] p-4 last:border-0"><span className={`grid h-10 w-10 place-items-center rounded-xl ${signal.action === "BUY" ? "bg-[#D4AF37]/10 text-[#D4AF37]" : "bg-red-500/10 text-red-400"}`}>{signal.action === "BUY" ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}</span><div className="min-w-0 flex-1"><div className="flex items-center gap-2"><p className="text-sm font-bold">{signal.action} {signal.ticker}</p><span className="text-[10px] text-zinc-600">{signal.time}</span></div><p className="mt-1 truncate text-xs text-zinc-400">{signal.reason}</p></div><span className="text-sm font-bold text-[#F3E5AB]">{signal.confidence}%</span></div>)}</Card>
    </div>
  );
}
