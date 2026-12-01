"use client";

import { useEffect, useRef } from "react";

interface Props {
  id: string;
}

/**
 * Renders 8 domain-authentic, studio-consistent procedural 3D visualizations
 * for the Frontiers of Inquiry exhibition gallery.
 * Shared material palette: Obsidian, Titanium (#8EA0AA), Brushed Gold (#C9A227 / #E1C46B), Architectural Glass.
 * States: IDLE (autonomous physics), INTERACTION (pointer orientation & pulse), CINEMATIC (layered depth).
 */
export function FrontierCardVisual({ id }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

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

    // 01 — Artificial Intelligence: Layered Neural Architecture + Travelling Signal Pulses
    const drawNeuralArchitecture = (t: number, cx: number, cy: number) => {
      const layers = [
        [-68, [-48, 0, 48]],
        [-22, [-62, -20, 20, 62]],
        [24, [-54, -18, 18, 54]],
        [70, [-36, 0, 36]]
      ] as const;

      const ay = Math.sin(t * 0.35) * 0.25 + smoothPx * 0.55;
      const ax = Math.cos(t * 0.28) * 0.14 + smoothPy * 0.4;

      const projectedLayers = layers.map(([lx, ys]) =>
        ys.map((ly, idx) => {
          const lz = Math.sin(t * 0.9 + idx * 1.4 + lx * 0.05) * 18;
          const [x1, z1] = rotY(lx, lz, ay);
          const [y2, z2] = rotX(ly - 8, z1, ax);
          return project(x1, y2, z2, cx, cy);
        })
      );

      // Synaptic pathways + travelling signal pulses
      for (let l = 0; l < projectedLayers.length - 1; l++) {
        const curr = projectedLayers[l];
        const next = projectedLayers[l + 1];
        curr.forEach((a, i) => {
          next.forEach((b, j) => {
            if ((i + j) % 2 === 0 || curr.length <= 3) {
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.strokeStyle = "rgba(142, 160, 170, 0.16)";
              ctx.lineWidth = 0.75;
              ctx.stroke();

              // Signal pulse along active pathway
              if ((i + j + l) % 3 === 0) {
                const phase = (t * 0.65 + (i * 0.31 + j * 0.23 + l * 0.19)) % 1;
                const px = a.x + (b.x - a.x) * phase;
                const py = a.y + (b.y - a.y) * phase;
                ctx.beginPath();
                ctx.arc(px, py, 2.0, 0, Math.PI * 2);
                ctx.fillStyle = "rgba(225, 196, 107, 0.9)";
                ctx.fill();
              }
            }
          });
        });
      }

      // Layer nodes
      projectedLayers.forEach((layer, lIdx) => {
        layer.forEach((p, nIdx) => {
          const glow = 0.5 + 0.5 * Math.sin(t * 1.8 - lIdx * 0.9 + nIdx);
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.8 + glow * 1.1, 0, Math.PI * 2);
          ctx.fillStyle = glow > 0.72 ? "rgba(225, 196, 107, 0.92)" : "rgba(242, 240, 233, 0.65)";
          ctx.fill();
        });
      });
    };

    // 02 — Computational Intelligence: Non-Convex Optimization Manifold + Converging Agents
    const drawOptimizationManifold = (t: number, cx: number, cy: number) => {
      const rings = 9;
      const ay = t * 0.2 + smoothPx * 0.6;
      const ax = 0.62 + smoothPy * 0.35;
      for (let r = 1; r <= rings; r++) {
        const rad = r * 11;
        ctx.beginPath();
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * Math.PI * 2;
          const x0 = Math.cos(a) * rad;
          const z0 = Math.sin(a) * rad;
          const y0 = Math.sin(rad * 0.08 - t * 1.2) * 14 + Math.cos(a * 3 + t * 0.6) * 8;
          const [x1, z1] = rotY(x0, z0, ay);
          const [y2, z2] = rotX(y0, z1, ax);
          const p = project(x1, y2, z2, cx, cy - 6);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
        ctx.strokeStyle = r % 3 === 0 ? "rgba(201, 162, 39, 0.42)" : "rgba(142, 160, 170, 0.16)";
        ctx.lineWidth = r % 3 === 0 ? 1.1 : 0.7;
        ctx.stroke();
      }
      // Converging optimization particles
      for (let k = 0; k < 6; k++) {
        const prog = (t * 0.32 + k / 6) % 1;
        const rad = (1 - prog) * 92;
        const ang = k * 1.05 + prog * 4.2 + smoothPx * 0.5;
        const x0 = Math.cos(ang) * rad;
        const z0 = Math.sin(ang) * rad;
        const y0 = Math.sin(rad * 0.08 - t * 1.2) * 14;
        const [x1, z1] = rotY(x0, z0, ay);
        const [y2, z2] = rotX(y0, z1, ax);
        const p = project(x1, y2, z2, cx, cy - 6);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(225, 196, 107, 0.95)";
        ctx.fill();
      }
    };

    // 03 — Advanced Engineering: Exploded Coaxial Mechanical Assembly + Turbine Blades
    const drawEngineeredAssembly = (t: number, cx: number, cy: number) => {
      const tx = cx + smoothPx * 10;
      const ty = cy - 8 + smoothPy * 8;
      // Outer titanium stator ring with ticks
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(t * 0.18 + smoothPx * 0.3);
      ctx.beginPath();
      ctx.arc(0, 0, 88, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(142, 160, 170, 0.35)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 82, Math.sin(a) * 82);
        ctx.lineTo(Math.cos(a) * 90, Math.sin(a) * 90);
        ctx.strokeStyle = i % 6 === 0 ? "rgba(225, 196, 107, 0.85)" : "rgba(255, 255, 255, 0.22)";
        ctx.lineWidth = i % 6 === 0 ? 1.5 : 0.8;
        ctx.stroke();
      }
      ctx.restore();

      // Counter-rotating turbine blades
      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(-t * 0.55);
      for (let b = 0; b < 12; b++) {
        const a = (b / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 24, Math.sin(a) * 24);
        ctx.lineTo(Math.cos(a + 0.22) * 68, Math.sin(a + 0.22) * 68);
        ctx.strokeStyle = b % 3 === 0 ? "rgba(201, 162, 39, 0.58)" : "rgba(242, 240, 233, 0.24)";
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(225, 196, 107, 0.75)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    };

    // 04 — Quantum Computing: Cryogenic Tiered Discs + Phase-Coupled Qubit Core
    const drawQuantumCryostat = (t: number, cx: number, cy: number) => {
      const tiers = [
        { y: -74, r: 68 },
        { y: -40, r: 54 },
        { y: -6, r: 42 },
        { y: 28, r: 30 }
      ];
      tiers.forEach((tier, idx) => {
        const bob = Math.sin(t * 1.1 + idx * 0.8) * 3;
        const rx = tier.r;
        const ry = tier.r * (0.26 + smoothPy * 0.06);
        ctx.beginPath();
        ctx.ellipse(cx + smoothPx * (4 - idx) * 2, cy + tier.y + bob, rx, ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = idx % 2 === 0 ? "rgba(225, 196, 107, 0.5)" : "rgba(142, 160, 170, 0.35)";
        ctx.lineWidth = 1.1;
        ctx.stroke();
      });
      // Vertical cryogenic suspension rods + central qubit pulse
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(cx + side * 26, cy - 74);
        ctx.lineTo(cx + side * 12, cy + 56);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
        ctx.lineWidth = 0.8;
        ctx.stroke();
      });
      const pulse = 5 + Math.sin(t * 2.4) * 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy + 58, pulse, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(225, 196, 107, 0.85)";
      ctx.fill();
    };

    // 05 — Autonomous Systems: 3-Axis Gimbal & State-Estimation Sweep
    const drawAutonomousGimbal = (t: number, cx: number, cy: number) => {
      const tx = cx + smoothPx * 8;
      const ty = cy - 8 + smoothPy * 8;
      [76, 56, 36].forEach((r, idx) => {
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(t * (idx % 2 === 0 ? 0.38 : -0.52) + idx);
        ctx.scale(1, 0.55 + 0.35 * Math.sin(t * 0.7 + idx));
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 1.65);
        ctx.strokeStyle = idx === 1 ? "rgba(225, 196, 107, 0.65)" : "rgba(142, 160, 170, 0.35)";
        ctx.lineWidth = idx === 1 ? 1.4 : 1.0;
        ctx.stroke();
        ctx.restore();
      });
      // Sweeping sensor vector
      const sweepAng = t * 1.15 + smoothPx * 0.8;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx + Math.cos(sweepAng) * 76, ty + Math.sin(sweepAng) * 76);
      ctx.strokeStyle = "rgba(225, 196, 107, 0.75)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };

    // 06 — Scientific Computing: Parametric Wave & Isoline Solver
    const drawParametricSolver = (t: number, cx: number, cy: number) => {
      const cols = 12;
      const rows = 10;
      const spanX = width * 0.74;
      const spanZ = 140;
      const ay = 0.25 + smoothPx * 0.45;
      const ax = 0.58 + smoothPy * 0.3;
      const grid: { x: number; y: number }[][] = [];
      for (let r = 0; r <= rows; r++) {
        const rowPts: { x: number; y: number }[] = [];
        for (let c = 0; c <= cols; c++) {
          const u = c / cols - 0.5;
          const v = r / rows - 0.5;
          const x0 = u * spanX;
          const z0 = v * spanZ;
          const y0 = Math.sin(u * 6 + t * 1.35) * Math.cos(v * 5 - t * 0.95) * 24;
          const [x1, z1] = rotY(x0, z0, ay);
          const [y2, z2] = rotX(y0, z1, ax);
          rowPts.push(project(x1, y2 + 8, z2, cx, cy));
        }
        grid.push(rowPts);
      }
      const activeRow = Math.floor(((Math.sin(t * 0.9) + 1) * 0.5) * rows);
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath();
        for (let c = 0; c <= cols; c++) {
          const p = grid[r][c];
          if (c === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = r === activeRow ? "rgba(225, 196, 107, 0.65)" : "rgba(201, 162, 39, 0.22)";
        ctx.lineWidth = r === activeRow ? 1.4 : 0.75;
        ctx.stroke();
      }
    };

    // 07 — Emerging Technologies: Crystalline Bravais Lattice + Photon Beam
    const drawCrystalLattice = (t: number, cx: number, cy: number) => {
      const ay = t * 0.32 + smoothPx * 0.7;
      const ax = 0.42 + smoothPy * 0.5;
      const pts: { x: number; y: number }[] = [];
      [-40, 0, 40].forEach((x) => {
        [-40, 0, 40].forEach((y) => {
          [-40, 40].forEach((z) => {
            const [x1, z1] = rotY(x, z, ay);
            const [y2, z2] = rotX(y, z1, ax);
            pts.push(project(x1, y2 - 8, z2, cx, cy));
          });
        });
      });
      for (let i = 0; i < pts.length; i++) {
        if (i + 1 < pts.length && i % 2 === 0) {
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
          ctx.strokeStyle = "rgba(142, 160, 170, 0.28)";
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(pts[i].x, pts[i].y, i % 4 === 0 ? 2.5 : 1.6, 0, Math.PI * 2);
        ctx.fillStyle = i % 4 === 0 ? "rgba(225, 196, 107, 0.88)" : "rgba(242, 240, 233, 0.55)";
        ctx.fill();
      }
    };

    // 08 — Complex Systems: Coupled Phase-Space Attractor & Contagion Hubs
    const drawComplexAttractor = (t: number, cx: number, cy: number) => {
      for (let s = 0; s < 3; s++) {
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
          const p = (i / 80) * Math.PI * 2;
          const x = cx + Math.sin(p * 2 + t * 0.7 + s * 1.2) * 72 + smoothPx * 12;
          const y = cy - 8 + Math.cos(p * 3 - t * 0.55 + s * 0.8) * 54 + smoothPy * 10;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = s === 0 ? "rgba(225, 196, 107, 0.55)" : "rgba(142, 160, 170, 0.22)";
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

      switch (id) {
        case "artificial-intelligence":
          drawNeuralArchitecture(time, cx, cy);
          break;
        case "computational-intelligence":
          drawOptimizationManifold(time, cx, cy);
          break;
        case "advanced-engineering":
          drawEngineeredAssembly(time, cx, cy);
          break;
        case "quantum-computing":
          drawQuantumCryostat(time, cx, cy);
          break;
        case "autonomous-systems":
          drawAutonomousGimbal(time, cx, cy);
          break;
        case "scientific-computing":
          drawParametricSolver(time, cx, cy);
          break;
        case "emerging-technologies":
          drawCrystalLattice(time, cx, cy);
          break;
        default:
          drawComplexAttractor(time, cx, cy);
          break;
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
      className="pointer-events-auto absolute inset-0 z-10 h-full w-full mix-blend-screen opacity-90"
    />
  );
}
