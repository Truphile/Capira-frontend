"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Ban, Radar, RefreshCw, ShieldCheck, UserCheck } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { TxProofBadge } from "@/components/TxProofBadge";
import { api, truncateAddress } from "@/lib/api";
import type {
  ComplianceDriftEvent,
  ComplianceProvider,
  OnChainAuthorizationRecord,
  TokenizedAsset,
  WalletApproval,
} from "@/lib/types";

export default function CompliancePage() {
  const [providers, setProviders] = useState<ComplianceProvider[]>([]);
  const [wallets, setWallets] = useState<WalletApproval[]>([]);
  const [authRecords, setAuthRecords] = useState<OnChainAuthorizationRecord[]>([]);
  const [driftEvents, setDriftEvents] = useState<ComplianceDriftEvent[]>([]);
  const [assets, setAssets] = useState<TokenizedAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Verify wallet form
  const [walletAddr, setWalletAddr] = useState(
    "GAINSTITUTIONEPSILON000000000000000000000000000000000005"
  );
  const [selectedAsset, setSelectedAsset] = useState("");
  const [selectedProvider, setSelectedProvider] = useState("");
  const [jurisdiction, setJurisdiction] = useState("UK");

  // Add provider form
  const [provName, setProvName] = useState("Elliptic AML Monitor");
  const [adapterType, setAdapterType] = useState("chainalysis");
  const [apiUrl, setApiUrl] = useState("https://api.elliptic.co/v2");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [pRes, wRes, dRes, aRes, authRes] = await Promise.all([
        api.listProviders(),
        api.listWallets(),
        api.listDrift(),
        api.listAssets(),
        api.listAuthorizations(),
      ]);
      setProviders(pRes.providers);
      setWallets(wRes.wallets);
      setDriftEvents(dRes.drift_events);
      setAssets(aRes.assets);
      setAuthRecords(authRes.authorization_records);
      if (aRes.assets.length > 0) setSelectedAsset((prev) => prev || aRes.assets[0].id);
      if (pRes.providers.length > 0) setSelectedProvider((prev) => prev || pRes.providers[0].id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load compliance data");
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
      setError(e instanceof Error ? e.message : "Action failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Module 2 · Compliance & Ledger Guard
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 mt-0.5">
            KYC/AML Eligibility & Drift Reconciliation
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() =>
              runAction(async () => {
                const res = await api.scanDrift();
                setNotice(
                  `Drift scan complete: ${res.detected_count} new divergence event(s) detected.`
                );
              }, "Compliance drift scan executed")
            }
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Radar className="h-4 w-4" /> Run Drift Scan Now
          </button>
          <button
            onClick={load}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>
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

      {/* Verify Wallet & Register Provider */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!selectedAsset || !selectedProvider) return;
            runAction(
              async () => {
                await api.verifyWallet(walletAddr, {
                  asset_id: selectedAsset,
                  provider_id: selectedProvider,
                  jurisdiction,
                  auto_authorize_on_chain: true,
                });
              },
              `Verified & authorized ${truncateAddress(walletAddr)} on-chain`
            );
          }}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3.5"
        >
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Verify & Authorize Holder Wallet
            </h2>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Stellar Wallet Public Key
            </label>
            <input
              value={walletAddr}
              onChange={(e) => setWalletAddr(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono-num"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Asset</label>
              <select
                value={selectedAsset}
                onChange={(e) => setSelectedAsset(e.target.value)}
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
              <label className="block text-xs font-medium text-slate-600 mb-1">Provider</label>
              <select
                value={selectedProvider}
                onChange={(e) => setSelectedProvider(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs bg-white"
              >
                {providers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.provider_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Jurisdiction</label>
              <select
                value={jurisdiction}
                onChange={(e) => setJurisdiction(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs bg-white"
              >
                {["US", "UK", "EU", "DE", "CH", "SG", "NG", "AE"].map((j) => (
                  <option key={j} value={j}>
                    {j}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={!selectedAsset || !selectedProvider}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            Run KYC Adapter & Authorize Trustline
          </button>
        </form>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runAction(
              async () => {
                await api.createProvider({
                  provider_name: provName,
                  adapter_type: adapterType,
                  api_base_url: apiUrl,
                });
              },
              `Registered KYC/AML provider ${provName}`
            );
          }}
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3.5"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Register KYC/AML Registry Adapter
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Provider Name</label>
              <input
                value={provName}
                onChange={(e) => setProvName(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Adapter Key</label>
              <select
                value={adapterType}
                onChange={(e) => setAdapterType(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm bg-white"
              >
                <option value="sumsub">sumsub</option>
                <option value="chainalysis">chainalysis</option>
                <option value="mock_kyc">mock_kyc</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">API Base URL</label>
            <input
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono-num"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Add Compliance Provider
          </button>
        </form>
      </div>

      {/* Wallet Approvals Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Wallet Authorization State Machine
          </h2>
          <span className="text-xs text-slate-500">{wallets.length} tracked wallet(s)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Wallet Account</th>
                <th className="px-5 py-3">Asset</th>
                <th className="px-5 py-3">Jurisdiction</th>
                <th className="px-5 py-3">Provider Ref</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {wallets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-6 text-center text-slate-400">
                    No wallets verified yet.
                  </td>
                </tr>
              ) : (
                wallets.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-mono-num text-xs text-slate-900">
                      {truncateAddress(w.wallet_account_id, 10, 6)}
                    </td>
                    <td className="px-5 py-3 font-mono-num text-xs font-medium">
                      {assetMap[w.asset_id] || truncateAddress(w.asset_id)}
                    </td>
                    <td className="px-5 py-3 text-xs font-semibold text-slate-700">
                      {w.jurisdiction}
                    </td>
                    <td className="px-5 py-3 font-mono-num text-xs text-slate-500">
                      {w.provider_reference_id || "—"}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={w.status} />
                      {w.restriction_reason && (
                        <div className="text-[11px] text-rose-600 mt-0.5">
                          {w.restriction_reason}
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {w.status === "authorized_on_chain" && (
                        <button
                          onClick={() =>
                            runAction(
                              async () => {
                                await api.restrictWallet(w.wallet_account_id, {
                                  asset_id: w.asset_id,
                                  reason: "Manual compliance review restriction",
                                  severity: "medium",
                                });
                              },
                              `Restricted & deauthorized ${truncateAddress(w.wallet_account_id)}`
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                        >
                          <Ban className="h-3 w-3" /> Restrict
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Drift Events Monitor */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <h2 className="text-sm font-semibold text-slate-900">
              On-Chain vs Off-Chain Drift Events
            </h2>
          </div>
          <span className="text-xs text-slate-500">SLA Cadence: Every 15 minutes</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Wallet</th>
                <th className="px-5 py-3">Off-Chain</th>
                <th className="px-5 py-3">On-Chain</th>
                <th className="px-5 py-3">Resolution</th>
                <th className="px-5 py-3 text-right">Reconcile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {driftEvents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-emerald-700 text-xs">
                    All authorized wallets match on-chain Stellar trustline state — zero drift
                    detected.
                  </td>
                </tr>
              ) : (
                driftEvents.map((ev) => (
                  <tr key={ev.id}>
                    <td className="px-5 py-3 font-mono-num text-xs">
                      {truncateAddress(ev.wallet_account_id, 10, 6)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={ev.off_chain_status} />
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={ev.on_chain_status} />
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-600">
                      {ev.resolution || "Unresolved"}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {!ev.resolved_at && (
                        <div className="inline-flex gap-1.5">
                          <button
                            onClick={() =>
                              runAction(
                                async () => {
                                  await api.resolveDrift(ev.id, "reconciled_on_chain");
                                },
                                "Reconciled on-chain trustline state"
                              )
                            }
                            className="rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                          >
                            Sync On-Chain
                          </button>
                          <button
                            onClick={() =>
                              runAction(
                                async () => {
                                  await api.resolveDrift(ev.id, "reconciled_off_chain");
                                },
                                "Reconciled off-chain state to restricted"
                              )
                            }
                            className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            Restrict Off-Chain
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* On-Chain Trustline Authorization Transaction Proofs */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            On-Chain Trustline Authorization Proofs
          </h2>
          <span className="text-xs text-slate-500">
            {authRecords.length} confirmed Stellar set_trust_line_flags tx(s)
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Wallet</th>
                <th className="px-5 py-3">Asset</th>
                <th className="px-5 py-3">Operation</th>
                <th className="px-5 py-3">Confirmed At</th>
                <th className="px-5 py-3 text-right">Stellar TX Proof</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {authRecords.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-slate-400">
                    No on-chain trustline authorization transactions recorded yet.
                  </td>
                </tr>
              ) : (
                authRecords.map((rec) => (
                  <tr key={rec.id}>
                    <td className="px-5 py-3 font-mono-num text-xs text-slate-900">
                      {truncateAddress(rec.wallet_account_id, 10, 6)}
                    </td>
                    <td className="px-5 py-3 font-mono-num text-xs font-medium">
                      {(rec.asset_id && assetMap[rec.asset_id]) || truncateAddress(rec.asset_id)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge
                        status={rec.operation_type === "authorize" ? "confirmed" : "restricted"}
                        label={rec.operation_type}
                      />
                    </td>
                    <td className="px-5 py-3 font-mono-num text-xs text-slate-500">
                      {rec.confirmed_at ? new Date(rec.confirmed_at).toLocaleString() : "Pending"}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <TxProofBadge txHash={rec.stellar_tx_hash} />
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
