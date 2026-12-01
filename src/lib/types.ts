export interface OverviewKPIs {
  total_assets: number;
  active_assets: number;
  frozen_assets: number;
  total_supply_minted: string;
  total_supply_cap: string;
  authorized_wallets: number;
  restricted_wallets: number;
  unresolved_drift_events: number;
  pending_clawbacks: number;
  corporate_actions_total: number;
  corporate_actions_paid: number;
  disbursement_runs_total: number;
  payments_confirmed: number;
  payments_total: number;
  journal_entries_count: number;
  reconciliations_total: number;
  reconciliations_passed: number;
}

export interface OverviewResponse {
  kpis: OverviewKPIs;
  soroban_registry_contract_id: string;
  stellar_mode: string;
}

export interface AssetConfigVersion {
  id: string;
  asset_id: string;
  version_number: number;
  auth_required: boolean;
  auth_revocable: boolean;
  clawback_enabled: boolean;
  effective_from: string;
  approved_by: string;
  created_at: string;
}

export interface TokenizedAsset {
  id: string;
  asset_code: string;
  issuer_account_id: string;
  instrument_type: "corporate_note" | "commercial_paper" | "bond";
  supply_cap: string;
  current_supply: string;
  status: "draft" | "active" | "frozen" | "matured";
  created_at: string;
  updated_at: string;
  latest_config: AssetConfigVersion | null;
}

export interface ClawbackApproval {
  id: string;
  clawback_event_id: string;
  approver_id: string;
  decision: string;
  attestation_method: string;
  approved_at: string;
}

export interface ClawbackEvent {
  id: string;
  asset_id: string;
  target_account_id: string;
  amount: string;
  justification: string;
  approval_status: "pending_approval" | "approved" | "rejected" | "executed" | "expired";
  approvals_required: number;
  approvals_received: number;
  stellar_tx_hash: string | null;
  expires_at: string;
  created_at: string;
  executed_at: string | null;
  approvals: ClawbackApproval[];
}

export interface ComplianceProvider {
  id: string;
  provider_name: string;
  adapter_type: "mock_kyc" | "sumsub" | "chainalysis";
  api_base_url: string;
  is_active: boolean;
  created_at: string;
}

export interface WalletApproval {
  id: string;
  wallet_account_id: string;
  asset_id: string;
  provider_id: string;
  status: "pending" | "verified" | "authorized_on_chain" | "restricted" | "rejected";
  provider_reference_id: string | null;
  restriction_reason: string | null;
  jurisdiction: string;
  last_verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ComplianceDriftEvent {
  id: string;
  wallet_approval_id: string;
  wallet_account_id: string | null;
  asset_id: string | null;
  off_chain_status: string;
  on_chain_status: string;
  detected_at: string;
  resolved_at: string | null;
  resolution: string | null;
}

export interface HolderBalance {
  id: string;
  holder_account_id: string;
  balance: string;
}

export interface LedgerSnapshot {
  id: string;
  corporate_action_id: string;
  stellar_ledger_sequence: number;
  rpc_node_source: string;
  snapshot_taken_at: string;
  total_holder_count: number;
  total_supply_at_snapshot: string;
  holder_balances: HolderBalance[];
}

export interface DistributionCalculation {
  id: string;
  corporate_action_id: string;
  snapshot_id: string;
  rounding_policy: string;
  fx_rate_used: string | null;
  fx_rate_source: string | null;
  total_distributed: string;
  rounding_remainder: string;
  commitment_hash: string | null;
  soroban_tx_hash: string | null;
  computed_at: string;
}

export interface CorporateAction {
  id: string;
  asset_id: string;
  action_type: "dividend" | "coupon" | "redemption";
  declared_amount: string;
  declared_currency: string;
  payout_currency: string;
  scheduled_snapshot_at: string;
  status:
    | "scheduled"
    | "snapshot_in_progress"
    | "snapshot_complete"
    | "snapshot_failed"
    | "calculated"
    | "finalized"
    | "paid";
  created_at: string;
  latest_snapshot: LedgerSnapshot | null;
  latest_calculation: DistributionCalculation | null;
}

export interface CommitmentVerification {
  corporate_action_id: string;
  stored_hash: string;
  recomputed_hash: string;
  hashes_match: boolean;
  anchored_on_chain: boolean;
  verified_on_chain: boolean;
  soroban_contract_id: string | null;
  soroban_tx_hash: string | null;
  snapshot_ledger_sequence: number | null;
}

export interface FeeStrategyConfig {
  id: string;
  disbursement_run_id: string;
  base_fee_stroops: number;
  fee_bump_multiplier: string;
  congestion_threshold_ms: number;
}

export interface DisbursementRun {
  id: string;
  distribution_calc_id: string;
  corporate_action_id: string;
  asset_id: string;
  status: "queued" | "in_progress" | "completed" | "completed_with_dead_letters";
  total_instructions: number;
  confirmed_count: number;
  failed_count: number;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  fee_strategy: FeeStrategyConfig | null;
}

export interface PaymentInstruction {
  id: string;
  disbursement_run_id: string;
  holder_account_id: string;
  amount: string;
  idempotency_key: string;
  status: "queued" | "submitted" | "confirmed" | "failed" | "retry_scheduled" | "dead_letter";
  stellar_tx_hash: string | null;
  retry_count: number;
  last_error: string | null;
  submitted_at: string | null;
  confirmed_at: string | null;
  created_at: string;
}

export interface DeadLetterPayment {
  id: string;
  payment_instruction_id: string;
  holder_account_id: string | null;
  amount: string | null;
  failure_reason: string;
  escalated_to_compliance: boolean;
  created_at: string;
}

export interface JournalEntry {
  id: string;
  entry_type: string;
  source_reference_id: string;
  source_module: string;
  debit_account: string;
  credit_account: string;
  amount: string;
  currency: string;
  posted_at: string;
}

export interface TaxWithholdingRecord {
  id: string;
  payment_instruction_id: string;
  jurisdiction: string;
  withholding_rate: string;
  gross_amount: string;
  withheld_amount: string;
  net_amount: string;
  created_at: string;
}

export interface ReconciliationReport {
  id: string;
  corporate_action_id: string;
  distribution_total: string;
  disbursement_total: string;
  journal_total: string;
  is_reconciled: boolean;
  discrepancy_amount: string;
  soroban_commitment_verified: boolean;
  generated_at: string;
}

export interface SupplyLedgerEntry {
  id: string;
  asset_id: string;
  entry_type: "mint" | "burn" | "redeem" | "clawback";
  amount: string;
  destination_account_id: string | null;
  status: string;
  stellar_tx_hash: string;
  created_at: string;
}

export interface OnChainAuthorizationRecord {
  id: string;
  wallet_approval_id: string;
  wallet_account_id: string | null;
  asset_id: string | null;
  stellar_tx_hash: string;
  operation_type: "authorize" | "deauthorize";
  submitted_at: string;
  confirmed_at: string | null;
}

export interface TransactionProof {
  proof_id: string;
  module: string;
  tx_type:
    | "mint"
    | "clawback"
    | "burn"
    | "redeem"
    | "asset_config"
    | "trustline_auth"
    | "soroban_commitment"
    | "disbursement_payout";
  asset_id: string | null;
  asset_code: string | null;
  target_account_id: string | null;
  amount: string | null;
  currency: string | null;
  stellar_tx_hash: string | null;
  soroban_tx_hash: string | null;
  commitment_hash: string | null;
  idempotency_key: string | null;
  ledger_sequence: number | null;
  status: string;
  reconciled?: boolean;
  network_mode: string;
  verification_status: string;
  explorer_tx_url: string | null;
  explorer_contract_url: string | null;
  timestamp: string;
  corporate_action_id?: string;
  receipt_sha256: string;
}

export interface ProofListResponse {
  network_mode: string;
  explorer_base_url: string;
  soroban_registry_contract_id: string;
  total_proofs: number;
  proofs: TransactionProof[];
}

export interface CorporateActionProofBundle {
  schema_version: string;
  generated_at: string;
  network_mode: string;
  asset: {
    id: string;
    asset_code: string;
    issuer_account_id: string;
    instrument_type: string;
  };
  corporate_action: {
    id: string;
    action_type: string;
    declared_amount: string;
    declared_currency: string;
    payout_currency: string;
    status: string;
  };
  snapshot: LedgerSnapshot | null;
  soroban_commitment: CommitmentVerification & {
    explorer_tx_url: string | null;
    explorer_contract_url: string | null;
  };
  disbursement_proofs: Array<{
    payment_instruction_id: string;
    holder_account_id: string;
    amount: string;
    status: string;
    idempotency_key: string;
    stellar_tx_hash: string | null;
    explorer_tx_url: string | null;
    confirmed_at: string | null;
  }>;
  accounting_journal_entries: JournalEntry[];
  reconciliation_report: ReconciliationReport | null;
  bundle_sha256: string;
}
