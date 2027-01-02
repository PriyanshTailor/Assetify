import { Activity, BookOpen, CircleAlert, Database, FileClock, Flag, Scale, ShieldCheck, Users } from "lucide-react";

const sections = [
  { key: "overview", label: "Overview", href: "/staff", icon: Activity, title: "Administration overview", detail: "User activity, learning performance, content status, source health, moderation and recent audit events." },
  { key: "users", label: "Users", href: "/staff/users", icon: Users, title: "User management", detail: "Search account status and authorised metadata. Passwords, tokens and private documents are never part of this interface." },
  { key: "content", label: "Content", href: "/staff/content", icon: BookOpen, title: "Content editorial", detail: "Review courses, lessons and quizzes before publishing or archiving content." },
  { key: "moderation", label: "Moderation", href: "/staff/moderation", icon: Flag, title: "Scam report moderation", detail: "Review reports, request evidence and manage pattern verification and publication." },
  { key: "regulatory", label: "Regulatory", href: "/staff/regulatory", icon: Scale, title: "Regulatory review", detail: "Verify sources and dates, then approve, reject or archive rule versions." },
  { key: "sources", label: "Data sources", href: "/staff/sources", icon: Database, title: "Data source health", detail: "Inspect source status, sync timestamps, failures, rate limits and fallback state." },
  { key: "audit", label: "Audit history", href: "/staff/audit", icon: FileClock, title: "Append-only audit history", detail: "Review administrative actions from the backend audit log." },
] as const;

export function AdminConsole({ section }: { section: string }) {
  const active = sections.find((item) => item.key === section) ?? sections[0];
  const Icon = active.icon;
  return <div className="admin-page"><header className="admin-heading"><div><p className="dash-eyebrow">STAFF WORKSPACE · FRONTEND PREVIEW</p><h1>{active.title}</h1><p>{active.detail}</p></div><span><Icon size={24} /></span></header><section className="admin-boundary"><ShieldCheck size={18} /><p>Admin routes are gated by the server session role. This repository’s current auth adapter only creates learner sessions; administrative data and mutations are not connected. No privileged action is enabled.</p></section>{section === "overview" ? <><div className="admin-stat-grid">{["Total users", "Active users", "Learning activity", "Course performance", "Quiz performance", "Failed syncs"].map((label) => <article className="admin-stat" key={label}><span>{label}</span><strong>—</strong><small>Backend metrics unavailable</small></article>)}</div><div className="admin-overview-grid"><AdminUnavailable title="Moderation queue" detail="No report queue is loaded." /><AdminUnavailable title="Data source health" detail="No source statuses or sync runs are loaded." /><AdminUnavailable title="Recent audit activity" detail="Append-only audit history is not connected." /></div></> : <AdminSection section={section} />}</div>;
}

function AdminUnavailable({ title, detail }: { title: string; detail: string }) {
  return <section className="admin-panel"><h2>{title}</h2><p>{detail}</p><span><CircleAlert size={15} /> No authorised records loaded</span></section>;
}

function AdminSection({ section }: { section: string }) {
  const content: Record<string, { collection: string; action: string; privacy: string }> = {
    users: { collection: "users", action: "Search, suspend/reactivate and role management require server-authorised operations.", privacy: "Password hashes, session tokens and private documents are excluded." },
    content: { collection: "courses · lessons · quizzes", action: "Create, edit, review, publish and archive are disabled until the editorial API and role permissions are available.", privacy: "Only published learner content should be exposed outside authorised staff views." },
    moderation: { collection: "scam_reports · scam_patterns", action: "Evidence requests, verification, rejection and publishing are disabled without moderator-authorised backend workflows.", privacy: "Unverified reports remain private and are never rendered as public pattern records." },
    regulatory: { collection: "regulatory_rule_versions", action: "Source review and approve/reject/archive require an authorised legal reviewer and backend audit event.", privacy: "Proposed drafts must remain distinct from enacted rules." },
    sources: { collection: "data_sources · data_sync_runs", action: "Provider status, failures, rate limits, fallback state and error summaries are not available.", privacy: "Provider credentials and secrets must never be returned to this UI." },
    audit: { collection: "audit_logs", action: "Audit history is read-only and append-only; no client-side log creation is offered.", privacy: "Actor and entity fields require permission-aware projection." },
  };
  const item = content[section] ?? content.users;
  return <div className="admin-workspace"><section className="admin-panel admin-section-panel"><p className="dash-eyebrow">STAFF WORKSPACE · {section.toUpperCase()}</p><h2>{item.action}</h2><p>{item.privacy}</p><div className="admin-empty-state"><CircleAlert size={19} /><span>Authorised backend records are not connected.</span></div>
    {section === "users" && <><label className="admin-field">Search users<input type="search" placeholder="Name, email or user ID" disabled /></label><div className="admin-toolbar"><select aria-label="Filter by user status" disabled><option>All account statuses</option><option>Active</option><option>Suspended</option></select><button type="button" disabled>Search users</button></div><AdminTable headers={["User", "Status", "Created", "Role"]} /></>}
    {section === "content" && <><div className="admin-toolbar"><select aria-label="Content type" disabled><option>Courses, lessons and quizzes</option></select><select aria-label="Content status" disabled><option>All statuses</option><option>Draft</option><option>In review</option><option>Published</option><option>Archived</option></select><button type="button" disabled>Create content</button></div><AdminTable headers={["Title", "Type", "Status", "Updated"]} /></>}
    {section === "moderation" && <><div className="admin-toolbar"><select aria-label="Report verification status" disabled><option>All report statuses</option><option>Unverified</option><option>In moderation</option><option>Evidence requested</option></select><button type="button" disabled>Open selected report</button></div><AdminTable headers={["Report", "Category", "Submitted", "Moderation status"]} /></>}
    {section === "regulatory" && <><div className="admin-toolbar"><select aria-label="Legal status" disabled><option>Enacted and proposed drafts</option></select><select aria-label="Review status" disabled><option>All review states</option><option>Pending verification</option><option>Approved</option><option>Rejected</option></select><button type="button" disabled>Draft update</button></div><AdminTable headers={["Rule", "Legal status", "Review status", "Effective date"]} /></>}
    {section === "sources" && <AdminTable headers={["Provider", "Status", "Last sync", "Failures", "Fallback"]} />}
    {section === "audit" && <><div className="admin-toolbar"><label className="admin-field">Filter audit history<input type="search" placeholder="Action, actor or entity" disabled /></label><button type="button" disabled>Apply filter</button></div><AdminTable headers={["Time", "Actor", "Action", "Entity", "Summary"]} /></>}
    <button className="ui-button ui-button-secondary" type="button" disabled aria-disabled="true">Actions unavailable until staff API is configured</button></section></div>;
}

function AdminTable({ headers }: { headers: string[] }) {
  return <div className="admin-table-wrap"><table className="admin-table"><thead><tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr></thead><tbody><tr><td colSpan={headers.length}>No authorised records loaded from the staff service.</td></tr></tbody></table></div>;
}
