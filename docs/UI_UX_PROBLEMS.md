# ASSETIFY — UI/UX, Heading & Layout Audit

> **Brand Constraint:** Preserve the **TERRAFORM** palette, editorial-modern tone, and `AssetifyLogo` vector identity. Do not introduce neon or generic blue-purple fintech gradients.
> **Target Audience Evaluated:**
> 1. Young adults (20–30 yrs) expecting crisp, responsive, modern craft and subtle motion.
> 2. First-time investors new to financial jargon.
> 3. Users with limited technical experience needing obvious navigation and calm hierarchy.
> 4. Older users benefiting from legible text sizes, clear contrast, and low visual clutter.

---

## 1. Duplicate Heading & Invalid Landmark Audit (Critical)

### Root Cause
`frontend/src/components/layout/authenticated-shell.tsx` (lines 802–809) **unconditionally renders**:
```tsx
<main className="page-area" id="main-content" tabIndex={-1}>
  <RouteTransition className="page-route-content">
    <div className="page-heading">
      <h1 className="terraform-heading">{title}</h1>
    </div>
    {children}
  </RouteTransition>
</main>
```
Because child pages inside `(account)` also render their own `<main>` and `<h1>`, users see **double headings** on dozens of routes, and screen readers encounter **invalid nested `<main>` landmarks**.

### Affected Pages & Components

| Issue Type | Affected Routes / Files | Root Cause | Recommended Fix | Priority |
| --- | --- | --- | --- | --- |
| **Duplicate `<h1>` (page + shell)** | `/account/security`, `/account/settings`, `/deal-check/[dealId]`, all 8 `/family/*` routes, all 3 `/purchase-journey/*` routes, `/regulatory/alerts`, `/regulatory/rules/[ruleCode]`, `/scam-radar/[slug]`, `/scam-radar/reports`, `/staff/access-denied`, `/vault`, `/insights/local` (3 `<h1>` branches), `/knowledge-graph` (2 `<h1>` branches), plus `admin-ui.tsx`, `advisor-chat.tsx`, `calculator-ui.tsx`, `certification-ui.tsx`, `community-ui.tsx`, `scam-ui.tsx`, `offline-experience.tsx` | Shell renders `<h1>{title}</h1>` AND child page/feature renders another `<h1>` | **Remove `<div className="page-heading"><h1>{title}</h1></div>` from `AuthenticatedShell`** and let each page render a single canonical `<PageHeader>` (`<h1>` + subtitle + optional primary action). | **Critical** |
| **Nested `<main>` inside `<main>`** | 17+ account pages (`ai/advisor`, `family/*`, `insights/compare`, `insights/local`, `knowledge-graph`, `language`, `purchase-journey/*`, `regulatory/alerts`, `scam-radar/reports`, `staff/access-denied`, `vault`) + 5 feature modules (`admin-ui`, `certification-ui`, `community-ui`, `scam-ui`, `offline-experience`) | Pages wrap content in `<main>` while already inside `AuthenticatedShell`'s `<main>` | Change inner `<main>` elements in pages/features to `<div className="...">` or `<section>`. | **Critical** |
| **No `<h1>` inside page (relies solely on generic shell title)** | `/dashboard`, `/learn/*`, `/sandbox/*`, `/tools`, `/challenges`, `/progress`, `/products`, `/products/compare`, `/mentors/*`, `/webinars/*`, `/onboarding`, `/staff` | Shell `<h1>` shows generic word like `"Sandbox"` or `"Dashboard"` while page starts with `<h2>` | Once shell `<h1>` is removed, add a clear, contextual `<PageHeader>` to every page with consistent size, subtitle, and actions. | **High** |
| **Raw/truncated breadcrumbs** | Dynamic routes (`/deal-check/[dealId]`, `/learn/courses/[slug]`, `/community/[threadId]`, `/sandbox/assets/[symbol]`) | `authenticated-shell.tsx:230` uses only the last URL segment | Render structured breadcrumbs (`Workspace > Section > Item Label`) using route metadata or human-readable titles. | **Medium** |

---

## 2. Navigation Critique: Sidebar vs Navbar

### Current Problem
- `AuthenticatedShell` renders **37 navigation links across 8 groups** inside a persistent left sidebar (`248px` wide).
- For a **20–30 year old**, this feels like an enterprise admin panel from 2018 rather than a modern wealth-learning studio.
- For a **first-time investor or older user**, 37 flat destinations (e.g., 9 Learn links, 4 Sandbox links, 6 Community links, 3 Safety links) creates immediate decision fatigue and hides the most important next step.
- Clicking `Asset classes` (`/learn/asset-classes`) unexpectedly kicks the user out of the workspace shell to the public marketing navbar.

### Recommended Direction (Preserving TERRAFORM)
Adopt a **clean, modern top Navbar** for the **5–6 core workspaces**:
- **Overview** (`/dashboard`)
- **Learn** (`/learn` — with sub-tabs inside for Courses, My Courses, Roadmap, Revision, Certifications)
- **Sandbox** (`/sandbox` — with sub-tabs for Assets, Portfolio, Analytics, Scenarios)
- **Tools** (`/tools` — Calculators, Deal Check, Product Check)
- **Insights** (`/insights/local` — City Compare, Knowledge Graph, Scam Radar)
- **More / Community** (dropdown or compact secondary menu: Purchase Journey, Vault, Family, Community, Mentors, Webinars, Offline)

Keep global Search (`⌘K`), Language, Theme toggle, Notifications, and Profile in the right utility cluster. This removes persistent left-column clutter across 14", 16" laptops, 11"/13" iPads, and mobile devices, giving content full breathing room!

---

## 3. Visual Polish, Theme & Persona Evaluation

| Area | Current State | Issue & Why It Hurts Target Users | Recommendation | Priority |
| --- | --- | --- | --- | --- |
| **Dashboard emptiness** | `src/app/(account)/dashboard/page.tsx` shows 4 "Not started / Not tracked / Not available" KPI cards + 9+ "unavailable" panels. | Feels broken and discouraging to first-time investors and older users. | Replace dead-end status cards with **actionable starter cards**: "Take your first 5-minute lesson", "Try the SIP calculator", "Explore ₹1L virtual sandbox", with warm progress indicators and clear icons. | **High** |
| **Pale / dusty visual energy** | Heavy neutral gray/ivory (`#f7f5ef`, `#72776f`, `#dfe2d9`) with little accent hierarchy. | Matches user feedback ("looks a bit pale and dusty"). Doesn't excite 20–30 year olds. | Keep the TERRAFORM canvas/forest base, but **use Terracotta (`#b86f4b`), Antique Brass (`#c49a58`), and Mist Sage (`#dce5d8`) purposefully** for active states, hero highlights, interactive CTAs, subtle atmospheric background shapes, and asset-class badges. | **High** |
| **Dark mode tonal layering** | `globals.css:213-216`: `--surface: #202923`, `--surface-subtle: #1c241f`, `--surface-elevated: #29352d`. | Subtle cards/inputs look slightly flat compared to elevated cards. | Audit dark-mode cards, form inputs, and borders for WCAG AA contrast; ensure `--surface-elevated` (`#29352d`) is consistently applied to popovers, dropdowns, and hover states. | **Medium** |
| **Inconsistent spacing & containers** | 20 feature stylesheets define separate wrappers (`.family-page`, `.scam-page`, `.purchase-page`, `.admin-page`, `.cert-page`, etc.) patched via `responsive-layout.css`. | Spacing jumps between pages across 11"/13" iPads and 14"/16" laptops. | Introduce a single `<PageContainer size="default \| wide \| narrow">` primitive with standardized responsive padding (`16px` mobile, `24px` tablet, `32px` desktop) and max-width (`1280px`–`1440px`). | **Medium** |
| **Typography & readability for older users** | `body` font-size is **`14px`**, micro-labels inside `.auth-*` and `.nav-group-label` drop to **`9px–11px`** (`globals.css:396,437,531,581,622,666`). | **9px–11px text is hard to read** for older users and people with limited visual acuity. | Bump body default to **`15px–16px`**, enforce a strict **`12px` minimum** for captions/labels, keep line-height comfortable (`1.55–1.65`), and use `tabular-nums` for all rupee/percentage values. | **High** |
| **Forms & jargon** | Multiple raw technical terms (`MongoDB v2`, `knowledge_graph_nodes`, `vault_documents.accessGrants`, `regulatory_rule_versions`) appear in user-facing empty states! | **Extremely confusing for first-time investors and non-technical users.** | Remove all database/schema collection names from learner-facing UI copy. Use plain, reassuring English (e.g., "This section will appear once connected" instead of referencing `certification_tracks`). | **High** |
| **Motion & background depth** | Sidebar animates 74+ nodes; `RouteTransition` blocks route changes with `mode="wait"`. | Feels sluggish rather than fluid and modern. | Remove per-link Framer Motion wrappers; use CSS transitions for hover/active indicators, crisp spring transitions for modals/drawers/tabs, subtle GPU-composited (`transform`/`opacity`) ambient geometric shapes on hero/auth sections (respecting `prefers-reduced-motion`). | **Medium** |
| **Brand mark** | `AssetifyLogo.tsx` provides a clean vector shield + `A` + growth arrow. | Good foundation! | Keep `AssetifyLogo` as the single canonical mark across header, footer, auth, and favicon; ensure crisp contrast in both themes and avoid redundant CSS logo approximations. | **Low** |
