# Known Issues and Release Blockers

## Critical / release blocking

- There is no production backend runtime, MongoDB connection, or verified first-party endpoint. Most domain state is unavailable or held in volatile development mocks. Persistent user data, transactional correctness, data migrations and cross-instance behavior are unproven.
- Production authentication is absent. The mock adapter is development-only; there is no deployed identity/session service, email delivery, refresh rotation, distributed throttling or production CSRF contract.
- Backend RBAC, object ownership and per-record grants cannot be verified for staff, family, vault, moderator, mentor and admin operations. UI gating is not a substitute.
- E2E browser coverage did not run because Chromium is not installed and download was blocked by DNS. Responsive and accessibility UI checks are therefore incomplete.

## High

- Secure document storage/upload, scanning, encryption, ownership, short-lived downloads, deletion and audit are not implemented.
- Certification issue/verification, community moderation, mentor slot reservation, webinars, offline sync, speech backend and admin mutations need first-party contracts and server enforcement.
- Provider ingestion and licensing are unresolved. Do not enable commercial feeds until provider terms/redistribution rights and data freshness are approved.
- `npm audit` could not reach the registry, so transitive dependency vulnerabilities are not assessed.
- No end-to-end API integration tests, IDOR/CSRF/role tests, financial concurrency tests or upload security tests exist.

## Medium

- CSP currently permits inline scripts/styles for compatibility. A nonce-based CSP and deployment response-header verification remain necessary.
- AI and citations have frontend trust affordances, but production retrieval ACLs, prompt-injection controls, citation validation and retention are backend responsibilities.
- Voice recognition and PWA install behavior vary by browser/device. Offline lesson packs and sync are unavailable; only the public shell is cached.
- Financial calculator and sandbox mock computations are not production authoritative, persistent or audited.
- User consent withdrawal, export, deletion, retention schedules and provider privacy agreements are not implemented end to end.

## Low

- Staff route UI exists but the current auth adapter produces learner-only sessions; no current session can access `/staff`.
- Performance metrics and bundle analysis are not measured in CI.
- Public legal copy needs product/legal owner review before production publication.
