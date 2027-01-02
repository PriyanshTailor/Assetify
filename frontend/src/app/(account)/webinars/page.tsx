import type { Metadata } from "next";
import { CommunityAreaPage } from "@/features/community/community-ui";
import "@/app/community.css";

export const metadata: Metadata = { title: "Educational webinars" };

export default function WebinarsPage() {
  return <CommunityAreaPage area="webinars" />;
}
