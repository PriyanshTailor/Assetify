# Administration Frontend

Staff screens are under `/staff`: overview, users, content, moderation, regulatory review, data sources and audit. `frontend/src/app/(account)/staff/layout.tsx` gates them using the server session role; the existing auth adapter only issues learner sessions, so the current environment redirects staff routes to the dashboard. It does not trust a client-selected role.

The UI surfaces collection boundaries for `users`, `courses`, `lessons`, `quizzes`, `scam_patterns`, `regulatory_rule_versions`, `data_sources`, `data_sync_runs`, `audit_logs`, and `system_notification_controls`. Administrative data and mutations are not connected. No action is claimed as completed. Production RBAC must also be enforced by every backend operation; frontend route gating alone is not authorization.
