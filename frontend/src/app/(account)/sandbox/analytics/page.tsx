import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChartNoAxesCombined, CircleHelp } from "lucide-react";
import { getSandboxOverview } from "@/features/sandbox/sandbox-service";
import {
  AllocationBars,
  formatInr,
  PortfolioTrend,
  SandboxPageTop,
} from "@/features/sandbox/sandbox-ui";
export const metadata: Metadata = {
  title: "Portfolio analytics",
  description: "Review synthetic portfolio analytics and learning indicators.",
};
export default async function SandboxAnalyticsPage() {
  const data = await getSandboxOverview();
  if (!data)
    return (
      <section className="sandbox-empty">
        <h2>Analytics unavailable</h2>
        <p>Sign in to see your sandbox.</p>
      </section>
    );
  return (
    <div className="sandbox-page">
      <SandboxPageTop
        eyebrow="SIMULATED PORTFOLIO"
        title="Portfolio analytics"
        detail="Explore synthetic value paths and educational concentration measures."
        active="analytics"
      />
      <div className="sandbox-overview-grid">
        <section className="sandbox-panel">
          <div className="sandbox-section-head">
            <div>
              <p className="sandbox-eyebrow">VALUE PATH</p>
              <h3>Historical-style preview</h3>
            </div>
            <ChartNoAxesCombined size={19} />
          </div>
          <PortfolioTrend data={data} />
        </section>
        <section className="sandbox-panel">
          <div className="sandbox-section-head">
            <div>
              <p className="sandbox-eyebrow">ALLOCATION</p>
              <h3>Current simulated mix</h3>
            </div>
            <Link href="/sandbox/allocation">
              Details <ArrowRight size={14} />
            </Link>
          </div>
          <AllocationBars data={data} />
          <div className="sandbox-score-card">
            <span>Calculated diversification indicator</span>
            <strong>{data.portfolio.diversificationScore} / 100</strong>
            <p>Simple educational heuristic from current simulated exposure.</p>
          </div>
        </section>
      </div>
      <section className="sandbox-panel">
        <div className="sandbox-section-head">
          <div>
            <p className="sandbox-eyebrow">SIMULATED RETURN</p>
            <h3>Unrealised scenario difference</h3>
          </div>
          <CircleHelp size={18} />
        </div>
        <div className="sandbox-analytics-kpis">
          <div>
            <span>Unrealised simulated P/L</span>
            <strong>{formatInr(data.portfolio.unrealisedPnlInr)}</strong>
            <small>Current sample price less simulated average cost.</small>
          </div>
          <div>
            <span>Sample fees accumulated</span>
            <strong>{formatInr(data.portfolio.totalFeesInr)}</strong>
            <small>Fee assumptions applied by virtual transactions.</small>
          </div>
        </div>
        <p className="sandbox-caption">
          These are simulated estimates. No figure represents real return,
          actual portfolio performance, tax treatment, or a recommendation.
        </p>
      </section>
    </div>
  );
}
