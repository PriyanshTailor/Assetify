# ASSETIFY API Contract Inventory

## Verification status

The repository contains **zero verified first-party HTTP endpoints**. The typed service modules under `frontend/src/lib/api/services/` therefore define operation names, HTTP method intent, authentication, authorization scope and collection ownership, but deliberately have `route: null`. Calling one throws `ENDPOINT_NOT_CONFIGURED`; it never guesses a URL or falls back to a mock.

`frontend/src/lib/api/client.ts` is the shared browser client foundation. It uses same-origin credentials (cookie session), supports `AbortSignal` cancellation, a 15-second default timeout, bounded retries for GET only, stable `ApiError` values, response Zod parsing when supplied, and cursor pagination types. It does not accept token parameters or expose database/provider credentials. State-changing methods are never automatically retried.

## Proposed endpoint-operation matrix

All routes below are **unassigned** until a backend contract is approved. `route: null` in code is intentional. Request/response payloads must be finalized alongside route and status-code decisions before implementation.

| Service operations | Intended methods | Request / response schema basis | Auth and authorization | Collections |
|---|---|---|---|---|
| `authApi.session`, `login`, `logout` | GET, POST, POST | Session safe projection; login credentials; logout empty result | Login public with rate limit/anti-enumeration; session/logout authenticated; HttpOnly cookie | `users`, `user_sessions`, `auth_verification_tokens` |
| `userApi.profile`, `updateProfile` | GET, PATCH | Safe user projection; allowlisted profile/preferences patch | Authenticated self only | `users`, `user_consents` |
| `onboardingApi.savePreferences`, `roadmap` | PATCH, GET | Existing preference enum values and consent records; roadmap phases | Authenticated self only | `users`, `user_consents`, `learning_roadmaps`, `courses`, `lessons` |
| `learningApi.catalogue`, `enrollment`, `progress`, `quizSubmit` | GET, POST, PATCH, POST | Published course/lesson projection; enrollment; lesson state; answer selections (never answer keys) | Learner; own enrollment/progress; backend quiz scoring | `courses`, `lessons`, `concepts`, `enrollments`, `lesson_progress`, `quizzes`, `quiz_attempts`, `xp_ledger` |
| `sandboxApi.portfolio`, `simulateTransaction`, `scenario` | GET, POST, POST | Owner portfolio; validated units/amount plus idempotency key; scenario choice | Authenticated portfolio owner | `sandbox_portfolios`, `sandbox_assets`, `sandbox_transactions`, `shock_scenarios`, `shock_scenario_runs` |
| `calculatorApi.definitions`, `calculate` | GET, POST | Published definitions; validated calculator input and assumptions | Public published definitions; authenticated saved run | `financial_tool_definitions`, `calculator_runs` |
| `dealCheckApi.create`, `detail`, `report` | POST, GET, GET | Validated intake; owner projection; source/evidence findings | Authenticated owner, per-record access | `deal_checks`, `deal_check_findings`, `deal_check_documents` |
| `productCheckApi.search`, `history`, `compare` | GET, GET, POST | Bounded filters; source-stamped history; selected product identifiers | Published facts; owner comparison | `financial_products`, `product_nav_history`, `product_comparisons`, `data_sources`, `market_feed_snapshots` |
| `purchaseJourneyApi.list`, `create`, `updateTask` | GET, POST, PATCH | Owner/grant projections; journey input; task transition | Owner or explicit per-resource grant | `purchase_journeys`, `purchase_tasks`, `purchase_activity_logs` |
| `aiAdvisorApi.conversations`, `ask` | GET, POST | Owner conversations; user prompt/context; sourced trust-layer answer | Conversation owner; provider credentials server-only | `ai_conversations`, `ai_messages`, `ai_knowledge_chunks` |
| `scamRadarApi.publishedPatterns`, `submitReport`, `reportStatus` | GET, POST, GET | Published pattern projection; validated private report; reporter-owned status | Published content; authenticated reporter and owner-only status | `scam_patterns`, `scam_reports` |
| `certificationApi.tracks`, `startAttempt`, `submitAttempt`, `passport`, `verify` | GET, POST, POST, GET, GET | Active tracks without answer keys; backend-sampled attempt; answer map/idempotency; private credential; minimal public projection | Learner owner; public verification allowlist | `certification_tracks`, `assessment_attempts`, `credentials`, `users` |
| `communityApi.feed`, `createThread`, `reply`, `report` | GET, POST, POST, POST | Published thread cursor page; moderated thread; visible reply; content report | Authenticated author/reporter; moderation server-side | `forum_threads`, `forum_replies`, `content_reports` |
| `mentorApi.directory`, `slots`, `reserve`, `bookings` | GET, GET, POST, GET | Verified profile page; available slots; slot/topic/reminder and idempotency; owned bookings | Learner booking; participant-only history; unique atomic slot reservation | `mentors`, `mentor_availability_slots`, `mentor_bookings` |
| `notificationApi.list`, `markRead` | GET, PATCH | Cursor page; read-state request | Notification owner only | `notifications` |
| `adminApi.dashboard`, `userAction`, `publishContent`, `moderationAction`, `approveRegulatory`, `audit` | GET, PATCH, POST, POST, POST, GET | Role-scoped projections and action-specific validated command | Server RBAC per action; regulatory approval requires an authorised reviewer; append audit event | `users`, `courses`, `lessons`, `quizzes`, `scam_reports`, `scam_patterns`, `regulatory_rule_versions`, `data_sources`, `data_sync_runs`, `audit_logs` |

## Standard error envelope proposal

No backend envelope is verified. Proposed contract for review: `{ code: string, message: string, requestId?: string, fieldErrors?: Record<string,string[]> }`. Expected HTTP classes: 400 validation, 401 missing/expired session, 403 denied role/scope, 404 unavailable or non-owned record (avoid existence leaks), 409 version/slot/idempotency conflict, 413 oversized upload, 422 domain rule rejection, 429 rate limit (with `Retry-After`), and 5xx service failure. Error messages must not disclose secrets, account existence, private record content or internal stack traces.

## Mock separation

Existing development adapters are feature-owned and gated by explicit development configuration such as `AUTH_ADAPTER=mock` or feature-specific adapter settings. They must remain separate from these production API service modules. No central mock fallback is enabled. Before adding a mock to a new service, document its sample-data label, set a development-only explicit selector, and ensure production rejects the mock mode. No module should silently replace an HTTP error with sample data.

## External provider boundaries

The browser API client does not call market providers. AMFI NAV, Frankfurter daily FX, World Bank historical macro data, CoinGecko (only under permitted license/usage), and Binance exchange-specific public market data belong behind server ingestion/adapters. Restricted data requires official/licensed sources. Review redistribution rights before commercial display; no provider API key belongs in a `NEXT_PUBLIC_*` variable. Research-only provider paths are not ASSETIFY endpoints.
