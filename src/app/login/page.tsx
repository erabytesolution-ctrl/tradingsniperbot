"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { useState } from "react";
import { LockKeyhole, Mail } from "lucide-react";
import { useWallet } from "@/providers/WalletContext";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const { connect } = useWallet();

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    router.push("/dashboard");
  };

  const solflare = () => {
    connect();
    router.push("/dashboard");
  };

  return (
    <main className="grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mx-auto grid h-14 w-14 overflow-hidden rounded-2xl border border-[#D4AF37]/30 shadow-[0_0_40px_rgba(212,175,55,.25)]"><Image src="/logo-terminal.jpeg" alt="Auto Terminal" width={56} height={56} className="h-full w-full object-cover" priority /></span>
          <h1 className="mt-4 text-2xl font-bold text-white"><span className="text-[#D4AF37]">&gt;_</span> AUTO <span className="text-[#F3E5AB]">TERMINAL</span></h1>
          <p className="mt-1 text-xs tracking-[0.18em] text-zinc-400">[ SNIPER EARLY SOLANA ]</p>
        </div>
        <div className="rounded-3xl border border-white/[0.07] bg-[#080808] p-5">
          <div className="mb-5 grid grid-cols-2 rounded-xl bg-black p-1">
            {(["login", "register"] as const).map((item) => (
              <button key={item} type="button" onClick={() => setMode(item)} className={`h-10 rounded-lg text-sm font-semibold capitalize ${mode === item ? "bg-white/[0.08] text-white" : "text-zinc-500"}`}>{item}</button>
            ))}
          </div>
          <form onSubmit={submit} className="space-y-3">
            <label className="block"><span className="mb-1.5 block text-xs text-zinc-400">Email</span><div className="flex h-12 items-center gap-2 rounded-xl border border-white/[0.08] px-3"><Mail className="h-4 w-4 text-zinc-500" /><input required type="email" placeholder="trader@solana.com" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></div></label>
            <label className="block"><span className="mb-1.5 block text-xs text-zinc-400">Password</span><div className="flex h-12 items-center gap-2 rounded-xl border border-white/[0.08] px-3"><LockKeyhole className="h-4 w-4 text-zinc-500" /><input required type="password" placeholder="••••••••" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /></div></label>
            <button type="submit" className="h-12 w-full rounded-xl bg-white text-sm font-bold text-black">{mode === "login" ? "Sign in" : "Create account"}</button>
          </form>
          <div className="my-4 flex items-center gap-3 text-xs text-zinc-600"><span className="h-px flex-1 bg-white/[0.07]" />OR<span className="h-px flex-1 bg-white/[0.07]" /></div>
          <button type="button" onClick={solflare} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] text-sm font-bold text-white"><span className="grid h-6 w-6 place-items-center rounded-full bg-white text-xs text-[#D4AF37]">S</span>Sign in with Solflare</button>
        </div>
      </div>
    </main>
  );
}
