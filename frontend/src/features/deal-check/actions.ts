"use server";

import { revalidatePath } from "next/cache";
import {
  createDevelopmentDealCheck,
  getDevelopmentDealCheck,
  getDevelopmentDealChecks,
} from "@/features/deal-check/deal-check-service";

export async function createDealCheckAction(
  input: unknown,
  mutationId: unknown,
) {
  const result = await createDevelopmentDealCheck(input, mutationId);
  if (result.ok) {
    revalidatePath("/deal-check");
    revalidatePath(`/deal-check/${result.dealId}`);
  }
  return result;
}

export async function getDealCheckAction(dealId: string) {
  return getDevelopmentDealCheck(dealId);
}

export async function getDealChecksAction() {
  return getDevelopmentDealChecks();
}
