# Security requirements

These are implementation requirements, not claims about current safeguards. The repository has no backend/auth implementation yet.

## Identity, session and authorization

- Hash passwords with a current memory-hard password hash (Argon2id preferred); apply password policy and secure reset/verification token generation, hashing, expiry, single use and revocation.
- Use secure, HttpOnly, SameSite cookies with appropriate `Secure`, expiry and rotation. Do not put auth tokens in `localStorage`, URLs or logs.
- Enforce authentication, role, ownership and record-level grants on the server for every route. Hiding staff links in React is presentation only.
- Protect CSRF for cookie-authenticated mutations; use origin checks and an explicit anti-CSRF mechanism where needed.
- Apply login/reset/verification throttles, abuse controls, generic account-existence responses, session revocation and audit events.
- Scope family/shared access to explicit records and consent. Re-check authorization on every read, download and mutation to prevent IDOR/BOLA.

## Input, output and application security

- Validate every request with Zod and bounded types/ranges; reject unexpected fields. Build MongoDB filters from validated server-side values, never user-supplied operators or raw query fragments.
- Render untrusted text as text; sanitize any intentionally supported rich text. Apply a restrictive Content Security Policy and safe headers. Avoid HTML injection and unsafe `dangerouslySetInnerHTML`.
- Validate all redirects against same-origin/allowlisted destinations. Use a stable, non-sensitive error envelope; do not reveal private record existence.
- Limit request size, pagination, upload size/type, concurrency and provider calls. Apply rate limits with a shared backend store when deployment is multi-instance.
- Keep secrets in server environment/secret manager, `.env.local` outside version control; `frontend/.env.example` contains placeholders only. Never expose MongoDB URI, provider keys, signing keys or email secrets in browser bundles.

## Documents, privacy and family records

- Treat uploaded documents as highly sensitive. Define allowed extensions/MIME plus signature validation, size limits, malware scanning/quarantine, private object storage, encryption at rest/in transit, key management, short-lived authorized downloads, retention/deletion and audit.
- Store only required personal data. Redact sensitive text from logs, analytics, URLs, model prompts and error reporting. Keep private notes and family records private by default.
- Do not expose OCR contents or another user's financial/document records. Validate access grant scope and revocation at request time.
- Define user consent, purpose, retention and withdrawal for AI, voice, sharing and analytics before collecting those data.

## AI and external data

- Treat user prompts, documents, retrieved passages, provider responses and model outputs as untrusted. Defend against prompt injection and SSRF; allowlist outbound hosts and block private/internal network targets.
- Retrieve only records the current user can access. Do not place secrets or unrelated user data in prompts. Redact documents, limit retention and show source citations, uncertainty and safe fallback.
- Validate source schemas, units, symbols and timestamps. Store provenance and freshness. Preserve last-good values on failure; never silently relabel stale/sample/estimated values as live.
- Confirm provider rights and commercial display terms before use; no scraping undocumented Yahoo/NSE or restricted pages. Provider keys remain server-only.

## Financial and educational safety

- Keep all sandbox actions simulated and incapable of reaching an execution venue, wallet, broker or payment rail.
- Present calculators as educational scenarios, not personalized investment/tax/legal advice. Show assumptions, effective date, source, limitations and relevant uncertainty. Validate and test calculations server-side with decimal-safe currency handling.
- Do not output buy/sell/hold recommendations, price targets or investment tips.
- Mark seed/sample/estimated/delayed values on every relevant screen and provide source/observation time.

## Operations and staff controls

- Require least-privilege staff roles and explicit server-side policy per action. High-impact edits, certificate revocations and access changes require audit records with actor, target, action and timestamp, excluding secrets/content payloads.
- Protect webhook handlers with signature verification and replay/idempotency controls if introduced.
- Use secure cookie and CORS policy, HTTPS, dependency updates, secret scanning, backup/restore controls and incident response. Never include private financial or document data in logs.
- Test auth bypass, role escalation, cross-user record access, CSRF, NoSQL injection, XSS, open redirect, upload abuse, rate-limit bypass and prompt injection before exposing sensitive features.
