"use client";

import { Float, Line } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

export type Module3DVariant = "dashboard" | "assets" | "tools";

const BEAD_COLORS = [
  "#b86f4b",
  "#c49a58",
  "#dce5d8",
  "#74866a",
  "#8ea083",
  "#d7c6aa",
  "#d9b471",
];

function DashboardMiniGlobe({ reduceMotion }: { reduceMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const ringPoints = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      pts.push([Math.cos(a) * 1.48, Math.sin(a) * 0.25, Math.sin(a) * 1.48]);
    }
    return pts;
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current || reduceMotion) return;
    groupRef.current.rotation.y += delta * 0.22;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      state.pointer.y * -0.18,
      Math.min(delta * 3, 1),
    );
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.14;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <icosahedronGeometry args={[0.72, 1]} />
        <meshStandardMaterial
          color="#244638"
          emissive="#10241c"
          emissiveIntensity={0.4}
          roughness={0.38}
          metalness={0.35}
        />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.88, 1]} />
        <meshBasicMaterial color="#c49a58" wireframe transparent opacity={0.35} />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2.2, 0.2, 0]}>
        <torusGeometry args={[1.18, 0.018, 8, 56]} />
        <meshStandardMaterial color="#c49a58" metalness={0.8} roughness={0.22} />
      </mesh>
      <Line points={ringPoints} color="#dce5d8" transparent opacity={0.3} lineWidth={1} />
      {BEAD_COLORS.map((color, i) => {
        const angle = (i / BEAD_COLORS.length) * Math.PI * 2;
        return (
          <mesh
            key={color}
            position={[
              Math.cos(angle) * 1.48,
              Math.sin(angle) * 0.25,
              Math.sin(angle) * 1.48,
            ]}
          >
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial color={color} metalness={0.45} roughness={0.25} />
          </mesh>
        );
      })}
    </group>
  );
}

function AssetsSculptureCluster({ reduceMotion }: { reduceMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!groupRef.current || reduceMotion) return;
    groupRef.current.rotation.y += delta * 0.18;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      state.pointer.y * -0.14,
      Math.min(delta * 3, 1),
    );
  });

  return (
    <group ref={groupRef}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.38, 0.018, 8, 64]} />
        <meshStandardMaterial color="#c49a58" metalness={0.78} roughness={0.22} />
      </mesh>
      <mesh rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[1.05, 0.012, 8, 56]} />
        <meshBasicMaterial color="#dce5d8" transparent opacity={0.32} />
      </mesh>

      <Float speed={reduceMotion ? 0 : 1.5} floatIntensity={reduceMotion ? 0 : 0.2}>
        {/* Gold octahedron centerpiece */}
        <mesh position={[0, 0.1, 0]}>
          <octahedronGeometry args={[0.42, 0]} />
          <meshStandardMaterial color="#c49a58" metalness={0.82} roughness={0.18} />
        </mesh>
        {/* Real estate tower */}
        <mesh position={[-1.08, 0.12, 0.48]}>
          <boxGeometry args={[0.28, 0.68, 0.28]} />
          <meshStandardMaterial color="#b86f4b" metalness={0.4} roughness={0.35} />
        </mesh>
        {/* Crypto dodecahedron */}
        <mesh position={[1.05, 0.25, -0.35]}>
          <dodecahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial color="#d7c6aa" metalness={0.6} roughness={0.25} />
        </mesh>
        {/* Automobile torus */}
        <mesh position={[0.45, -0.45, 1.05]} rotation={[0.5, 0.4, 0]}>
          <torusGeometry args={[0.24, 0.08, 10, 24]} />
          <meshStandardMaterial color="#74866a" metalness={0.45} roughness={0.3} />
        </mesh>
        {/* Mutual fund sphere */}
        <mesh position={[-0.45, 0.48, -0.95]}>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshStandardMaterial color="#dce5d8" metalness={0.4} roughness={0.28} />
        </mesh>
      </Float>
    </group>
  );
}

function ToolsBalanceSculpture({ reduceMotion }: { reduceMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!groupRef.current || reduceMotion) return;
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.35) * 0.38;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      0.16 + state.pointer.y * -0.1,
      Math.min(delta * 3, 1),
    );
  });

  return (
    <group ref={groupRef} position={[0, -0.15, 0]}>
      {/* Ascending architectural columns (compounding & scenario comparison) */}
      <mesh position={[-0.68, -0.25, 0]}>
        <boxGeometry args={[0.38, 0.72, 0.38]} />
        <meshStandardMaterial color="#74866a" roughness={0.35} metalness={0.32} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[0.38, 1.32, 0.38]} />
        <meshStandardMaterial color="#244638" roughness={0.32} metalness={0.38} />
      </mesh>
      <mesh position={[0.68, 0.36, 0]}>
        <boxGeometry args={[0.38, 1.94, 0.38]} />
        <meshStandardMaterial color="#c49a58" roughness={0.24} metalness={0.72} />
      </mesh>

      {/* Delicate calibration frame ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.62, 0]}>
        <torusGeometry args={[1.25, 0.018, 8, 56]} />
        <meshStandardMaterial color="#b86f4b" metalness={0.55} roughness={0.3} />
      </mesh>
      <Float speed={reduceMotion ? 0 : 1.4} floatIntensity={reduceMotion ? 0 : 0.16}>
        <mesh position={[0.68, 1.54, 0]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial color="#d7c6aa" metalness={0.75} roughness={0.2} />
        </mesh>
      </Float>
    </group>
  );
}

export function Module3DR3F({
  variant,
  reduceMotion,
}: {
  variant: Module3DVariant;
  reduceMotion: boolean;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.45, 4.15], fov: 38 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      style={{ width: "100%", height: "100%" }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.82} color="#f5efe2" />
      <directionalLight position={[4, 5, 4]} intensity={1.65} color="#f2d6a0" />
      <directionalLight position={[-4, -1, -2]} intensity={0.85} color="#8fb39a" />
      {variant === "dashboard" && <DashboardMiniGlobe reduceMotion={reduceMotion} />}
      {variant === "assets" && <AssetsSculptureCluster reduceMotion={reduceMotion} />}
      {variant === "tools" && <ToolsBalanceSculpture reduceMotion={reduceMotion} />}
    </Canvas>
  );
}
