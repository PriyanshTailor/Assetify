import { notFound } from "next/navigation";
import { getLocalInsightsData } from "@/features/local-insights/local-insights-service";
import { MicroMarketDetails } from "@/features/local-insights/local-insights-ui";
import "@/app/local-insights.css";

export const dynamic = "force-dynamic";

export default async function MicroMarketPage({ params }: { params: Promise<{ cityCode: string; slug: string }> }) {
  const [{ cityCode, slug }, result] = await Promise.all([params, getLocalInsightsData()]);
  const city = result.status === "ready" ? result.data.cities.find((item) => item.code === cityCode) : null;
  if (!city || result.status !== "ready" || !city.microMarkets.some((market) => market.slug === slug)) notFound();
  return <div className="insights-page"><MicroMarketDetails data={result.data} city={city} slug={slug} /></div>;
}
