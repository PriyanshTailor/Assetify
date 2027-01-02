# ASSETIFY project context

## Product and scope

ASSETIFY is an India-focused, educational multi-asset literacy and decision-support product. It teaches users to evaluate real estate, automobiles, gold, luxury goods, stocks, mutual funds and cryptocurrency through learning, deterministic calculators, a simulated sandbox and due-diligence workflows. Community, mentoring, certifications, family collaboration and staff publishing/moderation support the core experience.

It is not a broker, exchange, wallet or registered investment adviser. Do not implement real-money transactions, trade execution, buy/sell/hold recommendations, price targets or investment tips. A simulation must stay visibly simulated. Results that depend on data must show source, observed time and whether they are sample, estimated, stale or delayed.

## Identified module groups

The 87 screens group into 15 product areas: frontend/public/legal, auth/onboarding, dashboard/progress, learning, credentials, sandbox, calculators, product/market/local insights, deal/diligence, purchase/family/vault, AI/voice/offline/AR-VR, behavior coaching, scam/regulatory, community/mentoring/webinars, and staff operations.

## Personas and principal workflows

| Persona | Needs | Main workflows |
|---|---|---|
| Learner / first-time user | Understand asset concepts and learn at a suitable pace | Public discovery â†’ account and consent â†’ onboarding preferences/goals â†’ roadmap â†’ course/lesson/quiz â†’ progress and certification |
| Independent evaluator / prospective buyer | Compare costs, risks and diligence questions | Choose a calculator or deal check â†’ provide inputs â†’ review assumptions and source limitations â†’ save/compare â†’ optionally create a purchase journey |
| Sandbox learner | Practice without money or execution | Review simulated portfolio â†’ inspect asset/scenario â†’ record simulated action â†’ inspect outcomes â†’ reflect in journal/coach |
| Family/co-buyer | Collaborate with explicit record-level consent | Create/join family â†’ invite â†’ grant/revoke scoped access â†’ collaborate on a journey and approvals â†’ inspect audit history |
| Mentor/community member | Learn from moderated peers and sessions | Browse discussions/cases/mentors/webinars â†’ register/book/reply â†’ report unsafe content |
| Content editor/moderator/support/admin | Maintain reviewed learning, sources, rules and safe operations | Role-gated console â†’ edit/review/publish or moderate â†’ inspect sync/audit records; least privilege per operation |

These are product personas inferred from the Stitch screen groups and schema domains. The supplied report PDF was not available for text extraction during this pass; report-specific business rules and personas remain to be verified against it.

## Repository evidence and architecture today

- Database contract: MongoDB v2, database `assetify`, defined in `docs/database/mongodb_schema.md` (90 collections, 13 domains). `docs/database/init_mongodb.js` provisions time-series collections, validators and indexes; `docs/database/seed_reference_data.js` seeds reference data. These files are not a running persistence service or API.
- Frontend: Next.js App Router, React, TypeScript and Tailwind foundation. Root entry is `frontend/src/app/layout.tsx`; current source includes `frontend/src/components/layout/authenticated-shell.tsx`, `frontend/src/app/globals.css`, a development-only `frontend/src/app/preview/shell/page.tsx`, and `frontend/src/types/auth.ts`. The preview is not a production authenticated route.
- Backend/API: no backend runtime, MongoDB connection, API route/route handler, controller, service, session provider or API client exists in this checkout. There are no verified ASSETIFY HTTP endpoints.
- Tests: Vitest and React Testing Library scaffold exists. No product routes or end-to-end product flows are present.
- References: 87 Stitch `code.html` screens and 76 image files are present. The screen map is in `SCREEN_INVENTORY.md`; HTML and screenshots are references only. Do not copy inline scripts, CDN scripts, mock interactions or static identities/data into production.

## Stack and architecture direction

Use Next.js App Router + strict TypeScript + React + Tailwind and shadcn/ui, Lucide, React Hook Form, Zod, TanStack Query, Zustand, Recharts, Framer Motion, Vitest/RTL and Playwright. Use Server Components by default, with client boundaries for interaction/browser features. Keep MongoDB v2 authoritative. Place route groups under `frontend/src/app/(public)`, `(auth)`, `(dashboard)`, `(learning)`, `(financial)`, `(community)` and `admin`; shared UI under `frontend/src/components`; domain behavior under `frontend/src/features`; typed contracts/adapters under `frontend/src/lib/api`; validation/auth/security under `frontend/src/lib`; tests under `frontend/tests/`. Route groups are organizational and do not add URL segments.

Use a typed REST client against first-party server routes. The server owns MongoDB access, validation, ownership checks, role enforcement, rate limits, audit events and external provider credentials. No browser component connects directly to MongoDB or a third-party provider secret.

## TERRAFORM design intent

Use warm ivory canvas `#F7F5EF`, white surface, forest `#244638`, sage `#74866A`, terracotta `#B86F4B`, brass `#C49A58`, sand `#D7C6AA`, mist sage `#DCE5D8`; the supplied light/dark semantic palettes remain the source of truth. Manrope headings/KPIs, Inter UI/body, restrained Playfair editorial accents and tabular numerals. Base spacing 8px (4px half steps); desktop 248px collapsible nav, compact topbar, 1440px max content, tablet drawer, mobile bottom navigation. Use fine borders, tonal surfaces, restrained shadow, 4/8/12/16px radii, visible focus and reduced-motion support. Green means a genuine positive outcome; brass marks XP/achievement. Avoid generic blue-purple, neon and glass effects.

## Evidence boundaries and conflicts

The HTML may show plausible user flows and controls but establishes neither persistence nor API behavior. Schema collections establish only a data model. API catalog entries are provider research, not ASSETIFY endpoints. Proposed screen routes and operations are planning artifacts until implemented and contract-tested. A number of integration-map examples use collection labels absent from v2 (including `product_price_history`, `market_snapshots`, `regulatory_updates`, `regulatory_sources`, and `document_analyses`); resolve to exact v2 names before implementation (`product_nav_history`, `market_feed_snapshots`, `regulatory_rules`/`regulatory_rule_versions`, `legal_ocr_jobs`) or mark as unsupported. Do not import PostgreSQL-era assumptions from the report.

The PDF titled â€œASSETIFY - Project Report and Build Guide (2).pdfâ€ was identified in Downloads and opened in Reader earlier, but Reader closed before its relevant product requirements could be extracted. This analysis therefore records no PDF-only requirement as verified. Re-review the PDF before treating business rules, pricing, tax/legal calculations or detailed acceptance criteria as final.

## Source of truth

1. MongoDB v2 schema for collection names and data contract.
2. Global TERRAFORM instructions and checked-in design-system Markdown for visual direction and engineering/security constraints.
3. Stitch screens for reference hierarchy and visual interactions, not implementation truth.
4. API research for candidate third-party providers and integration constraints only.
5. Project report for product rules once available for reliable review; it cannot override MongoDB v2 or the explicit educational/security constraints.

See [architecture](ARCHITECTURE.md), [database mapping](DATABASE_MAPPING.md), [API dependencies](API_DEPENDENCIES.md), [security requirements](SECURITY_REQUIREMENTS.md), [screen inventory](SCREEN_INVENTORY.md) and [implementation status](IMPLEMENTATION_STATUS.md).

