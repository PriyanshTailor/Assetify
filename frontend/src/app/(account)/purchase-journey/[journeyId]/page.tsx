import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, CircleCheck, Circle, FileLock2, GitBranch, History, Link2 } from "lucide-react";
import { getPurchaseJourney } from "@/features/purchase-journey/purchase-service";
import { getAuthenticatedSession } from "@/features/auth/mock-adapter";
import { getAcceptedFamilyRole, getShareableFamilyGroups } from "@/features/family/family-service";
import { ShareJourneyControl } from "@/features/family/family-forms";
import { assetClassLabels, journeyStages } from "@/features/purchase-journey/purchase-types";
import { AddTaskForm, JourneyStatusButton, TaskControls } from "@/features/purchase-journey/purchase-forms";
import "@/app/purchase-journey.css";

export const dynamic = "force-dynamic";

export default async function PurchaseJourneyDetailPage({ params }: { params: Promise<{ journeyId: string }> }) {
  const { journeyId } = await params;
  const [journey, session, familyGroups] = await Promise.all([getPurchaseJourney(journeyId), getAuthenticatedSession(), getShareableFamilyGroups()]);
  if (!journey) notFound();
  const locked = journey.status !== "active";
  const canManageSharing = Boolean(session?.user.id === journey.ownerUserId);
  const acceptedRole = session && journey.familyGroupId ? await getAcceptedFamilyRole(journey.familyGroupId, session.user.id) : null;
  const canEditTasks = canManageSharing || (acceptedRole === "co_buyer" && journey.participants.some((participant) => participant.userId === session?.user.id && participant.role === "co_buyer"));
  return <div className="purchase-page">
    <Link className="purchase-back" href="/purchase-journey"><ArrowLeft size={16} /> All journeys</Link>
    <header className="purchase-page-head purchase-detail-head"><div><div className="purchase-eyebrow">{assetClassLabels[journey.assetClass]} · {journey.familyGroupId ? "shared with family" : "private journey"}</div><h1>{journey.title}</h1><p>Take each stage in your own time. Record questions and next steps as you go.</p></div><JourneyStatusButton id={journey.id} status={journey.status} canManage={canManageSharing} /></header>
    <section className="purchase-summary"><div><span>Overall progress</span><strong>{journey.overallProgressPct}%</strong></div><div className="purchase-progress"><span style={{ width: `${journey.overallProgressPct}%` }} /></div><p>Stage {journey.currentStage} of 6{journey.dueDate ? ` · Target ${journey.dueDate}` : ""}</p>{journey.dealCheckId && <Link className="purchase-deal-link" href={`/deal-check/${journey.dealCheckId}`}><Link2 size={15} /> Linked Deal Check report</Link>}<div className="purchase-family-share"><h2>Family access</h2><p>Sharing gives accepted group members access to this journey and its tasks. It does not share vault documents or separate private notes.</p><ShareJourneyControl journeyId={journey.id} groups={familyGroups} currentGroupId={journey.familyGroupId} canManage={canManageSharing} /></div></section>
    {locked && <div className="purchase-paused-note" role="status">This journey is {journey.status}. Resume it to add or update tasks.</div>}
    <section className="purchase-timeline" aria-label="Six purchase stages">{journeyStages.map((stage) => {
      const tasks = journey.tasks.filter((task) => task.stageNumber === stage.number).sort((a, b) => a.sortOrder - b.sortOrder);
      const done = tasks.length > 0 && tasks.every((task) => task.status === "completed");
      return <article className={`purchase-stage ${stage.number === journey.currentStage ? "is-current" : ""}`} key={stage.number}>
        <div className="purchase-stage-mark">{done ? <CircleCheck size={20} /> : <span>{stage.number}</span>}</div>
        <div className="purchase-stage-body"><div className="purchase-stage-heading"><div><div className="purchase-stage-kicker">Stage {stage.number}{stage.number === journey.currentStage ? " · Current" : ""}</div><h2>{stage.title}</h2><p>{stage.description}</p></div>{tasks.length > 0 && <span className="purchase-stage-count">{tasks.filter((task) => task.status === "completed").length}/{tasks.length}</span>}</div>
          {tasks.length ? <div className="purchase-task-list">{tasks.map((task) => <article className={`purchase-task ${task.status === "completed" ? "is-complete" : ""}`} key={task.id}><div className="purchase-task-title">{task.status === "completed" ? <CircleCheck size={18} /> : <Circle size={18} />}<div><h3>{task.title}</h3>{task.description && <p>{task.description}</p>}<div className="purchase-task-meta">{task.dueDate && <span><CalendarDays size={13} /> {task.dueDate}</span>}<span>{task.assignedUserId === session?.user.id ? "Assigned to you" : "Assigned to another member"}</span>{task.reminder.frequency !== "none" && <span>{task.reminder.frequency} reminder</span>}</div></div></div><TaskControls journeyId={journey.id} taskId={task.id} completed={task.status === "completed"} notes={task.notes ?? ""} disabled={locked || !canEditTasks} /></article>)}</div> : <div className="purchase-stage-empty">No tasks yet. Add the next action when you are ready.</div>}
          {stage.number === journey.currentStage && <div className="purchase-stage-support"><div className="purchase-checkpoint"><GitBranch size={16} /><span>Approval checkpoint</span><small>No checkpoint recorded</small></div><div className="purchase-checkpoint"><FileLock2 size={16} /><span>Required documents</span><small>Secure vault connection unavailable</small></div></div>}
        </div>
      </article>;
    })}</section>
    <div className="purchase-detail-columns"><AddTaskForm journeyId={journey.id} currentStage={journey.currentStage} disabled={locked || !canEditTasks} /><section className="purchase-panel purchase-activity"><h2><History size={18} /> Recent activity</h2>{journey.activity.length ? <ol>{journey.activity.slice(0, 8).map((item) => <li key={item.id}><span>{item.summary}</span><time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" })}</time></li>)}</ol> : <p>No activity yet.</p>}</section></div>
    <aside className="purchase-footnote"><FileLock2 size={17} /><span>Task notes are private to this account. Document upload and sharing stay disabled until encrypted storage, malware scanning and per-file authorisation are connected.</span></aside>
  </div>;
}
