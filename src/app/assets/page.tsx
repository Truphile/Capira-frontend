"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Coins, Gavel, Lock, Play, Plus, RefreshCw, ShieldAlert, Unlock } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { TxProofBadge } from "@/components/TxProofBadge";
import { api, formatNumber, truncateAddress } from "@/lib/api";
import type { ClawbackEvent, SupplyLedgerEntry, TokenizedAsset } from "@/lib/types";

export default function AssetsPage() {
  const [assets, setAssets] = useState<TokenizedAsset[]>([]);
  const [clawbacks, setClawbacks] = useState<ClawbackEvent[]>([]);
  const [supplyEntries, setSupplyEntries] = useState<Array<SupplyLedgerEntry & { asset_code: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Create Asset form
  const [assetCode, setAssetCode] = useState("CAPBOND27");
  const [instrumentType, setInstrumentType] = useState("corporate_note");
  const [supplyCap, setSupplyCap] = useState("5000000");
  const [authRequired, setAuthRequired] = useState(true);
  const [authRevocable, setAuthRevocable] = useState(true);
  const [clawbackEnabled, setClawbackEnabled] = useState(true);

  // Mint form
  const [mintAssetId, setMintAssetId] = useState("");
  const [mintDestination, setMintDestination] = useState(
    "GAINSTITUTIONALPHA00000000000000000000000000000000000001"
  );
  const [mintAmount, setMintAmount] = useState("250000");

  // Clawback form
  const [cbAssetId, setCbAssetId] = useState("");
  const [cbTarget, setCbTarget] = useState(
    "GAINSTITUTIONDELTA00000000000000000000000000000000000004"
  );
  const [cbAmount, setCbAmount] = useState("25000");
  const [cbJustification, setCbJustification] = useState(
    "Regulatory recovery order — pending dual-control approval"
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [aRes, cRes] = await Promise.all([api.listAssets(), api.listClawbacks()]);
      setAssets(aRes.assets);
      setClawbacks(cRes.clawback_events);
      const ledgerGroups = await Promise.all(
        aRes.assets.map(async (asset) => {
          const res = await api.listSupplyLedger(asset.id);
          return res.entries.map((entry) => ({ ...entry, asset_code: asset.asset_code }));
        })
      );
      setSupplyEntries(
        ledgerGroups
          .flat()
          .sort((a, b) => b.created_at.localeCompare(a.created_at))
      );
      if (aRes.assets.length > 0) {
        setMintAssetId((prev) => prev || aRes.assets[0].id);
        setCbAssetId((prev) => prev || aRes.assets[0].id);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load assets");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const runAction = async (fn: () => Promise<void>, successMsg: string) => {
    setError(null);
    setNotice(null);
    try {
      await fn();
      setNotice(successMsg);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Operation failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Module 1 · Asset Lifecycle & Minting Controller
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 mt-0.5">
            Tokenized RWA Registry & Governance
          </h1>
        </div>
        <button
          onClick={load}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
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

      {/* Asset Registry Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Coins className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">Issued Instruments</h2>
          </div>
          <span className="text-xs text-slate-500">{assets.length} total instrument(s)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Asset Code</th>
                <th className="px-5 py-3">Instrument</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Minted / Cap</th>
                <th className="px-5 py-3">Stellar Flags</th>
                <th className="px-5 py-3 text-right">State Transitions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                    No tokenized assets yet. Create one below or seed demo data from Command Center.
                  </td>
                </tr>
              ) : (
                assets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-semibold text-slate-900 font-mono-num">
                      {asset.asset_code}
                      <div className="text-[11px] font-normal text-slate-400">
                        Issuer: {truncateAddress(asset.issuer_account_id)}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 capitalize text-slate-600">
                      {asset.instrument_type.replace(/_/g, " ")}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={asset.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono-num">
                      <div className="font-medium text-slate-900">
                        {formatNumber(asset.current_supply, 2)}
                      </div>
                      <div className="text-xs text-slate-400">
                        of {formatNumber(asset.supply_cap, 0)}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {asset.latest_config?.auth_required && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono-num text-slate-600">
                            AUTH_REQ
                          </span>
                        )}
                        {asset.latest_config?.auth_revocable && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono-num text-slate-600">
                            AUTH_REV
                          </span>
                        )}
                        {asset.latest_config?.clawback_enabled && (
                          <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-mono-num text-amber-700">
                            CLAWBACK
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {asset.status === "draft" && (
                          <button
                            onClick={() =>
                              runAction(
                                async () => {
                                  await api.activateAsset(asset.id);
                                },
                                `Activated ${asset.asset_code} on Stellar`
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                          >
                            <Play className="h-3 w-3" /> Activate
                          </button>
                        )}
                        {asset.status === "active" && (
                          <>
                            <button
                              onClick={() =>
                                runAction(
                                  async () => {
                                    await api.freezeAsset(asset.id, "Manual compliance pause");
                                  },
                                  `Froze ${asset.asset_code}`
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                            >
                              <Lock className="h-3 w-3" /> Freeze
                            </button>
                            <button
                              onClick={() =>
                                runAction(
                                  async () => {
                                    await api.matureAsset(asset.id, "Instrument maturity reached");
                                  },
                                  `Marked ${asset.asset_code} matured`
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                            >
                              Mature
                            </button>
                          </>
                        )}
                        {asset.status === "frozen" && (
                          <button
                            onClick={() =>
                              runAction(
                                async () => {
                                  await api.unfreezeAsset(asset.id, "Compliance hold cleared");
                                },
                                `Unfroze ${asset.asset_code}`
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                          >
                            <Unlock className="h-3 w-3" /> Unfreeze
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Forms: Configure Asset + Mint Supply */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runAction(
              async () => {
                await api.createAsset({
                  asset_code: assetCode.toUpperCase(),
                  instrument_type: instrumentType,
                  supply_cap: supplyCap,
                  auth_required: authRequired,
                  auth_revocable: authRevocable,
                  clawback_enabled: clawbackEnabled,
                });
              },
              `Created draft asset ${assetCode.toUpperCase()}`
            );
          }}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">Configure New RWA Instrument</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Stellar Asset Code (max 12)
              </label>
              <input
                value={assetCode}
                onChange={(e) => setAssetCode(e.target.value)}
                maxLength={12}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono-num uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Instrument Type
              </label>
              <select
                value={instrumentType}
                onChange={(e) => setInstrumentType(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
              >
                <option value="corporate_note">Corporate Note</option>
                <option value="commercial_paper">Commercial Paper</option>
                <option value="bond">High-Yield Bond</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Supply Cap (Exact Decimal)
            </label>
            <input
              value={supplyCap}
              onChange={(e) => setSupplyCap(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono-num"
            />
          </div>
          <div className="flex flex-wrap gap-4 text-xs text-slate-700 pt-1">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={authRequired}
                onChange={(e) => setAuthRequired(e.target.checked)}
              />
              AUTH_REQUIRED
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={authRevocable}
                onChange={(e) => setAuthRevocable(e.target.checked)}
              />
              AUTH_REVOCABLE
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={clawbackEnabled}
                onChange={(e) => setClawbackEnabled(e.target.checked)}
              />
              CLAWBACK_ENABLED
            </label>
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Create Draft Instrument
          </button>
        </form>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!mintAssetId) return;
            runAction(
              async () => {
                await api.mintAsset(mintAssetId, {
                  amount: mintAmount,
                  destination_account_id: mintDestination,
                });
              },
              `Minted ${mintAmount} tokens to ${truncateAddress(mintDestination)}`
            );
          }}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
        >
          <div className="flex items-center gap-2">
            <Coins className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-semibold text-slate-900">Mint Tokenized Supply</h2>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Target Asset</label>
            <select
              value={mintAssetId}
              onChange={(e) => setMintAssetId(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
            >
              {assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.asset_code} ({a.status})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Destination Stellar Account (G...)
            </label>
            <input
              value={mintDestination}
              onChange={(e) => setMintDestination(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono-num"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Mint Amount</label>
            <input
              value={mintAmount}
              onChange={(e) => setMintAmount(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono-num"
            />
          </div>
          <button
            type="submit"
            disabled={!mintAssetId}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            Submit Mint Instruction
          </button>
        </form>
      </div>

      {/* Multi-Party Clawback Governance */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Gavel className="h-4 w-4 text-amber-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Multi-Party Clawback Governance Queue
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Elevated 2-of-N HSM quorum required before on-chain clawback execution
          </span>
        </div>

        <div className="p-5 border-b border-slate-100 bg-slate-50/50">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!cbAssetId) return;
              runAction(
                async () => {
                  await api.initiateClawback(cbAssetId, {
                    target_account_id: cbTarget,
                    amount: cbAmount,
                    justification: cbJustification,
                    approvals_required: 2,
                  });
                },
                "Initiated clawback governance request (2 approvals required)"
              );
            }}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Asset</label>
              <select
                value={cbAssetId}
                onChange={(e) => setCbAssetId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs bg-white"
              >
                {assets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.asset_code}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-slate-600 mb-1">Target Wallet</label>
              <input
                value={cbTarget}
                onChange={(e) => setCbTarget(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-mono-num"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">Amount</label>
              <input
                value={cbAmount}
                onChange={(e) => setCbAmount(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-mono-num"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-slate-600 mb-1">Justification</label>
              <input
                value={cbJustification}
                onChange={(e) => setCbJustification(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={!cbAssetId}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-3 py-2 text-xs font-medium text-white hover:bg-amber-700"
              >
                <ShieldAlert className="h-3.5 w-3.5" /> Initiate
              </button>
            </div>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Target Account</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3">Justification</th>
                <th className="px-5 py-3">Quorum</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Governance Sign-Off</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clawbacks.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-6 text-center text-slate-400">
                    No clawback governance events recorded.
                  </td>
                </tr>
              ) : (
                clawbacks.map((ev) => (
                  <tr key={ev.id}>
                    <td className="px-5 py-3 font-mono-num text-xs text-slate-800">
                      {truncateAddress(ev.target_account_id, 8, 6)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono-num font-medium">
                      {formatNumber(ev.amount, 2)}
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-600 max-w-xs truncate">
                      {ev.justification}
                    </td>
                    <td className="px-5 py-3 font-mono-num text-xs">
                      {ev.approvals_received} / {ev.approvals_required}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={ev.approval_status} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      {ev.approval_status === "pending_approval" ? (
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() =>
                              runAction(
                                async () => {
                                  await api.approveClawback(ev.asset_id, ev.id, crypto.randomUUID());
                                },
                                "Recorded HSM clawback approval"
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                          >
                            <Check className="h-3 w-3" /> Sign Approval
                          </button>
                          <button
                            onClick={() =>
                              runAction(
                                async () => {
                                  await api.rejectClawback(
                                    ev.asset_id,
                                    ev.id,
                                    crypto.randomUUID(),
                                    "Rejected by governance officer"
                                  );
                                },
                                "Rejected clawback request"
                              )
                            }
                            className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        ev.stellar_tx_hash ? (
                          <TxProofBadge txHash={ev.stellar_tx_hash} />
                        ) : (
                          <span className="text-xs font-mono-num text-slate-400">Closed</span>
                        )
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Supply & Mint On-Chain Transaction Ledger */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Mint & Supply Transaction Proofs
          </h2>
          <span className="text-xs text-slate-500">
            {supplyEntries.length} recorded on-chain supply tx(s)
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Asset</th>
                <th className="px-5 py-3">Operation</th>
                <th className="px-5 py-3">Account</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Stellar TX Proof</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {supplyEntries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-6 text-center text-slate-400">
                    No mint or clawback supply transactions yet.
                  </td>
                </tr>
              ) : (
                supplyEntries.map((entry) => (
                  <tr key={entry.id}>
                    <td className="px-5 py-3 font-mono-num text-xs font-semibold text-slate-900">
                      {entry.asset_code}
                    </td>
                    <td className="px-5 py-3 capitalize text-xs font-medium text-slate-700">
                      {entry.entry_type}
                    </td>
                    <td className="px-5 py-3 font-mono-num text-xs text-slate-600">
                      {truncateAddress(entry.destination_account_id, 8, 6)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono-num text-xs font-semibold">
                      {formatNumber(entry.amount, 4)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={entry.status} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <TxProofBadge txHash={entry.stellar_tx_hash} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
