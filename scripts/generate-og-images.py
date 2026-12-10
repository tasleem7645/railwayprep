#!/usr/bin/env python3
"""Generate deterministic 1200x630 share/OG images for RailwayPrep.

Output: public/og/*.jpg (JPEG, quality 82)
Brand: navy #102A43 background, orange #F06414 accents, existing logo tile.
No AI imagery; pure Pillow drawing + text, so output is reproducible.

Run from repo root:  python3 scripts/generate-og-images.py
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "og"
LOGO_PATH = ROOT / "public" / "logo.webp"

W, H = 1200, 630
NAVY = (16, 42, 67)        # #102A43
NAVY_DEEP = (11, 31, 51)   # decorative circles
ORANGE = (240, 100, 20)    # #F06414
WHITE = (255, 255, 255)
LIGHT = (220, 230, 242)    # subtitle
MUTED = (159, 179, 200)    # domain line
MARGIN = 72
MAX_TEXT_W = W - 2 * MARGIN

# Noto Sans ships the rupee sign (U+20B9) and bullet (U+2022); DejaVu is fallback.
FONT_CANDIDATES = {
    "black": ["/usr/share/fonts/truetype/noto/NotoSans-Black.ttf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"],
    "bold": ["/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
             "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"],
    "semibold": ["/usr/share/fonts/truetype/noto/NotoSans-SemiBold.ttf",
                 "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
                 "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"],
    "medium": ["/usr/share/fonts/truetype/noto/NotoSans-Medium.ttf",
               "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf",
               "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"],
}

FREE_LINE = "Bina login free mock \u2022 Hindi + English"

CARDS = [
    # filename, big title, subtitle line 1, pill line 2
    ("rrb-ntpc.jpg", "RRB NTPC",
     "CBT-1 & CBT-2 Pattern, Syllabus & Mock Tests", FREE_LINE),
    ("rrb-alp.jpg", "RRB ALP",
     "CBT-1 & CBT-2 Pattern, Syllabus & Mock Tests", FREE_LINE),
    ("rrb-group-d.jpg", "RRB Group D",
     "Level-1 CBT Pattern, Syllabus & Mock Tests", FREE_LINE),
    ("rrb-rpf.jpg", "RRB RPF",
     "SI & Constable CBT Pattern, Syllabus & Practice", FREE_LINE),
    ("rrb-technician.jpg", "RRB Technician",
     "Grade I & III CBT Pattern, Syllabus & Mock Tests", FREE_LINE),
    ("rrb-je.jpg", "RRB JE",
     "CBT-1 & CBT-2 Pattern, Syllabus & Practice", FREE_LINE),
    ("pro-offer.jpg", "PRO Pass",
     "Pass Pro \u20b949 / poora saal",
     "Saare exams \u2022 Koi auto-debit nahi"),
]


def font(weight: str, size: int) -> ImageFont.FreeTypeFont:
    for path in FONT_CANDIDATES[weight]:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    raise FileNotFoundError(f"No font found for weight={weight!r}")


def fit_font(draw: ImageDraw.ImageDraw, text: str, weight: str,
             start_size: int, max_width: int) -> ImageFont.FreeTypeFont:
    """Largest font at or below start_size whose text fits max_width."""
    size = start_size
    while size > 20:
        f = font(weight, size)
        if draw.textlength(text, font=f) <= max_width:
            return f
        size -= 2
    return font(weight, size)


def rounded_logo(size: int) -> Image.Image:
    """Existing logo as a rounded-corner tile (it has its own dark background)."""
    src = Image.open(LOGO_PATH).convert("RGB")
    # Artwork occupies only the centre of the square source; crop to it
    # (fractions of source size) so the icon reads at tile size.
    w, h = src.size
    logo = src.crop((int(w * 0.125), int(h * 0.13),
                     int(w * 0.87), int(h * 0.87)))
    logo = logo.resize((size, size), Image.LANCZOS)
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, size - 1, size - 1],
                                           radius=size // 5, fill=255)
    tile = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    tile.paste(logo, (0, 0), mask)
    return tile


def render(title: str, subtitle: str, pill_text: str) -> Image.Image:
    img = Image.new("RGB", (W, H), NAVY)
    draw = ImageDraw.Draw(img, "RGBA")

    # Decorative concentric circles, top-right (behind text).
    for r, alpha in ((340, 46), (250, 40), (165, 34)):
        cx, cy = W - 60, -40
        draw.ellipse([cx - r, cy - r, cx + r, cy + r],
                     outline=(255, 255, 255, alpha), width=26)
    # Orange speed lines, bottom-right.
    for i, y in enumerate((H - 118, H - 84, H - 50)):
        x0 = W - 330 + i * 70
        draw.line([x0, y, W - 40, y - 34], fill=ORANGE + (110,), width=9)

    # Header: logo tile + site name + domain.
    tile = 92
    logo_tile = rounded_logo(tile)
    img.paste(logo_tile, (MARGIN, 52), logo_tile)
    draw = ImageDraw.Draw(img, "RGBA")
    name_font = font("bold", 46)
    name_x = MARGIN + tile + 26
    draw.text((name_x, 58), "RailwayPrep ", font=name_font, fill=WHITE)
    pro_x = name_x + draw.textlength("RailwayPrep ", font=name_font)
    draw.text((pro_x, 58), "PRO", font=name_font, fill=ORANGE)
    draw.text((name_x + 2, 116), "railwayprep.com",
              font=font("medium", 27), fill=MUTED)

    # Big exam name.
    title_font = fit_font(draw, title, "black", 118, MAX_TEXT_W)
    title_y = 208
    draw.text((MARGIN, title_y), title, font=title_font, fill=WHITE)
    _, _, _, title_bottom = draw.textbbox((MARGIN, title_y), title, font=title_font)

    # Orange accent bar under the title.
    bar_y = title_bottom + 26
    draw.rounded_rectangle([MARGIN, bar_y, MARGIN + 150, bar_y + 11],
                           radius=5, fill=ORANGE)

    # Subtitle line.
    sub_font = fit_font(draw, subtitle, "semibold", 43, MAX_TEXT_W)
    sub_y = bar_y + 38
    draw.text((MARGIN, sub_y), subtitle, font=sub_font, fill=LIGHT)
    _, _, _, sub_bottom = draw.textbbox((MARGIN, sub_y), subtitle, font=sub_font)

    # Pill with the second line.
    pill_font = fit_font(draw, pill_text, "bold", 34, MAX_TEXT_W - 64)
    pill_w = draw.textlength(pill_text, font=pill_font) + 64
    pill_y = sub_bottom + 34
    pill_h = 66
    draw.rounded_rectangle([MARGIN, pill_y, MARGIN + pill_w, pill_y + pill_h],
                           radius=pill_h // 2, fill=ORANGE)
    draw.text((MARGIN + pill_w / 2, pill_y + pill_h / 2), pill_text,
              font=pill_font, fill=WHITE, anchor="mm")

    assert pill_y + pill_h <= H - 28, f"{title}: content overflows canvas"
    return img


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for filename, title, subtitle, pill_text in CARDS:
        img = render(title, subtitle, pill_text)
        out = OUT_DIR / filename
        img.save(out, "JPEG", quality=82, optimize=True)
        print(f"{out.relative_to(ROOT)}  {img.width}x{img.height}  "
              f"{out.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    main()
