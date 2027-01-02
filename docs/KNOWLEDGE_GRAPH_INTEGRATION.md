# Knowledge Graph integration

## Current state

The authenticated route is `/knowledge-graph`. Its responsive SVG explorer supports node selection, stored-edge highlighting, search, asset/node filters, zoom, drag and button pan, plus a keyboard-accessible node list. It does not hardcode example graph nodes or edges. With no configured data service, the route shows an unavailable/empty state.

The server-only adapter accepts a full `KNOWLEDGE_GRAPH_API_URL` endpoint URL and validates its response against `frontend/src/features/knowledge-graph/knowledge-graph-types.ts`. It maps node fields to `knowledge_graph_nodes`. `linkedCourseSlug` is an optional response enrichment resolved from the linked published course; it is not a stored `knowledge_graph_nodes` field. Calculator links use the stored `linkedToolSlug`.

## Source and authorization contract

The service must return only published and learner-authorized graph nodes. The current repository has no graph endpoint, MongoDB runtime, or graph node seed data. The frontend does not infer edges from `concepts.relatedConceptCodes`, node names, tax rule codes, or visual layout. It renders only each returned node's stored `edges`; missing targets are surfaced as unavailable references.

The backend must check access for the authenticated learner, filter inactive/private content, resolve linked courses only to published `courses`, and resolve calculator links only to active `financial_tool_definitions`. It must validate regulatory references against `regulatory_rules` and approved `regulatory_rule_versions`, returning only current learner-visible material. The graph schema has no publication or visibility field, so authorization/published filtering must happen in the first-party service.

All labels and summaries render as escaped text. Tool slugs are restricted to safe URL path characters and navigation stays within app routes. No script, HTML, inline URL or arbitrary attributes from graph data are executed. If an edge target is absent from the authorized response, it is not drawn or navigated to.

No relationships are proposed here. `concepts`, `asset_classes`, `regulatory_rules` and `financial_tool_definitions` remain supporting collections; the graph edge source of truth is `knowledge_graph_nodes.edges`.
