"use client";

import { useState } from "react";
import { Check, CheckCircle2, Copy, Download, ExternalLink, ShieldCheck, X } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { downloadJsonFile, formatNumber } from "@/lib/api";
import type { TransactionProof } from "@/lib/types";

interface ProofReceiptModalProps {
  proof: TransactionProof | null;
  onClose: () => void;
}

export function ProofReceiptModal({ proof, onClose }: ProofReceiptModalProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!proof) return null;

  const primaryHash = proof.soroban_tx_hash || proof.stellar_tx_hash || "";

  const copyValue = async (key: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedField(key);
      setTimeout(() => setCopiedField(null), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-[#0B1120] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
            <div>
              <h3 className="text-sm font-semibold">Proof-of-Transaction Audit Receipt</h3>
              <p className="text-[11px] text-slate-400 font-mono-num">{proof.proof_id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span className="font-semibold text-slate-900 capitalize">
                {proof.tx_type.replace(/_/g, " ")}
              </span>
              <StatusBadge status={proof.status} />
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-700">
                Network: {proof.network_mode}
              </span>
              {proof.reconciled && (
                <StatusBadge status="reconciled" label="3-Way Reconciled" />
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">Module</div>
              <div className="mt-1 font-mono-num font-medium text-slate-800">{proof.module}</div>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Asset & Amount
              </div>
              <div className="mt-1 font-mono-num font-semibold text-slate-900">
                {proof.amount ? `${formatNumber(proof.amount, 7)} ` : ""}
                {proof.currency || proof.asset_code || "—"}
              </div>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">Timestamp (UTC)</div>
              <div className="mt-1 font-mono-num text-slate-800">{proof.timestamp}</div>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Ledger Sequence
              </div>
              <div className="mt-1 font-mono-num text-slate-800">
                {proof.ledger_sequence ? `#${proof.ledger_sequence}` : "Recorded on-chain"}
              </div>
            </div>
          </div>

          {/* Cryptographic Hashes */}
          <div className="space-y-2.5">
            {primaryHash && (
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {proof.soroban_tx_hash ? "Soroban Transaction Hash" : "Stellar Transaction Hash"}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyValue("tx", primaryHash)}
                      className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                    >
                      {copiedField === "tx" ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Copy
                        </>
                      )}
                    </button>
                    {proof.explorer_tx_url && (
                      <a
                        href={proof.explorer_tx_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                      >
                        Stellar Expert <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
                <div className="font-mono-num text-[11px] text-slate-900 break-all bg-slate-50 rounded p-2">
                  {primaryHash}
                </div>
              </div>
            )}

            {proof.commitment_hash && (
              <div className="rounded-lg border border-indigo-200 bg-indigo-50/40 p-3">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-indigo-700">
                    Soroban SHA-256 Payment Array Commitment
                  </span>
                  <button
                    onClick={() => copyValue("commit", proof.commitment_hash || "")}
                    className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                  >
                    {copiedField === "commit" ? "Copied" : "Copy"}
                  </button>
                </div>
                <div className="font-mono-num text-[11px] text-indigo-950 break-all">
                  {proof.commitment_hash}
                </div>
              </div>
            )}

            {proof.target_account_id && (
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Target Account / Contract ID
                </div>
                <div className="font-mono-num text-[11px] text-slate-800 break-all">
                  {proof.target_account_id}
                </div>
              </div>
            )}

            {proof.idempotency_key && (
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Deterministic Payment Idempotency Key (SHA-256)
                </div>
                <div className="font-mono-num text-[11px] text-slate-800 break-all">
                  {proof.idempotency_key}
                </div>
              </div>
            )}

            <div className="rounded-lg border border-slate-200 bg-slate-900 text-slate-200 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Receipt Integrity Fingerprint (SHA-256)
              </div>
              <div className="font-mono-num text-[11px] text-emerald-400 break-all">
                {proof.receipt_sha256}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-3.5">
          <span className="text-[11px] text-slate-500">
            {proof.network_mode === "simulated"
              ? "Simulated ledger hash — switch STELLAR_MODE=testnet for live Horizon/Soroban broadcast"
              : "Live Stellar on-chain transaction"}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                downloadJsonFile(
                  `capira-tx-proof-${proof.tx_type}-${primaryHash.slice(0, 10)}.json`,
                  proof
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
            >
              <Download className="h-3.5 w-3.5" /> Download JSON Receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
