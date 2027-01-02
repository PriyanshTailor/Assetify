import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Wallet } from "lucide-react";
import { getSandboxOverview } from "@/features/sandbox/sandbox-service";
import {
  formatInr,
  HoldingsTable,
  SandboxPageTop,
  SandboxStats,
} from "@/features/sandbox/sandbox-ui";

export const metadata: Metadata = {
  title: "Virtual portfolio",
  description: "Review your private simulated holdings and virtual cash.",
};
export default async function SandboxPortfolioPage() {
  const data = await getSandboxOverview();
  if (!data)
    return (
      <section className="sandbox-empty">
        <h2>Portfolio unavailable</h2>
        <p>Sign in to access this private sandbox.</p>
      </section>
    );
  return (
    <div className="sandbox-page">
      <SandboxPageTop
        eyebrow="YOUR PRIVATE SIMULATION"
        title="Virtual portfolio"
        detail="Balances and positions are calculated from your simulated transactions and sample prices."
        active="portfolio"
      />
      <SandboxStats data={data} />
      <div className="sandbox-panel sandbox-cash-callout">
        <span className="sandbox-cash-icon">
          <Wallet size={19} />
        </span>
        <div>
          <span>Available virtual cash</span>
          <strong>{formatInr(data.portfolio.availableCashInr)}</strong>
        </div>
        <Link className="ui-button ui-button-primary" href="/sandbox/assets">
          Explore simulated assets <ArrowRight size={15} />
        </Link>
      </div>
      <section className="sandbox-panel">
        <div className="sandbox-section-head">
          <div>
            <p className="sandbox-eyebrow">POSITIONS</p>
            <h3>Asset-level holdings</h3>
          </div>
          <Link href="/sandbox/transactions">
            Transaction history <ArrowRight size={14} />
          </Link>
        </div>
        <HoldingsTable data={data} />
      </section>
      <p className="sandbox-caption">
        Portfolio and transaction data is isolated to the signed-in account.
        This development preview stores records in memory only.
      </p>
    </div>
  );
}
