"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { KeyboardEvent, useEffect, useState } from "react";
import {
  ArrowUpRight,
  Binary,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  Landmark,
  Mail,
  Menu,
  Sparkles,
  X
} from "lucide-react";
import { GlassBadge, GlassTooltip } from "@/components/glass/glass";

const navItems = [
  { label: "Home", href: "/", icon: Compass, code: "00" },
  { label: "About", href: "/about", icon: Landmark, code: "01" },
  { label: "Research", href: "/research", icon: Binary, code: "02" },
  { label: "Technology", href: "/technology", icon: Cpu, code: "03" },
  { label: "Intelligence", href: "/intelligence", icon: BookOpen, code: "04", badge: "0" },
  { label: "Ira Dev", href: "/ira-dev", icon: Sparkles, code: "05", badge: "AI" }
] as const;

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const pathname = usePathname();

  const expanded = pinned || hovered;

  useEffect(() => {
    function handleWindowEscape(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setPinned(false);
        setHovered(false);
      }
    }
    window.addEventListener("keydown", handleWindowEscape);
    return () => window.removeEventListener("keydown", handleWindowEscape);
  }, []);

  function closeOnEscape(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      setMobileOpen(false);
      setPinned(false);
      setHovered(false);
    }
  }

  const isRouteActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || (href === "/intelligence" && pathname.startsWith("/intelligence/"));

  return (
    <>
      {/* ─── DESKTOP FLOATING EXPANDABLE GLASS SIDEBAR ─── */}
      <aside
        aria-label="Primary institutional navigation"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onKeyDown={closeOnEscape}
        className={`glass-rail fixed left-4 top-1/2 z-50 hidden -translate-y-1/2 flex-col justify-between rounded-2xl py-3 transition-[width] duration-300 ease-out lg:flex ${
          expanded ? "w-[238px] px-3" : "w-[64px] px-2"
        }`}
      >
        {/* Brand Header + Expand Toggle */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
          <Link
            href="/"
            aria-label="MidShaSum Research Home"
            className="group relative flex min-h-10 items-center gap-3 overflow-hidden rounded-xl px-1.5 py-1 transition-colors hover:bg-white/[0.04]"
          >
            <Image
              src="/brand/logo-mark.webp"
              alt=""
              width={36}
              height={36}
              priority
              unoptimized
              className="h-8 w-8 shrink-0 object-contain"
            />
            <div
              className={`min-w-0 transition-opacity duration-200 ${
                expanded ? "opacity-100" : "pointer-events-none w-0 opacity-0"
              }`}
            >
              <div className="truncate font-display text-[12px] font-semibold tracking-[.16em] text-[#F2F0E9]">
                MIDSHASUM
              </div>
              <div className="font-mono text-[8px] tracking-[.3em] text-[#C9A227]">
                RESEARCH
              </div>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setPinned((prev) => !prev)}
            aria-label={expanded ? "Collapse navigation sidebar" : "Expand navigation sidebar"}
            aria-expanded={expanded}
            aria-controls="desktop-glass-nav"
            className={`group relative flex h-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#F2F0E9]/70 transition-colors hover:border-[#C9A227]/45 hover:text-[#E1C46B] ${
              expanded ? "w-8" : "hidden"
            }`}
          >
            {pinned ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
          </button>
        </div>

        {/* Collapsed expand trigger when not expanded */}
        {!expanded && (
          <button
            type="button"
            onClick={() => setPinned(true)}
            aria-label="Expand navigation sidebar"
            aria-expanded={false}
            aria-controls="desktop-glass-nav"
            className="group relative mx-auto mt-2 flex h-8 w-full items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[#F2F0E9]/65 transition-colors hover:border-[#C9A227]/45 hover:text-[#E1C46B]"
          >
            <ChevronRight size={14} aria-hidden="true" />
            <GlassTooltip label="Expand menu" visible />
          </button>
        )}

        {/* Navigation Links */}
        <nav id="desktop-glass-nav" className="my-3 space-y-1" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group relative flex min-h-10 items-center rounded-xl border transition-all duration-200 ${
                  expanded ? "gap-3 px-3" : "justify-center px-0"
                } ${
                  active
                    ? "border-[#C9A227]/35 bg-[#C9A227]/[0.12] text-[#E1C46B] shadow-[inset_0_1px_0_rgba(225,196,107,0.2)]"
                    : "border-transparent text-[#F2F0E9]/72 hover:border-white/12 hover:bg-white/[0.06] hover:text-[#F2F0E9]"
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-[2.5px] rounded-r bg-[#C9A227] shadow-[0_0_10px_rgba(201,162,39,0.65)]"
                  />
                )}
                <Icon
                  size={17}
                  strokeWidth={active ? 1.8 : 1.5}
                  aria-hidden="true"
                  className={`shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
                    active ? "text-[#E1C46B]" : "text-[#F2F0E9]/70 group-hover:text-[#E1C46B]"
                  }`}
                />
                {expanded ? (
                  <>
                    <span className="truncate font-body text-[12.5px] font-medium tracking-[0.02em]">
                      {item.label}
                    </span>
                    {"badge" in item && item.badge && (
                      <GlassBadge tone={active ? "gold" : "dark"} className="ml-auto !px-1.5 !py-0 !text-[9px]">
                        {item.badge}
                      </GlassBadge>
                    )}
                  </>
                ) : (
                  <GlassTooltip label={item.label} visible />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Divider + Enquire CTA */}
        <div className="border-t border-white/10 pt-3">
          <Link
            href="/contact"
            aria-current={pathname === "/contact" ? "page" : undefined}
            className={`group relative flex min-h-10 items-center rounded-xl border transition-all duration-200 ${
              expanded ? "justify-between px-3" : "justify-center px-0"
            } ${
              pathname === "/contact"
                ? "border-[#C9A227]/60 bg-[#C9A227] text-[#080A0D] font-semibold"
                : "border-[#C9A227]/35 bg-[#C9A227]/[0.12] text-[#E1C46B] hover:bg-[#C9A227] hover:text-[#080A0D]"
            }`}
          >
            <span className="flex items-center gap-3">
              <Mail size={16} aria-hidden="true" className="shrink-0" />
              {expanded && (
                <span className="font-body text-[12px] font-semibold uppercase tracking-[0.1em]">
                  Enquire
                </span>
              )}
            </span>
            {expanded ? (
              <ArrowUpRight size={14} aria-hidden="true" />
            ) : (
              <GlassTooltip label="Enquire" visible />
            )}
          </Link>
        </div>
      </aside>

      {/* ─── MOBILE COMPACT GLASS HEADER & DRAWER ─── */}
      <header
        className="glass-rail sticky top-0 z-50 border-x-0 border-t-0 border-b border-white/12 lg:hidden"
        onKeyDown={closeOnEscape}
      >
        <div className="container-shell flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
            <Image
              src="/brand/logo-mark.webp"
              alt=""
              width={40}
              height={40}
              priority
              unoptimized
              className="h-8 w-8 object-contain"
            />
            <div>
              <div className="font-display text-[13px] font-semibold tracking-[.16em] text-[#F2F0E9]">
                MIDSHASUM
              </div>
              <div className="mt-0.5 font-mono text-[8.5px] tracking-[.34em] text-[#C9A227]">
                RESEARCH
              </div>
            </div>
          </Link>

          <button
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/14 bg-white/[0.05] text-[#F2F0E9] transition-colors hover:border-[#C9A227]/60"
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {mobileOpen && (
          <nav
            id="mobile-navigation"
            className="menu-panel glass-elevated mx-4 mb-4 mt-1 rounded-2xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
            aria-label="Mobile navigation"
          >
            <ul className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={`flex min-h-12 items-center justify-between rounded-xl border px-3.5 py-3 text-sm transition-colors ${
                        active
                          ? "border-[#C9A227]/35 bg-[#C9A227]/12 text-[#E1C46B]"
                          : "border-transparent text-[#F2F0E9]/85 hover:border-white/10 hover:bg-white/[0.04]"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon size={16} aria-hidden="true" className={active ? "text-[#E1C46B]" : "text-[#C9A227]/80"} />
                        <span>{item.label}</span>
                      </span>
                      <span className="font-mono text-[10px] text-[#C9A227]/80">{item.code}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <Link
              href="/contact"
              aria-current={pathname === "/contact" ? "page" : undefined}
              onClick={() => setMobileOpen(false)}
              className="btn-gold mt-4 w-full justify-between rounded-xl"
            >
              <span>Enquire</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </nav>
        )}
      </header>
    </>
  );
}
