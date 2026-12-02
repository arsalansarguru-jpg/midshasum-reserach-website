"use client";

import {
  AdaptiveDpr,
  ContactShadows,
  Environment,
  Instances,
  Instance,
  Lightformer
} from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { IntelligenceFieldTerrain } from "@/components/spatial/intelligence-field-shader";

export type SpatialVariant =
  | "institution"
  | "research"
  | "technology"
  | "intelligence"
  | "profile"
  | "contact"
  | "legal";

export type SpatialEnvironment = "core" | "research" | "architecture" | "intelligence" | "outlook";

const ENVIRONMENTS: SpatialEnvironment[] = ["core", "research", "architecture", "intelligence", "outlook"];

type SceneProps = {
  compact: boolean;
  progressRef?: React.RefObject<HTMLElement | null>;
  reducedMotion?: boolean;
  initialEnvironment?: SpatialEnvironment;
  evidence?: boolean;
};

// ─── Shared PBR Material Presets ────────────────────────────────────────────

const MAT = {
  blackTitanium: {
    color: "#161b21",
    metalness: 0.96,
    roughness: 0.19,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.45,
  },
  darkTitanium: {
    color: "#2b363d",
    metalness: 0.91,
    roughness: 0.23,
    clearcoat: 0.88,
    clearcoatRoughness: 0.16,
    envMapIntensity: 1.25,
  },
  champagneGold: {
    color: "#c9a227",
    metalness: 0.92,
    roughness: 0.18,
    clearcoat: 0.78,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.55,
  },
  brushedChampagne: {
    color: "#e1c46b",
    metalness: 0.90,
    roughness: 0.26,
    clearcoat: 0.65,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.35,
  },
  steelBlue: {
    color: "#3a4f5c",
    metalness: 0.84,
    roughness: 0.28,
    clearcoat: 0.65,
    envMapIntensity: 1.05,
  },
};

function SpatialOrbitSystem({ reducedMotion, phase = 0 }: { reducedMotion: boolean; phase?: number }) {
  const rig = useRef<THREE.Group>(null);
  const orbitA = useRef<THREE.Group>(null);
  const orbitB = useRef<THREE.Group>(null);
  const orbitC = useRef<THREE.Group>(null);
  const satellites = useRef<Array<THREE.Mesh | null>>([]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion) {
      if (rig.current) {
        rig.current.rotation.y = Math.sin(t * 0.12 + phase) * 0.08;
        rig.current.rotation.x = Math.cos(t * 0.1 + phase) * 0.045;
      }
      if (orbitA.current) orbitA.current.rotation.z += dt * 0.075;
      if (orbitB.current) orbitB.current.rotation.x -= dt * 0.052;
      if (orbitC.current) orbitC.current.rotation.y += dt * 0.09;
      satellites.current.forEach((mesh, i) => {
        if (!mesh) return;
        const a = t * (0.18 + (i % 3) * 0.035) + (i / 8) * Math.PI * 2 + phase;
        const r = i % 2 === 0 ? 2.12 : 2.72;
        mesh.position.set(Math.cos(a) * r, Math.sin(a * 0.72) * 0.62, Math.sin(a) * r * 0.58);
      });
    }
  });

  return (
    <group ref={rig}>
      <group ref={orbitA} rotation={[0.92, 0.16, 0.28]}>
        <mesh>
          <torusGeometry args={[2.52, 0.012, 8, 160]} />
          <meshBasicMaterial color="#c9a227" transparent opacity={0.62} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[2.52, 0.006, 6, 160, Math.PI * 1.28]} />
          <meshBasicMaterial color="#e1c46b" transparent opacity={0.42} />
        </mesh>
      </group>
      <group ref={orbitB} rotation={[0.2, 0.72, 1.04]}>
        <mesh>
          <torusGeometry args={[3.08, 0.009, 7, 160]} />
          <meshBasicMaterial color="#71818d" transparent opacity={0.42} />
        </mesh>
        <mesh rotation={[0, 0, 0.9]}>
          <torusGeometry args={[3.18, 0.004, 6, 160, Math.PI * 0.72]} />
          <meshBasicMaterial color="#c9a227" transparent opacity={0.5} />
        </mesh>
      </group>
      <group ref={orbitC} rotation={[1.28, 0.3, -0.4]}>
        <mesh>
          <torusGeometry args={[1.82, 0.008, 7, 128]} />
          <meshBasicMaterial color="#e1c46b" transparent opacity={0.38} />
        </mesh>
      </group>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} ref={(node) => { satellites.current[i] = node; }}>
          <icosahedronGeometry args={[i % 3 === 0 ? 0.052 : 0.028, 1]} />
          <meshStandardMaterial
            color={i % 3 === 0 ? "#e1c46b" : "#a8b2b8"}
            emissive={i % 3 === 0 ? "#8c6416" : "#26343e"}
            emissiveIntensity={i % 3 === 0 ? 0.8 : 0.24}
            metalness={0.78}
            roughness={0.22}
          />
        </mesh>
      ))}
    </group>
  );
}

function PrecisionRod({
  start,
  end,
  radius = 0.025,
  mat = MAT.darkTitanium,
}: {
  start: THREE.Vector3;
  end: THREE.Vector3;
  radius?: number;
  mat?: object;
}) {
  const dir = useMemo(() => end.clone().sub(start), [end, start]);
  const quat = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()),
    [dir]
  );
  const pos = useMemo(() => start.clone().add(end).multiplyScalar(0.5), [end, start]);
  return (
    <mesh position={pos} quaternion={quat} castShadow>
      <cylinderGeometry args={[radius * 0.8, radius, dir.length(), 10, 1]} />
      <meshPhysicalMaterial {...mat} />
    </mesh>
  );
}

// ─── ENVIRONMENT 1 & 5: THE MIDSHASUM RESEARCH CORE ──────────────────────────
// Asymmetrical, monumental precision-engineered architectural sculpture.
// Layered black titanium cantilevered planes, brushed champagne-gold calibration
// ribs, recessed optical aperture, and an articulated inner polyhedral core.
// ─── ENVIRONMENT 1: ENGINEERED COMPUTATIONAL INTELLIGENCE CORE ───────────────
// Precision multi-tier computational & optical interferometer assembly with
// interactive axial structural reveal, articulated processor rings, glass core,
// and ascending optical data-packet waveguides.

function EngineeredIntelligenceCore({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const root = useRef<THREE.Group>(null);
  const upperCollar = useRef<THREE.Group>(null);
  const lowerCollar = useRef<THREE.Group>(null);
  const bladeRingA = useRef<THREE.Group>(null);
  const bladeRingB = useRef<THREE.Group>(null);
  const innerSpindle = useRef<THREE.Mesh>(null);
  const pulsesRef = useRef<Array<THREE.Mesh | null>>([]);
  const [hovered, setHovered] = useState(false);

  const pylonAngles = useMemo(() => [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2], []);
  const finAngles = useMemo(() => Array.from({ length: 16 }, (_, i) => (i / 16) * Math.PI * 2), []);
  const bladeAngles = useMemo(() => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2), []);
  const pulseConfigs = useMemo(
    () =>
      Array.from({ length: 8 }, (_, i) => ({
        angle: (i / 4) * Math.PI * 0.5 + (i >= 4 ? Math.PI / 4 : 0),
        radius: i < 4 ? 0.54 : 0.36,
        speed: i < 4 ? 0.42 : -0.36,
        offset: i * 0.25,
      })),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (root.current && !reducedMotion) {
      root.current.rotation.y = -0.22 + Math.sin(t * 0.22) * 0.08;
      root.current.rotation.x = 0.14 + Math.cos(t * 0.17) * 0.025;
    }

    // Interactive axial structural reveal on hover/click
    const targetReveal = hovered ? 0.42 : 0.0;
    if (upperCollar.current) {
      upperCollar.current.position.y = THREE.MathUtils.damp(
        upperCollar.current.position.y,
        0.78 + targetReveal,
        5,
        dt
      );
    }
    if (lowerCollar.current) {
      lowerCollar.current.position.y = THREE.MathUtils.damp(
        lowerCollar.current.position.y,
        -0.78 - targetReveal,
        5,
        dt
      );
    }

    // Counter-rotating internal processor rings
    if (!reducedMotion) {
      if (bladeRingA.current) bladeRingA.current.rotation.y += dt * (hovered ? 0.45 : 0.18);
      if (bladeRingB.current) bladeRingB.current.rotation.y -= dt * (hovered ? 0.38 : 0.14);
      if (innerSpindle.current) {
        innerSpindle.current.rotation.y += dt * 0.32;
        innerSpindle.current.rotation.z = Math.sin(t * 0.7) * 0.08;
      }

      // Travelling golden optical data pulses along vertical waveguides
      pulsesRef.current.forEach((mesh, idx) => {
        if (!mesh) return;
        const cfg = pulseConfigs[idx];
        const yNorm = ((t * cfg.speed + cfg.offset) % 1 + 1) % 1;
        mesh.position.y = -1.15 + yNorm * 2.3;
        mesh.position.x = Math.cos(cfg.angle) * cfg.radius;
        mesh.position.z = Math.sin(cfg.angle) * cfg.radius;
      });
    }
  });

  return (
    <group
      ref={root}
      rotation={[0.14, -0.22, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        setHovered((v) => !v);
      }}
    >
      {/* 4 Precision Titanium Structural Pylons & Optical Waveguide Buses */}
      {pylonAngles.map((ang, i) => (
        <group key={i} rotation={[0, ang, 0]}>
          <mesh position={[1.08, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.12, 2.75, 0.22]} />
            <meshPhysicalMaterial {...MAT.blackTitanium} />
          </mesh>
          <mesh position={[0.98, 0, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 2.52, 10]} />
            <meshPhysicalMaterial {...MAT.champagneGold} />
          </mesh>
        </group>
      ))}

      {/* Central Translucent Architectural Glass Resonator Chamber */}
      <mesh>
        <cylinderGeometry args={[0.66, 0.66, 2.15, 36, 1, true]} />
        <meshPhysicalMaterial
          color="#d4e0ea"
          metalness={0.05}
          roughness={0.08}
          transmission={0.72}
          transparent
          opacity={0.42}
          ior={1.48}
          thickness={0.45}
          envMapIntensity={1.8}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Internal Brushed-Gold Optical Interferometer Spindle */}
      <mesh ref={innerSpindle}>
        <cylinderGeometry args={[0.14, 0.14, 1.95, 16]} />
        <meshPhysicalMaterial
          color={hovered ? "#e6ca72" : "#c9a227"}
          metalness={0.94}
          roughness={0.14}
          clearcoat={0.9}
          emissive="#4a2e05"
          emissiveIntensity={hovered ? 0.45 : 0.18}
          envMapIntensity={2.0}
        />
      </mesh>

      {/* Internal Articulated Processor Blade Rings */}
      <group ref={bladeRingA} position={[0, 0.24, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.78, 0.022, 10, 48]} />
          <meshPhysicalMaterial {...MAT.darkTitanium} />
        </mesh>
        {bladeAngles.map((ang, i) => (
          <mesh key={i} position={[Math.cos(ang) * 0.56, 0, Math.sin(ang) * 0.56]} rotation={[0, -ang, 0]}>
            <boxGeometry args={[0.36, 0.04, 0.016]} />
            <meshPhysicalMaterial {...(i % 3 === 0 ? MAT.champagneGold : MAT.darkTitanium)} />
          </mesh>
        ))}
      </group>

      <group ref={bladeRingB} position={[0, -0.24, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.78, 0.022, 10, 48]} />
          <meshPhysicalMaterial {...MAT.champagneGold} />
        </mesh>
        {bladeAngles.map((ang, i) => (
          <mesh key={i} position={[Math.cos(ang) * 0.56, 0, Math.sin(ang) * 0.56]} rotation={[0, -ang, 0]}>
            <boxGeometry args={[0.34, 0.036, 0.014]} />
            <meshPhysicalMaterial {...(i % 4 === 0 ? MAT.brushedChampagne : MAT.steelBlue)} />
          </mesh>
        ))}
      </group>

      {/* Ascending Golden Optical Data Pulses */}
      {pulseConfigs.map((_, idx) => (
        <mesh
          key={idx}
          ref={(n) => {
            pulsesRef.current[idx] = n;
          }}
        >
          <sphereGeometry args={[0.028, 10, 10]} />
          <meshPhysicalMaterial
            color="#e1c46b"
            emissive="#c9a227"
            emissiveIntensity={1.1}
            metalness={0.4}
            roughness={0.2}
          />
        </mesh>
      ))}

      {/* Upper Articulated Housing Collar (Separates on Hover/Click) */}
      <group ref={upperCollar} position={[0, 0.78, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[1.02, 1.12, 0.24, 32]} />
          <meshPhysicalMaterial {...MAT.blackTitanium} />
        </mesh>
        <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.96, 0.018, 8, 48]} />
          <meshPhysicalMaterial {...MAT.champagneGold} />
        </mesh>
      </group>

      {/* Lower Articulated Housing Collar (Separates on Hover/Click) */}
      <group ref={lowerCollar} position={[0, -0.78, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[1.12, 1.02, 0.24, 32]} />
          <meshPhysicalMaterial {...MAT.blackTitanium} />
        </mesh>
        <mesh position={[0, -0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.96, 0.018, 8, 48]} />
          <meshPhysicalMaterial {...MAT.champagneGold} />
        </mesh>
      </group>

      {/* Stepped Circular Precision Datum Base + 16 Radial Fins */}
      <group position={[0, -1.52, 0]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[1.48, 1.62, 0.12, 48]} />
          <meshPhysicalMaterial {...MAT.blackTitanium} />
        </mesh>
        <mesh position={[0, 0.07, 0]}>
          <cylinderGeometry args={[1.28, 1.34, 0.02, 48]} />
          <meshPhysicalMaterial {...MAT.champagneGold} />
        </mesh>
        {finAngles.map((ang, i) => (
          <mesh key={i} position={[Math.cos(ang) * 1.38, 0.1, Math.sin(ang) * 1.38]} rotation={[0, -ang, 0]}>
            <boxGeometry args={[0.18, 0.06, 0.025]} />
            <meshPhysicalMaterial {...MAT.darkTitanium} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// ─── ENVIRONMENT 5: INSTITUTIONAL MONUMENT ───────────────────────────────────
// Minimalist architectural colonnade & horizon ring for Chapter 05 (outlook).

function InstitutionalMonument({ reducedMotion }: { reducedMotion: boolean }) {
  const root = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (root.current && !reducedMotion) {
      root.current.rotation.y = 0.28 + Math.sin(t * 0.18) * 0.05;
    }
    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z += delta * 0.12;
    }
  });

  return (
    <group ref={root} rotation={[0.06, 0.28, 0]}>
      {[
        { x: -0.95, h: 2.9, z: -0.15 },
        { x: 0, h: 3.55, z: 0.12 },
        { x: 0.95, h: 2.55, z: -0.15 },
      ].map((col, idx) => (
        <group key={idx} position={[col.x, (col.h - 3.2) * 0.5, col.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.52, col.h, 0.36]} />
            <meshPhysicalMaterial {...(idx === 1 ? MAT.blackTitanium : MAT.darkTitanium)} />
          </mesh>
          <mesh position={[0, col.h * 0.5 + 0.01, 0]}>
            <boxGeometry args={[0.54, 0.025, 0.38]} />
            <meshPhysicalMaterial {...MAT.champagneGold} />
          </mesh>
        </group>
      ))}
      <mesh ref={ringRef} position={[0, 0.15, 0.28]} rotation={[0.35, 0.15, 0]}>
        <torusGeometry args={[1.42, 0.018, 10, 64]} />
        <meshPhysicalMaterial {...MAT.champagneGold} />
      </mesh>
      <mesh position={[0, -1.68, 0]} receiveShadow>
        <boxGeometry args={[3.2, 0.1, 1.35]} />
        <meshPhysicalMaterial {...MAT.blackTitanium} />
      </mesh>
    </group>
  );
}

// ─── ENVIRONMENT 2: RESEARCH DIMENSIONS ────────────────────────────────────

const RESEARCH_NODES: [number, number, number, number, string][] = [
  [-2.1, 0.9, 0.4, 1.0, "primary"],
  [-1.1, 1.6, -0.5, 0.7, "secondary"],
  [0.0, 1.1, 0.7, 0.85, "accent"],
  [1.2, 1.5, -0.3, 0.65, "secondary"],
  [2.2, 0.5, 0.5, 0.9, "primary"],
  [-1.9, -0.6, -0.4, 0.6, "secondary"],
  [-0.5, 0.1, 1.0, 1.1, "accent"],
  [0.9, -0.5, -0.6, 0.7, "secondary"],
  [2.0, -1.1, 0.5, 0.75, "primary"],
  [-0.6, -1.6, -0.2, 0.55, "secondary"],
];

const RESEARCH_EDGES = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 2], [2, 7], [7, 8], [8, 9], [9, 5],
  [6, 7], [1, 6], [3, 7], [4, 8],
];

function ResearchInstallation({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const nodes = useMemo(() => RESEARCH_NODES.map(([x, y, z]) => new THREE.Vector3(x, y, z)), []);

  const cables = useMemo(
    () =>
      RESEARCH_EDGES.map(([from, to], i) => {
        const a = nodes[from];
        const b = nodes[to];
        const mid = a.clone().lerp(b, 0.5);
        mid.z += i % 2 === 0 ? 0.4 : -0.5;
        mid.y += ((i % 3) - 1) * 0.15;
        return new THREE.CatmullRomCurve3([a, mid, b]);
      }),
    [nodes]
  );

  useFrame((_, delta) => {
    if (group.current && !reducedMotion) {
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, 0.14, 0.28, delta);
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -0.07, 0.25, delta);
    }
  });

  return (
    <group ref={group} rotation={[-0.08, -0.14, 0.06]}>
      {cables.map((curve, i) => {
        const isPrimary = i % 4 === 0;
        return (
          <mesh key={i}>
            <tubeGeometry args={[curve, 48, isPrimary ? 0.016 : 0.009, 7, false]} />
            <meshPhysicalMaterial
              color={isPrimary ? "#c9a227" : "#5c6b74"}
              metalness={isPrimary ? 0.86 : 0.72}
              roughness={isPrimary ? 0.22 : 0.36}
              transparent
              opacity={isPrimary ? 0.82 : 0.52}
            />
          </mesh>
        );
      })}

      {RESEARCH_NODES.map(([x, y, z, scale, role], i) => {
        const pos = new THREE.Vector3(x, y, z);
        const isHub = role === "accent";
        const isPrimary = role === "primary";
        const mat = isHub ? MAT.champagneGold : isPrimary ? MAT.darkTitanium : MAT.steelBlue;
        const s = scale * 0.22;
        return (
          <group key={i} position={pos}>
            {isHub ? (
              <mesh rotation={[i * 0.3, i * 0.4, i * 0.2]} scale={s * 1.1} castShadow>
                <icosahedronGeometry args={[1, 0]} />
                <meshPhysicalMaterial {...mat} />
              </mesh>
            ) : isPrimary ? (
              <mesh rotation={[i * 0.25, i * 0.35, i * 0.18]} scale={s} castShadow>
                <dodecahedronGeometry args={[1, 0]} />
                <meshPhysicalMaterial {...mat} />
              </mesh>
            ) : (
              <mesh rotation={[i * 0.2, i * 0.28, i * 0.14]} scale={s * 0.9} castShadow>
                <octahedronGeometry args={[1, 0]} />
                <meshPhysicalMaterial {...mat} />
              </mesh>
            )}
            {(isHub || isPrimary) && (
              <mesh rotation={[Math.PI / 2, i * 0.3, 0]} scale={isHub ? 1.0 : 0.72}>
                <torusGeometry args={[s * 1.9, 0.009, 6, 48]} />
                <meshPhysicalMaterial
                  color={isHub ? "#e1c46b" : "#8fa0aa"}
                  metalness={0.84}
                  roughness={0.24}
                  transparent
                  opacity={isHub ? 0.72 : 0.42}
                />
              </mesh>
            )}
          </group>
        );
      })}

      {[-1.6, 0.0, 1.5].map((x, i) => (
        <mesh key={i} position={[x, -1.74 + i * 0.08, -0.4]} rotation={[0, i * 0.08, -0.12 + i * 0.08]}>
          <boxGeometry args={[0.6, 0.014, 0.44]} />
          <meshPhysicalMaterial color="#2a363d" metalness={0.84} roughness={0.28} />
        </mesh>
      ))}
    </group>
  );
}

// ─── ENVIRONMENT 3: TECHNOLOGY ARCHITECTURE ────────────────────────────────

const tierLevels = [-1.1, 0.14, 1.28] as const;
const tierRadii = [1.52, 1.12, 0.64] as const;

function TechnologyArchitecture({ reducedMotion }: { reducedMotion: boolean }) {
  const root = useRef<THREE.Group>(null);
  const innerCore = useRef<THREE.Mesh>(null);

  const struts = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => {
        const lowerAngle = (i / 5) * Math.PI * 2;
        const upperAngle = ((i + 0.5) / 5) * Math.PI * 2;
        return {
          start: new THREE.Vector3(Math.cos(lowerAngle) * 1.4, tierLevels[0], Math.sin(lowerAngle) * 1.4),
          end: new THREE.Vector3(Math.cos(upperAngle) * 0.62, tierLevels[2], Math.sin(upperAngle) * 0.62),
          gold: i === 2,
        };
      }),
    []
  );

  const bracingRods = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => {
        const a1 = (i / 5) * Math.PI * 2 + 0.22;
        const a2 = ((i + 0.42) / 5) * Math.PI * 2 + 0.22;
        return {
          start: new THREE.Vector3(Math.cos(a1) * 1.08, tierLevels[1], Math.sin(a1) * 1.08),
          end: new THREE.Vector3(Math.cos(a2) * 1.42, tierLevels[0], Math.sin(a2) * 1.42),
        };
      }),
    []
  );

  useFrame((_, delta) => {
    if (root.current && !reducedMotion) {
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, -0.32, 0.3, delta);
      root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, 0.1, 0.26, delta);
    }
    if (innerCore.current && !reducedMotion) {
      innerCore.current.rotation.y += delta * 0.22;
    }
  });

  return (
    <group ref={root} rotation={[0.1, -0.32, 0.03]}>
      {tierLevels.map((h, i) => (
        <group key={h}>
          <mesh position={[0, h, 0]} rotation={[0, (i * Math.PI) / 5, 0]}>
            <torusGeometry args={[tierRadii[i], i === 1 ? 0.058 : 0.038, 5, 5]} />
            <meshPhysicalMaterial {...(i === 1 ? MAT.champagneGold : MAT.blackTitanium)} />
          </mesh>
          <mesh position={[0, h, 0]} rotation={[0, (i * Math.PI) / 5 + Math.PI / 10, 0]}>
            <torusGeometry args={[tierRadii[i] * 0.86, 0.013, 4, 5]} />
            <meshPhysicalMaterial {...MAT.brushedChampagne} />
          </mesh>
          <mesh position={[0, h - (i === 0 ? 0.015 : 0.01), 0]} rotation={[0, (i * Math.PI) / 5, 0]}>
            <ringGeometry args={[tierRadii[i] * 0.14, tierRadii[i] * 0.88, 5]} />
            <meshPhysicalMaterial color="#1a2228" metalness={0.88} roughness={0.18} clearcoat={0.9} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 0.1, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.18, 2.6, 5, 2]} />
        <meshPhysicalMaterial {...MAT.blackTitanium} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 2.78, 5, 1]} />
        <meshPhysicalMaterial {...MAT.champagneGold} />
      </mesh>

      <mesh ref={innerCore} position={[0, 0.1, 0]} scale={[0.88, 0.72, 0.88]}>
        <dodecahedronGeometry args={[0.42, 0]} />
        <meshPhysicalMaterial color="#3a4d57" metalness={0.92} roughness={0.17} clearcoat={1.0} clearcoatRoughness={0.1} envMapIntensity={1.8} />
      </mesh>

      {struts.map(({ start, end, gold }, i) => (
        <PrecisionRod key={i} start={start} end={end} radius={gold ? 0.052 : 0.038} mat={gold ? MAT.champagneGold : MAT.darkTitanium} />
      ))}

      {bracingRods.map(({ start, end }, i) => (
        <PrecisionRod key={i} start={start} end={end} radius={0.022} mat={MAT.steelBlue} />
      ))}

      {Array.from({ length: 5 }, (_, i) => {
        const angle = (i / 5) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(angle) * 1.4, tierLevels[0], Math.sin(angle) * 1.4]}>
            <sphereGeometry args={[0.07, 10, 10]} />
            <meshPhysicalMaterial {...MAT.brushedChampagne} />
          </mesh>
        );
      })}
    </group>
  );
}

// ─── ENVIRONMENT 4: INTELLIGENCE SPACE ─────────────────────────────────────

function IntelligenceArchitecture({ reducedMotion }: { reducedMotion: boolean }) {
  const root = useRef<THREE.Group>(null);

  const strata = [
    { z: -0.88, w: 3.1, h: 2.1, rot: [0.14, 0.08, -0.18], opacity: 0.14 },
    { z: 0.0, w: 2.7, h: 1.9, rot: [0.08, 0.04, -0.1], opacity: 0.18 },
    { z: 0.78, w: 2.2, h: 1.6, rot: [0.04, 0.0, -0.06], opacity: 0.22 },
  ];

  const signals = useMemo(
    () => [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.1, 0.88, 0.95),
        new THREE.Vector3(-0.9, 0.32, 0.18),
        new THREE.Vector3(0.1, 0.72, -0.58),
        new THREE.Vector3(1.2, -0.12, 0.38),
        new THREE.Vector3(2.1, -0.78, -0.72),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.0, -1.1, -0.85),
        new THREE.Vector3(-0.9, -0.3, 0.78),
        new THREE.Vector3(0.1, -0.78, 0.08),
        new THREE.Vector3(1.2, 0.62, -0.88),
        new THREE.Vector3(1.9, 1.2, 0.65),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.5, 1.4, -0.42),
        new THREE.Vector3(-0.4, 0.72, 0.9),
        new THREE.Vector3(0.4, 0.08, -0.14),
        new THREE.Vector3(1.5, -0.8, 0.86),
      ]),
    ],
    []
  );

  const signalNodes = useMemo(
    () =>
      signals.flatMap((curve, ci) =>
        [0.15, 0.4, 0.65, 0.88].map((t, ti) => ({
          pos: curve.getPointAt(t),
          scale: ti === 2 ? 0.17 : 0.11,
          gold: (ci + ti) % 4 === 0,
        }))
      ),
    [signals]
  );

  const columns = useMemo(
    () =>
      [-1.4, -0.4, 0.5, 1.4].map((x, i) => ({
        start: new THREE.Vector3(x, -1.6, -0.65 + i * 0.42),
        end: new THREE.Vector3(x + (i - 1.5) * 0.3, 1.4 - i * 0.14, 0.62 - i * 0.4),
      })),
    []
  );

  useFrame((_, delta) => {
    if (root.current && !reducedMotion) {
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, 0.16, 0.26, delta);
      root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, -0.06, 0.22, delta);
    }
  });

  return (
    <group ref={root} rotation={[0.06, -0.16, 0]}>
      {strata.map(({ z, w, h, rot, opacity }, i) => (
        <mesh key={i} position={[0, 0, z]} rotation={rot as [number, number, number]}>
          <planeGeometry args={[w, h]} />
          <meshPhysicalMaterial
            color={i === 1 ? "#5a4420" : "#1a2d38"}
            metalness={0.65}
            roughness={0.16}
            clearcoat={0.95}
            clearcoatRoughness={0.05}
            transparent
            opacity={opacity}
            side={THREE.DoubleSide}
            depthWrite={false}
            envMapIntensity={1.6}
          />
        </mesh>
      ))}

      {strata.map(({ z, w, h, rot }, i) => (
        <group key={`frame-${i}`} position={[0, 0, z + 0.01]} rotation={rot as [number, number, number]}>
          {[
            [w * 0.5, 0],
            [-w * 0.5, 0],
            [0, h * 0.5],
            [0, -h * 0.5],
          ].map(([fx, fy], fi) => (
            <mesh key={fi} position={[fx, fy, 0]}>
              <boxGeometry args={[fi < 2 ? 0.012 : w, fi < 2 ? h : 0.012, 0.004]} />
              <meshPhysicalMaterial color={i === 1 ? "#c9a227" : "#4a5e68"} metalness={0.84} roughness={0.22} transparent opacity={0.55} />
            </mesh>
          ))}
        </group>
      ))}

      {signals.map((curve, i) => (
        <mesh key={i}>
          <tubeGeometry args={[curve, 96, i === 0 ? 0.021 : i === 1 ? 0.014 : 0.009, 8, false]} />
          <meshPhysicalMaterial
            color={i === 0 ? "#c9a227" : i === 1 ? "#8fa0a8" : "#637078"}
            metalness={0.76}
            roughness={i === 0 ? 0.22 : 0.34}
            transparent
            opacity={i === 0 ? 0.9 : i === 1 ? 0.72 : 0.5}
          />
        </mesh>
      ))}

      {signalNodes.map(({ pos, scale, gold }, i) => (
        <mesh key={i} position={pos} rotation={[0.28 * (i % 3), i * 0.22, -0.16]}>
          <octahedronGeometry args={[scale, 0]} />
          <meshPhysicalMaterial
            color={gold ? "#e1c46b" : "#4e616a"}
            metalness={gold ? 0.9 : 0.78}
            roughness={gold ? 0.16 : 0.28}
            clearcoat={0.8}
            envMapIntensity={gold ? 1.6 : 0.9}
          />
        </mesh>
      ))}

      {columns.map(({ start, end }, i) => (
        <PrecisionRod key={i} start={start} end={end} radius={0.013} mat={{ color: "#7a6830", metalness: 0.86, roughness: 0.24 }} />
      ))}
    </group>
  );
}

// ─── SCENE COMPOSITION ───────────────────────────────────────────────────────

function SpatialComposition({
  compact,
  progressRef,
  reducedMotion,
  initialEnvironment,
  evidence,
}: SceneProps) {
  const groups = useRef<Array<THREE.Group | null>>([]);
  const initialIdx = initialEnvironment ? ENVIRONMENTS.indexOf(initialEnvironment) : 0;
  const progress = useRef(initialIdx / 4);
  const pointerRef = useRef({ x: 0, y: 0 });
  const lastEnvIdx = useRef(initialIdx);
  const [activeEnvIdx, setActiveEnvIdx] = useState(initialIdx);
  const targetCamera = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);
  const { camera, gl } = useThree();

  useFrame((state, delta) => {
    const reduced = reducedMotion ?? false;
    pointerRef.current.x = reduced ? 0 : state.pointer.x;
    pointerRef.current.y = reduced ? 0 : state.pointer.y;

    let tp = initialEnvironment ? ENVIRONMENTS.indexOf(initialEnvironment) / 4 : 0;
    const el = progressRef?.current;
    if (el) {
      const bounds = el.getBoundingClientRect();
      const scrollDist = Math.max(bounds.height - window.innerHeight, 1);
      tp = THREE.MathUtils.clamp(-bounds.top / scrollDist, 0, 1);
    }
    progress.current = THREE.MathUtils.damp(progress.current, tp, reduced ? 18 : 2.6, delta);
    const stage = progress.current * (ENVIRONMENTS.length - 1);
    const envIdx = Math.min(ENVIRONMENTS.length - 1, Math.round(stage));
    if (envIdx !== lastEnvIdx.current) {
      lastEnvIdx.current = envIdx;
      setActiveEnvIdx(envIdx);
    }

    const desktopPos: [number, number, number][] = [
      [2.35, 0.04, 0],
      [2.2, 0.1, 0],
      [2.28, -0.04, 0],
      [2.28, 0.1, 0],
      [2.15, -0.14, 0.2],
    ];
    const mobilePos: [number, number, number][] = [
      [0, -1.25, 0],
      [0, -1.15, 0],
      [0, -1.22, 0],
      [0, -1.15, 0],
      [0, -1.3, 0],
    ];
    const desktopScales = [1.04, 0.98, 0.96, 0.95, 1.12];
    const mobileScales = [0.72, 0.68, 0.68, 0.68, 0.76];

    groups.current.forEach((g, i) => {
      if (!g) return;
      const dist = Math.abs(stage - i);
      const env = THREE.MathUtils.smoothstep(1 - dist, 0.05, 0.9);
      const sc = compact ? mobileScales[i] : desktopScales[i];
      g.scale.setScalar(0.001 + env * sc);
      const [x, y, z] = compact ? mobilePos[i] : desktopPos[i];
      const pointerX = reduced ? 0 : pointerRef.current.x;
      const pointerY = reduced ? 0 : pointerRef.current.y;
      const parallaxDepth = 1 + i * 0.1;
      g.position.set(
        x + pointerX * (compact ? 0.055 : 0.12) * parallaxDepth,
        y - pointerY * (compact ? 0.04 : 0.085) * parallaxDepth,
        z
      );
      g.rotation.y = (i - 2) * 0.035 + pointerX * (compact ? 0.018 : 0.045);
      g.rotation.x = pointerY * (compact ? 0.012 : 0.032);
      g.visible = env > 0.012;
    });

    const desktopViews = [
      { cam: [0.1, 0.0, 9.4], look: [0.1, 0.0, 0] },
      { cam: [0.5, 0.3, 10.2], look: [0.18, 0.08, 0] },
      { cam: [-0.7, 0.5, 10.9], look: [0.2, 0.04, 0] },
      { cam: [0.2, -0.3, 9.2], look: [0.14, 0.0, 0] },
      { cam: [-0.85, -0.45, 9.8], look: [0.25, 0.15, 0] },
    ] as const;
    const mobileViews = [
      { cam: [0, 0.08, 10.8], look: [0, -0.72, 0] },
      { cam: [-0.08, 0.18, 11.1], look: [0, -0.68, 0] },
      { cam: [0.12, 0.22, 11.4], look: [0, -0.7, 0] },
      { cam: [-0.08, -0.12, 10.8], look: [0, -0.68, 0] },
      { cam: [-0.1, -0.06, 10.6], look: [0, -0.62, 0] },
    ] as const;

    const v = (compact ? mobileViews : desktopViews)[envIdx];
    const pxInfluence = compact ? 0.14 : 0.32;
    const pyInfluence = compact ? 0.10 : 0.20;
    targetCamera.set(
      v.cam[0] + (reduced ? 0 : state.pointer.x * pxInfluence),
      v.cam[1] + (reduced ? 0 : -state.pointer.y * pyInfluence),
      v.cam[2] + Math.sin(progress.current * Math.PI) * 0.2
    );
    targetLook.set(v.look[0], v.look[1], v.look[2]);
    camera.position.lerp(targetCamera, 1 - Math.exp(-delta * (reduced ? 14 : 2.6)));
    camera.lookAt(targetLook);

    if (evidence) {
      const c = gl.domElement;
      c.dataset.environment = ENVIRONMENTS[envIdx];
      c.dataset.scrollProgress = progress.current.toFixed(3);
      c.dataset.cameraX = camera.position.x.toFixed(3);
      c.dataset.cameraY = camera.position.y.toFixed(3);
      c.dataset.cameraZ = camera.position.z.toFixed(3);
      c.dataset.pointerX = state.pointer.x.toFixed(3);
      c.dataset.drawCalls = String(gl.info.render.calls);
      c.dataset.triangles = String(gl.info.render.triangles);
    }
  });

  return (
    <>
      <color attach="background" args={["#080808"]} />
      <fog attach="fog" args={["#080808", 14, 28]} />

      <ambientLight intensity={0.18} />
      <hemisphereLight args={["#d8d4ca", "#0a1628", 0.65]} />
      <directionalLight
        castShadow
        position={[-5, 7, 7]}
        color="#f2e4c2"
        intensity={3.4}
        shadow-mapSize-width={compact ? 512 : 1024}
        shadow-mapSize-height={compact ? 512 : 1024}
        shadow-bias={-0.0002}
      />
      <directionalLight position={[6, 1, -6]} color="#9aafc0" intensity={2.0} />
      <spotLight position={[4, -4, 4]} angle={0.44} penumbra={0.9} color="#c9a227" intensity={18} distance={22} />
      <spotLight position={[-2, 8, -4]} angle={0.38} penumbra={0.85} color="#e8edf2" intensity={22} distance={28} />
      <pointLight position={[-2, -1.5, 4]} color="#c9a227" intensity={4.0} distance={12} />

      <Environment resolution={128} frames={1} background={false}>
        <Lightformer form="rect" intensity={3.2} color="#fff4e0" position={[-5, 4, 2]} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={1.8} color="#c8d8e4" position={[5, 1.5, -3]} rotation={[0, Math.PI / 2, 0]} scale={[5, 3, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#c9a227" position={[0, -3, 4]} rotation={[Math.PI / 2, 0, 0]} scale={[4, 2, 1]} />
        <Lightformer form="ring" intensity={0.8} color="#e0eaf4" position={[0, 6, 0]} scale={[8, 8, 1]} />
      </Environment>

      {/* Procedural GLSL Intelligence Field Topographic Horizon */}
      <IntelligenceFieldTerrain
        compact={compact}
        reducedMotion={reducedMotion ?? false}
        environmentIndex={activeEnvIdx}
        pointerRef={pointerRef}
      />

      {/* Chapter 01 — Engineered Computational Intelligence Core */}
      <group ref={(n) => { groups.current[0] = n; }}>
        <SpatialOrbitSystem reducedMotion={reducedMotion ?? false} phase={0.2} />
        <EngineeredIntelligenceCore reducedMotion={reducedMotion ?? false} />
      </group>
      {/* Chapter 02 — Research Dimensions */}
      <group ref={(n) => { groups.current[1] = n; }}>
        <SpatialOrbitSystem reducedMotion={reducedMotion ?? false} phase={1.1} />
        <ResearchInstallation reducedMotion={reducedMotion ?? false} />
      </group>
      {/* Chapter 03 — Technology Architecture */}
      <group ref={(n) => { groups.current[2] = n; }}>
        <SpatialOrbitSystem reducedMotion={reducedMotion ?? false} phase={2.0} />
        <TechnologyArchitecture reducedMotion={reducedMotion ?? false} />
      </group>
      {/* Chapter 04 — Intelligence Space */}
      <group ref={(n) => { groups.current[3] = n; }}>
        <SpatialOrbitSystem reducedMotion={reducedMotion ?? false} phase={2.8} />
        <IntelligenceArchitecture reducedMotion={reducedMotion ?? false} />
      </group>
      {/* Chapter 05 — Institutional Outlook (Monumental Architectural Colonnade) */}
      <group ref={(n) => { groups.current[4] = n; }}>
        <SpatialOrbitSystem reducedMotion={reducedMotion ?? false} phase={3.7} />
        <InstitutionalMonument reducedMotion={reducedMotion ?? false} />
      </group>

      <ContactShadows
        position={compact ? [0, -3.1, 0] : [2.1, -2.1, 0]}
        opacity={compact ? 0.18 : 0.26}
        scale={compact ? 4.0 : 6.5}
        blur={3.2}
        far={compact ? 3.5 : 4.2}
        resolution={compact ? 64 : 256}
        frames={1}
      />

      {!compact && (
        <Instances limit={18}>
          <icosahedronGeometry args={[0.011, 0]} />
          <meshStandardMaterial color="#8ea0aa" metalness={0.6} roughness={0.4} />
          {Array.from({ length: 18 }, (_, i) => {
            const a = i * 2.399963;
            const r = 4.6 + (i % 5) * 0.28;
            const y = ((i * 41) % 15) / 4.5 - 1.6;
            return (
              <Instance
                key={i}
                position={[Math.cos(a) * r, y, Math.sin(a) * r - 1.2]}
                scale={i % 7 === 0 ? 1.6 : 1}
              />
            );
          })}
        </Instances>
      )}

      <AdaptiveDpr pixelated />
    </>
  );
}

export function SpatialExperienceCanvas({
  compact,
  progressRef,
  reducedMotion = false,
  initialEnvironment,
  evidence = false,
}: SceneProps) {
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) return null;

  return (
    <Canvas
      camera={{ position: [0, 0, compact ? 11.6 : 9.4], fov: compact ? 42 : 38, near: 0.1, far: 40 }}
      dpr={compact ? [0.65, 0.95] : [0.85, 1.3]}
      gl={{ alpha: false, antialias: !compact, powerPreference: "high-performance" }}
      frameloop="always"
      shadows
      performance={{ min: 0.5 }}
      eventSource={typeof document !== "undefined" ? document.documentElement : undefined}
      eventPrefix="client"
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.08;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.domElement.dataset.spatialCore = "MIDSHASUM SPATIAL CORE";
        gl.domElement.dataset.webgl = gl.getContext().getParameter(gl.getContext().VERSION);
        gl.domElement.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          setContextLost(true);
        });
        gl.domElement.addEventListener("webglcontextrestored", () => {
          setContextLost(false);
        });
      }}
      className="spatial-canvas"
    >
      <SpatialComposition
        compact={compact}
        progressRef={progressRef}
        reducedMotion={reducedMotion}
        initialEnvironment={initialEnvironment}
        evidence={evidence}
      />
    </Canvas>
  );
}

function variantEnvironment(variant: SpatialVariant): SpatialEnvironment {
  if (variant === "research") return "research";
  if (variant === "technology") return "architecture";
  if (variant === "intelligence") return "intelligence";
  if (variant === "contact") return "outlook";
  return "core";
}

export default function SpatialCanvas({
  variant,
  compact,
}: {
  variant: SpatialVariant;
  compact: boolean;
}) {
  return (
    <SpatialExperienceCanvas compact={compact} initialEnvironment={variantEnvironment(variant)} />
  );
}
