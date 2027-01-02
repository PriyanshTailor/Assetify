import "server-only";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { serverEnvironment } from "@/config/env";
import { getAuthenticatedSession } from "@/features/auth/mock-adapter";
import { getAcceptedFamilyParticipants, getAcceptedFamilyRole } from "@/features/family/family-service";
import { purchaseAssetClasses, type JourneyStatus, type PurchaseJourney, type PurchaseTask } from "./purchase-types";

export const purchaseCollectionMap = {
  journeys: "purchase_journeys",
  tasks: "purchase_tasks",
  approvals: "purchase_approval_checkpoints",
  activity: "purchase_activity_logs",
  vault: "vault_documents",
  accessRequests: "access_requests",
  privateNotes: "private_notes",
} as const;

const journeyStore = new Map<string, PurchaseJourney[]>();
const inputSchema = z.object({
  title: z.string().trim().min(3).max(100),
  assetClass: z.enum(purchaseAssetClasses),
  dealCheckId: z.string().trim().max(80).optional(),
  dueDate: z.string().date().optional().or(z.literal("")),
});
const taskSchema = z.object({
  journeyId: z.string().min(1), stageNumber: z.coerce.number().int().min(1).max(6),
  title: z.string().trim().min(2).max(100), description: z.string().trim().max(500).optional(),
  dueDate: z.string().date().optional().or(z.literal("")),
  reminder: z.enum(["none", "daily", "weekly"]),
});

async function currentUserId() {
  if (process.env.NODE_ENV !== "development" || serverEnvironment.AUTH_ADAPTER !== "mock") return null;
  return (await getAuthenticatedSession())?.user.id ?? null;
}

function userJourneys(userId: string) {
  const rows = journeyStore.get(userId) ?? [];
  journeyStore.set(userId, rows);
  return rows;
}

function addActivity(journey: PurchaseJourney, summary: string, eventType: string) {
  journey.activity.unshift({ id: randomUUID(), journeyId: journey.id, actorUserId: journey.ownerUserId, eventType, summary, metadata: {}, createdAt: new Date().toISOString() });
  journey.updatedAt = new Date().toISOString();
}

function refreshProgress(journey: PurchaseJourney) {
  const total = journey.tasks.length;
  journey.overallProgressPct = total ? Math.round((journey.tasks.filter((task) => task.status === "completed").length / total) * 100) : 0;
  const completedStages = new Set(journey.tasks.filter((task) => task.status === "completed").map((task) => task.stageNumber));
  journey.currentStage = Math.min(6, Math.max(1, (completedStages.size ? Math.max(...completedStages) + 1 : 1)));
}

export async function listPurchaseJourneys() {
  const userId = await currentUserId();
  if (!userId) return [];
  const accessible = await Promise.all([...journeyStore.values()].flat().map(async (row) => {
    if (row.ownerUserId === userId) return row;
    if (!row.familyGroupId || !row.participants.some((participant) => participant.userId === userId)) return null;
    return await getAcceptedFamilyRole(row.familyGroupId, userId) ? row : null;
  }));
  return accessible.filter((row): row is PurchaseJourney => row !== null).map((row) => structuredClone(row));
}

export async function getPurchaseJourney(id: string) {
  const userId = await currentUserId();
  if (!userId) return null;
  const row = [...journeyStore.values()].flat().find((journey) => journey.id === id && (journey.ownerUserId === userId || journey.participants.some((participant) => participant.userId === userId)));
  if (!row) return null;
  if (row.ownerUserId !== userId && (!row.familyGroupId || !await getAcceptedFamilyRole(row.familyGroupId, userId))) return null;
  return structuredClone(row);
}

async function findAccessibleJourney(userId: string, journeyId: string) {
  const journey = [...journeyStore.values()].flat().find((row) => row.id === journeyId && (row.ownerUserId === userId || row.participants.some((participant) => participant.userId === userId)));
  if (!journey) return null;
  const familyRole = journey.familyGroupId ? await getAcceptedFamilyRole(journey.familyGroupId, userId) : null;
  if (journey.ownerUserId !== userId && !familyRole) return null;
  const participant = journey.participants.find((row) => row.userId === userId);
  return { journey, canEdit: journey.ownerUserId === userId || (familyRole === "co_buyer" && participant?.role === "co_buyer") };
}

export async function createPurchaseJourney(input: unknown) {
  const parsed = inputSchema.safeParse(input);
  const userId = await currentUserId();
  if (!parsed.success || !userId) return { ok: false as const, message: "Check the journey details and try again." };
  const now = new Date().toISOString();
  const id = randomUUID();
  const journey: PurchaseJourney = {
    id, ownerUserId: userId, participants: [{ userId, role: "primary_buyer", joinedAt: now }], title: parsed.data.title, assetClass: parsed.data.assetClass,
    ...(parsed.data.dealCheckId ? { dealCheckId: parsed.data.dealCheckId } : {}),
    ...(parsed.data.dueDate ? { dueDate: parsed.data.dueDate } : {}),
    currentStage: 1, overallProgressPct: 0, status: "active", createdAt: now, updatedAt: now, tasks: [], activity: [],
  };
  addActivity(journey, "Journey created", "journey_created");
  userJourneys(userId).unshift(journey);
  return { ok: true as const, id };
}

export async function updateJourneyStatus(id: string, status: JourneyStatus) {
  const userId = await currentUserId();
  if (!userId) return { ok: false as const, message: "Journey unavailable." };
  const journey = userJourneys(userId).find((row) => row.id === id && row.ownerUserId === userId);
  if (!journey || !["active", "paused", "completed", "cancelled"].includes(status)) return { ok: false as const, message: "Journey unavailable." };
  journey.status = status;
  addActivity(journey, `Journey ${status}`, `journey_${status}`);
  return { ok: true as const };
}

export async function createPurchaseTask(input: unknown) {
  const parsed = taskSchema.safeParse(input);
  const userId = await currentUserId();
  if (!parsed.success || !userId) return { ok: false as const, message: "Check the task details and try again." };
  const access = await findAccessibleJourney(userId, parsed.data.journeyId);
  const journey = access?.journey;
  if (!journey || !access.canEdit || journey.status !== "active") return { ok: false as const, message: "Active journey unavailable or you do not have edit permission." };
  const now = new Date().toISOString();
  const task: PurchaseTask = {
    id: randomUUID(), journeyId: journey.id, stageNumber: parsed.data.stageNumber, title: parsed.data.title,
    ...(parsed.data.description ? { description: parsed.data.description } : {}), assignedUserId: userId,
    status: "upcoming", ...(parsed.data.dueDate ? { dueDate: parsed.data.dueDate } : {}),
    reminder: { frequency: parsed.data.reminder }, notes: "", checklistItems: [], linkedVaultDocIds: [],
    sortOrder: journey.tasks.length, createdAt: now, updatedAt: now,
  };
  journey.tasks.push(task);
  addActivity(journey, `Task added: ${task.title}`, "task_created");
  refreshProgress(journey);
  return { ok: true as const };
}

export async function completePurchaseTask(journeyId: string, taskId: string) {
  const userId = await currentUserId();
  const access = userId ? await findAccessibleJourney(userId, journeyId) : null;
  const journey = access?.journey;
  const task = journey?.tasks.find((row) => row.id === taskId);
  if (!journey || !access?.canEdit || !task) return { ok: false as const, message: "Task unavailable or you do not have edit permission." };
  task.status = task.status === "completed" ? "active" : "completed";
  task.completedAt = task.status === "completed" ? new Date().toISOString() : undefined;
  task.updatedAt = new Date().toISOString();
  addActivity(journey, `${task.status === "completed" ? "Completed" : "Reopened"} task: ${task.title}`, "task_status_changed");
  refreshProgress(journey);
  return { ok: true as const };
}

export async function updatePurchaseTaskNotes(journeyId: string, taskId: string, notes: string) {
  const userId = await currentUserId();
  const access = userId ? await findAccessibleJourney(userId, journeyId) : null;
  const journey = access?.journey;
  const task = journey?.tasks.find((row) => row.id === taskId);
  const clean = z.string().trim().max(2000).safeParse(notes);
  if (!journey || !access?.canEdit || !task || !clean.success) return { ok: false as const, message: "Task unavailable, notes too long, or you do not have edit permission." };
  task.notes = clean.data;
  task.updatedAt = new Date().toISOString();
  addActivity(journey, `Notes updated: ${task.title}`, "task_notes_updated");
  return { ok: true as const };
}

export async function sharePurchaseJourney(journeyId: string, groupId: string | null) {
  const userId = await currentUserId();
  if (!userId) return { ok: false as const, message: "Journey unavailable." };
  const journey = userJourneys(userId).find((row) => row.id === journeyId && row.ownerUserId === userId);
  if (!journey) return { ok: false as const, message: "Only the journey owner can manage sharing." };
  if (!groupId) {
    journey.familyGroupId = undefined;
    journey.participants = [{ userId, role: "primary_buyer", joinedAt: new Date().toISOString() }];
    addActivity(journey, "Family journey access revoked", "journey_family_access_revoked");
    return { ok: true as const, message: "Family access removed from this journey." };
  }
  const group = await getAcceptedFamilyParticipants(groupId, userId);
  if (!group) return { ok: false as const, message: "You are not an accepted member of that family group." };
  journey.familyGroupId = groupId;
  journey.participants = group.participants.map((participant) => ({ ...participant, joinedAt: new Date().toISOString() }));
  addActivity(journey, `Journey explicitly shared with ${group.name}`, "journey_shared_with_family");
  return { ok: true as const, message: `Journey shared with ${group.name}.` };
}
