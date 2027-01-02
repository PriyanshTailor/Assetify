import { PricingContent } from "@/components/public/public-content";
import { publicMetadata } from "@/lib/site-metadata";
export const metadata = publicMetadata(
  "Pricing and plans",
  "Compare the Explorer, Intelligence Pro and Family & Co-Buyer plan structure.",
);
export default function PricingPage() {
  return <PricingContent />;
}
