import { createApiService, proposed } from "../service-factory";
export const authApi = createApiService({ session: proposed("GET", "authenticated user", ["user_sessions", "users"]), login: proposed("POST", "public with abuse controls", ["users", "user_sessions"]), logout: proposed("POST", "authenticated user", ["user_sessions"]) });
