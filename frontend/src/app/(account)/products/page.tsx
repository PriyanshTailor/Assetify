import type { Metadata } from "next";
import { getProducts } from "@/features/products/product-service";
import { ProductDirectory } from "@/features/products/product-ui";

export const metadata: Metadata = {
  title: "Fund & Product Check",
  description:
    "Explore source-labelled educational sample data for funds, stocks and cryptocurrency.",
};
export default async function ProductDirectoryPage() {
  const products = await getProducts();
  return <ProductDirectory products={products} />;
}
