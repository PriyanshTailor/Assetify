"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BookOpen, Calculator, CircleAlert, Focus, GitBranch, Minus, Plus, Search, ShieldCheck } from "lucide-react";
import { graphAssetClasses, graphNodeTypes, type GraphAssetClass, type GraphNodeType, type KnowledgeGraphNode } from "./knowledge-graph-types";

const typeLabels: Record<GraphNodeType, string> = { core: "Core concept", asset: "Asset class", tax_rule: "Tax rule", calculator: "Calculator" };
const assetLabels: Record<GraphAssetClass, string> = { real_estate: "Real estate", automobiles: "Automobiles", gold: "Gold", luxury_goods: "Luxury goods", stocks: "Stocks", mutual_funds: "Mutual funds", cryptocurrency: "Cryptocurrency" };
type Point = { x: number; y: number };

function layoutNodes(nodes: KnowledgeGraphNode[]) {
  const sorted = [...nodes].sort((a, b) => a.code.localeCompare(b.code));
  if (sorted.length === 0) return new Map<string, Point>();
  const centerNode = sorted.find((node) => node.nodeType === "core") ?? sorted[0];
  const around = sorted.filter((node) => node.code !== centerNode.code);
  const points = new Map<string, Point>([[centerNode.code, { x: 400, y: 255 }]]);
  const radius = around.length > 9 ? 204 : 185;
  around.forEach((node, index) => {
    const angle = (Math.PI * 2 * index) / Math.max(around.length, 1) - Math.PI / 2;
    points.set(node.code, { x: 400 + Math.cos(angle) * radius, y: 255 + Math.sin(angle) * radius });
  });
  return points;
}

function lines(text: string, max = 17) {
  const words = text.split(/\s+/); const result: string[] = []; let current = "";
  for (const word of words) { const next = current ? `${current} ${word}` : word; if (next.length > max && current) { result.push(current); current = word; } else current = next; if (result.length === 1) break; }
  if (current && result.length < 2) result.push(current);
  if (result.length === 2 && words.join(" ").length > result.join(" ").length) result[1] = `${result[1].slice(0, max - 1)}…`;
  return result;
}

function GraphNode({ node, point, selected, related, onSelect }: { node: KnowledgeGraphNode; point: Point; selected: boolean; related: boolean; onSelect: () => void }) {
  const labelLines = lines(node.label);
  const radius = node.nodeType === "core" ? 47 : 39;
  return <g className={`kg-node kg-node-${node.nodeType} ${selected ? "is-selected" : ""} ${related ? "is-related" : ""}`} transform={`translate(${point.x},${point.y})`} role="button" tabIndex={0} aria-label={`${node.label}, ${typeLabels[node.nodeType]}${node.assetClass ? `, ${assetLabels[node.assetClass]}` : ""}`} aria-pressed={selected} onClick={onSelect} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect(); } }}>
    <circle r={radius} /><text className="kg-node-type" y={-11}>{node.nodeType === "calculator" ? "TOOL" : node.nodeType === "tax_rule" ? "RULE" : node.nodeType === "asset" ? "ASSET" : "CONCEPT"}</text>{labelLines.map((line, index) => <text className="kg-node-label" key={index} y={6 + index * 13}>{line}</text>)}
  </g>;
}

export function KnowledgeGraphView({ nodes }: { nodes: KnowledgeGraphNode[] }) {
  const [search, setSearch] = useState(""); const [assetFilter, setAssetFilter] = useState<GraphAssetClass | "all">("all"); const [typeFilter, setTypeFilter] = useState<GraphNodeType | "all">("all");
  const [selectedCode, setSelectedCode] = useState(nodes[0]?.code ?? ""); const [zoom, setZoom] = useState(1); const [pan, setPan] = useState({ x: 0, y: 0 });
  const pointer = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const filtered = useMemo(() => nodes.filter((node) => (!search || `${node.label} ${node.code} ${node.summary}`.toLowerCase().includes(search.toLowerCase())) && (assetFilter === "all" || node.assetClass === assetFilter) && (typeFilter === "all" || node.nodeType === typeFilter)), [nodes, search, assetFilter, typeFilter]);
  const positions = useMemo(() => layoutNodes(filtered), [filtered]);
  const visibleCodes = useMemo(() => new Set(filtered.map((node) => node.code)), [filtered]);
  const selected = filtered.find((node) => node.code === selectedCode) ?? filtered[0];
  const relationCodes = new Set(selected?.edges.map((edge) => edge.targetNodeCode) ?? []);
  const edges = filtered.flatMap((node) => node.edges.flatMap((edge) => {
    const from = positions.get(node.code); const to = positions.get(edge.targetNodeCode);
    return from && to ? [{ from, to, label: edge.label ?? edge.relationType, source: node.code, target: edge.targetNodeCode }] : [];
  }));
  const hiddenTargets = selected?.edges.filter((edge) => !nodes.some((node) => node.code === edge.targetNodeCode)).length ?? 0;
  const selectRelated = (code: string) => { if (!visibleCodes.has(code)) { setSearch(""); setAssetFilter("all"); setTypeFilter("all"); } setSelectedCode(code); };

  return <div className="kg-layout"><section className="kg-explorer"><header className="kg-explorer-head"><div><h1>Asset Knowledge Graph</h1><p>Explore stored relationships between concepts, assets, tools and rules.</p></div><span className="kg-data-count"><GitBranch size={14} /> {nodes.length} authorised nodes</span></header>
    <div className="kg-controls"><label className="kg-search"><Search size={16} /><span className="sr-only">Search graph nodes</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search concepts, tools, rules…" /></label><label>Asset class<select value={assetFilter} onChange={(event) => setAssetFilter(event.target.value as GraphAssetClass | "all")}><option value="all">All assets</option>{graphAssetClasses.map((asset) => <option key={asset} value={asset}>{assetLabels[asset]}</option>)}</select></label><label>Node type<select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as GraphNodeType | "all")}><option value="all">All types</option>{graphNodeTypes.map((type) => <option key={type} value={type}>{typeLabels[type]}</option>)}</select></label></div>
    <div className="kg-workspace"><div className="kg-canvas-wrap"><div className="kg-canvas-toolbar"><span>Select a node to inspect its stored relationships</span><div><button type="button" aria-label="Zoom out" onClick={() => setZoom((value) => Math.max(.65, value - .1))}><Minus size={15} /></button><span>{Math.round(zoom * 100)}%</span><button type="button" aria-label="Zoom in" onClick={() => setZoom((value) => Math.min(1.5, value + .1))}><Plus size={15} /></button><button type="button" aria-label="Reset graph view" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}><Focus size={15} /></button></div></div>
      {filtered.length ? <svg className="kg-svg" viewBox="0 0 800 510" role="group" aria-label="Interactive graph canvas" onPointerDown={(event) => { if (event.target === event.currentTarget) { pointer.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y }; event.currentTarget.setPointerCapture(event.pointerId); } }} onPointerMove={(event) => { if (pointer.current) setPan({ x: pointer.current.panX + (event.clientX - pointer.current.x) * 510 / Math.max(event.currentTarget.clientWidth, 1), y: pointer.current.panY + (event.clientY - pointer.current.y) * 510 / Math.max(event.currentTarget.clientHeight, 1) }); }} onPointerUp={() => { pointer.current = null; }} onPointerCancel={() => { pointer.current = null; }}>
        <g transform={`translate(${pan.x},${pan.y}) translate(400 255) scale(${zoom}) translate(-400 -255)`}>{edges.map((edge, index) => { const active = selected && (edge.source === selected.code || edge.target === selected.code); const middleX = (edge.from.x + edge.to.x) / 2; const middleY = (edge.from.y + edge.to.y) / 2; return <g className={`kg-edge ${active ? "is-active" : ""}`} key={`${edge.source}-${edge.target}-${index}`} aria-hidden="true"><line x1={edge.from.x} y1={edge.from.y} x2={edge.to.x} y2={edge.to.y} /><text x={middleX} y={middleY - 4}>{edge.label}</text></g>; })}{filtered.map((node) => { const point = positions.get(node.code); if (!point) return null; return <GraphNode key={node.code} node={node} point={point} selected={selected?.code === node.code} related={relationCodes.has(node.code)} onSelect={() => setSelectedCode(node.code)} />; })}</g>
      </svg> : <div className="kg-filter-empty"><CircleAlert size={20} /><span>No authorised nodes match these filters.</span></div>}
      <div className="kg-pan-controls" aria-label="Pan graph"><button type="button" aria-label="Pan up" onClick={() => setPan((value) => ({ ...value, y: value.y - 35 }))}><ArrowUp size={14} /></button><div><button type="button" aria-label="Pan left" onClick={() => setPan((value) => ({ ...value, x: value.x - 35 }))}><ArrowLeft size={14} /></button><button type="button" aria-label="Pan right" onClick={() => setPan((value) => ({ ...value, x: value.x + 35 }))}><ArrowRight size={14} /></button></div><button type="button" aria-label="Pan down" onClick={() => setPan((value) => ({ ...value, y: value.y + 35 }))}><ArrowDown size={14} /></button></div>
      </div><aside className="kg-node-detail" aria-label="Selected node details">{selected ? <><div className={`kg-detail-mark kg-detail-${selected.nodeType}`}>{selected.nodeType === "calculator" ? <Calculator size={18} /> : selected.nodeType === "asset" ? <GitBranch size={18} /> : selected.nodeType === "tax_rule" ? <ShieldCheck size={18} /> : <BookOpen size={18} />}</div><span className="kg-detail-type">{typeLabels[selected.nodeType]}{selected.assetClass ? ` · ${assetLabels[selected.assetClass]}` : ""}</span><h2>{selected.label}</h2><p>{selected.summary || "No description has been published for this node."}</p>{selected.verifiedDate && <span className="kg-verified-date"><ShieldCheck size={13} /> Content verified {selected.verifiedDate}</span>}
        {selected.linkedToolSlug && <Link className="kg-resource-link" href={`/tools/${selected.linkedToolSlug}`}><Calculator size={15} /> Open linked calculator <ArrowRight size={14} /></Link>}
        {selected.linkedCourseSlug && <Link className="kg-resource-link" href={`/learn/courses/${selected.linkedCourseSlug}`}><BookOpen size={15} /> Open linked course <ArrowRight size={14} /></Link>}
        {selected.linkedCourseId && !selected.linkedCourseSlug && <Link className="kg-resource-link" href={`/learn/search?q=${encodeURIComponent(selected.label)}`}><BookOpen size={15} /> Search learning catalogue <ArrowRight size={14} /></Link>}
        <section className="kg-related"><h3>Stored relationships <span>{selected.edges.length}</span></h3>{selected.edges.length ? <ul>{selected.edges.map((edge, index) => { const target = nodes.find((node) => node.code === edge.targetNodeCode); return <li key={`${edge.targetNodeCode}-${index}`}>{target ? <button type="button" onClick={() => selectRelated(target.code)}><span>{edge.label ?? edge.relationType}</span><strong>{target.label}</strong></button> : <div className="kg-missing-edge"><span>{edge.label ?? edge.relationType}</span><strong>Related node unavailable</strong><small>Reference: {edge.targetNodeCode}</small></div>}</li>; })}</ul> : <p>No edges are recorded for this node.</p>}{hiddenTargets > 0 && <p className="kg-limitation">{hiddenTargets} edge target(s) are absent from the authorised response.</p>}</section>
        {selected.nodeType === "tax_rule" && <div className="kg-regulatory-note"><ShieldCheck size={14} /> Regulatory references require a published rule and version from the first-party service.</div>}
      </> : <div className="kg-detail-empty"><GitBranch size={21} /><h2>Select a node</h2><p>Choose a graph node or use the keyboard list below to inspect its relationships.</p></div>}</aside></div>
    <section className="kg-accessible-list"><h2>Browse nodes with keyboard</h2><p>This list provides the same selection and relationship details without using the visual graph.</p>{filtered.length ? <ul>{filtered.map((node) => <li key={node.code}><button type="button" aria-pressed={selected?.code === node.code} onClick={() => setSelectedCode(node.code)}><span>{node.label}</span><small>{typeLabels[node.nodeType]}{node.assetClass ? ` · ${assetLabels[node.assetClass]}` : ""}</small></button></li>)}</ul> : <p>No nodes match the current filters.</p>}</section>
  </section></div>;
}
