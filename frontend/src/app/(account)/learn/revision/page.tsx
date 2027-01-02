import type { Metadata } from "next";
import Link from "next/link";
import { Brain, CalendarClock, CircleCheck, RotateCcw } from "lucide-react";
import { getGamificationOverview } from "@/features/gamification/gamification-service";
import { getServerI18n } from "@/lib/i18n/server";
import { SUITE_MESSAGES } from "@/lib/i18n/suite-messages";

export const metadata: Metadata = {
  title: "Concept review",
  description: "Review concepts using spaced-repetition reminders.",
};

export default async function RevisionPage() {
  const [data, { language }] = await Promise.all([
    getGamificationOverview(),
    getServerI18n(),
  ]);
  const rv = (SUITE_MESSAGES[language] ?? SUITE_MESSAGES.en).revision;
  if (!data)
    return (
      <section className="gamification-panel">
        <h2>{rv.emptyTitle}</h2>
        <p>{rv.emptyCopy}</p>
      </section>
    );
  const concepts = [...data.mastery].sort(
    (a, b) => Number(b.nextReviewDue) - Number(a.nextReviewDue),
  );
  return (
    <div className="gamification-page">
      <p className="gamification-provenance">{rv.provenance}</p>
      <section className="gamification-challenge-intro">
        <span className="gamification-icon sage">
          <Brain size={20} />
        </span>
        <div>
          <p className="gamification-eyebrow">{rv.eyebrow}</p>
          <h1 className="terraform-heading">{rv.title}</h1>
          <p>{rv.copy}</p>
        </div>
      </section>
      {concepts.length ? (
        <div className="gamification-review-grid">
          {concepts.map((concept) => (
            <article
              className="gamification-panel gamification-review-card"
              key={concept.code}
            >
              <div className="gamification-review-card-head">
                <span
                  className={`gamification-status status-${concept.status}`}
                >
                  {concept.status.replaceAll("_", " ")}
                </span>
                {concept.nextReviewDue ? (
                  <span className="gamification-review-due">
                    <CalendarClock size={15} />
                    Suggested review
                  </span>
                ) : (
                  <span className="gamification-review-scheduled">
                    <CircleCheck size={15} />
                    On schedule
                  </span>
                )}
              </div>
              <h3>{concept.name}</h3>
              <p>{concept.description}</p>
              <div
                className="gamification-meter"
                role="progressbar"
                aria-label={`${concept.name} mastery`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={concept.masteryPct}
              >
                <span style={{ width: `${concept.masteryPct}%` }} />
              </div>
              <div className="gamification-meter-caption">
                <span>Mastery</span>
                <span>{concept.masteryPct}%</span>
              </div>
              <p className="gamification-small">
                {concept.repetitions} review
                {concept.repetitions === 1 ? "" : "s"} · {concept.missedCount}{" "}
                missed response{concept.missedCount === 1 ? "" : "s"}
              </p>
              <Link
                className="gamification-button gamification-button-link"
                href="/learn/courses"
              >
                Review with a course <RotateCcw size={15} />
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <section className="gamification-panel gamification-empty">
          <Brain size={23} />
          <h2>{rv.emptyTitle}</h2>
          <p>{rv.emptyCopy}</p>
          <Link href="/learn/courses">{rv.exploreCourses}</Link>
        </section>
      )}
      <p className="gamification-source-note">{rv.footerNote}</p>
    </div>
  );
}
