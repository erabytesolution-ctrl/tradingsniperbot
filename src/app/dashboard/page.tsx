"use client";

import { ArrowDownRight, ArrowUpRight, Bot, Play, Pause, Wallet } from "lucide-react";
import { Card } from "@/components/ui/Primitives";
import { useAppStore } from "@/store/app-store";
import { useEffect } from "react";

export default function DashboardPage() {
  const botRunning = useAppStore((state) => state.botRunning);
  const toggleBot = useAppStore((state) => state.toggleBot);

  useEffect(() => {
    const loadControl = async () => {
      try {
        const response = await fetch("/api/trading/control", { cache: "no-store" });
        if (!response.ok) return;
        const payload = await response.json() as { killSwitchEnabled: boolean };
        useAppStore.setState({ botRunning: !payload.killSwitchEnabled });
      } catch {
        return;
      }
    };
    void loadControl();
  }, []);

  const toggleTrading = async () => {
    const nextRunning = !botRunning;
    toggleBot();
    try {
      await fetch("/api/trading/control", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !nextRunning }),
      });
    } catch {
      toggleBot();
    }
  };

  const kpis = [
    { label: "Portfolio Value", value: "$10,642.50", sub: "52.12 SOL", icon: Wallet, color: "text-[#F3E5AB]" },
    { label: "24h PnL", value: "+$842.18", sub: "+8.58%", icon: ArrowUpRight, color: "text-[#D4AF37]" },
    { label: "Active Snipers", value: "3", sub: "1 paused", icon: Bot, color: "text-[#F3E5AB]" },
    { label: "Win Rate", value: "68.4%", sub: "41 / 60 trades", icon: ArrowDownRight, color: "text-[#D4AF37]" },
  ];

  return (
    <div className="mx-auto max-w-7xl p-4 md:p-6">
      <div className="mb-5 flex items-end justify-between">
        <div><p className="text-xs text-zinc-500">Terminal / Overview</p><h1 className="mt-1 text-xl font-bold md:text-2xl">Good evening, Trader</h1></div>
        <button type="button" onClick={() => void toggleTrading()} className={`flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold ${botRunning ? "bg-[#D4AF37] text-black" : "border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#F3E5AB]"}`}>
          {botRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}{botRunning ? "Running" : "Paused"}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return <Card key={kpi.label} className="p-4"><div className="mb-3 flex items-center justify-between"><span className="text-xs text-zinc-500">{kpi.label}</span><Icon className={`h-4 w-4 ${kpi.color}`} /></div><p className="text-lg font-bold md:text-2xl">{kpi.value}</p><p className={`mt-1 text-xs ${kpi.color}`}>{kpi.sub}</p></Card>;
        })}
      </div>

      <Card className="mt-4 overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3"><h2 className="text-sm font-bold">Recent Executions</h2><button className="text-xs text-[#F3E5AB]">View all</button></div>
        <div className="divide-y divide-white/[0.06]">
          {[
            ["BONK", "Bought 2.4M BONK", "+12.8%", "14:32"],
            ["NOVA", "Take profit", "+34.2%", "13:48"],
            ["JUP", "Bought 842 JUP", "-4.6%", "12:15"],
          ].map(([ticker, action, pnl, time]) => (
            <div key={ticker} className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#D4AF37]/15 text-xs font-bold text-[#F3E5AB]">{ticker.slice(0, 2)}</span><div><p className="text-sm font-semibold">{ticker}</p><p className="text-xs text-zinc-500">{action}</p></div></div>
              <div className="text-right"><p className={`text-sm font-bold ${pnl.startsWith("+") ? "text-[#D4AF37]" : "text-red-400"}`}>{pnl}</p><p className="text-xs text-zinc-600">{time}</p></div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
