# Stitch screen mapping

## How to use this map

This documents the 87 reference screens in `docs/stitch_assetify_design_system_blueprint/` (also present in the supplied ZIP). Each original filename is preserved. Routes are proposed product routes because this repository has no frontend router or application implementation. Collection references describe intended mappings from [`CODEX_PROJECT_CONTEXT.md`](CODEX_PROJECT_CONTEXT.md); none of these screens currently has an implemented ASSETIFY API or persisted screen behavior.

The HTML is a visual and content reference only. Do not port embedded scripts, CDN code, fake/local API behavior, static sample identities/prices/results, or a standalone page as production behavior. Implement shared components and safe server contracts separately.

State abbreviations used per screen:

- **L** loading: skeleton/progress while authorized data is fetched.
- **E** empty: purposeful first-use/no-results state and next action.
- **Err** error: safe explanation, retry/fallback, and preserved input where relevant.
- **AD** access denied: sign-in or role/ownership denial, with no protected data rendered.
- **—** not applicable (e.g. static public page); interactive flows still need field-level validation where indicated.

For screens with multiple data sources, render partial sections with provenance/freshness where safe instead of hiding all content when one source fails. Never show mock content as a successful live response.

## TERRAFORM design-system source

Read `docs/stitch_assetify_design_system_blueprint/assetify_terraform_design_system.md` in full. Preserve its visual intent:

- Warm ivory `#F7F5EF`, forest `#244638`, sage `#74866A`, terracotta `#B86F4B`, antique brass `#C49A58`; seven muted asset category accents used as small indicators. Semantic green means a real positive outcome; loss, warning, and XP use separate tokens. Both light and deep charcoal-green dark themes are specified.
- Manrope for headings/KPIs, Inter for body/interface/table text, Playfair Display sparingly for editorial moments; use tabular numerals for finance, percentages, XP, and dates.
- 8px spacing base (4px half steps); desktop 248px collapsible sidebar, compact top bar, max 1440px/12 columns/32px padding; tablet 8 columns/24px with drawer; mobile 4 columns/16px with bottom navigation.
- Fine borders and tonal surface layers, restrained shadows, crisp 4/8/12/16px shapes and pill status/avatar shapes. Motion is calm (120ms state change, 240ms enter), with `prefers-reduced-motion` respected.
- Sentence case; calm plain language; specific verb-noun action labels; clear currency/date formatting. Avoid neon, blue-purple gradients, generic glass effects, decorative success green, and cartoonish coin art.

The Markdown names `components/badge.html`, `button.html`, `card.html`, and `typography.html` sticker sheets, but those referenced files are absent from this checkout/ZIP. Treat the Markdown as design guidance, not as evidence that reusable code already exists.

## Screen-by-screen inventory

### Public, account, and onboarding

| Original filename | Module / proposed route | Purpose; key sections, components, interactions | Context mapping | Required states | Depends on |
|---|---|---|---|---|---|
| `assetify_landing_page/code.html` | Public `/` | Explain asset literacy proposition; hero, seven asset classes, product proof, CTA/nav. CTA to register or learn. | Static; optionally `asset_classes` | —; Err for optional dynamic catalog | About, Features, Registration |
| `assetify_about/code.html` | Public `/about` | Mission and education-first explanation; editorial hero and physical/financial asset story. | Static; `asset_classes` only if dynamic | — | Landing |
| `assetify_features/code.html` | Public `/features` | Feature overview for learning, sandbox, tools, diligence; feature cards/CTA. | Static; possible `financial_tool_definitions`, `asset_classes` | L/E/Err only for dynamic feature catalog; otherwise — | Landing, tool directory |
| `assetify_asset_classes/code.html` | Public learning `/learn/asset-classes` | Introduce seven categories with category cards and detail links. | `asset_classes`, `courses` | L/E/Err | Course discovery, sandbox catalog |
| `assetify_pricing/code.html` | Public billing `/pricing` | Compare Explorer/Pro plan capabilities and select plan. | `subscription_plans`, optionally `user_subscriptions` | L/E/Err; AD for authenticated checkout/plan actions | Registration, Dashboard |
| `assetify_privacy_policy/code.html` | Legal `/privacy` | Explain collection, use, consent, sharing and retention. Static legal copy. | Static; links to `user_consents`, `vault_documents` policy behavior | — | Registration, Consent |
| `assetify_terms_of_service/code.html` | Legal `/terms` | Explain educational scope, sandbox/calculator limitations and terms. Static copy. | Static | — | Registration, Sandbox, Tools |
| `assetify_registration/code.html` | Auth `/register` | Create account; identity fields, password, terms/consent, submit. | `users`, `auth_verification_tokens`, `user_consents`; no implemented API | L/Err; E as no account? field validation; AD if already signed in | Privacy, Terms, Email verification, Onboarding 1 |
| `assetify_login/code.html` | Auth `/login` | Sign in; email/password, remember/session behavior, forgot-password link. | `users`, `user_sessions`; no implemented API | L/Err; AD for suspended/unverified/role restriction; E for no account guidance | Registration, Forgot password, Dashboard |
| `assetify_email_verification/code.html` | Auth `/verify-email` | Verify address with token/resend action. | `auth_verification_tokens`, `users` | L/Err; E invalid/expired token; AD when token/user mismatch | Registration, Login, Onboarding 1 |
| `assetify_forgot_password/code.html` | Auth `/forgot-password` | Request password reset with email form. | `auth_verification_tokens`, `users` | L/Err; E generic privacy-preserving confirmation; — for public | Login, Reset password |
| `assetify_reset_password/code.html` | Auth `/reset-password` | Set and confirm a new password from reset token. | `auth_verification_tokens`, `users`, `user_sessions` | L/Err; E expired/consumed token; AD invalid token | Forgot password, Login |
| `assetify_onboarding_1_welcome_consent/code.html` | Onboarding `/onboarding/welcome` | Welcome, educational-scope notice, privacy/consent choices, continue. | `user_consents`, `users` | L/Err; AD if unauthenticated | Registration, Onboarding 2 |
| `assetify_onboarding_2_language_city/code.html` | Onboarding `/onboarding/preferences` | Choose language and city/localization. | `users`, `cities` | L/E/Err; AD | Onboarding 1, Onboarding 3 |
| `assetify_onboarding_3_asset_interests_budget/code.html` | Onboarding `/onboarding/interests` | Select asset classes and optional evaluation scale/budget. | `users`, `asset_classes` | L/E/Err; AD; validation for optional numeric input | Onboarding 2, Onboarding 4 |
| `assetify_onboarding_4_goals_knowledge/code.html` | Onboarding `/onboarding/goals` | Capture goals and self-assessed knowledge. | `users`, `concepts`, `learning_roadmaps` | L/Err; AD | Onboarding 3, Roadmap generation |
| `assetify_onboarding_5_ai_roadmap_generation/code.html` | Onboarding `/onboarding/roadmap/generate` | Show roadmap generation progress and fallback path. | `learning_roadmaps`, `ai_conversations`, `ai_messages` | L/Err; E fallback/manual plan; AD | Onboarding 4, Roadmap review |
| `assetify_onboarding_6_30_60_90_day_roadmap/code.html` | Onboarding `/onboarding/roadmap` | Review 30/60/90-day milestones and approve/edit plan. | `learning_roadmaps`, `courses`, `lessons` | L/E/Err; AD | Generation, Dashboard, Course discovery |

### Dashboard, learning, progress, and credentials

| Original filename | Module / proposed route | Purpose; key sections, components, interactions | Context mapping | Required states | Depends on |
|---|---|---|---|---|---|
| `assetify_main_dashboard/code.html` | Dashboard `/dashboard` | Personalized overview, daily focus, progress, portfolio/insight cards and quick links. | `users`, `learning_roadmaps`, `enrollments`, `lesson_progress`, `notifications`, optional `sandbox_portfolios` | L/E/Err/AD; screen includes a progress error example | Login, Onboarding, Learning, Sandbox |
| `assetify_learn_course_discovery/code.html` | Learn `/learn/courses` | Find courses/tracks; category filters, search, cards, enroll/open actions. | `courses`, `certification_tracks`, `enrollments`, `asset_classes` | L/E/Err/AD for enrollment action | Asset classes, Course detail |
| `assetify_course_detail_syllabus/code.html` | Learn `/learn/courses/:slug` | Course overview and ordered syllabus; expand modules, enroll/continue. | `courses`, `lessons`, `quizzes`, `enrollments`, `lesson_progress` | L/E/Err/AD for enrollment/content | Discovery, Lesson player |
| `assetify_lesson_player/code.html` | Learn `/learn/lessons/:lessonId` | Lesson content, objectives, progress, next/back and optional audio. | `lessons`, `lesson_progress`, `courses`, `enrollments`, `xp_ledger` | L/E/Err/AD | Course detail, Quiz completion, Offline downloads |
| `assetify_quiz_completion/code.html` | Learn `/learn/quizzes/:quizId/result` | Show submitted answer/result, explanation, completion and next step. | `quizzes`, `quiz_attempts`, `lesson_progress`, `xp_ledger`, `badges` | L/E/Err/AD; E if no attempt | Lesson player, Progress |
| `assetify_adaptive_mastery_revision/code.html` | Learn `/learn/revision` | Mastery by concept, revision schedule/cards, start review. | `user_concept_mastery`, `concepts`, `quiz_attempts`, `lesson_progress` | L/E/Err/AD | Lesson player, Behaviour coach |
| `assetify_progress_levels_leaderboard/code.html` | Progress `/progress` | XP, level/streak, badges and leaderboard views. | `users`, `xp_ledger`, `badges`, `leaderboard_snapshots`, `challenge_participants` | L/E/Err/AD | Dashboard, Monthly challenges, Certifications |
| `certification_tracks/code.html` | Credentials `/certifications` | Browse six certification tracks and requirements. | `certification_tracks`, `assessment_attempts`, `credentials` | L/E/Err/AD for personal progress | Course discovery, Assessment |
| `certification_assessment/code.html` | Credentials `/certifications/:track/assessment` | Instructions/honor code, question flow, submit assessment. | `certification_tracks`, `assessment_attempts`, `credentials`, `xp_ledger` | L/E/Err/AD; resume/submit confirmation | Certification tracks, Verification, Passport |
| `assetify_certificate_verification/code.html` | Public credentials `/verify/:code` | Public lookup and validity result for credential. | `credentials`; safe public projection only | L/E/Err; AD only if restricted lookup policy | Assessment, Passport |
| `verifiable_credential_passport/code.html` | Credentials `/account/credentials` | User credential list, verification IDs/QR and share/print affordance. | `credentials`, `users` | L/E/Err/AD | Certification tracks, Verification |
| `behaviour_coach_adaptive_mastery/code.html` | Coaching `/learn/coach` | Concept mastery trends and simulated-decision patterns; review prompt. | `behavioural_patterns`, `user_behaviour_observations`, `user_concept_mastery`, `behaviour_journal_entries` | L/E/Err/AD | Sandbox results, Journal, Revision |
| `behavioural_learning_journal/code.html` | Coaching `/learn/journal` | Reflect on decisions; filter entries and record/view rationale. | `behaviour_journal_entries`, `user_behaviour_observations`, `sandbox_transactions` | L/E/Err/AD | Sandbox, Behaviour coach |
| `monthly_challenges_leaderboard/code.html` | Progress `/challenges` | Active challenge cards, participation/progress and leaderboard. | `challenges`, `challenge_participants`, `leaderboard_snapshots`, `xp_ledger` | L/E/Err/AD | Progress, Course/quiz completion |

### Sandbox, tools, products, and local insights

| Original filename | Module / proposed route | Purpose; key sections, components, interactions | Context mapping | Required states | Depends on |
|---|---|---|---|---|---|
| `assetify_virtual_sandbox_overview_portfolio/code.html` | Sandbox `/sandbox` | Portfolio value/allocation, cash, positions and sync status. | `sandbox_portfolios`, `sandbox_assets`, `sandbox_transactions`, `sandbox_asset_prices` | L/E/Err/AD; preserve stale/fallback labels | Login, Asset catalogue, Asset detail |
| `assetify_sandbox_seven_asset_catalogue/code.html` | Sandbox `/sandbox/assets` | Browse/filter seven simulated asset classes and open an asset. | `sandbox_assets`, `asset_classes`, `sandbox_asset_prices` | L/E/Err/AD; sample data labelled | Sandbox overview, Asset detail |
| `assetify_sandbox_asset_detail_simulated_trade/code.html` | Sandbox `/sandbox/assets/:symbol` | Asset detail/risk notes and simulated buy/sell order. | `sandbox_assets`, `sandbox_asset_prices`, `sandbox_portfolios`, `sandbox_transactions` | L/E/Err/AD; validation and insufficient-cash state | Catalogue, Sandbox overview, Scenario results |
| `assetify_sandbox_historical_shock_scenarios/code.html` | Sandbox `/sandbox/scenarios` | Choose educational shock scenarios, inspect assumptions and run. | `shock_scenarios`, `shock_scenario_runs`, `sandbox_portfolios`, `sandbox_transactions` | L/E/Err/AD; explain unavailable/simulated input | Sandbox overview, Scenario results |
| `assetify_sandbox_scenario_results_luck_vs._skill/code.html` | Sandbox `/sandbox/scenarios/:runId` | Compare simulated path/baselines; luck-vs-skill and behavioral feedback. | `shock_scenario_runs`, `sandbox_transactions`, `sandbox_asset_prices`, `user_behaviour_observations`, `asset_health_scores` | L/E/Err/AD; mark simulated | Shock scenarios, Behaviour coach, Journal |
| `asset_health_score_0_850/code.html` | Insights `/asset-health` | Show 0–850 score history and weighted components. | `asset_health_scores`, `users`, optional `financial_products` | L/E/Err/AD; explain no score yet | Dashboard, Sandbox, Product checks |
| `assetify_financial_tools_directory/code.html` | Tools `/tools` | Search/filter calculators and scenario labs; open tool. | `financial_tool_definitions`, `calculator_runs` | L/E/Err; AD for saved runs | Landing, Individual tools |
| `assetify_tool_sip_calculator/code.html` | Tools `/tools/sip` | SIP/step-up inputs, calculate contribution/corpus and save result. | `financial_tool_definitions`, `calculator_runs` | L/E/Err; AD for save/history; validate inputs | Tool directory, Goal planner |
| `assetify_tool_goal_planner/code.html` | Tools `/tools/goal-planner` | Goal target, inflation-adjusted corpus and milestones. | `financial_tool_definitions`, `calculator_runs`, optionally `learning_roadmaps` | L/E/Err; AD for save/history | Tool directory, SIP calculator, Dashboard |
| `assetify_tool_life_event_stress_test/code.html` | Tools `/tools/life-event-stress-test` | Household reserve and shock inputs; stress result. | `financial_tool_definitions`, `calculator_runs` | L/E/Err; AD for save/history | Tool directory, Goal planner |
| `assetify_tool_multi_asset_allocation_planner/code.html` | Tools `/tools/allocation` | Capital and seven-class weights; calculate allocation/risk. | `financial_tool_definitions`, `calculator_runs`, `asset_classes` | L/E/Err; AD for save; validate weights | Tool directory, Sandbox catalogue |
| `assetify_tool_rent_vs_buy/code.html` | Tools `/tools/rent-vs-buy` | Housing assumptions, city and investment alternatives; compare net wealth. | `financial_tool_definitions`, `calculator_runs`, `cities`, `local_insight_metrics` | L/E/Err; AD for save; show source assumptions | Tool directory, Local insights |
| `assetify_tool_tax_impact_simulator/code.html` | Tools `/tools/tax-impact` | Inputs for realized gain/regime; show pre/post-tax scenario. | `financial_tool_definitions`, `calculator_runs`, `regulatory_rules`, `regulatory_rule_versions` | L/E/Err; AD for save; disclose effective date/source | Tool directory, Rule detail |
| `assetify_tool_true_cost_of_ownership/code.html` | Tools `/tools/true-cost` | Asset and ownership cost inputs; itemized cost total. | `financial_tool_definitions`, `calculator_runs`, `cities`, `local_insight_metrics` | L/E/Err; AD for save; sample assumptions labelled | Tool directory, Deal check, Local insights |
| `assetify_tool_crypto_risk_tax_lab/code.html` | Tools `/tools/crypto-risk-tax` | VDA transactions, drawdown and tax scenario. | `financial_tool_definitions`, `calculator_runs`, `financial_products`, `regulatory_rules` | L/E/Err; AD for save; effective date and source | Tool directory, Market dashboard |
| `live_market_data_dashboard/code.html` | Market `/markets` | Source-labelled indices/asset quotes, change and freshness. | `market_feed_snapshots`, `financial_products`, `product_nav_history`, `fx_rates`, `data_sources` | L/E/Err; AD only for private personalization; stale/unavailable state | Product directory, Local insights, Sandbox |
| `localinsightsdashboard.html/code.html` | Insights `/insights/local` | City/locality map, price/yield trends and data caveats. | `cities`, `local_insight_metrics`, `local_insight_timeseries`, `market_feed_snapshots` | L/E/Err; stale/sample source labels; — access public if policy | City comparison, Rent-vs-buy, Deal check |
| `localinsightscompare.html/code.html` | Insights `/insights/compare` | Compare five cities/cost metrics; detail and report preview. | `cities`, `local_insight_metrics`, `local_insight_timeseries` | L/E/Err; partial city data explained | Local dashboard, Rent-vs-buy |
| `productcheckdirectory.html/code.html` | Products `/products` | Discover/filter fund and financial products. | `financial_products`, `product_nav_history`, `data_sources` | L/E/Err; source freshness | Product detail, Product comparison |
| `productcheckdetail.html/code.html` | Products `/products/:productId` | Structural breakdown, fees, plan differences, methodology/NAV freshness. | `financial_products`, `product_nav_history`, `market_feed_snapshots`, `data_sources` | L/E/Err; stale/history-unavailable state | Product directory, Product comparison |
| `productcheckcompare.html/code.html` | Products `/products/compare` | Side-by-side selected products and comparison workspace. | `financial_products`, `product_nav_history`, `product_comparisons` | L/E/Err; E fewer than two products; AD for saved comparisons | Product directory, Product detail |

### Deals, purchase, vault, family, and due diligence

| Original filename | Module / proposed route | Purpose; key sections, components, interactions | Context mapping | Required states | Depends on |
|---|---|---|---|---|---|
| `assetify_deal_check_copilot_multi_step_intake/code.html` | Deals `/deal-check/new` | Multi-step asset category/details/price/seller intake; submit evaluation. | `deal_checks`, `asset_classes`, `cities` | L/Err; validation; AD; E not applicable | Deal reports, Saved comparison |
| `assetify_deal_check_report_real_estate/code.html` | Deals `/deal-check/:id/real-estate` | Property evaluation, confidence/data-unavailable caveats, risk findings. | `deal_checks`, `local_insight_metrics`, `cities`, `regulatory_rules` | L/E/Err/AD; low-confidence/unavailable are explicit result states | Intake, Saved comparison, Purchase journey |
| `assetify_deal_check_report_automobile/code.html` | Deals `/deal-check/:id/automobile` | Vehicle valuation/check report and feed availability. | `deal_checks`, `local_insight_metrics`, `sandbox_assets` | L/E/Err/AD; low confidence/sample valuation clearly labelled | Intake, Saved comparison, Purchase journey |
| `assetify_saved_deals_comparison/code.html` | Deals `/deal-check/saved/compare` | Compare saved property/vehicle checks side by side. | `deal_checks`, `deal_comparisons` | L/E/Err/AD; E no saved deals/selection | Deal reports, Purchase journey |
| `due_diligence_simulator/code.html` | Diligence `/due-diligence/simulator` | Practice scenario and verification checklist; choose decisions. | `dd_simulator_scenarios`, `dd_simulator_runs`, `xp_ledger` | L/E/Err/AD | Deal intake, Purchase task, Scam radar |
| `assetify_my_purchase_journey_6_stage_overview/code.html` | Purchase `/purchase/journeys/:id` | Six-stage project timeline and task status. | `purchase_journeys`, `purchase_tasks`, `purchase_approval_checkpoints`, `purchase_activity_logs` | L/E/Err/AD; E no journey with create CTA | Deal check, Task detail, Family dashboard |
| `assetify_purchase_task_detail_checklist/code.html` | Purchase `/purchase/journeys/:id/tasks/:taskId` | Checklist, notes, evidence and completion status. | `purchase_tasks`, `purchase_activity_logs`, `vault_documents`, `purchase_approval_checkpoints` | L/E/Err/AD; E no checklist items; upload/ownership errors | Journey overview, Vault, Family dashboard |
| `assetify_secure_document_vault_permissions/code.html` | Vault `/vault` | Document list/detail, grants and permission management. | `vault_documents`, `access_requests`, `private_notes`, `family_groups`, `audit_logs` | L/E/Err/AD; upload/permission failure; secure no-preview fallback | Family permissions, Consent, Purchase tasks |
| `family_co_buyer_dashboard/code.html` | Family `/family` | Group activity, shared purchase and co-buyer summary. | `family_groups`, `purchase_journeys`, `purchase_tasks`, `deal_checks`, `vault_documents` | L/E/Err/AD by membership and per-record grants | Invites, Consent, Purchase journey |
| `family_members_invites_permissions/code.html` | Family `/family/members` | Invite/remove members and review scoped permissions. | `family_groups`, `user_consents`, `access_requests`, `audit_logs` | L/E/Err/AD; invite/token errors | Family dashboard, Shared/private consent, Vault |
| `shared_vs._private_records_consent/code.html` | Family `/family/consent` | Confirm explicit sharing for a selected record; explain consequences. | `user_consents`, `family_groups`, `vault_documents`, `audit_logs` | L/E/Err/AD; E no pending share; revoke/deny outcome | Family members, Vault |

### AI, voice, offline, AR/VR, and community

| Original filename | Module / proposed route | Purpose; key sections, components, interactions | Context mapping | Required states | Depends on |
|---|---|---|---|---|---|
| `aiadvisor.html/code.html` | AI `/ai/advisor` | Educational question/chat, history and trust/source panel. | `ai_conversations`, `ai_messages`, `ai_knowledge_chunks`, `ai_knowledge_documents` | L/E/Err/AD; provider quota/fallback and no-citation states | Knowledge graph, Learning, Regulatory alerts |
| `aiknowledgegraph.html/code.html` | AI `/ai/knowledge-graph` | Explore linked asset concepts and true-cost relationships. | `knowledge_graph_nodes`, `concepts`, `ai_knowledge_documents` | L/E/Err; AD if staff-only nodes | AI advisor, Asset classes |
| `ai_legal_document_analyser/code.html` | AI/Diligence `/ai/legal-analyser` | Secure upload, OCR status, extracted clauses/red flags and rerun action. | `legal_ocr_jobs`, `vault_documents`, `audit_logs` | L/E/Err/AD; unsupported/oversize/upload/OCR failure | Vault, Purchase tasks, AI advisor |
| `ai_negotiation_trainer_scenarios/code.html` | AI practice `/practice/negotiation` | Choose real-estate/automobile roleplay scenario and goals. | `negotiation_scenarios`, `negotiation_sessions` | L/E/Err/AD | Roleplay, Performance report, Deal check |
| `ai_negotiation_trainer_roleplay/code.html` | AI practice `/practice/negotiation/:sessionId` | Scenario context, turns and user response interaction. | `negotiation_sessions`, `negotiation_scenarios`, `ai_messages`, `xp_ledger` | L/E/Err/AD; AI unavailable fallback | Scenarios, Performance report, Journal |
| `ai_negotiation_trainer_performance_report/code.html` | AI practice `/practice/negotiation/:sessionId/report` | Score and dimension feedback, review session and retry. | `negotiation_sessions`, `behaviour_journal_entries`, `user_behaviour_observations` | L/E/Err/AD | Roleplay, Behaviour coach |
| `multilingual_voice_first_learning/code.html` | Learning `/learn/voice` | Language choice, voice question input and transcript/result. | `voice_queries`, `lessons`, `ai_conversations`, `ai_messages` | L/E/Err/AD; permission denied/unclear audio shown; text fallback | Lesson player, AI advisor, Offline learning |
| `offline_learning_downloads_sync/code.html` | Learning `/learn/offline` | Download course packs, show queued updates and resolve sync conflicts. | `offline_packs`, `user_offline_downloads`, `sync_queue_conflicts`, `lesson_progress` | L/E/Err/AD; offline, quota, conflict states | Course detail, Lesson player, Voice learning |
| `ar_vr_property_walkthrough/code.html` | Property `/property/walkthrough` | Browse sample property walkthroughs and room/asset context. | `ar_vr_sample_properties`, `purchase_journeys` | L/E/Err; unsupported device fallback; AD for private journey | Purchase journey, Deal check |
| `community_forum_expert_answers/code.html` | Community `/community` | Browse threads/answers and start a structured discussion. | `forum_threads`, `forum_replies`, `content_reports`, `users` | L/E/Err; AD for posting; moderation state | Peer cases, Login |
| `peer_case_study_library/code.html` | Community `/community/case-studies` | Browse anonymized buyer cases and outcomes. | `peer_case_studies`, `asset_classes` | L/E/Err | Forum, Due diligence simulator |
| `verified_mentor_directory_booking/code.html` | Community `/mentors` | Browse verified mentors, slots and request booking. | `mentors`, `mentor_availability_slots`, `mentor_bookings` | L/E/Err; AD for booking; slot conflict state | Login, Webinar/community |
| `webinars_live_q_a_replays/code.html` | Community `/webinars` | Browse live/upcoming/replay sessions; register and ask questions. | `webinars`, `webinar_registrations`, `webinar_questions` | L/E/Err; AD for registration/question; full/cancelled states | Login, Mentor/community |

### Scams, regulation, and staff

| Original filename | Module / proposed route | Purpose; key sections, components, interactions | Context mapping | Required states | Depends on |
|---|---|---|---|---|---|
| `scamradarlibrary.html/code.html` | Safety `/safety/scams` | Search/filter scam patterns by asset and risk; open guidance. | `scam_patterns`, `user_scam_checklist_progress`, `official_verification_portals` | L/E/Err; AD only for personal checklist | Scam case study, Report scam, Deal check |
| `scamcasestudy.html/code.html` | Safety `/safety/scams/:slug` | Explain a scam's steps, warning signs and protective checklist. | `scam_patterns`, `user_scam_checklist_progress`, `official_verification_portals` | L/E/Err; AD for saving progress | Scam library, Due diligence simulator |
| `scamreportmoderation.html/code.html` | Safety `/safety/scam-reports` | Submit report, show tracking/verification status; moderation view is role-gated. | `scam_reports`, `content_reports`, `audit_logs` | L/E/Err; AD for staff queue; E no reports | Scam library, Staff moderation |
| `regulatory_law_change_alert_feed/code.html` | Regulation `/regulatory/alerts` | Browse rule-change alerts and effective dates. | `regulatory_rules`, `regulatory_rule_versions`, `notifications` | L/E/Err; AD if subscriptions/settings private | Rule detail, AI advisor, Tax tool |
| `rule_change_detail_comparison/code.html` | Regulation `/regulatory/rules/:ruleCode` | Explain old/new rule and compare impacts. | `regulatory_rules`, `regulatory_rule_versions`, `ai_knowledge_documents` | L/E/Err; AD only for internal drafts | Alert feed, Tax tool, Staff review |
| `regulatory_editorial_review_workflow/code.html` | Staff regulation `/staff/regulatory/review` | Review/approve rule versions and source evidence. | `regulatory_rules`, `regulatory_rule_versions`, `ai_knowledge_documents`, `audit_logs` | L/E/Err/AD (editor/admin role) | Alert feed, Staff moderation/sources |
| `staff_console_overview_users_permissions/code.html` | Staff `/staff/users` | Staff overview, user search and role/permission management. | `users`, `user_sessions`, `family_groups`, `audit_logs` | L/E/Err/AD (admin only); E no matching users | Login, Staff certificate/audit |
| `staff_console_course_quiz_publishing/code.html` | Staff `/staff/content` | Build/review/publish courses, lessons and quizzes. | `courses`, `lessons`, `quizzes`, `concepts`, `audit_logs` | L/E/Err/AD (editor/admin); draft/empty queue | Course discovery, Assessment |
| `staff_console_moderation_sources_rules/code.html` | Staff `/staff/operations` | Moderate reports; manage source freshness, knowledge documents and rule versions. | `content_reports`, `scam_reports`, `data_sources`, `data_sync_runs`, `ai_knowledge_documents`, `regulatory_rule_versions`, `audit_logs` | L/E/Err/AD (staff roles); E empty queues; feed failure visible | Scam reports, Regulation review, Market dashboard |
| `staff_console_certificates_alerts_audit/code.html` | Staff `/staff/audit` | Certificate registry/revocation, notification controls and audit history. | `credentials`, `system_notification_controls`, `notifications`, `audit_logs` | L/E/Err/AD (admin); E no records | Credential passport, Staff users |
