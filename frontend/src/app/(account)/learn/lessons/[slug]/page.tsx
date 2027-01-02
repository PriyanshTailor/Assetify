import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock3,
  Sparkles,
} from "lucide-react";
import { getPublishedLesson } from "@/features/learning/learning-service";
import { assetClassLabels } from "@/features/learning/learning-types";
import {
  EnrolButton,
  LessonCompleteButton,
} from "@/features/learning/learning-ui";
import { LessonStudyPanel } from "@/features/learning/lesson-player";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublishedLesson(slug);
  return {
    title: data?.lesson.title ?? "Lesson",
    description: data?.course.title ?? "ASSETIFY lesson",
  };
}

export default async function LessonPage({ params }: Props) {
  const { slug } = await params;
  const data = await getPublishedLesson(slug);
  if (!data) notFound();
  const { course, lesson } = data;
  const previous = [...course.lessons]
    .reverse()
    .find((item) => item.sortOrder < lesson.sortOrder);
  const next = course.lessons.find((item) => item.sortOrder > lesson.sortOrder);
  const enrolled = Boolean(course.enrollment);

  return (
    <article className="learning-page learning-lesson-page">
      <Link
        href={`/learn/courses/${course.slug}`}
        className="learning-back-link"
      >
        <ArrowLeft size={14} />
        {course.title}
      </Link>
      <header className="learning-lesson-header">
        <p className="learning-eyebrow">
          {assetClassLabels[course.assetClass]} · LESSON {lesson.moduleNumber}
        </p>
        <h2>{lesson.title}</h2>
        <p>{course.title}</p>
        <div className="learning-course-stats">
          <span>
            <Clock3 size={14} />
            {lesson.durationMinutes} minutes
          </span>
          <span className="learning-xp">
            <Sparkles size={14} />
            {lesson.xpReward} XP
          </span>
        </div>
        {data.isDevelopmentMock && (
          <span className="learning-sample-label">
            Development sample lesson preview
          </span>
        )}
      </header>
      <div className="learning-lesson-layout">
        <LessonStudyPanel lesson={lesson} enrolled={enrolled} />
        <aside className="learning-detail-panel learning-lesson-aside">
          <p className="learning-eyebrow">COURSE PROGRESS</p>
          <h3>
            {course.enrollment
              ? `${course.enrollment.completedLessonsCount} of ${course.lessonCount} complete`
              : "Not enrolled"}
          </h3>
          {course.enrollment && (
            <div className="learning-progress-track">
              <span style={{ width: `${course.enrollment.progressPct}%` }} />
            </div>
          )}
          {enrolled ? (
            <LessonCompleteButton
              slug={lesson.slug}
              completed={data.isCompleted}
            />
          ) : (
            <>
              <p>Enrol to save progress and open the full lesson path.</p>
              <EnrolButton
                slug={course.slug}
                enrolled={false}
                continueHref={`/learn/lessons/${lesson.slug}`}
              />
            </>
          )}
        </aside>
      </div>
      <nav className="learning-lesson-next" aria-label="Lesson navigation">
        {previous ? (
          <Link href={`/learn/lessons/${previous.slug}`}>
            <ArrowLeft size={14} />
            Previous lesson
          </Link>
        ) : (
          <span />
        )}
        <Link href={`/learn/courses/${course.slug}`}>
          <BookOpen size={15} />
          Course syllabus
        </Link>
        {next && (
          <Link href={`/learn/lessons/${next.slug}`}>
            Next lesson <ArrowRight size={15} />
          </Link>
        )}
      </nav>
      {enrolled && data.quizzes.length > 0 && (
        <section className="learning-detail-panel lesson-quiz-list">
          <p className="learning-eyebrow">CHECK YOUR UNDERSTANDING</p>
          <h3>Lesson quizzes</h3>
          {data.quizzes.map((quiz) => (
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
    </article>
  );
}
