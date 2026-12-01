"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertOctagon, Play, RefreshCw, RotateCw, Send } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { TxProofBadge } from "@/components/TxProofBadge";
import { api, formatNumber, truncateAddress } from "@/lib/api";
import type { DeadLetterPayment, DisbursementRun, PaymentInstruction } from "@/lib/types";

export default function DisbursementPage() {
  const [runs, setRuns] = useState<DisbursementRun[]>([]);
  const [selectedRunId, setSelectedRunId] = useState<string>("");
  const [instructions, setInstructions] = useState<PaymentInstruction[]>([]);
  const [deadLetters, setDeadLetters] = useState<DeadLetterPayment[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadRuns = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.listDisbursementRuns();
      setRuns(res.disbursement_runs);
      if (res.disbursement_runs.length > 0) {
        setSelectedRunId((prev) => prev || res.disbursement_runs[0].id);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load disbursement runs");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadRunDetails = useCallback(async (runId: string, filter: string) => {
    if (!runId) return;
    try {
      const [instRes, dlRes] = await Promise.all([
        api.listInstructions(runId, filter || undefined),
        api.listDeadLetters(runId),
      ]);
      setInstructions(instRes.instructions);
      setDeadLetters(dlRes.dead_letters);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load payment instructions");
    }
  }, []);

  useEffect(() => {
    loadRuns();
  }, [loadRuns]);

  useEffect(() => {
    if (selectedRunId) {
      loadRunDetails(selectedRunId, statusFilter);
    }
  }, [selectedRunId, statusFilter, loadRunDetails]);

  const runAction = async (fn: () => Promise<void>, msg: string) => {
    setError(null);
    setNotice(null);
    try {
      await fn();
      setNotice(msg);
      await loadRuns();
      if (selectedRunId) await loadRunDetails(selectedRunId, statusFilter);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Disbursement action failed");
    }
  };

  const selectedRun = runs.find((r) => r.id === selectedRunId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Module 4 · Disbursement & Queueing Pipeline
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 mt-0.5">
            Idempotent Bulk Payout Execution & Dead-Letter Queue
          </h1>
        </div>
        <button
          onClick={loadRuns}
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

      {/* Runs List */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Send className="h-4 w-4 text-sky-600" />
            <h2 className="text-sm font-semibold text-slate-900">Disbursement Runs</h2>
          </div>
          <span className="text-xs text-slate-500">
            Click a run to inspect per-wallet payment instructions
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Run ID</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Progress</th>
                <th className="px-5 py-3">Fee Strategy</th>
                <th className="px-5 py-3 text-right">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {runs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-slate-400">
                    No disbursement runs yet. Finalize a Corporate Action in Module 3 to trigger a
                    run.
                  </td>
                </tr>
              ) : (
                runs.map((run) => {
                  const pct =
                    run.total_instructions > 0
                      ? Math.round((run.confirmed_count / run.total_instructions) * 100)
                      : 0;
                  const isSelected = run.id === selectedRunId;
                  return (
                    <tr
                      key={run.id}
                      onClick={() => setSelectedRunId(run.id)}
                      className={`cursor-pointer ${
                        isSelected ? "bg-indigo-50/50" : "hover:bg-slate-50/70"
                      }`}
                    >
                      <td className="px-5 py-3.5 font-mono-num text-xs font-medium text-slate-900">
                        {truncateAddress(run.id, 8, 6)}
                        <div className="text-[11px] font-normal text-slate-400">
                          Action: {truncateAddress(run.corporate_action_id, 6, 4)}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={run.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="w-40">
                          <div className="flex justify-between text-xs font-mono-num mb-1">
                            <span className="text-emerald-700">{run.confirmed_count} ok</span>
                            <span className="text-slate-500">
                              {run.failed_count > 0 ? `${run.failed_count} err · ` : ""}
                              {run.total_instructions} total
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-mono-num text-slate-600">
                        {run.fee_strategy
                          ? `${run.fee_strategy.base_fee_stroops} stroops (×${run.fee_strategy.fee_bump_multiplier})`
                          : "—"}
                      </td>
                      <td
                        className="px-5 py-3.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex gap-1.5">
                          {(run.status === "queued" || run.status === "in_progress") && (
                            <button
                              onClick={() =>
                                runAction(async () => {
                                  await api.processDisbursementRun(run.id);
                                }, "Processed disbursement run idempotently")
                              }
                              className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700"
                            >
                              <Play className="h-3 w-3" /> Process Run
                            </button>
                          )}
                          {run.failed_count > 0 && (
                            <button
                              onClick={() =>
                                runAction(async () => {
                                  const r = await api.retryFailedInstructions(run.id);
                                  setNotice(`Re-queued ${r.retried_count} retryable instruction(s)`);
                                }, "Retried eligible failed instructions")
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 hover:bg-amber-100"
                            >
                              <RotateCw className="h-3 w-3" /> Retry Failed
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Run Instructions */}
      {selectedRun && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Payment Instructions — Run {truncateAddress(selectedRun.id, 8, 6)}
            </h2>
            <div className="flex items-center gap-1.5 text-xs">
              {["", "queued", "confirmed", "retry_scheduled", "dead_letter"].map((st) => (
                <button
                  key={st || "all"}
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-md px-2.5 py-1 font-medium capitalize ${
                    statusFilter === st
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {st ? st.replace(/_/g, " ") : "All"}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Holder Wallet</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                  <th className="px-5 py-3">Idempotency Key</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Stellar TX / Error</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {instructions.map((inst) => (
                  <tr key={inst.id}>
                    <td className="px-5 py-3 font-mono-num text-xs text-slate-900">
                      {truncateAddress(inst.holder_account_id, 10, 6)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono-num font-medium">
                      {formatNumber(inst.amount, 7)}
                    </td>
                    <td className="px-5 py-3 font-mono-num text-[11px] text-slate-500">
                      {inst.idempotency_key.slice(0, 14)}…
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={inst.status} />
                    </td>
                    <td className="px-5 py-3 text-xs font-mono-num text-slate-500">
                      {inst.stellar_tx_hash ? (
                        <TxProofBadge txHash={inst.stellar_tx_hash} />
                      ) : (
                        inst.last_error || "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Dead Letters */}
      {deadLetters.length > 0 && (
        <div className="rounded-xl border border-rose-200 bg-white shadow-xs overflow-hidden">
          <div className="border-b border-rose-100 bg-rose-50/70 px-5 py-3.5 flex items-center gap-2">
            <AlertOctagon className="h-4 w-4 text-rose-600" />
            <h2 className="text-sm font-semibold text-rose-900">
              Dead-Letter Escalations ({deadLetters.length})
            </h2>
          </div>
          <div className="divide-y divide-rose-100">
            {deadLetters.map((dl) => (
              <div key={dl.id} className="px-5 py-3 flex items-center justify-between text-xs">
                <div>
                  <span className="font-mono-num font-semibold text-slate-900">
                    {truncateAddress(dl.holder_account_id, 10, 6)}
                  </span>{" "}
                  · <span className="font-mono-num">{formatNumber(dl.amount, 7)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status="dead_letter" label={dl.failure_reason} />
                  {dl.escalated_to_compliance && (
                    <span className="text-rose-700 font-medium">Escalated to Compliance</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
