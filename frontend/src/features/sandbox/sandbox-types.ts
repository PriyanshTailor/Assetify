export type SandboxAssetClass =
  | "real_estate"
  | "automobiles"
  | "gold"
  | "luxury_goods"
  | "stocks"
  | "mutual_funds"
  | "cryptocurrency";

export type SandboxSide = "buy" | "sell";

export type SandboxAsset = {
  id: string;
  symbol: string;
  name: string;
  assetClass: SandboxAssetClass;
  pricingMode: "synthetic_curve" | "manual_depreciation";
  currentSimPriceInr: number;
  previousSimPriceInr: number;
  currency: "INR";
  return1yPct: number;
  liquidityLevel: "low" | "moderate" | "high" | "extreme_vol";
  feeRatePct: number;
  riskNotes: string[];
  isActive: boolean;
  priceLabel: string;
  updatedAt: string;
};

export type SandboxHolding = {
  assetId: string;
  symbol: string;
  assetClass: SandboxAssetClass;
  units: number;
  avgCostInr: number;
  currentValueInr: number;
  unrealisedPnlInr: number;
  assetName: string;
  unitPriceInr: number;
};

export type SandboxTransaction = {
  id: string;
  portfolioId: string;
  userId: string;
  assetId?: string;
  symbolSnapshot?: string;
  txType: "seed" | "buy" | "sell" | "rebalance";
  units: number;
  unitPriceInr: number;
  grossAmountInr: number;
  feeInr: number;
  netAmountInr: number;
  cashAfterInr: number;
  scenarioRunId?: string;
  idempotencyKey: string;
  executedAt: string;
};

export type SandboxOverview = {
  isDevelopmentMock: true;
  collections: {
    portfolios: "sandbox_portfolios";
    assets: "sandbox_assets";
    transactions: "sandbox_transactions";
    prices: "sandbox_asset_prices";
    scenarios: "shock_scenarios";
    scenarioRuns: "shock_scenario_runs";
    healthScores: "asset_health_scores";
  };
  portfolio: {
    id: string;
    currency: "INR";
    seededCashInr: number;
    availableCashInr: number;
    totalFeesInr: number;
    investedValueInr: number;
    totalPortfolioValueInr: number;
    unrealisedPnlInr: number;
    diversificationScore: number;
    holdings: SandboxHolding[];
    seededAt: string;
    updatedAt: string;
  };
  assets: SandboxAsset[];
  transactions: SandboxTransaction[];
  allocation: Array<{
    assetClass: SandboxAssetClass;
    valueInr: number;
    pct: number;
  }>;
  risk: {
    concentrationPct: number;
    diversificationScore: number;
    notes: string[];
  };
  history: Array<{ label: string; value: number }>;
  scenarios: Array<{
    code: string;
    maskedTitle: string;
    maskedWindowLabel: string;
    description: string;
    sensitivityNotes: string[];
    rounds: number;
  }>;
};

export type SandboxTradeQuote = {
  side: SandboxSide;
  symbol: string;
  units: number;
  unitPriceInr: number;
  grossAmountInr: number;
  feeInr: number;
  netAmountInr: number;
  remainingCashInr: number;
  canExecute: boolean;
  reason?: string;
};

export type SandboxScenarioRun = {
  id: string;
  scenarioCode: string;
  maskedTitle: string;
  status: "in_progress" | "completed";
  currentRound: number;
  startingValueInr: number;
  finalValueInr?: number;
  returnPct?: number;
  baseline6040ValueInr?: number;
  baselineReturnPct?: number;
  panicExitValueInr?: number;
  decisionAlphaInr?: number;
  disciplineScore?: number;
  luckVsSkill?: {
    skillRebalancingPct: number;
    skillNoPanicPct: number;
    luckTailwindPct: number;
  };
  behaviouralFeedback: Array<{ type: string; title: string; note: string }>;
  decisions: Array<{
    roundNumber: number;
    selectedOptionKey: string;
    reasoningNote?: string;
    executedDelta: Record<string, unknown>;
    decidedAt: string;
  }>;
  xpAwarded: number;
  revealedTitle?: string;
  revealedPeriodStart?: string;
  revealedPeriodEnd?: string;
  rounds: Array<{
    roundNumber: number;
    headline: string;
    shockSummary: string;
    portfolioShockPct: number;
    decisionOptions: Array<{ key: string; title: string; description: string }>;
  }>;
};
