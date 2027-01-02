# Security Fixes and Follow-up

## Fixed in this audit

| Change | Location | Verification |
|---|---|---|
| Added a restrictive baseline CSP and security headers: nosniff, frame denial, referrer policy, permissions policy, and production HSTS. | `next.config.ts` | Needs production build and deployed response-header verification. CSP currently permits inline scripts/styles and is not nonce-hardened. |

## Not fixable in the frontend alone

- Production authentication, refresh rotation, persistent revocation, CSRF, brute-force and distributed rate limiting: implement in first-party auth/API backend.
- Per-resource ownership/RBAC for staff, family, documents, mentor bookings, moderation and notifications: enforce in every backend handler/query; client hiding is not sufficient.
- Secure uploads, content/signature validation, size limits, scanning/quarantine, private object storage, encryption, signed downloads and deletion/audit: implement in storage/backend service.
- Durable idempotency, atomic sandbox mutations, authoritative calculator and exam results, and unique mentor/webinar reservations: implement with MongoDB transactions/unique constraints and validated server operations.
- AI prompt-injection isolation, retrieval ACLs, citation integrity, provider egress restrictions and retention: implement in the AI gateway/backend.
- Privacy consent withdrawal, export, deletion, retention and log redaction: implement across backend collections, backups and providers.

## Follow-up checks

- Re-run `npm audit` with registry connectivity; this audit’s request failed DNS resolution and returned no advisory dataset.
- Replace `'unsafe-inline'` CSP with a nonce strategy compatible with the installed Next.js version, then check inline scripts and style injection under enforced CSP.
- Verify headers on the deployed HTTPS origin (including correct HSTS scope) and test service-worker cache contents after each route addition.
- Run backend integration/security tests for IDOR/BOLA, CSRF, role escalation, NoSQL injection, stored/reflected XSS, upload abuse, replay/idempotency, prompt injection and account lifecycle.
