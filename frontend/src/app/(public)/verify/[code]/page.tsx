import type { Metadata } from "next";
import { PublicCredentialVerification } from "@/features/certifications/certification-ui";
import "@/app/certifications.css";

export const metadata: Metadata = { title: "Verify an ASSETIFY credential" };

export default async function VerifyCredentialPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <PublicCredentialVerification code={code} />;
}
