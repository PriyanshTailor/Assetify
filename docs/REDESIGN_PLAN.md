# ASSETIFY — Complete Ground-Up Frontend Redesign Plan

> **Plan Date:** 2027-01-02
> **Scope:** Complete visual, typographic, layout, motion, and selected 3D redesign across the existing Next.js 16.5.3 App Router + TypeScript strict-mode application under `frontend/`.
> **Policy:** Preserve all routes, authentication/RBAC logic, API service contracts, and business logic. No page deletions or fake live financial data.
> **This step:** Inspection and implementation plan only (no page rewrites started yet).

---

## 1. Visual Palette & Typography Contract (TERRAFORM)

| Token | Light | Dark | Role |
| --- | --- | --- | --- |
| `--brand-forest` | `#244638` | `#244638` | Primary brand, Forest heroes, primary buttons |
| `--brand-sage` | `#74866A` | `#74866A` | Secondary accent, kickers, calm indicators |
| `--brand-terracotta` | `#B86F4B` | `#B86F4B` | Warm highlight, attention, interactive warmth |
| `--brand-brass` | `#C49A58` | `#C49A58` | Premium CTAs on dark Forest, XP & milestones |
| `--brand-sand` | `#D7C6AA` | `#D7C6AA` | Soft editorial labels on dark surfaces |
| `--brand-mist-sage` | `#DCE5D8` | `#DCE5D8` | Tinted washes, active containers |
| `--canvas` | `#F7F5EF` | `#171D19` | Page canvas |
| `--surface` | `#FFFFFF` | `#202923` | Base cards & navbar |
| `--surface-elevated` | `#FFFFFF` | `#29352D` | Modals, dropdowns, popovers |
| `--text` | `#252D27` | `#F0F0E8` | Primary ink |
| `--text-secondary` | `#72776F` | `#A8B2A7` | Secondary copy |
| `--border` | `#DFE2D9` | `#39463C` | Fine hairlines |

**Fonts (self-hosted via `next/font/google`):**
- **Manrope** — headings, KPIs, button labels.
- **Inter** — body copy, forms, tables, interface text.
- **Playfair Display** — limited editorial emphasis only.
- **Root scale:** `Small (15px) · Standard (16px, default) · Large (18px) · Extra Large (20px)` via `html[data-font-size]` + `--base-font-size`.

---

## 2. Complete Route Inventory (113 Build Entries)

- **Public (`(public)` — 13 routes):** `/`, `/about`, `/contact`, `/educational-disclaimer`, `/faq`, `/features`, `/how-it-works`, `/learn/asset-classes`, `/learning`, `/pricing`, `/privacy`, `/terms`, `/verify/[code]`.
- **Auth (`(auth)` — 8 routes):** `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`, `/logout`, `/account-locked`, `/session-expired`.
- **Authenticated (`(account)` — 88 dynamic routes):**
  - Core: `/dashboard`, `/onboarding`, `/notifications`, `/asset-classes`, `/language`, `/offline`.
  - Account: `/account/settings`, `/account/security`, `/account/credentials`.
  - Learning: `/learn`, `/learn/courses`, `/learn/courses/[slug]`, `/learn/lessons/[slug]`, `/learn/my-courses`, `/learn/quizzes/[slug]`, `/learn/revision`, `/learn/roadmap`, `/learn/search`.
  - Progress & Credentials: `/progress`, `/challenges`, `/certifications`, `/certifications/[trackCode]`, `/certifications/[trackCode]/assessment`.
  - Sandbox (12 routes): `/sandbox`, `/sandbox/assets`, `/sandbox/assets/[symbol]`, `/sandbox/trade/[symbol]`, `/sandbox/portfolio`, `/sandbox/transactions`, `/sandbox/analytics`, `/sandbox/allocation`, `/sandbox/risk`, `/sandbox/performance`, `/sandbox/scenarios`, `/sandbox/scenarios/[runId]`.
  - Tools & Diligence: `/tools`, `/tools/[slug]`, `/deal-check`, `/deal-check/new`, `/deal-check/[dealId]`, `/products`, `/products/[code]`, `/products/compare`.
  - Purchase & Family: `/purchase-journey`, `/purchase-journey/new`, `/purchase-journey/[journeyId]`, `/vault`, `/family`, `/family/shared`, `/family/approvals`, `/family/consent`, `/family/notes`, `/family/shared-vault`, `/family/[groupId]/activity`, `/family/[groupId]/members`.
  - AI, Graph & Insights: `/ai/advisor`, `/ai/advisor/[conversationId]`, `/knowledge-graph`, `/insights`, `/insights/local`, `/insights/compare`, `/insights/local/[cityCode]`, `/insights/local/[cityCode]/micro-markets/[slug]`, `/insights/local/[cityCode]/trends`.
  - Community & Safety: `/community`, `/community/case-studies`, `/community/[threadId]`, `/mentors`, `/mentors/[mentorId]`, `/mentors/bookings`, `/webinars`, `/webinars/[webinarId]`, `/scam-radar`, `/scam-radar/report`, `/scam-radar/reports`, `/scam-radar/[slug]`, `/regulatory/alerts`, `/regulatory/rules/[ruleCode]`.
  - Staff (8 routes): `/staff`, `/staff/users`, `/staff/content`, `/staff/moderation`, `/staff/regulatory`, `/staff/sources`, `/staff/audit`, `/staff/access-denied`.
- **Dev Preview & Metadata (4 entries):** `/preview/design-system`, `/preview/shell`, `/icon.svg`, `/manifest.webmanifest`.

---

## 3. Shared Component Inventory

- **Shells & Layout:** `AuthenticatedShell` (split-link hybrid top navbar + contextual pill tabs + drawer + `⌘K` search), `PublicSiteShell`, `AuthSiteShell`, `ContextualTabs`, `PageHeader`, `layout-system.tsx` (`PageContainer`, `SectionContainer`, `SectionHeading`, `ResponsiveCardGrid`, `FormContainer`).
- **Providers:** `ThemeProvider` (`light | dark | system` + `small | standard | large | xlarge` font size), `LanguageProvider` (`en | hi | gu | mr | ta | kn`), `ToastProvider`.
- **Brand & Visuals:** `AssetifyLogo`, `Hero3DScene` (real-time 60fps 3D-projected orbital node `<canvas>` + `preserve-3d` floating cards), `TerraformBackdrop` (8 themed SVG motifs), `AssetClassGraphic` (7 custom asset-class SVGs).
- **Motion & Micro-Interactions:** `motion-primitives.tsx` (`RouteTransition`, `RevealSection`, `StaggerGrid`, `StaggerItem`), `interactive-card.tsx` (`InteractiveCard`, `AnimatedProgressBar`), `micro-interactions.tsx` (`MagneticButton`, `TiltCard`, `AsyncActionButton`, `SquashToggle`, `HoldToConfirmButton`, `LiquidHeartButton`, `SkeletonHandoff`).
- **UI Primitives:** `primitives.tsx`, `data-display.tsx`, `toast.tsx`, `skeletons.tsx` (`DashboardSkeleton`, `PageSkeleton`).

---

## 4. Current Design-System & CSS Inventory

- **Core global sheets (loaded in `globals.css` / `layout.tsx`):** `globals.css`, `navigation.css`, `micro-interactions.css`, `terraform-theme.css`, `home-3d.css`, `layout-system.css`, `responsive-layout.css`, plus `onboarding.css`, `dashboard.css`, `learning.css`, `learning-interactions.css`, `gamification.css`, `sandbox.css`, `calculators.css`, `deal-check.css`, `products.css`.
- **Route-scoped sheets (in segment `layout.tsx`):** `ai-advisor.css`, `certifications.css`, `community.css`, `family.css`, `knowledge-graph.css`, `local-insights.css`, `purchase-journey.css`, `scam-radar.css`, `vernacular.css`, `admin.css`.

---

## 5. Animation & 3D Dependencies

- `framer-motion` (`^12.23.0`) — installed & actively used.
- `lucide-react` (`^0.562.0`) — installed & actively used.
- **No Three.js / R3F dependency installed** — 3D hero currently runs on zero-dependency HTML5 `<canvas>` 3D projection + CSS `preserve-3d` + Framer Motion pointer parallax (zero WebGL crash risk, instant mobile/reduced-motion fallback).

---

## 6. Functionality That Must Be Preserved

- All 113 routes and dynamic slug `notFound()` behavior.
- Server-side session gating in `(account)/layout.tsx` and RBAC in `(account)/staff/layout.tsx`.
- Volatile dev-only adapters (`auth`, `learning`, `sandbox`, `calculators`, `deal-check`, `products`, `purchase-journey`, `family`, `gamification`, `scam-radar`).
- All 16 typed API stubs in `src/lib/api/services/` (do not invent live endpoints).
- Zero fake market data, zero real-money trading claims, zero simulated vault storage.
- `ThemeProvider` (`light | dark | system` + 4 font sizes) and `LanguageProvider` (`en | hi | gu | mr | ta | kn`).

---

## 7. Prioritised Redesign Waves (Grounded in Latest 9 Screenshots)

1. **Wave 1 — Global Token Consolidation & Elimination of Remaining Tiny Text**
   - Audit remaining `learning.css`, `gamification.css`, `sandbox.css`, `deal-check.css`, `products.css` for any leftover `< 13px` text and raw card-padding mismatches.
   - Remove visible literal backtick jargon in `/learn/revision` (`` `user_concept_mastery` `` observed in Screenshot 6).
2. **Wave 2 — Learning Module Polish (Observed in Screenshots 2–9)**
   - `/learn/courses`: Tighten filter bar layout, increase card title/description sizes, add breathing room above course cards.
   - `/learn/my-courses` & `/learn/roadmap`: Upgrade small page headings to prominent `PageHeader` + add visual starter tracks so empty states feel inspiring, not bare.
   - `/learn/revision`: Remove backtick schema string, add Forest/Sage editorial intro banner.
   - `/certifications`: Add consistent card spacing and bottom visual balance.
   - `/progress` & `/challenges`: Already visually strong — align heading weights, XP meter thickness, and badge spacing.
3. **Wave 3 — Tools, Sandbox, Deal Check, Products & Insights**
   - Replace generic white-card uniformity with distinct TERRAFORM tonal bands (Forest hero, Mist-Sage callouts, Terracotta risk cues, Brass rewards).
4. **Wave 4 — AI Advisor, Family, Purchase Journey, Vault, Community & Safety**
   - Cohesive editorial headers, plain-language honest states, progressive disclosure for advanced rules/assumptions.
5. **Wave 5 — Full Light/Dark & 8-Viewport Visual QA**
   - Live browser sweep at `1920`, `1728`, `1536`, `1440`, `1024`, `834`, `390`, `375` in both themes and all 6 languages.
