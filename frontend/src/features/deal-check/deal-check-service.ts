import "server-only";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { serverEnvironment } from "@/config/env";
import { getAuthenticatedSession } from "@/features/auth/mock-adapter";
import type {
  DealAssetClass,
  DealCheckInput,
  DealCheckRecord,
} from "@/features/deal-check/deal-check-types";

/** Exact schema ownership names; these collections are not API endpoints. */
export const dealCheckCollectionMap = {
  dealChecks: "deal_checks",
  dealComparisons: "deal_comparisons",
  cities: "cities",
  localInsightMetrics: "local_insight_metrics",
  regulatoryRules: "regulatory_rules",
  vaultDocuments: "vault_documents",
} as const;

const categories: DealAssetClass[] = [
  "real_estate",
  "automobiles",
  "gold",
  "luxury_goods",
  "stocks",
  "mutual_funds",
  "cryptocurrency",
];

const checklistCatalog: Record<
  DealAssetClass,
  Array<{ key: string; label: string }>
> = {
  real_estate: [
    {
      key: "rera_registration",
      label: "RERA registration details and project disclosures",
    },
    {
      key: "title_chain",
      label:
        "Title chain and ownership records reviewed with a qualified professional",
    },
    {
      key: "encumbrance_certificate",
      label: "Encumbrance and litigation checks requested",
    },
    {
      key: "approved_plan",
      label: "Sanctioned building plan and approvals requested",
    },
    {
      key: "occupancy_certificate",
      label: "Occupancy or completion certificate requested where applicable",
    },
    {
      key: "sale_agreement",
      label: "Draft sale agreement reviewed independently",
    },
    {
      key: "builder_profile",
      label:
        "Builder track record and possession timeline independently checked",
    },
    {
      key: "tax_receipts",
      label: "Current property tax and utility receipts reviewed",
    },
  ],
  automobiles: [
    {
      key: "registration_certificate",
      label: "Registration certificate and ownership details checked",
    },
    {
      key: "service_history",
      label: "Authorised service and maintenance records requested",
    },
    {
      key: "accident_history",
      label: "Accident and structural repair history independently checked",
    },
    {
      key: "odometer",
      label: "Odometer reading corroborated against service records",
    },
    {
      key: "insurance",
      label: "Insurance, claims and policy transfer details reviewed",
    },
    { key: "inspection", label: "Independent physical inspection completed" },
    {
      key: "loan_hypothecation",
      label: "Loan and hypothecation status checked",
    },
  ],
  gold: [
    {
      key: "hallmark",
      label: "Hallmark and HUID checked through an appropriate source",
    },
    { key: "purity", label: "Purity verified independently" },
    { key: "weight", label: "Net and gross weights confirmed at purchase" },
    { key: "invoice", label: "Itemised invoice and making charges reviewed" },
    { key: "seller", label: "Seller identity and return terms checked" },
  ],
  luxury_goods: [
    { key: "authenticity", label: "Authenticity independently checked" },
    { key: "provenance", label: "Ownership and provenance documents reviewed" },
    {
      key: "serial",
      label: "Serial number verified with the relevant maker or source",
    },
    { key: "condition", label: "Condition and service history inspected" },
    { key: "resale", label: "Resale terms and liquidity assumptions checked" },
  ],
  stocks: [
    {
      key: "issuer_source",
      label: "Issuer and exchange information checked at an official source",
    },
    {
      key: "risk_disclosure",
      label: "Risk disclosures and product characteristics reviewed",
    },
    { key: "fees", label: "All brokerage, custody and other fees confirmed" },
    {
      key: "source_date",
      label: "Price and company information freshness confirmed",
    },
  ],
  mutual_funds: [
    {
      key: "scheme_documents",
      label: "Scheme information document and key information reviewed",
    },
    {
      key: "risk_disclosure",
      label: "Riskometer and investment objective reviewed",
    },
    {
      key: "fees",
      label: "Expense ratio, exit load and transaction costs confirmed",
    },
    { key: "source_date", label: "NAV date and source freshness confirmed" },
  ],
  cryptocurrency: [
    {
      key: "asset_identity",
      label: "Asset identity, network and contract address checked",
    },
    { key: "custody", label: "Custody, wallet and recovery risks understood" },
    { key: "fees", label: "Trading, withdrawal and network fees confirmed" },
    {
      key: "regulatory",
      label: "Current jurisdiction rules checked through an official source",
    },
    {
      key: "source_date",
      label: "Price and source date independently confirmed",
    },
  ],
};

const attributeKeys: Record<DealAssetClass, string[]> = {
  real_estate: [
    "superBuiltUpSqft",
    "carpetSqft",
    "udsSqft",
    "reraId",
    "bhk",
    "isUnderConstruction",
    "annualMaintenanceInr",
  ],
  automobiles: [
    "make",
    "model",
    "trim",
    "year",
    "fuelType",
    "transmission",
    "odometerKm",
    "ownersCount",
    "rtoCode",
    "annualKm",
  ],
  gold: [
    "purityKarat",
    "grossWeightG",
    "netWeightG",
    "makingChargePct",
    "huidCode",
  ],
  luxury_goods: [
    "brand",
    "modelRef",
    "serialNumber",
    "hasBoxAndPapers",
    "lastServiceYear",
  ],
  stocks: [],
  mutual_funds: [],
  cryptocurrency: [],
};

const privateDeals = new Map<string, DealCheckRecord>();
const dealMutationIds = new Map<string, string>();
const mockEnabled = () =>
  process.env.NODE_ENV === "development" &&
  serverEnvironment.AUTH_ADAPTER === "mock";

async function currentUserId() {
  if (!mockEnabled()) return null;
  const session = await getAuthenticatedSession();
  return session?.user.id ?? null;
}

const baseInputSchema = z
  .object({
    assetClass: z.enum(categories as [DealAssetClass, ...DealAssetClass[]]),
    title: z.string().trim().min(3).max(120),
    askingPriceInr: z.coerce.number().finite().positive().max(100_000_000_000),
    localityText: z.string().trim().max(120).optional(),
    conditionAgeBand: z.string().trim().max(50).optional(),
    sellerType: z
      .enum(["individual_owner", "broker", "builder_dealer"])
      .optional(),
    assetAttributes: z.record(
      z.string(),
      z.union([
        z.string().max(160),
        z.number().finite().min(0).max(100_000_000_000),
        z.boolean(),
      ]),
    ),
    additionalCosts: z
      .array(
        z.object({
          label: z.string().trim().min(1).max(80),
          amountInr: z.coerce.number().finite().min(0).max(100_000_000_000),
          category: z.string().trim().min(1).max(60),
        }),
      )
      .max(12),
    checkedItemKeys: z.array(z.string().min(1).max(80)).max(30),
  })
  .strict();

function validateAssetAttributes(input: DealCheckInput) {
  const allowed = new Set(attributeKeys[input.assetClass]);
  for (const key of Object.keys(input.assetAttributes)) {
    if (!allowed.has(key))
      return `The ${input.assetClass.replaceAll("_", " ")} attribute ${key} is not supported by the schema.`;
  }
  if (input.assetClass === "real_estate") {
    const superBuiltUp = input.assetAttributes.superBuiltUpSqft;
    const carpet = input.assetAttributes.carpetSqft;
    if (
      typeof superBuiltUp === "number" &&
      typeof carpet === "number" &&
      carpet > superBuiltUp
    )
      return "Carpet area cannot be larger than super built-up area.";
  }
  if (input.assetClass === "gold") {
    const net = input.assetAttributes.netWeightG;
    const gross = input.assetAttributes.grossWeightG;
    if (typeof net === "number" && typeof gross === "number" && net > gross)
      return "Net gold weight cannot be greater than gross weight.";
  }
  if (input.assetClass === "automobiles") {
    const currentYear = new Date().getUTCFullYear() + 1;
    if (
      typeof input.assetAttributes.year === "number" &&
      input.assetAttributes.year > currentYear
    )
      return "Vehicle year is outside the supported range.";
  }
  return undefined;
}

function sellerQuestionsFor(assetClass: DealAssetClass) {
  const byClass: Record<DealAssetClass, string[]> = {
    real_estate: [
      "Can you share the current RERA registration record and project disclosures?",
      "Which title, encumbrance, approval and occupancy documents can be independently reviewed?",
      "What is the written possession date and what remedies apply if it changes?",
      "Please itemise stamp duty, registration, maintenance and other costs.",
    ],
    automobiles: [
      "Can you provide service invoices and corroborate the odometer history?",
      "Has the vehicle had any accident, flood, structural repair or insurance claim?",
      "Are there any outstanding loans, hypothecation or transfer restrictions?",
      "What are the current insurance, maintenance and ownership transfer costs?",
    ],
    gold: [
      "Can the purity and hallmark/HUID be checked through an appropriate source?",
      "Does the invoice itemise net weight, purity and making charges?",
      "What are the buyback, resale and deduction terms?",
    ],
    luxury_goods: [
      "Can provenance and serial information be confirmed with the relevant maker?",
      "Are original invoice, box, papers and service history available?",
      "What condition, authenticity and resale terms are documented?",
    ],
    stocks: [
      "Which official issuer or exchange source supports the product details?",
      "What fees, custody costs and transaction terms apply?",
      "Where can the current risk disclosure and product information be reviewed?",
    ],
    mutual_funds: [
      "Can you share the current scheme documents and NAV source/date?",
      "What are the expense ratio, exit load and other transaction costs?",
      "Where can the scheme objective and risk disclosures be reviewed?",
    ],
    cryptocurrency: [
      "Which network and contract address identify the asset?",
      "What custody, withdrawal and network fees apply?",
      "Which official jurisdiction source and effective date support the relevant rules?",
    ],
  };
  return byClass[assetClass];
}

function buildDealRecord(userId: string, input: DealCheckInput) {
  const createdAt = new Date().toISOString();
  const checklistItems = checklistCatalog[input.assetClass].map((item) => ({
    ...item,
    isChecked: input.checkedItemKeys.includes(item.key),
  }));
  const costBreakdown = [
    {
      label: "Quoted price (user-entered)",
      amountInr: Math.round(input.askingPriceInr * 100) / 100,
      category: "purchase_price",
    },
    ...input.additionalCosts
      .filter((item) => item.amountInr > 0)
      .map((item) => ({
        label: item.label,
        amountInr: Math.round(item.amountInr * 100) / 100,
        category: item.category,
      })),
  ];
  const allInCostInr =
    Math.round(
      costBreakdown.reduce((sum, item) => sum + item.amountInr, 0) * 100,
    ) / 100;
  const missing = checklistItems.filter((item) => !item.isChecked);
  const redFlags: DealCheckRecord["redFlags"] = [
    {
      severity: "info",
      title: "External verification unavailable",
      detail:
        "No RERA, vehicle history, hallmark, product, local benchmark, market or regulatory provider is connected to this development preview. No legal ownership or safety conclusion is made.",
    },
  ];
  if (missing.length)
    redFlags.push({
      severity: "medium",
      title: `${missing.length} due-diligence item${missing.length === 1 ? "" : "s"} not marked reviewed`,
      detail:
        "Checklist items are self-reported and are not proof that a document was supplied or independently verified.",
    });
  if (input.assetClass === "real_estate" && !input.assetAttributes.reraId)
    redFlags.push({
      severity: "medium",
      title: "RERA registration details not supplied",
      detail:
        "Request the applicable registration details and verify them through the relevant official state source.",
    });
  if (input.assetClass === "automobiles" && !input.assetAttributes.odometerKm)
    redFlags.push({
      severity: "medium",
      title: "Odometer reading not supplied",
      detail:
        "Request records that corroborate the odometer reading and ownership history.",
    });
  if (input.assetClass === "gold" && !input.assetAttributes.huidCode)
    redFlags.push({
      severity: "medium",
      title: "Hallmark identifier not supplied",
      detail:
        "Request the hallmark identifier and check it through an appropriate official source.",
    });
  if (["stocks", "mutual_funds", "cryptocurrency"].includes(input.assetClass))
    redFlags.push({
      severity: "info",
      title: "Product data and disclosures unavailable",
      detail:
        "No product fees, market prices, risk disclosures or regulatory details were independently sourced for this report.",
    });
  return {
    id: `deal-check-${randomUUID()}`,
    userId,
    assetClass: input.assetClass,
    title: input.title,
    ...(input.localityText ? { localityText: input.localityText } : {}),
    askingPriceInr: Math.round(input.askingPriceInr * 100) / 100,
    ...(input.conditionAgeBand
      ? { conditionAgeBand: input.conditionAgeBand }
      : {}),
    ...(input.sellerType ? { sellerType: input.sellerType } : {}),
    status: "low_confidence" as const,
    confidenceScore: 0,
    allInCostInr,
    assetAttributes: input.assetAttributes,
    costBreakdown,
    redFlags,
    checklistItems,
    sellerQuestions: sellerQuestionsFor(input.assetClass),
    linkedVaultDocIds: [],
    linkedOcrJobIds: [],
    externalBenchmarkRefs: [],
    sourcesSnapshot: [
      { name: "User-entered deal information", period: createdAt },
    ],
    benchmarkPeriod: "No external benchmark or regulatory source is connected",
    createdAt,
    updatedAt: createdAt,
  } satisfies DealCheckRecord;
}

export async function createDevelopmentDealCheck(
  inputUnknown: unknown,
  mutationIdUnknown: unknown,
) {
  const userId = await currentUserId();
  if (!userId)
    return {
      ok: false as const,
      message: "Deal checks are not connected to an account service.",
    };
  const parsed = baseInputSchema.safeParse(inputUnknown);
  const mutationId = z.string().uuid().safeParse(mutationIdUnknown);
  if (!parsed.success || !mutationId.success)
    return {
      ok: false as const,
      message: parsed.success
        ? "The review request is invalid."
        : (parsed.error.issues[0]?.message ??
          "Review your inputs and try again."),
    };
  const input = parsed.data as DealCheckInput;
  const attributeError = validateAssetAttributes(input);
  if (attributeError) return { ok: false as const, message: attributeError };
  const dedupeKey = `${userId}:${mutationId.data}`;
  const existingId = dealMutationIds.get(dedupeKey);
  if (existingId)
    return {
      ok: true as const,
      dealId: existingId,
      message: "This deal check was already saved.",
    };
  const record = buildDealRecord(userId, input);
  privateDeals.set(record.id, record);
  dealMutationIds.set(dedupeKey, record.id);
  return {
    ok: true as const,
    dealId: record.id,
    message:
      "Low-confidence educational report saved to this development session.",
  };
}

export async function getDevelopmentDealCheck(dealIdUnknown: string) {
  const userId = await currentUserId();
  if (!userId) return null;
  const id = z.string().min(1).max(120).safeParse(dealIdUnknown);
  if (!id.success) return null;
  const record = privateDeals.get(id.data);
  if (!record || record.userId !== userId || record.status === "archived")
    return null;
  return {
    ...record,
    isDevelopmentMock: true as const,
    collections: dealCheckCollectionMap,
  };
}

export async function getDevelopmentDealChecks() {
  const userId = await currentUserId();
  if (!userId) return null;
  return [...privateDeals.values()]
    .filter(
      (record) => record.userId === userId && record.status !== "archived",
    )
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
    .map(
      ({
        id,
        title,
        assetClass,
        askingPriceInr,
        status,
        confidenceScore,
        allInCostInr,
        createdAt,
      }) => ({
        id,
        title,
        assetClass,
        askingPriceInr,
        status,
        confidenceScore,
        allInCostInr,
        createdAt,
      }),
    );
}
