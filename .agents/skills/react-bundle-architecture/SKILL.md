---
name: react-bundle-architecture
description: >-
  Enforces Vite 6 + React 19 chunk splitting hygiene, eliminates homepage modulepreload bloat,
  prevents duplicate vendor CSS/assets, and keeps every dist JS chunk <= 500 KB.
---

# React 19 & Vite 6 Bundle Architecture

Use this skill when modifying `vite.config.js`, `index.html`, `src/App.jsx` imports, or `src/data/` catalog modules.

## Bundle & Performance Rules
1. **Zero Lazy-Data Leakage into `dist/index.html`:**
   - Never let Rollup place shared entry helpers (`vite/preload-helper`, `pyqHelper.js`, `ncertCatalog.js`, `cutoffCalculator.js`, `seoExpansionData.js`) inside lazy chunks (`data-guides`, `ncert-reader`, `labs-maths`), otherwise `dist/index.html` emits `<link rel="modulepreload">` for hundreds of KB on `/`.
2. **Chunk Size Ceiling (`<= 500 KB`):**
   - Audit `ls -lh dist/assets/ | sort -k5 -hr | head -n 20` after `pnpm build`. No JS chunk should exceed `500 KB` (especially `index-*.js`, `data-guides-*.js`, `AspirantToolsHub-*.js`).
3. **Defer Heavy Renderers Off Initial Homepage:**
   - Floating widgets mounted on `/` (e.g., `AiSaarthiWidget`) must keep their closed launcher lightweight and lazy-load `QuestionContentRenderer` / `katex` (`255 KB`) only when opened.
4. **No Duplicate Stylesheets or Legacy Raster Icons:**
   - Never link external KaTeX CSS in `index.html` when `katex/dist/katex.min.css` is already bundled by Vite (keep CDN link only inside standalone printable HTML popups).
   - Use `.webp` / `.png` icons (`logo.webp`, `icon-192.png`) in UI & HTML `<link>` tags rather than heavy `logo.jpg` (`342 KB`).
5. **Refactor Mega-Files Incrementally:**
   - When touching large files (`App.jsx`, `AnswerKeyCheckerPanel.jsx`, `UserDashboardModal.jsx`), extract pure helpers/sub-panels cleanly without duplicating state logic.
