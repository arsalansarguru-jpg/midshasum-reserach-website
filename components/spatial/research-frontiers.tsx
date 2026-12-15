"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Compass, X } from "lucide-react";
import { ParallaxSlider, type ParallaxSlide } from "@/components/block/parallax-slider";

export interface ResearchFrontierDomain {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  summary: string;
  inquiryFocus: string[];
  href: string;
  image: string;
  video?: string;
}

export const RESEARCH_FRONTIER_DOMAINS: ResearchFrontierDomain[] = [
  {
    id: "artificial-intelligence",
    code: "01",
    title: "Artificial Intelligence",
    subtitle: "Photonic Neural Architecture",
    summary: "Investigating foundational model behaviour, reasoning architectures, interpretability, and reliability under real-world uncertainty.",
    inquiryFocus: ["Model interpretability", "Reasoning & calibration", "Failure-mode analysis"],
    href: "/research",
    image: "/assets/frontiers/01-ai.jpg",
    video: "/assets/frontiers/01-ai.mp4"
  },
  {
    id: "computational-intelligence",
    code: "02",
    title: "Computational Intelligence",
    subtitle: "Non-Convex Optimization Manifold",
    summary: "Exploring optimisation, evolutionary algorithms, and adaptive mathematical frameworks for high-dimensional problem spaces.",
    inquiryFocus: ["Non-convex optimisation", "Adaptive heuristics", "Information geometry"],
    href: "/research",
    image: "/assets/frontiers/02-comp-intel.jpg",
    video: "/assets/frontiers/02-comp-intel.mp4"
  },
  {
    id: "advanced-engineering",
    code: "03",
    title: "Advanced Engineering",
    subtitle: "Counter-Rotating Axial Assembly",
    summary: "Studying resilient system architectures, deterministic software infrastructure, and precision computational tooling.",
    inquiryFocus: ["Fault-tolerant systems", "Deterministic pipelines", "Verification tooling"],
    href: "/technology",
    image: "/assets/frontiers/03-engineering.jpg",
    video: "/assets/frontiers/03-engineering.mp4"
  },
  {
    id: "quantum-computing",
    code: "04",
    title: "Quantum Computing",
    subtitle: "Cryogenic Dilution Chandelier",
    summary: "Examining theoretical quantum algorithms, error mitigation paradigms, and hybrid classical-quantum computational models.",
    inquiryFocus: ["Hybrid algorithms", "Noise & error analysis", "Simulation bounds"],
    href: "/research",
    image: "/assets/frontiers/04-quantum.jpg",
    video: "/assets/frontiers/04-quantum.mp4"
  },
  {
    id: "autonomous-systems",
    code: "05",
    title: "Autonomous Systems",
    subtitle: "3-Axis Stabilized Sensor Gimbal",
    summary: "Analysing closed-loop decision systems, state estimation, and bounded autonomy in dynamic environments.",
    inquiryFocus: ["State estimation", "Control stability", "Safety envelopes"],
    href: "/technology",
    image: "/frontiers/autonomous-systems.webp"
  },
  {
    id: "scientific-computing",
    code: "06",
    title: "Scientific Computing",
    subtitle: "Coupled Lattice Wave Propagation",
    summary: "Developing numerical methods, reproducible simulation environments, and high-precision computational experiments.",
    inquiryFocus: ["Numerical stability", "Reproducible runs", "Sensitivity sweeps"],
    href: "/research",
    image: "/assets/frontiers/06-scientific.jpg",
    video: "/assets/frontiers/06-scientific.mp4"
  },
  {
    id: "emerging-technologies",
    code: "07",
    title: "Emerging Technologies",
    subtitle: "Photonic Crystal Waveguide Array",
    summary: "Evaluating nascent technological paradigms, hardware-software co-design, and long-horizon institutional implications.",
    inquiryFocus: ["Technology horizon", "First-principles review", "Structural readiness"],
    href: "/technology",
    image: "/assets/frontiers/07-emerging.jpg",
    video: "/assets/frontiers/07-emerging.mp4"
  },
  {
    id: "complex-systems",
    code: "08",
    title: "Complex Systems",
    subtitle: "Geodesic Manifold & Phase Dynamics",
    summary: "Mapping emergent behaviour, network contagion, market microstructure, and regime transitions across coupled systems.",
    inquiryFocus: ["Regime detection", "Network dynamics", "Tail-risk structure"],
    href: "/research",
    image: "/assets/frontiers/08-complex.jpg",
    video: "/assets/frontiers/08-complex.mp4"
  }
];

export function ResearchFrontiers() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<ResearchFrontierDomain>(RESEARCH_FRONTIER_DOMAINS[0]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const slides: ParallaxSlide[] = RESEARCH_FRONTIER_DOMAINS.map((domain) => ({
    id: domain.id,
    title: `${domain.code} · ${domain.title}`,
    image: domain.image,
    video: domain.video,
    alt: `${domain.title}: ${domain.subtitle}`,
    href: domain.href,
    focus: "50% 50%",
    renderOverlay: () => (
      <div
        className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4"
        style={{
          background:
            "linear-gradient(180deg, rgba(7,9,13,0.45) 0%, rgba(7,9,13,0) 35%, rgba(7,9,13,0.88) 100%)"
        }}
      >
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#e1c46b]/90">
            {domain.code}
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-[#c9a227]/75" aria-hidden="true" />
        </div>
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F2F0E9]">
            {domain.title}
          </div>
          <div className="mt-1 font-mono text-[9px] tracking-[0.12em] text-white/60">
            {domain.subtitle}
          </div>
        </div>
      </div>
    )
  }));

  function stepSlider(dir: -1 | 1) {
    const viewport = sectionRef.current?.querySelector<HTMLElement>(".obsidian-parallax-slider__viewport");
    if (!viewport) return;
    viewport.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: dir < 0 ? "ArrowLeft" : "ArrowRight",
        bubbles: true,
        cancelable: true
      })
    );
  }

  return (
    <section
      ref={sectionRef}
      id="section-frontiers"
      data-spatial-section="frontiers"
      className="relative isolate overflow-hidden border-y border-white/10 bg-[#07090d] py-24 md:py-32"
    >
      <div className="container-shell precision-section-heading mb-6">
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
          <p className="hidden max-w-[280px] text-right font-mono text-[10px] uppercase leading-relaxed tracking-[.16em] text-white/45 sm:block">
            Move mouse horizontally or drag to explore.
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => stepSlider(-1)}
              aria-label="Previous research frontier"
              className="glass-surface glass-interactive rounded-lg p-2.5 text-white/75 hover:text-[#e1c46b]"
            >
              <ArrowLeft size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => stepSlider(1)}
              aria-label="Next research frontier"
              className="glass-surface glass-interactive rounded-lg p-2.5 text-white/75 hover:text-[#e1c46b]"
            >
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Mouse-Only Parallax Exhibition */}
      <ParallaxSlider
        slides={slides}
        orientation="portrait"
        parallax={0.22}
        zoom={1.18}
        scrollOnWheel={false}
        mouseParallax={true}
        label="MidShaSum Research Frontiers Exhibition"
        className="text-[#F2F0E9] [--obsidian-parallax-space:1rem] [--obsidian-parallax-radius:4px] [--obsidian-parallax-default-width:270px] [--obsidian-parallax-default-height:420px] [--obsidian-parallax-default-gap:20px]"
      />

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
