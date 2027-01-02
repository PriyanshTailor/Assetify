import { CircleAlert } from "lucide-react";
import { getLocalInsightsData } from "@/features/local-insights/local-insights-service";
import { CityComparison } from "@/features/local-insights/local-insights-ui";
import { getServerI18n } from "@/lib/i18n/server";
import { PAGE_MESSAGES } from "@/lib/i18n/page-messages";
import "@/app/local-insights.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "City comparison" };

export default async function CityComparisonPage() {
  const [result, { language }] = await Promise.all([
    getLocalInsightsData(),
    getServerI18n(),
  ]);
  const ip = (PAGE_MESSAGES[language] ?? PAGE_MESSAGES.en).insightsPages;
  if (result.status !== "ready") return <div className="insights-page"><section className={`insight-empty-state ${result.status === "error" ? "is-error" : ""}`} role={result.status === "error" ? "alert" : undefined}><CircleAlert size={22} /><h1>{ip.compareUnavailableTitle}</h1><p>{result.status === "error" ? result.message : ip.compareUnavailableCopy}</p></section></div>;
  return <div className="insights-page"><CityComparison data={result.data} /></div>;
}
