"use client";

import { useEffect, useState } from "react";
import { Bot, BrainCircuit, Gauge, Pause, Play, TrendingDown, TrendingUp } from "lucide-react";
import { Card, Toggle } from "@/components/ui/Primitives";

export default function AiTradingPage() {
  const [confidence, setConfidence] = useState(78);
  const [risk, setRisk] = useState("Balanced");
  const [active, setActive] = useState(true);
  const [leverage, setLeverage] = useState(5);
  const [margin, setMargin] = useState("0.50");
  const [market, setMarket] = useState("SOL-PERP");
  const [autoClose, setAutoClose] = useState(true);
  const [evaluation, setEvaluation] = useState<{ approved: boolean; reason: string } | null>(null);
  const [evaluationError, setEvaluationError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  interface TestnetPosition {
    id: string;
    symbol: string;
    side: "LONG" | "SHORT";
    entryPrice: number;
    marginSol: number;
    leverage: number;
    status: "PENDING_APPROVAL" | "TESTNET_OPEN" | "CLOSED";
  }
  const [testnetPositions, setTestnetPositions] = useState<TestnetPosition[]>([]);
  interface SavedStrategy {
    id: string;
    name: string;
    market: string;
    risk_mode: string;
    confidence_threshold: number;
    leverage: number;
    margin_sol: number | string;
    take_profit_percent: number | string;
    stop_loss_percent: number | string;
    active: boolean;
  }
  const [savedStrategies, setSavedStrategies] = useState<SavedStrategy[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch("/api/strategies", { cache: "no-store" });
        if (!response.ok) return;
        const payload = await response.json() as { strategies: SavedStrategy[] };
        setSavedStrategies(payload.strategies);
        const positionResponse = await fetch("/api/futures/positions", { cache: "no-store" });
        if (positionResponse.ok) {
          const positionPayload = await positionResponse.json() as { positions: TestnetPosition[] };
          setTestnetPositions(positionPayload.positions);
        }
      } catch {
        setSavedStrategies([]);
      }
    };
    void load();
  }, []);

  const toggleTrading = async () => {
    const next = !active;
    setActive(next);
    try {
      await fetch("/api/trading/control", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !next }),
      });
    } catch {
      setActive(!next);
    }
  };

  const saveStrategy = async () => {
    setSavedMessage(null);
    try {
      const response = await fetch("/api/strategies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${market} ${risk} AI`,
          market,
          riskMode: risk,
          confidenceThreshold: confidence,
          leverage,
          marginSol: Number(margin),
          takeProfitPercent: 5,
          stopLossPercent: 3,
          active,
        }),
      });
      const payload = await response.json() as { strategy?: SavedStrategy; error?: string };
      if (!response.ok) throw new Error(payload.error ?? "Failed to save strategy");
      setSavedStrategies((current) => payload.strategy ? [payload.strategy, ...current] : current);
      setSavedMessage("Strategy saved to Neon");
    } catch (error) {
      setSavedMessage(error instanceof Error ? error.message : "Failed to save strategy");
    }
  };

  const toggleSavedStrategy = async (strategy: SavedStrategy) => {
    const response = await fetch(`/api/strategies/${strategy.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !strategy.active }),
    });
    if (!response.ok) return;
    setSavedStrategies((current) => current.map((item) => item.id === strategy.id ? { ...item, active: !item.active } : item));
  };

  const deleteSavedStrategy = async (id: string) => {
    const response = await fetch(`/api/strategies/${id}`, { method: "DELETE" });
    if (response.ok) setSavedStrategies((current) => current.filter((item) => item.id !== id));
  };

  const createTestnetPosition = async () => {
    setSavedMessage(null);
    try {
      const response = await fetch("/api/futures/positions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol: market,
          side: "LONG",
          entryPrice: 204.18,
          marginSol: Number(margin),
          leverage,
        }),
      });
      const payload = await response.json() as { position?: TestnetPosition; error?: string };
      if (!response.ok) throw new Error(payload.error ?? "Failed to create testnet position");
      if (payload.position) setTestnetPositions((current) => [payload.position!, ...current]);
      setSavedMessage("Testnet position created; approval required");
    } catch (error) {
      setSavedMessage(error instanceof Error ? error.message : "Failed to create testnet position");
    }
  };

  const approveTestnetPosition = async (id: string) => {
    const response = await fetch(`/api/futures/positions/${id}/approve`, { method: "POST" });
    if (!response.ok) return;
    const payload = await response.json() as { position: TestnetPosition };
    setTestnetPositions((current) => current.map((position) => position.id === id ? payload.position : position));
  };

  const closeTestnetPosition = async (id: string) => {
    const response = await fetch(`/api/futures/positions/${id}/close`, { method: "POST" });
    if (!response.ok) return;
    const payload = await response.json() as { position: TestnetPosition };
    setTestnetPositions((current) => current.map((position) => position.id === id ? payload.position : position));
  };

  const evaluate = async () => {
    setEvaluationError(null);
    try {
      const response = await fetch("/api/futures/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symbol: market,
          side: "LONG",
          riskMode: risk,
          confidence,
          leverage,
          marginSol: Number(margin),
          takeProfitPercent: 5,
          stopLossPercent: 3,
        }),
      });
      const payload = await response.json() as { decision?: { approved: boolean; reason: string }; error?: string };
      if (!response.ok) throw new Error(payload.error ?? "Evaluation failed");
      if (payload.decision) setEvaluation(payload.decision);
    } catch (error) {
      setEvaluation(null);
      setEvaluationError(error instanceof Error ? error.message : "Evaluation failed");
    }
  };
  const futuresSignals = [
    { id: "f1", action: "LONG", ticker: "SOL-PERP", confidence: 94, reason: "Breakout above 204.2 + funding momentum", time: "Now", pnl: "+2.84%" },
    { id: "f2", action: "SHORT", ticker: "JUP-PERP", confidence: 86, reason: "Resistance rejection + volume decline", time: "32s ago", pnl: "+1.12%" },
    { id: "f3", action: "LONG", ticker: "BONK-PERP", confidence: 79, reason: "Perpetual basis flip + bullish whale flow", time: "1m ago", pnl: "-0.38%" },
  ] as const;

  return (
    <div className="mx-auto max-w-7xl p-4 md:p-6">
      <div className="mb-5 flex items-end justify-between">
        <div><p className="text-xs text-zinc-500">Automation / AI Futures</p><h1 className="mt-1 text-xl font-bold">AI Futures Trading</h1></div>
        <button type="button" onClick={() => void toggleTrading()} className={`flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-bold ${active ? "bg-[#D4AF37] text-black" : "border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#F3E5AB]"}`}>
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
            <label className="text-xs text-zinc-500">Market<div className="mt-2 flex h-11 items-center rounded-xl border border-white/[0.08] px-3"><select value={market} onChange={(event) => setMarket(event.target.value)} className="w-full bg-transparent text-sm text-white outline-none"><option className="bg-black">SOL-PERP</option><option className="bg-black">JUP-PERP</option><option className="bg-black">BONK-PERP</option></select></div></label>
            <label className="text-xs text-zinc-500">Margin<div className="mt-2 flex h-11 items-center rounded-xl border border-white/[0.08] px-3"><input value={margin} onChange={(event) => setMargin(event.target.value)} type="number" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /><span className="text-xs text-zinc-500">SOL</span></div></label>
          </div>
          <label className="mt-4 block text-xs text-zinc-500">Leverage: <span className="font-bold text-[#D4AF37]">{leverage}×</span><input type="range" min="1" max="20" value={leverage} onChange={(event) => setLeverage(Number(event.target.value))} className="mt-3 w-full accent-[#D4AF37]" /></label>
          <div className="mt-4 flex items-center justify-between"><div><p className="text-sm font-semibold">Auto Close / TP & SL</p><p className="text-xs text-zinc-500">Close automatically at AI targets</p></div><Toggle checked={autoClose} onChange={() => setAutoClose((value) => !value)} label="Auto close futures positions" /></div>
          <button type="button" onClick={() => void evaluate()} className="mt-4 h-11 w-full rounded-xl bg-[#D4AF37] text-sm font-bold text-black">Evaluate Risk & Approval</button>
          {evaluation && <p className={`mt-3 rounded-xl border p-3 text-xs ${evaluation.approved ? "border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#D4AF37]" : "border-red-500/20 bg-red-500/10 text-red-400"}`}>{evaluation.approved ? "APPROVED" : "REJECTED"} · {evaluation.reason}</p>}
          {evaluationError && <p className="mt-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400">{evaluationError}</p>}
          <button type="button" onClick={() => void saveStrategy()} className="mt-3 h-11 w-full rounded-xl border border-white/[0.08] text-sm font-bold">Save Strategy to Neon</button>
          <button type="button" onClick={() => void createTestnetPosition()} className="mt-3 h-11 w-full rounded-xl border border-[#D4AF37]/30 text-sm font-bold text-[#D4AF37]">Create Testnet Position</button>
          {savedMessage && <p className="mt-3 text-xs text-[#F3E5AB]">{savedMessage}</p>}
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

      {savedStrategies.length > 0 && (
        <Card className="mt-4 overflow-hidden">
          <div className="border-b border-white/[0.07] px-4 py-3"><h2 className="text-sm font-bold">Saved AI Futures Strategies</h2></div>
          {savedStrategies.map((strategy) => (
            <div key={strategy.id} className="flex items-center gap-3 border-b border-white/[0.05] p-4 last:border-0">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">{strategy.name}</p>
                <p className="mt-1 text-xs text-zinc-500">{strategy.market} · {strategy.risk_mode} · {strategy.leverage}× · {String(strategy.margin_sol)} SOL</p>
              </div>
              <button type="button" onClick={() => void toggleSavedStrategy(strategy)} className={`h-9 rounded-lg border px-3 text-xs font-bold ${strategy.active ? "border-[#D4AF37]/30 text-[#D4AF37]" : "border-white/[0.08] text-zinc-400"}`}>{strategy.active ? "Active" : "Paused"}</button>
              <button type="button" onClick={() => void deleteSavedStrategy(strategy.id)} className="h-9 rounded-lg border border-red-500/20 px-3 text-xs font-bold text-red-400">Delete</button>
            </div>
          ))}
        </Card>
      )}

      {testnetPositions.length > 0 && (
        <Card className="mt-4 overflow-hidden">
          <div className="border-b border-white/[0.07] px-4 py-3"><h2 className="text-sm font-bold">Testnet Approval Positions</h2></div>
          {testnetPositions.map((position) => (
            <div key={position.id} className="flex items-center gap-3 border-b border-white/[0.05] p-4 last:border-0">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">{position.side} {position.symbol}</p>
                <p className="mt-1 text-xs text-zinc-500">{position.leverage}× · {String(position.marginSol)} SOL · Entry ${position.entryPrice}</p>
              </div>
              <span className={`text-[10px] font-bold ${position.status === "TESTNET_OPEN" ? "text-[#D4AF37]" : position.status === "CLOSED" ? "text-zinc-500" : "text-[#F3E5AB]"}`}>{position.status}</span>
              {position.status === "PENDING_APPROVAL" && <button type="button" onClick={() => void approveTestnetPosition(position.id)} className="h-9 rounded-lg bg-[#D4AF37] px-3 text-xs font-bold text-black">Approve</button>}
              {position.status === "TESTNET_OPEN" && <button type="button" onClick={() => void closeTestnetPosition(position.id)} className="h-9 rounded-lg border border-red-500/20 px-3 text-xs font-bold text-red-400">Close</button>}
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
