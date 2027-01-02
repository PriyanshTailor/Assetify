---
name: "ASSETIFY — TERRAFORM"
description: "Earth, Wealth & Intelligence: an editorial, warm-ivory and forest-green design system for multi-asset intelligence, due diligence, and gamified financial literacy."
---

## Overview

**ASSETIFY — The Art of Understanding Assets** uses the **TERRAFORM** visual identity: an editorial-inspired, organic, and trustworthy aesthetic that replaces conventional blue-purple fintech tropes with warm ivory paper, deep forest green, muted terracotta, and antique brass.

Designed for both wealth/asset evaluation (real estate, automobiles, gold, luxury goods, stocks, mutual funds, and crypto) and structured financial education, TERRAFORM balances **editorial minimalism** with **data-rich clarity** and **subtle gamification**. Light mode is the default for first-time users—providing a calm, paper-like environment for reading, tables, and learning—paired with an equally complete, deep charcoal-green dark mode.

## Colors

TERRAFORM anchors on five core characteristics: warm ivory canvas (`#F7F5EF`), deep forest green (`#244638`), muted terracotta (`#B86F4B`), soft sage (`#74866A`), and antique brass (`#C49A58`) reserved for achievements and XP.

- **Brand & Category Accents:** Seven muted, earthy asset-category colors identify asset classes in icons, chart legends, and subtle indicators—never as full saturated card backgrounds.
- **Semantic Restraint:** Green is reserved strictly for genuine positive financial or learning states; financial losses (`danger`) are clearly distinct from learning nudges (`warning`) and XP (`xp`).

```yaml
colors:
  forest: "#244638"
  sage: "#74866A"
  terracotta: "#B86F4B"
  brass: "#C49A58"
  sand: "#D7C6AA"
  mist-sage: "#DCE5D8"
  asset-real-estate: "#78865B"
  asset-automobiles: "#BC704A"
  asset-gold: "#B8944F"
  asset-luxury: "#9A806C"
  asset-stocks: "#397A59"
  asset-mutual-funds: "#839B83"
  asset-crypto: "#707E72"
  light:
    primary: "#244638"
    on-primary: "#FFFFFF"
    primary-container: "#DCE5D8"
    on-primary-container: "#143629"
    secondary: "#74866A"
    on-secondary: "#0F1C0A"
    accent: "#B86F4B"
    on-accent: "#191919"
    background: "#F7F5EF"
    on-background: "#252D27"
    surface: "#FFFFFF"
    on-surface: "#252D27"
    surface-subtle: "#EEECE4"
    on-surface-subtle: "#252D27"
    text-secondary: "#6A6F67"
    border: "#DFE2D9"
    success: "#287A50"
    on-success: "#FFFFFF"
    warning: "#B7791F"
    on-warning: "#1F1F1F"
    danger: "#B5473C"
    on-danger: "#FFFFFF"
    info: "#657B72"
    on-info: "#FFFFFF"
    xp: "#B18A43"
    on-xp: "#2A2A2A"
  dark:
    primary: "#75BE8C"
    on-primary: "#002115"
    primary-container: "#2B4D3F"
    on-primary-container: "#C5EBD7"
    secondary: "#9EB193"
    on-secondary: "#101F0B"
    accent: "#E99770"
    on-accent: "#351000"
    background: "#171D19"
    on-background: "#F0F0E8"
    surface: "#202923"
    on-surface: "#F0F0E8"
    surface-subtle: "#29352D"
    on-surface-subtle: "#F0F0E8"
    text-secondary: "#A8B2A7"
    border: "#39463C"
    success: "#75BE8C"
    on-success: "#002115"
    warning: "#E4B65C"
    on-warning: "#281800"
    danger: "#F08B7F"
    on-danger: "#410002"
    info: "#A0B9AA"
    on-info: "#161D1A"
    xp: "#D8B76C"
    on-xp: "#281800"
```

## Typography

TERRAFORM pairs **Manrope** for geometric, authoritative headings and KPI figures with **Inter** for high-legibility body copy, dense tables, and interface labels. **Playfair Display** is reserved sparingly for editorial statements and learning highlights—never for data tables. All financial metrics, percentages, and portfolio figures use `tabular-nums` (`tnum`) so columns align cleanly.

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 48px
    fontWeight: 600
    lineHeight: 54px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Manrope"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
  title-md:
    fontFamily: "Manrope"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
  kpi-lg:
    fontFamily: "Manrope"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
    fontFeature: "\"tnum\" 1"
  kpi-md:
    fontFamily: "Manrope"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    fontFeature: "\"tnum\" 1"
  editorial-lg:
    fontFamily: "Playfair Display"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.25px
  editorial-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
```

## Layout & Spacing

Desktop uses a persistent collapsible `248px` left sidebar, a compact top utility bar, and a `1440px` max-width 12-column content grid with `32px` page padding. Tablet adapts to an 8-column fluid grid (`24px` padding) with a collapsible drawer sidebar; mobile uses a 4-column grid (`16px` padding) and bottom navigation. All spacing adheres to an `8px` base grid with `4px` half-steps for micro-adjustments.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 32px
  sidebar: 248px
```

## Elevation & Depth

Hierarchy is established through **tonal surface layering** and **fine hairline borders** (`#DFE2D9` in light mode, `#39463C` in dark mode) rather than heavy drop shadows or frosted-glass blur. Cards sit cleanly on `#FFFFFF` (light) or `#202923` (dark) above the warm ivory or deep charcoal-green canvas, with minimal, restrained elevation (`0 1px 2px rgba(36, 70, 56, 0.04)` at most) reserved for popovers and interactive hover states.

## Shapes

Corners are crisp and architectural: `12px` for cards and major containers, `8px` for buttons and form inputs, `4px` for subtle tags or progress bars, and `9999px` for status pills and avatars.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is understated, calm, and purposeful—reflecting the confidence of a private wealth advisory paired with an approachable learning studio. Interactive state transitions resolve in `120ms`, while panels and drawers enter smoothly over `240ms` using an organic decelerating curve. Nothing loops decoratively, and `prefers-reduced-motion` is respected.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Calm, intelligent, plain-spoken, and encouraging—never hype-driven, jargon-heavy, or patronizing.
- **Capitalisation:** Sentence case for headings, buttons, navigation labels, and cards. Proper nouns and acronyms (`ASSETIFY`, `XP`, `CAGR`, `EMI`, `AI`) retain standard casing.
- **Action Labels:** Specific verb-noun phrases (`Run Deal Check`, `Continue Lesson`, `Open Sandbox`) rather than generic `Submit` or `OK`.
- **Numbers & Dates:** Tabular numerals (`tabular-nums`) for all currency, percentage, XP, and date values. Consistent currency formatting (`₹` or `$` with standard grouping) and clear relative or `DD MMM YYYY` dates.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

## Do's and Don'ts

- **Do** use architectural, automotive, and refined editorial imagery that fits real-world asset evaluation.
- **Do** use the seven asset-category colors sparingly for icons, legend dots, and subtle category pills.
- **Don't** use blue-purple gradients, neon glows, generic glassmorphism (`backdrop-blur`), or cartoonish 3D coin illustrations.
- **Don't** use green (`success`) decoratively—reserve it strictly for actual positive financial or learning outcomes.
