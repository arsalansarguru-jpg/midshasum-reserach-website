"use client";

import { Environment, Lightformer, View } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { SpatialErrorBoundary } from "@/components/spatial/spatial-viewport";

type ExhibitProps = { hovered: boolean; reduced: boolean };

const M = {
  graphite: { color: "#171d23", metalness: 0.72, roughness: 0.3 },
  titanium: { color: "#687782", metalness: 0.86, roughness: 0.25 },
  steel: { color: "#a5b0b5", metalness: 0.82, roughness: 0.28 },
  darkSteel: { color: "#303b43", metalness: 0.88, roughness: 0.32 },
  gold: { color: "#b99543", metalness: 0.78, roughness: 0.27 },
  ceramic: { color: "#d5d8d6", metalness: 0.18, roughness: 0.3 },
  glass: { color: "#829ba7", metalness: 0.12, roughness: 0.12, transparent: true, opacity: 0.24, side: THREE.DoubleSide as THREE.Side },
  lens: { color: "#243d4b", metalness: 0.35, roughness: 0.08, transparent: true, opacity: 0.72 },
};

function StudioLighting() {
  return (
    <>
      <color attach="background" args={["#080b0e"]} />
      <ambientLight intensity={0.52} />
      <hemisphereLight args={["#dce4e8", "#14191e", 0.75]} />
      <directionalLight position={[-4, 5, 6]} intensity={2.2} color="#fff4df" />
      <directionalLight position={[5, 1, -4]} intensity={1.6} color="#9fb6c7" />
      <pointLight position={[0, 2, 3]} intensity={1.2} color="#d7bd7b" distance={9} />
      <Environment resolution={128} frames={1} background={false}>
        <Lightformer form="rect" intensity={2.6} color="#fff1d6" position={[-4, 3, 3]} scale={[5, 3, 1]} />
        <Lightformer form="rect" intensity={2.1} color="#d5e2ec" position={[4, 1, -2]} scale={[4, 3, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#b99543" position={[0, -3, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[3, 2, 1]} />
      </Environment>
    </>
  );
}

function Rod({ a, b, radius = 0.025, material = M.titanium }: { a: [number,number,number]; b: [number,number,number]; radius?: number; material?: typeof M.titanium }) {
  const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
  const direction = end.clone().sub(start);
  const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), direction.clone().normalize());
  return <mesh position={start.clone().add(end).multiplyScalar(0.5)} quaternion={quaternion}>
    <cylinderGeometry args={[radius, radius, direction.length(), 12]} />
    <meshStandardMaterial {...material} />
  </mesh>;
}

function Fastener({ position, radius = 0.055 }: { position: [number,number,number]; radius?: number }) {
  return <group position={position}>
    <mesh><cylinderGeometry args={[radius, radius, 0.035, 12]} /><meshStandardMaterial {...M.steel} /></mesh>
    <mesh position={[0,0.02,0]}><cylinderGeometry args={[radius*0.42, radius*0.42, 0.008, 6]} /><meshStandardMaterial {...M.darkSteel} /></mesh>
  </group>;
}

function Gear({ radius, teeth, thickness, material = M.steel }: { radius:number; teeth:number; thickness:number; material?: typeof M.steel }) {
  return <group>
    <mesh><cylinderGeometry args={[radius*0.82,radius*0.82,thickness,48]} /><meshStandardMaterial {...material} /></mesh>
    {Array.from({length:teeth},(_,i)=>{
      const a=i/teeth*Math.PI*2;
      return <mesh key={i} position={[Math.cos(a)*radius*0.91,0,Math.sin(a)*radius*0.91]} rotation={[0,-a,0]}>
        <boxGeometry args={[radius*0.24,thickness,radius*0.23]} /><meshStandardMaterial {...material} />
      </mesh>;
    })}
    <mesh><torusGeometry args={[radius*0.48,0.035,10,48]} /><meshStandardMaterial {...M.gold} /></mesh>
    <mesh><cylinderGeometry args={[radius*0.2,radius*0.2,thickness*1.2,24]} /><meshStandardMaterial {...M.darkSteel} /></mesh>
  </group>;
}

// 01 — Optical inertial measurement and stabilized sensor assembly.
function GimbalExhibit({ hovered, reduced }: ExhibitProps) {
  const root=useRef<THREE.Group>(null), yaw=useRef<THREE.Group>(null), pitch=useRef<THREE.Group>(null);
  useFrame((s,d)=>{
    if(!reduced && root.current) root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,Math.sin(s.clock.elapsedTime*.22)*.12+(hovered?.12:0),3,d);
    if(!reduced && yaw.current) yaw.current.rotation.y=THREE.MathUtils.damp(yaw.current.rotation.y,Math.sin(s.clock.elapsedTime*.42)*.16,3,d);
    if(!reduced && pitch.current) pitch.current.rotation.x=THREE.MathUtils.damp(pitch.current.rotation.x,Math.sin(s.clock.elapsedTime*.34)*.1,3,d);
  });
  return <group ref={root} rotation={[.12,-.25,0]}>
    <mesh position={[0,-.72,0]}><boxGeometry args={[1.45,.16,1.05]} /><meshStandardMaterial {...M.graphite} /></mesh>
    {[-.55,.55].map(x=><mesh key={x} position={[x,-.48,0]}><boxGeometry args={[.12,.42,.72]} /><meshStandardMaterial {...M.titanium} /></mesh>)}
    <group ref={yaw} position={[0,-.22,0]}>
      <mesh><torusGeometry args={[.86,.075,16,72]} /><meshStandardMaterial {...M.steel} /></mesh>
      <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.73,.035,12,64]} /><meshStandardMaterial {...M.gold} /></mesh>
      <group ref={pitch}>
        <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.57,.065,16,64]} /><meshStandardMaterial {...M.darkSteel} /></mesh>
        <mesh position={[0,0,.02]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.42,.42,.62,48]} /><meshStandardMaterial {...M.graphite} /></mesh>
        <mesh position={[0,0,.38]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.34,.42,.2,48]} /><meshStandardMaterial {...M.titanium} /></mesh>
        <mesh position={[0,0,.51]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.25,.25,.045,48]} /><meshStandardMaterial {...M.lens} /></mesh>
        <mesh position={[0,0,.54]}><circleGeometry args={[.17,48]} /><meshBasicMaterial color="#152a38" /></mesh>
        <mesh position={[0,0,.565]}><circleGeometry args={[.055,32]} /><meshBasicMaterial color="#9cb6c6" /></mesh>
        {Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return <Fastener key={i} position={[Math.cos(a)*.29,Math.sin(a)*.29,.56]} radius={.018}/>;})}
      </group>
    </group>
    <Rod a={[-.72,-.45,0]} b={[-.72,.25,0]} radius={.055} />
    <Rod a={[.72,-.45,0]} b={[.72,.25,0]} radius={.055} />
    <mesh position={[0,.31,0]}><boxGeometry args={[1.65,.12,.16]} /><meshStandardMaterial {...M.gold} /></mesh>
    {[-.68,.68].map(x=><Fastener key={x} position={[x,.39,0]} radius={.045}/>)}
  </group>;
}

// 02 — Coupled molecular structure with bonds, atom species and restrained orbital motion.
function MolecularExhibit({ hovered, reduced }: ExhibitProps) {
  const root=useRef<THREE.Group>(null);
  const atoms=useMemo(()=>[
    [-.95,.35,.15],[-.42,.75,-.12],[.2,.55,.18],[.78,.78,-.1],
    [-.65,-.28,-.18],[-.05,-.05,.2],[.58,-.28,-.12],[1,-.55,.16],
    [-.18,-.78,-.08],[.45,-.88,.12]
  ] as [number,number,number][],[]);
  const bonds=[[0,1],[1,2],[2,3],[0,4],[4,5],[5,2],[5,6],[6,3],[4,8],[8,9],[9,7],[6,7]];
  useFrame((s,d)=>{if(root.current&&!reduced){root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,Math.sin(s.clock.elapsedTime*.24)*.13+(hovered?.12:0),3,d);}});
  return <group ref={root} rotation={[.16,-.2,.04]}>
    {bonds.map(([i,j],k)=><Rod key={k} a={atoms[i]} b={atoms[j]} radius={.035} material={M.darkSteel}/>)}
    {atoms.map((p,i)=><group key={i} position={p}>
      <mesh><sphereGeometry args={[i%3===0?.19:.145,32,24]}/><meshPhysicalMaterial color={i%3===0?"#b99543":i%3===1?"#aab9c0":"#526d7a"} metalness={.45} roughness={.2} clearcoat={.7}/></mesh>
      <mesh scale={1.015}><sphereGeometry args={[i%3===0?.19:.145,32,24]}/><meshBasicMaterial color="#d9e2e5" wireframe transparent opacity={.08}/></mesh>
    </group>)}
  </group>;
}

// 03 — Precision planetary reducer with ring gear, sun gear, planets, bearings and casing.
function GearboxExhibit({ hovered, reduced }: ExhibitProps) {
  const root=useRef<THREE.Group>(null), rotor=useRef<THREE.Group>(null);
  useFrame((_,d)=>{if(!reduced&&root.current)root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,hovered?.22:.08,3,d);if(!reduced&&rotor.current)rotor.current.rotation.y+=d*.35;});
  return <group ref={root} rotation={[.28,.2,-.08]}>
    <mesh position={[0,0,-.25]}><cylinderGeometry args={[1.08,1.08,.34,64,1,true]} /><meshStandardMaterial {...M.graphite} side={THREE.DoubleSide}/></mesh>
    <mesh position={[0,0,-.44]}><torusGeometry args={[1.04,.075,16,72]}/><meshStandardMaterial {...M.titanium}/></mesh>
    <mesh position={[0,0,.36]}><torusGeometry args={[1.04,.07,16,72]}/><meshStandardMaterial {...M.steel}/></mesh>
    <group ref={rotor}>
      <mesh><cylinderGeometry args={[.22,.22,.92,48]}/><meshStandardMaterial {...M.gold}/></mesh>
      <Gear radius={.37} teeth={16} thickness={.16} material={M.gold}/>
      {[0,1,2].map(i=>{const a=i*Math.PI*2/3;return <group key={i} position={[Math.cos(a)*.68,0,Math.sin(a)*.68]}><Gear radius={.25} teeth={12} thickness={.14}/><mesh position={[0,.18,0]}><cylinderGeometry args={[.09,.09,.28,24]}/><meshStandardMaterial {...M.titanium}/></mesh></group>;})}
    </group>
    <mesh position={[0,.0,.54]}><torusGeometry args={[.82,.045,12,64]}/><meshStandardMaterial {...M.gold}/></mesh>
    {[0,1,2,3,4,5].map(i=>{const a=i*Math.PI/3;return <Fastener key={i} position={[Math.cos(a)*.98,.02,Math.sin(a)*.98]} radius={.045}/>;})}
    <mesh position={[0,0,-.58]}><cylinderGeometry args={[.74,.74,.08,48]}/><meshStandardMaterial {...M.darkSteel}/></mesh>
  </group>;
}

// 04 — Cryogenic dilution refrigerator with nested thermal plates, shields and suspension.
function CryostatExhibit({ hovered, reduced }: ExhibitProps) {
  const root=useRef<THREE.Group>(null);
  useFrame((s,d)=>{if(root.current&&!reduced)root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,Math.sin(s.clock.elapsedTime*.2)*.12+(hovered?.1:0),3,d);});
  const levels=[{y:1.0,r:.9},{y:.45,r:.72},{y:-.1,r:.55},{y:-.62,r:.39},{y:-1.02,r:.25}];
  return <group ref={root} rotation={[.08,-.22,0]}>
    <mesh position={[0,1.35,0]}><cylinderGeometry args={[1.02,1.02,.12,64]}/><meshStandardMaterial {...M.graphite}/></mesh>
    {levels.map((v,i)=><group key={i} position={[0,v.y,0]}>
      <mesh><cylinderGeometry args={[v.r,v.r,.075,64]}/><meshStandardMaterial {...(i===0?M.steel:i===1?M.gold:M.titanium)}/></mesh>
      <mesh position={[0,-.055,0]}><torusGeometry args={[v.r*.94,.018,8,64]}/><meshStandardMaterial {...M.darkSteel}/></mesh>
      {[0,1,2,3].map(n=>{const a=n*Math.PI/2;return <Fastener key={n} position={[Math.cos(a)*v.r*.82,.06,Math.sin(a)*v.r*.82]} radius={.025}/>;})}
    </group>)}
    {[0,1,2,3,4,5].map(i=>{const a=i*Math.PI/3;return <Rod key={i} a={[Math.cos(a)*.96,1.28,Math.sin(a)*.96]} b={[Math.cos(a)*.3,-1.12,Math.sin(a)*.3]} radius={.025} material={M.gold}/>;})}
    <mesh position={[0,-1.28,0]}><cylinderGeometry args={[.18,.22,.2,32]}/><meshStandardMaterial {...M.darkSteel}/></mesh>
    <mesh position={[0,-1.42,0]}><cylinderGeometry args={[.12,.12,.1,32]}/><meshStandardMaterial {...M.gold}/></mesh>
    {[-.5,.5].map(x=><Rod key={x} a={[x,1.25,0]} b={[x*.7,-1.1,.1]} radius={.012} material={M.steel}/>)}
  </group>;
}

// 05 — Neural compute package: stacked substrates, interposer, die and signal routing.
function NeuralComputeExhibit({ hovered, reduced }: ExhibitProps) {
  const root=useRef<THREE.Group>(null);
  useFrame((s,d)=>{if(root.current&&!reduced)root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,Math.sin(s.clock.elapsedTime*.2)*.1+(hovered?.12:0),3,d);});
  return <group ref={root} rotation={[.2,-.28,0]}>
    <mesh position={[0,-.62,0]}><boxGeometry args={[1.9,.13,1.45]}/><meshStandardMaterial {...M.graphite}/></mesh>
    <mesh position={[0,-.48,0]}><boxGeometry args={[1.72,.09,1.28]}/><meshStandardMaterial {...M.gold}/></mesh>
    <mesh position={[0,-.28,0]}><boxGeometry args={[1.56,.22,1.12]}/><meshStandardMaterial {...M.darkSteel}/></mesh>
    {Array.from({length:9},(_,i)=>Array.from({length:6},(_,j)=><mesh key={i+"-"+j} position={[-.68+i*.17,-.12,-.46+j*.18]}><boxGeometry args={[.035,.08,.035]}/><meshStandardMaterial {...M.gold}/></mesh>))}
    <mesh position={[0,.04,0]}><boxGeometry args={[1.05,.16,.78]}/><meshStandardMaterial {...M.titanium}/></mesh>
    <mesh position={[0,.15,0]}><boxGeometry args={[.84,.08,.58]}/><meshStandardMaterial {...M.graphite}/></mesh>
    <mesh position={[0,.205,0]}><boxGeometry args={[.52,.025,.36]}/><meshStandardMaterial {...M.gold}/></mesh>
    {[ -.36,0,.36].map(x=><mesh key={x} position={[x,.27,0]}><boxGeometry args={[.045,.04,.28]}/><meshStandardMaterial {...M.steel}/></mesh>)}
    {Array.from({length:8},(_,i)=>{const x=-.78+i*.22;return <Rod key={i} a={[x,-.35,-.61]} b={[x,.05,-.48]} radius={.012} material={M.gold}/>;})}
    {[-.78,.78].map(x=>[-.55,.55].map(z=><Fastener key={x+"-"+z} position={[x,-.52,z]} radius={.035}/>))}
  </group>;
}

// 06 — Photonic integrated circuit: silicon substrate, waveguide channels and couplers.
function PhotonicChipExhibit({ hovered, reduced }: ExhibitProps) {
  const root=useRef<THREE.Group>(null);
  useFrame((s,d)=>{if(root.current&&!reduced)root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,Math.sin(s.clock.elapsedTime*.18)*.09+(hovered?.1:0),3,d);});
  const paths=useMemo(()=>Array.from({length:5},(_,i)=>new THREE.CatmullRomCurve3([
    new THREE.Vector3(-.9,-.0,-.48+i*.22),new THREE.Vector3(-.45,.03,-.48+i*.22),new THREE.Vector3(-.22,.03,-.25+i*.11),new THREE.Vector3(.2,.03,-.25+i*.11),new THREE.Vector3(.45,.03,.12+i*.08),new THREE.Vector3(.9,.03,.12+i*.08)
  ])),[]);
  return <group ref={root} rotation={[.36,-.24,0]}>
    <mesh position={[0,-.15,0]}><boxGeometry args={[2.15,.18,1.5]}/><meshStandardMaterial {...M.graphite}/></mesh>
    <mesh position={[0,-.045,0]}><boxGeometry args={[2.02,.045,1.38]}/><meshStandardMaterial color="#263b45" metalness={.45} roughness={.3}/></mesh>
    <mesh position={[0,.0,0]}><boxGeometry args={[1.75,.025,1.12]}/><meshStandardMaterial color="#82949a" metalness={.35} roughness={.36}/></mesh>
    {paths.map((curve,i)=><mesh key={i}><tubeGeometry args={[curve,72,.022,10,false]}/><meshStandardMaterial color={i===2?"#c5a45b":"#b9cbd0"} metalness={.5} roughness={.2} emissive={i===2?"#49330d":"#14252c"} emissiveIntensity={.22}/></mesh>)}
    {[[-.72,-.48],[.72,-.48],[-.72,.48],[.72,.48]].map(([x,z],i)=><mesh key={i} position={[x,.035,z]}><boxGeometry args={[.16,.05,.13]}/><meshStandardMaterial {...M.gold}/></mesh>)}
    {Array.from({length:12},(_,i)=><Fastener key={i} position={[-.9+(i%6)*.36,.02,i<6?-.58:.58]} radius={.018}/>)}
  </group>;
}

// 07 — Non-convex optimisation landscape with a continuous surface and solver trajectory.
function OptimisationExhibit({ hovered, reduced }: ExhibitProps) {
  const root=useRef<THREE.Group>(null), marker=useRef<THREE.Mesh>(null);
  const geometry=useMemo(()=>{
    const g=new THREE.PlaneGeometry(2.65,2.2,64,52), p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);const z=.26*Math.sin(x*2.2)*Math.cos(y*2.4)+.12*Math.sin(x*4.1+y*1.5)-.18*Math.exp(-((x-.5)**2+(y+.3)**2)*2);p.setZ(i,z);}
    g.computeVertexNormals();return g;
  },[]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  useFrame((s,d)=>{if(root.current&&!reduced)root.current.rotation.z=THREE.MathUtils.damp(root.current.rotation.z,hovered?.08:0,3,d);if(marker.current&&!reduced){const t=s.clock.elapsedTime*.18;marker.current.position.set(Math.sin(t)*.72,Math.cos(t*.7)*.52,.34);}});
  return <group ref={root} rotation={[-1.02,0,0]}>
    <mesh geometry={geometry}><meshPhysicalMaterial color="#26333a" metalness={.35} roughness={.46} side={THREE.DoubleSide}/></mesh>
    <mesh geometry={geometry} position={[0,0,.012]}><meshBasicMaterial color="#a98a42" wireframe transparent opacity={.22}/></mesh>
    <mesh ref={marker} position={[0,0,.34]}><sphereGeometry args={[.075,24,20]}/><meshStandardMaterial {...M.gold}/></mesh>
    <mesh position={[0,0,-.28]}><boxGeometry args={[2.72,.06,2.28]}/><meshStandardMaterial {...M.graphite}/></mesh>
  </group>;
}

// 08 — Complex systems: constrained network graph on a precision spherical frame.
function NetworkExhibit({ hovered, reduced }: ExhibitProps) {
  const root=useRef<THREE.Group>(null);
  const points=useMemo(()=>Array.from({length:18},(_,i)=>{const y=1-2*(i+.5)/18;const r=Math.sqrt(1-y*y);const a=i*2.399963;return [Math.cos(a)*r, y, Math.sin(a)*r] as [number,number,number];}),[]);
  const links=useMemo(()=>points.map((p,i)=>[i,(i+1)%18]).concat(points.map((p,i)=>[i,(i+5)%18])),[points]);
  useFrame((s,d)=>{if(root.current&&!reduced)root.current.rotation.y=THREE.MathUtils.damp(root.current.rotation.y,s.clock.elapsedTime*.07+(hovered?.12:0),3,d);});
  return <group ref={root} rotation={[.2,-.25,.1]}>
    <mesh><sphereGeometry args={[.94,48,36]}/><meshPhysicalMaterial color="#1a252d" metalness={.48} roughness={.38} transparent opacity={.28}/></mesh>
    {links.map(([a,b],i)=><Rod key={i} a={[points[a][0]*.96,points[a][1]*.96,points[a][2]*.96]} b={[points[b][0]*.96,points[b][1]*.96,points[b][2]*.96]} radius={i%2?.009:.016} material={i%5===0?M.gold:M.darkSteel}/> )}
    {points.map((p,i)=><mesh key={i} position={p.map(v=>v*1.01) as [number,number,number]}><sphereGeometry args={[i%4===0?.075:.045,20,16]}/><meshStandardMaterial {...(i%4===0?M.gold:M.steel)}/></mesh>)}
    <mesh rotation={[.55,.2,.1]}><torusGeometry args={[1.18,.012,8,96]}/><meshStandardMaterial {...M.titanium}/></mesh>
    <mesh rotation={[-.45,.8,.2]}><torusGeometry args={[1.27,.014,8,96]}/><meshStandardMaterial {...M.gold}/></mesh>
  </group>;
}

function ExhibitScene({ id, hovered, reduced }: { id: string; hovered: boolean; reduced: boolean }) {
  switch(id) {
    case "artificial-intelligence": return <NeuralComputeExhibit hovered={hovered} reduced={reduced}/>;
    case "computational-intelligence": return <OptimisationExhibit hovered={hovered} reduced={reduced}/>;
    case "advanced-engineering": return <GearboxExhibit hovered={hovered} reduced={reduced}/>;
    case "quantum-computing": return <CryostatExhibit hovered={hovered} reduced={reduced}/>;
    case "autonomous-systems": return <GimbalExhibit hovered={hovered} reduced={reduced}/>;
    case "scientific-computing": return <MolecularExhibit hovered={hovered} reduced={reduced}/>;
    case "emerging-technologies": return <PhotonicChipExhibit hovered={hovered} reduced={reduced}/>;
    default: return <NetworkExhibit hovered={hovered} reduced={reduced}/>;
  }
}

export function FrontierExhibitCardView({ id, hovered, reducedMotion }: { id:string; hovered:boolean; reducedMotion:boolean }) {
  return <View className="absolute inset-0 h-full w-full"><StudioLighting/><ExhibitScene id={id} hovered={hovered} reduced={reducedMotion}/></View>;
}

export function FrontierGalleryCanvas({ eventSourceRef }: { eventSourceRef: React.RefObject<HTMLElement | null> }) {
  const [canRenderWebgl,setCanRenderWebgl]=useState(false);
  useEffect(()=>{
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    try{const probe=document.createElement("canvas");const gl=probe.getContext("webgl2")||probe.getContext("webgl");if(gl)setCanRenderWebgl(true);}catch{setCanRenderWebgl(false);}
  },[]);
  if(!canRenderWebgl)return null;
  return <SpatialErrorBoundary><Canvas className="pointer-events-none !fixed inset-0 z-20" eventSource={eventSourceRef as React.RefObject<HTMLElement>} dpr={[1,1.5]} camera={{position:[0,0,4.4],fov:34}} gl={{alpha:true,antialias:true,powerPreference:"high-performance"}}><View.Port/></Canvas></SpatialErrorBoundary>;
}
