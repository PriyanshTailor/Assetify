# Deployment Guide

## Current deployment posture

This repository can produce a Next.js frontend build. No production API, MongoDB runtime, email, object storage, speech provider, data ingestion service or staff identity provider is included. A deployed preview must keep unavailable modules visibly unavailable and must not use development mock data for real users.

## Requirements

- Node.js 20.19 or newer and npm matching the committed lockfile.
- HTTPS termination in production.
- A host that supports Next.js 16 App Router server rendering and route handlers if/when backend routes are implemented.
- Secure server-side environment injection; never put secrets in `NEXT_PUBLIC_*` variables.

## Build and run

```powershell
Set-Location frontend
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run start
```

The app uses port 3000 by default. Configure the host health check against `/` and preserve server-rendered route support. `npm run test:e2e` requires Playwright Chromium (`npx playwright install chromium`) and browser download access; in this audit the download was blocked by DNS.

## Environment

Copy `frontend/.env.example` to `.env.local` for local work. Production should keep `AUTH_ADAPTER=unavailable` until a production auth integration exists. Optional first-party integrations (`AI_API_URL`, `KNOWLEDGE_GRAPH_API_URL`, `LOCAL_INSIGHTS_API_URL` and associated secrets) are full server-only URLs/secrets, not verified routes. Do not enable them without the documented contract, secure authentication, response validation and authorization. `NEXT_PUBLIC_API_BASE_URL` is a same-origin path and contains no secret.

Do not set development mock adapters in production. Keep `.env.local` out of source control. Use the host secret manager for API secrets and rotate credentials on exposure.

## Security and caching

`next.config.ts` configures CSP and browser security headers; verify actual response headers after deployment. HSTS is enabled for production with `includeSubDomains`, so only use this configuration when the whole domain is HTTPS. CSP currently allows inline scripts/styles for compatibility and is not nonce-hardened.

`frontend/public/sw.js` caches the public root shell and manifest only; it skips API, account, vault and AI routes. Keep auth, private records, documents, user progress and sensitive conversations out of public caches. Clear/update service-worker caches when changing cache policy.

## Observability and operational prerequisites

Before production, add privacy-safe error monitoring, server/API latency and availability metrics, alerting, database backups/restore drills, audit retention, rate-limit monitoring, incident response, data deletion/export procedures and provider sync visibility. Never log credentials, OTPs, tokens, private documents, complete prompts or sensitive financial data.

## Rollback

Use immutable build artifacts and host-level rollback to the last known frontend build. Database/API deployments require a separate backward-compatible migration and rollback plan; none is supplied by this frontend repository.
