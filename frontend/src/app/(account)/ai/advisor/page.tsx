import { AdvisorChat } from "@/features/ai-advisor/advisor-chat";
import { listAiConversations } from "@/features/ai-advisor/ai-service";
import { serverEnvironment } from "@/config/env";
import { getServerI18n } from "@/lib/i18n/server";
import { PAGE_MESSAGES } from "@/lib/i18n/page-messages";
import "@/app/ai-advisor.css";

export const dynamic = "force-dynamic";

export default async function AiAdvisorPage() {
  const [conversations, { language }] = await Promise.all([
    listAiConversations(),
    getServerI18n(),
  ]);
  const ae = (PAGE_MESSAGES[language] ?? PAGE_MESSAGES.en).advisorExtra;
  const adapterMode = serverEnvironment.AI_ADAPTER === "rest" && !serverEnvironment.AI_API_URL ? "unavailable" : serverEnvironment.AI_ADAPTER;
  return <div className="advisor-page"><div className="purchase-eyebrow">{ae.eyebrow}</div><AdvisorChat conversations={conversations} adapterMode={adapterMode} /></div>;
}
