import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CircleHelp,
  Clock3,
  ShieldAlert,
} from "lucide-react";
import { getCalculatorDefinitions } from "@/features/calculators/calculator-service";
import { TerraformBackdrop } from "@/components/visuals/terraform-backdrop";
import { Module3DAccent } from "@/components/visuals/module-3d-accent";
import { TiltCard } from "@/components/motion/micro-interactions";
import { getServerI18n } from "@/lib/i18n/server";
import { CALC_MESSAGES } from "@/lib/i18n/calculator-messages";

export const metadata: Metadata = {
  title: "Financial tools",
  description:
    "Explore transparent, assumption-based educational financial calculators.",
};
const groupKeys = [
  "wealth_goals",
  "ownership_housing",
  "stress_allocation",
  "tax_risk",
] as const;

export default async function ToolsPage() {
  const [tools, { language, extra }] = await Promise.all([
    getCalculatorDefinitions(),
    getServerI18n(),
  ]);
  const tp = extra.toolsPage;
  const calc = CALC_MESSAGES[language] ?? CALC_MESSAGES.en;
  return (
    <div className="calculator-directory">
      <div className="calc-directory-hero" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1.5rem" }}>
        <TerraformBackdrop variant="tools" />
        <div style={{ display: "grid", justifyItems: "start", gap: "10px", flex: "1 1 320px", position: "relative", zIndex: 1 }}>
          <span className="calc-directory-icon">
            <Calculator size={21} />
          </span>
          <p className="calc-eyebrow">{tp.eyebrow}</p>
          <h1 className="terraform-heading">{tp.title}</h1>
          <p style={{ maxWidth: "64ch", margin: 0, color: "var(--text-secondary)", fontSize: "clamp(1rem, 1.15vw, 1.0625rem)", lineHeight: 1.6 }}>
            {tp.description}
          </p>
          <div className="calc-directory-trust">
            <span>
              <Clock3 size={14} /> {tp.serverCalculated}
            </span>
            <span>
              <ShieldAlert size={14} /> {tp.noGuarantees}
            </span>
          </div>
        </div>
        <Module3DAccent variant="tools" />
      </div>
      {groupKeys.map((category) => {
        const label = tp.categories[category];
        const items = tools.filter((tool) => tool.category === category);
        return items.length ? (
          <section className="calc-directory-section" key={category}>
            <div className="calc-section-title">
              <div>
                <p className="calc-eyebrow">{label.toUpperCase()}</p>
                <h2>{label}</h2>
              </div>
            </div>
            <div className="calc-directory-grid">
              {items.map((tool) => (
                <TiltCard key={tool.slug} maxDeg={2}>
                  <Link
                    href={`/tools/${tool.slug}`}
                    className="calc-directory-card"
                  >
                    <span className="calc-card-icon">
                      <Calculator size={19} aria-hidden="true" />
                    </span>
                    <h3>{calc.tools[tool.slug]?.name ?? extra.tabs[`/tools/${tool.slug}`] ?? tool.name}</h3>
                    <p>{calc.tools[tool.slug]?.description ?? tool.description}</p>
                    <span className="calc-directory-link">
                      {tp.openCalculator} <ArrowRight size={15} aria-hidden="true" />
                    </span>
                  </Link>
                </TiltCard>
              ))}
            </div>
          </section>
        ) : null;
      })}
      <aside className="calc-directory-disclaimer">
        <CircleHelp size={17} />
        <p>{tp.disclaimer}</p>
      </aside>
    </div>
  );
}
