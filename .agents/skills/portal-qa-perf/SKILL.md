---
name: portal-qa-perf
description: >-
  Audits mobile-first UI/UX, bundle chunk sizes, Core Web Vitals (LCP/CLS),
  accessibility, and live GA4 traffic/event metrics for RailwayPrep PRO.
---

# Mobile Performance, UI/UX & Live QA Auditor

75%+ of RailwayPrep PRO pageviews come from mobile devices. Run this QA workflow after UI, asset, or bundler changes.

## Audit Steps
1. **Production Build & Chunk Check:**
   - Run `pnpm build`.
   - Inspect `dist/assets/` sorted by size: `ls -lh dist/assets/ | sort -k5 -hr | head -n 20`.
   - Flag any JS chunk > `500 KB` (especially `index-*.js`, `labs-ncert-*.js`, `data-guides-syllabus-*.js`).
2. **UI Guidance & A11y:**
   - Load `modern-web-guidance` before implementing new interactive modals, carousels, or CSS transitions.
   - Check both Dark mode and Light mode (`:root[data-theme="light"]`) contrast.
3. **Live Browser Verification (`browser_mcp` + `chrome-devtools`):**
   - Start `pnpm preview --port 4173` (or `pnpm dev`) and inspect at mobile (`390×844`) and desktop (`1440×900`).
   - Verify zero console errors, zero broken `<img>` tags (`naturalWidth > 0`), and smooth horizontal carousels without page-level overflow.
4. **Live Analytics Feedback (`google-analytics` MCP):**
   - Run `ga4_railwayprep_snapshot` (`days: 30`) or `ga4_run_report` to measure top landing routes and tool usage before prioritizing next sprints.
