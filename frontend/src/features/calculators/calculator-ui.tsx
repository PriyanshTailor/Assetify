"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  ChartNoAxesCombined,
  RotateCcw,
  ShieldAlert,
} from "lucide-react";
import {
  calculateToolAction,
  saveCalculatorRunAction,
} from "@/features/calculators/actions";
import { useLanguage } from "@/components/providers/language-provider";
import { CALC_MESSAGES, type CalcUiDict } from "@/lib/i18n/calculator-messages";
import { LOCALE_TAGS } from "@/lib/i18n/extra-messages";
import type {
  CalculatorDefinition,
  CalculatorField,
  CalculatorResult,
} from "@/features/calculators/calculator-types";

const inr = (value: number, locale = "en-IN") =>
  new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);

function formatted(
  value: number,
  format: CalculatorResult["summary"][number]["format"],
  locale: string,
  c: CalcUiDict,
) {
  if (format === "year") return String(value);
  if (format === "currency") return inr(value, locale);
  if (format === "percent") return `${value}%`;
  if (format === "months") return `${value} ${c.months}`;
  if (format === "years") return `${value} ${c.years}`;
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(
    value,
  );
}

function FieldInput({
  field,
  value,
  onChange,
  c,
}: {
  field: CalculatorField;
  value: string;
  onChange: (value: string) => void;
  c: CalcUiDict;
}) {
  const label = c.fields[field.key] ?? field.label;
  if (field.unit === "choice")
    return (
      <label className="calc-field">
        <span>{label}</span>
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="0">{c.housing}</option>
          <option value="1">{c.automobile}</option>
        </select>
      </label>
    );
  return (
    <label className="calc-field">
      <span>
        {label}
        <small>{field.unit === "INR" ? "₹ INR" : field.unit}</small>
      </span>
      <input
        inputMode="decimal"
        type="number"
        min={field.min}
        max={field.max}
        step={field.step ?? "any"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby={field.helper ? `calc-help-${field.key}` : undefined}
      />
      {field.helper && (
        <small id={`calc-help-${field.key}`} className="calc-field-help">
          {field.helper}
        </small>
      )}
    </label>
  );
}

function ResultChart({
  chart,
  locale,
  c,
}: {
  chart: CalculatorResult["chart"];
  locale: string;
  c: CalcUiDict;
}) {
  const absoluteMax = Math.max(
    1,
    ...chart.values.map((item) => Math.abs(item.value)),
  );
  const zeroLine = chart.values.some((item) => item.value < 0);
  return (
    <section className="calc-result-panel">
      <div className="calc-section-title">
        <span className="calc-icon">
          <ChartNoAxesCombined size={17} />
        </span>
        <div>
          <p className="calc-eyebrow">{c.interactiveComparison}</p>
          <h3>{chart.label}</h3>
        </div>
      </div>
      <div
        className="calc-chart"
        role="img"
        aria-label={`${chart.label}: ${chart.values.map((item) => `${item.label}, ${inr(item.value, locale)}`).join("; ")}`}
      >
        <div className={`calc-chart-bars${zeroLine ? " has-negative" : ""}`}>
          {chart.values.map((item, index) => (
            <div
              className="calc-chart-bar-column"
              key={`${item.label}-${index}`}
            >
              <div className="calc-chart-bar-track">
                <span
                  className={item.value < 0 ? "is-negative" : ""}
                  style={{
                    width: `${Math.max(2, (Math.abs(item.value) / absoluteMax) * 100)}%`,
                    marginLeft:
                      item.value < 0
                        ? `${Math.max(0, 50 - (Math.abs(item.value) / absoluteMax) * 50)}%`
                        : undefined,
                  }}
                />
              </div>
              <strong>
                {item.value < 0 ? "−" : ""}
                {inr(Math.abs(item.value), locale)}
              </strong>
              <small>{item.label}</small>
            </div>
          ))}
        </div>
      </div>
      <div className="calc-chart-data">
        <span>{c.accessibleValues}</span>
        {chart.values.map((item) => (
          <div key={item.label}>
            <span>{item.label}</span>
            <strong>{inr(item.value, locale)}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function Results({
  result,
  definition,
  inputs,
  locale,
  c,
}: {
  result: CalculatorResult;
  definition: CalculatorDefinition;
  inputs: Record<string, number>;
  locale: string;
  c: CalcUiDict;
}) {
  const [label, setLabel] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [pending, startTransition] = useTransition();
  return (
    <div className="calc-results">
      <div className="calc-results-heading">
        <div>
          <p className="calc-eyebrow">{c.estimateEyebrow}</p>
          <h2>{c.yourScenario}</h2>
        </div>
        <span className="calc-sample-pill">{c.assumptionBased}</span>
      </div>
      <div className="calc-summary-grid">
        {result.summary.map((item) => (
          <article className="calc-summary-card" key={item.label}>
            <span>{item.label}</span>
            <strong>{formatted(item.value, item.format, locale, c)}</strong>
          </article>
        ))}
      </div>
      <ResultChart chart={result.chart} locale={locale} c={c} />
      <section className="calc-result-panel">
        <div className="calc-section-title">
          <div>
            <p className="calc-eyebrow">{c.detailsEyebrow}</p>
            <h3>{c.breakdown}</h3>
          </div>
        </div>
        <div className="calc-breakdown">
          {result.breakdown.map((item) => (
            <div key={item.label}>
              <span>{item.label}</span>
              <strong>{formatted(item.value, item.format, locale, c)}</strong>
            </div>
          ))}
        </div>
      </section>
      <section className="calc-result-panel">
        <div className="calc-section-title">
          <div>
            <p className="calc-eyebrow">{c.scenarioRangeEyebrow}</p>
            <h3>{c.compareAssumptions}</h3>
          </div>
        </div>
        <div className="calc-scenario-grid">
          {result.scenarios.map((scenario) => (
            <article key={scenario.name}>
              <span className={`calc-scenario-name scenario-${scenario.name}`}>
                {scenario.name}
              </span>
              <strong>{formatted(scenario.value, scenario.format, locale, c)}</strong>
              <p>{scenario.note}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="calc-result-panel">
        <div className="calc-section-title">
          <div>
            <p className="calc-eyebrow">{c.methodEyebrow}</p>
            <h3>{c.formulaAndAssumptions}</h3>
          </div>
        </div>
        <p className="calc-formula">{result.formulaText}</p>
        <ul className="calc-assumptions">
          {result.assumptions.map((assumption) => (
            <li key={assumption}>{assumption}</li>
          ))}
        </ul>
      </section>
      {result.educationalTaxNotice && (
        <div className="calc-tax-notice" role="note">
          <ShieldAlert size={18} />
          <p>{result.educationalTaxNotice}</p>
        </div>
      )}
      <section className="calc-save-panel">
        <div>
          <p className="calc-eyebrow">{c.saveEyebrow}</p>
          <h3>{c.saveTitle}</h3>
          <p>{c.saveCopy}</p>
        </div>
        <div className="calc-save-form">
          <label className="calc-field">
            <span>{c.optionalLabel}</span>
            <input
              maxLength={80}
              value={label}
              onChange={(event) => setLabel(event.target.value)}
              placeholder={c.labelPlaceholder}
            />
          </label>
          <button
            className="ui-button ui-button-secondary"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const response = await saveCalculatorRunAction(
                  definition.slug,
                  inputs,
                  label || undefined,
                );
                setSavedMessage(response.message);
              })
            }
          >
            {pending ? (
              c.saving
            ) : (
              <>
                <BookmarkPlus size={15} /> {c.saveButton}
              </>
            )}
          </button>
        </div>
        {savedMessage && (
          <p className="calc-save-message" role="status">
            {savedMessage}
          </p>
        )}
      </section>
    </div>
  );
}

export function CalculatorWorkspace({
  definition,
}: {
  definition: CalculatorDefinition;
}) {
  const { language } = useLanguage();
  const c = CALC_MESSAGES[language] ?? CALC_MESSAGES.en;
  const locale = LOCALE_TAGS[language] ?? "en-IN";
  const toolMeta = c.tools[definition.slug];
  const makeInitial = () =>
    Object.fromEntries(
      definition.fields.map((field) => [field.key, String(field.defaultValue)]),
    );
  const [values, setValues] = useState<Record<string, string>>(makeInitial);
  const [result, setResult] = useState<CalculatorResult | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const update = (key: string, value: string) =>
    setValues((previous) => ({ ...previous, [key]: value }));
  const reset = () => {
    setValues(makeInitial());
    setResult(null);
    setError("");
  };
  const calculate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    startTransition(async () => {
      const input = Object.fromEntries(
        Object.entries(values).map(([key, value]) => [key, Number(value)]),
      );
      const response = await calculateToolAction(definition.slug, input);
      if (!response.ok) {
        setResult(null);
        setError(response.message);
        return;
      }
      setResult(response.result);
    });
  };
  return (
    <div className="calculator-workspace">
      <Link href="/tools" className="calc-back">
        <ArrowLeft size={14} /> {c.backToTools}
      </Link>
      <header className="calc-page-hero">
        <p className="calc-eyebrow">{c.eyebrow}</p>
        <h1>{toolMeta?.name ?? definition.name}</h1>
        <p>{toolMeta?.description ?? definition.description}</p>
      </header>
      <div className="calc-educational-note">
        <ShieldAlert size={16} />
        <p>{c.educationalNote}</p>
      </div>
      {definition.category === "tax_risk" && (
        <div className="calc-tax-notice" role="note">
          <ShieldAlert size={18} />
          <p>
            <strong>{definition.taxBaselineLabel}.</strong> Enter a rate and
            effective year only after checking the applicable official rule.
            This preview does not load approved regulatory rule versions.
          </p>
        </div>
      )}
      <div className="calc-workspace-grid">
        <form className="calc-input-panel" onSubmit={calculate}>
          <div className="calc-input-heading">
            <div>
              <p className="calc-eyebrow">{c.yourAssumptions}</p>
              <h2>{c.inputs}</h2>
            </div>
            <button type="button" className="calc-reset" onClick={reset}>
              <RotateCcw size={14} /> {c.reset}
            </button>
          </div>
          <div className="calc-fields">
            {definition.fields.map((field) => (
              <FieldInput
                key={field.key}
                field={field}
                value={values[field.key] ?? ""}
                onChange={(value) => update(field.key, value)}
                c={c}
              />
            ))}
          </div>
          {error && (
            <p className="calc-error" role="alert">
              {error}
            </p>
          )}
          <div className="calc-form-actions">
            <button
              type="submit"
              className="ui-button ui-button-primary"
              disabled={pending}
            >
              {pending ? (
                c.calculating
              ) : (
                <>
                  {c.calculateEstimate} <ArrowRight size={15} />
                </>
              )}
            </button>
          </div>
          <p className="calc-server-note">{c.serverNote}</p>
        </form>
        {result ? (
          <Results
            result={result}
            definition={definition}
            locale={locale}
            c={c}
            inputs={Object.fromEntries(
              Object.entries(values).map(([key, value]) => [
                key,
                Number(value),
              ]),
            )}
          />
        ) : (
          <aside className="calc-awaiting">
            <span className="calc-awaiting-icon">
              <ChartNoAxesCombined size={21} />
            </span>
            <p className="calc-eyebrow">{c.readyEyebrow}</p>
            <h2>{c.readyHeading}</h2>
            <p>{c.readyCopy}</p>
          </aside>
        )}
      </div>
      <section className="calc-data-boundary">
        <p>
          <strong>{c.dataBoundaryLabel}</strong> {c.dataBoundaryCopy}
        </p>
      </section>
    </div>
  );
}
