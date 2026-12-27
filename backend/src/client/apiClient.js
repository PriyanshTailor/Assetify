/**
 * ASSETIFY Frontend API Client
 * Works directly in browser HTML/JS, React, Vite, or Next.js.
 *
 * Example:
 *   import { apiClient, setAccessToken } from "./apiClient.js";
 *   const res = await apiClient.post("/tools/sip-calculator/calculate", {
 *     inputs: { monthlySip: 10000, years: 15, annualStepUpPct: 10 }
 *   });
 */

const DEFAULT_BASE_URL = "http://localhost:5000/api/v1";

let accessToken = null;
let apiBaseUrl = DEFAULT_BASE_URL;

export function configureApiClient({ baseUrl } = {}) {
  if (baseUrl) apiBaseUrl = baseUrl.replace(/\/+$/, "");
}

export function setAccessToken(token) {
  accessToken = token || null;
}

export function createIdempotencyKey() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export class ApiError extends Error {
  constructor(status, code, message, details = [], requestId = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = requestId;
  }
}

async function refreshAccessToken() {
  const res = await fetch(`${apiBaseUrl}/auth/refresh`, {
    method: "POST",
    credentials: "include"
  });
  if (!res.ok) return null;
  const body = await res.json();
  if (body?.success && body?.data?.accessToken) {
    accessToken = body.data.accessToken;
    return accessToken;
  }
  return null;
}

async function request(path, { method = "GET", body, headers = {}, idempotent = false, _retried = false } = {}) {
  const finalHeaders = {
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...(idempotent ? { "X-Idempotency-Key": createIdempotencyKey() } : {}),
    ...headers
  };

  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: "include"
  });

  if (response.status === 401 && !_retried && !path.startsWith("/auth/")) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return request(path, { method, body, headers, idempotent, _retried: true });
    }
  }

  const json = await response.json().catch(() => null);
  if (!response.ok || !json?.success) {
    const err = json?.error || {};
    throw new ApiError(
      response.status,
      err.code || "HTTP_ERROR",
      err.message || `Request failed with status ${response.status}`,
      err.details || [],
      err.requestId || null
    );
  }
  return json;
}

export const apiClient = {
  get: (path, opts) => request(path, { ...opts, method: "GET" }),
  post: (path, body, opts) => request(path, { ...opts, method: "POST", body }),
  patch: (path, body, opts) => request(path, { ...opts, method: "PATCH", body }),
  put: (path, body, opts) => request(path, { ...opts, method: "PUT", body }),
  delete: (path, opts) => request(path, { ...opts, method: "DELETE" })
};
