# ASSETIFY Backend REST API

Node.js + Express + official MongoDB driver (`mongodb` v6) implementing the `/api/v1` contract in [API_SPECIFICATION.md](./API_SPECIFICATION.md) directly against the **90-collection MongoDB v2 schema** (`database/mongodb_schema.md`).

## Quick Start

```powershell
cd backend
npm install
Copy-Item .env.example .env
# Edit backend/.env with your MONGODB_URI and strong JWT secrets
npm run dev
```

Default base URL: `http://localhost:5000/api/v1`

## First-Time Database Setup

```powershell
mongosh "$env:MONGODB_URI" ..\database\init_mongodb.js
mongosh "$env:MONGODB_URI" ..\database\seed_reference_data.js
```

## Key Features Included

- **Auth & Sessions:** Register, 6-digit OTP verification, login, JWT access + HttpOnly refresh cookie rotation, forgot/reset password, active session management.
- **Role-Based Access:** `learner`, `mentor`, `content_editor`, `admin` middleware (`requireAuth`, `optionalAuth`, `requireRole`).
- **8 Real Calculators:** Live deterministic formulas (`POST /api/v1/tools/:slug/calculate`) for True-Cost of Ownership, Rent-vs-Buy, Life-Event Stress Test, Multi-Asset Allocation, SIP Step-Up, Goal Planner, Crypto VDA Tax (Sec 115BBH/194S), and Tax Impact Simulator.
- **Virtual Sandbox:** ₹10L seed, atomic Buy/Sell with required `X-Idempotency-Key`, transaction ledger, shock scenarios, and 0–850 Asset Health Score.
- **Deal Check Engine:** Real Estate, Automobile, Gold, and Luxury valuation bands, itemised cost breakdowns, red flags, checklists, and seller questions.
- **Privacy-by-Default Vault:** Application-layer ACL checks replacing SQL RLS (`private_owner_only` default, explicit consent-backed sharing, soft delete, presigned R2 upload/download adapter).
- **Tamper-Evident Audit & XP Ledgers:** Hash-chained `audit_logs` and idempotent `xp_ledger` with automatic level/streak rollups.
- **Frontend Client:** Drop-in [src/client/apiClient.js](./src/client/apiClient.js) with auto token refresh and unified error handling.

## Verify Locally

```powershell
npm run check
```
