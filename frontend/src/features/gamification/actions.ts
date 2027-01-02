"use server";

import { revalidatePath } from "next/cache";
import {
  claimDevelopmentChallengeReward,
  joinDevelopmentChallenge,
  applyDevelopmentStreakFreeze,
} from "@/features/gamification/gamification-service";

export async function joinChallengeAction(code: string) {
  const result = await joinDevelopmentChallenge(code);
  revalidatePath("/progress");
  revalidatePath("/challenges");
  return result;
}

export async function claimChallengeAction(code: string) {
  const result = await claimDevelopmentChallengeReward(code);
  revalidatePath("/progress");
  revalidatePath("/challenges");
  return result;
}

export async function applyStreakFreezeAction() {
  const result = await applyDevelopmentStreakFreeze();
  revalidatePath("/progress");
  return result;
}
