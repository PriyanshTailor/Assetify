// ASSETIFY — Idempotent Reference Seed Script (MongoDB 7.x / 8.x & Atlas)
// Aligned 100% with database/mongodb_schema.md (v2 · API-Ready)
// Usage: mongosh "$MONGODB_URI" docs/database/seed_reference_data.js

const targetDb = db.getSiblingDB("assetify");
const now = new Date();

// ---------------------------------------------------------------------------
// 1. Seven Asset Classes (TERRAFORM design tokens)
// ---------------------------------------------------------------------------
const assetClasses = [
  { code: "real_estate", name: "Real Estate", accentHex: "#78865B", iconName: "apartment", description: "RERA verification, carpet area, rental yield, stamp duty, and Rent vs. Buy analysis.", defaultRiskLabel: "Moderate–High (Illiquid)", isTradableInSandbox: true, sortOrder: Int32(1), isActive: true, createdAt: now, updatedAt: now },
  { code: "automobiles", name: "Automobiles", accentHex: "#BC704A", iconName: "directions_car", description: "5-year depreciation curves, EV vs. ICE fuel economics, loan EMI drag, and pre-owned checks.", defaultRiskLabel: "Depreciating Asset", isTradableInSandbox: true, sortOrder: Int32(2), isActive: true, createdAt: now, updatedAt: now },
  { code: "gold", name: "Gold", accentHex: "#B8944F", iconName: "toll", description: "SGB vs. Gold ETFs, digital gold spreads, BIS HUID hallmarking, and making charges.", defaultRiskLabel: "Moderate", isTradableInSandbox: true, sortOrder: Int32(3), isActive: true, createdAt: now, updatedAt: now },
  { code: "luxury_goods", name: "Luxury Goods", accentHex: "#9A806C", iconName: "watch", description: "Provenance, servicing costs, counterfeit red flags, and secondary-market resale liquidity.", defaultRiskLabel: "Low Liquidity / High Spread", isTradableInSandbox: true, sortOrder: Int32(4), isActive: true, createdAt: now, updatedAt: now },
  { code: "stocks", name: "Stocks", accentHex: "#397A59", iconName: "candlestick_chart", description: "Balance sheets, cash flows, drawdown recovery math, and behavioural discipline.", defaultRiskLabel: "High Volatility", isTradableInSandbox: true, sortOrder: Int32(5), isActive: true, createdAt: now, updatedAt: now },
  { code: "mutual_funds", name: "Mutual Funds", accentHex: "#839B83", iconName: "pie_chart", description: "Direct vs. regular expense ratios, exit loads, rolling returns, and overlap checks.", defaultRiskLabel: "Moderate–Very High", isTradableInSandbox: true, sortOrder: Int32(6), isActive: true, createdAt: now, updatedAt: now },
  { code: "cryptocurrency", name: "Cryptocurrency", accentHex: "#707E72", iconName: "currency_bitcoin", description: "Custody security, drawdown asymmetry, flat 30% VDA tax, and 1% TDS risk lab.", defaultRiskLabel: "Extreme Volatility", isTradableInSandbox: true, sortOrder: Int32(7), isActive: true, createdAt: now, updatedAt: now }
];
for (const doc of assetClasses) {
  targetDb.asset_classes.updateOne({ code: doc.code }, { $set: doc }, { upsert: true });
}

// ---------------------------------------------------------------------------
// 2. Five Curated Cities (from localinsightscompare.html)
// ---------------------------------------------------------------------------
const cities = [
  { code: "pune", name: "Pune", stateName: "Maharashtra", countryCode: "IN", isCurated: true, defaultStampDutyPct: NumberDecimal("7.00"), womanConcessionPct: NumberDecimal("1.00"), registrationFeePct: NumberDecimal("1.00"), registrationFeeCapInr: NumberDecimal("30000.00"), readyReckonerGapPct: NumberDecimal("14.00"), loanBenchmarkMinPct: NumberDecimal("8.55"), loanBenchmarkMaxPct: NumberDecimal("9.10"), microMarkets: [], isActive: true, updatedAt: now },
  { code: "bengaluru", name: "Bengaluru", stateName: "Karnataka", countryCode: "IN", isCurated: true, defaultStampDutyPct: NumberDecimal("5.60"), womanConcessionPct: NumberDecimal("0.00"), registrationFeePct: NumberDecimal("1.00"), registrationFeeCapInr: null, readyReckonerGapPct: null, loanBenchmarkMinPct: NumberDecimal("8.55"), loanBenchmarkMaxPct: NumberDecimal("9.10"), microMarkets: [], isActive: true, updatedAt: now },
  { code: "mumbai", name: "Mumbai", stateName: "Maharashtra", countryCode: "IN", isCurated: true, defaultStampDutyPct: NumberDecimal("6.00"), womanConcessionPct: NumberDecimal("1.00"), registrationFeePct: NumberDecimal("1.00"), registrationFeeCapInr: NumberDecimal("30000.00"), readyReckonerGapPct: null, loanBenchmarkMinPct: NumberDecimal("8.55"), loanBenchmarkMaxPct: NumberDecimal("9.10"), microMarkets: [], isActive: true, updatedAt: now },
  { code: "hyderabad", name: "Hyderabad", stateName: "Telangana", countryCode: "IN", isCurated: true, defaultStampDutyPct: NumberDecimal("7.50"), womanConcessionPct: NumberDecimal("0.00"), registrationFeePct: null, registrationFeeCapInr: null, readyReckonerGapPct: null, loanBenchmarkMinPct: NumberDecimal("8.55"), loanBenchmarkMaxPct: NumberDecimal("9.10"), microMarkets: [], isActive: true, updatedAt: now },
  { code: "delhi_ncr", name: "Delhi NCR", stateName: "Delhi / NCR", countryCode: "IN", isCurated: true, defaultStampDutyPct: NumberDecimal("6.00"), womanConcessionPct: NumberDecimal("2.00"), registrationFeePct: NumberDecimal("1.00"), registrationFeeCapInr: null, readyReckonerGapPct: null, loanBenchmarkMinPct: NumberDecimal("8.55"), loanBenchmarkMaxPct: NumberDecimal("9.10"), microMarkets: [], isActive: true, updatedAt: now }
];
for (const doc of cities) {
  targetDb.cities.updateOne({ code: doc.code }, { $set: doc }, { upsert: true });
}

// ---------------------------------------------------------------------------
// 3. External / Free API Data Sources Registry (v2)
// ---------------------------------------------------------------------------
const dataSources = [
  { code: "amfi_nav", providerKey: "amfi", name: "AMFI Daily NAV Feed", category: "mutual_funds", feedType: "eod", baseUrl: "https://www.amfiindia.com", endpointTemplate: "/spages/NAVAll.txt", authType: "none", rateLimitPerMin: null, rateLimitPerDay: null, syncCronExpr: "0 22 * * 1-5", targetCollections: ["financial_products", "product_nav_history"], slaHours: Int32(24), status: "fresh", recordCount: Int32(0), fallbackActive: false, consecutiveFailures: Int32(0), backoffUntil: null, lastSuccessAt: null, lastSyncedAt: null, lastErrorMessage: null, isEnabled: true, updatedAt: now },
  { code: "mfapi_in", providerKey: "mfapi", name: "MFAPI.in Mutual Fund History", category: "mutual_funds", feedType: "eod", baseUrl: "https://api.mfapi.in", endpointTemplate: "/mf/{schemeCode}/latest", authType: "none", rateLimitPerMin: null, rateLimitPerDay: null, syncCronExpr: "0 21 * * 1-5", targetCollections: ["financial_products", "product_nav_history"], slaHours: Int32(24), status: "fresh", recordCount: Int32(0), fallbackActive: false, consecutiveFailures: Int32(0), backoffUntil: null, lastSuccessAt: null, lastSyncedAt: null, lastErrorMessage: null, isEnabled: true, updatedAt: now },
  { code: "coingecko_spot", providerKey: "coingecko", name: "CoinGecko Public Market API", category: "crypto", feedType: "live_delayed", baseUrl: "https://api.coingecko.com/api/v3", endpointTemplate: "/coins/markets?vs_currency=inr", authType: "none", rateLimitPerMin: Int32(30), rateLimitPerDay: null, syncCronExpr: "*/30 * * * *", targetCollections: ["financial_products", "market_feed_snapshots", "sandbox_asset_prices"], slaHours: Int32(2), status: "fresh", recordCount: Int32(0), fallbackActive: false, consecutiveFailures: Int32(0), backoffUntil: null, lastSuccessAt: null, lastSyncedAt: null, lastErrorMessage: null, isEnabled: true, updatedAt: now },
  { code: "yahoo_finance", providerKey: "yahoo_finance", name: "Yahoo Finance Delayed Quotes (NSE/Indices)", category: "stocks", feedType: "live_delayed", baseUrl: "https://query1.finance.yahoo.com", endpointTemplate: "/v8/finance/chart/{symbol}", authType: "none", rateLimitPerMin: null, rateLimitPerDay: null, syncCronExpr: "*/30 9-16 * * 1-5", targetCollections: ["financial_products", "product_nav_history", "market_feed_snapshots", "sandbox_asset_prices"], slaHours: Int32(24), status: "fresh", recordCount: Int32(0), fallbackActive: false, consecutiveFailures: Int32(0), backoffUntil: null, lastSuccessAt: null, lastSyncedAt: null, lastErrorMessage: null, isEnabled: true, updatedAt: now },
  { code: "frankfurter_fx", providerKey: "frankfurter", name: "Frankfurter FX Reference (USD/INR)", category: "fx", feedType: "eod", baseUrl: "https://api.frankfurter.app", endpointTemplate: "/latest?from=USD&to=INR", authType: "none", rateLimitPerMin: null, rateLimitPerDay: null, syncCronExpr: "0 18 * * 1-5", targetCollections: ["fx_rates"], slaHours: Int32(48), status: "fresh", recordCount: Int32(0), fallbackActive: false, consecutiveFailures: Int32(0), backoffUntil: null, lastSuccessAt: null, lastSyncedAt: null, lastErrorMessage: null, isEnabled: true, updatedAt: now },
  { code: "ibja_gold", providerKey: "ibja", name: "IBJA Daily Gold Reference Rate", category: "gold", feedType: "eod", baseUrl: "https://ibjarates.com", endpointTemplate: null, authType: "none", rateLimitPerMin: null, rateLimitPerDay: null, syncCronExpr: "0 19 * * 1-5", targetCollections: ["market_feed_snapshots", "local_insight_metrics"], slaHours: Int32(48), status: "fresh", recordCount: Int32(0), fallbackActive: false, consecutiveFailures: Int32(0), backoffUntil: null, lastSuccessAt: null, lastSyncedAt: null, lastErrorMessage: null, isEnabled: true, updatedAt: now },
  { code: "rbi_dbie", providerKey: "rbi_dbie", name: "RBI Policy Repo & Macro Bulletins", category: "macro", feedType: "official", baseUrl: "https://data.rbi.org.in", endpointTemplate: null, authType: "none", rateLimitPerMin: null, rateLimitPerDay: null, syncCronExpr: "0 9 * * 1", targetCollections: ["market_feed_snapshots", "financial_tool_definitions"], slaHours: Int32(720), status: "fresh", recordCount: Int32(0), fallbackActive: false, consecutiveFailures: Int32(0), backoffUntil: null, lastSuccessAt: null, lastSyncedAt: null, lastErrorMessage: null, isEnabled: true, updatedAt: now },
  { code: "nhb_residex", providerKey: "nhb_residex", name: "NHB RESIDEX Housing Price Index", category: "real_estate", feedType: "quarterly", baseUrl: "https://residex.nhbonline.org.in", endpointTemplate: null, authType: "none", rateLimitPerMin: null, rateLimitPerDay: null, syncCronExpr: null, targetCollections: ["local_insight_metrics", "local_insight_timeseries", "market_feed_snapshots"], slaHours: Int32(2160), status: "fresh", recordCount: Int32(0), fallbackActive: false, consecutiveFailures: Int32(0), backoffUntil: null, lastSuccessAt: null, lastSyncedAt: null, lastErrorMessage: null, isEnabled: true, updatedAt: now },
  { code: "curated_auto", providerKey: "curated", name: "ASSETIFY Auto Depreciation Dataset", category: "automobiles", feedType: "curated", baseUrl: null, endpointTemplate: null, authType: "none", rateLimitPerMin: null, rateLimitPerDay: null, syncCronExpr: null, targetCollections: ["local_insight_metrics", "sandbox_assets", "market_feed_snapshots"], slaHours: Int32(720), status: "fresh", recordCount: Int32(0), fallbackActive: false, consecutiveFailures: Int32(0), backoffUntil: null, lastSuccessAt: null, lastSyncedAt: null, lastErrorMessage: null, isEnabled: true, updatedAt: now }
];
for (const doc of dataSources) {
  targetDb.data_sources.updateOne({ code: doc.code }, { $set: doc }, { upsert: true });
}

// ---------------------------------------------------------------------------
// 4. Three Subscription Plans (aligned with v2 schema & assetify_pricing)
// ---------------------------------------------------------------------------
const plans = [
  {
    code: "explorer",
    name: "Explorer",
    tagline: "Foundational literacy & calculators",
    priceInrMonthly: NumberDecimal("0.00"),
    priceInrYearly: NumberDecimal("0.00"),
    currency: "INR",
    maxMembers: Int32(1),
    trialDays: Int32(0),
    features: {
      foundationCourses: true,
      sandboxSeedInr: NumberDecimal("1000000.00"),
      unlimitedDealChecks: false,
      aiAdvisorRag: false,
      negotiationTrainer: false,
      legalOcr: false,
      credentialPassport: false,
      sharedPurchaseJourney: false,
      sharedVault: false,
      coBuyerApprovals: false,
      priorityMentorCredits: Int32(0)
    },
    isPopular: false,
    isActive: true,
    updatedAt: now
  },
  {
    code: "intelligence_pro",
    name: "Intelligence Pro",
    tagline: "For active buyers & serious learners",
    priceInrMonthly: NumberDecimal("499.00"),
    priceInrYearly: null,
    currency: "INR",
    maxMembers: Int32(1),
    trialDays: Int32(14),
    features: {
      foundationCourses: true,
      sandboxSeedInr: NumberDecimal("1000000.00"),
      unlimitedDealChecks: true,
      aiAdvisorRag: true,
      negotiationTrainer: true,
      legalOcr: true,
      credentialPassport: true,
      sharedPurchaseJourney: false,
      sharedVault: false,
      coBuyerApprovals: false,
      priorityMentorCredits: Int32(0)
    },
    isPopular: true,
    isActive: true,
    updatedAt: now
  },
  {
    code: "family_cobuyer",
    name: "Family & Co-Buyer",
    tagline: "Shared decisions for up to 4 members",
    priceInrMonthly: NumberDecimal("899.00"),
    priceInrYearly: null,
    currency: "INR",
    maxMembers: Int32(4),
    trialDays: Int32(0),
    features: {
      foundationCourses: true,
      sandboxSeedInr: NumberDecimal("1000000.00"),
      unlimitedDealChecks: true,
      aiAdvisorRag: true,
      negotiationTrainer: true,
      legalOcr: true,
      credentialPassport: true,
      sharedPurchaseJourney: true,
      sharedVault: true,
      coBuyerApprovals: true,
      priorityMentorCredits: Int32(1)
    },
    isPopular: false,
    isActive: true,
    updatedAt: now
  }
];
for (const doc of plans) {
  targetDb.subscription_plans.updateOne({ code: doc.code }, { $set: doc }, { upsert: true });
}

// ---------------------------------------------------------------------------
// 5. Eight Financial Tool Definitions
// ---------------------------------------------------------------------------
const tools = [
  { slug: "true-cost-ownership", name: "True-Cost of Ownership", category: "ownership_housing", description: "Uncover loan interest, fuel, insurance, upkeep, depreciation, and opportunity cost beyond the sticker price.", formulaText: "Net True Cost = (Price - Resale Value) + Loan Interest + Inflated Running Costs + Foregone Return on Down Payment.", defaultAssumptions: { loanRatePct: 9.0, depreciation5yPct: 48, opportunityCostPct: 10.0, upkeepInflationPct: 6.0 }, taxBaselineLabel: "Dec 2026", isActive: true, updatedAt: now },
  { slug: "rent-vs-buy", name: "Rent-vs-Buy", category: "ownership_housing", description: "Compare 10-to-20 year net wealth between buying with a home loan versus renting and investing the surplus.", formulaText: "Buy Net Wealth = Appreciated Property Value - Remaining Loan Principal - Upkeep Drag. Rent Net Wealth = Compounded (Down Payment + Stamp Duty + EMI-Rent Surplus).", defaultAssumptions: { homeAppreciationPct: 6.0, rentEscalationPct: 5.0, surplusReturnPct: 10.0, stampAndRegPct: 7.0 }, taxBaselineLabel: "Dec 2026", isActive: true, updatedAt: now },
  { slug: "life-event-stress-test", name: "Life-Event Stress Test", category: "stress_allocation", description: "Measure household runway under income pauses, medical expenses, or EMI spikes across liquidity tiers.", formulaText: "Runway (Months) = [Liquid Cash + Semi-Liquid * (1 - Haircut%) - Shock Outlay] / (Essentials + EMIs).", defaultAssumptions: { semiLiquidHaircutPct: 10.0, incomePauseMonths: 6 }, taxBaselineLabel: "Dec 2026", isActive: true, updatedAt: now },
  { slug: "multi-asset-allocation-planner", name: "Multi-Asset Allocation Planner", category: "stress_allocation", description: "Balance weights across 7 asset classes and inspect concentration, liquidity, and drawdown trade-offs.", formulaText: "Blended Rate = Sum(Weight_i * Assumed Return_i). Liquidity Ratio = Sum of T+2 marketable asset weights.", defaultAssumptions: { baseReturnsPct: { real_estate: 7.5, stocks: 12.0, mutual_funds: 11.0, gold: 8.0, automobiles: -10.0, luxury_goods: 2.0, cryptocurrency: 15.0 } }, taxBaselineLabel: "Dec 2026", isActive: true, updatedAt: now },
  { slug: "sip-calculator", name: "SIP Calculator", category: "wealth_goals", description: "Model monthly contributions with annual step-ups, inflation adjustment, and pessimistic-to-optimistic bands.", formulaText: "P_t = P_0 * (1 + step)^year; Real Value = Nominal / (1 + inflation)^years.", defaultAssumptions: { baseReturnPct: 11.0, inflationPct: 6.0, annualStepUpPct: 10.0 }, taxBaselineLabel: "Dec 2026", isActive: true, updatedAt: now },
  { slug: "goal-planner", name: "Goal Planner", category: "wealth_goals", description: "Translate a future milestone into an inflation-adjusted corpus and required monthly savings path.", formulaText: "Future Target = Today's Cost * (1 + inflation)^years; Gap = Future Target - Existing * (1 + r)^years.", defaultAssumptions: { goalInflationPct: 7.5, assumedReturnPct: 10.0 }, taxBaselineLabel: "Dec 2026", isActive: true, updatedAt: now },
  { slug: "crypto-risk-tax-lab", name: "Crypto Risk & Tax Lab", category: "tax_risk", description: "Examine Section 115BBH 30% VDA tax, 1% TDS, non-offsetting losses, and severe drawdown asymmetry.", formulaText: "VDA Tax = Gross Profitable Gains * 31.2% (losses disallowed); Effective Rate = VDA Tax / (Gains - Losses).", defaultAssumptions: { vdaTaxPlusCessPct: 31.2, tdsPct: 1.0 }, taxBaselineLabel: "FY 2025–26", isActive: true, updatedAt: now },
  { slug: "tax-impact-simulator", name: "Tax Impact Simulator", category: "tax_risk", description: "Compare pre-tax versus post-tax outcomes across equity LTCG/STCG, debt slabs, and property/gold rules.", formulaText: "Tax = max(0, Gain - Exemption) * Base Rate * (1 + Cess%); Post-Tax Gain = Gain - Tax.", defaultAssumptions: { equityLtcgExemptionInr: 125000, cessPct: 4.0 }, taxBaselineLabel: "FY 2025–26", isActive: true, updatedAt: now }
];
for (const doc of tools) {
  targetDb.financial_tool_definitions.updateOne({ slug: doc.slug }, { $set: doc }, { upsert: true });
}

// ---------------------------------------------------------------------------
// 6. Five Behavioural Patterns
// ---------------------------------------------------------------------------
const patterns = [
  { code: "fomo", name: "FOMO (Fear of Missing Out)", establishedPrinciple: "Chasing rapid short-term rallies increases entry-price risk and reduces margin of safety.", reflectionPromptTemplate: "What written checklist rule would you require before buying after a sharp price rise?" },
  { code: "panic_selling", name: "Panic Selling", establishedPrinciple: "Selling broad diversified holdings during temporary drawdowns locks in paper losses.", reflectionPromptTemplate: "Did the underlying long-term thesis change, or only the short-term simulated price?" },
  { code: "overtrading", name: "Overtrading", establishedPrinciple: "Frequent switching compounds transaction costs, exit loads, and short-term tax drag.", reflectionPromptTemplate: "How do you decide when a rebalance is genuinely needed vs. reacting to noise?" },
  { code: "herd_behaviour", name: "Herd Behaviour", establishedPrinciple: "Popularity in a cycle does not verify liquidity, governance, or downside protection.", reflectionPromptTemplate: "Which two independent data points would you check when everyone recommends an asset?" },
  { code: "anchoring", name: "Anchoring", establishedPrinciple: "Relying on an arbitrary first number skews fair-value comparisons.", reflectionPromptTemplate: "How can you anchor your next negotiation on independent benchmark data first?" }
];
for (const doc of patterns) {
  targetDb.behavioural_patterns.updateOne({ code: doc.code }, { $set: doc }, { upsert: true });
}

// ---------------------------------------------------------------------------
// 7. Official Verification Portals
// ---------------------------------------------------------------------------
const portals = [
  { code: "sebi_check", name: "SEBI Check & Sachet", url: "https://www.sebi.gov.in/", description: "Verify registered brokers, research analysts & UPI handles.", assetClass: "stocks", sortOrder: Int32(1) },
  { code: "maharera", name: "MahaRERA / State RERA", url: "https://maharera.maharashtra.gov.in/", description: "Confirm project registration, completion date & litigations.", assetClass: "real_estate", sortOrder: Int32(2) },
  { code: "bis_care", name: "BIS Care App (HUID)", url: "https://www.bis.gov.in/", description: "Verify 6-digit alphanumeric hallmark code on gold jewellery.", assetClass: "gold", sortOrder: Int32(3) },
  { code: "cybercrime_1930", name: "Cyber Crime 1930 / Chakshu", url: "https://cybercrime.gov.in/", description: "Freeze fraudulent transfers within the golden hour.", assetClass: null, sortOrder: Int32(4) }
];
for (const doc of portals) {
  targetDb.official_verification_portals.updateOne({ code: doc.code }, { $set: doc }, { upsert: true });
}

// ---------------------------------------------------------------------------
// 8. System Notification Controls
// ---------------------------------------------------------------------------
const controls = [
  { channelKey: "regulatory_enacted_push", label: "Regulatory Rule-Change Push Alerts (Enacted Only)", enabled: true, updatedAt: now },
  { channelKey: "scam_high_risk_digest", label: "Scam Radar High-Risk Advisory Digest", enabled: true, updatedAt: now }
];
for (const doc of controls) {
  targetDb.system_notification_controls.updateOne({ channelKey: doc.channelKey }, { $set: doc }, { upsert: true });
}

print("ASSETIFY MongoDB reference data seeded successfully (8 collections).");
