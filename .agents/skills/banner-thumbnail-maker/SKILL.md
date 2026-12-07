---
name: banner-thumbnail-maker
description: >-
  Creates high-converting EdTech banners, course & test-series thumbnails, promotional
  Pass Pro posters, and Telegram/YouTube HD share graphics using Google Flow MCP
  (Nano Banana 2.1 / Nano Banana Pro / Veo) paired with bilingual Hindi+English
  typographic compositing via scripts/banner_thumbnail_studio.py.
---

# Nano Banana, Banner & Thumbnail Maker Studio

Use this skill whenever asked to create promotional banners, YouTube/Telegram/card thumbnails, exam launch posters, offer cards, or Nano Banana artwork for RailwayPrep PRO.

## 1. Google Flow (`google_flow_mcp`) + Nano Banana Pipeline
1. **Verify Login First:** Always call `flow_status`.
   - If `logged_in` is `false` or Flow shows Sign-In (`accounts.google.com`), ask the user to sign into the open **Google Flow** tab in the AntiGem Browser first. Never fake or bypass credentials.
2. **Choose Model (`flow_generate_image`):**
   - `Nano Banana Pro` — Hero Promo Banners, flagship ALP/NTPC launch posters, crisp editorial composition.
   - `Nano Banana 2.1` (default) — Course/Notes thumbnails (`16:9`), feature cards, Telegram share backgrounds (`count: 1–4`, use `items` array to batch different prompts in one call!).
   - `Nano Banana 2 Lite` — Rapid A/B thumbnail background exploration.
3. **Important Prompting Rule (Clean Text-Free Canvas First!):**
   - Instruct Nano Banana to generate **clean dark studio focal artwork on the right/center with rich dark-navy negative space on the left** and **ZERO unreadable AI gibberish text**.
   - Example Hero/Promo prompt pattern:
     > `"Modern sleek 3D Vande Bharat express locomotive emerging from dark navy-emerald digital circuit grid on the right side, glowing teal & amber volumetric rim lighting, deep uncluttered dark navy-slate negative space on the left 45% for clean overlay typography, ultra sharp commercial EdTech key visual, 16:9, zero text, zero logos."`
4. **Refinement & Upscaling:**
   - Tweaks: `flow_edit_image` on `media_id`
   - Print/retina crispness: `flow_upscale_image` (`2K` or `4K`)
   - Video motion promos: `flow_generate_video` (`Omni 1.1 Flash` for speed/low cost or `Veo 3.1 - Lite/Fast`). Note video calls cost credits — confirm large video batches with user.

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
