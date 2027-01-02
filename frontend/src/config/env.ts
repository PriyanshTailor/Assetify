import { z } from "zod";

const publicEnvironmentSchema = z.object({
  NEXT_PUBLIC_API_BASE_URL: z.string().trim().min(1).default("/api"),
  AUTH_ADAPTER: z.enum(["unavailable", "mock"]).default("unavailable"),
  AI_ADAPTER: z.enum(["unavailable", "mock", "rest"]).default("unavailable"),
  AI_API_URL: z.string().url().optional(),
  AI_API_SECRET: z.string().min(1).optional(),
  KNOWLEDGE_GRAPH_API_URL: z.string().url().optional(),
  KNOWLEDGE_GRAPH_API_SECRET: z.string().min(1).optional(),
  LOCAL_INSIGHTS_API_URL: z.string().url().optional(),
  LOCAL_INSIGHTS_API_SECRET: z.string().min(1).optional(),
});

const parsedEnvironment = publicEnvironmentSchema.parse({
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,
  AUTH_ADAPTER: process.env.AUTH_ADAPTER,
  AI_ADAPTER: process.env.AI_ADAPTER,
  AI_API_URL: process.env.AI_API_URL || undefined,
  AI_API_SECRET: process.env.AI_API_SECRET || undefined,
  KNOWLEDGE_GRAPH_API_URL: process.env.KNOWLEDGE_GRAPH_API_URL || undefined,
  KNOWLEDGE_GRAPH_API_SECRET: process.env.KNOWLEDGE_GRAPH_API_SECRET || undefined,
  LOCAL_INSIGHTS_API_URL: process.env.LOCAL_INSIGHTS_API_URL || undefined,
  LOCAL_INSIGHTS_API_SECRET: process.env.LOCAL_INSIGHTS_API_SECRET || undefined,
});

export const publicEnvironment = {
  NEXT_PUBLIC_API_BASE_URL: parsedEnvironment.NEXT_PUBLIC_API_BASE_URL,
} as const;

export const serverEnvironment = {
  AUTH_ADAPTER: parsedEnvironment.AUTH_ADAPTER,
  AI_ADAPTER: parsedEnvironment.AI_ADAPTER,
  AI_API_URL: parsedEnvironment.AI_API_URL,
  AI_API_SECRET: parsedEnvironment.AI_API_SECRET,
  KNOWLEDGE_GRAPH_API_URL: parsedEnvironment.KNOWLEDGE_GRAPH_API_URL,
  KNOWLEDGE_GRAPH_API_SECRET: parsedEnvironment.KNOWLEDGE_GRAPH_API_SECRET,
  LOCAL_INSIGHTS_API_URL: parsedEnvironment.LOCAL_INSIGHTS_API_URL,
  LOCAL_INSIGHTS_API_SECRET: parsedEnvironment.LOCAL_INSIGHTS_API_SECRET,
} as const;
