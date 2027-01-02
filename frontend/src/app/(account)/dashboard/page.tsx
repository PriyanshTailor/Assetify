import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  BriefcaseBusiness,
  Calculator,
  CalendarDays,
  ChartNoAxesCombined,
  CircleHelp,
  Compass,
  Flame,
  GraduationCap,
  Layers3,
  Map,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import { getDashboardOverview } from "@/features/dashboard/dashboard-service";
import { PageHeader } from "@/components/layout/page-header";
import { TerraformBackdrop } from "@/components/visuals/terraform-backdrop";
import { Module3DAccent } from "@/components/visuals/module-3d-accent";
import { AssetClassGraphic } from "@/components/visuals/asset-graphics";
import { getServerI18n } from "@/lib/i18n/server";
import { AnimatedProgressBar } from "@/components/motion/interactive-card";
import {
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from "@/components/motion/motion-primitives";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your ASSETIFY learning dashboard and roadmap.",
};

function StateNote({
  title,
  detail,
  icon: Icon = CircleHelp,
}: {
  title: string;
  detail: string;
  icon?: typeof CircleHelp;
}) {
  return (
    <div className="dash-state-note">
      <span className="dash-state-icon" aria-hidden="true">
        <Icon size={18} />
      </span>
      <div>
        <strong>{title}</strong>
        <p>{detail}</p>
      </div>
    </div>
  );
}

function Panel({
  title,
  eyebrow,
  icon: Icon,
  action,
  children,
  className = "",
}: {
  title: string;
  eyebrow?: string;
  icon: typeof BookOpen;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <RevealSection className={`dash-panel ${className}`}>
      <header className="dash-panel-heading">
        <div className="dash-panel-title-wrap">
          <span className="dash-panel-icon" aria-hidden="true">
            <Icon size={17} />
          </span>
          <div>
            {eyebrow && <p className="dash-eyebrow">{eyebrow}</p>}
            <h2>{title}</h2>
          </div>
        </div>
        {action}
      </header>
      {children}
    </RevealSection>
  );
}

function SectionLink({ href, children }: { href: string; children: string }) {
  return (
    <Link className="dash-section-link" href={href}>
      {children} <ArrowRight size={14} aria-hidden="true" />
    </Link>
  );
}

function Roadmap({
  phases,
  sample,
}: {
  phases: Array<{
    phaseCode: string;
    title: string;
    summary: string;
    items: Array<{ itemId: string; title: string; status: string }>;
  }>;
  sample: boolean;
}) {
  const labels: Record<string, string> = {
    days_1_30: "Days 1–30",
    days_31_60: "Days 31–60",
    days_61_90: "Days 61–90",
  };
  return (
    <div className="dash-roadmap-list">
      {phases.map((phase, index) => (
        <article className="dash-roadmap-phase" key={phase.phaseCode}>
          <span
            className={`dash-roadmap-marker${index === 0 ? " is-current" : ""}`}
          >
            {index + 1}
          </span>
          <div className="dash-roadmap-copy">
            <div className="dash-roadmap-meta">
              <span>{labels[phase.phaseCode] ?? phase.phaseCode}</span>
              {index === 0 && (
                <span className="dash-current-label">Current focus</span>
              )}
            </div>
            <h3>{phase.title}</h3>
            <p>{phase.summary}</p>
            <ul>
              {phase.items.slice(0, 2).map((item) => (
                <li key={item.itemId}>
                  <span aria-hidden="true" />
                  {item.title}
                </li>
              ))}
            </ul>
          </div>
        </article>
      ))}
      {sample && (
        <p className="dash-provenance">
          Development mock roadmap · deterministic template
        </p>
      )}
    </div>
  );
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: Promise<{ notice?: string }>;
}) {
  const [{ notice } = {}, data, { t }] = await Promise.all([
    searchParams ?? Promise.resolve<{ notice?: string }>({}),
    getDashboardOverview(),
    getServerI18n(),
  ]);
  const d = t.dashboard;
  if (!data) {
    return (
      <div className="dashboard-home">
        <PageHeader title={d.title} />
        <section className="dash-panel" role="alert">
          <StateNote
            title={t.errors.dashboardErrorTitle}
            detail={t.errors.dashboardErrorDetail}
            icon={CircleHelp}
          />
          <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem", flexWrap: "wrap" }}>
            <Link href="/dashboard" className="ui-button ui-button-primary">
              {t.common.tryAgain}
            </Link>
            <Link href="/learn" className="ui-button ui-button-secondary">
              {t.learning.hubTitle}
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const firstName = data.user.name.trim().split(/\s+/)[0] ?? "there";
  const pace = {
    light_20m: "Light · about 20 minutes a day",
    balanced_35m: "Balanced · about 35 minutes a day",
    deep_60m: "Deep · about 60 minutes a day",
  }[data.roadmap?.pace ?? "balanced_35m"];
  const interested = new Set(data.user.interests.map((item) => item.code));

  return (
    <div className="dashboard-home">
      {notice === "staff-access-required" && (
        <div className="ui-alert ui-alert-warning" role="status">
          Staff console access requires an administrator or content editor role.
          You have been returned to your learner dashboard.
        </div>
      )}
      {!data.onboardingComplete && (
        <div className="ui-alert ui-alert-info" role="status" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap", marginBottom: "1rem" }}>
          <span>{d.setupBanner}</span>
          <Link href="/onboarding" className="ui-button ui-button-primary ui-button-sm">
            {d.continueSetup}
          </Link>
        </div>
      )}
      <RevealSection className="dash-hero">
        <TerraformBackdrop variant="dashboard" />
        <div className="dash-hero-copy">
          <p className="dash-eyebrow">{t.learning.hubEyebrow}</p>
          <h1 className="terraform-heading" style={{ color: "#ffffff", margin: 0, fontSize: "clamp(1.9rem, 3vw, 2.65rem)", fontWeight: 800, lineHeight: 1.15 }}>
            {d.welcomePrefix} {firstName}.
          </h1>
          <p>{d.welcomeCopy}</p>
          <div className="dash-hero-actions">
            <Link href="/learn/courses" className="ui-button ui-button-primary">
              <BookOpen size={16} aria-hidden="true" /> {d.continueLearning}
            </Link>
            <Link href="/onboarding" className="dash-quiet-link">
              {d.reviewRoadmap}
            </Link>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap", position: "relative", zIndex: 1 }}>
          <Module3DAccent variant="dashboard" />
          <div className="dash-goal-note">
            <span aria-hidden="true">
              <Compass size={17} />
            </span>
            <small>{d.yourGoal}</small>
            <strong>{data.user.goal}</strong>
            <em>{pace}</em>
          </div>
        </div>
        {data.isDevelopmentMock && (
          <span className="dash-sample-pill">Development sample</span>
        )}
      </RevealSection>

      <section className="tf-launchpad-grid" aria-label={d.exploreSeven}>
        <Link href="/learn/courses" className="tf-launch-card tone-forest">
          <span className="tf-launch-icon" aria-hidden="true">
            <BookOpen size={20} />
          </span>
          <small>{d.stepLearnTag}</small>
          <strong>{d.stepLearnTitle}</strong>
          <p>{d.stepLearnDesc}</p>
          <span className="tf-launch-link">
            {d.stepLearnCta} <ArrowRight size={14} aria-hidden="true" />
          </span>
        </Link>
        <Link href="/tools" className="tf-launch-card tone-brass">
          <span className="tf-launch-icon" aria-hidden="true">
            <Calculator size={20} />
          </span>
          <small>{d.stepCalcTag}</small>
          <strong>{d.stepCalcTitle}</strong>
          <p>{d.stepCalcDesc}</p>
          <span className="tf-launch-link">
            {d.stepCalcCta} <ArrowRight size={14} aria-hidden="true" />
          </span>
        </Link>
        <Link href="/sandbox" className="tf-launch-card tone-terracotta">
          <span className="tf-launch-icon" aria-hidden="true">
            <BriefcaseBusiness size={20} />
          </span>
          <small>{d.stepSandboxTag}</small>
          <strong>{d.stepSandboxTitle}</strong>
          <p>{d.stepSandboxDesc}</p>
          <span className="tf-launch-link">
            {d.stepSandboxCta} <ArrowRight size={14} aria-hidden="true" />
          </span>
        </Link>
        <Link href="/ai/advisor" className="tf-launch-card tone-sage">
          <span className="tf-launch-icon" aria-hidden="true">
            <Bot size={20} />
          </span>
          <small>{d.stepAskTag}</small>
          <strong>{d.stepAskTitle}</strong>
          <p>{d.stepAskDesc}</p>
          <span className="tf-launch-link">
            {d.stepAskCta} <ArrowRight size={14} aria-hidden="true" />
          </span>
        </Link>
      </section>

      <StaggerGrid className="dash-summary-grid" label="Learning summary">
        <StaggerItem className="dash-summary-card">
          <span className="dash-summary-icon sage">
            <BookOpen size={18} />
          </span>
          <small>LEARNING PROGRESS</small>
          <strong>0% started</strong>
          <AnimatedProgressBar value={0} label="Overall learning progress" />
          <span>Course activity is not connected</span>
        </StaggerItem>
        <StaggerItem className="dash-summary-card">
          <span className="dash-summary-icon brass">
            <Star size={18} />
          </span>
          <small>XP &amp; LEVEL</small>
          <strong>Not tracked yet</strong>
          <span>Progress rewards need a backend</span>
        </StaggerItem>
        <StaggerItem className="dash-summary-card">
          <span className="dash-summary-icon terracotta">
            <Flame size={18} />
          </span>
          <small>LEARNING STREAK</small>
          <strong>Not available</strong>
          <span>No activity history is connected</span>
        </StaggerItem>
        <StaggerItem className="dash-summary-card">
          <span className="dash-summary-icon forest">
            <Award size={18} />
          </span>
          <small>BADGES</small>
          <strong>Ready when you are</strong>
          <span>Complete learning activities to begin</span>
        </StaggerItem>
      </StaggerGrid>

      <div className="dash-main-grid">
        <div className="dash-primary-column">
          <Panel
            title="Your 90-day roadmap"
            eyebrow="A STEADY PATH FORWARD"
            icon={Map}
            action={
              <SectionLink href="/onboarding">View preferences</SectionLink>
            }
            className="dash-roadmap-panel"
          >
            {data.roadmap ? (
              <Roadmap
                phases={data.roadmap.phases}
                sample={data.isDevelopmentMock}
              />
            ) : (
              <StateNote
                title="Your roadmap is waiting"
                detail="Choose a learning pace and review your roadmap."
                icon={Map}
              />
            )}
          </Panel>

          <Panel
            title="Continue learning"
            eyebrow="PICK UP WHERE YOU LEFT OFF"
            icon={BookOpen}
          >
            {data.widgets.learning === "empty" ? (
              <StateNote
                title="Your learning shelf is clear"
                detail="Explore the course library when you’re ready to begin."
              />
            ) : (
              <StateNote
                title="Learning data is unavailable"
                detail="Course progress will appear when the learning service is connected."
              />
            )}
            <SectionLink href="/learn/courses">Explore learning</SectionLink>
          </Panel>

          <Panel
            title="Explore seven asset classes"
            eyebrow="LEARN ACROSS ASSETS"
            icon={Layers3}
          >
            <div
              className="dash-asset-grid"
              aria-label="Asset class reference list"
            >
              {data.referenceAssets.map((asset, index) => (
                <Link
                  className={`dash-asset-item asset-tone-${index + 1}`}
                  href="/asset-classes"
                  key={asset.code}
                >
                  <AssetClassGraphic code={asset.code} size={22} />
                  <span>{asset.name}</span>
                  {interested.has(asset.code) && <small>YOUR INTEREST</small>}
                </Link>
              ))}
            </div>
            {data.isDevelopmentMock && (
              <p className="dash-provenance">
                Development mock reference data · not a live catalog
              </p>
            )}
          </Panel>

          <div className="dash-two-up">
            <Panel
              title="Sandbox portfolio"
              eyebrow="SIMULATED PRACTICE"
              icon={BriefcaseBusiness}
            >
              <StateNote
                title="No sandbox portfolio yet"
                detail="A simulated portfolio summary will appear after a sandbox is created."
                icon={BriefcaseBusiness}
              />
              <SectionLink href="/sandbox">Open virtual sandbox</SectionLink>
            </Panel>
            <Panel
              title="Portfolio diversification"
              eyebrow="SIMULATED ALLOCATION"
              icon={ChartNoAxesCombined}
            >
              <StateNote
                title="No allocation to chart"
                detail="Diversification appears when sandbox holdings are available."
                icon={ChartNoAxesCombined}
              />
              <p className="dash-accessibility-note">
                Allocation chart unavailable until portfolio data is connected.
              </p>
            </Panel>
          </div>
        </div>

        <aside
          className="dash-secondary-column"
          aria-label="Your activity and updates"
        >
          <Panel
            title="Recent activity"
            eyebrow="YOUR LEARNING LOG"
            icon={Activity}
          >
            <StateNote
              title="No recent activity"
              detail="Lessons, practice and milestones will be listed here."
              icon={Activity}
            />
          </Panel>

          <Panel
            title="Upcoming challenges"
            eyebrow="LEARN TOGETHER"
            icon={CalendarDays}
          >
            <StateNote
              title="Challenges are not connected"
              detail="Challenge details will appear here when available."
              icon={CalendarDays}
            />
          </Panel>

          <Panel title="Notifications" eyebrow="RECENT UPDATES" icon={Sparkles}>
            <StateNote
              title="Notification service unavailable"
              detail="This account has no connected notification feed."
              icon={Sparkles}
            />
            <SectionLink href="/notifications">Open notifications</SectionLink>
          </Panel>

          <Panel
            title="Market overview"
            eyebrow="SOURCE & FRESHNESS"
            icon={TrendingUp}
          >
            <div className="dash-market-status">
              <span className="dash-status-dot" />
              <strong>No market feed connected</strong>
            </div>
            <p className="dash-muted-copy">
              No live or stale market figures are shown. Source and observed
              time will be displayed when verified snapshots are available.
            </p>
            <span className="dash-freshness-label">
              Source: unavailable · Freshness: unknown
            </span>
          </Panel>

          <Panel
            title="Recommended learning"
            eyebrow="BASED ON YOUR GOAL"
            icon={GraduationCap}
          >
            <StateNote
              title="Recommendations need course data"
              detail="Your goal is saved. Course recommendations will show when the learning catalog is connected."
              icon={GraduationCap}
            />
            <SectionLink href="/learn/courses">
              Browse the course library
            </SectionLink>
          </Panel>

          <div className="dash-privacy-note">
            <span aria-hidden="true">
              <CircleHelp size={16} />
            </span>
            <p>
              ASSETIFY supports financial education and simulated practice.
              Dashboard information is not a personal investment recommendation.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
