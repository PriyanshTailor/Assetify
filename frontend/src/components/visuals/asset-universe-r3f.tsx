"use client";

import { Float, Line } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";

type AssetNodeDef = {
  id: string;
  angle: number;
  radius: number;
  yOffset: number;
  color: string;
  emissive: string;
  scale: number;
  shape:
    | "tower"
    | "torus"
    | "octahedron"
    | "diamond"
    | "bars"
    | "nested"
    | "dodecahedron";
};

const ASSET_NODES: AssetNodeDef[] = [
  {
    id: "real_estate",
    angle: 0.25,
    radius: 2.05,
    yOffset: 0.42,
    color: "#b86f4b",
    emissive: "#5a2f1c",
    scale: 1,
    shape: "tower",
  },
  {
    id: "gold",
    angle: 1.15,
    radius: 1.85,
    yOffset: 0.68,
    color: "#c49a58",
    emissive: "#6b4e1f",
    scale: 1,
    shape: "octahedron",
  },
  {
    id: "stocks",
    angle: 2.05,
    radius: 2.1,
    yOffset: -0.25,
    color: "#dce5d8",
    emissive: "#3b5748",
    scale: 1,
    shape: "bars",
  },
  {
    id: "mutual_funds",
    angle: 2.95,
    radius: 1.9,
    yOffset: 0.2,
    color: "#74866a",
    emissive: "#283929",
    scale: 1,
    shape: "nested",
  },
  {
    id: "automobiles",
    angle: 3.85,
    radius: 2.12,
    yOffset: -0.48,
    color: "#8ea083",
    emissive: "#2e4132",
    scale: 1,
    shape: "torus",
  },
  {
    id: "luxury_goods",
    angle: 4.75,
    radius: 1.92,
    yOffset: 0.45,
    color: "#d7c6aa",
    emissive: "#5b4a2f",
    scale: 1,
    shape: "diamond",
  },
  {
    id: "cryptocurrency",
    angle: 5.58,
    radius: 2.05,
    yOffset: -0.35,
    color: "#d9b471",
    emissive: "#5e461d",
    scale: 0.95,
    shape: "dodecahedron",
  },
];

function createOrbitPoints(
  radiusX: number,
  radiusZ: number,
  tiltX: number,
  tiltZ: number,
  segments = 96,
): [number, number, number][] {
  const euler = new THREE.Euler(tiltX, 0, tiltZ);
  const points: [number, number, number][] = [];
  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const v = new THREE.Vector3(
      Math.cos(theta) * radiusX,
      0,
      Math.sin(theta) * radiusZ,
    ).applyEuler(euler);
    points.push([v.x, v.y, v.z]);
  }
  return points;
}

function AssetNodeMesh({
  node,
  reduceMotion,
}: {
  node: AssetNodeDef;
  reduceMotion: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Group>(null);
  const basePos = useMemo<[number, number, number]>(
    () => [
      Math.cos(node.angle) * node.radius,
      node.yOffset,
      Math.sin(node.angle) * node.radius,
    ],
    [node.angle, node.radius, node.yOffset],
  );

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const targetScale = hovered ? node.scale * 1.24 : node.scale;
    meshRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      Math.min(delta * 6, 1),
    );
    if (!reduceMotion) {
      meshRef.current.rotation.y += delta * 0.45;
    }
  });

  const materialProps = {
    color: node.color,
    emissive: node.emissive,
    emissiveIntensity: hovered ? 0.6 : 0.25,
    metalness: 0.48,
    roughness: 0.28,
  };

  return (
    <group>
      {/* Subtle connector spoke back to the central asset globe */}
      <Line
        points={[
          [0, 0, 0],
          basePos,
        ]}
        color={hovered ? "#c49a58" : "#d7c6aa"}
        transparent
        opacity={hovered ? 0.55 : 0.16}
        lineWidth={1}
      />

      <group position={basePos}>
        <Float
          speed={reduceMotion ? 0 : 1.4}
          rotationIntensity={reduceMotion ? 0 : 0.18}
          floatIntensity={reduceMotion ? 0 : 0.22}
        >
          <group
            ref={meshRef}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHovered(true);
            }}
            onPointerOut={() => setHovered(false)}
          >
            {node.shape === "tower" && (
              <group>
                <mesh position={[-0.08, -0.02, 0]}>
                  <boxGeometry args={[0.14, 0.34, 0.14]} />
                  <meshStandardMaterial {...materialProps} />
                </mesh>
                <mesh position={[0.09, -0.07, 0.04]}>
                  <boxGeometry args={[0.14, 0.24, 0.14]} />
                  <meshStandardMaterial {...materialProps} />
                </mesh>
              </group>
            )}
            {node.shape === "octahedron" && (
              <mesh>
                <octahedronGeometry args={[0.2, 0]} />
                <meshStandardMaterial {...materialProps} metalness={0.78} roughness={0.18} />
              </mesh>
            )}
            {node.shape === "bars" && (
              <group>
                <mesh position={[-0.12, -0.08, 0]}>
                  <boxGeometry args={[0.08, 0.16, 0.08]} />
                  <meshStandardMaterial {...materialProps} />
                </mesh>
                <mesh position={[0, -0.02, 0]}>
                  <boxGeometry args={[0.08, 0.28, 0.08]} />
                  <meshStandardMaterial {...materialProps} />
                </mesh>
                <mesh position={[0.12, 0.04, 0]}>
                  <boxGeometry args={[0.08, 0.4, 0.08]} />
                  <meshStandardMaterial {...materialProps} />
                </mesh>
              </group>
            )}
            {node.shape === "nested" && (
              <group>
                <mesh>
                  <sphereGeometry args={[0.11, 16, 16]} />
                  <meshStandardMaterial {...materialProps} />
                </mesh>
                <mesh rotation={[Math.PI / 3, 0, 0.4]}>
                  <torusGeometry args={[0.2, 0.026, 10, 32]} />
                  <meshStandardMaterial color="#dce5d8" metalness={0.5} roughness={0.25} />
                </mesh>
              </group>
            )}
            {node.shape === "torus" && (
              <mesh rotation={[0.5, 0.3, 0]}>
                <torusGeometry args={[0.16, 0.055, 12, 28]} />
                <meshStandardMaterial {...materialProps} />
              </mesh>
            )}
            {node.shape === "diamond" && (
              <mesh scale={[0.85, 1.25, 0.85]}>
                <octahedronGeometry args={[0.17, 0]} />
                <meshStandardMaterial {...materialProps} metalness={0.7} roughness={0.14} />
              </mesh>
            )}
            {node.shape === "dodecahedron" && (
              <mesh>
                <dodecahedronGeometry args={[0.18, 0]} />
                <meshStandardMaterial {...materialProps} metalness={0.62} roughness={0.22} />
              </mesh>
            )}

            {/* Small halo glow ring */}
            <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
              <ringGeometry args={[0.26, 0.285, 24]} />
              <meshBasicMaterial
                color={node.color}
                transparent
                opacity={hovered ? 0.55 : 0.16}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        </Float>
      </group>
    </group>
  );
}

function UniverseCore({ reduceMotion }: { reduceMotion: boolean }) {
  const rootRef = useRef<THREE.Group>(null);
  const coreWireRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  const orbitOne = useMemo(() => createOrbitPoints(2.05, 1.98, 0.22, -0.18), []);
  const orbitTwo = useMemo(() => createOrbitPoints(2.38, 1.65, -0.58, 0.34), []);
  const orbitThree = useMemo(() => createOrbitPoints(1.62, 1.62, 0.92, 0.15), []);

  // Deterministic orbital dust cloud (no Math.random in render)
  const particleGeometry = useMemo(() => {
    const count = 42;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.4 + ((i * 37) % 100) / 100 * 1.15;
      positions[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      positions[i * 3 + 1] = Math.cos(phi) * r * 0.72;
      positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  useFrame((state, delta) => {
    if (!rootRef.current) return;
    if (!reduceMotion) {
      rootRef.current.rotation.y += delta * 0.14;
      const targetX = state.pointer.y * -0.16;
      const targetZ = state.pointer.x * 0.08;
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        targetX,
        Math.min(delta * 3, 1),
      );
      rootRef.current.rotation.z = THREE.MathUtils.lerp(
        rootRef.current.rotation.z,
        targetZ,
        Math.min(delta * 3, 1),
      );
      if (coreWireRef.current) {
        coreWireRef.current.rotation.y -= delta * 0.18;
      }
      if (ringRef.current) {
        ringRef.current.rotation.z += delta * 0.1;
      }
    }
  });

  return (
    <group ref={rootRef}>
      {/* Central Forest dimensional core */}
      <mesh>
        <icosahedronGeometry args={[0.78, 2]} />
        <meshStandardMaterial
          color="#1e3d30"
          emissive="#10241c"
          emissiveIntensity={0.45}
          roughness={0.42}
          metalness={0.35}
        />
      </mesh>

      {/* Outer Brass geodesic wireframe */}
      <mesh ref={coreWireRef}>
        <icosahedronGeometry args={[0.96, 1]} />
        <meshBasicMaterial color="#c49a58" wireframe transparent opacity={0.34} />
      </mesh>

      {/* Sculpted equatorial brass & sage rings */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.25, 0.2, 0]}>
        <torusGeometry args={[1.28, 0.014, 10, 72]} />
        <meshStandardMaterial
          color="#c49a58"
          emissive="#705121"
          emissiveIntensity={0.35}
          metalness={0.82}
          roughness={0.22}
        />
      </mesh>
      <mesh rotation={[Math.PI / 3.1, -0.45, 0.25]}>
        <torusGeometry args={[1.44, 0.008, 8, 72]} />
        <meshBasicMaterial color="#dce5d8" transparent opacity={0.28} />
      </mesh>

      {/* Thin connected orbital paths */}
      <Line points={orbitOne} color="#c49a58" transparent opacity={0.32} lineWidth={1.1} />
      <Line points={orbitTwo} color="#dce5d8" transparent opacity={0.2} lineWidth={1} />
      <Line points={orbitThree} color="#b86f4b" transparent opacity={0.18} lineWidth={0.9} />

      {/* 7 floating asset-class geometric objects */}
      {ASSET_NODES.map((node) => (
        <AssetNodeMesh key={node.id} node={node} reduceMotion={reduceMotion} />
      ))}

      {/* Subtle brass/sand orbital dust nodes */}
      <points geometry={particleGeometry}>
        <pointsMaterial
          color="#d7c6aa"
          size={0.045}
          transparent
          opacity={0.72}
          sizeAttenuation
        />
      </points>
    </group>
  );
}

export function AssetUniverseR3F({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.65, 5.4], fov: 38 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      style={{ width: "100%", height: "100%" }}
      role="img"
      aria-label="Interactive 3D ASSETIFY Asset Universe showing seven connected asset classes"
    >
      <ambientLight intensity={0.72} color="#f5efe2" />
      <directionalLight position={[4, 5, 5]} intensity={1.7} color="#f2d6a0" />
      <directionalLight position={[-4, -2, -3]} intensity={0.9} color="#8fb39a" />
      <pointLight position={[0, 0, 2.5]} intensity={0.85} color="#c49a58" distance={8} />
      <UniverseCore reduceMotion={reduceMotion} />
    </Canvas>
  );
}
