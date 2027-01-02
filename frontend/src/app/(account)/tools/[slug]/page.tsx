import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCalculatorDefinition } from "@/features/calculators/calculator-service";
import { CalculatorWorkspace } from "@/features/calculators/calculator-ui";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const definition = await getCalculatorDefinition(slug);
  return {
    title: definition?.name ?? "Financial calculator",
    description:
      definition?.description ?? "ASSETIFY educational financial estimate.",
  };
}
export default async function CalculatorPage({ params }: Props) {
  const { slug } = await params;
  const definition = await getCalculatorDefinition(slug);
  if (!definition) notFound();
  return <CalculatorWorkspace definition={definition} />;
}
