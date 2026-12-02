"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Compass, X } from "lucide-react";
import { FrontierExhibitCardView, FrontierGalleryCanvas } from "@/components/spatial/frontier-exhibits-3d";

export interface ResearchFrontierDomain {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  summary: string;
  inquiryFocus: string[];
  href: string;
}

export const RESEARCH_FRONTIER_DOMAINS: ResearchFrontierDomain[] = [
  {
    id: "artificial-intelligence",
    code: "01",
    title: "Artificial Intelligence",
    subtitle: "Multi-Layer Neural Tensor Architecture",
    summary: "Investigating foundational model behaviour, reasoning architectures, interpretability, and reliability under real-world uncertainty.",
    inquiryFocus: ["Model interpretability", "Reasoning & calibration", "Failure-mode analysis"],
    href: "/research"
  },
  {
    id: "computational-intelligence",
    code: "02",
    title: "Computational Intelligence",
    subtitle: "Non-Convex Optimization Manifold",
    summary: "Exploring optimisation, evolutionary algorithms, and adaptive mathematical frameworks for high-dimensional problem spaces.",
    inquiryFocus: ["Non-convex optimisation", "Adaptive heuristics", "Information geometry"],
    href: "/research"
  },
  {
    id: "advanced-engineering",
    code: "03",
    title: "Advanced Engineering",
    subtitle: "Exploded Axial Mechanical Assembly",
    summary: "Studying resilient system architectures, deterministic software infrastructure, and precision computational tooling.",
    inquiryFocus: ["Fault-tolerant systems", "Deterministic pipelines", "Verification tooling"],
    href: "/technology"
  },
  {
    id: "quantum-computing",
    code: "04",
    title: "Quantum Computing",
    subtitle: "Cryogenic Dilution Chandelier",
    summary: "Examining theoretical quantum algorithms, error mitigation paradigms, and hybrid classical-quantum computational models.",
    inquiryFocus: ["Hybrid algorithms", "Noise & error analysis", "Simulation bounds"],
    href: "/research"
  },
  {
    id: "autonomous-systems",
    code: "05",
    title: "Autonomous Systems",
    subtitle: "3-Axis Stabilized Sensor Gimbal",
    summary: "Analysing closed-loop decision systems, state estimation, and bounded autonomy in dynamic environments.",
    inquiryFocus: ["State estimation", "Control stability", "Safety envelopes"],
    href: "/technology"
  },
  {
    id: "scientific-computing",
    code: "06",
    title: "Scientific Computing",
    subtitle: "Coupled Molecular & Lattice Simulation",
    summary: "Developing numerical methods, reproducible simulation environments, and high-precision computational experiments.",
    inquiryFocus: ["Numerical stability", "Reproducible runs", "Sensitivity sweeps"],
    href: "/research"
  },
  {
    id: "emerging-technologies",
    code: "07",
    title: "Emerging Technologies",
    subtitle: "Photonic Crystal Waveguide Array",
    summary: "Evaluating nascent technological paradigms, hardware-software co-design, and long-horizon institutional implications.",
    inquiryFocus: ["Technology horizon", "First-principles review", "Structural readiness"],
    href: "/technology"
  },
  {
    id: "complex-systems",
    code: "08",
    title: "Complex Systems",
    subtitle: "Geodesic Network & Phase Propagation",
    summary: "Mapping emergent behaviour, network contagion, market microstructure, and regime transitions across coupled systems.",
    inquiryFocus: ["Regime detection", "Network dynamics", "Tail-risk structure"],
    href: "/research"
  }
];

export function ResearchFrontiers() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<ResearchFrontierDomain>(RESEARCH_FRONTIER_DOMAINS[0]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  function stepScroll(dir: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * 320, behavior: reducedMotion ? "auto" : "smooth" });
  }

  return (
    <section
      ref={sectionRef}
      id="section-frontiers"
      data-spatial-section="frontiers"
      className="relative isolate overflow-hidden border-y border-white/10 bg-[#07090d] py-24 md:py-32"
    >
      {/* Single Shared WebGL Canvas for all 8 3D Exhibits */}
      <FrontierGalleryCanvas eventSourceRef={sectionRef} />

      <div className="container-shell precision-section-heading mb-12">
        <div>
          <div className="flex items-center gap-3">
            <Compass className="text-[#c9a227]" size={15} aria-hidden="true" />
            <span className="font-mono text-[10px] uppercase tracking-[.26em] text-[#e1c46b]">
              Exhibition · Proposed Exploration Domains
            </span>
          </div>
          <h2 className="type-section mt-5 text-white">
            Frontiers of <span className="text-[#d8b84f]">Inquiry.</span>
          </h2>
        </div>

        <div className="flex items-center gap-4">
          <p className="hidden max-w-[260px] text-right font-mono text-[10px] uppercase leading-relaxed tracking-[.16em] text-white/45 sm:block">
            Proposed visual categories of inquiry. Hover exhibits to articulate.
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => stepScroll(-1)}
              aria-label="Previous research frontier"
              className="glass-surface glass-interactive rounded-lg p-2.5 text-white/75 hover:text-[#e1c46b]"
            >
              <ArrowLeft size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => stepScroll(1)}
              aria-label="Next research frontier"
              className="glass-surface glass-interactive rounded-lg p-2.5 text-white/75 hover:text-[#e1c46b]"
            >
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal 3D Exhibition Track */}
      <div
        ref={trackRef}
        tabIndex={0}
        aria-label="MidShaSum Research Frontiers 3D Exhibition"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") stepScroll(-1);
          if (e.key === "ArrowRight") stepScroll(1);
        }}
        className="container-shell frontier-track flex snap-x snap-mandatory gap-5 overflow-x-auto pb-5 outline-none"
      >
        {RESEARCH_FRONTIER_DOMAINS.map((domain) => {
          const isSelected = selected.id === domain.id;
          const isHovered = hoveredId === domain.id;
          return (
            <button
              key={domain.id}
              type="button"
              onMouseEnter={() => setHoveredId(domain.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => {
                setSelected(domain);
                setDrawerOpen(true);
              }}
              className={`precision-card group relative flex w-[clamp(250px,23vw,300px)] shrink-0 snap-start flex-col overflow-hidden rounded-sm border text-left transition-all duration-500 ${
                isSelected
                  ? "border-[#c9a227]/60 bg-[#0b1018]"
                  : "border-white/12 bg-[#070a10] hover:border-[#c9a227]/40"
              }`}
            >
              <div className="precision-parallax relative h-[clamp(280px,36vh,370px)] w-full overflow-hidden bg-[#06090f]" data-parallax="-14">
                <FrontierExhibitCardView
                  id={domain.id}
                  hovered={isHovered || isSelected}
                  reducedMotion={reducedMotion}
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#06090f] to-transparent" />
                <span className="pointer-events-none absolute left-4 top-4 font-mono text-[10px] tracking-[0.2em] text-[#e1c46b]/80">
                  {domain.code}
                </span>
              </div>

              <div className="flex w-full items-center justify-between gap-3 border-t border-white/10 px-4 py-3.5">
                <div className="min-w-0">
                  <div className="truncate font-mono text-[11px] uppercase tracking-[0.14em] text-[#F2F0E9]">
                    {domain.title}
                  </div>
                  <div className="mt-0.5 truncate font-mono text-[9px] tracking-[0.12em] text-white/45">
                    {domain.subtitle}
                  </div>
                </div>
                <ArrowUpRight
                  size={14}
                  aria-hidden="true"
                  className="shrink-0 text-white/40 transition-colors group-hover:text-[#e1c46b]"
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Domain Selector & Active Dossier Bar */}
      <div className="container-shell mt-6">
        <div className="flex flex-wrap gap-2 border-t border-white/10 pt-6">
          {RESEARCH_FRONTIER_DOMAINS.map((domain) => {
            const active = selected.id === domain.id;
            return (
              <button
                key={domain.id}
                type="button"
                onClick={() => {
                  setSelected(domain);
                  setDrawerOpen(true);
                }}
                className={`rounded-lg px-3.5 py-2 font-mono text-[10px] uppercase tracking-[.16em] transition-colors ${
                  active
                    ? "border border-[#C9A227]/60 bg-[#C9A227]/15 text-[#e1c46b]"
                    : "glass-surface glass-interactive text-white/60 hover:text-white"
                }`}
              >
                {domain.code} · {domain.title}
              </button>
            );
          })}
        </div>

        {/* Active Frontier Dossier */}
        <div className="glass-elevated precision-card mt-8 grid gap-8 rounded-sm p-7 md:grid-cols-[1.4fr_1fr] md:items-center md:p-9">
          <div>
            <div className="flex items-center justify-between gap-4">
              <span className="font-mono text-[10px] uppercase tracking-[.22em] text-[#c9a227]">
                Domain {selected.code} · {selected.subtitle}
              </span>
              {drawerOpen && (
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Collapse detail focus"
                  className="text-white/40 hover:text-white md:hidden"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <h3 className="type-card mt-3 text-white">{selected.title}</h3>
            <p className="type-body-sm mt-3 max-w-2xl text-white/65">{selected.summary}</p>
          </div>
          <div className="flex flex-col justify-between gap-5 border-t border-white/10 pt-5 md:border-l md:border-t-0 md:pl-8 md:pt-0">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[.2em] text-white/45">
                Areas of conceptual inquiry
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-white/75">
                {selected.inquiryFocus.map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <span className="h-1 w-1 bg-[#c9a227]" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <Link href={selected.href} className="btn-quiet w-fit !py-2">
              Explore institutional scope <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
