# ASSETIFY — TERRAFORM: Project Context

## Scope and evidence

Inspected the complete checked-out default branch, including `docs/database/mongodb_schema.md`, `docs/database/init_mongodb.js`, `docs/database/seed_reference_data.js`, both API research documents, the TERRAFORM blueprint, and all 87 Stitch `code.html` screens. Since that inspection, a Next.js/TypeScript frontend foundation and shared authenticated shell have been added. No screen routes or backend services existed in the source checkout.

This document distinguishes what is implemented from what is specified. A collection in the schema, a provider in the catalog, or a UI mock is not evidence of a live API.

## Architecture and entry points

| Layer | Current repository evidence | Entry point / status |
|---|---|---|
| Database | MongoDB 7/8 and Atlas are explicitly targeted; database name is `assetify`. | `mongosh "$MONGODB_URI" docs/database/init_mongodb.js`; then `mongosh "$MONGODB_URI" docs/database/seed_reference_data.js`. |
| Backend | No server source, `package.json`, route/controller/service/model/middleware tree, or runtime configuration is present. | No backend entry point identified. |
| Frontend | Next.js App Router, React, TypeScript and Tailwind CSS foundation; shared client shell at `frontend/src/components/layout/authenticated-shell.tsx`. | Root document `frontend/src/app/layout.tsx`; no product routes are connected yet. |
| External integrations | Provider guidance and example mappings only. No adapters, workers, schedulers, or API clients are present. | No integration entry point identified. |

**Stack finding:** MongoDB remains the database contract; the user has since specified Next.js App Router, TypeScript, React and Tailwind CSS as the frontend direction. No backend or authenticated route integration exists. The initialization script explicitly makes six time-series collections, adds validators to six collections, and creates indexes across the planned domains; indexes can implicitly create other collections. The schema describes 90 collections. The seed script upserts reference data in eight groups (asset classes, cities, data sources, subscription plans, financial tools, behavior patterns, official portals, notification controls); it is not application behavior.

## Implemented API inventory

**ASSETIFY HTTP API: none found.** There are no route definitions, controllers, request validators, response serializers, auth middleware, or API clients. Therefore there are no implemented ASSETIFY HTTP methods/paths, request or response shapes, or authentication rules to report. Do not treat the MongoDB schema or the external provider paths below as app endpoints.

The reference HTML contains controls and inline scripts, but is not backed by an app API. The API research documents propose server-side provider calls, scheduled ingestion, MongoDB upserts and freshness metadata. They do not implement these. Examples named in the catalog include AMFI NAV download (plain-text file), MFapi `GET /mf/search`, `GET /mf`, and `GET /mf/{scheme_code}`; Frankfurter daily FX; Binance public ticker/klines; World Bank indicators; and optional provider feeds. These are third-party source APIs, not ASSETIFY routes. The docs recommend keeping provider credentials server-side and explicitly flag restricted, delayed, curated, or key-limited feeds.

## Screen-to-collection and screen inventory

The mapping below is a **schema-level intended mapping**, not a live data path: no screen currently calls an ASSETIFY API or MongoDB. Collection names refer to the schema's 90-collection proposal.

| Stitch screen(s) | Intended MongoDB collections / domain |
|---|---|
| `assetify_landing_page`, `assetify_about`, `assetify_features`, `assetify_asset_classes`, `assetify_pricing`, `assetify_privacy_policy`, `assetify_terms_of_service` | Public content; `asset_classes`, `subscription_plans` where dynamic. Mostly static pages. |
| `assetify_registration`, `assetify_login`, `assetify_email_verification`, `assetify_forgot_password`, `assetify_reset_password` | `users`, `user_sessions`, `auth_verification_tokens`, `user_consents`. |
| `assetify_onboarding_1_welcome_consent` through `assetify_onboarding_6_30_60_90_day_roadmap` | `users`, `user_consents`, `learning_roadmaps`; city/class references from `cities`, `asset_classes`. AI roadmap generation also implies `ai_conversations`/`ai_messages`. |
| `assetify_main_dashboard`, `assetify_progress_levels_leaderboard`, `monthly_challenges_leaderboard` | `users`, `enrollments`, `lesson_progress`, `quiz_attempts`, `xp_ledger`, `badges`, `challenges`, `challenge_participants`, `leaderboard_snapshots`, `notifications`. |
| `assetify_learn_course_discovery`, `assetify_course_detail_syllabus`, `assetify_lesson_player`, `assetify_quiz_completion`, `assetify_adaptive_mastery_revision` | `courses`, `lessons`, `quizzes`, `enrollments`, `lesson_progress`, `quiz_attempts`, `user_concept_mastery`, `concepts`, `xp_ledger`. |
| `certification_tracks`, `certification_assessment`, `assetify_certificate_verification`, `verifiable_credential_passport` | `certification_tracks`, `assessment_attempts`, `credentials`; user identity from `users`. Public verification should expose only a deliberate safe projection. |
| `assetify_virtual_sandbox_overview_portfolio`, `assetify_sandbox_seven_asset_catalogue`, `assetify_sandbox_asset_detail_simulated_trade`, `assetify_sandbox_historical_shock_scenarios`, `assetify_sandbox_scenario_results_luck_vs._skill`, `asset_health_score_0_850` | `sandbox_portfolios`, `sandbox_assets`, `sandbox_asset_prices`, `sandbox_transactions`, `shock_scenarios`, `shock_scenario_runs`, `asset_health_scores`. |
| `assetify_financial_tools_directory`, `assetify_tool_sip_calculator`, `assetify_tool_goal_planner`, `assetify_tool_life_event_stress_test`, `assetify_tool_multi_asset_allocation_planner`, `assetify_tool_rent_vs_buy`, `assetify_tool_tax_impact_simulator`, `assetify_tool_true_cost_of_ownership`, `assetify_tool_crypto_risk_tax_lab` | `financial_tool_definitions`, `calculator_runs`; reference inputs may include `cities`, `asset_classes`, `fx_rates`, `financial_products`, and `local_insight_metrics`. Calculations are first-party, not provider endpoints. |
| `productcheckdirectory.html`, `productcheckdetail.html`, `productcheckcompare.html`, `live_market_data_dashboard` | `financial_products`, `product_nav_history`, `product_comparisons`, `market_feed_snapshots`, `data_sources`, `data_sync_runs`, `fx_rates`. |
| `localinsightsdashboard.html`, `localinsightscompare.html` | `cities` (including micro-markets), `local_insight_metrics`, `local_insight_timeseries`, `market_feed_snapshots`. |
| `assetify_deal_check_copilot_multi_step_intake`, `assetify_deal_check_report_real_estate`, `assetify_deal_check_report_automobile`, `assetify_saved_deals_comparison`, `due_diligence_simulator` | `deal_checks`, `deal_comparisons`, `dd_simulator_scenarios`, `dd_simulator_runs`; related source data in `cities`, `financial_products`, `local_insight_metrics`. |
| `assetify_my_purchase_journey_6_stage_overview`, `assetify_purchase_task_detail_checklist` | `purchase_journeys`, `purchase_tasks`, `purchase_approval_checkpoints`, `purchase_activity_logs`, optionally `family_groups`. |
| `assetify_secure_document_vault_permissions`, `family_co_buyer_dashboard`, `family_members_invites_permissions`, `shared_vs._private_records_consent` | `vault_documents`, `access_requests`, `private_notes`, `family_groups`, `user_consents`, `audit_logs`. |
| `aiadvisor.html`, `aiknowledgegraph.html`, `ai_legal_document_analyser`, `ai_negotiation_trainer_scenarios`, `ai_negotiation_trainer_roleplay`, `ai_negotiation_trainer_performance_report` | `ai_knowledge_documents`, `ai_knowledge_chunks`, `ai_conversations`, `ai_messages`, `knowledge_graph_nodes`, `legal_ocr_jobs`, `negotiation_scenarios`, `negotiation_sessions`. |
| `behaviour_coach_adaptive_mastery`, `behavioural_learning_journal` | `behavioural_patterns`, `user_behaviour_observations`, `behaviour_journal_entries`, plus learning/progress collections. |
| `scamradarlibrary.html`, `scamcasestudy.html`, `scamreportmoderation.html` | `scam_patterns`, `user_scam_checklist_progress`, `scam_reports`, `official_verification_portals`, `content_reports`, `audit_logs`. |
| `regulatory_law_change_alert_feed`, `rule_change_detail_comparison`, `regulatory_editorial_review_workflow` | `regulatory_rules`, `regulatory_rule_versions`, `ai_knowledge_documents`, `notifications`, `audit_logs`, `data_sources`, `data_sync_runs`. |
| `community_forum_expert_answers`, `peer_case_study_library` | `forum_threads`, `forum_replies`, `content_reports`, `peer_case_studies`, `users`. |
| `verified_mentor_directory_booking`, `webinars_live_q_a_replays` | `mentors`, `mentor_availability_slots`, `mentor_bookings`, `webinars`, `webinar_registrations`, `webinar_questions`. |
| `multilingual_voice_first_learning`, `offline_learning_downloads_sync`, `ar_vr_property_walkthrough` | `voice_queries`, `offline_packs`, `user_offline_downloads`, `sync_queue_conflicts`, `ar_vr_sample_properties`, and learning collections. |
| `staff_console_overview_users_permissions`, `staff_console_course_quiz_publishing`, `staff_console_moderation_sources_rules`, `staff_console_certificates_alerts_audit` | Staff-facing views of `users`, learning/certification, reports/moderation, regulatory and source records, `system_notification_controls`, `notifications`, and `audit_logs`. Role enforcement is not implemented. |

### All 87 HTML reference directories

`aiadvisor.html`; `aiknowledgegraph.html`; `ai_legal_document_analyser`; `ai_negotiation_trainer_performance_report`; `ai_negotiation_trainer_roleplay`; `ai_negotiation_trainer_scenarios`; `ar_vr_property_walkthrough`; `asset_health_score_0_850`; `assetify_about`; `assetify_adaptive_mastery_revision`; `assetify_asset_classes`; `assetify_certificate_verification`; `assetify_course_detail_syllabus`; `assetify_deal_check_copilot_multi_step_intake`; `assetify_deal_check_report_automobile`; `assetify_deal_check_report_real_estate`; `assetify_email_verification`; `assetify_features`; `assetify_financial_tools_directory`; `assetify_forgot_password`; `assetify_landing_page`; `assetify_learn_course_discovery`; `assetify_lesson_player`; `assetify_login`; `assetify_main_dashboard`; `assetify_my_purchase_journey_6_stage_overview`; `assetify_onboarding_1_welcome_consent`; `assetify_onboarding_2_language_city`; `assetify_onboarding_3_asset_interests_budget`; `assetify_onboarding_4_goals_knowledge`; `assetify_onboarding_5_ai_roadmap_generation`; `assetify_onboarding_6_30_60_90_day_roadmap`; `assetify_pricing`; `assetify_privacy_policy`; `assetify_progress_levels_leaderboard`; `assetify_purchase_task_detail_checklist`; `assetify_quiz_completion`; `assetify_registration`; `assetify_reset_password`; `assetify_sandbox_asset_detail_simulated_trade`; `assetify_sandbox_historical_shock_scenarios`; `assetify_sandbox_scenario_results_luck_vs._skill`; `assetify_sandbox_seven_asset_catalogue`; `assetify_saved_deals_comparison`; `assetify_secure_document_vault_permissions`; `assetify_terms_of_service`; `assetify_tool_crypto_risk_tax_lab`; `assetify_tool_goal_planner`; `assetify_tool_life_event_stress_test`; `assetify_tool_multi_asset_allocation_planner`; `assetify_tool_rent_vs_buy`; `assetify_tool_sip_calculator`; `assetify_tool_tax_impact_simulator`; `assetify_tool_true_cost_of_ownership`; `assetify_virtual_sandbox_overview_portfolio`; `behavioural_learning_journal`; `behaviour_coach_adaptive_mastery`; `certification_assessment`; `certification_tracks`; `community_forum_expert_answers`; `due_diligence_simulator`; `family_co_buyer_dashboard`; `family_members_invites_permissions`; `live_market_data_dashboard`; `localinsightscompare.html`; `localinsightsdashboard.html`; `monthly_challenges_leaderboard`; `multilingual_voice_first_learning`; `offline_learning_downloads_sync`; `peer_case_study_library`; `productcheckcompare.html`; `productcheckdetail.html`; `productcheckdirectory.html`; `regulatory_editorial_review_workflow`; `regulatory_law_change_alert_feed`; `rule_change_detail_comparison`; `scamcasestudy.html`; `scamradarlibrary.html`; `scamreportmoderation.html`; `shared_vs._private_records_consent`; `staff_console_certificates_alerts_audit`; `staff_console_course_quiz_publishing`; `staff_console_moderation_sources_rules`; `staff_console_overview_users_permissions`; `verifiable_credential_passport`; `verified_mentor_directory_booking`; `webinars_live_q_a_replays`.

The blueprint establishes a warm ivory, forest-green and earthy-accent TERRAFORM system; Manrope/Inter with restrained Playfair Display; light and dark tokens; 8px spacing; a 248px desktop sidebar; responsive tablet drawer/mobile bottom navigation; and restrained borders/elevation. The 87 reference HTML files have CDN script references and inline scripts/event handlers. They are useful visual/interaction references but their hard-coded content and local interactions do not establish real persistence, endpoint behavior, permissions, or production integrations. Some references explicitly show sample/simulated values, seeded examples, and empty/error states.

## Dependencies and reusable components

The frontend foundation now has Next.js, React, TypeScript, Tailwind CSS, Lucide, app-shell styles, and Vitest/React Testing Library tests. `AuthenticatedShell` is the shared shell component; the 87 Stitch pages remain references and are not copied into production. A verified session provider, product routes, shadcn primitives, remaining service integrations, and PWA support are not yet implemented.

## Missing, incomplete, mocked, and inconsistent areas

- The shared frontend shell and test foundation now exist, but the production app still has no authenticated route integration, backend, session provider, API contracts, or data persistence. A development-only shell preview is isolated at `/preview/shell`.
- All 90 schema collections are a planned data model, not implemented API coverage. Seeded reference data does not imply read endpoints.
- Provider catalog entries and schedules are proposals, not running ingestion. Some seed registry rows create tension with the research guidance (for example Yahoo Finance is seeded although the catalog warns against its undocumented endpoints; CoinGecko is seeded with `authType: "none"` although the catalog describes a Demo key for that tier). Reconcile those before integration.
- Reference screens include hard-coded/sample/simulated data and forms/buttons with only local interactions. There is no verified persistence, auth flow, AI/OCR, market feed, payment, family-sharing, moderation, or staff workflow.
- Schema/blueprint scale (90 collections and 87 screens) greatly exceeds implementation evidence; a phased, vertical-slice build is needed.
- The API docs state MongoDB name and provider data flows, but there is no explicit versioned internal HTTP contract, pagination convention, error envelope, idempotency policy for requests, or auth scheme implemented.

## Security and architectural concerns

1. **Authentication/session controls are only a schema plan.** `users` includes `passwordHash`; `user_sessions` and verification tokens have TTL/hash fields. No password hashing, token entropy/hash, expiry/consumption, revocation, brute-force controls, role checks, or cookie/header policy exists in code.
2. **Sensitive document vault is not implemented.** The schema calls for encryption metadata and permissions, but no storage, encryption/key management, upload validation, malware scanning, retention/deletion, download authorization, or audit enforcement exists. Never treat UI labels as a security boundary.
3. **Authorization/privacy risk across family and staff surfaces.** Collections describe grants, consent, roles, and audit but no server-side ownership scoping or least-privilege checks exist. Public credential verification and user-facing errors also need explicit safe projections.
4. **Secrets and third-party terms.** No secret management exists. Provider credentials must remain server-side. Research notes license restrictions and non-commercial/evaluation limits for several market feeds; confirm rights before customer-facing use. Do not use Yahoo scraping as a production source.
5. **Financial data provenance and safety.** Curated, estimated, sample, delayed, and stale data must be labelled with source/timestamps. Avoid turning mock values into recommendations. Use decimal-safe currency math and preserve API/user/admin/calculated field ownership.
6. **Operational resilience is documentation only.** No rate limiting, validation, backoff, circuit breaker, cache, worker, monitoring, or sync-run audit implementation exists.
7. **Initialization/seed consistency.** `init_mongodb.js` builds broad indexes and critical validators but is not an application schema migration/versioning system. `seed_reference_data.js` uses `$set` on upsert, so reruns overwrite seeded fields; that differs from the API doc's general `[ADMIN]` non-overwrite sync rule unless the seed is intentionally authoritative. Review validator coverage and schema-vs-initializer alignment as collections evolve.

## Recommended implementation order

1. **Complete the authenticated foundation:** add the backend session/auth service and route guards; pass only backend-verified session users to the shell; define the REST contract and server-side staff authorization. Keep MongoDB as the source of truth.
2. **Harden the database foundation:** reconcile schema/init/seed definitions, indexes and validators; add explicit migration/version policy; validate decimal/time-series constraints; define ownership and data classification.
3. **Build auth and authorization first:** registration/login, verification/reset, session lifecycle, consent, role/ownership middleware, rate limits, and audit events. Secure staff/public projections.
4. **Deliver one vertical slice:** reference data + dashboard/course discovery/lesson progress/quiz end-to-end, with real API contracts and loading/empty/error states. Extract shared TERRAFORM shell, responsive navigation, forms, cards, tables, and tokens from the Stitch references.
5. **Add deterministic first-party features:** calculators, sandbox, deal checks and purchase journey using validated server-side calculations and explicit `sample`/`estimate` provenance.
6. **Add integrations selectively:** start with documented low-risk feeds (for example AMFI/Frankfurter/World Bank) behind backend adapters, sync-run logging, caching, freshness, attribution and last-good behavior. Verify licensing before each customer-facing feed.
7. **Build sensitive and collaborative features:** vault/family, AI/OCR/voice, scam/regulatory workflows, community, mentor/webinars, offline and staff console only after permissions, encryption, retention, moderation and audit controls are in place.
8. **Expand screen coverage in measurable slices:** map each screen to a contract, collections, authorization rules, and acceptance criteria; keep unimplemented screens clearly out of production navigation.

## Source references

- `docs/database/mongodb_schema.md` — 90-collection proposal and ownership/API envelope.
- `docs/database/init_mongodb.js` — MongoDB initialization, time-series collections, selected validators and indexes.
- `docs/database/seed_reference_data.js` — idempotent reference-data upserts.
- `docs/API_RESEARCH_AND_INTEGRATION_MAP/README.md` and `FREE_API_CATALOG.md` — provider research and proposed sync practices.
- `docs/stitch_assetify_design_system_blueprint/assetify_terraform_design_system.md` and 87 `*/code.html` files — visual system and screen references.
