import { Router } from "express";
import { z } from "zod";
import { getDb, toObjectId } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { AppError, asyncHandler, sendSuccess, serializeDoc } from "../utils/response.js";

const router = Router();
router.use(requireAuth);

router.get(
  "/insights",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const [patterns, observations, masteryDue] = await Promise.all([
      db.collection("behavioural_patterns").find({}).toArray(),
      db.collection("user_behaviour_observations").find({ userId: req.user._id }).sort({ observedAt: -1 }).limit(50).toArray(),
      db.collection("user_concept_mastery").find({ userId: req.user._id, status: { $in: ["weak", "needs_review"] } }).limit(10).toArray()
    ]);
    return sendSuccess(res, {
      patterns: serializeDoc(patterns),
      observations: serializeDoc(observations),
      revisionQueue: serializeDoc(masteryDue)
    });
  })
);

const journalSchema = z.object({
  sourceType: z.enum(["virtual_sandbox", "negotiation"]),
  patternCode: z.enum(["fomo", "panic_selling", "overtrading", "herd_behaviour", "anchoring"]),
  decisionSummary: z.string().trim().min(3).max(200),
  decisionReason: z.string().trim().min(3).max(2000),
  nextTimeRule: z.string().trim().min(3).max(1000)
});

router.get(
  "/journal",
  asyncHandler(async (req, res) => {
    const filter = { userId: req.user._id };
    if (req.query.sourceType) filter.sourceType = req.query.sourceType;
    const docs = await getDb().collection("behaviour_journal_entries").find(filter).sort({ loggedAt: -1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

router.post(
  "/journal",
  validate(journalSchema),
  asyncHandler(async (req, res) => {
    const now = new Date();
    const doc = { userId: req.user._id, ...req.body, sourceRefId: null, loggedAt: now, updatedAt: now };
    const { insertedId } = await getDb().collection("behaviour_journal_entries").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

router.patch(
  "/journal/:id",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid entry ID.");
    const $set = { updatedAt: new Date() };
    for (const k of ["decisionSummary", "decisionReason", "nextTimeRule", "patternCode"]) {
      if (req.body[k] !== undefined) $set[k] = req.body[k];
    }
    const updated = await getDb().collection("behaviour_journal_entries").findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { $set },
      { returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "ENTRY_NOT_FOUND", "Journal entry not found.");
    return sendSuccess(res, serializeDoc(updated));
  })
);

router.delete(
  "/journal/:id",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid entry ID.");
    await getDb().collection("behaviour_journal_entries").deleteOne({ _id: id, userId: req.user._id });
    return sendSuccess(res, { deleted: true });
  })
);

export default router;
