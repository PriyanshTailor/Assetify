import type { Metadata } from "next";
import Link from "next/link";
import { CircleAlert, ExternalLink, Scale } from "lucide-react";
import "@/app/scam-radar.css";

export const metadata: Metadata = { title: "Regulatory alerts" };

export default function RegulatoryAlertsPage() {
  return <div className="scam-page"><header className="scam-detail-hero"><p className="dash-eyebrow">REGULATORY EDUCATION</p><h1>Regulatory alerts</h1><p>Review source, publication date, effective date and legal status before relying on a rule summary.</p></header><section className="scam-trust-note"><Scale size={19} /><p>Only authorised, reviewed rule versions should appear here. Proposed drafts must remain clearly distinct from enacted rules.</p></section><section className="scam-empty-state"><CircleAlert size={23} /><h2>Regulatory feed is not connected</h2><p>Reviewed regulatory updates will appear here once the official updates service is connected. We do not display draft, unreviewed, or invented rule summaries.</p><a href="https://www.sebi.gov.in/" target="_blank" rel="noopener noreferrer">Visit the official SEBI website <ExternalLink size={14} /></a><Link href="/scam-radar">Return to Scam Radar</Link></section></div>;
}
