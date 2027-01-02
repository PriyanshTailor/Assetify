# Release Checklist

## Current status

- [x] TypeScript check passes.
- [x] ESLint passes.
- [x] Existing unit/component tests pass (17 tests, 4 files).
- [x] Production build passes.
- [ ] Playwright E2E passes (blocked: Chromium binary unavailable; browser download DNS failure).
- [ ] Desktop, tablet and mobile visual checks completed.
- [ ] Light/dark, keyboard, screen-reader and contrast audits completed.
- [ ] Dependency advisory scan completed (blocked: npm registry DNS failure).
- [ ] Production API and MongoDB v2 integrations are implemented and tested.
- [ ] Production authentication, authorization, CSRF and rate limits verified.
- [ ] Upload, encryption, malware scan and private signed URL controls verified.
- [ ] Backups, restore, monitoring, incident response and retention controls verified.

## Before a production release

1. Provide an authorised backend implementing the documented API contracts and exact MongoDB v2 schema; add migrations/backup/restore plan.
2. Replace mock authentication with production secure sessions, email verification/reset, rotation/revocation, rate limits, CSRF/origin protections and anti-enumeration.
3. Enforce role, record ownership, consent, moderation and resource grants on every backend operation. Test cross-user access and privilege escalation.
4. Implement transactional/idempotent sandbox, quiz, calculator, booking and credential operations. Confirm no real-money execution paths.
5. Implement secure document storage and scanning, and AI retrieval isolation/citation validation.
6. Resolve provider licensing, provenance, stale/fallback behavior and privacy terms.
7. Restore network access, install Playwright Chromium, run the browser suite, add representative feature E2E/API tests, and cover desktop/tablet/mobile and both themes.
8. Run `npm audit` with registry connectivity and resolve applicable advisories. Verify CSP and security headers on the deployed HTTPS origin; replace inline CSP allowances with a nonce strategy.
9. Measure Core Web Vitals and route bundle sizes on representative mobile/network conditions; set budgets.
10. Complete privacy/legal review, user data retention/export/deletion, accessibility review and operational readiness.

## Release decision

**Do not release as a production financial learning service yet.** Current evidence supports a frontend preview only. Reopen this checklist after backend, E2E, dependency and deployment gates are satisfied.
