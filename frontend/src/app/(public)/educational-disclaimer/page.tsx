import { LegalContent } from "@/components/public/public-content";
import { publicMetadata } from "@/lib/site-metadata";
export const metadata = publicMetadata(
  "Educational disclaimer",
  "Understand the educational scope and limitations of Assetify content.",
);
export default function DisclaimerPage() {
  return <LegalContent kind="disclaimer" />;
}
