# ASSETIFY — TERRAFORM

ASSETIFY is an educational asset literacy and decision-support platform. This repository provides a Next.js App Router foundation, shared TERRAFORM design tokens, public website and authentication interface. No production backend API or MongoDB runtime has been implemented here.

## Requirements

- Node.js 20.19+ (Next.js 16 runtime requirement)
- npm

## Repository layout

```text
ASSETIFY/
├── frontend/                    # Next.js App Router application
│   ├── src/
│   ├── public/
│   ├── tests/
│   ├── package.json
│   └── .env.example
├── backend/                     # Future first-party API/MongoDB implementation
├── docs/                        # Product, API, security and release documentation
│   ├── PROJECT_CONTEXT.md
│   ├── SCREEN_INVENTORY.md
│   ├── DATABASE_MAPPING.md
│   ├── SECURITY_REQUIREMENTS.md
│   ├── IMPLEMENTATION_STATUS.md
│   └── database/                # MongoDB v2 schema and seed/init references
└── README.md
```

## Setup

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000` for the public ASSETIFY website. In development, `/preview/design-system` provides a component and theme gallery. `/preview/shell` remains a development-only authenticated-shell preview with sample content.

Public routes: `/`, `/about`, `/how-it-works`, `/learn/asset-classes`, `/learning`, `/features`, `/pricing`, `/faq`, `/contact`, `/privacy`, `/terms`, and `/educational-disclaimer`. Pricing reflects the seeded plan structure, but billing is not connected. The contact form validates locally and does not send or store submissions. Legal pages are product-level drafts and need operator review before publication.

Authentication routes and development-only adapter instructions are documented below.

Onboarding is available at `/onboarding`; completed users land on `/dashboard`, which reflects their selected language, city, asset interests, goal, learning pace, and roadmap preview.

The authenticated shell links the 15 dashboard modules. Dashboard collection ownership is documented in `frontend/src/features/dashboard/dashboard-service.ts`; MongoDB v2 is not connected, so learning, portfolio, market, reward, challenge, and notification panels show empty or unavailable states rather than invented live data. Module destinations are currently honest service-status pages. The roadmap and seeded asset reference list are labelled development mock content.

The Learning module has routes at `/learn`, `/learn/courses`, `/learn/courses/[slug]`, `/learn/my-courses`, `/learn/roadmap`, and `/learn/search?q=...`. In development mock mode, the server-side adapter only returns published course and lesson fixtures; enrolments and lesson progress are volatile in-memory records. Draft and archived fixtures resolve to not found. The sample catalogue is labelled and is not MongoDB-backed. Exact collection ownership (`courses`, `lessons`, `concepts`, `enrollments`, `lesson_progress`, and `asset_classes`) is listed in `frontend/src/features/learning/learning-service.ts`; production reads, writes, persistence, and access checks still need first-party backend services.

The lesson player supports reading and mixed/video lesson types, safe video-source rendering, server-saved bookmarks and notes, resumable video position, completion, concepts, and statutory references. Quiz routes at `/learn/quizzes/[slug]` include quick checks, module reviews, and spaced-repetition fixtures. Correct answer keys stay in the server-only learning service and only appear in the post-submit review response. Mock grading, attempt history, and first-pass XP idempotency are volatile and development-only; production evaluation, `quiz_attempts`, `lesson_progress`, and `xp_ledger` writes must be handled by authenticated first-party backend services.

Gamification routes include `/progress`, `/challenges`, and `/learn/revision`. The server-only development adapter maps the UI to MongoDB v2 collections `users`, `xp_ledger`, `badges`, `challenges`, `challenge_participants`, `leaderboard_snapshots`, and `user_concept_mastery`. Learning XP is calculated from server-side lesson and quiz activity; challenge rewards use server-checked milestones and per-user idempotency keys. Badge states, level thresholds, challenge fixtures, leaderboard labels, and streak-freeze balances remain development-only in-memory samples. The leaderboard uses fictional display labels. No production gamification persistence, privacy settings, cohort snapshots, or reward policy is connected.

The virtual sandbox is available at `/sandbox`, `/sandbox/portfolio`, `/sandbox/assets`, `/sandbox/assets/[symbol]`, `/sandbox/trade/[symbol]`, `/sandbox/transactions`, `/sandbox/analytics`, `/sandbox/allocation`, `/sandbox/risk`, `/sandbox/performance`, `/sandbox/scenarios`, and `/sandbox/scenarios/[runId]`. Its server-only development adapter maps to `sandbox_portfolios`, `sandbox_assets`, `sandbox_transactions`, `sandbox_asset_prices`, `shock_scenarios`, `shock_scenario_runs`, and `asset_health_scores`. It uses virtual INR cash, synthetic sample prices, server-validated units/fees/cash, user-scoped records, and idempotency keys. Scenario dates are masked through decision rounds and revealed on completion. All records and atomic-style operations are in-memory development fixtures; MongoDB transactions, distributed concurrency control, persistent scenario runs, and production price provenance are not connected. No real trades, brokerage links, or actual returns are supported.

Financial calculators are available under `/tools`: SIP, goal planner, rent-vs-buy, true cost of ownership, life-event stress test, multi-asset allocation, crypto risk and tax, and tax impact. Server functions validate inputs and compute results; monetary inputs and outputs are rounded to integer paise for calculation and display. Definitions and saved run records map to `financial_tool_definitions` and `calculator_runs`; related city, FX, market, and regulatory collections are named in the adapter but are not connected. The development save feature stores private in-memory `calculator_runs`-shaped records. Tax screens do not embed an unverified legal baseline: users must supply an assumption, and the result clearly states that current rules were not loaded or verified.

## Commands

```bash
cd frontend
npm run dev          # Start the development server
npm run build        # Create the production build
npm run start        # Serve the production build
npm run typecheck    # Run strict TypeScript checks
npm run lint         # Run ESLint with Next.js Core Web Vitals and TypeScript rules
npm run format       # Format source and root configuration files with Prettier
npm run format:check # Check source and root configuration formatting
npm test             # Run Vitest and React Testing Library checks
npm run test:watch   # Run tests in watch mode
npm run test:e2e     # Run Playwright browser checks (install Chromium with npx playwright install chromium if needed)
```

## Architecture

- App Router entry: `frontend/src/app/layout.tsx`.
- Global client providers: `frontend/src/app/providers.tsx`.
- Shared styles and semantic TERRAFORM tokens: `frontend/src/app/globals.css`.
- Reusable components: `frontend/src/components/ui/` (barrel export `@/components/ui`).
- Theme state: `frontend/src/components/providers/theme-provider.tsx`, stored as `assetify-theme` and reflected with `data-theme` on the root element.
- Typed first-party API foundation: `frontend/src/lib/api/client.ts`. The repository has no implemented API endpoint; callers must only use contracts that are added with a backend feature.
- Environment settings are parsed by Zod in `frontend/src/config/env.ts`. `frontend/.env.example` contains the public API base path and the server-only auth adapter mode; add secrets only to server-side environment configuration and never to client variables.
- Tailwind CSS v4 is configured through `frontend/src/app/globals.css` and `frontend/postcss.config.mjs`. `frontend/components.json` configures shadcn/ui conventions, aliases and Lucide icon library. Shared components use native accessible controls and the existing dependency set.

## Design system

Brand and semantic values live once in `frontend/src/app/globals.css` as CSS custom properties. Light and dark themes use `data-theme="light|dark"`. Use semantic tokens (`--canvas`, `--surface`, `--text`, `--border`, `--primary`, `--success`, `--warning`, `--danger`, `--info`, `--xp`) instead of hard-coded colors. Manrope is for headings and KPIs, Inter for interface/body, and Playfair Display is reserved for editorial accents. Reduced-motion preferences are respected.

## Data and security boundary

MongoDB v2 remains the intended database contract; see `docs/database/mongodb_schema.md` and `docs/DATABASE_MAPPING.md`. A schema collection is not an API endpoint. Account routes use server-side session checks in the development mock; no production session provider or backend authorization exists yet. Do not treat client navigation hiding as security enforcement, and do not add real-money transactions, trading execution, buy/sell/hold recommendations, price targets or investment tips.

## Full-stack status and API configuration

The project is a Next.js App Router + TypeScript frontend preview. It is not a complete production application: no production backend, MongoDB runtime, or verified ASSETIFY HTTP endpoints are included. Typed API service operation contracts live in `frontend/src/lib/api/services/` and `docs/API_CONTRACT_INVENTORY.md`; unverified operations intentionally fail rather than guessing a route or silently using sample data. MongoDB v2 is the intended data contract.

Environment variables documented in `frontend/.env.example`:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Same-origin base path for a future first-party API; public and contains no secret. |
| `AUTH_ADAPTER` | `unavailable` by default; `mock` is development-only. |
| `AI_ADAPTER`, `AI_API_URL`, `AI_API_SECRET` | Optional server-side AI adapter configuration. Use only a reviewed first-party endpoint; never expose the secret to the browser. |
| `KNOWLEDGE_GRAPH_API_URL`, `KNOWLEDGE_GRAPH_API_SECRET` | Optional full server-side graph aggregation endpoint and secret. |
| `LOCAL_INSIGHTS_API_URL`, `LOCAL_INSIGHTS_API_SECRET` | Optional full server-side local-insights endpoint and secret. |

Set secrets only in `.env.local` locally or the deployment platform’s server-side secret manager. Keep `.env.local` out of version control. Do not enable mocks in production. See `docs/DEPLOYMENT_GUIDE.md` for build, HTTPS, cache and rollback guidance.

## Recent frontend modules

Scam Radar (`/scam-radar`), credentials (`/certifications`, `/account/credentials`, `/verify/[code]`), community (`/community`), mentors (`/mentors`), webinars (`/webinars`), vernacular/voice (`/language`) and offline learning (`/offline`) have frontend surfaces. Staff console routes are under `/staff` and check the server session role. Their backend data and mutations are not connected. Voice input depends on browser support; offline lesson downloads and synchronization are unavailable. The PWA service worker only caches the public root shell and manifest.

## Release readiness

The current test suite has four Vitest files and 17 unit/component tests. TypeScript, ESLint and production build commands are documented above. Playwright currently has two E2E tests; they could not launch in the audited environment because Chromium was missing and browser download failed DNS resolution. `npm audit` was also blocked by registry DNS. Do not treat unrun E2E, integration, visual, dependency, or production-backend checks as passed. See `docs/TEST_REPORT.md`, `docs/RELEASE_CHECKLIST.md`, `docs/KNOWN_ISSUES.md`, and `docs/SECURITY_AUDIT.md`.

## Authentication integration

Authentication pages are available at `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`, `/account-locked`, `/session-expired`, `/logout`, `/account/settings`, and `/account/security`. Onboarding and the dashboard use `/onboarding` and `/dashboard`. The repository has no verified auth API or MongoDB runtime, so no HTTP endpoint is assumed. The default `AUTH_ADAPTER=unavailable` returns a clear unavailable response. For local-only UI integration, set `AUTH_ADAPTER=mock` in `.env.local` while running `npm run dev`; the mock is disabled outside development, keeps volatile user/session/verification/consent/preferences/roadmap records in server memory, uses an HttpOnly SameSite cookie, and has no email delivery. In the mock only, any six-digit code advances verification/reset; no code is generated, stored or exposed. Roadmap previews use a deterministic server-side template and are labelled as development mock content. Do not use it for real accounts. Production session verification, MongoDB persistence, email/OTP delivery, Turnstile validation, distributed rate limiting, durable onboarding drafts, and backend CSRF policy require the first-party backend.

## Deal Check

Deal Check is available at `/deal-check`, `/deal-check/new`, and `/deal-check/[dealId]` for all seven asset classes. Reports are private `deal_checks`-shaped records with user-entered costs, self-reported checklist status, questions and low-confidence findings. Cost breakdowns, red flags, checklist items, vault references and source snapshots are embedded in the schema's `deal_checks` document; the schema does not define separate `deal_check_documents` or `deal_check_findings` collections. No external legal, registry, product, market, city or vehicle-history source is connected. Encrypted vault upload is unavailable: files are not selected, sent or stored, and checklist checks are not evidence verification. Reports are volatile development records and never issue a readiness verdict or legal safety claim.

Product Check is available at `/products`, `/products/[code]`, and `/products/compare`. It maps the catalogue to `financial_products`, synthetic history to `product_nav_history`, provenance fields to `market_feed_snapshots` and `data_sources`, and private saved comparisons to `product_comparisons`. Every current fixture is fictional sample data. Freshness is shown as unavailable, observed and sync timestamps are not claimed, and no unofficial scraping or live provider is used. Comparisons show factual fields only; saved comparison amount and horizon do not generate a return forecast.

Purchase Journey screens are available at `/purchase-journey`, `/purchase-journey/new`, and `/purchase-journey/[journeyId]`; the vault status screen is `/vault`. Journey and task actions use private in-memory development data only. The six-stage flow supports task creation, owner assignment, due dates, reminder preferences, completion, notes, pause/resume, progress and an activity trail. Reminder preferences are not delivered and approval checkpoints are not configured. The vault deliberately disables file and sharing operations until encrypted storage, content validation, malware scanning, per-record authorization, short-lived download links and audit logging are connected. Files are not selected or transmitted in this preview.

Family collaboration screens are available at `/family`, `/family/[groupId]/members`, `/family/[groupId]/activity`, `/family/shared`, `/family/approvals`, `/family/consent`, `/family/shared-vault`, and `/family/notes`. Development groups support invitations, accept/reject with explicit privacy acknowledgement, role changes, removal, leaving and owner-controlled purchase journey sharing. Reads and edits check current family membership and role on the server. Family membership does not grant access to unrelated journeys, vault documents or private notes. Invitations are not emailed; activity is volatile; approval voting, encrypted note grants, secure vault sharing and persistent audit records need backend services.

AI Advisor is available at `/ai/advisor` and `/ai/advisor/[conversationId]`. Conversation state is user-scoped in-memory development data. The provider-independent server adapter defaults to unavailable; `AI_ADAPTER=mock` is development-only and returns an explicitly incomplete no-answer result. To connect a first-party backend, set `AI_ADAPTER=rest`, `AI_API_URL` to its full endpoint URL and optionally `AI_API_SECRET` in server-only environment settings. The browser never calls a model directly. Retrieval, citation verification, approved regulatory data, persistent conversations and feedback still require backend services; see [AI_ADVISOR_INTEGRATION.md](docs/AI_ADVISOR_INTEGRATION.md).

The Knowledge Graph is available at `/knowledge-graph`. Its SVG explorer supports filtering, search, selection, relationship highlighting, zoom, pan and keyboard navigation. Graph content comes only from the configured server-side `KNOWLEDGE_GRAPH_API_URL`; no nodes or edges are invented or seeded. The endpoint is currently absent, so an authorised empty state is shown. See [KNOWLEDGE_GRAPH_INTEGRATION.md](docs/KNOWLEDGE_GRAPH_INTEGRATION.md) for the backend contract.

Local Insights routes include `/insights/local`, `/insights/compare`, `/insights/local/[cityCode]`, `/insights/local/[cityCode]/micro-markets/[slug]`, and `/insights/local/[cityCode]/trends`. City comparisons and history only display validated source records with dates and classification. The server-side adapter requires a full `LOCAL_INSIGHTS_API_URL` endpoint; no local feed API or observations are configured. No listing scraping or invented local prices are used. See [LOCAL_INSIGHTS_INTEGRATION.md](docs/LOCAL_INSIGHTS_INTEGRATION.md).
