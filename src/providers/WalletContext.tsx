"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { clusterApiUrl, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { ConnectionProvider, useConnection, useWallet as useAdapterWallet, WalletProvider as AdapterWalletProvider } from "@solana/wallet-adapter-react";
import { SolflareWalletAdapter } from "@solana/wallet-adapter-wallets";
import { useAppStore } from "@/store/app-store";

interface WalletContextValue {
  connected: boolean;
  publicKey: string | null;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  signIn: () => Promise<boolean>;
  error: string | null;
  connecting: boolean;
}

const WalletContext = createContext<WalletContextValue | null>(null);

function WalletContextBridge({ children }: { children: ReactNode }) {
  const { connection } = useConnection();
  const { wallet, wallets, publicKey, connected, connecting, select, disconnect, signMessage } = useAdapterWallet();
  const [error, setError] = useState<string | null>(null);
  const setSolBalance = useAppStore((state) => state.setSolBalance);

  useEffect(() => {
    useAppStore.setState({ walletConnected: connected });
  }, [connected]);

  useEffect(() => {
    let cancelled = false;
    if (!publicKey) {
      setSolBalance(0);
      return;
    }
    connection.getBalance(publicKey).then((lamports) => {
      if (!cancelled) setSolBalance(lamports / LAMPORTS_PER_SOL);
    }).catch(() => {
      if (!cancelled) setSolBalance(0);
    });
    return () => { cancelled = true; };
  }, [connection, publicKey, setSolBalance]);

  const connectSolflare = async () => {
    setError(null);
    try {
      const solflare = wallets.find((item) => item.adapter.name.toLowerCase().includes("solflare"));
      if (!solflare) {
        setError("Solflare tidak terpasang. Install extension atau buka app Solflare.");
        return;
      }
      if (wallet?.adapter.name !== solflare.adapter.name) select(solflare.adapter.name);
      await solflare.adapter.connect();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gagal menghubungkan Solflare.");
    }
  };

  const disconnectSolflare = async () => {
    setError(null);
    await disconnect();
  };

  const signIn = async () => {
    if (!publicKey || !signMessage) {
      setError("Wallet tidak mendukung sign-in.");
      return false;
    }
    setError(null);
    try {
      const walletAddress = publicKey.toBase58();
      const challengeResponse = await fetch("/api/auth/challenge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress }),
      });
      if (!challengeResponse.ok) {
        const result = await challengeResponse.json() as { error?: string };
        throw new Error(result.error ?? "Gagal membuat challenge.");
      }
      const challenge = await challengeResponse.json() as { message: string };
      const signature = await signMessage(new TextEncoder().encode(challenge.message));
      const verifyResponse = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          walletAddress,
          signature: Buffer.from(signature).toString("base64"),
        }),
      });
      if (!verifyResponse.ok) {
        const result = await verifyResponse.json() as { error?: string };
        throw new Error(result.error ?? "Verifikasi wallet gagal.");
      }
      return true;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Gagal sign-in dengan Solflare.");
      return false;
    }
  };

  return (
    <WalletContext.Provider
      value={{
        connected,
        publicKey: publicKey?.toBase58() ?? null,
        connect: connectSolflare,
        disconnect: disconnectSolflare,
        signIn,
        error,
        connecting,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const endpoint = process.env.NEXT_PUBLIC_SOLANA_RPC_URL ?? clusterApiUrl("mainnet-beta");
  const wallets = useMemo(() => [new SolflareWalletAdapter()], []);

  return (
    <ConnectionProvider endpoint={endpoint}>
      <AdapterWalletProvider wallets={wallets} autoConnect={false}>
        <WalletContextBridge>{children}</WalletContextBridge>
      </AdapterWalletProvider>
    </ConnectionProvider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) throw new Error("useWallet must be used within WalletProvider");
  return context;
}
