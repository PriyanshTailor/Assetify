import "server-only";
import { randomUUID } from "node:crypto";
import { getAuthenticatedSession } from "@/features/auth/mock-adapter";
import { serverEnvironment } from "@/config/env";
import { getLearningActivitySnapshot } from "@/features/learning/learning-service";

/** Names mirror the MongoDB v2 contract; they are not endpoint names. */
export const gamificationCollectionMap = {
  users: "users",
  xpLedger: "xp_ledger",
  badges: "badges",
  challenges: "challenges",
  challengeParticipants: "challenge_participants",
  leaderboardSnapshots: "leaderboard_snapshots",
  userConceptMastery: "user_concept_mastery",
} as const;

const developmentLevelBands = [
  { level: "rookie" as const, minXp: 0, nextXp: 100 },
  { level: "analyst" as const, minXp: 100, nextXp: 300 },
  { level: "strategist" as const, minXp: 300, nextXp: 700 },
  { level: "master" as const, minXp: 700, nextXp: null },
];

const badgeCatalog = [
  {
    code: "first_lesson",
    category: "learning",
    name: "First steps",
    description: "Complete your first learning lesson.",
    iconName: "book-open",
    themeColor: "sage" as const,
    xpBonus: 0,
    criteria: { completedLessons: 1 },
    isActive: true,
  },
  {
    code: "quiz_foundations",
    category: "learning",
    name: "Careful thinker",
    description: "Pass a learning knowledge check.",
    iconName: "check-circle",
    themeColor: "brass" as const,
    xpBonus: 0,
    criteria: { passedQuizzes: 1 },
    isActive: true,
  },
  {
    code: "steady_practice",
    category: "consistency",
    name: "Steady practice",
    description: "Build a three-day learning streak.",
    iconName: "calendar-days",
    themeColor: "forest" as const,
    xpBonus: 0,
    criteria: { streakDays: 3 },
    isActive: true,
  },
  {
    code: "concept_builder",
    category: "mastery",
    name: "Concept builder",
    description: "Bring a learning concept to a strong review state.",
    iconName: "layers-3",
    themeColor: "sage" as const,
    xpBonus: 0,
    criteria: { masteryPct: 80 },
    isActive: true,
  },
];

const challengeNow = Date.now();
const sampleChallenges = [
  {
    id: "sample-challenge-weekly",
    code: "weekly-one-lesson",
    title: "One lesson, one reflection",
    description:
      "Complete a lesson and write down one question you want to explore next.",
    category: "weekly_learning",
    startsAt: new Date(challengeNow - 7 * 86400000).toISOString(),
    endsAt: new Date(challengeNow + 7 * 86400000).toISOString(),
    xpReward: 15,
    streakFreezeReward: 0,
    unlocksBadgeCode: undefined,
    milestones: [
      {
        key: "completed_lessons",
        label: "Complete one course lesson",
        targetCount: 1,
      },
    ],
    totalMilestones: 1,
    participantsCount: 0,
    isActive: true,
    cadence: "weekly" as const,
  },
  {
    id: "sample-challenge-monthly",
    code: "monthly-three-lessons",
    title: "Three thoughtful lessons",
    description:
      "Complete three lessons at a pace that works for you, then review your notes.",
    category: "monthly_learning",
    startsAt: new Date(challengeNow - 7 * 86400000).toISOString(),
    endsAt: new Date(challengeNow + 30 * 86400000).toISOString(),
    xpReward: 40,
    streakFreezeReward: 1,
    unlocksBadgeCode: undefined,
    milestones: [
      {
        key: "completed_lessons",
        label: "Complete three course lessons",
        targetCount: 3,
      },
    ],
    totalMilestones: 1,
    participantsCount: 0,
    isActive: true,
    cadence: "monthly" as const,
  },
];

type Participant = {
  id: string;
  challengeId: string;
  userId: string;
  milestonesCompleted: number;
  milestoneState: Record<
    string,
    { current: number; done: boolean; doneAt?: string }
  >;
  status: "in_progress" | "completed" | "claimed";
  joinedAt: string;
  completedAt?: string;
  claimedAt?: string;
};

const participants = new Map<string, Participant>();
const challengeLedger = new Map<
  string,
  { amount: number; createdAt: string; challengeId: string }
>();
const challengeIdempotencyKeys = new Set<string>();
const streakFreezeBalances = new Map<string, number>();
const usedStreakFreezeDates = new Map<string, Set<string>>();
const participantKey = (userId: string, challengeId: string) =>
  `${userId}:${challengeId}`;
const mockEnabled = () =>
  process.env.NODE_ENV === "development" &&
  serverEnvironment.AUTH_ADAPTER === "mock";

async function currentUserId() {
  if (!mockEnabled()) return null;
  const session = await getAuthenticatedSession();
  return session?.user.id ?? null;
}

function utcDay(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toISOString().slice(0, 10);
}

function dateOffset(date: Date, days: number) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function countStreak(activityDates: string[], freezeDates: string[]) {
  const allDays = new Set([
    ...activityDates.map((date) => utcDay(date)),
    ...freezeDates,
  ]);
  const days = [...allDays].sort().reverse();
  if (!days.length)
    return {
      current: 0,
      longest: 0,
      lastActivityDate: undefined as string | undefined,
    };
  const today = utcDay(new Date());
  const yesterday = utcDay(dateOffset(new Date(), -1));
  const newestActivity = activityDates.length
    ? activityDates
        .map((date) => utcDay(date))
        .sort()
        .at(-1)
    : undefined;
  const latestCovered = days[0];
  let longest = 1;
  let run = 1;
  let currentRun = 1;
  let currentOpen = true;
  for (let index = 1; index < days.length; index += 1) {
    const newer = new Date(`${days[index - 1]}T00:00:00.000Z`).getTime();
    const older = new Date(`${days[index]}T00:00:00.000Z`).getTime();
    if (newer - older === 86400000) {
      run += 1;
      longest = Math.max(longest, run);
      if (currentOpen) currentRun += 1;
    } else {
      run = 1;
      currentOpen = false;
    }
  }
  const current =
    latestCovered === today || latestCovered === yesterday ? currentRun : 0;
  return { current, longest, lastActivityDate: newestActivity };
}

function learningActivityDates(
  activity: NonNullable<
    Awaited<ReturnType<typeof getLearningActivitySnapshot>>
  >,
) {
  return [
    ...activity.completedLessonEvents.map((event) => event.completedAt),
    ...activity.quizAttempts.map((attempt) => attempt.attemptedAt),
  ];
}

function levelForXp(xpTotal: number) {
  const current =
    [...developmentLevelBands]
      .reverse()
      .find((band) => xpTotal >= band.minXp) ?? developmentLevelBands[0];
  return {
    level: current.level,
    minXp: current.minXp,
    nextXp: current.nextXp,
    progressPct: current.nextXp
      ? Math.round(
          ((xpTotal - current.minXp) / (current.nextXp - current.minXp)) * 100,
        )
      : 100,
  };
}

function challengeProgress(
  participant: Participant,
  challenge: (typeof sampleChallenges)[number],
  completedEvents: Array<{ lessonId: string; completedAt: string }>,
) {
  const relevant = completedEvents.filter(
    (event) => event.completedAt >= participant.joinedAt,
  ).length;
  const target = challenge.milestones[0]?.targetCount ?? 1;
  const done = relevant >= target;
  const already = participant.milestoneState.completed_lessons?.current ?? 0;
  participant.milestoneState = {
    completed_lessons: {
      current: Math.max(already, relevant),
      done: participant.status === "claimed" || done,
      ...(done
        ? { doneAt: participant.completedAt ?? new Date().toISOString() }
        : {}),
    },
  };
  if (done && participant.status === "in_progress") {
    participant.status = "completed";
    participant.completedAt = new Date().toISOString();
  }
  return { current: Math.min(relevant, target), target, completed: done };
}

export async function getGamificationOverview() {
  const userId = await currentUserId();
  const activity = await getLearningActivitySnapshot();
  if (!userId || !activity) return null;
  const challengeXp = [...challengeLedger.entries()]
    .filter(([key]) => key.startsWith(`${userId}:`))
    .reduce((sum, [, entry]) => sum + entry.amount, 0);
  const xpTotal =
    activity.xpLedger.reduce((sum, entry) => sum + entry.amount, 0) +
    challengeXp;
  const level = levelForXp(xpTotal);
  const freezeDates = [
    ...(usedStreakFreezeDates.get(userId) ?? new Set<string>()),
  ];
  const streak = countStreak(learningActivityDates(activity), freezeDates);
  const freezesLeft = streakFreezeBalances.get(userId) ?? 0;
  const badges = badgeCatalog
    .filter((badge) => badge.isActive)
    .map((badge) => {
      const earned =
        badge.code === "first_lesson"
          ? activity.completedLessonEvents.length >= 1
          : badge.code === "quiz_foundations"
            ? activity.passedQuizCount >= 1
            : badge.code === "steady_practice"
              ? streak.current >= 3
              : badge.code === "concept_builder"
                ? activity.mastery.some((concept) => concept.masteryPct >= 80)
                : false;
      return {
        ...badge,
        earned,
        earnedAt: earned
          ? badge.code === "first_lesson"
            ? activity.completedLessonEvents[0]?.completedAt
            : activity.quizAttempts[0]?.attemptedAt
          : undefined,
      };
    });
  const challengeCards = sampleChallenges
    .filter((challenge) => challenge.isActive)
    .map((challenge) => {
      const participant = participants.get(
        participantKey(userId, challenge.id),
      );
      return {
        id: challenge.id,
        code: challenge.code,
        title: challenge.title,
        description: challenge.description,
        cadence: challenge.cadence,
        xpReward: challenge.xpReward,
        streakFreezeReward: challenge.streakFreezeReward,
        milestone: challenge.milestones[0],
        isJoined: Boolean(participant),
        status: participant?.status ?? "not_joined",
        progress: participant
          ? challengeProgress(
              participant,
              challenge,
              activity.completedLessonEvents,
            )
          : {
              current: 0,
              target: challenge.milestones[0].targetCount,
              completed: false,
            },
      };
    });
  const mastery = activity.mastery.map((concept) => ({
    ...concept,
    nextReviewDue: concept.nextReviewAt
      ? new Date(concept.nextReviewAt).getTime() <= Date.now()
      : false,
  }));
  const leaderboardSnapshots = [
    {
      cohortType: "weekly" as const,
      cohortLevel: level.level,
      displayName: "Learner Willow",
      streakDays: 4,
      xpInPeriod: 95,
      rank: 1,
    },
    {
      cohortType: "weekly" as const,
      cohortLevel: level.level,
      displayName: "Learner Cedar",
      streakDays: 3,
      xpInPeriod: 80,
      rank: 2,
    },
    {
      cohortType: "weekly" as const,
      cohortLevel: level.level,
      displayName: "Learner Rowan",
      streakDays: 2,
      xpInPeriod: 55,
      rank: 3,
    },
    {
      cohortType: "monthly" as const,
      cohortLevel: level.level,
      displayName: "Learner Cedar",
      streakDays: 3,
      xpInPeriod: 280,
      rank: 1,
    },
    {
      cohortType: "monthly" as const,
      cohortLevel: level.level,
      displayName: "Learner Willow",
      streakDays: 4,
      xpInPeriod: 250,
      rank: 2,
    },
    {
      cohortType: "monthly" as const,
      cohortLevel: level.level,
      displayName: "Learner Juniper",
      streakDays: 1,
      xpInPeriod: 195,
      rank: 3,
    },
  ];
  return {
    isDevelopmentMock: true as const,
    collections: gamificationCollectionMap,
    xpTotal,
    level: level.level,
    levelProgressPct: level.progressPct,
    xpToNextLevel: level.nextXp ? Math.max(level.nextXp - xpTotal, 0) : 0,
    levelBands: developmentLevelBands,
    streakDays: streak.current,
    longestStreakDays: Math.max(streak.longest, streak.current),
    lastActivityDate: streak.lastActivityDate,
    streakFreezesLeft: freezesLeft,
    badges,
    challenges: challengeCards,
    mastery,
    leaderboardSnapshots,
    learning: {
      completedLessons: activity.completedLessonEvents.length,
      quizAttempts: activity.quizAttemptCount,
      passedQuizzes: activity.passedQuizCount,
    },
  };
}

export async function joinDevelopmentChallenge(code: string) {
  const userId = await currentUserId();
  if (!userId)
    return {
      ok: false as const,
      message: "Challenges are not connected to an account service.",
    };
  const challenge = sampleChallenges.find(
    (item) => item.code === code && item.isActive,
  );
  if (!challenge)
    return { ok: false as const, message: "This challenge is unavailable." };
  const key = participantKey(userId, challenge.id);
  if (!participants.has(key)) {
    participants.set(key, {
      id: `sample-participant-${randomUUID()}`,
      challengeId: challenge.id,
      userId,
      milestonesCompleted: 0,
      milestoneState: { completed_lessons: { current: 0, done: false } },
      status: "in_progress",
      joinedAt: new Date().toISOString(),
    });
  }
  return {
    ok: true as const,
    message: "You joined this development sample challenge.",
  };
}

export async function claimDevelopmentChallengeReward(code: string) {
  const userId = await currentUserId();
  if (!userId)
    return {
      ok: false as const,
      message: "Challenge rewards are not connected to an account service.",
    };
  const challenge = sampleChallenges.find(
    (item) => item.code === code && item.isActive,
  );
  const activity = await getLearningActivitySnapshot();
  if (!challenge || !activity)
    return { ok: false as const, message: "This challenge is unavailable." };
  const participant = participants.get(participantKey(userId, challenge.id));
  if (!participant)
    return {
      ok: false as const,
      message: "Join this challenge before claiming a reward.",
    };
  const progress = challengeProgress(
    participant,
    challenge,
    activity.completedLessonEvents,
  );
  if (!progress.completed || participant.status === "in_progress")
    return {
      ok: false as const,
      message: "Complete the verified learning milestones before claiming.",
    };
  if (participant.status === "claimed")
    return {
      ok: true as const,
      message: "This challenge reward was already claimed.",
    };
  const idempotencyKey = `challenge:${userId}:${challenge.id}:reward`;
  if (!challengeIdempotencyKeys.has(idempotencyKey)) {
    challengeIdempotencyKeys.add(idempotencyKey);
    challengeLedger.set(`${userId}:${idempotencyKey}`, {
      amount: challenge.xpReward,
      createdAt: new Date().toISOString(),
      challengeId: challenge.id,
    });
    if (challenge.streakFreezeReward > 0)
      streakFreezeBalances.set(
        userId,
        (streakFreezeBalances.get(userId) ?? 0) + challenge.streakFreezeReward,
      );
  }
  participant.status = "claimed";
  participant.claimedAt = new Date().toISOString();
  return {
    ok: true as const,
    message: `Reward claimed · ${challenge.xpReward} development XP.`,
  };
}

export async function applyDevelopmentStreakFreeze() {
  const userId = await currentUserId();
  const activity = await getLearningActivitySnapshot();
  if (!userId || !activity)
    return { ok: false as const, message: "Streak freezes are unavailable." };
  const balance = streakFreezeBalances.get(userId) ?? 0;
  if (balance < 1)
    return {
      ok: false as const,
      message: "There is no streak freeze available.",
    };
  const dates = learningActivityDates(activity)
    .map((date) => utcDay(date))
    .sort();
  const lastActivityDate = dates.at(-1);
  const yesterday = utcDay(dateOffset(new Date(), -1));
  const expectedLastActivity = utcDay(dateOffset(new Date(), -2));
  if (lastActivityDate !== expectedLastActivity)
    return {
      ok: false as const,
      message:
        "A streak freeze is only available for one missed day after recent learning activity.",
    };
  const used = usedStreakFreezeDates.get(userId) ?? new Set<string>();
  if (used.has(yesterday))
    return {
      ok: false as const,
      message: "A freeze has already been applied to that day.",
    };
  used.add(yesterday);
  usedStreakFreezeDates.set(userId, used);
  streakFreezeBalances.set(userId, balance - 1);
  return {
    ok: true as const,
    message: "One missed day was covered by a streak freeze.",
  };
}
