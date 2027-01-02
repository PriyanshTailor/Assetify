import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CircleAlert, ShieldCheck } from "lucide-react";
import { notFound } from "next/navigation";
import { getSandboxAsset } from "@/features/sandbox/sandbox-service";
import {
  assetClassNames,
  formatInr,
  SandboxProvenance,
} from "@/features/sandbox/sandbox-ui";

type Props = { params: Promise<{ symbol: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { symbol } = await params;
  const data = await getSandboxAsset(symbol);
  return {
    title: data?.asset.name ?? "Simulated asset",
    description: data
      ? `Educational sandbox profile for ${data.asset.name}.`
      : "Simulated asset profile.",
  };
}
export default async function SandboxAssetPage({ params }: Props) {
  const { symbol } = await params;
  const data = await getSandboxAsset(symbol);
  if (!data) notFound();
  const { asset, holding } = data;
  const change =
    ((asset.currentSimPriceInr - asset.previousSimPriceInr) /
      asset.previousSimPriceInr) *
    100;
  return (
    <div className="sandbox-page">
      <SandboxProvenance />
      <Link href="/sandbox/assets" className="sandbox-back-link">
        <ArrowLeft size={14} /> Asset marketplace
      </Link>
      <div className="sandbox-detail-grid">
        <article
          className={`sandbox-panel sandbox-asset-detail asset-${asset.assetClass}`}
        >
          <span className="sandbox-asset-class">
            {assetClassNames[asset.assetClass]}
          </span>
          <p className="sandbox-eyebrow">{asset.symbol} · SIMULATION PROFILE</p>
          <h2>{asset.name}</h2>
          <p className="sandbox-asset-detail-price">
            {formatInr(asset.currentSimPriceInr)}{" "}
            <span className={change >= 0 ? "is-up" : "is-down"}>
              {change >= 0 ? "+" : ""}
              {change.toFixed(2)}% sample move
            </span>
          </p>
          <p className="sandbox-price-label">
            <CircleAlert size={14} />
            {asset.priceLabel} · updated{" "}
            {new Date(asset.updatedAt).toLocaleString()}
          </p>
          <div className="sandbox-asset-facts">
            <div>
              <span>Pricing mode</span>
              <strong>{asset.pricingMode.replaceAll("_", " ")}</strong>
            </div>
            <div>
              <span>Liquidity scenario</span>
              <strong>{asset.liquidityLevel.replaceAll("_", " ")}</strong>
            </div>
            <div>
              <span>Estimated sample fee</span>
              <strong>{(asset.feeRatePct * 100).toFixed(2)}%</strong>
            </div>
            <div>
              <span>1-year sample return</span>
              <strong>
                {asset.return1yPct}% <small>illustrative only</small>
              </strong>
            </div>
          </div>
          <section className="sandbox-risk-notes">
            <h3>
              <ShieldCheck size={16} /> Learning notes
            </h3>
            <ul>
              {asset.riskNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </section>
          <div className="sandbox-detail-cta">
            <Link
              href={`/sandbox/trade/${asset.symbol}?side=buy`}
              className="ui-button ui-button-primary"
            >
              Buy simulation <ArrowRight size={15} />
            </Link>
            <Link
              href={`/sandbox/trade/${asset.symbol}?side=sell`}
              className="ui-button ui-button-secondary"
            >
              Sell simulation
            </Link>
          </div>
          {holding && (
            <p className="sandbox-current-holding">
              Your virtual holding: {holding.units} units ·{" "}
              {formatInr(holding.currentValueInr)} current simulated value.
            </p>
          )}
        </article>
        <aside className="sandbox-panel sandbox-trade-preview">
          <p className="sandbox-eyebrow">SIMULATION FLOW</p>
          <h3>Review before applying</h3>
          <p>
            Unit amounts, sample fee estimates and available virtual cash are
            validated again on the server when you confirm a simulation.
          </p>
          <Link href={`/sandbox/trade/${asset.symbol}?side=buy`}>
            Open buy preview <ArrowRight size={14} />
          </Link>
          <Link href={`/sandbox/trade/${asset.symbol}?side=sell`}>
            Open sell preview <ArrowRight size={14} />
          </Link>
        </aside>
      </div>
    </div>
  );
}
