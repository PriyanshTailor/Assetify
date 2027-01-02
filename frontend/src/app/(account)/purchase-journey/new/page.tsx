import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { NewJourneyForm } from "@/features/purchase-journey/purchase-forms";
import "@/app/purchase-journey.css";

export const metadata = { title: "Create a purchase journey" };

export default function NewPurchaseJourneyPage() {
  return <div className="purchase-page purchase-narrow"><Link className="purchase-back" href="/purchase-journey"><ArrowLeft size={16} /> All journeys</Link><div className="purchase-eyebrow">Start with the essentials</div><h1>Create a journey</h1><p className="purchase-lead">A clear plan can make a complex purchase easier to think through.</p><section className="purchase-panel"><NewJourneyForm /></section></div>;
}
