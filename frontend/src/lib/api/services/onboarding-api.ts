import { createApiService, proposed } from "../service-factory";
export const onboardingApi = createApiService({ savePreferences: proposed("PATCH", "self only", ["users", "user_consents"]), roadmap: proposed("GET", "self only", ["learning_roadmaps"]) });
