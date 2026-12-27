import { Router } from "express";
import { getDb, isDbConnected } from "../config/db.js";
import { asyncHandler, sendSuccess } from "../utils/response.js";

const router = Router();

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    let dbStatus = "disconnected";
    if (isDbConnected()) {
      await getDb().command({ ping: 1 });
      dbStatus = "connected";
    }
    return sendSuccess(res, {
      service: "assetify-backend-api",
      version: "1.0.0",
      status: "ok",
      database: dbStatus,
      timestamp: new Date().toISOString()
    });
  })
);

export default router;
