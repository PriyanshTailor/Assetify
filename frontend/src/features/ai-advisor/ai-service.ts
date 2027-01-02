import "server-only";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { serverEnvironment } from "@/config/env";
import { getAuthenticatedSession } from "@/features/auth/mock-adapter";
import { aiContexts, type AiAnswerRequest, type AiAnswerResponse, type AiConversation, type AiContext, type AiMessage } from "./ai-types";

export const aiCollectionMap = {
  conversations: "ai_conversations",
  messages: "ai_messages",
  knowledgeDocuments: "ai_knowledge_documents",
  knowledgeChunks: "ai_knowledge_chunks",
  regulatoryRules: "regulatory_rules",
  regulatoryRuleVersions: "regulatory_rule_versions",
} as const;

const conversationsByUser = new Map<string, AiConversation[]>();
const contextSchema = z.enum(aiContexts);
const conversationSchema = z.object({ contextType: contextSchema, contextRefId: z.string().trim().max(100).optional() });
const messageSchema = z.object({ conversationId: z.string().min(1).max(100).optional(), question: z.string().trim().min(3).max(4000), contextType: contextSchema, contextRefId: z.string().trim().max(100).optional(), assetClass: z.string().trim().max(60).optional() });
const trustSchema = z.object({ state: z.enum(["verified", "uncertain", "blocked", "incomplete"]), confidenceScore: z.number().int().min(0).max(100).optional(), boundaryTriggered: z.boolean(), boundaryReason: z.string().max(500).optional(), numericalCheckPassed: z.boolean().optional(), guardrails: z.array(z.string().max(300)).max(12) });
const answerSchema = z.object({ answer: z.string().min(1).max(12000), trustLayer: trustSchema, citations: z.array(z.object({ documentId: z.string().max(100).optional(), chunkId: z.string().max(100).optional(), label: z.string().min(1).max(200), sourceUrl: z.string().url().refine((value) => new URL(value).protocol === "https:").optional(), publishedDate: z.string().max(80).optional(), effectiveDate: z.string().max(80).optional(), excerptText: z.string().max(2000).optional() })).max(20), provider: z.string().max(80).optional(), modelName: z.string().max(120).optional(), latencyMs: z.number().int().nonnegative().max(600000).optional() });

async function currentUser() {
  if (process.env.NODE_ENV !== "development" || serverEnvironment.AUTH_ADAPTER !== "mock") return null;
  return (await getAuthenticatedSession())?.user ?? null;
}
function rowsFor(userId: string) {
  const rows = conversationsByUser.get(userId) ?? [];
  conversationsByUser.set(userId, rows);
  return rows;
}
function safeConversation(conversation: AiConversation) { return structuredClone(conversation); }
function redactSensitiveText(text: string) {
  return text
    .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/gi, "[PAN redacted]")
    .replace(/\b\d{12}\b/g, "[ID number redacted]")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email redacted]")
    .replace(/(?<!\d)(?:\+?91[ -]?)?[6-9]\d{9}(?!\d)/g, "[phone redacted]");
}
function blockedBoundary(text: string) {
  return /\b(which|what)\s+(stock|share|mutual fund|crypto(?:currency)?|coin|token).{0,45}\b(buy|sell|hold|purchase|invest in)\b|\b(buy|sell|hold)\s+(this|that|the)\s+(stock|fund|crypto|coin|token)\b|\b(should i|do you recommend|recommend|tell me whether)\b.{0,80}\b(stock|share|mutual fund|crypto(?:currency)?|coin|token)\b|guaranteed\s+(return|profit)/i.test(text);
}

export async function listAiConversations() {
  const user = await currentUser();
  return user ? rowsFor(user.id).map(safeConversation).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) : [];
}

export async function getAiConversation(id: string) {
  const user = await currentUser();
  if (!user) return null;
  const conversation = rowsFor(user.id).find((row) => row.id === id && row.userId === user.id);
  return conversation ? safeConversation(conversation) : null;
}

export async function createAiConversation(input: unknown) {
  const user = await currentUser();
  const parsed = conversationSchema.safeParse(input);
  if (!user || !parsed.success) return { ok: false as const, message: "Conversation unavailable." };
  const now = new Date().toISOString();
  const conversation: AiConversation = { id: randomUUID(), userId: user.id, title: "New conversation", contextType: parsed.data.contextType, ...(parsed.data.contextRefId ? { contextRefId: parsed.data.contextRefId } : {}), boundaryTriggered: false, messageCount: 0, createdAt: now, updatedAt: now, messages: [] };
  rowsFor(user.id).unshift(conversation);
  return { ok: true as const, conversation: safeConversation(conversation) };
}

async function askConfiguredBackend(input: AiAnswerRequest): Promise<AiAnswerResponse | null> {
  if (serverEnvironment.AI_ADAPTER !== "rest" || !serverEnvironment.AI_API_URL) return null;
  const response = await fetch(serverEnvironment.AI_API_URL, {
    method: "POST",
    cache: "no-store",
    headers: { "content-type": "application/json", ...(serverEnvironment.AI_API_SECRET ? { authorization: `Bearer ${serverEnvironment.AI_API_SECRET}` } : {}) },
    body: JSON.stringify(input),
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error("The AI service did not return a response.");
  const parsed = answerSchema.safeParse(await response.json());
  if (!parsed.success) throw new Error("The AI service returned an invalid trust response.");
  if (parsed.data.trustLayer.state === "verified" && parsed.data.citations.length === 0) return { ...parsed.data, trustLayer: { ...parsed.data.trustLayer, state: "incomplete", boundaryReason: "The service marked this answer verified without returning citation records.", guardrails: [...parsed.data.trustLayer.guardrails, "Citation records were missing"] } };
  return parsed.data;
}

async function getAnswer(input: AiAnswerRequest): Promise<AiAnswerResponse> {
  const blocked = blockedBoundary(input.question);
  if (blocked) return { answer: "I can’t tell you what to buy, sell or hold, or promise an investment return. I can explain product characteristics, risks, fees and the sources you may want to examine.", trustLayer: { state: "blocked", boundaryTriggered: true, boundaryReason: "Investment recommendations and guaranteed-return claims are outside the educational scope.", guardrails: ["No buy, sell or hold recommendations", "No guaranteed returns"] }, citations: [] };
  if (serverEnvironment.AI_ADAPTER === "mock" && process.env.NODE_ENV === "development") return { answer: "The AI service is not connected in this development preview, so I can’t generate an answer or verify sources yet. Your question has been kept in this private development conversation. Connect a first-party provider-independent AI API to enable sourced educational responses.", trustLayer: { state: "incomplete", boundaryTriggered: false, guardrails: ["No AI response generated", "No sources retrieved", "Do not rely on this preview for legal or financial decisions"] }, citations: [] };
  const response = await askConfiguredBackend(input);
  if (response) return response;
  throw new Error("AI Advisor is unavailable. Configure a first-party AI API before asking a question.");
}

export async function sendAiMessage(input: unknown) {
  const user = await currentUser();
  const parsed = messageSchema.safeParse(input);
  if (!user || !parsed.success) return { ok: false as const, message: "Enter a question between 3 and 4,000 characters." };
  const requestedContext = parsed.data.contextType as AiContext;
  const existing = parsed.data.conversationId ? rowsFor(user.id).find((row) => row.id === parsed.data.conversationId && row.userId === user.id) : null;
  if (parsed.data.conversationId && !existing) return { ok: false as const, message: "Conversation unavailable." };
  const now = new Date().toISOString();
  const conversation = existing ?? { id: randomUUID(), userId: user.id, title: redactSensitiveText(parsed.data.question).slice(0, 64), contextType: requestedContext, ...(parsed.data.contextRefId ? { contextRefId: parsed.data.contextRefId } : {}), boundaryTriggered: false, messageCount: 0, createdAt: now, updatedAt: now, messages: [] } satisfies AiConversation;
  if (!existing) rowsFor(user.id).unshift(conversation);
  const contextMatches = conversation.contextType === requestedContext && conversation.contextRefId === parsed.data.contextRefId;
  if (!contextMatches) return { ok: false as const, message: "Context does not match this conversation. Start a new conversation to change context." };
  const safeQuestion = redactSensitiveText(parsed.data.question);
  const questionMessage: AiMessage = { id: randomUUID(), conversationId: conversation.id, role: "user", contentMarkdown: safeQuestion, citations: [], createdAt: now };
  let answer: AiAnswerResponse;
  try {
    answer = await getAnswer({ question: safeQuestion, contextType: requestedContext, ...(parsed.data.contextRefId ? { contextRefId: parsed.data.contextRefId } : {}), ...(parsed.data.assetClass ? { assetClass: parsed.data.assetClass } : {}), conversationId: conversation.id });
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : "AI Advisor is unavailable." };
  }
  const assistantMessage: AiMessage = { id: randomUUID(), conversationId: conversation.id, role: "assistant", contentMarkdown: answer.answer, trustLayer: answer.trustLayer, citations: answer.citations, ...(answer.provider ? { llmProvider: answer.provider } : {}), ...(answer.modelName ? { modelName: answer.modelName } : {}), ...(answer.latencyMs !== undefined ? { latencyMs: answer.latencyMs } : {}), createdAt: new Date().toISOString() };
  conversation.messages.push(questionMessage, assistantMessage);
  conversation.messageCount = conversation.messages.length;
  conversation.boundaryTriggered ||= answer.trustLayer.boundaryTriggered;
  conversation.updatedAt = assistantMessage.createdAt;
  return { ok: true as const, conversation: safeConversation(conversation) };
}

export async function deleteAiConversation(id: string) {
  const user = await currentUser();
  if (!user) return { ok: false as const, message: "Conversation unavailable." };
  const rows = rowsFor(user.id);
  const index = rows.findIndex((row) => row.id === id && row.userId === user.id);
  if (index < 0) return { ok: false as const, message: "Conversation unavailable." };
  rows.splice(index, 1);
  return { ok: true as const };
}
