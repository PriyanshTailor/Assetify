"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  claimChallengeAction,
  joinChallengeAction,
  applyStreakFreezeAction,
} from "@/features/gamification/actions";

export function ChallengeAction({
  code,
  status,
}: {
  code: string;
  status: string;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const router = useRouter();
  const claimable = status === "completed";
  const label =
    status === "claimed"
      ? "Reward claimed"
      : claimable
        ? "Claim reward"
        : status === "in_progress"
          ? "Joined"
          : "Join challenge";
  return (
    <div className="gamification-action">
      <button
        className="gamification-button"
        disabled={pending || status === "claimed" || status === "in_progress"}
        onClick={() =>
          startTransition(async () => {
            const result = claimable
              ? await claimChallengeAction(code)
              : await joinChallengeAction(code);
            setMessage(result.message);
            router.refresh();
          })
        }
      >
        {pending ? "Saving…" : label}
      </button>
      {message && (
        <span role="status" className="gamification-action-message">
          {message}
        </span>
      )}
    </div>
  );
}

export function StreakFreezeAction({ available }: { available: boolean }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const router = useRouter();
  return (
    <div className="gamification-action">
      <button
        className="gamification-button gamification-button-secondary"
        disabled={!available || pending}
        onClick={() =>
          startTransition(async () => {
            const result = await applyStreakFreezeAction();
            setMessage(result.message);
            router.refresh();
          })
        }
      >
        {pending ? "Applying…" : "Use a streak freeze"}
      </button>
      {message && (
        <span role="status" className="gamification-action-message">
          {message}
        </span>
      )}
    </div>
  );
}
