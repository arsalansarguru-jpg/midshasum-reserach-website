"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Mail, Handshake, Lightbulb } from "lucide-react";
import { HeroVideoScrub } from "@/components/spatial/hero-video-scrub";
import { SpatialViewport } from "@/components/spatial/spatial-viewport";
import { ResearchFrontiers } from "@/components/spatial/research-frontiers";
import { MethodologySpatial } from "@/components/spatial/methodology-spatial";
import { GlassDimensionalCard, GlassMetric } from "@/components/glass/glass";
import { initSpatialScrollMotion } from "@/lib/motion";
import { intelligenceArticles } from "@/lib/intelligence";

export function SpatialUniverse() {
  const universeRoot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cleanupMotion = initSpatialScrollMotion(universeRoot.current);
    return () => cleanupMotion();
  }, []);

  return (
    <div ref={universeRoot} className="relative bg-[#080A0D] text-[#F2F0E9]">
      {/* ─── 10K WEBSITES SCROLL-SCRUBBED VIDEO HERO ─── */}
      <HeroVideoScrub />

      {/* ─── INSTITUTIONAL INTRODUCTION (WARM IVORY EDITORIAL SPREAD) ─── */}
      <section
        id="section-institution"
        className="band-ivory border-y border-black/10 py-24 md:py-32"
      >
        <div className="container-shell grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div data-motion-reveal>
            <p className="eyebrow-ivory">Independent Research Institution</p>
            <h2 className="type-section mt-5 text-[#0B0E13]">
              Built for enquiry, <span className="text-[#8C6D14]">not noise.</span>
            </h2>
          </div>
          <div className="space-y-6" data-motion-reveal>
            <p className="type-body text-[#4E5561]">
              MidShaSum Research is an independent research and technology institution dedicated to quantitative inquiry, financial technology, computational science, and intelligent systems.
            </p>
            <p className="type-body-sm text-[#4E5561]">
              Rather than publishing speculative claims or chasing short-lived cycles, the institution is structured around verifiable evidence, deterministic engineering, and long-horizon inquiry.
            </p>
            <div className="grid gap-4 border-t border-black/10 pt-8 sm:grid-cols-3" data-motion-stagger>
              <div data-motion-item><GlassMetric tone="light" index="01 / Focus" label="Quantitative & Systems" /></div>
              <div data-motion-item><GlassMetric tone="light" index="02 / Standard" label="Method Before Conclusion" /></div>
              <div data-motion-item><GlassMetric tone="light" index="03 / Governance" label="Transparent Attribution" /></div>
            </div>
            <div className="pt-2">
              <Link href="/about" className="btn-dark">
                Read institutional philosophy <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── RESEARCH FRONTIERS (OBSIDIANUI PARALLAX SLIDER) ─── */}
      <ResearchFrontiers />

      {/* ─── RESEARCH METHODOLOGY (SPATIAL PROCESS VISUALISATION) ─── */}
      <MethodologySpatial />

      {/* ─── INSIGHTS AND PUBLICATIONS (DEEP NAVY) ─── */}
      <section
        id="section-insights"
        data-spatial-section="insights"
        className="band-navy border-b border-white/10 py-24 md:py-32"
      >
        <div className="container-shell grid gap-14 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="eyebrow">Insights &amp; Publications</p>
            <h2 className="type-section mt-5 text-[#F2F0E9]">
              A considered record, not a content feed.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-white/65">
              The MidShaSum Research Intelligence library is structured for research articles, institutional perspectives, technical insights and emerging technology analysis.
            </p>
            <Link href="/intelligence" className="btn-quiet mt-8">
              Open Intelligence library <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <GlassDimensionalCard variant="elevated" className="p-8 md:p-10">
            {intelligenceArticles.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2">
                {intelligenceArticles.map((article) => (
                  <Link
                    key={article.slug}
                    href={`/intelligence/${article.slug}`}
                    className="glass-card-interactive group block p-6"
                  >
                    <span className="eyebrow">{article.category}</span>
                    <h3 className="font-display mt-3 text-xl font-light text-white group-hover:text-[#e1c46b]">
                      {article.title}
                    </h3>
                    <p className="mt-3 text-xs leading-6 text-white/55">{article.excerpt}</p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex items-start gap-5">
                <BookOpen className="mt-1 shrink-0 text-[#c9a227]" size={24} aria-hidden="true" />
                <div>
                  <div className="eyebrow">Editorial Programme</div>
                  <h3 className="font-display mt-4 text-2xl font-light text-white">
                    No publications yet.
                  </h3>
                  <p className="mt-4 max-w-xl text-sm leading-8 text-white/55">
                    Research notes, technical insights and institutional perspectives will be published here only after factual and editorial review. No unverified findings or fabricated publications are presented.
                  </p>
                  <div className="mt-7 flex flex-wrap gap-3 font-mono text-[10px] uppercase tracking-[.2em] text-[#e1c46b]">
                    <span>Research Articles</span>
                    <span className="text-white/25">·</span>
                    <span>Institutional Perspectives</span>
                    <span className="text-white/25">·</span>
                    <span>Technical Insights</span>
                  </div>
                </div>
              </div>
            )}
          </GlassDimensionalCard>
        </div>
      </section>

      {/* ─── CONTACT AND INSTITUTIONAL ENQUIRIES ─── */}
      <section
        id="section-contact"
        data-spatial-section="contact"
        className="spatial-hero relative isolate overflow-hidden bg-[#080A0D] py-24 md:py-32"
      >
        <SpatialViewport variant="contact" />
        <div className="container-shell relative z-10">
          <div className="max-w-3xl">
            <p className="eyebrow">Institutional Enquiries</p>
            <h2 className="type-section mt-6 text-[#F2F0E9]">
              Beyond the Known.
              <br />
              <span className="text-[#E1C46B]">By Design.</span>
            </h2>
            <p className="mt-6 max-w-xl text-sm leading-8 text-white/65 sm:text-base">
              MidShaSum Research welcomes considered enquiries relating to research collaboration, technology partnerships, licensing and institutional relationships.
            </p>
          </div>

          <div className="glass-surface precision-card mt-12 grid gap-0 rounded-sm md:grid-cols-3" data-parallax="10">
            <div className="border-b border-white/10 p-7 md:border-b-0">
              <Mail className="text-[#C9A227]" size={20} aria-hidden="true" />
              <h3 className="font-display mt-5 text-lg font-normal text-[#F2F0E9]">Institutional enquiries</h3>
              <p className="mt-2 text-sm leading-7 text-white/60">General enquiries and institutional introductions.</p>
            </div>
            <div className="border-b border-white/10 p-7 md:border-b-0 md:border-l md:border-white/10">
              <Handshake className="text-[#C9A227]" size={20} aria-hidden="true" />
              <h3 className="font-display mt-5 text-lg font-normal text-[#F2F0E9]">Partnerships</h3>
              <p className="mt-2 text-sm leading-7 text-white/60">Technology, research and strategic collaborations.</p>
            </div>
            <div className="p-7 md:border-l md:border-white/10">
              <Lightbulb className="text-[#C9A227]" size={20} aria-hidden="true" />
              <h3 className="font-display mt-5 text-lg font-normal text-[#F2F0E9]">Licensing &amp; projects</h3>
              <p className="mt-2 text-sm leading-7 text-white/60">Discuss potential technology licensing and project scope.</p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href="/contact" className="btn-gold">
              Open enquiry form <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
            <Link href="/ira-dev" className="btn-quiet">
              Virtual spokesperson · Ira Dev <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
