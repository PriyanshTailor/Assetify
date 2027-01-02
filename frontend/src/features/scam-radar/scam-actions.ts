"use server";

import { z } from "zod";
import { submitScamReport } from "./scam-service";

const reportSchema = z.object({
  threatCategory: z.string().trim().min(2).max(100),
  patternSummary: z.string().trim().min(30).max(3000),
  channelPlatform: z.string().trim().max(160).optional(),
  exposureInr: z.coerce.number().finite().nonnegative().max(1_000_000_000).optional().or(z.literal("")),
  observedRedFlags: z.array(z.string().trim().min(2).max(240)).min(1).max(12),
});

export async function createScamReport(formData: FormData) {
  const parsed = reportSchema.safeParse({
    threatCategory: formData.get("threatCategory"),
    patternSummary: formData.get("patternSummary"),
    channelPlatform: formData.get("channelPlatform") || undefined,
    exposureInr: formData.get("exposureInr") || undefined,
    observedRedFlags: formData.getAll("observedRedFlags"),
  });
  if (!parsed.success) return { ok: false as const, message: "Review the required fields and try again." };
  const { exposureInr, ...rest } = parsed.data;
  return submitScamReport({ ...rest, ...(exposureInr !== "" && exposureInr !== undefined ? { exposureInr } : {}) });
}
