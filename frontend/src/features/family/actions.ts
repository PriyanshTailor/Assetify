"use server";

import { revalidatePath } from "next/cache";
import { createFamilyGroup, inviteFamilyMember, removeFamilyMember, resolveFamilyInvitation, updateFamilyMemberRole } from "./family-service";
import { sharePurchaseJourney } from "@/features/purchase-journey/purchase-service";

export async function createFamilyGroupAction(input: unknown) {
  const result = await createFamilyGroup(input);
  if (result.ok) revalidatePath("/family");
  return result;
}
export async function inviteFamilyMemberAction(input: unknown) {
  const result = await inviteFamilyMember(input);
  if (result.ok) {
    revalidatePath("/family");
    if (typeof input === "object" && input && "groupId" in input && typeof input.groupId === "string") revalidatePath(`/family/${input.groupId}/members`);
  }
  return result;
}
export async function resolveFamilyInvitationAction(groupId: string, memberId: string, accept: boolean, consent = false) {
  const result = await resolveFamilyInvitation(groupId, memberId, accept, consent);
  if (result.ok) { revalidatePath("/family"); revalidatePath(`/family/${groupId}/members`); }
  return result;
}
export async function updateFamilyMemberRoleAction(groupId: string, memberId: string, role: string) {
  const result = await updateFamilyMemberRole(groupId, memberId, role);
  if (result.ok) { revalidatePath("/family"); revalidatePath(`/family/${groupId}/members`); }
  return result;
}
export async function removeFamilyMemberAction(groupId: string, memberId: string, leave = false) {
  const result = await removeFamilyMember(groupId, memberId, leave);
  if (result.ok) { revalidatePath("/family"); revalidatePath(`/family/${groupId}/members`); }
  return result;
}
export async function sharePurchaseJourneyAction(journeyId: string, groupId: string | null) {
  const result = await sharePurchaseJourney(journeyId, groupId);
  if (result.ok) { revalidatePath(`/purchase-journey/${journeyId}`); revalidatePath("/purchase-journey"); revalidatePath("/family/shared"); }
  return result;
}
