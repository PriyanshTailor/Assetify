import type { Metadata } from "next";
import { MentorDetailUnavailable } from "@/features/community/community-ui";
import "@/app/community.css";

export const metadata: Metadata = { title: "Mentor profile" };

export default async function MentorPage({ params }: { params: Promise<{ mentorId: string }> }) {
  const { mentorId } = await params;
  return <MentorDetailUnavailable mentorId={mentorId} />;
}
