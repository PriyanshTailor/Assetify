# ASSETIFY Frontend Security Audit

**Scope date:** 2026-12-27. **Scope:** checked-in Next.js frontend, mock adapters, API boundary, service worker, configuration and MongoDB v2 requirements. This is a source review, not a penetration test. No production backend or deployment was available. The application is **not certified secure or production-ready**.

## Summary by severity

| Severity | Finding | Evidence / impact | State |
|---|---|---|---|
| High | No production identity or API backend exists | `docs/API_DEPENDENCIES.md` identifies zero verified endpoints. In-memory development auth and feature adapters do not prove production authentication, authorization, CSRF, IDOR, rate limits or audit behavior. | Backend work required |
| High | Server RBAC and record ownership cannot be verified | Staff UI gate reads a session role, but current auth adapter returns learner only. Family, vault, mentor, moderation and admin operations have no production server to enforce record-level authorization. | Backend work required |
| High | Assessment, sandbox, calculator and moderation authority is only development/local frontend behavior | Client/service mock results cannot establish atomicity, cross-instance idempotency, decimal-safe persistence, XP correctness or audit coverage. | Backend work required |
| High | Sensitive document controls are absent | No upload path exists. MIME/signature validation, size limit, malware scan, encryption, private bucket, signed URL, ownership/deletion and audit cannot be verified. | Backend work required |
| Medium | CSP requires `unsafe-inline` | Current root theme bootstrap is inline; the CSP added in `next.config.ts` allows inline script and style. This weakens XSS defense. A nonce-based Next.js CSP needs a coordinated nonce/proxy implementation. | Partially mitigated; follow-up required |
| Medium | CSRF protection is not verified for future API mutations | Same-origin cookies are used by the mock auth and central client. Next Server Actions provide framework origin protections, but there is no production API to inspect for origin/CSRF token validation. | Backend work required |
| Medium | Browser voice and language preference use localStorage | Only language code is stored; no auth token or transcript is written by the voice page. Browser speech implementations and OS engines vary; permission and capability errors are surfaced. | Reviewed; limited exposure |
| Medium | Dependency advisory check could not reach registry | `npm audit --json` failed with DNS `ENOTFOUND registry.npmjs.org`. Vulnerability status is unknown, not clean. | Re-run with registry access |
| Low | App version/security header baseline was incomplete | `poweredByHeader` disabled; CSP, nosniff, frame, referrer, permissions and production HSTS headers were added. | Fixed in frontend config |
| Low | External sources can be supplied by backend data | AI citation URLs are HTTPS-validated, but not domain-allowlisted. React escapes labels/excerpts; links can still direct users to deceptive HTTPS destinations. | Backend/editorial allowlist recommended |

## Authentication and session

- Only the explicit development auth adapter is implemented. Its cookie is HttpOnly, SameSite=Lax, path `/`, production Secure, and has a seven-day absolute expiry. Session state is an in-memory map keyed by SHA-256 digest of a random token; process restart loses sessions. There is no refresh/rotation implementation or production session store.
- The development password adapter uses Node `scryptSync`, not Argon2id. This is not a production password service; synchronous hashing can also block the event loop under load.
- Mock login applies generic invalid-credential messages, counts failed attempts and locks a user after six failures for 15 minutes. Mock rate buckets are in-memory and not distributed. Registration/verification/reset stores are in-memory. Email delivery is not integrated.
- Logout revokes the mock session and deletes the cookie. Password reset revokes all in-memory user sessions. Rotation, concurrent-session policy, persistent revocation, and credential stuffing controls remain backend work.
- Cookie-authenticated production APIs must implement CSRF/origin checks, secure cookie policy, rate limiting, token rotation, generic account-existence responses, and session revocation.

## Authorization and data access

- No live API route or MongoDB query exists to test BOLA/IDOR. Existing mock adapters often scope in-memory records by user ID, but this is not evidence of production authorization.
- Staff route layout checks a session role server-side. The current mock public session is typed and emitted as `learner`, so staff screens are inaccessible in this environment. The check does not replace per-operation server RBAC.
- Family, vault and booking screens disclose missing backend authorization and do not expose private records or upload controls. Production must check exact resource grants and participant ownership on every read/write/download, not only at route entry.
- No SQL driver/query code or direct browser MongoDB client was found. No SQL injection path is present in this frontend; Mongo query safety remains a server responsibility.

## Browser and injection review

- Source search found no `dangerouslySetInnerHTML`, `innerHTML`, `document.write` or `eval` usage in application TypeScript/TSX. User text is rendered through React text nodes and form values receive Zod validation in the feature adapters.
- `next.config.ts` now sends CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and production HSTS. CSP permits inline scripts/styles for compatibility; replace with nonce-based CSP before treating it as a strong XSS boundary.
- API client refuses protocol-relative paths and uses same-origin base URL. Redirects in inspected auth flows are fixed application paths; no general `returnTo` redirect was found.
- User-controlled links are not rendered as HTML. AI/source URLs should additionally be restricted to approved hosts and rel attributes should include `noopener noreferrer` on external new-tab links.
- Browser service worker caches only `/` and the manifest, handles only same-origin GET navigations, and skips `/api/`, `/account/`, `/vault`, and `/ai/`. No private records, auth tokens or lesson packs are cached. Review future route additions against this denylist.
- The public shell uses Google Fonts via CSS, which requires external style/font CSP allowances. No other third-party runtime script was found in production app code; Stitch HTML scripts are reference-only and are not imported.

## AI and financial integrity

- AI UI has a trust state and citation display; mock mode does not call an LLM. The adapter keeps conversations keyed by user ID in memory and validates response shape. It does not implement a production RAG service, document-level ACL retrieval, prompt-injection isolation, citation authenticity, durable retention or cross-user database tests.
- AI answer Markdown is rendered as plain text in the inspected UI, not HTML. The backend must treat retrieved text as untrusted, isolate prompts and retrieval by user, validate citations against retrieved source IDs, and constrain provider network access.
- Sandbox and calculator adapters contain local validation and development-only state. Their in-process idempotency and numerical behavior do not establish cross-process atomicity, decimal persistence, authoritative results or real-world isolation. No brokerage/wallet integration is present in the frontend.
- No uploaded file control or public storage URL was found. Financial values are labelled simulated/sample/unavailable in the relevant features reviewed, but all future external data needs provenance/freshness enforcement.

## Dependency and runtime check

`npm audit --json` could not resolve `registry.npmjs.org` from this environment. The lockfile is present; no vulnerability conclusions can be drawn. Re-run `npm audit` in an environment with registry access and review advisories, transitive packages, license terms and Next/React security notices before release. No package was installed during this audit.

## Backend acceptance before production

Implement and test persistent secure sessions; CSRF and distributed rate limits; per-operation RBAC/ownership; encrypted scanned document upload; audit append-only writes; AI retrieval ACL and citation checks; atomic sandbox/booking/assessment operations; validated provider ingestion; data retention/export/deletion; CSP nonce rollout; and integration tests for cross-user, role, replay, XSS, CSRF, injection and upload cases.
