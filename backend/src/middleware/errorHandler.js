import { AppError, sendError } from "../utils/response.js";
import { env } from "../config/env.js";

export function notFoundHandler(req, res) {
  return sendError(res, 404, "ROUTE_NOT_FOUND", `Endpoint ${req.method} ${req.originalUrl} not found.`);
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.code, err.message, err.details);
  }
  if (err?.code === 11000) {
    const fields = Object.keys(err.keyPattern || {});
    return sendError(res, 409, "DUPLICATE_RESOURCE", `Duplicate value for: ${fields.join(", ") || "resource"}.`);
  }
  if (err?.code === 121) {
    return sendError(res, 400, "SCHEMA_VALIDATION_FAILED", "Document failed MongoDB schema validation.");
  }
  if (err?.type === "entity.parse.failed") {
    return sendError(res, 400, "INVALID_JSON", "Malformed JSON request body.");
  }
  console.error(`[error] ${req.method} ${req.originalUrl}:`, err);
  return sendError(
    res,
    500,
    "INTERNAL_ERROR",
    env.NODE_ENV === "production" ? "An unexpected server error occurred." : err.message || "Server error"
  );
}
