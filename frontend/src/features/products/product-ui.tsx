import Link from "next/link";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CircleAlert,
  Database,
  Leaf,
  Search,
  ShieldAlert,
} from "lucide-react";
import type {
  FinancialProduct,
  ProductHistoryPoint,
  ProductType,
} from "@/features/products/product-types";
import { productTypeLabel } from "@/features/products/product-service";
import { ProductDirectoryControls } from "@/features/products/product-controls";

export const productInr = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
export const productNumber = (value: number) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(value);

export function ProductSourceStatus({
  product,
}: {
  product: FinancialProduct;
}) {
  return (
    <div className="product-source-status">
      <div className="product-source-row">
        <span className="product-sample-pill">Sample data</span>
        <span className="product-freshness freshness-unavailable">
          <CircleAlert size={13} />
          Source unavailable
        </span>
      </div>
      <p>
        <strong>Source:</strong> {product.sourceName}
      </p>
      <p>
        <strong>Observed date:</strong> Not available for this synthetic fixture
      </p>
      <p>
        <strong>Last synced:</strong> No provider sync configured
      </p>
      <p>
        <strong>Classification:</strong> Sample · not actual or estimate from a
        market provider
      </p>
    </div>
  );
}

export function ProductDirectory({
  products,
}: {
  products: FinancialProduct[];
}) {
  return (
    <div className="product-directory-page">
      <header className="product-directory-hero">
        <span className="product-directory-icon">
          <Search size={20} />
        </span>
        <p className="product-eyebrow">FACTUAL PRODUCT EDUCATION</p>
        <h2>Fund &amp; Product Check</h2>
        <p>
          Explore factual product characteristics, fees, and available history.
          This development preview has no licensed provider feeds; every
          displayed entry is a synthetic educational sample.
        </p>
        <div className="product-trust-line">
          <span>
            <Database size={14} /> Provider source not configured
          </span>
          <span>
            <ShieldAlert size={14} /> No buy, sell or hold labels
          </span>
        </div>
      </header>
      <ProductDirectoryControls products={products} />
      <p className="product-disclaimer">
        Product descriptions and numbers are fictional sample fixtures. They are
        not current, sourced facts about real securities or crypto assets.
      </p>
    </div>
  );
}

export function ProductCard({ product }: { product: FinancialProduct }) {
  return (
    <article className="product-card">
      <div className="product-card-top">
        <span className={`product-type-pill type-${product.productType}`}>
          {productTypeLabel(product.productType)}
        </span>
        <span className="product-sample-pill">Sample</span>
      </div>
      <h3>
        <Link href={`/products/${product.code}`}>{product.name}</Link>
      </h3>
      <p className="product-category">{product.categoryLabel}</p>
      {product.productType === "mutual_fund" && (
        <div className="product-card-stat">
          <span>Sample direct NAV</span>
          <strong>{productInr(product.mf?.directNavInr ?? 0)}</strong>
        </div>
      )}
      {product.productType !== "mutual_fund" && (
        <div className="product-card-stat">
          <span>Illustrative sample price</span>
          <strong>{productInr(product.refPriceInr ?? 0)}</strong>
        </div>
      )}
      <div className="product-card-meta">
        {product.productType === "mutual_fund" ? (
          <span>{product.mf?.fundHouse}</span>
        ) : product.productType === "stock" ? (
          <span>
            {product.equity?.exchangeTicker} · {product.externalRef.exchange}
          </span>
        ) : (
          <span>{product.crypto?.ticker}</span>
        )}
        <span className="product-freshness freshness-unavailable">
          Source unavailable
        </span>
      </div>
      <Link className="product-card-link" href={`/products/${product.code}`}>
        View details <ArrowRight size={14} />
      </Link>
    </article>
  );
}

export function ProductHistoryChart({
  history,
  title,
}: {
  history: ProductHistoryPoint[];
  title: string;
}) {
  if (!history.length)
    return (
      <div className="product-empty-history">
        <Activity size={18} />
        <span>Historical series is unavailable for this entry.</span>
      </div>
    );
  const values = history.map((item) => item.valueInr);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(max - min, 0.01);
  const points = values
    .map(
      (value, index) =>
        `${(index / Math.max(values.length - 1, 1)) * 100},${92 - ((value - min) / range) * 82}`,
    )
    .join(" ");
  return (
    <div className="product-history-chart">
      <div className="product-history-chart-head">
        <div>
          <span>Synthetic historical series</span>
          <strong>{productInr(values.at(-1) ?? 0)}</strong>
        </div>
        <span className="product-sample-pill">Not observed market data</span>
      </div>
      <div
        className="product-history-plot"
        role="img"
        aria-label={`${title}. Synthetic sample values from ${history[0].navDate.slice(0, 10)} to ${history.at(-1)?.navDate.slice(0, 10)}. Current market performance is unavailable.`}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="productFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--brand-sage)" stopOpacity=".2" />
              <stop offset="1" stopColor="var(--brand-sage)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon
            points={`0,100 ${points} 100,100`}
            fill="url(#productFill)"
          />
          <polyline
            points={points}
            fill="none"
            stroke="var(--brand-forest)"
            strokeWidth="1.6"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
      <div className="product-chart-date-row">
        <span>{history[0].navDate.slice(0, 10)}</span>
        <span>{history.at(-1)?.navDate.slice(0, 10)}</span>
      </div>
      <div className="product-history-values">
        <span>Series values (synthetic)</span>
        {history.map((item) => (
          <div key={`${item.navDate}-${item.planType}`}>
            <span>
              {item.navDate.slice(0, 10)} · {item.planType}
            </span>
            <strong>{productInr(item.valueInr)}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProductCategoryDetails({
  product,
}: {
  product: FinancialProduct;
}) {
  const commonRows: Array<[string, string]> = [
    ["Product category", product.categoryLabel],
    ["Risk context", product.riskometerLabel ?? "Not provided"],
    [
      "Regulatory framework",
      product.regulatoryFramework ?? "Not verified in this preview",
    ],
    ["Currency", product.currency],
  ];
  const fundRows: Array<[string, string]> =
    product.productType === "mutual_fund"
      ? [
          ["Fund house", product.mf?.fundHouse ?? "Unavailable"],
          ["Scheme reference", product.mf?.amfiSchemeCode ?? "Unavailable"],
          [
            "Direct plan NAV · sample",
            product.mf?.directNavInr === undefined
              ? "Unavailable"
              : productInr(product.mf.directNavInr),
          ],
          [
            "Regular plan NAV · sample",
            product.mf?.regularNavInr === undefined
              ? "Unavailable"
              : productInr(product.mf.regularNavInr),
          ],
          [
            "NAV observed date",
            product.asOfDate
              ? new Date(product.asOfDate).toLocaleDateString()
              : "Not available · sample only",
          ],
          [
            "Direct expense ratio · sample",
            product.mf?.directTerPct === undefined
              ? "Unavailable"
              : `${product.mf.directTerPct}%`,
          ],
          [
            "Regular expense ratio · sample",
            product.mf?.regularTerPct === undefined
              ? "Unavailable"
              : `${product.mf.regularTerPct}%`,
          ],
          [
            "Exit load",
            product.exitLoadText ?? "Not provided · verify scheme documents",
          ],
          [
            "Sample AUM",
            product.mf?.aumInrCr === undefined
              ? "Unavailable"
              : `${productNumber(product.mf.aumInrCr)} crore (sample)`,
          ],
        ]
      : [];
  const equityRows: Array<[string, string]> =
    product.productType === "stock"
      ? [
          ["Company name", product.name],
          ["Symbol", product.equity?.exchangeTicker ?? "Unavailable"],
          ["Exchange", product.externalRef.exchange ?? "Unavailable"],
          [
            "Illustrative sample price",
            product.refPriceInr === undefined
              ? "Unavailable"
              : productInr(product.refPriceInr),
          ],
          [
            "Price observed date",
            product.asOfDate
              ? new Date(product.asOfDate).toLocaleString()
              : "Not available · sample only",
          ],
          ["Sample sector", product.equity?.sector ?? "Unavailable"],
          [
            "Sample market capitalisation",
            product.equity?.marketCapInrCr === undefined
              ? "Unavailable"
              : `${productNumber(product.equity.marketCapInrCr)} crore`,
          ],
          [
            "Sample P/E",
            product.equity?.peRatio === undefined
              ? "Unavailable"
              : productNumber(product.equity.peRatio),
          ],
          [
            "Sample P/B",
            product.equity?.pbRatio === undefined
              ? "Unavailable"
              : productNumber(product.equity.pbRatio),
          ],
          [
            "Sample dividend yield",
            product.equity?.dividendYieldPct === undefined
              ? "Unavailable"
              : `${product.equity.dividendYieldPct}%`,
          ],
        ]
      : [];
  const cryptoRows: Array<[string, string]> =
    product.productType === "crypto_vda"
      ? [
          ["Asset name", product.name],
          ["Symbol", product.crypto?.ticker ?? "Unavailable"],
          [
            "Illustrative sample price",
            product.refPriceInr === undefined
              ? "Unavailable"
              : productInr(product.refPriceInr),
          ],
          [
            "Price observed date",
            product.asOfDate
              ? new Date(product.asOfDate).toLocaleString()
              : "Not available · sample only",
          ],
          [
            "Sample market capitalisation",
            product.crypto?.marketCapInr === undefined
              ? "Unavailable"
              : productInr(product.crypto.marketCapInr),
          ],
          [
            "Sample trading volume",
            product.volume24h === undefined
              ? "Unavailable"
              : productInr(product.volume24h),
          ],
          [
            "Sample volatility context",
            product.volatilityPct === undefined
              ? "Unavailable"
              : `${product.volatilityPct}% · sample only`,
          ],
          [
            "Sample ATH drawdown",
            product.crypto?.athDropPct === undefined
              ? "Unavailable"
              : `${product.crypto.athDropPct}% · sample only`,
          ],
        ]
      : [];
  const rows = [...commonRows, ...fundRows, ...equityRows, ...cryptoRows];
  return (
    <dl className="product-facts">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ProductRiskEducation({ type }: { type: ProductType }) {
  const notes: Record<ProductType, string[]> = {
    mutual_fund: [
      "NAV varies with the underlying portfolio; a scheme name does not establish future returns.",
      "Fees, exit load, plan type, tax and settlement terms can affect outcomes.",
      "Review current scheme documents and risk disclosures from the relevant official sources.",
    ],
    stock: [
      "A share price can change and may lose value; sample fundamentals are not a current company analysis.",
      "Company filings, exchange information, liquidity and corporate actions require an up-to-date source.",
      "The interface does not rank securities or suggest an action.",
    ],
    crypto_vda: [
      "Digital asset prices can be highly volatile and losses can be substantial.",
      "Custody, wallet recovery, network, platform and jurisdiction risks are not modeled here.",
      "Check current official rules and source information independently.",
    ],
  };
  return (
    <ul className="product-risk-list">
      {notes[type].map((note) => (
        <li key={note}>
          <Leaf size={15} />
          {note}
        </li>
      ))}
    </ul>
  );
}

export function ProductChange({ value }: { value?: number }) {
  if (value === undefined)
    return <span className="product-data-na">Unavailable</span>;
  const Icon = value < 0 ? ArrowDownRight : ArrowUpRight;
  return (
    <span className={`product-change${value < 0 ? " is-down" : " is-up"}`}>
      <Icon size={14} />
      {value > 0 ? "+" : ""}
      {value}% · sample
    </span>
  );
}
