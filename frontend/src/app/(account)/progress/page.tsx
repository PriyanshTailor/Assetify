import type { Metadata } from "next";
import Link from "next/link";
import { Award, BookOpenCheck, Flame, Medal, Sparkles } from "lucide-react";
import { getGamificationOverview } from "@/features/gamification/gamification-service";
import { StreakFreezeAction } from "@/features/gamification/gamification-controls";
import { PageHeader } from "@/components/layout/page-header";
import { Progress } from "@/components/ui/primitives";
import {
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/motion-primitives";
import { getServerI18n } from "@/lib/i18n/server";
import { SUITE_MESSAGES } from "@/lib/i18n/suite-messages";

export const metadata: Metadata = {
  title: "Progress and mastery",
  description:
    "Review learning XP, achievements, streaks, and concept mastery.",
};

const titleCase = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

export default async function ProgressPage() {
  const [data, { language }] = await Promise.all([
    getGamificationOverview(),
    getServerI18n(),
  ]);
  const pr = (SUITE_MESSAGES[language] ?? SUITE_MESSAGES.en).progress;
  if (!data)
    return (
      <section className="gamification-panel">
        <h2>{pr.title}</h2>
        <p>{pr.provenance}</p>
      </section>
    );
  const weakConcepts = data.mastery.filter(
    (item) => item.status === "weak" || item.status === "needs_review",
  );
  return (
    <div className="gamification-page">
      <PageHeader title={pr.title} />
      <p className="gamification-provenance">{pr.provenance}</p>
      <StaggerGrid
        className="gamification-grid gamification-summary-grid"
        label={pr.title}
      >
        <StaggerItem className="gamification-panel gamification-xp-card">
          <div className="gamification-card-top">
            <span className="gamification-icon brass">
              <Sparkles size={19} />
            </span>
            <span className="gamification-eyebrow">{pr.xpEyebrow}</span>
          </div>
          <strong className="gamification-number">{data.xpTotal}</strong>
          <p>{pr.xpCopy}</p>
          <Progress
            className="gamification-meter"
            label={`${titleCase(data.level)} level progress`}
            value={data.levelProgressPct}
          />
          <div className="gamification-meter-caption">
            <span>{titleCase(data.level)}</span>
            <span>
              {data.xpToNextLevel
                ? `${data.xpToNextLevel} ${pr.xpToNext}`
                : "Top level"}
            </span>
          </div>
          <p className="gamification-small">{pr.thresholdNote}</p>
        </StaggerItem>
        <StaggerItem className="gamification-panel">
          <div className="gamification-card-top">
            <span className="gamification-icon sage">
              <Flame size={19} />
            </span>
            <span className="gamification-eyebrow">{pr.rhythmEyebrow}</span>
          </div>
          <strong className="gamification-number">
            {data.streakDays}{" "}
            <span className="gamification-unit">{pr.days}</span>
          </strong>
          <p>
            {pr.streakCopy} · {data.longestStreakDays} {pr.days}.
          </p>
          <div className="gamification-freeze">
            <span>
              {data.streakFreezesLeft} {pr.freezesAvailable}
            </span>
            <StreakFreezeAction available={data.streakFreezesLeft > 0} />
          </div>
          <p className="gamification-small">
            A freeze can cover one missed day after recent activity. It does not
            add XP.
          </p>
        </StaggerItem>
        <StaggerItem className="gamification-panel">
          <div className="gamification-card-top">
            <span className="gamification-icon forest">
              <BookOpenCheck size={19} />
            </span>
            <span className="gamification-eyebrow">Learning completed</span>
          </div>
          <strong className="gamification-number">
            {data.learning.completedLessons}
          </strong>
          <p>
            Lessons completed · {data.learning.passedQuizzes} knowledge checks
            passed.
          </p>
          <Link className="gamification-inline-link" href="/learn/courses">
            Continue learning <span aria-hidden="true">↗</span>
          </Link>
        </StaggerItem>
      </StaggerGrid>

      <section
        className="gamification-panel gamification-section"
        aria-labelledby="badges-title"
      >
        <div className="gamification-section-heading">
          <div>
            <p className="gamification-eyebrow">Recognition for learning</p>
            <h2 id="badges-title">Badge collection</h2>
          </div>
          <Award size={22} aria-hidden="true" />
        </div>
        <StaggerGrid className="gamification-badge-grid">
          {data.badges.map((badge) => (
            <StaggerItem
              className={`gamification-badge${badge.earned ? " is-earned" : " is-locked"}`}
              key={badge.code}
              aria-label={`${badge.name}, ${badge.earned ? "earned" : "locked"}`}
            >
              <span className={`gamification-icon ${badge.themeColor}`}>
                <Medal size={19} />
              </span>
              <div>
                <h3>{badge.name}</h3>
                <p>{badge.description}</p>
                <span className="gamification-badge-status">
                  {badge.earned ? "Earned" : "Keep learning to unlock"}
                </span>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      <section
        className="gamification-panel gamification-section"
        aria-labelledby="mastery-title"
      >
        <div className="gamification-section-heading">
          <div>
            <p className="gamification-eyebrow">Concept understanding</p>
            <h2 id="mastery-title">Mastery map</h2>
          </div>
          <Link className="gamification-inline-link" href="/learn/revision">
            Open review list <span aria-hidden="true">↗</span>
          </Link>
        </div>
        {data.mastery.length ? (
          <div className="gamification-mastery-list">
            {data.mastery.map((concept) => (
              <article className="gamification-mastery-row" key={concept.code}>
                <div className="gamification-mastery-copy">
                  <strong>{concept.name}</strong>
                  <span
                    className={`gamification-status status-${concept.status}`}
                  >
                    {titleCase(concept.status.replaceAll("_", " "))}
                  </span>
                  {(concept.status === "weak" ||
                    concept.status === "needs_review") && (
                    <span className="gamification-weak-label">
                      Review suggested
                    </span>
                  )}
                </div>
                <div
                  className="gamification-mastery-meter"
                  role="progressbar"
                  aria-label={`${concept.name} mastery`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={concept.masteryPct}
                >
                  <span style={{ width: `${concept.masteryPct}%` }} />
                </div>
                <span className="gamification-mastery-pct">
                  {concept.masteryPct}%
                </span>
                <span className="gamification-review-date">
                  {concept.nextReviewDue
                    ? "Review due"
                    : concept.nextReviewAt
                      ? `Next review ${new Date(concept.nextReviewAt).toLocaleDateString()}`
                      : "Review schedule pending"}
                </span>
              </article>
            ))}
          </div>
        ) : (
          <div className="gamification-empty">
            <BookOpenCheck size={22} />
            <p>Complete a knowledge check to start your concept mastery map.</p>
            <Link href="/learn/courses">Explore courses</Link>
          </div>
        )}
        {weakConcepts.length > 0 && (
          <p className="gamification-note">
            {weakConcepts.length} concept{weakConcepts.length === 1 ? "" : "s"}{" "}
            could use another calm review.{" "}
            <Link href="/learn/revision">See suggested reviews</Link>.
          </p>
        )}
      </section>
      <p className="gamification-source-note">
        Progress uses learning events and concept reviews stored in this
        development session. Backend persistence and production reward rules are
        not connected.
      </p>
    </div>
  );
}
