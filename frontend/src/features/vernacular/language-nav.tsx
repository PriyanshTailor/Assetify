"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getLanguageLabel, type LanguageCode } from "./language-picker";

const navItems = [["dashboard", "/dashboard"], ["learn", "/learn/courses"], ["sandbox", "/sandbox"], ["insights", "/insights"], ["community", "/community"], ["settings", "/account/settings"]] as const;
export function LocalisedNavigation() {
  const [language, setLanguage] = useState<LanguageCode>("en");
  useEffect(() => {
    const read = () => { const code = window.localStorage.getItem("assetify-language"); if (["en", "hi", "gu", "mr", "ta", "kn"].includes(code ?? "")) setLanguage(code as LanguageCode); };
    read(); window.addEventListener("assetify-language-change", read); return () => window.removeEventListener("assetify-language-change", read);
  }, []);
  return <nav className="vernacular-nav" aria-label="Quick navigation">{navItems.map(([key, href]) => <Link href={href} key={href}>{getLanguageLabel(language, key)}</Link>)}</nav>;
}
