import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { getLearningCatalogue } from "@/features/learning/learning-service";
import { CourseCard } from "@/features/learning/learning-ui";
import { getServerI18n } from "@/lib/i18n/server";
import { SUITE_MESSAGES } from "@/lib/i18n/suite-messages";
import { PAGE_MESSAGES } from "@/lib/i18n/page-messages";

export const metadata: Metadata = {
  title: "My courses",
  description: "Resume enrolled ASSETIFY courses and review learning progress.",
};

export default async function MyCoursesPage() {
  const [data, { language }] = await Promise.all([
    getLearningCatalogue(),
    getServerI18n(),
  ]);
  const mc = (SUITE_MESSAGES[language] ?? SUITE_MESSAGES.en).myCourses;
  const lp = (PAGE_MESSAGES[language] ?? PAGE_MESSAGES.en).learnPage;
  if (!data.ok)
    return (
      <section className="learning-empty learning-unavailable">
        <span>
          <BookOpen size={20} />
        </span>
        <h2>{mc.unavailableTitle}</h2>
        <p>{mc.unavailableCopy}</p>
      </section>
    );
  const courses = data.courses.filter((course) => course.enrollment);
  return (
    <div className="learning-page">
      <header className="learning-page-intro">
        <Link href="/learn" className="learning-back-link">
          <ArrowLeft size={14} />
          {lp.catalogueBack}
        </Link>
        <p className="learning-eyebrow">{mc.eyebrow}</p>
        <h1 className="terraform-heading">{mc.title}</h1>
        <p>{mc.subtitle}</p>
        {data.isDevelopmentMock && (
          <span className="learning-sample-label">{mc.sampleBadge}</span>
        )}
      </header>
      {courses.length ? (
        <div className="learning-course-grid">
          {courses.map((course) => (
            <CourseCard course={course} key={course.id} />
          ))}
        </div>
      ) : (
        <section className="learning-empty">
          <span>
            <BookOpen size={20} />
          </span>
          <h2>{mc.emptyTitle}</h2>
          <p>{mc.emptyCopy}</p>
          <Link className="ui-button ui-button-primary" href="/learn/courses">
            {mc.cta} <ArrowRight size={15} />
          </Link>
        </section>
      )}
    </div>
  );
}
