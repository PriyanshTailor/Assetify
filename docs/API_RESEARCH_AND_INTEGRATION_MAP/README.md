# ASSETIFY API research and integration map

**Research checked:** 23 December 2026  
**Project inputs reviewed:** `docs/database/mongodb_schema.md` (90 collections, 13 domains) and the Stitch screen HTML under `docs/stitch_assetify_design_system_blueprint/`.

## Executive recommendation

Keep a backend integration layer between the UI and providers. Ingest permitted provider data into the schema's API-owned fields, retain `externalRef` and `syncMeta`, and serve normalized/cached values from the application API. Never expose provider keys in browser code. Cache according to provider update cadence, batch requests, use timeouts/retries with exponential backoff, and preserve the last good value on upstream failure as the schema specifies.

“Free” is not the same as unlimited, production-grade, redistributable, or commercially licensed. The free services below are useful within their documented scope; none can guarantee zero outages. For a paid product, confirm each provider's current display/redistribution terms before launch. Keep fallback and “as of” labels in market screens.

## Provider-to-module map

| Project module / screens | Recommended source and use | Free access and fit | Schema destinations / caveats |
|---|---|---|---|
| Mutual fund catalogue, product checks, live market dashboard | **AMFI NAV download**: official daily scheme NAV source; fetch its published text report and parse server-side. Use for NAV and historical NAV, not intraday values. | Public download, no API key. Official source. Historical download is limited to 90 days per request. | `financial_products`, `product_nav_history`, `data_sources`, `data_sync_runs`. Treat as end-of-day; record source date. [AMFI NAV download](https://www.amfiindia.com/net-asset-value/nav-download) |
| Crypto dashboard, sandbox prices, crypto risk lab | **CoinGecko Demo API** for broad asset identity and market prices. Batch `/simple/price` or `/coins/markets`; refresh on a modest schedule. | Free Demo currently advertises 10,000 calls/month and 100 calls/min. It is a capped tier. Keyless calls are shared/IP limited. Their support says free Demo/keyless is not licensed for commercial products; use only for development/non-commercial unless written terms permit your deployment. | `financial_products`, `product_price_history`, `market_snapshots`, `data_sources`, `data_sync_runs`. Keep CoinGecko IDs as stable external IDs. For commercial deployment, negotiate/replace provider. [Pricing](https://www.coingecko.com/en/api/pricing) · [rate limits](https://docs.coingecko.com/docs/errors-and-rate-limits) · [license guidance](https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses) |
| Crypto dashboard and simulated trade quotes | **Binance public market-data endpoints** (`data-api.binance.vision`) as an exchange-specific secondary/check source for supported trading pairs. Use `/api/v3/ticker/price` and klines for Binance pair data only. | Public market data can be accessed without an API key. Follow the live request-weight limits and terms. This is an exchange quote, not a global reference price; pair coverage and jurisdiction vary. | Same crypto price collections; store exchange and pair on `externalRef`. Never enable order/trade endpoints in the sandbox integration. [Official public market data guidance](https://github.com/binance/binance-spot-api-docs/blob/master/faqs/market_data_only.md) · [REST docs](https://developers.binance.com/docs/binance-spot-api-docs/rest-api) |
| FX conversion for multi-currency assets and reports | **Frankfurter** for daily reference FX, no key. Query only required currency pairs (e.g., USD/INR) and persist observation date. | Free, no API key; reference rates update as source institutions publish. Not a live execution rate. | `fx_rates`, `data_sources`, sync run logs. Cache daily and show rate date. [Frankfurter docs](https://frankfurter.dev/) |
| Macro context, long-range country indicators, learning content, scenario narratives | **World Bank Indicators API v2** for population, GDP, inflation and other published indicators. | Official API, no key required. Broad historical coverage, but many indicators are annual/lagged and not live market feeds. | `macro_indicators` / `scenario_data` / `data_sources` (map to actual collection names in schema before implementation). Include indicator code and period. [Official API documentation](https://datahelpdesk.worldbank.org/knowledgebase/articles/889392) |
| India government datasets for curated local insights | **data.gov.in APIs**, only where a specific published catalog resource provides an API and its terms/fields fit. | Access is resource-specific and typically needs a registered API key; do not assume all portal datasets have a stable API or a common quota. Verify each resource before committing. | Appropriate `local_insight_metrics` only after validating resource ID, update cadence, geographic granularity and reuse terms. [Portal/API access](https://www.data.gov.in/) |
| Local property insights, price bands, yields, city micro-markets | **No dependable, comprehensive free public API identified** for current India micro-market/property transaction prices. Seed `cities` and `local_insight_metrics` from staff-verified/official releases; use NHB RESIDEX and state RERA/registration sources as cited periodic inputs where available, not as assumed APIs. | Do not scrape listing sites or invent live values. Free national macro/house-price sources do not support precise neighborhood estimates. | `cities.microMarkets`, `local_insight_metrics`, `local_insight_timeseries`. Mark `actual` vs `estimate` vs `sample`; include source, period, methodology and trust score. Property deal reports must not imply API-verified title or price. |
| Gold / luxury goods pricing | **No single robust, no-cost, unrestricted India gold-price API** suitable for a commercial live product was verified. Prefer manually curated official/contracted benchmark feed. GoldAPI and many quote APIs are paid or restricted; do not assume free tier can power customer-facing production. | Use published benchmark data only with explicit reuse permission. Avoid brittle scraping of jeweller pages. | `local_insight_metrics` and histories; label city, purity, unit, timestamp, source. Keep a curated/stale fallback and never silently substitute an estimate. |
| Indian listed stocks and fundamentals | **Do not build a customer-facing stock feed on unofficial Yahoo/NSE scraping or Twelve Data free tier.** Twelve Data Basic is 8 credits/min and 800/day, but its pricing says free Basic is evaluation-only and not commercially licensed for display to customers. | Free tier is unsuitable for a commercial public dashboard. Official exchange data may carry licensing charges. | `financial_products`, `product_price_history`, `market_snapshots`; use licensed source or make this module explicitly educational/sample data. [Twelve Data pricing/terms](https://twelvedata.com/pricing) |
| RBI/macro and policy context | **RBI DBIE / data.rbi.org.in** as the official discovery/download source for Indian monetary/financial statistics. Confirm whether the exact series has a documented machine API; some resources are portal downloads rather than stable open endpoints. World Bank is a stable API fallback for broad international indicators, not India-specific policy updates. | Public portal; API availability differs by dataset. RBI announced DBIE moved to `data.rbi.org.in`. | `regulatory_updates`, `macro_indicators`, `data_sources` only after endpoint and reuse validation. [RBI portal change notice](https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=58132) |
| Regulatory alerts (RERA, RBI, SEBI, tax), editorial review and scam radar | Prefer **official RSS/press-release pages and government publication feeds** per regulator, then staff/editor review and publish normalized alerts. There is no verified universal free API that reliably aggregates Indian legal/regulatory changes. | Official pages are authoritative but formats and update feeds vary. Use source URL, publication date, jurisdiction and reviewer status. Never present an unreviewed scrape as legal advice. | `regulatory_updates`, `regulatory_sources`, `scam_reports`, `data_sources`. Configure per-source fetchers and manual fallback; `cert_in`/`sebi` etc. in schema are provider labels, not proof an API exists. |
| Address autocomplete/geocoding for city onboarding and property location | **OpenStreetMap Nominatim** only for low-volume, deliberate user searches; use a switchable provider adapter and identify the app. For higher volume, autocomplete, or SLA use, self-host OSM or select a hosted plan. | Public service has strict usage policy (absolute max 1 request/sec, no client-side autocomplete, caching and attribution requirements); not a production free geocoder for broad traffic. | `cities` / property form coordinates. Store coordinates, not the user’s raw address unless needed. [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/) |
| Registration, login, reset-password, email verification | Use **first-party app endpoints** for password hashing (Argon2id/bcrypt), sessions, OTP/token lifecycle and authorization. Add **Cloudflare Turnstile** to forms for bot friction; validate its token server-side. | Turnstile has a free plan, unlimited challenge requests and up to 20 widgets; not an identity provider. | `users`, `user_sessions`, `auth_verification_tokens`, `user_consents`. Do not outsource password storage to a generic free API. [Turnstile plans](https://developers.cloudflare.com/turnstile/plans/) · [server validation](https://developers.cloudflare.com/turnstile/get-started/) |
| Verification/reset emails and reminders | **Resend** transactional email for low-volume MVP notifications. | Current free tier: 3,000 emails/month, 100/day. Free quota can be exhausted; deliverability/domain setup still matters. Have an in-app resend path and queue retries. | `auth_verification_tokens`, notification jobs, `data_sync_runs` not applicable. Never put verification tokens in logs. [Pricing](https://resend.com/pricing) |
| AI advisor, roadmap, negotiation trainer, legal analyser, knowledge graph | Prefer **first-party application logic + curated content/RAG** for predictable zero-cost baseline. External model APIs are optional: free quotas are changeable, may exclude commercial use, and must not be required for core flows. Keep model access behind a provider interface, enforce user consent, redact sensitive documents and return citations/uncertainty. | No external API can guarantee permanently free AI at useful production volume. Treat any model free tier as development-only until terms, privacy, rate and quota are checked. | `ai_conversations`, `learning_roadmaps`, `document_analyses`, vector/content collections. Store model/provider, version, citation IDs and status, not secrets. OCR can use local open-source OCR (Tesseract) to avoid a per-document API bill; quality must be evaluated on sample scans. |
| Learning catalogue, quizzes, progress, certificates, community, mentor directory, family/co-buyer, purchase journey, calculators, sandbox, saved deals | **No third-party data API required** for normal operation. These are first-party, user-owned or staff-curated records; calculators should be deterministic backend functions. | Free of external provider fees; your hosting/database/email costs still apply. | Use `users`, `courses`, `lessons`, `quizzes`, `enrollments`, `lesson_progress`, `community_*`, `mentor_*`, family, sandbox, calculator and journey collections. Do not fetch fabricated demo UI values from unrelated APIs. |
| Payments / paid subscription plans | **No payment API meets “free to use” for processing real payments**; payment providers charge transaction fees even if integration is free. Keep plans marked free/manual until fees are accepted. | Razorpay/Stripe should only be integrated once fees, India availability, KYC and terms are accepted. | `subscription_plans`, `user_subscriptions`, payment webhook/event records. Never describe a payment integration as zero-cost. |

## What must stay first-party

The schema is intentionally much larger than the set of external feeds. Most of its 90 collections represent user activity, curated learning content, staff workflows, calculated analytics, or audit state. An external API should only populate fields tagged `[API]`; it must not overwrite `[USER]`, `[ADMIN]`, or `[CALC]` data. In particular, login, learning progress, quiz attempts, sandbox transactions, saved deals, family permissions, mentor bookings, document access and staff moderation are application responsibilities.

## Integration rules for reliability

1. **Backend only:** provider credentials live in environment secrets; browser calls go to ASSETIFY's own API.
2. **Adapter per provider:** normalize all responses into internal contracts; validate types, symbols, units, currency and timestamps before writes.
3. **Rate discipline:** schedule batch pulls to provider cadence; honor `429` and `Retry-After`; use exponential backoff with jitter and a circuit breaker. Do not retry invalid `4xx` requests.
4. **Safe writes:** upsert by `{externalRef.provider, externalRef.externalId}`. On error, keep the last good value and update `syncMeta` only.
5. **Freshness:** expose `sourceObservedAt`, `lastSyncedAt`, and freshness to screens. Data must be labelled as delayed, stale, estimated or sample where appropriate.
6. **Observability:** write each run to `data_sync_runs`; alert staff after repeated failures; track provider quota where available.
7. **Terms and provenance:** store provider, source URL, license/attribution notes, observed time, units and transformation. Review commercial display/redistribution rights before launch.
8. **No universal free guarantee:** provider uptime, schema and quota can change. Maintain adapters and at least a cached last-good state for every external feed.

## Suggested initial rollout

**Phase 1 (low risk, useful, no API key):** Frankfurter daily FX; World Bank historical indicators; official AMFI NAV file ingestion; first-party modules; Turnstile.  
**Phase 2 (after terms and quota review):** CoinGecko Demo for non-commercial development, or a commercially licensed crypto data source for a monetized launch; Binance public pair data as an explicitly exchange-specific secondary source.  
**Phase 3 (curated/contracted):** Indian stocks, property micro-markets, gold, vehicle valuations and regulator aggregation. These are the areas where a “free API” claim is most likely to hide stale coverage, terms restrictions, or unreliable unofficial scraping.

## Source verification links

- [AMFI official NAV download](https://www.amfiindia.com/net-asset-value/nav-download)
- [CoinGecko API pricing](https://www.coingecko.com/en/api/pricing), [rate limits](https://docs.coingecko.com/docs/errors-and-rate-limits), [commercial license FAQ](https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses)
- [Frankfurter official docs](https://frankfurter.dev/)
- [World Bank Indicators API docs](https://datahelpdesk.worldbank.org/knowledgebase/articles/889392)
- [Binance public market-data docs](https://github.com/binance/binance-spot-api-docs/blob/master/faqs/market_data_only.md)
- [Twelve Data individual pricing](https://twelvedata.com/pricing), [business pricing](https://twelvedata.com/pricing-business)
- [RBI DBIE URL change announcement](https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=58132)
- [data.gov.in](https://www.data.gov.in/)
- [OpenStreetMap Nominatim policy](https://operations.osmfoundation.org/policies/nominatim/)
- [Cloudflare Turnstile plans](https://developers.cloudflare.com/turnstile/plans/), [server-side validation](https://developers.cloudflare.com/turnstile/get-started/)
- [Resend pricing](https://resend.com/pricing)

## Deep-dive addendum: API keys and Yahoo Finance

### Yahoo Finance: what is and is not available

- **There is no supported public Yahoo Finance market-data API with a key signup for quotes, charts, fundamentals, options or company financials.** Yahoo's developer products are not a general Yahoo Finance data API. Do not search for or use keys posted by other people.
- Libraries such as `yfinance` commonly call undocumented Yahoo endpoints and do not issue a Yahoo API key. They may work for personal analysis, but rate limits, access blocks, endpoint changes and data-use restrictions make them unsuitable as a dependable ASSETIFY feed. Do not build a production dependency on cookie/crumb workarounds or scraping.
- Yahoo's API terms prohibit automated access other than through its authorized APIs and restrict API data use. A public webpage being visible does not itself grant rights to copy, republish or sell the data.
- For **US issuer filings/fundamentals**, use the SEC EDGAR APIs (official, no key) and show filing dates and raw filing links. EDGAR is not a real-time quote API and does not cover Indian issuers.
- For **Indian equity prices**, do not label Yahoo/yfinance, unofficial NSE endpoints or Google Finance exports as a reliable free customer-facing API. Obtain an exchange-licensed feed or keep prices as clearly identified delayed/sample data. A free key from a vendor may be personal/educational only.

Sources: [Yahoo API terms](https://legal.yahoo.com/us/en/yahoo/terms/product-atos/apitnc/index.html) · [SEC EDGAR API docs](https://www.sec.gov/search-filings/edgar-application-programming-interfaces) · [SEC fair access guidance](https://www.sec.gov/about/developer-resources).

### Exact API credential inventory

Never paste real keys into this Markdown file, commit them to Git, put them in HTML/JavaScript, or send them in chat. Create them in the named provider account, then store them in the backend deployment's secret manager/environment. Use placeholders in local examples only.

| Integration | Is a key needed? | Where to obtain your own credential | Appropriate project use |
|---|---|---|---|
| AMFI NAV download | No | No key. Use AMFI's published NAV download page/feed. | Daily Indian mutual fund NAV ingestion. Official data; batch/cache and track source date. |
| MFAPI.in community wrapper | No | No key. API root: `https://api.mfapi.in/mf/`; e.g. a scheme's latest NAV uses `/mf/{schemeCode}/latest`. | Convenience mirror for development or secondary cross-check of NAV. It is not AMFI itself and its uptime/terms/support are not guaranteed. Prefer direct AMFI ingestion for production. [API site](https://www.mfapi.in/) |
| Frankfurter | No | No key. API root `https://api.frankfurter.dev/v2/`. | Daily reference FX, including USD/INR. Not execution-grade live FX. |
| World Bank Indicators | No | No key. API root `https://api.worldbank.org/v2/`; request JSON with `format=json`. | Historical macro and development indicators, not live prices. |
| SEC EDGAR | No secret key | No key. Send a descriptive `User-Agent` identifying the app and a contact; comply with fair-access limits (10 requests/second). | US company filings and XBRL fundamentals, not quotes. |
| Binance public market data | No key for public endpoints | No key on public market-data routes (e.g. `https://data-api.binance.vision/api/v3/ticker/price`). Do not create or include a trading credential. | Exchange-specific crypto quotes/candles only; not a universal price. |
| CoinGecko Demo | Yes, free Demo API key | Sign up and create a Demo key at [CoinGecko API](https://www.coingecko.com/en/api/pricing). Put the key in a backend secret, commonly sent as `x-cg-demo-api-key`. | Limited non-commercial development/prototype use only unless CoinGecko confirms the required license for the actual product in writing. Do not expose this key in the browser. |
| Alpha Vantage | Yes, free API key | Request at [Alpha Vantage key page](https://www.alphavantage.co/support/api-key/). | Prototype or individual research. Published free allowance is 25 requests/day for most datasets; realtime and 15-minute-delayed/intraday datasets are premium. Alpha Vantage says commercial use requires contacting sales. Thus not a verified free production data source for a customer-visible commercial finance app. |
| Twelve Data | Yes, API key | Register at [Twelve Data](https://twelvedata.com/pricing). | Free Basic is 8 credits/minute and 800/day, for evaluation/personal use; customer-facing commercial display requires a business plan and possibly exchange licensing. Not a free commercial solution for the market dashboard. |
| FRED | Yes, free registered API key | Create a free account, then request a key at [FRED API keys](https://fredaccount.stlouisfed.org/apikeys). | Economic time series. Not a quote feed. Store the key server-side; follow FRED's terms for the series and display. |
| Cloudflare Turnstile | Site key and secret key | Create a widget in [Cloudflare dashboard](https://dash.cloudflare.com/); site key goes in the frontend, secret stays backend-only. | Bot mitigation on auth forms. Your backend must verify tokens using Siteverify. This does not replace authentication. |
| Resend | Yes, API key | Create in [Resend dashboard](https://resend.com/api-keys). Restrict the key and use a verified sending domain. | Transactional email, currently 3,000/month and 100/day on free tier. Keep OTP/reset token generation and verification in ASSETIFY. |
| OpenAI / Gemini or other LLM | Provider credentials required if used | Create a key in the provider's official developer console; never use a key found online. Check current plan and data-use terms before enabling. | Optional AI advisor/roadmap/doc analysis. Do not assume API usage is permanently free; preserve a non-AI path and redact sensitive uploads. |

**No key value is embedded here by design.** Public keys found in repositories, tutorials, forums or leaked-key lists are not free credentials: they belong to someone else, can stop working, and may expose that account to abuse or unexpected charges. Generate one key per app/provider, scope it minimally, set quota/billing alerts where available, rotate it if exposed, and revoke it when unused.

### Free-only service design that can actually run

An entirely API-free-of-charge runtime is feasible only if external-data expectations are narrowed and provider restrictions are respected:

1. Run the product's first-party modules on the application's own database and deterministic calculations. These do not need third-party APIs.
2. For daily/periodic data, start with AMFI direct NAV downloads, Frankfurter FX, World Bank indicators, SEC filings where US company fundamentals are useful, and Binance public crypto pair data where exchange-specific coverage is acceptable. These do not provide an all-asset, India-specific real-time market feed.
3. Use an optional CoinGecko Demo key only for development/non-commercial testing within its quota and license. Do not promise it will power a paid/customer-facing production app.
4. Keep Indian stocks, property values, gold, vehicle resale, legal verification and current regulatory alerts as curated/official staff-reviewed data until a free endpoint and its reuse rights are specifically verified. Do not fill these schema fields with guesses or scrape restricted sites.
5. Cache responses, poll only when the source changes, and show source + observation time. Implement last-good fallback and mark stale values. Batch symbols where supported. A free tier without an SLA cannot guarantee uninterrupted service.

This is the realistic boundary: a no-fee MVP can work efficiently with delayed/periodic feeds and curated gaps, but **one free API key cannot legally and reliably supply every data type shown in the UI**.

### Project-specific API-key environment variable names (placeholders only)

```text
COINGECKO_DEMO_API_KEY=<create-your-own>
ALPHA_VANTAGE_API_KEY=<create-your-own-if-used-for-prototype>
TWELVE_DATA_API_KEY=<create-your-own-if-used-for-evaluation>
FRED_API_KEY=<create-your-own>
RESEND_API_KEY=<create-your-own>
TURNSTILE_SECRET_KEY=<create-your-own>
TURNSTILE_SITE_KEY=<create-your-own-public-site-key>
```

Keep these in server-side secrets. The `TURNSTILE_SITE_KEY` is intentionally public and can be rendered in the form; all other listed values must remain server-side. Do not add `.env` files containing real credentials to version control.
