import type { Metadata } from "next";
import { CertificationTrackUnavailable } from "@/features/certifications/certification-ui";
import "@/app/certifications.css";

export const metadata: Metadata = { title: "Certification details" };

export default async function CertificationTrackPage({ params }: { params: Promise<{ trackCode: string }> }) {
  const { trackCode } = await params;
  return <CertificationTrackUnavailable trackCode={trackCode} />;
}
