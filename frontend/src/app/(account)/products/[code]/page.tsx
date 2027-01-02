import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Clock3,
  Database,
  ShieldAlert,
} from "lucide-react";
import {
  getProduct,
  productTypeLabel,
} from "@/features/products/product-service";
import {
  ProductCategoryDetails,
  ProductHistoryChart,
  ProductRiskEducation,
  ProductSourceStatus,
} from "@/features/products/product-ui";
import { ProductChange } from "@/features/products/product-ui";

type Props = { params: Promise<{ code: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  const product = await getProduct(code);
  return {
    title: product?.name ?? "Product details",
    description: product
      ? `Factual characteristics and source status for ${product.name}.`
      : "Product detail unavailable.",
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { code } = await params;
  const product = await getProduct(code);
  if (!product) notFound();
  return (
    <div className="product-detail-page">
      <Link href="/products" className="product-back-link">
        <ArrowLeft size={14} /> Product discovery
      </Link>
      <header className="product-detail-hero">
        <div>
          <span className={`product-type-pill type-${product.productType}`}>
            {productTypeLabel(product.productType)}
          </span>
          <p className="product-eyebrow">{product.code} · EDUCATIONAL SAMPLE</p>
          <h1>{product.name}</h1>
          <p>{product.categoryLabel}</p>
        </div>
        <div className="product-detail-price">
          {product.productType === "mutual_fund" ? (
            <>
              <span>Direct plan NAV · sample</span>
              <strong>
                {product.mf?.directNavInr
                  ? `₹${product.mf.directNavInr.toFixed(2)}`
                  : "Unavailable"}
              </strong>
              <span>
                Regular plan NAV · sample{" "}
                {product.mf?.regularNavInr
                  ? `₹${product.mf.regularNavInr.toFixed(2)}`
                  : "Unavailable"}
              </span>
            </>
          ) : (
            <>
              <span>Illustrative sample price</span>
              <strong>
                {product.refPriceInr
                  ? `₹${product.refPriceInr.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`
                  : "Unavailable"}
              </strong>
              <ProductChange value={product.change24hPct} />
            </>
          )}
        </div>
      </header>
      <div className="product-detail-trust">
        <Database size={16} />
        <span>
          This is a fictional sample entry. No provider feed is connected, and
          values are not observed or current market data.
        </span>
      </div>
      <div className="product-detail-grid">
        <section className="product-detail-panel">
          <div className="product-panel-heading">
            <div>
              <p className="product-eyebrow">AVAILABLE CHARACTERISTICS</p>
              <h2>Product facts</h2>
            </div>
          </div>
          <ProductCategoryDetails product={product} />
        </section>
        <section className="product-detail-panel">
          <div className="product-panel-heading">
            <div>
              <p className="product-eyebrow">HISTORICAL CONTEXT</p>
              <h2>Sample history</h2>
            </div>
            <Clock3 size={17} />
          </div>
          <ProductHistoryChart
            history={product.history}
            title={`${product.name} synthetic sample history`}
          />
          <p className="product-inline-caveat">
            No actual historical NAV or price series is available. The chart
            only visualises an invented teaching series.
          </p>
        </section>
      </div>
      <section className="product-detail-panel">
        <div className="product-panel-heading">
          <div>
            <p className="product-eyebrow">PROVENANCE & FRESHNESS</p>
            <h2>Source information</h2>
          </div>
        </div>
        <ProductSourceStatus product={product} />
      </section>
      <section className="product-detail-panel">
        <div className="product-panel-heading">
          <div>
            <p className="product-eyebrow">EDUCATIONAL CONTEXT</p>
            <h2>Risks and product mechanics</h2>
          </div>
          <ShieldAlert size={18} />
        </div>
        <ProductRiskEducation type={product.productType} />
      </section>
      <div className="product-detail-actions">
        <Link href="/products" className="ui-button ui-button-secondary">
          Explore other products
        </Link>
        <Link
          href={`/products/compare?codes=${encodeURIComponent(product.code)}`}
          className="ui-button ui-button-primary"
        >
          Open comparison workspace <ArrowRight size={15} />
        </Link>
      </div>
      <p className="product-final-boundary">
        ASSETIFY does not provide buy, sell or hold recommendations, investment
        ratings, price targets, security promotion or guaranteed-return claims.
      </p>
    </div>
  );
}
