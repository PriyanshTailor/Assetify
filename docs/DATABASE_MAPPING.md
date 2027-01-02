# MongoDB v2 database mapping

## Contract boundary

`docs/database/mongodb_schema.md` names exactly 90 collections across 13 domains. This is the current database contract. The initialization script creates a subset explicitly (including time-series collections) and indexes can create collections implicitly; that is not proof of application behavior. The seed script populates eight reference-data groups. No application MongoDB runtime/API is implemented. Every mapping below is intended ownership, not a live query path.

## Exact collection inventory by schema domain

| Domain | Exact collections |
|---|---|
| Reference, geography, FX & API sync tracking (7) | `asset_classes`, `cities`, `data_sources`, `data_sync_runs`, `fx_rates`, `local_insight_metrics`, `local_insight_timeseries` |
| Identity, auth, billing & onboarding (7) | `users`, `user_sessions`, `auth_verification_tokens`, `user_consents`, `subscription_plans`, `user_subscriptions`, `learning_roadmaps` |
| Learning, voice, offline & AR/VR (18) | `concepts`, `courses`, `lessons`, `quizzes`, `enrollments`, `lesson_progress`, `quiz_attempts`, `user_concept_mastery`, `xp_ledger`, `badges`, `challenges`, `challenge_participants`, `leaderboard_snapshots`, `offline_packs`, `user_offline_downloads`, `sync_queue_conflicts`, `voice_queries`, `ar_vr_sample_properties` |
| Certifications & credentials (3) | `certification_tracks`, `assessment_attempts`, `credentials` |
| Virtual sandbox & asset health (7) | `sandbox_portfolios`, `sandbox_assets`, `sandbox_asset_prices`, `sandbox_transactions`, `shock_scenarios`, `shock_scenario_runs`, `asset_health_scores` |
| Financial tools & product check (5) | `financial_tool_definitions`, `calculator_runs`, `financial_products`, `product_nav_history`, `product_comparisons` |
| Deal check & due diligence simulator (4) | `deal_checks`, `deal_comparisons`, `dd_simulator_scenarios`, `dd_simulator_runs` |
| Family, encrypted vault & purchase journey (8) | `family_groups`, `vault_documents`, `access_requests`, `private_notes`, `purchase_journeys`, `purchase_tasks`, `purchase_approval_checkpoints`, `purchase_activity_logs` |
| AI advisor, RAG, graph, OCR & negotiation (8) | `ai_knowledge_documents`, `ai_knowledge_chunks`, `ai_conversations`, `ai_messages`, `knowledge_graph_nodes`, `legal_ocr_jobs`, `negotiation_scenarios`, `negotiation_sessions` |
| Behaviour coach & journal (3) | `behavioural_patterns`, `user_behaviour_observations`, `behaviour_journal_entries` |
| Scam radar & regulatory rules (6) | `scam_patterns`, `user_scam_checklist_progress`, `scam_reports`, `official_verification_portals`, `regulatory_rules`, `regulatory_rule_versions` |
| Community, case studies, mentors & webinars (10) | `forum_threads`, `forum_replies`, `content_reports`, `peer_case_studies`, `mentors`, `mentor_availability_slots`, `mentor_bookings`, `webinars`, `webinar_registrations`, `webinar_questions` |
| Market feeds, notifications & audit (4) | `market_feed_snapshots`, `system_notification_controls`, `notifications`, `audit_logs` |

## Product module mapping

| Module / screen families | Exact v2 collections | Ownership and important boundary |
|---|---|---|
| Public content, asset classes, pricing | `asset_classes`, `subscription_plans`, optionally `users`, `user_subscriptions` for the signed-in view | Public copy can remain static. Pricing/entitlement reads need first-party server contracts; payment processing is absent. |
| Registration, login, email verification, reset | `users`, `user_sessions`, `auth_verification_tokens`, `user_consents` | First-party authentication. Password hashes and token hashes only; never return them. |
| Onboarding and roadmap | `users`, `user_consents`, `cities`, `asset_classes`, `learning_roadmaps`, `courses`, `lessons`, optionally `ai_conversations`, `ai_messages` | User-owned preferences and consent; roadmap generation is a first-party operation and optional AI dependency. |
| Dashboard, progress, challenges | `users`, `learning_roadmaps`, `enrollments`, `lesson_progress`, `quiz_attempts`, `xp_ledger`, `badges`, `challenges`, `challenge_participants`, `leaderboard_snapshots`, `notifications`, optional `sandbox_portfolios` | Aggregate only authorized user records; leaderboard must apply defined visibility/privacy. XP writes require server-side rules. |
| Learning and revision | `concepts`, `courses`, `lessons`, `quizzes`, `enrollments`, `lesson_progress`, `quiz_attempts`, `user_concept_mastery`, `xp_ledger` | Content is staff curated; attempts and progress are user owned, anti-replay/duplicate reward rules are server-side. |
| Certifications | `certification_tracks`, `assessment_attempts`, `credentials`, `users` | Assessment and issuance/revocation are first-party; public verification needs a minimal allowlisted projection. |
| Sandbox and asset health | `sandbox_portfolios`, `sandbox_assets`, `sandbox_asset_prices`, `sandbox_transactions`, `shock_scenarios`, `shock_scenario_runs`, `asset_health_scores` | Simulated-only. No order execution, brokerage or money movement. Mark input provenance and stale values. |
| Calculators | `financial_tool_definitions`, `calculator_runs`, with applicable `cities`, `asset_classes`, `fx_rates`, `local_insight_metrics`, `regulatory_rules`, `regulatory_rule_versions`, `financial_products` | Deterministic calculations are first-party. Validate all inputs and label assumptions, effective date, limitations and user-provided vs. curated data. |
| Product checks and markets | `financial_products`, `product_nav_history`, `product_comparisons`, `market_feed_snapshots`, `data_sources`, `data_sync_runs`, `fx_rates` | No schema collections named `product_price_history` or `market_snapshots`; use exact collections above. Provider ingestion is server-side and licensed. |
| Local insights | `cities`, `local_insight_metrics`, `local_insight_timeseries`, `market_feed_snapshots`, `data_sources`, `data_sync_runs` | No verified comprehensive free neighborhood property feed. Preserve source, period, methodology and actual/estimate/sample distinction. |
| Deal check and diligence | `deal_checks`, `deal_comparisons`, `dd_simulator_scenarios`, `dd_simulator_runs`, applicable `cities`, `financial_products`, `local_insight_metrics`, `regulatory_rules` | Evaluation is educational and evidence-limited, not legal/title verification or an investment recommendation. |
| Purchase journey, family and vault | `purchase_journeys`, `purchase_tasks`, `purchase_approval_checkpoints`, `purchase_activity_logs`, `family_groups`, `vault_documents`, `access_requests`, `private_notes`, `user_consents`, `audit_logs` | Record-level grants, ownership, consent, encryption, retention and audit must be enforced server-side. No upload service exists. |
| AI, legal analysis, negotiation | `ai_knowledge_documents`, `ai_knowledge_chunks`, `ai_conversations`, `ai_messages`, `knowledge_graph_nodes`, `legal_ocr_jobs`, `negotiation_scenarios`, `negotiation_sessions` | Treat prompts, uploads, retrievals and model outputs as untrusted; citations, uncertainty, consent and access scope required. No model/OCR backend exists. |
| Behaviour coaching | `behavioural_patterns`, `user_behaviour_observations`, `behaviour_journal_entries`, plus `user_concept_mastery`, `sandbox_transactions` where relevant | Private reflection by default; do not turn observed behavior into advice or public ranking. |
| Scam and regulatory content | `scam_patterns`, `user_scam_checklist_progress`, `scam_reports`, `official_verification_portals`, `regulatory_rules`, `regulatory_rule_versions`, `notifications`, `data_sources`, `data_sync_runs`, `audit_logs` | Editorial verification and official citations required. No `regulatory_updates`/`regulatory_sources` collections exist in v2. |
| Community, mentors and webinars | `forum_threads`, `forum_replies`, `content_reports`, `peer_case_studies`, `mentors`, `mentor_availability_slots`, `mentor_bookings`, `webinars`, `webinar_registrations`, `webinar_questions`, `users` | Moderation, booking conflicts, consent, role and ownership are first-party. Redact user data in public case studies. |
| Offline, voice, AR/VR | `offline_packs`, `user_offline_downloads`, `sync_queue_conflicts`, `voice_queries`, `ar_vr_sample_properties`, and learning collections | Offline cache must not grant access after revocation. Voice consent/retention and device fallback must be explicit. AR properties are sample records. |
| Staff console | Domain records above, especially `users`, learning/credential collections, `content_reports`, `scam_reports`, `data_sources`, `data_sync_runs`, `regulatory_rule_versions`, `system_notification_controls`, `notifications`, `audit_logs` | Collection existence grants no permissions. Enforce roles and scope in backend on every operation. |

## Schema vs. initializer/seed observations

- The schema documents 90 collections. Initialization creates selected time-series collections and validators and creates many indexes; do not infer endpoint existence from this.
- Seed upserts populate reference data in eight groups: asset classes, cities, sources, plans, tool definitions, behavior patterns, official verification portals and notification controls.
- Seed provider definitions and the integration research are not perfectly aligned (notably Yahoo Finance and CoinGecko auth/commercial-use notes). Resolve provider and license decisions before ingestion.
- Review indexes, validator coverage, schema versioning/migration policy and seed authority before production writes. Rerunning `$set` upserts can overwrite seeded fields.

## Mapping rule

Each screen-to-collection entry is an intended data ownership mapping. `SCREEN_INVENTORY.md` and this file do not assert that a collection is initialized, populated, queried, or available through an API. No collection or field may be invented during implementation.
