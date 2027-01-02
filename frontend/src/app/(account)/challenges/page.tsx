import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Check, Flag, LockKeyhole, Users } from "lucide-react";
import { getGamificationOverview } from "@/features/gamification/gamification-service";
import { ChallengeAction } from "@/features/gamification/gamification-controls";
import { getServerI18n } from "@/lib/i18n/server";
import { SUITE_MESSAGES } from "@/lib/i18n/suite-messages";

export const metadata: Metadata = {
  title: "Learning challenges",
  description: "Participate in calm, learning-focused challenges.",
};

export default async function ChallengesPage() {
  const [data, { language }] = await Promise.all([
    getGamificationOverview(),
    getServerI18n(),
  ]);
  const ch = (SUITE_MESSAGES[language] ?? SUITE_MESSAGES.en).challenges;
  if (!data)
    return (
      <section className="gamification-panel">
        <h2>{ch.title}</h2>
        <p>{ch.copy}</p>
      </section>
    );
  return (
    <div className="gamification-page">
      <p className="gamification-provenance">{ch.provenance}</p>
      <section className="gamification-challenge-intro">
        <span className="gamification-icon forest">
          <Flag size={20} />
        </span>
        <div>
          <p className="gamification-eyebrow">{ch.eyebrow}</p>
          <h1 className="terraform-heading">{ch.title}</h1>
          <p>{ch.copy}</p>
        </div>
      </section>
      <div className="gamification-challenge-grid">
        {data.challenges.map((challenge) => (
          <article
            className="gamification-panel gamification-challenge-card"
            key={challenge.code}
          >
            <div className="gamification-challenge-card-top">
              <span className="gamification-cadence">
                <CalendarDays size={15} />
                {challenge.cadence === "weekly" ? ch.weekly : ch.monthly}
              </span>
              {challenge.status === "claimed" && (
                <span className="gamification-complete">
                  <Check size={14} /> Reward claimed
                </span>
              )}
            </div>
            <h3>{challenge.title}</h3>
            <p>{challenge.description}</p>
            <div className="gamification-challenge-milestone">
              <span>{challenge.milestone.label}</span>
              <strong>
                {challenge.progress.current} / {challenge.progress.target}
              </strong>
            </div>
            <div
              className="gamification-meter"
              role="progressbar"
              aria-label={`${challenge.title} progress`}
              aria-valuemin={0}
              aria-valuemax={challenge.progress.target}
              aria-valuenow={challenge.progress.current}
            >
              <span
                style={{
                  width: `${Math.min(100, (challenge.progress.current / Math.max(challenge.progress.target, 1)) * 100)}%`,
                }}
              />
            </div>
            <div className="gamification-reward-row">
              <span>
                <strong>{challenge.xpReward}</strong> {ch.sampleXp}
              </span>
              {challenge.streakFreezeReward > 0 && (
                <span>
                  <LockKeyhole size={14} /> {challenge.streakFreezeReward}{" "}
                  {ch.freeze}
                </span>
              )}
            </div>
            <ChallengeAction code={challenge.code} status={challenge.status} />
          </article>
        ))}
      </div>
      <section className="gamification-panel gamification-leaderboard">
        <div className="gamification-section-heading">
          <div>
            <p className="gamification-eyebrow">Optional community context</p>
            <h2>Learning leaderboard</h2>
          </div>
          <Users size={21} aria-hidden="true" />
        </div>
        <p className="gamification-leaderboard-note">
          Development sample snapshot · names are fictional labels and do not
          identify account holders.
        </p>
        {(["weekly", "monthly"] as const).map((period) => (
          <div className="gamification-leaderboard-period" key={period}>
            <h3>{period === "weekly" ? "This week" : "This month"}</h3>
            <ol>
              {data.leaderboardSnapshots
                .filter((entry) => entry.cohortType === period)
                .map((entry) => (
                  <li key={`${period}-${entry.rank}`}>
                    <span className="gamification-rank">{entry.rank}</span>
                    <span className="gamification-learner-name">
                      {entry.displayName}
                    </span>
                    <span>{entry.streakDays} day streak</span>
                    <strong>{entry.xpInPeriod} XP</strong>
                  </li>
                ))}
            </ol>
          </div>
        ))}
      </section>
      <p className="gamification-source-note">
        A production leaderboard needs explicit visibility preferences, cohort
        rules, deletion handling, and server-built snapshots.{" "}
        <Link href="/progress">View your personal progress</Link>.
      </p>
    </div>
  );
}
