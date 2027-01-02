import type { Metadata } from "next";
import Link from "next/link";
import { CircleAlert } from "lucide-react";
import "@/app/scam-radar.css";

export const metadata: Metadata = { title: "Regulatory rule details" };

export default async function RegulatoryRulePage({ params }: { params: Promise<{ ruleCode: string }> }) {
  const { ruleCode } = await params;
  return <div className="scam-page"><Link className="scam-back" href="/regulatory/alerts">← Regulatory alerts</Link><section className="scam-empty-state"><CircleAlert size={23} /><h1>Rule details unavailable</h1><p>No reviewed rule version matching <code>{ruleCode}</code> is available. Rule text is not inferred from the code or replaced with an unreviewed draft.</p><p>Approved details should include legal status, official source, publication date, effective date and affected tools.</p><Link href="/regulatory/alerts">Return to regulatory alerts</Link></section></div>;
}
