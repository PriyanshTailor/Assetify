import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarRange,
  ChartNoAxesCombined,
  CircleHelp,
} from "lucide-react";
import { notFound } from "next/navigation";
import { getSandboxScenarioRun } from "@/features/sandbox/sandbox-service";
import { ScenarioDecisionForm } from "@/features/sandbox/sandbox-controls";
import { formatInr, SandboxProvenance } from "@/features/sandbox/sandbox-ui";
type Props = { params: Promise<{ runId: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { runId } = await params;
  const run = await getSandboxScenarioRun(runId);
  return {
    title: run ? "Scenario learning round" : "Scenario result",
    description: "A private educational portfolio shock simulation.",
  };
}
export default async function ScenarioRunPage({ params }: Props) {
  const { runId } = await params;
  const run = await getSandboxScenarioRun(runId);
  if (!run) notFound();
  const currentRound = run.rounds[run.currentRound];
  return (
    <div className="sandbox-page">
      <SandboxProvenance />
      <Link href="/sandbox/scenarios" className="sandbox-back-link">
        <ArrowLeft size={14} /> All scenarios
      </Link>
      {run.status === "in_progress" && currentRound ? (
        <>
          <header className="sandbox-scenario-run-head">
            <p className="sandbox-eyebrow">
              DECISION ROUND {currentRound.roundNumber} OF {run.rounds.length}
            </p>
            <h2>{currentRound.headline}</h2>
            <p>{currentRound.shockSummary}</p>
            <div className="sandbox-meter">
              <span
                style={{
                  width: `${(run.currentRound / run.rounds.length) * 100}%`,
                }}
              />
            </div>
            <small>Historical dates remain hidden until the final round.</small>
          </header>
          <div className="sandbox-scenario-impact">
            <ChartNoAxesCombined size={18} />
            <div>
              <span>Illustrative portfolio shock in this round</span>
              <strong
                className={
                  currentRound.portfolioShockPct >= 0 ? "is-up" : "is-down"
                }
              >
                {currentRound.portfolioShockPct > 0 ? "+" : ""}
                {currentRound.portfolioShockPct}%
              </strong>
              <p>
                Applied by this simplified scenario, not a forecast for your
                portfolio.
              </p>
            </div>
          </div>
          <section className="sandbox-panel">
            <ScenarioDecisionForm run={run} />
          </section>
        </>
      ) : (
        <>
          <header className="sandbox-scenario-run-head is-complete">
            <span className="sandbox-complete-icon">
              <BadgeCheck size={20} />
            </span>
            <p className="sandbox-eyebrow">
              SCENARIO COMPLETE · EDUCATIONAL SIMULATION
            </p>
            <h2>{run.revealedTitle}</h2>
            <p>Your decisions are saved to this private development preview.</p>
            {run.revealedPeriodStart && run.revealedPeriodEnd && (
              <div className="sandbox-revealed-period">
                <CalendarRange size={16} /> Historical window:{" "}
                {new Date(run.revealedPeriodStart).toLocaleDateString()} –{" "}
                {new Date(run.revealedPeriodEnd).toLocaleDateString()}
              </div>
            )}
          </header>
          <div className="sandbox-scenario-result-grid">
            <article className="sandbox-panel">
              <p className="sandbox-eyebrow">SIMULATED PORTFOLIO PATH</p>
              <span>Starting virtual value</span>
              <strong>{formatInr(run.startingValueInr)}</strong>
              <span>Final virtual value</span>
              <strong>
                {formatInr(run.finalValueInr ?? run.startingValueInr)}
              </strong>
              <span>Simulated change</span>
              <strong
                className={(run.returnPct ?? 0) >= 0 ? "is-up" : "is-down"}
              >
                {run.returnPct && run.returnPct > 0 ? "+" : ""}
                {run.returnPct ?? 0}%
              </strong>
              <p className="sandbox-small">
                This is a synthetic learning path, not actual or historical
                investment performance.
              </p>
            </article>
            <article className="sandbox-panel">
              <p className="sandbox-eyebrow">COMPARISON EXAMPLES</p>
              <div className="sandbox-scenario-comparison">
                <span>Illustrative balanced baseline</span>
                <strong>
                  {formatInr(run.baseline6040ValueInr ?? run.startingValueInr)}
                </strong>
                <span>Illustrative panic-exit baseline</span>
                <strong>
                  {formatInr(run.panicExitValueInr ?? run.startingValueInr)}
                </strong>
                <span>Difference to balanced baseline</span>
                <strong>{formatInr(run.decisionAlphaInr ?? 0)}</strong>
              </div>
              <p className="sandbox-small">
                Baselines are simple fictional comparators and are not
                strategies or recommendations.
              </p>
            </article>
            <article className="sandbox-panel">
              <p className="sandbox-eyebrow">BEHAVIOURAL REFLECTION</p>
              <div className="sandbox-score-row">
                <span>Discipline indicator</span>
                <strong>{run.disciplineScore ?? 0} / 100</strong>
              </div>
              <div className="sandbox-feedback-list">
                {run.behaviouralFeedback.map((feedback, index) => (
                  <p key={`${feedback.type}-${index}`}>
                    <CircleHelp size={15} />
                    <span>
                      <strong>{feedback.title}</strong>
                      {feedback.note}
                    </span>
                  </p>
                ))}
              </div>
            </article>
          </div>
          <Link className="sandbox-next-link" href="/sandbox/scenarios">
            Try another scenario <ArrowRight size={15} />
          </Link>
        </>
      )}
    </div>
  );
}
