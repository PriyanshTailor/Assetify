import type { Transition, Variants } from "framer-motion";

export const motionEase = [0.22, 1, 0.36, 1] as const;

export const motionDuration = {
  instant: 0.12,
  fast: 0.16,
  base: 0.22,
  route: 0.24,
  modal: 0.2,
} as const;

export const motionTransition: Record<string, Transition> = {
  fast: { duration: motionDuration.fast, ease: motionEase },
  base: { duration: motionDuration.base, ease: motionEase },
  route: { duration: motionDuration.route, ease: motionEase },
  modal: { duration: motionDuration.modal, ease: motionEase },
  springSoft: { type: "spring", stiffness: 420, damping: 34, mass: 0.7 },
};

export const fadeVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

export const slideUpVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
};

export const slideSideVariants: Variants = {
  hidden: { opacity: 0, x: -12 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -8 },
};

export const scaleInVariants: Variants = {
  hidden: { opacity: 0, scale: 0.98 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.99 },
};

export const modalVariants: Variants = {
  hidden: { opacity: 0, y: 8, scale: 0.985 },
  visible: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 4, scale: 0.99 },
};

export const drawerVariants: Variants = {
  hidden: { opacity: 0.88, x: 20 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0.88, x: 16 },
};

export const navigationDrawerVariants: Variants = {
  hidden: { opacity: 0.92, x: -18 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0.92, x: -18 },
};

export const staggerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.025,
    },
  },
};

export const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0 },
};

export const hoverLift = {
  y: -2,
  transition: motionTransition.fast,
};

export const cardHoverLift = {
  y: -3,
  transition: { duration: motionDuration.fast, ease: motionEase },
};

export const tapPress = {
  scale: 0.985,
  transition: motionTransition.fast,
};

export const badgePopVariants: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: motionTransition.springSoft,
  },
};

export const chartRevealVariants: Variants = {
  hidden: { opacity: 0, scaleY: 0.94, transformOrigin: "bottom" },
  visible: {
    opacity: 1,
    scaleY: 1,
    transformOrigin: "bottom",
    transition: { duration: motionDuration.base, ease: motionEase },
  },
};

export const tabIndicatorTransition: Transition = {
  type: "spring",
  stiffness: 320,
  damping: 30,
  mass: 0.75,
};
