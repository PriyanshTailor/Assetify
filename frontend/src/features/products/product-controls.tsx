"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowRight, Check, GitCompareArrows, Search, X } from "lucide-react";
import { saveProductComparisonAction } from "@/features/products/actions";
import type { FinancialProduct } from "@/features/products/product-types";

const inr = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
const typeLabels: Record<string, string> = {
  mutual_fund: "Mutual Funds",
  stock: "Stocks",
  crypto_vda: "Cryptocurrency",
};

function DirectoryCard({
  product,
  selected,
  disabled,
  onToggle,
}: {
  product: FinancialProduct;
  selected: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  const value =
    product.productType === "mutual_fund"
      ? product.mf?.directNavInr
      : product.refPriceInr;
  const symbol =
    product.productType === "mutual_fund"
      ? product.mf?.amfiSchemeCode
      : product.productType === "stock"
        ? `${product.equity?.exchangeTicker ?? ""} · ${product.externalRef.exchange ?? ""}`
        : product.crypto?.ticker;
  return (
    <article className="product-card">
      <div className="product-card-top">
        <span className={`product-type-pill type-${product.productType}`}>
          {typeLabels[product.productType]}
        </span>
        <span className="product-sample-pill">Sample fixture</span>
      </div>
      <h3>
        <Link href={`/products/${product.code}`}>{product.name}</Link>
      </h3>
      <p className="product-category">{product.categoryLabel}</p>
      <div className="product-card-stat">
        <span>
          {product.productType === "mutual_fund"
            ? "Sample direct NAV"
            : "Sample price"}
        </span>
        <strong>{value === undefined ? "Unavailable" : inr(value)}</strong>
      </div>
      <div className="product-card-meta">
        <span>{symbol || "Reference unavailable"}</span>
        <span className="product-freshness freshness-unavailable">
          Feed unavailable
        </span>
      </div>
      <div className="product-card-actions">
        <Link className="product-card-link" href={`/products/${product.code}`}>
          Details <ArrowRight size={14} />
        </Link>
        <button
          type="button"
          className={`product-compare-toggle${selected ? " is-selected" : ""}`}
          disabled={!selected && disabled}
          aria-pressed={selected}
          onClick={onToggle}
        >
          {selected ? (
            <>
              <Check size={14} /> Selected
            </>
          ) : (
            <>
              <GitCompareArrows size={14} /> Compare
            </>
          )}
        </button>
      </div>
    </article>
  );
}

export function ProductDirectoryControls({
  products,
}: {
  products: FinancialProduct[];
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [selected, setSelected] = useState<string[]>([]);
  const matches = products.filter((product) => {
    const text = [
      product.name,
      product.code,
      product.categoryLabel,
      product.mf?.fundHouse,
      product.equity?.exchangeTicker,
      product.crypto?.ticker,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return (
      (type === "all" || product.productType === type) &&
      (!query.trim() || text.includes(query.trim().toLowerCase()))
    );
  });
  const compareHref = `/products/compare?codes=${encodeURIComponent(selected.join(","))}`;
  return (
    <>
      <div className="product-directory-controls">
        <label className="product-search">
          <Search size={17} />
          <input
            type="search"
            aria-label="Search products"
            placeholder="Search sample product, symbol, fund house or category"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className="product-filter">
          <span>Category</span>
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
          >
            <option value="all">All categories</option>
            <option value="mutual_fund">Mutual Funds</option>
            <option value="stock">Stocks</option>
            <option value="crypto_vda">Cryptocurrency</option>
          </select>
        </label>
      </div>
      <div className="product-results-heading">
        <p>
          {matches.length} sample{" "}
          {matches.length === 1 ? "product" : "products"}
        </p>
        <span>Provider-backed actual products are unavailable</span>
      </div>
      {matches.length ? (
        <div className="product-card-grid">
          {matches.map((product) => (
            <DirectoryCard
              key={product.code}
              product={product}
              selected={selected.includes(product.code)}
              disabled={selected.length >= 4}
              onToggle={() =>
                setSelected((current) =>
                  current.includes(product.code)
                    ? current.filter((code) => code !== product.code)
                    : current.length < 4
                      ? [...current, product.code]
                      : current,
                )
              }
            />
          ))}
        </div>
      ) : (
        <section className="product-empty-state">
          <Search size={20} />
          <h3>No matching products</h3>
          <p>Clear the search or select another category.</p>
          <button
            className="ui-button ui-button-secondary"
            onClick={() => {
              setQuery("");
              setType("all");
            }}
          >
            Clear filters <X size={14} />
          </button>
        </section>
      )}
      {selected.length > 0 && (
        <div className="product-compare-dock">
          <div>
            <strong>{selected.length} selected</strong>
            <span>
              Select two to four products to compare factual characteristics.
            </span>
          </div>
          {selected.length >= 2 ? (
            <Link href={compareHref} className="ui-button ui-button-primary">
              Compare products <ArrowRight size={15} />
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="ui-button ui-button-primary"
            >
              Select one more
            </button>
          )}
          <button
            className="product-clear-selection"
            onClick={() => setSelected([])}
          >
            Clear
          </button>
        </div>
      )}
    </>
  );
}

function comparisonValue(product: FinancialProduct, row: string) {
  if (row === "Category") return product.categoryLabel;
  if (row === "Product type") return typeLabels[product.productType];
  if (row === "Product name") return product.name;
  if (row === "Sample direct NAV")
    return product.productType === "mutual_fund" &&
      product.mf?.directNavInr !== undefined
      ? inr(product.mf.directNavInr)
      : "Not applicable / unavailable";
  if (row === "Sample regular NAV")
    return product.productType === "mutual_fund" &&
      product.mf?.regularNavInr !== undefined
      ? inr(product.mf.regularNavInr)
      : "Not applicable / unavailable";
  if (row === "Sample direct expense ratio")
    return product.mf?.directTerPct === undefined
      ? "Not provided"
      : `${product.mf.directTerPct}% · sample`;
  if (row === "Sample regular expense ratio")
    return product.mf?.regularTerPct === undefined
      ? "Not provided"
      : `${product.mf.regularTerPct}% · sample`;
  if (row === "Exit load")
    return product.exitLoadText ?? "Not provided · verify source documents";
  if (row === "Fund house")
    return product.mf?.fundHouse ?? "Not applicable / unavailable";
  if (row === "Symbol / exchange")
    return product.productType === "stock"
      ? `${product.equity?.exchangeTicker ?? "Unavailable"} · ${product.externalRef.exchange ?? "Unavailable"}`
      : product.productType === "crypto_vda"
        ? `${product.crypto?.ticker ?? "Unavailable"} · global sample"`
        : "Not applicable";
  if (row === "Illustrative sample price")
    return product.refPriceInr === undefined
      ? "Not applicable / unavailable"
      : inr(product.refPriceInr);
  if (row === "Sample market capitalisation")
    return product.productType === "stock" &&
      product.equity?.marketCapInrCr !== undefined
      ? `${product.equity.marketCapInrCr} crore`
      : product.crypto?.marketCapInr !== undefined
        ? inr(product.crypto.marketCapInr)
        : "Not provided";
  if (row === "Sample 24h volume")
    return product.volume24h === undefined
      ? "Not provided"
      : inr(product.volume24h);
  if (row === "Risk context") return product.riskometerLabel ?? "Not provided";
  if (row === "Regulatory information")
    return product.regulatoryFramework ?? "Not verified in this sample";
  if (row === "Data type / source")
    return `${product.dataType} · ${product.sourceName}`;
  return "Unavailable";
}

const comparisonRows = [
  "Product type",
  "Product name",
  "Category",
  "Fund house",
  "Symbol / exchange",
  "Sample direct NAV",
  "Sample regular NAV",
  "Sample direct expense ratio",
  "Sample regular expense ratio",
  "Exit load",
  "Illustrative sample price",
  "Sample market capitalisation",
  "Sample 24h volume",
  "Risk context",
  "Regulatory information",
  "Data type / source",
];

export function ProductComparisonWorkspace({
  products,
}: {
  products: FinancialProduct[];
}) {
  const [capital, setCapital] = useState("100000");
  const [years, setYears] = useState("5");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const valid = products.length >= 2;
  return (
    <div className="product-compare-page">
      <Link href="/products" className="product-back-link">
        <ArrowRight className="back-arrow" size={14} /> Product discovery
      </Link>
      <header className="product-compare-heading">
        <div>
          <p className="product-eyebrow">FACTUAL CHARACTERISTICS</p>
          <h1>Side-by-side product comparison</h1>
          <p>
            Compare available characteristics without rankings, ratings,
            recommendations or return forecasts.
          </p>
        </div>
        <span className="product-sample-pill">Sample entries only</span>
      </header>
      {valid ? (
        <>
          <section className="product-comparison-context">
            <label>
              <span>Illustrative comparison amount (INR)</span>
              <input
                type="number"
                min="1"
                max="10000000000"
                step="1000"
                value={capital}
                onChange={(event) => setCapital(event.target.value)}
              />
            </label>
            <label>
              <span>Holding horizon for saved comparison</span>
              <input
                type="number"
                min="1"
                max="50"
                step="1"
                value={years}
                onChange={(event) => setYears(event.target.value)}
              />
            </label>
            <button
              className="ui-button ui-button-secondary"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const result = await saveProductComparisonAction({
                    codes: products.map((product) => product.code),
                    capitalInr: Number(capital),
                    holdingHorizonYears: Number(years),
                  });
                  setMessage(result.message);
                })
              }
            >
              {pending ? "Saving…" : "Save comparison"}
            </button>
            {message && <p role="status">{message}</p>}
          </section>
          <div className="product-comparison-table-wrap">
            <table className="product-comparison-table">
              <caption className="product-visually-hidden">
                Factual characteristics for selected sample products
              </caption>
              <thead>
                <tr>
                  <th scope="col">Characteristic</th>
                  {products.map((product) => (
                    <th scope="col" key={product.code}>
                      <Link href={`/products/${product.code}`}>
                        {product.name}
                      </Link>
                      <small>{product.code}</small>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row}>
                    <th scope="row">{row}</th>
                    {products.map((product) => (
                      <td key={`${row}-${product.code}`}>
                        {comparisonValue(product, row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="product-compare-caveat">
            <span>How to read this table</span>
            <p>
              Every listed product and numeric value is synthetic sample data.
              Missing values are marked unavailable; product-specific rows are
              shown only for their relevant type. The entered amount and horizon
              are stored with a saved comparison but do not generate a return
              estimate.
            </p>
          </div>
        </>
      ) : (
        <section className="product-empty-state">
          <GitCompareArrows size={21} />
          <h2>Choose at least two products</h2>
          <p>Return to product discovery and select two to four entries.</p>
          <Link className="ui-button ui-button-primary" href="/products">
            Browse products <ArrowRight size={15} />
          </Link>
        </section>
      )}
    </div>
  );
}
