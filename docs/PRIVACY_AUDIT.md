# ASSETIFY Privacy Audit

This review covers frontend behavior and mock boundaries, not a production data-processing environment. No production backend, analytics service, email provider, storage bucket or AI provider was found in the repository. This does not establish compliance with any privacy law.

## Observations

- Auth profile fields include name, email and optional phone. Mock user/session data is in process memory. Password hashes and verification records are server-side mock data and are not returned by `publicUser`; production retention, access and deletion are undefined.
- Consent preferences are represented in the onboarding UX/schema, but no production consent ledger, purpose registry, withdrawal flow, or retention enforcement is connected.
- Language preference is the only new preference written to browser localStorage (`assetify-language`); theme preference is also local. Neither stores credentials or financial values.
- Voice recognition runs through browser capability detection. Transcript edits stay in component memory and are not sent or persisted by the voice UI. Device speech synthesis is local browser functionality. Microphone permission is requested only when the user starts recognition; browser/OS processing and retention disclosures remain outside app control.
- Public service worker cache is limited to the root shell and manifest. It excludes API, account, vault and AI paths. Lesson packs, private documents and auth tokens are not cached. Future static caching changes need a route/data privacy review.
- AI conversations in the development adapter are in-memory, user-keyed and volatile; there is no production retention, export or deletion contract. No analytics collection was identified in application source.
- Vault and upload experiences currently state that private storage is unavailable. No private document URL, signed URL, file upload, malware scanner or deletion behavior exists to assess.
- Logs: inspected frontend adapters do not intentionally log passwords, OTPs, tokens, user prompts or document contents. Deployment/server logs and external provider logs are outside this repository review.

## Required privacy work

1. Define data inventory, purpose, lawful basis, retention/deletion schedules and data-subject request workflow for each collection before production.
2. Implement consent record versioning and withdrawal; stop relevant processing after withdrawal.
3. Build authenticated export and account deletion with dependency handling, backups/retention policy, and auditable completion.
4. Keep voice audio/transcripts off by default unless a clear consent and retention policy is shown; redact PII before provider transfer and support deletion.
5. Define AI prompt/retrieval retention, provider terms, minimisation, user isolation and deletion/export behavior. Never place private documents or unrelated user records in prompts.
6. Keep private docs and financial records out of caches, analytics, URLs and error telemetry; protect sharing with explicit per-record grants.
7. Set retention and access limits for security/audit logs while preserving required append-only integrity; exclude secrets and unnecessary PII.
8. Document external provider processing and licensed-data terms before enabling AMFI, Frankfurter, World Bank, CoinGecko, Binance or other feeds for customer use.

## Status

No frontend code currently uploads private documents or sends voice transcripts to a provider. This is a narrow data-minimisation posture in the preview, not proof of end-to-end privacy. Production controls depend on backend, provider and deployment configuration.
