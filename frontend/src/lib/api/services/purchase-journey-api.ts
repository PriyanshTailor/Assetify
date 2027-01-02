import { createApiService, proposed } from "../service-factory";
export const purchaseJourneyApi = createApiService({ list: proposed("GET", "owner or explicit resource grant", ["purchase_journeys"]), create: proposed("POST", "authenticated owner", ["purchase_journeys"]), updateTask: proposed("PATCH", "owner or explicit task grant", ["purchase_tasks", "purchase_activity_logs"]) });
