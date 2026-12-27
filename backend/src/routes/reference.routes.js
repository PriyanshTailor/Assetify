import { Router } from "express";
import { getDb } from "../config/db.js";
import { AppError, asyncHandler, sendSuccess, serializeDoc } from "../utils/response.js";

const router = Router();

router.get(
  "/asset-classes",
  asyncHandler(async (_req, res) => {
    const docs = await getDb().collection("asset_classes").find({ isActive: true }).sort({ sortOrder: 1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

router.get(
  "/cities",
  asyncHandler(async (_req, res) => {
    const docs = await getDb()
      .collection("cities")
      .find({ isActive: true }, { projection: { microMarkets: 0 } })
      .sort({ isCurated: -1, name: 1 })
      .toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

router.get(
  "/cities/:code/micro-markets",
  asyncHandler(async (req, res) => {
    const city = await getDb().collection("cities").findOne({ code: req.params.code, isActive: true });
    if (!city) throw new AppError(404, "CITY_NOT_FOUND", `City '${req.params.code}' not found.`);
    return sendSuccess(res, serializeDoc(city.microMarkets || []));
  })
);

router.get(
  "/plans",
  asyncHandler(async (_req, res) => {
    const docs = await getDb().collection("subscription_plans").find({ isActive: true }).sort({ priceInrMonthly: 1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

router.get(
  "/verification-portals",
  asyncHandler(async (_req, res) => {
    const docs = await getDb().collection("official_verification_portals").find({}).sort({ sortOrder: 1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

export default router;
