"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

export function ensureGsapRegistered() {
  if (typeof window !== "undefined" && !registered) {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
  return { gsap, ScrollTrigger };
}

export const MOTION_EASE = {
  editorial: "power3.out",
  spatial: "expo.out",
  subtle: "power2.out"
} as const;

export const MOTION_DURATION = {
  fast: 0.45,
  medium: 0.75,
  slow: 1.05
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Registers scroll-triggered reveals inside a scoped container.
 * Returns a cleanup function that reverts all GSAP timelines and triggers.
 */
export function initSpatialScrollMotion(container: HTMLElement | null): () => void {
  if (!container || prefersReducedMotion()) return () => {};

  const { gsap: g } = ensureGsapRegistered();
  const ctx = g.context(() => {
    const sections = container.querySelectorAll<HTMLElement>("[data-motion-reveal]");
    sections.forEach((el) => {
      g.fromTo(
        el,
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: MOTION_DURATION.medium,
          ease: MOTION_EASE.editorial,
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true
          }
        }
      );
    });

    const staggerGroups = container.querySelectorAll<HTMLElement>("[data-motion-stagger]");
    staggerGroups.forEach((group) => {
      const items = group.querySelectorAll<HTMLElement>("[data-motion-item]");
      if (!items.length) return;
      g.fromTo(
        items,
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: MOTION_DURATION.fast,
          stagger: 0.08,
          ease: MOTION_EASE.editorial,
          clearProps: "transform",
          scrollTrigger: {
            trigger: group,
            start: "top 85%",
            once: true
          }
        }
      );
    });
  }, container);

  return () => ctx.revert();
}
