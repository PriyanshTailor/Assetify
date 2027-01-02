"use server";

import { revalidatePath } from "next/cache";
import { saveProductComparison } from "@/features/products/product-service";

export async function saveProductComparisonAction(input: unknown) {
  const result = await saveProductComparison(input);
  if (result.ok) revalidatePath("/products/compare");
  return result;
}
