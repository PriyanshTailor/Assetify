"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BookOpen, Globe2, Moon, ShieldCheck, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { AssetifyLogo } from "@/components/brand/AssetifyLogo";
import { RouteTransition } from "@/components/motion/motion-primitives";
import { TerraformBackdrop } from "@/components/visuals/terraform-backdrop";
import { LanguagePicker } from "@/features/vernacular/language-picker";

export function AuthSiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { t, extra } = useLanguage();
  const isSplitLayout = pathname === "/register";

  return (
    <main className="auth-site">
      <TerraformBackdrop variant="auth" />
      <header className="auth-site-header">
        <Link href="/" className="public-brand" aria-label="ASSETIFY home">
          <AssetifyLogo descriptor={false} size="sm" />
        </Link>
        <div className="auth-header-controls">
          <LanguagePicker compact className="public-language-picker" />
          <button
            className="public-theme-button"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
          >
            {theme === "light" ? <Moon size={17} /> : <Sun size={17} />}
          </button>
        </div>
      </header>
      <div
        className={`auth-site-grid${isSplitLayout ? " is-split" : " is-centered"}`}
      >
        {isSplitLayout && (
          <section className="auth-editorial">
            <span className="auth-editorial-kicker">{t.home.eyebrow}</span>
            <h2>
              Understand more.
              <br />
              <em>Choose with care.</em>
            </h2>
            <p>{t.home.heroCopy}</p>
            <div className="auth-trust-pills">
              <span>
                <BookOpen size={15} aria-hidden="true" />{" "}
                {t.common.educationFirst}
              </span>
              <span>
                <ShieldCheck size={15} aria-hidden="true" /> {extra.auth.zeroRisk}
              </span>
              <span>
                <Globe2 size={15} aria-hidden="true" /> {extra.auth.sixLanguages}
              </span>
            </div>
          </section>
        )}
        <div className="auth-site-main">
          <RouteTransition className="auth-route-content">
            {children}
          </RouteTransition>
        </div>
      </div>
      <footer className="auth-site-footer">
        <span>
          © {t.common.brand} · {t.common.tagline}
        </span>
        <Link href="/educational-disclaimer">{t.navigation.disclaimer}</Link>
      </footer>
    </main>
  );
}
