import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, History, ShieldCheck } from "lucide-react";
import { getFamilyActivity, getFamilyGroup } from "@/features/family/family-service";
import "@/app/family.css";

export const dynamic = "force-dynamic";

export default async function FamilyActivityPage({ params }: { params: Promise<{ groupId: string }> }) {
  const { groupId } = await params;
  const [group, activity] = await Promise.all([getFamilyGroup(groupId), getFamilyActivity(groupId)]);
  if (!group || !activity) notFound();
  return <div className="family-page"><Link className="purchase-back" href={`/family/${group.id}/members`}><ArrowLeft size={16} /> Members &amp; roles</Link><div className="purchase-eyebrow">Append-only group history</div><header className="purchase-page-head"><div><h1>{group.name} activity</h1><p>Membership, invitation and role changes recorded for this development session.</p></div></header><section className="purchase-panel family-audit-panel"><h2><History size={17} /> Recent activity</h2>{activity.length ? <ol>{activity.map((item) => <li key={item.id}><div><strong>{item.summary}</strong><small>{item.actionCode}</small></div><time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" })}</time></li>)}</ol> : <p>No activity recorded yet.</p>}</section><aside className="family-privacy-banner"><ShieldCheck size={18} /><p>Audit entries are development-only, in-memory records shaped for `audit_logs`. They are not durable or tamper-evident in this preview.</p></aside></div>;
}
