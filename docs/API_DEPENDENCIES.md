# API dependencies and status

## Verified ASSETIFY APIs

**None.** The repository has no backend runtime, route handlers, controllers, auth middleware, MongoDB connection, typed API client or application endpoint. Therefore no first-party HTTP method/path, request/response schema or authentication rule is verified as implemented. The screens’ local HTML interactions are not API evidence.

## Classification

| Class | Meaning here | Examples / status |
|---|---|---|
| Verified existing endpoint | Implemented ASSETIFY route with code and contract | None |
| Research-only provider endpoint | Third-party source documented in research; not ASSETIFY and not integrated | AMFI NAV file; Frankfurter daily FX; World Bank indicators; Binance public market-data-only routes; MFAPI convenience mirror; SEC EDGAR for US filings; optional CoinGecko Demo for development subject to licensing |
| Proposed internal operation | First-party contract still to design; no path is asserted here | Auth/session lifecycle; user onboarding; course/progress/quiz; calculator run; sandbox simulation; deal/purchase journey; AI/OCR; community and staff workflows |
| First-party implementation dependency | Product behavior owned by ASSETIFY and backed by MongoDB v2 | All user-owned records, authorization, deterministic calculations, curated content, booking, moderation, audit, notification and provider synchronization |

## Provider research boundaries

- **AMFI**: official daily NAV download, server-side parsing, not intraday quote data. Schema targets `financial_products`, `product_nav_history`, `data_sources`, `data_sync_runs`.
- **Frankfurter**: daily reference FX, not executable live rates; target `fx_rates` with observation date and source.
- **World Bank**: historical/annual macro indicators; verify a target collection/fields before use. The catalog mentions names such as `macro_indicators` and `scenario_data` which are not v2 collections; do not create them by assumption.
- **Binance**: exchange/pair-specific public crypto data; market data only. Never integrate trade/order routes.
- **MFAPI.in**: community mirror, not AMFI; secondary/dev convenience only pending reliability and terms.
- **CoinGecko Demo**: keyed, capped and documented as non-commercial/development unless suitable commercial rights are confirmed. Never assume schema-seeded `authType: none` means keyless production access.
- **Indian equity, property micro-market, gold, vehicle valuation, legal/regulatory feeds**: no dependable unrestricted free production API was established by the research. Use licensed or staff-reviewed curated data; do not scrape restricted sites or present estimates as verified.
- **Nominatim**: low-volume deliberate user search only under its usage policy; not client-side broad autocomplete.
- **Turnstile/Resend**: optional bot/email providers; neither supplies identity or session authorization. Secret keys stay server-side and tokens are verified by the first-party backend.
- **AI/OCR**: optional provider interfaces; no external model free tier is guaranteed for commercial production. Provide a safe unavailable/manual path and redact sensitive documents.

## Proposed operation families (no paths implied)

Design versioned internal REST contracts before implementation. The screen inventory names operation intents. Expected families are: public reference reads; registration/login/logout/session/verification/reset; onboarding preference/consent and roadmap; course/catalog/enrollment/progress/quiz; credential issue and safe public verification; sandbox portfolio read/simulated transaction/scenario run; calculator definitions/run/history; product/local insight/market reads and comparisons; deal create/read/compare; purchase journey/task/grant/document operations; AI conversation/OCR/negotiation; behavior journal; scam/rule feed/report; forum/reply/report; mentor/webinar booking; notifications; and staff publishing/moderation/source/audit operations.

Before exposing any route, specify method, URL, Zod request/response schema, auth/session requirements, ownership scope, role, rate limit, pagination, error envelope, idempotency/replay rules, audit behavior and data provenance. This document intentionally does not invent concrete endpoint paths or payload fields.

## First-party backend work required

1. Session/auth service using secure HttpOnly cookies, password hashing, token lifecycle, verification/reset email and abuse controls.
2. Server-only MongoDB access using the exact v2 schema; validators and owned/role-scoped queries.
3. Typed REST contract and shared client, input validation and safe error envelope.
4. Learning content/progress/quiz rules, deterministic calculators, sandbox-only state and deal/purchase workflows.
5. Moderation, family grants/consents, encrypted document storage, audit and notification handling.
6. Staff-authenticated content/rule/source workflows.
7. Optional provider adapters, ingestion scheduler, provenance/freshness, cache, retries and sync-run observability after rights review.

## Cross-cutting API acceptance criteria

- No browser-side secrets or direct database/provider access.
- Zod validates inputs and responses at system boundaries; MongoDB queries are parameterized and ownership-scoped.
- Error responses are stable, non-sensitive and do not disclose account existence or private record details unnecessarily.
- Auth and authorization are server-enforced on every request; client navigation hiding is only presentation.
- Pagination/filter bounds, rate limits and audit requirements are explicit.
- Provider-derived values carry provider/source, units, observation time, freshness and licensed-use decision.
- Retries honor provider limits; preserve last-good values and log failures to `data_sync_runs`.
- Simulated and educational operations cannot reach real-money execution.
