import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Crown, ShieldCheck, UserRound } from "lucide-react";
import { getAuthenticatedSession } from "@/features/auth/mock-adapter";
import { getFamilyGroup } from "@/features/family/family-service";
import { InviteMemberForm, LeaveGroupButton, MemberActions } from "@/features/family/family-forms";
import { familyPermissionLabels, GroupRoleTag } from "@/features/family/family-display";
import "@/app/family.css";

export const dynamic = "force-dynamic";

export default async function FamilyMembersPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params; const [group, session] = await Promise.all([getFamilyGroup(groupId), getAuthenticatedSession()]);
  if (!group || !session) notFound();
  const owner = group.ownerUserId === session.user.id;
  const viewer = group.members.find((member) => member.userId === session.user.id && member.status === "accepted");
  return <div className="family-page"><Link className="purchase-back" href="/family"><ArrowLeft size={16} /> Family overview</Link><div className="purchase-eyebrow">Group membership &amp; invitations</div><header className="purchase-page-head"><div><h1>{group.name}</h1><p>Group roles describe collaboration scope. They never grant access to private records by themselves.</p></div></header>
    <section className="family-role-key"><h2><ShieldCheck size={17} /> Role permissions</h2><div className="family-role-key-grid">{(["owner", "co_buyer", "reviewer", "viewer"] as const).map((role) => <article key={role}><GroupRoleTag role={role} /><div>{familyPermissionLabels(role)}</div></article>)}</div></section>
    <section className="family-section"><div className="family-section-head"><div><span className="purchase-eyebrow">People</span><h2>Members</h2></div><div className="family-section-actions"><Link className="family-activity-link" href={`/family/${group.id}/activity`}>View activity</Link><span className="family-capacity">{group.members.filter((member) => ["pending", "accepted"].includes(member.status)).length + 1} / {group.maxMembers}</span></div></div>
      <div className="family-member-list"><article className="family-member-card"><div className="family-avatar"><Crown size={18} /></div><div className="family-member-info"><h3>{owner ? session.user.fullName : "Group owner"}</h3><p>{owner ? session.user.email : "Primary buyer"}</p><GroupRoleTag role="owner" /></div><div className="family-permission-row">{familyPermissionLabels("owner")}</div></article>
      {group.members.filter((member) => member.status === "accepted").map((member) => <article className="family-member-card" key={member.inviteeEmail}><div className="family-avatar"><UserRound size={18} /></div><div className="family-member-info"><h3>{member.inviteeName}</h3><p>{member.inviteeEmail}</p><GroupRoleTag role={member.role} /></div><div className="family-permission-row">{familyPermissionLabels(member.role)}</div>{owner ? <MemberActions groupId={group.id} member={member} canManage /> : viewer?.userId === member.userId ? <LeaveGroupButton groupId={group.id} memberId={member.inviteeEmail} /> : null}</article>)}</div>
    </section>
    {group.members.some((member) => member.status === "pending") && <section className="family-section"><div className="family-section-head"><div><span className="purchase-eyebrow">Not joined yet</span><h2>Pending invitations</h2></div></div><div className="family-member-list">{group.members.filter((member) => member.status === "pending").map((member) => <article className="family-member-card" key={member.inviteeEmail}><div className="family-avatar"><UserRound size={18} /></div><div className="family-member-info"><h3>{member.inviteeName}</h3><p>{member.inviteeEmail} · expires {member.inviteExpiresAt ? new Date(member.inviteExpiresAt).toLocaleDateString() : "unknown"}</p><GroupRoleTag role={member.role} /></div>{owner && <MemberActions groupId={group.id} member={member} canManage />}</article>)}</div></section>}
    {owner && <section className="family-section"><InviteMemberForm groupId={group.id} /></section>}
    <aside className="family-privacy-banner"><ShieldCheck size={19} /><p>Invitations expire after seven days. We don’t send invitations by email in this development preview; recipients must sign in with the invited email to accept. Explicit consent is recorded at acceptance.</p></aside>
  </div>;
}
