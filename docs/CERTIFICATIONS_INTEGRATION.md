# Certifications and Credential Passport

## Routes implemented

- `/certifications` — certification catalogue entry and service availability state.
- `/certifications/[trackCode]` — track detail availability state.
- `/certifications/[trackCode]/assessment` — assessment entry availability state.
- `/account/credentials` — authenticated credential passport entry and availability state.
- `/verify/[code]` — public verification entry point, without exposing holder data.

## MongoDB v2 contract

- `certification_tracks` contains the active track, duration, question count, passing threshold, cooldown, validity, prerequisites and question bank. The browser must never receive `correctOptionKey` or answer explanations before evaluation.
- `assessment_attempts` contains the server-selected question IDs, status, expiration, answers, score, topic breakdown, flags and retry eligibility. Every mutation, expiry and submission must be authorised and evaluated by the backend.
- `credentials` contains the issued credential, holder snapshot, verification code, attempt reference, status, dates, score and signature hash. The public verification route must return only an allowlisted projection and verify the code server-side.

## Current dependency status

The schema and indexes exist, but there are no seeded certification records, backend route handlers, exam service, credential issuer, or verification API in this repository. The UI therefore does not create a timer or attempt, accept answers, calculate a score, issue a credential, or claim verification. It shows a clear unavailable state until a first-party backend contract exists.

Before production use, implement backend-owned randomised question selection, answer persistence, attempt expiry, idempotent submission, scoring, cooldown enforcement, credential issuance and revocation, and public verification with rate limits. Enforce attempt ownership and prevent repeated submissions on every server operation.
