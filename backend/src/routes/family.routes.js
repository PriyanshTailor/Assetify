import { Router } from "express";
import { z } from "zod";
import { getDb, toObjectId, toDecimal } from "../config/db.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { generateTokenHex, sha256 } from "../utils/crypto.js";
import { buildPresignedUpload, buildPresignedDownload } from "../services/storage.service.js";
import { AppError, asyncHandler, sendSuccess, serializeDoc } from "../utils/response.js";

// Helper: privacy-by-default Vault access check (replaces SQL RLS)
async function canAccessVaultDoc(db, doc, userId) {
  if (String(doc.ownerUserId) === String(userId)) return { allowed: true, permission: "owner" };
  const activeGrants = (doc.accessGrants || []).filter((g) => !g.revokedAt);
  const direct = activeGrants.find((g) => g.granteeUserId && String(g.granteeUserId) === String(userId));
  if (direct) return { allowed: true, permission: direct.permission };
  const groupIds = activeGrants.map((g) => g.groupId).filter(Boolean);
  if (groupIds.length > 0) {
    const memberGroup = await db.collection("family_groups").findOne({
      _id: { $in: groupIds },
      members: { $elemMatch: { userId, status: "accepted" } }
    });
    if (memberGroup) {
      const grant = activeGrants.find((g) => g.groupId && String(g.groupId) === String(memberGroup._id));
      return { allowed: true, permission: grant?.permission || "view" };
    }
  }
  return { allowed: false, permission: null };
}

// --- Family Groups ---
export const familyRouter = Router();
familyRouter.use(requireAuth);

familyRouter.get(
  "/groups",
  asyncHandler(async (req, res) => {
    const docs = await getDb()
      .collection("family_groups")
      .find({ $or: [{ ownerUserId: req.user._id }, { members: { $elemMatch: { userId: req.user._id, status: "accepted" } } }] })
      .toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

familyRouter.post(
  "/groups",
  validate(z.object({ name: z.string().trim().min(2).max(120) })),
  asyncHandler(async (req, res) => {
    const now = new Date();
    const doc = {
      name: req.body.name,
      ownerUserId: req.user._id,
      maxMembers: 4,
      members: [{
        userId: req.user._id,
        inviteeName: req.user.fullName,
        inviteeEmail: req.user.email,
        role: "owner",
        status: "accepted",
        inviteTokenHash: null,
        inviteExpiresAt: null,
        consentedPrivacyAt: now,
        invitedBy: req.user._id,
        joinedAt: now,
        removedAt: null
      }],
      createdAt: now,
      updatedAt: now
    };
    const { insertedId } = await getDb().collection("family_groups").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

familyRouter.post(
  "/groups/:id/invites",
  validate(z.object({
    inviteeName: z.string().min(2),
    inviteeEmail: z.string().email().transform((v) => v.toLowerCase()),
    role: z.enum(["co_buyer", "reviewer", "viewer"])
  })),
  asyncHandler(async (req, res) => {
    const groupId = toObjectId(req.params.id);
    if (!groupId) throw new AppError(400, "INVALID_ID", "Invalid group ID.");
    const token = generateTokenHex(20);
    const member = {
      userId: null,
      inviteeName: req.body.inviteeName,
      inviteeEmail: req.body.inviteeEmail,
      role: req.body.role,
      status: "pending",
      inviteTokenHash: sha256(token),
      inviteExpiresAt: new Date(Date.now() + 7 * 86400000),
      consentedPrivacyAt: null,
      invitedBy: req.user._id,
      joinedAt: null,
      removedAt: null
    };
    const updated = await getDb().collection("family_groups").findOneAndUpdate(
      { _id: groupId, ownerUserId: req.user._id },
      { $push: { members: member }, $set: { updatedAt: new Date() } },
      { returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "GROUP_NOT_FOUND", "Group not found or not owner.");
    return sendSuccess(res, { group: serializeDoc(updated), devInviteToken: token }, 201);
  })
);

familyRouter.post(
  "/invites/:token/accept",
  validate(z.object({ consentedPrivacy: z.literal(true) })),
  asyncHandler(async (req, res) => {
    const tokenHash = sha256(req.params.token);
    const db = getDb();
    const group = await db.collection("family_groups").findOne({
      members: { $elemMatch: { inviteTokenHash: tokenHash, status: "pending" } }
    });
    if (!group) throw new AppError(404, "INVITE_NOT_FOUND", "Invitation not found or expired.");
    const now = new Date();
    const updated = await db.collection("family_groups").findOneAndUpdate(
      { _id: group._id, "members.inviteTokenHash": tokenHash },
      {
        $set: {
          "members.$.userId": req.user._id,
          "members.$.status": "accepted",
          "members.$.inviteTokenHash": null,
          "members.$.consentedPrivacyAt": now,
          "members.$.joinedAt": now,
          updatedAt: now
        }
      },
      { returnDocument: "after" }
    );
    return sendSuccess(res, serializeDoc(updated));
  })
);

familyRouter.post(
  "/invites/:token/reject",
  asyncHandler(async (req, res) => {
    const tokenHash = sha256(req.params.token);
    const updated = await getDb().collection("family_groups").findOneAndUpdate(
      { "members.inviteTokenHash": tokenHash },
      { $set: { "members.$.status": "rejected", "members.$.inviteTokenHash": null, updatedAt: new Date() } },
      { returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "INVITE_NOT_FOUND", "Invitation not found.");
    return sendSuccess(res, { rejected: true });
  })
);

familyRouter.patch(
  "/groups/:id/members/:memberEmail",
  validate(z.object({
    role: z.enum(["co_buyer", "reviewer", "viewer"]).optional(),
    status: z.enum(["removed", "cancelled"]).optional()
  })),
  asyncHandler(async (req, res) => {
    const groupId = toObjectId(req.params.id);
    if (!groupId) throw new AppError(400, "INVALID_ID", "Invalid group ID.");
    const email = decodeURIComponent(req.params.memberEmail).toLowerCase();
    const now = new Date();
    const $set = { updatedAt: now };
    if (req.body.role) $set["members.$.role"] = req.body.role;
    if (req.body.status) {
      $set["members.$.status"] = req.body.status;
      if (req.body.status === "removed") $set["members.$.removedAt"] = now;
    }
    const updated = await getDb().collection("family_groups").findOneAndUpdate(
      { _id: groupId, ownerUserId: req.user._id, "members.inviteeEmail": email },
      { $set },
      { returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "MEMBER_NOT_FOUND", "Group or member not found.");
    return sendSuccess(res, serializeDoc(updated));
  })
);

// --- Encrypted Document Vault ---
export const vaultRouter = Router();
vaultRouter.use(requireAuth);

vaultRouter.post(
  "/documents/upload-url",
  validate(z.object({
    fileName: z.string().min(1),
    mimeType: z.string().min(1),
    sizeBytes: z.number().int().positive()
  })),
  asyncHandler(async (req, res) => {
    try {
      const presigned = buildPresignedUpload({ folder: `vault/${req.user._id}`, ...req.body });
      return sendSuccess(res, presigned);
    } catch (err) {
      throw new AppError(400, "UPLOAD_REJECTED", err.message);
    }
  })
);

vaultRouter.get(
  "/documents",
  asyncHandler(async (req, res) => {
    const db = getDb();
    const myGroups = await db.collection("family_groups").find(
      { members: { $elemMatch: { userId: req.user._id, status: "accepted" } } },
      { projection: { _id: 1 } }
    ).toArray();
    const groupIds = myGroups.map((g) => g._id);
    const docs = await db.collection("vault_documents").find({
      isDeleted: false,
      $or: [
        { ownerUserId: req.user._id },
        { accessGrants: { $elemMatch: { granteeUserId: req.user._id, revokedAt: null } } },
        ...(groupIds.length ? [{ accessGrants: { $elemMatch: { groupId: { $in: groupIds }, revokedAt: null } } }] : [])
      ]
    }).sort({ createdAt: -1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

vaultRouter.post(
  "/documents",
  validate(z.object({
    category: z.enum(["title_and_drafts", "income_and_loan", "identity_and_kyc", "other"]),
    displayName: z.string().min(1),
    mimeType: z.string().min(1),
    sizeBytes: z.number().int().positive(),
    storageKey: z.string().min(1),
    sha256: z.string().min(8),
    changeNote: z.string().optional()
  })),
  asyncHandler(async (req, res) => {
    const now = new Date();
    const doc = {
      ownerUserId: req.user._id,
      category: req.body.category,
      displayName: req.body.displayName,
      mimeType: req.body.mimeType,
      sizeBytes: req.body.sizeBytes,
      defaultVisibility: "private_owner_only",
      encryptionKeyId: "kms/default-v1",
      currentVersion: 1,
      versions: [{
        versionNumber: 1,
        storageKey: req.body.storageKey,
        sha256: req.body.sha256,
        sizeBytes: req.body.sizeBytes,
        changeNote: req.body.changeNote || "Initial upload",
        uploadedBy: req.user._id,
        uploadedAt: now
      }],
      accessGrants: [],
      isDeleted: false,
      deletedAt: null,
      createdAt: now,
      updatedAt: now
    };
    const { insertedId } = await getDb().collection("vault_documents").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

vaultRouter.get(
  "/documents/:id/download-url",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid document ID.");
    const db = getDb();
    const doc = await db.collection("vault_documents").findOne({ _id: id, isDeleted: false });
    if (!doc) throw new AppError(404, "DOC_NOT_FOUND", "Document not found.");
    const access = await canAccessVaultDoc(db, doc, req.user._id);
    if (!access.allowed) throw new AppError(403, "ACCESS_DENIED", "You do not have permission to access this private document.");
    const latest = doc.versions[doc.versions.length - 1];
    return sendSuccess(res, buildPresignedDownload(latest.storageKey));
  })
);

vaultRouter.post(
  "/documents/:id/share",
  validate(z.object({
    granteeUserId: z.string().optional(),
    groupId: z.string().optional(),
    permission: z.enum(["view", "view_comment", "view_download"]),
    consentConfirmed: z.literal(true)
  })),
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid document ID.");
    if (!req.body.granteeUserId && !req.body.groupId) {
      throw new AppError(400, "GRANTEE_REQUIRED", "Specify granteeUserId or groupId.");
    }
    const now = new Date();
    const grant = {
      granteeUserId: req.body.granteeUserId ? toObjectId(req.body.granteeUserId) : null,
      groupId: req.body.groupId ? toObjectId(req.body.groupId) : null,
      permission: req.body.permission,
      consentConfirmedAt: now,
      grantedAt: now,
      revokedAt: null,
      revokedBy: null
    };
    const updated = await getDb().collection("vault_documents").findOneAndUpdate(
      { _id: id, ownerUserId: req.user._id, isDeleted: false },
      { $push: { accessGrants: grant }, $set: { defaultVisibility: "shared_group", updatedAt: now } },
      { returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "DOC_NOT_FOUND", "Document not found or not owner.");
    return sendSuccess(res, serializeDoc(updated));
  })
);

vaultRouter.post(
  "/documents/:id/versions",
  validate(z.object({
    storageKey: z.string().min(1),
    sha256: z.string().min(8),
    sizeBytes: z.number().int().positive(),
    changeNote: z.string().optional()
  })),
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid document ID.");
    const db = getDb();
    const doc = await db.collection("vault_documents").findOne({ _id: id, ownerUserId: req.user._id, isDeleted: false });
    if (!doc) throw new AppError(404, "DOC_NOT_FOUND", "Document not found or not owner.");
    const nextVer = (doc.currentVersion || 1) + 1;
    const now = new Date();
    const version = {
      versionNumber: nextVer,
      storageKey: req.body.storageKey,
      sha256: req.body.sha256,
      sizeBytes: req.body.sizeBytes,
      changeNote: req.body.changeNote || `Version ${nextVer}`,
      uploadedBy: req.user._id,
      uploadedAt: now
    };
    const updated = await db.collection("vault_documents").findOneAndUpdate(
      { _id: id },
      { $push: { versions: version }, $set: { currentVersion: nextVer, sizeBytes: req.body.sizeBytes, updatedAt: now } },
      { returnDocument: "after" }
    );
    return sendSuccess(res, serializeDoc(updated), 201);
  })
);

vaultRouter.delete(
  "/documents/:id/share/:grantId",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid document ID.");
    const grantTarget = toObjectId(req.params.grantId);
    const now = new Date();
    const db = getDb();
    const doc = await db.collection("vault_documents").findOne({ _id: id, ownerUserId: req.user._id });
    if (!doc) throw new AppError(404, "DOC_NOT_FOUND", "Document not found or not owner.");
    const accessGrants = (doc.accessGrants || []).map((g) => {
      const match = grantTarget && (String(g.granteeUserId) === String(grantTarget) || String(g.groupId) === String(grantTarget));
      return match ? { ...g, revokedAt: now, revokedBy: req.user._id } : g;
    });
    const hasActive = accessGrants.some((g) => !g.revokedAt);
    await db.collection("vault_documents").updateOne(
      { _id: id },
      { $set: { accessGrants, defaultVisibility: hasActive ? "shared_group" : "private_owner_only", updatedAt: now } }
    );
    return sendSuccess(res, { revoked: true });
  })
);

vaultRouter.post(
  "/access-requests",
  validate(z.object({
    ownerUserId: z.string(),
    resourceType: z.enum(["vault_document", "purchase_journey", "private_note", "deal_check"]),
    resourceId: z.string(),
    requestedPermission: z.string().default("view")
  })),
  asyncHandler(async (req, res) => {
    const doc = {
      requesterUserId: req.user._id,
      ownerUserId: toObjectId(req.body.ownerUserId),
      resourceType: req.body.resourceType,
      resourceId: toObjectId(req.body.resourceId),
      requestedPermission: req.body.requestedPermission,
      status: "pending",
      resolvedAt: null,
      createdAt: new Date()
    };
    const { insertedId } = await getDb().collection("access_requests").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

vaultRouter.patch(
  "/access-requests/:id",
  validate(z.object({ status: z.enum(["approved", "denied"]) })),
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid request ID.");
    const updated = await getDb().collection("access_requests").findOneAndUpdate(
      { _id: id, ownerUserId: req.user._id },
      { $set: { status: req.body.status, resolvedAt: new Date() } },
      { returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "REQUEST_NOT_FOUND", "Access request not found.");
    return sendSuccess(res, serializeDoc(updated));
  })
);

vaultRouter.delete(
  "/documents/:id",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid document ID.");
    const now = new Date();
    await getDb().collection("vault_documents").updateOne(
      { _id: id, ownerUserId: req.user._id },
      { $set: { isDeleted: true, deletedAt: now, updatedAt: now } }
    );
    return sendSuccess(res, { deleted: true });
  })
);

vaultRouter.get(
  "/notes",
  asyncHandler(async (req, res) => {
    const docs = await getDb().collection("private_notes").find({ ownerUserId: req.user._id }).sort({ updatedAt: -1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

vaultRouter.post(
  "/notes",
  validate(z.object({ title: z.string().min(1), bodyEncrypted: z.string().min(1), dealCheckId: z.string().optional(), journeyId: z.string().optional() })),
  asyncHandler(async (req, res) => {
    const now = new Date();
    const doc = {
      ownerUserId: req.user._id,
      dealCheckId: req.body.dealCheckId ? toObjectId(req.body.dealCheckId) : null,
      journeyId: req.body.journeyId ? toObjectId(req.body.journeyId) : null,
      title: req.body.title,
      bodyEncrypted: req.body.bodyEncrypted,
      accessGrants: [],
      createdAt: now,
      updatedAt: now
    };
    const { insertedId } = await getDb().collection("private_notes").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

vaultRouter.patch(
  "/notes/:id",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid note ID.");
    const $set = { updatedAt: new Date() };
    if (req.body.title) $set.title = req.body.title;
    if (req.body.bodyEncrypted) $set.bodyEncrypted = req.body.bodyEncrypted;
    const updated = await getDb().collection("private_notes").findOneAndUpdate(
      { _id: id, ownerUserId: req.user._id },
      { $set },
      { returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "NOTE_NOT_FOUND", "Note not found.");
    return sendSuccess(res, serializeDoc(updated));
  })
);

vaultRouter.delete(
  "/notes/:id",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid note ID.");
    await getDb().collection("private_notes").deleteOne({ _id: id, ownerUserId: req.user._id });
    return sendSuccess(res, { deleted: true });
  })
);

// --- 6-Stage Purchase Journeys ---
export const journeysRouter = Router();
journeysRouter.use(requireAuth);

journeysRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const docs = await getDb().collection("purchase_journeys").find({
      $or: [{ ownerUserId: req.user._id }, { "participants.userId": req.user._id }]
    }).sort({ updatedAt: -1 }).toArray();
    return sendSuccess(res, serializeDoc(docs));
  })
);

journeysRouter.post(
  "/",
  validate(z.object({
    title: z.string().min(3),
    assetClass: z.string().min(1),
    estimatedOutlayInr: z.coerce.number().positive().optional(),
    dealCheckId: z.string().optional(),
    familyGroupId: z.string().optional()
  })),
  asyncHandler(async (req, res) => {
    const now = new Date();
    const doc = {
      ownerUserId: req.user._id,
      familyGroupId: req.body.familyGroupId ? toObjectId(req.body.familyGroupId) : null,
      dealCheckId: req.body.dealCheckId ? toObjectId(req.body.dealCheckId) : null,
      assetClass: req.body.assetClass,
      title: req.body.title,
      estimatedOutlayInr: req.body.estimatedOutlayInr ? toDecimal(req.body.estimatedOutlayInr) : null,
      currentStage: 1,
      overallProgressPct: toDecimal(0),
      dueDate: null,
      status: "active",
      participants: [{ userId: req.user._id, role: "primary_buyer", joinedAt: now }],
      createdAt: now,
      updatedAt: now
    };
    const { insertedId } = await getDb().collection("purchase_journeys").insertOne(doc);
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...doc }), 201);
  })
);

journeysRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid journey ID.");
    const db = getDb();
    const journey = await db.collection("purchase_journeys").findOne({ _id: id });
    if (!journey) throw new AppError(404, "JOURNEY_NOT_FOUND", "Purchase journey not found.");
    const [tasks, checkpoints, logs] = await Promise.all([
      db.collection("purchase_tasks").find({ journeyId: id }).sort({ stageNumber: 1, sortOrder: 1 }).toArray(),
      db.collection("purchase_approval_checkpoints").find({ journeyId: id }).toArray(),
      db.collection("purchase_activity_logs").find({ journeyId: id }).sort({ createdAt: -1 }).limit(30).toArray()
    ]);
    return sendSuccess(res, { journey: serializeDoc(journey), tasks: serializeDoc(tasks), checkpoints: serializeDoc(checkpoints), activityLogs: serializeDoc(logs) });
  })
);

journeysRouter.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = toObjectId(req.params.id);
    if (!id) throw new AppError(400, "INVALID_ID", "Invalid journey ID.");
    const $set = { updatedAt: new Date() };
    for (const k of ["title", "currentStage", "overallProgressPct", "status", "dueDate"]) {
      if (req.body[k] !== undefined) {
        $set[k] = k === "overallProgressPct" ? toDecimal(req.body[k]) : k === "dueDate" && req.body[k] ? new Date(req.body[k]) : req.body[k];
      }
    }
    const updated = await getDb().collection("purchase_journeys").findOneAndUpdate(
      { _id: id, ownerUserId: req.user._id },
      { $set },
      { returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "JOURNEY_NOT_FOUND", "Journey not found.");
    return sendSuccess(res, serializeDoc(updated));
  })
);

journeysRouter.post(
  "/:id/tasks",
  asyncHandler(async (req, res) => {
    const journeyId = toObjectId(req.params.id);
    if (!journeyId) throw new AppError(400, "INVALID_ID", "Invalid journey ID.");
    const now = new Date();
    const task = {
      journeyId,
      stageNumber: Math.min(6, Math.max(1, Number(req.body.stageNumber || 1))),
      title: String(req.body.title || "Verification Task"),
      description: req.body.description || null,
      assignedUserId: req.body.assignedUserId ? toObjectId(req.body.assignedUserId) : req.user._id,
      status: req.body.status || "active",
      dueDate: req.body.dueDate ? new Date(req.body.dueDate) : null,
      reminder: req.body.reminder || { frequency: "none", timeIst: null },
      notes: req.body.notes || null,
      checklistItems: req.body.checklistItems || [],
      linkedVaultDocIds: [],
      sortOrder: Number(req.body.sortOrder || 0),
      completedAt: null,
      createdAt: now,
      updatedAt: now
    };
    const { insertedId } = await getDb().collection("purchase_tasks").insertOne(task);
    await getDb().collection("purchase_activity_logs").insertOne({
      journeyId,
      taskId: insertedId,
      actorUserId: req.user._id,
      eventType: "TASK_CREATED",
      summary: `${req.user.fullName} added task: ${task.title}`,
      metadata: {},
      createdAt: now
    });
    return sendSuccess(res, serializeDoc({ _id: insertedId, ...task }), 201);
  })
);

journeysRouter.patch(
  "/tasks/:taskId",
  asyncHandler(async (req, res) => {
    const taskId = toObjectId(req.params.taskId);
    if (!taskId) throw new AppError(400, "INVALID_ID", "Invalid task ID.");
    const $set = { updatedAt: new Date() };
    for (const key of ["status", "notes", "checklistItems", "assignedUserId", "dueDate", "reminder"]) {
      if (req.body[key] !== undefined) {
        $set[key] = key === "assignedUserId" && req.body[key] ? toObjectId(req.body[key]) : key === "dueDate" && req.body[key] ? new Date(req.body[key]) : req.body[key];
      }
    }
    if (req.body.status === "completed") $set.completedAt = new Date();
    const updated = await getDb().collection("purchase_tasks").findOneAndUpdate(
      { _id: taskId },
      { $set },
      { returnDocument: "after" }
    );
    if (!updated) throw new AppError(404, "TASK_NOT_FOUND", "Task not found.");
    return sendSuccess(res, serializeDoc(updated));
  })
);

journeysRouter.post(
  "/:id/checkpoints/:cpId/vote",
  validate(z.object({ decision: z.enum(["approved", "flagged"]), comment: z.string().max(1000).optional() })),
  asyncHandler(async (req, res) => {
    const journeyId = toObjectId(req.params.id);
    const cpId = toObjectId(req.params.cpId);
    if (!journeyId || !cpId) throw new AppError(400, "INVALID_ID", "Invalid journey or checkpoint ID.");
    const db = getDb();
    const cp = await db.collection("purchase_approval_checkpoints").findOne({ _id: cpId, journeyId });
    if (!cp) throw new AppError(404, "CHECKPOINT_NOT_FOUND", "Approval checkpoint not found.");
    const votes = (cp.votes || []).filter((v) => String(v.userId) !== String(req.user._id));
    votes.push({ userId: req.user._id, decision: req.body.decision, comment: req.body.comment || null, votedAt: new Date() });
    const approvals = votes.filter((v) => v.decision === "approved").length;
    const anyFlag = votes.some((v) => v.decision === "flagged");
    const status = anyFlag ? "flagged" : approvals >= (cp.requiredApproversCount || 2) ? "approved" : "pending";
    const updated = await db.collection("purchase_approval_checkpoints").findOneAndUpdate(
      { _id: cpId },
      { $set: { votes, status } },
      { returnDocument: "after" }
    );
    return sendSuccess(res, serializeDoc(updated));
  })
);

export default familyRouter;
