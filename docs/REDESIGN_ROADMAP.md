# ASSETIFY — Redesign & Remediation Roadmap

> **Guiding principles:**
> - Preserve the **TERRAFORM** identity (`#244638` Forest, `#74866A` Sage, `#B86F4B` Terracotta, `#C49A58` Brass, `#D7C6AA` Sand, `#DCE5D8` Mist Sage, `#F7F5EF` Warm Ivory, `#171D19` Dark Charcoal-Green).
> - Make the product welcoming, modern, and legible for **20–30 year olds**, **first-time investors**, **non-technical users**, and **older users**.
> - Do **not** fake live financial data or hide broken routes behind redirects.
> - Fix structural bugs and speed bottlenecks **before** visual polish and backend wiring.

---

## Recommended Execution Order

### Phase 1 — Routing, 404s, Landmarks & Heading Structure (Critical · Est. 1–2 days)
1. **Fix 404 handling:** Remove `(account)/[...segments]/page.tsx` so unknown URLs hit `src/app/not-found.tsx` with HTTP 404 instead of redirecting to `/login`.
2. **Create `/notifications/page.tsx`:** Give the sidebar/dashboard link a real destination with an honest empty state.
3. **Fix `/learn/asset-classes` shell exit:** Provide an authenticated view or keep users inside the workspace shell when signed in.
4. **Eliminate duplicate `<h1>` and nested `<main>`:**
   - Remove the hardcoded `<h1>{title}</h1>` from `AuthenticatedShell`.
   - Replace nested `<main>` tags across 17+ account pages and 5 feature modules with `<div>`/`<section>`.
   - Create one reusable `<PageHeader eyebrow title description actions />` component used by every page.
5. **Fix mock auth parity (dev-only):**
   - Clearly display a dev-only verification hint when `AUTH_ADAPTER=mock` so testing login/signup/onboarding works seamlessly in dev, while keeping prod fail-closed.
   - Add an optional dev-only role toggle or test account for `/staff` UI review (never active in production).

### Phase 2 — Performance Quick Wins (High · Est. 1–2 days)
1. **Switch Google Fonts to `next/font/google`** in `src/app/layout.tsx` (`Inter`, `Manrope`, `Playfair_Display`) and remove the render-blocking `@import url(...)` from `globals.css`.
2. **Optimise editorial images:** Convert the 3 PNGs (5.1 MB total) to compressed WebP/AVIF (~300–500 KB total).
3. **Unblock navigation & initial paint:**
   - Remove `AnimatePresence mode="wait"` from `RouteTransition`.
   - Remove `initial="hidden"` + `whileInView` on above-the-fold sections in `dashboard/page.tsx`.
   - Replace 74+ Framer Motion sidebar link wrappers with lightweight CSS transitions.
4. **Scope feature CSS:** Move the 20 feature `.css` imports out of `globals.css` into their route segment `layout.tsx` files (dropping global CSS from ~316 KB to <100 KB).
5. **Trim unused dependencies:** Remove `zustand`, `class-variance-authority`, `recharts` (until charts are actually added), and `QueryClientProvider` (until client query hooks are used).
6. **Add `(account)/loading.tsx`** skeleton fallback so route transitions show instant visual feedback.

### Phase 3 — Navigation & Shell Redesign (High · Est. 2–3 days)
1. **Replace the 37-link persistent left sidebar with a modern top Navbar** (preserving `AssetifyLogo` and TERRAFORM colors):
   - Core items: **Overview · Learn · Sandbox · Tools · Insights · More**
   - Right utility cluster: Search (`⌘K`), Language, Theme toggle, Notifications, Profile menu.
   - Mobile drawer with large tap targets (`min-height: 44px`), clear section groupings, and optional bottom quick-bar for the top 4 actions.
2. **Add contextual sub-navigation tabs** inside multi-page modules (`Learn`, `Sandbox`, `Tools`, `Insights`, `Family`, `Staff`) so every existing route stays 1 click away without crowding the global header.
3. **Standardise `<PageContainer>`** across 16" laptop, 14" laptop, 13" iPad, 11" iPad, and mobile viewports.

### Phase 4 — Modern UI/UX, Typography & Plain-Language Overhaul (High · Est. 3–5 days)
1. **Typography & accessibility floor:**
   - Raise body copy to `15px–16px`, enforce `12px` minimum font size (remove all `9px–11px` micro-copy in auth/shell/forms).
   - Ensure WCAG AA contrast in both light and dark modes (align dark `--surface-elevated` / `--surface-subtle` hierarchy).
2. **Add purposeful TERRAFORM accent pop & subtle depth:**
   - Keep `#f7f5ef` / `#171d19` canvas and `#244638` forest base, while introducing warm **Terracotta (`#b86f4b`)**, **Antique Brass (`#c49a58`)**, and **Mist Sage (`#dce5d8`)** highlights on CTAs, active tabs, KPI accents, and badge icons.
   - Add subtle, low-cost CSS/SVG ambient floating geometry in hero/auth backgrounds (GPU `transform`/`opacity` only, strictly respecting `prefers-reduced-motion`).
3. **Rewrite Dashboard & empty states for beginners:**
   - Remove all database collection names (`certification_tracks`, `knowledge_graph_nodes`, `vault_documents.accessGrants`, `MongoDB v2`) from learner-facing screens.
   - Turn the Dashboard from 9+ "unavailable" boxes into a warm, encouraging **Learning Launchpad** with clear next steps, visual progress rings, quick calculators, and one-click sandbox practice.
4. **Add tasteful, high-performance Framer Motion:**
   - Smooth spring transitions for dialogs, drawers, tabs, and accordions.
   - Subtle hover elevation on interactive cards.
   - No blocking route exits or heavy per-item loops.

### Phase 5 — Split Large Client Bundles & Visual QA (Medium · Est. 1–2 days)
1. Split `primitives.tsx` into modular files so buttons/badges don't ship dialog/drawer animation JS.
2. Run Playwright E2E + responsive sweeps across 375px, 768px, 834px (iPad 11"), 1024px (iPad 13"), 1280px, 1440px (14"), and 1728px (16") in **both light and dark themes**.
3. Run Lighthouse checks for FCP, LCP, CLS, and Accessibility.

### Phase 6 — First-Party Backend & MongoDB v2 Integration (Separate Track)
1. Build backend runtime (`backend/` or Next.js route handlers) with MongoDB v2 schemas, real session auth, RBAC, email OTP delivery, and Zod contracts.
2. Replace the 16 3-line stubs in `frontend/src/lib/api/services/` one vertical slice at a time (Auth → Learning → Calculators/Sandbox → Deal/Product Check → Purchase/Family/Vault → AI/Community/Staff).
3. Integrate only licensed/approved external data feeds (AMFI, Frankfurter, etc.) with visible source & freshness provenance.

---

## Success Criteria Before Shipping Redesign
- Zero duplicate `<h1>` tags and zero nested `<main>` landmarks on any route.
- Unknown URLs return HTTP 404 with `src/app/not-found.tsx`.
- All fonts self-hosted via `next/font/google`; editorial images compressed to WebP/AVIF.
- Global CSS payload reduced by >60% via route-scoped CSS.
- No `9px–11px` text and no MongoDB collection names visible in learner-facing UI.
- Smooth, non-blocking navigation verified across mobile, iPad 11"/13", and laptop 14"/16" in light and dark modes.
