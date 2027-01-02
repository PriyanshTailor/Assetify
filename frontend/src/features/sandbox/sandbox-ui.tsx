import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CircleAlert,
  Sparkles,
} from "lucide-react";
import type {
  SandboxAsset,
  SandboxAssetClass,
  SandboxOverview,
} from "@/features/sandbox/sandbox-types";

export const assetClassNames: Record<SandboxAssetClass, string> = {
  real_estate: "Real Estate",
  automobiles: "Automobiles",
  gold: "Gold",
  luxury_goods: "Luxury Goods",
  stocks: "Stocks",
  mutual_funds: "Mutual Funds",
  cryptocurrency: "Cryptocurrency",
};

export const formatInr = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
const formatCompact = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);

export function SandboxProvenance() {
  return (
    <div className="sandbox-provenance">
      <CircleAlert size={16} />
      <p>
        <strong>Educational simulation.</strong> No real trades or brokerage
        connections. Prices, portfolio changes, and performance paths are
        synthetic or delayed samples; simulated returns are not real returns.
      </p>
    </div>
  );
}

export function SandboxPageTop({
  eyebrow,
  title,
  detail,
}: {
  eyebrow: string;
  title: string;
  detail: string;
  active?: string;
}) {
  return (
    <>
      <SandboxProvenance />
      <header className="sandbox-page-top">
        <div>
          <p className="sandbox-eyebrow">{eyebrow}</p>
          <h1 className="terraform-heading">{title}</h1>
          <p>{detail}</p>
        </div>
      </header>
    </>
  );
}

export function SandboxStats({ data }: { data: SandboxOverview }) {
  const cards = [
    {
      label: "Initial virtual balance",
      value: formatInr(data.portfolio.seededCashInr),
      note: "Development preview seed",
    },
    {
      label: "Available virtual cash",
      value: formatInr(data.portfolio.availableCashInr),
      note: "Server-calculated balance",
    },
    {
      label: "Invested value",
      value: formatInr(data.portfolio.investedValueInr),
      note: "Based on synthetic sample prices",
    },
    {
      label: "Simulated portfolio value",
      value: formatInr(data.portfolio.totalPortfolioValueInr),
      note: "Cash plus simulated holdings",
    },
  ];
  return (
    <div className="sandbox-stats-grid">
      {cards.map((card, index) => (
        <article className="sandbox-stat-card" key={card.label}>
          <span className="sandbox-stat-index">0{index + 1}</span>
          <span className="sandbox-stat-label">{card.label}</span>
          <strong>{card.value}</strong>
          <small>{card.note}</small>
        </article>
      ))}
    </div>
  );
}

export function AssetCard({ asset }: { asset: SandboxAsset }) {
  const move = asset.currentSimPriceInr - asset.previousSimPriceInr;
  return (
    <article className={`sandbox-asset-card asset-${asset.assetClass}`}>
      <div className="sandbox-asset-card-head">
        <span className="sandbox-asset-class">
          {assetClassNames[asset.assetClass]}
        </span>
        <span
          className={`sandbox-price-move${move >= 0 ? " is-up" : " is-down"}`}
        >
          {move >= 0 ? (
            <ArrowUpRight size={14} />
          ) : (
            <ArrowDownRight size={14} />
          )}
          {((move / asset.previousSimPriceInr) * 100).toFixed(2)}%
        </span>
      </div>
      <div className="sandbox-asset-icon">
        <Boxes size={20} aria-hidden="true" />
      </div>
      <h3>{asset.name}</h3>
      <p className="sandbox-asset-symbol">{asset.symbol}</p>
      <strong className="sandbox-asset-price">
        {formatInr(asset.currentSimPriceInr)}
      </strong>
      <small className="sandbox-price-label">{asset.priceLabel}</small>
      <Link
        className="sandbox-card-link"
        href={`/sandbox/assets/${asset.symbol}`}
      >
        Asset details <ArrowRight size={15} />
      </Link>
    </article>
  );
}

export function AssetCards({ assets }: { assets: SandboxAsset[] }) {
  return (
    <div className="sandbox-assets-grid">
      {assets.map((asset) => (
        <AssetCard key={asset.symbol} asset={asset} />
      ))}
    </div>
  );
}

export function HoldingsTable({ data }: { data: SandboxOverview }) {
  if (!data.portfolio.holdings.length)
    return (
      <div className="sandbox-empty">
        <span className="sandbox-empty-icon">
          <Boxes size={19} />
        </span>
        <h3>Your virtual portfolio is ready</h3>
        <p>
          Choose a simulated asset and explore a purchase with virtual cash.
        </p>
        <Link href="/sandbox/assets" className="ui-button ui-button-primary">
          Browse asset marketplace <ArrowRight size={15} />
        </Link>
      </div>
    );
  return (
    <div className="sandbox-table-wrap">
      <table className="sandbox-table">
        <caption className="sandbox-visually-hidden">
          Current virtual asset holdings
        </caption>
        <thead>
          <tr>
            <th scope="col">Asset</th>
            <th scope="col">Asset class</th>
            <th scope="col">Units</th>
            <th scope="col">Average simulated cost</th>
            <th scope="col">Current simulated value</th>
            <th scope="col">Unrealised simulation P/L</th>
          </tr>
        </thead>
        <tbody>
          {data.portfolio.holdings.map((holding) => (
            <tr key={holding.symbol}>
              <th scope="row">
                <Link href={`/sandbox/assets/${holding.symbol}`}>
                  {holding.assetName}
                  <small>{holding.symbol}</small>
                </Link>
              </th>
              <td>{assetClassNames[holding.assetClass]}</td>
              <td>
                {holding.units.toLocaleString("en-IN", {
                  maximumFractionDigits: 6,
                })}
              </td>
              <td>{formatInr(holding.avgCostInr)}</td>
              <td>{formatInr(holding.currentValueInr)}</td>
              <td
                className={
                  holding.unrealisedPnlInr > 0
                    ? "is-up"
                    : holding.unrealisedPnlInr < 0
                      ? "is-down"
                      : ""
                }
              >
                {holding.unrealisedPnlInr > 0 ? "+" : ""}
                {formatInr(holding.unrealisedPnlInr)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AllocationBars({ data }: { data: SandboxOverview }) {
  const entries = [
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
    .filter((entry) => entry.valueInr > 0)
    .sort((a, b) => b.valueInr - a.valueInr);
  if (!data.portfolio.investedValueInr)
    return (
      <div className="sandbox-empty-inline">
        <p>
          Virtual cash is currently 100% of this portfolio. Simulated allocation
          appears after you hold an asset.
        </p>
      </div>
    );
  return (
    <div
      className="sandbox-allocation-list"
      role="img"
      aria-label={`Virtual asset allocation. ${entries.map((entry) => `${entry.assetClass === "real_estate" && entry.valueInr === data.portfolio.availableCashInr ? "Virtual cash" : assetClassNames[entry.assetClass]} ${entry.pct} percent`).join(", ")}`}
    >
      {entries.map((entry, index) => {
        const isCash =
          entry.assetClass === "real_estate" &&
          entry.valueInr === data.portfolio.availableCashInr;
        return (
          <div
            className="sandbox-allocation-item"
            key={`${entry.assetClass}-${index}`}
          >
            <div className="sandbox-allocation-meta">
              <span>
                <i
                  className={`sandbox-allocation-dot dot-${isCash ? "cash" : entry.assetClass}`}
                />
                {isCash ? "Virtual cash" : assetClassNames[entry.assetClass]}
              </span>
              <strong>{entry.pct}%</strong>
            </div>
            <div className="sandbox-allocation-track">
              <span
                className={`dot-${isCash ? "cash" : entry.assetClass}`}
                style={{ width: `${entry.pct}%` }}
              />
            </div>
            <small>{formatCompact(entry.valueInr)}</small>
          </div>
        );
      })}
    </div>
  );
}

export function PortfolioTrend({ data }: { data: SandboxOverview }) {
  const values = data.history.map((item) => item.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 1);
  const points = values
    .map(
      (value, index) =>
        `${(index / Math.max(values.length - 1, 1)) * 100},${96 - ((value - min) / span) * 88}`,
    )
    .join(" ");
  return (
    <div className="sandbox-chart-shell">
      <div className="sandbox-chart-topline">
        <div>
          <span>Current simulated value</span>
          <strong>{formatInr(data.portfolio.totalPortfolioValueInr)}</strong>
        </div>
        <span className="sandbox-sample-tag">
          <Sparkles size={13} /> Synthetic path
        </span>
      </div>
      <div
        className="sandbox-chart-box"
        role="img"
        aria-label={`Synthetic sample portfolio path, current simulated portfolio value ${formatInr(data.portfolio.totalPortfolioValueInr)}. This is not actual historical performance.`}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="sandboxFill" x1="0" x2="0" y1="0" y2="1">
              <stop
                offset="0%"
                stopColor="var(--brand-sage)"
                stopOpacity=".22"
              />
              <stop
                offset="100%"
                stopColor="var(--brand-sage)"
                stopOpacity="0"
              />
            </linearGradient>
          </defs>
          <polygon
            points={`0,100 ${points} 100,100`}
            fill="url(#sandboxFill)"
          />
          <polyline
            points={points}
            fill="none"
            stroke="var(--brand-forest)"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
      <div className="sandbox-chart-labels">
        {data.history.map((point) => (
          <span key={point.label}>{point.label}</span>
        ))}
      </div>
      <p className="sandbox-chart-caption">
        Illustrative curve only · not a record of actual account returns or
        market performance.
      </p>
    </div>
  );
}

export function PortfolioLinks() {
  return (
    <div className="sandbox-link-grid">
      <Link href="/sandbox/analytics">
        <strong>Portfolio analytics</strong>
        <span>Explore simulated allocation and diversification</span>
        <ArrowRight size={16} />
      </Link>
      <Link href="/sandbox/risk">
        <strong>Risk analysis</strong>
        <span>See concentration prompts and asset notes</span>
        <ArrowRight size={16} />
      </Link>
      <Link href="/sandbox/scenarios">
        <strong>Shock scenarios</strong>
        <span>Practice decisions on an illustrative path</span>
        <ArrowRight size={16} />
      </Link>
    </div>
  );
}

export function AssetClassLegend() {
  return (
    <p className="sandbox-caption">
      All seven asset classes are shown with illustrative sample prices for
      educational practice only.
    </p>
  );
}
