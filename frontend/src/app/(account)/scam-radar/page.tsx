import type { Metadata } from "next";
import { ScamLibrary } from "@/features/scam-radar/scam-ui";
import "@/app/scam-radar.css";

export const metadata: Metadata = { title: "Scam Radar" };

export default function ScamRadarPage() {
  return <ScamLibrary />;
}
