# ASSETIFY — Motion & Graphics System

> **Brand Identity:** TERRAFORM (Forest `#244638`, Sage `#74866A`, Terracotta `#B86F4B`, Brass `#C49A58`, Sand `#D7C6AA`, Mist Sage `#DCE5D8`).
> **Performance Principle:** GPU-only `transform` & `opacity` animations. Zero heavy 3D libraries. Strict `prefers-reduced-motion` support. Simplified ambient effects on mobile (`<= 640px`).

---

## 1. Shared Framer Motion Variants (`frontend/src/lib/motion.ts`)

| Export | Purpose | Motion Spec |
| --- | --- | --- |
| `motionEase` | Canonical easing curve | `[0.2, 0, 0, 1]` |
| `motionDuration` | Standardised durations | `instant: 0.12`, `fast: 0.16`, `base: 0.22`, `route: 0.24`, `modal: 0.2` |
| `motionTransition` | Named transitions | `fast`, `base`, `route`, `modal`, `springSoft` (`stiffness: 420, damping: 34`) |
| `fadeVariants` | Overlays & backdrops | `opacity: 0 → 1` |
| `slideUpVariants` | Sections & cards | `opacity: 0 → 1`, `y: 10 → 0` |
| `slideSideVariants` | Side drawers & panels | `opacity: 0 → 1`, `x: -12 → 0` |
| `scaleInVariants` | Popovers & dropdowns | `opacity: 0 → 1`, `scale: 0.98 → 1` |
| `modalVariants` | Dialogs & command search | `opacity: 0 → 1`, `y: 8 → 0`, `scale: 0.985 → 1` |
| `drawerVariants` / `navigationDrawerVariants` | Mobile/tablet drawers | Slide along `x` with subtle opacity |
| `staggerVariants` / `staggerItemVariants` | Selected card grids | `staggerChildren: 0.055`, `delayChildren: 0.025` |
| `hoverLift` / `cardHoverLift` | Interactive cards | `y: -2` / `y: -3` |
| `tapPress` | Button/card press feedback | `scale: 0.985` |
| `badgePopVariants` | Achievement badges & milestones | Spring scale `0.92 → 1` |
| `chartRevealVariants` | Charts & bar graphs | `scaleY: 0.94 → 1` from `bottom` |
| `tabIndicatorTransition` | Active tab/nav indicators | Crisp spring (`stiffness: 460, damping: 36`) |

---

## 2. Motion Components (`frontend/src/components/motion/`)

- **`motion-primitives.tsx`**
  - `RouteTransition`: Instant-mount fade/slide-up transition (`opacity: 0.92 → 1, y: 6 → 0`). **No `mode="wait"`** blocking!
  - `RevealSection`: Smooth immediate entrance for content sections (never hides above-the-fold content behind `whileInView`).
  - `StaggerGrid` / `StaggerItem`: Tasteful staggered card entrance.
- **`interactive-card.tsx`**
  - `InteractiveCard`: GPU hover-lift and tap-press wrapper honoring `useReducedMotion()`.
  - `AnimatedProgressBar`: Accessible `role="progressbar"` animated strictly via GPU `transform: scaleX(...)` with `transform-origin: left`.

---

## 3. Themed Background Components (`frontend/src/components/visuals/terraform-backdrop.tsx`)

Lightweight inline SVG + CSS radial orb backdrops with subtle CSS keyframe floating motion (`tf-float-slow`, `tf-float-mid`, `tf-float-fast`):

| Variant | Visual Motif | Where Used |
| --- | --- | --- |
| `dashboard` | Rising growth curves, Brass/Terracotta nodes, geometric coin rings | `/dashboard` Forest hero |
| `learning` | Layered study frames & ascending milestone path | `/learn` hero |
| `assets` | Architectural real-estate blocks & gold coin ring | Asset exploration surfaces |
| `tools` | Bar-chart silhouette & dashed Terracotta ring | `/tools` hero |
| `advisor` | Connected AI knowledge-graph nodes | AI Advisor surfaces |
| `deal-check` | Shield & checkmark verification outline | `/deal-check` hero |
| `community` / `auth` | Calm concentric orbital rings | `AuthSiteShell` & community |

---

## 4. Custom 7 Asset-Class Graphics (`frontend/src/components/visuals/asset-graphics.tsx`)

`AssetClassGraphic` renders stylistically unified, single-stroke geometric SVG artwork tinted via TERRAFORM's exact asset tokens:

| `code` | Token | Visual |
| --- | --- | --- |
| `real_estate` | `--asset-real-estate` | Layered architectural skyline |
| `automobiles` | `--asset-automobiles` | Minimalist vehicle silhouette |
| `gold` | `--asset-gold` | Geometric coin ring & diamond facet |
| `luxury_goods` | `--asset-luxury` | Faceted gemstone / timepiece motif |
| `stocks` | `--asset-stocks` | Rising trend line & nodes |
| `mutual_funds` | `--asset-mutual-funds` | Diversified portfolio pie arcs |
| `cryptocurrency` | `--asset-crypto` | Hexagonal connected ledger nodes |

---

## 5. Accessibility & Performance Guardrails

- **Reduced Motion:** `MotionConfig reducedMotion="user"` wraps the entire app; CSS keyframes and Framer Motion wrappers explicitly turn off movement when `prefers-reduced-motion: reduce` is active.
- **Mobile / Low-Power:** `@media (max-width: 640px)` disables continuous floating keyframes, reduces orb blur radius, and lowers decorative SVG opacity.
- **Zero Layout Shift:** All motion uses `transform` and `opacity` only; never animates `width`, `height`, `top`, `left`, or margins on page content.


---

## 6. Reusable Micro-Interaction Components (`frontend/src/components/motion/micro-interactions.tsx`)

Styles live in `frontend/src/app/micro-interactions.css` (TERRAFORM tokens, GPU-only `transform`/`opacity`).

| Component | Purpose | Accessibility / Performance Guardrails |
| --- | --- | --- |
| `MagneticButton` | Subtle pointer-tracking pull (`±4px`) for primary CTAs | Fine-pointer only; disabled on touch & `prefers-reduced-motion` |
| `TiltCard` | Subtle perspective tilt (`±3deg`) for selected feature/asset cards | Fine-pointer only; disabled on touch & `prefers-reduced-motion` |
| `AsyncActionButton` | Button-to-progress (`idle` → `loading` → `success` / `error`) | Prevents duplicate submits; `aria-busy`; zero fake percentages |
| `SquashToggle` | Tactile switch with slight squash & smooth thumb glide | `role="switch"`, `aria-checked`, keyboard & disabled support |
| `HoldToConfirmButton` | Press-and-hold destructive action guard | GPU `scaleX` fill, early-release reset, optional haptic `vibrate`, keyboard hold & `aria-live` status |
| `LiquidHeartButton` | Animated save/favourite toggle | Wired to real `onToggle` callback; `aria-pressed`; never decorative |
| `SkeletonHandoff` | Subtle crossfade from skeleton placeholder to loaded content | Never keeps skeletons after error; never delays real content |

### Live Wired Shell Interactions
- **Tab Pill Glide (`ContextualTabs`):** Shared `layoutId` spring indicator gliding across module tabs (`Learn`, `Explore Assets`, `Community`, `Safety`, `Family`).
- **Origin-Aware Dropdowns & Popovers (`AuthenticatedShell`):** `transformOrigin: "top left"` for navbar dropdowns; `transformOrigin: "top right"` for profile menu and notification popover.
- **Command Search Clear Button (`CommandSearch`):** Instant clear + refocus, Escape-to-close, click-outside dismissal.
