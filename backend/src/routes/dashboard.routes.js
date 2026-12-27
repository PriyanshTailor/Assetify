import { Router } from "express";
import { getDb } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { asyncHandler, sendSuccess, serializeDoc } from "../utils/response.js";

const router = Router();

router.get(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const db = getDb();
    const userId = req.user._id;
    const [
      assetClasses,
      sandbox,
      roadmap,
      latestDeal,
      activeChallenge,
      recentNotifications,
      recentXp,
      latestEnrollment
    ] = await Promise.all([
      db.collection("asset_classes").find({ isActive: true }).sort({ sortOrder: 1 }).toArray(),
      db.collection("sandbox_portfolios").findOne({ userId }),
      db.collection("learning_roadmaps").findOne({ userId, status: { $in: ["approved", "draft"] } }, { sort: { updatedAt: -1 } }),
      db.collection("deal_checks").findOne({ userId, status: { $ne: "archived" } }, { sort: { updatedAt: -1 } }),
      db.collection("challenges").findOne({ isActive: true }, { sort: { startsAt: -1 } }),
      db.collection("notifications").find({ userId }).sort({ createdAt: -1 }).limit(5).toArray(),
      db.collection("xp_ledger").find({ userId }).sort({ createdAt: -1 }).limit(5).toArray(),
      db.collection("enrollments").findOne({ userId, status: "in_progress" }, { sort: { updatedAt: -1 } })
    ]);

    return sendSuccess(res, {
      user: serializeDoc(req.user),
      isFirstTime: (req.user.gamification?.xpTotal || 0) === 0 && !sandbox,
      continueLearning: serializeDoc(latestEnrollment),
      sandbox: serializeDoc(sandbox),
      roadmap: serializeDoc(roadmap),
      assetClasses: serializeDoc(assetClasses),
      latestDealCheck: serializeDoc(latestDeal),
      activeChallenge: serializeDoc(activeChallenge),
      recentNotifications: serializeDoc(recentNotifications),
      recentXpEvents: serializeDoc(recentXp)
    });
  })
);

export default router;
