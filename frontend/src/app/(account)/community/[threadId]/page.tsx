import type { Metadata } from "next";
import { CommunityThreadUnavailable } from "@/features/community/community-ui";
import "@/app/community.css";

export const metadata: Metadata = { title: "Community discussion" };

export default async function CommunityThreadPage({ params }: { params: Promise<{ threadId: string }> }) {
  const { threadId } = await params;
  return <CommunityThreadUnavailable threadId={threadId} />;
}
