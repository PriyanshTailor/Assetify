"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { getContextualTabGroup } from "@/config/navigation";
import { useLanguage } from "@/components/providers/language-provider";
import { tabIndicatorTransition } from "@/lib/motion";

export function ContextualTabs() {
  const pathname = usePathname();
  const { extra } = useLanguage();
  const reduceMotion = useReducedMotion() === true;
  const activeRef = useRef<HTMLAnchorElement | null>(null);
  const group = getContextualTabGroup(pathname);

  const activeHref = group
    ? group.tabs
        .filter(
          (tab) => pathname === tab.href || pathname.startsWith(`${tab.href}/`),
        )
        .sort((a, b) => b.href.length - a.href.length)[0]?.href
    : undefined;

  useEffect(() => {
    if (!activeRef.current || typeof activeRef.current.scrollIntoView !== "function") {
      return;
    }
    activeRef.current.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "nearest",
      inline: "nearest",
    });
  }, [activeHref, reduceMotion]);

  if (!group) return null;

  return (
    <nav className="context-tabs" aria-label={group.label}>
      <div className="context-tabs-track">
        {group.tabs.map((tab) => {
          const active = activeHref === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              ref={active ? activeRef : undefined}
              className={`context-tab tf-glide-tab${active ? " is-active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              {active && (
                <motion.span
                  aria-hidden="true"
                  className="tf-tab-pill-bg"
                  layoutId={`assetify-tab-pill-${group.id}`}
                  transition={
                    reduceMotion ? { duration: 0 } : tabIndicatorTransition
                  }
                />
              )}
              <span className="tf-tab-label">{extra.tabs[tab.href] ?? tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
