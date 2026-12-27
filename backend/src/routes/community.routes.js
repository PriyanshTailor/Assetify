import { Router } from "express";
import { z } from "zod";
import { getDb, toObjectId, toDecimal } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { generateCode } from "../utils/crypto.js";
import { AppError, asyncHandler, sendSuccess, serializeDoc } from "../utils/response.js";

// --- Scam Radar ---
export const scamRouter = Router();

scamRouter.get(
  "/patterns",
  asyncHandler(async (req, res) => {
    const filter = { status: "published" };
    if (req.query.assetClass) filter.assetClass = req.query.assetClass;
    if (req.query.riskLevel) filter.riskLevel = req.query.riskLevel;
    if (req.query.q) filter.title = { $regex: String(req.query.q), $options: "i" };
    const docs = await getDb().collection("scam_patterns").find(filter).sort({ title: 1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

scamRouter.get(
  "/patterns/:slug",
  asyncHandler(async (req, res) => {
    const doc = await getDb().collection("scam_patterns").findOne({ slug: req.params.slug });
    if (!doc) throw new AppError(404, "PATTERN_NOT_FOUND", "Scam pattern not found.");
    return sendSuccess(res, serializeDoc(doc));
  })
);

scamRouter.put(
  "/patterns/:slug/checklist",
  requireAuth,
  validate(z.object({ checkedItemKeys: z.array(z.string()) })),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const pattern = await db.collection("scam_patterns").findOne({ slug: req.params.slug });
    if (!pattern) throw new AppError(404, "PATTERN_NOT_FOUND", "Scam pattern not found.");
    const now = new Date();
    const updated = await db.collection("user_scam_checklist_progress").findOneAndUpdate(
      { userId: req.user._id, scamPatternId: pattern._id },
      { $set: { checkedItemKeys: req.body.checkedItemKeys, updatedAt: now } },
      { upsert: true, returnDocument: "after" }
    );
    return sendSuccess(res, serializeDoc(updated));
  })
);

scamRouter.post(
  "/reports",
  requireAuth,
  validate(z.object({
    threatCategory: z.string().min(2),
    patternSummary: z.string().min(5).max(300),
    channelPlatform: z.string().optional(),
    exposureInr: z.coerce.number().nonnegative().optional(),
    observedRedFlags: z.string().min(5).max(4000)
  })),
  asyncHandler(async (req, res) => {
    const doc = {
      reportCode: generateCode("SR"),
      reporterUserId: req.user._id,
      threatCategory: req.body.threatCategory,
      patternSummary: req.body.patternSummary,
      channelPlatform: req.body.channelPlatform || null,
      exposureInr: req.body.exposureInr !== undefined ? toDecimal(req.body.exposureInr) : null,
      observedRedFlags: req.body.observedRedFlags,
      verificationStatus: "unverified_submission",
      moderationNotice: "Unverified user submission pending moderator review.",
      corroboratedCount: 1,
      evidence: [],
      publishedPatternId: null,
      moderatorId: null,
      submittedAt: new Date(),
      reviewedAt: null
    };
    const { insertedId } = await getDb().collection("scam_reports").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

scamRouter.get(
  "/reports/mine",
  requireAuth,
  asyncHandler(async (req, res) => {
    const docs = await getDb().collection("scam_reports").find({ reporterUserId: req.user._id }).sort({ submittedAt: -1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

// --- Regulatory Alerts ---
export const regulatoryRouter = Router();

regulatoryRouter.get(
  "/alerts",
  asyncHandler(async (req, res) => {
    const filter = { workflowStatus: "approved" };
    if (req.query.legalStatus) filter.legalStatus = req.query.legalStatus;
    const docs = await getDb().collection("regulatory_rule_versions").find(filter).sort({ effectiveDate: -1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

regulatoryRouter.get(
  "/alerts/:ruleCode/:version",
  asyncHandler(async (req, res) => {
    const doc = await getDb().collection("regulatory_rule_versions").findOne({
      ruleCode: req.params.ruleCode,
      versionLabel: req.params.version
    });
    if (!doc) throw new AppError(404, "RULE_NOT_FOUND", "Regulatory rule version not found.");
    return sendSuccess(res, serializeDoc(doc));
  })
);

// --- Community Forum ---
export const communityRouter = Router();

communityRouter.get(
  "/threads",
  asyncHandler(async (req, res) => {
    const filter = { moderationStatus: { $in: ["published", "under_moderation"] } };
    if (req.query.assetClass) filter.assetClass = req.query.assetClass;
    const docs = await getDb().collection("forum_threads").find(filter).sort({ createdAt: -1 }).limit(50).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

communityRouter.post(
  "/threads",
  requireAuth,
  validate(z.object({ assetClass: z.string().min(1), title: z.string().min(5).max(200), body: z.string().min(10).max(5000) })),
  asyncHandler(async (req, res) => {
    const now = new Date();
    const doc = {
      authorUserId: req.user._id,
      ...req.body,
      moderationStatus: "under_moderation",
      isExpertVerified: false,
      replyCount: 0,
      createdAt: now,
      updatedAt: now
    };
    const { insertedId } = await getDb().collection("forum_threads").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

communityRouter.get(
  "/threads/:id",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid thread ID.");
    const db = getDb();
    const thread = await db.collection("forum_threads").findOne({ _id: id });
    if (!thread) throw new AppError(404, "THREAD_NOT_FOUND", "Thread not found.");
    const replies = await db.collection("forum_replies").find({ threadId: id, moderationStatus: "visible" }).sort({ createdAt: 1 }).toArray();
    return sendSuccess(res, { thread: serializeDoc(thread), replies: serializeDoc(replies) });
  })
);

communityRouter.post(
  "/threads/:id/replies",
  requireAuth,
  validate(z.object({ body: z.string().min(2).max(4000) })),
  asyncHandler(async (req, res) => {
    const threadId = toObjectId(req.params.id);
    if (!threadId) throw new AppError(400, "INVALID_ID", "Invalid thread ID.");
    const db = getDb();
    const now = new Date();
    const reply = {
      threadId,
      authorUserId: req.user._id,
      body: req.body.body,
      isExpertVerified: req.user.role === "mentor",
      verifiedByMentorId: null,
      upvotes: 0,
      moderationStatus: "visible",
      createdAt: now,
      updatedAt: now
    };
    const { insertedId } = await db.collection("forum_replies").insertOne(reply);
    await db.collection("forum_threads").updateOne({ _id: threadId }, { $inc: { replyCount: 1 }, $set: { updatedAt: now } });
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...reply }), 201);
  })
);

communityRouter.post(
  "/reports",
  requireAuth,
  validate(z.object({
    targetType: z.enum(["forum_thread", "forum_reply", "webinar_question"]),
    targetId: z.string(),
    reason: z.string().min(3).max(1000)
  })),
  asyncHandler(async (req, res) => {
    const targetId = toObjectId(req.body.targetId);
    if (!targetId) throw new AppError(400, "INVALID_ID", "Invalid targetId.");
    const doc = {
      reporterUserId: req.user._id,
      targetType: req.body.targetType,
      targetId,
      reason: req.body.reason,
      status: "open",
      reviewedBy: null,
      createdAt: new Date()
    };
    const { insertedId } = await getDb().collection("content_reports").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

// --- Peer Case Studies ---
export const caseStudiesRouter = Router();
caseStudiesRouter.get("/", asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.assetClass) filter.assetClass = req.query.assetClass;
  const docs = await getDb().collection("peer_case_studies").find(filter).sort({ publishedAt: -1 }).toArray();
  return sendSuccess(res, serializeDoc(docs));
}));

caseStudiesRouter.get("/:caseCode", asyncHandler(async (req, res) => {
  const doc = await getDb().collection("peer_case_studies").findOne({ caseCode: req.params.caseCode });
  if (!doc) throw new AppError(404, "CASE_NOT_FOUND", "Peer case study not found.");
  return sendSuccess(res, serializeDoc(doc));
}));

// --- Mentors & Bookings ---
export const mentorsRouter = Router();
mentorsRouter.get("/", asyncHandler(async (req, res) => {
  const filter = { isActive: true, isVerified: true };
  if (req.query.language) filter.languages = req.query.language;
  const docs = await getDb().collection("mentors").find(filter).toArray();
  return sendSuccess(res, serializeDoc(docs));
}));

mentorsRouter.get("/:id/slots", asyncHandler(async (req, res) => {
  const mentorId = toObjectId(req.params.id);
  if (!mentorId) throw new AppError(400, "INVALID_ID", "Invalid mentor ID.");
  const slots = await getDb().collection("mentor_availability_slots")
    .find({ mentorId, isBooked: false, startsAt: { $gt: new Date() } })
    .sort({ startsAt: 1 })
    .toArray();
  return sendSuccess(res, serializeDoc(slots));
}));

mentorsRouter.post("/bookings", requireAuth, asyncHandler(async (req, res) => {
  const db = getDb();
  const slotId = toObjectId(req.body.slotId);
  if (!slotId) throw new AppError(400, "INVALID_ID", "Invalid slotId.");
  const slot = await db.collection("mentor_availability_slots").findOneAndUpdate(
    { _id: slotId, isBooked: false },
    { $set: { isBooked: true } },
    { returnDocument: "after" }
  );
  if (!slot) throw new AppError(409, "SLOT_ALREADY_BOOKED", "This slot has already been booked.");
  const mentor = await db.collection("mentors").findOne({ _id: slot.mentorId });
  const booking = {
    mentorId: slot.mentorId,
    learnerUserId: req.user._id,
    slotId,
    topic: String(req.body.topic || "Due-diligence Q&A"),
    feeInr: mentor?.rate45mInr || toDecimal(0),
    status: "confirmed",
    reminderEnabled: true,
    meetingUrl: null,
    sessionNotes: null,
    paymentRef: null,
    bookedAt: new Date(),
    completedAt: null
  };
  const { insertedId } = await db.collection("mentor_bookings").insertOne(booking);
  return sendSuccess(res, serializeDoc({ _id: insertedId, ...booking }), 201);
}));

mentorsRouter.get("/bookings/mine", requireAuth, asyncHandler(async (req, res) => {
  const docs = await getDb().collection("mentor_bookings").find({ learnerUserId: req.user._id }).sort({ bookedAt: -1 }).toArray();
  return sendSuccess(res, serializeDoc(docs));
}));

mentorsRouter.patch("/bookings/:id/cancel", requireAuth, asyncHandler(async (req, res) => {
  const id = toObjectId(req.params.id);
  if (!id) throw new AppError(400, "INVALID_ID", "Invalid booking ID.");
  const db = getDb();
  const booking = await db.collection("mentor_bookings").findOneAndUpdate(
    { _id: id, learnerUserId: req.user._id, status: "confirmed" },
    { $set: { status: "cancelled", cancelledBy: req.user._id, cancellationReason: req.body?.reason || null } },
    { returnDocument: "after" }
  );
  if (!booking) throw new AppError(404, "BOOKING_NOT_FOUND", "Active booking not found.");
  await db.collection("mentor_availability_slots").updateOne({ _id: booking.slotId }, { $set: { isBooked: false } });
  return sendSuccess(res, serializeDoc(booking));
}));

// --- Webinars & Live Q&A ---
export const webinarsRouter = Router();
webinarsRouter.get("/", asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const docs = await getDb().collection("webinars").find(filter).sort({ startsAt: 1 }).toArray();
  return sendSuccess(res, serializeDoc(docs));
}));

webinarsRouter.post("/:id/register", requireAuth, asyncHandler(async (req, res) => {
  const webinarId = toObjectId(req.params.id);
  if (!webinarId) throw new AppError(400, "INVALID_ID", "Invalid webinar ID.");
  const doc = { webinarId, userId: req.user._id, reminderEnabled: true, attended: false, registeredAt: new Date() };
  await getDb().collection("webinar_registrations").updateOne({ webinarId, userId: req.user._id }, { $setOnInsert: doc }, { upsert: true });
  return sendSuccess(res, serializeDoc(doc), 201);
}));

webinarsRouter.get("/:id/questions", asyncHandler(async (req, res) => {
  const webinarId = toObjectId(req.params.id);
  if (!webinarId) throw new AppError(400, "INVALID_ID", "Invalid webinar ID.");
  const docs = await getDb().collection("webinar_questions").find({ webinarId }).sort({ upvotes: -1 }).toArray();
  return sendSuccess(res, serializeDoc(docs));
}));

webinarsRouter.post("/:id/questions", requireAuth, validate(z.object({ questionText: z.string().min(5).max(1000) })), asyncHandler(async (req, res) => {
  const webinarId = toObjectId(req.params.id);
  if (!webinarId) throw new AppError(400, "INVALID_ID", "Invalid webinar ID.");
  const doc = {
    webinarId,
    userId: req.user._id,
    questionText: req.body.questionText,
    status: "pending",
    answerText: null,
    upvotes: 0,
    upvoterUserIds: [],
    answeredAt: null,
    createdAt: new Date()
  };
  const { insertedId } = await getDb().collection("webinar_questions").insertOne(doc);
  return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
}));

webinarsRouter.post("/questions/:qId/upvote", requireAuth, asyncHandler(async (req, res) => {
  const qId = toObjectId(req.params.qId);
  if (!qId) throw new AppError(400, "INVALID_ID", "Invalid question ID.");
  const db = getDb();
  const q = await db.collection("webinar_questions").findOne({ _id: qId });
  if (!q) throw new AppError(404, "QUESTION_NOT_FOUND", "Question not found.");
  const already = (q.upvoterUserIds || []).some((u) => String(u) === String(req.user._id));
  const update = already
    ? { $pull: { upvoterUserIds: req.user._id }, $inc: { upvotes: -1 } }
    : { $addToSet: { upvoterUserIds: req.user._id }, $inc: { upvotes: 1 } };
  const updated = await db.collection("webinar_questions").findOneAndUpdate({ _id: qId }, update, { returnDocument: "after" });
  return sendSuccess(res, serializeDoc(updated));
}));

// --- Notifications ---
export const notificationsRouter = Router();
notificationsRouter.use(requireAuth);

notificationsRouter.get("/", asyncHandler(async (req, res) => {
  const filter = { userId: req.user._id };
  if (req.query.unreadOnly === "true") filter.readAt = null;
  const docs = await getDb().collection("notifications").find(filter).sort({ createdAt: -1 }).limit(50).toArray();
  return sendSuccess(res, serializeDoc(docs));
}));

notificationsRouter.patch("/:id/read", asyncHandler(async (req, res) => {
  const id = toObjectId(req.params.id);
  if (!id) throw new AppError(400, "INVALID_ID", "Invalid notification ID.");
  await getDb().collection("notifications").updateOne({ _id: id, userId: req.user._id }, { $set: { readAt: new Date() } });
  return sendSuccess(res, { read: true });
}));

notificationsRouter.post("/read-all", asyncHandler(async (req, res) => {
  await getDb().collection("notifications").updateMany({ userId: req.user._id, readAt: null }, { $set: { readAt: new Date() } });
  return sendSuccess(res, { readAll: true });
}));

export default communityRouter;
