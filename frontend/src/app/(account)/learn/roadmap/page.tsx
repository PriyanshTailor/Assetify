import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BookOpen, CalendarDays, CircleHelp } from "lucide-react";
import { getOnboardingData } from "@/features/auth/mock-adapter";
import { TiltCard } from "@/components/motion/micro-interactions";
import { getServerI18n } from "@/lib/i18n/server";
import { SUITE_MESSAGES } from "@/lib/i18n/suite-messages";

export const metadata: Metadata = {
  title: "Learning roadmap",
  description: "Review your ASSETIFY 90-day learning roadmap.",
};

export default async function LearningRoadmapPage() {
  const [data, { language }] = await Promise.all([
    getOnboardingData(),
    getServerI18n(),
  ]);
  const rm = (SUITE_MESSAGES[language] ?? SUITE_MESSAGES.en).roadmap;
  if (!data.ok || !data.roadmap)
    return (
      <section className="learning-empty">
        <span>
          <CircleHelp size={20} />
        </span>
        <h2>{rm.unavailableTitle}</h2>
        <p>{rm.unavailableCopy}</p>
        <Link className="ui-button ui-button-secondary" href="/onboarding">
          {rm.reviewOnboarding}
        </Link>
      </section>
    );
  const phaseLabels: Record<string, string> = {
    days_1_30: "Days 1–30",
    days_31_60: "Days 31–60",
    days_61_90: "Days 61–90",
  };
  return (
    <div className="learning-page">
      <header className="learning-page-intro">
        <Link href="/learn" className="learning-back-link">
          <ArrowLeft size={14} />
          Learning home
        </Link>
        <p className="learning-eyebrow">YOUR 90-DAY LEARNING PATH</p>
        <h1 className="terraform-heading">Learn with a steady rhythm.</h1>
        <p>
          Three phases help make room for foundations, practice and reflection.
        </p>
        {data.isDevelopmentMock && (
          <span className="learning-sample-label">
            Development mock roadmap · deterministic template
          </span>
        )}
      </header>
      <div className="learning-roadmap-phases">
        {data.roadmap.phases.map((phase, index) => (
          <TiltCard key={phase.phaseCode} maxDeg={2.5}>
            <section className="learning-roadmap-phase" style={{ height: "100%" }}>
              <span className="learning-roadmap-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <p className="learning-eyebrow">
                {phaseLabels[phase.phaseCode] ?? phase.phaseCode}
              </p>
              <h3>{phase.title}</h3>
              <p>{phase.summary}</p>
              <ul>
                {phase.items.map((item) => (
                  <li key={item.itemId}>
                    <span>
                      <BookOpen size={14} />
                    </span>
                    <div>
                      <strong>{item.title}</strong>
                      <small>
                        {item.durationMinutes} minutes ·{" "}
                        {item.itemType.replaceAll("_", " ")}
                      </small>
                    </div>
                  </li>
                ))}
              </ul>
              <span className="learning-roadmap-status">
                <CalendarDays size={14} />
                {phase.items.length} suggested learning activities
              </span>
            </section>
          </TiltCard>
        ))}
      </div>
      <p className="learning-footnote">
        Roadmap activities are learning suggestions. Course and activity
        completion is not connected to this roadmap yet.
      </p>
    </div>
  );
}
