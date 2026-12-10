#!/usr/bin/env python3
"""RailwayPrep brand asset system: logo, thumbnails, OG cards, hero.

Clean vector/editorial style, deterministic Pillow drawing, no AI imagery.
Navy #102A43 + orange #F06414, light cards, consistent grid/typography.
Run from repo root: python3 scripts/generate-brand-assets.py
Writes public/ assets and scripts/brand-assets-data.json (base64 copy so
text-only snapshot pushes reproduce identical binaries at build time).
"""
import base64
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
SS = 2  # supersample factor

NAVY = (16, 42, 67)
NAVY2 = (27, 58, 88)
INK = (18, 38, 58)
ORANGE = (240, 100, 20)
ORANGE_D = (211, 84, 14)
WHITE = (255, 255, 255)
BG = (244, 247, 250)
CARD = (255, 255, 255)
MUTED = (92, 112, 133)
LINE = (219, 227, 236)
LIGHT = (220, 230, 242)
TEAL = (13, 148, 136)
GREEN = (22, 163, 74)

FD = "/usr/share/fonts/truetype/noto/"
FONTS = {
    "black": FD + "NotoSans-Black.ttf",
    "bold": FD + "NotoSans-Bold.ttf",
    "semi": FD + "NotoSans-SemiBold.ttf",
    "med": FD + "NotoSans-Medium.ttf",
    "dev": FD + "NotoSansDevanagari-Bold.ttf",
}


def F(weight, size):
    return ImageFont.truetype(FONTS[weight], int(size * SS))


def canvas(w, h, color=BG):
    return Image.new("RGB", (w * SS, h * SS), color)


def finish(img, w, h):
    return img.resize((w, h), Image.LANCZOS)


def rr(d, box, radius, **kw):
    d.rounded_rectangle([c * SS for c in box], radius=radius * SS, **kw)


def line(d, pts, fill, width=4):
    d.line([(x * SS, y * SS) for x, y in pts], fill=fill, width=int(width * SS), joint="curve")


def ellipse(d, box, **kw):
    if "width" in kw:
        kw["width"] = int(kw["width"] * SS)
    d.ellipse([c * SS for c in box], **kw)


def text(d, xy, s, weight, size, fill=INK, anchor="la"):
    d.text((xy[0] * SS, xy[1] * SS), s, font=F(weight, size), fill=fill, anchor=anchor)


def tw(d, s, weight, size):
    return d.textlength(s, font=F(weight, size)) / SS


def fit(d, s, weight, size, max_w):
    while size > 12 and tw(d, s, weight, size) > max_w:
        size -= 2
    return size


# ---------------------------------------------------------------- logo mark
def draw_mark(d, x, y, s, tile=True):
    """Bold R with orange track leg, inside navy tile. s = tile size."""
    if tile:
        rr(d, [x, y, x + s, y + s], s * 0.22, fill=NAVY)
    u = s / 100.0
    # R stem + bowl (white)
    rr(d, [x + 26 * u, y + 20 * u, x + 40 * u, y + 80 * u], 3 * u, fill=WHITE)
    rr(d, [x + 26 * u, y + 20 * u, x + 68 * u, y + 52 * u], 14 * u, fill=WHITE)
    rr(d, [x + 40 * u, y + 31 * u, x + 58 * u, y + 43 * u], 5 * u, fill=NAVY)
    # orange diagonal leg = forward track
    d.polygon([( (x + 46 * u) * SS, (y + 50 * u) * SS),
               ((x + 62 * u) * SS, (y + 50 * u) * SS),
               ((x + 80 * u) * SS, (y + 80 * u) * SS),
               ((x + 62 * u) * SS, (y + 80 * u) * SS)], fill=ORANGE)
    # track sleepers under leg
    for i, dx in enumerate((58, 68)):
        line(d, [(x + dx * u, y + (84 + i * 0) * u), (x + (dx + 9) * u, y + 84 * u)], ORANGE, max(2.5, 4 * u))


def logo_image(size, bg=None):
    img = Image.new("RGB", (size * SS, size * SS), bg or NAVY)
    d = ImageDraw.Draw(img)
    if bg:
        pad = size * 0.08
        draw_mark(d, pad, pad, size - 2 * pad)
    else:
        draw_mark(d, 0, 0, size)
    return finish(img, size, size)


def header(d, w, dark=False):
    draw_mark(d, 36, 28, 44)
    c = WHITE if dark else INK
    text(d, (92, 34), "RailwayPrep", "bold", 25, c)
    text(d, (92 + tw(d, "RailwayPrep ", "bold", 25), 34), "PRO", "bold", 25, ORANGE)
    text(d, (93, 62), "railwayprep.com", "med", 14, MUTED if not dark else LIGHT)


def pill(d, x, y, s, fill=ORANGE, fg=WHITE, size=17):
    w = tw(d, s, "bold", size) + 36
    rr(d, [x, y, x + w, y + size + 20], (size + 20) / 2, fill=fill)
    text(d, (x + w / 2, y + (size + 20) / 2), s, "bold", size, fg, anchor="mm")
    return w


def track_motif(d, x, y, w, color=ORANGE, alpha=False):
    for i in range(3):
        yy = y + i * 16
        line(d, [(x + i * 26, yy), (x + w, yy - 22)], color, 5)


# ---------------------------------------------------------------- icons
def icon(d, kind, cx, cy, s=120, fg=WHITE):
    """Simple geometric line icons, white/orange on navy panel. s=box size."""
    u = s / 100.0
    W_, O = fg, ORANGE
    lw = max(4, 6 * u)
    if kind == "calc":
        rr(d, [cx - 32 * u, cy - 42 * u, cx + 32 * u, cy + 42 * u], 10 * u, outline=W_, width=int(lw * SS))
        rr(d, [cx - 20 * u, cy - 30 * u, cx + 20 * u, cy - 12 * u], 4 * u, fill=O)
        for r in range(3):
            for c in range(3):
                ellipse(d, [cx + (-18 + c * 18) * u - 4 * u, cy + (2 + r * 16) * u - 4 * u,
                            cx + (-18 + c * 18) * u + 4 * u, cy + (2 + r * 16) * u + 4 * u], fill=W_)
    elif kind == "flask":
        line(d, [(cx - 10 * u, cy - 44 * u), (cx + 10 * u, cy - 44 * u)], W_, lw)
        d.polygon([((cx - 9 * u) * SS, (cy - 40 * u) * SS), ((cx + 9 * u) * SS, (cy - 40 * u) * SS),
                   ((cx + 34 * u) * SS, (cy + 38 * u) * SS), ((cx - 34 * u) * SS, (cy + 38 * u) * SS)],
                  outline=W_, width=int(lw * SS))
        line(d, [(cx - 22 * u, cy + 14 * u), (cx + 22 * u, cy + 14 * u)], O, lw)
        for dx, dy, r in ((-10, 28, 5), (8, 24, 4), (0, 34, 3)):
            ellipse(d, [cx + (dx - r) * u, cy + (dy - r) * u, cx + (dx + r) * u, cy + (dy + r) * u], fill=O)
    elif kind == "puzzle":
        for dx, dy, col in ((-24, -24, W_), (14, -24, O), (-24, 14, O), (14, 14, W_)):
            rr(d, [cx + dx * u, cy + dy * u, cx + (dx + 34) * u, cy + (dy + 34) * u], 8 * u, outline=col, width=int(lw * SS))
        text(d, (cx, cy), "?", "black", 44 * u, fg, anchor="mm")
    elif kind == "globe":
        ellipse(d, [cx - 42 * u, cy - 42 * u, cx + 42 * u, cy + 42 * u], outline=W_, width=int(lw * SS))
        ellipse(d, [cx - 18 * u, cy - 42 * u, cx + 18 * u, cy + 42 * u], outline=O, width=int(lw * SS))
        line(d, [(cx - 42 * u, cy), (cx + 42 * u, cy)], W_, lw)
        line(d, [(cx - 36 * u, cy - 24 * u), (cx + 36 * u, cy - 24 * u)], W_, lw * 0.7)
        line(d, [(cx - 36 * u, cy + 24 * u), (cx + 36 * u, cy + 24 * u)], W_, lw * 0.7)
    elif kind == "book":
        d.polygon([((cx) * SS, (cy - 34 * u) * SS), ((cx - 40 * u) * SS, (cy - 44 * u) * SS),
                   ((cx - 40 * u) * SS, (cy + 40 * u) * SS), ((cx) * SS, (cy + 30 * u) * SS)], outline=W_, width=int(lw * SS))
        d.polygon([((cx) * SS, (cy - 34 * u) * SS), ((cx + 40 * u) * SS, (cy - 44 * u) * SS),
                   ((cx + 40 * u) * SS, (cy + 40 * u) * SS), ((cx) * SS, (cy + 30 * u) * SS)], outline=O, width=int(lw * SS))
        for i in range(3):
            line(d, [(cx - 30 * u, cy + (-24 + i * 18) * u), (cx - 10 * u, cy + (-20 + i * 18) * u)], W_, lw * 0.7)
            line(d, [(cx + 10 * u, cy + (-20 + i * 18) * u), (cx + 30 * u, cy + (-24 + i * 18) * u)], W_, lw * 0.7)
    elif kind == "target":
        for r, col in ((44, W_), (30, O), (16, W_)):
            ellipse(d, [cx - r * u, cy - r * u, cx + r * u, cy + r * u], outline=col, width=int(lw * SS))
        ellipse(d, [cx - 5 * u, cy - 5 * u, cx + 5 * u, cy + 5 * u], fill=O)
        line(d, [(cx + 8 * u, cy - 8 * u), (cx + 44 * u, cy - 44 * u)], O, lw)
    elif kind == "radar":
        for r in (44, 30, 16):
            d.arc([(cx - r * u) * SS, (cy - r * u) * SS, (cx + r * u) * SS, (cy + r * u) * SS],
                  start=180, end=360, fill=W_, width=int(lw * SS))
        line(d, [(cx - 46 * u, cy + 34 * u), (cx + 46 * u, cy + 34 * u)], W_, lw)
        line(d, [(cx, cy + 34 * u), (cx + 30 * u, cy - 26 * u)], O, lw)
        ellipse(d, [cx + 22 * u, cy - 34 * u, cx + 34 * u, cy - 22 * u], fill=O)
    elif kind == "eye":
        d.arc([(cx - 46 * u) * SS, (cy - 30 * u) * SS, (cx + 46 * u) * SS, (cy + 34 * u) * SS],
              start=200, end=340, fill=W_, width=int(lw * SS))
        d.arc([(cx - 46 * u) * SS, (cy - 34 * u) * SS, (cx + 46 * u) * SS, (cy + 30 * u) * SS],
              start=20, end=160, fill=W_, width=int(lw * SS))
        ellipse(d, [cx - 15 * u, cy - 15 * u, cx + 15 * u, cy + 15 * u], outline=O, width=int(lw * SS))
        ellipse(d, [cx - 5 * u, cy - 5 * u, cx + 5 * u, cy + 5 * u], fill=O)
    elif kind == "train":
        rr(d, [cx - 34 * u, cy - 46 * u, cx + 34 * u, cy + 22 * u], 14 * u, outline=W_, width=int(lw * SS))
        rr(d, [cx - 22 * u, cy - 34 * u, cx + 22 * u, cy - 8 * u], 6 * u, fill=O)
        ellipse(d, [cx - 24 * u, cy + 6 * u, cx - 12 * u, cy + 18 * u], fill=W_)
        ellipse(d, [cx + 12 * u, cy + 6 * u, cx + 24 * u, cy + 18 * u], fill=W_)
        line(d, [(cx - 18 * u, cy + 22 * u), (cx - 30 * u, cy + 46 * u)], W_, lw)
        line(d, [(cx + 18 * u, cy + 22 * u), (cx + 30 * u, cy + 46 * u)], W_, lw)
        line(d, [(cx - 26 * u, cy + 36 * u), (cx + 26 * u, cy + 36 * u)], O, lw)
    elif kind == "shield":
        d.polygon([((cx) * SS, (cy - 46 * u) * SS), ((cx + 38 * u) * SS, (cy - 32 * u) * SS),
                   ((cx + 38 * u) * SS, (cy + 8 * u) * SS), ((cx) * SS, (cy + 46 * u) * SS),
                   ((cx - 38 * u) * SS, (cy + 8 * u) * SS), ((cx - 38 * u) * SS, (cy - 32 * u) * SS)],
                  outline=W_, width=int(lw * SS))
        line(d, [(cx - 16 * u, cy), (cx - 4 * u, cy + 14 * u), (cx + 20 * u, cy - 16 * u)], O, lw + 2)
    elif kind == "wrench":
        ellipse(d, [cx - 8 * u, cy - 46 * u, cx + 36 * u, cy - 2 * u], outline=W_, width=int(lw * SS))
        d.polygon([((cx + 14 * u) * SS, (cy - 46 * u) * SS), ((cx + 38 * u) * SS, (cy - 46 * u) * SS),
                   ((cx + 20 * u) * SS, (cy - 22 * u) * SS)], fill=WHITE if fg==NAVY else NAVY)
        line(d, [(cx + 2 * u, cy - 8 * u), (cx - 34 * u, cy + 38 * u)], O, lw + 6)
        ellipse(d, [cx - 44 * u, cy + 28 * u, cx - 24 * u, cy + 48 * u], fill=O)
    elif kind == "filecheck":
        rr(d, [cx - 32 * u, cy - 46 * u, cx + 32 * u, cy + 46 * u], 8 * u, outline=W_, width=int(lw * SS))
        for i in range(3):
            line(d, [(cx - 18 * u, cy + (-28 + i * 16) * u), (cx + 18 * u, cy + (-28 + i * 16) * u)], W_, lw * 0.8)
        ellipse(d, [cx + 6 * u, cy + 12 * u, cx + 44 * u, cy + 50 * u], fill=O)
        line(d, [(cx + 16 * u, cy + 31 * u), (cx + 23 * u, cy + 39 * u), (cx + 35 * u, cy + 23 * u)], WHITE, lw)
    elif kind == "monitor":
        rr(d, [cx - 46 * u, cy - 36 * u, cx + 46 * u, cy + 26 * u], 8 * u, outline=W_, width=int(lw * SS))
        line(d, [(cx, cy + 26 * u), (cx, cy + 42 * u)], W_, lw)
        line(d, [(cx - 22 * u, cy + 44 * u), (cx + 22 * u, cy + 44 * u)], W_, lw)
        for i, bh in enumerate((18, 30, 42)):
            x = cx + (-30 + i * 24) * u
            rr(d, [x, cy + (16 - bh) * u, x + 14 * u, cy + 16 * u], 3 * u, fill=O if i == 2 else W_)
    elif kind == "trophy":
        d.polygon([((cx - 30 * u) * SS, (cy - 42 * u) * SS), ((cx + 30 * u) * SS, (cy - 42 * u) * SS),
                   ((cx + 22 * u) * SS, (cy + 6 * u) * SS), ((cx - 22 * u) * SS, (cy + 6 * u) * SS)],
                  outline=W_, width=int(lw * SS))
        d.arc([(cx - 48 * u) * SS, (cy - 42 * u) * SS, (cx - 18 * u) * SS, (cy - 2 * u) * SS],
              start=90, end=270, fill=O, width=int(lw * SS))
        d.arc([(cx + 18 * u) * SS, (cy - 42 * u) * SS, (cx + 48 * u) * SS, (cy - 2 * u) * SS],
              start=270, end=90, fill=O, width=int(lw * SS))
        line(d, [(cx, cy + 6 * u), (cx, cy + 30 * u)], W_, lw)
        line(d, [(cx - 24 * u, cy + 42 * u), (cx + 24 * u, cy + 42 * u)], O, lw + 2)
        text(d, (cx, cy - 18 * u), "1", "black", 36 * u, ORANGE, anchor="mm")
    elif kind == "gauge":
        d.arc([(cx - 44 * u) * SS, (cy - 40 * u) * SS, (cx + 44 * u) * SS, (cy + 48 * u) * SS],
              start=180, end=360, fill=W_, width=int(lw * SS))
        line(d, [(cx, cy + 4 * u), (cx + 28 * u, cy - 26 * u)], O, lw + 2)
        ellipse(d, [cx - 7 * u, cy - 3 * u, cx + 7 * u, cy + 11 * u], fill=O)
        for a in (-38, 0, 38):
            line(d, [(cx + a * u, cy + 22 * u), (cx + a * u, cy + 32 * u)], W_, lw * 0.8)


# ---------------------------------------------------------------- thumbnails
def thumb(w, h, eyebrow, title_lines, sub, pill_text, icon_kind, chips=None, dark=False):
    tw_, th_ = w, h
    w, h = 768, round(h * 768 / w)
    img = canvas(w, h, NAVY if dark else BG)
    d = ImageDraw.Draw(img, "RGBA")
    # right visual panel
    pw = int(w * 0.34)
    px = w - pw - 36
    rr(d, [px, 96, w - 36, h - 36], 24, fill=NAVY if not dark else WHITE)
    # track lines in panel
    for i in range(3):
        yy = h - 86 + i * 15
        line(d, [(px + 26 + i * 22, yy), (w - 62, yy - 20)], ORANGE, 4)
    icon(d, icon_kind, px + pw / 2, 96 + (h - 132) / 2 - 14, min(pw * 0.62, (h - 150) * 0.72), fg=NAVY if dark else WHITE)
    header(d, w, dark=dark)
    # category pill top-right of text zone
    ex = 36 + tw(d, eyebrow, "bold", 15) + 30
    rr(d, [36, 96, ex, 128], 16, fill=(255, 232, 217) if not dark else NAVY2)
    text(d, (36 + (ex - 36) / 2, 112), eyebrow, "bold", 15, ORANGE_D if not dark else ORANGE, anchor="mm")
    max_w = px - 72
    y = 148
    for tl in title_lines:
        size = fit(d, tl, "black", 54 if w >= 900 else 46, max_w)
        text(d, (36, y), tl, "black", size, WHITE if dark else INK)
        y += size + 12
    rr(d, [38, y + 2, 128, y + 10], 4, fill=ORANGE)
    y += 30
    for sl in sub:
        size = fit(d, sl, "semi", 24, max_w)
        text(d, (36, y), sl, "semi", size, LIGHT if dark else MUTED)
        y += size + 10
    pill(d, 36, h - 72, pill_text, size=17)
    return finish(img, tw_, th_)


CARDS = [
    # file, w,h, eyebrow, title, sub, pill, icon, chips, dark
    ("book-maths.webp", 768, 432, "BOOK • MATHS", ["Railway Maths"], ["Chapterwise solved questions", "Bilingual edition"], "ALP • Technician • NTPC", "calc", ["Maths"], False),
    ("book-science.webp", 768, 432, "BOOK • SCIENCE", ["General Science"], ["NCERT + chapterwise MCQs", "Solved questions"], "Railway Exams", "flask", ["Science"], False),
    ("book-practice.webp", 768, 432, "BOOK • PRACTICE", ["Practice Sets"], ["RRB ALP CBT-1 sets", "Previous year questions"], "Full Mock Sets", "target", ["ALP"], False),
    ("book-reasoning.webp", 768, 432, "BOOK • REASONING", ["Railway Reasoning"], ["Chapterwise previous year", "questions"], "Solved PYQs", "puzzle", ["Reasoning"], False),
    ("notes-science.webp", 768, 432, "VISUAL NOTES", ["General Science"], ["NCERT visual chapters", "Physics • Chemistry • Biology"], "Hindi + English", "flask", ["NCERT"], False),
    ("notes-maths.webp", 768, 432, "VISUAL NOTES", ["Maths Mastery"], ["Tricks + visual notes", "Percentage • Ratio • SI/CI"], "2-Second Tricks", "calc", ["Maths"], False),
    ("notes-reasoning.webp", 768, 432, "VISUAL NOTES", ["Reasoning"], ["Mind maps + shortcuts", "Coding • Syllogism • Clock"], "CBT Pattern", "puzzle", ["Reasoning"], False),
    ("notes-gk.webp", 768, 432, "VISUAL NOTES", ["Static GK"], ["Railway GK + current affairs", "Zones • History • Articles"], "High Yield Topics", "globe", ["GK"], False),
    ("pdf-gk.webp", 768, 432, "PDF PACK", ["GK PDF Pack"], ["Railway zones + static GK", "Print-ready revision notes"], "Free Download", "book", ["PDF"], False),
    ("promo-pass-pro.webp", 960, 540, "RAILWAYPREP PRO", ["PRO Pass ₹49"], ["Full Year • All Exams", "No Auto-Debit"], "Free Mock First, No Login Needed", "trophy", ["₹49 / Year"], True),
    ("slide-answer-key.webp", 1200, 670, "ANSWER KEY TOOL", ["Answer Key", "Checker"], ["Raw Score + Shift Rank", "Instant Result from Your Response Sheet"], "Free Tool", "filecheck", ["Score", "Rank"], False),
    ("slide-cbt-simulator.webp", 1200, 670, "CBT SIMULATOR", ["Speed Radar"], ["Per-question time analysis", "Negative marking control"], "Try Free Mock", "gauge", ["Speed", "Accuracy"], False),
    ("slide-mega-mock.webp", 1200, 670, "LIVE MEGA MOCK", ["All-India", "Mega Mock"], ["Live test + detailed analysis", "Subject-wise performance"], "Weekend Live Test", "trophy", ["Live", "Analysis"], True),
    ("slide-ncert-labs.webp", 1200, 670, "NCERT LABS", ["NCERT Visual", "Labs"], ["Science + Maths visual notes", "Mistake Notebook revision"], "Day 1 → 3 → 7 → 21", "flask", ["Science", "Maths"], False),
    ("tool-cbat-medical.webp", 768, 432, "ALP TOOL", ["CBAT + Medical"], ["Psycho test practice", "Vision self-check"], "ALP Stage 3", "eye", ["CBAT"], False),
    ("tool-pyq-radar.webp", 768, 432, "PYQ TOOL", ["PYQ Weightage", "Radar"], ["Chapter trend analysis", "21,483+ previous questions"], "Topic-Wise Drill", "radar", ["PYQ"], False),
    ("track-ntpc.webp", 640, 358, "MOCK TESTS", ["RRB NTPC"], ["Graduate + UG CBT"], "Free Mock, No Login Needed", "train", ["NTPC"], False),
    ("track-alp.webp", 640, 358, "MOCK TESTS", ["RRB ALP"], ["CBT-1 + CBT-2 series"], "Free Mock, No Login Needed", "train", ["ALP"], False),
    ("track-groupd.webp", 640, 358, "MOCK TESTS", ["RRB Group D"], ["Level-1 CBT series"], "Free Mock, No Login Needed", "train", ["Group D"], False),
    ("track-tech.webp", 640, 358, "MOCK TESTS", ["Technician"], ["Grade I & III CBT"], "Free Mock, No Login Needed", "wrench", ["Tech"], False),
    ("track-pyq.webp", 640, 358, "PYQ BANK", ["PYQ Bank"], ["Topic-wise PYQ drill"], "21,483+ Questions", "target", ["PYQ"], False),
]


# ---------------------------------------------------------------- OG cards
def og_card(title, subtitle, pill_text, chips, big=None):
    w, h = 1200, 630
    img = canvas(w, h, NAVY)
    d = ImageDraw.Draw(img, "RGBA")
    # right panel
    rr(d, [800, 56, 1144, 574], 28, fill=WHITE)
    icon(d, "train", 972, 210, 190, fg=NAVY)
    # pattern chips in panel
    cy = 330
    for ch in chips:
        rr(d, [836, cy, 1108, cy + 52], 14, fill=BG)
        ellipse(d, [856, cy + 17, 874, cy + 35], fill=ORANGE)
        text(d, (888, cy + 26), ch, "bold", 24, NAVY, anchor="lm")
        cy += 66
    # track motif bottom-left
    for i in range(3):
        yy = 560 + i * 18
        line(d, [(72 + i * 30, yy), (430, yy - 26)], ORANGE, 6)
    draw_mark(d, 56, 48, 64)
    text(d, (140, 56), "RailwayPrep", "bold", 36, WHITE)
    text(d, (140 + tw(d, "RailwayPrep ", "bold", 36), 56), "PRO", "bold", 36, ORANGE)
    text(d, (142, 100), "railwayprep.com", "med", 20, LIGHT)
    y = 196
    for tl in (big or [title]):
        size = fit(d, tl, "black", 104, 700)
        text(d, (56, y), tl, "black", size, WHITE)
        y += size + 14
    rr(d, [58, y + 4, 208, y + 15], 5, fill=ORANGE)
    y += 42
    size = fit(d, subtitle, "semi", 38, 700)
    text(d, (56, y), subtitle, "semi", size, LIGHT)
    pill(d, 56, y + 64, pill_text, size=28)
    return finish(img, w, h)


OG = [
    ("rrb-ntpc.jpg", "RRB NTPC", "CBT-1 & CBT-2 • Syllabus • Mocks",
     "Free Mock, No Login Needed • Hindi + English", ["GA 40", "Maths 30", "Reasoning 30"], ["RRB NTPC"]),
    ("rrb-alp.jpg", "RRB ALP", "CBT-1 & CBT-2 • Syllabus • Mocks",
     "Free Mock, No Login Needed • Hindi + English", ["Science", "Maths", "Reasoning"], ["RRB ALP"]),
    ("rrb-group-d.jpg", "RRB Group D", "Level-1 CBT • Syllabus • Mocks",
     "Free Mock, No Login Needed • Hindi + English", ["GA + Science", "Maths", "Reasoning"], ["RRB", "Group D"]),
    ("rrb-rpf.jpg", "RRB RPF", "SI & Constable • Syllabus • Practice",
     "Free Mock, No Login Needed • Hindi + English", ["GA", "Arithmetic", "Reasoning"], ["RRB RPF"]),
    ("rrb-technician.jpg", "RRB Technician", "Grade I & III • Syllabus • Mocks",
     "Free Mock, No Login Needed • Hindi + English", ["Science 40", "Maths 25", "Reasoning 25"], ["RRB", "Technician"]),
    ("rrb-je.jpg", "RRB JE", "CBT-1 & CBT-2 • Syllabus • Practice",
     "Free Mock, No Login Needed • Hindi + English", ["CBT-1", "CBT-2", "Technical"], ["RRB JE"]),
    ("pro-offer.jpg", "PRO Pass", "₹49 / Full Year • All Exams",
     "No Auto-Debit", ["1,075+ Mocks", "21,483+ PYQs", "Hindi + English"], ["PRO Pass", "₹49 / Year"]),
]


# ---------------------------------------------------------------- hero CBT UI
def hero(w, h):
    img = canvas(w, h, BG)
    d = ImageDraw.Draw(img, "RGBA")
    u = w / 1200.0
    # browser window
    rr(d, [40 * u, 36 * u, w - 40 * u, h - 36 * u], 26 * u, fill=WHITE, outline=LINE, width=int(2 * SS))
    rr(d, [40 * u, 36 * u, w - 40 * u, 104 * u], 26 * u, fill=NAVY)
    d.rectangle([40 * SS * u, 78 * SS * u, (w - 40 * u) * SS, 104 * SS * u], fill=NAVY)
    draw_mark(d, 64 * u, 50 * u, 42 * u)
    text(d, (118 * u, 56 * u), "RailwayPrep PRO", "bold", 24 * u, WHITE)
    text(d, (118 * u, 84 * u), "CBT Mock Test • RRB NTPC", "med", 15 * u, LIGHT)
    pill(d, w - 300 * u, 52 * u, "Time  01:24:36", fill=ORANGE, size=18 * u)
    # question card
    rr(d, [64 * u, 132 * u, w - 330 * u, h - 64 * u], 20 * u, fill=WHITE, outline=LINE, width=int(2 * SS))
    pill(d, 88 * u, 156 * u, "Question 24 / 100", fill=(255, 232, 217), fg=ORANGE_D, size=16 * u)
    pill(d, w - 560 * u, 156 * u, "Maths", fill=BG, fg=NAVY, size=16 * u)
    text(d, (88 * u, 216 * u), "A train travels at 60 km/h.", "semi", 30 * u, INK)
    text(d, (88 * u, 258 * u), "How far will it travel in 3 hours?", "semi", 30 * u, INK)
    opts = [("A", "120 km", False), ("B", "180 km", True), ("C", "200 km", False), ("D", "240 km", False)]
    oy = 330 * u
    for letter, val, sel in opts:
        rr(d, [88 * u, oy, w - 380 * u, oy + 62 * u], 14 * u,
           fill=(255, 243, 235) if sel else BG, outline=ORANGE if sel else LINE, width=int(2 * SS))
        ellipse(d, [106 * u, oy + 14 * u, 140 * u, oy + 48 * u], fill=ORANGE if sel else WHITE,
                outline=ORANGE if sel else LINE, width=int(2 * SS))
        text(d, (123 * u, oy + 31 * u), letter, "bold", 18 * u, WHITE if sel else MUTED, anchor="mm")
        text(d, (158 * u, oy + 31 * u), val, "semi", 24 * u, INK, anchor="lm")
        if sel:
            line(d, [(w - 430 * u, oy + 31 * u), (w - 418 * u, oy + 42 * u), (w - 398 * u, oy + 20 * u)], GREEN, 5 * u)
        oy += 78 * u
    # palette panel
    px = w - 306 * u
    rr(d, [px, 132 * u, w - 64 * u, h - 64 * u], 20 * u, fill=NAVY)
    text(d, (px + 24 * u, 156 * u), "Question Palette", "bold", 20 * u, WHITE)
    states = [GREEN, GREEN, ORANGE, WHITE, GREEN, WHITE, GREEN, GREEN, ORANGE, WHITE,
              GREEN, WHITE, GREEN, ORANGE, GREEN, WHITE, GREEN, GREEN, WHITE, ORANGE]
    for i, col in enumerate(states):
        gx = px + 24 * u + (i % 5) * 44 * u
        gy = 200 * u + (i // 5) * 52 * u
        rr(d, [gx, gy, gx + 36 * u, gy + 40 * u], 9 * u, fill=col)
        text(d, (gx + 18 * u, gy + 20 * u), str(i + 1), "bold", 15 * u,
             WHITE if col != WHITE else NAVY, anchor="mm")
    text(d, (px + 24 * u, 430 * u), "Answered", "med", 16 * u, LIGHT)
    text(d, (px + 150 * u, 430 * u), "62", "bold", 20 * u, WHITE)
    text(d, (px + 24 * u, 464 * u), "Marked", "med", 16 * u, LIGHT)
    text(d, (px + 150 * u, 464 * u), "8", "bold", 20 * u, ORANGE)
    pill(d, px + 24 * u, h - 140 * u, "Submit Test", size=18 * u)
    return finish(img, w, h)


def banner_svg():
    return """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 400" width="1440" height="400">
  <rect width="1440" height="400" fill="#102A43"/>
  <g stroke="#F06414" stroke-width="7" stroke-linecap="round" opacity="0.85">
    <line x1="980" y1="330" x2="1380" y2="300"/><line x1="1010" y1="356" x2="1380" y2="326"/>
    <line x1="1040" y1="382" x2="1380" y2="352"/>
  </g>
  <g transform="translate(90,90)">
    <rect width="220" height="220" rx="48" fill="#FFFFFF"/>
    <rect x="57" y="44" width="31" height="132" rx="7" fill="#102A43"/>
    <rect x="57" y="44" width="92" height="70" rx="30" fill="#102A43"/>
    <rect x="88" y="70" width="35" height="20" rx="9" fill="#FFFFFF"/>
    <polygon points="101,110 136,110 176,176 136,176" fill="#F06414"/>
  </g>
  <text x="360" y="185" font-family="Arial, Helvetica, sans-serif" font-size="92" font-weight="800" fill="#FFFFFF">RailwayPrep <tspan fill="#F06414">PRO</tspan></text>
  <text x="364" y="248" font-family="Arial, Helvetica, sans-serif" font-size="36" fill="#DCE6F2">Free Mock Tests, No Login Needed • Hindi + English</text>
  <rect x="364" y="282" width="150" height="12" rx="6" fill="#F06414"/>
  <text x="540" y="296" font-family="Arial, Helvetica, sans-serif" font-size="30" fill="#9FB3C8">railwayprep.com</text>
</svg>
"""


def main():
    written = []

    def save(img, rel, fmt, **kw):
        p = PUB / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        img.save(p, fmt, **kw)
        written.append(rel)
        print(f"{rel} {img.width}x{img.height} {p.stat().st_size/1024:.1f}KB")

    for name, w, h, eyebrow, title, sub, pill_t, ic, chips, dark in CARDS:
        save(thumb(w, h, eyebrow, title, sub, pill_t, ic, chips, dark),
             f"images/{name}", "WEBP", quality=82, method=6)

    for name, title, subtitle, pill_t, chips, big in OG:
        save(og_card(title, subtitle, pill_t, chips, big), f"og/{name}",
             "JPEG", quality=84, optimize=True)

    save(logo_image(256), "logo.webp", "WEBP", quality=90, method=6)
    save(logo_image(1024), "logo.jpg", "JPEG", quality=90, optimize=True)
    save(logo_image(192), "icons/icon-192.png", "PNG", optimize=True)
    save(logo_image(512), "icons/icon-512.png", "PNG", optimize=True)

    save(hero(1200, 669), "hero-cbt-visual.webp", "WEBP", quality=84, method=6)
    save(hero(1376, 768), "hero-cbt-visual.jpg", "JPEG", quality=86, optimize=True)

    (PUB / "banner.svg").write_text(banner_svg())
    print("banner.svg written")

    data = {}
    for rel in written:
        data[rel] = base64.b64encode((PUB / rel).read_bytes()).decode()
    out = ROOT / "scripts" / "brand-assets-data.json"
    out.write_text(json.dumps(data))
    print(f"brand-assets-data.json {out.stat().st_size/1024:.0f}KB, {len(data)} files")


if __name__ == "__main__":
    main()
