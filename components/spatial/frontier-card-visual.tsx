"use client";

import { useEffect, useRef } from "react";

export type FrontierVisualId =
  | "artificial-intelligence"
  | "computational-intelligence"
  | "advanced-engineering"
  | "quantum-computing"
  | "autonomous-systems"
  | "scientific-computing"
  | "emerging-technologies"
  | "complex-systems";

interface Props {
  id: string;
}

/**
 * Renders a unique, continuous, mouse-responsive 3D procedural animation
 * tailored to each Frontiers of Inquiry exhibition card.
 * Pauses automatically when off-screen or when prefers-reduced-motion is enabled.
 */
export function FrontierCardVisual({ id }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    let raf = 0;
    let visible = false;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let time = 0;
    let lastTs = performance.now();
    let smoothPx = 0;
    let smoothPy = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) {
          lastTs = performance.now();
          raf = requestAnimationFrame(tick);
        }
      },
      { rootMargin: "120px" }
    );
    io.observe(canvas);

    const project = (x: number, y: number, z: number, cx: number, cy: number, fov = 320) => {
      const scale = fov / (fov + z);
      return { x: cx + x * scale, y: cy + y * scale, scale, z };
    };

    const rotY = (x: number, z: number, a: number) => [
      x * Math.cos(a) - z * Math.sin(a),
      x * Math.sin(a) + z * Math.cos(a)
    ];

    const rotX = (y: number, z: number, a: number) => [
      y * Math.cos(a) - z * Math.sin(a),
      y * Math.sin(a) + z * Math.cos(a)
    ];

    // 01: Topographic Intelligence — contour deformation + central vortex + travelling gold light
    const drawTopographic = (t: number, cx: number, cy: number) => {
      const rings = 11;
      for (let r = 1; r <= rings; r++) {
        const baseR = (r / rings) * Math.min(width, height) * 0.44;
        const isGoldRing = r % 3 === 0 || r === 5;
        ctx.beginPath();
        const steps = 64;
        for (let i = 0; i <= steps; i++) {
          const ang = (i / steps) * Math.PI * 2;
          const wave =
            Math.sin(ang * 3 + t * 1.1 + r * 0.45) * 6 +
            Math.cos(ang * 5 - t * 0.85) * 3.5;
          const vortexTwist = ang + Math.sin(t * 0.6 + r * 0.3) * 0.25 + smoothPx * 0.35;
          const px = Math.cos(vortexTwist) * (baseR + wave) + smoothPx * (12 - r);
          const py = Math.sin(vortexTwist) * (baseR * 0.72 + wave * 0.7) + smoothPy * (12 - r);
          const pt = project(px, py - 10, Math.sin(ang + t) * 18, cx, cy);
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.closePath();
        ctx.strokeStyle = isGoldRing
          ? `rgba(225, 196, 107, ${0.28 + 0.16 * Math.sin(t * 1.6 + r)})`
          : "rgba(255, 255, 255, 0.10)";
        ctx.lineWidth = isGoldRing ? 1.2 : 0.7;
        ctx.stroke();
      }
      // Travelling gold vortex node
      const orbAng = t * 1.3;
      const orbR = Math.min(width, height) * 0.22;
      const ox = cx + Math.cos(orbAng) * orbR + smoothPx * 10;
      const oy = cy - 10 + Math.sin(orbAng) * orbR * 0.72 + smoothPy * 10;
      const grad = ctx.createRadialGradient(ox, oy, 1, ox, oy, 18);
      grad.addColorStop(0, "rgba(225, 196, 107, 0.85)");
      grad.addColorStop(1, "rgba(201, 162, 39, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(ox, oy, 18, 0, Math.PI * 2);
      ctx.fill();
    };

    // 02: Computational Structures — rotating nested geometric vertices + connections
    const drawComputational = (t: number, cx: number, cy: number) => {
      const verts: [number, number, number][] = [
        [0, -78, 0], [0, 78, 0],
        [-68, 0, 0], [68, 0, 0],
        [0, 0, -68], [0, 0, 68],
        [-42, -42, 42], [42, -42, -42],
        [-42, 42, -42], [42, 42, 42]
      ];
      const edges: [number, number][] = [
        [0, 2], [0, 3], [0, 4], [0, 5],
        [1, 2], [1, 3], [1, 4], [1, 5],
        [2, 5], [5, 3], [3, 4], [4, 2],
        [6, 7], [7, 8], [8, 9], [9, 6],
        [0, 6], [1, 9], [2, 8], [3, 7]
      ];
      const ay = t * 0.55 + smoothPx * 0.8;
      const ax = 0.35 + Math.sin(t * 0.4) * 0.2 + smoothPy * 0.6;
      const pts = verts.map(([vx, vy, vz], idx) => {
        const pulse = idx >= 6 ? 1 + Math.sin(t * 1.4 + idx) * 0.12 : 1;
        const [x1, z1] = rotY(vx * pulse, vz * pulse, ay + (idx >= 6 ? t * 0.25 : 0));
        const [y2, z2] = rotX(vy * pulse, z1, ax);
        return project(x1, y2, z2, cx, cy - 8);
      });
      edges.forEach(([a, b], idx) => {
        ctx.beginPath();
        ctx.moveTo(pts[a].x, pts[a].y);
        ctx.lineTo(pts[b].x, pts[b].y);
        ctx.strokeStyle = idx >= 12 ? "rgba(225, 196, 107, 0.45)" : "rgba(255, 255, 255, 0.18)";
        ctx.lineWidth = idx >= 12 ? 1.15 : 0.8;
        ctx.stroke();
      });
      pts.forEach((p, i) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, i < 6 ? 2.4 : 1.8, 0, Math.PI * 2);
        ctx.fillStyle = i < 6 ? "rgba(225, 196, 107, 0.85)" : "rgba(242, 240, 233, 0.65)";
        ctx.fill();
      });
    };

    // 03 / 06: Parametric / Mathematical Surface — deforming 3D wireframe lattice
    const drawParametric = (t: number, cx: number, cy: number, variant: "engineering" | "math") => {
      const cols = 12;
      const rows = 10;
      const spanX = width * 0.72;
      const spanZ = 140;
      const ay = smoothPx * 0.45 + (variant === "engineering" ? t * 0.15 : 0.2);
      const ax = 0.55 + smoothPy * 0.3;
      const grid: { x: number; y: number }[][] = [];
      for (let r = 0; r <= rows; r++) {
        const rowPts: { x: number; y: number }[] = [];
        for (let c = 0; c <= cols; c++) {
          const u = c / cols - 0.5;
          const v = r / rows - 0.5;
          const x0 = u * spanX;
          const z0 = v * spanZ;
          const y0 =
            Math.sin(u * 6 + t * 1.3) * Math.cos(v * 5 - t * 0.9) * 24 +
            (variant === "math" ? Math.sin((u + v) * 8 + t) * 10 : 0);
          const [x1, z1] = rotY(x0, z0, ay);
          const [y2, z2] = rotX(y0, z1, ax);
          rowPts.push(project(x1, y2 + 12, z2, cx, cy));
        }
        grid.push(rowPts);
      }
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath();
        for (let c = 0; c <= cols; c++) {
          const p = grid[r][c];
          if (c === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        const isHighlight = r === Math.floor((Math.sin(t * 0.8) * 0.5 + 0.5) * rows);
        ctx.strokeStyle = isHighlight ? "rgba(225, 196, 107, 0.55)" : "rgba(201, 162, 39, 0.22)";
        ctx.lineWidth = isHighlight ? 1.3 : 0.75;
        ctx.stroke();
      }
      for (let c = 0; c <= cols; c++) {
        ctx.beginPath();
        for (let r = 0; r <= rows; r++) {
          const p = grid[r][c];
          if (r === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
        ctx.lineWidth = 0.65;
        ctx.stroke();
      }
    };

    // 04 / 05: Concentric Mechanical / Quantum Rings + Turbine Arcs
    const drawConcentricRings = (t: number, cx: number, cy: number) => {
      const rings = 5;
      for (let i = 1; i <= rings; i++) {
        const radius = i * 18 + 14;
        const speed = (i % 2 === 0 ? 1 : -1) * (0.4 + i * 0.14);
        const start = t * speed + smoothPx * i * 0.25;
        ctx.save();
        ctx.translate(cx + smoothPx * 6, cy - 8 + smoothPy * 6);
        ctx.scale(1, 0.78 + Math.sin(t * 0.5 + i) * 0.08);
        ctx.beginPath();
        ctx.arc(0, 0, radius, start, start + Math.PI * 1.45);
        ctx.strokeStyle = i % 2 === 1 ? "rgba(225, 196, 107, 0.48)" : "rgba(255, 255, 255, 0.22)";
        ctx.lineWidth = i === 3 ? 1.6 : 1;
        ctx.stroke();
        ctx.restore();
      }
    };

    // 07 / 08: Attractor / Photonic Phase Filaments
    const drawAttractor = (t: number, cx: number, cy: number) => {
      const strands = 4;
      for (let s = 0; s < strands; s++) {
        ctx.beginPath();
        for (let i = 0; i <= 72; i++) {
          const p = (i / 72) * Math.PI * 2;
          const x = Math.sin(p * 2 + t * 0.8 + s * 1.1) * 70 + smoothPx * 14;
          const y = Math.cos(p * 3 - t * 0.6 + s * 0.7) * 54 + smoothPy * 14;
          const px = cx + x;
          const py = cy - 8 + y;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = s === 0 ? "rgba(225, 196, 107, 0.52)" : "rgba(201, 162, 39, 0.18)";
        ctx.lineWidth = s === 0 ? 1.3 : 0.8;
        ctx.stroke();
      }
    };

    const tick = (now: number) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      time += dt;

      const targetPx = pointerRef.current.active ? pointerRef.current.x : 0;
      const targetPy = pointerRef.current.active ? pointerRef.current.y : 0;
      smoothPx += (targetPx - smoothPx) * Math.min(1, dt * 6);
      smoothPy += (targetPy - smoothPy) * Math.min(1, dt * 6);

      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.5;

      if (id === "artificial-intelligence") {
        drawTopographic(time, cx, cy);
      } else if (id === "computational-intelligence") {
        drawComputational(time, cx, cy);
      } else if (id === "advanced-engineering") {
        drawConcentricRings(time, cx, cy);
      } else if (id === "quantum-computing") {
        drawConcentricRings(time * 0.85 + 1.2, cx, cy);
      } else if (id === "autonomous-systems") {
        drawComputational(time * 0.8 + 0.9, cx, cy);
      } else if (id === "scientific-computing") {
        drawParametric(time, cx, cy, "math");
      } else if (id === "emerging-technologies") {
        drawParametric(time * 0.9, cx, cy, "engineering");
      } else {
        drawAttractor(time, cx, cy);
      }

      raf = requestAnimationFrame(tick);
    };

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [id]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        pointerRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        pointerRef.current.active = true;
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      className="pointer-events-auto absolute inset-0 z-10 h-full w-full mix-blend-screen opacity-85"
    />
  );
}
