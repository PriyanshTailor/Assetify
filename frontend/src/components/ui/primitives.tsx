"use client";

import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ButtonHTMLAttributes,
  type ComponentProps,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
  type SelectHTMLAttributes,
} from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Info,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  drawerVariants,
  hoverLift,
  modalVariants,
  motionTransition,
  tapPress,
} from "@/lib/motion";

type MotionEventName =
  | "onDrag"
  | "onDragEnd"
  | "onDragStart"
  | "onAnimationStart"
  | "onAnimationEnd";
type MotionCompatible<T> = Omit<T, MotionEventName>;
type MotionButtonAttributes = MotionCompatible<
  ButtonHTMLAttributes<HTMLButtonElement>
>;
type MotionElementAttributes<T extends HTMLElement> = MotionCompatible<
  HTMLAttributes<T>
>;

export type ButtonVariant =
  "primary" | "secondary" | "outline" | "ghost" | "destructive" | "link";
export const Button = forwardRef<
  HTMLButtonElement,
  MotionButtonAttributes & {
    variant?: ButtonVariant;
    size?: "sm" | "md" | "lg" | "icon";
  }
>(function Button(
  { className, variant = "primary", size = "md", type = "button", ...props },
  ref,
) {
  const reduceMotion = useReducedMotion() === true;
  const { disabled, ...buttonProps } = props;
  return (
    <motion.button
      className={cn(
        "ui-button",
        `ui-button-${variant}`,
        `ui-button-${size}`,
        className,
      )}
      ref={ref}
      type={type}
      disabled={disabled}
      whileHover={!disabled && !reduceMotion ? hoverLift : undefined}
      whileTap={!disabled && !reduceMotion ? tapPress : undefined}
      transition={reduceMotion ? { duration: 0 } : motionTransition.fast}
      {...buttonProps}
    />
  );
});

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn("ui-input", className)} {...props} />;
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn("ui-textarea", className)} {...props} />;
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="ui-select-wrap">
      <select className={cn("ui-select", className)} {...props}>
        {children}
      </select>
      <ChevronDown className="ui-select-icon" size={16} aria-hidden="true" />
    </span>
  );
}

export function Checkbox({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn("ui-checkbox", className)}
      type="checkbox"
      {...props}
    />
  );
}

export function Radio({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input className={cn("ui-radio", className)} type="radio" {...props} />
  );
}

export function Switch({
  checked,
  onChange,
  className,
  disabled,
  ...props
}: Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "type" | "onChange" | "aria-checked"
> & { checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <button
      aria-checked={checked}
      className={cn("ui-switch", checked && "is-checked", className)}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      role="switch"
      type="button"
      {...props}
    >
      <span />
    </button>
  );
}

export function Badge({
  className,
  tone = "neutral",
  children,
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  tone?: "neutral" | "positive" | "warning" | "danger" | "info" | "xp";
}) {
  return (
    <span className={cn("ui-badge", `ui-badge-${tone}`, className)} {...props}>
      {children}
    </span>
  );
}

export function Card({
  className,
  interactive = false,
  ...props
}: MotionElementAttributes<HTMLElement> & { interactive?: boolean }) {
  const reduceMotion = useReducedMotion() === true;
  return (
    <motion.section
      className={cn("ui-card", className)}
      data-interactive={interactive || undefined}
      transition={reduceMotion ? { duration: 0 } : motionTransition.fast}
      whileHover={interactive && !reduceMotion ? hoverLift : undefined}
      whileTap={interactive && !reduceMotion ? tapPress : undefined}
      {...props}
    />
  );
}

export function Avatar({
  name,
  src,
  className,
  size = "md",
}: {
  name: string;
  src?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase())
    .join("");
  return (
    <span
      aria-label={name}
      className={cn("ui-avatar", `ui-avatar-${size}`, className)}
      role="img"
    >
      {src ? (
        <Image alt="" height={52} src={src} unoptimized width={52} />
      ) : (
        initials || "?"
      )}
    </span>
  );
}

export function Progress({
  value,
  max = 100,
  label,
  className,
}: {
  value: number;
  max?: number;
  label?: string;
  className?: string;
}) {
  const safeMax = max > 0 ? max : 100;
  const safeValue = Math.min(safeMax, Math.max(0, value));
  const reduceMotion = useReducedMotion() === true;
  return (
    <div
      aria-label={label ?? "Progress"}
      aria-valuemax={safeMax}
      aria-valuemin={0}
      aria-valuenow={safeValue}
      className={cn("ui-progress", className)}
      role="progressbar"
    >
      <motion.span
        animate={{ width: `${(safeValue / safeMax) * 100}%` }}
        initial={reduceMotion ? false : { width: 0 }}
        transition={reduceMotion ? { duration: 0 } : motionTransition.base}
      />
    </div>
  );
}

export function Skeleton({
  className,
  ...props
}: MotionElementAttributes<HTMLDivElement>) {
  const reduceMotion = useReducedMotion() === true;
  return (
    <motion.div
      aria-hidden="true"
      animate={{ opacity: 1 }}
      className={cn("ui-skeleton", className)}
      initial={reduceMotion ? false : { opacity: 0.55 }}
      transition={reduceMotion ? { duration: 0 } : motionTransition.fast}
      {...props}
    />
  );
}

export function Alert({
  title,
  children,
  tone = "info",
  className,
}: {
  title?: string;
  children: ReactNode;
  tone?: "info" | "positive" | "warning" | "danger";
  className?: string;
}) {
  const Icon =
    tone === "positive"
      ? CheckCircle2
      : tone === "danger"
        ? AlertCircle
        : tone === "warning"
          ? AlertCircle
          : Info;
  return (
    <div
      className={cn("ui-alert", `ui-alert-${tone}`, className)}
      role={tone === "danger" ? "alert" : "status"}
    >
      <Icon size={18} aria-hidden="true" />
      <div>
        {title && <strong>{title}</strong>}
        <div>{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("ui-state ui-empty-state", className)}>
      {icon && <span className="ui-state-icon">{icon}</span>}
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {action && <div className="ui-state-action">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "The content could not be loaded. Try again.",
  onRetry,
  className,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div className={cn("ui-state ui-error-state", className)} role="alert">
      <span className="ui-state-icon">
        <AlertCircle size={20} />
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function LoadingState({
  label = "Loading",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      aria-label={label}
      aria-live="polite"
      className={cn("ui-loading-state", className)}
      role="status"
    >
      <span className="ui-spinner" aria-hidden="true" />
      {label}
    </div>
  );
}

export function Tooltip({
  content,
  children,
}: {
  content: string;
  children: ReactNode;
}) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const reduceMotion = useReducedMotion() === true;
  return (
    <span
      className="ui-tooltip-wrap"
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setVisible(false);
      }}
      onFocusCapture={() => setVisible(true)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      <span aria-describedby={visible ? id : undefined}>{children}</span>
      <AnimatePresence initial={false}>
        {visible && (
          <motion.span
            animate={{ opacity: 1, x: "-50%", y: 0 }}
            className="ui-tooltip"
            exit={{ opacity: 0, y: 3 }}
            id={id}
            initial={reduceMotion ? false : { opacity: 0, x: "-50%", y: 3 }}
            role="tooltip"
            transition={reduceMotion ? { duration: 0 } : motionTransition.fast}
          >
            {content}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

type MenuItem = {
  label: string;
  onSelect: () => void;
  disabled?: boolean;
  destructive?: boolean;
};
export function Dropdown({
  label,
  items,
  className,
}: {
  label: string;
  items: MenuItem[];
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion() === true;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    menuRef.current
      ?.querySelector<HTMLButtonElement>("button:not(:disabled)")
      ?.focus();
    const closeOutside = (event: PointerEvent) => {
      if (!menuRef.current?.parentElement?.contains(event.target as Node))
        setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  function onMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const buttons = [
      ...(menuRef.current?.querySelectorAll<HTMLButtonElement>(
        "button:not(:disabled)",
      ) ?? []),
    ];
    const current = buttons.indexOf(
      document.activeElement as HTMLButtonElement,
    );
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }
    if (
      !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key) ||
      buttons.length === 0
    )
      return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? buttons.length - 1
          : (current + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) %
            buttons.length;
    buttons[next]?.focus();
  }

  return (
    <div className={cn("ui-dropdown", className)}>
      <Button
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        ref={triggerRef}
      >
        {label}
        <ChevronDown size={15} aria-hidden="true" />
      </Button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="ui-dropdown-menu"
            exit={{ opacity: 0, y: -3, scale: 0.99 }}
            initial={reduceMotion ? false : { opacity: 0, y: -4, scale: 0.985 }}
            onKeyDown={onMenuKeyDown}
            ref={menuRef}
            role="menu"
            transition={reduceMotion ? { duration: 0 } : motionTransition.fast}
          >
            {items.map((item) => (
              <button
                className={item.destructive ? "is-destructive" : undefined}
                disabled={item.disabled}
                key={item.label}
                onClick={() => {
                  item.onSelect();
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                role="menuitem"
                type="button"
              >
                {item.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export type TabItem = {
  id: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
};
export function Tabs({
  items,
  defaultValue,
  label = "Tabs",
  className,
}: {
  items: TabItem[];
  defaultValue?: string;
  label?: string;
  className?: string;
}) {
  const enabled = items.filter((item) => !item.disabled);
  const [active, setActive] = useState(defaultValue ?? enabled[0]?.id ?? "");
  const refs = useRef(new Map<string, HTMLButtonElement>());
  const current = items.find((item) => item.id === active) ?? enabled[0];
  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const index = enabled.findIndex((item) => item.id === active);
    const nextIndex =
      event.key === "ArrowRight"
        ? (index + 1) % enabled.length
        : event.key === "ArrowLeft"
          ? (index - 1 + enabled.length) % enabled.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? enabled.length - 1
              : -1;
    if (nextIndex < 0 || enabled.length === 0) return;
    event.preventDefault();
    const next = enabled[nextIndex];
    setActive(next.id);
    refs.current.get(next.id)?.focus();
  }
  if (!current) return null;
  return (
    <div className={cn("ui-tabs", className)}>
      <div
        aria-label={label}
        className="ui-tab-list"
        onKeyDown={onKeyDown}
        role="tablist"
      >
        {items.map((item) => (
          <button
            aria-controls={`${item.id}-panel`}
            aria-selected={item.id === current.id}
            className="ui-tab"
            disabled={item.disabled}
            id={`${item.id}-tab`}
            key={item.id}
            onClick={() => setActive(item.id)}
            ref={(element) => {
              if (element) refs.current.set(item.id, element);
              else refs.current.delete(item.id);
            }}
            role="tab"
            tabIndex={item.id === current.id ? 0 : -1}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>
      <div
        aria-labelledby={`${current.id}-tab`}
        className="ui-tab-panel"
        id={`${current.id}-panel`}
        role="tabpanel"
        tabIndex={0}
      >
        {current.content}
      </div>
    </div>
  );
}

function useModal(
  open: boolean,
  onClose: () => void,
  ref: React.RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    if (!open) return;
    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const container = ref.current;
    const focusable = () => [
      ...(container?.querySelectorAll<HTMLElement>(
        "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])",
      ) ?? []),
    ];
    focusable()[0]?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (items.length === 0) {
        event.preventDefault();
        container?.focus();
        return;
      }
      if (event.shiftKey && document.activeElement === items[0]) {
        event.preventDefault();
        items.at(-1)?.focus();
      } else if (!event.shiftKey && document.activeElement === items.at(-1)) {
        event.preventDefault();
        items[0]?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [onClose, open, ref]);
}

type ModalSurfaceProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
  kind: "dialog" | "drawer";
};
function ModalSurface({
  open,
  onClose,
  title,
  children,
  className,
  kind,
}: ModalSurfaceProps) {
  const mounted = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
  const panelRef = useRef<HTMLElement>(null);
  const titleId = useId();
  const reduceMotion = useReducedMotion() === true;
  useModal(open && mounted, onClose, panelRef);
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          animate={{ opacity: 1 }}
          className={cn(
            "ui-modal-backdrop",
            kind === "drawer" && "ui-drawer-backdrop",
          )}
          exit={{ opacity: 0 }}
          initial={reduceMotion ? false : { opacity: 0 }}
          key="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
          transition={reduceMotion ? { duration: 0 } : motionTransition.modal}
        >
          <motion.section
            animate="visible"
            aria-labelledby={titleId}
            aria-modal="true"
            className={cn(
              kind === "dialog" ? "ui-dialog" : "ui-drawer",
              className,
            )}
            exit="exit"
            initial={reduceMotion ? false : "hidden"}
            key="modal-surface"
            ref={panelRef}
            role="dialog"
            tabIndex={-1}
            transition={reduceMotion ? { duration: 0 } : motionTransition.modal}
            variants={kind === "dialog" ? modalVariants : drawerVariants}
          >
            <header className="ui-modal-header">
              <h2 id={titleId}>{title}</h2>
              <Button
                aria-label="Close"
                onClick={onClose}
                size="icon"
                variant="ghost"
              >
                <X size={18} />
              </Button>
            </header>
            <div className="ui-modal-content">{children}</div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function Dialog(
  props: Omit<ComponentProps<typeof ModalSurface>, "kind">,
) {
  return <ModalSurface {...props} kind="dialog" />;
}

export function Drawer(
  props: Omit<ComponentProps<typeof ModalSurface>, "kind">,
) {
  return <ModalSurface {...props} kind="drawer" />;
}

export function Breadcrumbs({
  items,
  className,
}: {
  items: { label: string; href?: string }[];
  className?: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className={cn("ui-breadcrumbs", className)}>
      <ol>
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`}>
            {index > 0 && <ChevronRight size={14} aria-hidden="true" />}
            {item.href && index < items.length - 1 ? (
              <a href={item.href}>{item.label}</a>
            ) : (
              <span
                aria-current={index === items.length - 1 ? "page" : undefined}
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
