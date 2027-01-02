"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Check, Heart, LoaderCircle, AlertCircle } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { motionTransition, tabIndicatorTransition } from "@/lib/motion";

function isFinePointer(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(pointer: fine) and (hover: hover)").matches;
}

/* 1. Subtle Magnetic CTA Button (disabled on touch & reduced motion) */
export function MagneticButton({
  children,
  className = "",
  strength = 4,
  onClick,
  type = "button",
  disabled = false,
  ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  ariaLabel?: string;
}) {
  const reduceMotion = useReducedMotion() === true;
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 320, damping: 24, mass: 0.4 });
  const springY = useSpring(y, { stiffness: 320, damping: 24, mass: 0.4 });

  const handleMove = (event: MouseEvent<HTMLButtonElement>) => {
    if (reduceMotion || disabled || !isFinePointer()) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    x.set(Math.max(-1, Math.min(1, dx)) * strength);
    y.set(Math.max(-1, Math.min(1, dy)) * strength);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      className={className}
      style={reduceMotion ? undefined : { x: springX, y: springY }}
      whileTap={reduceMotion || disabled ? undefined : { scale: 0.975 }}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      onBlur={reset}
      onClick={onClick}
    >
      {children}
    </motion.button>
  );
}

/* 2. Subtle Velocity Tilt Card (disabled on touch & reduced motion) */
export function TiltCard({
  children,
  className = "",
  maxDeg = 3,
}: {
  children: ReactNode;
  className?: string;
  maxDeg?: number;
}) {
  const reduceMotion = useReducedMotion() === true;
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(
    useTransform(px, [-0.5, 0.5], [-maxDeg, maxDeg]),
    { stiffness: 280, damping: 28, mass: 0.6 },
  );
  const rotateX = useSpring(
    useTransform(py, [-0.5, 0.5], [maxDeg, -maxDeg]),
    { stiffness: 280, damping: 28, mass: 0.6 },
  );

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    if (reduceMotion || !isFinePointer()) return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width - 0.5);
    py.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const reset = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <motion.div
      className={`tf-tilt-card ${className}`.trim()}
      style={
        reduceMotion
          ? undefined
          : {
              rotateX,
              rotateY,
              transformPerspective: 900,
              transformStyle: "preserve-3d",
            }
      }
      onMouseMove={handleMove}
      onMouseLeave={reset}
    >
      {children}
    </motion.div>
  );
}

/* 3. Button-to-Progress Async Action Button (no fake percentages) */
export type AsyncButtonState = "idle" | "loading" | "success" | "error";

export function AsyncActionButton({
  state,
  idleLabel,
  loadingLabel = "Working…",
  successLabel = "Done",
  errorLabel = "Try again",
  onClick,
  type = "button",
  className = "ui-button ui-button-primary",
  disabled = false,
}: {
  state: AsyncButtonState;
  idleLabel: ReactNode;
  loadingLabel?: string;
  successLabel?: string;
  errorLabel?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
  disabled?: boolean;
}) {
  const reduceMotion = useReducedMotion() === true;
  const busy = state === "loading";

  return (
    <motion.button
      type={type}
      disabled={disabled || busy}
      aria-busy={busy}
      className={`tf-async-btn is-${state} ${className}`.trim()}
      whileTap={reduceMotion || disabled || busy ? undefined : { scale: 0.98 }}
      onClick={onClick}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={state}
          className="tf-async-btn-inner"
          initial={reduceMotion ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
          transition={reduceMotion ? { duration: 0 } : motionTransition.fast}
        >
          {state === "loading" && (
            <>
              <LoaderCircle size={15} className="tf-spin" aria-hidden="true" />
              <span>{loadingLabel}</span>
            </>
          )}
          {state === "success" && (
            <>
              <Check size={15} aria-hidden="true" />
              <span>{successLabel}</span>
            </>
          )}
          {state === "error" && (
            <>
              <AlertCircle size={15} aria-hidden="true" />
              <span>{errorLabel}</span>
            </>
          )}
          {state === "idle" && idleLabel}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

/* 4. Squash Toggle Switch */
export function SquashToggle({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  const reduceMotion = useReducedMotion() === true;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className={`tf-squash-toggle${checked ? " is-checked" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <motion.span
        className="tf-squash-thumb"
        layout
        transition={reduceMotion ? { duration: 0 } : tabIndicatorTransition}
        whileTap={reduceMotion || disabled ? undefined : { scaleX: 1.22, scaleY: 0.88 }}
      />
    </button>
  );
}

/* 5. Hold-to-Confirm Destructive Action Button (keyboard & SR accessible) */
export function HoldToConfirmButton({
  label,
  holdingLabel = "Keep holding…",
  confirmHint = "Press and hold to confirm, or double-activate with keyboard.",
  durationMs = 1200,
  onConfirm,
  disabled = false,
  className = "",
}: {
  label: string;
  holdingLabel?: string;
  confirmHint?: string;
  durationMs?: number;
  onConfirm: () => void;
  disabled?: boolean;
  className?: string;
}) {
  const reduceMotion = useReducedMotion() === true;
  const [holding, setHolding] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const timerRef = useRef<number | null>(null);

  const clear = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
  }, []);

  useEffect(() => clear, [clear]);

  const startHold = () => {
    if (disabled || confirmed) return;
    setHolding(true);
    timerRef.current = window.setTimeout(() => {
      setHolding(false);
      setConfirmed(true);
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(12);
      }
      onConfirm();
      window.setTimeout(() => setConfirmed(false), 1800);
    }, durationMs);
  };

  return (
    <div className={`tf-hold-wrap ${className}`.trim()}>
      <button
        type="button"
        disabled={disabled}
        aria-label={`${label}. ${confirmHint}`}
        className={`tf-hold-btn${holding ? " is-holding" : ""}${confirmed ? " is-confirmed" : ""}`}
        onPointerDown={startHold}
        onPointerUp={clear}
        onPointerLeave={clear}
        onPointerCancel={clear}
        onKeyDown={(event) => {
          if ((event.key === " " || event.key === "Enter") && !event.repeat) {
            startHold();
          }
        }}
        onKeyUp={(event) => {
          if (event.key === " " || event.key === "Enter") clear();
        }}
      >
        <motion.span
          className="tf-hold-fill"
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: holding ? 1 : 0 }}
          transition={
            holding && !reduceMotion
              ? { duration: durationMs / 1000, ease: "linear" }
              : { duration: 0.14 }
          }
        />
        <span className="tf-hold-label">
          {confirmed ? "Confirmed" : holding ? holdingLabel : label}
        </span>
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {confirmed ? `${label} confirmed.` : holding ? holdingLabel : ""}
      </span>
    </div>
  );
}

/* 6. Liquid Heart Save/Favourite Toggle (wired to real state callback) */
export function LiquidHeartButton({
  saved,
  onToggle,
  itemLabel = "item",
  disabled = false,
}: {
  saved: boolean;
  onToggle: (nextSaved: boolean) => void;
  itemLabel?: string;
  disabled?: boolean;
}) {
  const reduceMotion = useReducedMotion() === true;
  return (
    <motion.button
      type="button"
      disabled={disabled}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${itemLabel} from saved` : `Save ${itemLabel}`}
      className={`tf-heart-btn${saved ? " is-saved" : ""}`}
      whileTap={reduceMotion || disabled ? undefined : { scale: 0.84 }}
      onClick={() => onToggle(!saved)}
    >
      <motion.span
        className="tf-heart-icon-wrap"
        animate={
          reduceMotion
            ? undefined
            : saved
              ? { scale: [1, 1.24, 1] }
              : { scale: 1 }
        }
        transition={{ duration: 0.28, ease: [0.2, 0, 0, 1] }}
      >
        <Heart
          size={18}
          strokeWidth={1.9}
          fill={saved ? "currentColor" : "none"}
          aria-hidden="true"
        />
      </motion.span>
    </motion.button>
  );
}

/* 7. Skeleton-to-Content Crossfade Handoff */
export function SkeletonHandoff({
  loading,
  skeleton,
  children,
}: {
  loading: boolean;
  skeleton: ReactNode;
  children: ReactNode;
}) {
  const reduceMotion = useReducedMotion() === true;
  return (
    <AnimatePresence mode="wait" initial={false}>
      {loading ? (
        <motion.div
          key="skeleton"
          initial={reduceMotion ? false : { opacity: 0.85 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.14 }}
        >
          {skeleton}
        </motion.div>
      ) : (
        <motion.div
          key="content"
          initial={reduceMotion ? false : { opacity: 0.88, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0 } : motionTransition.fast}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
