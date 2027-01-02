import Link from "next/link";
import { ArrowLeft, ArrowRight, LockKeyhole, UsersRound } from "lucide-react";
import { listPurchaseJourneys } from "@/features/purchase-journey/purchase-service";
import { assetClassLabels } from "@/features/purchase-journey/purchase-types";
import "@/app/family.css";

export const dynamic = "force-dynamic";

export default async function FamilySharedPage() {
  const journeys = (await listPurchaseJourneys()).filter((journey) => Boolean(journey.familyGroupId));
  return <div className="family-page"><Link className="purchase-back" href="/family"><ArrowLeft size={16} /> Family overview</Link><div className="purchase-eyebrow">Explicitly shared records</div><header className="purchase-page-head"><div><h1>Shared purchase journeys</h1><p>Only journeys their owner explicitly shared with an accepted family group appear here.</p></div></header>
    {journeys.length ? <div className="family-shared-list">{journeys.map((journey) => <article className="family-shared-card" key={journey.id}><div className="family-group-icon"><UsersRound size={19} /></div><div><span className="purchase-eyebrow">{assetClassLabels[journey.assetClass]}</span><h2>{journey.title}</h2><p>Stage {journey.currentStage} of 6 · {journey.overallProgressPct}% complete · {journey.participants.length} participants</p></div><Link href={`/purchase-journey/${journey.id}`} aria-label={`Open shared journey ${journey.title}`}><ArrowRight size={18} /></Link></article>)}</div> : <section className="family-empty"><div className="family-group-icon"><LockKeyhole size={23} /></div><h2>No journeys shared with you</h2><p>A journey owner can explicitly share one from its Family access panel. Other journeys remain private.</p></section>}
    <aside className="family-privacy-banner"><LockKeyhole size={18} /><p>Shared journey access never includes the owner’s complete financial profile, vault documents or separate private notes. Those resources require their own explicit permission flow.</p></aside>
  </div>;
}
