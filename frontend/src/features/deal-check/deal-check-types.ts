export type DealAssetClass =
  | "real_estate"
  | "automobiles"
  | "gold"
  | "luxury_goods"
  | "stocks"
  | "mutual_funds"
  | "cryptocurrency";

export type DealCheckStatus =
  | "draft"
  | "processing"
  | "completed"
  | "low_confidence"
  | "data_unavailable"
  | "archived";

export type DealCheckRecord = {
  id: string;
  userId: string;
  assetClass: DealAssetClass;
  title: string;
  localityText?: string;
  askingPriceInr: number;
  conditionAgeBand?: string;
  sellerType?: "individual_owner" | "broker" | "builder_dealer";
  status: DealCheckStatus;
  confidenceScore?: number;
  allInCostInr?: number;
  assetAttributes: Record<string, string | number | boolean>;
  costBreakdown: Array<{ label: string; amountInr: number; category?: string }>;
  redFlags: Array<{
    severity: "high" | "medium" | "info";
    title: string;
    detail: string;
  }>;
  checklistItems: Array<{ key: string; label: string; isChecked: boolean }>;
  sellerQuestions: string[];
  linkedVaultDocIds: string[];
  linkedOcrJobIds: string[];
  externalBenchmarkRefs: Array<{
    collection: string;
    sourceName: string;
    asOfDate?: string;
    refId?: string;
  }>;
  sourcesSnapshot: Array<{ name: string; period: string; url?: string }>;
  benchmarkPeriod?: string;
  createdAt: string;
  updatedAt: string;
};

export type DealCheckInput = {
  assetClass: DealAssetClass;
  title: string;
  askingPriceInr: number;
  localityText?: string;
  conditionAgeBand?: string;
  sellerType?: "individual_owner" | "broker" | "builder_dealer";
  assetAttributes: Record<string, string | number | boolean>;
  additionalCosts: Array<{
    label: string;
    amountInr: number;
    category: string;
  }>;
  checkedItemKeys: string[];
};
