"use client";

import { useEffect, useState } from "react";
import { CloudOff, Download, HardDrive, RefreshCw, ShieldCheck } from "lucide-react";
import { LocalisedNavigation } from "./language-nav";

export function PwaRegistration() {
  const [state, setState] = useState("Checking offline shell support…");
  useEffect(() => {
    if (!("serviceWorker" in navigator)) { Promise.resolve().then(() => setState("This browser does not support service workers.")); return; }
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).then(() => setState("Public app shell can open offline. Learning packs are not cached.")).catch(() => setState("Offline shell registration failed in this browser."));
  }, []);
  return <span className="offline-register-state" role="status">{state}</span>;
}

export function OfflineExperience() {
  const [online, setOnline] = useState(true);
  const [storage, setStorage] = useState<string>("Checking device storage…");
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update(); window.addEventListener("online", update); window.addEventListener("offline", update);
    if (navigator.storage?.estimate) navigator.storage.estimate().then((value) => setStorage(`${((value.usage ?? 0) / 1024 / 1024).toFixed(1)} MB used by this site · ${((value.quota ?? 0) / 1024 / 1024).toFixed(0)} MB browser quota (approximate)`)).catch(() => setStorage("Storage estimate is unavailable in this browser."));
    else Promise.resolve().then(() => setStorage("Storage estimate is unavailable in this browser."));
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  return <div className="vernacular-page"><header className="vernacular-hero"><p className="dash-eyebrow">ACCESSIBLE LEARNING</p><h1>Language, voice & offline learning</h1><p>Choose your display language, use voice input when your browser supports it, and review offline learning readiness.</p></header><LocalisedNavigation /><section className="offline-status-card"><div className={`offline-online-dot${online ? " is-online" : ""}`} /><div><p className="dash-eyebrow">CONNECTION</p><h2>{online ? "You’re online" : "You’re offline"}</h2><p>{online ? "The first-party download and sync services are not configured." : "Your public app shell may still load. No private or lesson data is stored by this shell cache."}</p></div></section><div className="offline-grid"><section className="offline-panel"><div className="offline-panel-icon"><Download size={19} /></div><h2>Offline lesson packs</h2><p>Downloadable lessons require a published, language-specific pack manifest and a protected account download service.</p><button className="ui-button ui-button-secondary" type="button" disabled aria-disabled="true">Download packs unavailable</button><small>No learning content has been downloaded.</small></section><section className="offline-panel"><div className="offline-panel-icon"><RefreshCw size={19} /></div><h2>Progress sync</h2><p>Progress queue, retry and conflict resolution require server-validated operations with idempotency and optimistic concurrency.</p><div className="offline-sync-state"><CloudOff size={16} /> Sync service not connected</div><small>No offline progress is queued or synchronised.</small></section><section className="offline-panel"><div className="offline-panel-icon"><HardDrive size={19} /></div><h2>Storage</h2><p>{storage}</p><small>The estimate is provided by the browser and does not identify which files belong to ASSETIFY.</small></section></div><section className="offline-safety"><ShieldCheck size={18} /><p>The service worker caches only the public shell. It excludes API requests, account routes, private vault documents, and AI routes. It does not cache authentication tokens.</p></section></div>;
}
