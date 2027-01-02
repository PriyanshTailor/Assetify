# Responsive Layout Report

## Changes

- Added shared page width, page padding, grid gap, and card padding tokens using `clamp()`.
- Standardised horizontal padding across authenticated page roots while retaining their module-specific content width limits.
- Added flexible grid item sizing, mobile-safe table scrolling, chart width constraints, and viewport-bounded dialogs and popovers.
- Adjusted dashboard grids at tablet widths and kept the dashboard summary cards in a readable two-column mobile layout.
- Fixed a mobile sandbox overflow caused by a grid child expanding to its navigation content width. The navigation now stays inside the page and scrolls within its own container.

## Automated viewport coverage

The Playwright responsive test visited the public home, About, and Pricing pages plus the following authenticated routes:

`/dashboard`, `/learn`, `/tools`, `/sandbox`, `/deal-check`, `/products`, `/ai/advisor`, `/knowledge-graph`, `/community`, `/insights/local`, `/purchase-journey`, `/scam-radar`, and `/certifications`.

Each route was checked at these CSS viewport dimensions:

| Category      | Viewports                                       |
| ------------- | ----------------------------------------------- |
| Laptop        | 1536 × 960, 1728 × 1117, 1440 × 900, 1512 × 982 |
| Tablet        | 1024 × 1366, 834 × 1194                         |
| Mobile        | 390 × 844, 375 × 812, 430 × 932                 |
| Large desktop | 1920 × 1080                                     |

**Result:** 160 route and viewport combinations passed the document-width and main-content boundary checks. The sandbox overflow found during the first run was corrected before the passing run.

## Remaining responsive checks

- Deep dynamic detail pages and data-dependent alternate states were not all visited at every viewport. They share the same page shell and module styles, but should receive additional route-specific review as their real data and backend integrations become available.
- The automated matrix checks viewport fit and horizontal overflow. It does not replace visual review of every chart, long table, modal, dropdown, or translated string at every size.
- Playwright emitted Next.js's existing development warning about smooth scrolling configuration. It did not affect the responsive checks.
