import crypto from "node:crypto";
import { env } from "../config/env.js";

const ALLOWED_MIME = new Set(["application/pdf", "image/jpeg", "image/png"]);
const MAX_SIZE_BYTES = 15 * 1024 * 1024;

export function buildPresignedUpload({ folder, fileName, mimeType, sizeBytes }) {
  if (!ALLOWED_MIME.has(mimeType)) {
    throw new Error("UNSUPPORTED_FILE_TYPE: Only PDF, JPG, and PNG files are accepted.");
  }
  if (sizeBytes > MAX_SIZE_BYTES) {
    throw new Error("FILE_TOO_LARGE: Maximum file size is 15 MB.");
  }
  const safeName = String(fileName).replace(/[^a-zA-Z0-9._-]/g, "_");
  const storageKey = `${folder}/${Date.now()}_${crypto.randomBytes(6).toString("hex")}_${safeName}`;
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  const isConfigured = Boolean(env.R2_ACCOUNT_ID);
  return {
    storageKey,
    uploadUrl: isConfigured
      ? `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${env.R2_BUCKET_NAME}/${storageKey}`
      : `https://r2-not-configured.local/upload/${storageKey}`,
    method: "PUT",
    mode: isConfigured ? "r2" : "dev_mock",
    expiresAt
  };
}

export function buildPresignedDownload(storageKey) {
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
  const isConfigured = Boolean(env.R2_ACCOUNT_ID);
  return {
    storageKey,
    downloadUrl: isConfigured
      ? `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${env.R2_BUCKET_NAME}/${storageKey}`
      : `https://r2-not-configured.local/download/${storageKey}`,
    mode: isConfigured ? "r2" : "dev_mock",
    expiresAt
  };
}
