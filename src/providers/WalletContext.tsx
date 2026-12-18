"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useAppStore } from "@/store/app-store";

interface WalletContextValue {
  connected: boolean;
  publicKey: string | null;
  connect: () => void;
  disconnect: () => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [connected, setConnected] = useState(false);
  const publicKey = connected ? "7Fdx...Sn1P" : null;

  const toggleStoreWallet = useAppStore((state) => state.toggleWallet);

  const connect = () => {
    setConnected(true);
    toggleStoreWallet();
  };

  const disconnect = () => {
    setConnected(false);
    toggleStoreWallet();
  };

  return (
    <WalletContext.Provider value={{ connected, publicKey, connect, disconnect }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) throw new Error("useWallet must be used within WalletProvider");
  return context;
}
