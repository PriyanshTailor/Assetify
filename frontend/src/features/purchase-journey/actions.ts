"use server";

import { revalidatePath } from "next/cache";
import {
  completePurchaseTask,
  createPurchaseJourney,
  createPurchaseTask,
  updateJourneyStatus,
  updatePurchaseTaskNotes,
} from "./purchase-service";
import type { JourneyStatus } from "./purchase-types";

export async function createJourneyAction(input: unknown) {
  const result = await createPurchaseJourney(input);
  if (result.ok) revalidatePath("/purchase-journey");
  return result;
}

export async function updateJourneyStatusAction(id: string, status: JourneyStatus) {
  const result = await updateJourneyStatus(id, status);
  if (result.ok) {
    revalidatePath("/purchase-journey");
    revalidatePath(`/purchase-journey/${id}`);
  }
  return result;
}

export async function createPurchaseTaskAction(input: unknown) {
  const result = await createPurchaseTask(input);
  if (result.ok && typeof input === "object" && input && "journeyId" in input && typeof input.journeyId === "string") {
    revalidatePath(`/purchase-journey/${input.journeyId}`);
    revalidatePath("/purchase-journey");
  }
  return result;
}

export async function completePurchaseTaskAction(journeyId: string, taskId: string) {
  const result = await completePurchaseTask(journeyId, taskId);
  if (result.ok) revalidatePath(`/purchase-journey/${journeyId}`);
  return result;
}

export async function updatePurchaseTaskNotesAction(journeyId: string, taskId: string, notes: string) {
  const result = await updatePurchaseTaskNotes(journeyId, taskId, notes);
  if (result.ok) revalidatePath(`/purchase-journey/${journeyId}`);
  return result;
}
