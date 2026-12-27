import { Router } from "express";
import { getDb } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { awardXp } from "../services/xp.service.js";
import { AppError, asyncHandler, parsePagination, sendSuccess, serializeDoc } from "../utils/response.js";

const router = Router();
router.use(requireAuth);

router.get(
  "/overview",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const badges = await db.collection("badges").find({ isActive: true }).toArray();
    return sendSuccess(res, {
      gamification: serializeDoc(req.user.gamification),
      allBadges: serializeDoc(badges)
    });
  })
);

router.post(
  "/streak-freeze",
  asyncHandler(async (req, res) => {
    const updated = await getDb().collection("users").findOneAndUpdate(
      { _id: req.user._id, "gamification.streakFreezesLeft": { $gt: 0 } },
      { $inc: { "gamification.streakFreezesLeft": -1 }, $set: { updatedAt: new Date() } },
      { returnDocument: "after", projection: { gamification: 1 } }
    );
    if (!updated) throw new AppError(422, "NO_STREAK_FREEZES", "No streak freezes available.");
    return sendSuccess(res, serializeDoc(updated.gamification));
  })
);

router.get(
  "/xp-history",
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = parsePagination(req.query);
    const col = getDb().collection("xp_ledger");
    const [items, total] = await Promise.all([
      col.find({ userId: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      col.countDocuments({ userId: req.user._id })
    ]);
    return sendSuccess(res, serializeDoc(items), 200, { page, limit, total, hasNext: skip + items.length < total });
  })
);

router.get(
  "/challenges",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const challenges = await db.collection("challenges").find({}).sort({ startsAt: -1 }).toArray();
    const mine = await db.collection("challenge_participants").find({ userId: req.user._id }).toArray();
    return sendSuccess(res, { challenges: serializeDoc(challenges), participation: serializeDoc(mine) });
  })
);

router.post(
  "/challenges/:code/join",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const ch = await db.collection("challenges").findOne({ code: req.params.code });
    if (!ch) throw new AppError(404, "CHALLENGE_NOT_FOUND", "Challenge not found.");
    const doc = {
      challengeId: ch._id,
      userId: req.user._id,
      milestonesCompleted: 0,
      milestoneState: {},
      status: ch.startsAt > new Date() ? "notify_requested" : "in_progress",
      joinedAt: new Date(),
      completedAt: null,
      claimedAt: null
    };
    await db.collection("challenge_participants").updateOne(
      { challengeId: ch._id, userId: req.user._id },
      { $setOnInsert: doc },
      { upsert: true }
    );
    return sendSuccess(res, serializeDoc(doc), 201);
  })
);

router.post(
  "/challenges/:code/claim",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const ch = await db.collection("challenges").findOne({ code: req.params.code });
    if (!ch) throw new AppError(404, "CHALLENGE_NOT_FOUND", "Challenge not found.");
    const part = await db.collection("challenge_participants").findOne({ challengeId: ch._id, userId: req.user._id });
    if (!part) throw new AppError(404, "NOT_JOINED", "Join the challenge first.");
    if (part.status === "claimed") throw new AppError(409, "ALREADY_CLAIMED", "Reward already claimed.");
    if (part.milestonesCompleted < ch.totalMilestones) {
      throw new AppError(422, "MILESTONES_INCOMPLETE", `Complete ${ch.totalMilestones} milestones to claim.`);
    }
    await db.collection("challenge_participants").updateOne(
      { _id: part._id },
      { $set: { status: "claimed", claimedAt: new Date() } }
    );
    const xp = await awardXp({
      userId: req.user._id,
      amount: ch.xpReward,
      sourceType: "challenge",
      sourceId: ch._id,
      description: `Claimed challenge: ${ch.title}`,
      idempotencyKey: `challenge:${req.user._id}:${ch._id}`
    });
    if (ch.streakFreezeReward > 0) {
      await db.collection("users").updateOne(
        { _id: req.user._id },
        { $inc: { "gamification.streakFreezesLeft": ch.streakFreezeReward } }
      );
    }
    return sendSuccess(res, { claimed: true, xp, streakFreezesAdded: ch.streakFreezeReward || 0 });
  })
);

router.get(
  "/leaderboard",
  asyncHandler(async (req, res) => {
    const period = req.query.period === "monthly" ? "monthly" : "weekly";
    const level = req.user.gamification?.currentLevel || "rookie";
    const docs = await getDb()
      .collection("leaderboard_snapshots")
      .find({ cohortType: period, cohortLevel: level })
      .sort({ periodStart: -1, rank: 1 })
      .limit(50)
      .toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

export default router;
