# Local Insights integration

## Current implementation

Authenticated routes are `/insights/local`, `/insights/compare`, `/insights/local/[cityCode]`, `/insights/local/[cityCode]/micro-markets/[slug]`, and `/insights/local/[cityCode]/trends`. They provide city selection, asset filtering, comparison, micro-market detail, date-filtered historical charts, and source/freshness/type/trust display when those fields exist.

The server-only adapter accepts a full `LOCAL_INSIGHTS_API_URL` endpoint URL and optional server-only `LOCAL_INSIGHTS_API_SECRET`. The browser makes no provider request. No local insights endpoint is configured in this repository. `seed_reference_data.js` seeds five active city records but their `microMarkets` arrays are empty; it seeds no `local_insight_metrics` or `local_insight_timeseries` observations. The current UI therefore shows an unavailable state and no numbers.

## Aggregation DTO

The endpoint returns `cities`, `metrics`, `timeseries`, `snapshots` and `fxRates`, validated by `frontend/src/features/local-insights/local-insights-service.ts`. It should aggregate exact MongoDB v2 collections: `cities`; `local_insight_metrics`; `local_insight_timeseries`; `market_feed_snapshots`; `fx_rates`; and `data_sources`.

Normalized city and metric provenance is a response shape derived from those collections, not new MongoDB collections or stored fields. It contains effective/observed dates, currency, unit, actual/estimate/sample type, source name/HTTPS URL, freshness, fallback status and trust score when available. The DTO explicitly reports unavailable source/freshness/trust fields rather than inferring them.

## Data and security requirements

- Authenticate and authorize the requesting user on the server; return only active, policy-approved city and metric records. The current project has no production session or API authorization service.
- Never read `rawPayload` into user-facing responses. Source URLs must be valid HTTPS URLs.
- Never scrape property listings without permission. Respect source licensing, rate limits and commercial-use restrictions.
- Do not treat curated ranges as verified sale/rent prices. Preserve `dataType`, `effectiveDate`, `trustScore`, source and freshness.
- Join `data_sources` for freshness and source details; `local_insight_timeseries` itself has no trust score or freshness field, so the UI labels those as unavailable instead of inventing them.
- `market_feed_snapshots` are global feed records in the schema and do not include city IDs. Do not imply a city association unless an explicit first-party mapping exists.
- `fx_rates` does not itself contain data type, trust score or freshness. The UI discloses those omissions.

No prices, neighbourhood values, gold rates, rental yields or economic observations are generated in the frontend.
