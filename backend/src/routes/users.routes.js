import { Router } from "express";
import { z } from "zod";
import { getDb, toObjectId } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { AppError, asyncHandler, sendSuccess, serializeDoc } from "../utils/response.js";

const router = Router();
router.use(requireAuth);

const patchMeSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(20).nullable().optional(),
  avatarUrl: z.string().url().nullable().optional(),
  preferences: z
    .object({
      language: z.enum(["en", "hi", "gu", "mr", "ta", "kn"]).optional(),
      cityId: z.string().nullable().optional(),
      assetInterests: z.array(z.string()).optional(),
      evaluationScale: z.enum(["under_5l", "5l_25l", "25l_1cr", "1cr_plus"]).nullable().optional(),
      mainGoal: z.enum(["evaluate_purchase", "build_foundations", "practise_sandbox", "spot_red_flags"]).nullable().optional(),
      comfortLevel: z.enum(["curious_beginner", "comfortable_basics", "experienced_evaluator"]).nullable().optional(),
      lowBandwidthMode: z.boolean().optional()
    })
    .optional(),
  notificationPrefs: z
    .object({
      emailEnabled: z.boolean().optional(),
      pushEnabled: z.boolean().optional(),
      regulatoryAlerts: z.boolean().optional(),
      scamAlerts: z.boolean().optional(),
      taskReminders: z.boolean().optional(),
      streakReminders: z.boolean().optional()
    })
    .optional()
});

router.get("/me", asyncHandler(async (req, res) => sendSuccess(res, serializeDoc(req.user))));

router.patch(
  "/me",
  validate(patchMeSchema),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const $set = { updatedAt: new Date() };
    if (req.body.fullName !== undefined) $set.fullName = req.body.fullName;
    if (req.body.phone !== undefined) $set.phone = req.body.phone;
    if (req.body.avatarUrl !== undefined) $set.avatarUrl = req.body.avatarUrl;
    if (req.body.preferences) {
      for (const [k, v] of Object.entries(req.body.preferences)) {
        $set[`preferences.${k}`] = k === "cityId" && v ? toObjectId(v) : v;
      }
    }
    if (req.body.notificationPrefs) {
      for (const [k, v] of Object.entries(req.body.notificationPrefs)) {
        $set[`notificationPrefs.${k}`] = v;
      }
    }
    const updated = await db.collection("users").findOneAndUpdate(
      { _id: req.user._id },
      { $set },
      { returnDocument: "after", projection: { passwordHash: 0 } }
    );
    return sendSuccess(res, serializeDoc(updated));
  })
);

router.delete(
  "/me",
  asyncHandler(async (req, res) => {
    const now = new Date();
    const db = getDb();
    await db.collection("users").updateOne(
      { _id: req.user._id },
      { $set: { status: "deleted", deletedAt: now, updatedAt: now } }
    );
    await db.collection("user_sessions").updateMany({ userId: req.user._id, revokedAt: null }, { $set: { revokedAt: now } });
    res.clearCookie("refreshToken", { path: "/api/v1/auth" });
    return sendSuccess(res, { deleted: true });
  })
);

router.get(
  "/me/consents",
  asyncHandler(async (req, res) => {
    const docs = await getDb().collection("user_consents").find({ userId: req.user._id }).sort({ grantedAt: -1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

const consentSchema = z.object({
  consentType: z.enum(["educational_scope", "terms_of_service", "privacy_policy", "ai_roadmap_personalisation", "family_sharing_policy"]),
  policyVersion: z.string().min(1).default("2026-12-01"),
  accepted: z.boolean()
});

router.post(
  "/me/consents",
  validate(consentSchema),
  asyncHandler(async (req, res) => {
    const doc = {
      userId: req.user._id,
      ...req.body,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || null,
      grantedAt: new Date(),
      revokedAt: req.body.accepted ? null : new Date()
    };
    const { insertedId } = await getDb().collection("user_consents").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

// Onboarding & Roadmap (exported separately and mounted at /api/v1/onboarding)
export const onboardingRouter = Router();
onboardingRouter.use(requireAuth);

const onboardingStepSchema = z.object({
  step: z.number().int().min(1).max(6),
  preferences: patchMeSchema.shape.preferences.optional()
});

onboardingRouter.patch(
  "/step",
  validate(onboardingStepSchema),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const $set = { onboardingStep: req.body.step, updatedAt: new Date() };
    if (req.body.preferences) {
      for (const [k, v] of Object.entries(req.body.preferences)) {
        $set[`preferences.${k}`] = k === "cityId" && v ? toObjectId(v) : v;
      }
    }
    const updated = await db.collection("users").findOneAndUpdate(
      { _id: req.user._id },
      { $set },
      { returnDocument: "after", projection: { passwordHash: 0 } }
    );
    return sendSuccess(res, serializeDoc(updated));
  })
);

onboardingRouter.post(
  "/roadmap/generate",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const interests = req.user.preferences?.assetInterests || ["real_estate", "mutual_funds"];
    const pace = ["light_20m", "balanced_35m", "deep_60m"].includes(req.body?.pace) ? req.body.pace : "balanced_35m";
    const now = new Date();
    const roadmap = {
      userId: req.user._id,
      cityId: req.user.preferences?.cityId || null,
      assetInterestsSnapshot: interests,
      mainGoalSnapshot: req.user.preferences?.mainGoal || "build_foundations",
      pace,
      status: "draft",
      generatedByModel: "deterministic-template-v1",
      phases: [
        {
          phaseCode: "days_1_30",
          title: "Foundations & True Costs",
          summary: "Separate sticker prices from total ownership costs and fee drag.",
          estimatedMinutes: 150,
          items: [
            { itemId: "d1_1", itemType: "calculator", referenceId: "rent-vs-buy", title: "Rent vs. Buy Break-Even Lab", durationMinutes: 25, isSelected: true, status: "pending", completedAt: null, sortOrder: 1 },
            { itemId: "d1_2", itemType: "lesson", referenceId: "direct-vs-regular", title: "Direct vs. Regular Mutual Funds", durationMinutes: 20, isSelected: true, status: "pending", completedAt: null, sortOrder: 2 }
          ]
        },
        {
          phaseCode: "days_31_60",
          title: "Due Diligence & Practice",
          summary: "Verify legal documents and practise portfolio allocation safely.",
          estimatedMinutes: 180,
          items: [
            { itemId: "d2_1", itemType: "lesson", referenceId: "rera-title-deeds", title: "RERA & Title Deed Red Flags", durationMinutes: 35, isSelected: true, status: "pending", completedAt: null, sortOrder: 1 },
            { itemId: "d2_2", itemType: "sandbox_scenario", referenceId: "rate-hike-shock", title: "Virtual Sandbox: Market Shock Sim", durationMinutes: 30, isSelected: true, status: "pending", completedAt: null, sortOrder: 2 }
          ]
        },
        {
          phaseCode: "days_61_90",
          title: "Negotiation & Credential",
          summary: "Practise seller conversations and earn your verified credential.",
          estimatedMinutes: 150,
          items: [
            { itemId: "d3_1", itemType: "negotiation_roleplay", referenceId: "builder-terms", title: "AI Negotiation Roleplay", durationMinutes: 25, isSelected: true, status: "pending", completedAt: null, sortOrder: 1 },
            { itemId: "d3_2", itemType: "assessment", referenceId: "RE-2026", title: "Readiness Certification Assessment", durationMinutes: 30, isSelected: true, status: "pending", completedAt: null, sortOrder: 2 }
          ]
        }
      ],
      approvedAt: null,
      createdAt: now,
      updatedAt: now
    };
    const { insertedId } = await db.collection("learning_roadmaps").insertOne(roadmap);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...roadmap }), 201);
  })
);

onboardingRouter.get(
  "/roadmap",
  asyncHandler(async (req, res) => {
    const roadmap = await getDb()
      .collection("learning_roadmaps")
      .findOne({ userId: req.user._id, status: { $in: ["approved", "draft"] } }, { sort: { updatedAt: -1 } });
    return sendSuccess(res, serializeDoc(roadmap));
  })
);

onboardingRouter.patch(
  "/roadmap",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const roadmap = await db.collection("learning_roadmaps").findOne({ userId: req.user._id }, { sort: { updatedAt: -1 } });
    if (!roadmap) throw new AppError(404, "ROADMAP_NOT_FOUND", "No roadmap found. Generate one first.");
    const $set = { updatedAt: new Date() };
    if (req.body.pace) $set.pace = req.body.pace;
    if (req.body.phases) $set.phases = req.body.phases;
    if (req.body.approve === true) {
      $set.status = "approved";
      $set.approvedAt = new Date();
      await db.collection("users").updateOne(
        { _id: req.user._id },
        { $set: { onboardingStep: 6, onboardingCompletedAt: new Date(), updatedAt: new Date() } }
      );
    }
    const updated = await db.collection("learning_roadmaps").findOneAndUpdate(
      { _id: roadmap._id },
      { $set },
      { returnDocument: "after" }
    );
    return sendSuccess(res, serializeDoc(updated));
  })
);

export const billingRouter = Router();
billingRouter.use(requireAuth);

billingRouter.get(
  "/subscription",
  asyncHandler(async (req, res) => {
    const sub = await getDb().collection("user_subscriptions").findOne({ userId: req.user._id }, { sort: { createdAt: -1 } });
    return sendSuccess(res, serializeDoc(sub));
  })
);

billingRouter.post(
  "/subscribe",
  validate(z.object({
    planCode: z.enum(["explorer", "intelligence_pro", "family_cobuyer"]),
    billingCycle: z.enum(["monthly", "yearly", "free"]).default("monthly")
  })),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const plan = await db.collection("subscription_plans").findOne({ code: req.body.planCode });
    if (!plan) throw new AppError(404, "PLAN_NOT_FOUND", "Subscription plan not found.");
    const now = new Date();
    const trialEnds = plan.trialDays > 0 ? new Date(now.getTime() + plan.trialDays * 86400000) : null;
    const periodEnd = new Date(now);
    periodEnd.setMonth(periodEnd.getMonth() + (req.body.billingCycle === "yearly" ? 12 : 1));
    const doc = {
      userId: req.user._id,
      planCode: plan.code,
      status: plan.code === "explorer" ? "active" : trialEnds ? "trialing" : "active",
      billingCycle: plan.code === "explorer" ? "free" : req.body.billingCycle,
      amountPaidInr: plan.priceInrMonthly,
      currency: "INR",
      provider: plan.code === "explorer" ? "free" : "manual",
      providerCustomerId: null,
      providerSubscriptionId: null,
      providerLatestPaymentId: null,
      trialEndsAt: trialEnds,
      currentPeriodStart: now,
      currentPeriodEnd: plan.code === "explorer" ? null : periodEnd,
      cancelAtPeriodEnd: false,
      cancelledAt: null,
      createdAt: now,
      updatedAt: now
    };
    const { insertedId } = await db.collection("user_subscriptions").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

billingRouter.post(
  "/cancel",
  asyncHandler(async (req, res) => {
    const now = new Date();
    const updated = await getDb().collection("user_subscriptions").findOneAndUpdate(
      { userId: req.user._id, status: { $in: ["active", "trialing"] } },
      { $set: { cancelAtPeriodEnd: true, cancelledAt: now, updatedAt: now } },
      { sort: { createdAt: -1 }, returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "SUBSCRIPTION_NOT_FOUND", "No active subscription found.");
    return sendSuccess(res, serializeDoc(updated));
  })
);

export default router;
