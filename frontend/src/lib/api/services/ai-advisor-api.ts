import { createApiService, proposed } from "../service-factory";
export const aiAdvisorApi = createApiService({ conversations: proposed("GET", "conversation owner only", ["ai_conversations", "ai_messages"]), ask: proposed("POST", "conversation owner only; provider secrets server-side", ["ai_conversations", "ai_messages", "ai_knowledge_chunks"]) });
