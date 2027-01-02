import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import { EnrolButton, FormatIcon } from "@/features/learning/learning-ui";
import { assetClassLabels } from "@/features/learning/learning-types";
import { getPublishedCourse } from "@/features/learning/learning-service";

const levelLabel = {
  rookie: "Beginner · Rookie",
  analyst: "Intermediate · Analyst",
  strategist: "Intermediate · Strategist",
  master: "Advanced · Master",
} as const;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublishedCourse(slug);
  return {
    title: data?.course.title ?? "Course details",
    description: data?.course.summary ?? "ASSETIFY learning course details.",
  };
}

export default async function CourseDetailsPage({ params }: Props) {
  const { slug } = await params;
  const data = await getPublishedCourse(slug);
  if (!data) notFound();
  const { course } = data;
  const nextLesson =
    course.lessons.find((lesson) => !lesson.completed) ?? course.lessons[0];
  const progress = course.enrollment?.progressPct ?? 0;

  return (
    <article className="learning-page learning-detail-page">
      <Link href="/learn/courses" className="learning-back-link">
        <ArrowLeft size={14} />
        Course catalogue
      </Link>
      <section className="learning-detail-hero">
        <div
          className={`learning-detail-art learning-art-${course.assetClass}`}
          aria-hidden="true"
        >
          <BookOpen size={28} />
        </div>
        <div className="learning-detail-copy">
          <div className="learning-card-meta">
            <span>{assetClassLabels[course.assetClass]}</span>
            <span>{levelLabel[course.level]}</span>
          </div>
          <h2>{course.title}</h2>
          <p>{course.summary}</p>
          <span
            className={`learning-enrolment-status${course.enrollment ? " is-enrolled" : ""}`}
          >
            {course.enrollment
              ? course.enrollment.status === "completed"
                ? "Completed"
                : course.enrollment.status === "in_progress"
                  ? "In progress"
                  : "Enrolled"
              : "Not enrolled"}
          </span>
          <div className="learning-course-stats">
            <span>
              <FormatIcon format={course.format} />
              {course.format.replaceAll("_", " and ")}
            </span>
            <span>
              <Clock3 size={14} />
              {course.estimatedMinutes} minutes
            </span>
            <span>
              <BookOpen size={14} />
              {course.lessonCount} lessons
            </span>
            <span className="learning-xp">
              <Sparkles size={14} />
              {course.totalXp} XP
            </span>
          </div>
          {course.enrollment && (
            <div className="learning-detail-progress">
              <div>
                <span>
                  {course.enrollment.completedLessonsCount} of{" "}
                  {course.lessonCount} lessons complete
                </span>
                <span>{progress}%</span>
              </div>
              <div className="learning-progress-track">
                <span style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
          <div className="learning-detail-actions">
            <EnrolButton
              slug={course.slug}
              enrolled={Boolean(course.enrollment)}
              continueHref={
                nextLesson ? `/learn/lessons/${nextLesson.slug}` : `#syllabus`
              }
            />
            <a href="#syllabus" className="learning-outline-button">
              <PlayCircle size={15} />
              Preview syllabus
            </a>
          </div>
        </div>
        {data.isDevelopmentMock && (
          <span className="learning-detail-sample">
            Development sample content
          </span>
        )}
      </section>

      <div className="learning-detail-grid">
        <section className="learning-detail-panel">
          <p className="learning-eyebrow">WHAT YOU’LL LEARN</p>
          <h3>Learning objectives</h3>
          <ul className="learning-objectives">
            {course.objectives.map((objective) => (
              <li key={objective}>
                <CheckCircle2 size={16} />
                {objective}
              </li>
            ))}
          </ul>
        </section>
        <section className="learning-detail-panel learning-scope-panel">
          <p className="learning-eyebrow">COURSE AT A GLANCE</p>
          <h3>Plan your time</h3>
          <p>
            This course includes {course.lessonCount} lessons across about{" "}
            {course.estimatedMinutes} minutes. XP is a learning reward, not a
            financial outcome.
          </p>
          <span>
            <Sparkles size={14} />
            Up to {course.totalXp} XP
          </span>
        </section>
      </div>

      <section
        className="learning-detail-panel learning-syllabus"
        id="syllabus"
      >
        <div className="learning-section-heading">
          <div>
            <p className="learning-eyebrow">COURSE PREVIEW</p>
            <h3>Lessons</h3>
          </div>
          <span>{course.lessonCount} lessons</span>
        </div>
        <ol>
          {course.lessons.map((lesson, index) => (
            <li key={lesson.id}>
              <span
                className={`learning-lesson-index${lesson.completed ? " is-complete" : ""}`}
              >
                {lesson.completed ? (
                  <CheckCircle2 size={15} />
                ) : (
                  String(index + 1).padStart(2, "0")
                )}
              </span>
              <div>
                <strong>{lesson.title}</strong>
                <small>
                  {lesson.durationMinutes} min · {lesson.xpReward} XP ·{" "}
                  {lesson.lessonType.replaceAll("_", " ")}
                </small>
              </div>
              {course.enrollment ? (
                <Link
                  href={`/learn/lessons/${lesson.slug}`}
                  aria-label={`${lesson.completed ? "Review" : "Open"} ${lesson.title}`}
                >
                  <ArrowRight size={16} />
                </Link>
              ) : (
                <span className="learning-lesson-lock">Enrol to start</span>
              )}
            </li>
          ))}
        </ol>
        {!course.enrollment && (
          <p className="learning-syllabus-note">
            Enrolment is required to open lessons and save progress.
          </p>
        )}
      </section>
      {course.enrollment && course.quizzes.length > 0 && (
        <section className="learning-detail-panel lesson-quiz-list">
          <p className="learning-eyebrow">QUIZZES & REVISION</p>
          <h3>Check your understanding</h3>
          {course.quizzes.map((quiz) => (
            <Link href={`/learn/quizzes/${quiz.slug}`} key={quiz.id}>
              <span>
                <strong>{quiz.title}</strong>
                <small>
                  {quiz.quizType.replaceAll("_", " ")} · {quiz.questionCount}{" "}
                  questions
                </small>
              </span>
              <ArrowRight size={15} />
            </Link>
          ))}
        </section>
      )}
      <Link href="/learn/my-courses" className="learning-text-link">
        <ArrowRight size={14} />
        View my courses
      </Link>
    </article>
  );
}
