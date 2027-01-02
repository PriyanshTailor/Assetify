import { createApiService, proposed } from "../service-factory";
export const userApi = createApiService({ profile: proposed("GET", "self only", ["users"]), updateProfile: proposed("PATCH", "self only; field allowlist", ["users"]) });
