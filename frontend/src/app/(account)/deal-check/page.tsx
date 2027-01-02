import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ClipboardCheck,
  CircleAlert,
  Plus,
  ShieldAlert,
} from "lucide-react";
import { getDevelopmentDealChecks } from "@/features/deal-check/deal-check-service";
import { TerraformBackdrop } from "@/components/visuals/terraform-backdrop";

export const metadata: Metadata = {
  title: "Deal Check",
  description:
    "Organise due diligence and identify unanswered questions for an asset purchase.",
};
const labels: Record<string, string> = {
  real_estate: "Real Estate",
  automobiles: "Automobiles",
  gold: "Gold",
  luxury_goods: "Luxury Goods",
  stocks: "Stocks",
  mutual_funds: "Mutual Funds",
  cryptocurrency: "Cryptocurrency",
};
const inr = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

export default async function DealCheckPage() {
  const reports = await getDevelopmentDealChecks();
  if (!reports)
    return (
      <section className="deal-empty">
        <ShieldAlert size={22} />
        <h2>Deal checks unavailable</h2>
        <p>Sign in to view your private assessments.</p>
      </section>
    );
  return (
    <div className="deal-home">
      <header className="deal-home-hero">
        <TerraformBackdrop variant="deal-check" />
        <span className="deal-home-icon">
          <ClipboardCheck size={21} />
        </span>
        <p className="deal-eyebrow">PURCHASE DUE DILIGENCE</p>
        <h1 className="terraform-heading">Deal Check Copilot</h1>
        <p>
          Organise the information you have, surface unanswered questions and
          make a next-step checklist. ASSETIFY does not verify legal ownership,
          authenticate goods or guarantee a deal is safe.
        </p>
        <Link href="/deal-check/new" className="ui-button ui-button-primary">
          <Plus size={16} /> Start an assessment
        </Link>
      </header>
      <div className="deal-home-notice">
        <CircleAlert size={16} />
        <span>
          Development preview only · no external registry, market, product,
          vehicle-history or regulatory sources are connected.
        </span>
      </div>
      <section className="deal-home-list">
        <div className="deal-home-section-head">
          <div>
            <p className="deal-eyebrow">PRIVATE REPORTS</p>
            <h3>Your assessments</h3>
          </div>
          <span>{reports.length} saved</span>
        </div>
        {reports.length ? (
          <div className="deal-report-list">
            {reports.map((report) => (
              <Link
                href={`/deal-check/${report.id}`}
                className="deal-report-list-card"
                key={report.id}
              >
                <div>
                  <span className="deal-asset-chip">
                    {labels[report.assetClass] ?? report.assetClass}
                  </span>
                  <h4>{report.title}</h4>
                  <p>
                    {new Date(report.createdAt).toLocaleDateString()} · Quoted{" "}
                    {inr(report.askingPriceInr)}
                  </p>
                </div>
                <div className="deal-list-status">
                  <span className="deal-status-pill">Low confidence</span>
                  <ArrowRight size={16} />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="deal-empty">
            <span className="deal-home-icon">
              <ClipboardCheck size={20} />
            </span>
            <h3>No saved assessments</h3>
            <p>
              Start with a category, quote and the information available to you.
            </p>
            <Link href="/deal-check/new">
              Create your first deal check <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </section>
      <p className="deal-dev-footnote">
        Reports are private to the signed-in development session and are stored
        in memory. Production persistence and secure document storage are not
        connected.
      </p>
    </div>
  );
}
