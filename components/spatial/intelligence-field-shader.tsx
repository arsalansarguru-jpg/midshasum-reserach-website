"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const FIELD_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uAmplitude;
  uniform float uFrequency;

  varying float vElevation;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  varying float vPointerGlow;

  // Deterministic smooth harmonic terrain synthesis (multiple frequency bands)
  float terrainHeight(vec2 p, float t, float freq) {
    float w1 = sin(p.x * 0.52 * freq + t * 0.42) * cos(p.y * 0.46 * freq - t * 0.31);
    float w2 = sin((p.x * 0.85 + p.y * 0.62) * freq - t * 0.58) * 0.48;
    float w3 = cos((p.x * 1.45 - p.y * 1.15) * freq + t * 0.72) * 0.22;
    float ridge = sin(length(p * 0.42) * freq - t * 0.48) * 0.35;
    return (w1 + w2 + w3 + ridge) * 0.52;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Different regions modulate frequency organically
    float regionFreq = uFrequency * (0.85 + 0.3 * sin(pos.x * 0.18 + pos.y * 0.14));
    float h = terrainHeight(pos.xy, uTime, regionFreq) * uAmplitude;

    // Mouse-responsive local deformation in world-aligned XZ plane
    vec2 pointerTarget = vec2(uPointer.x * 5.2, -uPointer.y * 3.4);
    float dist = distance(pos.xy, pointerTarget);
    float pointerInfluence = 1.0 - smoothstep(0.0, 3.8, dist);
    h += pointerInfluence * 0.34 * sin(dist * 2.2 - uTime * 2.1);

    pos.z += h;
    vElevation = h;
    vPointerGlow = pointerInfluence;

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SURFACE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uGoldMix;
  uniform float uOpacity;

  varying float vElevation;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  varying float vPointerGlow;

  void main() {
    // Deep obsidian-navy base with subtle metallic ridge highlights
    vec3 obsidian = vec3(0.031, 0.039, 0.051);
    vec3 deepNavy = vec3(0.039, 0.086, 0.157);
    vec3 gold = vec3(0.788, 0.635, 0.153);
    vec3 lightGold = vec3(0.882, 0.769, 0.420);

    float elevNorm = clamp((vElevation + 0.65) / 1.3, 0.0, 1.0);
    vec3 baseCol = mix(obsidian, deepNavy, elevNorm * 0.75);

    // Topographic isoline contours
    float contour = abs(fract(vElevation * 7.5 - 0.5) - 0.5) / max(fwidth(vElevation * 7.5), 0.0001);
    float lineMask = 1.0 - smoothstep(0.0, 1.35, contour);

    // Travelling illumination sweep across the landscape
    float sweep = smoothstep(0.2, 1.0, sin(vWorldPos.x * 0.38 - uTime * 0.65) * 0.5 + 0.5);
    vec3 contourColor = mix(gold, lightGold, sweep * 0.65 + vPointerGlow * 0.35);

    vec3 col = mix(baseCol, contourColor, lineMask * (0.28 + 0.24 * uGoldMix));
    col += gold * (elevNorm * elevNorm * 0.12 * uGoldMix);
    col += lightGold * (vPointerGlow * 0.09);

    // Radial edge vignette into #080A0D
    float radial = distance(vUv, vec2(0.5));
    float alpha = 1.0 - smoothstep(0.28, 0.5, radial);

    gl_FragColor = vec4(col, alpha * 0.88 * uOpacity);
  }
`;

const WIREFRAME_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uGoldMix;
  uniform float uOpacity;

  varying float vElevation;
  varying vec3 vWorldPos;
  varying vec2 vUv;
  varying float vPointerGlow;

  void main() {
    vec3 steel = vec3(0.22, 0.29, 0.36);
    vec3 gold = vec3(0.788, 0.635, 0.153);
    vec3 brightGold = vec3(0.92, 0.80, 0.45);

    float elevNorm = clamp((vElevation + 0.6) / 1.2, 0.0, 1.0);
    float pulse = 0.5 + 0.5 * sin(vWorldPos.x * 0.32 + vWorldPos.z * 0.22 - uTime * 0.75);

    vec3 wireCol = mix(steel, gold, clamp(elevNorm * 0.85 + pulse * 0.25, 0.0, 1.0) * uGoldMix);
    wireCol = mix(wireCol, brightGold, vPointerGlow * 0.55);

    float radial = distance(vUv, vec2(0.5));
    float fade = 1.0 - smoothstep(0.22, 0.49, radial);
    float alpha = fade * (0.14 + elevNorm * 0.22 + vPointerGlow * 0.18) * uOpacity;

    gl_FragColor = vec4(wireCol, alpha);
  }
`;

export function IntelligenceFieldTerrain({
  compact,
  reducedMotion,
  environmentIndex,
  pointerRef,
}: {
  compact: boolean;
  reducedMotion: boolean;
  environmentIndex: number;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const segs = compact ? 44 : 92;

  const geometry = useMemo(() => new THREE.PlaneGeometry(22, 16, segs, segs), [segs]);

  const surfaceUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uAmplitude: { value: 0.72 },
      uFrequency: { value: 1.0 },
      uGoldMix: { value: 0.9 },
      uOpacity: { value: 1.0 },
    }),
    []
  );

  const wireUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uAmplitude: { value: 0.72 },
      uFrequency: { value: 1.0 },
      uGoldMix: { value: 0.95 },
      uOpacity: { value: 1.0 },
    }),
    []
  );

  const surfaceMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: surfaceUniforms,
        vertexShader: FIELD_VERTEX_SHADER,
        fragmentShader: SURFACE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
      }),
    [surfaceUniforms]
  );

  const wireMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: wireUniforms,
        vertexShader: FIELD_VERTEX_SHADER,
        fragmentShader: WIREFRAME_FRAGMENT_SHADER,
        wireframe: true,
        transparent: true,
        depthWrite: false,
      }),
    [wireUniforms]
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      surfaceMaterial.dispose();
      wireMaterial.dispose();
    };
  }, [geometry, surfaceMaterial, wireMaterial]);

  const groupRef = useRef<THREE.Group>(null);
  const smoothPointer = useRef(new THREE.Vector2(0, 0));

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const timeStep = reducedMotion ? 0 : dt;

    surfaceUniforms.uTime.value += timeStep;
    wireUniforms.uTime.value += timeStep;

    smoothPointer.current.x = THREE.MathUtils.damp(smoothPointer.current.x, pointerRef.current.x, 4, dt);
    smoothPointer.current.y = THREE.MathUtils.damp(smoothPointer.current.y, pointerRef.current.y, 4, dt);
    surfaceUniforms.uPointer.value.copy(smoothPointer.current);
    wireUniforms.uPointer.value.copy(smoothPointer.current);

    // Modulate terrain character per environment
    const targetAmp = [0.76, 0.92, 0.54, 0.84, 0.62][environmentIndex] ?? 0.72;
    const targetFreq = [0.95, 1.18, 0.78, 1.25, 0.85][environmentIndex] ?? 1.0;
    const targetGold = [0.95, 1.0, 0.75, 0.9, 1.0][environmentIndex] ?? 0.9;

    surfaceUniforms.uAmplitude.value = THREE.MathUtils.damp(surfaceUniforms.uAmplitude.value, targetAmp, 2.5, dt);
    wireUniforms.uAmplitude.value = surfaceUniforms.uAmplitude.value;
    surfaceUniforms.uFrequency.value = THREE.MathUtils.damp(surfaceUniforms.uFrequency.value, targetFreq, 2.5, dt);
    wireUniforms.uFrequency.value = surfaceUniforms.uFrequency.value;
    surfaceUniforms.uGoldMix.value = THREE.MathUtils.damp(surfaceUniforms.uGoldMix.value, targetGold, 2.5, dt);
    wireUniforms.uGoldMix.value = surfaceUniforms.uGoldMix.value;
    // Keep the engineered terrain present throughout every spatial chapter.
    // Chapter-specific opacity preserves depth without making the ground disappear.
    const targetOpacity = [0.94, 0.88, 0.82, 0.90, 0.96][environmentIndex] ?? 0.9;
    surfaceUniforms.uOpacity.value = THREE.MathUtils.damp(surfaceUniforms.uOpacity.value, targetOpacity, 2.4, dt);
    wireUniforms.uOpacity.value = surfaceUniforms.uOpacity.value;
    if (groupRef.current) {
      groupRef.current.visible = true;
    }
  });

  return (
    <group ref={groupRef} position={compact ? [0, -2.55, -2.2] : [0.8, -2.05, -2.4]} rotation={[-Math.PI * 0.42, 0, -0.14]}>
      <mesh geometry={geometry} material={surfaceMaterial} />
      <mesh geometry={geometry} material={wireMaterial} position={[0, 0, 0.015]} />
    </group>
  );
}
