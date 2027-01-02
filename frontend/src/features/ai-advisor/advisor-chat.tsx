"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertCircle, Bot, CheckCheck, CircleHelp, FileText, LockKeyhole, MessageCircle, Plus, Send, ShieldAlert, ShieldCheck, Sparkles, ThumbsDown, ThumbsUp, Trash2 } from "lucide-react";
import { deleteAiConversationAction, sendAiMessageAction } from "./actions";
import { type AiConversation, type AiContext, type AiMessage, type AiTrustState } from "./ai-types";
import { TerraformBackdrop } from "@/components/visuals/terraform-backdrop";
import { useLanguage } from "@/components/providers/language-provider";
import { PAGE_MESSAGES } from "@/lib/i18n/page-messages";

const assetClasses = ["real_estate", "automobiles", "gold", "luxury_goods", "stocks", "mutual_funds", "cryptocurrency"];
const prompts = ["How can I compare the total ownership cost of two homes?", "What documents are commonly reviewed in a property purchase?", "How do expense ratios affect a mutual fund?", "What are the main custody risks in crypto?", "How should I interpret a source's effective date?"];
const stateInfo: Record<AiTrustState, { label: string; icon: typeof ShieldCheck }> = { verified: { label: "Verified", icon: ShieldCheck }, uncertain: { label: "Uncertain", icon: CircleHelp }, blocked: { label: "Blocked", icon: ShieldAlert }, incomplete: { label: "Incomplete", icon: AlertCircle } };

function TrustBadge({ message }: { message: AiMessage }) {
  const trust = message.trustLayer;
  if (!trust) return <span className="advisor-user-label">Your question</span>;
  const { label, icon: Icon } = stateInfo[trust.state];
  return <span className={`advisor-trust-badge advisor-trust-${trust.state}`}><Icon size={14} /> {label}{trust.confidenceScore !== undefined ? ` · ${trust.confidenceScore}% confidence` : ""}</span>;
}

function CitationCard({ citation }: { citation: AiMessage["citations"][number] }) {
  return <article className="advisor-citation"><div className="advisor-citation-icon"><FileText size={15} /></div><div><strong>{citation.label}</strong>{citation.excerptText && <p>{citation.excerptText}</p>}<div className="advisor-citation-dates">{citation.publishedDate && <span>Published {citation.publishedDate}</span>}{citation.effectiveDate && <span>Effective {citation.effectiveDate}</span>}</div>{citation.sourceUrl && <a href={citation.sourceUrl} target="_blank" rel="noreferrer">Open source <span aria-hidden="true">↗</span></a>}</div></article>;
}

function MessageCard({ message, reduceMotion }: { message: AiMessage; reduceMotion: boolean }) {
  const assistant = message.role === "assistant";
  return <motion.article
    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
    className={`advisor-message ${assistant ? "advisor-message-assistant" : "advisor-message-user"}`}>
    {assistant && <div className="advisor-message-avatar"><Bot size={17} /></div>}
    <div className="advisor-message-content"><div className="advisor-message-meta"><strong>{assistant ? "ASSETIFY Advisor" : "You"}</strong><TrustBadge message={message} /></div><div className="advisor-message-text">{message.contentMarkdown}</div>
      {assistant && message.trustLayer && <div className="advisor-trust-details">{message.trustLayer.boundaryReason && <p><ShieldAlert size={14} /> {message.trustLayer.boundaryReason}</p>}{message.trustLayer.numericalCheckPassed !== undefined && <p><CheckCheck size={14} /> Numerical validation {message.trustLayer.numericalCheckPassed ? "passed" : "not passed"}</p>}{message.trustLayer.guardrails.map((guardrail) => <span key={guardrail}>{guardrail}</span>)}</div>}
      {assistant && message.citations.length > 0 && <div className="advisor-citations"><h3>Sources and dates</h3>{message.citations.map((citation, index) => <CitationCard key={`${citation.documentId ?? "source"}-${citation.chunkId ?? index}`} citation={citation} />)}</div>}
      {assistant && message.trustLayer?.state === "verified" && message.citations.length === 0 && <div className="advisor-no-citations"><AlertCircle size={14} /> No citation records were returned with this answer.</div>}
      {assistant && <div className="advisor-message-actions"><button type="button" disabled aria-label="Mark response helpful; feedback service unavailable" title="Feedback service unavailable"><ThumbsUp size={14} /> Helpful</button><button type="button" disabled aria-label="Report response; feedback service unavailable" title="Feedback service unavailable"><ThumbsDown size={14} /> Needs review</button></div>}
    </div>
  </motion.article>;
}

export function AdvisorChat({ conversations, initialConversation, initialContext = "general", initialContextRefId, adapterMode }: { conversations: AiConversation[]; initialConversation?: AiConversation | null; initialContext?: AiContext; initialContextRefId?: string; adapterMode: "unavailable" | "mock" | "rest" }) {
  const router = useRouter();
  const { language, extra } = useLanguage();
  const adv = extra.advisor;
  const ae = (PAGE_MESSAGES[language] ?? PAGE_MESSAGES.en).advisorExtra;
  const localizedPrompts = ae.prompts ?? prompts;
  const reduceMotion = useReducedMotion() === true;
  const [conversationId, setConversationId] = useState(initialConversation?.id);
  const [context, setContext] = useState<AiContext>(initialConversation?.contextType ?? initialContext);
  const [contextRefId, setContextRefId] = useState(initialConversation?.contextRefId ?? initialContextRefId ?? "");
  const [assetClass, setAssetClass] = useState("");
  const [question, setQuestion] = useState("");
  const [error, setError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const messages = initialConversation?.messages ?? [];
  const isConfigured = adapterMode !== "unavailable";

  function newConversation() {
    setConversationId(undefined); setQuestion(""); setError(""); router.push("/ai/advisor");
  }
  function submit(value = question) {
    const clean = value.trim();
    if (clean.length < 3 || pending) return;
    setQuestion(""); setError("");
    startTransition(async () => {
      const result = await sendAiMessageAction({ conversationId, question: clean, contextType: context, contextRefId: contextRefId.trim() || undefined, assetClass: assetClass || undefined });
      if (!result.ok) { setQuestion(clean); setError(result.message); return; }
      setConversationId(result.conversation.id);
      router.push(`/ai/advisor/${result.conversation.id}`);
      router.refresh();
    });
  }
  function deleteConversation(id: string) {
    setConfirmDeleteId(null);
    startTransition(async () => { const result = await deleteAiConversationAction(id); if (!result.ok) setError(result.message); else { if (conversationId === id) newConversation(); router.refresh(); } });
  }
  const currentTitle = initialConversation?.title ?? "A thoughtful place to ask";

  return <div className="advisor-shell">
    <aside className="advisor-history" aria-label={adv.history}><div className="advisor-history-head"><h2>{adv.history}</h2><button className="advisor-icon-button" onClick={newConversation} aria-label={adv.newConversation}><Plus size={17} /></button></div><button className="advisor-new-button" onClick={newConversation}><Plus size={15} /> {adv.newConversation}</button><div className="advisor-history-list">{conversations.map((conversation) => <div className={`advisor-history-row ${conversation.id === conversationId ? "is-active" : ""}`} key={conversation.id}>{confirmDeleteId === conversation.id ? <div className="advisor-delete-confirm" role="group" aria-label={`Confirm deleting ${conversation.title}`} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", width: "100%", padding: "0.35rem 0.5rem" }}><span style={{ fontSize: "0.875rem" }}>{adv.deleteChat}</span><div style={{ display: "flex", gap: "0.35rem" }}><button type="button" className="advisor-icon-button" onClick={() => setConfirmDeleteId(null)} aria-label={adv.cancel}>{adv.cancel}</button><button type="button" className="advisor-icon-button" onClick={() => deleteConversation(conversation.id)} disabled={pending} aria-label={adv.delete} style={{ color: "var(--status-error, #b84b4b)", fontWeight: 600 }}>{adv.delete}</button></div></div> : <><Link href={`/ai/advisor/${conversation.id}`} onClick={() => { setConversationId(conversation.id); setContext(conversation.contextType); setContextRefId(conversation.contextRefId ?? ""); }}><MessageCircle size={15} /><span>{conversation.title}</span></Link><button className="advisor-icon-button" aria-label={`${adv.delete} ${conversation.title}`} onClick={() => setConfirmDeleteId(conversation.id)}><Trash2 size={14} /></button></>}</div>)}</div><div className="advisor-history-footer"><LockKeyhole size={14} /> {adv.privateNote}</div></aside>
    <section className="advisor-chat-panel" aria-label={adv.title}><header className="advisor-chat-header"><div className="advisor-bot-mark"><Bot size={20} /></div><div><h1>{initialConversation ? currentTitle : adv.title}</h1><p>{adv.subtitle}</p></div><span className={`advisor-connection ${adapterMode === "rest" ? "is-configured" : ""}`}><span />{adapterMode === "rest" ? adv.firstPartyApi : adapterMode === "mock" ? adv.devMock : adv.serviceUnavailable}</span></header>
      {!isConfigured && <div className="advisor-unavailable" role="status"><AlertCircle size={16} /><span>{adv.unavailableNotice}</span></div>}
      {adapterMode === "mock" && <div className="advisor-unavailable" role="status"><AlertCircle size={16} /><span>{adv.mockNotice}</span></div>}
      <div className="advisor-context-bar"><label>{adv.context}<select value={context} onChange={(event) => { setContext(event.target.value as AiContext); if (conversationId) setError("Changing context starts a new conversation."); }}><option value="general">{ae.ctxGeneral}</option><option value="deal_check">{ae.ctxDealCheck}</option><option value="roadmap">{ae.ctxRoadmap}</option><option value="product_check">{ae.ctxProductCheck}</option><option value="knowledge_graph">{ae.ctxKnowledgeGraph}</option></select></label><label>{adv.assetClass}<select value={assetClass} onChange={(event) => setAssetClass(event.target.value)}><option value="">{adv.allAssetClasses}</option>{assetClasses.map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}</select></label><label className="advisor-context-ref">{adv.contextRef} <input value={contextRefId} onChange={(event) => setContextRefId(event.target.value)} maxLength={100} placeholder={adv.contextRefPlaceholder} /></label></div>
      <div className="advisor-messages" aria-live="polite">{messages.length ? <>{messages.map((message) => <MessageCard key={message.id} message={message} reduceMotion={reduceMotion} />)}<div className="advisor-followups"><span>Continue exploring</span><button type="button" disabled={pending} onClick={() => submit("What assumptions or limitations should I keep in mind?")}>What assumptions matter?</button><button type="button" disabled={pending} onClick={() => submit("Which sources and effective dates should I verify?")}>Which dates should I verify?</button></div></> : <div className="advisor-welcome" style={{ position: "relative", overflow: "hidden" }}><TerraformBackdrop variant="advisor" /><div className="advisor-welcome-icon" style={{ position: "relative", zIndex: 1 }}><Sparkles size={21} /></div><h2 style={{ position: "relative", zIndex: 1 }}>{adv.welcomeTitle}</h2><p style={{ position: "relative", zIndex: 1 }}>{adv.welcomeCopy}</p><div className="advisor-prompts" style={{ position: "relative", zIndex: 1 }}><span>{adv.suggested}</span><div>{localizedPrompts.map((prompt) => <button key={prompt} type="button" onClick={() => submit(prompt)} disabled={pending}>{prompt}</button>)}</div></div></div>}{pending && <div className="advisor-pending"><span className="advisor-pulse" /> {adv.checking}</div>}</div>
      {error && <p className="advisor-error" role="alert">{error}</p>}
      <form className="advisor-composer" action={(form) => submit(String(form.get("question") ?? ""))}><label className="sr-only" htmlFor="advisor-question">{adv.title}</label><textarea id="advisor-question" name="question" rows={2} maxLength={4000} placeholder={adv.placeholder} value={question} onChange={(event) => setQuestion(event.target.value)} disabled={pending} /><div className="advisor-composer-bottom"><span>{adv.composerHint}</span><button className="purchase-primary" type="submit" style={{ whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: "0.45rem", flexShrink: 0 }} disabled={pending || question.trim().length < 3}>{pending ? adv.working : <><Send size={15} /> {adv.askButton}</>}</button></div></form>
      <p className="advisor-disclaimer">{adv.disclaimer}</p>
    </section>
    <aside className="advisor-trust-panel" aria-label={adv.trustLayer}><div className="advisor-trust-panel-head"><ShieldCheck size={18} /><h2>{adv.trustLayer}</h2></div><div className="advisor-trust-overview"><span className="advisor-neutral-pill">{initialConversation?.messages.at(-1)?.trustLayer?.state ?? ae.notEvaluated}</span><p>{ae.trustOverview}</p></div><section><h3>{ae.whatIsChecked}</h3><ul>{ae.checkedItems.map((item) => <li key={item}>{item}</li>)}</ul></section><section><h3>{ae.currentLimits}</h3><ul>{ae.limitItems.map((item) => <li key={item}>{item}</li>)}</ul></section><div className="advisor-trust-alert"><ShieldAlert size={16} /><span>{ae.trustAlert}</span></div><div className="advisor-trust-footer"><FileText size={15} /> {ae.trustFooter}</div></aside>
  </div>;
}
