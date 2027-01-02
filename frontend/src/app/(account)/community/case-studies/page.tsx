import type { Metadata } from "next";
import { CommunityAreaPage } from "@/features/community/community-ui";
import "@/app/community.css";

export const metadata: Metadata = { title: "Peer case studies" };

export default function CaseStudiesPage() {
  return <CommunityAreaPage area="case-studies" />;
}
