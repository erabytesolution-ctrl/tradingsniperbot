"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Activity, Bot, LayoutDashboard, Newspaper, Settings, SlidersHorizontal, WalletCards, Zap,
  ChevronLeft, ChevronRight,
} from "lucide-react";
import { useState, type ComponentType } from "react";
import { useAppStore } from "@/store/app-store";
import { useWallet } from "@/providers/WalletContext";

interface NavItem {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/screening", label: "Screen", icon: Activity },
  { href: "/sniper", label: "Sniper", icon: Zap },
  { href: "/ai-trading", label: "Futures AI", icon: Bot },
  { href: "/portfolio", label: "Portfolio", icon: WalletCards },
  { href: "/market", label: "Market", icon: Newspaper },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const solBalance = useAppStore((state) => state.solBalance);
  const { connected, connect } = useWallet();

  if (pathname === "/login") return <>{children}</>;

  const mobileItems = navItems.filter((item) => ["/dashboard", "/screening", "/sniper", "/ai-trading", "/settings"].includes(item.href));

  return (
    <div className="min-h-dvh bg-[#080808] text-zinc-100">
      <aside className={`fixed inset-y-0 left-0 z-40 hidden border-r border-white/[0.07] bg-[#000000] transition-[width] md:flex md:flex-col ${collapsed ? "w-[72px]" : "w-[220px]"}`}>
        <div className="flex h-16 items-center justify-between px-4">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold">
            <span className="grid h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-white/10"><Image src="/logo-terminal.jpeg" alt="Auto Terminal" width={36} height={36} className="h-full w-full object-cover" priority /></span>
            {!collapsed && <span className="text-white"><span className="text-[#D4AF37]">&gt;_</span> AUTO <span className="text-[#F3E5AB]">TERMINAL</span></span>}
          </Link>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-3">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={`flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${active ? "bg-[#D4AF37]/15 text-[#F3E5AB]" : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"}`}>
                <Icon className="h-5 w-5 shrink-0" /><span className={collapsed ? "hidden" : ""}>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <button type="button" onClick={() => setCollapsed((value) => !value)} className="m-3 grid h-10 place-items-center rounded-xl border border-white/[0.07] text-zinc-400">
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/[0.07] bg-[#080808]/95 px-4 backdrop-blur md:ml-[220px] md:px-6 md:transition-[margin]">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold md:hidden">
          <span className="grid h-8 w-8 overflow-hidden rounded-lg border border-white/10"><Image src="/logo-terminal.jpeg" alt="Auto Terminal" width={32} height={32} className="h-full w-full object-cover" priority /></span>
          <span className="hidden min-[380px]:block text-white"><span className="text-[#D4AF37]">&gt;_</span> AUTO <span className="text-[#F3E5AB]">TERMINAL</span></span>
        </Link>
        <div className="hidden items-center gap-2 text-sm text-zinc-400 md:flex"><SlidersHorizontal className="h-4 w-4" /><span>Live Terminal</span></div>
        <div className="ml-auto flex items-center gap-2">
          <div className="rounded-xl border border-white/[0.08] bg-[#080808] px-3 py-2 text-xs md:text-sm">
            <span className="font-bold">{solBalance.toFixed(3)}</span> <span className="text-[#F3E5AB]">SOL</span>
          </div>
          <button type="button" onClick={connect} className={`h-10 rounded-xl px-3 text-xs font-bold transition-colors ${connected ? "border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#D4AF37]" : "bg-[#D4AF37] text-white"}`}>
            {connected ? "Solflare" : "Connect"}
          </button>
        </div>
      </header>

      <main className={`pb-24 md:pb-8 md:ml-[220px] md:transition-[margin] ${collapsed ? "md:!ml-[72px]" : ""}`}>
        {children}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid h-[68px] grid-cols-5 border-t border-white/[0.08] bg-[#000000]/95 px-1 backdrop-blur md:hidden">
        {mobileItems.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={`flex min-h-12 flex-col items-center justify-center gap-1 text-[10px] font-medium ${active ? "text-[#F3E5AB]" : "text-zinc-500"}`}>
              <Icon className="h-5 w-5" /><span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
