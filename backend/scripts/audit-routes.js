import fs from "node:fs";
import path from "node:path";
import { createApp } from "../src/app.js";

function extractRoutes(stack, prefix = "") {
  const routes = [];
  for (const layer of stack) {
    if (layer.route && layer.route.path) {
      const paths = Array.isArray(layer.route.path) ? layer.route.path : [layer.route.path];
      for (const p of paths) {
        const full = (prefix + p).replace(/\/+/g, "/").replace(/\/$/, "") || "/";
        for (const [m, enabled] of Object.entries(layer.route.methods)) {
          if (enabled) routes.push(`${m.toUpperCase()} ${full}`);
        }
      }
    } else if (layer.name === "router" && layer.handle?.stack) {
      let mount = layer.regexp.source
        .replace("^\\", "")
        .replace("\\/?(?=\\/|$)", "")
        .replace(/\\\//g, "/")
        .replace(/\(\?:\(\[\^\/]\+\?\)\)/g, ":param")
        .replace(/\$$/, "");
      if (mount === "/") mount = "";
      routes.push(...extractRoutes(layer.handle.stack, prefix + mount));
    }
  }
  return routes;
}

const app = createApp();
const liveRoutes = extractRoutes(app._router.stack);
const liveSet = new Set(liveRoutes.map((r) => r.replace(/:[a-zA-Z0-9_]+/g, ":p")));

// Parse spec endpoints from API_SPECIFICATION.md
const specText = fs.readFileSync(path.resolve("API_SPECIFICATION.md"), "utf8");
const specRoutes = [];
for (const line of specText.split(/\r?\n/)) {
  const match = line.match(/^\|\s*`([A-Z/\s]+)`\s*\|\s*`([^`]+)`/);
  if (!match) continue;
  const methods = match[1].split("/").map((s) => s.trim()).filter(Boolean);
  let routePath = match[2].trim().split(" ")[0];
  if (routePath.includes("(`/:id`)")) routePath = routePath.replace("(`/:id`)", "");
  for (const m of methods) {
    if (!["GET", "POST", "PATCH", "PUT", "DELETE"].includes(m)) continue;
    specRoutes.push(`${m} /api/v1${routePath}`);
  }
}

const norm = (r) => r.replace(/:[a-zA-Z0-9_]+/g, ":p").replace(/\/$/, "");
const missing = [];
for (const sr of specRoutes) {
  if (!liveSet.has(norm(sr))) missing.push(sr);
}

console.log(`Live Express routes: ${liveRoutes.length}`);
console.log(`Spec table entries checked: ${specRoutes.length}`);
console.log(`Missing from live server (${missing.length}):`);
for (const m of missing) console.log(`  - ${m}`);
console.log("\n--- DUPLICATE LIVE ROUTES ---");
const counts = new Map();
for (const r of liveRoutes) counts.set(r, (counts.get(r) || 0) + 1);
for (const [r, c] of counts) if (c > 1) console.log(`  (${c}x) ${r}`);
