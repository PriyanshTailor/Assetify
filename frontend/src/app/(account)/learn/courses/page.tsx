import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, CircleHelp } from "lucide-react";
import { CourseCatalogue } from "@/features/learning/learning-ui";
import { getLearningCatalogue } from "@/features/learning/learning-service";
import { getServerI18n } from "@/lib/i18n/server";
import { PAGE_MESSAGES } from "@/lib/i18n/page-messages";

export const metadata: Metadata = {
  title: "Course catalogue",
  description: "Search published ASSETIFY learning courses by topic and level.",
};

export default async function CourseCataloguePage() {
  const [data, { language }] = await Promise.all([
    getLearningCatalogue(),
    getServerI18n(),
  ]);
  const lp = (PAGE_MESSAGES[language] ?? PAGE_MESSAGES.en).learnPage;
  if (!data.ok)
    return (
      <section className="learning-empty learning-unavailable">
        <span>
          <CircleHelp size={20} />
        </span>
        <h2>{lp.noCoursesTitle}</h2>
        <p>{lp.noCoursesCopy}</p>
      </section>
    );
  return (
    <div className="learning-page">
      <header className="learning-page-intro">
        <Link href="/learn" className="learning-back-link">
          <ArrowLeft size={14} />
          {lp.catalogueBack}
        </Link>
        <p className="learning-eyebrow">{lp.catalogueEyebrow}</p>
        <h1 className="terraform-heading">{lp.catalogueTitle}</h1>
        <p>{lp.catalogueCopy}</p>
        {data.isDevelopmentMock && (
          <span className="learning-sample-label">{lp.sampleCatalogueBadge}</span>
        )}
      </header>
      {data.courses.length ? (
        <CourseCatalogue courses={data.courses} />
      ) : (
        <section className="learning-empty">
          <span>
            <BookOpen size={20} />
          </span>
          <h2>{lp.noCoursesTitle}</h2>
          <p>{lp.noCoursesCopy}</p>
        </section>
      )}
    </div>
  );
}
