import type { Metadata } from "next";
import { CommunityAreaPage } from "@/features/community/community-ui";
import "@/app/community.css";

export const metadata: Metadata = { title: "Mentor Connect" };

export default function MentorsPage() {
  return <CommunityAreaPage area="mentors" />;
}
