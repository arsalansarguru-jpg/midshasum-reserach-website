# Glassmorphism Design Direction — MidShaSum Research

**Branch:** `feat/spatial-engineered-rebuild`
**Baseline Commit:** `d63e874` / `c23a2e2`

## 1. Visual Translation
Translates the frosted-glass depth, thin illuminated borders, ambient specular top-edge highlights, and icon-led expandable navigation of the Glassmorphism Sidebar V15 reference into MidShaSum Research's institutional identity:
- **Obsidian (`#080A0D`)**, **Deep Navy (`#0A1628`)**, **Graphite (`#171B21`)**, **Warm Ivory (`#F2F0E9`)**, and restrained **Champagne Gold (`#C9A227` / `#8C6D14`)**.
- Replaces purple/lavender glow from the reference with warm-white specular top highlights and restrained champagne-gold active indicators.

## 2. Four-Tier Glass Surface System
1. **Light Glass (`.glass-light`):** Translucent warm ivory (`rgba(255, 253, 249, 0.64)` + `blur(14px) saturate(135%)`) with crisp dark-ink contrast (`#0B0E13`) for ivory editorial sections.
2. **Standard Glass (`.glass-surface`, `.glass-panel`):** Translucent deep-navy obsidian (`rgba(14, 20, 30, 0.56)` + `blur(14px) saturate(135%)`) with subtle diagonal specular sheen.
3. **Elevated Glass (`.glass-elevated`, `.glass-rail`):** Higher-depth frosted glass (`blur(20px)–blur(24px)`) for the floating sidebar, mobile drawer, and primary featured panels.
4. **Interactive Glass (`.glass-interactive`):** Restrained champagne-gold border and shadow illumination on hover and keyboard focus.

## 3. Floating Expandable Navigation
- **Desktop (`lg:`):** Floating rounded-2xl `.glass-rail` anchored at `left-4 top-1/2 -translate-y-1/2` (`64px` collapsed ↔ `238px` expanded) without shifting page content (`mainLeft: 0`), with collapsed tooltips, `aria-expanded` toggle, and `Escape` collapse.
- **Mobile (`< lg`):** Compact `64px` glass top bar + frosted `.glass-elevated` drawer with `48px` touch targets and safe-area bottom padding.
