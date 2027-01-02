# ASSETIFY UI/UX Audit

## Scope and method

Reviewed the current Next.js App Router source under `frontend/src`, including 236 source files, route groups, shared shells, theme provider, 20 app-level stylesheets, component primitives/data display/toasts, the authenticated dashboard, and the TERRAFORM design-system and main-dashboard Stitch HTML references.

The computer-use browser helper failed to start in this environment, so no live desktop/tablet/mobile screenshots were captured. Responsive notes below are based on source/CSS inspection. This audit makes no code changes and does not propose an architecture replacement.

## Current UI structure

### Repository and route architecture

- `frontend/src/app/layout.tsx`: root document, theme bootstrap, global providers and PWA registration.
- `frontend/src/app/(public)/`: public marketing and legal pages using `PublicSiteShell`.
- `frontend/src/app/(auth)/`: login, registration, verification and reset flows using `AuthSiteShell`.
- `frontend/src/app/(account)/`: authenticated routes behind the shared account layout and `AuthenticatedShell`; includes dashboard, learning, sandbox, calculators, deal/product checks, family, AI, insights, safety, community, certifications, voice/offline and staff route surfaces.
- `frontend/src/app/globals.css`: design tokens, primitives, public/auth/shell styling, then imports 19 feature stylesheets. It is about 4,177 lines; feature CSS is mixed into this global file through imports.
- `frontend/src/components/`: `layout/`, `providers/`, `public/`, `ui/`, `preview/`.
- `frontend/src/features/`: domain components, services, schemas and actions grouped by feature.

### Shared components and shells

- `PublicSiteShell`: public header, desktop links, mobile menu, theme control, footer and skip link.
- `AuthSiteShell`: ASSETIFY header/theme control, editorial panel, auth content area and disclaimer footer.
- `AuthenticatedShell`: desktop collapsible sidebar, compact topbar, global search, theme/language controls, notification panel, profile menu, breadcrumbs, tablet drawer and mobile bottom navigation.
- `components/ui/primitives.tsx`: button, input, textarea, select, checkbox, radio, switch, dialog/drawer/dropdown/tooltip/tabs, badge/card/avatar/progress/skeleton/alert and status primitives.
- `components/ui/data-display.tsx`: data table and pagination; `components/ui/toast.tsx`: toast viewport and queue.
- Many feature pages also define local cards, forms and panels in their feature CSS. This makes the shared primitives available but not yet the sole visual authority.

### Theme and palette

- `ThemeProvider` reads/writes `assetify-theme`, applies `data-theme` to `<html>`, and uses `useSyncExternalStore` for theme state.
- Root layout bootstraps the theme before hydration. Both public and auth shells expose a theme toggle.
- TERRAFORM brand values are centralized at the top of `globals.css`: forest `#244638`, sage `#74866A`, terracotta `#B86F4B`, brass `#C49A58`, sand `#D7C6AA`, mist sage `#DCE5D8`. Semantic light and dark variables are defined there.
- Theme is generally token-driven, but feature stylesheets should be checked for raw hex values and local overrides before a redesign. Dark `--surface-subtle` currently equals `--surface` (`#202923`), reducing tonal distinction; the Stitch palette calls for an elevated/subtle surface of `#29352D`.
- Existing semantic variants and asset-category colors should remain intact. Green is used as a brand and active-state color in addition to positive status, so redesign work should audit places where it may read as a success signal.

## Problems identified

1. **Navigation density:** the authenticated sidebar contains many groups and nested destinations. The Community group alone has ten links. The mobile drawer repeats the entire hierarchy, which increases scan and scroll effort.
2. **Mismatch with Stitch navigation:** the main-dashboard Stitch reference uses a wide desktop primary navigation, a reduced tablet set with “More,” and a mobile menu/bottom navigation. The implementation uses a categorized persistent left sidebar at desktop and a full navigation drawer below 1180px. Preserve the shared shell, but reconcile hierarchy and density with the reference before changing layout.
3. **Inconsistent component styling:** tokens and primitives exist, but individual features use separate CSS files and bespoke component markup. Repeated card, form, alert, empty/error and button treatments can drift in padding, radius, border, heading scale and action placement.
4. **Global CSS concentration:** `globals.css` is large and imports all feature styles. Global rules and feature rules coexist, making responsive regressions and theme overrides harder to trace.
5. **Theme contrast layering:** dark subtle surface currently duplicates the base surface. Audit cards, inputs, selected tabs and menus where elevation cues depend on this distinction.
6. **Responsive topbar pressure:** at mobile sizes the topbar combines brand, search, language selector, theme, notifications and menu controls. The language selector has a 145px minimum width; together with other controls this deserves narrow-screen verification.
7. **Active navigation ambiguity:** `isActive` treats any path prefix as active. Parent destinations can remain active on deep routes while sibling/child destinations may compete. Breadcrumb labels are generated from path segments, so dynamic IDs can appear as raw labels.
8. **Responsive breakpoints differ from the reference:** the shell switches desktop sidebar to drawer at 1180px and mobile bottom navigation at 760px; feature styles have additional independent breakpoints (390–1060px). The Stitch system calls for desktop/tablet/mobile grids at 64rem/48rem-oriented boundaries. Reconcile after actual viewport checks rather than mechanically replacing all breakpoints.
9. **Brand mark:** public and auth shells render an “A” inside a rounded mark; authenticated sidebar uses a CSS-drawn abstract mark. They are not the same lockup. A consistent production vector mark/wordmark and minimum-size/clear-space behavior are needed.
10. **Animation dependency is unused:** Framer Motion is installed but no `motion` import/use was found under `frontend/src`. Current motion is CSS transition/keyframe based. Do not add motion indiscriminately; use the existing dependency only for a clear interaction gain.
11. **Motion/reduced-motion consistency:** drawer and many controls use transitions; reduced-motion handling exists in some global/feature CSS but should be checked across all imported files. The Stitch motion specification is restrained: 120ms state changes and 240ms surface entrance, no decorative loops.
12. **Data states dominate some routes:** many modules render honest unavailable states because backend services are missing. This is functionally correct, but spacing and action hierarchy should distinguish a genuine empty result from a disconnected service and from an authorization denial.
13. **Visual verification gap:** the existing Playwright test source checks landing hydration and one mobile navigation/theme path, but the browser could not be launched during the last release check. There is no confirmed screenshot comparison at tablet/mobile or dark-mode visual pass.

## Theme implementation problems

- Dark surface subtle/elevated distinction needs correction/audit (`--surface-subtle` currently aliases base surface rather than `#29352D`).
- Confirm dark focus outlines, disabled controls, muted text, borders and active navigation maintain contrast on all feature surfaces.
- Keep one token source in `globals.css`; avoid adding feature-local palette literals during redesign.
- Validate that public/auth/app surfaces all respond to the same `data-theme` and that chart colors and SVGs do not retain fixed light-mode colors.
- Ensure CSS variable values supplied to Recharts/SVG are token based and legible in both modes.

## Responsive layout problems to verify

- At 761–1180px, sidebar is replaced by a drawer while the bottom nav is absent; test search + language + theme + notification controls at tablet widths.
- At <=760px, the five-item bottom nav is compact and page content adds bottom padding. Validate safe-area insets, focus visibility above the fixed bar, and long labels.
- The full navigation drawer needs long-list scrolling, clear group separation and a visible close affordance. Verify keyboard focus trap/return with nested links and narrow landscape devices.
- Feature CSS has independent breakpoints and some grids collapse at different widths. Audit dashboard, cards, comparison tables, chart legends, forms and dialogs at 320/375/390/768/1024/1280/1440px.
- Onboarding, calculator forms, family panels, tables, lesson player and admin controls need mobile checks for horizontal overflow and sticky/fixed footer overlap.
- Public header currently has desktop nav plus CTA/sign-in and a mobile expansion. Check intermediate widths where the desktop links begin to crowd before the menu breakpoint.

## Navigation changes required (design work only; no implementation in this task)

1. Use the Stitch main-dashboard hierarchy as the baseline: Overview; Learn; Sandbox; Financial Tools; Deal Check; AI Advisor; Insights; Community; Certifications; Settings. Keep Product Check, Knowledge Graph, Scam Radar, Purchase Journey, Mentors and Webinars discoverable through sensible grouped destinations without showing every deep route at once.
2. Reduce duplicate destinations and excess group height; distinguish primary destinations from secondary links with progressive disclosure or a compact “More” area.
3. Define one active-route rule for index and nested routes, and map dynamic route IDs to human-readable titles.
4. Keep desktop collapse, tablet drawer and mobile bottom navigation behaviors coherent. The bottom bar should prioritize the user’s most common tasks; all remaining routes stay reachable from “More.”
5. Align language, theme, notification, profile and global search control sizing/order with the top utility bar reference, especially at tablet/mobile widths.
6. Keep staff navigation conditional, but treat that as visual presentation only; backend authorization remains independent.

## Animation opportunities

- Sidebar collapse: animate width and label opacity with a short, reduced-motion-aware transition; preserve stable content alignment.
- Drawer: retain the existing 240ms entrance curve, add a deliberate exit/focus state and avoid animating the overlay/content independently in a distracting way.
- Dropdowns, tabs, accordion and toast: 120ms state transitions, no elastic/bouncy motion.
- Dashboard cards/charts: use subtle reveal only when it improves hierarchy; avoid per-card stagger or count-up effects for financial/XP metrics that could imply changing live values.
- Prefer CSS transitions for simple state changes. Framer Motion is appropriate only for multi-step layout transitions that cannot be expressed cleanly in CSS; respect `prefers-reduced-motion` and avoid introducing a second motion system without a clear need.

## Logo requirements

- Establish one approved ASSETIFY mark and wordmark lockup across public, authentication, dashboard sidebar, mobile header and footer.
- Preserve the current forest/sage editorial identity; do not turn the mark into a generic fintech monogram or create unrelated marks per shell.
- Provide a crisp vector asset with light/dark-safe treatment, legible 24–34px use, collapsed-sidebar icon, accessible text name, and documented clear space/minimum size.
- Remove CSS-drawn approximations only after the canonical asset is supplied/approved; do not alter the brand identity during implementation.

## Recommended implementation order

1. Resolve/approve canonical logo files and record exact source-of-truth design tokens, including dark elevated surface.
2. Capture desktop/tablet/mobile screenshots of public, auth, dashboard and representative dense feature pages in light/dark; establish a baseline and viewport list.
3. Rework the authenticated navigation information architecture to match the Stitch hierarchy while retaining all existing routes and permissions.
4. Normalize shell dimensions: sidebar, topbar, page width, gutters, mobile safe-area and content max-width.
5. Audit/refine shared primitives (button, input/select, card, badge, table, tabs, dialog/drawer, alerts, empty/loading/error) before touching individual feature layouts.
6. Refactor repeated feature CSS into shared tokens/component variants without changing route behavior, business logic or data adapters.
7. Improve feature page layouts in priority order: dashboard, learning discovery/player, calculators, product/deal check, then secondary modules.
8. Add restrained transition polish and reduced-motion parity.
9. Run viewport/theme visual regression, keyboard/accessibility review and existing unit/E2E checks after each shell/component pass.

## Files and components likely to change in a later redesign

- `frontend/src/components/layout/authenticated-shell.tsx` — desktop/tablet/mobile navigation hierarchy, active route, topbar and responsive controls.
- `frontend/src/components/layout/public-site-shell.tsx` and `auth-site-shell.tsx` — consistent brand lockup and header spacing.
- `frontend/src/app/globals.css` — tokens/theme contrast, shared primitives, shell layout and breakpoints; keep changes scoped and avoid further global bloat.
- `frontend/src/app/dashboard.css` and the feature stylesheets (`learning.css`, `calculators.css`, `sandbox.css`, `deal-check.css`, `products.css`, `purchase-journey.css`, `family.css`, `ai-advisor.css`, `knowledge-graph.css`, `local-insights.css`, `scam-radar.css`, `certifications.css`, `community.css`, `vernacular.css`, `admin.css`).
- `frontend/src/components/ui/primitives.tsx`, `data-display.tsx`, `toast.tsx` — shared control sizing/variants and responsive behavior.
- `frontend/src/components/providers/theme-provider.tsx` — likely no structural change; verify persistence and system-theme handoff only if screenshots expose a mismatch.
- `frontend/src/app/(account)/dashboard/page.tsx` and `frontend/src/features/dashboard/*` — dashboard composition/layout only; preserve data boundaries.
- `frontend/src/app/(public)` and `frontend/src/app/(auth)` page components for responsive rhythm and shared shell consistency.
- `frontend/src/app/preview/design-system/page.tsx` and `frontend/src/components/preview/design-system-gallery.tsx` — keep as the shared-token/component regression surface.

No application code was changed for this audit.
