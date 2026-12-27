import { Router } from "express";
import { z } from "zod";
import { getDb, toObjectId } from "../config/db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { writeAuditLog } from "../services/audit.service.js";
import { AppError, asyncHandler, parsePagination, sendSuccess, serializeDoc } from "../utils/response.js";

const router = Router();
router.use(requireAuth);

// Public Certificate Verification (exported separately under /credentials)
export const credentialsRouter = Router();
credentialsRouter.get(
  "/verify/:code",
  asyncHandler(async (req, res) => {
    const cred = await getDb().collection("credentials").findOne({ verificationCode: req.params.code });
    if (!cred) throw new AppError(404, "CREDENTIAL_NOT_FOUND", "No matching credential found.");
    return sendSuccess(res, serializeDoc({
      verificationCode: cred.verificationCode,
      trackCode: cred.trackCode,
      trackTitleSnapshot: cred.trackTitleSnapshot,
      holderNameSnapshot: cred.holderNameSnapshot,
      assessmentScorePct: cred.assessmentScorePct,
      status: cred.status,
      issuedAt: cred.issuedAt,
      expiresAt: cred.expiresAt
    }));
  })
);
credentialsRouter.get(
  "/passport",
  requireAuth,
  asyncHandler(async (req, res) => {
    const creds = await getDb().collection("credentials").find({ userId: req.user._id }).sort({ issuedAt: -1 }).toArray();
    return sendSuccess(res, { passportCode: req.user.passportCode, credentials: serializeDoc(creds) });
  })
);

// Staff KPIs (Editor or Admin)
router.get(
  "/overview",
  requireRole("content_editor", "admin"),
  asyncHandler(async (_req, res) => {
    const db = getDb();
    const [activeLearners, pendingReviews, openScamReports, staleSources, certsIssued] = await Promise.all([
      db.collection("users").countDocuments({ role: "learner", status: "active" }),
      db.collection("regulatory_rule_versions").countDocuments({ workflowStatus: "pending_verification" }),
      db.collection("scam_reports").countDocuments({ verificationStatus: { $in: ["unverified_submission", "in_moderation"] } }),
      db.collection("data_sources").countDocuments({ status: { $in: ["stale", "error", "unavailable"] } }),
      db.collection("credentials").countDocuments({})
    ]);
    return sendSuccess(res, { activeLearners, pendingReviews, openScamReports, staleSources, certsIssued });
  })
);

router.get(
  "/data-sources",
  requireRole("content_editor", "admin"),
  asyncHandler(async (_req, res) => {
    const db = getDb();
    const [sources, recentRuns] = await Promise.all([
      db.collection("data_sources").find({}).sort({ name: 1 }).toArray(),
      db.collection("data_sync_runs").find({}).sort({ startedAt: -1 }).limit(20).toArray()
    ]);
    return sendSuccess(res, { sources: serializeDoc(sources), recentRuns: serializeDoc(recentRuns) });
  })
);

// Admin-only routes
router.get(
  "/users",
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = { deletedAt: null };
    if (req.query.role) filter.role = req.query.role;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.q) {
      filter.$or = [
        { fullName: { $regex: String(req.query.q), $options: "i" } },
        { email: { $regex: String(req.query.q), $options: "i" } }
      ];
    }
    const col = getDb().collection("users");
    const [items, total] = await Promise.all([
      col.find(filter, { projection: { passwordHash: 0 } }).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      col.countDocuments(filter)
    ]);
    return sendSuccess(res, serializeDoc(items), 200, { page, limit, total, hasNext: skip + items.length < total });
  })
);

router.patch(
  "/users/:id/role",
  requireRole("admin"),
  validate(z.object({ role: z.enum(["learner", "content_editor", "admin", "mentor"]) })),
  asyncHandler(async (req, res) => {
    const userId = toObjectId(req.params.id);
    if (!userId) throw new AppError(400, "INVALID_ID", "Invalid user ID.");
    const updated = await getDb().collection("users").findOneAndUpdate(
      { _id: userId },
      { $set: { role: req.body.role, updatedAt: new Date() } },
      { returnDocument: "after", projection: { passwordHash: 0 } }
    );
    if (!updated) throw new AppError(404, "USER_NOT_FOUND", "User not found.");
    await writeAuditLog({
      actorUserId: req.user._id,
      actorRole: req.user.role,
      actionCode: "ROLE_UPDATED",
      entityType: "users",
      entityId: String(userId),
      summary: `Changed role of ${updated.email} to ${req.body.role}`,
      ipAddress: req.ip
    });
    return sendSuccess(res, serializeDoc(updated));
  })
);

router.get(
  "/users/:id",
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const userId = toObjectId(req.params.id);
    if (!userId) throw new AppError(400, "INVALID_ID", "Invalid user ID.");
    const db = getDb();
    const user = await db.collection("users").findOne({ _id: userId, deletedAt: null }, { projection: { passwordHash: 0 } });
    if (!user) throw new AppError(404, "USER_NOT_FOUND", "User not found.");
    const sessions = await db.collection("user_sessions").find({ userId, revokedAt: null }).toArray();
    return sendSuccess(res, { user: serializeDoc(user), activeSessions: serializeDoc(sessions) });
  })
);

router.post(
  "/users/bulk-suspend",
  requireRole("admin"),
  validate(z.object({ userIds: z.array(z.string()).min(1), reason: z.string().min(3).max(500) })),
  asyncHandler(async (req, res) => {
    const ids = req.body.userIds.map(toObjectId).filter(Boolean);
    const now = new Date();
    const db = getDb();
    const result = await db.collection("users").updateMany(
      { _id: { $in: ids }, role: { $ne: "admin" } },
      { $set: { status: "suspended", suspendedAt: now, suspendedReason: req.body.reason, updatedAt: now } }
    );
    await db.collection("user_sessions").updateMany({ userId: { $in: ids }, revokedAt: null }, { $set: { revokedAt: now } });
    await writeAuditLog({
      actorUserId: req.user._id,
      actorRole: req.user.role,
      actionCode: "USERS_BULK_SUSPENDED",
      entityType: "users",
      entityId: ids.map(String).join(","),
      summary: `Suspended ${result.modifiedCount} accounts: ${req.body.reason}`,
      ipAddress: req.ip
    });
    return sendSuccess(res, { suspendedCount: result.modifiedCount });
  })
);

router.get(
  "/content/courses",
  requireRole("content_editor", "admin"),
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const docs = await getDb().collection("courses").find(filter).sort({ updatedAt: -1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

router.post(
  "/content/courses",
  requireRole("content_editor", "admin"),
  asyncHandler(async (req, res) => {
    const now = new Date();
    const doc = {
      slug: String(req.body.slug || `course-${Date.now()}`),
      assetClass: req.body.assetClass || "real_estate",
      level: req.body.level || "rookie",
      format: req.body.format || "reading",
      title: String(req.body.title || "Untitled Course"),
      summary: String(req.body.summary || ""),
      totalXp: Number(req.body.totalXp || 0),
      estimatedMinutes: Number(req.body.estimatedMinutes || 0),
      lessonCount: Number(req.body.lessonCount || 0),
      version: 1,
      status: "draft",
      translations: req.body.translations || [],
      authorId: req.user._id,
      reviewedBy: null,
      publishedAt: null,
      createdAt: now,
      updatedAt: now
    };
    const { insertedId } = await getDb().collection("courses").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

router.patch(
  "/content/courses/:id",
  requireRole("content_editor", "admin"),
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid course ID.");
    const $set = { ...req.body, updatedAt: new Date() };
    delete $set._id;
    delete $set.status; // publishing requires /publish admin route
    const updated = await getDb().collection("courses").findOneAndUpdate({ _id: id }, { $set }, { returnDocument: "after" });
    if (!updated) throw new AppError(404, "COURSE_NOT_FOUND", "Course not found.");
    return sendSuccess(res, serializeDoc(updated));
  })
);

router.get(
  "/knowledge-docs",
  requireRole("content_editor", "admin"),
  asyncHandler(async (_req, res) => {
    const docs = await getDb().collection("ai_knowledge_documents").find({}).sort({ createdAt: -1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

router.post(
  "/knowledge-docs",
  requireRole("content_editor", "admin"),
  asyncHandler(async (req, res) => {
    const now = new Date();
    const doc = {
      title: String(req.body.title || "Untitled Knowledge Document"),
      fileName: String(req.body.fileName || "document.pdf"),
      storageKey: req.body.storageKey || "",
      sha256: req.body.sha256 || "",
      status: "indexing",
      chunkCount: 0,
      officialSourceUrl: req.body.officialSourceUrl || null,
      effectiveDate: req.body.effectiveDate ? new Date(req.body.effectiveDate) : null,
      uploadedBy: req.user._id,
      createdAt: now
    };
    const { insertedId } = await getDb().collection("ai_knowledge_documents").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

router.patch(
  "/knowledge-docs/:id",
  requireRole("content_editor", "admin"),
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid doc ID.");
    const $set = {};
    for (const k of ["title", "status", "officialSourceUrl"]) {
      if (req.body[k] !== undefined) $set[k] = req.body[k];
    }
    const updated = await getDb().collection("ai_knowledge_documents").findOneAndUpdate({ _id: id }, { $set }, { returnDocument: "after" });
    if (!updated) throw new AppError(404, "DOC_NOT_FOUND", "Knowledge document not found.");
    return sendSuccess(res, serializeDoc(updated));
  })
);

router.get(
  "/regulatory/versions",
  requireRole("content_editor", "admin"),
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.workflowStatus) filter.workflowStatus = req.query.workflowStatus;
    const docs = await getDb().collection("regulatory_rule_versions").find(filter).sort({ createdAt: -1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

router.post(
  "/regulatory/versions",
  requireRole("content_editor", "admin"),
  asyncHandler(async (req, res) => {
    const now = new Date();
    const doc = {
      ruleId: req.body.ruleId ? toObjectId(req.body.ruleId) : null,
      ruleCode: String(req.body.ruleCode || "RULE-NEW"),
      versionLabel: String(req.body.versionLabel || "v1.0-draft"),
      legalStatus: req.body.legalStatus || "proposed_draft",
      workflowStatus: "pending_verification",
      summary: String(req.body.summary || ""),
      comparisonRows: req.body.comparisonRows || [],
      affectedTools: req.body.affectedTools || [],
      officialSourceName: String(req.body.officialSourceName || ""),
      officialSourceUrl: req.body.officialSourceUrl || null,
      publicationDate: req.body.publicationDate ? new Date(req.body.publicationDate) : null,
      effectiveDate: req.body.effectiveDate ? new Date(req.body.effectiveDate) : null,
      checklistVerified: req.body.checklistVerified || {},
      editorId: req.user._id,
      legalReviewerId: null,
      verifiedAt: null,
      createdAt: now
    };
    const { insertedId } = await getDb().collection("regulatory_rule_versions").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

router.patch(
  "/regulatory/versions/:id",
  requireRole("content_editor", "admin"),
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid version ID.");
    const $set = {};
    for (const k of ["summary", "comparisonRows", "affectedTools", "checklistVerified", "workflowStatus", "rejectionReason", "legalStatus"]) {
      if (req.body[k] !== undefined && k !== "approved") $set[k] = req.body[k];
    }
    if ($set.workflowStatus === "approved") delete $set.workflowStatus; // must use /approve admin route
    const updated = await getDb().collection("regulatory_rule_versions").findOneAndUpdate({ _id: id }, { $set }, { returnDocument: "after" });
    if (!updated) throw new AppError(404, "RULE_VERSION_NOT_FOUND", "Regulatory version not found.");
    return sendSuccess(res, serializeDoc(updated));
  })
);

router.post(
  "/content/courses/:id/publish",
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid course ID.");
    const now = new Date();
    const updated = await getDb().collection("courses").findOneAndUpdate(
      { _id: id },
      { $set: { status: "published", reviewedBy: req.user._id, publishedAt: now, updatedAt: now } },
      { returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "COURSE_NOT_FOUND", "Course not found.");
    await writeAuditLog({
      actorUserId: req.user._id,
      actorRole: req.user.role,
      actionCode: "COURSE_PUBLISHED",
      entityType: "courses",
      entityId: String(id),
      summary: `Published course: ${updated.title}`,
      ipAddress: req.ip
    });
    return sendSuccess(res, serializeDoc(updated));
  })
);

router.post(
  "/data-sources/:code/sync",
  requireRole("content_editor", "admin"),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const source = await db.collection("data_sources").findOne({ code: req.params.code });
    if (!source) throw new AppError(404, "SOURCE_NOT_FOUND", "Data source not found.");
    const run = {
      sourceId: source._id,
      provider: source.providerKey,
      jobKey: `manual_sync_${source.code}`,
      triggerType: "manual_staff",
      triggeredByUserId: req.user._id,
      status: "running",
      httpStatus: null,
      recordsFetched: 0,
      recordsUpserted: 0,
      recordsSkipped: 0,
      recordsFailed: 0,
      rateLimitRemaining: null,
      errorSummary: null,
      errorSamples: [],
      durationMs: null,
      startedAt: new Date(),
      finishedAt: null
    };
    const { insertedId } = await db.collection("data_sync_runs").insertOne(run);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...run }), 202);
  })
);

router.get(
  "/scam-reports",
  requireRole("content_editor", "admin"),
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.status) filter.verificationStatus = req.query.status;
    const docs = await getDb().collection("scam_reports").find(filter).sort({ submittedAt: -1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

router.patch(
  "/scam-reports/:id",
  requireRole("content_editor", "admin"),
  validate(z.object({
    verificationStatus: z.enum(["unverified_submission", "in_moderation", "verified_pattern", "evidence_requested", "archived_unsubstantiated"]),
    moderationNotice: z.string().max(1000).optional()
  })),
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid report ID.");
    const updated = await getDb().collection("scam_reports").findOneAndUpdate(
      { _id: id },
      { $set: { verificationStatus: req.body.verificationStatus, moderationNotice: req.body.moderationNotice || null, moderatorId: req.user._id, reviewedAt: new Date() } },
      { returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "REPORT_NOT_FOUND", "Scam report not found.");
    await writeAuditLog({
      actorUserId: req.user._id,
      actorRole: req.user.role,
      actionCode: "SCAM_REPORT_MODERATED",
      entityType: "scam_reports",
      entityId: String(id),
      summary: `Set ${updated.reportCode} to ${req.body.verificationStatus}`,
      ipAddress: req.ip
    });
    return sendSuccess(res, serializeDoc(updated));
  })
);

router.post(
  "/regulatory/versions/:id/approve",
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid version ID.");
    const now = new Date();
    const updated = await getDb().collection("regulatory_rule_versions").findOneAndUpdate(
      { _id: id },
      { $set: { workflowStatus: "approved", legalReviewerId: req.user._id, verifiedAt: now } },
      { returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "RULE_VERSION_NOT_FOUND", "Regulatory version not found.");
    await writeAuditLog({
      actorUserId: req.user._id,
      actorRole: req.user.role,
      actionCode: "RULE_APPROVED",
      entityType: "regulatory_rule_versions",
      entityId: String(id),
      summary: `Approved regulatory rule ${updated.ruleCode} ${updated.versionLabel}`,
      ipAddress: req.ip
    });
    return sendSuccess(res, serializeDoc(updated));
  })
);

router.get(
  "/certificates",
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = parsePagination(req.query);
    const col = getDb().collection("credentials");
    const [items, total] = await Promise.all([
      col.find({}).sort({ issuedAt: -1 }).skip(skip).limit(limit).toArray(),
      col.countDocuments({})
    ]);
    return sendSuccess(res, serializeDoc(items), 200, { page, limit, total, hasNext: skip + items.length < total });
  })
);

router.post(
  "/certificates/:code/revoke",
  requireRole("admin"),
  validate(z.object({ reason: z.string().min(3).max(500) })),
  asyncHandler(async (req, res) => {
    const now = new Date();
    const updated = await getDb().collection("credentials").findOneAndUpdate(
      { verificationCode: req.params.code },
      { $set: { status: "revoked", revokedAt: now, revokedBy: req.user._id, revocationReason: req.body.reason } },
      { returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "CREDENTIAL_NOT_FOUND", "Credential not found.");
    await writeAuditLog({
      actorUserId: req.user._id,
      actorRole: req.user.role,
      actionCode: "CERT_REVOKED",
      entityType: "credentials",
      entityId: req.params.code,
      summary: `Revoked credential ${req.params.code}: ${req.body.reason}`,
      ipAddress: req.ip
    });
    return sendSuccess(res, serializeDoc(updated));
  })
);

router.get(
  "/audit-logs",
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = {};
    if (req.query.entityType) filter.entityType = req.query.entityType;
    const col = getDb().collection("audit_logs");
    const [items, total] = await Promise.all([
      col.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
      col.countDocuments(filter)
    ]);
    return sendSuccess(res, serializeDoc(items), 200, { page, limit, total, hasNext: skip + items.length < total });
  })
);

router.get(
  "/notification-controls",
  requireRole("admin"),
  asyncHandler(async (_req, res) => {
    const docs = await getDb().collection("system_notification_controls").find({}).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

router.patch(
  "/notification-controls",
  requireRole("admin"),
  validate(z.object({ channelKey: z.string(), enabled: z.boolean() })),
  asyncHandler(async (req, res) => {
    const updated = await getDb().collection("system_notification_controls").findOneAndUpdate(
      { channelKey: req.body.channelKey },
      { $set: { enabled: req.body.enabled, updatedBy: req.user._id, updatedAt: new Date() } },
      { returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "CHANNEL_NOT_FOUND", "Notification channel not found.");
    return sendSuccess(res, serializeDoc(updated));
  })
);

export default router;
