import { Router } from "express";
import { z } from "zod";
import { getDb, toObjectId, toDecimal } from "../config/db.js";
import { requireAuth, optionalAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { runCalculator } from "../utils/calculators.js";
import { AppError, asyncHandler, sendSuccess, serializeDoc } from "../utils/response.js";

const router = Router();

// --- Financial Tools (8 Calculators) ---
router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const tools = await getDb().collection("financial_tool_definitions").find({ isActive: true }).sort({ category: 1, name: 1 }).toArray();
    return sendSuccess(res, serializeDoc(tools));
  })
);

router.get(
  "/runs",
  requireAuth,
  asyncHandler(async (req, res) => {
    const filter = { userId: req.user._id };
    if (req.query.toolSlug) filter.toolSlug = req.query.toolSlug;
    const docs = await getDb().collection("calculator_runs").find(filter).sort({ createdAt: -1 }).limit(50).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

router.delete(
  "/runs/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid run ID.");
    await getDb().collection("calculator_runs").deleteOne({ _id: id, userId: req.user._id });
    return sendSuccess(res, { deleted: true });
  })
);

router.get(
  "/:slug",
  asyncHandler(async (req, res) => {
    const tool = await getDb().collection("financial_tool_definitions").findOne({ slug: req.params.slug });
    if (!tool) throw new AppError(404, "TOOL_NOT_FOUND", "Financial tool not found.");
    return sendSuccess(res, serializeDoc(tool));
  })
);

const calcSchema = z.object({
  inputs: z.record(z.any()).default({}),
  assumptions: z.record(z.any()).optional(),
  label: z.string().max(120).optional()
});

router.post(
  "/:slug/calculate",
  optionalAuth,
  validate(calcSchema),
  asyncHandler(async (req, res) => {
    const tool = await getDb().collection("financial_tool_definitions").findOne({ slug: req.params.slug }).catch(() => null);
    const mergedAssumptions = { ...(tool?.defaultAssumptions || {}), ...(req.body.assumptions || {}) };
    const result = runCalculator(req.params.slug, req.body.inputs, mergedAssumptions);
    return sendSuccess(res, {
      toolSlug: req.params.slug,
      inputs: req.body.inputs,
      assumptions: mergedAssumptions,
      ...result
    });
  })
);

router.post(
  "/:slug/runs",
  requireAuth,
  validate(calcSchema),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const tool = await db.collection("financial_tool_definitions").findOne({ slug: req.params.slug });
    const mergedAssumptions = { ...(tool?.defaultAssumptions || {}), ...(req.body.assumptions || {}) };
    const result = runCalculator(req.params.slug, req.body.inputs, mergedAssumptions);
    const doc = {
      userId: req.user._id,
      toolSlug: req.params.slug,
      label: req.body.label || `${req.params.slug} run`,
      inputs: req.body.inputs,
      assumptions: mergedAssumptions,
      outputs: result.outputs,
      scenarioTable: result.scenarioTable,
      ruleVersionId: tool?.ruleVersionId || null,
      createdAt: new Date()
    };
    const { insertedId } = await db.collection("calculator_runs").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

// --- Fund & Product Check (mounted separately under /products in routes/index.js) ---
export const productsRouter = Router();

productsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const filter = { isActive: true };
    if (req.query.productType) filter.productType = req.query.productType;
    if (req.query.q) filter.name = { $regex: String(req.query.q), $options: "i" };
    const docs = await getDb().collection("financial_products").find(filter).sort({ name: 1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

productsRouter.get(
  "/comparisons",
  requireAuth,
  asyncHandler(async (req, res) => {
    const docs = await getDb().collection("product_comparisons").find({ userId: req.user._id }).sort({ createdAt: -1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

productsRouter.post(
  "/comparisons",
  requireAuth,
  asyncHandler(async (req, res) => {
    const productIds = (req.body.productIds || []).map(toObjectId).filter(Boolean);
    const doc = {
      userId: req.user._id,
      productIds,
      capitalInr: toDecimal(req.body.capitalInr ?? 1000000),
      holdingHorizonYears: Number(req.body.holdingHorizonYears ?? 10),
      createdAt: new Date()
    };
    const { insertedId } = await getDb().collection("product_comparisons").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

productsRouter.get(
  "/:code",
  asyncHandler(async (req, res) => {
    const doc = await getDb().collection("financial_products").findOne({ code: req.params.code });
    if (!doc) throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found.");
    return sendSuccess(res, serializeDoc(doc));
  })
);

productsRouter.get(
  "/:code/history",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const product = await db.collection("financial_products").findOne({ code: req.params.code });
    if (!product) throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found.");
    const history = await db
      .collection("product_nav_history")
      .find({ "meta.productId": product._id })
      .sort({ navDate: 1 })
      .limit(1095)
      .toArray();
    return sendSuccess(res, serializeDoc(history));
  })
);

export default router;
