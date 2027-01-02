export const purchaseAssetClasses = [
  "real_estate",
  "automobiles",
  "gold",
  "luxury_goods",
  "stocks",
  "mutual_funds",
  "cryptocurrency",
] as const;

export type PurchaseAssetClass = (typeof purchaseAssetClasses)[number];
export type JourneyStatus = "active" | "paused" | "completed" | "cancelled";
export type PurchaseActivity = { id: string; journeyId: string; actorUserId: string; eventType: string; summary: string; metadata: Record<string, string>; createdAt: string };

export type PurchaseTask = {
  id: string;
  journeyId: string;
  stageNumber: number;
  title: string;
  description?: string;
  assignedUserId: string;
  status: "upcoming" | "active" | "completed" | "overdue";
  dueDate?: string;
  reminder: { frequency: "none" | "daily" | "weekly"; timeIst?: string };
  notes?: string;
  checklistItems: Array<{
    key: string;
    label: string;
    isCompleted: boolean;
    completedBy?: string;
    completedAt?: string;
  }>;
  linkedVaultDocIds: string[];
  sortOrder: number;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type PurchaseJourney = {
  id: string;
  ownerUserId: string;
  familyGroupId?: string;
  participants: Array<{ userId: string; role: "primary_buyer" | "co_buyer" | "family_advisor_view_only"; joinedAt: string }>;
  dealCheckId?: string;
  assetClass: PurchaseAssetClass;
  title: string;
  currentStage: number;
  overallProgressPct: number;
  dueDate?: string;
  status: JourneyStatus;
  createdAt: string;
  updatedAt: string;
  tasks: PurchaseTask[];
  activity: PurchaseActivity[];
};

export const journeyStages = [
  { number: 1, title: "Define & prepare", description: "Set your requirements, budget and decision criteria." },
  { number: 2, title: "Research & shortlist", description: "Compare options and gather reliable information." },
  { number: 3, title: "Verify & inspect", description: "Review evidence, inspect the asset and note open questions." },
  { number: 4, title: "Evaluate the deal", description: "Review costs, risks and your linked Deal Check findings." },
  { number: 5, title: "Make the decision", description: "Resolve outstanding questions and record your decision." },
  { number: 6, title: "Complete & maintain", description: "Organise completion records and plan ongoing care." },
] as const;

export const assetClassLabels: Record<PurchaseAssetClass, string> = {
  real_estate: "Real estate",
  automobiles: "Automobile",
  gold: "Gold",
  luxury_goods: "Luxury goods",
  stocks: "Stocks",
  mutual_funds: "Mutual funds",
  cryptocurrency: "Cryptocurrency",
};
