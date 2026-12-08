---
name: banner-thumbnail-maker
description: >-
  Creates high-converting EdTech banners, course & test-series thumbnails, promotional
  Pass Pro posters, and Telegram/YouTube HD share graphics using AntiGem's native
  image-generator subagent + free visual-studio MCP (Pillow studio gradients, Kroki
  diagrams, WebP optimization) paired with bilingual Hindi+English typographic
  compositing via scripts/banner_thumbnail_studio.py.
---

# Free Banner, Thumbnail & Infographic Maker Studio

Use this skill whenever asked to create promotional banners, YouTube/Telegram/card thumbnails, exam launch posters, offer cards, or studio artwork for RailwayPrep PRO.

## 1. Primary AI Background Pipeline (Zero Google Flow Login Needed)
1. **Do NOT rely on `google_flow_mcp`** if Flow browser login is blocked in AntiGem. Use free alternatives directly:
   - **Priority #1 — `image-generator` Subagent:** Built into AntiGem (`gemini-3.1-flash-image`), requires zero Flow browser login, saves `.jpg` directly into the conversation artifact directory (`1–2` images per batch).
   - **Priority #2 — `visual-studio` MCP (`generate_image_free`):** Supports free **Cloudflare Workers AI** (`@cf/black-forest-labs/flux-1-schnell` — 10,000 Neurons/day free if `~/.gemini/secrets/cf-ai-token.txt` is set), **Hugging Face** free inference (`~/.gemini/secrets/hf-token.txt`), or zero-key **Pollinations** fallback.
   - **Priority #3 — Dependency-Free Studio Gradients:** Omit `--bg` / `bg_path` to render crisp dark-navy glowing gradient meshes + geometric subtle grid backgrounds locally in Pillow (`visual-studio` `compose_banner_poster` or `scripts/banner_thumbnail_studio.py`).
2. **Important Prompting Rule (Clean Text-Free Canvas First!):**
   - Instruct AI generators to create **clean dark studio focal artwork on the right/center with rich dark-navy negative space on the left** and **ZERO unreadable AI gibberish text**.
   - Example Hero/Promo prompt pattern:
     > `"Modern sleek 3D Vande Bharat express locomotive emerging from dark navy-emerald digital circuit grid on the right side, glowing teal & amber volumetric rim lighting, deep uncluttered dark navy-slate negative space on the left 45% for clean overlay typography, ultra sharp commercial EdTech key visual, 16:9, zero text, zero logos."`
3. **Charts & Diagrams (Free MCPs):**
   - Data charts, mind maps & funnels -> `antv-chart` MCP (`generate_bar_chart`, `generate_mind_map`, `generate_radar_chart`, etc.) + `visual-studio` `download_and_save_asset`.
   - Flowcharts & pipelines -> `visual-studio` `render_diagram_kroki` (`mermaid`, `d2`, `excalidraw`, `graphviz` -> crisp `.svg`/`.png`).

## 2. Typographic Compositing (`scripts/banner_thumbnail_studio.py`)
Combine Nano Banana backgrounds (from `~/flow-media/...`) OR built-in studio gradients with crisp bilingual Hindi/English badges, bullets, and pricing pills:

```bash
python3 scripts/banner_thumbnail_studio.py \
  --preset promo-banner \
  --bg ~/flow-media/<generated>.jpg \
  --accent teal \
  --badge "RRB ALP 2026 • TCS PATTERN" \
  --headline "India's Sharpest Railway CBT" \
  --subheadline "1,075+ Bilingual Mocks • A-1 Eye & Answer Key Rank" \
  --bullets "Free Shift-1 Full Mock|AI Weakness Coach|Hindi + English Switch" \
  --price-pill "PASS PRO ₹49/YR" \
  --cta "START FREE →" \
  --out public/images/promo-alp-launch.webp
```

### Presets
- `thumbnail-16x9` (`768×432`) — Exam track cards, notes covers, tool previews (targets `<= 45 KB`).
- `promo-banner` (`960×540`) — Home/Pricing Pass Pro banners & launch strips (targets `<= 65 KB`).
- `social-hd` (`1280×720`) — YouTube thumbnails & Telegram community broadcast posters (targets `<= 70 KB`).
- `portrait-pack` (`600×750`) — Super-Pack vertical cards inspired by clean dark editorial coaching posters (`<= 65 KB`).

## 3. Quality Checklist
1. Check contrast & Devanagari/English glyph spacing visually via `read_file`.
2. Verify all files in `public/images/` are `<= 70 KB` via `python3 scripts/optimize_edtech_images.py --audit`.
3. Zero competitor logos or brand names anywhere.
