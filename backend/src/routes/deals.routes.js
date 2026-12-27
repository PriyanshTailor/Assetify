import { Router } from "express";
import { z } from "zod";
import { getDb, toObjectId, toDecimal } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { evaluateDeal } from "../services/dealEngine.service.js";
import { awardXp } from "../services/xp.service.js";
import { AppError, asyncHandler, sendSuccess, serializeDoc } from "../utils/response.js";

const router = Router();
router.use(requireAuth);

const createDealSchema = z.object({
  assetClass: z.enum(["real_estate", "automobiles", "gold", "luxury_goods"]),
  title: z.string().trim().min(3).max(160),
  cityCode: z.string().optional(),
  localityText: z.string().optional(),
  askingPriceInr: z.coerce.number().positive(),
  conditionAgeBand: z.string().optional(),
  sellerType: z.enum(["individual_owner", "broker", "builder_dealer"]).optional(),
  assetAttributes: z.record(z.any()).default({}),
  linkedVaultDocIds: z.array(z.string()).default([])
});

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const filter = { userId: req.user._id, status: { $ne: "archived" } };
    if (req.query.assetClass) filter.assetClass = req.query.assetClass;
    if (req.query.verdict) filter.readinessVerdict = req.query.verdict;
    const docs = await getDb().collection("deal_checks").find(filter).sort({ updatedAt: -1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

router.post(
  "/",
  validate(createDealSchema),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const cityDoc = req.body.cityCode ? await db.collection("cities").findOne({ code: req.body.cityCode }) : null;
    const evalResult = evaluateDeal(req.body, cityDoc);
    const now = new Date();
    const doc = {
      userId: req.user._id,
      familyGroupId: null,
      assetClass: req.body.assetClass,
      cityId: cityDoc?._id || null,
      microMarketId: null,
      title: req.body.title,
      localityText: req.body.localityText || null,
      askingPriceInr: toDecimal(req.body.askingPriceInr),
      conditionAgeBand: req.body.conditionAgeBand || null,
      sellerType: req.body.sellerType || null,
      status: evalResult.status,
      readinessVerdict: evalResult.readinessVerdict,
      confidenceScore: evalResult.confidenceScore,
      fairPriceMinInr: toDecimal(evalResult.fairPriceMinInr),
      fairPriceMaxInr: toDecimal(evalResult.fairPriceMaxInr),
      premiumOverFairPct: toDecimal(evalResult.premiumOverFairPct),
      allInCostInr: toDecimal(evalResult.allInCostInr),
      assetAttributes: req.body.assetAttributes,
      costBreakdown: evalResult.costBreakdown.map((c) => ({ ...c, amountInr: toDecimal(c.amountInr) })),
      redFlags: evalResult.redFlags,
      checklistItems: evalResult.checklistItems,
      sellerQuestions: evalResult.sellerQuestions,
      linkedVaultDocIds: req.body.linkedVaultDocIds.map(toObjectId).filter(Boolean),
      linkedOcrJobIds: [],
      externalBenchmarkRefs: cityDoc ? [{ collection: "cities", refId: cityDoc._id, sourceName: cityDoc.name, asOfDate: cityDoc.updatedAt }] : [],
      sourcesSnapshot: [{ name: "ASSETIFY Curated Benchmark Engine", period: "Dec 2026" }],
      benchmarkPeriod: "Dec 2026",
      createdAt: now,
      updatedAt: now
    };
    const { insertedId } = await db.collection("deal_checks").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

router.get(
  "/comparisons",
  asyncHandler(async (req, res) => {
    const docs = await getDb().collection("deal_comparisons").find({ userId: req.user._id }).sort({ createdAt: -1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

router.post(
  "/comparisons",
  asyncHandler(async (req, res) => {
    const dealCheckIds = (req.body.dealCheckIds || []).map(toObjectId).filter(Boolean);
    const doc = {
      userId: req.user._id,
      name: String(req.body.name || "Saved Comparison"),
      assetClass: String(req.body.assetClass || "real_estate"),
      dealCheckIds,
      createdAt: new Date()
    };
    const { insertedId } = await getDb().collection("deal_comparisons").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid deal ID.");
    const doc = await getDb().collection("deal_checks").findOne({ _id: id, userId: req.user._id });
    if (!doc) throw new AppError(404, "DEAL_NOT_FOUND", "Deal check not found.");
    return sendSuccess(res, serializeDoc(doc));
  })
);

router.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid deal ID.");
    const $set = { updatedAt: new Date() };
    if (req.body.checklistItems) $set.checklistItems = req.body.checklistItems;
    if (req.body.title) $set.title = req.body.title;
    const updated = await getDb().collection("deal_checks").findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { $set },
      { returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "DEAL_NOT_FOUND", "Deal check not found.");
    return sendSuccess(res, serializeDoc(updated));
  })
);

router.post(
  "/:id/documents",
  asyncHandler(async (req, res) => {
    const dealId = toObjectId(req.params.id);
    const docId = toObjectId(req.body.vaultDocumentId);
    if (!dealId || !docId) throw new AppError(400, "INVALID_ID", "Invalid deal or document ID.");
    const updated = await getDb().collection("deal_checks").findOneAndUpdate(
      { _id: dealId, userId: req.user._id },
      { $addToSet: { linkedVaultDocIds: docId }, $set: { updatedAt: new Date() } },
      { returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "DEAL_NOT_FOUND", "Deal check not found.");
    return sendSuccess(res, serializeDoc(updated));
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid deal ID.");
    await getDb().collection("deal_checks").updateOne(
      { _id: id, userId: req.user._id },
      { $set: { status: "archived", updatedAt: new Date() } }
    );
    return sendSuccess(res, { archived: true });
  })
);

// Due Diligence Simulator (mounted at /dd-simulator)
export const ddSimulatorRouter = Router();
ddSimulatorRouter.use(requireAuth);

ddSimulatorRouter.get(
  "/scenarios",
  asyncHandler(async (_req, res) => {
    const docs = await getDb().collection("dd_simulator_scenarios").find({}).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

ddSimulatorRouter.post(
  "/runs",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const scenarioId = toObjectId(req.body.scenarioId);
    if (!scenarioId) throw new AppError(400, "INVALID_ID", "Invalid scenarioId.");
    const scenario = await db.collection("dd_simulator_scenarios").findOne({ _id: scenarioId });
    if (!scenario) throw new AppError(404, "SCENARIO_NOT_FOUND", "Scenario not found.");
    const chosen = req.body.chosenAction === "pay_immediately" ? "pay_immediately" : "pause_and_check";
    const xpAmount = chosen === "pause_and_check" ? 80 : 20;
    const doc = {
      userId: req.user._id,
      scenarioId,
      checkedItemKeys: req.body.checkedItemKeys || [],
      chosenAction: chosen,
      outcomeSummary: chosen === "pause_and_check" ? scenario.pauseConsequence : scenario.urgentConsequence,
      xpAwarded: xpAmount,
      completedAt: new Date()
    };
    const { insertedId } = await db.collection("dd_simulator_runs").insertOne(doc);
    await awardXp({
      userId: req.user._id,
      amount: xpAmount,
      sourceType: "dd_simulator",
      sourceId: insertedId,
      description: `DD Simulator: ${scenario.title}`,
      idempotencyKey: `dd:${req.user._id}:${scenarioId}:${chosen}`
    });
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

export default router;
