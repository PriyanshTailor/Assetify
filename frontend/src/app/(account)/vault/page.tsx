import { FileLock2, FolderLock, ShieldCheck, Upload, UsersRound } from "lucide-react";
import "@/app/purchase-journey.css";

export const metadata = { title: "Private document vault" };

export default function VaultPage() {
  return <div className="purchase-page">
    <div className="purchase-eyebrow">Your records, private by default</div>
    <header className="purchase-page-head"><div><h1>Document vault</h1><p>Keep purchase records organised with clear, owner-controlled access.</p></div><button className="purchase-primary" disabled aria-disabled="true"><Upload size={16} /> Upload document</button></header>
    <div className="vault-unavailable" role="status"><div className="purchase-empty-icon"><FolderLock size={26} /></div><div><h2>Secure storage is not connected</h2><p>No files are selected, uploaded, transmitted or stored here. Upload, preview, download, rename, delete and sharing actions are unavailable until the private storage service is configured.</p></div></div>
    <section className="vault-safety-grid"><article><ShieldCheck size={20} /><h2>Private by default</h2><p>Documents need explicit, per-record permission. Family group membership alone will never grant access.</p></article><article><FileLock2 size={20} /><h2>Encrypted storage</h2><p>Production requires encrypted object storage, short-lived signed downloads and server-side ownership checks.</p></article><article><UsersRound size={20} /><h2>Scoped sharing</h2><p>Grant, review and revoke access only after explicit consent and an auditable permission change.</p></article></section>
    <section className="vault-category-panel"><h2>Document categories</h2><div><span>Title &amp; drafts</span><span>Income &amp; loan</span><span>Identity &amp; KYC</span><span>Other</span></div><p>No document records are stored or available in this preview session.</p></section>
  </div>;
}
