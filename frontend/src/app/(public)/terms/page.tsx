import { LegalContent } from "@/components/public/public-content";
import { publicMetadata } from "@/lib/site-metadata";
export const metadata = publicMetadata(
  "Terms of service",
  "Product scope and educational use terms for Assetify.",
);
export default function TermsPage() {
  return <LegalContent kind="terms" />;
}
