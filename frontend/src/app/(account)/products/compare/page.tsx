import type { Metadata } from "next";
import { getProductsByCodes } from "@/features/products/product-service";
import { ProductComparisonWorkspace } from "@/features/products/product-controls";

export const metadata: Metadata = {
  title: "Product comparison",
  description:
    "Compare factual sample product characteristics without investment recommendations.",
};
type Props = { searchParams: Promise<{ codes?: string }> };
export default async function ProductComparePage({ searchParams }: Props) {
  const params = await searchParams;
  const codes =
    params.codes
      ?.split(",")
      .map((code) => code.trim())
      .filter(Boolean) ?? [];
  const products = await getProductsByCodes([...new Set(codes)]);
  return <ProductComparisonWorkspace products={products} />;
}
