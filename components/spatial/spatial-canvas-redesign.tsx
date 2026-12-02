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
  const root=useRef<THREE.Group>(null);
  useFrame((state,delta)=>{if(!reducedMotion&&root.current)root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,.1+Math.sin(state.clock.elapsedTime*.1)*.015,2,delta);});
  return <group ref={root} rotation={[0,.1,0]}>
    <mesh position={[0,-1.28,0]}><boxGeometry args={[4.1,.22,2.55]}/><meshPhysicalMaterial {...MAT.blackTitanium}/></mesh>
    <mesh position={[0,-1.14,0]}><boxGeometry args={[3.82,.08,2.28]}/><meshPhysicalMaterial {...MAT.champagneGold}/></mesh>
    <mesh position={[-.55,-.42,-.12]}><boxGeometry args={[1.72,1.38,1.55]}/><meshPhysicalMaterial color="#29343a" metalness={.78} roughness={.28}/></mesh>
    <mesh position={[.82,-.12,-.18]}><boxGeometry args={[1.05,1.98,1.48]}/><meshPhysicalMaterial {...MAT.blackTitanium}/></mesh>
    <mesh position={[.18,.9,-.22]}><boxGeometry args={[1.62,.12,1.56]}/><meshPhysicalMaterial {...MAT.brushedChampagne}/></mesh>
    <mesh position={[-.55,.22,.68]}><boxGeometry args={[1.38,.96,.025]}/><meshPhysicalMaterial color="#8197a2" metalness={.22} roughness={.12} transparent opacity={.32}/></mesh>
    {Array.from({length:9},(_,i)=><mesh key={i} position={[-1.19+i*.16,.22,.72]}><boxGeometry args={[.018,.94,.035]}/><meshPhysicalMaterial {...MAT.darkTitanium}/></mesh>)}
    {Array.from({length:13},(_,i)=><mesh key={i} position={[.28+i*.105,-.12,.62]} rotation={[0,0,-.08]}><boxGeometry args={[.035,1.82,.12]}/><meshPhysicalMaterial {...(i%4===0?MAT.champagneGold:MAT.darkTitanium)}/></mesh>)}
    <mesh position={[.38,.72,-.05]}><boxGeometry args={[2.25,.12,.48]}/><meshPhysicalMaterial {...MAT.darkTitanium}/></mesh>
    {[-.55,.45,1.3].map(x=><mesh key={x} position={[x,-.76,-.5]}><boxGeometry args={[.11,.72,.12]}/><meshPhysicalMaterial {...MAT.brushedChampagne}/></mesh>)}
    <mesh position={[0,-.99,.95]}><boxGeometry args={[2.8,.06,.08]}/><meshPhysicalMaterial {...MAT.champagneGold}/></mesh>
  </group>;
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
  const root=useRef<THREE.Group>(null);
  useFrame((state,delta)=>{if(root.current&&!reducedMotion)root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,-.12+Math.sin(state.clock.elapsedTime*.12)*.02,2,delta);});
  return <group ref={root} rotation={[.08,-.12,0]}>
    <mesh position={[0,-1.12,0]}><boxGeometry args={[3.8,.22,2.35]}/><meshPhysicalMaterial {...MAT.blackTitanium}/></mesh>
    <mesh position={[0,-.98,0]}><boxGeometry args={[3.55,.08,2.12]}/><meshPhysicalMaterial color="#46545b" metalness={.84} roughness={.34}/></mesh>
    {Array.from({length:11},(_,i)=>Array.from({length:6},(_,j)=><mesh key={i+":"+j} position={[-1.58+i*.316,-.925,-.82+j*.328]}><cylinderGeometry args={[.018,.018,.012,12]}/><meshPhysicalMaterial {...MAT.champagneGold}/></mesh>))}
    {[-1.35,1.35].map(x=><mesh key={x} position={[x,-.46,-.65]}><boxGeometry args={[.16,1.0,.16]}/><meshPhysicalMaterial {...MAT.darkTitanium}/></mesh>)}
    <mesh position={[0,-.02,-.64]}><boxGeometry args={[2.7,.12,.16]}/><meshPhysicalMaterial {...MAT.brushedChampagne}/></mesh>
    {[-.92,0,.92].map((x,i)=><group key={x} position={[x,0,.12]}>
      <mesh position={[0,-.64,0]}><boxGeometry args={[.55,.12,.5]}/><meshPhysicalMaterial {...MAT.darkTitanium}/></mesh>
      <mesh position={[0,-.17,0]}><cylinderGeometry args={[.2,.24,.82,32]}/><meshPhysicalMaterial {...MAT.blackTitanium}/></mesh>
      <mesh position={[0,.28,.02]}><cylinderGeometry args={[.22,.22,.12,32]}/><meshPhysicalMaterial {...MAT.champagneGold}/></mesh>
      <mesh position={[0,.38,.02]}><cylinderGeometry args={[.15,.15,.08,32]}/><meshPhysicalMaterial color="#243b49" metalness={.25} roughness={.08}/></mesh>
      <mesh position={[0,.435,.02]}><circleGeometry args={[.105,32]}/><meshPhysicalMaterial color="#6d8996" metalness={.18} roughness={.08}/></mesh>
      {[-.18,.18].map(z=><mesh key={z} position={[0,-.17,z]}><boxGeometry args={[.035,.65,.035]}/><meshPhysicalMaterial {...MAT.brushedChampagne}/></mesh>)}
    </group>)}
    <mesh position={[0,.78,-.3]}><boxGeometry args={[2.9,.09,.22]}/><meshPhysicalMaterial {...MAT.blackTitanium}/></mesh>
  </group>;
}

// ─── ENVIRONMENT 3: TECHNOLOGY ARCHITECTURE ────────────────────────────────

const tierLevels = [-1.1, 0.14, 1.28] as const;
const tierRadii = [1.52, 1.12, 0.64] as const;

function TechnologyArchitecture({ reducedMotion }: { reducedMotion: boolean }) {
  const root=useRef<THREE.Group>(null), wafer=useRef<THREE.Group>(null);
  useFrame((state,delta)=>{if(!reducedMotion&&root.current)root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,-.18+Math.sin(state.clock.elapsedTime*.11)*.018,2,delta);if(!reducedMotion&&wafer.current)wafer.current.rotation.y+=delta*.035;});
  return <group ref={root} rotation={[.12,-.18,0]}>
    <mesh position={[0,-1.02,0]}><boxGeometry args={[3.35,.18,2.4]}/><meshPhysicalMaterial {...MAT.blackTitanium}/></mesh>
    <mesh position={[0,-.88,0]}><boxGeometry args={[3.12,.1,2.2]}/><meshPhysicalMaterial {...MAT.champagneGold}/></mesh>
    <mesh position={[0,-.66,0]}><boxGeometry args={[2.88,.28,1.96]}/><meshPhysicalMaterial color="#253942" metalness={.8} roughness={.3}/></mesh>
    {Array.from({length:14},(_,i)=>Array.from({length:8},(_,j)=><mesh key={i+":"+j} position={[-1.27+i*.195,-.47,-.73+j*.208]}><boxGeometry args={[.045,.1,.045]}/><meshPhysicalMaterial {...MAT.brushedChampagne}/></mesh>))}
    <mesh position={[0,-.25,0]}><boxGeometry args={[2.28,.16,1.5]}/><meshPhysicalMaterial {...MAT.darkTitanium}/></mesh>
    <mesh position={[0,-.14,0]}><boxGeometry args={[1.76,.12,1.1]}/><meshPhysicalMaterial color="#647780" metalness={.82} roughness={.22}/></mesh>
    <group ref={wafer} position={[0,.04,0]}>
      <mesh><boxGeometry args={[1.38,.12,.88]}/><meshPhysicalMaterial {...MAT.blackTitanium}/></mesh>
      <mesh position={[0,.075,0]}><boxGeometry args={[1.18,.025,.7]}/><meshPhysicalMaterial {...MAT.champagneGold}/></mesh>
      <mesh position={[0,.095,0]}><boxGeometry args={[.94,.025,.5]}/><meshPhysicalMaterial color="#243c49" metalness={.55} roughness={.16}/></mesh>
      {Array.from({length:7},(_,i)=><mesh key={i} position={[-.48+i*.16,.12,0]}><boxGeometry args={[.025,.018,.42]}/><meshPhysicalMaterial {...MAT.brushedChampagne}/></mesh>)}
    </group>
    {Array.from({length:17},(_,i)=><mesh key={i} position={[-1.2+i*.15,.05,-.87]}><boxGeometry args={[.055,.34,.62]}/><meshPhysicalMaterial {...MAT.darkTitanium}/></mesh>)}
    {[-1.38,1.38].map(x=><mesh key={x} position={[x,-.34,0]}><boxGeometry args={[.12,.55,1.72]}/><meshPhysicalMaterial {...MAT.blackTitanium}/></mesh>)}
  </group>;
}

// ─── ENVIRONMENT 4: INTELLIGENCE SPACE ─────────────────────────────────────

function IntelligenceArchitecture({ reducedMotion }: { reducedMotion: boolean }) {
  const root=useRef<THREE.Group>(null), fans=useRef<Array<THREE.Group|null>>([]);
  useFrame((state,delta)=>{if(!reducedMotion&&root.current)root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,.1+Math.sin(state.clock.elapsedTime*.1)*.016,2,delta);if(!reducedMotion)fans.current.forEach(f=>{if(f)f.rotation.z+=delta*.18;});});
  return <group ref={root} rotation={[.02,.1,0]}>
    <mesh><boxGeometry args={[2.5,3.1,1.2]}/><meshPhysicalMaterial {...MAT.blackTitanium}/></mesh>
    <mesh position={[0,0,.62]}><boxGeometry args={[2.28,2.86,.045]}/><meshPhysicalMaterial color="#1c2930" metalness={.75} roughness={.3}/></mesh>
    {Array.from({length:6},(_,i)=><group key={i} position={[0,1.12-i*.45,.68]}>
      <mesh><boxGeometry args={[2.0,.34,.16]}/><meshPhysicalMaterial {...MAT.darkTitanium}/></mesh>
      <mesh position={[0,0,.09]}><boxGeometry args={[1.82,.23,.025]}/><meshPhysicalMaterial color="#33454d" metalness={.72} roughness={.26}/></mesh>
      {Array.from({length:12},(_,j)=><mesh key={j} position={[-.79+j*.144,0,.115]}><boxGeometry args={[.055,.16,.018]}/><meshPhysicalMaterial {...(j%4===0?MAT.champagneGold:MAT.blackTitanium)}/></mesh>)}
      <mesh position={[-.84,0,.14]}><circleGeometry args={[.04,20]}/><meshBasicMaterial color="#d5b65e"/></mesh>
    </group>)}
    {[-1.1,1.1].map(x=><group key={x} position={[x,0,.68]}>
      <mesh><boxGeometry args={[.12,2.72,.18]}/><meshPhysicalMaterial {...MAT.champagneGold}/></mesh>
      {Array.from({length:18},(_,i)=><mesh key={i} position={[0,-1.2+i*.14,.12]}><boxGeometry args={[.18,.025,.08]}/><meshPhysicalMaterial {...MAT.darkTitanium}/></mesh>)}
    </group>)}
    {[-.72,-.36,0,.36,.72].map((x,i)=><group key={x} ref={n=>{fans.current[i]=n;}} position={[x,1.58,.25]}>
      <mesh><cylinderGeometry args={[.13,.13,.08,32]}/><meshPhysicalMaterial {...MAT.darkTitanium}/></mesh>
      {[0,1,2,3].map(k=><mesh key={k} rotation={[0,0,k*Math.PI/2]}><boxGeometry args={[.22,.025,.025]}/><meshPhysicalMaterial {...MAT.brushedChampagne}/></mesh>)}
    </group>)}
    <mesh position={[0,-1.62,0]}><boxGeometry args={[2.85,.14,1.5]}/><meshPhysicalMaterial {...MAT.darkTitanium}/></mesh>
  </group>;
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
        
        <EngineeredIntelligenceCore reducedMotion={reducedMotion ?? false} />
      </group>
      {/* Chapter 02 — Research Dimensions */}
      <group ref={(n) => { groups.current[1] = n; }}>
        
        <ResearchInstallation reducedMotion={reducedMotion ?? false} />
      </group>
      {/* Chapter 03 — Technology Architecture */}
      <group ref={(n) => { groups.current[2] = n; }}>
        
        <TechnologyArchitecture reducedMotion={reducedMotion ?? false} />
      </group>
      {/* Chapter 04 — Intelligence Space */}
      <group ref={(n) => { groups.current[3] = n; }}>
        
        <IntelligenceArchitecture reducedMotion={reducedMotion ?? false} />
      </group>
      {/* Chapter 05 — Institutional Outlook (Monumental Architectural Colonnade) */}
      <group ref={(n) => { groups.current[4] = n; }}>
        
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
