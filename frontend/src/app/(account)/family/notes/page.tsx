import Link from "next/link";
import { ArrowLeft, FileLock2, LockKeyhole } from "lucide-react";
import "@/app/family.css";

export const metadata = { title: "Shared family notes" };

export default function SharedFamilyNotesPage() {
  return <div className="family-page"><Link className="purchase-back" href="/family"><ArrowLeft size={16} /> Family overview</Link><div className="purchase-eyebrow">Private notes</div><header className="purchase-page-head"><div><h1>Shared notes</h1><p>Notes can be shared only with explicit consent from their owner.</p></div></header><section className="family-empty"><div className="family-group-icon"><LockKeyhole size={23} /></div><h2>Encrypted note sharing is not connected</h2><p>Private notes require encrypted storage and per-note sharing controls. Because those services are not connected in this preview, no notes are created or shared.</p></section><div className="family-security-callout"><FileLock2 size={17} /><span>Family group membership never exposes another member&apos;s notes.</span></div></div>;
}
