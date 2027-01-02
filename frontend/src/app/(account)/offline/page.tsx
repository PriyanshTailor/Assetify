import type { Metadata } from "next";
import { OfflineExperience } from "@/features/vernacular/offline-experience";
import "@/app/vernacular.css";

export const metadata: Metadata = { title: "Offline learning" };

export default function OfflinePage() {
  return <OfflineExperience />;
}
