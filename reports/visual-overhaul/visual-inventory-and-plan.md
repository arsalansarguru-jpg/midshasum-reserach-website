# Stage 1 & 2: Visual Audit, Inventory & Replacement Plan

**Branch:** `feat/spatial-engineered-rebuild`
**Baseline Commit:** `b236dbc`

## 1. Visual Inventory & Critique

| Section / Route | Current Visual | Assessment | Action |
|---|---|---|---|
| **Hero (Chapter 01 `core`)** | `MidShaSumResearchCore` + `IntelligenceFieldTerrain` (GLSL wireframe) | Strong signature identity | **Retain** as the principal signature environment |
| **Chapters 02–05 (`research`, `architecture`, `intelligence`, `outlook`)** | Same `IntelligenceFieldTerrain` visible underneath all 5 chapters | **Repetition** — topographic floor repeats across unrelated chapters | **Remediate:** Fade `IntelligenceFieldTerrain` out after Chapter 01 (`uOpacity` -> `0`) so Chapters 02–05 have distinct spatial identities |
| **Frontiers 01–08 (`frontier-card-visual.tsx`)** | 8 cards sharing 4 helper functions (`drawConcentricRings`, `drawComputational`, `drawParametric` reused across pairs) | **Partial repetition** — pairs share identical geometry | **Rebuild:** Author 8 distinct, domain-specific visualizations in a unified Obsidian/Titanium/Brushed-Gold/Glass studio language |
| **Methodology (`methodology-spatial.tsx`)** | Interactive 6-stage SVG orbital diagram on Warm Ivory | Clear, non-repetitive, domain-authentic | **Retain** |
| **Institutional Intro, Insights, Ira Dev, Legal** | Editorial typography + 4-tier glass surfaces | Restraint & readability | **Retain** (no superfluous 3D clutter) |
