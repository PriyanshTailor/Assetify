import { appConfig } from "@/config/app";
import { z } from "zod";

export type ApiErrorPayload = {
  code?: string;
  message?: string;
  requestId?: string;
};

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly requestId?: string;

  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.message ?? "The request could not be completed.");
    this.name = "ApiError";
    this.status = status;
    this.code = payload.code;
    this.requestId = payload.requestId;
  }
}

export type ApiRequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  timeoutMs?: number;
  retries?: number;
};

export type Page<T> = { items: T[]; nextCursor?: string; hasMore: boolean };
export const pageSchema = <T extends z.ZodType>(item: T) => z.object({ items: z.array(item), nextCursor: z.string().optional(), hasMore: z.boolean() });

async function readPayload(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json"))
    return response.json() as Promise<unknown>;
  return response.text();
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
  responseSchema?: z.ZodType<T>,
): Promise<T> {
  if (!path.startsWith("/") || path.startsWith("//")) throw new ApiError(0, { code: "INVALID_ROUTE", message: "API paths must be same-origin absolute paths." });
  const basePath = appConfig.apiBaseUrl.replace(/\/$/, "");
  const requestPath = `${basePath}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = new Headers(options.headers);
  if (options.body !== undefined && !headers.has("Content-Type"))
    headers.set("Content-Type", "application/json");
  headers.set("Accept", "application/json");

  const { timeoutMs = 15000, retries = 0, ...init } = options;
  const attempts = init.method && init.method.toUpperCase() !== "GET" ? 0 : Math.min(Math.max(retries, 0), 2);
  for (let attempt = 0; ; attempt++) {
    const timeout = AbortSignal.timeout(timeoutMs);
    const signal = init.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
    try {
      const response = await fetch(requestPath, { ...init, headers, signal, credentials: "same-origin", body: options.body === undefined ? undefined : JSON.stringify(options.body) });
      const payload = await readPayload(response);
      if (!response.ok) {
        const body = typeof payload === "object" && payload !== null ? (payload as ApiErrorPayload) : {};
        const error = new ApiError(response.status, body);
        if (response.status >= 500 && attempt < attempts) { await retryDelay(attempt); continue; }
        throw error;
      }
      if (!responseSchema) return payload as T;
      const parsed = responseSchema.safeParse(payload);
      if (!parsed.success) throw new ApiError(response.status, { code: "INVALID_RESPONSE", message: "The service returned data that did not match the expected response schema." });
      return parsed.data;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (init.signal?.aborted) throw new ApiError(0, { code: "REQUEST_CANCELLED", message: "The request was cancelled." });
      if (attempt < attempts) { await retryDelay(attempt); continue; }
      throw new ApiError(0, { code: signal.aborted ? "TIMEOUT" : "NETWORK_ERROR", message: signal.aborted ? "The service request timed out." : "The service is unavailable. Check your connection and try again." });
    }
  }
}

function retryDelay(attempt: number) { return new Promise((resolve) => setTimeout(resolve, 250 * 2 ** attempt)); }
