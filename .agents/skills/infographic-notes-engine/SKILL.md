---
name: infographic-notes-engine
description: >-
  Builds structured, scannable visual infographics (Hub Wheel, Petal Mind-Map,
  Layered Architecture Tree, and Alternating Numbered Spine) for NCERT Science,
  Maths Mastery, Reasoning, Static GK, Study Guides, and Syllabus pipelines.
---

# Visual Infographic Notes Engine

Use this skill whenever creating or upgrading study notes, formula boards, study guides, or PDF diagrams so students never face walls of plain text or cramped text-box SVGs.

## 4 Core Infographic Archetypes (`InfographicTemplateSVG.jsx`)

1. **`hub_wheel` (Radial Hub-and-Spoke)**
   - **Best for:** 6–8 related components around 1 core concept (e.g., 7 SI Base Units, Cell Organelles, Digestive Organs, 21 RRB Zones grouped by region, Indian Constitutional Parts).
   - **Structure:** Central circular hub (`center: { title, subtitle, badge }`) + `nodes: [{ label, sub, icon, color }]` arranged radially with connecting spokes.

2. **`petal_mindmap` (Flower / Radial Concept Cards)**
   - **Best for:** 5–8 properties, applications, or branches of a single tool/law (e.g., Plant Hormones, Chemical Reaction Types, Mirror/Lens Uses, Percentage Applications).
   - **Structure:** Central badge + curved pill petals with outer circular icon medallions and 2-line crisp labels.

3. **`layered_stack` (Hierarchical Architecture / Pipeline Tree)**
   - **Best for:** Multi-stage classifications, workflows, or formula stacks (e.g., Real Number System Tree, 5-Kingdom Classification, RRB Selection Pipeline `CBT-1 → CBT-2 → CBAT → DV → Medical`, Ohm's Law & Power Matrix).
   - **Structure:** `topTier` cards → `hub` badge + branching connector lines → `columns: [{ title, color, items: [{ title, sub, tag }] }]`.

4. **`spine_timeline` (Central Spine Alternating Numbered Grid)**
   - **Best for:** Chronologies, ordered steps, top-10/12 shortcuts, reactivity series, or side-by-side comparisons (`01`–`12`) along a vertical spine.
   - **Structure:** Vertical dotted spine with central hub badge + alternating left/right numbered (`01`, `02`, ...) rounded cards with circular icon badges and dotted horizontal connectors.

## Strict Readability & Dual-Theme Rules
- **Bilingual Conciseness:** Keep each card title `<= 28 chars` and subtitle `<= 42 chars` so Devanagari (`Noto Sans Devanagari`) and English fit cleanly with zero clipping on 360px mobile screens and A4 PDFs.
- **Font Sizes:** Always keep `fontSize >= 10` in standard SVG `viewBox="0 0 840 ..."` coordinate space (never tiny 7px–8px sentences).
- **Dual-Theme Support:** Every diagram must accept `{ theme: 'dark' | 'light', lang: 'hi' | 'en' }` so it renders identically inside dark/light web UI (`NcertProReader`, `MathsProReader`, `StudyGuidesView`, `SuperCoachingView`) and white-paper A4 printable PDFs (`ncertPdfGenerator.js`, `mathsPdfGenerator.js`, `freePdfBuilder.js`).
- **Validation:** Run `node` SVG syntax/balance checks + `pnpm build` after adding or modifying any infographic data.
