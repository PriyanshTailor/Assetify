import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { notFound } from "next/navigation";
import {
  getSandboxAsset,
  getSandboxOverview,
} from "@/features/sandbox/sandbox-service";
import { formatInr, SandboxProvenance } from "@/features/sandbox/sandbox-ui";
import { SandboxTradeForm } from "@/features/sandbox/sandbox-controls";
import type { SandboxSide } from "@/features/sandbox/sandbox-types";

type Props = {
  params: Promise<{ symbol: string }>;
  searchParams: Promise<{ side?: string }>;
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { symbol } = await params;
  const item = await getSandboxAsset(symbol);
  return {
    title: item ? `${item.asset.name} simulation` : "Trade simulation",
    description: "Review a server-calculated virtual transaction quote.",
  };
}
export default async function SandboxTradePage({
  params,
  searchParams,
}: Props) {
  const [{ symbol }, query] = await Promise.all([params, searchParams]);
  const data = await getSandboxAsset(symbol);
  if (!data) notFound();
  const overview = await getSandboxOverview();
  if (!overview)
    return (
      <section className="sandbox-empty">
        <h2>Simulation unavailable</h2>
        <p>Your virtual portfolio could not be loaded.</p>
      </section>
    );
  const side: SandboxSide = query.side === "sell" ? "sell" : "buy";
  const holding = overview.portfolio.holdings.find(
    (item) => item.symbol === data.asset.symbol,
  );
  return (
    <div className="sandbox-page">
      <SandboxProvenance />
      <Link
        href={`/sandbox/assets/${data.asset.symbol}`}
        className="sandbox-back-link"
      >
        <ArrowLeft size={14} /> {data.asset.name}
      </Link>
      <div className="sandbox-trade-layout">
        <section className="sandbox-panel sandbox-trade-intro">
          <p className="sandbox-eyebrow">VIRTUAL TRANSACTION</p>
          <h2>{side === "buy" ? "Buy simulation" : "Sell simulation"}</h2>
          <p>
            Review sample prices and fees before making a simulated portfolio
            change. No money or market order is involved.
          </p>
          <dl>
            <div>
              <dt>Asset</dt>
              <dd>
                {data.asset.name} <small>{data.asset.symbol}</small>
              </dd>
            </div>
            <div>
              <dt>Synthetic unit price</dt>
              <dd>{formatInr(data.asset.currentSimPriceInr)}</dd>
            </div>
            <div>
              <dt>Fee assumption</dt>
              <dd>{(data.asset.feeRatePct * 100).toFixed(2)}%</dd>
            </div>
            <div>
              <dt>Virtual cash available</dt>
              <dd>{formatInr(overview.portfolio.availableCashInr)}</dd>
            </div>
          </dl>
          <p className="sandbox-small">
            <Info size={14} /> Final transaction amounts are recalculated and
            validated by the server at submission.
          </p>
        </section>
        <SandboxTradeForm
          asset={data.asset}
          side={side}
          heldUnits={holding?.units ?? 0}
        />
      </div>
    </div>
  );
}
