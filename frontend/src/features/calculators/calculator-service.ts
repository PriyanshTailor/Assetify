import "server-only";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { serverEnvironment } from "@/config/env";
import { getAuthenticatedSession } from "@/features/auth/mock-adapter";
import type {
  CalculatorDefinition,
  CalculatorField,
  CalculatorResult,
  CalculatorSlug,
  SavedCalculatorRun,
} from "@/features/calculators/calculator-types";

/** Exact MongoDB v2 collection names; this adapter does not imply an API. */
export const calculatorCollectionMap = {
  definitions: "financial_tool_definitions",
  runs: "calculator_runs",
  cities: "cities",
  fxRates: "fx_rates",
  localMetrics: "local_insight_metrics",
  products: "financial_products",
  regulatoryRules: "regulatory_rules",
  ruleVersions: "regulatory_rule_versions",
} as const;

const moneyField = (
  key: string,
  label: string,
  defaultValue: number,
  max = 100_000_000,
  helper?: string,
): CalculatorField => ({
  key,
  label,
  min: 0,
  max,
  step: 100,
  unit: "INR",
  defaultValue,
  helper,
});
const rateField = (
  key: string,
  label: string,
  defaultValue: number,
  max = 100,
  helper?: string,
): CalculatorField => ({
  key,
  label,
  min: 0,
  max,
  step: 0.1,
  unit: "%",
  defaultValue,
  helper,
});
const durationField = (
  key: string,
  label: string,
  defaultValue: number,
  max = 50,
  unit = "years",
): CalculatorField => ({
  key,
  label,
  min: 1,
  max,
  step: 1,
  unit,
  defaultValue,
});

const definitions: CalculatorDefinition[] = [
  {
    slug: "sip",
    name: "SIP Calculator",
    category: "wealth_goals",
    description:
      "Explore how monthly contributions and editable assumptions affect an estimated future value.",
    formulaText:
      "Monthly contributions are added to a simulated balance and compounded monthly. Annual step-up is applied at each year boundary; inflation adjustment divides the estimate by (1 + inflation)^years.",
    fields: [
      moneyField(
        "monthlyContribution",
        "Monthly contribution",
        10000,
        10000000,
      ),
      rateField(
        "annualReturnPct",
        "Expected annual return assumption",
        8,
        40,
        "An editable scenario input, not a forecast.",
      ),
      durationField("durationYears", "Investment duration", 15),
      rateField("annualStepUpPct", "Annual contribution step-up", 5, 50),
      rateField("inflationPct", "Inflation assumption", 5, 30),
    ],
    assumptions: [
      "Contributions are assumed at the end of each month.",
      "Returns compound monthly at the annual rate divided by twelve.",
      "Fees, taxes and contribution timing differences are excluded.",
    ],
  },
  {
    slug: "goal-planner",
    name: "Goal Planner",
    category: "wealth_goals",
    description:
      "Estimate an inflation-adjusted goal and a monthly contribution under editable assumptions.",
    formulaText:
      "Inflation-adjusted target = goal today × (1 + inflation)^years. Existing savings grow at the assumed annual return; the remaining gap is divided by a monthly annuity factor.",
    fields: [
      moneyField("goalAmountToday", "Goal amount today", 2000000),
      rateField("inflationPct", "Inflation assumption", 5, 30),
      durationField("durationYears", "Target duration", 10),
      moneyField("existingSavings", "Existing savings", 250000),
      rateField("annualReturnPct", "Expected annual return assumption", 7, 40),
    ],
    assumptions: [
      "Contributions are monthly and paid at month end.",
      "Existing savings are assumed to grow at the same editable return assumption.",
      "Taxes, fees and changes to the goal are excluded.",
    ],
  },
  {
    slug: "rent-vs-buy",
    name: "Rent vs Buy Calculator",
    category: "ownership_housing",
    description:
      "Compare simplified housing cost and wealth scenarios using assumptions you enter.",
    formulaText:
      "Buying estimates mortgage payments, fees, maintenance and property value at the end of tenure. Renting estimates rent with annual escalation and invests the down payment plus monthly cost differences at the alternative return assumption.",
    fields: [
      moneyField("propertyPrice", "Property price", 8000000),
      rateField("downPaymentPct", "Down payment", 20, 100),
      rateField("loanInterestPct", "Loan interest assumption", 8.5, 40),
      durationField("loanTenureYears", "Loan tenure", 20, 40),
      moneyField("monthlyRent", "Monthly rent", 30000),
      rateField("rentEscalationPct", "Annual rent escalation", 5, 50),
      rateField(
        "propertyAppreciationPct",
        "Annual property appreciation",
        4,
        40,
      ),
      rateField(
        "annualMaintenancePct",
        "Annual maintenance as % of price",
        1,
        20,
      ),
      rateField(
        "registrationPct",
        "Registration and stamp cost assumption",
        7,
        30,
      ),
      rateField(
        "alternativeReturnPct",
        "Alternative investment return assumption",
        7,
        40,
      ),
    ],
    assumptions: [
      "A fixed-rate amortising loan is assumed for the full selected tenure.",
      "Property maintenance is based on the initial price and held constant in real rupees.",
      "The renter invests the down payment and monthly cost difference at the entered alternative return.",
      "Taxes, brokerage, vacancy, transaction costs beyond the entered fee assumption and home utility value are excluded.",
    ],
  },
  {
    slug: "true-cost",
    name: "True Cost of Ownership",
    category: "ownership_housing",
    description:
      "Estimate total cost for housing or automobile ownership with transparent inputs.",
    formulaText:
      "Total ownership cost = purchase cost + estimated loan interest + running costs + insurance + maintenance − estimated resale value. Resale value uses the entered annual depreciation assumption.",
    fields: [
      {
        key: "assetKind",
        label: "Ownership type (0 = housing, 1 = automobile)",
        min: 0,
        max: 1,
        step: 1,
        unit: "choice",
        defaultValue: 1,
      },
      moneyField("purchaseCost", "Purchase cost", 1500000),
      rateField("downPaymentPct", "Down payment", 20, 100),
      rateField("loanInterestPct", "Loan interest assumption", 9, 40),
      durationField("ownershipYears", "Ownership duration", 5, 40),
      moneyField("annualRunningCost", "Annual running costs", 90000),
      moneyField("annualInsurance", "Annual insurance", 22000),
      moneyField("annualMaintenance", "Annual maintenance", 35000),
      rateField(
        "annualDepreciationPct",
        "Annual depreciation assumption",
        12,
        80,
      ),
      rateField(
        "resaleRetentionPct",
        "Additional resale retention factor",
        100,
        100,
        "Use 100% to apply only the annual depreciation assumption.",
      ),
    ],
    assumptions: [
      "A fixed-rate amortising loan is used when the entered down payment is below the purchase cost.",
      "Annual costs are held constant in nominal rupees.",
      "Resale is estimated using compound depreciation and the entered retention factor.",
      "Actual condition, local taxes, fees and financing terms may differ.",
    ],
  },
  {
    slug: "life-event-stress-test",
    name: "Life-Event Stress Test",
    category: "stress_allocation",
    description:
      "Model how a hypothetical interruption or expense affects liquid reserves.",
    formulaText:
      "Remaining liquidity = savings − unexpected expense − interruption-months × essential monthly costs − added EMI burden. Coverage months = remaining liquidity divided by essential monthly costs plus the EMI increase.",
    fields: [
      moneyField("monthlyIncome", "Monthly income", 100000),
      moneyField("essentialMonthlyCosts", "Essential monthly costs", 55000),
      moneyField("liquidSavings", "Liquid savings", 400000),
      moneyField("unexpectedExpense", "Unexpected expense", 100000),
      {
        key: "incomeInterruptionMonths",
        label: "Income interruption",
        min: 0,
        max: 36,
        step: 1,
        unit: "months",
        defaultValue: 2,
      },
      moneyField("monthlyEmiIncrease", "Monthly EMI increase", 0),
      {
        key: "liquidityStressMonths",
        label: "Liquidity stress horizon",
        min: 1,
        max: 36,
        step: 1,
        unit: "months",
        defaultValue: 6,
      },
    ],
    assumptions: [
      "The scenario is a simple cash-flow stress estimate, not an emergency plan.",
      "Income during interruption is treated as zero; benefits, alternate income and borrowing are excluded.",
      "No household-specific advice or credit assessment is performed.",
    ],
  },
  {
    slug: "allocation",
    name: "Multi-Asset Allocation Planner",
    category: "stress_allocation",
    description:
      "Explore a hypothetical allocation across all seven supported asset classes.",
    formulaText:
      "Each allocation amount = capital × entered weight. The weighted return assumption is the sum of each asset-class weight multiplied by its entered annual return assumption.",
    fields: [
      moneyField("capital", "Portfolio amount for this exercise", 1000000),
      rateField("weightRealEstate", "Real Estate allocation", 20),
      rateField("weightAutomobiles", "Automobiles allocation", 0),
      rateField("weightGold", "Gold allocation", 15),
      rateField("weightLuxuryGoods", "Luxury Goods allocation", 0),
      rateField("weightStocks", "Stocks allocation", 30),
      rateField("weightMutualFunds", "Mutual Funds allocation", 25),
      rateField("weightCryptocurrency", "Cryptocurrency allocation", 10),
      rateField("returnRealEstate", "Real Estate return assumption", 5),
      rateField("returnAutomobiles", "Automobiles return assumption", 0),
      rateField("returnGold", "Gold return assumption", 5),
      rateField("returnLuxuryGoods", "Luxury Goods return assumption", 0),
      rateField("returnStocks", "Stocks return assumption", 8),
      rateField("returnMutualFunds", "Mutual Funds return assumption", 7),
      rateField(
        "returnCryptocurrency",
        "Cryptocurrency return assumption",
        0,
        100,
      ),
    ],
    assumptions: [
      "Allocation weights must total exactly 100%.",
      "Return assumptions are editable and are not expected or guaranteed returns.",
      "No rebalancing, fees, taxes, liquidity or correlations are modeled.",
    ],
  },
  {
    slug: "crypto-risk-tax",
    name: "Crypto Risk and Tax Lab",
    category: "tax_risk",
    description:
      "Explore drawdown and an editable tax-rate scenario for a hypothetical crypto transaction.",
    formulaText:
      "Taxable positive gain estimate = max(0, sale proceeds − cost basis − transaction fees). Estimated tax = positive gain × entered tax-rate assumption. A drawdown scenario applies the entered decline percentage to the position amount.",
    fields: [
      moneyField("costBasis", "Acquisition cost basis", 100000),
      moneyField("saleProceeds", "Hypothetical sale proceeds", 125000),
      moneyField("transactionFees", "Transaction fees", 1000),
      rateField(
        "taxRatePct",
        "Tax-rate assumption for this exercise",
        0,
        100,
        "No statutory rate is prefilled; verify applicable rules independently.",
      ),
      moneyField(
        "positionAmount",
        "Position amount for drawdown scenario",
        100000,
      ),
      rateField("drawdownPct", "Hypothetical drawdown", 30, 100),
      durationField("holdingPeriodYears", "Holding period", 1, 100),
      {
        key: "ruleEffectiveYear",
        label: "Rule effective year reference (user supplied)",
        min: 2000,
        max: 2100,
        step: 1,
        unit: "year",
        defaultValue: 2025,
      },
    ],
    assumptions: [
      "Tax rate is a user-supplied assumption and does not represent current law.",
      "No loss offset, surcharge, cess, withholding, transaction type or jurisdiction rule is modeled.",
      "Crypto scenarios are highly simplified and can omit substantial risks.",
    ],
    taxBaselineLabel: "No verified statutory baseline loaded",
  },
  {
    slug: "tax-impact",
    name: "Tax Impact Simulator",
    category: "tax_risk",
    description:
      "Estimate tax impact using an explicitly entered rate and effective-date note.",
    formulaText:
      "Estimated tax = max(0, realised gain − eligible costs entered) × user-entered effective tax rate. Estimated post-tax gain = realised gain − estimated tax.",
    fields: [
      moneyField("realisedGain", "Hypothetical realised gain", 250000),
      moneyField("eligibleCosts", "Costs entered for this exercise", 0),
      rateField(
        "taxRatePct",
        "Tax-rate assumption",
        0,
        100,
        "No current statutory rate is prefilled; check the official rule and your circumstances.",
      ),
      moneyField("surchargeAmount", "Additional amount assumption", 0),
      {
        key: "effectiveYear",
        label: "Rule effective year for your own reference",
        min: 2000,
        max: 2100,
        step: 1,
        unit: "year",
        defaultValue: 2025,
      },
    ],
    assumptions: [
      "This tool does not load or verify current tax law or a regulatory rule version.",
      "Enter a rate only after checking an official source and the relevant effective date.",
      "No exemptions, surcharge thresholds, cess, deductions, loss treatment or individual circumstances are modeled.",
    ],
    taxBaselineLabel: "No verified statutory baseline loaded",
  },
];

const definitionBySlug = new Map(
  definitions.map((definition) => [definition.slug, definition]),
);
const savedRuns = new Map<string, SavedCalculatorRun[]>();
const mockEnabled = () =>
  process.env.NODE_ENV === "development" &&
  serverEnvironment.AUTH_ADAPTER === "mock";

async function currentUserId() {
  if (!mockEnabled()) return null;
  const session = await getAuthenticatedSession();
  return session?.user.id ?? null;
}

export async function getCalculatorDefinitions() {
  return definitions;
}

export async function getCalculatorDefinition(slugInput: string) {
  const parsed = z.string().min(1).max(80).safeParse(slugInput);
  if (!parsed.success) return null;
  return definitionBySlug.get(parsed.data as CalculatorSlug) ?? null;
}

function inputSchema(definition: CalculatorDefinition) {
  return z
    .object(
      Object.fromEntries(
        definition.fields.map((field) => [
          field.key,
          z.coerce.number().finite().min(field.min).max(field.max),
        ]),
      ),
    )
    .strict();
}

function cents(value: number) {
  if (!Number.isFinite(value) || Math.abs(value) > 1_000_000_000_000)
    throw new Error("This amount is outside the supported estimate range.");
  return BigInt(Math.round(value * 100));
}
function fromCents(value: bigint | number) {
  return Number(value) / 100;
}
function roundCents(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value);
}
function moneyResult(centsValue: number) {
  return fromCents(BigInt(roundCents(centsValue)));
}
function principalCents(value: number) {
  return Number(cents(value));
}
function formatPercent(value: number) {
  return Math.round(value * 100) / 100;
}

function sipValue(
  monthlyCents: number,
  annualReturnPct: number,
  durationYears: number,
  stepUpPct: number,
) {
  const monthlyRate = annualReturnPct / 100 / 12;
  let balanceCents = 0;
  let contributedCents = 0;
  for (let month = 0; month < durationYears * 12; month += 1) {
    const annualContributionCents =
      monthlyCents * (1 + stepUpPct / 100) ** Math.floor(month / 12);
    balanceCents = roundCents(
      (balanceCents + annualContributionCents) * (1 + monthlyRate),
    );
    contributedCents += roundCents(annualContributionCents);
  }
  return {
    futureValue: moneyResult(balanceCents),
    invested: moneyResult(contributedCents),
    gains: moneyResult(balanceCents - contributedCents),
  };
}

function monthlyPayment(
  principalCentsValue: number,
  annualRatePct: number,
  months: number,
) {
  if (principalCentsValue <= 0) return 0;
  const monthlyRate = annualRatePct / 1200;
  if (monthlyRate === 0) return roundCents(principalCentsValue / months);
  const growth = (1 + monthlyRate) ** months;
  return roundCents(
    (principalCentsValue * monthlyRate * growth) / (growth - 1),
  );
}

function simulate(
  definition: CalculatorDefinition,
  values: Record<string, number>,
): CalculatorResult {
  const scenarios: CalculatorResult["scenarios"] = [];
  let summary: CalculatorResult["summary"] = [];
  let breakdown: CalculatorResult["breakdown"] = [];
  let chart: CalculatorResult["chart"] = {
    label: "Scenario comparison",
    values: [],
  };
  const assumptions = [...definition.assumptions];
  const currency = (label: string, value: number) => ({
    label,
    value: moneyResult(value),
    format: "currency" as const,
  });
  const percent = (label: string, value: number) => ({
    label,
    value: formatPercent(value),
    format: "percent" as const,
  });

  if (definition.slug === "sip") {
    const monthly = principalCents(values.monthlyContribution);
    const base = sipValue(
      monthly,
      values.annualReturnPct,
      values.durationYears,
      values.annualStepUpPct,
    );
    const pessi = sipValue(
      monthly,
      Math.max(0, values.annualReturnPct - 3),
      values.durationYears,
      values.annualStepUpPct,
    );
    const opti = sipValue(
      monthly,
      values.annualReturnPct + 3,
      values.durationYears,
      values.annualStepUpPct,
    );
    const inflationValue = moneyResult(
      Number(cents(base.futureValue)) /
        (1 + values.inflationPct / 100) ** values.durationYears,
    );
    summary = [
      currency("Estimated future value", Number(cents(base.futureValue))),
      currency("Invested amount", Number(cents(base.invested))),
      currency("Estimated gains", Number(cents(base.gains))),
      currency("Inflation-adjusted value", Number(cents(inflationValue))),
    ];
    breakdown = [
      currency("Monthly contribution, first year", monthly),
      percent("Expected return assumption", values.annualReturnPct),
      percent("Annual contribution step-up", values.annualStepUpPct),
      percent("Inflation assumption", values.inflationPct),
    ];
    scenarios.push(
      {
        name: "pessimistic",
        note: "Return assumption reduced by 3 percentage points",
        value: pessi.futureValue,
        format: "currency",
      },
      {
        name: "base",
        note: "Entered return assumption",
        value: base.futureValue,
        format: "currency",
      },
      {
        name: "optimistic",
        note: "Return assumption increased by 3 percentage points",
        value: opti.futureValue,
        format: "currency",
      },
    );
    chart = {
      label: "Estimated SIP value by return scenario",
      values: scenarios.map((item) => ({
        label: item.name,
        value: item.value,
      })),
    };
  } else if (definition.slug === "goal-planner") {
    const todayCents = principalCents(values.goalAmountToday);
    const target = moneyResult(
      Number(cents(todayCents)) *
        (1 + values.inflationPct / 100) ** values.durationYears,
    );
    const savingsNow = principalCents(values.existingSavings);
    const savingsFuture = roundCents(
      savingsNow * (1 + values.annualReturnPct / 100) ** values.durationYears,
    );
    const gapCents = Math.max(0, Number(cents(target)) - savingsFuture);
    const months = values.durationYears * 12;
    const monthlyRate = values.annualReturnPct / 1200;
    const factor =
      monthlyRate === 0
        ? months
        : ((1 + monthlyRate) ** months - 1) / monthlyRate;
    const contributionCents =
      factor > 0 ? roundCents(gapCents / factor) : gapCents;
    summary = [
      currency("Inflation-adjusted target", Number(cents(target))),
      currency("Estimated gap after existing savings", gapCents),
      currency("Required monthly contribution", contributionCents),
    ];
    breakdown = [
      currency("Goal amount today", todayCents),
      currency("Existing savings future estimate", savingsFuture),
      percent("Inflation assumption", values.inflationPct),
      percent("Return assumption", values.annualReturnPct),
    ];
    scenarios.push(
      {
        name: "pessimistic",
        note: "Return assumption reduced by 3 percentage points",
        value: monthlyRequired(gapCents, values.annualReturnPct - 3, months),
        format: "currency",
      },
      {
        name: "base",
        note: "Entered return assumption",
        value: fromCents(BigInt(contributionCents)),
        format: "currency",
      },
      {
        name: "optimistic",
        note: "Return assumption increased by 3 percentage points",
        value: monthlyRequired(gapCents, values.annualReturnPct + 3, months),
        format: "currency",
      },
    );
    chart = {
      label: "Required monthly contribution by return scenario",
      values: scenarios.map((item) => ({
        label: item.name,
        value: item.value,
      })),
    };
  } else if (definition.slug === "rent-vs-buy") {
    const price = principalCents(values.propertyPrice);
    const down = roundCents((price * values.downPaymentPct) / 100);
    const loan = price - down;
    const months = values.loanTenureYears * 12;
    const emi = monthlyPayment(loan, values.loanInterestPct, months);
    const interest = Math.max(0, emi * months - loan);
    const registration = roundCents((price * values.registrationPct) / 100);
    const maintenance = roundCents(
      ((price * values.annualMaintenancePct) / 100) * values.loanTenureYears,
    );
    const homeValue = roundCents(
      price *
        (1 + values.propertyAppreciationPct / 100) ** values.loanTenureYears,
    );
    const rentMonthlyCents = principalCents(values.monthlyRent);
    let rentTotalCents = 0;
    let investedCents = roundCents(down + registration);
    const monthlyReturn = values.alternativeReturnPct / 1200;
    for (let month = 0; month < months; month += 1) {
      const year = Math.floor(month / 12);
      const rent = roundCents(
        rentMonthlyCents * (1 + values.rentEscalationPct / 100) ** year,
      );
      rentTotalCents += rent;
      const ownCost =
        month < months
          ? emi + roundCents((price * values.annualMaintenancePct) / 100 / 12)
          : 0;
      investedCents = roundCents(
        (investedCents + ownCost - rent) * (1 + monthlyReturn),
      );
    }
    const buyNet = homeValue - maintenance - registration - interest;
    const rentNet = investedCents;
    const difference = buyNet - rentNet;
    summary = [
      currency("Estimated buy-side property value", homeValue),
      currency("Estimated loan interest", interest),
      currency("Estimated rent paid", rentTotalCents),
      currency("Illustrative buy-side less rent-side result", difference),
    ];
    breakdown = [
      currency("Down payment", down),
      currency("Registration and stamp assumption", registration),
      currency("Maintenance estimate", maintenance),
      currency("Monthly loan payment", emi),
    ];
    scenarios.push(
      {
        name: "pessimistic",
        note: "Property appreciation reduced by 2 points; alternative return raised by 2",
        value: rentBuyDifference(price, down, values, -2, 2),
        format: "currency",
      },
      {
        name: "base",
        note: "Entered housing and alternative return assumptions",
        value: difference,
        format: "currency",
      },
      {
        name: "optimistic",
        note: "Property appreciation raised by 2 points; alternative return reduced by 2",
        value: rentBuyDifference(price, down, values, 2, -2),
        format: "currency",
      },
    );
    chart = {
      label: "Simplified estimated net position",
      values: [
        { label: "Buy estimate", value: buyNet },
        { label: "Rent + invest estimate", value: rentNet },
      ],
    };
  } else if (definition.slug === "true-cost") {
    const purchase = principalCents(values.purchaseCost);
    const down = roundCents((purchase * values.downPaymentPct) / 100);
    const loan = purchase - down;
    const months = values.ownershipYears * 12;
    const emi = monthlyPayment(loan, values.loanInterestPct, months);
    const interest = Math.max(0, emi * months - loan);
    const running =
      principalCents(values.annualRunningCost) * values.ownershipYears;
    const insurance =
      principalCents(values.annualInsurance) * values.ownershipYears;
    const maintenance =
      principalCents(values.annualMaintenance) * values.ownershipYears;
    const resale = roundCents(
      (purchase *
        (1 - values.annualDepreciationPct / 100) ** values.ownershipYears *
        values.resaleRetentionPct) /
        100,
    );
    const totalCost =
      purchase + interest + running + insurance + maintenance - resale;
    summary = [
      currency("Estimated total ownership cost", totalCost),
      currency("Estimated resale value", resale),
      currency(
        "Average estimated monthly cost",
        roundCents(totalCost / months),
      ),
    ];
    breakdown = [
      currency("Purchase cost", purchase),
      currency("Estimated loan interest", interest),
      currency("Running costs", running),
      currency("Insurance", insurance),
      currency("Maintenance", maintenance),
    ];
    scenarios.push(
      {
        name: "pessimistic",
        note: "Depreciation 3 points higher and annual costs 10% higher",
        value: tcoTotal(purchase, values, 3, 1.1),
        format: "currency",
      },
      {
        name: "base",
        note: "Entered assumptions",
        value: totalCost,
        format: "currency",
      },
      {
        name: "optimistic",
        note: "Depreciation 3 points lower and annual costs 10% lower",
        value: tcoTotal(purchase, values, -3, 0.9),
        format: "currency",
      },
    );
    chart = {
      label: "Estimated cost components",
      values: [
        { label: "Purchase", value: moneyResult(purchase) },
        { label: "Interest", value: moneyResult(interest) },
        { label: "Running", value: moneyResult(running) },
        { label: "Insurance", value: moneyResult(insurance) },
        { label: "Maintenance", value: moneyResult(maintenance) },
        { label: "Resale offset", value: moneyResult(resale) },
      ],
    };
    assumptions.unshift(
      values.assetKind === 0
        ? "Ownership type selected: housing."
        : "Ownership type selected: automobile.",
    );
  } else if (definition.slug === "life-event-stress-test") {
    const savings = principalCents(values.liquidSavings);
    const outflow =
      principalCents(values.unexpectedExpense) +
      roundCents(
        (principalCents(values.essentialMonthlyCosts) +
          principalCents(values.monthlyEmiIncrease)) *
          values.incomeInterruptionMonths,
      );
    const remaining = savings - outflow;
    const monthlyNeed =
      principalCents(values.essentialMonthlyCosts) +
      principalCents(values.monthlyEmiIncrease);
    const coverage = monthlyNeed > 0 ? Math.max(0, remaining) / monthlyNeed : 0;
    const horizonCents = monthlyNeed * values.liquidityStressMonths;
    summary = [
      currency("Liquid savings after scenario", remaining),
      {
        label: "Estimated months of essential costs covered",
        value: Math.round(coverage * 10) / 10,
        format: "months",
      },
      currency("Selected stress horizon reserve", horizonCents),
      currency("Monthly income entered", principalCents(values.monthlyIncome)),
    ];
    breakdown = [
      currency("Starting liquid savings", savings),
      currency("Unexpected expense", principalCents(values.unexpectedExpense)),
      currency(
        "Interruption-period essential costs",
        principalCents(values.essentialMonthlyCosts) *
          values.incomeInterruptionMonths,
      ),
      currency(
        "EMI increase during interruption",
        principalCents(values.monthlyEmiIncrease) *
          values.incomeInterruptionMonths,
      ),
    ];
    scenarios.push(
      {
        name: "pessimistic",
        note: "One additional month of interruption",
        value: moneyResult(remaining - monthlyNeed),
        format: "currency",
      },
      {
        name: "base",
        note: "Entered stress assumptions",
        value: moneyResult(remaining),
        format: "currency",
      },
      {
        name: "optimistic",
        note: "One fewer month of interruption",
        value: moneyResult(remaining + monthlyNeed),
        format: "currency",
      },
    );
    chart = {
      label: "Liquid savings through stress scenario",
      values: [
        { label: "Starting", value: moneyResult(savings) },
        { label: "After scenario", value: moneyResult(remaining) },
        { label: "Stress horizon", value: moneyResult(horizonCents) },
      ],
    };
  } else if (definition.slug === "allocation") {
    const keys = [
      "RealEstate",
      "Automobiles",
      "Gold",
      "LuxuryGoods",
      "Stocks",
      "MutualFunds",
      "Cryptocurrency",
    ];
    const assetNames = [
      "Real Estate",
      "Automobiles",
      "Gold",
      "Luxury Goods",
      "Stocks",
      "Mutual Funds",
      "Cryptocurrency",
    ];
    const weights = keys.map((key) => values[`weight${key}`]);
    const totalWeight = weights.reduce((sum, value) => sum + value, 0);
    if (Math.abs(totalWeight - 100) > 0.01)
      throw new Error(
        `Allocation weights currently total ${formatPercent(totalWeight)}%. Adjust them to exactly 100%.`,
      );
    const capital = principalCents(values.capital);
    const returns = keys.map((key) => values[`return${key}`]);
    const amounts = weights.map((weight) =>
      roundCents((capital * weight) / 100),
    );
    const weightedReturn = weights.reduce(
      (sum, weight, index) => sum + (weight / 100) * returns[index],
      0,
    );
    const projected = (rate: number) =>
      moneyResult(roundCents(capital * (1 + rate / 100)));
    summary = [
      currency("Total exercise amount", capital),
      percent("Weighted return assumption", weightedReturn),
      currency(
        "One-year base scenario value",
        roundCents(capital * (1 + weightedReturn / 100)),
      ),
    ];
    breakdown = assetNames.map((label, index) =>
      currency(label, amounts[index]),
    );
    scenarios.push(
      {
        name: "pessimistic",
        note: "Each return assumption reduced by 3 points",
        value: projected(weightedReturn - 3),
        format: "currency",
      },
      {
        name: "base",
        note: "Entered weighted assumptions",
        value: projected(weightedReturn),
        format: "currency",
      },
      {
        name: "optimistic",
        note: "Each return assumption raised by 3 points",
        value: projected(weightedReturn + 3),
        format: "currency",
      },
    );
    chart = {
      label: "Hypothetical asset-class allocation",
      values: assetNames.map((label, index) => ({
        label,
        value: fromCents(BigInt(amounts[index])),
      })),
    };
  } else if (definition.slug === "crypto-risk-tax") {
    const cost = principalCents(values.costBasis);
    const proceeds = principalCents(values.saleProceeds);
    const fees = principalCents(values.transactionFees);
    const gain = proceeds - cost - fees;
    const tax = gain > 0 ? roundCents((gain * values.taxRatePct) / 100) : 0;
    const afterTax = gain - tax;
    const drawdown = roundCents(
      (principalCents(values.positionAmount) * values.drawdownPct) / 100,
    );
    summary = [
      currency("Hypothetical net gain / loss before tax", gain),
      currency("Tax estimate at entered rate", tax),
      currency("After-tax scenario estimate", afterTax),
      currency("Value decline in drawdown scenario", drawdown),
    ];
    breakdown = [
      currency("Cost basis", cost),
      currency("Sale proceeds", proceeds),
      currency("Transaction fees", fees),
      percent("User-entered tax-rate assumption", values.taxRatePct),
      percent("Hypothetical drawdown", values.drawdownPct),
      {
        label: "Holding period entered",
        value: values.holdingPeriodYears,
        format: "years",
      },
      {
        label: "Tax rule effective year reference entered",
        value: values.ruleEffectiveYear,
        format: "year",
      },
    ];
    scenarios.push(
      {
        name: "pessimistic",
        note: "Sale proceeds fall by the entered drawdown percentage",
        value: moneyResult(
          proceeds * (1 - values.drawdownPct / 100) - cost - fees,
        ),
        format: "currency",
      },
      {
        name: "base",
        note: "Entered transaction assumptions",
        value: moneyResult(afterTax),
        format: "currency",
      },
      {
        name: "optimistic",
        note: "Sale proceeds rise by the entered drawdown percentage",
        value: moneyResult(
          proceeds * (1 + values.drawdownPct / 100) - cost - fees,
        ),
        format: "currency",
      },
    );
    chart = {
      label: "Crypto transaction scenario comparison",
      values: scenarios.map((item) => ({
        label: item.name,
        value: item.value,
      })),
    };
  } else {
    const gain = principalCents(values.realisedGain);
    const costs = principalCents(values.eligibleCosts);
    const taxable = Math.max(0, gain - costs);
    const tax =
      roundCents((taxable * values.taxRatePct) / 100) +
      principalCents(values.surchargeAmount);
    const postTax = gain - tax;
    summary = [
      currency("Entered realised gain", gain),
      currency("Taxable base under this simplified input", taxable),
      currency("Estimated tax at entered assumptions", tax),
      currency("Post-tax gain estimate", postTax),
    ];
    breakdown = [
      currency("Entered eligible costs", costs),
      percent("User-entered tax rate", values.taxRatePct),
      currency(
        "Additional amount assumption",
        principalCents(values.surchargeAmount),
      ),
      {
        label: "Effective year reference entered",
        value: values.effectiveYear,
        format: "year",
      },
    ];
    scenarios.push(
      {
        name: "pessimistic",
        note: "Tax-rate assumption 5 points higher",
        value: moneyResult(
          (taxable * (values.taxRatePct + 5)) / 100 +
            principalCents(values.surchargeAmount),
        ),
        format: "currency",
      },
      {
        name: "base",
        note: "Entered assumptions",
        value: moneyResult(tax),
        format: "currency",
      },
      {
        name: "optimistic",
        note: "Tax-rate assumption 5 points lower",
        value: moneyResult(
          (taxable * Math.max(0, values.taxRatePct - 5)) / 100 +
            principalCents(values.surchargeAmount),
        ),
        format: "currency",
      },
    );
    chart = {
      label: "Tax impact under entered assumptions",
      values: [
        { label: "Gain", value: moneyResult(gain) },
        { label: "Tax estimate", value: moneyResult(tax) },
        { label: "Post-tax estimate", value: moneyResult(postTax) },
      ],
    };
  }
  return {
    toolSlug: definition.slug,
    summary,
    breakdown,
    chart,
    scenarios,
    assumptions,
    formulaText: definition.formulaText,
    ...(definition.category === "tax_risk"
      ? {
          educationalTaxNotice:
            "Educational estimate only. No current statutory tax baseline or rule version was loaded or verified. Tax treatment depends on the effective rules and individual facts; confirm with an official source or qualified tax professional.",
        }
      : {}),
  };
}

function monthlyRequired(gapCents: number, annualPct: number, months: number) {
  const rate = Math.max(0, annualPct) / 1200;
  const factor = rate === 0 ? months : ((1 + rate) ** months - 1) / rate;
  return moneyResult(factor > 0 ? roundCents(gapCents / factor) : gapCents);
}
function rentBuyDifference(
  price: number,
  down: number,
  values: Record<string, number>,
  appreciationDelta: number,
  alternativeDelta: number,
) {
  const months = values.loanTenureYears * 12;
  const registration = roundCents((price * values.registrationPct) / 100);
  const loan = price - down;
  const payment = monthlyPayment(loan, values.loanInterestPct, months);
  const interest = Math.max(0, payment * months - loan);
  const maintenance = roundCents(
    ((price * values.annualMaintenancePct) / 100) * values.loanTenureYears,
  );
  const home = roundCents(
    price *
      (1 +
        Math.max(-99, values.propertyAppreciationPct + appreciationDelta) /
          100) **
        values.loanTenureYears,
  );
  const rentStart = principalCents(values.monthlyRent);
  let invest = roundCents(down + registration);
  const monthlyRate =
    Math.max(-0.99, values.alternativeReturnPct + alternativeDelta) / 1200;
  for (let month = 0; month < months; month += 1) {
    const rent = roundCents(
      rentStart *
        (1 + values.rentEscalationPct / 100) ** Math.floor(month / 12),
    );
    const own =
      payment + roundCents((price * values.annualMaintenancePct) / 100 / 12);
    invest = roundCents((invest + own - rent) * (1 + monthlyRate));
  }
  return moneyResult(home - maintenance - registration - interest - invest);
}
function tcoTotal(
  purchase: number,
  values: Record<string, number>,
  depreciationDelta: number,
  costScale: number,
) {
  const down = roundCents((purchase * values.downPaymentPct) / 100);
  const months = values.ownershipYears * 12;
  const loan = purchase - down;
  const emi = monthlyPayment(loan, values.loanInterestPct, months);
  const interest = Math.max(0, emi * months - loan);
  const annualCosts =
    (principalCents(values.annualRunningCost) +
      principalCents(values.annualInsurance) +
      principalCents(values.annualMaintenance)) *
    values.ownershipYears;
  const resale = roundCents(
    (purchase *
      (1 -
        Math.max(0, values.annualDepreciationPct + depreciationDelta) / 100) **
        values.ownershipYears *
      values.resaleRetentionPct) /
      100,
  );
  return moneyResult(
    purchase + interest + roundCents(annualCosts * costScale) - resale,
  );
}

export async function calculateTool(slugInput: string, input: unknown) {
  const definition = await getCalculatorDefinition(slugInput);
  if (!definition)
    return {
      ok: false as const,
      message: "This financial tool is unavailable.",
    };
  const parsed = inputSchema(definition).safeParse(input);
  if (!parsed.success)
    return {
      ok: false as const,
      message:
        parsed.error.issues[0]?.message ?? "Check your inputs and try again.",
    };
  try {
    const result = simulate(definition, parsed.data as Record<string, number>);
    return {
      ok: true as const,
      result,
      inputs: parsed.data as Record<string, number>,
      definition,
    };
  } catch (error) {
    return {
      ok: false as const,
      message:
        error instanceof Error
          ? error.message
          : "The estimate could not be calculated.",
    };
  }
}

export async function saveCalculatorRun(
  slugInput: string,
  input: unknown,
  labelInput?: string,
) {
  const userId = await currentUserId();
  if (!userId)
    return {
      ok: false as const,
      message: "Saved calculations require the development account adapter.",
    };
  const parsedLabel = z
    .string()
    .trim()
    .max(80)
    .optional()
    .safeParse(labelInput);
  if (!parsedLabel.success)
    return { ok: false as const, message: "Use a shorter save label." };
  const calculated = await calculateTool(slugInput, input);
  if (!calculated.ok) return calculated;
  const record: SavedCalculatorRun = {
    id: `calculator-run-${randomUUID()}`,
    userId,
    toolSlug: calculated.definition.slug,
    ...(parsedLabel.data ? { label: parsedLabel.data } : {}),
    inputs: calculated.inputs,
    assumptions: Object.fromEntries(
      calculated.definition.fields.map((field) => [
        field.key,
        calculated.inputs[field.key],
      ]),
    ),
    outputs: calculated.result,
    scenarioTable: calculated.result.scenarios,
    createdAt: new Date().toISOString(),
  };
  const previous = savedRuns.get(userId) ?? [];
  savedRuns.set(userId, [record, ...previous].slice(0, 50));
  return {
    ok: true as const,
    message: "Calculation saved to this development session.",
    run: record,
  };
}

export async function getSavedCalculatorRuns(slugInput?: string) {
  const userId = await currentUserId();
  if (!userId) return null;
  const parsedSlug = slugInput
    ? await getCalculatorDefinition(slugInput)
    : null;
  return (savedRuns.get(userId) ?? []).filter(
    (run) => !slugInput || run.toolSlug === parsedSlug?.slug,
  );
}
