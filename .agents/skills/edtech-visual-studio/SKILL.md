---
name: edtech-visual-studio
description: >-
  Generates, crops, and WebP-optimizes modern EdTech thumbnails, exam track covers,
  tool showcase previews, PDF booklet covers, and promotional banners for RailwayPrep PRO.
  Use whenever adding or upgrading visual imagery across Home, Test Series, Tools, Notes, or Pricing.
---

# EdTech Visual Studio Workflow

Use this skill when building or refreshing visual assets in `public/images/`, `public/ncert-notes/`, or `public/maths-notes/`.

## Tool & MCP Priority
1. **Primary Raster Generator (Always Available, Free):** `image-generator` subagent (`gemini-3.1-flash-image`, saves `.jpg` directly into the active conversation artifact directory — keep batches to `1–2` images per invocation).
2. **Custom Free Visual Studio (`visual-studio` MCP):** Use `compose_banner_poster` for bilingual Hindi/English banners & thumbnails, `render_diagram_kroki` for Mermaid/D2/Excalidraw SVG/PNG diagrams, `optimize_webp` for `<= 70 KB` resizing, and `generate_image_free` for Cloudflare Workers AI (`@cf/black-forest-labs/flux-1-schnell`) / Hugging Face free tokens. *(Skip `google_flow_mcp` when Chrome extension login is unavailable.)*
3. **Data Charts & Infographics (`antv-chart` MCP):** Use `antv-chart` (`@antv/mcp-server-chart`) for instant mind-maps, bar/pie/radar/funnel charts & comparison graphics, then save locally via `visual-studio` `download_and_save_asset`.
4. **UI Wireframe & Design Intelligence:** `stitch` MCP (`projects/10493510597281589593`) + `.agents/skills/ui-ux-pro-max`, `banner-design`, and `canvas-design`.
5. **Local Compression CLI:** Run `python3 scripts/optimize_edtech_images.py` (Python 3 + Pillow WebP) to resize and compress raw images under `70 KB` in `public/images/`.

## Art Direction Guidelines (Modern Indian EdTech Aesthetic)
- **Palette:** Deep Navy/Slate (`#090E1A`, `#0F172A`), Electric Teal (`#14B8A6`), Sky Blue (`#38BDF8`), and Gold/Amber (`#F59E0B`) accents so cards pop cleanly in BOTH dark and light portal themes.
- **No Unreadable Tiny Text in AI Raster Art:** Keep AI-generated illustrations visually bold with clean central focus (e.g., high-speed Vande Bharat / ALP locomotive, glowing physics prism/atom, holographic CBT dashboard, crisp geometric badges) and leave clean negative space in top/bottom corners for crisp React/HTML typography & pills (`FREE`, `24 SHIFTS`, `PASS PRO`).
- **Zero Third-Party Branding:** Never depict logos, watermarks, or coaching names from other brands.

## Standard Output Specs
- **Course / Exam Track Cards:** `16:9` -> optimize to `768×432` `.webp` (`quality=82`, target `15–45 KB`).
- **Hero / Feature Walkthrough Banners:** `16:9` -> optimize to `960×540` `.webp` (`quality=84`, target `30–65 KB`).
- **Tool Preview & PDF Booklet Covers:** `4:3` or `3:4` -> optimize to `640×480` or `480×640` `.webp` (`quality=82`, target `18–45 KB`).

## Validation
1. Inspect generated images visually with `read_file` before wiring into UI.
2. Confirm every `<img />` has `width`, `height`, `decoding="async"`, and `alt` text (reserve `loading="lazy"` only for far-below-fold grids; never defer primary above-the-fold route cards).
3. Run `pnpm build` and verify asset paths in `dist/`.
