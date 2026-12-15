"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";

const VIDEO_URL = "/assets/hero-scrub.mp4";
const POSTER_URL = "/assets/hero-poster.jpg";
const ENDING_URL = "/assets/hero-ending.jpg";
const VIDEO_BYTES = 11039606;

const GATES = [
  "(max-width: 720px)",
  "(orientation: portrait) and (max-width: 1024px)",
  "(orientation: portrait) and (pointer: coarse)",
  "(orientation: landscape) and (pointer: coarse) and (max-height: 560px)",
  "(prefers-reduced-motion: reduce)"
];

const BANDS = [
  { a: 0.0, b: 0.34, isFirst: true, isLast: false },
  { a: 0.35, b: 0.67, isFirst: false, isLast: false },
  { a: 0.68, b: 1.0, isFirst: false, isLast: true }
];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smoothstep = (p: number, e0: number, e1: number) => {
  const t = clamp((p - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

export function HeroVideoScrub() {
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGSVGElement>(null);
  const progressLabelRef = useRef<HTMLSpanElement>(null);
  const bandRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const hero = heroRef.current;
    const stage = stageRef.current;
    const video = videoRef.current;
    const posterLayer = posterRef.current;
    const ring = ringRef.current;
    if (!hero || !stage || !video || !posterLayer) return;

    let scrubOn = false;
    let initStarted = false;
    let heroOnScreen = true;
    let rafId: number | null = null;
    let loadRafId: number | null = null;
    let target = 0;
    let shown = 0;
    let loadK = 0;
    let lastTick = 0;
    let seekBusy = false;
    let pendingTime: number | null = null;
    let objectUrl: string | null = null;
    let abortController: AbortController | null = null;
    let lastLabel = "";
    let lastLabelAt = 0;
    const bandCache = BANDS.map(() => ({ op: -1, k: -1 }));

    const heroProgress = () => {
      const rect = hero.getBoundingClientRect();
      const range = Math.max(rect.height - window.innerHeight, 1);
      return clamp(-rect.top / range, 0, 1);
    };

    const requestSeek = (t: number) => {
      if (!video.duration || !Number.isFinite(video.duration)) return;
      if (seekBusy) {
        pendingTime = t;
        return;
      }
      seekBusy = true;
      video.currentTime = clamp(t, 0, Math.max(0, video.duration - 0.04));
    };

    const onSeeked = () => {
      seekBusy = false;
      if (pendingTime !== null) {
        const next = pendingTime;
        pendingTime = null;
        requestSeek(next);
      }
    };

    const onVideoError = () => {
      seekBusy = false;
      pendingTime = null;
      stage.classList.add("hero-video-failed");
      if (ring) ring.style.display = "none";
    };

    video.addEventListener("seeked", onSeeked);
    video.addEventListener("error", onVideoError);

    const updateCaptions = (p: number) => {
      const now = performance.now();
      BANDS.forEach((band, idx) => {
        const el = bandRefs.current[idx];
        if (!el) return;
        const f = Math.min(0.02, (band.b - band.a) / 3);
        const fadeIn = band.isFirst ? 1 : smoothstep(p, band.a, band.a + f);
        const fadeOut = band.isLast ? 1 : 1 - smoothstep(p, band.b - f, band.b);
        const op = Number((fadeIn * fadeOut).toFixed(3));
        const ramp = Math.min(0.03, (band.b - band.a) * 0.35);
        const scrollK = band.isFirst ? 1 : clamp((p - band.a) / ramp, 0, 1);
        const k = Number((band.isFirst ? Math.max(scrollK, loadK) : scrollK).toFixed(3));

        const cache = bandCache[idx];
        if (Math.abs(op - cache.op) > 0.004) {
          cache.op = op;
          el.style.opacity = String(op);
          el.style.pointerEvents = op > 0.35 ? "auto" : "none";
        }
        if (Math.abs(k - cache.k) > 0.008) {
          cache.k = k;
          el.style.setProperty("--k", String(k));
        }
      });

      if (progressLabelRef.current && now - lastLabelAt >= 100) {
        const pct = `${String(Math.round(p * 100)).padStart(2, "0")}%`;
        if (pct !== lastLabel) {
          lastLabel = pct;
          lastLabelAt = now;
          progressLabelRef.current.textContent = pct;
        }
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(100, now - (lastTick || now));
      lastTick = now;
      const k = 0.16;
      shown += (target - shown) * (1 - Math.pow(1 - k, dt / 16.667));
      if (Math.abs(target - shown) < 0.0005) {
        shown = target;
        rafId = null;
        lastTick = 0;
      } else {
        rafId = requestAnimationFrame(tick);
      }
      requestSeek(shown * (video.duration || 0));
      updateCaptions(shown);
    };

    const onScroll = () => {
      target = heroProgress();
      if (rafId === null && heroOnScreen) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const loadHeroBlob = async () => {
      abortController = new AbortController();
      let watchdog = window.setTimeout(() => abortController?.abort(), 20000);
      try {
        const res = await fetch(VIDEO_URL, { signal: abortController.signal });
        if (!res.ok || !res.body) throw new Error("Video fetch failed");
        const total = Number(res.headers.get("Content-Length")) || VIDEO_BYTES;
        const reader = res.body.getReader();
        const chunks: BlobPart[] = [];
        let got = 0;
        let lastRing = 0;

        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          window.clearTimeout(watchdog);
          watchdog = window.setTimeout(() => abortController?.abort(), 20000);
          chunks.push(value);
          got += value.length;
          const frac = Math.min(1, got / total);
          const now = performance.now();
          if (ring && (now - lastRing > 100 || frac === 1)) {
            lastRing = now;
            ring.style.setProperty("--ld", String(Math.round(126 * (1 - frac))));
          }
        }
        window.clearTimeout(watchdog);
        if (ring) ring.style.setProperty("--ld", "0");

        objectUrl = URL.createObjectURL(new Blob(chunks, { type: "video/mp4" }));
        video.src = objectUrl;
        video.load();
        video.addEventListener(
          "canplay",
          () => {
            requestSeek(heroProgress() * video.duration);
            stage.classList.add("hero-video-ready");
            if (ring) ring.style.opacity = "0";
          },
          { once: true }
        );
      } catch {
        window.clearTimeout(watchdog);
        onVideoError();
      }
    };

    const initHeroOnce = () => {
      if (initStarted) return;
      initStarted = true;
      posterLayer.style.backgroundImage = `url('${POSTER_URL}')`;

      let started = false;
      const startBlobFetch = () => {
        if (started) return;
        started = true;
        void loadHeroBlob();
      };
      const img = new Image();
      img.onload = startBlobFetch;
      img.onerror = startBlobFetch;
      img.src = POSTER_URL;
      window.setTimeout(startBlobFetch, 4000);

      // Band 1 one-time load assembly ramp
      const loadStart = performance.now();
      const rampLoad = (now: number) => {
        loadK = clamp((now - loadStart) / 650, 0, 1);
        updateCaptions(shown);
        if (loadK < 1) loadRafId = requestAnimationFrame(rampLoad);
      };
      loadRafId = requestAnimationFrame(rampLoad);
    };

    const enableScrub = () => {
      if (scrubOn) return;
      scrubOn = true;
      initHeroOnce();
      window.addEventListener("scroll", onScroll, { passive: true });
      bandCache.forEach((b) => {
        b.op = -1;
        b.k = -1;
      });
      target = heroProgress();
      shown = target;
      updateCaptions(shown);
      onScroll();
    };

    const disableScrub = () => {
      if (!scrubOn) return;
      scrubOn = false;
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const applyHeroMode = () => {
      if (GATES.some((q) => window.matchMedia(q).matches)) {
        disableScrub();
      } else {
        enableScrub();
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        heroOnScreen = entry.isIntersecting;
      },
      { rootMargin: "120px" }
    );
    io.observe(hero);

    const mqls = GATES.map((q) => window.matchMedia(q));
    mqls.forEach((m) => m.addEventListener("change", applyHeroMode));
    applyHeroMode();

    return () => {
      disableScrub();
      if (loadRafId !== null) cancelAnimationFrame(loadRafId);
      io.disconnect();
      mqls.forEach((m) => m.removeEventListener("change", applyHeroMode));
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("error", onVideoError);
      abortController?.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  return (
    <>
      {/* ─── DESKTOP / LANDSCAPE SCROLL-SCRUBBED VIDEO HERO ─── */}
      <section
        ref={heroRef}
        id="section-arrival"
        aria-label="MidShaSum Research scroll journey"
        className="hero-scrub-root relative h-[520vh] bg-[#080A0D]"
      >
        <div
          ref={stageRef}
          className="hero-scrub-stage sticky top-0 h-[100svh] w-full overflow-hidden bg-[#080A0D]"
        >
          <div
            ref={posterRef}
            aria-hidden="true"
            className="hero-poster-layer absolute inset-0 bg-cover bg-center"
          />
          <video
            ref={videoRef}
            preload="none"
            muted
            playsInline
            aria-hidden="true"
            tabIndex={-1}
            className="hero-scrub-video absolute inset-0 h-full w-full object-cover"
          />
          <div aria-hidden="true" className="hero-scrim" />

          {/* Streamed Blob Progress Ring */}
          <svg
            ref={ringRef}
            viewBox="0 0 48 48"
            aria-hidden="true"
            className="pointer-events-none absolute right-7 bottom-7 z-20 h-9 w-9 text-[#E1C46B] transition-opacity duration-500"
          >
            <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="2.5" />
            <circle
              cx="24"
              cy="24"
              r="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeDasharray="126"
              style={{ strokeDashoffset: "var(--ld, 126)", transform: "rotate(-90deg)", transformOrigin: "50% 50%" }}
            />
          </svg>

          {/* Depth Readout Chip */}
          <div className="hero-chip pointer-events-none absolute right-7 top-7 z-20 hidden items-center gap-3 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#E1C46B] md:flex">
            <span>THE INTELLIGENCE FIELD</span>
            <span className="text-white/35">/</span>
            <span ref={progressLabelRef} className="text-[#F2F0E9]">00%</span>
          </div>

          {/* Band 1: Opening Arrival */}
          <article
            ref={(el) => { bandRefs.current[0] = el; }}
            className="hero-band container-shell relative z-10 flex h-full items-center"
            style={{ opacity: 1 }}
          >
            <div className="max-w-[600px]">
              <span className="hero-chip inline-flex items-center px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#E1C46B]">
                01 / The Intelligence Field
              </span>
              <p className="font-display mt-6 text-[11px] font-medium tracking-[0.32em] text-white/80">
                MIDSHASUM RESEARCH
              </p>
              <h1 className="type-hero mt-4 text-[#F2F0E9]">
                Beyond the <span className="text-[#E1C46B]">Known.</span>
                <br />
                By Design.
              </h1>
              <p className="type-body mt-6 max-w-[46ch] text-white/75">
                Independent research, advanced intelligence and engineered innovation for a world defined by complexity.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
                <a href="#section-institution" className="btn-gold">
                  Enter the institution <ArrowDown aria-hidden="true" size={15} />
                </a>
                <a href="#section-frontiers" className="btn-quiet">
                  Explore frontiers <ArrowUpRight aria-hidden="true" size={15} />
                </a>
              </div>
              <p className="mt-10 inline-flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.24em] text-white/55">
                <ArrowDown size={12} aria-hidden="true" /> Scroll to travel through the field
              </p>
            </div>
          </article>

          {/* Band 2: Research Architecture */}
          <article
            ref={(el) => { bandRefs.current[1] = el; }}
            className="hero-band container-shell pointer-events-none absolute inset-0 z-10 flex items-center"
            style={{ opacity: 0 }}
          >
            <div className="max-w-[560px]">
              <span className="hero-chip inline-flex items-center px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#E1C46B]">
                02 / Research &amp; Architecture
              </span>
              <h2 className="type-section mt-5 text-[#F2F0E9]">
                Complex questions live between disciplines.
              </h2>
              <p className="type-body mt-5 max-w-[44ch] text-white/75">
                Quantitative methods, financial markets, statistical research and systems engineering examined across boundaries rather than in isolation.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
                <Link href="/research" className="btn-gold">
                  Research scope <ArrowUpRight aria-hidden="true" size={15} />
                </Link>
                <Link href="/technology" className="btn-quiet">
                  Technology stack <ArrowUpRight aria-hidden="true" size={15} />
                </Link>
              </div>
            </div>
          </article>

          {/* Band 3: Arrival at the Engineered Core */}
          <article
            ref={(el) => { bandRefs.current[2] = el; }}
            className="hero-band container-shell pointer-events-none absolute inset-0 z-10 flex items-center"
            style={{ opacity: 0 }}
          >
            <div className="max-w-[540px]">
              <span className="hero-chip inline-flex items-center px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#E1C46B]">
                03 / Institutional Core
              </span>
              <h2 className="type-section mt-5 text-[#F2F0E9]">
                Engineered for clarity, built for inquiry.
              </h2>
              <p className="type-body mt-5 max-w-[44ch] text-white/75">
                MidShaSum Research is being built around independent thought, reproducible systems and a long view on questions still taking shape.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
                <Link href="/contact" className="btn-gold">
                  Institutional enquiries <ArrowUpRight aria-hidden="true" size={15} />
                </Link>
                <Link href="/ira-dev" className="btn-quiet">
                  Virtual spokesperson · Ira Dev <ArrowUpRight aria-hidden="true" size={15} />
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* ─── STATIC DESIGNED HERO (PHONES, PORTRAIT TABLETS, REDUCED MOTION) ─── */}
      <section
        aria-label="MidShaSum Research introduction"
        className="hero-static-root relative isolate min-h-[calc(100svh-64px)] items-center overflow-hidden bg-[#080A0D] py-16"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={ENDING_URL}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-[72%_50%] opacity-75"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#080A0D]/95 via-[#080A0D]/80 to-[#080A0D]/35"
        />
        <div className="container-shell relative z-10">
          <span className="hero-chip inline-flex items-center px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#E1C46B]">
            The Intelligence Field
          </span>
          <p className="font-display mt-6 text-[11px] font-medium tracking-[0.32em] text-white/80">
            MIDSHASUM RESEARCH
          </p>
          <h1 className="type-hero mt-4 max-w-[600px] text-[#F2F0E9]">
            Beyond the <span className="text-[#E1C46B]">Known.</span>
            <br />
            By Design.
          </h1>
          <p className="type-body mt-5 max-w-[44ch] text-white/75">
            Independent research, advanced intelligence and engineered innovation for a world defined by complexity.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href="#section-institution" className="btn-gold">
              Enter the institution <ArrowDown aria-hidden="true" size={15} />
            </a>
            <Link href="/contact" className="btn-quiet">
              Enquiries <ArrowUpRight aria-hidden="true" size={15} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
