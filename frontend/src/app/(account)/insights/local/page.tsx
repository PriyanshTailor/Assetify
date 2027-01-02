import Link from "next/link";
import { ArrowRight, CircleAlert } from "lucide-react";
import { getLocalInsightsData } from "@/features/local-insights/local-insights-service";
import { LocalDashboard } from "@/features/local-insights/local-insights-ui";
import { getServerI18n } from "@/lib/i18n/server";
import { PAGE_MESSAGES } from "@/lib/i18n/page-messages";
import "@/app/local-insights.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Local Insights" };

export default async function LocalInsightsPage({ searchParams }: { searchParams: Promise<{ city?: string }> }) {
  const [{ city }, result, { language }] = await Promise.all([
    searchParams,
    getLocalInsightsData(),
    getServerI18n(),
  ]);
  const ip = (PAGE_MESSAGES[language] ?? PAGE_MESSAGES.en).insightsPages;
  if (result.status === "error") return <div className="insights-page"><section className="insight-empty-state is-error" role="alert"><CircleAlert size={22} /><h1>{ip.localUnavailableTitle}</h1><p>{result.message}</p></section></div>;
  if (result.status === "unavailable") return (
    <div className="insights-page">
      <section className="insight-empty-state">
        <CircleAlert size={22} aria-hidden="true" />
        <h1>{ip.localUnavailableTitle}</h1>
        <p>{ip.localUnavailableCopy}</p>
        <div className="insight-empty-actions">
          <Link href="/asset-classes" className="ui-button ui-button-primary">
            {ip.exploreAssetsCta} <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link href="/learn/courses" className="ui-button ui-button-secondary">
            {ip.browseCoursesCta}
          </Link>
        </div>
      </section>
    </div>
  );
  if (!result.data.cities.length) return <div className="insights-page"><section className="insight-empty-state"><CircleAlert size={22} /><h1>{ip.noCitiesTitle}</h1><p>{ip.noCitiesCopy}</p></section></div>;
  return <div className="insights-page"><LocalDashboard data={result.data} initialCityCode={city} /></div>;
}
