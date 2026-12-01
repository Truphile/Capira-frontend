"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { ProofReceiptModal } from "@/components/ProofReceiptModal";
import { StatusBadge } from "@/components/StatusBadge";
import { TxProofBadge } from "@/components/TxProofBadge";
import { api, downloadJsonFile, formatNumber, truncateAddress } from "@/lib/api";
import type {
  CorporateAction,
  CorporateActionProofBundle,
  ProofListResponse,
  TransactionProof,
} from "@/lib/types";

const TX_TYPE_FILTERS = [
  { key: "", label: "All Proofs" },
  { key: "mint", label: "Mint" },
  { key: "asset_config", label: "Asset Flags" },
  { key: "trustline_auth", label: "Trustline Auth" },
  { key: "soroban_commitment", label: "Soroban Anchor" },
  { key: "disbursement_payout", label: "Disbursement" },
  { key: "clawback", label: "Clawback" },
];

export default function ProofsPage() {
  const [data, setData] = useState<ProofListResponse | null>(null);
  const [actions, setActions] = useState<CorporateAction[]>([]);
  const [selectedActionId, setSelectedActionId] = useState("");
  const [bundle, setBundle] = useState<CorporateActionProofBundle | null>(null);
  const [txTypeFilter, setTxTypeFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selectedProof, setSelectedProof] = useState<TransactionProof | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifyingBundle, setVerifyingBundle] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [pRes, caRes] = await Promise.all([
        api.listProofs(txTypeFilter ? { tx_type: txTypeFilter } : undefined),
        api.listCorporateActions(),
      ]);
      setData(pRes);
      const anchored = caRes.corporate_actions.filter(
        (c) => c.status === "finalized" || c.status === "paid"
      );
      setActions(anchored);
      if (anchored.length > 0) {
        setSelectedActionId((prev) => prev || anchored[0].id);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load transaction proofs");
    } finally {
      setLoading(false);
    }
  }, [txTypeFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleFetchBundle = async (download: boolean) => {
    if (!selectedActionId) return;
    setVerifyingBundle(true);
    setError(null);
    try {
      const res = await api.getCorporateActionProofBundle(selectedActionId);
      setBundle(res);
      if (download) {
        downloadJsonFile(
          `capira-audit-proof-bundle-${res.asset.asset_code}-${selectedActionId.slice(0, 8)}.json`,
          res
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate proof bundle");
    } finally {
      setVerifyingBundle(false);
    }
  };

  const filteredProofs = (data?.proofs || []).filter((p) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      (p.stellar_tx_hash || "").toLowerCase().includes(q) ||
      (p.soroban_tx_hash || "").toLowerCase().includes(q) ||
      (p.commitment_hash || "").toLowerCase().includes(q) ||
      (p.target_account_id || "").toLowerCase().includes(q) ||
      (p.asset_code || "").toLowerCase().includes(q) ||
      p.receipt_sha256.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Cryptographic Verification · Stellar & Soroban Ledger
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 mt-0.5">
            Proof of Transaction & Audit Receipts
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Every mint, trustline authorization, Soroban commitment anchor, payout, and clawback
            verifiable with full 64-char hashes and tamper-evident SHA-256 receipts.
          </p>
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

      {/* Network & Soroban Contract Summary Strip */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Total Verifiable Proofs
          </div>
          <div className="mt-1.5 text-2xl font-semibold font-mono-num text-slate-900">
            {data?.total_proofs ?? "—"}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Across Modules 1, 2, 3, 4 & 5
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Ledger Broadcast Mode
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <span className="text-lg font-semibold uppercase font-mono-num text-slate-900">
              {data?.network_mode ?? "—"}
            </span>
            <StatusBadge
              status={data?.network_mode === "simulated" ? "pending" : "active"}
              label={data?.network_mode === "simulated" ? "Simulated Ledger" : "Live On-Chain"}
            />
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Explorer: {data?.explorer_base_url || "stellar.expert/explorer/testnet"}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-[#0B1120] p-4 text-white shadow-xs">
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Soroban Commitment Registry
          </div>
          <div className="mt-1.5 font-mono-num text-xs text-indigo-300 break-all">
            {truncateAddress(data?.soroban_registry_contract_id, 14, 10)}
          </div>
          {data?.soroban_registry_contract_id && (
            <a
              href={`${data.explorer_base_url}/contract/${data.soroban_registry_contract_id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs text-emerald-400 hover:underline"
            >
              View Contract on Stellar Expert <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>

      {/* Corporate Action End-to-End Audit Proof Bundle Verifier */}
      <div className="rounded-xl border border-indigo-200 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-600" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Corporate Action Cryptographic Proof Bundle (End-to-End Audit Receipt)
              </h2>
              <p className="text-xs text-slate-500">
                Verifies snapshot ledger sequence, Soroban SHA-256 payment commitment, individual
                Stellar payout hashes, and 3-way accounting reconciliation in one downloadable JSON
                artifact.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedActionId}
              onChange={(e) => setSelectedActionId(e.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs bg-white font-mono-num"
            >
              {actions.length === 0 ? (
                <option value="">No finalized corporate actions</option>
              ) : (
                actions.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.action_type.toUpperCase()} · {formatNumber(a.declared_amount, 2)}{" "}
                    {a.payout_currency} ({a.id.slice(0, 8)})
                  </option>
                ))
              )}
            </select>
            <button
              onClick={() => handleFetchBundle(false)}
              disabled={!selectedActionId || verifyingBundle}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
            >
              <FileCheck2 className="h-3.5 w-3.5" /> Verify Proof Bundle
            </button>
            <button
              onClick={() => handleFetchBundle(true)}
              disabled={!selectedActionId || verifyingBundle}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" /> Download JSON Bundle
            </button>
          </div>
        </div>

        {bundle && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span className="font-semibold text-slate-900">
                  {bundle.asset.asset_code} · {bundle.corporate_action.action_type.toUpperCase()}
                </span>
                <StatusBadge
                  status={
                    bundle.soroban_commitment.verified_on_chain ? "reconciled" : "pending"
                  }
                  label={
                    bundle.soroban_commitment.verified_on_chain
                      ? "Soroban SHA-256 Verified"
                      : "Pending Anchor"
                  }
                />
                {bundle.reconciliation_report?.is_reconciled && (
                  <StatusBadge status="reconciled" label="3-Way Exact Match" />
                )}
              </div>
              <span className="font-mono-num text-[11px] text-slate-500">
                Bundle SHA-256: {bundle.bundle_sha256.slice(0, 18)}…
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="rounded-lg bg-white p-3 border border-slate-200">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Soroban Anchor TX
                </div>
                <div className="mt-1.5">
                  <TxProofBadge
                    txHash={bundle.soroban_commitment.soroban_tx_hash}
                    explorerUrl={bundle.soroban_commitment.explorer_tx_url}
                  />
                </div>
              </div>
              <div className="rounded-lg bg-white p-3 border border-slate-200">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Payment Array SHA-256 Hash
                </div>
                <div className="mt-1.5 font-mono-num text-[11px] text-slate-800 break-all">
                  {bundle.soroban_commitment.recomputed_hash.slice(0, 32)}…
                </div>
              </div>
              <div className="rounded-lg bg-white p-3 border border-slate-200">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  Verified Holder Payouts
                </div>
                <div className="mt-1.5 font-mono-num font-semibold text-slate-900">
                  {bundle.disbursement_proofs.filter((d) => d.stellar_tx_hash).length} /{" "}
                  {bundle.disbursement_proofs.length} confirmed on Stellar
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Unified Proof Ledger Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {TX_TYPE_FILTERS.map((f) => (
              <button
                key={f.key || "all"}
                onClick={() => setTxTypeFilter(f.key)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  txTypeFilter === f.key
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="relative w-64">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tx hash, wallet, asset..."
              className="w-full rounded-lg border border-slate-200 pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Asset</th>
                <th className="px-5 py-3">Target Account / Contract</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3">Transaction Hash Proof</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProofs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-slate-400">
                    No transaction proofs match the current filter.
                  </td>
                </tr>
              ) : (
                filteredProofs.map((proof) => {
                  const txHash = proof.soroban_tx_hash || proof.stellar_tx_hash;
                  return (
                    <tr
                      key={proof.proof_id}
                      onClick={() => setSelectedProof(proof)}
                      className="cursor-pointer hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-3">
                        <span className="text-xs font-semibold capitalize text-slate-900">
                          {proof.tx_type.replace(/_/g, " ")}
                        </span>
                        <div className="text-[10px] font-mono-num text-slate-400">
                          {proof.module}
                        </div>
                      </td>
                      <td className="px-5 py-3 font-mono-num text-xs font-semibold text-slate-800">
                        {proof.asset_code || "—"}
                      </td>
                      <td className="px-5 py-3 font-mono-num text-xs text-slate-600">
                        {truncateAddress(proof.target_account_id, 8, 6)}
                      </td>
                      <td className="px-5 py-3 text-right font-mono-num text-xs font-medium text-slate-900">
                        {proof.amount ? `${formatNumber(proof.amount, 4)} ${proof.currency || ""}` : "—"}
                      </td>
                      <td className="px-5 py-3">
                        <TxProofBadge
                          txHash={txHash}
                          explorerUrl={proof.explorer_tx_url}
                          onInspect={() => setSelectedProof(proof)}
                        />
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={proof.status} />
                      </td>
                      <td
                        className="px-5 py-3 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => setSelectedProof(proof)}
                          className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                        >
                          <FileCheck2 className="h-3 w-3" /> Proof
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ProofReceiptModal proof={selectedProof} onClose={() => setSelectedProof(null)} />
    </div>
  );
}
