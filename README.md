# Capira Frontend — Institutional RWA Operations Dashboard

Next.js (App Router) + TypeScript + Tailwind CSS dashboard for the **Capira** Real-World Asset Tokenization & Yield Distribution Engine.

## Modules Covered

- **Command Center (`/`)** — Live KPIs, 5-module pipeline overview, governance & Soroban anchor status, and one-click demo data seeding.
- **Asset Lifecycle & Minting (`/assets`)** — Tokenized asset registry, Stellar flag orchestration, state transitions, minting, and multi-party clawback quorum governance.
- **Compliance & Ledger Guard (`/compliance`)** — KYC/AML provider adapters, wallet authorization state machine, restriction controls, and 15-minute drift detection monitor.
- **Corporate Actions & Snapshots (`/corporate-actions`)** — Corporate action scheduling, balance snapshots, deterministic pro-rata distribution math, FX conversion, and Soroban SHA-256 commitment verification.
- **Disbursement Pipeline (`/disbursement`)** — Bulk payout run progress, fee strategy monitor, per-wallet payment instructions, retries, and dead-letter escalations.
- **Accounting & Reconciliation (`/accounting`)** — Exact 3-way reconciliation engine, double-entry general ledger, jurisdiction tax withholding, and CSV audit export.

## Quickstart

```bash
pnpm install
pnpm dev
```
