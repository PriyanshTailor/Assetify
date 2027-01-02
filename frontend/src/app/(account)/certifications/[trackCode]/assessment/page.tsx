import type { Metadata } from "next";
import { AssessmentUnavailable } from "@/features/certifications/certification-ui";
import "@/app/certifications.css";

export const metadata: Metadata = { title: "Certification assessment" };

export default async function CertificationAssessmentPage({ params }: { params: Promise<{ trackCode: string }> }) {
  const { trackCode } = await params;
  return <AssessmentUnavailable trackCode={trackCode} />;
}
