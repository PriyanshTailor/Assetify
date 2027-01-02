"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, FileLock2, ShieldAlert } from "lucide-react";
import { useState, useTransition } from "react";
import { createDealCheckAction } from "@/features/deal-check/actions";
import type {
  DealAssetClass,
  DealCheckInput,
} from "@/features/deal-check/deal-check-types";

type AttributeDefinition = {
  key: string;
  label: string;
  type: "text" | "number" | "checkbox";
  unit?: string;
  placeholder?: string;
};
const categories: Array<{
  code: DealAssetClass;
  label: string;
  detail: string;
}> = [
  {
    code: "real_estate",
    label: "Real Estate",
    detail: "Area, project disclosures, cost checklist",
  },
  {
    code: "automobiles",
    label: "Automobiles",
    detail: "Vehicle details, history and ownership",
  },
  {
    code: "gold",
    label: "Gold",
    detail: "Purity, weight, hallmark and making charges",
  },
  {
    code: "luxury_goods",
    label: "Luxury Goods",
    detail: "Provenance, authenticity and resale terms",
  },
  {
    code: "stocks",
    label: "Stocks",
    detail: "Product information and source questions",
  },
  {
    code: "mutual_funds",
    label: "Mutual Funds",
    detail: "Fees, scheme documents and risk disclosures",
  },
  {
    code: "cryptocurrency",
    label: "Cryptocurrency",
    detail: "Asset identity, custody and regulatory questions",
  },
];
const attributes: Record<DealAssetClass, AttributeDefinition[]> = {
  real_estate: [
    {
      key: "superBuiltUpSqft",
      label: "Super built-up area",
      type: "number",
      unit: "sq ft",
    },
    { key: "carpetSqft", label: "Carpet area", type: "number", unit: "sq ft" },
    {
      key: "udsSqft",
      label: "Undivided share (optional)",
      type: "number",
      unit: "sq ft",
    },
    {
      key: "reraId",
      label: "RERA registration details (optional)",
      type: "text",
      placeholder: "Enter the supplied registration number",
    },
    { key: "bhk", label: "Bedrooms", type: "number", unit: "BHK" },
    {
      key: "isUnderConstruction",
      label: "Under construction",
      type: "checkbox",
    },
    {
      key: "annualMaintenanceInr",
      label: "Annual maintenance estimate",
      type: "number",
      unit: "INR",
    },
  ],
  automobiles: [
    { key: "make", label: "Make", type: "text" },
    { key: "model", label: "Model", type: "text" },
    { key: "trim", label: "Trim (optional)", type: "text" },
    { key: "year", label: "Manufacture year", type: "number" },
    { key: "fuelType", label: "Fuel type", type: "text" },
    { key: "transmission", label: "Transmission", type: "text" },
    {
      key: "odometerKm",
      label: "Odometer reading",
      type: "number",
      unit: "km",
    },
    { key: "ownersCount", label: "Recorded owners", type: "number" },
    { key: "rtoCode", label: "RTO code (optional)", type: "text" },
    {
      key: "annualKm",
      label: "Estimated annual distance",
      type: "number",
      unit: "km",
    },
  ],
  gold: [
    { key: "purityKarat", label: "Purity", type: "number", unit: "karat" },
    { key: "grossWeightG", label: "Gross weight", type: "number", unit: "g" },
    { key: "netWeightG", label: "Net gold weight", type: "number", unit: "g" },
    {
      key: "makingChargePct",
      label: "Making charges",
      type: "number",
      unit: "%",
    },
    { key: "huidCode", label: "Hallmark / HUID (optional)", type: "text" },
  ],
  luxury_goods: [
    { key: "brand", label: "Brand", type: "text" },
    { key: "modelRef", label: "Model reference", type: "text" },
    { key: "serialNumber", label: "Serial number (optional)", type: "text" },
    {
      key: "hasBoxAndPapers",
      label: "Box and papers supplied",
      type: "checkbox",
    },
    {
      key: "lastServiceYear",
      label: "Last service year (optional)",
      type: "number",
    },
  ],
  stocks: [],
  mutual_funds: [],
  cryptocurrency: [],
};
const costFields: Record<
  DealAssetClass,
  Array<{ key: string; label: string; category: string }>
> = {
  real_estate: [
    { key: "stampDuty", label: "Stamp duty estimate", category: "stamp_duty" },
    {
      key: "registration",
      label: "Registration fee estimate",
      category: "registration",
    },
    {
      key: "maintenance",
      label: "Annual maintenance estimate",
      category: "maintenance",
    },
    { key: "other", label: "Other quoted costs", category: "other" },
  ],
  automobiles: [
    { key: "insurance", label: "Insurance estimate", category: "insurance" },
    {
      key: "maintenance",
      label: "Maintenance estimate",
      category: "maintenance",
    },
    {
      key: "transfer",
      label: "Transfer and inspection costs",
      category: "transfer",
    },
    { key: "other", label: "Other quoted costs", category: "other" },
  ],
  gold: [
    {
      key: "making",
      label: "Making charges (INR)",
      category: "making_charges",
    },
    { key: "tax", label: "Tax / duty as quoted", category: "tax" },
    { key: "other", label: "Other quoted costs", category: "other" },
  ],
  luxury_goods: [
    {
      key: "authentication",
      label: "Authentication / service costs",
      category: "authentication",
    },
    { key: "other", label: "Other quoted costs", category: "other" },
  ],
  stocks: [
    {
      key: "brokerage",
      label: "Brokerage / transaction fees",
      category: "fees",
    },
    { key: "other", label: "Other quoted costs", category: "other" },
  ],
  mutual_funds: [
    { key: "fees", label: "One-time fees as disclosed", category: "fees" },
    { key: "other", label: "Other quoted costs", category: "other" },
  ],
  cryptocurrency: [
    { key: "trading", label: "Trading / platform fees", category: "fees" },
    {
      key: "network",
      label: "Network / withdrawal fees",
      category: "network_fees",
    },
    { key: "other", label: "Other quoted costs", category: "other" },
  ],
};
const checklistLabels: Record<DealAssetClass, string[]> = {
  real_estate: [
    "RERA registration details and project disclosures",
    "Title chain and ownership records reviewed with a qualified professional",
    "Encumbrance and litigation checks requested",
    "Sanctioned building plan and approvals requested",
    "Occupancy or completion certificate requested where applicable",
    "Draft sale agreement reviewed independently",
    "Builder track record and possession timeline independently checked",
    "Current property tax and utility receipts reviewed",
  ],
  automobiles: [
    "Registration certificate and ownership details checked",
    "Authorised service and maintenance records requested",
    "Accident and structural repair history independently checked",
    "Odometer reading corroborated against service records",
    "Insurance, claims and policy transfer details reviewed",
    "Independent physical inspection completed",
    "Loan and hypothecation status checked",
  ],
  gold: [
    "Hallmark and HUID checked through an appropriate source",
    "Purity verified independently",
    "Net and gross weights confirmed at purchase",
    "Itemised invoice and making charges reviewed",
    "Seller identity and return terms checked",
  ],
  luxury_goods: [
    "Authenticity independently checked",
    "Ownership and provenance documents reviewed",
    "Serial number verified with relevant maker or source",
    "Condition and service history inspected",
    "Resale terms and liquidity assumptions checked",
  ],
  stocks: [
    "Issuer and exchange information checked at an official source",
    "Risk disclosures and product characteristics reviewed",
    "All brokerage, custody and other fees confirmed",
    "Price and company information freshness confirmed",
  ],
  mutual_funds: [
    "Scheme information document and key information reviewed",
    "Riskometer and investment objective reviewed",
    "Expense ratio, exit load and transaction costs confirmed",
    "NAV date and source freshness confirmed",
  ],
  cryptocurrency: [
    "Asset identity, network and contract address checked",
    "Custody, wallet and recovery risks understood",
    "Trading, withdrawal and network fees confirmed",
    "Current jurisdiction rules checked through an official source",
    "Price and source date independently confirmed",
  ],
};
const inr = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
const emptyAttr = (assetClass: DealAssetClass) =>
  Object.fromEntries(
    attributes[assetClass].map((item) => [
      item.key,
      item.type === "checkbox" ? false : "",
    ]),
  );

export function DealCheckIntake() {
  const [step, setStep] = useState(0);
  const [assetClass, setAssetClass] = useState<DealAssetClass>("real_estate");
  const [title, setTitle] = useState("");
  const [askingPrice, setAskingPrice] = useState("");
  const [localityText, setLocalityText] = useState("");
  const [conditionAgeBand, setConditionAgeBand] = useState("");
  const [sellerType, setSellerType] = useState("");
  const [attr, setAttr] = useState<Record<string, string | boolean>>(
    emptyAttr("real_estate"),
  );
  const [costs, setCosts] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const selectClass = (next: DealAssetClass) => {
    setAssetClass(next);
    setAttr(emptyAttr(next));
    setCosts({});
    setChecked([]);
    setError("");
  };
  const updateAttr = (key: string, value: string | boolean) =>
    setAttr((previous) => ({ ...previous, [key]: value }));
  const updateCost = (key: string, value: string) =>
    setCosts((previous) => ({ ...previous, [key]: value }));
  const canAdvance = () => {
    if (step === 0 && !assetClass) return "Choose an asset class.";
    if (
      step === 1 &&
      (title.trim().length < 3 ||
        !Number(askingPrice) ||
        Number(askingPrice) <= 0)
    )
      return "Add a deal title and a quoted price greater than zero.";
    return "";
  };
  const submit = () => {
    setError("");
    const assetAttributes: Record<string, string | number | boolean> = {};
    for (const definition of attributes[assetClass]) {
      const value = attr[definition.key];
      if (definition.type === "checkbox")
        assetAttributes[definition.key] = Boolean(value);
      else if (typeof value === "string" && value.trim())
        assetAttributes[definition.key] =
          definition.type === "number" ? Number(value) : value.trim();
    }
    const additionalCosts = costFields[assetClass].flatMap((field) => {
      const value = Number(costs[field.key] ?? 0);
      return value > 0
        ? [{ label: field.label, amountInr: value, category: field.category }]
        : [];
    });
    const input: DealCheckInput = {
      assetClass,
      title: title.trim(),
      askingPriceInr: Number(askingPrice),
      ...(localityText.trim() ? { localityText: localityText.trim() } : {}),
      ...(conditionAgeBand.trim()
        ? { conditionAgeBand: conditionAgeBand.trim() }
        : {}),
      ...(sellerType
        ? { sellerType: sellerType as DealCheckInput["sellerType"] }
        : {}),
      assetAttributes,
      additionalCosts,
      checkedItemKeys: checked,
    };
    startTransition(async () => {
      const response = await createDealCheckAction(input, crypto.randomUUID());
      if (!response.ok) {
        setError(response.message);
        return;
      }
      router.push(`/deal-check/${response.dealId}`);
    });
  };
  const steps = [
    "Asset class",
    "Details & costs",
    "Evidence checklist",
    "Review & save",
  ];
  return (
    <div className="deal-intake">
      <div className="deal-intake-head">
        <Link href="/deal-check" className="deal-back">
          <ArrowLeft size={14} /> Deal Check
        </Link>
        <p className="deal-eyebrow">STRUCTURED DUE DILIGENCE</p>
        <h1>Evaluate an asset deal</h1>
        <p>
          Organise supplied information, identify missing items and prepare
          questions. This review does not verify title, authenticity, market
          value or deal safety.
        </p>
      </div>
      <nav className="deal-step-nav" aria-label="Evaluation steps">
        {steps.map((label, index) => (
          <button
            key={label}
            type="button"
            className={
              step === index ? "is-active" : step > index ? "is-done" : ""
            }
            aria-current={step === index ? "step" : undefined}
            onClick={() => {
              if (index <= step) setStep(index);
            }}
          >
            {index + 1}. {label}
          </button>
        ))}
      </nav>
      {step === 0 && (
        <section className="deal-panel">
          <div className="deal-panel-head">
            <div>
              <p className="deal-eyebrow">STEP 1</p>
              <h2>Select the asset class</h2>
              <p>Checks and document prompts are tailored to the category.</p>
            </div>
          </div>
          <div className="deal-category-grid">
            {categories.map((item) => (
              <button
                key={item.code}
                type="button"
                className={`deal-category-card${assetClass === item.code ? " is-selected" : ""}`}
                aria-pressed={assetClass === item.code}
                onClick={() => selectClass(item.code)}
              >
                <strong>{item.label}</strong>
                <span>{item.detail}</span>
              </button>
            ))}
          </div>
          <div className="deal-step-actions">
            <span />{" "}
            <button
              type="button"
              className="ui-button ui-button-primary"
              onClick={() => setStep(1)}
            >
              Continue <ArrowRight size={15} />
            </button>
          </div>
        </section>
      )}
      {step === 1 && (
        <section className="deal-panel">
          <div className="deal-panel-head">
            <div>
              <p className="deal-eyebrow">
                STEP 2 ·{" "}
                {categories.find((item) => item.code === assetClass)?.label}
              </p>
              <h2>Asset details, quote and costs</h2>
              <p>
                Only enter details needed for this review. Do not add personal
                identifiers or full residential addresses.
              </p>
            </div>
          </div>
          <div className="deal-form-grid">
            <label className="deal-field deal-field-wide">
              <span>Deal title</span>
              <input
                maxLength={120}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="A short label for this assessment"
              />
            </label>
            <label className="deal-field">
              <span>Quoted price (INR)</span>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={askingPrice}
                onChange={(event) => setAskingPrice(event.target.value)}
              />
            </label>
            <label className="deal-field">
              <span>City / locality (optional)</span>
              <input
                maxLength={120}
                value={localityText}
                onChange={(event) => setLocalityText(event.target.value)}
                placeholder="City or broad locality only"
              />
              <small>
                No city benchmark service is connected in this preview.
              </small>
            </label>
            <label className="deal-field">
              <span>Seller type</span>
              <select
                value={sellerType}
                onChange={(event) => setSellerType(event.target.value)}
              >
                <option value="">Not specified</option>
                <option value="individual_owner">Individual owner</option>
                <option value="broker">Broker</option>
                <option value="builder_dealer">Builder / dealer</option>
              </select>
            </label>
            <label className="deal-field">
              <span>Condition / age band</span>
              <input
                maxLength={50}
                value={conditionAgeBand}
                onChange={(event) => setConditionAgeBand(event.target.value)}
                placeholder="Optional summary"
              />
            </label>
            {attributes[assetClass].map((definition) =>
              definition.type === "checkbox" ? (
                <label className="deal-check-field" key={definition.key}>
                  <input
                    type="checkbox"
                    checked={Boolean(attr[definition.key])}
                    onChange={(event) =>
                      updateAttr(definition.key, event.target.checked)
                    }
                  />
                  <span>{definition.label}</span>
                </label>
              ) : (
                <label className="deal-field" key={definition.key}>
                  <span>
                    {definition.label}
                    {definition.unit && <small>{definition.unit}</small>}
                  </span>
                  <input
                    type={definition.type}
                    min={definition.type === "number" ? 0 : undefined}
                    step={definition.type === "number" ? "any" : undefined}
                    value={String(attr[definition.key] ?? "")}
                    onChange={(event) =>
                      updateAttr(definition.key, event.target.value)
                    }
                    placeholder={definition.placeholder}
                  />
                </label>
              ),
            )}
          </div>
          <div className="deal-subhead">
            <h3>Additional quoted costs</h3>
            <p>
              Only the amounts you enter are included. No local rates are looked
              up.
            </p>
          </div>
          <div className="deal-form-grid deal-cost-grid">
            {costFields[assetClass].map((field) => (
              <label className="deal-field" key={field.key}>
                <span>{field.label}</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={costs[field.key] ?? ""}
                  onChange={(event) =>
                    updateCost(field.key, event.target.value)
                  }
                  placeholder="0"
                />
              </label>
            ))}
          </div>
          <div className="deal-step-actions">
            <button
              type="button"
              className="ui-button ui-button-secondary"
              onClick={() => setStep(0)}
            >
              <ArrowLeft size={14} /> Back
            </button>
            <button
              type="button"
              className="ui-button ui-button-primary"
              onClick={() => {
                const issue = canAdvance();
                if (issue) setError(issue);
                else {
                  setError("");
                  setStep(2);
                }
              }}
            >
              Continue <ArrowRight size={15} />
            </button>
          </div>
        </section>
      )}
      {step === 2 && (
        <section className="deal-panel">
          <div className="deal-panel-head">
            <div>
              <p className="deal-eyebrow">STEP 3 · DOCUMENT CHECKLIST</p>
              <h2>Supporting evidence</h2>
              <p>
                Mark whether you have reviewed an item. These are self-reported
                checklist states, not evidence validation.
              </p>
            </div>
          </div>
          <div className="deal-upload-unavailable">
            <FileLock2 size={19} />
            <div>
              <strong>Secure file upload is not connected</strong>
              <p>
                Documents are not selected, uploaded, transmitted or stored
                here. The encrypted vault and private storage service are not
                configured.
              </p>
            </div>
          </div>
          <div className="deal-document-checklist">
            {checklistLabels[assetClass].map((label, index) => {
              const key = Object.keys(checklistLabels).includes(assetClass)
                ? checklistKeys[assetClass][index]
                : `item-${index}`;
              return (
                <label key={key} className="deal-check-field">
                  <input
                    type="checkbox"
                    checked={checked.includes(key)}
                    onChange={(event) =>
                      setChecked((previous) =>
                        event.target.checked
                          ? [...previous, key]
                          : previous.filter((item) => item !== key),
                      )
                    }
                  />
                  <span>{label}</span>
                </label>
              );
            })}
          </div>
          <p className="deal-field-note">
            <ShieldAlert size={15} /> A checked item records only your review
            status. It does not attach a document or confirm the contents.
          </p>
          <div className="deal-step-actions">
            <button
              type="button"
              className="ui-button ui-button-secondary"
              onClick={() => setStep(1)}
            >
              <ArrowLeft size={14} /> Back
            </button>
            <button
              type="button"
              className="ui-button ui-button-primary"
              onClick={() => setStep(3)}
            >
              Review costs <ArrowRight size={15} />
            </button>
          </div>
        </section>
      )}
      {step === 3 && (
        <section className="deal-panel">
          <div className="deal-panel-head">
            <div>
              <p className="deal-eyebrow">STEP 4 · REVIEW & SAVE</p>
              <h2>Review this assessment</h2>
              <p>
                Running the review saves a private low-confidence report with
                missing evidence and seller questions.
              </p>
            </div>
          </div>
          <div className="deal-review-overview">
            <div>
              <span>Asset</span>
              <strong>
                {categories.find((item) => item.code === assetClass)?.label}
              </strong>
            </div>
            <div>
              <span>Deal title</span>
              <strong>{title || "Not entered"}</strong>
            </div>
            <div>
              <span>Quoted price</span>
              <strong>
                {askingPrice ? inr(Number(askingPrice)) : "Not entered"}
              </strong>
            </div>
            <div>
              <span>Location</span>
              <strong>{localityText || "Not supplied"}</strong>
            </div>
            <div>
              <span>Checklist items marked reviewed</span>
              <strong>
                {checked.length} / {checklistLabels[assetClass].length}
              </strong>
            </div>
          </div>
          <div className="deal-review-costs">
            <h3>Cost breakdown</h3>
            <div>
              <span>Quoted price · user-entered</span>
              <strong>{askingPrice ? inr(Number(askingPrice)) : "—"}</strong>
            </div>
            {costFields[assetClass].map(
              (field) =>
                Number(costs[field.key] ?? 0) > 0 && (
                  <div key={field.key}>
                    <span>{field.label} · user-entered</span>
                    <strong>{inr(Number(costs[field.key]))}</strong>
                  </div>
                ),
            )}
            <div className="deal-total-row">
              <span>Estimated all-in total from supplied inputs</span>
              <strong>
                {inr(
                  (Number(askingPrice) || 0) +
                    costFields[assetClass].reduce(
                      (sum, item) => sum + (Number(costs[item.key]) || 0),
                      0,
                    ),
                )}
              </strong>
            </div>
          </div>
          <div className="deal-review-caveat">
            <ShieldAlert size={17} />
            <p>
              No external information is connected. The report will not assign a
              fair-price band or readiness verdict, and will not verify
              ownership, authenticity, product quality, or deal safety.
            </p>
          </div>
          {error && (
            <p className="deal-error" role="alert">
              {error}
            </p>
          )}
          <div className="deal-step-actions">
            <button
              type="button"
              className="ui-button ui-button-secondary"
              onClick={() => setStep(2)}
            >
              <ArrowLeft size={14} /> Back
            </button>
            <button
              type="button"
              className="ui-button ui-button-primary"
              disabled={pending}
              onClick={submit}
            >
              {pending ? (
                "Saving private report…"
              ) : (
                <>
                  Run educational review & save report <ArrowRight size={15} />
                </>
              )}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

const checklistKeys: Record<DealAssetClass, string[]> = {
  real_estate: [
    "rera_registration",
    "title_chain",
    "encumbrance_certificate",
    "approved_plan",
    "occupancy_certificate",
    "sale_agreement",
    "builder_profile",
    "tax_receipts",
  ],
  automobiles: [
    "registration_certificate",
    "service_history",
    "accident_history",
    "odometer",
    "insurance",
    "inspection",
    "loan_hypothecation",
  ],
  gold: ["hallmark", "purity", "weight", "invoice", "seller"],
  luxury_goods: ["authenticity", "provenance", "serial", "condition", "resale"],
  stocks: ["issuer_source", "risk_disclosure", "fees", "source_date"],
  mutual_funds: ["scheme_documents", "risk_disclosure", "fees", "source_date"],
  cryptocurrency: [
    "asset_identity",
    "custody",
    "fees",
    "regulatory",
    "source_date",
  ],
};
