import type { Metadata } from "next";
import { ScamDetail } from "@/features/scam-radar/scam-ui";
import "@/app/scam-radar.css";

export const metadata: Metadata = { title: "Scam awareness topic" };

export default async function ScamTopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ScamDetail slug={slug} />;
}
