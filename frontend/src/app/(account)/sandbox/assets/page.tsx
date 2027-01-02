import type { Metadata } from "next";
import Link from "next/link";
import {
  AssetCards,
  AssetClassLegend,
  SandboxPageTop,
} from "@/features/sandbox/sandbox-ui";
import { getSandboxOverview } from "@/features/sandbox/sandbox-service";
import type { SandboxAssetClass } from "@/features/sandbox/sandbox-types";

export const metadata: Metadata = {
  title: "Asset marketplace",
  description:
    "Explore seven classes of synthetic assets in the educational sandbox.",
};
const classes: Array<{ code: SandboxAssetClass; label: string }> = [
  { code: "real_estate", label: "Real Estate" },
  { code: "automobiles", label: "Automobiles" },
  { code: "gold", label: "Gold" },
  { code: "luxury_goods", label: "Luxury Goods" },
  { code: "stocks", label: "Stocks" },
  { code: "mutual_funds", label: "Mutual Funds" },
  { code: "cryptocurrency", label: "Cryptocurrency" },
];
type Props = { searchParams: Promise<{ assetClass?: string }> };
export default async function SandboxAssetsPage({ searchParams }: Props) {
  const params = await searchParams;
  const data = await getSandboxOverview();
  if (!data)
    return (
      <section className="sandbox-empty">
        <h2>Marketplace unavailable</h2>
        <p>Sign in to explore simulated assets.</p>
      </section>
    );
  const selected = classes.some((item) => item.code === params.assetClass)
    ? params.assetClass
    : "all";
  const assets =
    selected === "all"
      ? data.assets
      : data.assets.filter((asset) => asset.assetClass === selected);
  return (
    <div className="sandbox-page">
      <SandboxPageTop
        eyebrow="SYNTHETIC ASSET CATALOGUE"
        title="Asset marketplace"
        detail="Explore educational asset profiles. Prices are synthetic samples, not executable quotes."
        active="assets"
      />
      <nav className="sandbox-filter-row" aria-label="Filter simulated assets">
        <Link
          href="/sandbox/assets"
          aria-current={selected === "all" ? "page" : undefined}
        >
          All seven
        </Link>
        {classes.map((item) => (
          <Link
            href={`/sandbox/assets?assetClass=${item.code}`}
            key={item.code}
            aria-current={selected === item.code ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      {assets.length ? (
        <AssetCards assets={assets} />
      ) : (
        <section className="sandbox-empty">
          <h2>No sample asset found</h2>
          <p>Choose another asset class.</p>
        </section>
      )}
      <AssetClassLegend />
    </div>
  );
}
