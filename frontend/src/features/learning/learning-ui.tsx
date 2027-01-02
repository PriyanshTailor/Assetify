"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { PAGE_MESSAGES } from "@/lib/i18n/page-messages";
import { SUITE_MESSAGES } from "@/lib/i18n/suite-messages";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock3,
  Search,
  Sparkles,
  Video,
} from "lucide-react";
import {
  assetClassLabels,
  type CourseFormat,
  type LearningCourse,
} from "@/features/learning/learning-types";
import {
  enrollInCourse,
  markLessonComplete,
} from "@/features/learning/actions";

const levelLabel = {
  rookie: "Beginner · Rookie",
  analyst: "Intermediate · Analyst",
  strategist: "Intermediate · Strategist",
  master: "Advanced · Master",
} as const;

function continueHref(course: LearningCourse) {
  const next =
    course.lessons.find((lesson) => !lesson.completed) ?? course.lessons[0];
  return next ? `/learn/lessons/${next.slug}` : `/learn/courses/${course.slug}`;
}

export function CourseCatalogue({
  courses,
  initialQuery = "",
}: {
  courses: LearningCourse[];
  initialQuery?: string;
}) {
  const { language } = useLanguage();
  const lp = (PAGE_MESSAGES[language] ?? PAGE_MESSAGES.en).learnPage;
  const [query, setQuery] = useState(initialQuery);
  const [assetClass, setAssetClass] = useState("all");
  const [level, setLevel] = useState("all");
  const [format, setFormat] = useState("all");
  const [duration, setDuration] = useState("all");
  const [enrolment, setEnrolment] = useState("all");
  const [sort, setSort] = useState("title");

  const visible = useMemo(() => {
    const searched = courses.filter((course) => {
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        `${course.title} ${course.summary} ${assetClassLabels[course.assetClass]}`
          .toLowerCase()
          .includes(q);
      const matchesAsset =
        assetClass === "all" || course.assetClass === assetClass;
      const matchesLevel =
        level === "all" ||
        (level === "beginner" && course.level === "rookie") ||
        (level === "intermediate" &&
          ["analyst", "strategist"].includes(course.level)) ||
        (level === "advanced" && course.level === "master");
      const matchesFormat = format === "all" || course.format === format;
      const matchesDuration =
        duration === "all" ||
        (duration === "short" && course.estimatedMinutes < 30) ||
        (duration === "medium" &&
          course.estimatedMinutes >= 30 &&
          course.estimatedMinutes <= 60) ||
        (duration === "long" && course.estimatedMinutes > 60);
      const matchesEnrolment =
        enrolment === "all" ||
        (enrolment === "not_enrolled" && !course.enrollment) ||
        (enrolment === "enrolled" &&
          course.enrollment?.status === "not_started") ||
        (enrolment === "in_progress" &&
          course.enrollment?.status === "in_progress") ||
        (enrolment === "completed" &&
          course.enrollment?.status === "completed");
      return (
        matchesQuery &&
        matchesAsset &&
        matchesLevel &&
        matchesFormat &&
        matchesDuration &&
        matchesEnrolment
      );
    });
    return [...searched].sort((a, b) => {
      if (sort === "shortest") return a.estimatedMinutes - b.estimatedMinutes;
      if (sort === "longest") return b.estimatedMinutes - a.estimatedMinutes;
      if (sort === "xp") return b.totalXp - a.totalXp;
      return a.title.localeCompare(b.title);
    });
  }, [assetClass, courses, duration, enrolment, format, level, query, sort]);

  return (
    <div className="learning-catalogue">
      <div className="learning-filter-bar">
        <form
          className="learning-search-form"
          action="/learn/search"
          method="get"
        >
          <label className="learning-search">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">{lp.searchButton}</span>
            <input
              name="q"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={lp.searchPlaceholder}
            />
          </label>
          <button className="learning-search-submit" type="submit">
            {lp.searchButton}
          </button>
        </form>
        <label className="learning-filter">
          <span>{lp.assetClass}</span>
          <select
            value={assetClass}
            onChange={(event) => setAssetClass(event.target.value)}
          >
            <option value="all">{lp.allAssets}</option>
            {Object.entries(assetClassLabels).map(([code, name]) => (
              <option value={code} key={code}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="learning-filter">
          <span>{lp.level}</span>
          <select
            value={level}
            onChange={(event) => setLevel(event.target.value)}
          >
            <option value="all">{lp.allLevels}</option>
            <option value="beginner">Beginner · Rookie</option>
            <option value="intermediate">
              Intermediate · Analyst / Strategist
            </option>
            <option value="advanced">Advanced · Master</option>
          </select>
        </label>
        <label className="learning-filter">
          <span>{lp.format}</span>
          <select
            value={format}
            onChange={(event) => setFormat(event.target.value)}
          >
            <option value="all">{lp.allFormats}</option>
            <option value="video">Video</option>
            <option value="reading">Reading</option>
            <option value="video_and_reading">Video and reading</option>
          </select>
        </label>
        <label className="learning-filter">
          <span>{lp.duration}</span>
          <select
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
          >
            <option value="all">{lp.anyDuration}</option>
            <option value="short">Under 30 min</option>
            <option value="medium">30–60 min</option>
            <option value="long">Over 60 min</option>
          </select>
        </label>
        <label className="learning-filter">
          <span>{lp.enrolment}</span>
          <select
            value={enrolment}
            onChange={(event) => setEnrolment(event.target.value)}
          >
            <option value="all">{lp.anyStatus}</option>
            <option value="not_enrolled">Not enrolled</option>
            <option value="enrolled">Enrolled, not started</option>
            <option value="in_progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
        </label>
        <label className="learning-filter">
          <span>{lp.sort}</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="title">Course title A–Z</option>
            <option value="shortest">Shortest first</option>
            <option value="longest">Longest first</option>
            <option value="xp">XP rewards</option>
          </select>
        </label>
      </div>
      <div className="learning-results-heading">
        <p>
          {visible.length} {visible.length === 1 ? "course" : "courses"}
        </p>
        <span>{lp.publishedOnly}</span>
      </div>
      {visible.length ? (
        <div className="learning-course-grid">
          {visible.map((course) => (
            <CourseCard course={course} key={course.id} />
          ))}
        </div>
      ) : (
        <div className="learning-empty">
          <span>
            <BookOpen size={20} />
          </span>
          <h2>No courses match those filters</h2>
          <p>Try a broader search or clear one of the filters.</p>
        </div>
      )}
    </div>
  );
}

export function CourseCard({ course }: { course: LearningCourse }) {
  const { language, t } = useLanguage();
  const cc = (SUITE_MESSAGES[language] ?? SUITE_MESSAGES.en).courseCard;
  const assetLabel =
    (t.assets as Record<string, string>)[course.assetClass] ??
    assetClassLabels[course.assetClass];
  const progress = course.enrollment?.progressPct ?? 0;
  return (
    <article className="learning-course-card">
      <div
        className={`learning-course-art learning-art-${course.assetClass}`}
        aria-hidden="true"
      >
        <BookOpen size={23} />
        <span>{assetLabel}</span>
      </div>
      <div className="learning-course-body">
        <div className="learning-card-meta">
          <span>{assetLabel}</span>
          <span>{levelLabel[course.level]}</span>
        </div>
        <h2>
          <Link href={`/learn/courses/${course.slug}`}>{course.title}</Link>
        </h2>
        <p className="learning-course-summary">{course.summary}</p>
        <div className="learning-course-stats">
          <span>
            <Clock3 size={14} />
            {course.estimatedMinutes} {cc.min}
          </span>
          <span>
            <BookOpen size={14} />
            {course.lessonCount} {cc.lessons}
          </span>
          <span className="learning-xp">
            <Sparkles size={14} />
            {course.totalXp} XP
          </span>
        </div>
        {course.enrollment && (
          <div className="learning-card-progress">
            <div>
              <span>
                {course.enrollment.status === "completed"
                  ? "Completed"
                  : course.enrollment.status === "in_progress"
                    ? "In progress"
                    : "Enrolled"}
              </span>
              <span>{progress}%</span>
            </div>
            <div className="learning-progress-track">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
        <Link
          className="learning-card-link"
          href={
            course.enrollment
              ? continueHref(course)
              : `/learn/courses/${course.slug}`
          }
        >
          {course.enrollment
            ? course.enrollment.status === "completed"
              ? "Review course"
              : "Continue learning"
            : cc.viewCourse}
          <ArrowRight size={15} />
        </Link>
      </div>
    </article>
  );
}

export function EnrolButton({
  slug,
  enrolled,
  continueHref: resumeHref,
}: {
  slug: string;
  enrolled: boolean;
  continueHref: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  if (enrolled)
    return (
      <Link className="ui-button ui-button-primary" href={resumeHref}>
        Continue learning <ArrowRight size={15} />
      </Link>
    );
  return (
    <div className="learning-action-wrap">
      <button
        className="ui-button ui-button-primary"
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await enrollInCourse(slug);
            setMessage(result.message);
            if (result.ok) router.refresh();
          })
        }
      >
        {pending ? "Enrolling…" : "Enrol in course"}
        <ArrowRight size={15} />
      </button>
      {message && <span role="status">{message}</span>}
    </div>
  );
}

export function LessonCompleteButton({
  slug,
  completed,
}: {
  slug: string;
  completed: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  return (
    <div className="learning-action-wrap">
      <button
        className={`ui-button ${completed ? "ui-button-secondary" : "ui-button-primary"}`}
        type="button"
        disabled={pending || completed}
        onClick={() =>
          startTransition(async () => {
            const result = await markLessonComplete(slug);
            setMessage(result.message);
            if (result.ok) router.refresh();
          })
        }
      >
        {completed ? (
          <>
            <Check size={16} />
            Completed
          </>
        ) : pending ? (
          "Saving…"
        ) : (
          "Mark lesson complete"
        )}
      </button>
      {message && <span role="status">{message}</span>}
    </div>
  );
}

export function FormatIcon({ format }: { format: CourseFormat }) {
  return format === "reading" ? <BookOpen size={15} /> : <Video size={15} />;
}
