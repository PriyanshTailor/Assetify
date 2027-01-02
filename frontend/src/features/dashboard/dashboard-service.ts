import "server-only";
import { getOnboardingData } from "@/features/auth/mock-adapter";

/** Collections that own the dashboard's inputs in the MongoDB v2 contract. */
export const dashboardCollectionMap = {
  identity: ["users"],
  roadmap: ["learning_roadmaps"],
  learning: ["enrollments", "lesson_progress"],
  sandbox: ["sandbox_portfolios"],
  markets: ["market_feed_snapshots", "data_sources", "data_sync_runs"],
  notifications: ["notifications"],
  rewards: ["xp_ledger", "badges", "challenges", "challenge_participants"],
} as const;

export type DashboardWidgetState = "ready" | "empty" | "unavailable";

export type DashboardOverview = {
  onboardingComplete: boolean;
  user: {
    name: string;
    goal: string;
    interests: Array<{ code: string; name: string }>;
  };
  referenceAssets: Array<{ code: string; name: string }>;
  roadmap: {
    pace: string;
    status: string;
    phases: Array<{
      phaseCode: string;
      title: string;
      summary: string;
      items: Array<{ itemId: string; title: string; status: string }>;
    }>;
  } | null;
  widgets: {
    learning: DashboardWidgetState;
    sandbox: DashboardWidgetState;
    markets: DashboardWidgetState;
    notifications: DashboardWidgetState;
    rewards: DashboardWidgetState;
    challenges: DashboardWidgetState;
  };
  isDevelopmentMock: boolean;
};

const goals: Record<string, string> = {
  evaluate_purchase: "Evaluate a purchase",
  build_foundations: "Build foundations",
  practise_sandbox: "Practise in the sandbox",
  spot_red_flags: "Spot red flags",
};

/**
 * Development adapter for the dashboard view model. Collection ownership is
 * explicit above; this does not query MongoDB or imply that endpoints exist.
 */
export async function getDashboardOverview(): Promise<DashboardOverview | null> {
  const data = await getOnboardingData();
  if (!data.ok) return null;

  const onboardingComplete = data.user.onboardingStep >= 6;
  const interests = data.user.preferences.assetInterests.flatMap((code) => {
    const asset = data.assetClasses.find((item) => item.code === code);
    return asset ? [{ code: asset.code, name: asset.name }] : [];
  });

  return {
    onboardingComplete,
    user: {
      name: data.user.fullName,
      goal: goals[data.user.preferences.mainGoal ?? "build_foundations"],
      interests,
    },
    referenceAssets: data.assetClasses.map(({ code, name }) => ({
      code,
      name,
    })),
    roadmap: data.roadmap
      ? {
          pace: data.roadmap.pace,
          status: data.roadmap.status,
          phases: data.roadmap.phases.map((phase) => ({
            phaseCode: phase.phaseCode,
            title: phase.title,
            summary: phase.summary,
            items: phase.items.map(({ itemId, title, status }) => ({
              itemId,
              title,
              status,
            })),
          })),
        }
      : null,
    // There is no backend query for these collections in this repository.
    // Keep each panel in a truthful empty/unavailable state until one exists.
    widgets: {
      learning: "empty",
      sandbox: "empty",
      markets: "unavailable",
      notifications: "unavailable",
      rewards: "unavailable",
      challenges: "unavailable",
    },
    isDevelopmentMock: data.isDevelopmentMock,
  };
}
