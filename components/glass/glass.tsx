"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

export type GlassVariant = "standard" | "light" | "elevated" | "interactive";

const variantClasses: Record<GlassVariant, string> = {
  standard: "glass-surface rounded-xl",
  light: "glass-light rounded-xl",
  elevated: "glass-elevated rounded-xl",
  interactive: "glass-surface glass-interactive rounded-xl"
};

export function GlassSurface({
  variant = "standard",
  className = "",
  children
}: {
  variant?: GlassVariant;
  className?: string;
  children: ReactNode;
}) {
  return <div className={`${variantClasses[variant]} ${className}`}>{children}</div>;
}

export function GlassCard({
  variant = "standard",
  interactive = false,
  className = "",
  children
}: {
  variant?: "standard" | "light" | "elevated";
  interactive?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const base =
    variant === "light"
      ? "glass-light rounded-xl"
      : variant === "elevated"
        ? "glass-elevated rounded-xl"
        : "glass-surface rounded-xl";
  return (
    <article className={`${base} ${interactive ? "glass-interactive" : ""} ${className}`}>
      {children}
    </article>
  );
}

export function GlassPanel({
  variant = "standard",
  className = "",
  children
}: {
  variant?: "standard" | "light" | "elevated";
  className?: string;
  children: ReactNode;
}) {
  const base =
    variant === "light"
      ? "glass-light rounded-xl"
      : variant === "elevated"
        ? "glass-elevated rounded-xl"
        : "glass-panel rounded-xl";
  return <div className={`${base} ${className}`}>{children}</div>;
}

export function GlassBadge({
  tone = "dark",
  className = "",
  children
}: {
  tone?: "dark" | "light" | "gold";
  className?: string;
  children: ReactNode;
}) {
  const styles =
    tone === "light"
      ? "border-black/12 bg-black/[0.04] text-[#8C6D14]"
      : tone === "gold"
        ? "border-[#C9A227]/35 bg-[#C9A227]/12 text-[#E1C46B]"
        : "border-white/14 bg-white/[0.05] text-[#E1C46B]";
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.18em] backdrop-blur-sm ${styles} ${className}`}
    >
      {children}
    </span>
  );
}

export function GlassMetric({
  index,
  label,
  tone = "dark",
  className = ""
}: {
  index: string;
  label: string;
  tone?: "dark" | "light";
  className?: string;
}) {
  const isLight = tone === "light";
  return (
    <div
      className={`${isLight ? "glass-light" : "glass-surface"} rounded-xl p-5 ${className}`}
    >
      <p className={`font-mono text-[10px] uppercase tracking-[0.2em] ${isLight ? "text-[#8C6D14]" : "text-[#C9A227]"}`}>
        {index}
      </p>
      <p className={`font-display mt-2 text-base font-normal ${isLight ? "text-[#0B0E13]" : "text-[#F2F0E9]"}`}>
        {label}
      </p>
    </div>
  );
}

export function GlassAction({
  href,
  label,
  tone = "dark",
  className = ""
}: {
  href: string;
  label: string;
  tone?: "dark" | "light";
  className?: string;
}) {
  const isLight = tone === "light";
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2.5 rounded-lg px-5 py-3 text-[11px] font-medium uppercase tracking-[0.12em] ${
        isLight
          ? "glass-light glass-interactive text-[#0B0E13]"
          : "glass-surface glass-interactive text-[#F2F0E9] hover:text-[#E1C46B]"
      } ${className}`}
    >
      <span>{label}</span>
      <ArrowUpRight size={14} aria-hidden="true" />
    </Link>
  );
}

export function GlassTooltip({
  label,
  visible
}: {
  label: string;
  visible: boolean;
}) {
  if (!visible) return null;
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-lg border border-white/15 bg-[#0A121F]/90 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#F2F0E9] opacity-0 shadow-lg backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
    >
      {label}
    </span>
  );
}

/**
 * Dimensional glass card with subtle mouse-responsive 3D tilt and specular highlight.
 * Automatically disables tilt when prefers-reduced-motion is active.
 */
export function GlassDimensionalCard({
  variant = "standard",
  className = "",
  children
}: {
  variant?: "standard" | "light" | "elevated";
  className?: string;
  children: ReactNode;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState("perspective(900px) rotateX(0deg) rotateY(0deg)");

  const base =
    variant === "light"
      ? "glass-light"
      : variant === "elevated"
        ? "glass-elevated"
        : "glass-surface";

  return (
    <div
      ref={cardRef}
      style={{ transform, transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1)" }}
      onPointerMove={(e) => {
        if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          return;
        }
        const el = cardRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        const rx = (-ny * 4.5).toFixed(2);
        const ry = (nx * 4.5).toFixed(2);
        setTransform(`perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`);
      }}
      onPointerLeave={() => setTransform("perspective(900px) rotateX(0deg) rotateY(0deg)")}
      className={`${base} glass-interactive rounded-xl ${className}`}
    >
      {children}
    </div>
  );
}
