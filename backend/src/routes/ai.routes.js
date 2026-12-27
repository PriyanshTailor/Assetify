import { Router } from "express";
import { z } from "zod";
import { getDb, toObjectId } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { buildPresignedUpload } from "../services/storage.service.js";
import { AppError, asyncHandler, sendSuccess, serializeDoc } from "../utils/response.js";

const router = Router();

// --- Public Knowledge Graph ---
export const knowledgeGraphRouter = Router();
knowledgeGraphRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.nodeType) filter.nodeType = req.query.nodeType;
    if (req.query.assetClass) filter.assetClass = req.query.assetClass;
    if (req.query.q) filter.label = { $regex: String(req.query.q), $options: "i" };
    const nodes = await getDb().collection("knowledge_graph_nodes").find(filter).toArray();
    return sendSuccess(res, serializeDoc(nodes));
  })
);

// --- AI Advisor (authenticated) ---
router.use(requireAuth);

router.get(
  "/conversations",
  asyncHandler(async (req, res) => {
    const docs = await getDb().collection("ai_conversations").find({ userId: req.user._id }).sort({ updatedAt: -1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

router.post(
  "/conversations",
  validate(z.object({
    title: z.string().min(1).max(160).default("New Educational Chat"),
    contextType: z.enum(["general", "deal_check", "roadmap", "product_check", "knowledge_graph"]).default("general"),
    contextRefId: z.string().optional()
  })),
  asyncHandler(async (req, res) => {
    const now = new Date();
    const doc = {
      userId: req.user._id,
      title: req.body.title,
      contextType: req.body.contextType,
      contextRefId: req.body.contextRefId ? toObjectId(req.body.contextRefId) : null,
      contextCityId: req.user.preferences?.cityId || null,
      boundaryTriggered: false,
      messageCount: 0,
      createdAt: now,
      updatedAt: now
    };
    const { insertedId } = await getDb().collection("ai_conversations").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

router.get(
  "/conversations/:id/messages",
  asyncHandler(async (req, res) => {
    const convId = toObjectId(req.params.id);
    if (!convId) throw new AppError(400, "INVALID_ID", "Invalid conversation ID.");
    const db = getDb();
    const conv = await db.collection("ai_conversations").findOne({ _id: convId, userId: req.user._id });
    if (!conv) throw new AppError(404, "CONVERSATION_NOT_FOUND", "Conversation not found.");
    const messages = await db.collection("ai_messages").find({ conversationId: convId }).sort({ createdAt: 1 }).toArray();
    return sendSuccess(res, serializeDoc(messages));
  })
);

router.post(
  "/conversations/:id/messages",
  validate(z.object({ content: z.string().trim().min(1).max(4000) })),
  asyncHandler(async (req, res) => {
    const convId = toObjectId(req.params.id);
    if (!convId) throw new AppError(400, "INVALID_ID", "Invalid conversation ID.");
    const db = getDb();
    const conv = await db.collection("ai_conversations").findOne({ _id: convId, userId: req.user._id });
    if (!conv) throw new AppError(404, "CONVERSATION_NOT_FOUND", "Conversation not found.");

    const now = new Date();
    const userMsg = {
      conversationId: convId,
      role: "user",
      contentMarkdown: req.body.content,
      trustLayer: null,
      citations: [],
      createdAt: now
    };
    await db.collection("ai_messages").insertOne(userMsg);

    // Educational advice-boundary guardrail check
    const boundaryHit = /\b(which stock|should i buy|buy now|guaranteed return|multibagger|price target)\b/i.test(req.body.content);
    const assistantMsg = {
      conversationId: convId,
      role: "assistant",
      contentMarkdown: boundaryHit
        ? "I can't recommend specific stocks, funds, or buy/sell actions. ASSETIFY provides educational decision-support frameworks only—try comparing expense ratios, valuation multiples, and downside drawdowns in Product Check or the Virtual Sandbox."
        : "Educational response placeholder: connect `GEMINI_API_KEY` or `GROQ_API_KEY` with your indexed `ai_knowledge_chunks` RAG pipeline to generate live cited responses.",
      trustLayer: {
        state: boundaryHit ? "blocked" : "uncertain",
        confidenceScore: boundaryHit ? 100 : 50,
        boundaryTriggered: boundaryHit,
        boundaryReason: boundaryHit ? "Personalised buy/sell or return-guarantee request blocked." : null,
        numericalCheckPassed: null,
        guardrails: ["no_buy_sell_recs", "no_guaranteed_returns", "legal_boundary_disclosed"]
      },
      citations: [],
      llmProvider: "guardrail-fallback",
      modelName: "v1",
      latencyMs: 5,
      createdAt: new Date()
    };
    const { insertedId } = await db.collection("ai_messages").insertOne(assistantMsg);
    await db.collection("ai_conversations").updateOne(
      { _id: convId },
      { $inc: { messageCount: 2 }, $set: { updatedAt: new Date(), ...(boundaryHit ? { boundaryTriggered: true } : {}) } }
    );
    return sendSuccess(res, { userMessage: serializeDoc(userMsg), assistantMessage: serializeDoc({ _id: insertedId, ...assistantMsg }) }, 201);
  })
);

router.delete(
  "/conversations/:id",
  asyncHandler(async (req, res) => {
    const convId = toObjectId(req.params.id);
    if (!convId) throw new AppError(400, "INVALID_ID", "Invalid conversation ID.");
    const db = getDb();
    const conv = await db.collection("ai_conversations").findOne({ _id: convId, userId: req.user._id });
    if (!conv) throw new AppError(404, "CONVERSATION_NOT_FOUND", "Conversation not found.");
    await db.collection("ai_messages").deleteMany({ conversationId: convId });
    await db.collection("ai_conversations").deleteOne({ _id: convId });
    return sendSuccess(res, { deleted: true });
  })
);

// --- Legal Document OCR (mounted at /ocr) ---
export const ocrRouter = Router();
ocrRouter.use(requireAuth);

ocrRouter.post(
  "/upload-url",
  asyncHandler(async (req, res) => {
    try {
      const presigned = buildPresignedUpload({ folder: `tmp-ocr/${req.user._id}`, ...req.body });
      return sendSuccess(res, presigned);
    } catch (err) {
      throw new AppError(400, "UPLOAD_REJECTED", err.message);
    }
  })
);

ocrRouter.post(
  "/jobs",
  asyncHandler(async (req, res) => {
    const now = new Date();
    const job = {
      userId: req.user._id,
      dealCheckId: req.body.dealCheckId ? toObjectId(req.body.dealCheckId) : null,
      vaultDocumentId: null,
      fileName: String(req.body.fileName || "document.pdf"),
      fileMimeType: req.body.mimeType || "application/pdf",
      fileSizeBytes: Number(req.body.sizeBytes || 0),
      ocrEngine: "tesseract",
      languageDetected: "en",
      tempStorageKey: req.body.storageKey || null,
      autoPurgeAt: new Date(Date.now() + 2 * 3600 * 1000),
      status: "uploaded",
      pagesTotal: 0,
      pagesProcessed: 0,
      uncertaintyNotice: "Educational OCR extraction only — verify clauses with a qualified advocate.",
      clauses: [],
      createdAt: now,
      completedAt: null
    };
    const { insertedId } = await getDb().collection("legal_ocr_jobs").insertOne(job);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...job }), 202);
  })
);

ocrRouter.get(
  "/jobs/:id",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid OCR job ID.");
    const job = await getDb().collection("legal_ocr_jobs").findOne({ _id: id, userId: req.user._id });
    if (!job) throw new AppError(404, "JOB_NOT_FOUND", "OCR job not found.");
    return sendSuccess(res, serializeDoc(job));
  })
);

ocrRouter.post(
  "/jobs/:id/save-to-vault",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid OCR job ID.");
    const db = getDb();
    const job = await db.collection("legal_ocr_jobs").findOne({ _id: id, userId: req.user._id });
    if (!job) throw new AppError(404, "JOB_NOT_FOUND", "OCR job not found.");
    const now = new Date();
    const vaultDoc = {
      ownerUserId: req.user._id,
      category: "title_and_drafts",
      displayName: job.fileName,
      mimeType: job.fileMimeType || "application/pdf",
      sizeBytes: job.fileSizeBytes || 0,
      defaultVisibility: "private_owner_only",
      encryptionKeyId: "kms/default-v1",
      currentVersion: 1,
      versions: [{
        versionNumber: 1,
        storageKey: job.tempStorageKey || `vault/${req.user._id}/${job.fileName}`,
        sha256: "pending",
        sizeBytes: job.fileSizeBytes || 0,
        changeNote: "Promoted from AI Legal Document Analyser",
        uploadedBy: req.user._id,
        uploadedAt: now
      }],
      accessGrants: [],
      isDeleted: false,
      deletedAt: null,
      createdAt: now,
      updatedAt: now
    };
    const { insertedId } = await db.collection("vault_documents").insertOne(vaultDoc);
    await db.collection("legal_ocr_jobs").updateOne(
      { _id: id },
      { $set: { vaultDocumentId: insertedId, autoPurgeAt: null } }
    );
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...vaultDoc }), 201);
  })
);

// --- AI Negotiation Trainer (mounted at /negotiation) ---
export const negotiationRouter = Router();
negotiationRouter.use(requireAuth);

negotiationRouter.get(
  "/scenarios",
  asyncHandler(async (req, res) => {
    const filter = { isActive: true };
    if (req.query.assetClass) filter.assetClass = req.query.assetClass;
    const docs = await getDb().collection("negotiation_scenarios").find(filter).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

negotiationRouter.post(
  "/sessions",
  asyncHandler(async (req, res) => {
    const scenarioId = toObjectId(req.body.scenarioId);
    if (!scenarioId) throw new AppError(400, "INVALID_ID", "Invalid scenarioId.");
    const scenario = await getDb().collection("negotiation_scenarios").findOne({ _id: scenarioId });
    if (!scenario) throw new AppError(404, "SCENARIO_NOT_FOUND", "Scenario not found.");
    const now = new Date();
    const session = {
      userId: req.user._id,
      scenarioId,
      status: "in_progress",
      turnCount: 0,
      scores: {},
      feedback: {},
      messages: [],
      xpAwarded: 0,
      startedAt: now,
      completedAt: null
    };
    const { insertedId } = await getDb().collection("negotiation_sessions").insertOne(session);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...session }), 201);
  })
);

negotiationRouter.post(
  "/sessions/:id/turns",
  validate(z.object({ content: z.string().trim().min(1).max(2000) })),
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid session ID.");
    const db = getDb();
    const session = await db.collection("negotiation_sessions").findOne({ _id: id, userId: req.user._id });
    if (!session) throw new AppError(404, "SESSION_NOT_FOUND", "Session not found.");
    const turn = (session.turnCount || 0) + 1;
    const now = new Date();
    const buyerMsg = { turnNumber: turn, sender: "buyer", content: req.body.content, detectedRedFlags: [], coachHint: null, hintRevealed: false, suggestedPrompts: [], createdAt: now };
    const sellerMsg = {
      turnNumber: turn,
      sender: "ai_seller",
      content: "Thank you for asking. If you share written confirmation today, we can review optional add-ons—otherwise our standard terms apply.",
      detectedRedFlags: ["Artificial Urgency"],
      coachHint: "Anchor on written itemised breakup and benchmark data before paying any token.",
      hintRevealed: false,
      suggestedPrompts: ["Please send the revised itemised breakup over email.", "I will review documents before paying any booking amount."],
      createdAt: new Date()
    };
    const updated = await db.collection("negotiation_sessions").findOneAndUpdate(
      { _id: id },
      { $push: { messages: { $each: [buyerMsg, sellerMsg] } }, $set: { turnCount: turn } },
      { returnDocument: "after" }
    );
    return sendSuccess(res, serializeDoc(updated));
  })
);

negotiationRouter.post(
  "/sessions/:id/hint",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid session ID.");
    const session = await getDb().collection("negotiation_sessions").findOne({ _id: id, userId: req.user._id });
    if (!session) throw new AppError(404, "SESSION_NOT_FOUND", "Session not found.");
    const lastSeller = [...(session.messages || [])].reverse().find((m) => m.sender === "ai_seller");
    return sendSuccess(res, { hint: lastSeller?.coachHint || "Ask for written documentation before committing capital." });
  })
);

negotiationRouter.post(
  "/sessions/:id/complete",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid session ID.");
    const db = getDb();
    const session = await db.collection("negotiation_sessions").findOne({ _id: id, userId: req.user._id });
    if (!session) throw new AppError(404, "SESSION_NOT_FOUND", "Session not found.");
    const turns = Math.max(1, session.turnCount || 1);
    const scores = {
      questionQuality: Math.min(95, 70 + turns * 4),
      hiddenCosts: Math.min(92, 65 + turns * 4),
      pressureResponse: Math.min(90, 68 + turns * 3),
      strategy: Math.min(90, 66 + turns * 3)
    };
    scores.composite = Math.round((scores.questionQuality + scores.hiddenCosts + scores.pressureResponse + scores.strategy) / 4);
    const now = new Date();
    const updated = await db.collection("negotiation_sessions").findOneAndUpdate(
      { _id: id },
      { $set: { status: "completed", scores, xpAwarded: 90, completedAt: now, feedback: { summary: "Educational simulation completed. Review written-evidence habits." } } },
      { returnDocument: "after" }
    );
    return sendSuccess(res, serializeDoc(updated));
  })
);

export default router;
