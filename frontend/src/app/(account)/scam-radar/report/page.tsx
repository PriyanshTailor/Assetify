import type { Metadata } from "next";
import { ScamReportForm } from "@/features/scam-radar/scam-ui";
import "@/app/scam-radar.css";

export const metadata: Metadata = { title: "Private scam report" };

export default function ScamReportPage() {
  return <ScamReportForm />;
}
