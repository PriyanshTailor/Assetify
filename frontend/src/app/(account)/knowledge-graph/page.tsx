import Link from "next/link";
import { CircleAlert, GitBranch, ShieldCheck } from "lucide-react";
import { KnowledgeGraphView } from "@/features/knowledge-graph/knowledge-graph-view";
import { getKnowledgeGraph } from "@/features/knowledge-graph/knowledge-graph-service";
import { getServerI18n } from "@/lib/i18n/server";
import { PAGE_MESSAGES } from "@/lib/i18n/page-messages";
import "@/app/knowledge-graph.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Asset Knowledge Graph" };

export default async function KnowledgeGraphPage() {
  const [result, { language }] = await Promise.all([
    getKnowledgeGraph(),
    getServerI18n(),
  ]);
  const kg = (PAGE_MESSAGES[language] ?? PAGE_MESSAGES.en).knowledgeGraphPage;
  if (result.status === "error") return <div className="kg-page"><div className="purchase-eyebrow">{kg.eyebrow}</div><section className="kg-state-card kg-state-error" role="alert"><CircleAlert size={23} /><h1>{kg.unavailableTitle}</h1><p>{result.message}</p></section></div>;
  if (result.status === "unavailable" || result.nodes.length === 0) return <div className="kg-page"><div className="purchase-eyebrow">{kg.eyebrow}</div><section className="kg-state-card"><div className="kg-state-icon"><GitBranch size={24} /></div><h1>{kg.title}</h1><p>{kg.description}</p><div className="kg-state-note"><ShieldCheck size={16} /><span>{kg.noPlaceholders}</span></div><Link className="purchase-secondary" href="/learn/courses">{kg.exploreContent}</Link></section></div>;
  return <div className="kg-page"><div className="purchase-eyebrow">{kg.eyebrow}</div><KnowledgeGraphView nodes={result.nodes} /></div>;
}
