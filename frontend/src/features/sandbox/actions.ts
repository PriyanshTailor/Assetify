"use server";

import { revalidatePath } from "next/cache";
import {
  executeSandboxTrade,
  getSandboxTradeQuote,
  startSandboxScenario,
  submitSandboxScenarioDecision,
} from "@/features/sandbox/sandbox-service";

export async function requestSandboxQuote(symbol: string, input: unknown) {
  return getSandboxTradeQuote(symbol, input);
}

export async function submitSandboxTrade(symbol: string, input: unknown) {
  const result = await executeSandboxTrade(symbol, input);
  if (result.ok) {
    revalidatePath("/sandbox");
    revalidatePath("/sandbox/portfolio");
    revalidatePath("/sandbox/assets");
    revalidatePath(`/sandbox/assets/${symbol}`);
    revalidatePath("/sandbox/transactions");
    revalidatePath("/sandbox/analytics");
    revalidatePath("/sandbox/allocation");
    revalidatePath("/sandbox/risk");
    revalidatePath("/sandbox/performance");
  }
  return result;
}

export async function startScenarioAction(input: unknown) {
  const result = await startSandboxScenario(input);
  if (result.ok) revalidatePath("/sandbox/scenarios");
  return result;
}

export async function submitScenarioDecisionAction(
  runId: string,
  input: unknown,
) {
  const result = await submitSandboxScenarioDecision(runId, input);
  if (result.ok) revalidatePath(`/sandbox/scenarios/${runId}`);
  return result;
}
