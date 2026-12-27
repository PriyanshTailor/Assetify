import { getDb } from "../config/db.js";
import { sha256 } from "../utils/crypto.js";

export async function writeAuditLog({
  actorUserId = null,
  actorRole = null,
  actionCode,
  entityType,
  entityId,
  summary,
  metadata = {},
  ipAddress = null
}) {
  const db = getDb();
  const prev = await db.collection("audit_logs").findOne({}, { sort: { _id: -1 }, projection: { rowHash: 1 } });
  const prevHash = prev?.rowHash || null;
  const createdAt = new Date();
  const rowHash = sha256(
    JSON.stringify({ prevHash, actionCode, entityType, entityId: String(entityId), summary, createdAt: createdAt.toISOString() })
  );
  await db.collection("audit_logs").insertOne({
    actorUserId,
    actorRole,
    actionCode,
    entityType,
    entityId: String(entityId),
    summary,
    metadata,
    ipAddress,
    prevHash,
    rowHash,
    createdAt
  });
}
