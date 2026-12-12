#!/usr/bin/env python3
"""Generate Android launcher icons and splash screens from public/logo.jpg.

Run by the GitHub Actions APK workflow (binary icons are not committed).
Requires Pillow.
"""
import os

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RES = os.path.join(ROOT, "android", "app", "src", "main", "res")
NAVY = (16, 42, 67)

logo = Image.open(os.path.join(ROOT, "public", "logo.jpg")).convert("RGB")

for name, size in [
    ("mipmap-mdpi", 48),
    ("mipmap-hdpi", 72),
    ("mipmap-xhdpi", 96),
    ("mipmap-xxhdpi", 144),
    ("mipmap-xxxhdpi", 192),
]:
    img = logo.resize((size, size), Image.LANCZOS)
    img.save(os.path.join(RES, name, "ic_launcher.png"))
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size, size), fill=255)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(img, (0, 0))
    out.putalpha(mask)
    out.save(os.path.join(RES, name, "ic_launcher_round.png"))
    fg_size = int(size * 108 / 48)
    canvas = Image.new("RGBA", (fg_size, fg_size), NAVY + (255,))
    inner = int(fg_size * 0.72)
    canvas.paste(
        logo.resize((inner, inner), Image.LANCZOS),
        ((fg_size - inner) // 2, (fg_size - inner) // 2),
    )
    canvas.save(os.path.join(RES, name, "ic_launcher_foreground.png"))

for name, w, h in [
    ("drawable-port-mdpi", 320, 480),
    ("drawable-port-hdpi", 480, 800),
    ("drawable-port-xhdpi", 720, 1280),
    ("drawable-port-xxhdpi", 960, 1600),
    ("drawable-port-xxxhdpi", 1280, 1920),
    ("drawable-land-mdpi", 480, 320),
    ("drawable-land-hdpi", 800, 480),
    ("drawable-land-xhdpi", 1280, 720),
    ("drawable-land-xxhdpi", 1600, 960),
    ("drawable-land-xxxhdpi", 1920, 1280),
]:
    canvas = Image.new("RGB", (w, h), NAVY)
    s = int(min(w, h) * 0.45)
    canvas.paste(logo.resize((s, s), Image.LANCZOS), ((w - s) // 2, (h - s) // 2))
    canvas.save(os.path.join(RES, name, "splash.png"))

print("Android icons and splash screens generated.")
