import type { Metadata } from "next";
import { DealCheckIntake } from "@/features/deal-check/deal-check-intake";
export const metadata: Metadata = {
  title: "New deal assessment",
  description:
    "Create a private, evidence-limited purchase due-diligence checklist.",
};
export default function NewDealCheckPage() {
  return <DealCheckIntake />;
}
