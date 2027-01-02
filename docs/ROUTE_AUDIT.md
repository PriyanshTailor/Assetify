# ASSETIFY — Complete Route & Navigation Audit

> **Source of truth:** `frontend/src/app/` inspected directly and verified with `next build` (Next.js 16.5.3 Turbopack) — **112 route entries** (26 static, 86 dynamic).
> **No source files were modified.**

---

## 1. Root Cause: Why Some Pages Redirect Unexpectedly

Every `redirect()` and `notFound()` call in `frontend/src/` was inspected:

| File | Line | Condition | Target | Impact |
| --- | --- | --- | --- | --- |
| `src/app/(account)/layout.tsx` | 11 | `!session` | `/login` | **Redirects ALL unauthenticated visits to any `(account)` route — INCLUDING unknown/typoed URLs caught by `(account)/[...segments]/page.tsx`.** |
| `src/app/(account)/staff/layout.tsx` | 8 | `!session` | `/login` | Unauthenticated staff routes redirect to login. |
| `src/app/(account)/staff/layout.tsx` | 10 | `role !== "admin" && role !== "content_editor"` | `/dashboard?notice=staff-access-required` | **Because `mock-adapter.ts:265` hardcodes `role: "learner"`, ALL `/staff/*` routes ALWAYS redirect to `/dashboard`.** |
| `src/app/(account)/onboarding/page.tsx` | 12 | `!data.ok` | `/login` | Expected auth guard. |
| `src/app/(account)/onboarding/page.tsx` | 13 | `data.user.onboardingStep === 6` | `/dashboard` | Expected post-onboarding guard. |
| `src/app/(account)/account/security/page.tsx` | 11 | `!overview.ok \|\| !overview.user \|\| !overview.sessions` | `/login` | Redundant guard (already inside `(account)/layout.tsx`). |
| `src/app/(account)/insights/page.tsx` | 4 | Always | `/insights/local` | Intentional redirect alias. |
| `src/app/preview/design-system/page.tsx` | 5 | `NODE_ENV !== "development"` | `notFound()` | Expected dev-only gate. |
| `src/app/preview/shell/page.tsx` | 6 | `NODE_ENV !== "development"` | `notFound()` | Expected dev-only gate. |

> [!NOTE]
> No page redirects directly to `/` (the homepage). Users perceiving redirects back to the start screen are hitting either:
> 1. `(account)/layout.tsx` redirecting to `/login` when no valid session cookie exists (including in production builds where `MOCK_ENABLED === false`),
> 2. `(account)/staff/layout.tsx` redirecting to `/dashboard?notice=staff-access-required`, or
> 3. `(account)/onboarding/page.tsx` redirecting to `/dashboard` once `onboardingStep === 6`.

---

## 2. Critical Routing Defects

### R-01: Catch-all `(account)/[...segments]/page.tsx` breaks 404s
- **Route:** Any non-existent URL (e.g. `/does-not-exist`, `/billing`, `/settings`)
- **File:** `frontend/src/app/(account)/[...segments]/page.tsx`
- **Root cause:** Catch-all lives inside `(account)`. Unauthenticated users are redirected to `/login` instead of seeing `src/app/not-found.tsx` (HTTP 404). Authenticated users receive an HTTP 200 soft card instead of calling `notFound()`.
- **Recommended correction:** Remove the catch-all placeholder (or replace missing module links with explicit routes) and call `notFound()` for genuinely unknown paths so HTTP 404 and `src/app/not-found.tsx` work properly.
- **Priority:** **Critical**

### R-02: `/notifications` sidebar link has no dedicated route
- **Route:** `/notifications`
- **Files:** `frontend/src/components/layout/authenticated-shell.tsx:147`, `frontend/src/app/(account)/dashboard/page.tsx:380`, `frontend/src/app/(account)/[...segments]/page.tsx:90`
- **Root cause:** `/notifications` is linked in the sidebar and Dashboard, but no `src/app/(account)/notifications/page.tsx` exists — it falls through to the generic `[...segments]` stub card.
- **Recommended correction:** Create a dedicated `src/app/(account)/notifications/page.tsx` (showing an honest empty/unavailable state until notification backend is connected).
- **Priority:** **High**

### R-03: `/learn/asset-classes` breaks out of AuthenticatedShell
- **Route:** `/learn/asset-classes`
- **Files:** `frontend/src/components/layout/authenticated-shell.tsx:96`, `frontend/src/app/(public)/learn/asset-classes/page.tsx`
- **Root cause:** The authenticated sidebar links directly to a route inside `(public)`. Clicking it drops the user out of the workspace sidebar into the public marketing header/footer (`PublicSiteShell`).
- **Recommended correction:** Either provide a dedicated `(account)` view for logged-in learners or make the shell navigation clearly indicate public reference pages (or share the content under `/assets` / `/learn/asset-classes` with shell-aware framing).
- **Priority:** **High**

### R-04: `/staff/*` unreachable in development preview
- **Route:** `/staff`, `/staff/users`, `/staff/content`, `/staff/moderation`, `/staff/regulatory`, `/staff/sources`, `/staff/audit`
- **Files:** `frontend/src/app/(account)/staff/layout.tsx:10`, `frontend/src/features/auth/mock-adapter.ts:265`
- **Root cause:** `publicUser()` always returns `role: "learner"`.
- **Recommended correction:** Keep server-side RBAC strict; if staff UI testing is needed in local dev, add an explicit dev-only env-controlled test role (never enabled in production).
- **Priority:** **Medium**

### R-05: Duplicate `product-check` vs `products` naming
- **Files:** `frontend/src/app/(account)/[...segments]/page.tsx:38`, `frontend/src/components/layout/authenticated-shell.tsx:118,194-195`
- **Root cause:** Actual route is `/products`, while `[...segments]` still defines `"product-check"` and `titleFor` maps both `"product-check"` and `"products"`.
- **Recommended correction:** Standardise on `/products` everywhere and remove the stale `"product-check"` catch-all entry.
- **Priority:** **Low**

### R-06: Dynamic route titles/breadcrumbs show raw IDs or slugs
- **File:** `frontend/src/components/layout/authenticated-shell.tsx:230-237`
- **Root cause:** `titleFromPath()` derives the breadcrumb and shell `<h1>` from the last URL segment only, e.g. `/deal-check/[dealId]` or `/community/[threadId]` can render a raw ID or slug as the heading if no `routeAlias` or `activeItem` matches.
- **Recommended correction:** Use a single shared `PageHeader` inside each page with a real human-readable title, and make shell breadcrumbs show proper parent → child hierarchy (e.g. `Workspace → Deal Check → Report`).
- **Priority:** **Medium**

---

## 3. Complete Route Inventory (112 Build Entries)

### A. Public Routes `(public)` — `PublicSiteShell` (14 entries)

| Route | Build Mode | Status / Notes |
| --- | --- | --- |
| `/` | Static (`○`) | Renders `HomePageContent` |
| `/about` | Static (`○`) | Renders About page + 1.59 MB PNG |
| `/contact` | Static (`○`) | Contact form UI (no backend delivery) |
| `/educational-disclaimer` | Static (`○`) | Static legal copy |
| `/faq` | Static (`○`) | Static FAQ content |
| `/features` | Static (`○`) | Static feature overview |
| `/how-it-works` | Static (`○`) | Static overview |
| `/learn/asset-classes` | Static (`○`) | Linked from authenticated sidebar (**exits workspace shell — see R-03**) |
| `/learning` | Static (`○`) | Public learning overview |
| `/pricing` | Static (`○`) | Static pricing comparison |
| `/privacy` | Static (`○`) | Static legal copy |
| `/terms` | Static (`○`) | Static legal copy |
| `/verify/[code]` | Dynamic (`ƒ`) | Public certificate verification (backend unavailable state) |

### B. Auth Routes `(auth)` — `AuthSiteShell` (8 entries)

| Route | Build Mode | Status / Notes |
| --- | --- | --- |
| `/login` | Static (`○`) | Mock-only in dev; unavailable in prod |
| `/register` | Static (`○`) | Mock-only in dev; creates `pending_verification` user |
| `/verify-email` | Static (`○`) | Mock accepts any 6 digits without real delivery/comparison |
| `/forgot-password` | Static (`○`) | Mock-only; no email delivery |
| `/reset-password` | Static (`○`) | Mock-only; no real token verification |
| `/logout` | Static (`○`) | Clears session cookie |
| `/account-locked` | Static (`○`) | Status message page |
| `/session-expired` | Static (`○`) | Status message page |

### C. Authenticated Routes `(account)` — `AuthenticatedShell` (86 dynamic entries incl. staff)

| Group | Routes | Build Mode | Notes |
| --- | --- | --- | --- |
| Overview & Onboarding | `/dashboard`, `/onboarding` | `ƒ` | `/onboarding` redirects to `/dashboard` if step 6 |
| Account | `/account/credentials`, `/account/security`, `/account/settings` | `ƒ` | Duplicate `<h1>` on `security` & `settings` |
| AI Advisor | `/ai/advisor`, `/ai/advisor/[conversationId]` | `ƒ` | Nested `<main>` & duplicate `<h1>` |
| Certifications | `/certifications`, `/certifications/[trackCode]`, `/certifications/[trackCode]/assessment` | `ƒ` | Backend unavailable; nested `<main>` & duplicate `<h1>` |
| Challenges & Progress | `/challenges`, `/progress` | `ƒ` | Volatile mock gamification data |
| Community | `/community`, `/community/case-studies`, `/community/[threadId]` | `ƒ` | Backend unavailable; nested `<main>` & duplicate `<h1>` |
| Deal Check | `/deal-check`, `/deal-check/new`, `/deal-check/[dealId]` | `ƒ` | Volatile mock; duplicate `<h1>` on detail |
| Family | `/family`, `/family/approvals`, `/family/consent`, `/family/notes`, `/family/shared`, `/family/shared-vault`, `/family/[groupId]/activity`, `/family/[groupId]/members` | `ƒ` | All 8 have nested `<main>` & duplicate `<h1>` |
| Insights | `/insights` (→ `/insights/local`), `/insights/compare`, `/insights/local`, `/insights/local/[cityCode]`, `/insights/local/[cityCode]/micro-markets/[slug]`, `/insights/local/[cityCode]/trends` | `ƒ` | Backend unavailable (`LOCAL_INSIGHTS_API_URL` unset); nested `<main>` & multiple `<h1>`s |
| Knowledge Graph | `/knowledge-graph` | `ƒ` | Backend unavailable (`KNOWLEDGE_GRAPH_API_URL` unset); nested `<main>` & duplicate `<h1>` |
| Language & Offline | `/language`, `/offline` | `ƒ` | Nested `<main>` & duplicate `<h1>` on `/offline` |
| Learn | `/learn`, `/learn/courses`, `/learn/courses/[slug]`, `/learn/lessons/[slug]`, `/learn/my-courses`, `/learn/quizzes/[slug]`, `/learn/revision`, `/learn/roadmap`, `/learn/search` | `ƒ` | Only `learn/` has both `loading.tsx` and `error.tsx` |
| Mentors & Webinars | `/mentors`, `/mentors/bookings`, `/mentors/[mentorId]`, `/webinars`, `/webinars/[webinarId]` | `ƒ` | Backend unavailable |
| Products | `/products`, `/products/compare`, `/products/[code]` | `ƒ` | Fictional fixtures labelled sample/unavailable |
| Purchase Journey & Vault | `/purchase-journey`, `/purchase-journey/new`, `/purchase-journey/[journeyId]`, `/vault` | `ƒ` | All have nested `<main>` & duplicate `<h1>`; Vault uploads disabled |
| Regulatory & Scam Radar | `/regulatory/alerts`, `/regulatory/rules/[ruleCode]`, `/scam-radar`, `/scam-radar/report`, `/scam-radar/reports`, `/scam-radar/[slug]` | `ƒ` | All have nested `<main>` & duplicate `<h1>` |
| Sandbox | `/sandbox`, `/sandbox/allocation`, `/sandbox/analytics`, `/sandbox/assets`, `/sandbox/assets/[symbol]`, `/sandbox/performance`, `/sandbox/portfolio`, `/sandbox/risk`, `/sandbox/scenarios`, `/sandbox/scenarios/[runId]`, `/sandbox/trade/[symbol]`, `/sandbox/transactions` | `ƒ` | Volatile in-memory mock portfolio |
| Tools | `/tools`, `/tools/[slug]` | `ƒ` | Server-calculated deterministic calculators; mock save |
| Staff `(account)/staff` | `/staff`, `/staff/access-denied`, `/staff/audit`, `/staff/content`, `/staff/moderation`, `/staff/regulatory`, `/staff/sources`, `/staff/users` | `ƒ` | **Always redirects to `/dashboard?notice=staff-access-required` in mock mode** |
| Catch-all | `/[...segments]` | `ƒ` | **Breaks 404s; catches `/notifications` and unknown URLs** |

### D. Dev Preview & Metadata Routes (4 entries)

| Route | Build Mode | Notes |
| --- | --- | --- |
| `/preview/design-system` | Static (`○`) | Calls `notFound()` outside development |
| `/preview/shell` | Static (`○`) | Calls `notFound()` outside development |
| `/icon.svg` | Static (`○`) | Favicon / vector mark |
| `/manifest.webmanifest` | Static (`○`) | PWA manifest |


---

## Remediation Status Update — 2027-01-02

| ID | Issue | Status | Resolution |
| --- | --- | --- | --- |
| **R-01** | Catch-all `(account)/[...segments]/page.tsx` broke 404s | **Fixed** | Deleted catch-all route and directory; unknown URLs now hit `src/app/not-found.tsx` (HTTP 404). |
| **R-02** | `/notifications` link had no dedicated route | **Fixed** | Created `src/app/(account)/notifications/page.tsx` with `PageHeader` and honest unavailable state. |
| **R-03** | `/learn/asset-classes` exited `AuthenticatedShell` | **Fixed** | Created `src/app/(account)/asset-classes/page.tsx` and updated authenticated sidebar link to `/asset-classes`. |
| **R-04** | `/staff/*` redirects learners silently | **Partially mitigated** | Kept strict server-side RBAC in `staff/layout.tsx`; `/dashboard` now displays a clear `role="status"` banner when `?notice=staff-access-required` is present. |
| **R-05** | Stale `"product-check"` key | **Fixed** | Removed `"product-check"` from `AuthenticatedShell`'s `titleFor` map and deleted `[...segments]`. |
| **Headings** | Duplicate `<h1>` & nested `<main>` landmarks | **Fixed** | Removed shell `<h1>`, created `PageHeader`, replaced nested `<main>` in 30 files, promoted hero headings on key learning/sandbox/tools/deal-check/gamification pages. |
| **Loading** | Missing workspace loading fallback | **Fixed** | Added `src/app/(account)/loading.tsx`. |

Verified cleanly with `npm run build` (113 routes: 26 static, 87 dynamic), `npm run lint`, and `npm test` (17/17 passed).
