"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Calculator,
  CalendarClock,
  Camera,
  CheckCircle2,
  Download,
  LockKeyhole,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { TxProofBadge } from "@/components/TxProofBadge";
import { api, downloadJsonFile, formatNumber, truncateAddress } from "@/lib/api";
import type { CommitmentVerification, CorporateAction, TokenizedAsset } from "@/lib/types";

export default function CorporateActionsPage() {
  const [actions, setActions] = useState<CorporateAction[]>([]);
  const [assets, setAssets] = useState<TokenizedAsset[]>([]);
  const [verifications, setVerifications] = useState<Record<string, CommitmentVerification>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Schedule form
  const [assetId, setAssetId] = useState("");
  const [actionType, setActionType] = useState("dividend");
  const [declaredAmount, setDeclaredAmount] = useState("150000");
  const [declaredCurrency, setDeclaredCurrency] = useState("USD");
  const [payoutCurrency, setPayoutCurrency] = useState("USD");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [caRes, aRes] = await Promise.all([api.listCorporateActions(), api.listAssets()]);
      setActions(caRes.corporate_actions);
      setAssets(aRes.assets);
      if (aRes.assets.length > 0) setAssetId((prev) => prev || aRes.assets[0].id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load corporate actions");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const assetMap = Object.fromEntries(assets.map((a) => [a.id, a.asset_code]));

  const runAction = async (fn: () => Promise<void>, msg: string) => {
    setError(null);
    setNotice(null);
    try {
      await fn();
      setNotice(msg);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Operation failed");
    }
  };

  const handleVerifyCommitment = async (actionId: string) => {
    setError(null);
    try {
      const res = await api.verifyCommitment(actionId);
      setVerifications((prev) => ({ ...prev, [actionId]: res }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Commitment verification failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Module 3 · Corporate Actions & Dividend Snapshot Service
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 mt-0.5">
            Ledger Snapshots, Pro-Rata Math & Soroban Anchoring
          </h1>
        </div>
        <button
          onClick={load}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      {/* Schedule Corporate Action Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!assetId) return;
          runAction(
            async () => {
              await api.createCorporateAction({
                asset_id: assetId,
                action_type: actionType,
                declared_amount: declaredAmount,
                declared_currency: declaredCurrency,
                payout_currency: payoutCurrency,
                scheduled_snapshot_at: new Date().toISOString(),
              });
            },
            `Scheduled ${actionType} for ${formatNumber(declaredAmount, 2)} ${declaredCurrency}`
          );
        }}
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <div className="flex items-center gap-2 mb-4">
          <CalendarClock className="h-4 w-4 text-indigo-600" />
          <h2 className="text-sm font-semibold text-slate-900">Declare New Corporate Action</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Asset</label>
            <select
              value={assetId}
              onChange={(e) => setAssetId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs bg-white"
            >
              {assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.asset_code}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Action Type</label>
            <select
              value={actionType}
              onChange={(e) => setActionType(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs bg-white"
            >
              <option value="dividend">Dividend</option>
              <option value="coupon">Coupon Payment</option>
              <option value="redemption">Redemption</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Declared Amount</label>
            <input
              value={declaredAmount}
              onChange={(e) => setDeclaredAmount(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-mono-num"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Declared FX</label>
            <select
              value={declaredCurrency}
              onChange={(e) => setDeclaredCurrency(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs bg-white"
            >
              {["USD", "EUR", "GBP", "CHF", "USDC"].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Payout FX</label>
            <select
              value={payoutCurrency}
              onChange={(e) => setPayoutCurrency(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs bg-white"
            >
              {["USD", "EUR", "GBP", "CHF", "SGD", "USDC"].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={!assetId}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Schedule Event
          </button>
        </div>
      </form>

      {/* Corporate Action Cards with Interactive Pipeline Controls */}
      <div className="space-y-4">
        {actions.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400">
            No corporate actions scheduled yet.
          </div>
        ) : (
          actions.map((ca) => {
            const verify = verifications[ca.id];
            return (
              <div
                key={ca.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-num font-bold text-slate-900">
                        {assetMap[ca.asset_id] || truncateAddress(ca.asset_id)}
                      </span>
                      <span className="text-xs uppercase tracking-wider font-semibold text-slate-500">
                        {ca.action_type}
                      </span>
                      <StatusBadge status={ca.status} />
                    </div>
                    <div className="mt-1 text-xs text-slate-500 font-mono-num">
                      Declared: {formatNumber(ca.declared_amount, 2)} {ca.declared_currency} →
                      Payout: {ca.payout_currency} · ID {truncateAddress(ca.id, 8, 6)}
                    </div>
                  </div>

                  {/* Step-by-Step Workflow Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    {(ca.status === "scheduled" || ca.status === "snapshot_failed") && (
                      <button
                        onClick={() =>
                          runAction(async () => {
                            await api.takeSnapshot(ca.id);
                          }, "Captured Stellar ledger balance snapshot")
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                      >
                        <Camera className="h-3.5 w-3.5" /> 1. Take Snapshot
                      </button>
                    )}

                    {ca.status === "snapshot_complete" && (
                      <button
                        onClick={() =>
                          runAction(async () => {
                            await api.calculateDistribution(ca.id);
                          }, "Computed deterministic pro-rata distribution")
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-violet-700"
                      >
                        <Calculator className="h-3.5 w-3.5" /> 2. Calculate Pro-Rata
                      </button>
                    )}

                    {ca.status === "calculated" && (
                      <>
                        <button
                          onClick={() =>
                            runAction(async () => {
                              await api.revertCalculation(ca.id);
                            }, "Reverted calculation to snapshot_complete")
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <RotateCcw className="h-3.5 w-3.5" /> Revert
                        </button>
                        <button
                          onClick={() =>
                            runAction(async () => {
                              await api.finalizeCorporateAction(ca.id);
                            }, "Anchored SHA-256 commitment on Soroban & handed off to Disbursement")
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                        >
                          <LockKeyhole className="h-3.5 w-3.5" /> 3. Finalize & Anchor Soroban
                        </button>
                      </>
                    )}

                    {(ca.status === "finalized" || ca.status === "paid") && (
                      <>
                        <button
                          onClick={() => handleVerifyCommitment(ca.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" /> Verify Soroban Hash
                        </button>
                        <button
                          onClick={() =>
                            runAction(async () => {
                              const bundle = await api.getCorporateActionProofBundle(ca.id);
                              downloadJsonFile(
                                `capira-proof-bundle-${assetMap[ca.asset_id] || "rwa"}-${ca.id.slice(0, 8)}.json`,
                                bundle
                              );
                            }, "Downloaded cryptographic Proof-of-Transaction Audit Bundle")
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                        >
                          <Download className="h-3.5 w-3.5" /> Proof Bundle
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Snapshot & Calculation Metrics */}
                {(ca.latest_snapshot || ca.latest_calculation) && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-xs">
                    {ca.latest_snapshot && (
                      <div className="rounded-lg bg-slate-50 p-3 border border-slate-100">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Ledger Snapshot
                        </div>
                        <div className="mt-1 font-mono-num text-slate-900 font-semibold">
                          Seq #{ca.latest_snapshot.stellar_ledger_sequence}
                        </div>
                        <div className="text-slate-500 mt-0.5 font-mono-num">
                          {ca.latest_snapshot.total_holder_count} holders · Supply{" "}
                          {formatNumber(ca.latest_snapshot.total_supply_at_snapshot, 2)}
                        </div>
                      </div>
                    )}

                    {ca.latest_calculation && (
                      <div className="rounded-lg bg-slate-50 p-3 border border-slate-100">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Deterministic Pro-Rata Math
                        </div>
                        <div className="mt-1 font-mono-num text-slate-900 font-semibold">
                          Total: {formatNumber(ca.latest_calculation.total_distributed, 7)}{" "}
                          {ca.payout_currency}
                        </div>
                        <div className="text-slate-500 mt-0.5 font-mono-num">
                          Remainder: {formatNumber(ca.latest_calculation.rounding_remainder, 7)} (
                          {ca.latest_calculation.rounding_policy})
                          {ca.latest_calculation.fx_rate_used &&
                            ` · FX ${ca.latest_calculation.fx_rate_used}`}
                        </div>
                      </div>
                    )}

                    {ca.latest_calculation?.commitment_hash && (
                      <div className="rounded-lg bg-slate-900 text-slate-200 p-3 space-y-1.5">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Soroban SHA-256 Commitment
                        </div>
                        <div className="font-mono-num text-[11px] text-indigo-300 break-all">
                          {ca.latest_calculation.commitment_hash.slice(0, 32)}…
                        </div>
                        {ca.latest_calculation.soroban_tx_hash && (
                          <div>
                            <TxProofBadge
                              txHash={ca.latest_calculation.soroban_tx_hash}
                              label="TX"
                            />
                          </div>
                        )}
                        {verify && (
                          <div className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {verify.verified_on_chain
                              ? "Verified On-Chain (Exact SHA-256 Match)"
                              : "Pending On-Chain Anchor"}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
