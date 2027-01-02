# ASSETIFY — Free API Catalog & Sync Blueprint

**Last Updated:** 23 December 2026
**Database Schema:** `docs/database/mongodb_schema.md` (90 collections · v2 API-Ready)
**Related Guide:** `docs/API_RESEARCH_AND_INTEGRATION_MAP/README.md`

---

## Core Architecture Rule

Never call external APIs directly from the browser.

1. Run scheduled backend jobs to fetch external data.
2. Upsert into MongoDB using `{ "externalRef.provider", "externalRef.externalId" }`.
3. Log every sync run in `data_sync_runs`.
4. On failure (`429` or `5xx`), keep the last good value and set `syncMeta.isFallbackValue = true`.
5. Serve all UI screens strictly from MongoDB.

---

## Quick Overview by Tier

| Tier | Auth | Recommended Use |
| :--- | :--- | :--- |
| **Tier 1 — No Key Required** | None | AMFI, MFapi, Frankfurter, jsDelivr FX/Gold, World Bank, Binance Public, SEBI/RBI/PIB RSS, SEC EDGAR |
| **Tier 2 — Free Account / Key** | Free key | CoinGecko Demo, FRED, data.gov.in, Twelve Data, GoldAPI, Gemini Flash, Groq, Bhashini, OCR.space, Resend, Brevo, Turnstile |
| **Tier 3 — Self-Hosted / Free Infra** | None / Free tier | Tesseract OCR, Web Speech API, MongoDB Atlas M0, Cloudflare R2, Jitsi Meet / YouTube Live |
| **Tier 4 — Curated / No Free API** | Manual / Paid later | Indian property micro-markets, used-car resale, official IBJA feed, commercial NSE/BSE live feeds, payment gateways |

---

## 1. Mutual Funds

### 1.1 AMFI Daily NAV File (Primary Official Source)
- **Tier:** Tier 1 (No Key)
- **URL:** `https://www.amfiindia.com/spages/NAVAll.txt`
- **Format:** Semicolon-delimited (`;`) plain text (EOD daily)
- **Free Limit:** Unlimited public download (historical portal: 90 days/request)
- **Sync Schedule:** Weekdays at `22:00 IST`
- **MongoDB Targets:** `financial_products` (`mf.*`), `product_nav_history`, `data_sync_runs`
- **Notes:** Official India source. Parses scheme code, ISIN, name, NAV, and date. Not intraday.

### 1.2 MFapi.in (JSON Wrapper for History & Dev)
- **Tier:** Tier 1 (No Key)
- **Base URL:** `https://api.mfapi.in`
- **Endpoints:**
  - `GET /mf/search?q=HDFC`
  - `GET /mf?limit=100&offset=0`
  - `GET /mf/{scheme_code}?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD`
  - `GET /mf/{scheme_code}/latest`
- **Free Limit:** Free community API (use polite caching; no formal SLA)
- **Sync Schedule:** One-time history bootstrap + dev testing
- **MongoDB Targets:** `financial_products`, `product_nav_history`
- **Notes:** Cleanest JSON option for backfilling multi-year NAV history. Prefer AMFI direct for daily production sync.

---

## 2. Cryptocurrency

### 2.1 Binance Public Market Data
- **Tier:** Tier 1 (No Key)
- **Base URL:** `https://data-api.binance.vision`
- **Endpoints:**
  - `GET /api/v3/ticker/price`
  - `GET /api/v3/klines`
- **Free Limit:** 6,000 request weight / min per IP (`429` then `418` temp ban if abused)
- **Sync Schedule:** Every 30 minutes
- **MongoDB Targets:** `financial_products` (`crypto.*`), `product_nav_history`, `market_feed_snapshots`, `sandbox_asset_prices`
- **Notes:** Quotes are in USDT. Multiply by `fx_rates` (`USD -> INR`) before storing INR. Never enable trading endpoints.

### 2.2 CoinGecko Demo API
- **Tier:** Tier 2 (Free Demo Key — header `x-cg-demo-api-key`)
- **Base URL:** `https://api.coingecko.com/api/v3`
- **Endpoints:**
  - `GET /simple/price?ids=bitcoin&vs_currencies=inr`
  - `GET /coins/markets?vs_currency=inr`
- **Free Limit:** 100 req/min · 10,000 credits/month
- **Sync Schedule:** Every 30–60 minutes
- **MongoDB Targets:** `financial_products` (`crypto.*`), `market_feed_snapshots`, `sandbox_asset_prices`
- **License Warning:** Non-commercial / dev only under free Demo terms. Upgrade or replace before monetized launch.

### 2.3 CoinCap API 3.0 (Backup Only)
- **Tier:** Tier 2 (Free Bearer Token)
- **Free Limit:** 5 req/min · 500 credits/month · No WebSocket
- **Notes:** USD base only and quota is too small for active polling. Keep as emergency fallback only.

---

## 3. Gold, Silver & Foreign Exchange (USD -> INR)

### 3.1 Frankfurter API (Primary FX)
- **Tier:** Tier 1 (No Key)
- **URL:** `https://api.frankfurter.app/latest?from=USD&to=INR` *(v2 root: `https://api.frankfurter.dev/v2/`)*
- **Free Limit:** Free, open-source (ECB daily reference rates)
- **Sync Schedule:** Weekdays at `18:00 IST`
- **MongoDB Targets:** `fx_rates` (`USD -> INR`)
- **Notes:** Daily reference rate only, not live execution FX.

### 3.2 Fawazahmed0 Currency API via jsDelivr (FX + Gold Spot)
- **Tier:** Tier 1 (No Key)
- **Endpoints:**
  - `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/xau.json`
  - `https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json`
- **Free Limit:** CDN-hosted, no strict API key quota
- **Sync Schedule:** Daily at `19:00 IST`
- **MongoDB Targets:** `fx_rates`, `market_feed_snapshots`, `local_insight_metrics`
- **Formula:** `xau.inr / 31.1034768` = INR per gram (24K). Multiply by `10` for 10g. Global spot excludes Indian import duty/GST.

### 3.3 Open ER API (FX Backup)
- **Tier:** Tier 1 (No Key)
- **URL:** `https://open.er-api.com/v6/latest/USD`
- **Free Limit:** Daily updates, standard public IP throttling
- **MongoDB Targets:** `fx_rates`
- **Notes:** Backup source if Frankfurter is down.

### 3.4 GoldAPI.io (Optional Spot Backup)
- **Tier:** Tier 2 (Free Key, no card)
- **Pair:** `XAU/INR` (returns gram, 24K, 22K)
- **Free Limit:** ~100 requests/month
- **Sync Schedule:** Once daily max
- **MongoDB Targets:** `market_feed_snapshots`, `local_insight_metrics`

### 3.5 Gold-API.com (Optional Spot Backup)
- **Tier:** Tier 2 (Free tier, no card)
- **MongoDB Targets:** `market_feed_snapshots`
- **Notes:** Verify commercial display terms before production launch.

### 3.6 IBJA Rates (Official India Benchmark)
- **Tier:** Tier 4 (Paid official feed / manual curation)
- **Portal:** `https://ibjarates.com`
- **MongoDB Targets:** `local_insight_metrics`, `market_feed_snapshots`
- **Notes:** RBI-referenced AM/PM purity rates (999/995/916). No free automated API.

---

## 4. Indian Equities & Indices

### 4.1 NSE / BSE Official Bhavcopy CSV (EOD Archive)
- **Tier:** Tier 1 (No Key — send standard browser `User-Agent` header)
- **URLs:**
  - NSE UDiFF: `https://nsearchives.nseindia.com/content/cm/BhavCopy_NSE_CM_0_0_0_<YYYYMMDD>_F_0000.csv.zip`
  - NSE Full: `https://nsearchives.nseindia.com/products/content/sec_bhavdata_full_<DDMMYYYY>.csv`
  - BSE: `EQ<DDMMYY>.ZIP` (daily archive)
- **Sync Schedule:** Weekdays after `19:30 IST`
- **MongoDB Targets:** `financial_products` (`equity.*`), `product_nav_history`, `sandbox_asset_prices`
- **Legal Warning:** Exchanges retain IPR over Bhavcopy data and restrict commercial redistribution. Safe for personal/dev/edu use; obtain licensed vendor feed before commercial launch.

### 4.2 Twelve Data Basic
- **Tier:** Tier 2 (Free Key)
- **Coverage:** NSE delayed/EOD (`exchange=NSE`)
- **Free Limit:** 800 credits/day · 8 req/min
- **MongoDB Targets:** `financial_products`, `market_feed_snapshots`
- **Legal Warning:** Free Basic plan is evaluation/personal use only.

### 4.3 Alpha Vantage
- **Tier:** Tier 2 (Free Key)
- **Free Limit:** 25 requests/day (intraday/realtime are paid)
- **Notes:** Prototype only. Commercial use requires sales agreement.

### 4.4 Finnhub
- **Tier:** Tier 2 (Free Key)
- **Free Limit:** ~60 req/min (30 req/sec burst ceiling)
- **Notes:** Mostly US-focused; limited India depth and paid historical candles.

### 4.5 Yahoo Finance / `yfinance` (Not Recommended for Production)
- **Status:** No official API or API key. Soft limit ~2,000 req/hr before `429`.
- **Warning:** Unofficial scraping that violates Yahoo API terms and breaks unexpectedly. Do not depend on it for production.

### 4.6 SEC EDGAR (Bonus — US Issuer Filings Only)
- **Tier:** Tier 1 (No Key — requires descriptive `User-Agent` header)
- **Base URL:** `https://data.sec.gov`
- **Free Limit:** 10 req/sec fair-access policy
- **Notes:** Official free XBRL fundamentals, US companies only (no Indian stocks).

---

## 5. Macro Economy, Inflation & Policy Rate

### 5.1 World Bank Indicators API v2
- **Tier:** Tier 1 (No Key)
- **Example URL:** `https://api.worldbank.org/v2/country/IND/indicator/FPCPITOTLZGIND?format=json`
- **Sync Schedule:** Monthly (1st at `09:00 IST`)
- **MongoDB Targets:** `local_insight_metrics`, `market_feed_snapshots`
- **Notes:** Annual/lagged India CPI inflation, GDP, and population series.

### 5.2 FRED API (St. Louis Fed)
- **Tier:** Tier 2 (Free Key)
- **Example Series:** `FPCPITOTLZGIND` (India CPI inflation)
- **Sync Schedule:** Monthly
- **MongoDB Targets:** `market_feed_snapshots`, `financial_tool_definitions` (default inflation reference)

### 5.3 data.gov.in (OGD Platform India)
- **Tier:** Tier 2 (Free Key)
- **Portal:** `https://www.data.gov.in`
- **MongoDB Targets:** `local_insight_metrics`
- **Notes:** Quotas and schemas vary per resource catalog. Validate each resource ID before wiring.

### 5.4 RBI DBIE Portal
- **Tier:** Tier 4 (Portal download — no unified open REST API)
- **Portal:** `https://data.rbi.org.in`
- **MongoDB Targets:** `market_feed_snapshots` (`rbi_repo_rate`)
- **Notes:** Pair with RBI RSS feeds (Section 6) to trigger staff updates on policy changes.

---

## 6. Regulatory Alerts & Scam Radar (Official RSS Feeds)

All feeds below are **Tier 1 (No Key)**, return XML RSS, and should be parsed server-side (Node `rss-parser` or Python `feedparser`) into the **Staff Editorial Queue** (`workflowStatus: "pending_verification"`).

### 6.1 SEBI General RSS
- **URL:** `https://www.sebi.gov.in/sebirss.xml`
- **Sync Schedule:** Every 6 hours
- **MongoDB Targets:** `regulatory_rules`, `regulatory_rule_versions`

### 6.2 RBI Press Releases RSS
- **URL:** `https://rbi.org.in/pressreleases_rss.xml`
- **Sync Schedule:** Every 6 hours
- **MongoDB Targets:** `regulatory_rule_versions`, `data_sync_runs`

### 6.3 RBI Notifications RSS
- **URL:** `https://rbi.org.in/notifications_rss.xml`
- **Sync Schedule:** Every 6 hours
- **MongoDB Targets:** `regulatory_rule_versions`

### 6.4 RBI Publications RSS
- **URL:** `https://www.rbi.org.in/Publication_rss.xml`
- **Sync Schedule:** Daily
- **MongoDB Targets:** `ai_knowledge_documents`

### 6.5 PIB English RSS
- **URL:** `https://www.pib.gov.in/RssMain.aspx?ModId=18&Lang=1&Regid=3&reg=3`
- **Sync Schedule:** Every 6 hours
- **MongoDB Targets:** `regulatory_rule_versions`

### 6.6 CERT-In Advisories
- **Status:** No official RSS or JSON feed.
- **Portal:** `https://www.cert-in.org.in/`
- **MongoDB Targets:** `scam_patterns` (staff-verified before publishing)

---

## 7. Real Estate, Automobiles & Geocoding

### 7.1 Real Estate Micro-Markets & Stamp Duty
- **Tier:** Tier 4 (No free live micro-market API exists)
- **Public Sources:** NHB RESIDEX (`https://residex.nhbonline.org.in`), NITI Aayog NDAP (`https://ndap.niti.gov.in`), state RERA portals (e.g. MahaRERA), `data.gov.in`
- **MongoDB Targets:** `cities`, `cities.microMarkets`, `local_insight_metrics`, `local_insight_timeseries`, `deal_checks`
- **Rule:** Always label `dataType` honestly as `actual`, `estimate`, or `sample`.

### 7.2 Automobile Resale & Depreciation
- **Tier:** Tier 4 (No free official used-car price API exists)
- **Public Sources:** MoRTH Vahan macro reports, Income Tax Act Appendix I & Companies Act Schedule II depreciation tables
- **MongoDB Targets:** `local_insight_metrics`, `sandbox_assets.depreciationCurve`, `deal_checks`
- **Rule:** Label depreciation bands clearly as `sample`.

### 7.3 OpenStreetMap Nominatim (Low-Volume Geocoding)
- **Tier:** Tier 1 (No Key)
- **Free Limit:** Strict max 1 req/sec · No client-side autocomplete · Attribution required
- **MongoDB Targets:** `cities`
- **Notes:** Use seeded `cities` collection for dropdowns; call Nominatim only for explicit user lookups.

---

## 8. AI Advisor, Embeddings, Voice & Legal OCR

### 8.1 Gemini API (Google AI Studio)
- **Tier:** Tier 2 (Free Key, no credit card required)
- **Models:** Flash / Flash-Lite + Embedding models
- **Free Limit:** Per-project RPM / TPM / RPD quotas (`429` on exceed)
- **MongoDB Targets:** `ai_conversations`, `ai_messages`, `ai_knowledge_chunks`, `learning_roadmaps`, `negotiation_sessions`
- **Notes:** Always preserve a curated/non-AI fallback when quota runs out.

### 8.2 Groq API (Fast Open-Weights LLM + Whisper STT)
- **Tier:** Tier 2 (Free Key, no credit card required)
- **Capabilities:** Fast LLM inference + `whisper-large` speech-to-text
- **Free Limit:** Organization-level RPM / RPD caps
- **MongoDB Targets:** `voice_queries`, `ai_messages`

### 8.3 Bhashini — Digital India ULCA API (Indian Languages)
- **Tier:** Tier 2 (Free PoC Registration at `https://bhashini.gov.in`)
- **Languages:** Hindi, Gujarati, Marathi, Tamil, Kannada (+ 22 scheduled languages)
- **Capabilities:** STT + Translation + TTS pipelines
- **MongoDB Targets:** `voice_queries`, `lessons.translations`
- **Notes:** Free for PoC, research, and low-volume use. High-volume commercial apps require approval from Digital India BHASHINI Division.

### 8.4 Browser Web Speech API (Client Fallback)
- **Tier:** Tier 3 (Built-in, zero server cost)
- **MongoDB Targets:** `voice_queries`

### 8.5 Local Embeddings (RAG Alternative)
- **Tier:** Tier 3 (Self-hosted open-source, e.g. `all-MiniLM` or `bge`)
- **MongoDB Targets:** `ai_knowledge_chunks`
- **Notes:** Hugging Face serverless free credits are restricted. Match `ai_knowledge_chunks.embeddingDim` to whichever embedding model you choose.

### 8.6 Tesseract OCR (Primary Privacy-Safe OCR)
- **Tier:** Tier 3 (Self-hosted open-source)
- **Free Limit:** Unlimited · \$0 · Offline (keeps sensitive legal PDFs on your server)
- **MongoDB Targets:** `legal_ocr_jobs`

### 8.7 OCR.space API (Cloud OCR Backup)
- **Tier:** Tier 2 (Free Key)
- **Free Limit:** ~25,000 requests/month (with daily/size caps)
- **MongoDB Targets:** `legal_ocr_jobs`

---

## 9. Core Free Infrastructure Stack

| Service | Free Tier Limit | Purpose in ASSETIFY |
| :--- | :--- | :--- |
| **MongoDB Atlas M0** | 512 MB · 500 conns · 100 CRUD/s | Primary DB (90 collections, Time Series, Vector Search) |
| **Cloudflare R2** | 10 GB/mo · 1M writes · 10M reads · \$0 egress | Encrypted Vault PDFs, OCR temp docs, audio & offline packs |
| **Resend** | 3,000 emails/mo · 100/day · 1 domain | OTPs, password resets, family invites, reminders |
| **Brevo** | 300 emails/day (~9,000/mo, branded footer) | Backup transactional email provider |
| **Cloudflare Turnstile** | Unlimited challenges · 20 widgets | Bot protection on auth & scam report forms |
| **Jitsi Meet / YouTube Live** | Free open-source / unlimited viewers | Live webinars & Q&A rooms (`webinars.liveStreamUrl`) |

*(Note: Real payment processing via Razorpay/Stripe always charges transaction fees—keep plans free/manual until ready to pay gateway fees.)*

---

## 10. Monthly Sync Schedule & Call Budget

| Job Key | Schedule | Calls / Month | Target Collections |
| :--- | :--- | :---: | :--- |
| `sync_amfi_nav_daily` | Weekdays `22:00 IST` | ~22 | `financial_products`, `product_nav_history` |
| `sync_fx_daily` | Weekdays `18:00 IST` | ~22 | `fx_rates` |
| `sync_gold_daily` | Daily `19:00 IST` | ~30 | `market_feed_snapshots`, `local_insight_metrics` |
| `sync_crypto_spot` | Every 30 min | ~1,440 | `financial_products`, `market_feed_snapshots`, `sandbox_asset_prices` |
| `sync_nse_bhavcopy` | Weekdays `19:30 IST` | ~22 | `financial_products`, `product_nav_history`, `sandbox_asset_prices` |
| `sync_macro_worldbank` | Monthly (1st, `09:00 IST`) | ~5 | `local_insight_metrics`, `market_feed_snapshots` |
| `sync_regulator_rss` | Every 6 hours | ~600 | `regulatory_rule_versions` |

**Total:** ~2,141 scheduled calls/month. User page views trigger **0** external API calls.

---

## 11. Collection Name Alignment (`README.md` -> Schema v2)

Always use the exact names from `docs/database/mongodb_schema.md`:

| Name Used in `README.md` | Exact Collection Name in Schema v2 |
| :--- | :--- |
| `product_price_history` | `product_nav_history` |
| `market_snapshots` | `market_feed_snapshots` |
| `macro_indicators` / `scenario_data` | `local_insight_metrics`, `market_feed_snapshots`, `shock_scenarios` |
| `regulatory_updates` / `regulatory_sources` | `regulatory_rules`, `regulatory_rule_versions`, `data_sources` |
| `document_analyses` | `legal_ocr_jobs` |

---

## 12. Backend Environment Variables (Placeholders Only)

Never commit real secrets to Git or expose backend keys in browser code.

```env
# Database & Storage
MONGODB_URI=<your-atlas-connection-string>
R2_ACCOUNT_ID=<cloudflare-account-id>
R2_ACCESS_KEY_ID=<create-your-own>
R2_SECRET_ACCESS_KEY=<create-your-own>
R2_BUCKET_NAME=assetify-vault

# Market & Macro Free-Tier Keys (Optional)
COINGECKO_DEMO_API_KEY=<create-your-own-non-commercial-only>
FRED_API_KEY=<create-your-own>
DATA_GOV_IN_API_KEY=<create-your-own>
TWELVE_DATA_API_KEY=<create-your-own-eval-only>
GOLDAPI_KEY=<create-your-own>

# AI, Voice & OCR (Optional)
GEMINI_API_KEY=<create-your-own>
GROQ_API_KEY=<create-your-own>
BHASHINI_USER_ID=<create-your-own>
BHASHINI_API_KEY=<create-your-own>
OCR_SPACE_API_KEY=<create-your-own>

# Email & Security
RESEND_API_KEY=<create-your-own>
BREVO_API_KEY=<create-your-own>
TURNSTILE_SECRET_KEY=<create-your-own>
TURNSTILE_SITE_KEY=<public-site-key>
```
