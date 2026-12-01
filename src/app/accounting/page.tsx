"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BookOpenCheck,
  CheckCircle2,
  Download,
  RefreshCw,
  Scale,
  XCircle,
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { api, formatNumber, truncateAddress } from "@/lib/api";
import type {
  CorporateAction,
  JournalEntry,
  ReconciliationReport,
  TaxWithholdingRecord,
} from "@/lib/types";

export default function AccountingPage() {
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [taxRecords, setTaxRecords] = useState<TaxWithholdingRecord[]>([]);
  const [reconciliations, setReconciliations] = useState<ReconciliationReport[]>([]);
  const [actions, setActions] = useState<CorporateAction[]>([]);
  const [selectedActionId, setSelectedActionId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [jRes, tRes, rRes, caRes] = await Promise.all([
        api.listJournal(),
        api.listTaxWithholding(),
        api.listReconciliations(),
        api.listCorporateActions(),
      ]);
      setJournal(jRes.entries);
      setTaxRecords(tRes.records);
      setReconciliations(rRes.reconciliation_reports);
      const reconEligible = caRes.corporate_actions.filter(
        (c) => c.status === "finalized" || c.status === "paid"
      );
      setActions(reconEligible);
      if (reconEligible.length > 0) {
        setSelectedActionId((prev) => prev || reconEligible[0].id);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load accounting ledger");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleReconcile = async () => {
    if (!selectedActionId) return;
    setError(null);
    setNotice(null);
    try {
      const res = await api.reconcileAction(selectedActionId);
      const rep = res.reconciliation_report;
      setNotice(
        rep.is_reconciled
          ? "Exact 3-way match confirmed (Modules 3, 4, and 5 agree with 0 discrepancy)."
          : `DISCREPANCY DETECTED: ${rep.discrepancy_amount} — finance team alerted.`
      );
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Reconciliation failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Module 5 · Financial Accounting & Reporting Core
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 mt-0.5">
            Double-Entry Journal, Tax Withholding & 3-Way Reconciliation
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          <a
            href={api.getExportCsvUrl()}
            download="capira_journal_export.csv"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
          >
            <Download className="h-4 w-4" /> Export Audit CSV
          </a>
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

      {/* 3-Way Reconciliation Engine */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-violet-600" />
            <h2 className="text-sm font-semibold text-slate-900">
              Exact-Match 3-Way Reconciliation (M3 Distribution ↔ M4 Disbursement ↔ M5 Journal)
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={selectedActionId}
              onChange={(e) => setSelectedActionId(e.target.value)}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs bg-white font-mono-num"
            >
              {actions.length === 0 ? (
                <option value="">No finalized actions</option>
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
              onClick={handleReconcile}
              disabled={!selectedActionId}
              className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-violet-700 disabled:opacity-50"
            >
              Run Exact Reconcile
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Corporate Action</th>
                <th className="px-5 py-3 text-right">M3 Distribution</th>
                <th className="px-5 py-3 text-right">M4 Confirmed</th>
                <th className="px-5 py-3 text-right">M5 Journal</th>
                <th className="px-5 py-3 text-right">Discrepancy</th>
                <th className="px-5 py-3">Soroban</th>
                <th className="px-5 py-3">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reconciliations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-6 text-center text-slate-400">
                    No reconciliation reports generated yet.
                  </td>
                </tr>
              ) : (
                reconciliations.map((rep) => (
                  <tr key={rep.id}>
                    <td className="px-5 py-3 font-mono-num text-xs">
                      {truncateAddress(rep.corporate_action_id, 8, 6)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono-num">
                      {formatNumber(rep.distribution_total, 7)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono-num">
                      {formatNumber(rep.disbursement_total, 7)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono-num">
                      {formatNumber(rep.journal_total, 7)}
                    </td>
                    <td
                      className={`px-5 py-3 text-right font-mono-num font-semibold ${
                        rep.is_reconciled ? "text-emerald-700" : "text-rose-600"
                      }`}
                    >
                      {formatNumber(rep.discrepancy_amount, 7)}
                    </td>
                    <td className="px-5 py-3">
                      {rep.soroban_commitment_verified ? (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-700 font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Anchored
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                          <XCircle className="h-3.5 w-3.5" /> Unverified
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge
                        status={rep.is_reconciled ? "reconciled" : "discrepancy"}
                        label={rep.is_reconciled ? "Exact Match" : "Discrepancy"}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Double-Entry Journal Ledger */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpenCheck className="h-4 w-4 text-indigo-600" />
            <h2 className="text-sm font-semibold text-slate-900">Double-Entry General Ledger</h2>
          </div>
          <span className="text-xs text-slate-500">{journal.length} journal posting(s)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Source Module</th>
                <th className="px-5 py-3">Debit Account</th>
                <th className="px-5 py-3">Credit Account</th>
                <th className="px-5 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {journal.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-6 text-center text-slate-400">
                    No journal entries posted yet.
                  </td>
                </tr>
              ) : (
                journal.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <StatusBadge status="verified" label={e.entry_type.replace(/_/g, " ")} />
                    </td>
                    <td className="px-5 py-3 text-xs font-mono-num text-slate-500">
                      {e.source_module}
                    </td>
                    <td className="px-5 py-3 text-xs font-mono-num text-slate-800">
                      {e.debit_account}
                    </td>
                    <td className="px-5 py-3 text-xs font-mono-num text-slate-800">
                      {e.credit_account}
                    </td>
                    <td className="px-5 py-3 text-right font-mono-num font-semibold text-slate-900">
                      {formatNumber(e.amount, 7)} {e.currency}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Jurisdiction Tax Withholding Ledger */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Tax Withholding Schedule (Per Jurisdiction)
          </h2>
          <span className="text-xs text-slate-500">
            Exact Decimal invariant: net = gross − withheld
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Payment Instruction</th>
                <th className="px-5 py-3">Jurisdiction</th>
                <th className="px-5 py-3 text-right">Rate</th>
                <th className="px-5 py-3 text-right">Gross</th>
                <th className="px-5 py-3 text-right">Withheld</th>
                <th className="px-5 py-3 text-right">Net Payout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {taxRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-6 text-center text-slate-400">
                    No tax withholding records yet.
                  </td>
                </tr>
              ) : (
                taxRecords.map((t) => (
                  <tr key={t.id}>
                    <td className="px-5 py-3 font-mono-num text-xs text-slate-600">
                      {truncateAddress(t.payment_instruction_id, 8, 6)}
                    </td>
                    <td className="px-5 py-3 font-semibold text-xs text-slate-900">
                      {t.jurisdiction}
                    </td>
                    <td className="px-5 py-3 text-right font-mono-num text-xs">
                      {(Number(t.withholding_rate) * 100).toFixed(2)}%
                    </td>
                    <td className="px-5 py-3 text-right font-mono-num">
                      {formatNumber(t.gross_amount, 7)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono-num text-amber-700">
                      {formatNumber(t.withheld_amount, 7)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono-num font-semibold text-emerald-700">
                      {formatNumber(t.net_amount, 7)}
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
