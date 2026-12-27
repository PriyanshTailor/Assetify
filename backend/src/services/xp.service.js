import { getDb } from "../config/db.js";

export function computeLevel(xpTotal) {
  if (xpTotal >= 6000) return "master";
  if (xpTotal >= 3000) return "strategist";
  if (xpTotal >= 1000) return "analyst";
  return "rookie";
}

export async function awardXp({ userId, amount, sourceType, sourceId = null, description = "", idempotencyKey }) {
  const db = getDb();
  if (!amount || amount === 0) return { awarded: false, amount: 0 };

  try {
    await db.collection("xp_ledger").insertOne({
      userId,
      amount: Math.trunc(amount),
      sourceType,
      sourceId,
      description,
      idempotencyKey,
      createdAt: new Date()
    });
  } catch (err) {
    if (err.code === 11000) return { awarded: false, duplicate: true, amount: 0 };
    throw err;
  }

  const today = new Date().toISOString().slice(0, 10);
  const user = await db.collection("users").findOne({ _id: userId }, { projection: { gamification: 1 } });
  const currentXp = Number(user?.gamification?.xpTotal || 0);
  const newXp = Math.max(0, currentXp + Math.trunc(amount));
  const lastDate = user?.gamification?.lastActivityDate;
  const prevStreak = Number(user?.gamification?.streakDays || 0);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const newStreak = lastDate === today ? prevStreak : lastDate === yesterday ? prevStreak + 1 : 1;
  const longest = Math.max(Number(user?.gamification?.longestStreakDays || 0), newStreak);

  await db.collection("users").updateOne(
    { _id: userId },
    {
      $set: {
        "gamification.xpTotal": newXp,
        "gamification.currentLevel": computeLevel(newXp),
        "gamification.streakDays": newStreak,
        "gamification.longestStreakDays": longest,
        "gamification.lastActivityDate": today,
        updatedAt: new Date()
      }
    }
  );

  return { awarded: true, amount: Math.trunc(amount), xpTotal: newXp, level: computeLevel(newXp), streakDays: newStreak };
}
