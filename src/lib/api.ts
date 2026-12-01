import type {
  ClawbackEvent,
  CommitmentVerification,
  ComplianceDriftEvent,
  ComplianceProvider,
  CorporateAction,
  CorporateActionProofBundle,
  DeadLetterPayment,
  DisbursementRun,
  JournalEntry,
  OnChainAuthorizationRecord,
  OverviewResponse,
  PaymentInstruction,
  ProofListResponse,
  ReconciliationReport,
  SupplyLedgerEntry,
  TaxWithholdingRecord,
  TokenizedAsset,
  WalletApproval,
} from "./types";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:8000";

export const STELLAR_EXPLORER_BASE =
  process.env.NEXT_PUBLIC_STELLAR_EXPLORER_URL?.replace(/\/$/, "") ||
  "https://stellar.expert/explorer/testnet";

function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `capira-ui-${crypto.randomUUID()}`;
  }
  return `capira-ui-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const method = (init?.method || "GET").toUpperCase();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init?.headers as Record<string, string> | undefined),
  };

  if (["POST", "PUT", "PATCH", "DELETE"].includes(method) && !headers["Idempotency-Key"]) {
    headers["Idempotency-Key"] = generateIdempotencyKey();
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      message = errBody.message || errBody.detail || message;
    } catch {
      // ignore non-json error body
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export const api = {
  // System
  getOverview: () => request<OverviewResponse>("/v1/overview"),
  seedDemo: () => request<{ seeded: boolean; message: string }>("/v1/system/seed", { method: "POST" }),

  // Module 1: Asset Lifecycle & Minting
  listAssets: () => request<{ assets: TokenizedAsset[] }>("/v1/assets"),
  createAsset: (body: {
    asset_code: string;
    instrument_type: string;
    supply_cap: string;
    auth_required: boolean;
    auth_revocable: boolean;
    clawback_enabled: boolean;
  }) => request<{ asset: TokenizedAsset }>("/v1/assets", { method: "POST", body: JSON.stringify(body) }),
  activateAsset: (assetId: string) =>
    request<{ asset: TokenizedAsset }>(`/v1/assets/${assetId}/activate`, { method: "POST" }),
  freezeAsset: (assetId: string, reason: string) =>
    request<{ asset: TokenizedAsset }>(`/v1/assets/${assetId}/freeze`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),
  unfreezeAsset: (assetId: string, reason: string) =>
    request<{ asset: TokenizedAsset }>(`/v1/assets/${assetId}/unfreeze`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),
  matureAsset: (assetId: string, reason: string) =>
    request<{ asset: TokenizedAsset }>(`/v1/assets/${assetId}/mature`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    }),
  mintAsset: (assetId: string, body: { amount: string; destination_account_id: string }) =>
    request<{ supply_ledger_entry_id: string; status: string; stellar_tx_hash: string }>(
      `/v1/assets/${assetId}/mint`,
      { method: "POST", body: JSON.stringify(body) }
    ),
  listClawbacks: () => request<{ clawback_events: ClawbackEvent[] }>("/v1/assets/clawbacks"),
  initiateClawback: (
    assetId: string,
    body: {
      target_account_id: string;
      amount: string;
      justification: string;
      approvals_required: number;
    }
  ) =>
    request<{ clawback_event: ClawbackEvent }>(`/v1/assets/${assetId}/clawback`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  approveClawback: (assetId: string, eventId: string, approverId: string) =>
    request<{ clawback_event: ClawbackEvent }>(
      `/v1/assets/${assetId}/clawback/${eventId}/approve`,
      {
        method: "POST",
        body: JSON.stringify({ approver_id: approverId, attestation_method: "hsm_signature" }),
      }
    ),
  rejectClawback: (assetId: string, eventId: string, approverId: string, reason: string) =>
    request<{ clawback_event: ClawbackEvent }>(
      `/v1/assets/${assetId}/clawback/${eventId}/reject`,
      { method: "POST", body: JSON.stringify({ approver_id: approverId, reason }) }
    ),

  // Module 2: Compliance & Ledger Guard
  listProviders: () => request<{ providers: ComplianceProvider[] }>("/v1/compliance/providers"),
  createProvider: (body: { provider_name: string; adapter_type: string; api_base_url: string }) =>
    request<{ provider: ComplianceProvider }>("/v1/compliance/providers", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  listWallets: () => request<{ wallets: WalletApproval[] }>("/v1/compliance/wallets"),
  verifyWallet: (
    walletAccountId: string,
    body: {
      asset_id: string;
      provider_id: string;
      jurisdiction: string;
      auto_authorize_on_chain: boolean;
    }
  ) =>
    request<{ wallet_approval: WalletApproval }>(
      `/v1/compliance/wallets/${encodeURIComponent(walletAccountId)}/verify`,
      { method: "POST", body: JSON.stringify(body) }
    ),
  restrictWallet: (
    walletAccountId: string,
    body: { asset_id: string; reason: string; severity: string }
  ) =>
    request<{ wallet_approval: WalletApproval; cascaded_asset_freeze: boolean }>(
      `/v1/compliance/wallets/${encodeURIComponent(walletAccountId)}/restrict`,
      { method: "POST", body: JSON.stringify(body) }
    ),
  listDrift: () => request<{ drift_events: ComplianceDriftEvent[] }>("/v1/compliance/drift"),
  scanDrift: () =>
    request<{ detected_count: number; drift_events: ComplianceDriftEvent[] }>(
      "/v1/compliance/drift/scan",
      { method: "POST" }
    ),
  resolveDrift: (eventId: string, resolution: string) =>
    request<{ drift_event: ComplianceDriftEvent }>(`/v1/compliance/drift/${eventId}/resolve`, {
      method: "POST",
      body: JSON.stringify({ resolution }),
    }),

  // Module 3: Corporate Actions & Snapshots
  listCorporateActions: () =>
    request<{ corporate_actions: CorporateAction[] }>("/v1/corporate-actions"),
  createCorporateAction: (body: {
    asset_id: string;
    action_type: string;
    declared_amount: string;
    declared_currency: string;
    payout_currency: string;
    scheduled_snapshot_at: string;
  }) =>
    request<{ corporate_action_event: CorporateAction }>("/v1/corporate-actions", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  takeSnapshot: (actionId: string) =>
    request<{ snapshot_id: string; status: string }>(`/v1/corporate-actions/${actionId}/snapshot`, {
      method: "POST",
    }),
  calculateDistribution: (actionId: string) =>
    request<{
      distribution_calculation_id: string;
      total_distributed: string;
      rounding_remainder: string;
    }>(`/v1/corporate-actions/${actionId}/calculate`, { method: "POST" }),
  revertCalculation: (actionId: string) =>
    request<{ corporate_action_event: CorporateAction }>(
      `/v1/corporate-actions/${actionId}/revert-calculation`,
      { method: "POST" }
    ),
  finalizeCorporateAction: (actionId: string) =>
    request<{
      payment_array_batch_count: number;
      commitment_hash: string;
      soroban_tx_hash: string;
      disbursement_run_id: string | null;
    }>(`/v1/corporate-actions/${actionId}/finalize`, { method: "POST" }),
  verifyCommitment: (actionId: string) =>
    request<CommitmentVerification>(`/v1/corporate-actions/${actionId}/commitment`),

  // Module 4: Disbursement & Queueing Pipeline
  listDisbursementRuns: () =>
    request<{ disbursement_runs: DisbursementRun[] }>("/v1/disbursement-runs"),
  processDisbursementRun: (runId: string) =>
    request<{ disbursement_run: DisbursementRun }>(`/v1/disbursement-runs/${runId}/process`, {
      method: "POST",
    }),
  listInstructions: (runId: string, status?: string) =>
    request<{ instructions: PaymentInstruction[] }>(
      `/v1/disbursement-runs/${runId}/instructions${status ? `?status=${status}` : ""}`
    ),
  retryFailedInstructions: (runId: string) =>
    request<{ retried_count: number }>(`/v1/disbursement-runs/${runId}/retry-failed`, {
      method: "POST",
    }),
  listDeadLetters: (runId: string) =>
    request<{ dead_letters: DeadLetterPayment[] }>(`/v1/disbursement-runs/${runId}/dead-letters`),

  // Module 5: Financial Accounting & Reporting
  listJournal: () => request<{ entries: JournalEntry[] }>("/v1/accounting/journal"),
  listTaxWithholding: () =>
    request<{ records: TaxWithholdingRecord[] }>("/v1/accounting/tax-withholding"),
  listReconciliations: () =>
    request<{ reconciliation_reports: ReconciliationReport[] }>("/v1/accounting/reconciliations"),
  reconcileAction: (corporateActionId: string) =>
    request<{ reconciliation_report: ReconciliationReport }>("/v1/accounting/reconcile", {
      method: "POST",
      body: JSON.stringify({ corporate_action_id: corporateActionId }),
    }),
  getExportCsvUrl: (assetId?: string) =>
    `${API_BASE}/v1/accounting/export?format=csv${assetId ? `&asset_id=${assetId}` : ""}`,

  // Proof of Transaction & Ledger Audit Endpoints
  listSupplyLedger: (assetId: string) =>
    request<{ entries: SupplyLedgerEntry[] }>(`/v1/assets/${assetId}/supply-ledger`),
  listAuthorizations: (walletAccountId?: string) =>
    request<{ authorization_records: OnChainAuthorizationRecord[] }>(
      `/v1/compliance/authorizations${
        walletAccountId ? `?wallet_account_id=${encodeURIComponent(walletAccountId)}` : ""
      }`
    ),
  listProofs: (params?: { tx_type?: string; asset_code?: string }) => {
    const qs = new URLSearchParams();
    if (params?.tx_type) qs.set("tx_type", params.tx_type);
    if (params?.asset_code) qs.set("asset_code", params.asset_code);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<ProofListResponse>(`/v1/proofs${suffix}`);
  },
  getCorporateActionProofBundle: (actionId: string) =>
    request<CorporateActionProofBundle>(`/v1/proofs/corporate-actions/${actionId}`),
};

export function getStellarExplorerTxUrl(txHash: string): string {
  return `${STELLAR_EXPLORER_BASE}/tx/${txHash}`;
}

export function downloadJsonFile(filename: string, payload: unknown): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function formatNumber(val: string | number | null | undefined, maxDecimals = 4): string {
  if (val === null || val === undefined || val === "") return "0";
  const str = String(val);
  const [intPart, decPart] = str.split(".");
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (!decPart) return formattedInt;
  const trimmedDec = decPart.slice(0, maxDecimals).replace(/0+$/, "");
  return trimmedDec ? `${formattedInt}.${trimmedDec}` : formattedInt;
}

export function truncateAddress(addr: string | null | undefined, head = 6, tail = 6): string {
  if (!addr) return "—";
  if (addr.length <= head + tail + 3) return addr;
  return `${addr.slice(0, head)}…${addr.slice(-tail)}`;
}
