import Link from "next/link";
import { ArrowLeft, ClipboardCheck, ShieldAlert } from "lucide-react";
import "@/app/family.css";

export const metadata = { title: "Family approval centre" };

export default function FamilyApprovalsPage() {
  return <div className="family-page"><Link className="purchase-back" href="/family"><ArrowLeft size={16} /> Family overview</Link><div className="purchase-eyebrow">Purchase checkpoints</div><header className="purchase-page-head"><div><h1>Approval centre</h1><p>Review checkpoints attached to journeys you can access.</p></div></header><section className="family-empty"><div className="family-group-icon"><ClipboardCheck size={23} /></div><h2>No approval checkpoints are configured</h2><p>This preview does not yet connect to an approval or voting service. No approval or vote is simulated here.</p></section><aside className="family-privacy-banner"><ShieldAlert size={18} /><p>A co-buyer’s group role alone does not count as approval. Real votes will require verified membership and eligibility checks.</p></aside></div>;
}
