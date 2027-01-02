import type { Metadata } from "next";
import { CertificationCatalogue } from "@/features/certifications/certification-ui";
import "@/app/certifications.css";

export const metadata: Metadata = { title: "Certifications" };

export default function CertificationsPage() {
  return <CertificationCatalogue />;
}
