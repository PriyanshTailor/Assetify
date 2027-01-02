"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import {
  drawerVariants,
  modalVariants,
  motionTransition,
  slideUpVariants,
  staggerItemVariants,
  staggerVariants,
} from "@/lib/motion";

export function RouteTransition({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion() === true;
  return (
    <motion.div
      animate="visible"
      className={className}
      initial={reduceMotion ? false : { opacity: 0.92, y: 6 }}
      key={pathname}
      transition={reduceMotion ? { duration: 0 } : motionTransition.fast}
      variants={{ visible: { opacity: 1, y: 0 } }}
    >
      {children}
    </motion.div>
  );
}

export function RevealSection({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduceMotion = useReducedMotion() === true;
  return (
    <motion.section
      animate="visible"
      className={className}
      initial={reduceMotion ? false : { opacity: 0.94, y: 10 }}
      transition={reduceMotion ? { duration: 0 } : motionTransition.base}
      variants={slideUpVariants}
    >
      {children}
    </motion.section>
  );
}

export function StaggerGrid({
  children,
  className,
  label,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  const reduceMotion = useReducedMotion() === true;
  return (
    <motion.section
      aria-label={label}
      className={className}
      initial={reduceMotion ? false : "hidden"}
      animate="visible"
      transition={reduceMotion ? { duration: 0 } : motionTransition.base}
      variants={staggerVariants}
    >
      {children}
    </motion.section>
  );
}

export function StaggerItem({
  children,
  className,
  ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  const reduceMotion = useReducedMotion() === true;
  return (
    <motion.article
      aria-label={ariaLabel}
      className={className}
      transition={reduceMotion ? { duration: 0 } : motionTransition.fast}
      variants={staggerItemVariants}
    >
      {children}
    </motion.article>
  );
}

export { drawerVariants, modalVariants };
