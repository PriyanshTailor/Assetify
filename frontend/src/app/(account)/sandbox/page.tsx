import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock3, Info } from "lucide-react";
import { getSandboxOverview } from "@/features/sandbox/sandbox-service";
import { TiltCard } from "@/components/motion/micro-interactions";
import {
  AllocationBars,
  AssetCards,
  HoldingsTable,
  PortfolioLinks,
  PortfolioTrend,
  SandboxPageTop,
  SandboxStats,
} from "@/features/sandbox/sandbox-ui";

export const metadata: Metadata = {
  title: "Virtual sandbox",
  description:
    "Practice multi-asset portfolio decisions using simulated assets and virtual cash.",
};

export default async function SandboxPage() {
  const data = await getSandboxOverview();
  if (!data)
    return (
      <section className="sandbox-empty">
        <Info size={22} />
        <h2>Sandbox unavailable</h2>
        <p>Sign in to open your private virtual portfolio.</p>
      </section>
    );
  return (
    <div className="sandbox-page">
      <SandboxPageTop
        eyebrow="PRACTICE STUDIO"
        title="Virtual sandbox"
        detail="Explore asset choices with a private, simulated portfolio and synthetic sample prices."
        active="overview"
      />
      <SandboxStats data={data} />
      <div className="sandbox-overview-grid">
        <TiltCard maxDeg={1.5}>
          <section className="sandbox-panel" style={{ height: "100%" }}>
            <div className="sandbox-section-head">
              <div>
                <p className="sandbox-eyebrow">PORTFOLIO VALUE</p>
                <h3>Your simulated journey</h3>
              </div>
              <Link href="/sandbox/performance">
                View performance <ArrowRight size={14} />
              </Link>
            </div>
            <PortfolioTrend data={data} />
          </section>
        </TiltCard>
        <TiltCard maxDeg={1.5}>
          <section className="sandbox-panel" style={{ height: "100%" }}>
            <div className="sandbox-section-head">
              <div>
                <p className="sandbox-eyebrow">ALLOCATION</p>
                <h3>Where virtual value sits</h3>
              </div>
              <Link href="/sandbox/allocation">
                Details <ArrowRight size={14} />
              </Link>
            </div>
            <AllocationBars data={data} />
            <div className="sandbox-score-card">
              <span>Diversification learning indicator</span>
              <strong>
                {data.portfolio.diversificationScore}
                <small> / 100</small>
              </strong>
              <p>Educational heuristic based on simulated concentration.</p>
            </div>
          </section>
        </TiltCard>
      </div>
      <section className="sandbox-panel">
        <div className="sandbox-section-head">
          <div>
            <p className="sandbox-eyebrow">CURRENT POSITIONS</p>
            <h3>Virtual holdings</h3>
          </div>
          <Link href="/sandbox/portfolio">
            Portfolio view <ArrowRight size={14} />
          </Link>
        </div>
        <HoldingsTable data={data} />
      </section>
      <section className="sandbox-panel">
        <div className="sandbox-section-head">
          <div>
            <p className="sandbox-eyebrow">EXPLORE</p>
            <h3>Seven asset classes</h3>
          </div>
          <Link href="/sandbox/assets">
            Open marketplace <ArrowRight size={14} />
          </Link>
        </div>
        <AssetCards assets={data.assets.slice(0, 4)} />
      </section>
      <PortfolioLinks />
      <div className="sandbox-freshness">
        <Clock3 size={15} />
        <span>
          Sample price timestamp:{" "}
          {new Date(data.assets[0]?.updatedAt ?? data.portfolio.updatedAt).toLocaleString()} ·
          All displayed prices are synthetic.
        </span>
      </div>
    </div>
  );
}
