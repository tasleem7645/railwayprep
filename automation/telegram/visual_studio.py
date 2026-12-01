#!/usr/bin/env python3
"""
RailwayPrep Visual & PDF Studio
Pure-Pillow multi-script (Devanagari + Latin + Math) graphics engine:
  1. render_breaking_news_card(item, out_png_path)   -> 1080x1350 4:5 news cutout graphic
  2. render_toppers_poster(leaderboard, week_label, shift_title, out_png_path) -> 1080x1350 Hall of Fame
  3. build_lead_magnet_pdf(pack_key, out_pdf_path)     -> Branded Multi-Page A4 Revision PDFs
"""

import html
import os
import re
from datetime import datetime, timezone, timedelta
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, features

ROOT = Path(__file__).resolve().parents[2]
CHEATSHEETS_FILE = ROOT / 'src' / 'data' / 'cheatsheetsData.js'
IST = timezone(timedelta(hours=5, minutes=30))
HAS_RAQM = bool(features.check('raqm'))

# Candidate font stacks covering Ubuntu GitHub Actions + Android Termux
LATIN_BOLD_PATHS = [
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
    '/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf',
    '/system/fonts/Roboto-Regular.ttf',
    '/system/fonts/DroidSans-Bold.ttf',
]
LATIN_REG_PATHS = [
    '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
    '/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf',
    '/system/fonts/Roboto-Regular.ttf',
    '/system/fonts/DroidSans.ttf',
]
DEVA_BOLD_PATHS = [
    '/usr/share/fonts/truetype/noto/NotoSansDevanagari-Bold.ttf',
    '/usr/share/fonts/truetype/noto/NotoSansDevanagariUI-Bold.ttf',
    '/usr/share/fonts/truetype/lohit-devanagari/Lohit-Devanagari.ttf',
    '/system/fonts/NotoSansDevanagari-VF.ttf',
]
DEVA_REG_PATHS = [
    '/usr/share/fonts/truetype/noto/NotoSansDevanagari-Regular.ttf',
    '/usr/share/fonts/truetype/noto/NotoSansDevanagariUI-Regular.ttf',
    '/usr/share/fonts/truetype/lohit-devanagari/Lohit-Devanagari.ttf',
    '/system/fonts/NotoSansDevanagari-VF.ttf',
]
SYMBOL_PATHS = [
    '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    '/system/fonts/NotoSansSymbols-Regular-Subsetted2.ttf',
    '/system/fonts/NotoSansSymbols-Regular-Subsetted.ttf',
    '/system/fonts/Roboto-Regular.ttf',
]

PACK_META = {
    'formula': {
        'slug': 'RailwayPrep_Physics_Chem_Maths_Formulas.pdf',
        'title': 'All-in-One Physics, Chem, Maths & Reasoning Formulas',
        'hindi': 'रेलवे परीक्षा अंतिम रिवीजन — संपूर्ण सूत्र पुस्तिका',
        'badge': 'NCERT + PYQ TRICKS',
    },
    'maths': {
        'slug': 'RailwayPrep_Top40_Maths_Solved_PYQs.pdf',
        'title': 'Top 40 High-Frequency Railway Maths PYQs (Solved)',
        'hindi': 'रेलवे गणित — सर्वाधिक पूछे गए 40 हल प्रश्न (Bilingual)',
        'badge': 'MATHS TOP 40 PYQ',
    },
    'science100': {
        'slug': 'RailwayPrep_Top60_Science_PYQs_Bilingual.pdf',
        'title': 'Top 60 NCERT General Science PYQs (Physics + Chem + Bio)',
        'hindi': 'सामान्य विज्ञान — रेलवे के 60 महत्वपूर्ण प्रश्न व उत्तर',
        'badge': 'GENERAL SCIENCE',
    },
    'gk100': {
        'slug': 'RailwayPrep_Top60_GK_Polity_History_PYQs.pdf',
        'title': 'Top 60 Static GK, Polity, Geography & Current Affairs PYQs',
        'hindi': 'सामान्य ज्ञान व समसामयिकी — 60 चुनिंदा प्रश्न (Bilingual)',
        'badge': 'STATIC GK & CA',
    },
}

_FONT_CACHE = {}
_TOFU_CACHE = {}
_CHAR_OK_CACHE = {}


def _load_font_candidate(paths, size, bold=False, is_deva=False):
    for p in paths:
        if not os.path.exists(p):
            continue
        key = (p, size, bold, is_deva)
        if key in _FONT_CACHE:
            return _FONT_CACHE[key]
        try:
            kwargs = {'layout_engine': ImageFont.Layout.RAQM} if (is_deva and HAS_RAQM) else {}
            font = ImageFont.truetype(p, size, **kwargs)
            if p.endswith('-VF.ttf') and hasattr(font, 'set_variation_by_name'):
                try:
                    font.set_variation_by_name('Bold' if bold else 'Regular')
                except Exception:
                    pass
            _FONT_CACHE[key] = font
            _TOFU_CACHE[id(font)] = bytes(font.getmask('\uffff'))
            return font
        except Exception:
            continue
    return ImageFont.load_default()


def _supports_char(font, ch):
    if ch in (' ', '\t', '\n'):
        return True
    fid = id(font)
    ckey = (fid, ch)
    if ckey in _CHAR_OK_CACHE:
        return _CHAR_OK_CACHE[ckey]
    tofu = _TOFU_CACHE.get(fid)
    if tofu is None:
        return True
    try:
        ok = bytes(font.getmask(ch)) != tofu
    except Exception:
        ok = False
    _CHAR_OK_CACHE[ckey] = ok
    return ok


def clean_render_text(text):
    if not text:
        return ''
    s = html.unescape(str(text))
    # Strip tags if any accidentally leaked
    s = re.sub(r'<[^>]+>', ' ', s)
    # Replace arrows/emoji/combining marks that produce tofu boxes in PDF/PNG
    replacements = {
        '→': '->',
        '←': '<-',
        '↔': '<->',
        '⇒': '=>',
        '≥': '>=',
        '≤': '<=',
        '≠': '!=',
        '—': '-',
        '–': '-',
        '•': '*',
        '\u00a0': ' ',
        '\u200b': '',
        '\ufe0f': '',
    }
    for k, v in replacements.items():
        s = s.replace(k, v)
    # Remove astral-plane emojis (U+10000+) cleanly so vectors handle icons
    s = ''.join(ch for ch in s if ord(ch) < 0x10000)
    s = re.sub(r'[ \t]+', ' ', s)
    return s.strip()


def _is_deva_char(ch):
    code = ord(ch)
    return (0x0900 <= code <= 0x097F) or code in (0x200C, 0x200D)


def _font_chain(size, bold=False):
    latin = _load_font_candidate(LATIN_BOLD_PATHS if bold else LATIN_REG_PATHS, size, bold=bold, is_deva=False)
    deva = _load_font_candidate(DEVA_BOLD_PATHS if bold else DEVA_REG_PATHS, size, bold=bold, is_deva=True)
    sym = _load_font_candidate(SYMBOL_PATHS, size, bold=False, is_deva=False)
    return latin, deva, sym


def _segment_runs(text, size, bold=False):
    latin, deva, sym = _font_chain(size, bold=bold)
    cleaned = clean_render_text(text)
    if not cleaned:
        return []
    runs = []
    cur_font = None
    buf = []
    for ch in cleaned:
        if _is_deva_char(ch) and _supports_char(deva, ch):
            target = deva
        elif _supports_char(latin, ch):
            target = latin
        elif _supports_char(sym, ch):
            target = sym
        elif _supports_char(deva, ch):
            target = deva
        else:
            continue
        if cur_font is None or cur_font is target:
            cur_font = target
            buf.append(ch)
        else:
            runs.append((''.join(buf), cur_font))
            cur_font = target
            buf = [ch]
    if buf:
        runs.append((''.join(buf), cur_font))
    return runs


def measure_mixed_text(draw, text, size=24, bold=False):
    total_w = 0.0
    max_h = size * 1.15
    for seg, font in _segment_runs(text, size, bold=bold):
        try:
            total_w += draw.textlength(seg, font=font)
        except Exception:
            bbox = font.getbbox(seg)
            total_w += (bbox[2] - bbox[0]) if bbox else len(seg) * size * 0.5
    return total_w, max_h


def draw_mixed_text(draw, xy, text, size=24, bold=False, fill='#FFFFFF', align='left'):
    x, y = xy
    runs = _segment_runs(text, size, bold=bold)
    if not runs:
        return 0.0
    total_w = sum(
        draw.textlength(seg, font=font) if hasattr(draw, 'textlength') else (font.getbbox(seg)[2] - font.getbbox(seg)[0])
        for seg, font in runs
    )
    if align == 'center':
        x = x - total_w / 2.0
    elif align == 'right':
        x = x - total_w

    cur_x = x
    for seg, font in runs:
        draw.text((cur_x, y), seg, font=font, fill=fill)
        try:
            cur_x += draw.textlength(seg, font=font)
        except Exception:
            bbox = font.getbbox(seg)
            cur_x += (bbox[2] - bbox[0]) if bbox else len(seg) * size * 0.5
    return total_w


def wrap_mixed_lines(draw, text, max_width, size=24, bold=False, max_lines=None):
    cleaned = clean_render_text(text)
    if not cleaned:
        return []
    paragraphs = cleaned.splitlines()
    lines = []
    for para in paragraphs:
        words = para.strip().split()
        if not words:
            if lines and lines[-1] != '':
                lines.append('')
            continue
        cur = words[0]
        for w in words[1:]:
            candidate = f'{cur} {w}'
            cw, _ = measure_mixed_text(draw, candidate, size=size, bold=bold)
            if cw <= max_width:
                cur = candidate
            else:
                lines.append(cur)
                cur = w
        lines.append(cur)
        if max_lines and len(lines) >= max_lines:
            break
    if max_lines and len(lines) > max_lines:
        lines = lines[:max_lines]
        if len(lines[-1]) > 4:
            lines[-1] = lines[-1][:-3].rstrip() + '...'
    return lines


def _draw_footer_band(draw, width, height, handle_left='@RRB_Alerts_Official', handle_right='railwayprep.com'):
    second = '@RRB_Alerts_Official' if handle_left == '@RailwayPrep_Official' else '@RailwayPrep_Official'
    draw.rectangle([0, height - 108, width, height], fill='#0F172A')
    draw.rectangle([0, height - 108, width, height - 104], fill='#F59E0B')
    draw_mixed_text(draw, (56, height - 80), f'Telegram: {handle_left}  |  {second}', size=24, bold=True, fill='#F8FAFC')
    draw_mixed_text(draw, (56, height - 44), 'Free Official CBT Mocks • 14,383+ Solved Bilingual PYQs • Category Cutoff', size=19, bold=False, fill='#94A3B8')
    draw.rounded_rectangle([width - 316, height - 86, width - 48, height - 22], radius=14, fill='#1E293B', outline='#38BDF8', width=2)
    draw_mixed_text(draw, (width - 182, height - 68), handle_right.upper(), size=21, bold=True, fill='#38BDF8', align='center')


# ---------------------------------------------------------------------------
# 1. BREAKING NEWS CARD (1080x1350 Portrait)
# ---------------------------------------------------------------------------

def _classify_news_tag(headline):
    h = headline.lower()
    if any(k in h for k in ('admit card', 'hall ticket', 'e-call')):
        return 'ADMIT CARD / CALL LETTER', '#DC2626'
    if any(k in h for k in ('city slip', 'exam city', 'intimation')):
        return 'CITY INTIMATION SLIP', '#EA580C'
    if any(k in h for k in ('answer key', 'objection', 'response sheet')):
        return 'ANSWER KEY / OBJECTION', '#0D9488'
    if any(k in h for k in ('result', 'scorecard', 'cut off', 'cutoff', 'merit')):
        return 'RESULT & CUTOFF', '#7C3AED'
    if any(k in h for k in ('exam date', 'schedule', 'calendar', 'postponed')):
        return 'EXAM SCHEDULE', '#2563EB'
    if any(k in h for k in ('vacancy', 'notification', 'recruitment', 'cen', 'apply', 'form')):
        return 'NEW RECRUITMENT / CEN', '#B91C1C'
    return 'BREAKING RAILWAY UPDATE', '#E11D48'


def render_breaking_news_card(item, out_png_path):
    W, H = 1080, 1350
    img = Image.new('RGB', (W, H), '#0B1220')
    draw = ImageDraw.Draw(img)

    # Subtle geometric glow strips
    draw.rectangle([0, 0, W, 195], fill='#7F1D1D')
    draw.rectangle([0, 190, W, 200], fill='#F59E0B')

    tag_text, tag_color = _classify_news_tag(item.get('headline', ''))
    cen = item.get('cen', '')
    source = item.get('source', 'Indian Railways / Official Update')
    pub = item.get('published') or datetime.now(IST).strftime('%d %b %Y')

    # Top Alert Bar
    draw.rounded_rectangle([54, 42, 470, 96], radius=12, fill='#F59E0B')
    draw_mixed_text(draw, (262, 54), 'RAILWAYPREP FLASH ALERT', size=24, bold=True, fill='#0F172A', align='center')

    if cen:
        draw.rounded_rectangle([W - 290, 42, W - 54, 96], radius=12, fill='#0F172A', outline='#FDE68A', width=2)
        draw_mixed_text(draw, (W - 172, 54), f'CEN {cen}', size=24, bold=True, fill='#FDE68A', align='center')

    draw_mixed_text(draw, (56, 122), f'RRB / RAILWAY RECRUITMENT NEWS BULLETIN  *  {pub}', size=24, bold=True, fill='#FEF2F2')

    # Crisp White Newspaper-Cutout Card
    card_top, card_bot = 236, H - 150
    draw.rounded_rectangle([54, card_top + 10, W - 44, card_bot + 10], radius=28, fill='#050914')
    draw.rounded_rectangle([48, card_top, W - 48, card_bot], radius=28, fill='#FFFFFF', outline='#CBD5E1', width=2)

    # Category pill inside white card
    draw.rounded_rectangle([88, card_top + 38, 520, card_top + 92], radius=12, fill=tag_color)
    draw_mixed_text(draw, (304, card_top + 50), tag_text, size=23, bold=True, fill='#FFFFFF', align='center')

    # Verified badge
    draw.rounded_rectangle([W - 350, card_top + 38, W - 88, card_top + 92], radius=12, fill='#ECFDF5', outline='#10B981', width=2)
    draw_mixed_text(draw, (W - 219, card_top + 51), 'VERIFIED BULLETIN', size=21, bold=True, fill='#065F46', align='center')

    # Divider line
    draw.line([(88, card_top + 114), (W - 88, card_top + 114)], fill='#E2E8F0', width=3)

    # Headline
    headline = clean_render_text(item.get('headline', 'Latest Railway Recruitment Update'))
    h_lines = wrap_mixed_lines(draw, headline, W - 180, size=46, bold=True, max_lines=5)
    y = card_top + 144
    for ln in h_lines:
        draw_mixed_text(draw, (88, y), ln, size=46, bold=True, fill='#0F172A')
        y += 62

    y += 18
    # Callout Hindi / Summary Strip
    draw.rounded_rectangle([88, y, W - 88, y + 250], radius=18, fill='#F8FAFC', outline='#CBD5E1', width=2)
    draw.rectangle([88, y, 102, y + 250], fill='#0284C7')
    draw_mixed_text(draw, (124, y + 22), 'मुख्य बिंदु / KEY HIGHLIGHTS:', size=24, bold=True, fill='#0369A1')

    pts = [
        f'स्रोत / Source: {source}',
        f'दिनांक / Date: {pub}' + (f'  |  CEN {cen}' if cen else ''),
        'केवल ऑफ़िशियल RRB पोर्टल लिंक से ही जांच करें।',
    ]
    py = y + 68
    for pt in pts:
        for pl in wrap_mixed_lines(draw, f'* {pt}', W - 240, size=24, bold=False, max_lines=2):
            draw_mixed_text(draw, (124, py), pl, size=24, bold=False, fill='#1E293B')
            py += 34
        py += 10

    # Action Strip inside card bottom
    act_y = card_bot - 148
    draw.rounded_rectangle([88, act_y, W - 88, act_y + 108], radius=16, fill='#EFF6FF', outline='#93C5FD', width=2)
    draw_mixed_text(draw, (118, act_y + 20), 'अभ्यर्थियों के लिए अगला कदम (NEXT STEP):', size=23, bold=True, fill='#1D4ED8')
    draw_mixed_text(
        draw,
        (118, act_y + 58),
        'सभी 21 RRB ज़ोन के ताज़ा नोटिस व Free CBT Mock नीचे दिए बटन से खोलें।',
        size=22,
        bold=False,
        fill='#1E3A8A',
    )

    _draw_footer_band(draw, W, H, handle_left='@RRB_Alerts_Official', handle_right='railwayprep.com')
    Path(out_png_path).parent.mkdir(parents=True, exist_ok=True)
    img.save(out_png_path, format='PNG', optimize=True)
    return str(out_png_path)


# ---------------------------------------------------------------------------
# 2. MONDAY ALL-INDIA LIVE MOCK HALL OF FAME POSTER (1080x1350)
# ---------------------------------------------------------------------------

def render_toppers_poster(leaderboard_data, week_label, shift_title, out_png_path):
    W, H = 1080, 1350
    img = Image.new('RGB', (W, H), '#090D1A')
    draw = ImageDraw.Draw(img)

    # Gold Champion Header
    draw.rectangle([0, 0, W, 240], fill='#172554')
    draw.rectangle([0, 236, W, 244], fill='#F59E0B')

    # Vector Trophy Badge (top-right)
    tx, ty = W - 118, 92
    draw.ellipse([tx - 48, ty - 48, tx + 48, ty + 48], fill='#F59E0B', outline='#FEF3C7', width=3)
    draw.polygon([(tx - 22, ty - 20), (tx + 22, ty - 20), (tx + 14, ty + 6), (tx - 14, ty + 6)], fill='#78350F')
    draw.rectangle([tx - 5, ty + 6, tx + 5, ty + 20], fill='#78350F')
    draw.rectangle([tx - 16, ty + 20, tx + 16, ty + 27], fill='#78350F')

    badge_txt = f'WEEKLY HALL OF FAME * {week_label}'
    bw, _ = measure_mixed_text(draw, badge_txt, size=21, bold=True)
    badge_right = int(54 + max(420, bw + 56))
    draw.rounded_rectangle([54, 34, badge_right, 82], radius=10, fill='#F59E0B')
    draw_mixed_text(draw, ((54 + badge_right) // 2, 44), badge_txt, size=21, bold=True, fill='#0F172A', align='center')

    draw_mixed_text(draw, (54, 100), 'ALL-INDIA LIVE MEGA TEST', size=44, bold=True, fill='#FFFFFF')
    shift_clean = clean_render_text(shift_title or 'Official RRB Full-Length CBT Shift')
    for idx, sl in enumerate(wrap_mixed_lines(draw, shift_clean, W - 240, size=24, bold=False, max_lines=2)):
        draw_mixed_text(draw, (54, 160 + idx * 32), sl, size=24, bold=False, fill='#BFDBFE')

    lb = leaderboard_data or {}
    total_p = int(lb.get('total_participants') or 0)
    avg_s = lb.get('avg_score')
    top_s = lb.get('top_score')
    toppers = list(lb.get('toppers') or [])

    # Metrics Bar
    draw.rounded_rectangle([54, 270, W - 54, 366], radius=18, fill='#111827', outline='#334155', width=2)
    stats = [
        ('TOTAL ASPIRANTS', str(total_p) if total_p else 'OPEN PODIUM', '#38BDF8'),
        ('AVG SCORE', f'{avg_s:.1f}' if isinstance(avg_s, (int, float)) else '--', '#FDE68A'),
        ('HIGHEST SCORE', f'{top_s:.2f}' if isinstance(top_s, (int, float)) else '--', '#34D399'),
    ]
    col_w = (W - 108) // 3
    for i, (lbl, val, clr) in enumerate(stats):
        cx = 54 + i * col_w + col_w // 2
        if i > 0:
            draw.line([(54 + i * col_w, 286), (54 + i * col_w, 350)], fill='#334155', width=2)
        draw_mixed_text(draw, (cx, 284), lbl, size=18, bold=True, fill='#94A3B8', align='center')
        draw_mixed_text(draw, (cx, 314), val, size=32, bold=True, fill=clr, align='center')

    if len(toppers) >= 3:
        # Real Leaderboard Rows (Top 10 max)
        draw_mixed_text(draw, (54, 392), 'TOP RANKERS (TCS iON OFFICIAL SCORING +1 / -0.33)', size=22, bold=True, fill='#FBBF24')
        y = 434
        medal_styles = {
            1: ('#FEF3C7', '#F59E0B', '#78350F', 'AIR #1'),
            2: ('#F1F5F9', '#94A3B8', '#0F172A', 'AIR #2'),
            3: ('#FFEDD5', '#EA580C', '#7C2D12', 'AIR #3'),
        }
        for row in toppers[:8]:
            rank = int(row.get('rank') or 0)
            name = clean_render_text(row.get('display_name') or 'Railway Aspirant')[:24]
            sc = row.get('score', 0)
            tot = row.get('total_marks', 100)
            acc = row.get('accuracy', 0)
            bg, border, text_c, rbadge = medal_styles.get(rank, ('#1E293B', '#334155', '#F8FAFC', f'#{rank}'))
            sub_c = '#334155' if rank <= 3 else '#94A3B8'

            draw.rounded_rectangle([54, y, W - 54, y + 76], radius=14, fill=bg, outline=border, width=2)
            draw_mixed_text(draw, (82, y + 22), rbadge, size=26, bold=True, fill=text_c)
            draw_mixed_text(draw, (215, y + 22), name, size=26, bold=True, fill=text_c)
            draw_mixed_text(draw, (W - 295, y + 22), f'{sc}/{tot}', size=25, bold=True, fill=text_c)
            draw_mixed_text(draw, (W - 84, y + 24), f'{acc}% Acc', size=21, bold=False, fill=sub_c, align='right')
            y += 88
    else:
        # Podium Open Card (<3 live entries yet -> strong invitation visual)
        draw.rounded_rectangle([54, 396, W - 54, 1030], radius=24, fill='#111827', outline='#F59E0B', width=2)
        draw_mixed_text(draw, (W // 2, 434), 'PODIUM IS OPEN - CLAIM AIR #1 THIS WEEK!', size=30, bold=True, fill='#FBBF24', align='center')
        draw_mixed_text(draw, (W // 2, 480), 'इस सप्ताह के All-India Live Mega Mock में अपना स्कोर दर्ज करें', size=24, bold=False, fill='#CBD5E1', align='center')

        # Three Visual Podiums
        podiums = [
            (220, 620, 170, 260, '#94A3B8', '#2', 'SILVER MEDAL'),
            (W // 2, 560, 190, 320, '#F59E0B', '#1', 'GOLD CHAMPION'),
            (W - 220, 650, 170, 230, '#D97706', '#3', 'BRONZE MEDAL'),
        ]
        for cx, top_y, pw, ph, pcol, rl, plbl in podiums:
            draw.rounded_rectangle([cx - pw // 2, top_y, cx + pw // 2, top_y + ph], radius=16, fill='#1E293B', outline=pcol, width=3)
            draw.ellipse([cx - 38, top_y - 38, cx + 38, top_y + 38], fill=pcol)
            draw_mixed_text(draw, (cx, top_y - 16), rl, size=34, bold=True, fill='#0F172A', align='center')
            draw_mixed_text(draw, (cx, top_y + 56), plbl, size=19, bold=True, fill='#F8FAFC', align='center')
            draw_mixed_text(draw, (cx, top_y + 92), 'YOU ?', size=34, bold=True, fill=pcol, align='center')

        # Existing 1-2 early participants if present
        if toppers:
            ey = 918
            for row in toppers[:2]:
                rname = clean_render_text(row.get('display_name') or 'Aspirant')
                rsc = f"{row.get('score', 0)}/{row.get('total_marks', 100)}"
                draw_mixed_text(draw, (W // 2, ey), f"Early Qualifier #{row.get('rank', 1)}: {rname} ({rsc})", size=23, bold=True, fill='#34D399', align='center')
                ey += 36
        else:
            draw_mixed_text(draw, (W // 2, 932), 'Free Bilingual TCS iON Mock  *  Live Rank & Cutoff Meter', size=25, bold=True, fill='#38BDF8', align='center')

    # Bottom Invite CTA Strip
    draw.rounded_rectangle([54, H - 222, W - 54, H - 134], radius=16, fill='#1E293B', outline='#38BDF8', width=2)
    draw_mixed_text(draw, (W // 2, H - 204), 'अगले रविवार का All-India Mega Test अभी देने के लिए RailwayPrep.com खोलें', size=24, bold=True, fill='#F8FAFC', align='center')
    draw_mixed_text(draw, (W // 2, H - 168), 'Top Rankers का नाम हर सोमवार @RailwayPrep_Official पर प्रकाशित होगा!', size=21, bold=False, fill='#93C5FD', align='center')

    _draw_footer_band(draw, W, H, handle_left='@RailwayPrep_Official', handle_right='railwayprep.com')
    Path(out_png_path).parent.mkdir(parents=True, exist_ok=True)
    img.save(out_png_path, format='PNG', optimize=True)
    return str(out_png_path)


# ---------------------------------------------------------------------------
# 3. BRANDED LEAD MAGNET REVISION PDFs (Pure Pillow A4 @ 150 DPI -> PDF)
# ---------------------------------------------------------------------------

def parse_cheatsheets_sections():
    if not CHEATSHEETS_FILE.exists():
        return []
    raw = CHEATSHEETS_FILE.read_text(encoding='utf-8')
    sections = []
    # Match each category block: physics / chemistry / maths / reasoning
    cat_matches = list(re.finditer(r'\b(physics|chemistry|maths|reasoning)\s*:\s*\[', raw))
    for i, m in enumerate(cat_matches):
        cat_name = m.group(1).upper()
        start = m.end()
        end = cat_matches[i + 1].start() if i + 1 < len(cat_matches) else len(raw)
        chunk = raw[start:end]
        # Extract individual topic blocks supporting escaped quotes (\')
        q_str = r"((?:\\.|[^'\\])*)"
        topic_pat = re.compile(
            rf"topic:\s*'{q_str}'.*?category:\s*'{q_str}'.*?formulas:\s*\[(.*?)\],\s*examTip:\s*'{q_str}'",
            re.S,
        )
        for tm in topic_pat.finditer(chunk):
            topic_t, subcat, fblock, tip = tm.groups()
            formulas = []
            for fm in re.finditer(rf"\{{\s*name:\s*'{q_str}',\s*formula:\s*'{q_str}',\s*desc:\s*'{q_str}'", fblock):
                formulas.append({
                    'name': fm.group(1).replace("\\'", "'"),
                    'formula': fm.group(2).replace("\\'", "'"),
                    'desc': fm.group(3).replace("\\'", "'"),
                })
            sections.append({
                'subject': cat_name,
                'topic': topic_t.replace("\\'", "'"),
                'category': subcat.replace("\\'", "'"),
                'formulas': formulas,
                'examTip': tip.replace("\\'", "'"),
            })
    return sections


def _new_a4_page(page_num, title, subtitle, badge):
    W, H = 1240, 1754  # A4 @ 150 DPI
    img = Image.new('RGB', (W, H), '#FFFFFF')
    draw = ImageDraw.Draw(img)

    # Header bar
    draw.rectangle([0, 0, W, 152], fill='#0F172A')
    draw.rectangle([0, 146, W, 154], fill='#F59E0B')
    draw.rounded_rectangle([48, 26, 296, 66], radius=8, fill='#F59E0B')
    draw_mixed_text(draw, (172, 34), badge, size=20, bold=True, fill='#0F172A', align='center')
    draw_mixed_text(draw, (W - 48, 34), f'Page {page_num}  |  RailwayPrep.com', size=20, bold=True, fill='#CBD5E1', align='right')
    draw_mixed_text(draw, (48, 76), clean_render_text(title), size=28, bold=True, fill='#FFFFFF')
    draw_mixed_text(draw, (48, 114), clean_render_text(subtitle), size=20, bold=False, fill='#93C5FD')

    # Bottom Watermark Band (present on every page for organic Telegram/WhatsApp forwards)
    draw.rectangle([0, H - 84, W, H], fill='#F8FAFC')
    draw.line([(0, H - 84), (W, H - 84)], fill='#CBD5E1', width=2)
    draw_mixed_text(
        draw,
        (48, H - 62),
        'Free Official Revision Pack: @RailwayPrep_Official  |  Live RRB Notice Alerts: @RRB_Alerts_Official',
        size=19,
        bold=True,
        fill='#1E293B',
    )
    draw_mixed_text(
        draw,
        (48, H - 34),
        'Practice 14,383+ Solved Railway PYQs & All-India Free CBT Mocks at https://railwayprep.com',
        size=17,
        bold=False,
        fill='#475569',
    )
    return img, draw


def _save_pdf_pages(pages, out_pdf_path):
    Path(out_pdf_path).parent.mkdir(parents=True, exist_ok=True)
    rgb_pages = [p.convert('RGB') for p in pages]
    rgb_pages[0].save(
        str(out_pdf_path),
        'PDF',
        resolution=150.0,
        save_all=True,
        append_images=rgb_pages[1:],
    )
    return str(out_pdf_path)


def _select_pack_pyqs(section_names, limit=50):
    import daily_pyq_poll
    all_qs = list(daily_pyq_poll.iter_all_questions())
    pool = []
    seen_q = set()
    for q in all_qs:
        sec = q.get('section') or ''
        if sec not in section_names:
            continue
        qtext = clean_render_text(q.get('q_hi') or q.get('q_en') or '')
        if not qtext or len(qtext) < 12 or len(qtext) > 220 or qtext in seen_q:
            continue
        opts = q.get('opts_hi') if len(q.get('opts_hi') or []) == 4 else (q.get('opts_en') or [])
        if len(opts) != 4:
            continue
        seen_q.add(qtext)
        pool.append(q)

    # Spread picks deterministically across all shifts/files so user gets max variety
    step = max(1, len(pool) // max(1, limit))
    picked = pool[::step][:limit]
    return picked


def _build_formula_pdf(out_pdf_path):
    meta = PACK_META['formula']
    sections = parse_cheatsheets_sections()
    pages = []
    page_num = 1
    img, draw = _new_a4_page(page_num, meta['title'], meta['hindi'], meta['badge'])
    y = 182
    W, H = img.size
    bottom_limit = H - 110

    for sec in sections:
        est_height = 76 + len(sec['formulas']) * 82 + (68 if sec['examTip'] else 0)
        if y > 220 and y + min(est_height, 260) > bottom_limit:
            pages.append(img)
            page_num += 1
            img, draw = _new_a4_page(page_num, meta['title'], meta['hindi'], meta['badge'])
            y = 182

        # Section Title Strip
        draw.rounded_rectangle([48, y, W - 48, y + 54], radius=10, fill='#EFF6FF', outline='#93C5FD', width=2)
        draw_mixed_text(draw, (68, y + 13), f"[{sec['subject']}] {sec['topic']}", size=23, bold=True, fill='#1E3A8A')
        y += 68

        for f in sec['formulas']:
            formula_line = f"{f['formula']}   ({f['desc']})" if f['desc'] else f['formula']
            f_lines = wrap_mixed_lines(draw, formula_line, W - 150, size=19, bold=False, max_lines=2) or [formula_line]
            box_h = 44 + len(f_lines) * 24
            row_h = box_h + 10
            if y + row_h > bottom_limit:
                pages.append(img)
                page_num += 1
                img, draw = _new_a4_page(page_num, meta['title'], meta['hindi'], meta['badge'])
                y = 182

            draw.rounded_rectangle([54, y, W - 54, y + box_h], radius=8, fill='#F8FAFC', outline='#E2E8F0', width=1)
            draw_mixed_text(draw, (70, y + 8), f"* {f['name']}", size=20, bold=True, fill='#0F172A')
            for li, fl in enumerate(f_lines):
                draw_mixed_text(draw, (86, y + 36 + li * 24), fl, size=19, bold=False, fill='#B91C1C')
            y += row_h

        if sec['examTip']:
            if y + 64 > bottom_limit:
                pages.append(img)
                page_num += 1
                img, draw = _new_a4_page(page_num, meta['title'], meta['hindi'], meta['badge'])
                y = 182
            draw.rounded_rectangle([54, y, W - 54, y + 58], radius=8, fill='#FEFCE8', outline='#FDE047', width=2)
            tip_lines = wrap_mixed_lines(draw, f"Exam Tip: {sec['examTip']}", W - 140, size=18, bold=False, max_lines=2)
            for idx, tl in enumerate(tip_lines):
                draw_mixed_text(draw, (70, y + 8 + idx * 23), tl, size=18, bold=(idx == 0), fill='#713F12')
            y += 74
        else:
            y += 14

    pages.append(img)
    return _save_pdf_pages(pages, out_pdf_path)


def _build_pyq_pdf(pack_key, out_pdf_path):
    meta = PACK_META[pack_key]
    if pack_key == 'maths':
        picked = _select_pack_pyqs({'Mathematics'}, limit=40)
    elif pack_key == 'science100':
        picked = _select_pack_pyqs({'General Science'}, limit=60)
    else:
        picked = _select_pack_pyqs({'General Awareness', 'General Awareness & Current Affairs'}, limit=60)

    pages = []
    page_num = 1
    img, draw = _new_a4_page(page_num, meta['title'], meta['hindi'], meta['badge'])
    y = 182
    W, H = img.size
    bottom_limit = H - 108

    for idx, q in enumerate(picked, 1):
        qtext = clean_render_text(q.get('q_hi') or q.get('q_en') or '')
        opts = q.get('opts_hi') if len(q.get('opts_hi') or []) == 4 else (q.get('opts_en') or [])
        cidx = int(q.get('correct_hi', 0) if len(q.get('opts_hi') or []) == 4 else q.get('correct_en', 0))
        sol = q.get('solution') or {}
        key_c = clean_render_text(sol.get('keyConcept') or sol.get('hi') or sol.get('en') or '')
        if len(key_c) > 135:
            key_c = key_c[:132].rstrip() + '...'

        q_lines = wrap_mixed_lines(draw, f'Q{idx}. {qtext}', W - 132, size=21, bold=True, max_lines=3)
        card_h = 34 + len(q_lines) * 28 + 64 + (32 if key_c else 10)
        if y > 220 and y + card_h > bottom_limit:
            pages.append(img)
            page_num += 1
            img, draw = _new_a4_page(page_num, meta['title'], meta['hindi'], meta['badge'])
            y = 182

        draw.rounded_rectangle([48, y, W - 48, y + card_h], radius=12, fill='#F8FAFC', outline='#CBD5E1', width=1)
        cy = y + 14
        for ql in q_lines:
            draw_mixed_text(draw, (68, cy), ql, size=21, bold=True, fill='#0F172A')
            cy += 28

        # 2x2 Options grid cleanly truncated
        cy += 6
        col_mid = W // 2 + 12
        for oi, opt_val in enumerate(opts):
            lbl = chr(65 + oi)
            ox = 68 if oi % 2 == 0 else col_mid
            oy = cy + (oi // 2) * 26
            is_ans = (oi == cidx)
            clr = '#047857' if is_ans else '#334155'
            opt_txt = clean_render_text(opt_val)
            if len(opt_txt) > 38:
                opt_txt = opt_txt[:35].rstrip() + '...'
            mark = '[Ans] ' if is_ans else ''
            draw_mixed_text(draw, (ox, oy), f'({lbl}) {mark}{opt_txt}', size=18, bold=is_ans, fill=clr)

        cy += 58
        if key_c:
            draw_mixed_text(draw, (68, cy), f'Sol ({chr(65 + cidx)}): {key_c}', size=17, bold=False, fill='#1D4ED8')

        y += card_h + 14

    pages.append(img)
    return _save_pdf_pages(pages, out_pdf_path)


def build_lead_magnet_pdf(pack_key, out_pdf_path):
    key = (pack_key or 'formula').strip().lower()
    if key not in PACK_META:
        key = 'formula'
    if key == 'formula':
        return _build_formula_pdf(out_pdf_path)
    return _build_pyq_pdf(key, out_pdf_path)
