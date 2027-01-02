export type AssetClassCode =
  | "real_estate"
  | "automobiles"
  | "gold"
  | "luxury_goods"
  | "stocks"
  | "mutual_funds"
  | "cryptocurrency";
export type CourseLevel = "rookie" | "analyst" | "strategist" | "master";
export type CourseFormat = "video" | "reading" | "video_and_reading";
export type EnrollmentStatus = "not_started" | "in_progress" | "completed";

export type LearningLesson = {
  id: string;
  slug: string;
  moduleNumber: number;
  lessonType:
    "video" | "reading" | "quiz" | "video_reading" | "final_assessment";
  title: string;
  durationMinutes: number;
  xpReward: number;
  objectives: string[];
  status: "published";
  sortOrder: number;
  completed: boolean;
  takeaways: string[];
  bodyMarkdown?: string;
  videoUrl?: string;
  videoDurationSec?: number;
  conceptReferences: Array<{
    code: string;
    name: string;
    description?: string;
  }>;
  statutoryReferences: Array<{ label: string; url?: string }>;
  progress: {
    status: "not_started" | "in_progress" | "completed";
    videoPositionSec: number;
    bookmarked: boolean;
    studyNotes: string;
    version: number;
    completedAt?: string;
  } | null;
};

export type LearningQuizSummary = {
  id: string;
  slug: string;
  title: string;
  quizType: "quick_check" | "module_quiz" | "spaced_repetition";
  questionCount: number;
};

export type LearningQuiz = LearningQuizSummary & {
  passingScorePct: number;
  xpReward: number;
  questions: Array<{
    questionId: string;
    stem: string;
    options: Array<{ key: string; text: string }>;
  }>;
};

export type QuizSubmissionResult = {
  attemptId: string;
  score: number;
  maxScore: number;
  scorePct: number;
  passed: boolean;
  xpAwarded: number;
  attemptedAt: string;
  review: Array<{
    questionId: string;
    stem: string;
    options: Array<{ key: string; text: string }>;
    selectedKey: string;
    correctOptionKey: string;
    isCorrect: boolean;
    explanation: string;
  }>;
};

export type QuizAttemptSummary = {
  id: string;
  score: number;
  maxScore: number;
  scorePct: number;
  passed: boolean;
  xpAwarded: number;
  attemptedAt: string;
};

export type LearningCourse = {
  id: string;
  slug: string;
  assetClass: AssetClassCode;
  level: CourseLevel;
  format: CourseFormat;
  title: string;
  summary: string;
  totalXp: number;
  estimatedMinutes: number;
  lessonCount: number;
  objectives: string[];
  lessons: LearningLesson[];
  quizzes: LearningQuizSummary[];
  enrollment: null | {
    status: EnrollmentStatus;
    progressPct: number;
    completedLessonsCount: number;
    totalLessonsCount: number;
    lastLessonId?: string;
  };
};

export const assetClassLabels: Record<AssetClassCode, string> = {
  real_estate: "Real Estate",
  automobiles: "Automobiles",
  gold: "Gold",
  luxury_goods: "Luxury Goods",
  stocks: "Stocks",
  mutual_funds: "Mutual Funds",
  cryptocurrency: "Cryptocurrency",
};
