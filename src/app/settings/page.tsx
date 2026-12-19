"use client";

import { useState } from "react";
import { Copy, KeyRound, LogOut, Send, WalletCards } from "lucide-react";
import { Card, Toggle } from "@/components/ui/Primitives";
import { useWallet } from "@/providers/WalletContext";

export default function SettingsPage() {
  const { connected, publicKey, connect, disconnect, signIn, error, connecting } = useWallet();
  const [chatId, setChatId] = useState("");
  const [pairCode, setPairCode] = useState("");
  const [notifications, setNotifications] = useState({ coins: true, executions: true, stopLoss: false });

  return (
    <div className="mx-auto max-w-5xl p-4 md:p-6">
      <div className="mb-5"><p className="text-xs text-zinc-500">Account / Configuration</p><h1 className="mt-1 text-xl font-bold">Settings</h1></div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-4"><div className="flex items-start justify-between"><div className="flex gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#D4AF37]/10 text-[#F3E5AB]"><WalletCards className="h-5 w-5" /></span><div><h2 className="text-sm font-bold">Solflare Wallet</h2><p className={`mt-1 text-xs ${connected ? "text-[#D4AF37]" : "text-zinc-500"}`}>{connected ? "Connected" : "Not connected"}</p></div></div>{connected && <button type="button" onClick={() => navigator.clipboard?.writeText(publicKey ?? "")} className="grid h-9 w-9 place-items-center rounded-lg border border-white/[0.08]"><Copy className="h-4 w-4" /></button>}</div>{connected && <p className="mt-4 rounded-lg bg-black px-3 py-2 font-mono text-xs text-zinc-400">{publicKey}</p>}{error && <p className="mt-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400">{error}</p>}<button type="button" onClick={connected ? () => void signIn() : () => void connect()} disabled={connecting} className={`mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-bold ${connected ? "border border-[#D4AF37]/30 text-[#D4AF37]" : "bg-[#D4AF37] text-black"}`}>{connected ? "Verify & Sign In" : connecting ? "Connecting..." : "Connect Solflare"}</button>{connected && <button type="button" onClick={() => void disconnect()} className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 text-sm font-bold text-red-400"><LogOut className="h-4 w-4" />Disconnect</button>}</Card>
        <Card className="p-4"><div className="flex items-start justify-between"><div className="flex gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#D4AF37]/10 text-[#D4AF37]"><KeyRound className="h-5 w-5" /></span><div><h2 className="text-sm font-bold">Dedicated Bot Wallet</h2><p className="mt-1 flex items-center gap-1 text-xs text-[#D4AF37]"><span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />Encrypted</p></div></div></div><p className="mt-4 rounded-lg bg-black px-3 py-2 font-mono text-xs text-zinc-400">3Qva...Bot9</p><div className="mt-4 grid grid-cols-2 gap-2"><button className="h-10 rounded-xl border border-white/[0.08] text-xs font-bold">Export</button><button className="h-10 rounded-xl border border-red-500/20 text-xs font-bold text-red-400">Reset</button></div></Card>
      </div>
      <Card className="mt-4 p-4"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#D4AF37]/10 text-[#D4AF37]"><Send className="h-5 w-5" /></span><div><h2 className="text-sm font-bold">Telegram Bot Integration</h2><p className="mt-1 text-xs text-zinc-500">Receive execution alerts and pair this account</p></div></div><div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto]"><label className="text-xs text-zinc-500">Chat ID<div className="mt-2 flex h-11 items-center rounded-xl border border-white/[0.08] px-3"><input value={chatId} onChange={(event) => setChatId(event.target.value)} placeholder="-100xxxxxxxx" className="w-full bg-transparent text-sm text-white outline-none" /></div></label><div className="text-xs text-zinc-500 md:w-44">Pairing Code<div className="mt-2 flex h-11 items-center rounded-xl border border-white/[0.08] px-2"><button type="button" onClick={() => setPairCode(String(Math.floor(100000 + Math.random() * 900000)))} className="h-8 w-full rounded-lg bg-[#D4AF37]/10 text-xs font-bold text-[#D4AF37]">{pairCode || "Generate Code"}</button></div></div></div><div className="mt-5 divide-y divide-white/[0.05]">{[
        ["coins", "New Early Coin"],
        ["executions", "Buy / Sell Executed"],
        ["stopLoss", "Stop Loss Triggered"],
      ].map(([key, label]) => <div key={key} className="flex h-12 items-center justify-between"><span className="text-sm">{label}</span><Toggle checked={notifications[key as keyof typeof notifications]} onChange={() => setNotifications((value) => ({ ...value, [key]: !value[key as keyof typeof value] }))} label={label} /></div>)}</div></Card>
    </div>
  );
}
