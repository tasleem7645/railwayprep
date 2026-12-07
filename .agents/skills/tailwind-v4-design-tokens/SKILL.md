---
name: tailwind-v4-design-tokens
description: >-
  Maintains Dark Night Study and Paper Light Mode (`:root[data-theme="light"]`) styling
  integrity in Tailwind CSS v4 across `src/index.css` and React components.
---

# Tailwind v4 & Dual-Theme Token Guardrails

RailwayPrep PRO defaults to Dark Mode (`#090E1A`) and supports Paper Light Mode (`:root[data-theme="light"]`) toggled via `railwayprep_theme_v1`.

## Mandatory Rules
1. **Protect White Text on Solid Colored CTAs:**
   - Because `src/index.css` maps `.text-white:not(.rp-keep-white)` to `#0f172a` in Light Mode, **every** solid dark/vibrant button or badge with `text-white` (`bg-emerald-600`, `bg-sky-500`, `bg-sky-600`, `bg-blue-600`, `bg-rose-500`, `bg-rose-600`, `bg-purple-500/600/700`, `bg-indigo-600`) **MUST** include `rp-keep-white` (or prefer high-contrast dark text on bright fills like `bg-teal-500 text-slate-950` and `bg-amber-400 text-slate-950`).
2. **Protect Image Overlays & Media Cards:**
   - Containers holding image overlays (`bg-gradient-to-t from-slate-950`, dark badges over `.webp` thumbnails) **MUST** carry `rp-keep-dark` so Light Mode never flips text dark over a dark gradient scrim.
3. **Avoid Unmatched Vertical Dark Gradients:**
   - Do not invent arbitrary `bg-gradient-to-b from-slate-900 to-slate-950` unless covered by `:root[data-theme="light"]` rules in `src/index.css` or marked `rp-keep-dark`.
4. **Verify Both Themes:**
   - After UI/CSS changes, inspect both Dark and Light (`document.documentElement.dataset.theme = 'light'`) states for button contrast, border visibility, and card surfaces.
