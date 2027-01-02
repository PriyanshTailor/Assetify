import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Map,
  Search,
  Sparkles,
} from "lucide-react";
import { getLearningCatalogue } from "@/features/learning/learning-service";
import { CourseCard } from "@/features/learning/learning-ui";
import { TerraformBackdrop } from "@/components/visuals/terraform-backdrop";
import { getServerI18n } from "@/lib/i18n/server";
import { PAGE_MESSAGES } from "@/lib/i18n/page-messages";

export const metadata: Metadata = {
  title: "Learning home",
  description: "Discover ASSETIFY courses and continue your learning path.",
};

export default async function LearningHomePage() {
  const [data, { language }] = await Promise.all([
    getLearningCatalogue(),
    getServerI18n(),
  ]);
  const lp = (PAGE_MESSAGES[language] ?? PAGE_MESSAGES.en).learnPage;
  if (!data.ok) return <LearningUnavailable />;
  const enrolled = data.courses.filter((course) => course.enrollment);
  const recommended = data.courses
    .filter((course) => !course.enrollment)
    .slice(0, 3);

  return (
    <div className="learning-page">
      <section className="learning-hero">
        <TerraformBackdrop variant="learning" />
        <div>
          <p className="learning-eyebrow">{lp.eyebrow}</p>
          <h1 className="terraform-heading">{lp.title}</h1>
          <p>{lp.copy}</p>
          <div className="learning-hero-actions">
            <Link href="/learn/courses" className="ui-button ui-button-primary">
              <Compass size={16} />
              {lp.exploreCourses}
            </Link>
            <Link href="/learn/roadmap" className="learning-text-link">
              <Map size={15} />
              {lp.viewRoadmap}
            </Link>
          </div>
        </div>
        <div className="learning-hero-mark" aria-hidden="true">
          <BookOpen size={32} />
        </div>
        {data.isDevelopmentMock && (
          <span className="learning-sample-label">{lp.previewBadge}</span>
        )}
      </section>

      <div className="learning-home-shortcuts">
        <Link href="/learn/courses" className="learning-shortcut">
          <span>
            <Search size={17} />
          </span>
          <div>
            <strong>{lp.findCourse}</strong>
            <small>{lp.findCourseSub}</small>
          </div>
          <ArrowRight size={15} />
        </Link>
        <Link href="/learn/my-courses" className="learning-shortcut">
          <span>
            <BookOpen size={17} />
          </span>
          <div>
            <strong>{lp.myCourses}</strong>
            <small>{lp.myCoursesSub}</small>
          </div>
          <ArrowRight size={15} />
        </Link>
        <Link href="/learn/roadmap" className="learning-shortcut">
          <span>
            <Sparkles size={17} />
          </span>
          <div>
            <strong>{lp.yourRoadmap}</strong>
            <small>{lp.yourRoadmapSub}</small>
          </div>
          <ArrowRight size={15} />
        </Link>
      </div>

      {enrolled.length > 0 && (
        <section className="learning-home-section">
          <div className="learning-section-heading">
            <div>
              <p className="learning-eyebrow">{lp.pickUpEyebrow}</p>
              <h2>{lp.continueLearning}</h2>
            </div>
            <Link href="/learn/my-courses">
              {lp.allMyCourses} <ArrowRight size={15} />
            </Link>
          </div>
          <div className="learning-course-grid">
            {enrolled.slice(0, 2).map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        </section>
      )}
      <section className="learning-home-section">
        <div className="learning-section-heading">
          <div>
            <p className="learning-eyebrow">{lp.curiosityEyebrow}</p>
            <h2>{lp.exploreCatalogue}</h2>
          </div>
          <Link href="/learn/courses">
            {lp.viewAllCourses} <ArrowRight size={15} />
          </Link>
        </div>
        {recommended.length ? (
          <div className="learning-course-grid">
            {recommended.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <LearningUnavailable />
        )}
      </section>
      {data.isDevelopmentMock && (
        <p className="learning-footnote">
          Sample course and lesson content is for interface evaluation only. It
          is not a published ASSETIFY curriculum.
        </p>
      )}
    </div>
  );
}

function LearningUnavailable() {
  return (
    <section className="learning-empty learning-unavailable">
      <span>
        <BookOpen size={20} />
      </span>
      <h2>Learning catalogue unavailable</h2>
      <p>
        Course discovery is not connected to a first-party learning service in
        this environment.
      </p>
    </section>
  );
}
