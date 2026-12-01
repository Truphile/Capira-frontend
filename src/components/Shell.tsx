"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BookOpenCheck,
  CalendarClock,
  Coins,
  FileCheck2,
  LayoutDashboard,
  Send,
  ShieldCheck,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Command Center", module: "Overview", icon: LayoutDashboard },
  { href: "/assets", label: "Asset Lifecycle", module: "Module 1", icon: Coins },
  { href: "/compliance", label: "Compliance Guard", module: "Module 2", icon: ShieldCheck },
  { href: "/corporate-actions", label: "Corporate Actions", module: "Module 3", icon: CalendarClock },
  { href: "/disbursement", label: "Disbursement Pipeline", module: "Module 4", icon: Send },
  { href: "/accounting", label: "Accounting & Audit", module: "Module 5", icon: BookOpenCheck },
  { href: "/proofs", label: "Proof of Transaction", module: "Audit", icon: FileCheck2 },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Institutional Left Rail */}
      <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-[#0B1120] text-slate-200 border-r border-slate-800">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-800/80">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/20 ring-1 ring-indigo-400/40 text-indigo-300 font-bold text-lg">
            C
          </div>
          <div>
            <div className="text-base font-semibold tracking-tight text-white">Capira</div>
            <div className="text-[11px] uppercase tracking-wider text-slate-400">
              Capital, in Cadence
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`h-4 w-4 ${active ? "text-white" : "text-slate-400 group-hover:text-slate-200"}`} />
                  {item.label}
                </span>
                <span
                  className={`text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded ${
                    active
                      ? "bg-indigo-500/50 text-indigo-100"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {item.module}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-800/80 px-5 py-4 text-xs text-slate-400 space-y-1.5">
          <div className="flex items-center gap-2 text-emerald-400 font-medium">
            <Activity className="h-3.5 w-3.5" />
            <span>Stellar RWA Engine v1.0</span>
          </div>
          <div className="text-[11px] text-slate-500">
            5 Bounded Modules · Soroban Anchored
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 pl-64 flex flex-col min-w-0">
        <main className="flex-1 mx-auto w-full max-w-7xl px-6 py-7">{children}</main>
      </div>
    </div>
  );
}
