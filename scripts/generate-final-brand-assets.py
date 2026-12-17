#!/usr/bin/env python3
"""RailwayPrep final brand assets: V6-1 logo + V2 photo thumbnail style.

Logo: progress ring + RP + badi khuli kitaab + tick badge (user-finalized
V6 option 1). Thumbnails: photographic background, navy gradient overlay,
bold Hindi+English text overlaid deterministically (perfect spelling).
Background photos live in ~/workspace/your_files/railwayprep-final-design/bg
and the V2 sample bg folder; final binaries are base64-encoded into
scripts/brand-assets-data.json so text-only snapshot pushes reproduce them
at build time via scripts/decode-brand-assets.mjs.
Run: python3 scripts/generate-final-brand-assets.py
"""
import base64
import json
import math
import os
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public"
BG_DIRS = [
    Path.home() / "workspace/your_files/railwayprep-final-design/bg",
    Path.home() / "workspace/your_files/railwayprep-design-v2/bg",
]
S = 2  # supersample for logo drawing
NAVY = (10, 42, 74)
NAVY2 = (7, 32, 58)
ORANGE = (244, 112, 18)
WHITE = (255, 255, 255)
LIGHT = (220, 230, 242)
CREAM = (255, 214, 150)
PAGE = (255, 255, 255)
PAGE2 = (226, 238, 249)
LINEC = (150, 175, 200)
FD = "/usr/share/fonts/truetype/noto/"
FB = FD + "NotoSans-ExtraBold.ttf"
FBL = FD + "NotoSans-Black.ttf"
FR = FD + "NotoSans-Bold.ttf"
FS = FD + "NotoSans-SemiBold.ttf"
DEV = FD + "NotoSansDevanagari-ExtraBold.ttf"
DEVB = FD + "NotoSansDevanagari-Bold.ttf"


def font(path, size):
    return ImageFont.truetype(path, max(1, int(size)))


# --------------------------------------------------------------- logo mark
def _curve(p0, p1, p2, n=24):
    pts = []
    for i in range(n + 1):
        t = i / n
        pts.append(((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
                    (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]))
    return pts


class Mark:
    """V6-1 mark in a 400x400 design space: progress ring, RP, open book."""

    def __init__(self, d, x, y, size, dark=True):
        self.d, self.x, self.y = d, x, y
        self.u = size / 400
        self.main = WHITE if dark else NAVY

    def X(self, v): return self.x + v * self.u
    def Y(self, v): return self.y + v * self.u
    def P(self, pts): return [(self.X(a) * S, self.Y(b) * S) for a, b in pts]

    def ln(self, pts, w, **kw):
        self.d.line(self.P(pts), width=max(1, int(w * self.u * S)), joint="curve", **kw)

    def pl(self, pts, **kw):
        self.d.polygon(self.P(pts), **kw)

    def ell(self, box, **kw):
        if "width" in kw:
            kw["width"] = max(1, int(kw["width"] * self.u * S))
        self.d.ellipse([self.X(box[0]) * S, self.Y(box[1]) * S,
                        self.X(box[2]) * S, self.Y(box[3]) * S], **kw)

    def open_book(self, cx, cy, w, h):
        cover = []
        cover += _curve((cx - w / 2, cy - h / 2 + 18), (cx - w / 4, cy - h / 2 - 14), (cx, cy - h / 2 + 22))
        cover += _curve((cx, cy - h / 2 + 22), (cx + w / 4, cy - h / 2 - 14), (cx + w / 2, cy - h / 2 + 18))
        cover += [(cx + w / 2, cy + h / 2 - 6)]
        cover += _curve((cx + w / 2, cy + h / 2 - 6), (cx + w / 4, cy + h / 2 + 16), (cx, cy + h / 2 - 8))
        cover += _curve((cx, cy + h / 2 - 8), (cx - w / 4, cy + h / 2 + 16), (cx - w / 2, cy + h / 2 - 6))
        self.pl(cover, fill=ORANGE)
        lp = []
        lp += _curve((cx - w / 2 + 14, cy - h / 2 + 16), (cx - w / 4, cy - h / 2 - 6), (cx, cy - h / 2 + 26))
        lp += [(cx, cy + h / 2 - 16)]
        lp += _curve((cx, cy + h / 2 - 16), (cx - w / 4, cy + h / 2 + 6), (cx - w / 2 + 14, cy + h / 2 - 14))
        self.pl(lp, fill=PAGE)
        rp = []
        rp += _curve((cx, cy - h / 2 + 26), (cx + w / 4, cy - h / 2 - 6), (cx + w / 2 - 14, cy - h / 2 + 16))
        rp += [(cx + w / 2 - 14, cy + h / 2 - 14)]
        rp += _curve((cx + w / 2 - 14, cy + h / 2 - 14), (cx + w / 4, cy + h / 2 + 6), (cx, cy + h / 2 - 16))
        self.pl(rp, fill=PAGE2)
        self.ln(lp + [lp[0]], 5, fill=NAVY)
        self.ln(rp + [rp[0]], 5, fill=NAVY)
        self.ln([(cx, cy - h / 2 + 26), (cx, cy + h / 2 - 16)], 8, fill=NAVY)
        for yy in (-h * 0.20, -h * 0.02, h * 0.16):
            self.ln(_curve((cx - w * 0.40, cy + yy), (cx - w * 0.24, cy + yy - 7), (cx - w * 0.09, cy + yy + 8)), 7, fill=LINEC)
            self.ln(_curve((cx + w * 0.09, cy + yy + 8), (cx + w * 0.24, cy + yy - 7), (cx + w * 0.40, cy + yy)), 7, fill=LINEC)

    def draw(self):
        d = self.d
        d.arc([self.X(30) * S, self.Y(6) * S, self.X(370) * S, self.Y(346) * S],
              start=118, end=422, fill=ORANGE, width=max(1, int(17 * self.u * S)))
        # target dot on ring
        cx, cy, r = 332, 96, 27
        self.ell([cx - r, cy - r, cx + r, cy + r], fill=ORANGE)
        self.ell([cx - r * .6, cy - r * .6, cx + r * .6, cy + r * .6], fill=WHITE)
        self.ell([cx - r * .28, cy - r * .28, cx + r * .28, cy + r * .28], fill=ORANGE)
        d.text((self.X(72) * S, self.Y(58) * S), "R", font=font(FBL, 198 * self.u * S), fill=self.main)
        d.text((self.X(205) * S, self.Y(58) * S), "P", font=font(FBL, 198 * self.u * S), fill=ORANGE)
        self.open_book(200, 318, 322, 132)
        # tick badge
        cx, cy, r = 338, 262, 40
        self.ell([cx - r, cy - r, cx + r, cy + r], fill=ORANGE)
        self.ell([cx - r, cy - r, cx + r, cy + r], outline=WHITE, width=5)
        self.ln([(cx - r * .55, cy + r * .02), (cx - r * .1, cy + r * .5), (cx + r * .62, cy - r * .52)], r * .34, fill=WHITE)


def logo_tile(size):
    """App-icon style: navy rounded tile, mark inside with padding."""
    img = Image.new("RGB", (size * S, size * S), NAVY2)
    d = ImageDraw.Draw(img)
    pad = size * 0.07
    Mark(d, pad, pad, size - 2 * pad, dark=True).draw()
    return img.resize((size, size), Image.LANCZOS)


def mark_rgba(size):
    img = Image.new("RGBA", (size * S, size * S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    Mark(d, 0, 0, size, dark=True).draw()
    return img.resize((size, size), Image.LANCZOS)


# --------------------------------------------------------------- thumbnails
def bg_pool():
    files = []
    for d in BG_DIRS:
        if d.exists():
            files += sorted(p for p in d.glob("*.webp"))
    return files


def cover(path, size, focus=0.62, mirror=False, zoom=1.0):
    im = Image.open(path).convert("RGB")
    if mirror:
        im = ImageOps.mirror(im)
    tw, th = size
    scale = max(tw / im.width, th / im.height) * zoom
    im = im.resize((int(im.width * scale + 1), int(im.height * scale + 1)), Image.LANCZOS)
    x = int((im.width - tw) * focus)
    y = (im.height - th) // 2
    return im.crop((x, y, x + tw, y + th))


def overlay(img):
    w, h = img.size
    grad = Image.new("L", (w, 1))
    for x in range(w):
        t = x / w
        grad.putpixel((x, 0), max(20, int(242 * (1 - t) ** 1.3)) if t < 0.94 else 20)
    img = Image.composite(Image.new("RGB", (w, h), (6, 22, 44)), img, grad.resize((w, h)))
    grad2 = Image.new("L", (1, h))
    for y in range(h):
        grad2.putpixel((0, y), int(110 * max(0, (y / h - 0.55) / 0.45)))
    return Image.composite(Image.new("RGB", (w, h), (4, 14, 30)), img, grad2.resize((w, h)))


def rrect(d, box, r, **kw):
    d.rounded_rectangle(box, radius=r, **kw)


def chip(d, x, y, s, scale=1.0):
    f = font(FB, 27 * scale)
    w = d.textlength(s, font=f)
    rrect(d, [x, y, x + w + 36 * scale, y + 48 * scale], 24 * scale, fill=ORANGE)
    d.text((x + 18 * scale, y + 7 * scale), s, font=f, fill=WHITE)
    return y + 48 * scale


def pill(d, x, y, segs, scale=1.0):
    fonts = [font(DEVB if dv else FR, 29 * scale) for _, dv in segs]
    w = sum(d.textlength(t, font=f) for (t, _), f in zip(segs, fonts))
    rrect(d, [x, y, x + w + 40 * scale, y + 56 * scale], 28 * scale, fill=WHITE)
    cx = x + 20 * scale
    for (t, _), f in zip(segs, fonts):
        d.text((cx, y + 8 * scale), t, font=f, fill=NAVY)
        cx += d.textlength(t, font=f)
    return y + 56 * scale


def brand_row(img, d, x, y, scale=1.0):
    m = mark_rgba(int(58 * scale))
    img.paste(m, (int(x), int(y)), m)
    tx = x + 68 * scale
    d.text((tx, y + 8 * scale), "RailwayPrep ", font=font(FB, 34 * scale), fill=WHITE)
    w = d.textlength("RailwayPrep ", font=font(FB, 34 * scale))
    d.text((tx + w, y + 8 * scale), "PRO", font=font(FB, 34 * scale), fill=ORANGE)


def fit_size(d, s, path, size, max_w):
    while size > 20 and d.textlength(s, font=font(path, size)) > max_w:
        size -= 4
    return size


def thumb(bg, out_size, eyebrow, title_lines, hindi, sub, pill_segs,
          focus=0.62, mirror=False, zoom=1.0):
    W, H = 1200, 675
    img = overlay(cover(bg, (W, H), focus, mirror, zoom))
    d = ImageDraw.Draw(img)
    brand_row(img, d, 54, 40)
    y = chip(d, 54, 132, eyebrow) + 26
    for tl in title_lines:
        size = fit_size(d, tl, FBL, 104, 760)
        d.text((50, y), tl, font=font(FBL, size), fill=WHITE)
        y += size + 10
    d.rectangle([56, y + 2, 240, y + 14], fill=ORANGE)
    y += 34
    if hindi:
        size = fit_size(d, hindi, DEV, 54, 740)
        d.text((54, y), hindi, font=font(DEV, size), fill=CREAM)
        y += size + 16
    if sub:
        size = fit_size(d, sub, FR, 33, 740)
        d.text((56, y), sub, font=font(FR, size), fill=LIGHT)
        y += size + 22
    pill(d, 54, min(y, H - 92), pill_segs, 0.95)
    return img.resize(out_size, Image.LANCZOS)


def og(bg, title_lines, hindi, sub, pill_segs, focus=0.62, mirror=False, zoom=1.0):
    W, H = 1200, 630
    img = overlay(cover(bg, (W, H), focus, mirror, zoom))
    d = ImageDraw.Draw(img)
    brand_row(img, d, 54, 38)
    y = 150
    for tl in title_lines:
        size = fit_size(d, tl, FBL, 112, 780)
        d.text((50, y), tl, font=font(FBL, size), fill=WHITE)
        y += size + 8
    d.rectangle([56, y + 2, 240, y + 14], fill=ORANGE)
    y += 32
    if hindi:
        d.text((54, y), hindi, font=font(DEV, fit_size(d, hindi, DEV, 56, 760)), fill=CREAM)
        y += 72
    if sub:
        d.text((56, y), sub, font=font(FR, fit_size(d, sub, FR, 34, 760)), fill=LIGHT)
        y += 52
    pill(d, 54, min(y + 6, H - 92), pill_segs, 1.0)
    return img


# Background keys -> file in BG_DIRS (filled by filename)
BG = {}


def bg(key):
    return BG[key]


# file, w, h, bgkey, eyebrow, title lines, hindi, sub, pill, focus, mirror, zoom
CARDS = [
    ("book-maths.webp", 768, 432, "desk", "BOOK • MATHS", ["Railway Maths"], "गणित की पूरी तैयारी", "Chapterwise solved questions • Bilingual", [("ALP • Technician • NTPC", False)], .62, False, 1.0),
    ("book-science.webp", 768, 432, "science", "BOOK • SCIENCE", ["General Science"], "विज्ञान नोट्स", "NCERT + chapterwise solved questions", [("Railway Exams", False)], .62, False, 1.0),
    ("book-practice.webp", 768, 432, "omr", "BOOK • PRACTICE", ["Practice Sets"], "प्रैक्टिस सेट", "RRB ALP CBT-1 sets • Previous year questions", [("Full Mock Sets", False)], .62, False, 1.0),
    ("book-reasoning.webp", 768, 432, "puzzle", "BOOK • REASONING", ["Railway", "Reasoning"], "रीज़निंग प्रैक्टिस", "Chapterwise previous year questions", [("Solved PYQs", False)], .62, False, 1.0),
    ("notes-science.webp", 768, 432, "science", "VISUAL NOTES", ["General Science"], "विज्ञान के नोट्स", "Physics • Chemistry • Biology", [("Hindi + English", False)], .45, True, 1.08),
    ("notes-maths.webp", 768, 432, "desk", "VISUAL NOTES", ["Maths Mastery"], "शॉर्ट ट्रिक्स + प्रैक्टिस", "Percentage • Ratio • SI / CI", [("2-Second Tricks", False)], .45, True, 1.08),
    ("notes-reasoning.webp", 768, 432, "puzzle", "VISUAL NOTES", ["Reasoning"], "माइंड मैप + शॉर्टकट", "Coding • Syllogism • Clock", [("CBT Pattern", False)], .45, True, 1.08),
    ("notes-gk.webp", 768, 432, "books", "VISUAL NOTES", ["Static GK"], "सामान्य ज्ञान नोट्स", "Railway zones • History • Articles", [("High Yield Topics", False)], .62, False, 1.0),
    ("pdf-gk.webp", 768, 432, "books", "PDF PACK", ["GK PDF Pack"], "फ्री डाउनलोड", "Railway zones + static GK • Print-ready", [("Free Download", False)], .45, True, 1.1),
    ("promo-pass-pro.webp", 960, 540, "offer", "RAILWAYPREP PRO", ["PRO Pass ₹49"], "18 महीने, सारे एग्ज़ाम", "3,680+ Mocks (RRB + SSC) • 21,483+ PYQs", [("कोई ऑटो-डेबिट नहीं", True)], .62, False, 1.0),
    ("slide-answer-key.webp", 1200, 670, "omr", "ANSWER KEY TOOL", ["Answer Key", "Checker"], "रिस्पॉन्स शीट से तुरंत रिज़ल्ट", "Raw score + shift rank", [("Free Tool", False)], .45, True, 1.05),
    ("slide-cbt-simulator.webp", 1200, 670, "speed", "CBT SIMULATOR", ["Speed Radar"], "स्पीड + एक्यूरेसी", "Per-question time analysis", [("Try Free Mock", False)], .62, False, 1.0),
    ("slide-mega-mock.webp", 1200, 670, "trophy", "LIVE MEGA MOCK", ["All-India", "Mega Mock"], "लाइव टेस्ट + एनालिसिस", "Subject-wise performance", [("Weekend Live Test", False)], .62, False, 1.0),
    ("slide-ncert-labs.webp", 1200, 670, "science", "NCERT LABS", ["NCERT Visual", "Labs"], "विज्ञान + गणित विज़ुअल नोट्स", "Mistake Notebook revision", [("Day 1-3-7-21 Revision", False)], .62, False, 1.15),
    ("tool-cbat-medical.webp", 768, 432, "laptop", "ALP TOOL", ["CBAT + Medical"], "साइको टेस्ट प्रैक्टिस", "Vision self-check • ALP Stage 3", [("ALP Stage 3", False)], .62, False, 1.0),
    ("tool-pyq-radar.webp", 768, 432, "tracks", "PYQ TOOL", ["PYQ Weightage", "Radar"], "कौन-सा टॉपिक कितना आता है", "21,483+ previous questions", [("Topic-Wise Drill", False)], .62, False, 1.0),
    ("track-ntpc.webp", 640, 358, "station", "MOCK TESTS", ["RRB NTPC"], "फ्री मॉक टेस्ट", "Graduate + UG CBT • GA 40 • Maths 30", [("बिना लॉगिन शुरू करो", True)], .62, False, 1.0),
    ("track-alp.webp", 640, 358, "trainfront", "MOCK TESTS", ["RRB ALP"], "फ्री मॉक टेस्ट", "CBT-1 + CBT-2 series", [("बिना लॉगिन शुरू करो", True)], .62, False, 1.0),
    ("track-groupd.webp", 640, 358, "tracks", "MOCK TESTS", ["RRB Group D"], "फ्री मॉक टेस्ट", "Level-1 CBT series", [("बिना लॉगिन शुरू करो", True)], .45, True, 1.0),
    ("track-tech.webp", 640, 358, "student", "MOCK TESTS", ["Technician"], "फ्री मॉक टेस्ट", "Grade I & III CBT", [("बिना लॉगिन शुरू करो", True)], .62, False, 1.0),
    ("track-pyq.webp", 640, 358, "omr", "PYQ BANK", ["PYQ Bank"], "पुराने पेपर के सवाल", "Topic-wise PYQ drill", [("21,483+ Questions", False)], .62, False, 1.12),
]

OG = [
    ("rrb-ntpc.jpg", "station", ["RRB NTPC"], "फ्री मॉक टेस्ट", "GA 40 • Maths 30 • Reasoning 30", [("बिना लॉगिन शुरू करो  |  ", True), ("Hindi + English", False)], .62, False, 1.0),
    ("rrb-alp.jpg", "trainfront", ["RRB ALP"], "फ्री मॉक टेस्ट", "CBT-1 & CBT-2 • Science • Maths • Reasoning", [("बिना लॉगिन शुरू करो  |  ", True), ("Hindi + English", False)], .62, False, 1.0),
    ("rrb-group-d.jpg", "tracks", ["RRB", "Group D"], "फ्री मॉक टेस्ट", "Level-1 CBT • GA + Science • Maths", [("बिना लॉगिन शुरू करो  |  ", True), ("Hindi + English", False)], .62, False, 1.0),
    ("rrb-rpf.jpg", "student", ["RRB RPF"], "फ्री मॉक टेस्ट", "SI & Constable • GA • Arithmetic • Reasoning", [("बिना लॉगिन शुरू करो  |  ", True), ("Hindi + English", False)], .62, False, 1.0),
    ("rrb-technician.jpg", "student", ["RRB", "Technician"], "फ्री मॉक टेस्ट", "Grade I & III • Science 40 • Maths 25", [("बिना लॉगिन शुरू करो  |  ", True), ("Hindi + English", False)], .45, True, 1.05),
    ("rrb-je.jpg", "station", ["RRB JE"], "फ्री मॉक टेस्ट", "CBT-1 & CBT-2 • Technical", [("बिना लॉगिन शुरू करो  |  ", True), ("Hindi + English", False)], .45, True, 1.05),
    ("pro-offer.jpg", "offer", ["PRO Pass ₹49"], "18 महीने, सारे एग्ज़ाम", "3,680+ Mocks (RRB + SSC) • 21,483+ PYQs", [("कोई ऑटो-डेबिट नहीं", True)], .62, False, 1.0),
]


def resolve_bg():
    final = BG_DIRS[0]
    v2 = BG_DIRS[1]
    BG.update({
        "station": final / "bg1-station-platform-train-arriving.webp",
        "trainfront": final / "bg2-train-front-closeup.webp",
        "tracks": final / "bg3-tracks-sunset-signal.webp",
        "student": final / "bg4-student-near-train.webp",
        "desk": final / "media-generation-photorealistic-wide-16-9-backg-0-ba1e1806-9437-41ab-b192-4428d556e3c7.webp",
        "science": final / "media-generation-photorealistic-wide-16-9-backg-0-e32d1260-242b-4fb6-af80-77880cb957d7.webp",
        "books": final / "media-generation-photorealistic-wide-16-9-backg-0-78f44b7c-9487-4699-9335-ad65f63f886b.webp",
        "puzzle": final / "media-generation-photorealistic-wide-16-9-backg-0-20595a86-d3ba-4909-b273-00e3285c6d6d.webp",
        "trophy": final / "media-generation-generate-a-photorealistic-wide-0-03a21d49-bd9e-4bfc-9d1b-3ea75ba47303.webp",
        "omr": final / "media-generation-generate-a-photorealistic-wide-0-678d653b-cfa6-4567-a824-1a4849ea0964.webp",
        "laptop": final / "media-generation-generate-a-photorealistic-wide-0-cd6b6ce3-58a1-4741-be8a-c6aaf87f85ad.webp",
        "speed": final / "media-generation-generate-a-photorealistic-wide-0-e2fecdbc-597e-474e-aaa2-ac5f6c0c5c1d.webp",
        "offer": v2 / "media-generation-photorealistic-wide-16-9-backg-0-4b4a75b0-d32e-47c9-97b6-9fdee0b5dc1e.webp",
    })
    missing = [k for k, p in BG.items() if not p.exists()]
    if missing:
        raise SystemExit(f"Missing background files for: {missing}")


def banner_svg():
    # V6-1 mark approximated in SVG: ring arc, RP, open book, tick badge.
    return """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 400" width="1440" height="400">
  <rect width="1440" height="400" fill="#07203A"/>
  <g transform="translate(70,45) scale(0.78)">
    <path d="M 62 300 A 170 170 0 1 1 338 300" fill="none" stroke="#F47012" stroke-width="17" stroke-linecap="round"/>
    <circle cx="332" cy="96" r="27" fill="#F47012"/><circle cx="332" cy="96" r="16" fill="#FFFFFF"/><circle cx="332" cy="96" r="8" fill="#F47012"/>
    <text x="66" y="238" font-family="Arial, Helvetica, sans-serif" font-size="198" font-weight="900" fill="#FFFFFF">R</text>
    <text x="200" y="238" font-family="Arial, Helvetica, sans-serif" font-size="198" font-weight="900" fill="#F47012">P</text>
    <path d="M39 300 Q120 262 200 306 Q280 262 361 300 L361 378 Q280 404 200 382 Q120 404 39 378 Z" fill="#F47012"/>
    <path d="M53 300 Q126 272 200 312 L200 372 Q126 392 53 370 Z" fill="#FFFFFF"/>
    <path d="M200 312 Q274 272 347 300 L347 370 Q274 392 200 372 Z" fill="#E2EEF9"/>
    <line x1="200" y1="312" x2="200" y2="372" stroke="#0A2A4A" stroke-width="8"/>
    <circle cx="338" cy="262" r="40" fill="#F47012" stroke="#FFFFFF" stroke-width="5"/>
    <polyline points="316,263 334,282 363,241" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <text x="430" y="185" font-family="Arial, Helvetica, sans-serif" font-size="92" font-weight="800" fill="#FFFFFF">RailwayPrep <tspan fill="#F47012">PRO</tspan></text>
  <text x="434" y="248" font-family="Arial, Helvetica, sans-serif" font-size="36" fill="#DCE6F2">Free Mock Tests, No Login Needed • Hindi + English</text>
  <rect x="434" y="282" width="150" height="12" rx="6" fill="#F47012"/>
  <text x="610" y="296" font-family="Arial, Helvetica, sans-serif" font-size="30" fill="#9FB3C8">railwayprep.com</text>
</svg>
"""


def main():
    resolve_bg()
    written = []

    def save(img, rel, fmt, **kw):
        p = PUB / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        img.save(p, fmt, **kw)
        written.append(rel)
        print(f"{rel} {img.width}x{img.height} {p.stat().st_size/1024:.1f}KB")

    for name, w, h, key, eyebrow, title, hindi, sub, pill_segs, focus, mirror, zoom in CARDS:
        save(thumb(bg(key), (w, h), eyebrow, title, hindi, sub, pill_segs, focus, mirror, zoom),
             f"images/{name}", "WEBP", quality=80, method=6)

    for name, key, title, hindi, sub, pill_segs, focus, mirror, zoom in OG:
        save(og(bg(key), title, hindi, sub, pill_segs, focus, mirror, zoom),
             f"og/{name}", "JPEG", quality=82, optimize=True)

    save(logo_tile(256), "logo.webp", "WEBP", quality=90, method=6)
    save(logo_tile(1024), "logo.jpg", "JPEG", quality=90, optimize=True)
    save(logo_tile(192), "icons/icon-192.png", "PNG", optimize=True)
    save(logo_tile(512), "icons/icon-512.png", "PNG", optimize=True)

    # Hero: keep existing CBT visual, refresh its small header logo tile.
    for rel, fmt, kw in [("hero-cbt-visual.webp", "WEBP", dict(quality=84, method=6)),
                         ("hero-cbt-visual.jpg", "JPEG", dict(quality=86, optimize=True))]:
        p = PUB / rel
        if p.exists():
            im = Image.open(p).convert("RGB")
            tile = logo_tile(64)
            im.paste(tile, (18, 14))
            save(im, rel, fmt, **kw)

    (PUB / "banner.svg").write_text(banner_svg())
    print("banner.svg written")

    data = {}
    for rel in written:
        data[rel] = base64.b64encode((PUB / rel).read_bytes()).decode()
    out = ROOT / "scripts" / "brand-assets-data.json"
    out.write_text(json.dumps(data))
    print(f"brand-assets-data.json {out.stat().st_size/1024:.0f}KB, {len(data)} files")

    # Contact sheet for user review
    sheet_dir = Path.home() / "workspace/your_files/railwayprep-final-design"
    sheet_dir.mkdir(parents=True, exist_ok=True)
    items = [("LOGO", PUB / "logo.jpg")]
    items += [(n, PUB / "images" / n) for n, *_ in CARDS]
    items += [(n, PUB / "og" / n) for n, *_ in OG]
    cols, cw, chh, label_h = 4, 420, 236, 34
    rows = math.ceil(len(items) / cols)
    sheet = Image.new("RGB", (cols * cw + 50, 110 + rows * (chh + label_h) + 30), NAVY2)
    d = ImageDraw.Draw(sheet)
    d.text((30, 28), "RailwayPrep Final Logo + Thumbnails", font=font(FB, 44), fill=WHITE)
    for i, (name, path) in enumerate(items):
        x = 25 + (i % cols) * cw
        y = 110 + (i // cols) * (chh + label_h)
        im = Image.open(path).convert("RGB")
        im.thumbnail((cw - 16, chh))
        sheet.paste(im, (x + (cw - 16 - im.width) // 2, y))
        d.text((x + 4, y + chh + 4), name, font=font(FR, 22), fill=LIGHT)
    sheet.save(sheet_dir / "contact-sheet-final.jpg", quality=88)
    print("contact sheet", sheet.size)


if __name__ == "__main__":
    main()
