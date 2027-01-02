import { createApiService, proposed } from "../service-factory";
export const notificationApi = createApiService({ list: proposed("GET", "self only", ["notifications"]), markRead: proposed("PATCH", "notification owner only", ["notifications"]) });
