# ASSETIFY frontend and system architecture

## Current state

This repository contains a **Next.js 16.5.3 App Router + React 19.3.1 + TypeScript (strict)** frontend implementing **113 routes** (`26` static, `87` dynamic) under the **TERRAFORM** design system (`src/app/layout-system.css`, `src/app/terraform-theme.css`, `src/components/design-system/`), hybrid top navbar + contextual glide tabs, 6-language i18n (`en`, `hi`, `gu`, `mr`, `ta`, `kn`), light/dark/system theming + 4 font-size scales (`15/16/18/20px`), Framer Motion micro-interactions, and a lazy-loaded React Three Fiber / Three.js **Asset Universe** 3D hero (`src/components/visuals/asset-universe-r3f.tsx`). It has no production MongoDB runtime adapter, verified session provider, server API backend, or licensed external provider integrations. MongoDB v2 remains the schema contract; no PostgreSQL implementation is to be introduced.

## Target repository layout

```text
frontend/src/
  app/
    (public)/       # landing, about, legal, public credential verification
    (auth)/         # registration, login, verification, reset
    (dashboard)/    # shared authenticated shell and overview
    (learning)/     # courses, lessons, quizzes, progress, credentials
    (financial)/    # sandbox, tools, markets, product/deal checks
    (community)/    # forum, case studies, mentors, webinars
    admin/          # role-protected staff routes
    api/            # first-party route handlers only after contracts are agreed
    layout.tsx
    globals.css
  components/{ui,layout,charts,forms,shared}/
  features/{auth,onboarding,learning,sandbox,calculators,deal-check,product-check,purchase-journey,ai-advisor,scam-radar,certifications,community,admin}/
  hooks/ lib/{api,auth,validation,security,utils}/ stores/ types/ constants/ config/
frontend/tests/ docs/ frontend/public/
```

Use route groups for organization without adding URL segments. Reuse one authenticated shell. Public/auth layouts remain outside that shell. Keep server-only database and provider modules out of client import graphs.

## Request/data flow

```mermaid
flowchart LR
  Browser[React screens] -->|typed REST, session cookie| Routes[Next.js route handlers]
  Routes --> Auth[Session, validation, authorization]
  Auth --> Services[Feature services and deterministic calculations]
  Services --> Mongo[MongoDB v2]
  Services --> Adapters[Server-only provider adapters]
  Adapters --> Sources[Licensed/official external sources]
  Adapters --> Sync[data_sync_runs and provenance]
  Mongo --> Routes
```

The diagram describes the target, not existing code. Browser input is validated at the route boundary, then services enforce role/ownership and use explicit projections. Provider adapters validate and normalize external data before writes. The frontend consumes typed, normalized first-party responses and renders freshness/error states.

## Framework and state boundaries

- Server Components by default for route composition, initial safe reads and metadata.
- Client Components only for menus, forms, charts, local interaction, browser APIs and optimistic UI.
- TanStack Query for remote server state and invalidation; Zustand only for genuinely shared ephemeral client state (for example shell preferences). Do not mirror authoritative records in both.
- React Hook Form + Zod for accessible, typed form flows. Zod also validates server input/output boundaries.
- Recharts within reusable responsive chart containers and accessible text legends/data summaries.
- Framer Motion only for purposeful brief transitions; honor reduced motion.
- Typed API client centralizes credentials, parsing and non-sensitive errors. Never put secrets or database credentials in client bundles.

## Module dependencies and recommended slices

1. **Foundation**: MongoDB schema audit, API conventions, secure session/auth, shell route boundary, authorization and audit baseline.
2. **Learning vertical slice**: frontend/public/reference data → catalog → enrollment → lesson progress → quiz result → dashboard/progress. Depends on auth, content administration and XP idempotency.
3. **Deterministic financial learning**: tool definitions → calculators → sandbox portfolio/scenarios → behavior journal. Depends on input validation and explicitly labeled assumptions/simulation.
4. **Data-backed comparisons**: product checks, local insights, markets and deal checks. Depends on provenance, source rights, sync infrastructure and stale-data behavior.
5. **Purchase collaboration**: saved deals → journey/tasks → family grants/approvals → vault. Depends on record authorization, consent, encryption/storage, audit and recovery policy.
6. **AI and advanced learning**: roadmap, advisor, voice/OCR, negotiation, offline and AR/VR. Depends on consent, curated sources, prompt-injection controls, provider budget/privacy boundaries and safe fallback.
7. **Community and staff operations**: community, mentorship, webinars, regulatory/scam review, publishing, audit and admin consoles. Depends on moderation and role-specific authorization.

## API and persistence contract rules

No route names, payload fields, error envelope, pagination scheme or auth behavior are implemented. For each vertical slice, define those contracts before client wiring. Use exact collection/field names in `docs/database/mongodb_schema.md`; never infer an endpoint from a collection. Do not use repository/HTML sample data as a successful response. Seed data is reference content only.

## Architecture acceptance criteria

- Public routes remain public; protected routes require a server-verified session.
- Staff authorization is checked on the server for every operation.
- Every read/write maps to exact v2 collections and has an ownership/role rule.
- All screens implement loading, empty, error and access-denied behavior appropriate to their access model.
- Client components are narrow, responsive, keyboard accessible and follow TERRAFORM semantic tokens.
- First-party API responses are typed, validated, safely projected and tested.
- External source access is server-only, documented, licensed and freshness-labelled.
- No real-money/trading path, fabricated live values or production-looking mock action is present.
