# ASSETIFY — Complete Technical, Functional, Content & UI/UX Audit

> **Audit Date:** 2027-01-02
> **Scope:** Read-only audit of the existing Next.js 16.5.3 + React 19.3.1 + TypeScript application under `frontend/`, compared against project requirements (`The things to do in Assetify.txt`), Stitch design references (`docs/stitch_assetify_design_system_blueprint/`), MongoDB v2 schema (`docs/database/mongodb_schema.md`), and API research (`docs/API_RESEARCH_AND_INTEGRATION_MAP/`).
> **Code changes made:** None (documentation only).
> **Brand identity:** Preserve **TERRAFORM** palette (`#244638` Forest, `#74866A` Sage, `#B86F4B` Terracotta, `#C49A58` Brass, `#D7C6AA` Sand, `#DCE5D8` Mist Sage, `#F7F5EF` Ivory Canvas, `#171D19` Dark Charcoal-Green Canvas).

---

## Executive Summary

ASSETIFY currently has a **large, cleanly compiled Next.js App Router frontend shell** (**112 build routes**, 19 feature modules, 21 CSS stylesheets, 0 TypeScript/build errors on Next.js 16.5.3 Turbopack), **but ZERO production backend runtime, ZERO MongoDB connection, and ZERO implemented API route handlers** (`src/app/api/` does not exist).

Because the repository contains only frontend UI + volatile in-memory mock adapters (plus 3-line stub API service definitions in `src/lib/api/services/`), the application is best described as a **high-breadth UI prototype / integration scaffold** rather than a working financial literacy platform.

### Headline Findings by Severity

| Severity | Count | Summary |
| --- | --- | --- |
| **Critical** | 5 | No backend/MongoDB/API layer; mock-only auth disabled in production and hardcoding `role: "learner"`; catch-all `(account)/[...segments]/page.tsx` swallowing 404s and redirecting unknown URLs to `/login`; `/staff` permanently unreachable in mock mode; `AuthenticatedShell` + child pages causing duplicate `<h1>` and invalid nested `<main>` landmarks across the app. |
| **High** | 6 | 316 KB of raw CSS imported globally via `globals.css`; render-blocking Google Fonts `@import`; 5.1 MB uncompressed PNG editorial images; `/notifications` route missing (falls into catch-all stub); `/learn/asset-classes` exits authenticated shell into public shell; Dashboard shows 9+ "unavailable / not connected" empty boxes instead of inviting guidance. |
| **Medium** | 6 | 74+ Framer Motion nodes in the static sidebar; `AnimatePresence mode="wait"` blocking page transitions; unused dependencies (`recharts`, `zustand`, `class-variance-authority`, unused `QueryClient`); only 2 `loading.tsx` files across 90+ account routes; 37-link flat/dense sidebar overwhelming first-time and older users; `verifyEmail` in mock adapter never sends/reveals or actually compares the 6-digit OTP code. |
| **Low** | 3 | `force-dynamic` on 86 routes including static status views; dark mode `--surface-subtle` (`#1c241f`) differs from Stitch spec (`#29352d`, currently mapped to `--surface-elevated`); inconsistent page heading scale and container classes across 20 feature stylesheets. |

---

## Codebase Inventory

| Area | Location | Count / Size | Notes |
| --- | --- | --- | --- |
| App routes | `frontend/src/app/` | 112 build entries (26 static, 86 dynamic) | Route groups: `(public)`, `(auth)`, `(account)`, `(account)/staff`, `preview` |
| Layouts | `frontend/src/app/**/layout.tsx` | 4 | Root, `(public)`, `(auth)`, `(account)`, plus `(account)/staff` (5 total) |
| Error / Not-found | `error.tsx`, `global-error.tsx`, `not-found.tsx`, `learn/error.tsx` | 4 | Only 1 nested route error boundary (`learn/error.tsx`) |
| Loading states | `dashboard/loading.tsx`, `learn/loading.tsx` | 2 | Missing on ~90 other dynamic account routes |
| Shared components | `frontend/src/components/` | 13 files | `brand/`, `layout/`, `motion/`, `preview/`, `providers/`, `public/`, `ui/` |
| Feature modules | `frontend/src/features/` | 19 modules (~600 KB) | `admin`, `ai-advisor`, `auth`, `calculators`, `certifications`, `community`, `dashboard`, `deal-check`, `family`, `gamification`, `knowledge-graph`, `learning`, `local-insights`, `onboarding`, `products`, `purchase-journey`, `sandbox`, `scam-radar`, `vernacular` |
| API services | `frontend/src/lib/api/services/` | 16 files | **All 16 are 3-line stubs** with `route: null` (`proposed(...)` factory) |
| Stylesheets | `frontend/src/app/*.css` | 21 files (~316 KB raw) | `globals.css` (91 KB, 4,393 lines) `@import`s all 20 feature CSS files |
| Public assets | `frontend/public/` | 5 files | 3 PNG images totaling **5.1 MB**, `icon.svg` (466 B), `sw.js` (858 B) |
| Backend folder | `backend/` | Empty (`.gitkeep` + `README.md`) | No runtime, server, or database code |

---

## Tech Stack Verification

| Package | Version | Status |
| --- | --- | --- |
| `next` | `^16.5.3` (Turbopack) | Active — builds cleanly in 17s |
| `react` / `react-dom` | `^19.3.1` | Active |
| `tailwindcss` | `^4.3.5` | Active (`@import "tailwindcss"` in `globals.css`) |
| `framer-motion` | `^12.23.0` | Active (overused in static sidebar + blocking `RouteTransition`) |
| `lucide-react` | `^0.562.0` | Active |
| `zod` | `^4.3.5` | Active |
| `react-hook-form` | `^7.71.0` | Lightly used (3 imports) |
| `@tanstack/react-query` | `^5.90.0` | **Provider only** (1 import in `providers.tsx`, 0 queries/mutations) |
| `recharts` | `^3.6.0` | **Unused** (0 imports in `src/`) |
| `zustand` | `^5.0.9` | **Unused** (0 imports in `src/`) |
| `class-variance-authority` | `^0.7.1` | **Unused** (0 imports in `src/`) |

---

## Audit Document Index

1. [`ROUTE_AUDIT.md`](./ROUTE_AUDIT.md) — Complete route inventory, redirects, catch-all 404 defect, shell-exit bug, and nested landmark findings.
2. [`FEATURE_COMPLETENESS.md`](./FEATURE_COMPLETENESS.md) — Feature-by-feature matrix against Stitch screens, MongoDB v2 schema, and API research docs.
3. [`UI_UX_PROBLEMS.md`](./UI_UX_PROBLEMS.md) — Duplicate/missing headings, layout/spacing issues, navigation architecture (sidebar vs navbar), theme polish, and persona review (20–30 yrs, beginners, older users).
4. [`PERFORMANCE_AUDIT.md`](./PERFORMANCE_AUDIT.md) — Evidence-based build, CSS, font, image, animation, and React rendering bottlenecks.
5. [`REDESIGN_ROADMAP.md`](./REDESIGN_ROADMAP.md) — Recommended step-by-step fix order preserving the TERRAFORM identity.

---

## Key Systemic Issues

### 1. Catch-All Route Breaks 404 Handling & Causes Unexpected Redirects
- **Affected file:** `frontend/src/app/(account)/[...segments]/page.tsx`
- **Root cause:** Placed inside `(account)`, whose layout (`frontend/src/app/(account)/layout.tsx:11`) unconditionally calls `redirect("/login")` when there is no session. Any unknown URL redirects unauthenticated users to `/login` instead of rendering `not-found.tsx` (HTTP 404). Authenticated users see a soft 200 "Page not found" card instead of an HTTP 404.
- **Priority:** **Critical**

### 2. Shell + Child Page Duplicate `<h1>` & Nested `<main>` Landmarks
- **Affected files:** `frontend/src/components/layout/authenticated-shell.tsx:802-809` plus 25+ pages/feature components.
- **Root cause:** `AuthenticatedShell` unconditionally wraps `{children}` in `<main className="page-area">` and renders `<h1 className="terraform-heading">{title}</h1>`. Many pages render their own `<main>` AND their own `<h1>`, creating invalid nested `<main>` landmarks and duplicate page headings.
- **Priority:** **Critical**

### 3. Mock Authentication Limitations & Unreachable `/staff`
- **Affected files:** `frontend/src/features/auth/mock-adapter.ts`, `frontend/src/app/(account)/staff/layout.tsx`.
- **Root cause:** `MOCK_ENABLED` is `false` outside `NODE_ENV === "development"`; `publicUser()` hardcodes `role: "learner"` (line 265), making `/staff` permanently redirect to `/dashboard?notice=staff-access-required`; `saveVerification()` hashes a random token without revealing/delivering an OTP and `verifyEmail()` does not compare the submitted code.
- **Priority:** **Critical**

### 4. Global Backend Gap (Zero Verified First-Party APIs)
- **Affected files:** `frontend/src/lib/api/services/*.ts` (16 3-line stubs), `backend/` (empty).
- **Root cause:** All API contracts use `proposed(...)` with `route: null`. Features either use volatile in-memory mocks (`auth`, `learning`, `sandbox`, `calculators`, `deal-check`, `products`, `purchase-journey`, `family`, `gamification`, `scam-radar`) or display honest "not connected" states (`ai-advisor`, `knowledge-graph`, `local-insights`, `certifications`, `community`, `mentors`, `webinars`, `regulatory`, `vault`, `admin`).
- **Priority:** **Critical** (for production release; clearly separated from UI/UX work)

### 5. First-Paint & Runtime Render Slowness
- **Affected files:** `frontend/src/app/globals.css:1`, `frontend/public/images/*.png`, `frontend/src/components/layout/authenticated-shell.tsx`, `frontend/src/components/motion/motion-primitives.tsx`.
- **Root cause:** Render-blocking external Google Fonts `@import`, 316 KB of global CSS, 5.1 MB of unoptimised PNGs, 74+ Motion wrappers in the sidebar, and `AnimatePresence mode="wait"` route transition blocking.
- **Priority:** **High**
