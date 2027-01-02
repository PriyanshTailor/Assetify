import "server-only";

import { z } from "zod";
import { serverEnvironment } from "@/config/env";
import { getAuthenticatedSession } from "@/features/auth/mock-adapter";
import { graphAssetClasses, graphNodeTypes, type KnowledgeGraphResult } from "./knowledge-graph-types";

export const knowledgeGraphCollectionMap = {
  nodes: "knowledge_graph_nodes",
  concepts: "concepts",
  assetClasses: "asset_classes",
  regulatoryRules: "regulatory_rules",
  tools: "financial_tool_definitions",
} as const;

const edgeSchema = z.object({ targetNodeCode: z.string().min(1).max(100), relationType: z.string().min(1).max(80), label: z.string().max(120).optional() });
const nodeSchema = z.object({ code: z.string().min(1).max(100), label: z.string().min(1).max(160), nodeType: z.enum(graphNodeTypes), assetClass: z.enum(graphAssetClasses).optional(), summary: z.string().max(2000), verifiedDate: z.string().max(80).optional(), linkedToolSlug: z.string().regex(/^[a-z0-9-]+$/).optional(), linkedCourseId: z.string().max(100).optional(), linkedCourseSlug: z.string().regex(/^[a-z0-9-]+$/).optional(), edges: z.array(edgeSchema).max(250) });
const responseSchema = z.object({ nodes: z.array(nodeSchema).max(1000) });

export async function getKnowledgeGraph(): Promise<KnowledgeGraphResult> {
  if (process.env.NODE_ENV !== "development" || serverEnvironment.AUTH_ADAPTER !== "mock") return { status: "unavailable", nodes: [] };
  const session = await getAuthenticatedSession();
  if (!session) return { status: "unavailable", nodes: [] };
  if (!serverEnvironment.KNOWLEDGE_GRAPH_API_URL) return { status: "unavailable", nodes: [] };
  try {
    const response = await fetch(serverEnvironment.KNOWLEDGE_GRAPH_API_URL, { method: "GET", cache: "no-store", headers: { accept: "application/json", "x-assetify-user-id": session.user.id, ...(serverEnvironment.KNOWLEDGE_GRAPH_API_SECRET ? { authorization: `Bearer ${serverEnvironment.KNOWLEDGE_GRAPH_API_SECRET}` } : {}) }, signal: AbortSignal.timeout(15000) });
    if (!response.ok) return { status: "error", nodes: [], message: "The knowledge graph service could not load authorised content." };
    const parsed = responseSchema.safeParse(await response.json());
    if (!parsed.success) return { status: "error", nodes: [], message: "The knowledge graph service returned an invalid graph record." };
    const codes = new Set<string>();
    for (const node of parsed.data.nodes) {
      if (codes.has(node.code)) return { status: "error", nodes: [], message: "The graph contains duplicate node codes." };
      codes.add(node.code);
    }
    return { status: "ready", nodes: parsed.data.nodes };
  } catch {
    return { status: "error", nodes: [], message: "The knowledge graph service is unavailable. Try again later." };
  }
}
