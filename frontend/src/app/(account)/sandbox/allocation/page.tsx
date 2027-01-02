import type { Metadata } from "next";
import { getSandboxOverview } from "@/features/sandbox/sandbox-service";
import {
  AllocationBars,
  assetClassNames,
  formatInr,
  SandboxPageTop,
} from "@/features/sandbox/sandbox-ui";
export const metadata: Metadata = {
  title: "Asset allocation",
  description:
    "Inspect the asset-class mix in your educational portfolio simulation.",
};
export default async function SandboxAllocationPage() {
  const data = await getSandboxOverview();
  if (!data)
    return (
      <section className="sandbox-empty">
        <h2>Allocation unavailable</h2>
        <p>Sign in to open the sandbox.</p>
      </section>
    );
  return (
    <div className="sandbox-page">
      <SandboxPageTop
        eyebrow="PORTFOLIO STRUCTURE"
        title="Asset allocation"
        detail="See how virtual cash and simulated positions contribute to the current portfolio value."
        active="allocation"
      />
      <div className="sandbox-panel sandbox-allocation-feature">
        <div>
          <p className="sandbox-eyebrow">DIVERSIFICATION LEARNING INDICATOR</p>
          <strong>
            {data.portfolio.diversificationScore}
            <small> / 100</small>
          </strong>
          <p>
            This heuristic reflects the count and concentration of simulated
            asset classes. It is not a suitability or investment score.
          </p>
        </div>
        <AllocationBars data={data} />
      </div>
      <section className="sandbox-panel">
        <div className="sandbox-section-head">
          <div>
            <p className="sandbox-eyebrow">CURRENT WEIGHTS</p>
            <h3>Simulated values by asset class</h3>
          </div>
        </div>
        {data.portfolio.investedValueInr ? (
          <div className="sandbox-allocation-table">
            <div className="sandbox-allocation-table-head">
              <span>Class</span>
              <span>Value</span>
              <span>Portfolio share</span>
            </div>
            {[
              ...data.allocation,
              {
                assetClass: "real_estate" as const,
                valueInr: data.portfolio.availableCashInr,
                pct: data.portfolio.totalPortfolioValueInr
                  ? Math.round(
                      (data.portfolio.availableCashInr /
                        data.portfolio.totalPortfolioValueInr) *
                        1000,
                    ) / 10
                  : 0,
              },
            ]
              .filter((item) => item.valueInr > 0)
              .map((entry, index) => (
                <div key={`${entry.assetClass}-${index}`}>
                  <strong>
                    {index === data.allocation.length
                      ? "Virtual cash"
                      : assetClassNames[entry.assetClass]}
                  </strong>
                  <span>{formatInr(entry.valueInr)}</span>
                  <span>{entry.pct}%</span>
                </div>
              ))}
          </div>
        ) : (
          <p className="sandbox-empty-inline">
            The portfolio currently holds virtual cash only. Allocation shares
            appear after simulated purchases.
          </p>
        )}
      </section>
      <p className="sandbox-caption">
        All percentages use server-computed simulated values and synthetic
        sample prices.
      </p>
    </div>
  );
}
