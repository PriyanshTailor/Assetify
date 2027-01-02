"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Bell,
  Bot,
  ChevronDown,
  ChevronRight,
  Command,
  LogOut,
  Menu,
  Monitor,
  Moon,
  Palette,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Globe,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useTheme } from "@/components/providers/theme-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { PAGE_MESSAGES } from "@/lib/i18n/page-messages";
import { SUITE_MESSAGES } from "@/lib/i18n/suite-messages";
import { AssetifyLogo } from "@/components/brand/AssetifyLogo";
import { RouteTransition } from "@/components/motion/motion-primitives";
import { ContextualTabs } from "@/components/layout/contextual-tabs";
import { LanguagePicker } from "@/features/vernacular/language-picker";
import {
  AI_ADVISOR_NAV,
  PRIMARY_NAV,
  SEARCHABLE_DESTINATIONS,
  getActivePrimaryId,
  getBreadcrumbs,
  type NavRole,
  type PrimaryNavEntry,
} from "@/config/navigation";
import {
  fadeVariants,
  motionTransition,
  navigationDrawerVariants,
} from "@/lib/motion";

export type ShellUser = {
  name: string;
  email: string;
  role: NavRole;
  initials?: string;
};

function ProfileMenu({ user }: { user: ShellUser }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() === true;
  const { themeMode, setThemeMode } = useTheme();
  const { t } = useLanguage();
  const isStaff = user.role === "admin" || user.role === "content_editor";

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const close = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const initials =
    user.initials ??
    user.name
      .split(/\s+/)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

  return (
    <div className="profile-wrap" ref={ref}>
      <button
        className="profile-trigger"
        aria-label={`Profile menu for ${user.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        <span className="avatar" aria-hidden="true">
          {initials}
        </span>
        <span className="profile-copy">
          <strong>{user.name}</strong>
          <small>{user.role.replace("_", " ")}</small>
        </span>
        <ChevronDown size={15} aria-hidden="true" />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            ref={menuRef}
            className="profile-menu"
            initial={reduceMotion ? false : { opacity: 0, y: 5, scale: 0.985 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 3, scale: 0.99 }}
            style={{ transformOrigin: "top right" }}
            role="menu"
            aria-label="Profile menu"
            transition={reduceMotion ? { duration: 0 } : motionTransition.fast}
            onKeyDown={(event) => {
              if (
                !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key) ||
                !menuRef.current
              )
                return;
              const items = [
                ...menuRef.current.querySelectorAll<HTMLElement>(
                  "[role='menuitem']",
                ),
              ];
              const current = items.indexOf(
                document.activeElement as HTMLElement,
              );
              let next = current;
              if (event.key === "Home") next = 0;
              else if (event.key === "End") next = items.length - 1;
              else if (event.key === "ArrowDown")
                next = (current + 1) % items.length;
              else next = (current - 1 + items.length) % items.length;
              event.preventDefault();
              items[next]?.focus();
            }}
          >
            <div className="menu-identity">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
              <small className="profile-role-pill">{user.role.replace("_", " ")}</small>
            </div>
            <div className="profile-menu-group">
              <Link
                role="menuitem"
                href="/account/settings"
                onClick={() => setOpen(false)}
              >
                <Settings size={16} />
                {t.profile.accountSettings}
              </Link>
              <Link
                role="menuitem"
                href="/account/settings#appearance"
                onClick={() => setOpen(false)}
              >
                <Palette size={16} />
                {t.navigation.appearance}
              </Link>
              <Link
                role="menuitem"
                href="/language"
                onClick={() => setOpen(false)}
              >
                <Globe size={16} />
                {t.navigation.language}
              </Link>
              <Link
                role="menuitem"
                href="/account/security"
                onClick={() => setOpen(false)}
              >
                <ShieldCheck size={16} />
                {t.profile.privacySecurity}
              </Link>
              {isStaff && (
                <Link
                  role="menuitem"
                  href="/staff"
                  onClick={() => setOpen(false)}
                >
                  <ShieldCheck size={16} />
                  {t.navigation.staffConsole}
                </Link>
              )}
            </div>
            <div className="profile-theme-section" aria-label="Theme preference">
              <span className="profile-theme-label">{t.profile.theme}</span>
              <div className="profile-theme-segmented" role="group" aria-label="Select theme">
                {(
                  [
                    { mode: "light", label: t.profile.light, icon: Sun },
                    { mode: "dark", label: t.profile.dark, icon: Moon },
                    { mode: "system", label: t.profile.system, icon: Monitor },
                  ] as const
                ).map(({ mode, label, icon: ModeIcon }) => (
                  <button
                    key={mode}
                    type="button"
                    aria-label={`${label} theme`}
                    aria-pressed={themeMode === mode}
                    className={themeMode === mode ? "is-active" : ""}
                    onClick={() => setThemeMode(mode)}
                  >
                    <ModeIcon size={14} aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="profile-menu-group profile-menu-danger">
              <Link role="menuitem" href="/logout" onClick={() => setOpen(false)}>
                <LogOut size={16} />
                {t.common.signOut}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ThemeButton() {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      className="icon-button"
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={dark}
      title={dark ? "Light theme" : "Dark theme"}
      onClick={toggleTheme}
      type="button"
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

function NotificationButton() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion() === true;

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div className="notification-wrap" ref={wrapRef}>
      <button
        className="icon-button notification-button"
        aria-label="Notifications"
        aria-expanded={open}
        aria-controls="notification-panel"
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        <Bell size={18} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="notification-panel"
            initial={reduceMotion ? false : { opacity: 0, y: 5, scale: 0.985 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 3, scale: 0.99 }}
            id="notification-panel"
            role="status"
            transition={reduceMotion ? { duration: 0 } : motionTransition.fast}
          >
            <div className="popover-heading">
              <strong>Notifications</strong>
              <button
                className="text-button"
                onClick={() => setOpen(false)}
                type="button"
              >
                Close
              </button>
            </div>
            <div className="notification-empty">
              <span className="notification-icon">
                <Bell size={18} />
              </span>
              <strong>Notifications unavailable</strong>
              <p>Your notification feed is not connected yet.</p>
              <Link
                href="/notifications"
                className="text-button"
                onClick={() => setOpen(false)}
              >
                Open notifications page
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CommandSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion() === true;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = SEARCHABLE_DESTINATIONS;
    if (!q) return list.slice(0, 8);
    return list
      .filter((item) =>
        `${item.label} ${item.group} ${item.description ?? ""}`
          .toLowerCase()
          .includes(q),
      )
      .slice(0, 8);
  }, [query]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="topnav-search-trigger"
        aria-label="Search ASSETIFY"
        onClick={() => setOpen(true)}
      >
        <Search size={16} aria-hidden="true" />
        <span>Search…</span>
        <kbd>
          <Command size={10} aria-hidden="true" />K
        </kbd>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="topnav-search-backdrop"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0 }}
            transition={reduceMotion ? { duration: 0 } : motionTransition.fast}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setOpen(false);
            }}
          >
            <motion.div
              className="topnav-search-modal"
              role="dialog"
              aria-modal="true"
              aria-label="Search destinations"
              initial={reduceMotion ? false : { opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -6, scale: 0.98 }}
              transition={reduceMotion ? { duration: 0 } : motionTransition.fast}
            >
              <div className="topnav-search-input-row">
                <Search size={17} aria-hidden="true" />
                <input
                  ref={inputRef}
                  aria-label="Search destinations"
                  placeholder="Search courses, calculators, sandbox, tools…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
                {query && (
                  <button
                    type="button"
                    className="text-button"
                    aria-label="Clear search query"
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Close search"
                  onClick={() => setOpen(false)}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
              <div
                className="topnav-search-list"
                role="group"
                aria-label="Search suggestions"
              >
                {results.length ? (
                  results.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="topnav-search-result"
                        onClick={() => {
                          setOpen(false);
                          setQuery("");
                        }}
                      >
                        <Icon size={16} aria-hidden="true" />
                        <span>{item.label}</span>
                        <small>{item.group}</small>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </Link>
                    );
                  })
                ) : (
                  <p className="search-empty">
                    No matching pages. Try a course, calculator, or insight.
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function NavDropdownItem({
  entry,
  active,
  open,
  onToggle,
  onClose,
  pathname,
}: {
  entry: PrimaryNavEntry;
  active: boolean;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  pathname: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const { language } = useLanguage();
  const dd = (SUITE_MESSAGES[language] ?? SUITE_MESSAGES.en).dropdown;
  const reduceMotion = useReducedMotion() === true;
  const Icon = entry.icon;
  const isWide = (entry.children?.length ?? 0) > 5;

  useEffect(() => {
    if (!open) return;
    const onOutside = (event: MouseEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) onClose();
    };
    const onEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open, onClose]);

  if (!entry.children?.length) {
    return (
      <Link
        href={entry.href}
        className={`topnav-link${active ? " is-active" : ""}`}
        aria-current={active ? "page" : undefined}
      >
        <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
        <span>{entry.label}</span>
      </Link>
    );
  }

  return (
    <div className="topnav-item-wrap" ref={wrapRef}>
      <div className={`topnav-split${active ? " is-active" : ""}`}>
        <Link
          href={entry.href}
          className={`topnav-link topnav-split-link${active ? " is-active" : ""}`}
          aria-current={active ? "page" : undefined}
          onClick={onClose}
        >
          <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
          <span>{entry.label}</span>
        </Link>
        <button
          type="button"
          className={`topnav-split-toggle${active ? " is-active" : ""}`}
          aria-label={`Toggle ${entry.label} menu`}
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={onToggle}
        >
          <ChevronDown size={14} className="topnav-chevron" aria-hidden="true" />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            className={`topnav-dropdown${isWide ? " is-wide" : ""}`}
            role="menu"
            aria-label={`${entry.label} menu`}
            style={{ transformOrigin: "top left" }}
            initial={reduceMotion ? false : { opacity: 0, y: 6, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 4, scale: 0.99 }}
            transition={reduceMotion ? { duration: 0 } : motionTransition.fast}
          >
            <div className="topnav-dropdown-grid">
              {entry.children.map((child) => {
                const ChildIcon = child.icon;
                const childActive =
                  pathname === child.href ||
                  (child.href !== "/learn" &&
                    child.href !== "/tools" &&
                    child.href !== "/sandbox" &&
                    child.href !== "/community" &&
                    pathname.startsWith(`${child.href}/`));
                return (
                  <Link
                    key={child.href}
                    href={child.href}
                    role="menuitem"
                    className={`topnav-dropdown-link${childActive ? " is-active" : ""}`}
                    aria-current={childActive ? "page" : undefined}
                    onClick={onClose}
                  >
                    <span className="topnav-dropdown-icon" aria-hidden="true">
                      <ChildIcon size={16} strokeWidth={1.8} />
                    </span>
                    <span className="topnav-dropdown-copy">
                      <strong>{dd[child.href]?.label ?? child.label}</strong>
                      {(dd[child.href]?.desc ?? child.description) && (
                        <small>{dd[child.href]?.desc ?? child.description}</small>
                      )}
                    </span>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AuthenticatedShell({
  user,
  children,
}: {
  user: ShellUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { language, t, extra } = useLanguage();
  const insightsCrumb = (PAGE_MESSAGES[language] ?? PAGE_MESSAGES.en).insightsPages.insightsBreadcrumb;
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerTrigger = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion() === true;

  const activePrimaryId = getActivePrimaryId(pathname);
  const breadcrumbs = getBreadcrumbs(pathname);
  const isStaff = user.role === "admin" || user.role === "content_editor";

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    requestAnimationFrame(() => drawerTrigger.current?.focus());
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    drawerRef.current?.querySelector<HTMLElement>("button, a")?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDrawer();
    };
    document.addEventListener("keydown", closeOnEscape);
    const priorOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = priorOverflow;
    };
  }, [drawerOpen, closeDrawer]);

  const AiIcon = AI_ADVISOR_NAV.icon;
  const navLabelFor: Record<string, string> = {
    dashboard: t.navigation.dashboard,
    learn: t.navigation.learn,
    explore: t.navigation.exploreAssets,
    tools: t.navigation.tools,
    community: t.navigation.community,
  };

  return (
    <div className="hybrid-shell">
      <header className="topnav">
        <div className="topnav-inner">
          <div className="topnav-leading">
            <button
              aria-controls="navigation-drawer"
              aria-expanded={drawerOpen}
              aria-haspopup="dialog"
              aria-label="Open navigation menu"
              className="icon-button topnav-menu-trigger"
              onClick={() => setDrawerOpen(true)}
              ref={drawerTrigger}
              type="button"
            >
              <Menu size={20} aria-hidden="true" />
            </button>
            <Link
              href="/dashboard"
              className="topnav-brand"
              aria-label="ASSETIFY dashboard"
            >
              <AssetifyLogo descriptor={false} size="sm" />
            </Link>
          </div>

          <nav
            aria-label="Primary navigation"
            className="topnav-primary"
            id="primary-navigation"
          >
            {PRIMARY_NAV.map((entry) => (
              <NavDropdownItem
                key={entry.id}
                entry={{ ...entry, label: navLabelFor[entry.id] ?? entry.label }}
                active={activePrimaryId === entry.id}
                open={openMenu === entry.id}
                onToggle={() =>
                  setOpenMenu((current) =>
                    current === entry.id ? null : entry.id,
                  )
                }
                onClose={() => setOpenMenu(null)}
                pathname={pathname}
              />
            ))}
            <Link
              href={AI_ADVISOR_NAV.href}
              className={`topnav-ai-cta${activePrimaryId === "ai-advisor" ? " is-active" : ""}`}
              aria-current={activePrimaryId === "ai-advisor" ? "page" : undefined}
              aria-label={t.navigation.aiAdvisor}
            >
              <AiIcon size={16} aria-hidden="true" />
              <span>{t.navigation.aiAdvisor}</span>
            </Link>
          </nav>

          <div className="topnav-utilities">
            <CommandSearch />
            <div className="topnav-language-desktop">
              <LanguagePicker className="sidebar-language-picker" compact />
            </div>
            <NotificationButton />
            <ProfileMenu user={user} />
          </div>
        </div>
      </header>

      <div className="subnav-strip">
        <div className="subnav-inner">
          <nav aria-label="Breadcrumb" className="subnav-breadcrumbs">
            {breadcrumbs.map((crumb, index) => {
              const fallbackLabel =
                crumb.label === "AI Advisor"
                  ? t.navigation.aiAdvisor
                  : crumb.label === "Insights"
                    ? insightsCrumb
                    : crumb.label;
              const translatedLabel =
                (crumb.href && (extra.tabs[crumb.href] ?? (crumb.href === "/dashboard" ? t.navigation.dashboard : undefined))) ||
                (index === breadcrumbs.length - 1 ? extra.tabs[pathname] : undefined) ||
                fallbackLabel;
              return (
                <span
                  key={`${crumb.label}-${index}`}
                  style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
                >
                  {index > 0 && <ChevronRight size={13} aria-hidden="true" />}
                  {crumb.href ? (
                    <Link href={crumb.href}>{translatedLabel}</Link>
                  ) : (
                    <span aria-current="page">{translatedLabel}</span>
                  )}
                </span>
              );
            })}
          </nav>
          <ContextualTabs />
        </div>
      </div>

      <main className="page-area" id="main-content" tabIndex={-1}>
        <RouteTransition className="page-route-content">
          {children}
        </RouteTransition>
      </main>

      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            animate="visible"
            className="drawer-layer"
            exit={reduceMotion ? undefined : "exit"}
            initial={reduceMotion ? false : "hidden"}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeDrawer();
            }}
            transition={reduceMotion ? { duration: 0 } : motionTransition.fast}
            variants={fadeVariants}
          >
            <motion.aside
              aria-label="Navigation menu"
              aria-hidden={!drawerOpen}
              aria-modal="true"
              className="navigation-drawer"
              id="navigation-drawer"
              inert={!drawerOpen}
              initial={reduceMotion ? false : "hidden"}
              animate="visible"
              exit={reduceMotion ? undefined : "exit"}
              ref={drawerRef}
              role="dialog"
              transition={{
                duration: reduceMotion ? 0 : 0.2,
                ease: [0.2, 0, 0, 1],
              }}
              variants={navigationDrawerVariants}
            >
              <div className="drawer-header">
                <Link
                  href="/dashboard"
                  className="topnav-brand"
                  aria-label="ASSETIFY dashboard"
                  onClick={closeDrawer}
                >
                  <AssetifyLogo descriptor={false} size="sm" />
                </Link>
                <button
                  aria-label="Close navigation menu"
                  className="icon-button"
                  onClick={closeDrawer}
                  type="button"
                >
                  <X size={19} aria-hidden="true" />
                </button>
              </div>
              <div className="hybrid-drawer-nav">
                <section className="hybrid-drawer-group">
                  <Link
                    href={AI_ADVISOR_NAV.href}
                    className={`hybrid-drawer-link${activePrimaryId === "ai-advisor" ? " is-active" : ""}`}
                    onClick={closeDrawer}
                  >
                    <Bot size={18} aria-hidden="true" />
                    AI Advisor
                  </Link>
                </section>
                {PRIMARY_NAV.map((entry) => {
                  const Icon = entry.icon;
                  return (
                    <section
                      key={entry.id}
                      className="hybrid-drawer-group"
                      aria-label={entry.label}
                    >
                      <h2 className="hybrid-drawer-group-label">
                        {entry.label}
                      </h2>
                      {entry.children?.length ? (
                        entry.children.map((child) => {
                          const ChildIcon = child.icon;
                          const childActive = pathname === child.href;
                          return (
                            <Link
                              key={child.href}
                              href={child.href}
                              className={`hybrid-drawer-link${childActive ? " is-active" : ""}`}
                              aria-current={childActive ? "page" : undefined}
                              onClick={closeDrawer}
                            >
                              <ChildIcon size={17} aria-hidden="true" />
                              {child.label}
                            </Link>
                          );
                        })
                      ) : (
                        <Link
                          href={entry.href}
                          className={`hybrid-drawer-link${pathname === entry.href ? " is-active" : ""}`}
                          aria-current={pathname === entry.href ? "page" : undefined}
                          onClick={closeDrawer}
                        >
                          <Icon size={17} aria-hidden="true" />
                          {entry.label}
                        </Link>
                      )}
                    </section>
                  );
                })}
                {isStaff && (
                  <section className="hybrid-drawer-group" aria-label="Staff">
                    <h2 className="hybrid-drawer-group-label">Staff</h2>
                    <Link
                      href="/staff"
                      className={`hybrid-drawer-link${pathname.startsWith("/staff") ? " is-active" : ""}`}
                      onClick={closeDrawer}
                    >
                      <ShieldCheck size={17} aria-hidden="true" />
                      Staff console
                    </Link>
                  </section>
                )}
              </div>
              <div className="drawer-footer">
                <div className="sidebar-utility-row">
                  <LanguagePicker className="sidebar-language-picker" />
                  <ThemeButton />
                </div>
                <ProfileMenu user={user} />
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
