import type { Metadata } from "next";
import { Activity, CircleHelp } from "lucide-react";
import { getSandboxOverview } from "@/features/sandbox/sandbox-service";
import {
  formatInr,
  PortfolioTrend,
  SandboxPageTop,
} from "@/features/sandbox/sandbox-ui";
export const metadata: Metadata = {
  title: "Simulated performance",
  description: "View an illustrative sandbox portfolio path and assumptions.",
};
export default async function SandboxPerformancePage() {
  const data = await getSandboxOverview();
  if (!data)
    return (
      <section className="sandbox-empty">
        <h2>Performance unavailable</h2>
        <p>Sign in to access your sandbox.</p>
      </section>
    );
  return (
    <div className="sandbox-page">
      <SandboxPageTop
        eyebrow="ILLUSTRATIVE HISTORY"
        title="Historical performance"
        detail="Explore a synthetic portfolio path generated for this learning preview."
        active="performance"
      />
      <section className="sandbox-panel">
        <PortfolioTrend data={data} />
        <div className="sandbox-performance-details">
          <div>
            <Activity size={16} />
            <span>Current value</span>
            <strong>{formatInr(data.portfolio.totalPortfolioValueInr)}</strong>
          </div>
          <div>
            <CircleHelp size={16} />
            <span>Unrealised simulated P/L</span>
            <strong>{formatInr(data.portfolio.unrealisedPnlInr)}</strong>
          </div>
        </div>
        <div className="sandbox-caveat-box">
          <strong>About this chart</strong>
          <p>
            The path is generated from a synthetic sample and is not a market
            history, verified valuation, or real return. Sample performance must
            not be used to predict future outcomes.
          </p>
        </div>
      </section>
    </div>
  );
}
