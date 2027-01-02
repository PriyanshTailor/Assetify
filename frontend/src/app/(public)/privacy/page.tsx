import { LegalContent } from "@/components/public/public-content";
import { publicMetadata } from "@/lib/site-metadata";
export const metadata = publicMetadata(
  "Privacy policy",
  "Privacy principles and information handling considerations for Assetify.",
);
export default function PrivacyPage() {
  return <LegalContent kind="privacy" />;
}
