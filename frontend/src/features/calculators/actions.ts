"use server";

import { revalidatePath } from "next/cache";
import {
  calculateTool,
  getSavedCalculatorRuns,
  saveCalculatorRun,
} from "@/features/calculators/calculator-service";

export async function calculateToolAction(slug: string, input: unknown) {
  return calculateTool(slug, input);
}

export async function saveCalculatorRunAction(
  slug: string,
  input: unknown,
  label?: string,
) {
  const result = await saveCalculatorRun(slug, input, label);
  if (result.ok) {
    revalidatePath("/tools");
    revalidatePath(`/tools/${slug}`);
  }
  return result;
}

export async function getSavedCalculatorRunsAction(slug?: string) {
  return getSavedCalculatorRuns(slug);
}
