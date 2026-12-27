import { Router } from "express";
import { z } from "zod";
import { getDb, toObjectId, toDecimal } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { generateCode, sha256 } from "../utils/crypto.js";
import { awardXp } from "../services/xp.service.js";
import { buildPresignedDownload } from "../services/storage.service.js";
import { AppError, asyncHandler, sendSuccess, serializeDoc } from "../utils/response.js";

// --- Offline Learning, Downloads & Conflict Sync (/api/v1/offline) ---
export const offlineRouter = Router();
offlineRouter.use(requireAuth);

offlineRouter.get(
  "/packs",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const filter = {};
    if (req.query.lang) filter.languageCode = req.query.lang;
    const [packs, downloads] = await Promise.all([
      db.collection("offline_packs").find(filter).sort({ updatedAt: -1 }).toArray(),
      db.collection("user_offline_downloads").find({ userId: req.user._id, removedAt: null }).toArray()
    ]);
    return sendSuccess(res, { packs: serializeDoc(packs), downloads: serializeDoc(downloads) });
  })
);

offlineRouter.post(
  "/packs/:id/download",
  asyncHandler(async (req, res) => {
    const packId = toObjectId(req.params.id);
    if (!packId) throw new AppError(400, "INVALID_ID", "Invalid pack ID.");
    const db = getDb();
    const pack = await db.collection("offline_packs").findOne({ _id: packId });
    if (!pack) throw new AppError(404, "PACK_NOT_FOUND", "Offline pack not found.");
    const deviceId = String(req.headers["x-device-id"] || req.body?.deviceId || "web-default");
    const now = new Date();
    await db.collection("user_offline_downloads").updateOne(
      { userId: req.user._id, packId, deviceId },
      { $set: { localVersion: pack.version, storageBytes: pack.sizeBytes, downloadedAt: now, lastSyncedAt: now, removedAt: null } },
      { upsert: true }
    );
    return sendSuccess(res, { pack: serializeDoc(pack), download: buildPresignedDownload(pack.bundleStorageKey) });
  })
);

offlineRouter.delete(
  "/packs/:id",
  asyncHandler(async (req, res) => {
    const packId = toObjectId(req.params.id);
    if (!packId) throw new AppError(400, "INVALID_ID", "Invalid pack ID.");
    const deviceId = String(req.headers["x-device-id"] || req.query.deviceId || "web-default");
    await getDb().collection("user_offline_downloads").updateOne(
      { userId: req.user._id, packId, deviceId },
      { $set: { removedAt: new Date() } }
    );
    return sendSuccess(res, { removed: true });
  })
);

offlineRouter.post(
  "/sync",
  validate(z.object({
    deviceId: z.string().default("web-default"),
    mutations: z.array(z.object({
      entityType: z.enum(["lesson_progress", "quiz_attempt", "study_note"]),
      entityId: z.string(),
      baseVersion: z.number().int().optional(),
      clientUpdatedAt: z.string(),
      payload: z.record(z.any())
    })).default([])
  })),
  asyncHandler(async (req, res) => {
    const db = getDb();
    const applied = [];
    const conflicts = [];
    const now = new Date();
    for (const mut of req.body.mutations) {
      const entityId = toObjectId(mut.entityId);
      if (!entityId) continue;
      if (mut.entityType === "lesson_progress") {
        const cloud = await db.collection("lesson_progress").findOne({ userId: req.user._id, lessonId: entityId });
        if (cloud && mut.baseVersion !== undefined && cloud.version > mut.baseVersion) {
          const conflict = {
            userId: req.user._id,
            deviceId: req.body.deviceId,
            entityType: mut.entityType,
            entityId,
            entityTitle: mut.payload?.title || "Lesson Progress",
            offlinePayload: mut.payload,
            cloudPayload: cloud,
            offlineUpdatedAt: new Date(mut.clientUpdatedAt),
            cloudUpdatedAt: cloud.serverUpdatedAt || now,
            resolution: "pending",
            resolvedAt: null
          };
          const { insertedId } = await db.collection("sync_queue_conflicts").insertOne(conflict);
          conflicts.push(serializeDoc({ _id: insertedId, ...conflict }));
        } else {
          await db.collection("lesson_progress").updateOne(
            { userId: req.user._id, lessonId: entityId },
            { $set: { ...mut.payload, clientUpdatedAt: new Date(mut.clientUpdatedAt), serverUpdatedAt: now }, $inc: { version: 1 } },
            { upsert: true }
          );
          applied.push({ entityType: mut.entityType, entityId: mut.entityId });
        }
      } else {
        applied.push({ entityType: mut.entityType, entityId: mut.entityId });
      }
    }
    return sendSuccess(res, { applied, conflicts, syncedAt: now.toISOString() }, conflicts.length ? 409 : 200);
  })
);

offlineRouter.get(
  "/conflicts",
  asyncHandler(async (req, res) => {
    const docs = await getDb().collection("sync_queue_conflicts").find({ userId: req.user._id, resolution: "pending" }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

offlineRouter.post(
  "/conflicts/:id/resolve",
  validate(z.object({ resolution: z.enum(["merge_both", "keep_offline", "keep_cloud"]) })),
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid conflict ID.");
    const db = getDb();
    const conflict = await db.collection("sync_queue_conflicts").findOne({ _id: id, userId: req.user._id });
    if (!conflict) throw new AppError(404, "CONFLICT_NOT_FOUND", "Conflict not found.");
    const now = new Date();
    if (conflict.entityType === "lesson_progress" && req.body.resolution !== "keep_cloud") {
      const merged = req.body.resolution === "merge_both"
        ? { ...conflict.cloudPayload, ...conflict.offlinePayload }
        : conflict.offlinePayload;
      delete merged._id;
      await db.collection("lesson_progress").updateOne(
        { userId: req.user._id, lessonId: conflict.entityId },
        { $set: { ...merged, serverUpdatedAt: now }, $inc: { version: 1 } },
        { upsert: true }
      );
    }
    const updated = await db.collection("sync_queue_conflicts").findOneAndUpdate(
      { _id: id },
      { $set: { resolution: req.body.resolution, resolvedAt: now } },
      { returnDocument: "after" }
    );
    return sendSuccess(res, serializeDoc(updated));
  })
);

// --- Multilingual Voice-First Learning (/api/v1/voice) ---
export const voiceRouter = Router();
voiceRouter.use(requireAuth);

voiceRouter.post(
  "/queries",
  validate(z.object({
    languageCode: z.enum(["en", "hi", "gu", "mr", "ta", "kn"]).default("en"),
    transcriptText: z.string().min(1).max(2000).optional(),
    audioStorageKey: z.string().optional(),
    audioDurationSec: z.number().int().positive().optional()
  })),
  asyncHandler(async (req, res) => {
    const doc = {
      userId: req.user._id,
      languageCode: req.body.languageCode,
      detectedLanguage: req.body.languageCode,
      audioStorageKey: req.body.audioStorageKey || null,
      audioDurationSec: req.body.audioDurationSec || null,
      sttProvider: req.body.transcriptText ? "browser" : "bhashini",
      ttsProvider: "browser",
      transcriptText: req.body.transcriptText || null,
      editedTranscriptText: null,
      clarityPct: req.body.transcriptText ? toDecimal(96) : null,
      responseText: req.body.transcriptText
        ? "Educational voice response ready. Connect Bhashini / Groq Whisper / Gemini API keys for live multilingual synthesis."
        : null,
      responseAudioKey: null,
      status: req.body.transcriptText ? "answered" : "transcribed",
      errorMessage: null,
      createdAt: new Date()
    };
    const { insertedId } = await getDb().collection("voice_queries").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

voiceRouter.get(
  "/queries",
  asyncHandler(async (req, res) => {
    const docs = await getDb().collection("voice_queries").find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(30).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

// --- AR/VR Property Walkthrough (/api/v1/ar-vr) ---
export const arVrRouter = Router();
arVrRouter.get(
  "/properties",
  asyncHandler(async (_req, res) => {
    const docs = await getDb().collection("ar_vr_sample_properties").find({ isActive: true }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

// --- Certification Tracks & Timed Assessments (/api/v1/certifications) ---
export const certificationsRouter = Router();
certificationsRouter.use(requireAuth);

certificationsRouter.get(
  "/tracks",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const [tracks, credentials, attempts] = await Promise.all([
      db.collection("certification_tracks").find({ isActive: true }, { projection: { questionBank: 0 } }).toArray(),
      db.collection("credentials").find({ userId: req.user._id }).toArray(),
      db.collection("assessment_attempts").find({ userId: req.user._id }).sort({ startedAt: -1 }).toArray()
    ]);
    return sendSuccess(res, {
      tracks: serializeDoc(tracks),
      credentials: serializeDoc(credentials),
      attempts: serializeDoc(attempts)
    });
  })
);

certificationsRouter.post(
  "/tracks/:code/attempts",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const track = await db.collection("certification_tracks").findOne({ code: req.params.code, isActive: true });
    if (!track) throw new AppError(404, "TRACK_NOT_FOUND", "Certification track not found.");
    const lastFailed = await db.collection("assessment_attempts").findOne(
      { userId: req.user._id, trackCode: track.code, status: "failed" },
      { sort: { submittedAt: -1 } }
    );
    if (lastFailed?.retryEligibleAt && lastFailed.retryEligibleAt > new Date()) {
      throw new AppError(422, "RETRY_COOLDOWN_ACTIVE", `Retry available after ${lastFailed.retryEligibleAt.toISOString()}.`);
    }
    const questions = (track.questionBank || []).filter((q) => q.isActive !== false).slice(0, track.questionCount || 15);
    const now = new Date();
    const attempt = {
      userId: req.user._id,
      trackCode: track.code,
      status: "in_progress",
      questionIds: questions.map((q) => q.questionId),
      totalQuestions: questions.length,
      correctCount: null,
      scorePct: null,
      topicBreakdown: [],
      answers: {},
      flaggedQuestionIds: [],
      startedAt: now,
      expiresAt: new Date(now.getTime() + (track.durationMinutes || 30) * 60 * 1000),
      submittedAt: null,
      retryEligibleAt: null
    };
    const { insertedId } = await db.collection("assessment_attempts").insertOne(attempt);
    const safeQuestions = questions.map(({ correctOptionKey, explanation, ...rest }) => rest);
    return sendSuccess(res, { attempt: serializeDoc({ _id: insertedId, ...attempt }), questions: serializeDoc(safeQuestions) }, 201);
  })
);

certificationsRouter.patch(
  "/attempts/:id",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid attempt ID.");
    const $set = {};
    if (req.body.answers) $set.answers = req.body.answers;
    if (Array.isArray(req.body.flaggedQuestionIds)) {
      $set.flaggedQuestionIds = req.body.flaggedQuestionIds.map(toObjectId).filter(Boolean);
    }
    const updated = await getDb().collection("assessment_attempts").findOneAndUpdate(
      { _id: id, userId: req.user._id, status: "in_progress" },
      { $set },
      { returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "ATTEMPT_NOT_FOUND", "Active attempt not found.");
    return sendSuccess(res, serializeDoc(updated));
  })
);

certificationsRouter.post(
  "/attempts/:id/submit",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid attempt ID.");
    const db = getDb();
    const attempt = await db.collection("assessment_attempts").findOne({ _id: id, userId: req.user._id });
    if (!attempt) throw new AppError(404, "ATTEMPT_NOT_FOUND", "Attempt not found.");
    if (attempt.status !== "in_progress") throw new AppError(409, "ALREADY_SUBMITTED", "Assessment already submitted.");

    const track = await db.collection("certification_tracks").findOne({ code: attempt.trackCode });
    const answers = req.body.answers || attempt.answers || {};
    const bankMap = new Map((track?.questionBank || []).map((q) => [String(q.questionId), q]));
    let correct = 0;
    const topicMap = new Map();
    for (const qId of attempt.questionIds || []) {
      const q = bankMap.get(String(qId));
      if (!q) continue;
      const t = topicMap.get(q.topicArea) || { topicArea: q.topicArea, correct: 0, total: 0 };
      t.total++;
      if (answers[String(qId)] === q.correctOptionKey) {
        correct++;
        t.correct++;
      }
      topicMap.set(q.topicArea, t);
    }
    const total = attempt.totalQuestions || 1;
    const scorePct = Math.round((correct / total) * 10000) / 100;
    const passed = scorePct >= (track?.passingScorePct || 75);
    const now = new Date();
    const topicBreakdown = [...topicMap.values()].map((t) => ({
      ...t,
      pct: toDecimal(t.total ? (t.correct / t.total) * 100 : 0)
    }));

    const retryEligibleAt = passed ? null : new Date(now.getTime() + (track?.retryCooldownDays || 7) * 86400000);
    await db.collection("assessment_attempts").updateOne(
      { _id: id },
      { $set: { status: passed ? "passed" : "failed", answers, correctCount: correct, scorePct: toDecimal(scorePct), topicBreakdown, submittedAt: now, retryEligibleAt } }
    );

    let credential = null;
    if (passed) {
      const verificationCode = generateCode(`AST-${track.code.split("-")[0]}`);
      const expiresAt = new Date(now);
      expiresAt.setMonth(expiresAt.getMonth() + (track?.validityMonths || 24));
      credential = {
        verificationCode,
        passportCode: req.user.passportCode || generateCode("AST-PASS"),
        userId: req.user._id,
        trackCode: track.code,
        trackTitleSnapshot: track.title,
        attemptId: id,
        holderNameSnapshot: req.user.fullName,
        assessmentScorePct: toDecimal(scorePct),
        distinctionLabel: scorePct >= 85 ? "Distinction" : "Passed",
        status: "valid",
        qrVerifyUrl: `/verify/${verificationCode}`,
        issuedAt: now,
        expiresAt,
        revokedAt: null,
        revokedBy: null,
        revocationReason: null,
        signatureHash: sha256(`${verificationCode}:${req.user._id}:${scorePct}:${now.toISOString()}`)
      };
      await db.collection("credentials").insertOne(credential);
      await awardXp({
        userId: req.user._id,
        amount: 250,
        sourceType: "assessment",
        sourceId: id,
        description: `Passed certification: ${track.title}`,
        idempotencyKey: `cert:${req.user._id}:${track.code}`
      });
    }

    return sendSuccess(res, {
      status: passed ? "passed" : "failed",
      scorePct,
      correctCount: correct,
      totalQuestions: total,
      topicBreakdown: serializeDoc(topicBreakdown),
      retryEligibleAt: retryEligibleAt ? retryEligibleAt.toISOString() : null,
      credential: serializeDoc(credential)
    });
  })
);
