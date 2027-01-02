import { notFound } from "next/navigation";
import { getLocalInsightsData } from "@/features/local-insights/local-insights-service";
import { CityDetails } from "@/features/local-insights/local-insights-ui";
import "@/app/local-insights.css";

export const dynamic = "force-dynamic";

export default async function CityDetailsPage({ params }: { params: Promise<{ cityCode: string }> }) {
  const [{ cityCode }, result] = await Promise.all([params, getLocalInsightsData()]);
  const city = result.status === "ready" ? result.data.cities.find((item) => item.code === cityCode) : null;
  if (!city || result.status !== "ready") notFound();
  return <div className="insights-page"><CityDetails data={result.data} city={city} /></div>;
}
