"use client";

import { useState } from "react";
import { Copy, Download, Landmark, WalletCards } from "lucide-react";
import { Card } from "@/components/ui/Primitives";
import { useAppStore } from "@/store/app-store";
import { useWallet } from "@/providers/WalletContext";

export default function PortfolioPage() {
  const holdings = useAppStore((state) => state.holdings);
  const solBalance = useAppStore((state) => state.solBalance);
  const { publicKey, connected } = useWallet();
  const [modal, setModal] = useState<"deposit" | null>(null);

  return (
    <div className="mx-auto max-w-7xl p-4 md:p-6">
      <div className="mb-5"><p className="text-xs text-zinc-500">Assets / Portfolio</p><h1 className="mt-1 text-xl font-bold">Portfolio</h1></div>
      <div className="grid gap-3 md:grid-cols-2">
        {[
          { title: "Solflare Main Wallet", address: connected && publicKey ? `${publicKey.slice(0, 4)}...${publicKey.slice(-4)}` : "Not connected", balance: `${solBalance.toFixed(3)} SOL`, icon: WalletCards },
          { title: "Dedicated Bot Wallet", address: "3Qva...Bot9", balance: "9.428 SOL", icon: Landmark },
        ].map((wallet) => {
          const Icon = wallet.icon;
          return <Card key={wallet.title} className="p-4"><div className="flex items-start justify-between"><div className="flex gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#D4AF37]/10 text-[#F3E5AB]"><Icon className="h-5 w-5" /></span><div><p className="text-sm font-bold">{wallet.title}</p><button className="mt-1 flex items-center gap-1 text-xs text-zinc-500">{wallet.address}<Copy className="h-3 w-3" /></button></div></div><p className="text-sm font-bold">{wallet.balance}</p></div><div className="mt-4"><button type="button" onClick={() => setModal("deposit")} className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37]/10 text-xs font-bold text-[#D4AF37]"><Download className="h-4 w-4" />Deposit</button></div></Card>;
        })}
      </div>

      <Card className="mt-4 overflow-hidden">
        <div className="border-b border-white/[0.07] px-4 py-3"><h2 className="text-sm font-bold">Token Holdings</h2></div>
        {holdings.map((holding) => (
          <div key={holding.symbol} className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-white/[0.05] px-4 py-4 last:border-0 md:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
            <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full text-xs font-bold" style={{ backgroundColor: `${holding.color}20`, color: holding.color }}>{holding.symbol[0]}</span><div><p className="text-sm font-bold">{holding.symbol}</p><p className="text-xs text-zinc-500">{holding.balance.toLocaleString()}</p></div></div>
            <div className="hidden text-sm md:block"><p className="text-zinc-500">Avg Entry</p><p>${holding.avgEntry.toFixed(holding.avgEntry < 0.01 ? 6 : 2)}</p></div>
            <div className="hidden text-sm md:block"><p className="text-zinc-500">Value</p><p>${holding.value.toLocaleString()}</p></div>
            <div className="text-right"><p className={`text-sm font-bold ${holding.pnl >= 0 ? "text-[#D4AF37]" : "text-red-400"}`}>{holding.pnl >= 0 ? "+" : ""}{holding.pnl}%</p></div>
            <div className="col-span-2 flex gap-2 md:col-span-1"><button className="h-9 flex-1 rounded-lg border border-[#D4AF37]/20 text-xs font-bold text-[#D4AF37] md:w-20">Sell 50%</button><button className="h-9 flex-1 rounded-lg bg-[#D4AF37]/10 text-xs font-bold text-[#D4AF37] md:w-20">Sell 100%</button></div>
          </div>
        ))}
      </Card>

      {modal && <div className="fixed inset-0 z-50 grid place-items-end bg-black/70 p-3 backdrop-blur-sm md:place-items-center" onClick={() => setModal(null)}><div onClick={(event) => event.stopPropagation()} className="w-full max-w-sm rounded-3xl border border-white/[0.08] bg-[#080808] p-5"><h2 className="text-lg font-bold capitalize">{modal} SOL</h2><label className="mt-4 block text-xs text-zinc-500">Amount<div className="mt-2 flex h-12 items-center rounded-xl border border-white/[0.08] px-3"><input type="number" placeholder="0.00" className="min-w-0 flex-1 bg-transparent outline-none" /><span className="text-sm text-[#F3E5AB]">SOL</span></div></label><button onClick={() => setModal(null)} className="mt-4 h-12 w-full rounded-xl bg-[#D4AF37] text-sm font-bold">Deposit</button></div></div>}
    </div>
  );
}
