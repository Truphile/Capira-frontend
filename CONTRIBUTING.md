# Contributing to Capira Frontend

Welcome to **Capira-frontend**, the Next.js institutional operations dashboard for the **Capira** Real-World Asset (RWA) Tokenization & Yield Distribution Engine on Stellar.

---

## 1. Understanding the Product & Operator Flow

Capira is built for five institutional personas — **Issuer / Asset Manager**, **Compliance Officer**, **Holder / Investor**, **Finance / Accounting Team**, and **Platform Engineer**. Every screen in `Capira-frontend` maps directly to a bounded domain in `Capira-backend` and the Soroban registry in `Capira-contract`:

```mermaid
flowchart LR
    CMD["/ Command Center<br/>Live KPIs & Demo Seeder"] --> M1["/assets (Module 1)<br/>Configure, Activate, Mint & Clawback"]
    M1 --> M2["/compliance (Module 2)<br/>KYC Verify, Trustline Auth & Drift Scan"]
    M2 --> M3["/corporate-actions (Module 3)<br/>Snapshot → Pro-Rata Math → Finalize & Soroban Hash"]
    M3 --> M4["/disbursement (Module 4)<br/>Idempotent Bulk Payouts & Dead Letters"]
    M4 --> M5["/accounting (Module 5)<br/>Double-Entry Ledger, Tax & 3-Way Recon"]
    M5 --> PRF["/proofs (Audit Hub)<br/>TX Explorer Links, Receipts & JSON Proof Bundles"]
```

### How to Experience the Full Product Locally in 2 Minutes
1. Start [Capira-backend](https://github.com/Capira-Ops/Capira-backend) on `http://localhost:8000` (defaults to zero-config SQLite + simulated Stellar/Soroban ledger).
2. Start this frontend (`pnpm dev`) on `http://localhost:3000`.
3. Click **Seed Institutional Demo Data** on the Command Center (`/`).
4. Walk through the live lifecycle:
   - Inspect `CAPNOTE26` and approve the pending 2-of-2 clawback on `/assets`.
   - Verify or restrict a wallet and run a drift scan on `/compliance`.
   - Step the scheduled EUR dividend (`Take Snapshot → Calculate Pro-Rata → Finalize & Anchor Soroban`) on `/corporate-actions`.
   - Execute the disbursement run on `/disbursement`.
   - Run exact 3-way reconciliation and export the CSV ledger on `/accounting`.
   - Inspect every Stellar/Soroban transaction hash and download a signed `capira.proof_bundle.v1` JSON receipt on `/proofs`.

---

## 2. Frontend Engineering Conventions

- **No floating-point value math**: Monetary/token inputs and displays must stay exact strings (`formatNumber` in `src/lib/api.ts`), never rounded through JavaScript `Number` arithmetic where precision matters.
- **Automatic Idempotency**: Every mutating API call in `src/lib/api.ts` attaches a unique `Idempotency-Key` header (`POST`/`PUT`/`PATCH`/`DELETE`). Keep all backend calls routed through `src/lib/api.ts`.
- **Tabular numerals**: Apply `.font-mono-num` to all token balances, monetary amounts, Stellar `G...` addresses, and 64-char transaction/commitment hashes.
- **Proof visibility**: Surface on-chain hashes with `TxProofBadge` (`src/components/TxProofBadge.tsx`) so operators can copy full hashes, jump to Stellar Expert, and inspect audit receipts.
- **Type safety**: Strict TypeScript (`pnpm typecheck`) and production Next.js builds (`pnpm build`) must pass with zero errors.

---

## 3. Local Development Setup

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Run checks before opening a PR:
```bash
pnpm typecheck
pnpm build
```

---

## 4. Branching, Commits & Pull Request Workflow

1. Fork this repo and branch off `main`: `git checkout -b feat/your-issue-slug` (or `fix/...`).
2. Follow Conventional Commits (`feat(proofs): ...`, `fix(assets): ...`, `test(ui): ...`).
3. Include screenshots or short recordings for UI changes and reference the issue (`Closes #...`).

---

## 5. Copyright & Licensing

By contributing to `Capira-frontend`, you agree that your contributions are licensed under the **MIT License** (see [LICENSE](./LICENSE) and [NOTICE](./NOTICE)).
