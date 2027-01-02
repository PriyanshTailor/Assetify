"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Building2, Coins, LineChart, ShieldCheck, Sparkles } from "lucide-react";
import {
  Component,
  Suspense,
  lazy,
  useSyncExternalStore,
  type MouseEvent,
  type ReactNode,
} from "react";

const LazyAssetUniverseR3F = lazy(() =>
  import("./asset-universe-r3f").then((mod) => ({
    default: mod.AssetUniverseR3F,
  })),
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

class SceneErrorBoundary extends Component<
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

function StaticOrbitFallback() {
  return (
    <svg
      className="tf-3d-canvas"
      viewBox="0 0 460 460"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="230" cy="230" r="142" stroke="rgba(220,229,216,0.22)" strokeWidth="1.2" />
      <ellipse
        cx="230"
        cy="230"
        rx="184"
        ry="62"
        transform="rotate(-14 230 230)"
        stroke="rgba(196,154,88,0.42)"
        strokeWidth="1.4"
      />
      <ellipse
        cx="230"
        cy="230"
        rx="168"
        ry="84"
        transform="rotate(24 230 230)"
        stroke="rgba(184,111,75,0.28)"
        strokeWidth="1.1"
      />
      <circle cx="230" cy="230" r="56" fill="rgba(30,61,48,0.85)" stroke="rgba(196,154,88,0.5)" strokeWidth="1.5" />
      <circle cx="378" cy="192" r="7" fill="#c49a58" />
      <circle cx="118" cy="136" r="6" fill="#b86f4b" />
      <circle cx="96" cy="288" r="5.5" fill="#dce5d8" />
      <circle cx="348" cy="316" r="6" fill="#d7c6aa" />
      <circle cx="230" cy="88" r="5" fill="#74866a" />
      <circle cx="242" cy="370" r="5.5" fill="#c49a58" />
    </svg>
  );
}

/**
 * Interactive 3D ASSETIFY Asset Universe Hero Composition.
 * Real-time React Three Fiber WebGL scene with TERRAFORM lighting,
 * 7 distinct floating asset-class geometric forms, orbital paths,
 * pointer-reactive floating glass info panels, WebGL ErrorBoundary,
 * reduced-motion handling, and lightweight static SVG fallback.
 */
export function Hero3DScene() {
  const reduceMotion = useReducedMotion() === true;
  const webglReady = useSyncExternalStore(
    emptySubscribe,
    detectWebGL,
    () => false,
  );
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-8, 8]), {
    stiffness: 180,
    damping: 22,
  });
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [6, -6]), {
    stiffness: 180,
    damping: 22,
  });

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width - 0.5);
    py.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    px.set(0);
    py.set(0);
  };

  return (
    <div
      className="tf-3d-stage"
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <motion.div
        className="tf-3d-rig"
        style={
          reduceMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
        }
      >
        <div className="tf-3d-glow" aria-hidden="true" />

        <div className="tf-3d-r3f-wrap">
          {webglReady ? (
            <SceneErrorBoundary fallback={<StaticOrbitFallback />}>
              <Suspense fallback={<StaticOrbitFallback />}>
                <LazyAssetUniverseR3F reduceMotion={reduceMotion} />
              </Suspense>
            </SceneErrorBoundary>
          ) : (
            <StaticOrbitFallback />
          )}
        </div>

        {/* Layered 3D floating glass info panels */}
        <motion.div
          className="tf-3d-card tf-3d-card-main"
          style={{ transform: "translateZ(58px)" }}
          animate={reduceMotion ? undefined : { y: [-5, 5, -5] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden="true"
        >
          <span className="tf-3d-card-icon tone-brass">
            <LineChart size={20} />
          </span>
          <div>
            <small>Asset Universe</small>
            <strong>7 Asset Classes</strong>
          </div>
        </motion.div>

        <motion.div
          className="tf-3d-card tf-3d-card-top"
          style={{ transform: "translateZ(84px)" }}
          animate={reduceMotion ? undefined : { y: [4, -4, 4] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden="true"
        >
          <span className="tf-3d-card-icon tone-terracotta">
            <Building2 size={18} />
          </span>
          <div>
            <small>Real Estate</small>
            <strong>Due Diligence</strong>
          </div>
        </motion.div>

        <motion.div
          className="tf-3d-card tf-3d-card-left"
          style={{ transform: "translateZ(46px)" }}
          animate={reduceMotion ? undefined : { y: [-4, 4, -4] }}
          transition={{ duration: 7.2, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden="true"
        >
          <span className="tf-3d-card-icon tone-gold">
            <Coins size={18} />
          </span>
          <div>
            <small>Gold &amp; Funds</small>
            <strong>Cost Clarity</strong>
          </div>
        </motion.div>

        <motion.div
          className="tf-3d-card tf-3d-card-bottom"
          style={{ transform: "translateZ(72px)" }}
          animate={reduceMotion ? undefined : { y: [4, -5, 4] }}
          transition={{ duration: 6.1, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden="true"
        >
          <span className="tf-3d-card-icon tone-sage">
            <ShieldCheck size={18} />
          </span>
          <div>
            <small>Safe Practice</small>
            <strong>Virtual Sandbox</strong>
          </div>
          <Sparkles size={14} className="tf-3d-spark" />
        </motion.div>
      </motion.div>
    </div>
  );
}
