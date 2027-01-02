import { FAQContent } from "@/components/public/public-content";
import { publicMetadata } from "@/lib/site-metadata";
export const metadata = publicMetadata(
  "Frequently asked questions",
  "Answers about Assetify learning, simulated practice, pricing and boundaries.",
);
export default function FAQPage() {
  return <FAQContent />;
}
