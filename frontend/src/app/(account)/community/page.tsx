import type { Metadata } from "next";
import { CommunityAreaPage } from "@/features/community/community-ui";
import "@/app/community.css";

export const metadata: Metadata = { title: "Community discussions" };

export default function CommunityPage() {
  return <CommunityAreaPage area="community" />;
}
