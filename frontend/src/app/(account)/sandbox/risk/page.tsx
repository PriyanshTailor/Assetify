import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldAlert } from "lucide-react";
import { getSandboxOverview } from "@/features/sandbox/sandbox-service";
import { assetClassNames, SandboxPageTop } from "@/features/sandbox/sandbox-ui";
export const metadata: Metadata = {
  title: "Risk analysis",
  description:
    "Review concentration and educational risk prompts for your sandbox.",
};
export default async function SandboxRiskPage() {
  const data = await getSandboxOverview();
  if (!data)
    return (
      <section className="sandbox-empty">
        <h2>Risk analysis unavailable</h2>
        <p>Sign in to open the sandbox.</p>
      </section>
    );
  return (
    <div className="sandbox-page">
      <SandboxPageTop
        eyebrow="LEARNING PROMPTS"
        title="Risk analysis"
        detail="Review concentration, liquidity assumptions and sample price limitations in your virtual portfolio."
        active="risk"
      />
      <div className="sandbox-overview-grid">
        <section className="sandbox-panel sandbox-risk-score">
          <span className="sandbox-risk-icon">
            <ShieldAlert size={20} />
          </span>
          <p className="sandbox-eyebrow">CONCENTRATION SNAPSHOT</p>
          <strong>{data.risk.concentrationPct}%</strong>
          <p>Largest simulated asset-class share of total portfolio value.</p>
          <div className="sandbox-meter">
            <span
              style={{ width: `${Math.min(100, data.risk.concentrationPct)}%` }}
            />
          </div>
        </section>
        <section className="sandbox-panel">
          <p className="sandbox-eyebrow">DIVERSIFICATION INDICATOR</p>
          <h3>{data.risk.diversificationScore} / 100</h3>
          <p>
            A simple learning heuristic based on the number and concentration of
            asset classes.
          </p>
          <Link className="sandbox-card-link" href="/sandbox/allocation">
            Review allocation <ArrowRight size={14} />
          </Link>
        </section>
      </div>
      <section className="sandbox-panel">
        <div className="sandbox-section-head">
          <div>
            <p className="sandbox-eyebrow">REFLECTION PROMPTS</p>
            <h3>What to consider</h3>
          </div>
        </div>
        <ul className="sandbox-risk-prompt-list">
          {data.risk.notes.map((note) => (
            <li key={note}>
              <span>
                <ShieldAlert size={15} />
              </span>
              {note}
            </li>
          ))}
        </ul>
      </section>
      {data.portfolio.holdings.length > 0 && (
        <section className="sandbox-panel">
          <div className="sandbox-section-head">
            <div>
              <p className="sandbox-eyebrow">POSITION CONTEXT</p>
              <h3>Sample asset risk notes</h3>
            </div>
          </div>
          <div className="sandbox-risk-assets">
            {data.portfolio.holdings.map((holding) => {
              const asset = data.assets.find(
                (item) => item.symbol === holding.symbol,
              );
              return (
                <article key={holding.symbol}>
                  <strong>{holding.assetName}</strong>
                  <span>
                    {assetClassNames[holding.assetClass]} ·{" "}
                    {asset?.liquidityLevel.replaceAll("_", " ")} sample
                    liquidity
                  </span>
                  <ul>
                    {asset?.riskNotes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>
      )}
      <p className="sandbox-caption">
        This screen is educational. It does not assess your personal
        circumstances or make an investment recommendation.
      </p>
    </div>
  );
}
