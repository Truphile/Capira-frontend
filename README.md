# Capira Frontend — Institutional RWA Operations Dashboard

*Capital, in cadence.* Next.js (App Router) + TypeScript + Tailwind CSS operational console for the **Capira** Real-World Asset (RWA) Tokenization & Yield Distribution Engine on Stellar.

[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](./LICENSE)

## Related Repositories

| Repository | Stack | Responsibility |
|---|---|---|
| **Capira-frontend** *(this repo)* | Next.js 15 · TypeScript · Tailwind CSS | Institutional operations dashboard & Proof-of-Transaction receipt console |
| [Capira-backend](https://github.com/Capira-Ops/Capira-backend) | Python 3.12 · FastAPI · PostgreSQL · Celery | 5-module RWA lifecycle engine, Proof-of-Transaction API, Horizon/Soroban integration |
| [Capira-contract](https://github.com/Capira-Ops/Capira-contract) | Rust · Soroban SDK 29 | Immutable on-chain `CapiraRegistryContract` anchoring SHA-256 distribution commitments |

---

## Product Flow Overview

```mermaid
flowchart LR
    A["1. Command Center<br/>/"] --> B["2. Asset Lifecycle<br/>/assets"]
    B --> C["3. Compliance Guard<br/>/compliance"]
    C --> D["4. Corporate Actions<br/>/corporate-actions"]
    D --> E["5. Disbursement<br/>/disbursement"]
    E --> F["6. Accounting & Recon<br/>/accounting"]
    F --> G["7. Proof of Transaction<br/>/proofs"]
```

## Screens & Capabilities

- **Command Center (`/`)** — Live KPIs, 5-module pipeline overview, governance & Soroban anchor status, and one-click institutional demo data seeder.
- **Asset Lifecycle & Minting (`/assets`)** — Tokenized asset registry, Stellar flag configuration, state transitions (`draft → active ⇄ frozen → matured`), minting, supply tx proofs, and 2-of-N multi-party clawback governance.
- **Compliance & Ledger Guard (`/compliance`)** — KYC/AML provider adapters, wallet authorization state machine, restriction controls, 15-minute drift detection monitor, and confirmed trustline tx proofs.
- **Corporate Actions & Snapshots (`/corporate-actions`)** — Corporate action scheduling, balance snapshots, deterministic pro-rata distribution math, FX conversion, Soroban SHA-256 commitment verification, and downloadable audit proof bundles.
- **Disbursement Pipeline (`/disbursement`)** — Bulk payout run progress, fee-bump strategy monitor, filterable per-wallet payment instructions with Stellar Expert proof badges, retry controls, and dead-letter escalations.
- **Accounting & Reconciliation (`/accounting`)** — Exact 3-way reconciliation engine (M3 ↔ M4 ↔ M5 + Soroban), double-entry general ledger, jurisdiction tax withholding schedule, and CSV audit export.
- **Proof of Transaction (`/proofs`)** — Unified verifiable transaction ledger across all 5 modules, full 64-char copyable hashes, Stellar Expert links, tamper-evident `receipt_sha256` modal, and downloadable JSON receipts & bundles.

---

## Quickstart

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open `http://localhost:3000` (with [Capira-backend](https://github.com/Capira-Ops/Capira-backend) running on `http://localhost:8000`).

---

## Contributing & Governance

- Read [CONTRIBUTING.md](./CONTRIBUTING.md) for the full product walkthrough, frontend conventions, and PR workflow.
- Review [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) and [SECURITY.md](./SECURITY.md).

## Copyright & License

Copyright (c) 2026 Capira Ops & Capira Frontend Contributors. Licensed under the **MIT License** — see [LICENSE](./LICENSE) and [NOTICE](./NOTICE).
