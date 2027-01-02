import { ApiError, apiRequest, type ApiRequestOptions } from "./client";

export type EndpointContract = {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Intentionally unset until a first-party API route is verified. */
  route: `/${string}` | null;
  auth: "public" | "session";
  authorization: string;
  collections: readonly string[];
};

export function createApiService<const T extends Record<string, EndpointContract>>(contracts: T) {
  return Object.fromEntries(Object.entries(contracts).map(([name, contract]) => [name, async <R>(body?: unknown, options?: Omit<ApiRequestOptions, "method" | "body">): Promise<R> => {
    if (!contract.route) throw new ApiError(0, { code: "ENDPOINT_NOT_CONFIGURED", message: `The ${name} operation has no verified first-party route.` });
    return apiRequest<R>(contract.route, { ...options, method: contract.method, body });
  }])) as { [K in keyof T]: <R>(body?: unknown, options?: Omit<ApiRequestOptions, "method" | "body">) => Promise<R> };
}

export const proposed = <M extends EndpointContract["method"]>(method: M, authorization: string, collections: readonly string[]): EndpointContract => ({ method, route: null, auth: "session", authorization, collections });
