import type { Metadata } from "next";
import { WebinarDetailUnavailable } from "@/features/community/community-ui";
import "@/app/community.css";

export const metadata: Metadata = { title: "Webinar details" };

export default async function WebinarPage({ params }: { params: Promise<{ webinarId: string }> }) {
  const { webinarId } = await params;
  return <WebinarDetailUnavailable webinarId={webinarId} />;
}
