import "server-only";

import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import { serverEnvironment } from "@/config/env";
import { getAuthenticatedSession } from "@/features/auth/mock-adapter";

export const familyCollectionMap = {
  groups: "family_groups",
  vaultDocuments: "vault_documents",
  journeys: "purchase_journeys",
  approvals: "purchase_approval_checkpoints",
  privateNotes: "private_notes",
  accessRequests: "access_requests",
  auditLogs: "audit_logs",
} as const;

export type FamilyRole = "owner" | "co_buyer" | "reviewer" | "viewer";
export type FamilyMemberStatus = "pending" | "accepted" | "rejected" | "cancelled" | "removed";
export type FamilyMember = {
  userId?: string;
  inviteeName: string;
  inviteeEmail: string;
  role: FamilyRole;
  status: FamilyMemberStatus;
  inviteTokenHash?: string;
  inviteExpiresAt?: string;
  consentedPrivacyAt?: string;
  invitedBy: string;
  joinedAt?: string;
  removedAt?: string;
};
export type FamilyGroup = {
  id: string;
  name: string;
  ownerUserId: string;
  maxMembers: number;
  members: FamilyMember[];
  createdAt: string;
  updatedAt: string;
};

type FamilyAuditRecord = { id: string; actorUserId: string; actionCode: string; entityType: "family_group"; entityId: string; summary: string; metadata: Record<string, string>; rowHash: string; createdAt: string };

const groups = new Map<string, FamilyGroup>();
const familyAudit = new Map<string, FamilyAuditRecord[]>();
const roleSchema = z.enum(["co_buyer", "reviewer", "viewer"]);
const createSchema = z.object({ name: z.string().trim().min(2).max(80) });
const inviteSchema = z.object({ groupId: z.string().min(1), inviteeName: z.string().trim().min(2).max(80), inviteeEmail: z.string().trim().email().max(254), role: roleSchema, consent: z.literal(true) });

async function activeIdentity() {
  if (process.env.NODE_ENV !== "development" || serverEnvironment.AUTH_ADAPTER !== "mock") return null;
  const session = await getAuthenticatedSession();
  return session ? { id: session.user.id, name: session.user.fullName, email: session.user.email.toLowerCase() } : null;
}
function append(group: FamilyGroup, actorUserId: string, summary: string, actionCode: string, metadata: Record<string, string> = {}) {
  const rows = familyAudit.get(group.id) ?? [];
  const createdAt = new Date().toISOString();
  const prevHash = rows[0]?.rowHash ?? "";
  const row = { id: randomUUID(), actorUserId, actionCode, entityType: "family_group" as const, entityId: group.id, summary, metadata, createdAt };
  const rowHash = createHash("sha256").update(`${prevHash}|${actorUserId}|${actionCode}|${group.id}|${createdAt}`).digest("hex");
  rows.unshift({ ...row, rowHash });
  familyAudit.set(group.id, rows);
  group.updatedAt = new Date().toISOString();
}
function findGroup(groupId: string, userId: string) {
  const group = groups.get(groupId);
  if (!group) return null;
  const member = group.members.find((row) => row.userId === userId && row.status === "accepted");
  return group.ownerUserId === userId || member ? group : null;
}
function isOwner(group: FamilyGroup, userId: string) { return group.ownerUserId === userId; }

export async function getFamilyOverview() {
  const user = await activeIdentity();
  if (!user) return { groups: [] as FamilyGroup[], invitations: [] as FamilyGroup[] };
  const visible = [...groups.values()].filter((group) => findGroup(group.id, user.id)).map((group) => {
    const clone = structuredClone(group);
    if (!isOwner(group, user.id)) clone.members = clone.members.filter((member) => member.status === "accepted");
    return clone;
  });
  const invitations = [...groups.values()].flatMap((group) => {
    const pending = group.members.filter((member) => member.inviteeEmail.toLowerCase() === user.email && member.status === "pending" && (!member.inviteExpiresAt || Date.parse(member.inviteExpiresAt) > Date.now()));
    return pending.length ? [{ ...structuredClone(group), members: structuredClone(pending) }] : [];
  });
  return { groups: visible, invitations };
}

export async function createFamilyGroup(input: unknown) {
  const user = await activeIdentity();
  const parsed = createSchema.safeParse(input);
  if (!user || !parsed.success) return { ok: false as const, message: "Enter a group name to continue." };
  if ([...groups.values()].some((group) => group.ownerUserId === user.id)) return { ok: false as const, message: "You already own a family group in this development session." };
  const now = new Date().toISOString();
  const group: FamilyGroup = { id: randomUUID(), name: parsed.data.name, ownerUserId: user.id, maxMembers: 4, members: [], createdAt: now, updatedAt: now };
  append(group, user.id, "Family group created", "FAMILY_GROUP_CREATED");
  groups.set(group.id, group);
  return { ok: true as const, groupId: group.id };
}

export async function inviteFamilyMember(input: unknown) {
  const user = await activeIdentity();
  const parsed = inviteSchema.safeParse(input);
  if (!user || !parsed.success) return { ok: false as const, message: "Review the invitation details and confirm the privacy notice." };
  const group = groups.get(parsed.data.groupId);
  if (!group || !isOwner(group, user.id)) return { ok: false as const, message: "Only the group owner can invite members." };
  if (parsed.data.inviteeEmail.toLowerCase() === user.email) return { ok: false as const, message: "You cannot invite your own account." };
  const activeCount = group.members.filter((member) => member.status === "accepted" || (member.status === "pending" && (!member.inviteExpiresAt || Date.parse(member.inviteExpiresAt) > Date.now()))).length;
  if (activeCount >= group.maxMembers - 1) return { ok: false as const, message: "This group has reached its member limit." };
  if (group.members.some((member) => member.inviteeEmail.toLowerCase() === parsed.data.inviteeEmail.toLowerCase() && (member.status === "accepted" || (member.status === "pending" && (!member.inviteExpiresAt || Date.parse(member.inviteExpiresAt) > Date.now()))))) return { ok: false as const, message: "That account already has an active invitation or membership." };
  group.members.push({ inviteeName: parsed.data.inviteeName, inviteeEmail: parsed.data.inviteeEmail.toLowerCase(), role: parsed.data.role, status: "pending", inviteExpiresAt: new Date(Date.now() + 7 * 86400000).toISOString(), invitedBy: user.id });
  append(group, user.id, `Invitation sent to ${parsed.data.inviteeEmail.toLowerCase()}`, "FAMILY_INVITATION_SENT", { inviteeEmail: parsed.data.inviteeEmail.toLowerCase(), role: parsed.data.role });
  return { ok: true as const, message: "Invitation recorded. Email delivery is not connected; the invited account can accept it after signing in with the same email." };
}

export async function resolveFamilyInvitation(groupId: string, memberId: string, accept: boolean, consent = false) {
  const user = await activeIdentity();
  const group = groups.get(groupId);
  const member = group?.members.find((row) => row.inviteeEmail.toLowerCase() === memberId.toLowerCase() && row.status === "pending");
  if (!user || !group || !member || member.inviteeEmail.toLowerCase() !== user.email || member.status !== "pending" || (member.inviteExpiresAt && Date.parse(member.inviteExpiresAt) < Date.now())) return { ok: false as const, message: "Invitation unavailable or expired." };
  if (accept && !consent) return { ok: false as const, message: "Confirm the privacy notice before accepting." };
  member.status = accept ? "accepted" : "rejected";
  if (accept) { member.userId = user.id; member.joinedAt = new Date().toISOString(); member.consentedPrivacyAt = new Date().toISOString(); }
  append(group, user.id, `${member.inviteeEmail} ${accept ? "accepted" : "rejected"} the invitation`, accept ? "FAMILY_INVITATION_ACCEPTED" : "FAMILY_INVITATION_REJECTED", { memberEmail: member.inviteeEmail });
  return { ok: true as const };
}

export async function updateFamilyMemberRole(groupId: string, memberId: string, role: unknown) {
  const user = await activeIdentity();
  const parsedRole = roleSchema.safeParse(role);
  const group = user && groups.get(groupId);
  const member = group?.members.find((row) => row.inviteeEmail.toLowerCase() === memberId.toLowerCase() && row.status === "accepted");
  if (!user || !group || !isOwner(group, user.id) || !member || !parsedRole.success) return { ok: false as const, message: "Member or permission unavailable." };
  member.role = parsedRole.data;
  append(group, user.id, `${member.inviteeName}'s role changed to ${parsedRole.data}`, "FAMILY_MEMBER_ROLE_CHANGED", { memberEmail: member.inviteeEmail, role: parsedRole.data });
  return { ok: true as const };
}

export async function removeFamilyMember(groupId: string, memberId: string, leave = false) {
  const user = await activeIdentity();
  const group = user && groups.get(groupId);
  if (!user || !group) return { ok: false as const, message: "Family group unavailable." };
  const member = group.members.find((row) => row.inviteeEmail.toLowerCase() === memberId.toLowerCase() && ["accepted", "pending"].includes(row.status));
  const selfLeave = member?.userId === user.id;
  if (leave && member?.status !== "accepted") return { ok: false as const, message: "Only accepted members can leave a group." };
  if (!member || (leave ? !selfLeave : !isOwner(group, user.id) || selfLeave)) return { ok: false as const, message: "You do not have permission to change this membership." };
  member.status = !leave && member.status === "pending" ? "cancelled" : "removed";
  member.removedAt = new Date().toISOString();
  append(group, user.id, `${member.inviteeName} ${leave ? "left" : member.status === "cancelled" ? "invitation cancelled for" : "was removed from"} the group`, leave ? "FAMILY_MEMBER_LEFT" : member.status === "cancelled" ? "FAMILY_INVITATION_CANCELLED" : "FAMILY_MEMBER_REMOVED", { memberEmail: member.inviteeEmail });
  return { ok: true as const };
}

export async function getFamilyGroup(groupId: string) {
  const user = await activeIdentity();
  const group = user && findGroup(groupId, user.id);
  if (!group) return null;
  const result = structuredClone(group);
  if (!isOwner(group, user!.id)) result.members = result.members.filter((member) => member.status === "accepted");
  return result;
}

export async function getFamilyActivity(groupId: string) {
  const user = await activeIdentity();
  const group = user && findGroup(groupId, user.id);
  return group ? (familyAudit.get(groupId) ?? []).map(({ id, actionCode, summary, createdAt }) => ({ id, actionCode, summary, createdAt })) : null;
}

export async function getShareableFamilyGroups() {
  const user = await activeIdentity();
  if (!user) return [];
  return [...groups.values()]
    .filter((group) => findGroup(group.id, user.id))
    .map((group) => ({ id: group.id, name: group.name }));
}

export async function getAcceptedFamilyParticipants(groupId: string, actorUserId: string) {
  const group = findGroup(groupId, actorUserId);
  if (!group) return null;
  const participants = [
    { userId: group.ownerUserId, role: "primary_buyer" as const },
    ...group.members.filter((member) => member.status === "accepted" && member.userId).map((member) => ({
      userId: member.userId!,
      role: member.role === "co_buyer" ? "co_buyer" as const : "family_advisor_view_only" as const,
    })),
  ];
  return { name: group.name, participants };
}

export async function hasAcceptedFamilyMembership(groupId: string, userId: string) {
  return getAcceptedFamilyRole(groupId, userId) !== null;
}

export async function getAcceptedFamilyRole(groupId: string, userId: string): Promise<FamilyRole | null> {
  const group = findGroup(groupId, userId);
  if (!group) return null;
  if (group.ownerUserId === userId) return "owner";
  return group.members.find((member) => member.userId === userId && member.status === "accepted")?.role ?? null;
}
