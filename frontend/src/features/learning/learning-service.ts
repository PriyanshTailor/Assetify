import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { getAuthenticatedSession } from "@/features/auth/mock-adapter";
import { serverEnvironment } from "@/config/env";
import {
  type AssetClassCode,
  type CourseFormat,
  type CourseLevel,
  type EnrollmentStatus,
  type LearningCourse,
  type LearningQuiz,
  type LearningQuizSummary,
  type LearningLesson,
  type QuizAttemptSummary,
  type QuizSubmissionResult,
} from "@/features/learning/learning-types";

/** Exact ownership names from database/mongodb_schema.md, not API routes. */
export const learningCollectionMap = {
  courses: "courses",
  lessons: "lessons",
  concepts: "concepts",
  enrollments: "enrollments",
  lessonProgress: "lesson_progress",
  quizAttempts: "quiz_attempts",
  xpLedger: "xp_ledger",
  assetClasses: "asset_classes",
} as const;

export type LearningCatalogueData = {
  ok: boolean;
  courses: LearningCourse[];
  isDevelopmentMock: boolean;
};

type LessonRecord = {
  id: string;
  slug: string;
  moduleNumber: number;
  lessonType: LearningLesson["lessonType"];
  title: string;
  durationMinutes: number;
  xpReward: number;
  objectives: string[];
  takeaways: string[];
  bodyMarkdown?: string;
  videoUrl?: string;
  videoDurationSec?: number;
  conceptIds: string[];
  statutoryReferences: Array<{ label: string; url?: string }>;
  status: "draft" | "in_review" | "published" | "archived";
  sortOrder: number;
};

type CourseRecord = Omit<
  LearningCourse,
  "enrollment" | "objectives" | "lessons" | "quizzes"
> & {
  status: "draft" | "in_review" | "approved" | "published" | "archived";
  publishedAt?: string;
  lessons: LessonRecord[];
};
type EnrollmentRecord = {
  status: EnrollmentStatus;
  completedLessonsCount: number;
  totalLessonsCount: number;
  progressPct: number;
  lastLessonId?: string;
};
type LessonProgressRecord = {
  status: "not_started" | "in_progress" | "completed";
  videoPositionSec: number;
  studyNotes: string;
  bookmarked: boolean;
  version: number;
  completedAt?: string;
  serverUpdatedAt: string;
};
type PrivateQuizQuestion = {
  questionId: string;
  conceptId?: string;
  stem: string;
  options: Array<{ key: string; text: string }>;
  correctOptionKey: string;
  explanation: string;
};
type PrivateQuiz = LearningQuizSummary & {
  courseId: string;
  lessonId?: string;
  passingScorePct: number;
  xpReward: number;
  isPublished: boolean;
  questions: PrivateQuizQuestion[];
};

function course(
  id: string,
  slug: string,
  assetClass: AssetClassCode,
  level: CourseLevel,
  format: CourseFormat,
  title: string,
  summary: string,
  estimatedMinutes: number,
  totalXp: number,
  lessons: CourseRecord["lessons"],
  status: CourseRecord["status"] = "published",
): CourseRecord {
  return {
    id,
    slug,
    assetClass,
    level,
    format,
    title,
    summary,
    estimatedMinutes,
    totalXp,
    lessonCount: lessons.length,
    status,
    publishedAt:
      status === "published" ? "2026-01-01T00:00:00.000Z" : undefined,
    lessons,
  };
}

function lesson(
  slug: string,
  moduleNumber: number,
  title: string,
  durationMinutes: number,
  xpReward: number,
  objectives: string[],
  sortOrder: number,
  status: LessonRecord["status"] = "published",
  lessonType: LessonRecord["lessonType"] = "reading",
  conceptIds: string[] = [],
): LessonRecord {
  return {
    id: `sample-lesson-${slug}`,
    slug,
    moduleNumber,
    lessonType,
    title,
    durationMinutes,
    xpReward,
    objectives,
    takeaways: objectives,
    bodyMarkdown: `This lesson preview covers ${objectives.join("; ").toLowerCase()}. Use the questions and references to continue your own review.`,
    conceptIds,
    statutoryReferences: [],
    status,
    sortOrder,
  };
}

// All records below are authored UI fixtures. The service never returns a
// course or lesson unless its v2 status is published.
const sampleCourses: CourseRecord[] = [
  course(
    "sample-course-01",
    "real-estate-foundations",
    "real_estate",
    "rookie",
    "video_and_reading",
    "Real estate: a clear starting point",
    "Understand ownership, location, costs and the questions to ask before evaluating a property.",
    75,
    120,
    [
      lesson(
        "property-basics",
        1,
        "What property ownership means",
        20,
        30,
        [
          "Distinguish common property interests",
          "Identify information that needs verification",
        ],
        1,
        "published",
        "video_reading",
        ["sample-concept-property-ownership"],
      ),
      lesson(
        "property-costs",
        2,
        "Costs beyond the listed price",
        25,
        40,
        [
          "Group one-time and recurring costs",
          "Describe why assumptions should be checked",
        ],
        2,
      ),
      lesson(
        "property-checklist",
        3,
        "Build a simple review checklist",
        30,
        50,
        ["Organise open questions", "Separate evidence from assumptions"],
        3,
      ),
    ],
  ),
  course(
    "sample-course-02",
    "automobile-ownership-costs",
    "automobiles",
    "analyst",
    "reading",
    "Automobiles and total ownership cost",
    "Explore depreciation, running costs and practical checks with an educational worksheet.",
    50,
    90,
    [
      lesson(
        "car-costs",
        1,
        "Map the cost of ownership",
        20,
        30,
        [
          "Identify recurring ownership costs",
          "Separate estimates from confirmed costs",
        ],
        1,
        "published",
        "video",
      ),
      lesson(
        "car-depreciation",
        2,
        "Understand depreciation assumptions",
        15,
        25,
        [
          "Explain depreciation as an estimate",
          "Compare assumptions carefully",
        ],
        2,
      ),
      lesson(
        "car-checklist",
        3,
        "Create a pre-purchase checklist",
        15,
        35,
        ["List checks that need independent confirmation"],
        3,
      ),
    ],
  ),
  course(
    "sample-course-03",
    "gold-basics",
    "gold",
    "rookie",
    "reading",
    "Gold: forms, costs and context",
    "Learn the differences between common forms of gold ownership and their associated costs.",
    35,
    60,
    [
      lesson(
        "gold-forms",
        1,
        "Common ways people hold gold",
        18,
        30,
        ["Recognise different forms of gold ownership"],
        1,
      ),
      lesson(
        "gold-costs",
        2,
        "Costs and documentation",
        17,
        30,
        ["Identify costs and records to review"],
        2,
      ),
    ],
  ),
  course(
    "sample-course-04",
    "luxury-goods-provenance",
    "luxury_goods",
    "strategist",
    "video",
    "Luxury goods: provenance and resale context",
    "Review provenance, condition and resale assumptions in a guided educational case.",
    90,
    150,
    [
      lesson(
        "luxury-provenance",
        1,
        "What provenance can and cannot tell you",
        25,
        40,
        ["Describe useful provenance records"],
        1,
      ),
      lesson(
        "luxury-condition",
        2,
        "Condition, servicing and documentation",
        25,
        40,
        ["Identify documentation gaps"],
        2,
      ),
      lesson(
        "luxury-resale",
        3,
        "Resale assumptions and uncertainty",
        40,
        70,
        ["Explain why resale outcomes are uncertain"],
        3,
      ),
    ],
  ),
  course(
    "sample-course-05",
    "stock-market-foundations",
    "stocks",
    "analyst",
    "video_and_reading",
    "Stocks: market structure and risk language",
    "Build a working vocabulary for shares, market data, uncertainty and diversification.",
    60,
    110,
    [
      lesson(
        "stock-shares",
        1,
        "What a share represents",
        20,
        35,
        ["Describe basic share ownership"],
        1,
      ),
      lesson(
        "stock-data",
        2,
        "Read a market snapshot carefully",
        20,
        35,
        ["Identify a source and observation time"],
        2,
      ),
      lesson(
        "stock-risk",
        3,
        "Risk, diversification and limits",
        20,
        40,
        ["Describe diversification limits"],
        3,
      ),
    ],
  ),
  course(
    "sample-course-06",
    "mutual-fund-basics",
    "mutual_funds",
    "rookie",
    "video",
    "Mutual funds: the first concepts",
    "Learn how pooled funds, NAV, fees and disclosures fit together.",
    45,
    80,
    [
      lesson(
        "fund-structure",
        1,
        "How a mutual fund is structured",
        15,
        25,
        ["Name key fund participants"],
        1,
      ),
      lesson(
        "fund-nav",
        2,
        "NAV and fund documents",
        15,
        25,
        ["Locate basic fund information"],
        2,
      ),
      lesson(
        "fund-fees",
        3,
        "Fees and comparison context",
        15,
        30,
        ["Recognise common fee terms"],
        3,
      ),
    ],
  ),
  course(
    "sample-course-07",
    "crypto-custody-and-risk",
    "cryptocurrency",
    "master",
    "reading",
    "Crypto custody, systems and uncertainty",
    "Examine custody models, operational risks and the limits of historical information.",
    80,
    140,
    [
      lesson(
        "crypto-systems",
        1,
        "Digital asset systems in context",
        25,
        40,
        ["Define core system terms"],
        1,
      ),
      lesson(
        "crypto-custody",
        2,
        "Custody and operational safeguards",
        25,
        45,
        ["Compare custody responsibilities"],
        2,
      ),
      lesson(
        "crypto-uncertainty",
        3,
        "Uncertainty and evidence limits",
        30,
        55,
        ["Identify limits in available evidence"],
        3,
      ),
    ],
  ),
  course(
    "sample-course-hidden",
    "unpublished-course-preview",
    "stocks",
    "master",
    "video",
    "Unpublished course fixture",
    "This text must never reach a learner session.",
    5,
    5,
    [
      lesson(
        "unpublished-lesson-preview",
        1,
        "Unpublished lesson fixture",
        5,
        5,
        ["This objective must never reach a learner session."],
        1,
        "draft",
      ),
    ],
    "draft",
  ),
  course(
    "sample-course-archived",
    "archived-course-preview",
    "gold",
    "analyst",
    "reading",
    "Archived course fixture",
    "This archived course must not appear in the learner catalogue.",
    5,
    5,
    [],
    "archived",
  ),
];

const sampleConcepts = [
  {
    _id: "sample-concept-property-ownership",
    code: "property_ownership_basics",
    assetClass: "real_estate",
    name: "Property ownership basics",
    description:
      "Differentiate common ownership interests and supporting records.",
  },
];

const privateQuizzes: PrivateQuiz[] = [
  {
    id: "sample-quiz-quick-property",
    slug: "property-quick-check",
    courseId: "sample-course-01",
    lessonId: "sample-lesson-property-basics",
    title: "Property ownership quick check",
    quizType: "quick_check",
    questionCount: 2,
    passingScorePct: 50,
    xpReward: 15,
    isPublished: true,
    questions: [
      {
        questionId: "sample-question-property-01",
        conceptId: "sample-concept-property-ownership",
        stem: "Which record should be checked to understand a property interest?",
        options: [
          { key: "a", text: "Relevant ownership and registration records" },
          { key: "b", text: "A social media post alone" },
          { key: "c", text: "A verbal claim without supporting records" },
        ],
        correctOptionKey: "a",
        explanation:
          "Ownership interests need to be checked against relevant records and applicable local processes.",
      },
      {
        questionId: "sample-question-property-02",
        stem: "How should an unverified detail be treated in an early review?",
        options: [
          { key: "a", text: "As confirmed information" },
          { key: "b", text: "As an open question that needs evidence" },
          { key: "c", text: "As irrelevant in every situation" },
        ],
        correctOptionKey: "b",
        explanation:
          "Keep assumptions separate from verified evidence and record what still needs checking.",
      },
    ],
  },
  {
    id: "sample-quiz-module-property",
    slug: "property-module-review",
    courseId: "sample-course-01",
    title: "Real estate foundations module review",
    quizType: "module_quiz",
    questionCount: 2,
    passingScorePct: 50,
    xpReward: 25,
    isPublished: true,
    questions: [
      {
        questionId: "sample-question-module-01",
        stem: "Why separate one-time and recurring costs?",
        options: [
          { key: "a", text: "To make ongoing obligations easier to review" },
          { key: "b", text: "To remove uncertainty from an estimate" },
          { key: "c", text: "To guarantee a future outcome" },
        ],
        correctOptionKey: "a",
        explanation:
          "Separating cost types helps make assumptions and ongoing obligations clearer.",
      },
      {
        questionId: "sample-question-module-02",
        stem: "What is a useful next step when key information is missing?",
        options: [
          {
            key: "a",
            text: "Record the gap and identify a source to verify it",
          },
          { key: "b", text: "Assume the missing information is favourable" },
          { key: "c", text: "Replace it with an unrelated estimate" },
        ],
        correctOptionKey: "a",
        explanation:
          "Make gaps visible and seek reliable evidence before drawing conclusions.",
      },
    ],
  },
  {
    id: "sample-quiz-spaced-foundations",
    slug: "asset-foundations-spaced-review",
    courseId: "sample-course-01",
    lessonId: "sample-lesson-property-costs",
    title: "Asset foundations spaced review",
    quizType: "spaced_repetition",
    questionCount: 2,
    passingScorePct: 50,
    xpReward: 10,
    isPublished: true,
    questions: [
      {
        questionId: "sample-question-spaced-01",
        conceptId: "sample-concept-property-ownership",
        stem: "What is the role of an estimate in a learning exercise?",
        options: [
          { key: "a", text: "A prompt to examine assumptions and uncertainty" },
          { key: "b", text: "A promise of a result" },
          { key: "c", text: "A substitute for evidence" },
        ],
        correctOptionKey: "a",
        explanation:
          "An estimate is useful only with its assumptions, limits and sources made clear.",
      },
      {
        questionId: "sample-question-spaced-02",
        conceptId: "sample-concept-property-ownership",
        stem: "What should you do with a claim that has no source?",
        options: [
          { key: "a", text: "Treat it as verified" },
          { key: "b", text: "Note that its source needs confirmation" },
          { key: "c", text: "Use it as a benchmark" },
        ],
        correctOptionKey: "b",
        explanation:
          "Claims need traceable evidence before they can be treated as verified.",
      },
    ],
  },
];

const enrollments = new Map<string, EnrollmentRecord>();
const lessonCompletions = new Map<string, Set<string>>();
const lessonProgressRecords = new Map<string, LessonProgressRecord>();
type QuizAttempt = {
  id: string;
  userId: string;
  quizId: string;
  score: number;
  maxScore: number;
  scorePct: number;
  passed: boolean;
  xpAwarded: number;
  answers: Array<{
    questionId: string;
    selectedKey: string;
    isCorrect: boolean;
  }>;
  clientMutationId: string;
  attemptedAt: string;
};
type UserConceptMasteryRecord = {
  userId: string;
  conceptId: string;
  masteryPct: number;
  repetitions: number;
  easeFactor: number;
  intervalDays: number;
  missedCount: number;
  status: "mastered" | "on_track" | "weak" | "needs_review";
  lastReviewedAt?: string;
  nextReviewAt?: string;
  history: Array<{ date: string; masteryPct: number }>;
};
const quizAttempts: QuizAttempt[] = [];
const quizMutationResults = new Map<string, QuizAttempt>();
const xpLedgerKeys = new Set<string>();
const userConceptMastery = new Map<string, UserConceptMasteryRecord>();
const mockXpLedger: Array<{
  userId: string;
  amount: number;
  sourceType: "quiz";
  sourceId: string;
  description: string;
  idempotencyKey: string;
  createdAt: string;
}> = [];
const keyFor = (userId: string, courseId: string) => `${userId}:${courseId}`;
const lessonProgressKeyFor = (userId: string, lessonId: string) =>
  `${userId}:${lessonId}`;
const conceptMasteryKeyFor = (userId: string, conceptId: string) =>
  `${userId}:${conceptId}`;
const mockEnabled = () =>
  process.env.NODE_ENV === "development" &&
  serverEnvironment.AUTH_ADAPTER === "mock";

async function activeUserId() {
  if (!mockEnabled()) return null;
  const session = await getAuthenticatedSession();
  return session?.user.id ?? null;
}

function recordConceptReview(
  userId: string,
  conceptId: string,
  isCorrect: boolean,
  reviewedAt: string,
) {
  const key = conceptMasteryKeyFor(userId, conceptId);
  const previous = userConceptMastery.get(key);
  const repetitions = (previous?.repetitions ?? 0) + 1;
  const masteryPct = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        previous
          ? previous.masteryPct * 0.7 + (isCorrect ? 100 : 0) * 0.3
          : isCorrect
            ? 70
            : 20,
      ),
    ),
  );
  const status: UserConceptMasteryRecord["status"] =
    masteryPct >= 80
      ? "mastered"
      : masteryPct >= 60
        ? "on_track"
        : masteryPct >= 35
          ? "weak"
          : "needs_review";
  const intervalDays =
    status === "mastered" ? 14 : status === "on_track" ? 3 : 1;
  const nextReview = new Date(reviewedAt);
  nextReview.setUTCDate(nextReview.getUTCDate() + intervalDays);
  const record: UserConceptMasteryRecord = {
    userId,
    conceptId,
    masteryPct,
    repetitions,
    easeFactor: 2.5,
    intervalDays,
    missedCount: (previous?.missedCount ?? 0) + (isCorrect ? 0 : 1),
    status,
    lastReviewedAt: reviewedAt,
    nextReviewAt: nextReview.toISOString(),
    history: [
      ...(previous?.history ?? []),
      { date: reviewedAt, masteryPct },
    ].slice(-20),
  };
  userConceptMastery.set(key, record);
}

function publishedRecords() {
  return sampleCourses
    .filter((item) => item.status === "published")
    .map((item) => ({
      ...item,
      lessons: item.lessons
        .filter((lessonItem) => lessonItem.status === "published")
        .map((lessonItem) => ({
          ...lessonItem,
          ...(lessonItem.videoUrl && isSafeContentUrl(lessonItem.videoUrl)
            ? { videoUrl: isSafeContentUrl(lessonItem.videoUrl) }
            : { videoUrl: undefined }),
          statutoryReferences: lessonItem.statutoryReferences.flatMap(
            (reference) => {
              if (!reference.url) return [{ label: reference.label }];
              const safeUrl = isSafeContentUrl(reference.url);
              return safeUrl
                ? [{ label: reference.label, url: safeUrl }]
                : [{ label: reference.label }];
            },
          ),
        })),
    }));
}

function isSafeContentUrl(value: string): string | undefined {
  try {
    if (value.startsWith("/") && !value.startsWith("//")) return value;
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : undefined;
  } catch {
    return undefined;
  }
}

function projectCourse(record: CourseRecord, userId: string): LearningCourse {
  const saved = enrollments.get(keyFor(userId, record.id)) ?? null;
  const lessons = record.lessons
    .filter((item) => item.status === "published")
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((item) => ({
      id: item.id,
      slug: item.slug,
      moduleNumber: item.moduleNumber,
      lessonType: item.lessonType,
      title: item.title,
      durationMinutes: item.durationMinutes,
      xpReward: item.xpReward,
      objectives: item.objectives,
      takeaways: item.takeaways,
      ...(item.bodyMarkdown ? { bodyMarkdown: item.bodyMarkdown } : {}),
      ...(item.videoUrl ? { videoUrl: item.videoUrl } : {}),
      ...(item.videoDurationSec
        ? { videoDurationSec: item.videoDurationSec }
        : {}),
      conceptReferences: item.conceptIds.flatMap((conceptId) => {
        const concept = sampleConcepts.find(
          (candidate) => candidate._id === conceptId,
        );
        return concept
          ? [
              {
                code: concept.code,
                name: concept.name,
                description: concept.description,
              },
            ]
          : [];
      }),
      statutoryReferences: item.statutoryReferences,
      status: "published" as const,
      sortOrder: item.sortOrder,
      completed: false,
      progress: null,
    }));
  const completed =
    lessonCompletions.get(keyFor(userId, record.id)) ?? new Set();
  const withProgress = lessons.map((item) => {
    const progress = lessonProgressRecords.get(
      lessonProgressKeyFor(userId, item.id),
    );
    return {
      ...item,
      completed: completed.has(item.id),
      progress: progress
        ? {
            status: progress.status,
            videoPositionSec: progress.videoPositionSec,
            bookmarked: progress.bookmarked,
            studyNotes: progress.studyNotes,
            version: progress.version,
            ...(progress.completedAt
              ? { completedAt: progress.completedAt }
              : {}),
          }
        : null,
    };
  });
  const enrollment = saved
    ? {
        status: saved.status,
        progressPct: saved.progressPct,
        completedLessonsCount: saved.completedLessonsCount,
        totalLessonsCount: lessons.length,
        ...(saved.lastLessonId ? { lastLessonId: saved.lastLessonId } : {}),
      }
    : null;
  const objectives = [
    ...new Set(withProgress.flatMap((item) => item.objectives)),
  ];
  return {
    id: record.id,
    slug: record.slug,
    assetClass: record.assetClass,
    level: record.level,
    format: record.format,
    title: record.title,
    summary: record.summary,
    totalXp: record.totalXp,
    estimatedMinutes: record.estimatedMinutes,
    lessonCount: lessons.length,
    objectives,
    lessons: withProgress,
    quizzes: privateQuizzes
      .filter(
        (quiz) =>
          quiz.isPublished &&
          quiz.courseId === record.id &&
          (!quiz.lessonId ||
            record.lessons.some(
              (lessonItem) => lessonItem.id === quiz.lessonId,
            )),
      )
      .map(({ id, slug, title, quizType, questions }) => ({
        id,
        slug,
        title,
        quizType,
        questionCount: questions.length,
      })),
    enrollment: enrollment
      ? {
          ...enrollment,
          completedLessonsCount: Math.max(
            enrollment.completedLessonsCount,
            completed.size,
          ),
        }
      : null,
  };
}

export async function getLearningCatalogue(): Promise<LearningCatalogueData> {
  const userId = await activeUserId();
  if (!userId) return { ok: false, courses: [], isDevelopmentMock: false };
  return {
    ok: true,
    courses: publishedRecords().map((record) => projectCourse(record, userId)),
    isDevelopmentMock: true,
  };
}

export async function getPublishedCourse(slug: string) {
  const userId = await activeUserId();
  if (!userId) return null;
  const record = publishedRecords().find((item) => item.slug === slug);
  return record
    ? {
        course: projectCourse(record, userId),
        isDevelopmentMock: true as const,
      }
    : null;
}

export async function getPublishedLesson(slug: string) {
  const userId = await activeUserId();
  if (!userId) return null;
  const record = publishedRecords().find((item) =>
    item.lessons.some((lessonItem) => lessonItem.slug === slug),
  );
  if (!record) return null;
  const current = projectCourse(record, userId);
  const lessonItem = current.lessons.find((item) => item.slug === slug);
  if (!lessonItem) return null;
  const completed =
    lessonCompletions.get(keyFor(userId, record.id)) ?? new Set();
  return {
    course: current,
    lesson: lessonItem,
    isCompleted: completed.has(lessonItem.id),
    quizzes: privateQuizzes
      .filter(
        (quiz) =>
          quiz.isPublished &&
          quiz.courseId === record.id &&
          quiz.lessonId === lessonItem.id,
      )
      .map(({ id, slug: quizSlug, title, quizType, questions }) => ({
        id,
        slug: quizSlug,
        title,
        quizType,
        questionCount: questions.length,
      })),
    isDevelopmentMock: true as const,
  };
}

type SafeQuiz = LearningQuiz;
type QuizSubmission = QuizSubmissionResult;

function getPublicQuiz(quiz: PrivateQuiz): SafeQuiz {
  return {
    id: quiz.id,
    slug: quiz.slug,
    title: quiz.title,
    quizType: quiz.quizType,
    questionCount: quiz.questions.length,
    passingScorePct: quiz.passingScorePct,
    xpReward: quiz.xpReward,
    questions: quiz.questions.map(({ questionId, stem, options }) => ({
      questionId,
      stem,
      options,
    })),
  };
}

function getQuizSubmission(
  quiz: PrivateQuiz,
  attempt: QuizAttempt,
): QuizSubmission {
  return {
    attemptId: attempt.id,
    score: attempt.score,
    maxScore: attempt.maxScore,
    scorePct: attempt.scorePct,
    passed: attempt.passed,
    xpAwarded: attempt.xpAwarded,
    attemptedAt: attempt.attemptedAt,
    review: quiz.questions.map((question) => {
      const answer = attempt.answers.find(
        (item) => item.questionId === question.questionId,
      );
      return {
        questionId: question.questionId,
        stem: question.stem,
        options: question.options,
        selectedKey: answer?.selectedKey ?? "",
        correctOptionKey: question.correctOptionKey,
        isCorrect: answer?.isCorrect ?? false,
        explanation: question.explanation,
      };
    }),
  };
}

export async function getPublishedQuiz(slug: string) {
  const userId = await activeUserId();
  if (!userId) return null;
  const quiz = privateQuizzes.find(
    (item) => item.slug === slug && item.isPublished,
  );
  if (!quiz) return null;
  const course = publishedRecords().find((item) => item.id === quiz.courseId);
  if (!course) return null;
  if (!enrollments.has(keyFor(userId, course.id))) return null;
  if (
    quiz.lessonId &&
    !course.lessons.some((item) => item.id === quiz.lessonId)
  )
    return null;
  const history = quizAttempts
    .filter(
      (attempt) => attempt.userId === userId && attempt.quizId === quiz.id,
    )
    .sort((a, b) => b.attemptedAt.localeCompare(a.attemptedAt))
    .slice(0, 10)
    .map(
      ({
        id,
        score,
        maxScore,
        scorePct,
        passed,
        xpAwarded,
        attemptedAt,
      }): QuizAttemptSummary => ({
        id,
        score,
        maxScore,
        scorePct,
        passed,
        xpAwarded,
        attemptedAt,
      }),
    );
  return {
    quiz: getPublicQuiz(quiz),
    courseSlug: course.slug,
    history,
    isDevelopmentMock: true as const,
  };
}

export async function submitDevelopmentQuiz(slug: string, input: unknown) {
  const userId = await activeUserId();
  if (!userId)
    return {
      ok: false as const,
      message: "Quiz submission is not connected to a backend service.",
    };
  const parsed = z
    .object({
      clientMutationId: z.string().uuid(),
      answers: z
        .array(
          z.object({
            questionId: z.string().min(1).max(100),
            selectedKey: z.string().min(1).max(30),
          }),
        )
        .min(1)
        .max(100),
    })
    .safeParse(input);
  if (!parsed.success)
    return {
      ok: false as const,
      message: "Choose an answer for each question before submitting.",
    };
  const quiz = privateQuizzes.find(
    (item) => item.slug === slug && item.isPublished,
  );
  if (!quiz || !publishedRecords().some((item) => item.id === quiz.courseId))
    return { ok: false as const, message: "This quiz is not available." };
  if (!enrollments.has(keyFor(userId, quiz.courseId)))
    return {
      ok: false as const,
      message: "Enrol in this course before attempting its quiz.",
    };
  const previousAttempt = quizMutationResults.get(parsed.data.clientMutationId);
  if (previousAttempt) {
    if (previousAttempt.userId !== userId || previousAttempt.quizId !== quiz.id)
      return {
        ok: false as const,
        message: "That submission identifier has already been used.",
      };
    return {
      ok: true as const,
      message: "This quiz submission was already recorded.",
      submission: getQuizSubmission(quiz, previousAttempt),
    };
  }
  const { answers } = parsed.data;
  if (
    answers.length !== quiz.questions.length ||
    new Set(answers.map((item) => item.questionId)).size !==
      quiz.questions.length
  )
    return {
      ok: false as const,
      message: "The submitted answers do not match this quiz.",
    };
  const answerByQuestion = new Map(
    answers.map((answer) => [answer.questionId, answer.selectedKey]),
  );
  for (const question of quiz.questions) {
    const selected = answerByQuestion.get(question.questionId);
    if (
      !selected ||
      !question.options.some((option) => option.key === selected)
    )
      return {
        ok: false as const,
        message: "One or more answer choices are invalid.",
      };
  }
  const attemptAnswers = quiz.questions.map((question) => {
    const selectedKey = answerByQuestion.get(question.questionId) ?? "";
    return {
      questionId: question.questionId,
      selectedKey,
      isCorrect: selectedKey === question.correctOptionKey,
    };
  });
  const score = attemptAnswers.filter((answer) => answer.isCorrect).length;
  const maxScore = quiz.questions.length;
  const scorePct = Math.round((score / maxScore) * 100);
  const passed = scorePct >= quiz.passingScorePct;
  const idempotencyKey = `quiz:${userId}:${quiz.id}:first-pass`;
  let xpAwarded = 0;
  const attemptId = randomUUID();
  const attemptedAt = new Date().toISOString();
  for (const answer of attemptAnswers) {
    const question = quiz.questions.find(
      (item) => item.questionId === answer.questionId,
    );
    if (question?.conceptId)
      recordConceptReview(userId, question.conceptId, answer.isCorrect, attemptedAt);
  }
  if (passed && !xpLedgerKeys.has(idempotencyKey)) {
    xpLedgerKeys.add(idempotencyKey);
    xpAwarded = quiz.xpReward;
    mockXpLedger.push({
      userId,
      amount: xpAwarded,
      sourceType: "quiz",
      sourceId: attemptId,
      description: `Passed ${quiz.title}`,
      idempotencyKey,
      createdAt: attemptedAt,
    });
  }
  const attempt: QuizAttempt = {
    id: attemptId,
    userId,
    quizId: quiz.id,
    score,
    maxScore,
    scorePct,
    passed,
    xpAwarded,
    answers: attemptAnswers,
    clientMutationId: parsed.data.clientMutationId,
    attemptedAt,
  };
  quizAttempts.push(attempt);
  quizMutationResults.set(parsed.data.clientMutationId, attempt);
  return {
    ok: true as const,
    message: "Quiz answers evaluated by the development server adapter.",
    submission: getQuizSubmission(quiz, attempt),
  };
}

export async function enrollDevelopmentCourse(slug: string) {
  const userId = await activeUserId();
  if (!userId)
    return {
      ok: false as const,
      message: "Course enrolment is not connected to a backend service.",
    };
  const record = publishedRecords().find((item) => item.slug === slug);
  if (!record)
    return { ok: false as const, message: "This course is not available." };
  const key = keyFor(userId, record.id);
  if (!enrollments.has(key)) {
    enrollments.set(key, {
      status: "not_started",
      completedLessonsCount: 0,
      totalLessonsCount: record.lessons.length,
      progressPct: 0,
    });
  }
  return {
    ok: true as const,
    message: "You are enrolled in this development preview course.",
  };
}

export async function saveDevelopmentLessonProgress(
  slug: string,
  input: unknown,
) {
  const userId = await activeUserId();
  if (!userId)
    return {
      ok: false as const,
      message: "Lesson progress is not connected to a backend service.",
    };
  const parsed = z
    .object({
      videoPositionSec: z.number().int().min(0).max(86400),
      bookmarked: z.boolean(),
      studyNotes: z.string().max(5000),
    })
    .safeParse(input);
  if (!parsed.success)
    return {
      ok: false as const,
      message: "Check your saved notes and lesson position.",
    };
  const record = publishedRecords().find((item) =>
    item.lessons.some((lessonItem) => lessonItem.slug === slug),
  );
  const lessonItem = record?.lessons.find((item) => item.slug === slug);
  if (!record || !lessonItem)
    return { ok: false as const, message: "This lesson is not available." };
  const enrollmentKey = keyFor(userId, record.id);
  if (!enrollments.has(enrollmentKey))
    return {
      ok: false as const,
      message: "Enrol in this course before saving lesson progress.",
    };
  const maximumPosition =
    lessonItem.videoDurationSec ?? lessonItem.durationMinutes * 60;
  if (parsed.data.videoPositionSec > maximumPosition)
    return {
      ok: false as const,
      message: "That video position is outside this lesson.",
    };
  const progressKey = lessonProgressKeyFor(userId, lessonItem.id);
  const previous = lessonProgressRecords.get(progressKey);
  const updatedAt = new Date().toISOString();
  const progress: LessonProgressRecord = {
    status: previous?.status === "completed" ? "completed" : "in_progress",
    videoPositionSec: parsed.data.videoPositionSec,
    bookmarked: parsed.data.bookmarked,
    studyNotes: parsed.data.studyNotes,
    version: (previous?.version ?? 0) + 1,
    ...(previous?.completedAt ? { completedAt: previous.completedAt } : {}),
    serverUpdatedAt: updatedAt,
  };
  lessonProgressRecords.set(progressKey, progress);
  const enrollment = enrollments.get(enrollmentKey);
  if (enrollment && enrollment.status === "not_started") {
    enrollment.status = "in_progress";
    enrollment.lastLessonId = lessonItem.id;
  }
  return {
    ok: true as const,
    message: "Lesson progress saved in this development preview.",
    progress: {
      status: progress.status,
      videoPositionSec: progress.videoPositionSec,
      bookmarked: progress.bookmarked,
      studyNotes: progress.studyNotes,
      version: progress.version,
      ...(progress.completedAt ? { completedAt: progress.completedAt } : {}),
    },
  };
}

export async function completeDevelopmentLesson(slug: string) {
  const userId = await activeUserId();
  if (!userId)
    return {
      ok: false as const,
      message: "Lesson progress is not connected to a backend service.",
    };
  const record = publishedRecords().find((item) =>
    item.lessons.some((lessonItem) => lessonItem.slug === slug),
  );
  if (!record)
    return { ok: false as const, message: "This lesson is not available." };
  const enrollmentKey = keyFor(userId, record.id);
  if (!enrollments.has(enrollmentKey))
    return {
      ok: false as const,
      message: "Enrol in this course before saving lesson progress.",
    };
  const lessonItem = record.lessons.find((item) => item.slug === slug);
  if (!lessonItem)
    return { ok: false as const, message: "This lesson is not available." };
  const completed = lessonCompletions.get(enrollmentKey) ?? new Set<string>();
  completed.add(lessonItem.id);
  lessonCompletions.set(enrollmentKey, completed);
  const progressKey = lessonProgressKeyFor(userId, lessonItem.id);
  const previousProgress = lessonProgressRecords.get(progressKey);
  const completedAt = previousProgress?.completedAt ?? new Date().toISOString();
  lessonProgressRecords.set(progressKey, {
    status: "completed",
    videoPositionSec: previousProgress?.videoPositionSec ?? 0,
    studyNotes: previousProgress?.studyNotes ?? "",
    bookmarked: previousProgress?.bookmarked ?? false,
    version: (previousProgress?.version ?? 0) + 1,
    completedAt,
    serverUpdatedAt: completedAt,
  });
  const enrollment = enrollments.get(enrollmentKey);
  if (enrollment) {
    enrollment.completedLessonsCount = completed.size;
    enrollment.totalLessonsCount = record.lessons.length;
    enrollment.progressPct = Math.round(
      (completed.size / Math.max(record.lessons.length, 1)) * 100,
    );
    enrollment.status =
      completed.size >= record.lessons.length ? "completed" : "in_progress";
    enrollment.lastLessonId = lessonItem.id;
  }
  return {
    ok: true as const,
    message: "Lesson progress saved in this development preview.",
  };
}

export async function getLearningActivitySnapshot() {
  const userId = await activeUserId();
  if (!userId) return null;
  const completedLessonEvents: Array<{ lessonId: string; completedAt: string }> = [];
  for (const record of publishedRecords()) {
    for (const lessonItem of record.lessons) {
      const progress = lessonProgressRecords.get(
        lessonProgressKeyFor(userId, lessonItem.id),
      );
      if (progress?.completedAt)
        completedLessonEvents.push({
          lessonId: lessonItem.id,
          completedAt: progress.completedAt,
        });
    }
  }
  const userAttempts = quizAttempts.filter((attempt) => attempt.userId === userId);
  const mastery = [...userConceptMastery.values()]
    .filter((record) => record.userId === userId)
    .flatMap((record) => {
      const concept = sampleConcepts.find((item) => item._id === record.conceptId);
      return concept
        ? [{
            code: concept.code,
            name: concept.name,
            description: concept.description,
            masteryPct: record.masteryPct,
            repetitions: record.repetitions,
            missedCount: record.missedCount,
            status: record.status,
            lastReviewedAt: record.lastReviewedAt,
            nextReviewAt: record.nextReviewAt,
            history: record.history,
          }]
        : [];
    });
  return {
    isDevelopmentMock: true as const,
    completedLessonEvents,
    quizAttemptCount: userAttempts.length,
    passedQuizCount: userAttempts.filter((attempt) => attempt.passed).length,
    quizAttempts: userAttempts.map((attempt) => ({
      quizId: attempt.quizId,
      attemptedAt: attempt.attemptedAt,
      passed: attempt.passed,
      scorePct: attempt.scorePct,
    })),
    xpLedger: mockXpLedger
      .filter((record) => record.userId === userId)
      .map(({ amount, sourceType, sourceId, description, idempotencyKey, createdAt }) => ({
        amount,
        sourceType,
        sourceId,
        description,
        idempotencyKey,
        createdAt,
      })),
    mastery,
  };
}
