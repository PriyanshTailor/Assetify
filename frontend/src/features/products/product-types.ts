export type ProductType = "mutual_fund" | "stock" | "crypto_vda";
export type ProductCategory = "mutual_funds" | "stocks" | "crypto";
export type ProductFreshness =
  "fresh" | "delayed" | "stale" | "error" | "unavailable";

export type ProductHistoryPoint = {
  navDate: string;
  valueInr: number;
  planType: "direct" | "regular" | "spot";
  dataType: "sample";
};

export type FinancialProduct = {
  id: string;
  code: string;
  name: string;
  productType: ProductType;
  assetClass: string;
  categoryLabel: string;
  riskometerLabel?: string;
  regulatoryFramework?: string;
  exitLoadText?: string;
  currency: string;
  refPriceInr?: number;
  change24hPct?: number;
  change1yPct?: number;
  high52w?: number;
  low52w?: number;
  volume24h?: number;
  volatilityPct?: number;
  asOfDate?: string;
  mf?: {
    amfiSchemeCode?: string;
    fundHouse?: string;
    directNavInr?: number;
    regularNavInr?: number;
    directTerPct?: number;
    regularTerPct?: number;
    aumInrCr?: number;
    inceptionDate?: string;
  };
  equity?: {
    exchangeTicker?: string;
    exchange?: string;
    sector?: string;
    marketCapInrCr?: number;
    peRatio?: number;
    pbRatio?: number;
    dividendYieldPct?: number;
  };
  crypto?: {
    coingeckoId?: string;
    ticker?: string;
    marketCapInr?: number;
    circulatingSupply?: number;
    athInr?: number;
    athDropPct?: number;
  };
  externalRef: {
    provider: string;
    externalId: string;
    symbol?: string;
    exchange?: string;
  };
  syncMeta: {
    lastSyncedAt?: string;
    sourceObservedAt?: string;
    freshness: ProductFreshness;
    syncStatus: "ok" | "partial" | "failed";
    isFallbackValue: boolean;
    lastError?: string;
  };
  history: ProductHistoryPoint[];
  sourceName: string;
  dataType: "actual" | "estimate" | "sample";
  isDevelopmentSample: true;
};

export type ProductComparisonSave = {
  id: string;
  userId: string;
  productIds: string[];
  capitalInr: number;
  holdingHorizonYears: number;
  createdAt: string;
};
