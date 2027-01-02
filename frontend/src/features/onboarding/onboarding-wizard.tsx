"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleHelp,
  Compass,
  Leaf,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button, Checkbox } from "@/components/ui";
import {
  approveDevelopmentOnboarding,
  generateDevelopmentRoadmap,
  saveOnboardingProgress,
} from "@/features/auth/mock-adapter";

type Language = "en" | "hi" | "gu" | "mr" | "ta" | "kn";
type Goal =
  | "evaluate_purchase"
  | "build_foundations"
  | "practise_sandbox"
  | "spot_red_flags";
type Comfort =
  "curious_beginner" | "comfortable_basics" | "experienced_evaluator";
type Pace = "light_20m" | "balanced_35m" | "deep_60m";
type Draft = {
  currentStep: number;
  fullName: string;
  language: Language;
  cityCode: string;
  assetInterests: string[];
  mainGoal: Goal;
  comfortLevel: Comfort;
  pace: Pace;
  educationalConsent: boolean;
  privacyConsent: boolean;
};
type City = { id: string; code: string; name: string; stateName: string };
type AssetClass = { code: string; name: string };
type Roadmap = {
  id: string;
  pace: Pace;
  status: "draft" | "approved";
  phases: Array<{
    phaseCode: "days_1_30" | "days_31_60" | "days_61_90";
    title: string;
    summary: string;
    estimatedMinutes: number;
    items: Array<{
      itemId: string;
      itemType: string;
      title: string;
      durationMinutes: number;
      status: string;
    }>;
  }>;
};
const steps = [
  "Welcome",
  "Profile",
  "Language",
  "City",
  "Interests",
  "Goal",
  "Comfort",
  "Pace",
  "Consent",
  "Roadmap",
  "Complete",
];
const languageNames: Record<Language, string> = {
  en: "English",
  hi: "हिन्दी",
  gu: "ગુજરાતી",
  mr: "मराठी",
  ta: "தமிழ்",
  kn: "ಕನ್ನಡ",
};
const goalOptions: Array<{ value: Goal; label: string; detail: string }> = [
  {
    value: "evaluate_purchase",
    label: "Evaluate a purchase",
    detail: "Build a checklist for a significant decision.",
  },
  {
    value: "build_foundations",
    label: "Build foundations",
    detail: "Learn how different assets work.",
  },
  {
    value: "practise_sandbox",
    label: "Practise in the sandbox",
    detail: "Explore choices in educational simulations.",
  },
  {
    value: "spot_red_flags",
    label: "Spot red flags",
    detail: "Learn to notice questions that deserve a closer look.",
  },
];
const comfortOptions: Array<{ value: Comfort; label: string; detail: string }> =
  [
    {
      value: "curious_beginner",
      label: "Curious beginner",
      detail: "I’m getting familiar with the basics.",
    },
    {
      value: "comfortable_basics",
      label: "Comfortable with basics",
      detail: "I know a little and want to connect ideas.",
    },
    {
      value: "experienced_evaluator",
      label: "Experienced evaluator",
      detail: "I’m ready for more involved practice.",
    },
  ];
const paceOptions: Array<{
  value: Pace;
  label: string;
  time: string;
  detail: string;
}> = [
  {
    value: "light_20m",
    label: "Light",
    time: "About 20 minutes a day",
    detail: "A gentle pace with room to revisit ideas.",
  },
  {
    value: "balanced_35m",
    label: "Balanced",
    time: "About 35 minutes a day",
    detail: "A steady blend of lessons and practice.",
  },
  {
    value: "deep_60m",
    label: "Deep",
    time: "About 60 minutes a day",
    detail: "More time for extended practice and reflection.",
  },
];

export function OnboardingWizard({
  initialDraft,
  cities,
  assetClasses,
  initialRoadmap,
  isDevelopmentMock,
}: {
  initialDraft: Draft;
  cities: readonly City[];
  assetClasses: readonly AssetClass[];
  initialRoadmap: Roadmap | null;
  isDevelopmentMock: boolean;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [roadmap, setRoadmap] = useState<Roadmap | null>(initialRoadmap);
  const [failure, setFailure] = useState("");
  const [saved, setSaved] = useState("");
  const [pending, startTransition] = useTransition();
  const step = draft.currentStep;
  const update = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((previous) => ({ ...previous, [key]: value }));
  const save = (nextStep = step, thenGenerate = false, sourceDraft = draft) =>
    startTransition(async () => {
      setFailure("");
      setSaved("");
      const result = await saveOnboardingProgress({
        ...sourceDraft,
        currentStep: nextStep,
      });
      if (!result.ok) {
        setFailure(result.message);
        return;
      }
      setSaved("Progress saved.");
      if (thenGenerate) {
        const generated = await generateDevelopmentRoadmap();
        if (!generated.ok) {
          setFailure(generated.message);
          return;
        }
        setRoadmap(generated.roadmap as Roadmap);
      }
      setDraft((previous) => ({ ...previous, currentStep: nextStep }));
    });
  const advance = () => {
    if (step === 1 && draft.fullName.trim().length < 2) {
      setFailure("Enter your name to continue.");
      return;
    }
    if (step === 4 && draft.assetInterests.length === 0) {
      setFailure(
        "Choose at least one asset interest, or skip this optional step.",
      );
      return;
    }
    if (step === 8 && (!draft.educationalConsent || !draft.privacyConsent)) {
      setFailure("Accept both acknowledgements to continue.");
      return;
    }
    if (step === 9) {
      startTransition(async () => {
        setFailure("");
        const result = await approveDevelopmentOnboarding();
        if (!result.ok) {
          setFailure(result.message);
          return;
        }
        setDraft((previous) => ({ ...previous, currentStep: 10 }));
      });
      return;
    }
    save(Math.min(10, step + 1), step === 8);
  };
  const goBack = () => {
    if (step > 0) save(step - 1);
  };
  const skip = () => {
    const nextDraft =
      step === 3
        ? { ...draft, cityCode: "" }
        : step === 4
          ? { ...draft, assetInterests: [] }
          : draft;
    setDraft(nextDraft);
    save(Math.min(10, step + 1), step === 8, nextDraft);
  };
  const saveAndLeave = () =>
    startTransition(async () => {
      setFailure("");
      const result = await saveOnboardingProgress(draft);
      if (!result.ok) {
        setFailure(result.message);
        return;
      }
      router.push("/dashboard");
    });
  const percent = Math.round((step / (steps.length - 1)) * 100);
  const selectedCity = cities.find((city) => city.code === draft.cityCode);
  const selectedAssets = draft.assetInterests
    .map(
      (code) =>
        assetClasses.find((assetClass) => assetClass.code === code)?.name,
    )
    .filter(Boolean);

  return (
    <section className="onboarding-wrap" aria-labelledby="onboarding-title">
      <header className="onboarding-topline">
        <div>
          <p className="auth-eyebrow">YOUR LEARNING PATH</p>
          <h1 id="onboarding-title">Let’s make this yours.</h1>
        </div>
        <button
          type="button"
          className="onboarding-exit"
          disabled={pending}
          onClick={saveAndLeave}
        >
          Save and leave
        </button>
      </header>
      <div
        className="onboarding-progress"
        aria-label={`Step ${step + 1} of ${steps.length}`}
      >
        <div className="onboarding-progress-copy">
          <span>
            STEP {String(step + 1).padStart(2, "0")}{" "}
            <span aria-hidden="true">/</span> {steps.length}
          </span>
          <span>{steps[step]}</span>
        </div>
        <div
          className="onboarding-progress-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label="Onboarding progress"
        >
          <span style={{ width: `${percent}%` }} />
        </div>
        <nav className="onboarding-step-dots" aria-label="Onboarding steps">
          {steps.map((label, index) => (
            <span
              key={label}
              className={index === step ? "active" : index < step ? "done" : ""}
              aria-current={index === step ? "step" : undefined}
              title={`${index + 1}. ${label}`}
            >
              {index < step ? <Check size={12} /> : index + 1}
            </span>
          ))}
        </nav>
      </div>
      <div className="onboarding-content" aria-live="polite">
        {step === 0 && (
          <article className="onboarding-step-card onboarding-welcome">
            <span className="onboarding-step-icon">
              <Leaf size={22} />
            </span>
            <p className="auth-eyebrow">A THOUGHTFUL PLACE TO BEGIN</p>
            <h2>Build a learning path around your questions.</h2>
            <p>
              We’ll ask what you’d like to learn, then show a 90-day roadmap
              preview. You can change your preferences later.
            </p>
            <div className="onboarding-welcome-points">
              <span>
                <Check size={15} /> No income details
              </span>
              <span>
                <Check size={15} /> Your pace, your choice
              </span>
              <span>
                <Check size={15} /> Educational practice only
              </span>
            </div>
          </article>
        )}
        {step === 1 && (
          <article className="onboarding-step-card">
            <StepHeading
              eyebrow="A LITTLE ABOUT YOU"
              title="What should we call you?"
              copy="Your name helps us make your learning space feel personal."
            />
            <div className="onboarding-single-field">
              <label htmlFor="onboarding-name">Full name</label>
              <input
                id="onboarding-name"
                className="ui-input"
                autoComplete="name"
                maxLength={100}
                value={draft.fullName}
                onChange={(event) =>
                  update("fullName", event.currentTarget.value)
                }
              />
            </div>
            <p className="onboarding-privacy-note">
              <ShieldCheck size={16} /> We use this for your account profile. We
              don’t ask for income or account balances.
            </p>
          </article>
        )}
        {step === 2 && (
          <article className="onboarding-step-card">
            <StepHeading
              eyebrow="YOUR LANGUAGE"
              title="Choose how you’d like to learn."
              copy="Learning materials will use this preference when language options are available."
            />
            <div className="onboarding-choice-grid language-grid">
              {(Object.entries(languageNames) as Array<[Language, string]>).map(
                ([value, label]) => (
                  <Choice
                    key={value}
                    selected={draft.language === value}
                    label={label}
                    onClick={() => update("language", value)}
                  >
                    <span className="onboarding-language-code">
                      {value.toUpperCase()}
                    </span>
                  </Choice>
                ),
              )}
            </div>
          </article>
        )}
        {step === 3 && (
          <article className="onboarding-step-card">
            <StepHeading
              eyebrow="YOUR CITY"
              title="Choose a city for local context."
              copy="This helps shape future location-aware learning. You can skip this if you prefer."
            />
            <div className="onboarding-choice-grid city-grid">
              {cities.map((city) => (
                <Choice
                  key={city.code}
                  selected={draft.cityCode === city.code}
                  label={city.name}
                  onClick={() => update("cityCode", city.code)}
                >
                  <MapPin size={17} />
                  <small>{city.stateName}</small>
                </Choice>
              ))}
            </div>
            <p className="onboarding-privacy-note">
              <CircleHelp size={16} /> City selection is optional and doesn’t
              ask for your address.
            </p>
          </article>
        )}
        {step === 4 && (
          <article className="onboarding-step-card">
            <StepHeading
              eyebrow="ASSET INTERESTS"
              title="What would you like to explore?"
              copy="Select any areas that interest you. This only shapes your learning recommendations."
            />
            <div className="onboarding-choice-grid interests-grid">
              {assetClasses.map((assetClass) => {
                const selected = draft.assetInterests.includes(assetClass.code);
                return (
                  <button
                    key={assetClass.code}
                    className={`onboarding-interest ${selected ? "selected" : ""}`}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      update(
                        "assetInterests",
                        selected
                          ? draft.assetInterests.filter(
                              (code) => code !== assetClass.code,
                            )
                          : [...draft.assetInterests, assetClass.code],
                      )
                    }
                  >
                    <span className="onboarding-interest-check">
                      {selected ? <Check size={14} /> : "+"}
                    </span>
                    <span>{assetClass.name}</span>
                  </button>
                );
              })}
            </div>
            <p className="onboarding-privacy-note">
              <ShieldCheck size={16} /> Choose one or more, or skip this
              optional step.
            </p>
          </article>
        )}
        {step === 5 && (
          <article className="onboarding-step-card">
            <StepHeading
              eyebrow="YOUR LEARNING GOAL"
              title="What brings you here?"
              copy="Choose the goal that feels most useful right now. You can change it later."
            />
            <div className="onboarding-option-list">
              {goalOptions.map((option) => (
                <Choice
                  key={option.value}
                  selected={draft.mainGoal === option.value}
                  label={option.label}
                  description={option.detail}
                  onClick={() => update("mainGoal", option.value)}
                />
              ))}
            </div>
          </article>
        )}
        {step === 6 && (
          <article className="onboarding-step-card">
            <StepHeading
              eyebrow="YOUR STARTING POINT"
              title="How familiar are these topics?"
              copy="There’s no right answer. This helps us suggest a comfortable starting point."
            />
            <div className="onboarding-option-list">
              {comfortOptions.map((option) => (
                <Choice
                  key={option.value}
                  selected={draft.comfortLevel === option.value}
                  label={option.label}
                  description={option.detail}
                  onClick={() => update("comfortLevel", option.value)}
                />
              ))}
            </div>
          </article>
        )}
        {step === 7 && (
          <article className="onboarding-step-card">
            <StepHeading
              eyebrow="YOUR PREFERRED PACE"
              title="Choose a pace that fits your days."
              copy="Your preference is saved with the roadmap. You can revise it as your schedule changes."
            />
            <div className="onboarding-option-list">
              {paceOptions.map((option) => (
                <Choice
                  key={option.value}
                  selected={draft.pace === option.value}
                  label={option.label}
                  description={`${option.time} · ${option.detail}`}
                  onClick={() => update("pace", option.value)}
                />
              ))}
            </div>
          </article>
        )}
        {step === 8 && (
          <article className="onboarding-step-card">
            <StepHeading
              eyebrow="CONSENT & CLARITY"
              title="A clear understanding before we continue."
              copy="These acknowledgements apply to your learning experience and saved preferences."
            />
            <div className="onboarding-consent-list">
              <label>
                <Checkbox
                  checked={draft.educationalConsent}
                  onChange={(event) =>
                    update("educationalConsent", event.currentTarget.checked)
                  }
                />
                <span>
                  <strong>Educational scope</strong>
                  <small>
                    I understand Assetify provides general education and
                    decision-support, not personal financial advice or
                    guaranteed outcomes.
                  </small>
                </span>
              </label>
              <label>
                <Checkbox
                  checked={draft.privacyConsent}
                  onChange={(event) =>
                    update("privacyConsent", event.currentTarget.checked)
                  }
                />
                <span>
                  <strong>Privacy policy</strong>
                  <small>
                    I have read the{" "}
                    <Link href="/privacy" target="_blank">
                      Privacy Policy
                    </Link>{" "}
                    and understand that my onboarding preferences are used to
                    shape my learning path.
                  </small>
                </span>
              </label>
            </div>
            <p className="onboarding-privacy-note">
              <ShieldCheck size={16} /> You can review your preferences and
              account settings after onboarding.
            </p>
          </article>
        )}
        {step === 9 && (
          <article className="onboarding-step-card onboarding-roadmap">
            <StepHeading
              eyebrow="YOUR 90-DAY PREVIEW"
              title="A roadmap to get you moving."
              copy="A gentle structure for building knowledge, practising and reflecting."
            />
            {roadmap ? (
              <>
                <div className="roadmap-preview-note">
                  <Sparkles size={16} />
                  <span>
                    {isDevelopmentMock
                      ? "Development mock roadmap · deterministic template · not AI-generated"
                      : "Roadmap preview"}
                  </span>
                </div>
                <div className="roadmap-pace-pill">
                  {
                    paceOptions.find((option) => option.value === roadmap.pace)
                      ?.label
                  }{" "}
                  pace ·{" "}
                  {
                    paceOptions.find((option) => option.value === roadmap.pace)
                      ?.time
                  }
                </div>
                <div className="roadmap-phase-grid">
                  {roadmap.phases.map((phase, index) => (
                    <section
                      className="roadmap-phase-card"
                      key={phase.phaseCode}
                    >
                      <span className="roadmap-phase-period">
                        {["DAYS 1–30", "DAYS 31–60", "DAYS 61–90"][index]}
                      </span>
                      <h3>{phase.title}</h3>
                      <p>{phase.summary}</p>
                      <ul>
                        {phase.items.map((item) => (
                          <li key={item.itemId}>
                            <span className="roadmap-item-dot" />
                            {item.title}
                            <small>{item.durationMinutes} min</small>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
                <p className="roadmap-footer-note">
                  This preview is a learning outline. The listed lesson and tool
                  links are not connected to course content yet.
                </p>
              </>
            ) : (
              <div className="roadmap-empty">
                <p>
                  Generate your labelled development preview from the
                  preferences you saved.
                </p>
                <Button
                  onClick={() =>
                    startTransition(async () => {
                      setFailure("");
                      const result = await generateDevelopmentRoadmap();
                      if (result.ok) setRoadmap(result.roadmap as Roadmap);
                      else setFailure(result.message);
                    })
                  }
                  disabled={pending}
                >
                  {pending ? "Preparing preview…" : "Prepare roadmap preview"}
                  <ArrowRight size={15} />
                </Button>
              </div>
            )}
          </article>
        )}
        {step === 10 && (
          <article className="onboarding-step-card onboarding-complete">
            <span className="onboarding-complete-mark">
              <Check size={25} />
            </span>
            <p className="auth-eyebrow">A GOOD PLACE TO BEGIN</p>
            <h2>Your learning path is ready.</h2>
            <p>
              Your preferences are saved and your roadmap is ready to revisit
              whenever you need it.
            </p>
            <div className="onboarding-summary">
              <span>
                <strong>Language</strong>
                {languageNames[draft.language]}
              </span>
              <span>
                <strong>City</strong>
                {selectedCity?.name ?? "Not selected"}
              </span>
              <span>
                <strong>Interests</strong>
                {selectedAssets.length
                  ? selectedAssets.join(", ")
                  : "Explore broadly"}
              </span>
            </div>
            <Button size="lg" onClick={() => router.push("/dashboard")}>
              Go to your dashboard <ArrowRight size={16} />
            </Button>
          </article>
        )}
      </div>
      {failure && (
        <p
          className="onboarding-feedback onboarding-feedback-error"
          role="alert"
        >
          {failure}
        </p>
      )}
      {saved && (
        <p className="onboarding-feedback" role="status">
          {saved}
        </p>
      )}
      <footer className="onboarding-actions">
        {step > 0 && step < 10 ? (
          <Button variant="outline" onClick={goBack} disabled={pending}>
            <ArrowLeft size={15} /> Previous
          </Button>
        ) : (
          <span />
        )}
        {step < 9 && step > 2 && (step === 3 || step === 4) ? (
          <Button variant="ghost" onClick={skip} disabled={pending}>
            Skip this step
          </Button>
        ) : (
          <span />
        )}
        {step < 9 && (
          <Button size="lg" onClick={advance} disabled={pending}>
            {pending
              ? "Saving…"
              : step === 0
                ? "Let’s begin"
                : "Save and continue"}
            <ArrowRight size={15} />
          </Button>
        )}
        {step === 9 && roadmap && (
          <Button size="lg" onClick={advance} disabled={pending}>
            {pending ? "Saving…" : "Use this roadmap"}
            <ArrowRight size={15} />
          </Button>
        )}
      </footer>
      {step === 10 && (
        <p className="onboarding-dashboard-hint">
          <Compass size={15} /> Your selected{" "}
          {draft.mainGoal.replaceAll("_", " ")} goal will be reflected on your
          dashboard.
        </p>
      )}
      {step > 0 && step < 10 && (
        <button
          type="button"
          className="onboarding-save-link"
          disabled={pending}
          onClick={() => save(step)}
        >
          {" "}
          <RotateCcw size={13} /> Save progress and stay here
        </button>
      )}
    </section>
  );
}

function StepHeading({
  eyebrow,
  title,
  copy,
}: {
  eyebrow: string;
  title: string;
  copy: string;
}) {
  return (
    <div className="onboarding-step-heading">
      <p className="auth-eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      <p>{copy}</p>
    </div>
  );
}
function Choice({
  selected,
  label,
  description,
  children,
  onClick,
}: {
  selected: boolean;
  label: string;
  description?: string;
  children?: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`onboarding-choice ${selected ? "selected" : ""}`}
      aria-pressed={selected}
      onClick={onClick}
    >
      <span className="onboarding-choice-mark">
        {selected ? <Check size={14} /> : null}
      </span>
      {children && <span className="onboarding-choice-icon">{children}</span>}
      <span className="onboarding-choice-text">
        <strong>{label}</strong>
        {description && <small>{description}</small>}
      </span>
    </button>
  );
}
