import type { Metadata } from "next";
import { CalendarDays, Eye, ShieldAlert } from "lucide-react";
import { getSandboxOverview } from "@/features/sandbox/sandbox-service";
import { StartScenarioButton } from "@/features/sandbox/sandbox-controls";
import { SandboxPageTop } from "@/features/sandbox/sandbox-ui";
export const metadata: Metadata = {
  title: "Historical shock scenarios",
  description:
    "Practice portfolio decisions in masked-date educational scenarios.",
};
export default async function SandboxScenariosPage() {
  const data = await getSandboxOverview();
  if (!data)
    return (
      <section className="sandbox-empty">
        <h2>Scenarios unavailable</h2>
        <p>Sign in to open the sandbox learning lab.</p>
      </section>
    );
  return (
    <div className="sandbox-page">
      <SandboxPageTop
        eyebrow="BEHAVIOURAL LEARNING LAB"
        title="Shock scenarios"
        detail="Respond to a sequence of simulated market conditions, then review the choices and assumptions."
        active="scenarios"
      />
      <div className="sandbox-scenario-privacy">
        <Eye size={16} />
        <span>
          Some historical dates stay hidden until you finish each decision
          round.
        </span>
      </div>
      {data.scenarios.length ? (
        data.scenarios.map((scenario) => (
          <article
            className="sandbox-panel sandbox-scenario-card"
            key={scenario.code}
          >
            <div className="sandbox-scenario-card-title">
              <span className="sandbox-scenario-symbol">
                <ShieldAlert size={19} />
              </span>
              <div>
                <p className="sandbox-eyebrow">MASKED HISTORICAL WINDOW</p>
                <h3>{scenario.maskedTitle}</h3>
              </div>
              <span className="sandbox-scenario-rounds">
                <CalendarDays size={14} />
                {scenario.rounds} rounds
              </span>
            </div>
            <p>{scenario.description}</p>
            <p className="sandbox-masked-window">
              <Eye size={14} />
              {scenario.maskedWindowLabel}
            </p>
            <ul>
              {scenario.sensitivityNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
            <StartScenarioButton code={scenario.code} />
          </article>
        ))
      ) : (
        <section className="sandbox-empty">
          <h2>No active scenarios</h2>
          <p>Scenario data is currently unavailable.</p>
        </section>
      )}
      <p className="sandbox-caption">
        Scenario results use simplified synthetic paths. Behavioural feedback is
        for reflection, not a judgement about the learner or a recommendation.
      </p>
    </div>
  );
}
