"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  Coins,
  Database,
  RefreshCw,
  Send,
  ShieldCheck,
} from "lucide-react";
import { api, formatNumber, truncateAddress } from "@/lib/api";
import type { OverviewResponse } from "@/lib/types";

export default function CommandCenterPage() {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getOverview();
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to connect to Capira backend");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSeed = async () => {
    setSeeding(true);
    setError(null);
    setNotice(null);
    try {
      const res = await api.seedDemo();
      setNotice(res.message);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to seed demo data");
    } finally {
      setSeeding(false);
    }
  };

  const k = data?.kpis;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Institutional Command Center
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-World Asset lifecycle orchestration, compliance guard, corporate actions, bulk
            disbursement, and double-entry reconciliation on Stellar.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {k && k.total_assets === 0 && (
            <button
              onClick={handleSeed}
              disabled={seeding}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
            >
              <Database className="h-4 w-4" />
              {seeding ? "Seeding..." : "Seed Institutional Demo Data"}
            </button>
          )}
          <button
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex items-center justify-between">
          <span>
            <strong>Backend Connection Notice:</strong> {error} — ensure FastAPI is running on{" "}
            <code className="font-mono-num">localhost:8000</code>.
          </span>
          <button onClick={load} className="underline font-medium">
            Retry
          </button>
        </div>
      )}

      {notice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-slate-500">
            <span>Tokenized Supply</span>
            <Coins className="h-4 w-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-2xl font-semibold font-mono-num text-slate-900">
            {k ? formatNumber(k.total_supply_minted, 2) : "—"}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono-num">
            Cap: {k ? formatNumber(k.total_supply_cap, 0) : "—"} · {k?.active_assets ?? 0} active
            assets
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-slate-500">
            <span>Authorized Wallets</span>
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-semibold font-mono-num text-slate-900">
            {k?.authorized_wallets ?? "—"}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {k?.restricted_wallets ?? 0} restricted ·{" "}
            <span
              className={
                (k?.unresolved_drift_events ?? 0) > 0
                  ? "text-rose-600 font-semibold"
                  : "text-emerald-600"
              }
            >
              {k?.unresolved_drift_events ?? 0} unresolved drift
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-slate-500">
            <span>Disbursement Integrity</span>
            <Send className="h-4 w-4 text-sky-500" />
          </div>
          <div className="mt-2 text-2xl font-semibold font-mono-num text-slate-900">
            {k ? `${k.payments_confirmed} / ${k.payments_total}` : "—"}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Confirmed payouts across {k?.disbursement_runs_total ?? 0} run(s)
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-slate-500">
            <span>3-Way Reconciliation</span>
            <BookOpenCheck className="h-4 w-4 text-violet-500" />
          </div>
          <div className="mt-2 text-2xl font-semibold font-mono-num text-slate-900">
            {k ? `${k.reconciliations_passed} / ${k.reconciliations_total}` : "—"}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {k?.journal_entries_count ?? 0} double-entry journal postings
          </div>
        </div>
      </div>

      {/* Operational Alerts & Soroban Anchor Banner */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-slate-900">
            5-Domain Modular Monolith Pipeline
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Every corporate action traces deterministically from snapshot → pro-rata math → Soroban
            commitment → idempotent disbursement → reconciled double-entry journal.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
            {[
              {
                num: "M1",
                title: "Asset Lifecycle",
                desc: "Caps, flags & quorum clawback",
                href: "/assets",
                icon: Coins,
              },
              {
                num: "M2",
                title: "Compliance Guard",
                desc: "KYC/AML & 15m drift SLA",
                href: "/compliance",
                icon: ShieldCheck,
              },
              {
                num: "M3",
                title: "Corp. Actions",
                desc: "Snapshots, FX & Soroban hash",
                href: "/corporate-actions",
                icon: CalendarClock,
              },
              {
                num: "M4",
                title: "Disbursement",
                desc: "Idempotent bulk payout queue",
                href: "/disbursement",
                icon: Send,
              },
              {
                num: "M5",
                title: "Accounting Core",
                desc: "Journal, tax & 3-way audit",
                href: "/accounting",
                icon: BookOpenCheck,
              },
            ].map((m) => {
              const Icon = m.icon;
              return (
                <Link
                  key={m.num}
                  href={m.href}
                  className="group rounded-lg border border-slate-200 bg-slate-50/70 p-3 hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
                        {m.num}
                      </span>
                      <Icon className="h-3.5 w-3.5 text-slate-400 group-hover:text-indigo-600" />
                    </div>
                    <div className="mt-1.5 text-xs font-semibold text-slate-900">{m.title}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500 leading-snug">{m.desc}</div>
                  </div>
                  <div className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600">
                    Open <ArrowRight className="h-3 w-3" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">Governance & Anchor Status</h2>
          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-3 border border-slate-100">
              {(k?.pending_clawbacks ?? 0) > 0 ? (
                <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-medium text-slate-900">
                  {k?.pending_clawbacks ?? 0} Pending Clawback Quorum(s)
                </div>
                <div className="text-slate-500 mt-0.5">
                  Requires multi-party HSM attestation before on-chain execution.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-3 border border-slate-100">
              {(k?.unresolved_drift_events ?? 0) > 0 ? (
                <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-medium text-slate-900">
                  {(k?.unresolved_drift_events ?? 0) === 0
                    ? "Zero Compliance Drift"
                    : `${k?.unresolved_drift_events} Unresolved Drift Alert(s)`}
                </div>
                <div className="text-slate-500 mt-0.5">
                  Off-chain KYC state continuously reconciled with Stellar trustlines.
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-slate-900 text-slate-200 p-3">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Soroban Commitment Registry
              </div>
              <div className="mt-1 font-mono-num text-xs text-indigo-300">
                {truncateAddress(data?.soroban_registry_contract_id, 10, 8)}
              </div>
              <div className="mt-1 text-[11px] text-slate-400">
                Mode: <span className="text-emerald-400 uppercase">{data?.stellar_mode ?? "—"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
