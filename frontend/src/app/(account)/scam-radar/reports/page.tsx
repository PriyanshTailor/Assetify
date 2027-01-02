import type { Metadata } from "next";
import { getMyScamReports } from "@/features/scam-radar/scam-service";
import { MyScamReports } from "@/features/scam-radar/scam-ui";
import "@/app/scam-radar.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "My scam reports" };

export default async function MyScamReportsPage() {
  const result = await getMyScamReports();
  return <div className="scam-page"><header className="scam-detail-hero"><p className="dash-eyebrow">REPORT STATUS</p><h1>Your submissions</h1><p>Only reports submitted through your current account are shown.</p></header><MyScamReports reports={result.reports} available={result.available} /></div>;
}
