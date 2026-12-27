# ASSETIFY — Complete REST API Specification (v1)

**Base URL:** `/api/v1`
**Database:** MongoDB (`database/mongodb_schema.md` — 90 collections, v2 API-Ready)
**Coverage:** All 87 UI screens across 13 domains

---

## 1. Communication Standards (Frontend <-> Backend)

### 1.1 Headers & Auth
- **Public routes:** No auth header required (landing, reference data, certificate verification, auth forms).
- **Protected routes:** `Authorization: Bearer <accessToken>`
- **Refresh flow:** HttpOnly, Secure, SameSite `refreshToken` cookie sent to `POST /api/v1/auth/refresh`.
- **Bot protection (auth & scam report forms):** `X-Turnstile-Token: <token>` (verified server-side).
- **Idempotent mutations (trades, quizzes, XP, bookings, offline sync):** `X-Idempotency-Key: <uuid>`
- **Content type:** `application/json` (binary files use **2-step presigned Cloudflare R2 URLs**, never raw JSON).

### 1.2 Standard Success Response
```json
{
  "success": true,
  "data": {},
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 42,
    "hasNext": true,
    "requestId": "req_01j..."
  }
}
```

### 1.3 Standard Error Response
```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_VIRTUAL_CASH",
    "message": "Available virtual balance is lower than the order total.",
    "details": [{ "field": "units", "issue": "Reduce units to continue" }],
    "requestId": "req_01j..."
  }
}
```

### 1.4 HTTP Status Codes
- `200 OK` — Read / update succeeded
- `201 Created` — Resource created
- `202 Accepted` — Async job queued (OCR scan, AI roadmap, manual API sync)
- `400 Bad Request` — Validation error
- `401 Unauthorized` — Missing/expired token
- `403 Forbidden` — Role or co-buyer Vault permission denied
- `404 Not Found` — Resource does not exist
- `409 Conflict` — Duplicate email, already booked slot, offline sync conflict
- `422 Unprocessable Entity` — Business rule failure (e.g. weights != 100%, cooldown active)
- `429 Too Many Requests` — Rate limit / AI quota hit (includes `Retry-After`)
- `503 Service Unavailable` — Upstream feed down (cached fallback returned where available)

### 1.5 Currency & Dates
- **Dates:** ISO-8601 UTC strings (`"2026-12-27T14:05:00.000Z"`). UI formats to IST (`UTC+5:30`).
- **Money / NAV:** Strings or validated decimals (`"9800000.00"`) persisted as MongoDB `Decimal128`.
- **Roles:** `public`, `auth` (any signed-in user), `mentor`, `editor` (`content_editor` or `admin`), `admin`.

### 1.6 Two-Step File Upload Flow (Vault, Deal Check, OCR, Scam Evidence)
1. Frontend calls `POST /uploads/presign` (or module-specific `/upload-url`) with `{ fileName, mimeType, sizeBytes, category }`.
2. Backend validates type/size (PDF/JPG/PNG, max 15 MB) and returns `{ uploadUrl, storageKey, expiresAt }`.
3. Frontend uploads bytes directly to Cloudflare R2 via `PUT uploadUrl`.
4. Frontend confirms to backend (e.g. `POST /vault/documents`) with `{ storageKey, sha256, displayName }`.

---

## 2. Endpoint Reference by Module

### 2.1 System & Reference Data
*Collections: `asset_classes`, `cities`, `subscription_plans`, `official_verification_portals`*

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | API & MongoDB health check |
| `GET` | `/reference/asset-classes` | Public | List all 7 asset classes & accents |
| `GET` | `/reference/cities` | Public | List curated cities & stamp-duty rules |
| `GET` | `/reference/cities/:code/micro-markets` | Public | Locality ranges for a city |
| `GET` | `/reference/plans` | Public | Explorer / Pro / Family pricing plans |
| `GET` | `/reference/verification-portals` | Public | SEBI, MahaRERA, BIS Care, Cyber Crime 1930 |

---

### 2.2 Auth, Profile, Consents, Billing & Onboarding
*Collections: `users`, `user_sessions`, `auth_verification_tokens`, `user_consents`, `user_subscriptions`, `learning_roadmaps`*

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Create account & send 6-digit OTP |
| `POST` | `/auth/verify-email` | Public | Verify 6-digit email OTP |
| `POST` | `/auth/resend-otp` | Public | Resend email verification OTP |
| `POST` | `/auth/login` | Public | Login; returns `accessToken` + refresh cookie |
| `POST` | `/auth/refresh` | Cookie | Issue new `accessToken` |
| `POST` | `/auth/logout` | Auth | Revoke current session |
| `POST` | `/auth/forgot-password` | Public | Send password reset link |
| `POST` | `/auth/reset-password` | Public | Set new password via reset token |
| `GET` | `/auth/sessions` | Auth | List active user devices/sessions |
| `DELETE` | `/auth/sessions/:id` | Auth | Revoke a specific session |
| `GET` | `/users/me` | Auth | Current user profile, prefs, XP, streak & badges |
| `PATCH` | `/users/me` | Auth | Update name, language, city, low-bandwidth mode, notification prefs |
| `DELETE` | `/users/me` | Auth | Soft-delete account & revoke sessions |
| `GET` | `/users/me/consents` | Auth | List granted/revoked consents |
| `POST` | `/users/me/consents` | Auth | Record educational/AI/privacy consent |
| `GET` | `/billing/subscription` | Auth | Current plan & status |
| `POST` | `/billing/subscribe` | Auth | Start trial or upgrade (free/manual/provider) |
| `POST` | `/billing/cancel` | Auth | Cancel at period end |
| `PATCH` | `/onboarding/step` | Auth | Save onboarding steps 1–4 inputs |
| `POST` | `/onboarding/roadmap/generate` | Auth | Generate 30/60/90-day roadmap (`202` or `200`) |
| `GET` | `/onboarding/roadmap` | Auth | Get active/draft roadmap |
| `PATCH` | `/onboarding/roadmap` | Auth | Change pace, toggle items, or approve roadmap |

---

### 2.3 Main Dashboard (Aggregated Home Call)
*Reduces round-trips on `assetify_main_dashboard` to 1 request.*

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/dashboard` | Auth | Greeting, XP/level/streak, next lesson, sandbox KPIs, roadmap snippet, latest Deal Check, active challenge, recent alerts & badges |

---

### 2.4 Local Insights & Live Market Data
*Collections: `local_insight_metrics`, `local_insight_timeseries`, `market_feed_snapshots`, `fx_rates`, `data_sources`*

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/insights/cities/:code` | Public | City dashboard metrics (`?microMarket=&assetClass=`) |
| `GET` | `/insights/cities/:code/timeseries` | Public | 5-year price & yield trend chart data |
| `GET` | `/insights/compare` | Public | 5-city comparison (`?cities=pune,bengaluru,mumbai,hyderabad,delhi_ncr`) |
| `GET` | `/market/feeds` | Public | Live/delayed/EOD dashboard cards + freshness/fallback flags |
| `GET` | `/market/feeds/:feedKey/history` | Public | Historical series for one feed card |
| `GET` | `/market/fx` | Public | Cached FX rates (`?base=USD&quote=INR`) |

---

### 2.5 Learning Studio, Mastery, Gamification, Voice, Offline & AR/VR
*Collections: `courses`, `lessons`, `quizzes`, `enrollments`, `lesson_progress`, `quiz_attempts`, `concepts`, `user_concept_mastery`, `xp_ledger`, `badges`, `challenges`, `challenge_participants`, `leaderboard_snapshots`, `offline_packs`, `user_offline_downloads`, `sync_queue_conflicts`, `voice_queries`, `ar_vr_sample_properties`*

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/learn/courses` | Public | Filter courses (`?assetClass=&level=&format=&q=&lang=`) |
| `GET` | `/learn/courses/:slug` | Public | Course detail & syllabus (with user progress if signed in) |
| `POST` | `/learn/courses/:slug/enroll` | Auth | Enroll in a course |
| `GET` | `/learn/lessons/:id` | Auth | Lesson player payload, transcript, audio URL, objectives (`?lang=`) |
| `PATCH` | `/learn/lessons/:id/progress` | Auth | Save video position, study notes, bookmark, completion |
| `GET` | `/learn/quizzes/:id` | Auth | Fetch quiz questions (no correct keys returned!) |
| `POST` | `/learn/quizzes/:id/attempts` | Auth | Submit answers; returns score, explanations & XP awarded |
| `GET` | `/learn/mastery` | Auth | Concept-level mastery % & spaced-repetition queue due today |
| `GET` | `/gamification/overview` | Auth | Level progress, XP total, streak, freezes, badges |
| `POST` | `/gamification/streak-freeze` | Auth | Equip a streak freeze |
| `GET` | `/gamification/xp-history` | Auth | Paginated `xp_ledger` entries |
| `GET` | `/gamification/challenges` | Auth | Active, completed & upcoming monthly challenges |
| `POST` | `/gamification/challenges/:code/join` | Auth | Join or request launch notification |
| `POST` | `/gamification/challenges/:code/claim` | Auth | Claim reward once milestones hit |
| `GET` | `/gamification/leaderboard` | Auth | Cohort leaderboard (`?period=weekly|monthly`) |
| `GET` | `/offline/packs` | Auth | Available downloadable course packs (`?lang=`) |
| `POST` | `/offline/packs/:id/download` | Auth | Register device download & get signed R2 URL |
| `DELETE` | `/offline/packs/:id` | Auth | Mark local pack removed for device |
| `POST` | `/offline/sync` | Auth | Push queued offline mutations; returns applied items & conflicts |
| `GET` | `/offline/conflicts` | Auth | List unresolved sync conflicts |
| `POST` | `/offline/conflicts/:id/resolve` | Auth | Resolve via `merge_both` / `keep_offline` / `keep_cloud` |
| `POST` | `/voice/queries` | Auth | Upload/transcribe voice audio & return spoken answer |
| `GET` | `/voice/queries` | Auth | User voice query history |
| `GET` | `/ar-vr/properties` | Public | Sample AR/VR properties, rooms, hotspots & 2D a11y data |

---

### 2.6 Certifications & Public Credential Verification
*Collections: `certification_tracks`, `assessment_attempts`, `credentials`*

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/certifications/tracks` | Auth | All 6 tracks + prerequisite completion status |
| `POST` | `/certifications/tracks/:code/attempts` | Auth | Start timed assessment (enforces prereqs & 7-day cooldown) |
| `PATCH` | `/certifications/attempts/:id` | Auth | Save in-progress answers & flagged question IDs |
| `POST` | `/certifications/attempts/:id/submit` | Auth | Submit exam; returns pass/fail, breakdown & credential if passed |
| `GET` | `/credentials/passport` | Auth | User's Credential Passport & issued credentials |
| `GET` | `/credentials/verify/:code` | Public | Public verification portal lookup (`Valid`/`Expired`/`Revoked`) |

---

### 2.7 Virtual Sandbox & Asset Health Score (0–850)
*Collections: `sandbox_portfolios`, `sandbox_assets`, `sandbox_asset_prices`, `sandbox_transactions`, `shock_scenarios`, `shock_scenario_runs`, `asset_health_scores`*

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/sandbox/portfolio` | Auth | Cash, fees, CAGR, diversification, holdings & curve |
| `POST` | `/sandbox/portfolio/seed` | Auth | Initialize ₹10,00,000 virtual capital |
| `GET` | `/sandbox/assets` | Auth | 7-asset simulated catalogue (`?assetClass=`) |
| `GET` | `/sandbox/assets/:symbol` | Auth | Asset detail, risk notes & historical price series |
| `POST` | `/sandbox/orders` | Auth | Execute simulated Buy/Sell (`X-Idempotency-Key` required) |
| `GET` | `/sandbox/transactions` | Auth | Paginated simulated transaction ledger |
| `GET` | `/sandbox/shock-scenarios` | Auth | Masked historical shock scenario catalogue |
| `POST` | `/sandbox/shock-scenarios/:code/runs` | Auth | Start a shock scenario run |
| `POST` | `/sandbox/shock-runs/:id/decisions` | Auth | Submit round decision & reasoning note |
| `GET` | `/sandbox/shock-runs/:id/results` | Auth | Reveal masked period, baselines & Luck vs. Skill report |
| `GET` | `/health-score` | Auth | Latest 0–850 score, 5 pillars & historical progress |
| `POST` | `/health-score/recalculate` | Auth | Recompute score from sandbox & vault readiness |

---

### 2.8 Financial Tools (8 Calculators) & Fund/Product Check
*Collections: `financial_tool_definitions`, `calculator_runs`, `financial_products`, `product_nav_history`, `product_comparisons`*

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/tools` | Public | All 8 calculator definitions, categories & defaults |
| `GET` | `/tools/:slug` | Public | Formula, editable assumptions & tax baseline |
| `POST` | `/tools/:slug/calculate` | Public | Deterministic calculation (validates & returns 3 scenarios) |
| `POST` | `/tools/:slug/runs` | Auth | Save a named calculator run |
| `GET` | `/tools/runs` | Auth | List user's saved calculator runs |
| `DELETE` | `/tools/runs/:id` | Auth | Delete a saved run |
| `GET` | `/products` | Public | Unranked alphabetical list (`?productType=&q=`) |
| `GET` | `/products/:code` | Public | Structural breakdown, TER, exit load, freshness |
| `GET` | `/products/:code/history` | Public | Direct/Regular NAV or price history (`?range=3y`) |
| `POST` | `/products/comparisons` | Auth | Save side-by-side comparison workspace |
| `GET` | `/products/comparisons` | Auth | List saved product comparisons |

---

### 2.9 Deal Check Copilot & Due Diligence Simulator
*Collections: `deal_checks`, `deal_comparisons`, `dd_simulator_scenarios`, `dd_simulator_runs`*

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/deals` | Auth | List user's saved deal checks (`?assetClass=&verdict=`) |
| `POST` | `/deals` | Auth | Create draft or run full Deal Check evaluation |
| `GET` | `/deals/:id` | Auth | Full report (fair-price band, costs, red flags, checklist, sources) |
| `PATCH` | `/deals/:id` | Auth | Edit inputs, tick checklist items, re-run |
| `POST` | `/deals/:id/documents` | Auth | Attach a `vault_documents` ID to a deal check |
| `DELETE` | `/deals/:id` | Auth | Archive/delete a deal check |
| `POST` | `/deals/comparisons` | Auth | Create side-by-side deal comparison |
| `GET` | `/deals/comparisons` | Auth | List saved comparisons |
| `GET` | `/dd-simulator/scenarios` | Auth | List due-diligence pressure scenarios |
| `POST` | `/dd-simulator/runs` | Auth | Submit checklist & action; return consequence + XP |

---

### 2.10 Family Co-Buyer, Encrypted Vault & Purchase Journey
*Collections: `family_groups`, `vault_documents`, `access_requests`, `private_notes`, `purchase_journeys`, `purchase_tasks`, `purchase_approval_checkpoints`, `purchase_activity_logs`*

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/family/groups` | Auth | User's family/co-buyer groups |
| `POST` | `/family/groups` | Auth | Create a co-buyer group |
| `POST` | `/family/groups/:id/invites` | Auth | Send 7-day expiring member invite |
| `POST` | `/family/invites/:token/accept` | Auth | Accept invite with privacy consent |
| `POST` | `/family/invites/:token/reject` | Auth | Decline invite |
| `PATCH` | `/family/groups/:id/members/:memberId` | Auth | Update role or revoke/remove member |
| `GET` | `/vault/documents` | Auth | Owner's docs + explicitly shared docs (`?category=&scope=`) |
| `POST` | `/vault/documents/upload-url` | Auth | Step 1: presigned R2 PUT URL |
| `POST` | `/vault/documents` | Auth | Step 2: save metadata (default: `private_owner_only`) |
| `GET` | `/vault/documents/:id/download-url` | Auth | Permission-checked short-lived R2 GET URL |
| `POST` | `/vault/documents/:id/versions` | Auth | Register a new file version |
| `POST` | `/vault/documents/:id/share` | Auth | Grant explicit consent-backed access |
| `DELETE` | `/vault/documents/:id/share/:grantId` | Auth | Revoke sharing immediately |
| `DELETE` | `/vault/documents/:id` | Auth | Soft-delete document & versions |
| `POST` | `/vault/access-requests` | Auth | Request access to a private co-buyer record |
| `PATCH` | `/vault/access-requests/:id` | Auth | Owner approves/denies request |
| `GET` / `POST` / `PATCH` / `DELETE` | `/vault/notes` (`/:id`) | Auth | Private encrypted negotiation notes |
| `GET` / `POST` | `/journeys` | Auth | List / create 6-stage purchase journey |
| `GET` / `PATCH` | `/journeys/:id` | Auth | Overview, stage summary, activity history |
| `POST` | `/journeys/:id/tasks` | Auth | Create a purchase task |
| `GET` / `PATCH` | `/journeys/tasks/:taskId` | Auth | Task detail, checklist, notes, assignee, reminders |
| `POST` | `/journeys/:id/checkpoints/:cpId/vote` | Auth | Approve or flag a co-buyer checkpoint |

---

### 2.11 AI Advisor, Knowledge Graph, Legal OCR & Negotiation Trainer
*Collections: `ai_conversations`, `ai_messages`, `knowledge_graph_nodes`, `legal_ocr_jobs`, `negotiation_scenarios`, `negotiation_sessions`*

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` / `POST` | `/ai/conversations` | Auth | List / start conversation (with optional deal/city context) |
| `GET` | `/ai/conversations/:id/messages` | Auth | Messages with `trustLayer` & `citations[]` |
| `POST` | `/ai/conversations/:id/messages` | Auth | Ask AI Advisor; returns cited answer + guardrails |
| `DELETE` | `/ai/conversations/:id` | Auth | Delete conversation history |
| `GET` | `/knowledge-graph` | Public | Nodes & edges (`?category=&q=`) |
| `POST` | `/ocr/upload-url` | Auth | Presigned R2 URL for temp legal PDF |
| `POST` | `/ocr/jobs` | Auth | Queue OCR extraction (`202 Accepted`, sets `autoPurgeAt`) |
| `GET` | `/ocr/jobs/:id` | Auth | Progress, uncertainty notice & extracted `clauses[]` |
| `POST` | `/ocr/jobs/:id/save-to-vault` | Auth | Promote temp doc into `vault_documents` |
| `GET` | `/negotiation/scenarios` | Auth | Filter Real Estate / Auto scenarios |
| `POST` | `/negotiation/sessions` | Auth | Start roleplay session |
| `POST` | `/negotiation/sessions/:id/turns` | Auth | Send buyer message; receive AI seller reply + red flags |
| `POST` | `/negotiation/sessions/:id/hint` | Auth | Reveal optional coach hint for current turn |
| `POST` | `/negotiation/sessions/:id/complete` | Auth | End roleplay & generate 4-pillar performance report |

---

### 2.12 Behaviour Coach & Reflective Journal
*Collections: `behavioural_patterns`, `user_behaviour_observations`, `behaviour_journal_entries`*

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/behaviour/insights` | Auth | Pattern counts, mastery trend & revision cues |
| `GET` / `POST` | `/behaviour/journal` | Auth | List (`?sourceType=`) / create journal entry |
| `PATCH` / `DELETE` | `/behaviour/journal/:id` | Auth | Update or delete journal entry |

---

### 2.13 Scam Radar, Regulatory Rules, Community, Mentors, Webinars & Notifications
*Collections: `scam_patterns`, `user_scam_checklist_progress`, `scam_reports`, `regulatory_rule_versions`, `forum_threads`, `forum_replies`, `content_reports`, `peer_case_studies`, `mentors`, `mentor_availability_slots`, `mentor_bookings`, `webinars`, `webinar_registrations`, `webinar_questions`, `notifications`*

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/scam-radar/patterns` | Public | Library (`?assetClass=&riskLevel=&q=`) |
| `GET` | `/scam-radar/patterns/:slug` | Public | Case study detail, warning signs & checklist |
| `PUT` | `/scam-radar/patterns/:slug/checklist` | Auth | Save user's checked checklist items |
| `POST` | `/scam-radar/reports` | Auth | Submit red-flag report (`Unverified Submission`) |
| `GET` | `/scam-radar/reports/mine` | Auth | Track user's submitted reports |
| `GET` | `/regulatory/alerts` | Public | Feed (`?legalStatus=&assetClass=`) |
| `GET` | `/regulatory/alerts/:ruleCode/:version` | Public | Rule detail & previous-vs-new comparison |
| `GET` / `POST` | `/community/threads` | Public / Auth | List / create discussion thread |
| `GET` | `/community/threads/:id` | Public | Thread detail + replies |
| `POST` | `/community/threads/:id/replies` | Auth | Post reply |
| `POST` | `/community/reports` | Auth | Flag thread, reply, or webinar Q |
| `GET` | `/case-studies` | Public | Peer case-study library (`?assetClass=&q=`) |
| `GET` | `/case-studies/:caseCode` | Public | Single anonymised case study |
| `GET` | `/mentors` | Public | Verified mentors (`?language=`) |
| `GET` | `/mentors/:id/slots` | Public | Available IST time slots |
| `POST` | `/mentors/bookings` | Auth | Book slot (unique `slotId` prevents double booking) |
| `GET` | `/mentors/bookings/mine` | Auth | Learner booking history & notes |
| `PATCH` | `/mentors/bookings/:id/cancel` | Auth | Cancel booking |
| `GET` | `/webinars` | Public | Upcoming / live / replay sessions (`?status=`) |
| `POST` | `/webinars/:id/register` | Auth | RSVP & enable reminder |
| `GET` / `POST` | `/webinars/:id/questions` | Public / Auth | Live Q&A list / submit question |
| `POST` | `/webinars/questions/:qId/upvote` | Auth | Toggle upvote |
| `GET` | `/notifications` | Auth | Inbox (`?unreadOnly=true`) |
| `PATCH` | `/notifications/:id/read` | Auth | Mark one read |
| `POST` | `/notifications/read-all` | Auth | Mark all read |

---

### 2.14 Staff Console (Admin & Content Editor)
*Every mutating action writes an immutable hash-chained record to `audit_logs`.*

| Method | Endpoint | Auth | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/staff/overview` | Editor | KPIs (learners, pending reviews, open reports, stale feeds, certs) |
| `GET` | `/staff/users` | Admin | Search/filter/paginate users (`?q=&role=&status=`) |
| `GET` | `/staff/users/:id` | Admin | Inspect user profile & sessions |
| `PATCH` | `/staff/users/:id/role` | Admin | Assign role (`learner`/`content_editor`/`admin`/`mentor`) |
| `POST` | `/staff/users/bulk-suspend` | Admin | Suspend selected users & revoke active sessions |
| `GET` / `POST` / `PATCH` | `/staff/content/courses` (`/:id`) | Editor | Draft / edit / submit course, lessons & quizzes |
| `POST` | `/staff/content/courses/:id/publish` | Admin | Publish approved course & regenerate offline pack |
| `GET` | `/staff/data-sources` | Editor | Freshness monitoring (`fresh`/`stale`/`error`) + recent `data_sync_runs` |
| `POST` | `/staff/data-sources/:code/sync` | Editor | Trigger manual retry sync (`202 Accepted`) |
| `GET` / `POST` / `PATCH` | `/staff/knowledge-docs` (`/:id`) | Editor | Manage AI RAG PDFs & re-index status |
| `GET` | `/staff/scam-reports` | Editor | Moderation queue |
| `PATCH` | `/staff/scam-reports/:id` | Editor | Mark verified / request evidence / archive |
| `GET` / `POST` / `PATCH` | `/staff/regulatory/versions` (`/:id`) | Editor | Create/review rule version & 4-item checklist |
| `POST` | `/staff/regulatory/versions/:id/approve` | Admin | Approve & publish live rule alert |
| `GET` | `/staff/certificates` | Admin | Credential registry |
| `POST` | `/staff/certificates/:code/revoke` | Admin | Revoke credential (public verify updates immediately) |
| `GET` / `PATCH` | `/staff/notification-controls` | Admin | Toggle broadcast alert channels |
| `GET` | `/staff/audit-logs` | Admin | Read tamper-evident `audit_logs` (`?entityType=&actor=`) |

---

## 3. Core Request / Response Examples

### Example A — `POST /api/v1/sandbox/orders`
**Request** (`X-Idempotency-Key: 7c9e6679-7425-40de-944b-e07fc1f90ae7`)
```json
{
  "symbol": "SGB-VIII-SIM",
  "side": "buy",
  "units": 10
}
```
**Response (`201 Created`)**
```json
{
  "success": true,
  "data": {
    "transactionId": "676ed1a...",
    "symbol": "SGB-VIII-SIM",
    "side": "buy",
    "units": "10",
    "unitPriceInr": "7000.00",
    "grossAmountInr": "70000.00",
    "feeInr": "105.00",
    "netAmountInr": "70105.00",
    "cashAfterInr": "181395.00"
  }
}
```

### Example B — `POST /api/v1/deals` (Real Estate Deal Check)
**Request**
```json
{
  "assetClass": "real_estate",
  "title": "3BHK Apartment, Whitefield, Bengaluru",
  "cityCode": "bengaluru",
  "localityText": "Whitefield",
  "askingPriceInr": "9800000.00",
  "conditionAgeBand": "resale_6_10y",
  "sellerType": "individual_owner",
  "assetAttributes": {
    "superBuiltUpSqft": 1480,
    "carpetSqft": 1040,
    "bhk": 3
  }
}
```
**Response (`201 Created`)**
```json
{
  "success": true,
  "data": {
    "id": "676ed2b...",
    "status": "completed",
    "readinessVerdict": "wait",
    "confidenceScore": 78,
    "fairPriceMinInr": "8850000.00",
    "fairPriceMaxInr": "9320000.00",
    "premiumOverFairPct": "5.10",
    "allInCostInr": "10614000.00",
    "redFlags": [{ "severity": "medium", "title": "Price Premium", "detail": "~5.1% above comparable Whitefield resale band." }],
    "sellerQuestions": ["What is the exact RERA carpet area versus super built-up area?"]
  }
}
```

---

## 4. Recommended Frontend API Client Pattern

Keep one shared wrapper (`apiClient.ts`) in the frontend that automatically:
1. Prepends `VITE_API_BASE_URL` / `NEXT_PUBLIC_API_URL` (`/api/v1`).
2. Attaches `Authorization: Bearer <accessToken>` and `X-Idempotency-Key` on critical mutations.
3. On `401`, transparently calls `POST /auth/refresh` once and retries the original request.
4. Unwraps `{ success, data, error }` into typed errors so every screen handles loading, empty, offline, and error states consistently.
