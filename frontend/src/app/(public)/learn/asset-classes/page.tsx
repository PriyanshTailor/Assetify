import { AssetGrid, PageIntro } from "@/components/public/public-content";
import { publicMetadata } from "@/lib/site-metadata";
export const metadata = publicMetadata(
  "Explore asset classes",
  "An introduction to seven asset classes covered in Assetify learning.",
);
export default function AssetClassesPage() {
  return (
    <>
      <PageIntro
        label="Explore asset classes"
        title="Different assets. Different questions."
        copy="A starting point for learning how asset structures, costs and risks can differ. Explore each area as education, not as a recommendation."
      />
      <section className="public-wrap asset-page-grid">
        <AssetGrid />
        <p className="asset-page-disclaimer">
          This overview is educational and does not assess whether an asset is
          appropriate for any individual.
        </p>
      </section>
    </>
  );
}
