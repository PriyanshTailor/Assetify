export const aiContexts = ["general", "deal_check", "roadmap", "product_check", "knowledge_graph"] as const;
export type AiContext = (typeof aiContexts)[number];
export type AiTrustState = "verified" | "uncertain" | "blocked" | "incomplete";
export type AiCitation = {
  documentId?: string;
  chunkId?: string;
  label: string;
  sourceUrl?: string;
  publishedDate?: string;
  effectiveDate?: string;
  excerptText?: string;
};
export type AiTrustLayer = {
  state: AiTrustState;
  confidenceScore?: number;
  boundaryTriggered: boolean;
  boundaryReason?: string;
  numericalCheckPassed?: boolean;
  guardrails: string[];
};
export type AiMessage = {
  id: string;
  conversationId: string;
  role: "user" | "assistant" | "system";
  contentMarkdown: string;
  trustLayer?: AiTrustLayer;
  citations: AiCitation[];
  llmProvider?: string;
  modelName?: string;
  latencyMs?: number;
  createdAt: string;
};
export type AiConversation = {
  id: string;
  userId: string;
  title: string;
  contextType: AiContext;
  contextRefId?: string;
  contextCityId?: string;
  boundaryTriggered: boolean;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
  messages: AiMessage[];
};
export type AiAnswerRequest = {
  question: string;
  contextType: AiContext;
  contextRefId?: string;
  assetClass?: string;
  conversationId: string;
};
export type AiAnswerResponse = {
  answer: string;
  trustLayer: AiTrustLayer;
  citations: AiCitation[];
  provider?: string;
  modelName?: string;
  latencyMs?: number;
};
