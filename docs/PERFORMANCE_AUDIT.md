# ASSETIFY — Performance Audit

> **Method:** Direct source analysis of `frontend/src/`, `frontend/public/`, `frontend/package.json`, `frontend/next.config.ts`, and production build verification via `next build` (Next.js 16.5.3 Turbopack).
> **Build Result:** Compiled in 3.0s, TypeScript finished in 5.0s, 26 static pages generated in 730ms, total build 17s.
> **Note:** No live Lighthouse/browser trace was captured in this CLI-only audit; findings below are strictly evidence-backed from the codebase and build output.

---

## Performance Bottlenecks (Ordered by Real-World Render Impact)

### P-01: Render-Blocking External Google Fonts `@import`
- **File:** `frontend/src/app/globals.css:1`
- **Evidence:**
  ```css
  @import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&family=Playfair+Display:wght@500;600&display=swap");
  ```
- **Root cause:** CSS `@import` blocks stylesheet parsing and delays First Contentful Paint (FCP) and Largest Contentful Paint (LCP) until Google Fonts responds across the network, causing font flash (FOUT/FOIT) and layout shifts (CLS).
- **Fix:** Replace with `next/font/google` in `frontend/src/app/layout.tsx` (`Inter`, `Manrope`, `Playfair_Display`) using CSS variables with `display: "swap"` for zero-network-block self-hosted fonts.
- **Priority:** **Critical**

### P-02: 316 KB of Unscoped Feature CSS Loaded on Every Route
- **File:** `frontend/src/app/globals.css` (lines 3–22) + 20 feature `.css` files.
- **Measured sizes (raw):**
  - `globals.css`: **91,392 B** (4,393 lines)
  - `sandbox.css`: 30,382 B
  - `learning.css`: 19,356 B
  - `deal-check.css`: 18,168 B
  - `onboarding.css`: 16,178 B
  - `products.css`: 15,715 B
  - `purchase-journey.css`: 14,498 B
  - `calculators.css`: 13,482 B
  - `dashboard.css`: 12,850 B
  - `ai-advisor.css`: 12,197 B
  - `gamification.css`: 11,256 B
  - `family.css`: 10,433 B
  - `learning-interactions.css`: 10,425 B
  - `knowledge-graph.css`: 9,524 B
  - `scam-radar.css`: 8,031 B
  - `certifications.css`: 4,686 B
  - `responsive-layout.css`: 4,304 B
  - `vernacular.css`: 4,016 B
  - `community.css`: 3,241 B
  - `admin.css`: 2,642 B
  - `local-insights.css`: 93 B
  - **Total:** **~316 KB of raw CSS** parsed on EVERY page — even `/login` and `/`.
- **Fix:** Keep only design tokens, reset, typography, and shared shell/UI styles in `globals.css`; move feature CSS imports into their respective route segment `layout.tsx` or convert to CSS Modules / Tailwind utilities.
- **Priority:** **High**

### P-03: 5.1 MB of Unoptimised Editorial PNG Images
- **Files:**
  - `frontend/public/images/editorial-learning.png` — **2,126,524 B (2.03 MB)** (used in `public-content.tsx:259`)
  - `frontend/public/images/editorial-gold-journal.png` — **1,590,491 B (1.52 MB)** (used in `about/page.tsx:27`)
  - `frontend/public/images/editorial-planning.png` — **1,383,217 B (1.32 MB)** (used in `public-content.tsx:155`)
- **Root cause:** Large source PNGs are checked into `public/images/` instead of compressed WebP/AVIF assets.
- **Fix:** Convert to WebP/AVIF (target ~80–180 KB each — >90% reduction), add explicit `sizes` prop and `priority` only on the above-the-fold hero image.
- **Priority:** **High**

### P-04: Blocking `AnimatePresence mode="wait"` on Every Route Transition
- **File:** `frontend/src/components/motion/motion-primitives.tsx:15-39`
- **Root cause:** `RouteTransition` wraps page `{children}` in `<AnimatePresence mode="wait">`, forcing React to wait for the outgoing page exit animation before mounting/painting the incoming page. That makes every navigation feel noticeably laggy.
- **Fix:** Remove `mode="wait"` on full-page route transitions (use instant mount with a lightweight CSS/opacity enter animation only). Reserve `AnimatePresence` for modals, drawers, popovers, and tab panels.
- **Priority:** **High**

### P-05: 74+ Framer Motion Nodes Inside Static Sidebar
- **File:** `frontend/src/components/layout/authenticated-shell.tsx:285-371`
- **Root cause:** Every single one of the **37 sidebar links** mounts a `<motion.div>` with `whileHover`/`whileTap` AND a `<motion.span>` animating `width`/`opacity` (plus `layoutId` indicator). Every sidebar interaction triggers Framer Motion JS layout/style calculations across dozens of DOM nodes.
- **Fix:** Replace sidebar link animations with pure CSS `transition: transform, opacity, background-color` (GPU-composited) — especially if migrating primary navigation to a clean top navbar.
- **Priority:** **High**

### P-06: `RevealSection` & `StaggerGrid` Hide Initial Content (`opacity: 0`)
- **File:** `frontend/src/components/motion/motion-primitives.tsx:41-87`
- **Root cause:** `RevealSection` and `StaggerGrid` start at `initial="hidden"` and rely on `whileInView` + `IntersectionObserver`. Above-the-fold sections on `/dashboard` wait for JS hydration + observer firing before becoming visible, making the UI appear slow to render.
- **Fix:** Never hide above-the-fold hero/KPI content behind `whileInView`! Render initial viewport content immediately (`initial={false}`) and only animate subtle entrance for below-the-fold items if desired.
- **Priority:** **Medium**

### P-07: Unused & Overhead Third-Party Dependencies
- **File:** `frontend/package.json`
- **Evidence:**
  - `recharts` (`^3.6.0`) — **0 imports** in `src/`.
  - `zustand` (`^5.0.9`) — **0 imports** in `src/`.
  - `class-variance-authority` (`^0.7.1`) — **0 imports** in `src/`.
  - `@tanstack/react-query` (`^5.90.0`) — **1 import** (`QueryClientProvider` in `providers.tsx`), **0 `useQuery`/`useMutation` calls**. Wrapping the entire root layout in `QueryClientProvider` adds client JS + instantiation overhead for zero active benefit.
- **Fix:** Remove unused packages (or defer installing until actually wired) and remove `QueryClientProvider` until client-side server-state caching is actually needed.
- **Priority:** **Medium**

### P-08: Large Client Components
Largest `"use client"` files in `frontend/src/`:
1. `src/components/layout/authenticated-shell.tsx` — **28.4 KB** (3 `useEffect`s, 37 nav items, Framer Motion, search, popovers, drawer)
2. `src/features/deal-check/deal-check-intake.tsx` — **26.8 KB**
3. `src/features/onboarding/onboarding-wizard.tsx` — **25.9 KB**
4. `src/features/local-insights/local-insights-ui.tsx` — **23.6 KB**
5. `src/components/ui/primitives.tsx` — **20.0 KB** (2 `useEffect`s + Framer Motion)
6. `src/features/auth/auth-forms.tsx` — **15.1 KB**
7. `src/features/products/product-controls.tsx` — **14.3 KB**
8. `src/features/calculators/calculator-ui.tsx` — **13.7 KB**

- **Fix:** Split `authenticated-shell.tsx` into lean server/client boundaries; lazy-load search command palette and mobile drawer only when opened; split `primitives.tsx` so pages don't pull dialog/drawer Framer Motion code just to render a `<Button>` or `<Badge>`.
- **Priority:** **Medium**

### P-09: Missing Streaming / Loading Boundaries
- **Evidence:** Only **2 `loading.tsx`** files exist (`dashboard/loading.tsx`, `learn/loading.tsx`) across **86 dynamic routes**.
- **Root cause:** Navigating to slow dynamic server routes waits for the full server response before swapping the UI, with no skeleton feedback.
- **Fix:** Add a shared `(account)/loading.tsx` skeleton fallback plus targeted skeletons for heavy data routes (`/sandbox`, `/tools`, `/products`, `/deal-check`, `/insights/local`).
- **Priority:** **Medium**

### P-10: Overuse of `export const dynamic = "force-dynamic"`
- **Evidence:** 86 of 112 routes are dynamically rendered on every request because `src/app/(account)/layout.tsx` sets `export const dynamic = "force-dynamic"`.
- **Root cause:** Session cookie reading in `(account)/layout.tsx` forces SSR on every request, including static informational pages (`/offline`, `/certifications`, `/family/consent`, `/vault`). That is expected for cookie-gated routes, so focus optimization on **fast shell rendering, Suspense streaming, and smaller JS/CSS bundles** rather than unsafe caching of private routes.
- **Priority:** **Low**

### Verified Non-Issues (Good Practices Already Present)
- `next/image` is used for editorial images (no raw `<img>` tags found).
- `useEffect` usage is restrained (14 total calls across the entire codebase; no obvious infinite-loop fetch waterfalls).
- No duplicate client API polling loops (since backend APIs are not connected yet).
- `ThemeProvider` bootstraps `data-theme` before hydration via inline `Script strategy="beforeInteractive"`.


---

## Optimisation Results & Measured Before/After — 2027-01-02

> **Honest measurement note:** All numbers below come directly from file sizes on disk and `next build` (Next.js 16.5.3 Turbopack) output. No synthetic Lighthouse scores are claimed because no live headless browser trace was run in this CLI session.

| Metric | Before | After | Delta / Notes |
| --- | --- | --- | --- |
| **Editorial images (`public/images/`)** | **5,100.2 KB** (3 PNGs) | **344.7 KB** (3 WebPs) | **−4.76 MB (−93.2%)** |
| **Google Fonts loading** | Render-blocking CSS `@import` | Self-hosted `next/font/google` (`display: "swap"`) | Eliminates external CSS blocking round-trip & reduces CLS |
| **Route transition blocking** | `AnimatePresence mode="wait"` | Instant-mount fade/slide-up | Eliminates exit-animation wait on every route change |
| **Above-the-fold `RevealSection`** | Hidden behind `whileInView` | Renders immediately | Eliminates JS observer delay on initial paint |
| **Nav item Framer Motion nodes** | 74+ per-link motion wrappers | Pure CSS transitions | Removes JS hover/tap overhead across 37 links |
| **Unused packages in `package.json`** | 4 (`react-query`, `recharts`, `zustand`, `cva`) | **0** | Removed + dropped unused `QueryClientProvider` |
| **Workspace `loading.tsx` boundaries** | 2 (`dashboard`, `learn`) | **8** (`(account)`, `dashboard`, `learn`, `sandbox`, `tools`, `deal-check`, `products`, `insights`) | +6 streaming skeletons |
| **Workspace `error.tsx` boundaries** | 1 (`learn`) | **2** (`(account)`, `learn`) | Safe recovery for all account routes |
| **`.next/static/chunks` JS total** | 1,248.8 KB (45 files) | 1,250.4 KB (46 files) | +1.6 KB (new `error.tsx`); confirms Turbopack already tree-shakes `lucide-react` & `framer-motion` |
| **`.next/static/chunks` CSS total** | 382.5 KB (12 files; largest 299.4 KB) | 383.6 KB (12 files) | Essentially unchanged — feature CSS scoping remains the top remaining CSS opportunity |
| **`next.config.ts` `optimizePackageImports`** | Not configured | `["lucide-react", "framer-motion"]` | Enabled |

### Remaining Bottlenecks
1. **Single ~299 KB global CSS chunk:** All 20 feature `.css` files are still `@import`ed inside `globals.css`. Splitting them into route-segment `layout.tsx` imports (with visual regression testing) is the next biggest payload win.
2. **Unmeasured runtime Core Web Vitals (LCP/INP/CLS):** Run Chrome Lighthouse + React DevTools Profiler in a live browser against `npm run start` once authenticated test sessions/real backend APIs are available.
3. **Prune `node_modules/` & lockfile:** Run `npm install` to remove the 4 trimmed packages from `package-lock.json` and `node_modules/`.


### Follow-Up CSS Scoping & Plain-Language Pass — 2027-01-02
- **Removed 10 duplicate feature `@import`s from `globals.css`** (`ai-advisor`, `certifications`, `community`, `family`, `knowledge-graph`, `local-insights`, `purchase-journey`, `scam-radar`, `vernacular`, `admin`) and ensured every route segment has its own scoped `layout.tsx` import.
  - **Global CSS chunk:** `299.4 KB` → **`234.9 KB` (−64.5 KB / −21.5%)**
  - **Total CSS chunks:** `383.6 KB` → **`318.0 KB` (−65.6 KB / −17.1%)**
- **Removed raw database/schema jargon** (`MongoDB v2`, collection names) from all 11 learner-facing UI files (`family/*`, `vault`, `knowledge-graph`, `regulatory/alerts`, `calculator-ui`, `certification-ui`, `community-ui`, `sandbox-ui`), replacing them with calm, plain-language copy.
- **Verification:** `npm run typecheck` (Pass), `npm run lint` (Pass), `npm test` (Pass — 4 files, 18/18 tests), `npm run build` (Pass — 113 routes).
