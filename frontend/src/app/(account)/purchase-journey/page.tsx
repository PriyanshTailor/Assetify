import Link from "next/link";
import { ArrowRight, CalendarDays, ClipboardCheck, Plus, ShieldCheck } from "lucide-react";
import { listPurchaseJourneys } from "@/features/purchase-journey/purchase-service";
import { assetClassLabels, journeyStages } from "@/features/purchase-journey/purchase-types";
import "@/app/purchase-journey.css";

export const dynamic = "force-dynamic";

export default async function PurchaseJourneyPage() {
  const journeys = await listPurchaseJourneys();
  return <div className="purchase-page">
    <div className="purchase-eyebrow">Plan with care</div>
    <header className="purchase-page-head"><div><h1>Purchase journey</h1><p>Organise the steps, questions and records around a major asset purchase.</p></div><Link className="purchase-primary purchase-link-button" href="/purchase-journey/new"><Plus size={17} /> New journey</Link></header>
    <section className="purchase-intro"><div className="purchase-intro-icon"><ClipboardCheck size={23} /></div><div><h2>Six stages, shaped around your purchase</h2><p>Move at your own pace. Keep tasks and reminders together, and link an existing Deal Check when you have one.</p></div><div className="purchase-stage-chips">{journeyStages.map((stage) => <span key={stage.number}>{stage.number}</span>)}</div></section>
    {journeys.length ? <section className="purchase-journey-list" aria-label="Your purchase journeys">{journeys.map((journey) => <article className="purchase-journey-card" key={journey.id}>
      <div className="purchase-card-top"><span className="purchase-asset-label">{assetClassLabels[journey.assetClass]}</span><span className={`purchase-status purchase-status-${journey.status}`}>{journey.status}</span></div>
      <h2>{journey.title}</h2><p className="purchase-card-meta"><span>Stage {journey.currentStage} of 6</span>{journey.dueDate && <span><CalendarDays size={14} /> Due {journey.dueDate}</span>}<span>{journey.tasks.length} tasks</span></p>
      <div className="purchase-progress"><span style={{ width: `${journey.overallProgressPct}%` }} /></div><div className="purchase-progress-label">{journey.overallProgressPct}% complete</div>
      <Link className="purchase-card-link" href={`/purchase-journey/${journey.id}`}>Open journey <ArrowRight size={16} /></Link>
    </article>)}</section> : <section className="purchase-empty"><div className="purchase-empty-icon"><ClipboardCheck size={25} /></div><h2>Your next big purchase, thoughtfully planned</h2><p>Create a private journey to gather research, due dates and due diligence in one place.</p><Link className="purchase-primary purchase-link-button" href="/purchase-journey/new"><Plus size={17} /> Create your first journey</Link></section>}
    <aside className="purchase-footnote"><ShieldCheck size={17} /><span>Journeys are private to your signed-in development session. Family membership does not provide access to a journey or its documents.</span></aside>
  </div>;
}
