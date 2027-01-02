"use client";

import { useReducedMotion } from "framer-motion";
import {
  Component,
  Suspense,
  lazy,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Module3DVariant } from "./module-3d-r3f";

const LazyModule3DR3F = lazy(() =>
  import("./module-3d-r3f").then((mod) => ({ default: mod.Module3DR3F })),
);

let cachedWebGL: boolean | null = null;
function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  if (cachedWebGL !== null) return cachedWebGL;
  try {
    const canvas = document.createElement("canvas");
    cachedWebGL = Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    cachedWebGL = false;
  }
  return cachedWebGL;
}

const emptySubscribe = () => () => {};

class ModuleSceneBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function StaticModuleSVG({ variant }: { variant: Module3DVariant }) {
  if (variant === "tools") {
    return (
      <svg viewBox="0 0 180 140" fill="none" aria-hidden="true" width="100%" height="100%">
        <rect x="34" y="76" width="26" height="44" rx="5" fill="rgba(116,134,106,0.65)" />
        <rect x="76" y="50" width="26" height="70" rx="5" fill="rgba(36,70,56,0.85)" />
        <rect x="118" y="24" width="26" height="96" rx="5" fill="rgba(196,154,88,0.88)" />
        <circle cx="131" cy="14" r="6" fill="#d7c6aa" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 140" fill="none" aria-hidden="true" width="100%" height="100%">
      <ellipse cx="90" cy="70" rx="68" ry="24" transform="rotate(-12 90 70)" stroke="rgba(196,154,88,0.55)" strokeWidth="1.4" />
      <circle cx="90" cy="70" r="32" fill="rgba(36,70,56,0.75)" stroke="rgba(196,154,88,0.5)" strokeWidth="1.4" />
      <circle cx="152" cy="58" r="5" fill="#c49a58" />
      <circle cx="32" cy="82" r="4.5" fill="#b86f4b" />
      <circle cx="90" cy="30" r="4" fill="#dce5d8" />
    </svg>
  );
}

export function Module3DAccent({
  variant,
  className = "",
}: {
  variant: Module3DVariant;
  className?: string;
}) {
  const reduceMotion = useReducedMotion() === true;
  const webglReady = useSyncExternalStore(emptySubscribe, detectWebGL, () => false);

  return (
    <div
      className={`tf-module-3d-accent tf-module-3d-${variant} ${className}`}
      aria-hidden="true"
      style={{
        width: "196px",
        height: "152px",
        flexShrink: 0,
        position: "relative",
        zIndex: 1,
      }}
    >
      {webglReady ? (
        <ModuleSceneBoundary fallback={<StaticModuleSVG variant={variant} />}>
          <Suspense fallback={<StaticModuleSVG variant={variant} />}>
            <LazyModule3DR3F variant={variant} reduceMotion={reduceMotion} />
          </Suspense>
        </ModuleSceneBoundary>
      ) : (
        <StaticModuleSVG variant={variant} />
      )}
    </div>
  );
}
