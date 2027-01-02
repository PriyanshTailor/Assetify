import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeInfo,
  CircleAlert,
  FileQuestion,
  MapPin,
  ShieldAlert,
} from "lucide-react";
import { getDevelopmentDealCheck } from "@/features/deal-check/deal-check-service";
import type { DealCheckRecord } from "@/features/deal-check/deal-check-types";

type Props = { params: Promise<{ dealId: string }> };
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
    maximumFractionDigits: 2,
  }).format(value);
function attributeLabel(key: string) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replaceAll("_", " ")
    .replace(/^./, (letter) => letter.toUpperCase());
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { dealId } = await params;
  const report = await getDevelopmentDealCheck(dealId);
  return {
    title: report?.title ?? "Deal assessment report",
    description:
      "A private due-diligence checklist and evidence-limited report.",
  };
}

function ReportState({ report }: { report: DealCheckRecord }) {
  const checked = report.checklistItems.filter((item) => item.isChecked).length;
  const total = report.checklistItems.length;
  const realEstatePriceSqft =
    report.assetClass === "real_estate" &&
    typeof report.assetAttributes.carpetSqft === "number" &&
    report.assetAttributes.carpetSqft > 0
      ? report.askingPriceInr / report.assetAttributes.carpetSqft
      : undefined;
  const allAttributes = Object.entries(report.assetAttributes);
  const supplied = [
    { label: "Quoted price", value: inr(report.askingPriceInr) },
    ...(report.localityText
      ? [{ label: "Location supplied", value: report.localityText }]
      : []),
    ...allAttributes.map(([key, value]) => ({
      label: attributeLabel(key),
      value:
        typeof value === "boolean" ? (value ? "Yes" : "No") : String(value),
    })),
  ];
  const unverified =
    report.assetClass === "real_estate"
      ? [
          "RERA registration details, title, encumbrances, approved plans and occupancy",
          "Builder information and possession timeline",
          "City-level stamp duty, registration fees and comparable market price",
        ]
      : report.assetClass === "automobiles"
        ? [
            "Ownership chain, accident history, odometer record and service history",
            "Insurance claims, maintenance condition and transfer status",
            "Local vehicle valuation and depreciation assumptions",
          ]
        : report.assetClass === "gold"
          ? [
              "Purity, hallmark/HUID and net weight",
              "Making-charge calculation, invoice and resale deductions",
            ]
          : report.assetClass === "luxury_goods"
            ? [
                "Authenticity, provenance, serial number and condition",
                "Resale liquidity, service history and seller representations",
              ]
            : [
                "Issuer/product identity and current product documents",
                "Fees, risk disclosures, source freshness and applicable regulatory rules",
              ];
  return (
    <div className="deal-report-page">
      <Link href="/deal-check" className="deal-back">
        <ArrowLeft size={14} /> All deal assessments
      </Link>
      <div className="deal-report-header">
        <div>
          <p className="deal-eyebrow">
            PRIVATE EDUCATIONAL REVIEW · {labels[report.assetClass]}
          </p>
          <h1>{report.title}</h1>
          <p>
            Created {new Date(report.createdAt).toLocaleString()}
            {report.localityText ? ` · ${report.localityText}` : ""}
          </p>
        </div>
        <span className="deal-confidence-pill">
          <BadgeInfo size={15} /> Confidence {report.confidenceScore ?? 0}% ·
          low confidence
        </span>
      </div>
      <div className="deal-report-warning">
        <ShieldAlert size={18} />
        <div>
          <strong>
            This report does not verify ownership or prove a deal is safe.
          </strong>
          <p>
            It organises user-supplied details and prompts. ASSETIFY did not
            contact a registry, seller, issuer, market provider, vehicle-history
            service or regulator.
          </p>
        </div>
      </div>
      <section className="deal-report-summary">
        <article>
          <span>Quoted price</span>
          <strong>{inr(report.askingPriceInr)}</strong>
        </article>
        <article>
          <span>All-in cost from supplied inputs</span>
          <strong>{inr(report.allInCostInr ?? report.askingPriceInr)}</strong>
        </article>
        <article>
          <span>Readiness verdict</span>
          <strong>Not provided</strong>
          <small>No automatic approval or safety score</small>
        </article>
        {realEstatePriceSqft !== undefined && (
          <article>
            <span>Quoted price / carpet sq ft</span>
            <strong>{inr(realEstatePriceSqft)}</strong>
            <small>
              Arithmetic from your entered price and area; no benchmark source.
            </small>
          </article>
        )}
      </section>
      <div className="deal-report-columns">
        <section className="deal-report-panel">
          <div className="deal-report-panel-title">
            <div>
              <p className="deal-eyebrow">INPUTS</p>
              <h2>Deal overview</h2>
            </div>
          </div>
          <dl className="deal-overview-list">
            {supplied.map((item) => (
              <div key={`${item.label}-${item.value}`}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="deal-report-panel">
          <div className="deal-report-panel-title">
            <div>
              <p className="deal-eyebrow">USER-ENTERED COSTS</p>
              <h2>Cost breakdown</h2>
            </div>
          </div>
          <div className="deal-cost-list">
            {report.costBreakdown.map((item, index) => (
              <div key={`${item.category}-${index}`}>
                <span>
                  {item.label}
                  <small>{item.category?.replaceAll("_", " ")}</small>
                </span>
                <strong>{inr(item.amountInr)}</strong>
              </div>
            ))}
            <div className="deal-cost-total">
              <span>Estimated total from supplied inputs</span>
              <strong>
                {inr(report.allInCostInr ?? report.askingPriceInr)}
              </strong>
            </div>
          </div>
          <p className="deal-report-muted">
            No fee, tax or stamp-duty rates were looked up or inferred.
          </p>
        </section>
      </div>
      <div className="deal-report-columns">
        <section className="deal-report-panel">
          <div className="deal-report-panel-title">
            <div>
              <p className="deal-eyebrow">EVIDENCE STATUS</p>
              <h2>Verified information</h2>
            </div>
          </div>
          <div className="deal-no-data">
            <BadgeInfo size={17} />
            <p>
              No information was independently verified in this preview. Details
              above are user-entered only.
            </p>
          </div>
        </section>
        <section className="deal-report-panel">
          <div className="deal-report-panel-title">
            <div>
              <p className="deal-eyebrow">NEEDS CONFIRMATION</p>
              <h2>Unverified information</h2>
            </div>
          </div>
          <ul className="deal-report-bullets">
            {unverified.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>
      <section className="deal-report-panel">
        <div className="deal-report-panel-title">
          <div>
            <p className="deal-eyebrow">REVIEW PROMPTS</p>
            <h2>Potential red flags</h2>
          </div>
        </div>
        <div className="deal-flag-list">
          {report.redFlags.map((flag, index) => (
            <article
              className={`deal-flag deal-flag-${flag.severity}`}
              key={`${flag.title}-${index}`}
            >
              <span className="deal-flag-icon">
                <CircleAlert size={16} />
              </span>
              <div>
                <strong>{flag.title}</strong>
                <p>{flag.detail}</p>
                <small>
                  Source: user-entered details and development checks ·
                  Captured: {new Date(report.createdAt).toLocaleDateString()} ·
                  Confidence in external facts: none; not independently
                  verified.
                </small>
              </div>
            </article>
          ))}
        </div>
      </section>
      <div className="deal-report-columns">
        <section className="deal-report-panel">
          <div className="deal-report-panel-title">
            <div>
              <p className="deal-eyebrow">MISSING INFORMATION</p>
              <h2>Document checklist</h2>
            </div>
            <span className="deal-check-count">
              {checked} / {total} self-marked
            </span>
          </div>
          <div className="deal-report-checklist">
            {report.checklistItems.map((item) => (
              <div
                className={item.isChecked ? "is-checked" : ""}
                key={item.key}
              >
                <span aria-hidden="true">{item.isChecked ? "✓" : "○"}</span>
                <p>{item.label}</p>
                <small>
                  {item.isChecked
                    ? "Marked reviewed by you"
                    : "Not marked reviewed"}
                </small>
              </div>
            ))}
          </div>
          <p className="deal-report-muted">
            No files are attached. A checked item is a self-report and is not
            evidence that a document was uploaded or validated.
          </p>
        </section>
        <section className="deal-report-panel">
          <div className="deal-report-panel-title">
            <div>
              <p className="deal-eyebrow">ASK THE SELLER / PROVIDER</p>
              <h2>Next-step questions</h2>
            </div>
          </div>
          <ol className="deal-question-list">
            {report.sellerQuestions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ol>
        </section>
      </div>
      <section className="deal-report-panel">
        <div className="deal-report-panel-title">
          <div>
            <p className="deal-eyebrow">SOURCE CITATIONS & FRESHNESS</p>
            <h2>Evidence sources</h2>
          </div>
          <MapPin size={17} />
        </div>
        <div className="deal-source-card">
          <strong>User-entered deal information</strong>
          <span>Captured {new Date(report.createdAt).toLocaleString()}</span>
          <span>Effective date: not applicable to user input</span>
          <span>Confidence: unverified · no external source URL</span>
        </div>
        <div className="deal-source-card is-unavailable">
          <FileQuestion size={16} />
          <div>
            <strong>External sources unavailable</strong>
            <span>
              City metrics, local insights, market data, official registries and
              regulatory rule versions are not connected. No official citation
              or effective date can be supplied.
            </span>
          </div>
        </div>
        <p className="deal-report-muted">
          MongoDB v2 report status: {report.status.replaceAll("_", " ")} · saved
          in the development adapter. Source snapshot period:{" "}
          {report.benchmarkPeriod}
        </p>
      </section>
      <div className="deal-report-footer-actions">
        <Link href="/deal-check/new" className="ui-button ui-button-secondary">
          Create another assessment
        </Link>
        <Link href="/deal-check" className="ui-button ui-button-primary">
          Back to saved reports <ArrowLeft size={14} />
        </Link>
      </div>
    </div>
  );
}

export default async function DealCheckReportPage({ params }: Props) {
  const { dealId } = await params;
  const report = await getDevelopmentDealCheck(dealId);
  if (!report) notFound();
  return <ReportState report={report} />;
}
