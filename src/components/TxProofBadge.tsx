"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, FileCheck2 } from "lucide-react";
import { getStellarExplorerTxUrl, truncateAddress } from "@/lib/api";

interface TxProofBadgeProps {
  txHash: string | null | undefined;
  explorerUrl?: string | null;
  label?: string;
  onInspect?: () => void;
}

export function TxProofBadge({ txHash, explorerUrl, label, onInspect }: TxProofBadgeProps) {
  const [copied, setCopied] = useState(false);

  if (!txHash) {
    return <span className="text-xs text-slate-400">—</span>;
  }

  const href = explorerUrl || getStellarExplorerTxUrl(txHash);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(txHash);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-mono-num text-slate-700">
      {label && <span className="text-[10px] uppercase font-sans text-slate-400">{label}</span>}
      <span title={txHash} className="text-slate-800">
        {truncateAddress(txHash, 8, 6)}
      </span>
      <button
        type="button"
        onClick={handleCopy}
        title="Copy full 64-char transaction hash"
        className="text-slate-400 hover:text-indigo-600 transition-colors"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        title="Inspect transaction on Stellar Expert"
        className="text-slate-400 hover:text-indigo-600 transition-colors"
      >
        <ExternalLink className="h-3.5 w-3.5" />
      </a>
      {onInspect && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onInspect();
          }}
          title="Open Proof-of-Transaction Receipt"
          className="text-indigo-600 hover:text-indigo-800 transition-colors"
        >
          <FileCheck2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
