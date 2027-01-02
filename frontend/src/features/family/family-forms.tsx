"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, LoaderCircle, MailPlus, UserMinus, UsersRound, X, Share2 } from "lucide-react";
import { createFamilyGroupAction, inviteFamilyMemberAction, removeFamilyMemberAction, resolveFamilyInvitationAction, sharePurchaseJourneyAction, updateFamilyMemberRoleAction } from "./actions";
import type { FamilyMember } from "./family-service";

export function CreateFamilyGroupForm() {
  const router = useRouter(); const [error, setError] = useState(""); const [pending, startTransition] = useTransition();
  return <form className="family-create-form" action={(form) => startTransition(async () => { setError(""); const result = await createFamilyGroupAction({ name: form.get("name") }); if (result.ok) router.push(`/family/${result.groupId}/members`); else setError(result.message); })}>
    <label>Group name<input name="name" required minLength={2} maxLength={80} placeholder="e.g. The Sharma family" /></label>{error && <p className="family-error" role="alert">{error}</p>}<button className="purchase-primary" disabled={pending}>{pending ? <LoaderCircle size={16} className="purchase-spin" /> : <UsersRound size={16} />} Create group</button>
  </form>;
}

export function InviteMemberForm({ groupId }: { groupId: string }) {
  const [message, setMessage] = useState(""); const [isError, setIsError] = useState(false); const [pending, startTransition] = useTransition();
  return <form className="family-invite-form" action={(form) => startTransition(async () => { setMessage(""); const result = await inviteFamilyMemberAction({ groupId, inviteeName: form.get("name"), inviteeEmail: form.get("email"), role: form.get("role"), consent: form.get("consent") === "on" }); setMessage(result.message); setIsError(!result.ok); })}>
    <h2><MailPlus size={17} /> Invite a family member</h2><p>They only see resources you explicitly share. Group membership alone does not unlock journeys, notes or documents.</p>
    <label>Name<input name="name" required minLength={2} maxLength={80} /></label><label>Email<input name="email" type="email" required maxLength={254} /></label><label>Group role<select name="role" defaultValue="viewer"><option value="co_buyer">Co-buyer · collaborate on shared purchases</option><option value="reviewer">Reviewer · review shared information</option><option value="viewer">Viewer · view shared information</option></select></label>
    <label className="family-consent"><input type="checkbox" name="consent" required /> I understand this invitation shares group membership only. Private resources need separate, explicit access.</label>
    {message && <p className={isError ? "family-error" : "family-success"} role={isError ? "alert" : "status"}>{message}</p>}<button className="purchase-primary" disabled={pending}>{pending ? "Recording…" : "Send invitation"}</button>
  </form>;
}

export function InvitationActions({ groupId, memberId }: { groupId: string; memberId: string }) {
  const [pending, startTransition] = useTransition(); const [message, setMessage] = useState(""); const [consent, setConsent] = useState(false);
  return <div className="family-invitation-actions"><label className="family-accept-consent"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /> I understand private records need separate sharing consent.</label><button className="purchase-primary" disabled={pending || !consent} onClick={() => startTransition(async () => { const result = await resolveFamilyInvitationAction(groupId, memberId, true, consent); setMessage(result.ok ? "Invitation accepted" : result.message); })}><Check size={15} /> Accept</button><button className="purchase-secondary" disabled={pending} onClick={() => startTransition(async () => { const result = await resolveFamilyInvitationAction(groupId, memberId, false, false); setMessage(result.ok ? "Invitation declined" : result.message); })}><X size={15} /> Decline</button>{message && <span role="status">{message}</span>}</div>;
}

export function MemberActions({ groupId, member, canManage }: { groupId: string; member: FamilyMember; canManage: boolean }) {
  const [pending, startTransition] = useTransition(); const [message, setMessage] = useState("");
  return <div className="family-member-actions"><label>Role<select aria-label={`Role for ${member.inviteeName}`} value={member.role} disabled={!canManage || pending || member.status !== "accepted"} onChange={(event) => startTransition(async () => { const result = await updateFamilyMemberRoleAction(groupId, member.inviteeEmail, event.target.value); setMessage(result.ok ? "Role updated" : result.message); })}><option value="co_buyer">Co-buyer</option><option value="reviewer">Reviewer</option><option value="viewer">Viewer</option></select></label>{canManage && <button className="family-remove" disabled={pending} onClick={() => startTransition(async () => { const result = await removeFamilyMemberAction(groupId, member.inviteeEmail); setMessage(result.ok ? member.status === "pending" ? "Invitation cancelled" : "Member removed" : result.message); })}><UserMinus size={15} /> {member.status === "pending" ? "Cancel invite" : "Remove"}</button>}{message && <span role="status">{message}</span>}</div>;
}

export function LeaveGroupButton({ groupId, memberId }: { groupId: string; memberId: string }) {
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  if (confirming) {
    return (
      <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }} role="group" aria-label="Confirm leaving family group">
        <span style={{ fontSize: "0.875rem" }}>Leave group?</span>
        <button type="button" className="family-secondary" disabled={pending} onClick={() => setConfirming(false)}>Cancel</button>
        <button type="button" className="family-remove" disabled={pending} onClick={() => startTransition(() => void removeFamilyMemberAction(groupId, memberId, true))}>
          {pending ? "Leaving…" : "Confirm leave"}
        </button>
      </span>
    );
  }
  return <button type="button" className="family-remove" disabled={pending} onClick={() => setConfirming(true)}>Leave group</button>;
}

export function ShareJourneyControl({ journeyId, groups, currentGroupId, canManage }: { journeyId: string; groups: Array<{ id: string; name: string }>; currentGroupId?: string; canManage: boolean }) {
  const [groupId, setGroupId] = useState(currentGroupId ?? ""); const [message, setMessage] = useState(""); const [pending, startTransition] = useTransition();
  if (!canManage) return <div className="family-share-readonly">{currentGroupId ? "Shared with an accepted family group. Your role is view-only." : "Private to the journey owner."}</div>;
  return <div className="family-share-control"><label>Journey access<select value={groupId} onChange={(event) => setGroupId(event.target.value)} disabled={pending}><option value="">Private · owner only</option>{groups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}</select></label><button className="purchase-secondary" disabled={pending || (groupId === (currentGroupId ?? ""))} onClick={() => startTransition(async () => { const result = await sharePurchaseJourneyAction(journeyId, groupId || null); setMessage(result.message); })}><Share2 size={15} />{pending ? "Updating…" : groupId ? "Share journey" : "Revoke family access"}</button>{message && <span role="status">{message}</span>}</div>;
}

