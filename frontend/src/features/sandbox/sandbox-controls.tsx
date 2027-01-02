"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CircleCheck, LoaderCircle, RefreshCw } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import {
  requestSandboxQuote,
  startScenarioAction,
  submitSandboxTrade,
  submitScenarioDecisionAction,
} from "@/features/sandbox/actions";
import type {
  SandboxAsset,
  SandboxScenarioRun,
  SandboxSide,
} from "@/features/sandbox/sandbox-types";

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);

export function SandboxTradeForm({
  asset,
  side,
  heldUnits = 0,
}: {
  asset: SandboxAsset;
  side: SandboxSide;
  heldUnits?: number;
}) {
  const [units, setUnits] = useState("1");
  const [quote, setQuote] = useState<Awaited<
    ReturnType<typeof requestSandboxQuote>
  > | null>(null);
  const [message, setMessage] = useState("");
  const [done, setDone] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      const result = await requestSandboxQuote(asset.symbol, { side, units });
      if (active) setQuote(result);
    }, 180);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [asset.symbol, side, units]);

  const review = () => {
    if (!quote?.ok || !quote.quote.canExecute) {
      setMessage(
        quote && !quote.ok
          ? quote.message
          : quote?.ok
            ? (quote.quote.reason ?? "A valid quote is required.")
            : "Getting a server quote…",
      );
      return;
    }
    setMessage("");
    setReviewing(true);
  };

  const submit = () =>
    startTransition(async () => {
      if (!quote?.ok || !quote.quote.canExecute) {
        setReviewing(false);
        setMessage(
          "The server quote changed or is unavailable. Review the updated values.",
        );
        return;
      }
      setMessage("");
      const result = await submitSandboxTrade(asset.symbol, {
        side,
        units: Number(units),
        idempotencyKey: crypto.randomUUID(),
      });
      setMessage(result.message);
      if (result.ok) {
        setDone(true);
        router.refresh();
      }
    });

  return (
    <section className="sandbox-trade-box" aria-labelledby="trade-form-title">
      <div className="sandbox-trade-switch" aria-label="Transaction type">
        <Link
          aria-current={side === "buy" ? "page" : undefined}
          className={side === "buy" ? "is-active" : ""}
          href={`/sandbox/trade/${asset.symbol}?side=buy`}
        >
          Simulate buy
        </Link>
        <Link
          aria-current={side === "sell" ? "page" : undefined}
          className={side === "sell" ? "is-active" : ""}
          href={`/sandbox/trade/${asset.symbol}?side=sell`}
        >
          Simulate sell
        </Link>
      </div>
      <h2 id="trade-form-title">
        {side === "buy" ? "Buy simulation" : "Sell simulation"}
      </h2>
      <p>Virtual transaction only. No real order will be placed.</p>
      <label className="sandbox-field-label" htmlFor="sandbox-units">
        Units
      </label>
      <input
        id="sandbox-units"
        className="sandbox-number-input"
        inputMode="decimal"
        type="number"
        min="0.000001"
        max={side === "sell" ? heldUnits : 100000}
        step="any"
        value={units}
        onChange={(event) => setUnits(event.target.value)}
        aria-describedby="sandbox-units-hint"
      />
      <span id="sandbox-units-hint" className="sandbox-small">
        Up to six decimal places.{" "}
        {side === "sell"
          ? `Available to simulate: ${heldUnits} units.`
          : "The server rechecks cash and fees when submitted."}
      </span>
      <div className="sandbox-quote-box" aria-live="polite">
        {!quote ? (
          <span>
            <LoaderCircle size={15} className="sandbox-spin" /> Getting a server
            quote…
          </span>
        ) : quote.ok ? (
          <>
            <div>
              <span>Sample unit price</span>
              <strong>{money(quote.quote.unitPriceInr)}</strong>
            </div>
            <div>
              <span>Estimated fee</span>
              <strong>{money(quote.quote.feeInr)}</strong>
            </div>
            <div>
              <span>
                {side === "buy"
                  ? "Total simulated debit"
                  : "Estimated sale proceeds"}
              </span>
              <strong>{money(quote.quote.netAmountInr)}</strong>
            </div>
            <div>
              <span>Virtual cash after simulation</span>
              <strong>{money(quote.quote.remainingCashInr)}</strong>
            </div>
            {!quote.quote.canExecute && (
              <p className="sandbox-inline-error" role="alert">
                {quote.quote.reason}
              </p>
            )}
          </>
        ) : (
          <p className="sandbox-inline-error" role="alert">
            {quote.message}
          </p>
        )}
      </div>
      {!reviewing ? (
        <button
          type="button"
          className="ui-button ui-button-primary sandbox-submit"
          onClick={review}
          disabled={pending || done || !quote?.ok || !quote.quote.canExecute}
        >
          {done ? (
            <>
              <CircleCheck size={16} /> Simulation recorded
            </>
          ) : (
            <>
              Review simulation <ArrowRight size={15} />
            </>
          )}
        </button>
      ) : (
        <div className="sandbox-confirm-box">
          <strong>Confirm virtual {side}?</strong>
          <p>
            {quote?.ok &&
              `${quote.quote.units} units · ${money(quote.quote.netAmountInr)} ${side === "buy" ? "virtual debit" : "estimated virtual proceeds"}`}
          </p>
          <div>
            <button
              type="button"
              className="ui-button ui-button-secondary"
              onClick={() => setReviewing(false)}
              disabled={pending}
            >
              Back to edit
            </button>
            <button
              type="button"
              className="ui-button ui-button-primary"
              onClick={submit}
              disabled={pending}
            >
              {pending ? "Applying simulation…" : "Confirm simulation"}
            </button>
          </div>
        </div>
      )}
      {message && (
        <p className="sandbox-action-message" role="status">
          {message}
        </p>
      )}
      {done && (
        <Link href="/sandbox/transactions" className="sandbox-inline-link">
          View transaction history <ArrowRight size={14} />
        </Link>
      )}
    </section>
  );
}

export function StartScenarioButton({ code }: { code: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  return (
    <div className="sandbox-scenario-action">
      <button
        className="ui-button ui-button-primary"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await startScenarioAction({
              code,
              idempotencyKey: crypto.randomUUID(),
            });
            setMessage(result.message);
            if (result.ok) router.push(`/sandbox/scenarios/${result.runId}`);
          })
        }
      >
        {pending ? "Starting…" : "Begin scenario"}
      </button>
      {message && <span role="status">{message}</span>}
    </div>
  );
}

export function ScenarioDecisionForm({ run }: { run: SandboxScenarioRun }) {
  const currentRound = run.rounds[run.currentRound];
  const [choice, setChoice] = useState(
    currentRound?.decisionOptions[0]?.key ?? "",
  );
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  if (!currentRound)
    return <p className="sandbox-inline-error">This round is not available.</p>;
  return (
    <form
      className="sandbox-scenario-form"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const result = await submitScenarioDecisionAction(run.id, {
            selectedOptionKey: choice,
            reasoningNote: note,
            idempotencyKey: crypto.randomUUID(),
          });
          setMessage(result.message);
          if (result.ok) {
            setNote("");
            router.refresh();
          }
        });
      }}
    >
      <fieldset>
        <legend>Choose a response for this learning exercise</legend>
        {currentRound.decisionOptions.map((option) => (
          <label
            className={`sandbox-decision-option${choice === option.key ? " is-selected" : ""}`}
            key={option.key}
          >
            <input
              type="radio"
              name="scenario-choice"
              value={option.key}
              checked={choice === option.key}
              onChange={() => setChoice(option.key)}
            />
            <span>
              <strong>{option.title}</strong>
              <small>{option.description}</small>
            </span>
          </label>
        ))}
      </fieldset>
      <label className="sandbox-field-label" htmlFor="scenario-reasoning">
        Reflection note <span>(optional)</span>
      </label>
      <textarea
        id="scenario-reasoning"
        className="sandbox-reasoning-input"
        maxLength={500}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="What information would you want to check?"
      />
      <button
        className="ui-button ui-button-primary"
        disabled={pending || !choice}
      >
        {pending ? (
          "Saving decision…"
        ) : (
          <>
            Save decision <ArrowRight size={15} />
          </>
        )}
      </button>
      {message && (
        <p className="sandbox-action-message" role="status">
          {message}
        </p>
      )}
    </form>
  );
}

export function RefreshSandboxButton() {
  const router = useRouter();
  return (
    <button
      className="ui-button ui-button-secondary"
      onClick={() => router.refresh()}
    >
      <RefreshCw size={15} /> Refresh simulated values
    </button>
  );
}
