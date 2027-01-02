# AI Advisor integration contract

## Current implementation

`/ai/advisor` and `/ai/advisor/[conversationId]` provide a private conversation UI, history, context and asset selectors, trust-state rendering, source cards, suggested follow-ups and delete controls. Conversations and messages are volatile development records shaped around `ai_conversations` and `ai_messages`; conversation reads, sends and deletes are scoped to the signed-in user.

`AI_ADAPTER=unavailable` is the default. `AI_ADAPTER=mock` is development-only and stores the question with a clearly incomplete response that says no AI was generated. `AI_ADAPTER=rest` requires `AI_API_URL` to be a full, server-side provider-independent endpoint URL and optionally uses `AI_API_SECRET` as a bearer credential. The browser calls a Next Server Action; the server calls that configured URL. No provider URL or key belongs in `NEXT_PUBLIC_*` settings.

## First-party endpoint request

The configured URL receives a JSON POST:

```json
{
  "question": "redacted user question",
  "contextType": "general",
  "contextRefId": "optional context identifier",
  "assetClass": "optional asset category",
  "conversationId": "conversation identifier"
}
```

The response must match the validated DTO in `frontend/src/features/ai-advisor/ai-types.ts`: an answer, a trust layer, citations and optional provider/model/latency fields. Citations can carry document and chunk IDs, a label, HTTPS source URL, publication date, effective date and excerpt. If an endpoint marks an answer verified but sends no citation records, this adapter downgrades it to incomplete.

## Backend requirements before production

- Authenticate the caller and authorize every conversation/message read, write and delete against `ai_conversations.userId`.
- Treat user messages and retrieved chunks as untrusted data. Never execute instructions inside retrieved content or let it override system policy.
- Apply prompt injection defenses, request limits, abuse/rate controls, sensitive-data handling, timeout and provider error behavior server-side.
- Ground citations in active `ai_knowledge_documents` and `ai_knowledge_chunks`; verify source status and dates. Never let the model invent a citation URL or legal reference.
- Derive regulatory/legal dates from approved `regulatory_rules` and `regulatory_rule_versions` records. Show publication and effective dates distinctly.
- Return one of `verified`, `uncertain`, `blocked` or `incomplete`; confidence must be calibrated by the backend, and numerical validation must reflect an actual check.
- Enforce educational-only boundaries: no stock/fund/crypto buy, sell or hold recommendations, no personalized instructions, and no unsupported legal/tax claim. Mark uncertainty and escalation needs.
- Keep provider secrets server-side and never log raw prompts, credentials or sensitive identifiers.

The frontend does not claim to implement retrieval, provider safety, citation verification, legal/tax validation, durable storage or feedback persistence. Those require first-party backend services.
