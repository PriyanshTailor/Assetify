import "server-only";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { serverEnvironment } from "@/config/env";
import { getAuthenticatedSession } from "@/features/auth/mock-adapter";
import type {
  FinancialProduct,
  ProductComparisonSave,
  ProductType,
} from "@/features/products/product-types";

/** Exact MongoDB v2 collection ownership; not endpoint names. */
export const productCollectionMap = {
  products: "financial_products",
  history: "product_nav_history",
  marketSnapshots: "market_feed_snapshots",
  sources: "data_sources",
  comparisons: "product_comparisons",
} as const;

const sampleHistory: Record<string, number[]> = {
  "SAMPLE-MF-BROAD": [10, 10.4, 10.1, 10.8, 11.1, 10.9, 11.4],
  "SAMPLE-MF-BALANCED": [10, 10.1, 10.3, 10.2, 10.4, 10.6, 10.5],
  "SAMPLE-STOCK-01": [100, 103, 98, 106, 111, 108, 114],
  "SAMPLE-STOCK-02": [100, 97, 102, 104, 101, 109, 107],
  "SAMPLE-CRYPTO-01": [100, 128, 82, 117, 75, 94, 110],
};

const sampleProductSeed = [
  {
    id: "sample-product-mf-broad",
    code: "SAMPLE-MF-BROAD",
    name: "Sample Broad Market Index Fund (Direct / Regular)",
    productType: "mutual_fund" as const,
    assetClass: "mutual_funds",
    categoryLabel: "Index fund · educational sample",
    riskometerLabel: "Sample risk context: market-linked",
    regulatoryFramework: "No verified scheme documentation connected",
    exitLoadText: "Sample only · verify current scheme documents",
    currency: "INR",
    mf: {
      amfiSchemeCode: "SAMPLE-CODE-NOT-AMFI",
      fundHouse: "Example Asset House (fictional)",
      directNavInr: 52.48,
      regularNavInr: 51.92,
      directTerPct: 0.2,
      regularTerPct: 0.8,
      aumInrCr: 1250,
      inceptionDate: "2022-04-01T00:00:00.000Z",
    },
    externalRef: {
      provider: "synthetic",
      externalId: "sample-broad-index-fund",
      symbol: "SAMPLE-MF-BROAD",
      exchange: "AMFI",
    },
  },
  {
    id: "sample-product-mf-balanced",
    code: "SAMPLE-MF-BALANCED",
    name: "Sample Balanced Allocation Fund (Direct / Regular)",
    productType: "mutual_fund" as const,
    assetClass: "mutual_funds",
    categoryLabel: "Hybrid · educational sample",
    riskometerLabel: "Sample risk context: mixed asset exposure",
    regulatoryFramework: "No verified scheme documentation connected",
    exitLoadText: "Sample only · verify current scheme documents",
    currency: "INR",
    mf: {
      amfiSchemeCode: "SAMPLE-CODE-NOT-AMFI-2",
      fundHouse: "Example Learning Funds (fictional)",
      directNavInr: 28.62,
      regularNavInr: 28.14,
      directTerPct: 0.65,
      regularTerPct: 1.25,
      aumInrCr: 540,
      inceptionDate: "2021-10-15T00:00:00.000Z",
    },
    externalRef: {
      provider: "synthetic",
      externalId: "sample-balanced-fund",
      symbol: "SAMPLE-MF-BALANCED",
      exchange: "AMFI",
    },
  },
  {
    id: "sample-product-stock-01",
    code: "SAMPLE-STOCK-01",
    name: "Sample Renewable Systems Ltd.",
    productType: "stock" as const,
    assetClass: "stocks",
    categoryLabel: "Industrials · educational sample",
    riskometerLabel: "Sample risk context: equity price variability",
    regulatoryFramework: "No issuer filing or exchange feed connected",
    currency: "INR",
    refPriceInr: 114,
    change24hPct: 1.3,
    change1yPct: 8.1,
    high52w: 121,
    low52w: 87,
    volume24h: 42000,
    volatilityPct: 24,
    equity: {
      exchangeTicker: "SAMPLE-RS",
      sector: "Renewable systems (sample)",
      marketCapInrCr: 18500,
      peRatio: 21.4,
      pbRatio: 3.2,
      dividendYieldPct: 0.6,
    },
    externalRef: {
      provider: "synthetic",
      externalId: "sample-stock-renewable",
      symbol: "SAMPLE-RS",
      exchange: "NSE",
    },
  },
  {
    id: "sample-product-stock-02",
    code: "SAMPLE-STOCK-02",
    name: "Sample Materials Company Ltd.",
    productType: "stock" as const,
    assetClass: "stocks",
    categoryLabel: "Materials · educational sample",
    riskometerLabel: "Sample risk context: equity price variability",
    regulatoryFramework: "No issuer filing or exchange feed connected",
    currency: "INR",
    refPriceInr: 107,
    change24hPct: -0.5,
    change1yPct: 3.2,
    high52w: 119,
    low52w: 82,
    volume24h: 28000,
    volatilityPct: 29,
    equity: {
      exchangeTicker: "SAMPLE-MC",
      sector: "Materials (sample)",
      marketCapInrCr: 9500,
      peRatio: 18.9,
      pbRatio: 2.6,
      dividendYieldPct: 1.1,
    },
    externalRef: {
      provider: "synthetic",
      externalId: "sample-stock-materials",
      symbol: "SAMPLE-MC",
      exchange: "BSE",
    },
  },
  {
    id: "sample-product-crypto-01",
    code: "SAMPLE-CRYPTO-01",
    name: "Sample Digital Asset",
    productType: "crypto_vda" as const,
    assetClass: "cryptocurrency",
    categoryLabel: "Digital asset · educational sample",
    riskometerLabel: "Sample risk context: high volatility and custody risk",
    regulatoryFramework: "Jurisdiction-specific rules not verified",
    currency: "INR",
    refPriceInr: 1100,
    change24hPct: -4.2,
    change1yPct: 10,
    high52w: 1800,
    low52w: 650,
    volume24h: 7800000,
    volatilityPct: 76,
    crypto: {
      coingeckoId: "sample-only-not-coingecko",
      ticker: "SMPX",
      marketCapInr: 1100000000,
      circulatingSupply: 1000000,
      athInr: 1800,
      athDropPct: -38.9,
    },
    externalRef: {
      provider: "synthetic",
      externalId: "sample-digital-asset",
      symbol: "SMPX",
      exchange: "GLOBAL",
    },
  },
] satisfies Array<
  Omit<
    FinancialProduct,
    "history" | "sourceName" | "dataType" | "isDevelopmentSample" | "syncMeta"
  >
>;

function pointsFor(code: string, product: (typeof sampleProductSeed)[number]) {
  const values = sampleHistory[code] ?? [
    10, 10.2, 10.1, 10.5, 10.6, 10.4, 10.8,
  ];
  return values.map((value, index) => {
    const scale =
      product.productType === "mutual_fund"
        ? (product.mf?.directNavInr ?? 10) / 10
        : (product.refPriceInr ?? 10) / values[values.length - 1];
    return {
      navDate: new Date(Date.UTC(2024, index * 2, 1)).toISOString(),
      valueInr: Math.round(value * scale * 100) / 100,
      planType: (product.productType === "mutual_fund" ? "direct" : "spot") as
        "direct" | "spot",
      dataType: "sample" as const,
    };
  });
}

const products: FinancialProduct[] = sampleProductSeed.map((product) => ({
  ...product,
  history: pointsFor(product.code, product),
  sourceName: "Synthetic educational fixture · not a provider feed",
  dataType: "sample",
  isDevelopmentSample: true,
  syncMeta: {
    freshness: "unavailable",
    syncStatus: "failed",
    isFallbackValue: true,
    lastError:
      "No licensed provider is configured in this development preview.",
  },
}));

const productByCode = new Map(
  products.map((product) => [product.code.toLowerCase(), product]),
);
const savedComparisons = new Map<string, ProductComparisonSave[]>();
const mockEnabled = () =>
  process.env.NODE_ENV === "development" &&
  serverEnvironment.AUTH_ADAPTER === "mock";

async function currentUserId() {
  if (!mockEnabled()) return null;
  const session = await getAuthenticatedSession();
  return session?.user.id ?? null;
}

export async function getProducts(input?: { query?: string; type?: string }) {
  const query = input?.query?.trim().toLowerCase() ?? "";
  const type = input?.type;
  return products.filter((product) => {
    const matchesType = !type || type === "all" || product.productType === type;
    const text = [
      product.name,
      product.code,
      product.categoryLabel,
      product.mf?.fundHouse,
      product.equity?.exchangeTicker,
      product.equity?.sector,
      product.crypto?.ticker,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return matchesType && (!query || text.includes(query));
  });
}

export async function getProduct(codeInput: string) {
  const parsed = z.string().trim().min(1).max(80).safeParse(codeInput);
  if (!parsed.success) return null;
  return productByCode.get(parsed.data.toLowerCase()) ?? null;
}

export async function getProductsByCodes(codeInputs: string[]) {
  if (
    !Array.isArray(codeInputs) ||
    codeInputs.length < 2 ||
    codeInputs.length > 4
  )
    return [];
  return codeInputs
    .map((code) => productByCode.get(code.toLowerCase()))
    .filter((product): product is FinancialProduct => Boolean(product));
}

export async function saveProductComparison(inputUnknown: unknown) {
  const userId = await currentUserId();
  if (!userId)
    return {
      ok: false as const,
      message: "Saved comparisons require the development account adapter.",
    };
  const parsed = z
    .object({
      codes: z.array(z.string().trim().min(1).max(80)).min(2).max(4),
      capitalInr: z.coerce.number().finite().positive().max(10_000_000_000),
      holdingHorizonYears: z.coerce.number().int().min(1).max(50),
    })
    .safeParse(inputUnknown);
  if (!parsed.success)
    return {
      ok: false as const,
      message:
        "Choose two to four products and enter valid comparison assumptions.",
    };
  const deduped = [...new Set(parsed.data.codes)];
  if (deduped.length < 2 || deduped.length !== parsed.data.codes.length)
    return {
      ok: false as const,
      message: "Choose at least two different products.",
    };
  const selected = await getProductsByCodes(deduped);
  if (selected.length !== deduped.length)
    return {
      ok: false as const,
      message: "One or more products are unavailable.",
    };
  const record: ProductComparisonSave = {
    id: `sample-product-comparison-${randomUUID()}`,
    userId,
    productIds: selected.map((product) => product.id),
    capitalInr: Math.round(parsed.data.capitalInr * 100) / 100,
    holdingHorizonYears: parsed.data.holdingHorizonYears,
    createdAt: new Date().toISOString(),
  };
  const existing = savedComparisons.get(userId) ?? [];
  savedComparisons.set(userId, [record, ...existing].slice(0, 30));
  return {
    ok: true as const,
    message: "Comparison saved to this development session.",
  };
}

export async function getSavedProductComparisons() {
  const userId = await currentUserId();
  if (!userId) return null;
  return savedComparisons.get(userId) ?? [];
}

export function productTypeLabel(type: ProductType) {
  return type === "mutual_fund"
    ? "Mutual Fund"
    : type === "stock"
      ? "Stock"
      : "Cryptocurrency";
}
