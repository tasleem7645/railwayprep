---
name: frontend-design
description: >-
  Guides high-craft editorial SaaS & EdTech UI design for RailwayPrep PRO: visual hierarchy,
  card density, dual-theme parity, typography scale, and micro-interactions.
---

# Frontend Editorial Design System

Use this skill when building or polishing UI views, hero sections, carousels, pricing tables, or dashboards in `src/components/`.

## Visual Craft Standards
- **Typography Scale:** Display headings use `Outfit` (`font-display`), body uses `Plus Jakarta Sans` + `Noto Sans Devanagari`, and all metrics/timers/ranks/prices use `tabular-nums` (`JetBrains Mono` for codes/badges).
- **Palette Discipline:** Deep Navy canvas (`#090E1A`), elevated slate surfaces (`#0F172A` / `#162033`), restrained teal (`#14B8A6`) primary actions, amber (`#F59E0B`) VIP/streak highlights, and semantic status colors (`emerald` right, `rose` wrong/negative). Avoid saturated neon rainbow gradients on static informational cards.
- **Breathing Room & Rhythm:** Maintain clear vertical section spacing (`space-y-10 sm:space-y-14`), balanced card padding (`p-4 sm:p-5`), and 1-line/2-line clamping (`line-clamp-2`) so cards inside carousels stay uniform height.
- **Interactive Polish:** Support `prefers-reduced-motion`, crisp `:focus-visible` outlines (`outline-teal-400`), and `active:scale-[0.98]` feedback on primary CTAs without layout shift.
- **No Generic Stock Placeholders:** Prefer custom `.webp` visual assets (`public/images/`) or interactive SVG labs over generic third-party stock photography.
