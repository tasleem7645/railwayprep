---
name: wcag-bilingual-a11y
description: >-
  Enforces mobile-first >=40px interactive touch targets, bilingual Hindi/English typography
  readability, keyboard navigation, and WCAG 2.2 accessibility across RailwayPrep PRO.
---

# Bilingual Mobile-First & WCAG 2.2 Accessibility

74%+ of RailwayPrep PRO traffic comes from mobile devices in India reading bilingual English + Hindi (`Devanagari`) exam content.

## Accessibility & Ergonomics Checklist
1. **Touch Target Minimum (`>= 40px`):**
   - All primary action buttons, icon triggers (hamburger, search, theme, language, carousel arrows), and mobile bottom nav tabs must have at least `40px` height (`min-h-[40px]` / `h-10`) and comfortable tap padding (`touch-manipulation`), while staying fit inside `360px–390px` viewports with `overflowX === 0`.
2. **Carousel & Modal Semantics:**
   - Modals/drawers must trap or restore focus, support `Escape`, and set `overscroll-behavior: contain`.
   - Carousels (`ProCarouselSlider.jsx`) must include `aria-roledescription`, `aria-live="polite"`, keyboard arrows, and Pause/Play control for auto-play.
3. **Bilingual Devanagari Legibility:**
   - Maintain generous line-height (`leading-relaxed` / `leading-snug`) for `Noto Sans Devanagari` so matras never clip in `truncate` or `line-clamp` containers.
   - Use `aria-label` in clear English/Hinglish for icon-only buttons.
4. **Live Verification:**
   - Verify via `browser_mcp` or Chrome DevTools that interactive targets, contrast, and zero broken `<img>` tags pass on both mobile and desktop viewports.
