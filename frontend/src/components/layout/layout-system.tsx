import Link from "next/link";
import type { ReactNode } from "react";
import { AlertCircle, ChevronRight, Inbox, LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageContainer({
  children,
  size = "default",
  className,
}: {
  children: ReactNode;
  size?: "narrow" | "default" | "wide";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "tf-page-container",
        `tf-page-container-${size}`,
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SectionContainer({
  children,
  className,
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("tf-section-container", className)}>
      {children}
    </section>
  );
}

export function ContentLayout({
  main,
  aside,
  className,
}: {
  main: ReactNode;
  aside: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("tf-content-layout", className)}>
      <div>{main}</div>
      <aside>{aside}</aside>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("tf-section-heading", className)}>
      <div className="tf-section-heading-copy">
        {eyebrow && <p className="tf-kicker">{eyebrow}</p>}
        <h2>{title}</h2>
        {description && <p className="tf-section-description">{description}</p>}
      </div>
      {actions && <div className="tf-section-heading-actions">{actions}</div>}
    </div>
  );
}

export const SectionHeader = SectionHeading;

export function ResponsiveCardGrid({
  children,
  columns = 3,
  className,
  ariaLabel,
}: {
  children: ReactNode;
  columns?: 2 | 3 | 4;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <div
      aria-label={ariaLabel}
      className={cn("tf-card-grid", `tf-card-grid-${columns}`, className)}
    >
      {children}
    </div>
  );
}

export const ResponsiveGrid = ResponsiveCardGrid;

export function FormContainer({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("tf-form-container", className)}>{children}</div>;
}

export function EmptyState({
  icon,
  title,
  description,
  actions,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("tf-state-card", className)} role="status">
      <span className="tf-state-icon" aria-hidden="true">
        {icon ?? <Inbox size={22} />}
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {actions && <div className="tf-state-actions">{actions}</div>}
    </section>
  );
}

export function LoadingState({
  label = "Loading content…",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <section className={cn("tf-state-card", className)} role="status" aria-live="polite">
      <span className="tf-state-icon" aria-hidden="true">
        <LoaderCircle size={22} className="tf-spin" />
      </span>
      <h3>{label}</h3>
    </section>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description,
  actions,
  className,
}: {
  title?: string;
  description: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("tf-state-card is-error", className)} role="alert">
      <span className="tf-state-icon" aria-hidden="true">
        <AlertCircle size={22} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {actions && <div className="tf-state-actions">{actions}</div>}
    </section>
  );
}

export function Breadcrumbs({
  items,
  className,
}: {
  items: Array<{ label: string; href?: string }>;
  className?: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className={cn("tf-breadcrumbs", className)}>
      {items.map((item, idx) => (
        <span
          key={`${item.label}-${idx}`}
          style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
        >
          {idx > 0 && <ChevronRight size={14} aria-hidden="true" />}
          {item.href ? (
            <Link href={item.href}>{item.label}</Link>
          ) : (
            <span aria-current="page">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
