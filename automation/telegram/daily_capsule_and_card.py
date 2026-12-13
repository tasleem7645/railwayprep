"""Daily Morning GK/Science Capsules, Branded Formula Image Cards, and Sunday Mega Challenges."""

import argparse
import html
import tempfile
from pathlib import Path

from tg_client import (
    CHANNEL_ID,
    NOTICE_CHANNEL_ID,
    REPO_ROOT,
    SITE_URL,
    STUDY_CHANNEL_ID,
    load_state,
    save_state,
    send_message,
    send_photo,
)
from ai_helper import generate_capsule_mnemonic

CHECKIN_PROMPTS = [
    {
        'target': 'notice',
        'text': (
            "📌 <b>RRB अभ्यर्थियों से एक छोटा-सा सवाल:</b>\n\n"
            "आप मुख्य रूप से किस रेलवे भर्ती (<b>NTPC / ALP / Group D / Technician</b>) की तैयारी कर रहे हैं और आपका <b>RRB Zone</b> कौन-सा है?\n\n"
            "👇 <i>नीचे कमेंट में लिखें — उसी परीक्षा के कटऑफ़, नोटिस व फ्री म टेस्ट की जानकारी प्राथमिकता से शेयर करेंगे!</i>\n"
            "📲 @RRB_Alerts_Official"
        ),
    },
    {
        'target': 'study',
        'text': (
            "🎯 <b>ईमानदारी से बताइए — Railway CBT में आपका सबसे कमजोर विषय कौन-सा है?</b>\n\n"
            "🔹 Maths (गिनती/स्पीड)\n"
            "🔹 Reasoning (तर्कशक्ति)\n"
            "🔹 General Science (NCERT)\n"
            "🔹 Static GK / Current Affairs\n\n"
            "👇 <i>नीचे कमेंट में विषय लिखें — कल का स्पेशल PYQ और फ़ॉर्मूला कार्ड उसी पर आएगा!</i>\n"
            "📚 @RailwayPrep_Official"
        ),
    },
    {
        'target': 'notice',
        'text': (
            "🔔 <b>RRB फॉर्म व परीक्षा अपडेट चेक-इन:</b>\n\n"
            "क्या आपने हाल ही में जारी <b>CEN Application Status / Exam Date नोटिस</b> चेक कर लिया?\n"
            "कोई दिक्कत आ रही हो या ज़ोन/कटऑफ़ से जुड़ा सवाल हो तो 👇 <b>नीचे कमेंट में पूछें!</b>\n\n"
            "🚨 @RRB_Alerts_Official • 📚 @RailwayPrep_Official"
        ),
    },
    {
        'target': 'study',
        'text': (
            "⏱ <b>स्पीड टेस्ट रिवीजन चेक:</b>\n\n"
            "अभी आपके CBT Mock Test में औसत कितने अंक आ रहे हैं? और 90 मिनट में कितने सवाल हल हो पा रहे हैं?\n\n"
            "🔗 <a href=\"https://railwayprep.com/mock-tests?utm_source=tg_checkin&utm_medium=telegram\">फ्री Shift-1 CBT Mock टेस्ट यहाँ से दें</a>\n"
            "👇 <i>अपना स्कोर व लक्ष्य नीचे कमेंट में साझा करें!</i> • 📚 @RailwayPrep_Official"
        ),
    },
]

CAPSULES = [
    {
        'title': '⚡ Physics SI Units & Measuring Instruments (Most Asked in RRB ALP/Group D)',
        'points': [
            '<b>Resistance (प्रतिरोध):</b> Ohm (Ω) | <b>Resistivity:</b> Ohm-metre (Ω·m)',
            '<b>Electric Power (शक्ति):</b> Watt (J/s) | <b>Commercial Energy:</b> kWh (1 Unit = 3.6×10⁶ J)',
            '<b>Luminous Intensity:</b> Candela (cd) | <b>Magnetic Flux:</b> Weber (Wb)',
            '<b>Ammeter:</b> Current (Series me) | <b>Voltmeter:</b> Voltage (Parallel me)',
            '<b>Hydrometer:</b> Relative Density | <b>Hygrometer:</b> Atmospheric Humidity',
        ],
    },
    {
        'title': '🧪 Important Chemical Formulas & Common Names',
        'points': [
            '<b>Baking Soda:</b> NaHCO₃ (Sodium Bicarbonate — antacid & fire extinguisher)',
            '<b>Washing Soda:</b> Na₂CO₃·10H₂O (Sodium Carbonate Decahydrate)',
            '<b>Bleaching Powder:</b> CaOCl₂ (Calcium Oxychloride)',
            '<b>Plaster of Paris (POP):</b> CaSO₄·½H₂O | <b>Gypsum:</b> CaSO₄·2H₂O',
            '<b>Laughing Gas:</b> N₂O (Nitrous Oxide) | <b>Quicklime:</b> CaO',
        ],
    },
    {
        'title': '🚂 Indian Railway Static GK (Top Exam Facts)',
        'points': [
            '<b>Total Railway Zones:</b> 18+ (South Coast Railway HQ: Visakhapatnam)',
            '<b>First Train in India:</b> 16 April 1853, Mumbai (Bori Bunder) to Thane (34 km)',
            '<b>Longest Railway Platform:</b> Hubballi (SSS Hubballi Jn, Karnataka — 1,507 m)',
            '<b>National Rail Museum:</b> New Delhi | <b>Railway Staff College (NAIR):</b> Vadodara',
            '<b>Gauge Width:</b> Broad Gauge = 1.676 m | Meter Gauge = 1.000 m',
        ],
    },
    {
        'title': '🩺 Vitamins & Deficiency Diseases (Biology High-Yield)',
        'points': [
            '<b>Vitamin A (Retinol):</b> Night Blindness (रतौंधी) & Xerophthalmia',
            '<b>Vitamin B1 (Thiamine):</b> Beri-Beri | <b>B12 (Cobalamin):</b> Pernicious Anemia (Cobalt metal)',
            '<b>Vitamin C (Ascorbic Acid):</b> Scurvy (मसूड़ों से खून) — Water Soluble',
            '<b>Vitamin D (Calciferol):</b> Rickets (बच्चों में) & Osteomalacia (बड़ों में)',
            '<b>Vitamin K (Phylloquinone):</b> Blood Clotting failure (रक्त का थक्का न जमना)',
        ],
    },
    {
        'title': '📐 Mensuration & Train Speed Shortcuts (Math Revision)',
        'points': [
            '<b>km/h → m/s:</b> × (5/18) | <b>m/s → km/h:</b> × (18/5)',
            '<b>Same Direction Crossing:</b> Relative Speed = |S₁ - S₂|',
            '<b>Average Speed (Equal Distance):</b> 2·S₁·S₂ / (S₁ + S₂)',
            '<b>Cylinder Volume:</b> πr²h | <b>Cone Volume:</b> ⅓πr²h | <b>Sphere:</b> ⁴⁄₃πr³',
            '<b>Net % Change (a% & b%):</b> a + b + (a×b)/100',
        ],
    },
    {
        'title': '📜 Indian Constitution Articles Frequently Asked in RRB',
        'points': [
            '<b>Article 14–18:</b> Right to Equality | <b>Art 17:</b> Abolition of Untouchability',
            '<b>Article 21A:</b> Free & Compulsory Education (86th Amendment, 2002)',
            '<b>Article 32:</b> Constitutional Remedies (Heart & Soul of Constitution)',
            '<b>Article 51A:</b> Fundamental Duties (Added by 42nd Amendment, Swaran Singh Committee)',
            '<b>Article 110:</b> Money Bill (Speaker certifies) | <b>Art 324:</b> Election Commission',
        ],
    },
]

FORMULA_CARDS = [
    {
        'tag': 'PHYSICS FORMULA CARD',
        'title': "Ohm's Law, Resistance & Power",
        'lines': [
            '1. V = I x R   (Potential Difference = Current x Resistance)',
            '2. R = rho x (L / A)   (Stretch n times => R_new = n^2 x R)',
            '3. Series Req = R1 + R2 + R3  (Current I same)',
            '4. Parallel 1/Req = 1/R1 + 1/R2  (Voltage V same)',
            '5. Power P = V x I = I^2 x R = V^2 / R',
            '6. Heat H = I^2 x R x t  (Joules Law of Heating)',
            '7. 1 Unit (1 kWh) = 3.6 x 10^6 Joules',
        ],
        'footer': 'Practice 50+ Electricity PYQs Free -> railwayprep.com/pyq-explorer',
    },
    {
        'tag': 'MATHS FORMULA CARD',
        'title': 'Percentage, Profit-Loss & SI / CI',
        'lines': [
            '1. Profit% = (Profit / CP) x 100',
            '2. SP = MP x (100 - Discount%) / 100',
            '3. MP / CP = (100 + Profit%) / (100 - Discount%)',
            '4. Successive % = x + y + (xy / 100)',
            '5. SI = (P x R x T) / 100',
            '6. 2-Yr CI - SI Difference = P x (R / 100)^2',
            '7. 3-Yr CI - SI Diff = P x (R/100)^2 x (3 + R/100)',
        ],
        'footer': 'Attempt Pure Maths CBT Sectionals -> railwayprep.com/mock-tests',
    },
    {
        'tag': 'PHYSICS OPTICS CARD',
        'title': 'Mirrors, Lenses & Sign Convention',
        'lines': [
            '1. Mirror Formula:  1/f = 1/v + 1/u   (Magnification m = -v/u)',
            '2. Lens Formula:    1/f = 1/v - 1/u   (Magnification m = +v/u)',
            '3. Focal Length:    f = R / 2  (Concave f = -ve, Convex f = +ve)',
            '4. Lens Power (D):  P = 1 / f(in meters)  [Unit: Dioptre]',
            '5. Myopia (Near):   Concave Lens  | Hypermetropia: Convex Lens',
            '6. Snell Law:       n = sin(i) / sin(r) = c / v',
        ],
        'footer': 'Solve Light & Optics RRB ALP PYQs -> railwayprep.com/pyq-explorer',
    },
    {
        'tag': 'TRIGONOMETRY CARD',
        'title': 'Identities & Value Table Shortcut',
        'lines': [
            '1. sin^2(A) + cos^2(A) = 1',
            '2. sec^2(A) - tan^2(A) = 1   => (secA + tanA) = 1 / (secA - tanA)',
            '3. cosec^2(A) - cot^2(A) = 1 => (cosecA + cotA) = 1 / (cosecA - cotA)',
            '4. Max/Min of a*sinA + b*cosA = +/- sqrt(a^2 + b^2)',
            '5. If A + B = 90 deg: sinA = cosB, tanA*tanB = 1',
            '6. Height & Distance: 30-60-90 sides = 1 : sqrt(3) : 2',
        ],
        'footer': 'Trigonometry PYQ Quiz (10 Qs) -> railwayprep.com/pyq-explorer',
    },
]


def render_card_png(card, out_path):
    from PIL import Image, ImageDraw, ImageFont

    W, H = 1080, 1080
    img = Image.new('RGB', (W, H), '#070B18')
    draw = ImageDraw.Draw(img)

    # Outer accent border & card surface
    draw.rounded_rectangle([36, 36, W - 36, H - 36], radius=40, fill='#0D1426', outline='#14B8A6', width=4)
    draw.rounded_rectangle([72, 72, 460, 130], radius=18, fill='#0F766E')

    try:
        font_tag = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
        font_title = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 44)
        font_line = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', 28)
        font_foot = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 25)
    except Exception:
        font_tag = ImageFont.load_default()
        font_title = font_tag
        font_line = font_tag
        font_foot = font_tag

    draw.text((96, 86), card['tag'], fill='#FFFFFF', font=font_tag)
    draw.text((W - 360, 86), 'RailwayPrep PRO', fill='#FBBF24', font=font_tag)

    draw.text((76, 175), card['title'], fill='#FFFFFF', font=font_title)
    draw.line([76, 250, W - 76, 250], fill='#1E293B', width=3)

    y = 290
    for ln in card['lines']:
        draw.rounded_rectangle([72, y - 10, W - 72, y + 66], radius=16, fill='#111B33', outline='#1E293B', width=2)
        draw.text((96, y + 12), ln, fill='#E2E8F0', font=font_line)
        y += 96

    draw.rounded_rectangle([72, H - 148, W - 72, H - 72], radius=20, fill='#134E4A', outline='#2DD4BF', width=2)
    draw.text((96, H - 124), card['footer'], fill='#99F6E4', font=font_foot)
    img.save(out_path, format='PNG')


def post_capsule(state, dry_run=False):
    idx = state.get('capsule_index', 0) % len(CAPSULES)
    cap = CAPSULES[idx]
    ai_trick = None if dry_run else generate_capsule_mnemonic(cap['title'], cap['points'])
    ai_block = f"\n\n🧠 <b>AI Memory Trick:</b> {html.escape(ai_trick)}" if ai_trick else ''
    msg = (
        f"📚 <b>{cap['title']}</b>\n\n"
        + '\n'.join(f"🔹 {pt}" for pt in cap['points'])
        + ai_block
        + f"\n\n🎯 <a href=\"{SITE_URL}/?utm_source=tg_capsule#daily-quiz\">Daily Rapid Quiz खेलें</a> • "
        + f"📰 <a href=\"{SITE_URL}/current-affairs?utm_source=tg_capsule\">Current Affairs Digest</a> • "
        + f"📚 <a href=\"{SITE_URL}/free-pdfs?utm_source=tg_capsule\">Free Notes PDFs</a>\n"
        + "💬 <i>इनमें से किस पॉइंट पर प्रश्न हमेशा पूछे जाते हैं? नीचे कमेंट में अपना शॉर्ट नोट जोड़ें 👇</i>\n"
        + "🔖 <b>सेव व शेयर करें:</b> @RailwayPrep_Official"
    )
    if dry_run:
        print('DRY_RUN CAPSULE:', cap['title'])
        return
    send_message(STUDY_CHANNEL_ID, msg)
    state['capsule_index'] = (idx + 1) % len(CAPSULES)
    save_state(state)
    print('POSTED CAPSULE:', cap['title'])


def post_formula_card(state, dry_run=False):
    idx = state.get('card_index', 0) % len(FORMULA_CARDS)
    card = FORMULA_CARDS[idx]
    caption = (
        f"🧠 <b>{html.escape(card['title'])}</b> ({html.escape(card['tag'])})\n\n"
        f"🔍 <a href=\"{SITE_URL}/pyq-explorer?utm_source=tg_card&utm_medium=telegram\">इस टॉपिक के Official PYQs हल करें</a> • "
        f"🚀 <a href=\"{SITE_URL}/mock-tests?utm_source=tg_card&utm_medium=telegram\">Free CBT Mock</a>\n\n"
        f"💬 <i>किसी फ़ॉर्मूले या शॉर्ट-ट्रिक में संदेह हो तो नीचे कमेंट में पूछें 👇</i>\n"
        f"📚 @RailwayPrep_Official"
    )
    if dry_run:
        print('DRY_RUN CARD:', card['title'])
        return
    try:
        with tempfile.NamedTemporaryFile(suffix='.png') as tmp:
            render_card_png(card, tmp.name)
            send_photo(STUDY_CHANNEL_ID, tmp.name, caption=caption)
    except ImportError:
        text = (
            f"📌 <b>{html.escape(card['tag'])} — {html.escape(card['title'])}</b>\n\n"
            + '\n'.join(f"<code>{html.escape(l)}</code>" for l in card['lines'])
            + f"\n\n🌐 <a href=\"{SITE_URL}/pyq-explorer?utm_source=tg_card&utm_medium=telegram\">Practice PYQs</a> • 📚 @RailwayPrep_Official"
        )
        send_message(STUDY_CHANNEL_ID, text)
    state['card_index'] = (idx + 1) % len(FORMULA_CARDS)
    save_state(state)
    print('POSTED FORMULA CARD:', card['title'])


def post_checkin(state, dry_run=False):
    idx = state.get('checkin_index', 0) % len(CHECKIN_PROMPTS)
    item = CHECKIN_PROMPTS[idx]
    target = NOTICE_CHANNEL_ID if item['target'] == 'notice' else STUDY_CHANNEL_ID
    if dry_run:
        print('DRY_RUN CHECKIN ->', target, ':', item['text'][:90].replace('\n', ' '))
        return
    send_message(target, item['text'])
    state['checkin_index'] = (idx + 1) % len(CHECKIN_PROMPTS)
    save_state(state)
    print('POSTED CHECKIN ->', target)


def post_sunday_challenge(dry_run=False):
    msg = (
        "🏆 <b>रविवार ऑल-इंडिया RRB लाइव शिफ्ट चैलेंज!</b>\n\n"
        "आज Official TCS iON पैटर्न पर अपनी रैंक व तैयारी परखें:\n\n"
        "🔹 <b>Free Official Shift-1 CBT Mock</b> (+1 / -0.33 नेगेटिव मार्किंग)\n"
        "🔹 <b>Live Shift Leaderboard & Category Cutoff Meter (UR/OBC/SC/ST)</b>\n"
        "🔹 <b>Bilingual Solved Shift PDF डाउनलोड</b>\n\n"
        f"🔍 <a href=\"{SITE_URL}/pyq-explorer?utm_source=tg_sunday&utm_medium=telegram\">21,483+ PYQ Bank</a> • "
        f"🚨 <a href=\"https://t.me/RRB_Alerts_Official\">RRB Notice Alerts</a>\n\n"
        "💬 <i>टेस्ट देने के बाद अपना स्कोर व शिफ्ट रैंक नीचे कमेंट में जरूर शेयर करें 👇</i>\n"
        "📚 @RailwayPrep_Official"
    )
    markup = {
        'inline_keyboard': [
            [{'text': '🔥 अभी Sunday CBT Challenge शुरू करें', 'url': f'{SITE_URL}/mock-tests?utm_source=tg_sunday&utm_medium=telegram'}],
        ]
    }
    if dry_run:
        print('DRY_RUN SUNDAY CHALLENGE READY')
        return
    send_message(STUDY_CHANNEL_ID, msg, reply_markup=markup)
    print('POSTED SUNDAY CHALLENGE')


def post_rapid3(state, dry_run=False):
    """09:00 PM IST: 3-question rapid-fire streak (Maths + Science + GK) for comment engagement."""
    import random
    import daily_pyq_poll
    from tg_client import send_poll

    seen = set(state.get('posted_pyqs', []))
    all_qs = list(daily_pyq_poll.iter_all_questions())
    random.shuffle(all_qs)

    buckets = [
        ('📐 गणित (Maths)', {'Mathematics'}),
        ('🧪 सामान्य विज्ञान (Science)', {'General Science'}),
        ('🌍 सामान्य ज्ञान (Static GK / CA)', {'General Awareness', 'General Awareness & Current Affairs'}),
    ]

    picked = []
    used_uids = set()
    for label, allowed_sections in buckets:
        found = None
        # First pass: unseen compact native poll questions (no intro_html needed)
        for q in all_qs:
            if q.get('section') not in allowed_sections or q['uid'] in seen or q['uid'] in used_uids:
                continue
            payload = daily_pyq_poll.build_poll_payload(q)
            if payload and not payload.get('intro_html') and len(payload.get('poll_options') or []) == 4:
                found = (label, q, payload)
                break
        # Fallback if all native ones were exhausted
        if not found:
            for q in all_qs:
                if q.get('section') not in allowed_sections or q['uid'] in used_uids:
                    continue
                payload = daily_pyq_poll.build_poll_payload(q)
                if payload and len(payload.get('poll_options') or []) == 4:
                    found = (label, q, payload)
                    break
        if found:
            used_uids.add(found[1]['uid'])
            picked.append(found)

    if not picked:
        print('RAPID3: No eligible PYQs found.')
        return

    header_msg = (
        "⚡ <b>रात 9 बजे का SUPER-3 RAPID FIRE TEST (Maths + Science + GK)</b>\n\n"
        "🕒 तीनों ऑफ़िशियल रेलवे सवाल अभी हल करें और नीचे कमेंट में अपना स्कोर लिखें "
        "(<b>3/3</b>, <b>2/3</b>, या <b>1/3</b>) 👇\n\n"
        f"🌐 <a href=\"{SITE_URL}/mock-tests?utm_source=tg_rapid3&utm_medium=telegram\">1,075+ CBT Mocks</a> • "
        f"🔍 <a href=\"{SITE_URL}/pyq-explorer?utm_source=tg_rapid3&utm_medium=telegram\">21,483+ PYQ Bank</a>\n"
        "📚 @RailwayPrep_Official"
    )

    if dry_run:
        print('DRY_RUN RAPID3 count=', len(picked))
        for lbl, q, pl in picked:
            print('  ->', lbl, '|', q['uid'], '|', pl['poll_question'][:85].replace('\n', ' '))
        return

    send_message(STUDY_CHANNEL_ID, header_msg)
    for lbl, q, pl in picked:
        if pl.get('intro_html'):
            send_message(STUDY_CHANNEL_ID, pl['intro_html'], disable_notification=True)
            q_text = pl['poll_question'][:300]
        else:
            q_text = f"[{lbl}] {pl['poll_question']}"[:300]
        send_poll(
            STUDY_CHANNEL_ID,
            question=q_text,
            options=pl['poll_options'],
            correct_option_id=pl['correct_idx'],
            explanation=pl['explanation'],
            disable_notification=True,
        )
        state.setdefault('posted_pyqs', []).append(q['uid'])

    save_state(state)
    print('POSTED RAPID3 PYQs:', [q['uid'] for _, q, _ in picked])


def post_weekly_toppers(dry_run=False):
    """Monday 08:30 AM IST: Fetch Supabase Live Mega leaderboard & post Hall of Fame PNG."""
    import os
    import requests
    from datetime import datetime, timedelta, timezone
    from visual_studio import render_toppers_poster

    ist = timezone(timedelta(hours=5, minutes=30))
    now_ist = datetime.now(ist)
    prev_iso_y, prev_iso_w, _ = (now_ist - timedelta(days=7)).isocalendar()
    week_key = f"{prev_iso_y}_w{prev_iso_w:02d}"
    week_label = f"WEEK {prev_iso_w:02d} • {prev_iso_y}"
    test_id = f"live_mega_{week_key}"
    shift_title = "All-India RRB Live Mega Shift (TCS iON Official Pattern)"

    sb_url = os.environ.get('SUPABASE_URL', '').strip() or 'https://xzzupkexiztaustarwff.supabase.co'
    sb_key = (
        os.environ.get('SUPABASE_SERVICE_ROLE_KEY', '').strip()
        or os.environ.get('SUPABASE_ANON_KEY', '').strip()
        or 'sb_publishable_ZfuiNOVgwfPbafSTWO5yhg_mxuKZAdU'
    )

    lb_data = {}
    try:
        r = requests.post(
            f"{sb_url.rstrip('/')}/rest/v1/rpc/get_shift_leaderboard",
            json={'p_test_id': test_id},
            headers={'apikey': sb_key, 'Content-Type': 'application/json'},
            timeout=15,
        )
        if r.ok:
            lb_data = r.json() or {}
    except Exception as e:
        print('Toppers RPC fetch warn:', e)

    total_p = int(lb_data.get('total_participants') or 0)
    toppers = list(lb_data.get('toppers') or [])

    if dry_run:
        print(f"DRY_RUN TOPPERS test_id={test_id} total_participants={total_p} toppers_rows={len(toppers)}")
        return

    if len(toppers) >= 3:
        top_lines = '\n'.join(
            f"🏅 <b>#{row.get('rank')} {html.escape(str(row.get('display_name') or 'Aspirant'))}</b> — "
            f"{row.get('score')}/{row.get('total_marks')} ({row.get('accuracy')}% Acc)"
            for row in toppers[:3]
        )
        caption = (
            f"🏆 <b>ऑल-इंडिया लाइव मेगा टेस्ट — हॉल ऑफ़ फ़ेम ({html.escape(week_label)})</b>\n\n"
            f"{top_lines}\n\n"
            f"👥 कुल प्रतिभागी: <b>{total_p}</b> • औसत स्कोर: <b>{lb_data.get('avg_score', '--')}</b>\n\n"
            f"🎯 <a href=\"{SITE_URL}/mock-tests?utm_source=tg_toppers&utm_medium=telegram\">इस सप्ताह का Live Mega Test अभी दें</a>\n"
            "💬 <i>आपकी क्या रैंक आई? नीचे कमेंट में अपना स्कोर और RRB ज़ोन लिखें 👇</i>\n"
            "📚 @RailwayPrep_Official"
        )
    else:
        caption = (
            f"🏆 <b>ऑल-इंडिया RRB लाइव मेगा टेस्ट — पोज़िशन #1 अभी खाली है! ({html.escape(week_label)})</b>\n\n"
            "इस सप्ताह के ऑफ़िशियल TCS iON पैटर्न <b>Live Mega Mock</b> में हिस्सा लेकर अपनी ऑल-इंडिया रैंक दर्ज करें!\n"
            "✅ नेगेटिव मार्किंग (+1 / -0.33)\n"
            "✅ UR / OBC / SC / ST लाइव कटऑफ मीटर\n"
            "✅ अगले सोमवार Top Rankers की तस्वीर यहीं प्रकाशित होगी!\n\n"
            "💬 <i>टेस्ट देने के बाद अपना स्कोर व लक्ष्य ज़ोन कमेंट में लिखें 👇</i>\n"
            "📚 @RailwayPrep_Official"
        )

    markup = {
        'inline_keyboard': [
            [{'text': '🚀 अभी All-India Live Mock दें', 'url': f'{SITE_URL}/mock-tests?utm_source=tg_toppers&utm_medium=telegram'}],
        ]
    }
    with tempfile.TemporaryDirectory() as td:
        poster_png = Path(td) / 'toppers_poster.png'
        render_toppers_poster(lb_data, week_label, shift_title, poster_png)
        send_photo(STUDY_CHANNEL_ID, str(poster_png), caption=caption, reply_markup=markup)
    print(f'POSTED WEEKLY TOPPERS ({test_id}, participants={total_p})')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--mode', choices=['capsule', 'card', 'checkin', 'sunday', 'rapid3', 'toppers'], required=True)
    parser.add_argument('--dry-run', action='store_true')
    args = parser.parse_args()

    st = load_state()
    if args.mode == 'capsule':
        post_capsule(st, dry_run=args.dry_run)
    elif args.mode == 'card':
        post_formula_card(st, dry_run=args.dry_run)
    elif args.mode == 'checkin':
        post_checkin(st, dry_run=args.dry_run)
    elif args.mode == 'sunday':
        post_sunday_challenge(dry_run=args.dry_run)
    elif args.mode == 'rapid3':
        post_rapid3(st, dry_run=args.dry_run)
    elif args.mode == 'toppers':
        post_weekly_toppers(dry_run=args.dry_run)
