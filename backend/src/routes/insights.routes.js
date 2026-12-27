import { Router } from "express";
import { getDb } from "../config/db.js";
import { AppError, asyncHandler, sendSuccess, serializeDoc } from "../utils/response.js";

const router = Router();

router.get(
  "/cities/:code",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const city = await db.collection("cities").findOne({ code: req.params.code, isActive: true });
    if (!city) throw new AppError(404, "CITY_NOT_FOUND", `City '${req.params.code}' not found.`);
    const filter = { cityId: city._id };
    if (req.query.assetClass) filter.assetClass = req.query.assetClass;
    const metrics = await db.collection("local_insight_metrics").find(filter).sort({ effectiveDate: -1 }).toArray();
    return sendSuccess(res, { city: serializeDoc(city), metrics: serializeDoc(metrics) });
  })
);

router.get(
  "/cities/:code/timeseries",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const city = await db.collection("cities").findOne({ code: req.params.code });
    if (!city) throw new AppError(404, "CITY_NOT_FOUND", `City '${req.params.code}' not found.`);
    const filter = { "meta.cityId": city._id };
    if (req.query.metricKey) filter["meta.metricKey"] = req.query.metricKey;
    const series = await db.collection("local_insight_timeseries").find(filter).sort({ periodDate: 1 }).limit(500).toArray();
    return sendSuccess(res, serializeDoc(series));
  })
);

router.get(
  "/compare",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const codes = req.query.cities
      ? String(req.query.cities).split(",").map((s) => s.trim())
      : ["pune", "bengaluru", "mumbai", "hyderabad", "delhi_ncr"];
    const cities = await db.collection("cities").find({ code: { $in: codes } }).toArray();
    const cityIds = cities.map((c) => c._id);
    const metrics = await db.collection("local_insight_metrics").find({ cityId: { $in: cityIds } }).toArray();
    return sendSuccess(res, { cities: serializeDoc(cities), metrics: serializeDoc(metrics) });
  })
);

export const marketRouter = Router();

marketRouter.get(
  "/feeds",
  asyncHandler(async (_req, res) => {
    const db = getDb();
    const feeds = await db
      .collection("market_feed_snapshots")
      .aggregate([
        { $sort: { observedAt: -1 } },
        { $group: { _id: "$meta.feedKey", doc: { $first: "$$ROOT" } } },
        { $replaceRoot: { newRoot: "$doc" } },
        { $sort: { displayName: 1 } }
      ])
      .toArray();
    return sendSuccess(res, serializeDoc(feeds));
  })
);

marketRouter.get(
  "/feeds/:feedKey/history",
  asyncHandler(async (req, res) => {
    const docs = await getDb()
      .collection("market_feed_snapshots")
      .find({ "meta.feedKey": req.params.feedKey })
      .sort({ observedAt: -1 })
      .limit(365)
      .toArray();
    return sendSuccess(res, serializeDoc(docs.reverse()));
  })
);

marketRouter.get(
  "/fx",
  asyncHandler(async (req, res) => {
    const base = String(req.query.base || "USD").toUpperCase();
    const quote = String(req.query.quote || "INR").toUpperCase();
    const doc = await getDb()
      .collection("fx_rates")
      .findOne({ "meta.baseCurrency": base, "meta.quoteCurrency": quote }, { sort: { observedAt: -1 } });
    return sendSuccess(res, serializeDoc(doc));
  })
);

export default router;
