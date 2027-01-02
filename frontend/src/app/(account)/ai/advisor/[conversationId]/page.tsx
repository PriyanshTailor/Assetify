import { notFound } from "next/navigation";
import { serverEnvironment } from "@/config/env";
import { AdvisorChat } from "@/features/ai-advisor/advisor-chat";
import { getAiConversation, listAiConversations } from "@/features/ai-advisor/ai-service";
import "@/app/ai-advisor.css";

export const dynamic = "force-dynamic";

export default async function AiAdvisorConversationPage({ params }: { params: Promise<{ conversationId: string }> }) {
  const { conversationId } = await params;
  const [conversation, conversations] = await Promise.all([getAiConversation(conversationId), listAiConversations()]);
  if (!conversation) notFound();
  const adapterMode = serverEnvironment.AI_ADAPTER === "rest" && !serverEnvironment.AI_API_URL ? "unavailable" : serverEnvironment.AI_ADAPTER;
  return <div className="advisor-page"><div className="purchase-eyebrow">Learn with sources and uncertainty</div><AdvisorChat conversations={conversations} initialConversation={conversation} adapterMode={adapterMode} /></div>;
}
