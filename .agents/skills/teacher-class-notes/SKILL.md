---
name: teacher-class-notes
description: >-
  Creates teacher-style Smart Class Notes (ruled notebook cards & multi-page Typst PDFs),
  Reasoning & Maths vector diagrams (Venn, Clock, Circular Seating, Direction Sense, Dice Net),
  and step-by-step animated explainer MP4/GIF videos using visual-studio MCP, Typst, FFmpeg,
  and AntiGem inline STEM blocks (jsxgraph, tikz, matter, mermaid).
---

# Teacher Class Notes, Reasoning Diagrams & Step Animations

Use this skill when building study notes, chapter handouts, Reasoning/Maths visual cards, or teacher-style step-by-step explainer animations.

## 1. Pick the Right Output Tool
- **In-Chat Interactive Visuals (`render-v1/GUIDE.md`):**
  - Draggable geometry / circles / clock angles -> ```` ```jsxgraph ````
  - Circuits, optics ray diagrams, FBDs -> ```` ```tikz ````
  - Physics pulleys / collisions / waves -> ```` ```matter ````
  - Flowcharts & chapter roadmaps -> ```` ```mermaid ````
- **Teacher Notebook / Chalkboard Image Cards (`visual-studio` -> `compose_class_note_card`):**
  - Best for WhatsApp / Telegram swipe cards (`1080×1350`, `note-card`) or landscape lecture slides (`1280×720`, `slide-16x9`).
  - Themes: `notebook` (cream ruled paper + red margin), `chalkboard` (dark navy-slate), `paper` (clean light study page).
  - Include `question`, `concept_formula`, numbered `steps`, `trick_callout` (10-sec Topper Trick), and `trap_alert` in clean bilingual Hindi + English.
- **Multi-Page Printable Class Notes PDF (`visual-studio` -> `compile_typst_pdf` + `typst-author` / `touying-author`):**
  - Uses `typst 0.15.1` with native `Noto Sans Devanagari` + `Roboto`.
  - Set `include_bilingual_preamble: true` to use built-in `#formula-box[...]`, `#trick-box[...]`, and `#trap-box[...]`.
- **Reasoning Diagrams (`visual-studio` -> `render_reasoning_diagram`):**
  - `venn` (Syllogism 2/3 circles), `clock` (`|30H - 5.5M|` dial), `seating_circle` (inward/outward tables), `direction` (compass path + resultant), `dice_net` (color-coded opposite faces). Outputs `.svg` or crisp `.png` (rasterized via Typst).
- **Step-by-Step Animated Teacher Explanations (`visual-studio` -> `animate_solution_steps`):**
  - Builds progressive frame-by-frame smartboard reveals exported to `.mp4` (`ffmpeg` H.264 `yuv420p`) or `.gif` / `.webp`.
  - Keep `steps` concise (3–5 steps max) with highlighted `▶ STEP k` focus and `answer` reveal at end.
- **Structured Data Charts & Mind-Maps:**
  - `antv-chart` MCP (`generate_mind_map`, `generate_bar_chart`, `generate_radar_chart`, `generate_funnel_chart`, `generate_fishbone_diagram`, `generate_venn_chart`).
