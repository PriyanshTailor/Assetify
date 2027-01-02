import "server-only";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { serverEnvironment } from "@/config/env";
import { getAuthenticatedSession } from "@/features/auth/mock-adapter";
import type {
  SandboxAsset,
  SandboxAssetClass,
  SandboxOverview,
  SandboxScenarioRun,
  SandboxSide,
  SandboxTradeQuote,
  SandboxTransaction,
} from "@/features/sandbox/sandbox-types";

/** MongoDB v2 collection ownership; these names do not imply API routes. */
export const sandboxCollectionMap = {
  portfolios: "sandbox_portfolios",
  assets: "sandbox_assets",
  transactions: "sandbox_transactions",
  prices: "sandbox_asset_prices",
  scenarios: "shock_scenarios",
  scenarioRuns: "shock_scenario_runs",
  healthScores: "asset_health_scores",
} as const;

type PortfolioRecord = {
  id: string;
  userId: string;
  currency: "INR";
  seededCashInr: number;
  availableCashInr: number;
  totalFeesInr: number;
  holdings: Map<string, { units: number; avgCostInr: number }>;
  seededAt: string;
  updatedAt: string;
};

const money = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;
const quantity = (value: number) =>
  Math.round((value + Number.EPSILON) * 1_000_000) / 1_000_000;
const now = () => new Date().toISOString();

const sampleAssets: SandboxAsset[] = [
  {
    id: "sandbox-asset-re-01",
    symbol: "HOME-SIM",
    name: "Residential property unit",
    assetClass: "real_estate",
    pricingMode: "synthetic_curve",
    currentSimPriceInr: 650000,
    previousSimPriceInr: 642000,
    currency: "INR",
    return1yPct: 4.8,
    liquidityLevel: "low",
    feeRatePct: 0.012,
    riskNotes: [
      "Illiquid simulated asset",
      "Local costs and ownership records vary",
      "Synthetic price path is not a valuation",
    ],
    isActive: true,
    priceLabel: "Synthetic sample · refreshed for preview",
    updatedAt: now(),
  },
  {
    id: "sandbox-asset-auto-01",
    symbol: "AUTO-SIM",
    name: "Passenger vehicle",
    assetClass: "automobiles",
    pricingMode: "manual_depreciation",
    currentSimPriceInr: 820000,
    previousSimPriceInr: 835000,
    currency: "INR",
    return1yPct: -8.2,
    liquidityLevel: "low",
    feeRatePct: 0.008,
    riskNotes: [
      "Depreciation and upkeep are not fully represented",
      "Resale prices vary by condition and location",
    ],
    isActive: true,
    priceLabel: "Synthetic depreciation estimate",
    updatedAt: now(),
  },
  {
    id: "sandbox-asset-gold-01",
    symbol: "GOLD-SIM",
    name: "Gold unit",
    assetClass: "gold",
    pricingMode: "synthetic_curve",
    currentSimPriceInr: 7200,
    previousSimPriceInr: 7140,
    currency: "INR",
    return1yPct: 6.1,
    liquidityLevel: "moderate",
    feeRatePct: 0.004,
    riskNotes: [
      "Storage, purity and spread are not included",
      "Synthetic price path is not a market quote",
    ],
    isActive: true,
    priceLabel: "Synthetic sample · refreshed for preview",
    updatedAt: now(),
  },
  {
    id: "sandbox-asset-luxury-01",
    symbol: "LUX-SIM",
    name: "Luxury collectible",
    assetClass: "luxury_goods",
    pricingMode: "manual_depreciation",
    currentSimPriceInr: 185000,
    previousSimPriceInr: 181500,
    currency: "INR",
    return1yPct: 2.4,
    liquidityLevel: "low",
    feeRatePct: 0.018,
    riskNotes: [
      "Resale demand and authenticity checks matter",
      "Indicative sample does not establish collectible value",
    ],
    isActive: true,
    priceLabel: "Synthetic sample · not independently valued",
    updatedAt: now(),
  },
  {
    id: "sandbox-asset-stock-01",
    symbol: "INDEX-SIM",
    name: "Broad market learning unit",
    assetClass: "stocks",
    pricingMode: "synthetic_curve",
    currentSimPriceInr: 1450,
    previousSimPriceInr: 1472,
    currency: "INR",
    return1yPct: 9.2,
    liquidityLevel: "high",
    feeRatePct: 0.0015,
    riskNotes: [
      "Broad index proxy for education only",
      "Equity values can fluctuate",
    ],
    isActive: true,
    priceLabel: "Delayed synthetic sample · not a live quote",
    updatedAt: now(),
  },
  {
    id: "sandbox-asset-mf-01",
    symbol: "FUND-SIM",
    name: "Balanced fund learning unit",
    assetClass: "mutual_funds",
    pricingMode: "synthetic_curve",
    currentSimPriceInr: 286,
    previousSimPriceInr: 285.3,
    currency: "INR",
    return1yPct: 7.4,
    liquidityLevel: "moderate",
    feeRatePct: 0.001,
    riskNotes: [
      "NAV and portfolio composition are synthetic",
      "Fees and settlement rules may differ in practice",
    ],
    isActive: true,
    priceLabel: "Delayed synthetic sample · not a live NAV",
    updatedAt: now(),
  },
  {
    id: "sandbox-asset-crypto-01",
    symbol: "DIGITAL-SIM",
    name: "Digital asset learning unit",
    assetClass: "cryptocurrency",
    pricingMode: "synthetic_curve",
    currentSimPriceInr: 315000,
    previousSimPriceInr: 329000,
    currency: "INR",
    return1yPct: -18.5,
    liquidityLevel: "extreme_vol",
    feeRatePct: 0.006,
    riskNotes: [
      "Highly volatile illustrative series",
      "Custody, regulatory and loss risks are not modeled",
    ],
    isActive: true,
    priceLabel: "Synthetic sample · highly volatile",
    updatedAt: now(),
  },
];

type ShockScenario = {
  code: string;
  maskedTitle: string;
  maskedWindowLabel: string;
  revealedTitle: string;
  revealedPeriodStart: string;
  revealedPeriodEnd: string;
  description: string;
  sensitivityNotes: string[];
  baselineReturnPct: number;
  panicReturnPct: number;
  rounds: Array<{
    roundNumber: number;
    headline: string;
    shockSummary: string;
    portfolioShockPct: number;
    chartSeries: Array<{ label: string; value: number }>;
    decisionOptions: Array<{
      key: string;
      title: string;
      description: string;
      actionRules: { extraPct: number; note: string };
    }>;
  }>;
};

const scenarios: ShockScenario[] = [
  {
    code: "mixed-cycle-sample",
    maskedTitle: "A changing cycle",
    maskedWindowLabel: "Historical window hidden until the final round",
    revealedTitle: "Illustrative mixed-cycle market history",
    revealedPeriodStart: "2018-10-01T00:00:00.000Z",
    revealedPeriodEnd: "2020-12-31T00:00:00.000Z",
    description:
      "Move through an anonymised sequence of market conditions and reflect on how a portfolio responds. Dates are revealed after the exercise.",
    sensitivityNotes: [
      "A simulated portfolio is simplified and excludes taxes and many real costs.",
      "Choices are for reflection; the path does not identify a best action.",
      "Historical patterns do not predict future outcomes.",
    ],
    baselineReturnPct: 3.6,
    panicReturnPct: -4.8,
    rounds: [
      {
        roundNumber: 1,
        headline: "A period of uncertainty begins",
        shockSummary: "Risk assets move unevenly; information is incomplete.",
        portfolioShockPct: -6.5,
        chartSeries: [
          { label: "Before", value: 100 },
          { label: "Round 1", value: 93.5 },
        ],
        decisionOptions: [
          {
            key: "observe",
            title: "Pause and observe",
            description:
              "Keep the portfolio unchanged for this simulated round.",
            actionRules: {
              extraPct: 0,
              note: "You chose to observe before making another simulated decision.",
            },
          },
          {
            key: "reduce",
            title: "Reduce simulated exposure",
            description: "Move a portion to virtual cash in this exercise.",
            actionRules: {
              extraPct: 1.2,
              note: "The simplified path shows a smaller drawdown alongside less exposure to a later recovery.",
            },
          },
        ],
      },
      {
        roundNumber: 2,
        headline: "Conditions remain unsettled",
        shockSummary:
          "Some asset classes continue to fall while others stabilise.",
        portfolioShockPct: -4.2,
        chartSeries: [
          { label: "Prior", value: 93.5 },
          { label: "Round 2", value: 89.6 },
        ],
        decisionOptions: [
          {
            key: "review",
            title: "Review the assumptions",
            description:
              "Keep the simulation running and note what information you would verify.",
            actionRules: {
              extraPct: 0,
              note: "You recorded a review point while keeping the simulated exposure unchanged.",
            },
          },
          {
            key: "exit",
            title: "Exit the simulated holdings",
            description:
              "Convert the exercise portfolio to virtual cash at this round's modeled value.",
            actionRules: {
              extraPct: -1.1,
              note: "The modeled exit preserves the current path but leaves later simulated changes unrealised.",
            },
          },
        ],
      },
      {
        roundNumber: 3,
        headline: "A recovery phase follows",
        shockSummary:
          "The sample path improves, but not every asset follows the same pattern.",
        portfolioShockPct: 7.8,
        chartSeries: [
          { label: "Prior", value: 89.6 },
          { label: "Round 3", value: 96.6 },
        ],
        decisionOptions: [
          {
            key: "continue",
            title: "Continue the exercise",
            description:
              "Complete the final round using the current simulated allocation.",
            actionRules: {
              extraPct: 0,
              note: "You stayed with the current simulated path through the final round.",
            },
          },
          {
            key: "rebalance",
            title: "Rebalance in the simulation",
            description:
              "Apply a small illustrative change in the virtual allocation.",
            actionRules: {
              extraPct: 0.6,
              note: "This branch reflects a simplified rebalance; it is not a recommendation.",
            },
          },
        ],
      },
    ],
  },
];

const portfolios = new Map<string, PortfolioRecord>();
const transactions: SandboxTransaction[] = [];
const transactionByIdempotencyKey = new Map<string, SandboxTransaction>();
const scenarioRuns = new Map<
  string,
  { userId: string; run: SandboxScenarioRun }
>();
const scenarioMutationIds = new Map<string, string>();
const decisionMutationIds = new Map<string, string>();
const portfolioKey = (userId: string) => userId;
const mockEnabled = () =>
  process.env.NODE_ENV === "development" &&
  serverEnvironment.AUTH_ADAPTER === "mock";

async function currentUserId() {
  if (!mockEnabled()) return null;
  const session = await getAuthenticatedSession();
  return session?.user.id ?? null;
}

function assetBySymbol(symbol: string) {
  return sampleAssets.find(
    (asset) => asset.symbol === symbol && asset.isActive,
  );
}

function getPortfolio(userId: string) {
  let portfolio = portfolios.get(portfolioKey(userId));
  if (!portfolio) {
    const seededAt = now();
    portfolio = {
      id: `sandbox-portfolio-${randomUUID()}`,
      userId,
      currency: "INR",
      seededCashInr: 1_000_000,
      availableCashInr: 1_000_000,
      totalFeesInr: 0,
      holdings: new Map(),
      seededAt,
      updatedAt: seededAt,
    };
    portfolios.set(portfolioKey(userId), portfolio);
    const seed: SandboxTransaction = {
      id: `sandbox-tx-${randomUUID()}`,
      portfolioId: portfolio.id,
      userId,
      txType: "seed",
      units: 0,
      unitPriceInr: 0,
      grossAmountInr: portfolio.seededCashInr,
      feeInr: 0,
      netAmountInr: portfolio.seededCashInr,
      cashAfterInr: portfolio.availableCashInr,
      idempotencyKey: `seed:${userId}`,
      executedAt: seededAt,
    };
    transactions.push(seed);
    transactionByIdempotencyKey.set(seed.idempotencyKey, seed);
  }
  return portfolio;
}

function holdingViews(portfolio: PortfolioRecord) {
  return [...portfolio.holdings.entries()].flatMap(([symbol, holding]) => {
    const asset = assetBySymbol(symbol);
    if (!asset || holding.units <= 0) return [];
    const currentValueInr = money(holding.units * asset.currentSimPriceInr);
    return [
      {
        assetId: asset.id,
        symbol,
        assetClass: asset.assetClass,
        units: holding.units,
        avgCostInr: holding.avgCostInr,
        currentValueInr,
        unrealisedPnlInr: money(
          currentValueInr - holding.units * holding.avgCostInr,
        ),
        assetName: asset.name,
        unitPriceInr: asset.currentSimPriceInr,
      },
    ];
  });
}

function buildOverview(userId: string): SandboxOverview {
  const portfolio = getPortfolio(userId);
  const holdings = holdingViews(portfolio);
  const investedValueInr = money(
    holdings.reduce((sum, holding) => sum + holding.currentValueInr, 0),
  );
  const totalPortfolioValueInr = money(
    portfolio.availableCashInr + investedValueInr,
  );
  const unrealisedPnlInr = money(
    holdings.reduce((sum, holding) => sum + holding.unrealisedPnlInr, 0),
  );
  const classTotals = new Map<SandboxAssetClass, number>();
  for (const holding of holdings)
    classTotals.set(
      holding.assetClass,
      (classTotals.get(holding.assetClass) ?? 0) + holding.currentValueInr,
    );
  const allocation = [...classTotals.entries()]
    .map(([assetClass, valueInr]) => ({
      assetClass,
      valueInr: money(valueInr),
      pct: totalPortfolioValueInr
        ? Math.round((valueInr / totalPortfolioValueInr) * 1000) / 10
        : 0,
    }))
    .sort((a, b) => b.valueInr - a.valueInr);
  const concentrationPct = allocation.length
    ? Math.round(Math.max(...allocation.map((entry) => entry.pct)) * 10) / 10
    : 0;
  const diversificationScore = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        (100 -
          allocation.reduce(
            (sum, entry) => sum + (entry.pct * entry.pct) / 100,
            0,
          )) *
          Math.min(1, allocation.length / 4),
      ),
    ),
  );
  const riskNotes = [
    "All prices and price changes in this sandbox are synthetic or delayed samples.",
    "This risk summary is a learning prompt, not a personal financial assessment.",
  ];
  if (concentrationPct > 65)
    riskNotes.unshift(
      "One asset class represents a large share of simulated invested value.",
    );
  else if (allocation.length < 2)
    riskNotes.unshift(
      "The current simulated holdings are concentrated in few asset classes.",
    );
  const history = ["6 mo", "5 mo", "4 mo", "3 mo", "2 mo", "1 mo", "Now"].map(
    (label, index) => ({
      label,
      value: money(totalPortfolioValueInr * (1 + (index - 6) * 0.006)),
    }),
  );
  return {
    isDevelopmentMock: true,
    collections: sandboxCollectionMap,
    portfolio: {
      id: portfolio.id,
      currency: portfolio.currency,
      seededCashInr: portfolio.seededCashInr,
      availableCashInr: money(portfolio.availableCashInr),
      totalFeesInr: money(portfolio.totalFeesInr),
      investedValueInr,
      totalPortfolioValueInr,
      unrealisedPnlInr,
      diversificationScore,
      holdings,
      seededAt: portfolio.seededAt,
      updatedAt: portfolio.updatedAt,
    },
    assets: sampleAssets.filter((asset) => asset.isActive),
    transactions: transactions
      .filter((transaction) => transaction.userId === userId)
      .sort((a, b) => b.executedAt.localeCompare(a.executedAt)),
    allocation,
    risk: { concentrationPct, diversificationScore, notes: riskNotes },
    history,
    scenarios: scenarios.map((scenario) => ({
        code: scenario.code,
        maskedTitle: scenario.maskedTitle,
        maskedWindowLabel: scenario.maskedWindowLabel,
        description: scenario.description,
        sensitivityNotes: scenario.sensitivityNotes,
        rounds: scenario.rounds.length,
      })),
  };
}

export async function getSandboxOverview() {
  const userId = await currentUserId();
  return userId ? buildOverview(userId) : null;
}

const tradeInput = z.object({
  side: z.enum(["buy", "sell"]),
  units: z.coerce
    .number()
    .finite()
    .positive()
    .max(100000)
    .refine(
      (value) => Number(value.toFixed(6)) === value,
      "Use at most six decimal places.",
    ),
});

function calculateQuote(
  portfolio: PortfolioRecord,
  asset: SandboxAsset,
  side: SandboxSide,
  units: number,
): SandboxTradeQuote {
  const normalizedUnits = quantity(units);
  const grossAmountInr = money(normalizedUnits * asset.currentSimPriceInr);
  const feeInr = money(grossAmountInr * asset.feeRatePct);
  const netAmountInr =
    side === "buy"
      ? money(grossAmountInr + feeInr)
      : money(grossAmountInr - feeInr);
  const heldUnits = portfolio.holdings.get(asset.symbol)?.units ?? 0;
  let reason: string | undefined;
  if (side === "buy" && netAmountInr > portfolio.availableCashInr)
    reason = "This simulated purchase is above the available virtual cash.";
  if (side === "sell" && normalizedUnits > heldUnits)
    reason =
      "You cannot simulate selling more units than this portfolio holds.";
  return {
    side,
    symbol: asset.symbol,
    units: normalizedUnits,
    unitPriceInr: asset.currentSimPriceInr,
    grossAmountInr,
    feeInr,
    netAmountInr,
    remainingCashInr: money(
      side === "buy"
        ? portfolio.availableCashInr - netAmountInr
        : portfolio.availableCashInr + netAmountInr,
    ),
    canExecute: !reason && grossAmountInr > 0,
    ...(reason ? { reason } : {}),
  };
}

export async function getSandboxTradeQuote(
  symbolInput: string,
  input: unknown,
) {
  const userId = await currentUserId();
  const parsed = tradeInput.safeParse(input);
  const symbol = z.string().trim().min(1).max(40).safeParse(symbolInput);
  if (!userId)
    return {
      ok: false as const,
      message: "The sandbox is not connected to an account service.",
    };
  if (!symbol.success || !parsed.success)
    return {
      ok: false as const,
      message: "Enter a valid positive unit amount.",
    };
  const asset = assetBySymbol(symbol.data);
  if (!asset)
    return {
      ok: false as const,
      message: "This simulated asset is unavailable.",
    };
  const quote = calculateQuote(
    getPortfolio(userId),
    asset,
    parsed.data.side,
    parsed.data.units,
  );
  return { ok: true as const, quote };
}

export async function executeSandboxTrade(symbolInput: string, input: unknown) {
  const userId = await currentUserId();
  const parsed = z
    .object({
      side: z.enum(["buy", "sell"]),
      units: z.coerce.number().finite().positive().max(100000),
      idempotencyKey: z.string().uuid(),
    })
    .safeParse(input);
  const symbol = z.string().trim().min(1).max(40).safeParse(symbolInput);
  if (!userId)
    return {
      ok: false as const,
      message: "The sandbox is not connected to an account service.",
    };
  if (
    !symbol.success ||
    !parsed.success ||
    Number(parsed.data.units.toFixed(6)) !== parsed.data.units
  )
    return {
      ok: false as const,
      message: "Check the simulated units and try again.",
    };
  const idempotencyKey = `${userId}:sandbox:${parsed.data.idempotencyKey}`;
  const existing = transactionByIdempotencyKey.get(idempotencyKey);
  if (existing)
    return {
      ok: true as const,
      message: "This simulated transaction was already recorded.",
      transaction: existing,
    };
  const asset = assetBySymbol(symbol.data);
  if (!asset)
    return {
      ok: false as const,
      message: "This simulated asset is unavailable.",
    };
  const portfolio = getPortfolio(userId);
  const quote = calculateQuote(
    portfolio,
    asset,
    parsed.data.side,
    parsed.data.units,
  );
  if (!quote.canExecute)
    return {
      ok: false as const,
      message:
        quote.reason ?? "This simulated transaction cannot be completed.",
    };

  // No await occurs after validation: this in-memory mock applies the portfolio and ledger mutations together.
  const previous = portfolio.holdings.get(asset.symbol);
  if (parsed.data.side === "buy") {
    const units = quantity((previous?.units ?? 0) + quote.units);
    const avgCostInr = money(
      ((previous?.units ?? 0) * (previous?.avgCostInr ?? 0) +
        quote.grossAmountInr) /
        units,
    );
    portfolio.holdings.set(asset.symbol, { units, avgCostInr });
    portfolio.availableCashInr = money(
      portfolio.availableCashInr - quote.netAmountInr,
    );
  } else {
    const remaining = quantity((previous?.units ?? 0) - quote.units);
    if (remaining <= 0) portfolio.holdings.delete(asset.symbol);
    else
      portfolio.holdings.set(asset.symbol, {
        units: remaining,
        avgCostInr: previous?.avgCostInr ?? asset.currentSimPriceInr,
      });
    portfolio.availableCashInr = money(
      portfolio.availableCashInr + quote.netAmountInr,
    );
  }
  portfolio.totalFeesInr = money(portfolio.totalFeesInr + quote.feeInr);
  portfolio.updatedAt = now();
  const transaction: SandboxTransaction = {
    id: `sandbox-tx-${randomUUID()}`,
    portfolioId: portfolio.id,
    userId,
    assetId: asset.id,
    symbolSnapshot: asset.symbol,
    txType: parsed.data.side,
    units: quote.units,
    unitPriceInr: quote.unitPriceInr,
    grossAmountInr: quote.grossAmountInr,
    feeInr: quote.feeInr,
    netAmountInr: quote.netAmountInr,
    cashAfterInr: portfolio.availableCashInr,
    idempotencyKey,
    executedAt: portfolio.updatedAt,
  };
  transactionByIdempotencyKey.set(idempotencyKey, transaction);
  transactions.push(transaction);
  return {
    ok: true as const,
    message: `${parsed.data.side === "buy" ? "Purchase" : "Sale"} simulated. No real order was placed.`,
    transaction,
  };
}

export async function getSandboxAsset(symbolInput: string) {
  const data = await getSandboxOverview();
  if (!data) return null;
  const asset = data.assets.find(
    (item) => item.symbol.toLowerCase() === symbolInput.toLowerCase(),
  );
  if (!asset) return null;
  return {
    asset,
    holding: data.portfolio.holdings.find(
      (item) => item.symbol === asset.symbol,
    ),
    related: data.assets.filter(
      (item) =>
        item.assetClass === asset.assetClass && item.symbol !== asset.symbol,
    ),
    isDevelopmentMock: true as const,
  };
}

export async function getSandboxTransactions() {
  const data = await getSandboxOverview();
  return data?.transactions ?? null;
}

export async function startSandboxScenario(input: unknown) {
  const userId = await currentUserId();
  const parsed = z
    .object({
      code: z.string().min(1).max(80),
      idempotencyKey: z.string().uuid(),
    })
    .safeParse(input);
  if (!userId)
    return {
      ok: false as const,
      message: "Scenario runs are not connected to an account service.",
    };
  if (!parsed.success)
    return {
      ok: false as const,
      message: "This scenario could not be started.",
    };
  const scenario = scenarios.find((item) => item.code === parsed.data.code);
  if (!scenario)
    return { ok: false as const, message: "This scenario is unavailable." };
  const mutationKey = `${userId}:${parsed.data.idempotencyKey}`;
  const existingId = scenarioMutationIds.get(mutationKey);
  if (existingId)
    return {
      ok: true as const,
      runId: existingId,
      message: "This scenario run was already started.",
    };
  const overview = buildOverview(userId);
  const id = `scenario-run-${randomUUID()}`;
  const run: SandboxScenarioRun = {
    id,
    scenarioCode: scenario.code,
    maskedTitle: scenario.maskedTitle,
    status: "in_progress",
    currentRound: 0,
    startingValueInr: overview.portfolio.totalPortfolioValueInr,
    behaviouralFeedback: [],
    decisions: [],
    xpAwarded: 0,
    rounds: scenario.rounds.map(
      ({
        roundNumber,
        headline,
        shockSummary,
        portfolioShockPct,
        decisionOptions,
      }) => ({
        roundNumber,
        headline,
        shockSummary,
        portfolioShockPct,
        decisionOptions: decisionOptions.map(({ key, title, description }) => ({
          key,
          title,
          description,
        })),
      }),
    ),
  };
  scenarioRuns.set(id, { userId, run });
  scenarioMutationIds.set(mutationKey, id);
  return {
    ok: true as const,
    runId: id,
    message:
      "Scenario started. Historical dates remain hidden during the decision rounds.",
  };
}

export async function getSandboxScenarioRun(runIdInput: string) {
  const userId = await currentUserId();
  if (!userId) return null;
  const runId = z.string().min(1).max(120).safeParse(runIdInput);
  if (!runId.success) return null;
  const record = scenarioRuns.get(runId.data);
  if (!record || record.userId !== userId) return null;
  const run = record.run;
  if (run.status !== "completed") return run;
  const scenario = scenarios.find((item) => item.code === run.scenarioCode);
  if (!scenario) return run;
  return {
    ...run,
    revealedTitle: scenario.revealedTitle,
    revealedPeriodStart: scenario.revealedPeriodStart,
    revealedPeriodEnd: scenario.revealedPeriodEnd,
  };
}

export async function submitSandboxScenarioDecision(
  runIdInput: string,
  input: unknown,
) {
  const userId = await currentUserId();
  const parsed = z
    .object({
      selectedOptionKey: z.string().min(1).max(50),
      reasoningNote: z.string().trim().max(500).optional(),
      idempotencyKey: z.string().uuid(),
    })
    .safeParse(input);
  const runId = z.string().min(1).max(120).safeParse(runIdInput);
  if (!userId)
    return {
      ok: false as const,
      message: "Scenario decisions are not connected to an account service.",
    };
  if (!parsed.success || !runId.success)
    return {
      ok: false as const,
      message: "Choose one of the available scenario responses.",
    };
  const record = scenarioRuns.get(runId.data);
  if (!record || record.userId !== userId)
    return { ok: false as const, message: "This scenario run is unavailable." };
  const mutationKey = `${userId}:${parsed.data.idempotencyKey}`;
  const previousRunId = decisionMutationIds.get(mutationKey);
  if (previousRunId === runId.data)
    return {
      ok: true as const,
      message: "This decision was already recorded.",
    };
  const run = record.run;
  if (run.status === "completed")
    return {
      ok: false as const,
      message: "This scenario has already been completed.",
    };
  const scenario = scenarios.find((item) => item.code === run.scenarioCode);
  const round = scenario?.rounds[run.currentRound];
  if (!scenario || !round)
    return {
      ok: false as const,
      message: "This scenario round is unavailable.",
    };
  const option = round.decisionOptions.find(
    (item) => item.key === parsed.data.selectedOptionKey,
  );
  if (!option)
    return {
      ok: false as const,
      message: "Choose one of the listed responses.",
    };
  const impactPct = round.portfolioShockPct + option.actionRules.extraPct;
  const beforeValue =
    run.currentRound === 0
      ? run.startingValueInr
      : (run.finalValueInr ?? run.startingValueInr);
  const nextValue = money(Math.max(0, beforeValue * (1 + impactPct / 100)));
  run.decisions.push({
    roundNumber: round.roundNumber,
    selectedOptionKey: option.key,
    ...(parsed.data.reasoningNote
      ? { reasoningNote: parsed.data.reasoningNote }
      : {}),
    executedDelta: { impactPct, portfolioValueAfterInr: nextValue },
    decidedAt: now(),
  });
  run.behaviouralFeedback.push({
    type: "reflection",
    title: option.title,
    note: option.actionRules.note,
  });
  run.finalValueInr = nextValue;
  run.currentRound += 1;
  decisionMutationIds.set(mutationKey, run.id);
  if (run.currentRound >= scenario.rounds.length) {
    run.status = "completed";
    run.returnPct = run.startingValueInr
      ? Math.round((nextValue / run.startingValueInr - 1) * 10000) / 100
      : 0;
    run.baseline6040ValueInr = money(
      run.startingValueInr * (1 + scenario.baselineReturnPct / 100),
    );
    run.baselineReturnPct = scenario.baselineReturnPct;
    run.panicExitValueInr = money(
      run.startingValueInr * (1 + scenario.panicReturnPct / 100),
    );
    run.decisionAlphaInr = money(nextValue - run.baseline6040ValueInr);
    run.disciplineScore = Math.max(
      0,
      100 -
        run.decisions.filter(
          (decision) => decision.selectedOptionKey === "exit",
        ).length *
          15,
    );
    run.luckVsSkill = {
      skillRebalancingPct: Math.min(
        100,
        Math.max(
          0,
          run.decisions.filter(
            (decision) =>
              decision.selectedOptionKey === "rebalance" ||
              decision.selectedOptionKey === "reduce",
          ).length * 25,
        ),
      ),
      skillNoPanicPct: run.decisions.some(
        (decision) => decision.selectedOptionKey === "exit",
      )
        ? 40
        : 80,
      luckTailwindPct: 50,
    };
  }
  return {
    ok: true as const,
    message:
      run.status === "completed"
        ? "Scenario complete. The historical window is now revealed."
        : "Decision saved for this development scenario.",
    runId: run.id,
  };
}
