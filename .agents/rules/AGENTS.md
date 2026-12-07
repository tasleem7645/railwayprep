# RailwayPrep PRO — Workspace Engineering & Specialist Agent Rules

1. **Brand & Content Integrity:**
   - Portal: `https://railwayprep.com` (`RailwayPrep PRO`).
   - Maintain **zero third-party coaching names** anywhere in UI, copy, prompts, metadata, or code.
   - All study content must be bilingual-friendly (**Hindi/Hinglish + Standard English scientific/exam terms**) and verified against RRB CEN patterns / NCERT 2026–27.

2. **Package Manager & Environment (Termux / Android):**
   - Always use `pnpm` (`pnpm dev`, `pnpm build`). Never switch to `npm` unless CI requires `--no-save` runner checks.
   - Never install system packages (`pkg`, `apt`) or npm dependencies without explicit user permission.
   - Never commit `.env`, API keys, service account JSONs, or bot secrets.

3. **Specialist Job-Profile Routing (Use the Right Skill + MCP):**
   - **UI/UX & Editorial Design:** Read `.agents/skills/frontend-design/SKILL.md` + `.agents/skills/portal-qa-perf/SKILL.md` + use `stitch` MCP + `modern-web-guidance`.
   - **Dual-Theme & Tailwind v4 Tokens:** Read `.agents/skills/tailwind-v4-design-tokens/SKILL.md` before editing CSS or theme-sensitive cards/buttons.
   - **Bundle Splitting & Core Web Vitals:** Read `.agents/skills/react-bundle-architecture/SKILL.md` before modifying `vite.config.js`, `index.html`, or lazy imports.
   - **Mobile Ergonomics & Bilingual A11y:** Read `.agents/skills/wcag-bilingual-a11y/SKILL.md` + `a11y-debugging` for `>=40px` touch targets and Devanagari legibility.
   - **CRO, Copy Hygiene & Trust Signals:** Read `.agents/skills/edtech-cro-trust/SKILL.md` when updating counts, pricing, checkout, or legal/trust disclosures.
   - **EdTech Covers, Thumbnails & Banners:** Read `.agents/skills/banner-thumbnail-maker/SKILL.md` + `.agents/skills/edtech-visual-studio/SKILL.md` + use `google_flow_mcp` (`Nano Banana Pro` / `Nano Banana 2.1`) or `image-generator` + `scripts/banner_thumbnail_studio.py` + `scripts/optimize_edtech_images.py`.
   - **Visual Notes & Infographics:** Read `.agents/skills/infographic-notes-engine/SKILL.md` + use `InfographicTemplateSVG.jsx` (4 archetypes: `hub_wheel`, `petal_mindmap`, `layered_stack`, `spine_timeline`).
   - **AI Waterfall & Supabase Edge Functions:** Read `.agents/skills/ai-edge-ops/SKILL.md` + `gemini-api_gemini-api-docs` MCP.
   - **Syllabus, Maths & PYQ Content:** Read `.agents/skills/syllabus-content-architect/SKILL.md` + `youtube-transcript` + `web-browser`.
   - **Growth, SEO & Analytics:** Use `google-analytics` MCP (`ga4_railwayprep_snapshot`, `ga4_run_report`), `google-suite` MCP, and `scripts/generate-seo-pages.mjs`.

4. **Frontend Quality & Performance Ceilings:**
   - **75%+ Mobile Users:** Design mobile-first (`390×844` baseline), crisp typography, touch-friendly targets (`>=40px`), and zero horizontal overflow.
   - **Dual Theme Parity:** Every new component, thumbnail frame, and SVG infographic MUST work cleanly in both default Dark mode (`#090E1A` / `#0F172A`) and Paper Light mode (`:root[data-theme="light"]`) plus Light A4 Printable PDFs.
   - **Chunk Budget:** No JS chunk in `dist/assets/` should exceed `500 KB` unless isolated to a lazy non-critical data/vendor chunk. Never statically import all 26+ chapter labs or diagrams into one chunk.
   - **Visual Assets:** All raster UI thumbnails go in `public/images/` as optimized `.webp` (`<70 KB`, explicit `width`/`height` or `aspect-[...]`).

5. **Mandatory Verification Before Reporting Done:**
   - Run relevant Node ESM test suite(s) (`node --test scripts/test_ai_upgrades.mjs` etc.).
   - Run `pnpm build` cleanly and verify `dist/assets/` chunk sizes.
