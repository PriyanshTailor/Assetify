"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { AssetifyLogo } from "@/components/brand/AssetifyLogo";
import { RouteTransition } from "@/components/motion/motion-primitives";
import { LanguagePicker } from "@/features/vernacular/language-picker";

export function PublicSiteShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { t } = useLanguage();

  const links = [
    [t.navigation.about, "/about"],
    [t.navigation.howItWorks, "/how-it-works"],
    [t.navigation.features, "/features"],
    [t.navigation.assetClasses, "/learn/asset-classes"],
    [t.navigation.pricing, "/pricing"],
  ] as const;

  return (
    <div className="public-site">
      <a className="public-skip" href="#main-content">
        Skip to content
      </a>
      <header className="public-header">
        <div className="public-header-inner">
          <Link className="public-brand" href="/" aria-label="ASSETIFY home">
            <AssetifyLogo descriptor={false} size="sm" />
          </Link>
          <nav className="public-nav" aria-label="Main navigation">
            {links.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="public-header-actions">
            <LanguagePicker compact className="public-language-picker" />
            <button
              className="public-theme-button"
              type="button"
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
              onClick={toggleTheme}
            >
              {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <Link className="public-sign-in" href="/login">
              {t.common.signIn}
            </Link>
            <Link className="public-header-cta" href="/register">
              {t.common.explorePlatform} <ArrowUpRight size={15} />
            </Link>
            <button
              className="public-menu-button"
              type="button"
              aria-label={
                open ? "Close navigation menu" : "Open navigation menu"
              }
              aria-expanded={open}
              aria-controls="public-mobile-nav"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {open && (
          <nav
            id="public-mobile-nav"
            className="public-mobile-nav"
            aria-label="Mobile navigation"
          >
            {links.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={pathname === href ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
            <Link href="/contact" onClick={() => setOpen(false)}>
              {t.navigation.contact}
            </Link>
            <Link href="/faq" onClick={() => setOpen(false)}>
              {t.navigation.faq}
            </Link>
            <Link href="/login" onClick={() => setOpen(false)}>
              {t.common.signIn}
            </Link>
            <Link
              className="mobile-register-link"
              href="/register"
              onClick={() => setOpen(false)}
            >
              {t.common.createAccount}
            </Link>
          </nav>
        )}
      </header>
      <main id="main-content">
        <RouteTransition className="public-route-content">
          {children}
        </RouteTransition>
      </main>
      <footer className="public-footer">
        <div className="public-footer-grid">
          <div className="public-footer-brand">
            <Link className="public-brand" href="/">
              <AssetifyLogo descriptor={false} size="sm" />
            </Link>
            <p>{t.home.footerTagline}</p>
            <span className="public-footer-note">{t.home.footerNote}</span>
          </div>
          <div>
            <h2>{t.home.footerExplore}</h2>
            <Link href="/about">{t.navigation.about}</Link>
            <Link href="/how-it-works">{t.navigation.howItWorks}</Link>
            <Link href="/learn/asset-classes">{t.navigation.assetClasses}</Link>
            <Link href="/features">{t.navigation.features}</Link>
          </div>
          <div>
            <h2>{t.home.footerPlatform}</h2>
            <Link href="/learning">{t.navigation.learn}</Link>
            <Link href="/pricing">{t.navigation.pricing}</Link>
            <Link href="/faq">{t.navigation.faq}</Link>
            <Link href="/contact">{t.navigation.contact}</Link>
          </div>
          <div>
            <h2>{t.home.footerInfo}</h2>
            <Link href="/privacy">{t.navigation.privacy}</Link>
            <Link href="/terms">{t.navigation.terms}</Link>
            <Link href="/educational-disclaimer">{t.navigation.disclaimer}</Link>
          </div>
        </div>
        <div className="public-footer-bottom">
          <span>© {new Date().getFullYear()} {t.common.brand}</span>
          <span>{t.common.tagline}</span>
        </div>
      </footer>
    </div>
  );
}
