# ASSETIFY — Complete MongoDB Database Schema (v2 · API-Ready)

> **90 Collections · 13 Domains · Covers all 87 ASSETIFY UI screens + all external/free API ingestion flows.**
>
> **Type Conventions:** `ObjectId` PK (`_id`), `Decimal128` for all currency/NAV/rates/percentages, `Int32`/`Int64`, `Boolean`, `Date` (UTC `ISODate`), `?` = nullable/optional, `[]` = array.
> **Tags:** `[TS]` Time Series · `[TTL]` Auto-expiring · `[APPEND]` Insert-only · `[VECTOR]` Atlas Vector Search.
> **Field Ownership Tags (used on API-backed collections):**
> - `[API]` = overwritten on every sync job via `$set`
> - `[ADMIN]` = curated by staff/seed; sync jobs may **only** set via `$setOnInsert` (never overwrite)
> - `[USER]` = owned by user actions
> - `[CALC]` = derived by backend calculators/AI/cron rollups

---

## 0. Standard External-API Envelope (Shared Subdocuments)

Every collection fed by an external/free API embeds these standardized fields so there is **never** confusion about where API IDs, timestamps, errors, or raw payloads live:

```js
// 1. externalRef — canonical upsert identity across API syncs
externalRef: {
  provider: Enum(
    "amfi"|"mfapi"|"coingecko"|"coincap"|"binance"|"twelve_data"|
    "alpha_vantage"|"yahoo_finance"|"ibja"|"goldapi"|"frankfurter"|
    "open_er_api"|"rbi_dbie"|"world_bank"|"data_gov_in"|"nhb_residex"|
    "sebi"|"cbdt"|"maharera"|"bis"|"cert_in"|"curated"|"synthetic"
  ),
  externalId: String,              // e.g. "120503" (AMFI schemeCode), "bitcoin" (CoinGecko), "INFY.NS"
  symbol: String?,                 // e.g. "BTC", "INFY", "^NSEI"
  isin: String?,                   // e.g. "INF179K01VY8" (mutual funds & stocks)
  exchange: String?,               // e.g. "NSE", "BSE", "AMFI", "GLOBAL"
  endpointPath: String?            // e.g. "/mf/120503/latest"
}

// 2. syncMeta — freshness, fallback & idempotency state
syncMeta: {
  lastSyncedAt: Date?,             // when our worker last fetched
  sourceObservedAt: Date?,         // timestamp reported BY the external API
  freshness: Enum("fresh"|"delayed"|"stale"|"error"|"unavailable"),
  syncStatus: Enum("ok"|"partial"|"failed"),
  payloadChecksum: String?,        // SHA-256 of normalized API fields (skip no-op writes)
  isFallbackValue: Boolean,        // true when retaining last-good value after API error
  lastError: String?
}

// 3. rawPayload — optional latest unmodified response strictly for debugging/re-mapping
//    UI must NEVER read directly from rawPayload.
rawPayload: Object?
```

### Universal Upsert Rule for Sync Workers
- **Match / Upsert Filter:** `{ "externalRef.provider": provider, "externalRef.externalId": externalId }`
- **On API Success:** update `[API]` fields + `syncMeta` + `rawPayload` via `$set`; set `[ADMIN]` defaults via `$setOnInsert`.
- **On API Failure:** **do not overwrite** price/NAV/value; only update `syncMeta.freshness = "stale"|"error"`, `syncMeta.isFallbackValue = true`, and `syncMeta.lastError`.

---

## Domain 1 — Reference, Geography, FX & API Sync Tracking (7)

### 1. `asset_classes`
```js
{
  _id: ObjectId,
  code: Enum("real_estate"|"automobiles"|"gold"|"luxury_goods"|"stocks"|"mutual_funds"|"cryptocurrency"), // UNIQUE [ADMIN]
  name: String,                    // [ADMIN]
  accentHex: String,               // [ADMIN] e.g. "#78865B"
  iconName: String,                // [ADMIN]
  description: String,             // [ADMIN]
  defaultRiskLabel: String?,       // [ADMIN]
  isTradableInSandbox: Boolean,    // [ADMIN]
  sortOrder: Int32,                // [ADMIN]
  isActive: Boolean,               // [ADMIN]
  createdAt: Date,
  updatedAt: Date
}
```
Indexes: `{ code: 1 }` UNIQUE, `{ sortOrder: 1 }`

### 2. `cities`
```js
{
  _id: ObjectId,
  code: String,                    // UNIQUE [ADMIN] e.g. "pune"
  name: String,                    // [ADMIN]
  stateName: String,               // [ADMIN]
  countryCode: String,             // [ADMIN] default "IN"
  isCurated: Boolean,              // [ADMIN]
  defaultStampDutyPct: Decimal128?, // [ADMIN/API]
  womanConcessionPct: Decimal128?, // [ADMIN]
  registrationFeePct: Decimal128?, // [ADMIN]
  registrationFeeCapInr: Decimal128?, // [ADMIN]
  readyReckonerGapPct: Decimal128?, // [ADMIN]
  loanBenchmarkMinPct: Decimal128?, // [ADMIN/API]
  loanBenchmarkMaxPct: Decimal128?, // [ADMIN/API]
  microMarkets: [{
    microMarketId: ObjectId,
    slug: String,
    name: String,                  // e.g. "Baner – Balewadi"
    pinCode: String?,
    lat: Decimal128?,
    lng: Decimal128?,
    priceSqftMinInr: Decimal128?,
    priceSqftMaxInr: Decimal128?,
    grossYieldMinPct: Decimal128?,
    grossYieldMaxPct: Decimal128?,
    trustScore: Int32?,            // 0..100
    dataType: Enum("actual"|"estimate"|"sample"),
    sourceName: String?,
    updatedAt: Date
  }],
  externalRef: ExternalRef?,
  syncMeta: SyncMeta?,
  isActive: Boolean,
  updatedAt: Date
}
```
Indexes: `{ code: 1 }` UNIQUE, `{ isCurated: 1, name: 1 }`, `{ "microMarkets.microMarketId": 1 }`, `{ "microMarkets.pinCode": 1 }`

### 3. `data_sources`
```js
{
  _id: ObjectId,
  code: String,                    // UNIQUE e.g. "amfi_nav", "coingecko_spot"
  providerKey: String,             // matches externalRef.provider
  name: String,
  category: Enum("mutual_funds"|"stocks"|"crypto"|"gold"|"fx"|"macro"|"real_estate"|"automobiles"|"regulatory"|"scams"),
  feedType: Enum("live_delayed"|"eod"|"official"|"monthly"|"quarterly"|"curated"),
  baseUrl: String?,
  endpointTemplate: String?,
  authType: Enum("none"|"api_key_header"|"api_key_query"|"oauth"),
  rateLimitPerMin: Int32?,
  rateLimitPerDay: Int32?,
  syncCronExpr: String?,           // e.g. "0 20 * * 1-5"
  targetCollections: [String],     // e.g. ["financial_products", "product_nav_history"]
  slaHours: Int32,
  status: Enum("fresh"|"delayed"|"stale"|"error"|"unavailable"),
  recordCount: Int32,
  fallbackActive: Boolean,
  consecutiveFailures: Int32,
  backoffUntil: Date?,
  lastSuccessAt: Date?,
  lastSyncedAt: Date?,
  lastErrorMessage: String?,
  isEnabled: Boolean,
  updatedAt: Date
}
```
Indexes: `{ code: 1 }` UNIQUE, `{ status: 1, isEnabled: 1, lastSyncedAt: 1 }`

### 4. `data_sync_runs` `[APPEND]`
*(Tracks every scheduled or manual external API pull for debugging & SLA monitoring.)*
```js
{
  _id: ObjectId,
  sourceId: ObjectId,              // ref: data_sources
  provider: String,
  jobKey: String,                  // e.g. "sync_amfi_nav_daily"
  triggerType: Enum("cron"|"manual_staff"|"retry"|"on_demand"),
  triggeredByUserId: ObjectId?,
  status: Enum("running"|"success"|"partial"|"failed"),
  httpStatus: Int32?,
  recordsFetched: Int32,
  recordsUpserted: Int32,
  recordsSkipped: Int32,           // unchanged checksum
  recordsFailed: Int32,
  rateLimitRemaining: Int32?,
  errorSummary: String?,
  errorSamples: [{ externalId: String?, reason: String }],
  durationMs: Int32?,
  startedAt: Date,
  finishedAt: Date?
}
```
Indexes: `{ sourceId: 1, startedAt: -1 }`, `{ status: 1, startedAt: -1 }`

### 5. `fx_rates` `[TS]`
*(Stores USD→INR and other FX conversions so USD-denominated free APIs never guess exchange rates.)*
- Time Series: `{ timeField: "observedAt", metaField: "meta", granularity: "hours" }`
```js
{
  observedAt: Date,                // [API]
  meta: {
    baseCurrency: String,          // e.g. "USD"
    quoteCurrency: String,         // e.g. "INR"
    provider: String               // "frankfurter" | "open_er_api"
  },
  rate: Decimal128,                // [API]
  fetchedAt: Date
}
```

### 6. `local_insight_metrics`
```js
{
  _id: ObjectId,
  cityId: ObjectId,                // ref: cities
  microMarketId: ObjectId?,
  assetClass: String,              // asset_classes.code
  sourceId: ObjectId?,             // ref: data_sources
  metricKey: String,               // "property_price_sqft" | "rental_yield" | "gold_24k_10g" | "gold_22k_10g" | "auto_retention_3y" | "nhb_residex"
  metricLabel: String,             // [ADMIN]
  valueMin: Decimal128?,           // [API/ADMIN]
  valueMax: Decimal128?,           // [API/ADMIN]
  currency: String,                // default "INR"
  unit: String,                    // "INR/sqft" | "% p.a." | "INR/10g" | "% retained"
  dataType: Enum("actual"|"estimate"|"sample"),
  trustScore: Int32?,              // 0..100
  periodLabel: String?,            // e.g. "Q4 2026"
  effectiveDate: Date,
  externalRef: ExternalRef?,
  syncMeta: SyncMeta?,
  rawPayload: Object?,
  metadata: Object
}
```
Indexes: `{ cityId: 1, assetClass: 1, metricKey: 1, effectiveDate: -1 }`, `{ "externalRef.provider": 1, "externalRef.externalId": 1 }` UNIQUE sparse

### 7. `local_insight_timeseries` `[TS]`
- Time Series: `{ timeField: "periodDate", metaField: "meta", granularity: "hours" }`
```js
{
  periodDate: Date,
  meta: {
    cityId: ObjectId,
    microMarketId: ObjectId?,
    assetClass: String,
    metricKey: String,
    dataType: Enum("actual"|"estimate"|"sample"),
    sourceId: ObjectId?
  },
  value: Decimal128,
  unit: String?,
  currency: String?,
  periodLabel: String?
}
```

---

## Domain 2 — Identity, Auth, Billing & Onboarding (7)

### 8. `users`
```js
{
  _id: ObjectId,
  fullName: String,                // [USER]
  email: String,                   // [USER] UNIQUE (case-insensitive)
  phone: String?,                  // [USER]
  avatarUrl: String?,              // [USER]
  passwordHash: String,            // [USER] Argon2id / bcrypt
  role: Enum("learner"|"content_editor"|"admin"|"mentor"),
  status: Enum("pending_verification"|"active"|"suspended"|"deleted"),
  twoFactorEnabled: Boolean,
  timezone: String,                // default "Asia/Kolkata"
  currency: String,                // default "INR"
  onboardingStep: Int32,           // 0..6
  onboardingCompletedAt: Date?,
  preferences: {
    language: Enum("en"|"hi"|"gu"|"mr"|"ta"|"kn"),
    cityId: ObjectId?,             // ref: cities
    assetInterests: [String],      // asset_classes.code[]
    evaluationScale: Enum("under_5l"|"5l_25l"|"25l_1cr"|"1cr_plus")?,
    mainGoal: Enum("evaluate_purchase"|"build_foundations"|"practise_sandbox"|"spot_red_flags")?,
    comfortLevel: Enum("curious_beginner"|"comfortable_basics"|"experienced_evaluator")?,
    lowBandwidthMode: Boolean
  },
  notificationPrefs: {
    emailEnabled: Boolean,
    pushEnabled: Boolean,
    regulatoryAlerts: Boolean,
    scamAlerts: Boolean,
    taskReminders: Boolean,
    streakReminders: Boolean
  },
  gamification: {
    xpTotal: Int32,                // [CALC] rollup from xp_ledger (>= 0)
    currentLevel: Enum("rookie"|"analyst"|"strategist"|"master"),
    streakDays: Int32,
    longestStreakDays: Int32,
    streakFreezesLeft: Int32,
    lastActivityDate: String?,     // "YYYY-MM-DD"
    badges: [{
      badgeCode: String,
      name: String,
      themeColor: Enum("brass"|"sage"|"forest"),
      earnedAt: Date
    }]
  },
  passportCode: String?,           // UNIQUE sparse e.g. "AST-PASS-2026-104"
  emailVerifiedAt: Date?,
  suspendedAt: Date?,
  suspendedReason: String?,
  lastActiveAt: Date?,
  createdAt: Date,
  updatedAt: Date,
  deletedAt: Date?
}
```
Indexes: `{ email: 1 }` UNIQUE (collation strength 2), `{ passportCode: 1 }` UNIQUE sparse, `{ role: 1, status: 1 }`, `{ "gamification.xpTotal": -1 }`

### 9. `user_sessions` `[TTL]`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // ref: users
  tokenHash: String,               // UNIQUE
  refreshTokenHash: String?,
  deviceId: String?,
  deviceLabel: String?,
  userAgent: String?,
  ipAddress: String?,
  lastUsedAt: Date,
  expiresAt: Date,                 // TTL expireAfterSeconds: 0
  revokedAt: Date?,
  createdAt: Date
}
```
Indexes: `{ tokenHash: 1 }` UNIQUE, `{ userId: 1, revokedAt: 1 }`, `{ expiresAt: 1 }` TTL 0

### 10. `auth_verification_tokens` `[TTL]`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // ref: users
  emailSnapshot: String,
  purpose: Enum("email_verify_otp"|"password_reset"|"email_change"),
  tokenHash: String,
  attempts: Int32,
  maxAttempts: Int32,
  expiresAt: Date,                 // TTL expireAfterSeconds: 0
  consumedAt: Date?,
  createdAt: Date
}
```
Indexes: `{ userId: 1, purpose: 1, consumedAt: 1 }`, `{ expiresAt: 1 }` TTL 0

### 11. `user_consents`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // ref: users
  consentType: Enum("educational_scope"|"terms_of_service"|"privacy_policy"|"ai_roadmap_personalisation"|"family_sharing_policy"),
  policyVersion: String,
  accepted: Boolean,
  ipAddress: String?,
  userAgent: String?,
  grantedAt: Date,
  revokedAt: Date?
}
```
Indexes: `{ userId: 1, consentType: 1, grantedAt: -1 }`

### 12. `subscription_plans`
```js
{
  _id: ObjectId,
  code: Enum("explorer"|"intelligence_pro"|"family_cobuyer"), // UNIQUE [ADMIN]
  name: String,
  tagline: String?,
  priceInrMonthly: Decimal128,
  priceInrYearly: Decimal128?,
  currency: String,                // default "INR"
  maxMembers: Int32,
  trialDays: Int32,
  features: {
    foundationCourses: Boolean,
    sandboxSeedInr: Decimal128,
    unlimitedDealChecks: Boolean,
    aiAdvisorRag: Boolean,
    negotiationTrainer: Boolean,
    legalOcr: Boolean,
    credentialPassport: Boolean,
    sharedPurchaseJourney: Boolean,
    sharedVault: Boolean,
    coBuyerApprovals: Boolean,
    priorityMentorCredits: Int32
  },
  externalRef: ExternalRef?,       // payment provider planId
  isPopular: Boolean,
  isActive: Boolean,
  updatedAt: Date
}
```
Indexes: `{ code: 1 }` UNIQUE

### 13. `user_subscriptions`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // ref: users
  planCode: String,                // ref: subscription_plans.code
  status: Enum("trialing"|"active"|"past_due"|"cancelled"|"expired"),
  billingCycle: Enum("monthly"|"yearly"|"free"),
  amountPaidInr: Decimal128,
  currency: String,
  provider: Enum("razorpay"|"stripe"|"manual"|"free"),
  providerCustomerId: String?,
  providerSubscriptionId: String?,
  providerLatestPaymentId: String?,
  trialEndsAt: Date?,
  currentPeriodStart: Date,
  currentPeriodEnd: Date?,
  cancelAtPeriodEnd: Boolean,
  cancelledAt: Date?,
  createdAt: Date,
  updatedAt: Date
}
```
Indexes: `{ userId: 1, status: 1 }`, `{ providerSubscriptionId: 1 }` sparse, `{ currentPeriodEnd: 1 }`

### 14. `learning_roadmaps`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // ref: users
  cityId: ObjectId?,               // ref: cities
  assetInterestsSnapshot: [String],
  mainGoalSnapshot: String?,
  pace: Enum("light_20m"|"balanced_35m"|"deep_60m"),
  status: Enum("generating"|"draft"|"approved"|"archived"),
  generatedByModel: String?,
  phases: [{
    phaseCode: Enum("days_1_30"|"days_31_60"|"days_61_90"),
    title: String,
    summary: String?,
    estimatedMinutes: Int32,
    items: [{
      itemId: String,
      itemType: Enum("lesson"|"calculator"|"sandbox_scenario"|"deal_check"|"negotiation_roleplay"|"assessment"|"milestone"),
      referenceId: String?,
      title: String,
      durationMinutes: Int32?,
      isSelected: Boolean,
      status: Enum("pending"|"in_progress"|"completed"|"skipped"),
      completedAt: Date?,
      sortOrder: Int32
    }]
  }],
  approvedAt: Date?,
  createdAt: Date,
  updatedAt: Date
}
```
Indexes: `{ userId: 1, status: 1, updatedAt: -1 }`

---

## Domain 3 — Learning, Voice, Offline & AR/VR (18)

### 15. `concepts`
```js
{
  _id: ObjectId,
  code: String,                    // UNIQUE [ADMIN] e.g. "rera_escrow"
  assetClass: String,
  name: String,
  description: String?,
  difficulty: Enum("rookie"|"analyst"|"strategist"|"master")?,
  relatedConceptCodes: [String],
  createdAt: Date
}
```
Indexes: `{ code: 1 }` UNIQUE, `{ assetClass: 1 }`

### 16. `courses`
```js
{
  _id: ObjectId,
  slug: String,                    // UNIQUE [ADMIN]
  assetClass: String,
  level: Enum("rookie"|"analyst"|"strategist"|"master"),
  format: Enum("video"|"reading"|"video_and_reading"),
  title: String,
  summary: String,
  thumbnailUrl: String?,
  totalXp: Int32,
  estimatedMinutes: Int32,
  lessonCount: Int32,
  version: Int32,
  status: Enum("draft"|"in_review"|"approved"|"published"|"archived"),
  translations: [{
    languageCode: Enum("en"|"hi"|"gu"|"mr"|"ta"|"kn"),
    title: String,
    summary: String
  }],
  authorId: ObjectId?,
  reviewedBy: ObjectId?,
  reviewNote: String?,
  publishedAt: Date?,
  createdAt: Date,
  updatedAt: Date
}
```
Indexes: `{ slug: 1 }` UNIQUE, `{ status: 1, assetClass: 1, level: 1 }`

### 17. `lessons`
```js
{
  _id: ObjectId,
  courseId: ObjectId,              // ref: courses
  moduleNumber: Int32,
  lessonType: Enum("video"|"reading"|"quiz"|"video_reading"|"final_assessment"),
  slug: String,
  title: String,
  durationMinutes: Int32,
  xpReward: Int32,
  videoUrl: String?,
  videoDurationSec: Int32?,
  objectives: [String],
  takeaways: [String],
  bodyMarkdown: String?,
  conceptIds: [ObjectId],          // ref: concepts[]
  statutoryRefs: [{ label: String, url: String? }],
  translations: [{
    languageCode: Enum("en"|"hi"|"gu"|"mr"|"ta"|"kn"),
    title: String,
    bodyMarkdown: String?,
    transcriptText: String?,
    audioUrl: String?,
    audioDurationSec: Int32?,
    captionVttUrl: String?,
    isOfflineReady: Boolean,
    packSizeBytes: Int64
  }],
  status: Enum("draft"|"in_review"|"published"|"archived"),
  sortOrder: Int32,
  updatedAt: Date
}
```
Indexes: `{ courseId: 1, slug: 1 }` UNIQUE, `{ courseId: 1, sortOrder: 1 }`

### 18. `quizzes`
```js
{
  _id: ObjectId,
  lessonId: ObjectId?,             // ref: lessons
  courseId: ObjectId?,             // ref: courses
  quizType: Enum("quick_check"|"module_quiz"|"spaced_repetition"),
  title: String,
  passingScorePct: Int32,
  xpReward: Int32,
  questions: [{
    questionId: ObjectId,
    conceptId: ObjectId?,
    stem: String,
    options: [{ key: String, text: String }],
    correctOptionKey: String,
    explanation: String,
    statutoryReference: String?,
    translations: [{
      languageCode: String,
      stem: String,
      options: [{ key: String, text: String }],
      explanation: String
    }],
    sortOrder: Int32
  }],
  isPublished: Boolean,
  updatedAt: Date
}
```
Indexes: `{ lessonId: 1 }`, `{ courseId: 1, quizType: 1 }`

### 19. `enrollments`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // ref: users
  courseId: ObjectId,              // ref: courses
  status: Enum("not_started"|"in_progress"|"completed"),
  completedLessonsCount: Int32,
  totalLessonsCount: Int32,
  progressPct: Decimal128,
  lastLessonId: ObjectId?,
  startedAt: Date,
  completedAt: Date?,
  updatedAt: Date
}
```
Indexes: `{ userId: 1, courseId: 1 }` UNIQUE, `{ userId: 1, status: 1 }`

### 20. `lesson_progress`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // ref: users
  lessonId: ObjectId,              // ref: lessons
  courseId: ObjectId,              // ref: courses
  status: Enum("not_started"|"in_progress"|"completed"),
  videoPositionSec: Int32,
  studyNotes: String?,
  bookmarked: Boolean,
  version: Int32,                  // optimistic concurrency for offline sync
  completedAt: Date?,
  clientUpdatedAt: Date?,
  serverUpdatedAt: Date
}
```
Indexes: `{ userId: 1, lessonId: 1 }` UNIQUE, `{ userId: 1, courseId: 1 }`

### 21. `quiz_attempts`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // ref: users
  quizId: ObjectId,                // ref: quizzes
  score: Int32,
  maxScore: Int32,
  scorePct: Decimal128,
  passed: Boolean,
  xpAwarded: Int32,
  durationSec: Int32?,
  answers: [{ questionId: ObjectId, selectedKey: String, isCorrect: Boolean }],
  clientMutationId: String?,       // UNIQUE sparse (offline idempotency)
  attemptedAt: Date
}
```
Indexes: `{ userId: 1, quizId: 1, attemptedAt: -1 }`, `{ clientMutationId: 1 }` UNIQUE sparse

### 22. `user_concept_mastery`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // ref: users
  conceptId: ObjectId,             // ref: concepts
  masteryPct: Decimal128,          // 0..100
  repetitions: Int32,
  easeFactor: Decimal128,          // SM-2
  intervalDays: Int32,
  missedCount: Int32,
  status: Enum("mastered"|"on_track"|"weak"|"needs_review"),
  lastReviewedAt: Date?,
  nextReviewAt: Date?,
  history: [{ date: Date, masteryPct: Decimal128 }] // bounded recent trend
}
```
Indexes: `{ userId: 1, conceptId: 1 }` UNIQUE, `{ userId: 1, nextReviewAt: 1 }` partial `{ status: { $in: ["weak","needs_review"] } }`

### 23. `xp_ledger` `[APPEND]`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // ref: users
  amount: Int32,                   // != 0
  sourceType: Enum("lesson"|"quiz"|"spaced_repetition"|"sandbox_scenario"|"negotiation"|"dd_simulator"|"challenge"|"badge"|"streak"|"assessment"),
  sourceId: ObjectId?,
  description: String?,
  idempotencyKey: String,          // UNIQUE
  createdAt: Date
}
```
Indexes: `{ idempotencyKey: 1 }` UNIQUE, `{ userId: 1, createdAt: -1 }`

### 24. `badges`
```js
{
  _id: ObjectId,
  code: String,                    // UNIQUE [ADMIN]
  category: String,
  name: String,
  description: String,
  iconName: String,
  themeColor: Enum("brass"|"sage"|"forest"),
  xpBonus: Int32,
  criteria: Object,
  isActive: Boolean
}
```
Indexes: `{ code: 1 }` UNIQUE

### 25. `challenges`
```js
{
  _id: ObjectId,
  code: String,                    // UNIQUE [ADMIN]
  title: String,
  description: String,
  category: String,
  startsAt: Date,
  endsAt: Date,
  xpReward: Int32,
  streakFreezeReward: Int32,
  unlocksBadgeCode: String?,
  milestones: [{ key: String, label: String, targetCount: Int32, linkUrl: String? }],
  totalMilestones: Int32,
  participantsCount: Int32,
  isActive: Boolean
}
```
Indexes: `{ code: 1 }` UNIQUE, `{ isActive: 1, startsAt: 1, endsAt: 1 }`

### 26. `challenge_participants`
```js
{
  _id: ObjectId,
  challengeId: ObjectId,           // ref: challenges
  userId: ObjectId,                // ref: users
  milestonesCompleted: Int32,
  milestoneState: Object,          // { milestoneKey: { current, done, doneAt } }
  status: Enum("in_progress"|"completed"|"claimed"|"notify_requested"),
  joinedAt: Date,
  completedAt: Date?,
  claimedAt: Date?
}
```
Indexes: `{ challengeId: 1, userId: 1 }` UNIQUE, `{ userId: 1, status: 1 }`

### 27. `leaderboard_snapshots`
```js
{
  _id: ObjectId,
  cohortType: Enum("weekly"|"monthly"),
  cohortLevel: Enum("rookie"|"analyst"|"strategist"|"master"),
  periodStart: Date,
  periodEnd: Date,
  userId: ObjectId,                // ref: users
  displayName: String,
  streakDays: Int32,
  xpInPeriod: Int32,
  rank: Int32,
  computedAt: Date
}
```
Indexes: `{ cohortType: 1, cohortLevel: 1, periodStart: 1, rank: 1 }`, `{ cohortType: 1, cohortLevel: 1, periodStart: 1, userId: 1 }` UNIQUE

### 28. `offline_packs`
```js
{
  _id: ObjectId,
  courseId: ObjectId,              // ref: courses
  languageCode: Enum("en"|"hi"|"gu"|"mr"|"ta"|"kn"),
  version: Int32,
  minAppVersion: String?,
  bundleStorageKey: String,        // R2/S3 key
  sizeBytes: Int64,
  lessonCount: Int32,
  checksumAlgorithm: String,       // "sha256"
  checksumSha256: String,
  manifest: [{ lessonId: ObjectId, fileKey: String, sizeBytes: Int64 }],
  updatedAt: Date
}
```
Indexes: `{ courseId: 1, languageCode: 1, version: 1 }` UNIQUE

### 29. `user_offline_downloads`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // ref: users
  packId: ObjectId,                // ref: offline_packs
  deviceId: String,
  localVersion: Int32,
  storageBytes: Int64,
  downloadedAt: Date,
  lastSyncedAt: Date?,
  removedAt: Date?
}
```
Indexes: `{ userId: 1, packId: 1, deviceId: 1 }` UNIQUE

### 30. `sync_queue_conflicts`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // ref: users
  deviceId: String,
  entityType: Enum("lesson_progress"|"quiz_attempt"|"study_note"),
  entityId: ObjectId,
  entityTitle: String?,
  offlinePayload: Object,
  cloudPayload: Object,
  offlineUpdatedAt: Date,
  cloudUpdatedAt: Date,
  resolution: Enum("pending"|"merge_both"|"keep_offline"|"keep_cloud"),
  resolvedAt: Date?
}
```
Indexes: `{ userId: 1, resolution: 1, offlineUpdatedAt: -1 }`

### 31. `voice_queries`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // ref: users
  languageCode: Enum("en"|"hi"|"gu"|"mr"|"ta"|"kn"),
  detectedLanguage: String?,
  audioStorageKey: String?,
  audioDurationSec: Int32?,
  sttProvider: String?,            // e.g. "whisper" | "gemini" | "browser"
  ttsProvider: String?,
  transcriptText: String?,
  editedTranscriptText: String?,
  clarityPct: Decimal128?,
  responseText: String?,
  responseAudioKey: String?,
  status: Enum("transcribed"|"answered"|"failed"),
  errorMessage: String?,
  createdAt: Date
}
```
Indexes: `{ userId: 1, createdAt: -1 }`

### 32. `ar_vr_sample_properties`
```js
{
  _id: ObjectId,
  title: String,
  cityId: ObjectId?,               // ref: cities
  reraCarpetSqft: Decimal128,
  superBuiltUpSqft: Decimal128?,
  priceInr: Decimal128,
  facing: String?,
  floorplan2dUrl: String?,
  model3dUrl: String?,
  rooms: [{ key: String, label: String, dimensions: String, description: String }],
  hotspots: [{ key: String, roomKey: String, type: String, title: String, note: String }],
  inspectionChecklist: [String],
  a11yDescription: String?,
  isActive: Boolean
}
```
Indexes: `{ isActive: 1, cityId: 1 }`

---

## Domain 4 — Certifications & Credentials (3)

### 33. `certification_tracks`
```js
{
  _id: ObjectId,
  code: String,                    // UNIQUE [ADMIN] e.g. "RE-2026"
  assetClass: String,
  title: String,
  description: String,
  durationMinutes: Int32,
  questionCount: Int32,
  passingScorePct: Int32,
  retryCooldownDays: Int32,
  validityMonths: Int32,
  prerequisites: [{
    type: Enum("course"|"quiz"|"calculator_run"|"sandbox_scenario"),
    referenceId: String?,
    label: String
  }],
  questionBank: [{
    questionId: ObjectId,
    conceptId: ObjectId?,
    topicArea: String,
    stem: String,
    options: [{ key: String, text: String }],
    correctOptionKey: String,
    explanation: String,
    difficulty: Enum("foundational"|"applied"|"advanced")?,
    isActive: Boolean
  }],
  isActive: Boolean
}
```
Indexes: `{ code: 1 }` UNIQUE, `{ assetClass: 1, isActive: 1 }`

### 34. `assessment_attempts`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // ref: users
  trackCode: String,               // ref: certification_tracks.code
  status: Enum("in_progress"|"passed"|"failed"|"expired"),
  questionIds: [ObjectId],         // exact sampled exam set
  totalQuestions: Int32,
  correctCount: Int32?,
  scorePct: Decimal128?,
  topicBreakdown: [{ topicArea: String, correct: Int32, total: Int32, pct: Decimal128 }],
  answers: Object,                 // { questionId: selectedKey }
  flaggedQuestionIds: [ObjectId],
  startedAt: Date,
  expiresAt: Date,
  submittedAt: Date?,
  retryEligibleAt: Date?
}
```
Indexes: `{ userId: 1, trackCode: 1, startedAt: -1 }`

### 35. `credentials`
```js
{
  _id: ObjectId,
  verificationCode: String,        // UNIQUE e.g. "AST-RE-2026-8841"
  passportCode: String,            // snapshot from users.passportCode
  userId: ObjectId,                // ref: users
  trackCode: String,               // ref: certification_tracks.code
  trackTitleSnapshot: String,
  attemptId: ObjectId,             // UNIQUE ref: assessment_attempts
  holderNameSnapshot: String,
  assessmentScorePct: Decimal128,
  distinctionLabel: String?,
  status: Enum("valid"|"expired"|"revoked"),
  qrVerifyUrl: String?,
  issuedAt: Date,
  expiresAt: Date,
  revokedAt: Date?,
  revokedBy: ObjectId?,
  revocationReason: String?,
  signatureHash: String            // SHA-256 tamper seal
}
```
Indexes: `{ verificationCode: 1 }` UNIQUE, `{ attemptId: 1 }` UNIQUE, `{ userId: 1, trackCode: 1 }` UNIQUE partial `{ status: "valid" }`

---

## Domain 5 — Virtual Sandbox & Asset Health Score (7)

### 36. `sandbox_portfolios`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // UNIQUE ref: users
  currency: String,                // default "INR"
  seededCashInr: Decimal128,       // default 1000000.00
  availableCashInr: Decimal128,    // validator >= 0
  totalFeesInr: Decimal128,
  investedValueInr: Decimal128,    // [CALC]
  totalPortfolioValueInr: Decimal128, // [CALC]
  unrealisedPnlInr: Decimal128,    // [CALC]
  cagrPct: Decimal128,             // [CALC]
  diversificationScore: Int32,     // 0..100 [CALC]
  holdings: [{
    assetId: ObjectId,             // ref: sandbox_assets
    symbol: String,
    assetClass: String,
    units: Decimal128,             // >= 0
    avgCostInr: Decimal128,
    currentValueInr: Decimal128,   // [CALC]
    unrealisedPnlInr: Decimal128   // [CALC]
  }],
  seededAt: Date,
  updatedAt: Date
}
```
Indexes: `{ userId: 1 }` UNIQUE

### 37. `sandbox_assets`
```js
{
  _id: ObjectId,
  symbol: String,                  // UNIQUE [ADMIN]
  name: String,                    // [ADMIN]
  assetClass: String,              // [ADMIN]
  pricingMode: Enum("live_mirrored"|"synthetic_curve"|"manual_depreciation"),
  linkedProductId: ObjectId?,      // ref: financial_products (if mirrored)
  currentSimPriceInr: Decimal128,  // [API/CALC]
  previousSimPriceInr: Decimal128?,
  currency: String,                // default "INR"
  return1yPct: Decimal128?,        // [API/CALC]
  liquidityLevel: Enum("low"|"moderate"|"high"|"extreme_vol"),
  feeRatePct: Decimal128,          // [ADMIN] e.g. 0.0015 (0.15%)
  annualCouponPct: Decimal128?,    // [ADMIN]
  terPct: Decimal128?,             // [API/ADMIN]
  depreciationCurve: [{ year: Int32, retainedPct: Decimal128 }]?, // Auto/Luxury
  riskNotes: [String],             // [ADMIN]
  externalRef: ExternalRef?,
  syncMeta: SyncMeta?,
  rawPayload: Object?,
  isActive: Boolean,
  updatedAt: Date
}
```
Indexes: `{ symbol: 1 }` UNIQUE, `{ assetClass: 1, isActive: 1 }`, `{ "externalRef.provider": 1, "externalRef.externalId": 1 }` UNIQUE sparse

### 38. `sandbox_asset_prices` `[TS]`
- Time Series: `{ timeField: "priceDate", metaField: "meta", granularity: "hours" }`
```js
{
  priceDate: Date,
  meta: {
    assetId: ObjectId,             // ref: sandbox_assets
    provider: String,
    externalId: String?,
    isSynthetic: Boolean
  },
  simPriceInr: Decimal128,
  sourcePriceOriginal: Decimal128?,
  sourceCurrency: String?
}
```

### 39. `sandbox_transactions` `[APPEND]`
```js
{
  _id: ObjectId,
  portfolioId: ObjectId,           // ref: sandbox_portfolios
  userId: ObjectId,                // ref: users
  assetId: ObjectId?,              // ref: sandbox_assets
  symbolSnapshot: String?,
  txType: Enum("seed"|"buy"|"sell"|"rebalance"),
  units: Decimal128,
  unitPriceInr: Decimal128,
  grossAmountInr: Decimal128,
  feeInr: Decimal128,
  netAmountInr: Decimal128,
  cashAfterInr: Decimal128,
  scenarioRunId: ObjectId?,        // ref: shock_scenario_runs
  idempotencyKey: String,          // UNIQUE
  executedAt: Date
}
```
Indexes: `{ idempotencyKey: 1 }` UNIQUE, `{ portfolioId: 1, executedAt: -1 }`, `{ userId: 1, executedAt: -1 }`

### 40. `shock_scenarios`
```js
{
  _id: ObjectId,
  code: String,                    // UNIQUE [ADMIN]
  maskedTitle: String,
  maskedWindowLabel: String,
  revealedTitle: String,
  revealedPeriodStart: Date,
  revealedPeriodEnd: Date,
  macroShockType: String,
  description: String,
  sensitivityNotes: [String],
  baseline6040Series: [{ label: String, value: Decimal128 }],
  panicExitSeries: [{ label: String, value: Decimal128 }],
  rounds: [{
    roundNumber: Int32,
    headline: String,
    shockSummary: String,
    portfolioShockPct: Decimal128,
    chartSeries: [{ label: String, value: Decimal128 }],
    decisionOptions: [{ key: String, title: String, description: String, actionRules: Object }]
  }],
  sortOrder: Int32,
  isActive: Boolean
}
```
Indexes: `{ code: 1 }` UNIQUE, `{ isActive: 1, sortOrder: 1 }`

### 41. `shock_scenario_runs`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // ref: users
  portfolioId: ObjectId,           // ref: sandbox_portfolios
  scenarioId: ObjectId,            // ref: shock_scenarios
  status: Enum("in_progress"|"completed"),
  currentRound: Int32,
  startingValueInr: Decimal128,
  finalValueInr: Decimal128?,
  returnPct: Decimal128?,
  baseline6040ValueInr: Decimal128?,
  baselineReturnPct: Decimal128?,
  panicExitValueInr: Decimal128?,
  decisionAlphaInr: Decimal128?,
  disciplineScore: Int32?,         // 0..100
  luckVsSkill: {
    skillRebalancingPct: Decimal128?,
    skillNoPanicPct: Decimal128?,
    luckTailwindPct: Decimal128?
  },
  behaviouralFeedback: [{ type: String, title: String, note: String }],
  decisions: [{
    roundNumber: Int32,
    selectedOptionKey: String,
    reasoningNote: String?,
    executedDelta: Object,
    decidedAt: Date
  }],
  xpAwarded: Int32,
  startedAt: Date,
  revealedAt: Date?,
  completedAt: Date?
}
```
Indexes: `{ userId: 1, scenarioId: 1, startedAt: -1 }`

### 42. `asset_health_scores` `[TS]`
- Time Series: `{ timeField: "recordedAt", metaField: "userId", granularity: "hours" }`
```js
{
  recordedAt: Date,
  userId: ObjectId,                // ref: users
  totalScore: Int32,               // 0..850
  pillars: {
    liquidityScore: Int32,         // 0..212
    debtStressScore: Int32,        // 0..212
    diversificationScore: Int32,   // 0..170
    diligenceDocsScore: Int32,     // 0..128
    protectionScore: Int32         // 0..128
  },
  bandLabel: Enum("fragile"|"developing"|"strong"|"resilient"),
  recommendations: [{ potentialPoints: Int32, area: String, detail: String }],
  inputSnapshot: Object
}
```

---

## Domain 6 — Financial Tools & Product Check (5)

### 43. `financial_tool_definitions`
```js
{
  _id: ObjectId,
  slug: String,                    // UNIQUE [ADMIN]
  name: String,
  category: Enum("ownership_housing"|"wealth_goals"|"tax_risk"|"stress_allocation"),
  description: String,
  formulaText: String,
  defaultAssumptions: Object,      // [ADMIN/API] e.g. inflation, tax rates
  ruleVersionId: ObjectId?,        // ref: regulatory_rule_versions
  taxBaselineLabel: String?,       // e.g. "FY 2025–26"
  isActive: Boolean,
  updatedAt: Date
}
```
Indexes: `{ slug: 1 }` UNIQUE, `{ category: 1, isActive: 1 }`

### 44. `calculator_runs`
```js
{
  _id: ObjectId,
  userId: ObjectId?,               // ref: users
  toolSlug: String,                // ref: financial_tool_definitions.slug
  label: String?,
  inputs: Object,                  // [USER]
  assumptions: Object,             // [USER] editable defaults snapshot
  outputs: Object,                 // [CALC]
  scenarioTable: [Object],         // pessimistic / base / optimistic
  ruleVersionId: ObjectId?,        // ref: regulatory_rule_versions
  createdAt: Date
}
```
Indexes: `{ userId: 1, toolSlug: 1, createdAt: -1 }`

### 45. `financial_products`
*(Stores Mutual Funds, Equities, and Crypto VDA — explicitly separates `[API]` synced fields from `[ADMIN]` curated fields.)*
```js
{
  _id: ObjectId,
  code: String,                    // UNIQUE e.g. "MF-NIFTY50-IDX", "EQ-INFY", "VDA-BTC"
  name: String,                    // [ADMIN/API]
  productType: Enum("mutual_fund"|"stock"|"crypto_vda"),
  assetClass: String,              // asset_classes.code
  sourceId: ObjectId?,             // ref: data_sources
  // --- ADMIN / CURATED (never overwritten by cron) ---
  categoryLabel: String,           // [ADMIN] e.g. "Large Cap Index"
  riskometerLabel: String,         // [ADMIN]
  regulatoryFramework: String,     // [ADMIN]
  exitLoadText: String?,           // [ADMIN]
  stampDutyPct: Decimal128?,       // [ADMIN]
  sttNote: String?,                // [ADMIN]
  settlementText: String?,         // [ADMIN] e.g. "T+2 Business Days"
  custodyNote: String?,            // [ADMIN]
  taxRegimeSummary: String?,       // [ADMIN]
  sidMetadata: Object,             // [ADMIN]
  // --- API-SYNCED COMMON ---
  currency: String,                // [API] default "INR"
  refPriceInr: Decimal128?,        // [API] stocks & crypto spot price
  refPriceOriginal: Decimal128?,   // [API] if source returns USD
  sourceCurrency: String?,         // [API] e.g. "USD" | "INR"
  fxRateUsed: Decimal128?,         // [API] from fx_rates
  change24hPct: Decimal128?,       // [API]
  change1yPct: Decimal128?,        // [API]
  high52w: Decimal128?,            // [API]
  low52w: Decimal128?,             // [API]
  volume24h: Decimal128?,          // [API]
  volatilityPct: Decimal128?,      // [API/CALC] 30D/1Y
  asOfDate: Date?,                 // [API] date reported by source
  // --- MUTUAL FUND SPECIFIC ---
  mf: {
    amfiSchemeCode: String?,       // [API] e.g. "120503"
    directSchemeCode: String?,     // [API]
    regularSchemeCode: String?,    // [API]
    fundHouse: String?,            // [API]
    directNavInr: Decimal128?,     // [API]
    regularNavInr: Decimal128?,    // [API]
    directTerPct: Decimal128?,     // [ADMIN/API]
    regularTerPct: Decimal128?,    // [ADMIN/API]
    turnoverPct: Decimal128?,      // [ADMIN]
    aumInrCr: Decimal128?,         // [ADMIN/API]
    inceptionDate: Date?
  }?,
  // --- STOCK SPECIFIC ---
  equity: {
    exchangeTicker: String?,       // [API] e.g. "INFY"
    yahooSymbol: String?,          // [API] e.g. "INFY.NS"
    sector: String?,               // [API/ADMIN]
    marketCapInrCr: Decimal128?,   // [API]
    peRatio: Decimal128?,          // [API]
    pbRatio: Decimal128?,          // [API]
    dividendYieldPct: Decimal128?  // [API]
  }?,
  // --- CRYPTO SPECIFIC ---
  crypto: {
    coingeckoId: String?,          // [API] e.g. "bitcoin"
    ticker: String?,               // [API] e.g. "BTC"
    marketCapInr: Decimal128?,     // [API]
    circulatingSupply: Decimal128?, // [API]
    athInr: Decimal128?,           // [API]
    athDropPct: Decimal128?        // [API/CALC]
  }?,
  externalRef: ExternalRef,        // canonical upsert key!
  syncMeta: SyncMeta,
  rawPayload: Object?,
  isActive: Boolean,
  updatedAt: Date
}
```
Indexes: `{ code: 1 }` UNIQUE, `{ "externalRef.provider": 1, "externalRef.externalId": 1 }` UNIQUE, `{ "externalRef.isin": 1 }` sparse, `{ productType: 1, isActive: 1, name: 1 }`, `{ "syncMeta.freshness": 1 }`

### 46. `product_nav_history` `[TS]`
- Time Series: `{ timeField: "navDate", metaField: "meta", granularity: "hours" }`
```js
{
  navDate: Date,                   // [API]
  meta: {
    productId: ObjectId,           // ref: financial_products
    provider: String,
    externalId: String,
    planType: Enum("direct"|"regular"|"spot")
  },
  navOrPriceInr: Decimal128,       // [API]
  open: Decimal128?,               // [API] OHLC for stocks/crypto
  high: Decimal128?,
  low: Decimal128?,
  close: Decimal128?,
  volume: Decimal128?,
  changePct: Decimal128?,
  currency: String                 // default "INR"
}
```

### 47. `product_comparisons`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // ref: users
  productIds: [ObjectId],          // ref: financial_products[]
  capitalInr: Decimal128,
  holdingHorizonYears: Int32,
  createdAt: Date
}
```
Indexes: `{ userId: 1, createdAt: -1 }`

---

## Domain 7 — Deal Check & Due Diligence Simulator (4)

### 48. `deal_checks`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // ref: users
  familyGroupId: ObjectId?,        // ref: family_groups
  assetClass: String,              // real_estate | automobiles | gold | luxury_goods
  cityId: ObjectId?,               // ref: cities
  microMarketId: ObjectId?,
  title: String,
  localityText: String?,
  askingPriceInr: Decimal128,      // > 0
  conditionAgeBand: String?,
  sellerType: Enum("individual_owner"|"broker"|"builder_dealer")?,
  status: Enum("draft"|"processing"|"completed"|"low_confidence"|"data_unavailable"|"archived"),
  readinessVerdict: Enum("go"|"wait"|"walk_away")?,
  confidenceScore: Int32?,         // 0..100
  fairPriceMinInr: Decimal128?,
  fairPriceMaxInr: Decimal128?,
  premiumOverFairPct: Decimal128?,
  allInCostInr: Decimal128?,
  assetAttributes: Object,         // Typed by assetClass:
    // real_estate: { superBuiltUpSqft, carpetSqft, udsSqft, reraId, bhk, isUnderConstruction, annualMaintenanceInr }
    // automobiles: { make, model, trim, year, fuelType, transmission, odometerKm, ownersCount, rtoCode, annualKm }
    // gold:        { purityKarat, grossWeightG, netWeightG, makingChargePct, huidCode }
    // luxury:      { brand, modelRef, serialNumber, hasBoxAndPapers, lastServiceYear }
  costBreakdown: [{ label: String, amountInr: Decimal128, category: String? }],
  redFlags: [{ severity: Enum("high"|"medium"|"info"), title: String, detail: String }],
  checklistItems: [{ key: String, label: String, isChecked: Boolean, vaultDocId: ObjectId? }],
  sellerQuestions: [String],
  linkedVaultDocIds: [ObjectId],
  linkedOcrJobIds: [ObjectId],
  externalBenchmarkRefs: [{ collection: String, refId: ObjectId?, sourceName: String, asOfDate: Date? }],
  sourcesSnapshot: [{ name: String, period: String, url: String? }],
  benchmarkPeriod: String?,
  createdAt: Date,
  updatedAt: Date
}
```
Indexes: `{ userId: 1, assetClass: 1, createdAt: -1 }`, `{ familyGroupId: 1, updatedAt: -1 }`

### 49. `deal_comparisons`
```js
{
  _id: ObjectId,
  userId: ObjectId,
  name: String,
  assetClass: String,
  dealCheckIds: [ObjectId],
  createdAt: Date
}
```
Indexes: `{ userId: 1, createdAt: -1 }`

### 50. `dd_simulator_scenarios`
```js
{
  _id: ObjectId,
  code: String,                    // UNIQUE [ADMIN]
  assetClass: String,
  title: String,
  promptText: String,
  checklistItems: [{ key: String, label: String }],
  urgentActionLabel: String,
  pauseActionLabel: String,
  urgentConsequence: Object,
  pauseConsequence: Object,
  keyTakeaway: String
}
```
Indexes: `{ code: 1 }` UNIQUE

### 51. `dd_simulator_runs`
```js
{
  _id: ObjectId,
  userId: ObjectId,
  scenarioId: ObjectId,
  checkedItemKeys: [String],
  chosenAction: Enum("pay_immediately"|"pause_and_check"),
  outcomeSummary: Object,
  xpAwarded: Int32,
  completedAt: Date
}
```
Indexes: `{ userId: 1, completedAt: -1 }`

---

## Domain 8 — Family, Encrypted Vault & Purchase Journey (8)

### 52. `family_groups`
```js
{
  _id: ObjectId,
  name: String,
  ownerUserId: ObjectId,           // ref: users
  maxMembers: Int32,               // from plan (default 4)
  members: [{
    userId: ObjectId?,             // null while pending
    inviteeName: String,
    inviteeEmail: String,
    role: Enum("owner"|"co_buyer"|"reviewer"|"viewer"),
    status: Enum("pending"|"accepted"|"rejected"|"cancelled"|"removed"),
    inviteTokenHash: String?,
    inviteExpiresAt: Date?,
    consentedPrivacyAt: Date?,
    invitedBy: ObjectId,
    joinedAt: Date?,
    removedAt: Date?
  }],
  createdAt: Date,
  updatedAt: Date
}
```
Indexes: `{ ownerUserId: 1 }`, `{ "members.userId": 1, "members.status": 1 }`, `{ "members.inviteeEmail": 1 }`

### 53. `vault_documents`
```js
{
  _id: ObjectId,
  ownerUserId: ObjectId,           // ref: users
  category: Enum("title_and_drafts"|"income_and_loan"|"identity_and_kyc"|"other"),
  displayName: String,
  mimeType: String,
  sizeBytes: Int64,
  defaultVisibility: Enum("private_owner_only"|"shared_group"), // default: "private_owner_only"
  encryptionKeyId: String,
  currentVersion: Int32,
  versions: [{
    versionNumber: Int32,
    storageKey: String,            // R2/S3 ciphertext key
    sha256: String,
    sizeBytes: Int64,
    changeNote: String?,
    uploadedBy: ObjectId,
    uploadedAt: Date
  }],
  accessGrants: [{
    granteeUserId: ObjectId?,
    groupId: ObjectId?,
    permission: Enum("view"|"view_comment"|"view_download"),
    consentConfirmedAt: Date,
    grantedAt: Date,
    revokedAt: Date?,
    revokedBy: ObjectId?
  }],
  isDeleted: Boolean,
  deletedAt: Date?,
  createdAt: Date,
  updatedAt: Date
}
```
Indexes: `{ ownerUserId: 1, isDeleted: 1, createdAt: -1 }`, `{ "accessGrants.granteeUserId": 1, "accessGrants.revokedAt": 1 }`, `{ "accessGrants.groupId": 1, "accessGrants.revokedAt": 1 }`

### 54. `access_requests`
```js
{
  _id: ObjectId,
  requesterUserId: ObjectId,
  ownerUserId: ObjectId,
  resourceType: Enum("vault_document"|"purchase_journey"|"private_note"|"deal_check"),
  resourceId: ObjectId,
  requestedPermission: String,
  status: Enum("pending"|"approved"|"denied"),
  resolvedAt: Date?,
  createdAt: Date
}
```
Indexes: `{ ownerUserId: 1, status: 1, createdAt: -1 }`

### 55. `private_notes`
```js
{
  _id: ObjectId,
  ownerUserId: ObjectId,
  dealCheckId: ObjectId?,
  journeyId: ObjectId?,
  title: String,
  bodyEncrypted: String,
  accessGrants: [{
    granteeUserId: ObjectId?,
    groupId: ObjectId?,
    permission: Enum("view"|"view_comment"),
    consentConfirmedAt: Date,
    revokedAt: Date?
  }],
  createdAt: Date,
  updatedAt: Date
}
```
Indexes: `{ ownerUserId: 1, updatedAt: -1 }`

### 56. `purchase_journeys`
```js
{
  _id: ObjectId,
  ownerUserId: ObjectId,
  familyGroupId: ObjectId?,
  dealCheckId: ObjectId?,
  assetClass: String,
  title: String,
  estimatedOutlayInr: Decimal128?,
  currentStage: Int32,             // 1..6
  overallProgressPct: Decimal128,
  dueDate: Date?,
  status: Enum("active"|"completed"|"paused"|"cancelled"),
  participants: [{
    userId: ObjectId,
    role: Enum("primary_buyer"|"co_buyer"|"family_advisor_view_only"),
    joinedAt: Date
  }],
  createdAt: Date,
  updatedAt: Date
}
```
Indexes: `{ ownerUserId: 1, status: 1 }`, `{ familyGroupId: 1, status: 1 }`, `{ "participants.userId": 1 }`

### 57. `purchase_tasks`
```js
{
  _id: ObjectId,
  journeyId: ObjectId,
  stageNumber: Int32,              // 1..6
  title: String,
  description: String?,
  assignedUserId: ObjectId?,
  status: Enum("upcoming"|"active"|"completed"|"overdue"),
  dueDate: Date?,
  reminder: { frequency: Enum("none"|"daily"|"weekly"), timeIst: String? },
  notes: String?,
  checklistItems: [{ key: String, label: String, isCompleted: Boolean, completedBy: ObjectId?, completedAt: Date? }],
  linkedVaultDocIds: [ObjectId],
  sortOrder: Int32,
  completedAt: Date?,
  createdAt: Date,
  updatedAt: Date
}
```
Indexes: `{ journeyId: 1, stageNumber: 1, sortOrder: 1 }`, `{ status: 1, dueDate: 1 }` partial `{ status: { $in: ["active","overdue"] } }`

### 58. `purchase_approval_checkpoints`
```js
{
  _id: ObjectId,
  journeyId: ObjectId,
  stageNumber: Int32,              // 1..6
  title: String,
  summary: String,
  requiredApproversCount: Int32,
  status: Enum("pending"|"approved"|"flagged"),
  votes: [{ userId: ObjectId, decision: Enum("approved"|"flagged"), comment: String?, votedAt: Date }],
  createdAt: Date
}
```
Indexes: `{ journeyId: 1, status: 1 }`

### 59. `purchase_activity_logs` `[APPEND]`
```js
{
  _id: ObjectId,
  journeyId: ObjectId,
  taskId: ObjectId?,
  actorUserId: ObjectId?,
  eventType: String,
  summary: String,
  metadata: Object,
  createdAt: Date
}
```
Indexes: `{ journeyId: 1, createdAt: -1 }`

---

## Domain 9 — AI Advisor, RAG, Knowledge Graph, OCR & Negotiation (8)

### 60. `ai_knowledge_documents`
```js
{
  _id: ObjectId,
  title: String,
  fileName: String,
  storageKey: String,
  sha256: String,
  regulatoryRuleId: ObjectId?,     // ref: regulatory_rules
  embeddingModel: String?,         // e.g. "text-embedding-004"
  embeddingDim: Int32?,            // e.g. 768 | 1536
  chunkOverlap: Int32?,
  status: Enum("indexing"|"active"|"outdated"|"failed"),
  chunkCount: Int32,
  confidenceLabel: String?,
  officialSourceUrl: String?,
  effectiveDate: Date?,
  supersededById: ObjectId?,
  uploadedBy: ObjectId?,
  indexedAt: Date?,
  errorMessage: String?,
  createdAt: Date
}
```
Indexes: `{ status: 1, effectiveDate: -1 }`, `{ regulatoryRuleId: 1 }`

### 61. `ai_knowledge_chunks` `[VECTOR]`
```js
{
  _id: ObjectId,
  documentId: ObjectId,            // ref: ai_knowledge_documents
  regulatoryRuleId: ObjectId?,
  assetClass: String?,
  status: Enum("active"|"outdated"),
  effectiveDate: Date?,
  chunkIndex: Int32,
  contentText: String,
  tokenCount: Int32,
  embeddingModel: String,
  embedding: [Double],             // matches embeddingDim (e.g. 1536)
  metadata: Object,
  createdAt: Date
}
```
Indexes: `{ documentId: 1, chunkIndex: 1 }` UNIQUE + **Atlas Vector Search Index** `ai_chunks_vector_idx` (`embedding` cosine, filterable: `status`, `assetClass`)

### 62. `ai_conversations`
```js
{
  _id: ObjectId,
  userId: ObjectId,
  title: String,
  contextType: Enum("general"|"deal_check"|"roadmap"|"product_check"|"knowledge_graph"),
  contextRefId: ObjectId?,
  contextCityId: ObjectId?,
  boundaryTriggered: Boolean,
  messageCount: Int32,
  createdAt: Date,
  updatedAt: Date
}
```
Indexes: `{ userId: 1, updatedAt: -1 }`

### 63. `ai_messages`
```js
{
  _id: ObjectId,
  conversationId: ObjectId,        // ref: ai_conversations
  role: Enum("user"|"assistant"|"system"),
  contentMarkdown: String,
  trustLayer: {
    state: Enum("verified"|"uncertain"|"blocked"|"incomplete"),
    confidenceScore: Int32?,       // 0..100
    boundaryTriggered: Boolean,
    boundaryReason: String?,
    numericalCheckPassed: Boolean?,
    guardrails: [String]
  }?,
  citations: [{
    documentId: ObjectId?,
    chunkId: ObjectId?,
    label: String,
    sourceUrl: String?,
    publishedDate: String?,
    excerptText: String?
  }],
  recommendedCourseId: ObjectId?,
  recommendedToolSlug: String?,
  llmProvider: String?,            // e.g. "gemini" | "openai"
  modelName: String?,
  promptTokens: Int32?,
  completionTokens: Int32?,
  latencyMs: Int32?,
  createdAt: Date
}
```
Indexes: `{ conversationId: 1, createdAt: 1 }`

### 64. `knowledge_graph_nodes`
```js
{
  _id: ObjectId,
  code: String,                    // UNIQUE [ADMIN]
  label: String,
  nodeType: Enum("core"|"asset"|"tax_rule"|"calculator"),
  assetClass: String?,
  summary: String,
  verifiedDate: Date?,
  linkedToolSlug: String?,
  linkedCourseId: ObjectId?,
  edges: [{ targetNodeCode: String, relationType: String, label: String? }]
}
```
Indexes: `{ code: 1 }` UNIQUE, `{ nodeType: 1, assetClass: 1 }`

### 65. `legal_ocr_jobs`
```js
{
  _id: ObjectId,
  userId: ObjectId,
  dealCheckId: ObjectId?,
  vaultDocumentId: ObjectId?,
  fileName: String,
  fileMimeType: String?,
  fileSizeBytes: Int64?,
  ocrEngine: String?,              // "tesseract" | "google_vision" | "gemini_vision"
  languageDetected: String?,
  tempStorageKey: String?,
  autoPurgeAt: Date?,
  status: Enum("uploaded"|"scanning"|"completed"|"failed"|"purged"),
  pagesTotal: Int32,
  pagesProcessed: Int32,
  processingTimeMs: Int32?,
  uncertaintyNotice: String?,
  errorMessage: String?,
  clauses: [{
    clauseRef: String?,
    title: String,
    severity: Enum("potential_red_flag"|"needs_clarification"|"standard_clause"),
    pageNumber: Int32?,
    extractedText: String?,
    explanation: String,
    statutoryReference: String?,
    confidencePct: Decimal128?
  }],
  createdAt: Date,
  completedAt: Date?
}
```
Indexes: `{ userId: 1, createdAt: -1 }`, `{ autoPurgeAt: 1 }` partial `{ status: { $ne: "purged" }, tempStorageKey: { $type: "string" } }`

### 66. `negotiation_scenarios`
```js
{
  _id: ObjectId,
  code: String,                    // UNIQUE [ADMIN]
  assetClass: String,
  subCategory: String,
  difficulty: Enum("foundational"|"intermediate"|"high_pressure"),
  title: String,
  brief: String,
  sellerPersona: String,
  quotedPriceInr: Decimal128?,
  benchmarkMinInr: Decimal128?,
  benchmarkMaxInr: Decimal128?,
  assetContext: Object,
  buyerGoals: [String],
  maxTurns: Int32,
  estimatedMinutes: Int32,
  isActive: Boolean
}
```
Indexes: `{ code: 1 }` UNIQUE, `{ assetClass: 1, difficulty: 1, isActive: 1 }`

### 67. `negotiation_sessions`
```js
{
  _id: ObjectId,
  userId: ObjectId,
  scenarioId: ObjectId,
  status: Enum("in_progress"|"completed"|"abandoned"),
  turnCount: Int32,
  scores: {
    composite: Int32?,             // 0..100
    questionQuality: Int32?,
    hiddenCosts: Int32?,
    pressureResponse: Int32?,
    strategy: Int32?
  },
  feedback: Object,
  messages: [{
    turnNumber: Int32,
    sender: Enum("ai_seller"|"buyer"),
    content: String,
    detectedRedFlags: [String],
    coachHint: String?,
    hintRevealed: Boolean,
    suggestedPrompts: [String],
    createdAt: Date
  }],
  xpAwarded: Int32,
  startedAt: Date,
  completedAt: Date?
}
```
Indexes: `{ userId: 1, scenarioId: 1, startedAt: -1 }`

---

## Domain 10 — Behaviour Coach & Reflective Journal (3)

### 68. `behavioural_patterns`
```js
{
  _id: ObjectId,
  code: Enum("fomo"|"panic_selling"|"overtrading"|"herd_behaviour"|"anchoring"), // UNIQUE [ADMIN]
  name: String,
  establishedPrinciple: String,
  reflectionPromptTemplate: String
}
```
Indexes: `{ code: 1 }` UNIQUE

### 69. `user_behaviour_observations`
```js
{
  _id: ObjectId,
  userId: ObjectId,
  patternCode: Enum("fomo"|"panic_selling"|"overtrading"|"herd_behaviour"|"anchoring"),
  sourceType: Enum("virtual_sandbox"|"negotiation"|"quiz"),
  sourceRefId: ObjectId?,
  observationText: String,
  observedAt: Date
}
```
Indexes: `{ userId: 1, patternCode: 1, observedAt: -1 }`

### 70. `behaviour_journal_entries`
```js
{
  _id: ObjectId,
  userId: ObjectId,
  sourceType: Enum("virtual_sandbox"|"negotiation"),
  patternCode: Enum("fomo"|"panic_selling"|"overtrading"|"herd_behaviour"|"anchoring"),
  decisionSummary: String,
  decisionReason: String,
  nextTimeRule: String,
  sourceRefId: ObjectId?,
  loggedAt: Date,
  updatedAt: Date
}
```
Indexes: `{ userId: 1, sourceType: 1, loggedAt: -1 }`

---

## Domain 11 — Scam Radar & Regulatory Rules (6)

### 71. `scam_patterns`
```js
{
  _id: ObjectId,
  slug: String,                    // UNIQUE [ADMIN]
  assetClass: String,
  subCategory: String,
  riskLevel: Enum("elevated"|"high"|"critical"),
  title: String,
  summary: String,
  keyWarningSign: String,
  verifyPortalName: String?,
  verifyPortalUrl: String?,
  howItOperates: [{ step: Int32, title: String, detail: String }],
  warningSigns: [String],
  protectiveChecklist: [{ key: String, label: String }],
  trustedReferences: [{ label: String, url: String? }],
  externalRef: ExternalRef?,
  status: Enum("draft"|"published"|"archived"),
  lastVerifiedDate: Date?,
  createdAt: Date,
  updatedAt: Date
}
```
Indexes: `{ slug: 1 }` UNIQUE, `{ status: 1, assetClass: 1, riskLevel: 1 }`, text index `{ title: "text", summary: "text" }`

### 72. `user_scam_checklist_progress`
```js
{
  _id: ObjectId,
  userId: ObjectId,
  scamPatternId: ObjectId,
  checkedItemKeys: [String],
  updatedAt: Date
}
```
Indexes: `{ userId: 1, scamPatternId: 1 }` UNIQUE

### 73. `scam_reports`
```js
{
  _id: ObjectId,
  reportCode: String,              // UNIQUE e.g. "SR-2026-849"
  reporterUserId: ObjectId,
  threatCategory: String,
  patternSummary: String,
  channelPlatform: String?,
  exposureInr: Decimal128?,
  observedRedFlags: String,
  verificationStatus: Enum("unverified_submission"|"in_moderation"|"verified_pattern"|"evidence_requested"|"archived_unsubstantiated"),
  moderationNotice: String?,
  corroboratedCount: Int32,
  evidence: [{ storageKey: String, mimeType: String, sizeBytes: Int64, piiRedacted: Boolean, uploadedAt: Date }],
  publishedPatternId: ObjectId?,
  moderatorId: ObjectId?,
  submittedAt: Date,
  reviewedAt: Date?
}
```
Indexes: `{ reportCode: 1 }` UNIQUE, `{ verificationStatus: 1, submittedAt: -1 }`, `{ reporterUserId: 1, submittedAt: -1 }`

### 74. `official_verification_portals`
```js
{
  _id: ObjectId,
  code: String,                    // UNIQUE [ADMIN]
  name: String,
  url: String,
  description: String,
  assetClass: String?,
  sortOrder: Int32
}
```
Indexes: `{ code: 1 }` UNIQUE

### 75. `regulatory_rules`
```js
{
  _id: ObjectId,
  ruleCode: String,                // UNIQUE [ADMIN] e.g. "IN-TAX-LTCG-RE"
  assetClass: String,
  title: String,
  createdAt: Date
}
```
Indexes: `{ ruleCode: 1 }` UNIQUE, `{ assetClass: 1 }`

### 76. `regulatory_rule_versions`
```js
{
  _id: ObjectId,
  ruleId: ObjectId,                // ref: regulatory_rules
  ruleCode: String,
  versionLabel: String,            // e.g. "v2.1"
  legalStatus: Enum("enacted"|"proposed_draft"),
  workflowStatus: Enum("draft"|"pending_verification"|"approved"|"rejected"|"outdated_archived"),
  summary: String,
  comparisonRows: [{ param: String, previous: String, current: String }],
  affectedTools: [{ toolSlug: String, note: String }],
  officialSourceName: String,
  officialSourceUrl: String?,
  publicationDate: Date?,
  effectiveDate: Date?,
  checklistVerified: {
    sourceUrlVerified: Boolean,
    statusTagged: Boolean,
    datesAndToolsLinked: Boolean,
    neutralToneDisclaimer: Boolean
  },
  rejectionReason: String?,
  supersededByVersionId: ObjectId?,
  editorId: ObjectId?,
  legalReviewerId: ObjectId?,
  externalRef: ExternalRef?,
  verifiedAt: Date?,
  createdAt: Date
}
```
Indexes: `{ ruleId: 1, versionLabel: 1 }` UNIQUE, `{ workflowStatus: 1, legalStatus: 1, effectiveDate: -1 }`

---

## Domain 12 — Community, Case Studies, Mentors & Webinars (10)

### 77. `forum_threads`
```js
{
  _id: ObjectId,
  authorUserId: ObjectId,
  assetClass: String,
  title: String,
  body: String,
  moderationStatus: Enum("under_moderation"|"published"|"removed"),
  isExpertVerified: Boolean,
  replyCount: Int32,
  createdAt: Date,
  updatedAt: Date
}
```
Indexes: `{ moderationStatus: 1, assetClass: 1, createdAt: -1 }`

### 78. `forum_replies`
```js
{
  _id: ObjectId,
  threadId: ObjectId,
  authorUserId: ObjectId,
  body: String,
  isExpertVerified: Boolean,
  verifiedByMentorId: ObjectId?,
  upvotes: Int32,
  moderationStatus: Enum("visible"|"flagged"|"removed"),
  createdAt: Date,
  updatedAt: Date
}
```
Indexes: `{ threadId: 1, createdAt: 1 }`

### 79. `content_reports`
```js
{
  _id: ObjectId,
  reporterUserId: ObjectId,
  targetType: Enum("forum_thread"|"forum_reply"|"webinar_question"),
  targetId: ObjectId,
  reason: String,
  status: Enum("open"|"reviewed"|"actioned"|"dismissed"),
  reviewedBy: ObjectId?,
  createdAt: Date
}
```
Indexes: `{ status: 1, createdAt: -1 }`, `{ targetType: 1, targetId: 1 }`

### 80. `peer_case_studies`
```js
{
  _id: ObjectId,
  caseCode: String,                // UNIQUE e.g. "CS-402"
  assetClass: String,
  cityId: ObjectId?,
  outcomeBadge: String,
  title: String,
  summary: String,
  assetDetailsText: String,
  dealSizeInr: Decimal128?,
  periodLabel: String,
  decisionTaken: String,
  outcomeText: String,
  keyLessons: [String],
  isAnonymised: Boolean,
  publishedAt: Date?
}
```
Indexes: `{ caseCode: 1 }` UNIQUE, `{ assetClass: 1, publishedAt: -1 }`, text index `{ title: "text", summary: "text" }`

### 81. `mentors`
```js
{
  _id: ObjectId,
  userId: ObjectId,                // UNIQUE ref: users
  displayName: String,
  credentialsTitle: String,
  specialisation: String,
  yearsExperience: Int32,
  rate45mInr: Decimal128,
  languages: [String],
  bio: String?,
  isVerified: Boolean,
  isActive: Boolean
}
```
Indexes: `{ userId: 1 }` UNIQUE, `{ isActive: 1, isVerified: 1, languages: 1 }`

### 82. `mentor_availability_slots`
```js
{
  _id: ObjectId,
  mentorId: ObjectId,
  startsAt: Date,
  endsAt: Date,
  isBooked: Boolean
}
```
Indexes: `{ mentorId: 1, isBooked: 1, startsAt: 1 }`

### 83. `mentor_bookings`
```js
{
  _id: ObjectId,
  mentorId: ObjectId,
  learnerUserId: ObjectId,
  slotId: ObjectId,                // UNIQUE (prevents double booking)
  topic: String,
  feeInr: Decimal128,
  status: Enum("confirmed"|"completed"|"cancelled"|"no_show"),
  reminderEnabled: Boolean,
  meetingUrl: String?,
  sessionNotes: String?,
  paymentProvider: String?,
  paymentOrderId: String?,
  paymentRef: String?,
  refundStatus: Enum("none"|"pending"|"refunded")?,
  cancelledBy: ObjectId?,
  cancellationReason: String?,
  bookedAt: Date,
  completedAt: Date?
}
```
Indexes: `{ slotId: 1 }` UNIQUE, `{ learnerUserId: 1, bookedAt: -1 }`, `{ mentorId: 1, status: 1 }`

### 84. `webinars`
```js
{
  _id: ObjectId,
  title: String,
  assetClass: String,
  hostMentorId: ObjectId?,
  webinarType: Enum("live_qa"|"workshop"|"tax"|"scam_defence"),
  description: String,
  status: Enum("upcoming"|"live"|"replay"),
  startsAt: Date,
  durationMinutes: Int32,
  liveStreamUrl: String?,
  replayVideoUrl: String?,
  transcriptUrl: String?,
  slideDeckUrl: String?,
  captionsLanguages: [String],
  summaryNotes: String?,
  registeredCount: Int32,
  createdAt: Date
}
```
Indexes: `{ status: 1, startsAt: 1 }`, `{ assetClass: 1, status: 1 }`

### 85. `webinar_registrations`
```js
{
  _id: ObjectId,
  webinarId: ObjectId,
  userId: ObjectId,
  reminderEnabled: Boolean,
  attended: Boolean,
  registeredAt: Date
}
```
Indexes: `{ webinarId: 1, userId: 1 }` UNIQUE, `{ userId: 1, registeredAt: -1 }`

### 86. `webinar_questions`
```js
{
  _id: ObjectId,
  webinarId: ObjectId,
  userId: ObjectId,
  questionText: String,
  status: Enum("pending"|"answered"|"dismissed"),
  answerText: String?,
  upvotes: Int32,
  upvoterUserIds: [ObjectId],
  answeredAt: Date?,
  createdAt: Date
}
```
Indexes: `{ webinarId: 1, status: 1, upvotes: -1 }`

---

## Domain 13 — Market Feeds, Notifications & Audit (4)

### 87. `market_feed_snapshots` `[TS]`
- Time Series: `{ timeField: "observedAt", metaField: "meta", granularity: "minutes" }`
```js
{
  observedAt: Date,                // [API] timestamp reported by source
  meta: {
    sourceId: ObjectId,            // ref: data_sources
    provider: String,              // e.g. "coingecko", "yahoo_finance", "ibja", "rbi_dbie"
    externalId: String,            // e.g. "^NSEI", "bitcoin", "XAU-INR"
    feedKey: String,               // UI card key: "nifty_50", "gold_24k_999", "rbi_repo_rate", "nhb_residex_blr"
    assetClass: String?
  },
  displayName: String,
  value: Decimal128?,              // [API]
  previousValue: Decimal128?,      // [API]
  openValue: Decimal128?,          // [API]
  highValue: Decimal128?,          // [API]
  lowValue: Decimal128?,           // [API]
  currency: String?,               // "INR" | "USD" | null for %
  unit: String?,                   // "pts" | "INR/10g" | "%"
  changeAbs: Decimal128?,          // [API]
  changePct: Decimal128?,          // [API]
  dataType: Enum("actual"|"estimate"|"sample"),
  status: Enum("fresh"|"delayed"|"stale"|"error"|"unavailable"),
  isFallbackValue: Boolean,
  fetchedAt: Date,
  rawPayload: Object?
}
```

### 88. `system_notification_controls`
```js
{
  _id: ObjectId,
  channelKey: String,              // UNIQUE [ADMIN]
  label: String,
  enabled: Boolean,
  updatedBy: ObjectId?,
  updatedAt: Date
}
```
Indexes: `{ channelKey: 1 }` UNIQUE

### 89. `notifications`
```js
{
  _id: ObjectId,
  userId: ObjectId,
  category: Enum("regulatory_alert"|"scam_advisory"|"task_reminder"|"family_invite"|"challenge"|"mentor_booking"|"webinar"|"credential"|"system"),
  title: String,
  body: String,
  actionUrl: String?,
  sourceEntityType: String?,
  sourceEntityId: String?,
  readAt: Date?,
  createdAt: Date
}
```
Indexes: `{ userId: 1, createdAt: -1 }`, `{ userId: 1, createdAt: -1 }` partial `{ readAt: null }`

### 90. `audit_logs` `[APPEND]`
```js
{
  _id: ObjectId,
  actorUserId: ObjectId?,
  actorRole: Enum("learner"|"content_editor"|"admin"|"mentor")?,
  actionCode: String,              // e.g. "RULE_APPROVED", "CERT_REVOKED", "USER_SUSPENDED"
  entityType: String,
  entityId: String,
  summary: String,
  metadata: Object,
  ipAddress: String?,
  prevHash: String?,
  rowHash: String,
  createdAt: Date
}
```
Indexes: `{ createdAt: -1 }`, `{ entityType: 1, entityId: 1, createdAt: -1 }`, `{ actorUserId: 1, createdAt: -1 }`

---

## Appendix — Exact Free-API Response → MongoDB Field Mapping

| Free API | Sample Response Field | Target Collection & Field |
| :--- | :--- | :--- |
| **`api.mfapi.in/mf/{code}/latest`** | `meta.scheme_code` | `financial_products.externalRef.externalId` & `.mf.amfiSchemeCode` |
| | `meta.fund_house` | `financial_products.mf.fundHouse` |
| | `meta.scheme_name` | `financial_products.name` *(only on insert)* |
| | `data[0].nav` | `financial_products.mf.directNavInr` (or `regularNavInr`) + `product_nav_history.navOrPriceInr` |
| | `data[0].date` | `financial_products.asOfDate` + `product_nav_history.navDate` |
| **CoinGecko `/simple/price` & `/coins/markets`** | `id` (`"bitcoin"`) | `financial_products.externalRef.externalId` & `.crypto.coingeckoId` |
| | `symbol` (`"btc"`) | `financial_products.externalRef.symbol` & `.crypto.ticker` |
| | `current_price` | `financial_products.refPriceInr` + `market_feed_snapshots.value` + `sandbox_asset_prices.simPriceInr` |
| | `price_change_percentage_24h` | `financial_products.change24hPct` + `market_feed_snapshots.changePct` |
| | `market_cap`, `total_volume`, `circulating_supply`, `ath`, `ath_change_percentage` | `financial_products.crypto.*` + `.volume24h` |
| | `last_updated` | `syncMeta.sourceObservedAt` |
| **Twelve Data / Yahoo Finance (Stocks & `^NSEI`)** | `symbol` (`"INFY.NS"`, `"^NSEI"`) | `financial_products.externalRef.externalId` & `.equity.yahooSymbol` |
| | `open`, `high`, `low`, `close`, `volume` | `product_nav_history.{open,high,low,close,volume}` + `market_feed_snapshots.*` |
| | `percent_change` | `financial_products.change24hPct` + `market_feed_snapshots.changePct` |
| **Frankfurter / Open ER API (USD→INR)** | `rates.INR` | `fx_rates.rate` (`meta: { baseCurrency: "USD", quoteCurrency: "INR" }`) |
| **GoldAPI / IBJA (Gold 24K/22K)** | `price_gram_24k * 10`, `price_gram_22k * 10` *(× `fx_rates.rate` if USD)* | `market_feed_snapshots.value` + `local_insight_metrics.{valueMin,valueMax}` |
| **RBI DBIE / World Bank / `data.gov.in`** | Policy Repo Rate, CPI Inflation | `market_feed_snapshots.value` (`feedKey: "rbi_repo_rate"`) + reference for `financial_tool_definitions.defaultAssumptions` |
| **NHB RESIDEX / State IGR / Curated Auto** | Quarterly index, stamp duty, depreciation curve | `cities`, `local_insight_metrics`, `local_insight_timeseries`, `sandbox_assets.depreciationCurve` (`dataType: "actual"|"estimate"|"sample"`) |
