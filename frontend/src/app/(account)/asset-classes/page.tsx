import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calculator, Compass } from "lucide-react";
import { AssetClassGraphic } from "@/components/visuals/asset-graphics";
import { TerraformBackdrop } from "@/components/visuals/terraform-backdrop";
import { Module3DAccent } from "@/components/visuals/module-3d-accent";
import { TiltCard } from "@/components/motion/micro-interactions";
import { getServerI18n } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Asset classes",
  description: "An introduction to seven asset classes covered in ASSETIFY.",
};

const ASSET_CODES = [
  { code: "real_estate", tagKey: "physical" },
  { code: "automobiles", tagKey: "physical" },
  { code: "gold", tagKey: "storeOfValue" },
  { code: "luxury_goods", tagKey: "collectible" },
  { code: "stocks", tagKey: "market" },
  { code: "mutual_funds", tagKey: "pooled" },
  { code: "cryptocurrency", tagKey: "digital" },
] as const;

export default async function WorkspaceAssetClassesPage() {
  const { t, extra } = await getServerI18n();
  const a = extra.assetsPage;
  return (
    <div className="dashboard-home">
      <section className="dash-hero">
        <TerraformBackdrop variant="assets" />
        <div className="dash-hero-copy">
          <p className="dash-eyebrow">{a.eyebrow}</p>
          <h1
            className="terraform-heading"
            style={{
              color: "#ffffff",
              margin: 0,
              fontSize: "clamp(1.9rem, 3vw, 2.65rem)",
              fontWeight: 800,
              lineHeight: 1.15,
            }}
          >
            {a.title}
          </h1>
          <p>{a.description}</p>
          <div className="dash-hero-actions">
            <Link href="/learn/courses" className="ui-button ui-button-primary">
              <Compass size={16} aria-hidden="true" /> {a.browseCourses}
            </Link>
            <Link href="/tools" className="dash-quiet-link">
              <Calculator size={15} aria-hidden="true" /> {a.openCalculators}
            </Link>
          </div>
        </div>
        <Module3DAccent variant="assets" />
      </section>

      <section className="tf-home-asset-grid" aria-label={a.title} style={{ marginTop: "1.5rem" }}>
        {ASSET_CODES.map((asset) => (
          <TiltCard key={asset.code} maxDeg={3.5}>
            <Link
              href="/learn/courses"
              className="tf-home-asset-card"
              style={{ height: "100%" }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
                <AssetClassGraphic code={asset.code} size={26} />
                <span
                  style={{
                    padding: "0.25rem 0.6rem",
                    borderRadius: "9999px",
                    background: "var(--surface-subtle)",
                    color: "var(--text-secondary)",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                  }}
                >
                  {a.tags[asset.tagKey]}
                </span>
              </div>
              <h2 style={{ margin: "0.35rem 0 0", fontSize: "1.2rem", fontWeight: 700 }}>
                {t.assets[asset.code]}
              </h2>
              <p>{t.assets[`${asset.code}_note` as const]}</p>
              <span className="tf-launch-link" style={{ marginTop: "auto" }}>
                {a.exploreLessons} <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>
          </TiltCard>
        ))}
      </section>

      <p className="asset-page-disclaimer" style={{ marginTop: "1.5rem", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
        {a.disclaimer}
      </p>
    </div>
  );
}
