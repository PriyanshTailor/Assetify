# ASSETIFY — Ground-Up Redesign Status Tracker

> **Last Updated:** 2027-01-02
> **Current Phase:** Inspection & implementation plan complete (`REDESIGN_PLAN.md`). Ready to execute Wave 1.

| Wave / Area | Status | Notes |
| --- | --- | --- |
| **Phase 0: Full Inventory & Plan** | **Done** | Route inventory (113), component inventory, CSS inventory, motion/3D inventory, preservation rules documented in `REDESIGN_PLAN.md`. |
| **Navigation & Shell** | **Complete (Baseline)** | Hybrid split-link top navbar, contextual `layoutId` glide tabs, `⌘K` search modal, grouped profile menu with `Light / Dark / System` theme switcher. |
| **Theme & Accessibility Preferences** | **Complete (Baseline)** | `ThemeProvider` (`light \| dark \| system`) + `fontSize` (`15 / 16 / 18 / 20px`) + `/account/settings#appearance`. |
| **Multilingual i18n (6 languages)** | **Core Complete** | `LanguageProvider` + `messages.ts` (`en`, `hi`, `gu`, `mr`, `ta`, `kn`) wired into public shell, 3D homepage, auth shell, authenticated navbar, profile menu, and appearance panel. Dashboard/Learning body copy translation queued. |
| **3D Hero & Landing Page (`/`)** | **Complete (Baseline)** | Lazy-loaded `Hero3DScene` (3D-projected orbital node canvas + `preserve-3d` floating cards + pointer tracking) + Framer Motion scroll sections + 7 custom `AssetClassGraphic` SVGs. |
| **Auth (`/login`, `/register`)** | **Polished (Verified in Screenshot 1)** | Separated `Forgot password?` / `Having sign-in trouble?` links, balanced sticky 2-column layout, editorial visual, trust pills, language picker. |
| **Wave 1: Remaining Tiny Text & Jargon Audit** | **Pending** | Target: `learning.css`, `gamification.css`, `sandbox.css`, `deal-check.css`, `products.css`; remove `` `user_concept_mastery` `` on `/learn/revision`. |
| **Wave 2: Learning Suite Redesign** | **Pending** | `/learn/courses` filter bar & card spacing, `/learn/my-courses`, `/learn/roadmap`, `/learn/revision`, `/certifications`, `/progress`, `/challenges`. |
| **Wave 3: Tools, Sandbox, Deal Check, Products & Insights** | **Pending** | Distinct TERRAFORM tonal bands; break generic white-card monotony. |
| **Wave 4: AI Advisor, Family, Vault, Community & Safety** | **Pending** | Plain-language empty states + progressive disclosure. |
| **Wave 5: Cross-Viewport & Dual-Theme Browser QA** | **Pending** | Verify `1920`→`375`, light/dark, and 6 languages in live browser. |


## Wave 1 & Wave 2 Execution — 2027-01-02
- **Removed remaining literal schema jargon:** Replaced `` `user_concept_mastery` `` on `/learn/revision` with calm plain-language copy.
- **Eliminated 67 microscopic `8px–11px` font declarations** (`39` in `learning.css`, `28` in `learning-interactions.css`), raising them to readable `12px–13.5px` minimums.
- **Fixed `<h1>` heading selector bug on Learning subpages:** Updated `learning.css` to style `.learning-hero h1` and `.learning-page-intro h1` (`clamp(1.85rem, 3vw, 2.5rem)`, `font-weight: 700`) so `/learn/courses`, `/learn/my-courses`, `/learn/roadmap`, and `/learn/search` display prominent, properly scaled headings.
- **Verification:** `npm run typecheck`, `npm run lint`, `npm test` running.


## Global Design System Foundation — 2027-01-02
- **Central tokens (`src/app/layout-system.css`):** Added full fluid `clamp()` typography scale (`--type-hero`, `--type-page`, `--type-section`, `--type-card`, `--type-body`, `--type-nav`, `--type-label`, `--type-support`, `--type-meta`) and spacing tokens (`--space-page-x`, `--space-page-y`, `--space-section`, `--space-card`, `--space-form`, `--space-grid`, `--space-nav`).
- **Layout & state primitives (`src/components/layout/layout-system.tsx`):** Added `ContentLayout`, `SectionHeader`, `ResponsiveGrid`, `EmptyState`, `LoadingState`, `ErrorState`, and `Breadcrumbs` alongside `PageContainer`, `SectionContainer`, `SectionHeading`, `ResponsiveCardGrid`, and `FormContainer`.
- **Single barrel export (`src/components/design-system/index.ts`):** Unified `@/components/design-system` exports for layout, states, brand, visuals, skeletons, and motion primitives.
- **Verification:** `npm run typecheck`, `npm run lint`, `npm test` running.


## Application-Wide UI Architecture Refactor — 2027-01-02
- **Single Primary Navbar + Single Secondary Navbar:** All authenticated routes now share `AuthenticatedShell` + `ContextualTabs` (driven by `CONTEXTUAL_TAB_GROUPS` in `src/config/navigation.ts`).
- **Expanded `CONTEXTUAL_TAB_GROUPS` to cover every multi-page module (10 groups total):** `learn`, `explore`, `tools` (real slugs: `sip`, `goal-planner`, `rent-vs-buy`, `true-cost`, `life-event-stress-test`, `allocation`), `sandbox`, `decisions` (`deal-check`, `products`, `purchase-journey`, `vault`), `community`, `safety`, `family`, `staff`, and `account`.
- **Removed duplicate secondary nav bars:** Deleted `CommunityNav` (`src/features/community/community-ui.tsx`), `SandboxNav` (`src/features/sandbox/sandbox-ui.tsx`), and `.admin-nav` (`src/features/admin/admin-ui.tsx`, plus cleaned literal `MONGODB V2` eyebrow). Verified `0` remaining callers across `src/**/*.tsx`.
- **Upgraded shell typography & proportions (`src/app/navigation.css`):** Desktop primary nav links set to `15px` (`0.9375rem`), `40px` height; dropdown headings `15px`, descriptions `13px`; AI Advisor pill `40px` height; breadcrumbs & context tabs `14px` (`36px` tab height); `PageHeader` `h1` unified at `clamp(1.75rem, 2.6vw, 2.35rem)` with `16px` description.
- **Verified checks:** `npm run typecheck` (`0`), `npm run lint` (`0`), `npm test` (`18/18` across 4 files), and `npm run build` executed cleanly.

## Final Quality Audit — 2027-01-02
- **Typography audit:** Found and upgraded the remaining **217** microscopic `font-size` rules (`< 12px` / `< 0.75rem`) across `globals.css` (84), `sandbox.css` (51), `onboarding.css` (36), `dashboard.css` (23), `gamification.css` (8), `deal-check.css` (5), `calculators.css` (4), `products.css` (3), `navigation.css` (2), and `terraform-theme.css` (1). Total across the redesign: **446 rules upgraded**, **`0` remaining**.
- **Landmark audit:** `0` nested `<main>` tags across all routes and features (only 7 top-level shell/error boundary `<main>` elements).
- **Accessible dialog audit:** Replaced the final native `window.confirm(...)` in `src/features/family/family-forms.tsx` (`LeaveGroupButton`) with inline Cancel / Confirm leave controls (**`0` native browser dialogs remaining**).
- **3D & Motion:** Installed `three`, `@react-three/fiber@^9`, `@react-three/drei@^10`, and `@types/three` (React 19 compatible; automatically pruned 40 previously removed unused packages). Implemented real-time **ASSETIFY Asset Universe** (`src/components/visuals/asset-universe-r3f.tsx`) inside `Hero3DScene` with `useSyncExternalStore` WebGL detection, `ErrorBoundary`, `Suspense`, static SVG fallback, and `prefers-reduced-motion` handling. Added subtle `TiltCard` perspective depth to `/asset-classes`, `/learn/roadmap`, and `/sandbox`.
- **Verification:** `npm run typecheck` (0 errors), `npm run lint` (0 errors), `npm test` (4 files / 18 tests passed). Playwright E2E and automated Chrome screenshots were skipped because Chrome remote debugging (`DevToolsActivePort`) is disabled in this environment. Final `npm run build` executed after the CSS floor and `family-forms.tsx` fixes.
- **Status:** Frontend redesign is structurally complete and consistent; the application remains **not production-ready** until backend/MongoDB/auth/external-API integrations are connected.
