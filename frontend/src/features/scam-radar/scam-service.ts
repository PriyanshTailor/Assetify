import "server-only";

import { getAuthenticatedSession } from "@/features/auth/mock-adapter";
import type { ScamReport } from "./scam-types";

type Store = { reports: ScamReport[] };
const globalStore = globalThis as typeof globalThis & { __assetifyScamMock?: Store };
const store = (globalStore.__assetifyScamMock ??= { reports: [] });

function mockEnabled() {
  return process.env.NODE_ENV === "development" && process.env.AUTH_ADAPTER === "mock";
}

export async function submitScamReport(input: { threatCategory: string; patternSummary: string; channelPlatform?: string; exposureInr?: number; observedRedFlags: string[] }) {
  const session = await getAuthenticatedSession();
  if (!session || !mockEnabled()) return { ok: false as const, message: "Report submission is unavailable until a first-party report service is configured." };
  const report: ScamReport = {
    reportCode: `SR-${new Date().getUTCFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    reporterUserId: session.user.id,
    threatCategory: input.threatCategory,
    patternSummary: input.patternSummary,
    ...(input.channelPlatform ? { channelPlatform: input.channelPlatform } : {}),
    ...(input.exposureInr !== undefined ? { exposureInr: input.exposureInr } : {}),
    observedRedFlags: input.observedRedFlags,
    verificationStatus: "unverified_submission",
    submittedAt: new Date().toISOString(),
  };
  store.reports.unshift(report);
  return { ok: true as const, reportCode: report.reportCode };
}

export async function getMyScamReports() {
  const session = await getAuthenticatedSession();
  if (!session || !mockEnabled()) return { available: false as const, reports: [] as ScamReport[] };
  return { available: true as const, reports: store.reports.filter((report) => report.reporterUserId === session.user.id) };
}
