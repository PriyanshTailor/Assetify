import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CircleHelp } from "lucide-react";
import { CourseCatalogue } from "@/features/learning/learning-ui";
import { getLearningCatalogue } from "@/features/learning/learning-service";

export const metadata: Metadata = {
  title: "Course search",
  description: "Search published ASSETIFY courses.",
};

export default async function CourseSearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ q = "" }, data] = await Promise.all([
    searchParams,
    getLearningCatalogue(),
  ]);
  if (!data.ok)
    return (
      <section className="learning-empty learning-unavailable">
        <span>
          <CircleHelp size={20} />
        </span>
        <h2>Course search unavailable</h2>
        <p>Search is not connected to a first-party catalogue service.</p>
      </section>
    );
  return (
    <div className="learning-page">
      <header className="learning-page-intro">
        <Link href="/learn/courses" className="learning-back-link">
          <ArrowLeft size={14} />
          Course catalogue
        </Link>
        <p className="learning-eyebrow">SEARCH THE CATALOGUE</p>
        <h1 className="terraform-heading">Course search results</h1>
        <p>
          {q ? (
            <>
              Results for <strong>“{q}”</strong>
            </>
          ) : (
            "Search published courses by topic, asset class or title."
          )}
        </p>
      </header>
      <CourseCatalogue courses={data.courses} initialQuery={q} />
    </div>
  );
}
