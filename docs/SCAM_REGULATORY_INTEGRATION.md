# Scam Radar and Regulatory Alerts

## Current implementation

- `/scam-radar` provides general-awareness topics for the categories requested in Task 18. These are not MongoDB `scam_patterns` records, verified incident reports, or findings about a named person or organisation.
- `/scam-radar/[slug]` provides broad protective guidance and links to matching official references. No incident examples are fabricated.
- `/scam-radar/report` accepts a category, description, platform, observed warning signs, and optional exposure amount. The form renders user text through React escaping and applies server-side Zod length/range validation.
- `/scam-radar/reports` lists only records whose `reporterUserId` matches the authenticated session. The current adapter is an in-memory development mock, starts records at `unverified_submission`, and never publishes a report or marks it confirmed.
- Secure evidence upload is unavailable. The interface explains that an authorised upload backend, MIME/content validation, malware scanning, private storage, and signed downloads are required first.
- `/regulatory/alerts` and `/regulatory/rules/[ruleCode]` show an unavailable state. No approved regulatory versions or first-party API endpoints are present in the repository, so the UI does not invent legal summaries or dates.
- The four verification portal URLs are copied from `docs/database/seed_reference_data.js`; users are told to check each portal’s current scope.

## MongoDB v2 mapping

| Feature | Collection | Mapping and current state |
|---|---|---|
| Published scam topic | `scam_patterns` | `slug`, `assetClass`, `subCategory`, `riskLevel`, `title`, `summary`, `howItOperates`, `warningSigns`, `protectiveChecklist`, `trustedReferences`, `status`, `lastVerifiedDate`. No seeded records or API currently exist. |
| Personal checklist | `user_scam_checklist_progress` | `userId`, `scamPatternId`, `checkedItemKeys`, `updatedAt`. Not persisted until a first-party service supplies real pattern IDs. |
| User report | `scam_reports` | Report form maps to `reportCode`, `reporterUserId`, `threatCategory`, `patternSummary`, optional `channelPlatform`/`exposureInr`, `observedRedFlags`, `verificationStatus`, and `submittedAt`. Current development mock is volatile and does not persist to MongoDB. |
| Official portals | `official_verification_portals` | Seed references in `docs/database/seed_reference_data.js` are shown; a live service is needed to query current database records. |
| Rule identity | `regulatory_rules` | `ruleCode`, `assetClass`, and `title`. |
| Reviewed rule version | `regulatory_rule_versions` | `legalStatus`, `workflowStatus`, `summary`, comparison rows, affected tools, official source, dates, review fields. Learner feed must filter `workflowStatus: approved`, while keeping enacted and proposed draft status visibly distinct. |

## Backend dependencies before production

The repository has no verified API route for published patterns, checklist persistence, reports, moderation, evidence upload, portals, or approved rule versions. The frontend does not invent endpoint paths. A backend contract must be documented before replacing the development adapter.

Production requirements include server-side authenticated ownership checks, CSRF/rate limiting, report moderation authorization, audit logging, strict publish workflow, protected evidence storage and scanning, and source/effective-date validation for rules. User reports must never enter the public pattern feed automatically.
