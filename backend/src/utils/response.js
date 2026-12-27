import crypto from "node:crypto";

export class AppError extends Error {
  constructor(statusCode, code, message, details = []) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export function getRequestId(req) {
  if (!req.requestId) {
    req.requestId = req.headers["x-request-id"] || `req_${crypto.randomBytes(6).toString("hex")}`;
  }
  return req.requestId;
}

export function sendSuccess(res, data, statusCode = 200, meta = {}) {
  const req = res.req;
  return res.status(statusCode).json({
    success: true,
    data,
    meta: {
      ...meta,
      requestId: getRequestId(req)
    }
  });
}

export function sendError(res, statusCode, code, message, details = []) {
  const req = res.req;
  return res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      details,
      requestId: getRequestId(req)
    }
  });
}

export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function parsePagination(query, maxLimit = 100) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(maxLimit, Math.max(1, Number.parseInt(query.limit, 10) || 20));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

export function serializeDoc(doc) {
  if (doc == null) return doc;
  if (Array.isArray(doc)) return doc.map(serializeDoc);
  if (doc instanceof Date) return doc.toISOString();
  if (typeof doc === "object") {
    if (doc._bsontype === "Decimal128" || doc._bsontype === "ObjectId") {
      return doc.toString();
    }
    const out = {};
    for (const [k, v] of Object.entries(doc)) {
      if (k === "passwordHash" || k === "tokenHash" || k === "refreshTokenHash") continue;
      out[k === "_id" ? "id" : k] = serializeDoc(v);
    }
    return out;
  }
  return doc;
}
