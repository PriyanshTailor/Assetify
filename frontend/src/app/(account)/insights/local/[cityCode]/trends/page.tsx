import { notFound } from "next/navigation";
import { getLocalInsightsData } from "@/features/local-insights/local-insights-service";
import { HistoricalTrendView } from "@/features/local-insights/local-insights-ui";
import "@/app/local-insights.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Local historical trends" };

export default async function CityTrendsPage({ params, searchParams }: { params: Promise<{ cityCode: string }>; searchParams: Promise<{ microMarketId?: string }> }) {
  const [{ cityCode }, { microMarketId }, result] = await Promise.all([params, searchParams, getLocalInsightsData()]);
  const city = result.status === "ready" ? result.data.cities.find((item) => item.code === cityCode) : null;
  if (!city || result.status !== "ready") notFound();
  return <div className="insights-page"><HistoricalTrendView data={result.data} city={city} microMarketId={microMarketId} /></div>;
}
