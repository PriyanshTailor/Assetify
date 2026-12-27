import { Router } from "express";
import { z } from "zod";
import { getDb, toDecimal, toObjectId } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { AppError, asyncHandler, parsePagination, sendSuccess, serializeDoc } from "../utils/response.js";

const router = Router();
router.use(requireAuth);

router.get(
  "/portfolio",
  asyncHandler(async (req, res) => {
    const portfolio = await getDb().collection("sandbox_portfolios").findOne({ userId: req.user._id });
    return sendSuccess(res, serializeDoc(portfolio));
  })
);

router.post(
  "/portfolio/seed",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const existing = await db.collection("sandbox_portfolios").findOne({ userId: req.user._id });
    if (existing) return sendSuccess(res, serializeDoc(existing));
    const now = new Date();
    const seedCash = toDecimal(1000000);
    const doc = {
      userId: req.user._id,
      currency: "INR",
      seededCashInr: seedCash,
      availableCashInr: seedCash,
      totalFeesInr: toDecimal(0),
      investedValueInr: toDecimal(0),
      totalPortfolioValueInr: seedCash,
      unrealisedPnlInr: toDecimal(0),
      cagrPct: toDecimal(0),
      diversificationScore: 0,
      holdings: [],
      seededAt: now,
      updatedAt: now
    };
    const { insertedId } = await db.collection("sandbox_portfolios").insertOne(doc);
    await db.collection("sandbox_transactions").insertOne({
      portfolioId: insertedId,
      userId: req.user._id,
      assetId: null,
      symbolSnapshot: "CASH",
      txType: "seed",
      units: toDecimal(0, 4),
      unitPriceInr: toDecimal(1),
      grossAmountInr: seedCash,
      feeInr: toDecimal(0),
      netAmountInr: seedCash,
      cashAfterInr: seedCash,
      scenarioRunId: null,
      idempotencyKey: `seed:${req.user._id}`,
      executedAt: now
    });
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

router.get(
  "/assets",
  asyncHandler(async (req, res) => {
    const filter = { isActive: true };
    if (req.query.assetClass) filter.assetClass = req.query.assetClass;
    const docs = await getDb().collection("sandbox_assets").find(filter).sort({ assetClass: 1, name: 1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

router.get(
  "/assets/:symbol",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const asset = await db.collection("sandbox_assets").findOne({ symbol: req.params.symbol });
    if (!asset) throw new AppError(404, "ASSET_NOT_FOUND", "Simulated asset not found.");
    const prices = await db
      .collection("sandbox_asset_prices")
      .find({ "meta.assetId": asset._id })
      .sort({ priceDate: 1 })
      .limit(365)
      .toArray();
    return sendSuccess(res, { asset: serializeDoc(asset), priceHistory: serializeDoc(prices) });
  })
);

const orderSchema = z.object({
  symbol: z.string().min(1),
  side: z.enum(["buy", "sell"]),
  units: z.number().positive()
});

router.post(
  "/orders",
  validate(orderSchema),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const idempotencyKey = req.headers["x-idempotency-key"];
    if (!idempotencyKey) {
      throw new AppError(400, "IDEMPOTENCY_KEY_REQUIRED", "Provide X-Idempotency-Key header for simulated orders.");
    }
    const existingTx = await db.collection("sandbox_transactions").findOne({ idempotencyKey: String(idempotencyKey) });
    if (existingTx) return sendSuccess(res, serializeDoc(existingTx));

    const asset = await db.collection("sandbox_assets").findOne({ symbol: req.body.symbol, isActive: true });
    if (!asset) throw new AppError(404, "ASSET_NOT_FOUND", "Simulated asset not found.");
    const portfolio = await db.collection("sandbox_portfolios").findOne({ userId: req.user._id });
    if (!portfolio) throw new AppError(404, "PORTFOLIO_NOT_FOUND", "Seed your virtual sandbox first.");

    const price = Number(asset.currentSimPriceInr.toString());
    const feeRate = Number(asset.feeRatePct?.toString() ?? 0.0015);
    const units = Number(req.body.units);
    const gross = price * units;
    const fee = Math.round(gross * feeRate * 100) / 100;
    const cash = Number(portfolio.availableCashInr.toString());
    const holdings = [...(portfolio.holdings || [])];
    const hIdx = holdings.findIndex((h) => h.symbol === asset.symbol);

    let newCash = cash;
    let net = gross;
    if (req.body.side === "buy") {
      net = gross + fee;
      if (cash < net) {
        throw new AppError(422, "INSUFFICIENT_VIRTUAL_CASH", `Available virtual balance ₹${cash.toFixed(2)} is below ₹${net.toFixed(2)}.`);
      }
      newCash = cash - net;
      if (hIdx >= 0) {
        const oldUnits = Number(holdings[hIdx].units.toString());
        const oldCost = Number(holdings[hIdx].avgCostInr.toString());
        const totalUnits = oldUnits + units;
        const avgCost = (oldUnits * oldCost + gross) / totalUnits;
        holdings[hIdx] = { ...holdings[hIdx], units: toDecimal(totalUnits, 6), avgCostInr: toDecimal(avgCost) };
      } else {
        holdings.push({
          assetId: asset._id,
          symbol: asset.symbol,
          assetClass: asset.assetClass,
          units: toDecimal(units, 6),
          avgCostInr: toDecimal(price),
          currentValueInr: toDecimal(gross),
          unrealisedPnlInr: toDecimal(0)
        });
      }
    } else {
      const heldUnits = hIdx >= 0 ? Number(holdings[hIdx].units.toString()) : 0;
      if (heldUnits < units) {
        throw new AppError(422, "INSUFFICIENT_UNITS", `You hold ${heldUnits} units of ${asset.symbol}.`);
      }
      net = Math.max(0, gross - fee);
      newCash = cash + net;
      const rem = heldUnits - units;
      if (rem <= 0) holdings.splice(hIdx, 1);
      else holdings[hIdx] = { ...holdings[hIdx], units: toDecimal(rem, 6) };
    }

    const totalFees = Number(portfolio.totalFeesInr.toString()) + fee;
    const now = new Date();
    const filter = req.body.side === "buy" ? { _id: portfolio._id, availableCashInr: { $gte: toDecimal(net) } } : { _id: portfolio._id };
    const updatedPortfolio = await db.collection("sandbox_portfolios").findOneAndUpdate(
      filter,
      { $set: { availableCashInr: toDecimal(newCash), totalFeesInr: toDecimal(totalFees), holdings, updatedAt: now } },
      { returnDocument: "after" }
    );
    if (!updatedPortfolio) {
      throw new AppError(409, "CONCURRENT_UPDATE", "Balance changed concurrently. Retry order.");
    }

    const tx = {
      portfolioId: portfolio._id,
      userId: req.user._id,
      assetId: asset._id,
      symbolSnapshot: asset.symbol,
      txType: req.body.side,
      units: toDecimal(units, 6),
      unitPriceInr: toDecimal(price),
      grossAmountInr: toDecimal(gross),
      feeInr: toDecimal(fee),
      netAmountInr: toDecimal(net),
      cashAfterInr: toDecimal(newCash),
      scenarioRunId: null,
      idempotencyKey: String(idempotencyKey),
      executedAt: now
    };
    const { insertedId } = await db.collection("sandbox_transactions").insertOne(tx);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...tx }), 201);
  })
);

router.get(
  "/transactions",
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = parsePagination(req.query);
    const col = getDb().collection("sandbox_transactions");
    const [items, total] = await Promise.all([
      col.find({ userId: req.user._id }).sort({ executedAt: -1 }).skip(skip).limit(limit).toArray(),
      col.countDocuments({ userId: req.user._id })
    ]);
    return sendSuccess(res, serializeDoc(items), 200, { page, limit, total, hasNext: skip + items.length < total });
  })
);

router.get(
  "/shock-scenarios",
  asyncHandler(async (_req, res) => {
    const docs = await getDb()
      .collection("shock_scenarios")
      .find({ isActive: true }, { projection: { revealedTitle: 0, revealedPeriodStart: 0, revealedPeriodEnd: 0 } })
      .sort({ sortOrder: 1 })
      .toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

router.post(
  "/shock-scenarios/:code/runs",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const scenario = await db.collection("shock_scenarios").findOne({ code: req.params.code, isActive: true });
    if (!scenario) throw new AppError(404, "SCENARIO_NOT_FOUND", "Shock scenario not found.");
    const portfolio = await db.collection("sandbox_portfolios").findOne({ userId: req.user._id });
    if (!portfolio) throw new AppError(404, "PORTFOLIO_NOT_FOUND", "Seed your virtual sandbox first.");
    const run = {
      userId: req.user._id,
      portfolioId: portfolio._id,
      scenarioId: scenario._id,
      status: "in_progress",
      currentRound: 1,
      startingValueInr: portfolio.totalPortfolioValueInr,
      finalValueInr: null,
      returnPct: null,
      decisions: [],
      behaviouralFeedback: [],
      xpAwarded: 0,
      startedAt: new Date(),
      revealedAt: null,
      completedAt: null
    };
    const { insertedId } = await db.collection("shock_scenario_runs").insertOne(run);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...run }), 201);
  })
);

router.post(
  "/shock-runs/:id/decisions",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid run ID.");
    const db = getDb();
    const run = await db.collection("shock_scenario_runs").findOne({ _id: id, userId: req.user._id });
    if (!run) throw new AppError(404, "RUN_NOT_FOUND", "Shock run not found.");
    const decision = {
      roundNumber: Number(req.body.roundNumber || run.currentRound),
      selectedOptionKey: String(req.body.selectedOptionKey || ""),
      reasoningNote: req.body.reasoningNote || null,
      executedDelta: req.body.executedDelta || {},
      decidedAt: new Date()
    };
    const updated = await db.collection("shock_scenario_runs").findOneAndUpdate(
      { _id: id },
      { $push: { decisions: decision }, $inc: { currentRound: 1 } },
      { returnDocument: "after" }
    );
    return sendSuccess(res, serializeDoc(updated));
  })
);

router.get(
  "/shock-runs/:id/results",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid run ID.");
    const db = getDb();
    const run = await db.collection("shock_scenario_runs").findOne({ _id: id, userId: req.user._id });
    if (!run) throw new AppError(404, "RUN_NOT_FOUND", "Shock run not found.");
    const scenario = await db.collection("shock_scenarios").findOne({ _id: run.scenarioId });
    return sendSuccess(res, {
      run: serializeDoc(run),
      revealedScenario: scenario ? serializeDoc({
        revealedTitle: scenario.revealedTitle,
        revealedPeriodStart: scenario.revealedPeriodStart,
        revealedPeriodEnd: scenario.revealedPeriodEnd,
        baseline6040Series: scenario.baseline6040Series,
        panicExitSeries: scenario.panicExitSeries
      }) : null
    });
  })
);

export const healthScoreRouter = Router();
healthScoreRouter.use(requireAuth);

healthScoreRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const scores = await getDb()
      .collection("asset_health_scores")
      .find({ userId: req.user._id })
      .sort({ recordedAt: -1 })
      .limit(12)
      .toArray();
    return sendSuccess(res, { latest: serializeDoc(scores[0] || null), history: serializeDoc(scores.reverse()) });
  })
);

healthScoreRouter.post(
  "/recalculate",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const [portfolio, vaultCount, dealsCount] = await Promise.all([
      db.collection("sandbox_portfolios").findOne({ userId: req.user._id }),
      db.collection("vault_documents").countDocuments({ ownerUserId: req.user._id, isDeleted: false }),
      db.collection("deal_checks").countDocuments({ userId: req.user._id, status: "completed" })
    ]);
    const cashRatio = portfolio ? Number(portfolio.availableCashInr.toString()) / Math.max(1, Number(portfolio.seededCashInr.toString())) : 0.2;
    const liquidityScore = Math.min(212, Math.round(120 + cashRatio * 180));
    const debtStressScore = 175;
    const diversificationScore = Math.min(170, Math.round(((portfolio?.diversificationScore || 50) / 100) * 170));
    const diligenceDocsScore = Math.min(128, 40 + vaultCount * 16 + dealsCount * 12);
    const protectionScore = 96;
    const totalScore = Math.min(850, liquidityScore + debtStressScore + diversificationScore + diligenceDocsScore + protectionScore);
    const bandLabel = totalScore >= 750 ? "resilient" : totalScore >= 650 ? "strong" : totalScore >= 500 ? "developing" : "fragile";
    const snapshot = {
      recordedAt: new Date(),
      userId: req.user._id,
      totalScore,
      pillars: { liquidityScore, debtStressScore, diversificationScore, diligenceDocsScore, protectionScore },
      bandLabel,
      recommendations: [
        { potentialPoints: 18, area: "Diversification", detail: "Keep single-asset concentration below 55% in the sandbox." },
        { potentialPoints: 14, area: "Protection", detail: "Complete term-life and home-structure insurance checklists." }
      ],
      inputSnapshot: { vaultCount, dealsCount, cashRatio: Math.round(cashRatio * 100) / 100 }
    };
    await db.collection("asset_health_scores").insertOne(snapshot);
    return sendSuccess(res, serializeDoc(snapshot), 201);
  })
);

export default router;
