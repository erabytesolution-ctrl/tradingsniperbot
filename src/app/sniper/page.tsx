"use client";

import { useState } from "react";
import { Pause, Play, Trash2 } from "lucide-react";
import { Card, Toggle } from "@/components/ui/Primitives";
import { useAppStore } from "@/store/app-store";

export default function SniperPage() {
  const strategies = useAppStore((state) => state.strategies);
  const toggleStrategy = useAppStore((state) => state.toggleStrategy);
  const deleteStrategy = useAppStore((state) => state.deleteStrategy);
  const addStrategy = useAppStore((state) => state.addStrategy);
  const [dex, setDex] = useState("Pump.fun");
  const [mintRevoked, setMintRevoked] = useState(true);
  const [freezeOff, setFreezeOff] = useState(true);

  const create = () => {
    addStrategy({ id: `s${Date.now()}`, name: `${dex} Auto Sniper`, dex: dex as "Pump.fun" | "Raydium" | "Both", buyAmount: 0.25, takeProfit: 60, stopLoss: 20, active: true });
  };

  const fields = [
    ["Buy Amount", "0.25", "SOL"], ["Slippage", "3.0", "%"],
    ["Priority Fee / Jito", "0.001", "SOL"], ["Take Profit", "60", "%"], ["Stop Loss", "20", "%"],
  ];

  return (
    <div className="mx-auto max-w-7xl p-4 md:p-6">
      <div className="mb-5"><p className="text-xs text-zinc-500">Execution Strategy</p><h1 className="mt-1 text-xl font-bold">Auto-Sniper</h1></div>
      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="p-4 md:p-5">
          <h2 className="text-sm font-bold">Configure Strategy</h2>
          <div className="mt-4"><p className="mb-2 text-xs text-zinc-500">Target DEX</p><div className="grid grid-cols-3 gap-2">{["Pump.fun", "Raydium", "Both"].map((item) => <button key={item} type="button" onClick={() => setDex(item)} className={`h-10 rounded-xl text-xs font-bold ${dex === item ? "bg-[#D4AF37] text-white" : "border border-white/[0.08] text-zinc-400"}`}>{item}</button>)}</div></div>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">{fields.map(([label, value, unit]) => <label key={label} className="text-xs text-zinc-500">{label}<div className="mt-2 flex h-11 items-center rounded-xl border border-white/[0.08] px-3"><input defaultValue={value} className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none" /><span className="text-xs text-zinc-500">{unit}</span></div></label>)}</div>
          <div className="mt-5 space-y-3"><div className="flex items-center justify-between"><div><p className="text-sm font-semibold">Require Mint Revoked</p><p className="text-xs text-zinc-500">Reject tokens with active mint authority</p></div><Toggle checked={mintRevoked} onChange={() => setMintRevoked((value) => !value)} label="Require mint revoked" /></div><div className="flex items-center justify-between"><div><p className="text-sm font-semibold">Require Freeze Disabled</p><p className="text-xs text-zinc-500">Reject freezeable token accounts</p></div><Toggle checked={freezeOff} onChange={() => setFreezeOff((value) => !value)} label="Require freeze disabled" /></div></div>
          <button type="button" onClick={create} className="mt-5 h-12 w-full rounded-xl bg-[#D4AF37] text-sm font-bold">Create Active Strategy</button>
        </Card>
        <Card className="overflow-hidden"><div className="border-b border-white/[0.07] px-4 py-3"><h2 className="text-sm font-bold">Active Strategies</h2></div>{strategies.map((strategy) => <div key={strategy.id} className="border-b border-white/[0.05] p-4 last:border-0"><div className="flex items-start justify-between"><div><p className="text-sm font-bold">{strategy.name}</p><p className="mt-1 text-xs text-zinc-500">{strategy.dex} · {strategy.buyAmount} SOL · TP {strategy.takeProfit}% / SL {strategy.stopLoss}%</p></div><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${strategy.active ? "bg-[#D4AF37]/10 text-[#D4AF37]" : "bg-zinc-500/10 text-zinc-400"}`}>{strategy.active ? "RUNNING" : "PAUSED"}</span></div><div className="mt-3 flex gap-2"><button type="button" onClick={() => toggleStrategy(strategy.id)} className="flex h-9 flex-1 items-center justify-center gap-1 rounded-lg border border-white/[0.08] text-xs font-bold">{strategy.active ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}{strategy.active ? "Pause" : "Play"}</button><button type="button" onClick={() => deleteStrategy(strategy.id)} className="grid h-9 w-9 place-items-center rounded-lg border border-red-500/20 text-red-400"><Trash2 className="h-4 w-4" /></button></div></div>)}</Card>
      </div>
    </div>
  );
}
