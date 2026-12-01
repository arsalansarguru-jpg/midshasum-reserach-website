"use client";

import { Environment, Lightformer, View } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { SpatialErrorBoundary } from "@/components/spatial/spatial-viewport";

const MAT = {
  obsidian: { color: "#11161d", metalness: 0.94, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.1 },
  titanium: { color: "#4e5d6c", metalness: 0.9, roughness: 0.24, clearcoat: 0.7 },
  chrome: { color: "#8ea0b0", metalness: 0.96, roughness: 0.12, clearcoat: 0.9 },
  gold: { color: "#c9a227", metalness: 0.92, roughness: 0.18, clearcoat: 0.8 },
  brightGold: { color: "#e1c46b", metalness: 0.9, roughness: 0.16, emissive: "#4d3006", emissiveIntensity: 0.45 },
  glass: { color: "#cfe0ee", metalness: 0.05, roughness: 0.08, transmission: 0.7, transparent: true, opacity: 0.48, ior: 1.48 }
};

function ExhibitLighting() {
  return (
    <>
      <color attach="background" args={["#06090f"]} />
      <ambientLight intensity={0.38} />
      <directionalLight position={[-4, 5, 5]} intensity={2.6} color="#fff2d6" />
      <directionalLight position={[4, -2, -4]} intensity={1.5} color="#7ea0be" />
      <pointLight position={[0, 1.5, 3]} intensity={3.2} color="#c9a227" distance={10} />
      <Environment resolution={64} frames={1} background={false}>
        <Lightformer form="rect" intensity={2.4} color="#fff4dc" position={[-3, 3, 2]} scale={[4, 2, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#9bb8d4" position={[3, -1, -2]} scale={[4, 2, 1]} />
      </Environment>
    </>
  );
}

// 01 — Artificial Intelligence: 3D Multi-Layer Neural Tensor Graph + Travelling Signal Pulses
function NeuralTensorExhibit({ hovered, reduced }: { hovered: boolean; reduced: boolean }) {
  const root = useRef<THREE.Group>(null);
  const pulses = useRef<Array<THREE.Mesh | null>>([]);
  const nodes = useMemo(
    () => [
      [-1.0, 0.7, 0.2], [-1.0, 0, -0.2], [-1.0, -0.7, 0.2],
      [0, 0.9, -0.2], [0, 0.3, 0.3], [0, -0.3, -0.2], [0, -0.9, 0.2],
      [1.0, 0.6, -0.2], [1.0, 0, 0.25], [1.0, -0.6, -0.2]
    ] as [number, number, number][],
    []
  );
  const edges = useMemo(
    () => [
      [0, 3], [0, 4], [1, 4], [1, 5], [2, 5], [2, 6],
      [3, 7], [4, 7], [4, 8], [5, 8], [5, 9], [6, 9]
    ] as [number, number][],
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (root.current && !reduced) {
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, hovered ? 0.45 : Math.sin(t * 0.4) * 0.28, 4, delta);
      root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, hovered ? -0.15 : 0.08, 4, delta);
    }
    if (!reduced) {
      pulses.current.forEach((m, i) => {
        if (!m) return;
        const [aIdx, bIdx] = edges[i % edges.length];
        const a = nodes[aIdx];
        const b = nodes[bIdx];
        const p = (t * 0.65 + i * 0.21) % 1;
        m.position.set(a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p);
      });
    }
  });

  return (
    <group ref={root}>
      {[-1.0, 0, 1.0].map((x, idx) => (
        <mesh key={idx} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[1.45, 2.1, 0.03]} />
          <meshPhysicalMaterial {...MAT.glass} />
        </mesh>
      ))}
      {nodes.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.095, 16, 16]} />
          <meshPhysicalMaterial {...(i >= 3 && i <= 6 ? MAT.gold : MAT.chrome)} />
        </mesh>
      ))}
      {edges.map(([aIdx, bIdx], i) => {
        const a = new THREE.Vector3(...nodes[aIdx]);
        const b = new THREE.Vector3(...nodes[bIdx]);
        const mid = a.clone().add(b).multiplyScalar(0.5);
        const dir = b.clone().sub(a);
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        return (
          <mesh key={i} position={mid} quaternion={quat}>
            <cylinderGeometry args={[0.012, 0.012, dir.length(), 8]} />
            <meshPhysicalMaterial {...MAT.titanium} />
          </mesh>
        );
      })}
      {edges.slice(0, 6).map((_, i) => (
        <mesh key={i} ref={(n) => { pulses.current[i] = n; }}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshPhysicalMaterial {...MAT.brightGold} />
        </mesh>
      ))}
    </group>
  );
}

// 02 — Computational Intelligence: Non-Convex Optimization Manifold + Descending Solver Agents
function OptimizationExhibit({ hovered, reduced }: { hovered: boolean; reduced: boolean }) {
  const root = useRef<THREE.Group>(null);
  const agents = useRef<Array<THREE.Mesh | null>>([]);
  const geom = useMemo(() => new THREE.PlaneGeometry(2.6, 2.6, 28, 28), []);

  useEffect(() => () => geom.dispose(), [geom]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const r = Math.sqrt(x * x + y * y);
      const z = (r * r * 0.22 - 0.55) + Math.sin(x * 3.1 + t * (reduced ? 0 : 1.1)) * Math.cos(y * 3.1 - t * (reduced ? 0 : 0.8)) * 0.16;
      pos.setZ(i, z);
    }
    pos.needsUpdate = true;
    geom.computeVertexNormals();

    if (root.current && !reduced) {
      root.current.rotation.z += delta * (hovered ? 0.35 : 0.14);
      root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, hovered ? -0.92 : -1.05, 4, delta);
    }
    if (!reduced) {
      agents.current.forEach((m, i) => {
        if (!m) return;
        const p = (t * 0.28 + i / 5) % 1;
        const rad = (1 - p) * 1.15;
        const ang = i * 1.25 + p * 4.5;
        const x = Math.cos(ang) * rad;
        const y = Math.sin(ang) * rad;
        const z = rad * rad * 0.22 - 0.48;
        m.position.set(x, y, z);
      });
    }
  });

  return (
    <group ref={root} rotation={[-1.05, 0.1, 0.2]}>
      <mesh geometry={geom}>
        <meshPhysicalMaterial {...MAT.obsidian} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geom} position={[0, 0, 0.015]}>
        <meshBasicMaterial color="#c9a227" wireframe transparent opacity={0.42} />
      </mesh>
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={i} ref={(n) => { agents.current[i] = n; }}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshPhysicalMaterial {...MAT.brightGold} />
        </mesh>
      ))}
    </group>
  );
}

// 03 — Advanced Engineering: Exploded Precision Planetary & Axial Mechanical Assembly
function MechanicalAssemblyExhibit({ hovered, reduced }: { hovered: boolean; reduced: boolean }) {
  const root = useRef<THREE.Group>(null);
  const frontRing = useRef<THREE.Group>(null);
  const midGear = useRef<THREE.Group>(null);
  const rearHousing = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const spread = hovered ? 0.52 : 0.12;
    if (frontRing.current) frontRing.current.position.z = THREE.MathUtils.damp(frontRing.current.position.z, 0.45 + spread, 5, delta);
    if (rearHousing.current) rearHousing.current.position.z = THREE.MathUtils.damp(rearHousing.current.position.z, -0.45 - spread, 5, delta);
    if (!reduced) {
      if (frontRing.current) frontRing.current.rotation.z += delta * 0.45;
      if (midGear.current) midGear.current.rotation.z -= delta * 0.65;
      if (rearHousing.current) rearHousing.current.rotation.z += delta * 0.2;
      if (root.current) root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, hovered ? 0.55 : 0.35, 4, delta);
    }
  });

  return (
    <group ref={root} rotation={[0.25, 0.35, 0]}>
      {/* Central Drive Shaft */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 2.2, 24]} />
        <meshPhysicalMaterial {...MAT.gold} />
      </mesh>
      {/* Front Stator Collar */}
      <group ref={frontRing} position={[0, 0, 0.45]}>
        <mesh><torusGeometry args={[0.82, 0.06, 12, 48]} /><meshPhysicalMaterial {...MAT.chrome} /></mesh>
        {Array.from({ length: 8 }, (_, i) => (
          <mesh key={i} position={[Math.cos((i / 8) * Math.PI * 2) * 0.52, Math.sin((i / 8) * Math.PI * 2) * 0.52, 0]} rotation={[0, 0, (i / 8) * Math.PI * 2]}>
            <boxGeometry args={[0.42, 0.08, 0.05]} />
            <meshPhysicalMaterial {...MAT.titanium} />
          </mesh>
        ))}
      </group>
      {/* Center Planetary Rotor */}
      <group ref={midGear}>
        <mesh><torusGeometry args={[0.98, 0.08, 12, 48]} /><meshPhysicalMaterial {...MAT.obsidian} /></mesh>
        <mesh><torusGeometry args={[0.62, 0.04, 10, 36]} /><meshPhysicalMaterial {...MAT.gold} /></mesh>
      </group>
      {/* Rear Housing */}
      <group ref={rearHousing} position={[0, 0, -0.45]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.92, 0.92, 0.22, 36, 1, true]} /><meshPhysicalMaterial {...MAT.titanium} side={THREE.DoubleSide} /></mesh>
      </group>
    </group>
  );
}

// 04 — Quantum Computing: Cryogenic Dilution Refrigerator Chandelier
function QuantumCryostatExhibit({ hovered, reduced }: { hovered: boolean; reduced: boolean }) {
  const root = useRef<THREE.Group>(null);
  const qubit = useRef<THREE.Mesh>(null);
  const stages = [
    { y: 0.95, r: 0.95 },
    { y: 0.42, r: 0.76 },
    { y: -0.1, r: 0.58 },
    { y: -0.58, r: 0.4 }
  ];

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (root.current && !reduced) {
      root.current.rotation.y += delta * (hovered ? 0.55 : 0.22);
      root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, hovered ? 0.28 : 0.16, 4, delta);
    }
    if (qubit.current && !reduced) {
      const s = 1 + Math.sin(t * 2.6) * 0.14;
      qubit.current.scale.setScalar(s);
    }
  });

  return (
    <group ref={root} rotation={[0.16, 0.2, 0]}>
      {stages.map((st, idx) => (
        <mesh key={idx} position={[0, st.y, 0]}>
          <cylinderGeometry args={[st.r, st.r, 0.045, 36]} />
          <meshPhysicalMaterial {...(idx % 2 === 0 ? MAT.gold : MAT.chrome)} />
        </mesh>
      ))}
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.34, 0.18, Math.sin(a) * 0.34]}>
            <cylinderGeometry args={[0.018, 0.018, 1.55, 8]} />
            <meshPhysicalMaterial {...MAT.titanium} />
          </mesh>
        );
      })}
      <mesh ref={qubit} position={[0, -0.95, 0]}>
        <octahedronGeometry args={[0.2, 0]} />
        <meshPhysicalMaterial {...MAT.brightGold} />
      </mesh>
    </group>
  );
}

// 05 — Autonomous Systems: 3-Axis Stabilized Sensor Gimbal + LiDAR Sweep
function AutonomousGimbalExhibit({ hovered, reduced }: { hovered: boolean; reduced: boolean }) {
  const outer = useRef<THREE.Mesh>(null);
  const mid = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (!reduced) {
      const mult = hovered ? 1.8 : 1.0;
      if (outer.current) outer.current.rotation.y += delta * 0.35 * mult;
      if (mid.current) mid.current.rotation.x += delta * 0.48 * mult;
      if (inner.current) {
        inner.current.rotation.y = Math.sin(t * 1.1) * 0.6;
        inner.current.rotation.z += delta * 0.3;
      }
    }
  });

  return (
    <group>
      <mesh ref={outer}><torusGeometry args={[1.05, 0.04, 12, 48]} /><meshPhysicalMaterial {...MAT.obsidian} /></mesh>
      <mesh ref={mid} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.82, 0.035, 12, 48]} /><meshPhysicalMaterial {...MAT.chrome} /></mesh>
      <group ref={inner}>
        <mesh><sphereGeometry args={[0.32, 24, 24]} /><meshPhysicalMaterial {...MAT.glass} /></mesh>
        <mesh position={[0, 0, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.28, 0.7, 24, 1, true]} />
          <meshBasicMaterial color="#c9a227" wireframe transparent opacity={0.45} />
        </mesh>
      </group>
    </group>
  );
}

// 06 — Scientific Computing: Coupled Molecular / Fluid Grid Simulation
function MolecularGridExhibit({ hovered, reduced }: { hovered: boolean; reduced: boolean }) {
  const root = useRef<THREE.Group>(null);
  const spheres = useRef<Array<THREE.Mesh | null>>([]);
  const coords = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          pts.push([x * 0.62, y * 0.62, z * 0.62]);
        }
      }
    }
    return pts;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (root.current && !reduced) {
      root.current.rotation.y += delta * (hovered ? 0.45 : 0.2);
      root.current.rotation.x = 0.35;
    }
    if (!reduced) {
      spheres.current.forEach((m, i) => {
        if (!m) return;
        const [bx, by, bz] = coords[i];
        const wave = Math.sin(t * 2.1 + bx * 2.2 + bz * 1.8) * (hovered ? 0.14 : 0.08);
        m.position.set(bx, by + wave, bz);
      });
    }
  });

  return (
    <group ref={root} rotation={[0.35, 0.4, 0]}>
      {coords.map((pos, i) => (
        <mesh key={i} ref={(n) => { spheres.current[i] = n; }} position={pos}>
          <sphereGeometry args={[i === 13 ? 0.16 : 0.085, 14, 14]} />
          <meshPhysicalMaterial {...(i % 4 === 0 ? MAT.gold : MAT.chrome)} />
        </mesh>
      ))}
    </group>
  );
}

// 07 — Emerging Technologies: Photonic Crystal Prism & Laser Waveguide Array
function PhotonicCrystalExhibit({ hovered, reduced }: { hovered: boolean; reduced: boolean }) {
  const root = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (root.current && !reduced) {
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, hovered ? 0.6 : Math.sin(t * 0.35) * 0.35, 4, delta);
      root.current.rotation.x = 0.22;
    }
  });

  return (
    <group ref={root} rotation={[0.22, 0.3, 0]}>
      {[-0.55, 0, 0.55].map((x, idx) => (
        <mesh key={idx} position={[x, idx * 0.12 - 0.12, 0]} rotation={[0, 0.35, 0]}>
          <boxGeometry args={[0.26, 1.65, 0.95]} />
          <meshPhysicalMaterial {...MAT.glass} />
        </mesh>
      ))}
      {[-0.3, 0, 0.3].map((y, idx) => (
        <mesh key={idx} position={[0, y, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.018, 0.018, 2.4, 8]} />
          <meshPhysicalMaterial {...MAT.brightGold} />
        </mesh>
      ))}
    </group>
  );
}

// 08 — Complex Systems: Geodesic Global Network & Propagation Arcs
function GlobalNetworkExhibit({ hovered, reduced }: { hovered: boolean; reduced: boolean }) {
  const root = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (root.current && !reduced) {
      root.current.rotation.y += delta * (hovered ? 0.45 : 0.18);
    }
  });

  return (
    <group ref={root} rotation={[0.25, 0, 0.1]}>
      <mesh>
        <icosahedronGeometry args={[0.92, 2]} />
        <meshPhysicalMaterial {...MAT.obsidian} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.94, 2]} />
        <meshBasicMaterial color="#c9a227" wireframe transparent opacity={0.48} />
      </mesh>
      <mesh rotation={[0.5, 0.2, 0]}>
        <torusGeometry args={[1.22, 0.016, 8, 64]} />
        <meshPhysicalMaterial {...MAT.brightGold} />
      </mesh>
      <mesh rotation={[-0.6, 0.5, 0]}>
        <torusGeometry args={[1.32, 0.012, 8, 64]} />
        <meshPhysicalMaterial {...MAT.chrome} />
      </mesh>
    </group>
  );
}

function ExhibitScene({ id, hovered, reduced }: { id: string; hovered: boolean; reduced: boolean }) {
  switch (id) {
    case "artificial-intelligence":
      return <NeuralTensorExhibit hovered={hovered} reduced={reduced} />;
    case "computational-intelligence":
      return <OptimizationExhibit hovered={hovered} reduced={reduced} />;
    case "advanced-engineering":
      return <MechanicalAssemblyExhibit hovered={hovered} reduced={reduced} />;
    case "quantum-computing":
      return <QuantumCryostatExhibit hovered={hovered} reduced={reduced} />;
    case "autonomous-systems":
      return <AutonomousGimbalExhibit hovered={hovered} reduced={reduced} />;
    case "scientific-computing":
      return <MolecularGridExhibit hovered={hovered} reduced={reduced} />;
    case "emerging-technologies":
      return <PhotonicCrystalExhibit hovered={hovered} reduced={reduced} />;
    default:
      return <GlobalNetworkExhibit hovered={hovered} reduced={reduced} />;
  }
}

export function FrontierExhibitCardView({
  id,
  hovered,
  reducedMotion,
}: {
  id: string;
  hovered: boolean;
  reducedMotion: boolean;
}) {
  return (
    <View className="absolute inset-0 h-full w-full">
      <ExhibitLighting />
      <ExhibitScene id={id} hovered={hovered} reduced={reducedMotion} />
    </View>
  );
}

export function FrontierGalleryCanvas({
  eventSourceRef,
}: {
  eventSourceRef: React.RefObject<HTMLElement | null>;
}) {
  const [canRenderWebgl, setCanRenderWebgl] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    try {
      const probe = document.createElement("canvas");
      const gl = probe.getContext("webgl2") || probe.getContext("webgl");
      if (gl) setCanRenderWebgl(true);
    } catch {
      setCanRenderWebgl(false);
    }
  }, []);

  if (!canRenderWebgl) return null;

  return (
    <SpatialErrorBoundary>
      <Canvas
        className="pointer-events-none !fixed inset-0 z-20"
        eventSource={eventSourceRef as React.RefObject<HTMLElement>}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 3.6], fov: 38 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      >
        <View.Port />
      </Canvas>
    </SpatialErrorBoundary>
  );
}
