# ASSETIFY — Feature Completeness Matrix

> Compared against the 87 Stitch reference screens (`docs/stitch_assetify_design_system_blueprint/`), 90 MongoDB v2 collections (`docs/database/mongodb_schema.md`), and API research (`docs/API_RESEARCH_AND_INTEGRATION_MAP/`).
>
> **Important:** No feature is marked "Fully implemented and working" where a production backend, MongoDB persistence, or verified external API is absent.

## Classification Legend

- **Fully implemented and working** — Complete UI, logic, and production-ready behavior.
- **Partially implemented** — Working UI + local/mock logic, but missing production persistence or full workflow.
- **UI implemented but functionality missing** — Screens exist, but actions are disabled or non-functional.
- **Backend integration missing** — UI built and expects a first-party API (`route: null` or unset `*_API_URL`).
- **Broken** — Defective behavior in the existing code.
- **Not implemented** — Planned in Stitch/schema but no route or component exists.
- **Not applicable** — Outside scope.

---

## Feature-by-Feature Comparison

| Module / Feature | Route(s) | Stitch Screens | MongoDB v2 Collections | Classification | Evidence / Notes |
| --- | --- | --- | --- | --- | --- |
| **Public Marketing & Legal** | `/`, `/about`, `/features`, `/how-it-works`, `/pricing`, `/faq`, `/contact`, `/privacy`, `/terms`, `/educational-disclaimer`, `/learning`, `/learn/asset-classes` | Landing, About, Features, Asset Classes, Pricing, Privacy, Terms | Static / optional `asset_classes`, `subscription_plans` | **Fully implemented and working** *(static pages; `/contact` form lacks backend)* | Static prerendered pages work in light/dark themes; PNG images need optimization (5.1 MB). |
| **Authentication & Sessions** | `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`, `/logout`, `/account-locked`, `/session-expired` | 5 auth screens | `users`, `user_sessions`, `auth_verification_tokens`, `user_consents` | **Broken** *(in mock/prod parity)* / **Backend integration missing** | `mock-adapter.ts` is dev-only (`AUTH_ADAPTER=mock`); never delivers/reveals OTP and `verifyEmail()` skips code comparison; always assigns `role: "learner"`. |
| **Onboarding Wizard (6 steps)** | `/onboarding` | 6 onboarding screens | `users`, `cities`, `asset_classes`, `user_consents`, `learning_roadmaps` | **Partially implemented** | Working multi-step UI & deterministic mock roadmap; no AI roadmap generation or MongoDB persistence. |
| **Main Dashboard** | `/dashboard` | Main Dashboard | `users`, `learning_roadmaps`, `enrollments`, `lesson_progress`, `notifications`, `sandbox_portfolios` | **Partially implemented** *(weak empty UX)* | Renders real roadmap/goal from mock, but 9+ panels show "not connected / unavailable". |
| **Learning Hub, Courses, Lessons & Quizzes** | `/learn`, `/learn/courses`, `/learn/courses/[slug]`, `/learn/lessons/[slug]`, `/learn/my-courses`, `/learn/quizzes/[slug]`, `/learn/roadmap`, `/learn/search` | Course discovery, detail, lesson player, quiz completion | `courses`, `lessons`, `quizzes`, `enrollments`, `lesson_progress`, `quiz_attempts` | **Partially implemented** | Server-side volatile dev adapter with working quiz engine and lesson player; no MongoDB writes. |
| **Gamification (XP, Streaks, Badges, Challenges, Revision)** | `/progress`, `/challenges`, `/learn/revision` | Progress/levels/leaderboard, Monthly challenges, Adaptive mastery | `xp_ledger`, `badges`, `challenges`, `challenge_participants`, `leaderboard_snapshots`, `user_concept_mastery` | **Partially implemented** | UI + volatile server mock checks; fictional leaderboard samples; no durable rewards. |
| **Behaviour Coach & Learning Journal** | *(no route)* | `behaviour_coach_adaptive_mastery`, `behavioural_learning_journal` | `behavioural_patterns`, `user_behaviour_observations`, `behaviour_journal_entries` | **Not implemented** | No route exists under `src/app/`. |
| **Virtual Sandbox & Scenarios** | `/sandbox`, `/sandbox/assets`, `/sandbox/assets/[symbol]`, `/sandbox/trade/[symbol]`, `/sandbox/portfolio`, `/sandbox/transactions`, `/sandbox/analytics`, `/sandbox/allocation`, `/sandbox/risk`, `/sandbox/performance`, `/sandbox/scenarios`, `/sandbox/scenarios/[runId]` | 5 sandbox screens | `sandbox_portfolios`, `sandbox_assets`, `sandbox_transactions`, `sandbox_asset_prices`, `shock_scenarios`, `shock_scenario_runs` | **Partially implemented** | In-memory portfolio validation/trades/fees/idempotency; no `recharts` charts actually wired (0 imports in `src/`); no live feeds or persistence. |
| **Financial Calculators** | `/tools`, `/tools/[slug]` | Directory + 8 calculator labs (SIP, Goal, Rent-vs-Buy, True Cost, Stress Test, Allocation, Crypto Risk/Tax, Tax Impact) | `financial_tool_definitions`, `calculator_runs` | **Partially implemented** | Deterministic server-side paise-rounded math works; saved runs are volatile mock; official tax rule feeds absent. |
| **Deal Check Copilot** | `/deal-check`, `/deal-check/new`, `/deal-check/[dealId]` | Intake, Real Estate report, Auto report, Saved comparison | `deal_checks`, `deal_comparisons` | **Partially implemented** | Intake & report UI use private volatile mock; no document upload, external checks, or readiness verdict. |
| **Due Diligence Simulator** | *(no route)* | `due_diligence_simulator` | `dd_simulator_scenarios`, `dd_simulator_runs` | **Not implemented** | No route exists under `src/app/`. |
| **Product Check** | `/products`, `/products/[code]`, `/products/compare` | Directory, Detail, Compare | `financial_products`, `product_nav_history`, `market_feed_snapshots`, `product_comparisons` | **Partially implemented** | Fictional fixtures labelled sample/unavailable; AMFI/MFAPI research-only, not integrated. |
| **Live Market Data Dashboard** | *(no route)* | `live_market_data_dashboard` | `market_feed_snapshots`, `fx_rates`, `data_sources` | **Not implemented** | No `/markets` route exists; only a status card on `/dashboard`. |
| **Asset Health Score (0–850)** | *(no route)* | `asset_health_score_0_850` | `asset_health_scores` | **Not implemented** | No `/asset-health` route exists. |
| **Local Insights & City Comparison** | `/insights` (redirect), `/insights/local`, `/insights/compare`, `/insights/local/[cityCode]`, `/insights/local/[cityCode]/micro-markets/[slug]`, `/insights/local/[cityCode]/trends` | Local dashboard, Compare | `cities`, `local_insight_metrics`, `local_insight_timeseries` | **Backend integration missing** | `LOCAL_INSIGHTS_API_URL` unset; displays unavailable empty state (honest, no invented prices). |
| **Purchase Journey** | `/purchase-journey`, `/purchase-journey/new`, `/purchase-journey/[journeyId]` | 6-stage overview, Task detail | `purchase_journeys`, `purchase_tasks`, `purchase_activity_logs` | **Partially implemented** | Volatile mock journeys & tasks; reminders/approvals unconfigured. |
| **Secure Document Vault** | `/vault` | Vault & permissions | `vault_documents`, `access_requests`, `private_notes` | **UI implemented but functionality missing** | Upload, preview, download, share, and delete intentionally disabled (no encrypted storage). |
| **Family Co-Buyer Mode** | `/family`, `/family/approvals`, `/family/consent`, `/family/notes`, `/family/shared`, `/family/shared-vault`, `/family/[groupId]/activity`, `/family/[groupId]/members` | Dashboard, Members, Consent | `family_groups`, `audit_logs`, `user_consents`, `access_requests` | **Partially implemented** | Group/invite/role mock checks work; approvals, encrypted notes, and shared vault explicitly unavailable. |
| **AI Advisor** | `/ai/advisor`, `/ai/advisor/[conversationId]` | AI Advisor chat | `ai_conversations`, `ai_messages`, `ai_knowledge_documents` | **Backend integration missing** | `AI_ADAPTER=unavailable` by default; `mock` returns incomplete no-answer placeholder. |
| **AI Legal Document Analyser & Negotiation Trainer & AR/VR** | *(no route)* | Legal doc analyser, 3 negotiation screens, AR/VR walkthrough | Various AI/AR collections | **Not implemented** | Present in Stitch blueprint only; no frontend routes exist. |
| **Knowledge Graph** | `/knowledge-graph` | AI Knowledge Graph | `knowledge_graph_nodes`, `concepts` | **Backend integration missing** | `KNOWLEDGE_GRAPH_API_URL` unset; displays unavailable empty state. |
| **Scam Radar & Regulatory Alerts** | `/scam-radar`, `/scam-radar/report`, `/scam-radar/reports`, `/scam-radar/[slug]`, `/regulatory/alerts`, `/regulatory/rules/[ruleCode]` | Scam Radar, Regulatory alerts | `scam_patterns`, `official_verification_portals`, `scam_reports`, `regulatory_rules`, `regulatory_rule_versions` | **Partially implemented** | Private mock report submissions work; evidence upload & regulatory rule feed unavailable. |
| **Certifications & Credentials** | `/certifications`, `/certifications/[trackCode]`, `/certifications/[trackCode]/assessment`, `/account/credentials`, `/verify/[code]` | Tracks, Assessment, Passport, Verification | `certification_tracks`, `assessment_attempts`, `credentials` | **Backend integration missing** | UI built; displays unavailable state because no certification API exists. |
| **Community, Mentors & Webinars** | `/community`, `/community/case-studies`, `/community/[threadId]`, `/mentors`, `/mentors/bookings`, `/mentors/[mentorId]`, `/webinars`, `/webinars/[webinarId]` | Community, Mentors, Webinars | `forum_threads`, `forum_replies`, `peer_case_studies`, `mentors`, `mentor_bookings` | **Backend integration missing** | UI built; all show unavailable states pending backend API. |
| **Notifications** | `/notifications` *(missing)* | Notification panel/page | `notifications` | **Not implemented** *(dead link to catch-all)* | Linked in sidebar & Dashboard but no `page.tsx`; bell popover says unavailable. |
| **Vernacular, Voice & Offline** | `/language`, `/offline` | Vernacular & Offline | User preferences + offline manifests | **UI implemented but functionality missing** | Language picker & public shell `sw.js` exist; lesson pack downloads & progress sync disabled. |
| **Staff / Admin Console** | `/staff`, `/staff/users`, `/staff/content`, `/staff/moderation`, `/staff/regulatory`, `/staff/sources`, `/staff/audit`, `/staff/access-denied` | 4 staff console screens | `audit_logs`, `data_sources`, `data_sync_runs`, etc. | **Broken** *(unreachable in mock)* / **Backend integration missing** | `StaffLayout` blocks `role: "learner"`, which `mock-adapter.ts` always returns. |

---

## API Layer Status (`frontend/src/lib/api/services/`)

All **16 files** are 3-line stubs created via `proposed(method, authorization, collections)` with `route: null`:
`admin-api.ts`, `ai-advisor-api.ts`, `auth-api.ts`, `calculator-api.ts`, `certification-api.ts`, `community-api.ts`, `deal-check-api.ts`, `learning-api.ts`, `mentor-api.ts`, `notification-api.ts`, `onboarding-api.ts`, `product-check-api.ts`, `purchase-journey-api.ts`, `sandbox-api.ts`, `scam-radar-api.ts`, `user-api.ts`.

None of the research-only external providers (AMFI, Frankfurter, World Bank, Binance, CoinGecko, MFAPI, SEC EDGAR, Nominatim, Resend, Turnstile) are integrated in code.
