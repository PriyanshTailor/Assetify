import type { Metadata } from "next";
import { CommunityAreaPage } from "@/features/community/community-ui";
import "@/app/community.css";

export const metadata: Metadata = { title: "Mentor booking history" };

export default function MentorBookingsPage() {
  return <CommunityAreaPage area="mentor-bookings" />;
}
