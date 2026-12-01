"use client";

import React from "react";

const STATUS_STYLES: Record<string, string> = {
  // Positive / Terminal Success
  active: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  authorized_on_chain: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  executed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  reconciled: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  verified: "bg-sky-50 text-sky-700 ring-sky-600/20",

  // In-Progress / Scheduled / Review
  draft: "bg-slate-100 text-slate-700 ring-slate-500/20",
  scheduled: "bg-slate-100 text-slate-700 ring-slate-500/20",
  queued: "bg-slate-100 text-slate-700 ring-slate-500/20",
  pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
  pending_approval: "bg-amber-50 text-amber-700 ring-amber-600/20",
  snapshot_in_progress: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  snapshot_complete: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  calculated: "bg-violet-50 text-violet-700 ring-violet-600/20",
  finalized: "bg-blue-50 text-blue-700 ring-blue-600/20",
  submitted: "bg-blue-50 text-blue-700 ring-blue-600/20",
  in_progress: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  retry_scheduled: "bg-amber-50 text-amber-700 ring-amber-600/20",
  matured: "bg-slate-200 text-slate-800 ring-slate-600/20",

  // Warnings / Errors / Restricted
  frozen: "bg-rose-50 text-rose-700 ring-rose-600/20",
  restricted: "bg-rose-50 text-rose-700 ring-rose-600/20",
  rejected: "bg-rose-50 text-rose-700 ring-rose-600/20",
  failed: "bg-rose-50 text-rose-700 ring-rose-600/20",
  snapshot_failed: "bg-rose-50 text-rose-700 ring-rose-600/20",
  dead_letter: "bg-rose-100 text-rose-800 ring-rose-600/30",
  completed_with_dead_letters: "bg-amber-50 text-amber-800 ring-amber-600/30",
  expired: "bg-slate-100 text-slate-500 ring-slate-400/20",
  discrepancy: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const style = STATUS_STYLES[status] || "bg-slate-100 text-slate-700 ring-slate-500/20";
  const text = label || status.replace(/_/g, " ");
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${style}`}
    >
      {text}
    </span>
  );
}
