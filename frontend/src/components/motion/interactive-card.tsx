"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cardHoverLift, motionTransition, tapPress } from "@/lib/motion";

export function InteractiveCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion() === true;
  return (
    <motion.div
      className={className}
      whileHover={reduceMotion ? undefined : cardHoverLift}
      whileTap={reduceMotion ? undefined : tapPress}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedProgressBar({
  value,
  label,
  className = "",
}: {
  value: number;
  label: string;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const reduceMotion = useReducedMotion() === true;
  return (
    <div
      className={`tf-progress-track ${className}`.trim()}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
    >
      <motion.span
        className="tf-progress-fill"
        initial={reduceMotion ? false : { scaleX: 0 }}
        animate={{ scaleX: clamped / 100 }}
        transition={reduceMotion ? { duration: 0 } : motionTransition.base}
      />
    </div>
  );
}
