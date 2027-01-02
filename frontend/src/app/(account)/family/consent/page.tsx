import Link from "next/link";
import { ArrowLeft, FileLock2, LockKeyhole, ShieldCheck } from "lucide-react";
import "@/app/family.css";

export const metadata = { title: "Private and shared resources" };

export default function FamilyConsentPage() {
  return <div className="family-page"><Link className="purchase-back" href="/family"><ArrowLeft size={16} /> Family overview</Link><div className="purchase-eyebrow">Consent &amp; permissions</div><header className="purchase-page-head"><div><h1>Private and shared resources</h1><p>Choose resource by resource what other people can see.</p></div></header><section className="family-consent-grid"><article><LockKeyhole size={20} /><h2>Private by default</h2><p>New journeys, vault documents and private notes stay with their owner until the owner explicitly shares them.</p><span className="family-permission"><ShieldCheck size={12} /> Family membership does not grant record access</span></article><article><FileLock2 size={20} /><h2>Document access</h2><p>Private vault storage is not connected. Document grants, access requests and revocations cannot be performed in this preview.</p><Link href="/vault">View vault status</Link></article></section><section className="purchase-panel family-consent-notice"><h2>What is available now</h2><p>An owner can explicitly share a purchase journey with an accepted family group. The action updates journey participants so server reads and edits check the participant role. Other records remain private.</p></section></div>;
}
