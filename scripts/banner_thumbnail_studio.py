#!/usr/bin/env python3
"""
RailwayPrep PRO — EdTech Banner, Thumbnail & Nano Banana Compositor Studio
Combines Google Flow / Nano Banana / studio backgrounds with clean vector-crisp
mixed Hindi (Devanagari) + English typography, smooth seamless lighting gradients,
feature check pills, and WebP <=70 KB export.
"""

import argparse
import io
import re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]

PRESETS = {
    'thumbnail-16x9': (768, 432),
    'promo-banner': (960, 540),
    'social-hd': (1280, 720),
    'portrait-pack': (600, 750),
}

ACCENTS = {
    'teal': {
        'primary': (20, 184, 166),
        'bright': (94, 234, 212),
        'pill_bg': (8, 51, 56),
        'glow': (13, 148, 136),
        'cta_bg': (20, 184, 166),
        'cta_fg': (6, 15, 24),
    },
    'amber': {
        'primary': (245, 158, 11),
        'bright': (253, 224, 71),
        'pill_bg': (62, 37, 8),
        'glow': (217, 119, 6),
        'cta_bg': (251, 191, 36),
        'cta_fg': (12, 16, 26),
    },
    'sky': {
        'primary': (56, 189, 248),
        'bright': (125, 211, 252),
        'pill_bg': (12, 45, 72),
        'glow': (2, 132, 199),
        'cta_bg': (56, 189, 248),
        'cta_fg': (6, 15, 24),
    },
    'emerald': {
        'primary': (16, 185, 129),
        'bright': (110, 231, 183),
        'pill_bg': (7, 46, 34),
        'glow': (5, 150, 105),
        'cta_bg': (16, 185, 129),
        'cta_fg': (6, 15, 24),
    },
}

FONT_DEVA = '/system/fonts/NotoSansDevanagari-VF.ttf'
FONT_BOLD = '/system/fonts/DroidSans-Bold.ttf'
FONT_REG = '/system/fonts/Roboto-Regular.ttf'

_FONT_CACHE: dict[tuple[str, int, bool], ImageFont.FreeTypeFont] = {}
_RUN_RE = re.compile(r'([\u0900-\u097F]+|[^\u0900-\u097F]+)')


def get_font_for_script(is_deva: bool, size: int, bold: bool = True) -> ImageFont.FreeTypeFont:
    key = ('deva' if is_deva else 'latin', size, bold)
    if key in _FONT_CACHE:
        return _FONT_CACHE[key]
    paths = [FONT_DEVA, FONT_BOLD, FONT_REG] if is_deva else ([FONT_BOLD, FONT_REG, FONT_DEVA] if bold else [FONT_REG, FONT_BOLD, FONT_DEVA])
    for p in paths:
        if Path(p).exists():
            try:
                f = ImageFont.truetype(p, size=size)
                if is_deva and bold:
                    try:
                        f.set_variation_by_axes([700, 100])
                    except Exception:
                        pass
                _FONT_CACHE[key] = f
                return f
            except OSError:
                continue
    f = ImageFont.load_default()
    _FONT_CACHE[key] = f
    return f


def split_runs(text: str) -> list[tuple[str, bool]]:
    if not text:
        return []
    out = []
    for chunk in _RUN_RE.findall(text):
        is_deva = bool(re.search(r'[\u0900-\u097F]', chunk))
        out.append((chunk, is_deva))
    return out


def measure_mixed(draw: ImageDraw.ImageDraw, text: str, size: int, bold: bool = True) -> tuple[int, int]:
    total_w = 0
    max_h = 0
    for seg, is_deva in split_runs(text):
        font = get_font_for_script(is_deva, size, bold)
        bbox = draw.textbbox((0, 0), seg, font=font)
        total_w += (bbox[2] - bbox[0])
        max_h = max(max_h, bbox[3] - bbox[1])
    if max_h == 0:
        max_h = size
    return total_w, max_h


def draw_mixed(draw: ImageDraw.ImageDraw, xy: tuple[int, int], text: str, size: int, fill: tuple[int, int, int], bold: bool = True) -> tuple[int, int]:
    x, y = xy
    cur_x = x
    max_h = 0
    for seg, is_deva in split_runs(text):
        font = get_font_for_script(is_deva, size, bold)
        # Baseline adjust Devanagari slightly for balanced visual alignment with Latin
        dy = -max(1, size // 18) if is_deva else 0
        draw.text((cur_x, y + dy), seg, font=font, fill=fill)
        bbox = draw.textbbox((0, 0), seg, font=font)
        cur_x += (bbox[2] - bbox[0])
        max_h = max(max_h, bbox[3] - bbox[1])
    return cur_x - x, max(max_h, size)


def wrap_mixed(draw: ImageDraw.ImageDraw, text: str, size: int, max_w: int, max_lines: int, bold: bool = True) -> list[str]:
    words = (text or '').split()
    lines = []
    cur = ''
    for w in words:
        cand = f'{cur} {w}'.strip()
        cw, _ = measure_mixed(draw, cand, size, bold)
        if cw <= max_w or not cur:
            cur = cand
        else:
            lines.append(cur)
            cur = w
            if len(lines) >= max_lines:
                break
    if cur and len(lines) < max_lines:
        lines.append(cur)
    return lines[:max_lines]


def build_studio_canvas(width: int, height: int, accent: dict, bg_path: str | None) -> Image.Image:
    base = Image.new('RGBA', (width, height), (9, 14, 26, 255))

    if bg_path:
        src_p = Path(bg_path).expanduser().resolve()
        if src_p.exists():
            with Image.open(src_p) as im:
                im = im.convert('RGBA')
                scale = max(width / im.width, height / im.height)
                nw, nh = max(width, round(im.width * scale)), max(height, round(im.height * scale))
                resized = im.resize((nw, nh), Image.Resampling.LANCZOS)
                left = (nw - width) // 2
                top = (nh - height) // 2
                base = resized.crop((left, top, left + width, top + height))

            # Separate seamless horizontal readability fade + footer vignette
            horiz = Image.new('RGBA', (width, height), (0, 0, 0, 0))
            hdraw = ImageDraw.Draw(horiz)
            for x in range(width):
                t = x / max(width - 1, 1)
                alpha = int(240 * max(0.20, (1.0 - t * 0.78) ** 1.45))
                hdraw.line([(x, 0), (x, height)], fill=(8, 13, 25, alpha))
            base = Image.alpha_composite(base, horiz)

            vert = Image.new('RGBA', (width, height), (0, 0, 0, 0))
            vdraw = ImageDraw.Draw(vert)
            start_y = int(height * 0.68)
            for y in range(start_y, height):
                bt = (y - start_y) / max(height - start_y - 1, 1)
                vdraw.line([(0, y), (width, y)], fill=(7, 11, 22, int(185 * (bt ** 1.3))))
            base = Image.alpha_composite(base, vert)
            return base

    # Procedural EdTech Blueprint Studio Canvas (when no --bg image is provided)
    glow_layer = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow_layer)
    gx, gy = int(width * 0.82), int(height * 0.25)
    gr = int(min(width, height) * 0.58)
    g = accent['glow']
    gdraw.ellipse((gx - gr, gy - gr, gx + gr, gy + gr), fill=(g[0], g[1], g[2], 95))
    bx, by = int(width * 0.16), int(height * 0.88)
    br = int(min(width, height) * 0.45)
    gdraw.ellipse((bx - br, by - br, bx + br, by + br), fill=(20, 45, 92, 90))
    glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(radius=int(min(width, height) * 0.14)))
    base = Image.alpha_composite(base, glow_layer)

    grid = Image.new('RGBA', (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(grid)
    step = max(28, width // 22)
    for x in range(0, width, step):
        draw.line([(x, 0), (x, height)], fill=(148, 163, 184, 16), width=1)
    for y in range(0, height, step):
        draw.line([(0, y), (width, y)], fill=(148, 163, 184, 16), width=1)
    cx, cy = int(width * 0.82), int(height * 0.54)
    for rad in (int(height * 0.26), int(height * 0.40), int(height * 0.55)):
        draw.ellipse((cx - rad, cy - rad, cx + rad, cy + rad), outline=(accent['primary'][0], accent['primary'][1], accent['primary'][2], 45), width=2)
    base = Image.alpha_composite(base, grid)
    return base


def save_webp_under_budget(img: Image.Image, out_path: Path, max_kb: int, start_quality: int = 86) -> float:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    rgb = img.convert('RGB')
    best_bytes = None
    for q in range(start_quality, 46, -4):
        buf = io.BytesIO()
        rgb.save(buf, format='WEBP', quality=q, method=6)
        data = buf.getvalue()
        best_bytes = data
        if len(data) <= max_kb * 1024:
            break
    out_path.write_bytes(best_bytes)
    return len(best_bytes) / 1024.0


def render_banner_or_thumbnail(args) -> float:
    width, height = PRESETS[args.preset]
    accent = ACCENTS[args.accent]
    canvas = build_studio_canvas(width, height, accent, args.bg)
    draw = ImageDraw.Draw(canvas)

    is_portrait = args.preset == 'portrait-pack'
    pad_x = int(width * 0.056)
    pad_y = int(height * 0.075)
    max_text_w = int(width * (0.86 if is_portrait else 0.62))

    # Crisp frame border
    draw.rounded_rectangle(
        (2, 2, width - 3, height - 3),
        radius=max(18, width // 36),
        outline=(51, 65, 85, 190),
        width=2,
    )

    y = pad_y

    # Top badge + optional Price Pill
    badge_txt = (args.badge or 'RAILWAYPREP PRO • CBT 2026').strip()
    badge_size = max(13, int(height * 0.032))
    bw, bh_txt = measure_mixed(draw, badge_txt, badge_size, bold=True)
    bh = bh_txt + 14
    draw.rounded_rectangle(
        (pad_x, y, pad_x + bw + 28, y + bh),
        radius=bh // 2,
        fill=accent['pill_bg'] + (235,),
        outline=accent['primary'] + (255,),
        width=2,
    )
    draw_mixed(draw, (pad_x + 14, y + 6), badge_txt, badge_size, accent['bright'], bold=True)

    if args.price_pill:
        p_txt = args.price_pill.strip()
        p_size = max(13, int(height * 0.034))
        pw, ph_txt = measure_mixed(draw, p_txt, p_size, bold=True)
        ph = ph_txt + 14
        px = width - pad_x - (pw + 28)
        draw.rounded_rectangle((px, y, px + pw + 28, y + ph), radius=ph // 2, fill=(251, 191, 36, 255))
        draw_mixed(draw, (px + 14, y + 6), p_txt, p_size, (10, 14, 24), bold=True)

    y += bh + int(height * 0.048)

    # Headline
    h_size = int(height * (0.088 if is_portrait else 0.098))
    h_lines = wrap_mixed(draw, args.headline, h_size, max_text_w, max_lines=3, bold=True)
    for line in h_lines:
        _, lh = draw_mixed(draw, (pad_x, y), line, h_size, (248, 250, 252), bold=True)
        y += int(lh * 1.15)

    y += int(height * 0.016)

    # Subheadline
    if args.subheadline:
        s_size = max(14, int(height * (0.040 if is_portrait else 0.043)))
        s_lines = wrap_mixed(draw, args.subheadline, s_size, max_text_w, max_lines=2, bold=False)
        for line in s_lines:
            _, sh = draw_mixed(draw, (pad_x, y), line, s_size, (203, 213, 225), bold=False)
            y += int(sh * 1.25)
        y += int(height * 0.024)

    # Bullets with crisp checkmark dots
    if args.bullets:
        items = [b.strip() for b in args.bullets.split('|') if b.strip()][:4]
        b_size = max(13, int(height * 0.036))
        for item in items:
            if y > height - pad_y - int(height * 0.16):
                break
            r = max(9, b_size // 2)
            cy = y + r + 1
            draw.ellipse((pad_x, cy - r, pad_x + 2 * r, cy + r), fill=accent['primary'] + (255,))
            # Clean tick mark inside dot
            draw.line([(pad_x + int(r * 0.52), cy + 1), (pad_x + int(r * 0.9), cy + int(r * 0.45)), (pad_x + int(r * 1.5), cy - int(r * 0.38))], fill=(8, 13, 25), width=max(2, r // 4))
            _, bh2 = draw_mixed(draw, (pad_x + 2 * r + 11, y), item, b_size, (226, 232, 240), bold=True)
            y += max(2 * r, bh2) + int(height * 0.025)

    # Footer row: Brand + CTA
    footer_y = height - pad_y - max(34, int(height * 0.088))
    brand_size = max(13, int(height * 0.034))
    draw_mixed(draw, (pad_x, footer_y + 9), 'railwayprep.com • RailwayPrep PRO', brand_size, (148, 163, 184), bold=True)

    if args.cta:
        cta_txt = args.cta.strip()
        c_size = max(14, int(height * 0.036))
        cw, ch_txt = measure_mixed(draw, cta_txt, c_size, bold=True)
        cw_box = cw + 36
        ch_box = ch_txt + 18
        cx = width - pad_x - cw_box
        draw.rounded_rectangle((cx, footer_y, cx + cw_box, footer_y + ch_box), radius=12, fill=accent['cta_bg'] + (255,))
        draw_mixed(draw, (cx + 18, footer_y + 8), cta_txt, c_size, accent['cta_fg'], bold=True)

    out_path = Path(args.out)
    if not out_path.is_absolute():
        out_path = ROOT / out_path
    kb = save_webp_under_budget(canvas, out_path, args.max_kb)
    print(f'Created {out_path} ({width}x{height}) -> {kb:.1f} KB')
    return kb


def main():
    parser = argparse.ArgumentParser(description='RailwayPrep PRO Banner & Thumbnail Studio')
    parser.add_argument('--preset', choices=list(PRESETS.keys()), default='thumbnail-16x9')
    parser.add_argument('--bg', default=None, help='Optional Nano Banana / Flow / studio image path')
    parser.add_argument('--accent', choices=list(ACCENTS.keys()), default='teal')
    parser.add_argument('--badge', default='RAILWAYPREP PRO • CBT 2026')
    parser.add_argument('--headline', required=True)
    parser.add_argument('--subheadline', default='')
    parser.add_argument('--bullets', default='', help='Pipe-separated items e.g. "Mock Tests|Hindi+EN|NCERT Labs"')
    parser.add_argument('--price-pill', default='')
    parser.add_argument('--cta', default='OPEN FREE ->')
    parser.add_argument('--out', required=True)
    parser.add_argument('--max-kb', type=int, default=70)
    args = parser.parse_args()
    render_banner_or_thumbnail(args)


if __name__ == '__main__':
    main()
