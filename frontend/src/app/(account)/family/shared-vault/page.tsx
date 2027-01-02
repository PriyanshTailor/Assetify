import Link from "next/link";
import { ArrowLeft, FileLock2, LockKeyhole, ShieldCheck } from "lucide-react";
import "@/app/family.css";

export const metadata = { title: "Shared family vault" };

export default function SharedFamilyVaultPage() {
  return <div className="family-page"><Link className="purchase-back" href="/family"><ArrowLeft size={16} /> Family overview</Link><div className="purchase-eyebrow">Explicit document grants</div><header className="purchase-page-head"><div><h1>Shared family vault</h1><p>Documents require owner-approved, per-document access.</p></div></header><section className="family-empty"><div className="family-group-icon"><LockKeyhole size={23} /></div><h2>Private document storage is not connected</h2><p>No shared documents are listed. Family membership does not expose any owner&apos;s vault. Document grants, requests, previews, downloads and revocation are unavailable until encrypted storage and server authorization are connected.</p></section><aside className="family-privacy-banner"><ShieldCheck size={18} /><p>Each shared file will require explicit, revocable permission from its owner. This preview does not create document grants or access requests.</p></aside><div className="family-security-callout"><FileLock2 size={17} /><span>Do not upload identity, loan, title or other sensitive files in this preview.</span></div></div>;
}
