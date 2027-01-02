import type { Metadata } from "next";
import { CredentialPassportUnavailable } from "@/features/certifications/certification-ui";
import "@/app/certifications.css";

export const metadata: Metadata = { title: "Credential passport" };

export default function CredentialPassportPage() {
  return <CredentialPassportUnavailable />;
}
