"use client";

import { create } from "zustand";
import type { AiSignal, Holding, Strategy, TokenQuote } from "@/types";

interface AppState {
  botRunning: boolean;
  walletConnected: boolean;
  solBalance: number;
  solPrice: number;
  quotes: TokenQuote[];
  holdings: Holding[];
  strategies: Strategy[];
  signals: AiSignal[];
  toggleBot: () => void;
  toggleWallet: () => void;
  setQuotes: (quotes: TokenQuote[]) => void;
  updateQuotes: (quotes: TokenQuote[]) => void;
  toggleStrategy: (id: string) => void;
  deleteStrategy: (id: string) => void;
  addStrategy: (strategy: Strategy) => void;
  setSolBalance: (balance: number) => void;
  setSolPrice: (price: number) => void;
}

const initialQuotes: TokenQuote[] = [
  { id: "1", name: "Bonkish", ticker: "BNK", age: "12s", liquidity: 184200, marketCap: 2840000, holders: 1284, devHolding: 2.4, dex: "Pump.fun", security: "Safe", change24h: 48.2, sparkline: [38, 42, 40, 49, 47, 58, 64, 61, 72] },
  { id: "2", name: "Solana Nova", ticker: "NOVA", age: "34s", liquidity: 92100, marketCap: 1180000, holders: 742, devHolding: 5.8, dex: "Raydium", security: "Warn", change24h: 21.7, sparkline: [44, 43, 48, 45, 52, 56, 54, 63, 67] },
  { id: "3", name: "Moon Sniper", ticker: "MSNIPE", age: "1m", liquidity: 312600, marketCap: 4200000, holders: 2301, devHolding: 1.2, dex: "Pump.fun", security: "Safe", change24h: 83.9, sparkline: [28, 35, 33, 41, 48, 47, 59, 71, 78] },
  { id: "4", name: "SolCat", ticker: "SCAT", age: "2m", liquidity: 148700, marketCap: 1960000, holders: 963, devHolding: 4.1, dex: "Raydium", security: "Safe", change24h: -8.4, sparkline: [70, 68, 72, 65, 61, 64, 58, 55, 52] },
];

export const useAppStore = create<AppState>((set) => ({
  botRunning: true,
  walletConnected: false,
  solBalance: 42.681,
  solPrice: 204.18,
  quotes: initialQuotes,
  holdings: [
    { symbol: "SOL", name: "Solana", balance: 42.681, avgEntry: 168.42, value: 8710.0, pnl: 21.2, color: "#D4AF37" },
    { symbol: "BONK", name: "Bonk", balance: 18.2, avgEntry: 0.000021, value: 1248.3, pnl: 12.8, color: "#F3E5AB" },
    { symbol: "JUP", name: "Jupiter", balance: 842.5, avgEntry: 0.74, value: 684.2, pnl: -4.6, color: "#AA820A" },
  ],
  strategies: [
    { id: "s1", name: "Pump Momentum", dex: "Pump.fun", buyAmount: 0.25, takeProfit: 80, stopLoss: 20, active: true },
    { id: "s2", name: "Raydium Safe", dex: "Raydium", buyAmount: 0.5, takeProfit: 45, stopLoss: 15, active: false },
  ],
  signals: [
    { id: "a1", action: "BUY", ticker: "BNK", confidence: 92, reason: "Volume spike +340% + bullish sentiment", time: "Now" },
    { id: "a2", action: "SELL", ticker: "SCAT", confidence: 81, reason: "Liquidity thinning + whale distribution", time: "18s ago" },
  ],
  toggleBot: () => set((state) => ({ botRunning: !state.botRunning })),
  toggleWallet: () => set((state) => ({ walletConnected: !state.walletConnected })),
  setQuotes: (quotes) => set({ quotes }),
  updateQuotes: (quotes) => set({ quotes }),
  toggleStrategy: (id) => set((state) => ({
    strategies: state.strategies.map((strategy) => strategy.id === id ? { ...strategy, active: !strategy.active } : strategy),
  })),
  deleteStrategy: (id) => set((state) => ({ strategies: state.strategies.filter((strategy) => strategy.id !== id) })),
  addStrategy: (strategy) => set((state) => ({ strategies: [strategy, ...state.strategies] })),
  setSolBalance: (balance) => set({ solBalance: balance }),
  setSolPrice: (price) => set({ solPrice: price }),
}));
