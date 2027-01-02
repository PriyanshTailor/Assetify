export const graphNodeTypes = ["core", "asset", "tax_rule", "calculator"] as const;
export const graphAssetClasses = ["real_estate", "automobiles", "gold", "luxury_goods", "stocks", "mutual_funds", "cryptocurrency"] as const;
export type GraphNodeType = (typeof graphNodeTypes)[number];
export type GraphAssetClass = (typeof graphAssetClasses)[number];
export type GraphEdge = { targetNodeCode: string; relationType: string; label?: string };
export type KnowledgeGraphNode = {
  code: string;
  label: string;
  nodeType: GraphNodeType;
  assetClass?: GraphAssetClass;
  summary: string;
  verifiedDate?: string;
  linkedToolSlug?: string;
  linkedCourseId?: string;
  linkedCourseSlug?: string;
  edges: GraphEdge[];
};
export type KnowledgeGraphResult =
  | { status: "ready"; nodes: KnowledgeGraphNode[] }
  | { status: "unavailable"; nodes: [] }
  | { status: "error"; nodes: []; message: string };
