"""Group Anti-Spam Moderator, /pyq Search Assistant, & Optional Admin Queue Notifier."""

import argparse
import html
import json
import os
import re
from urllib.parse import quote
import requests

from pathlib import Path
import tempfile

from tg_client import (
    ADMIN_CHAT_ID,
    DATA_DIR,
    GROUP_ID,
    GROUP_IDS,
    NOTICE_CHANNEL_ID,
    SITE_URL,
    STUDY_CHANNEL_ID,
    answer_callback_query,
    is_user_subscribed,
    load_state,
    save_state,
    send_document,
    send_message,
    tg_api,
)

LIVE_CACHE_FILE = Path(__file__).resolve().parent / 'live_notices_cache.json'
PACK_CACHE_DIR = Path(tempfile.gettempdir()) / 'railwayprep_lead_packs'
BOT_USERNAME = 'RailwayPrepOfficialBot'

ZONE_ALIASES = {
    'ahmedabad': ('ahmedabad', 'RRB Ahmedabad'),
    'ajmer': ('ajmer', 'RRB Ajmer'),
    'prayagraj': ('prayagraj', 'RRB Prayagraj'),
    'allahabad': ('prayagraj', 'RRB Prayagraj'),
    'bengaluru': ('bengaluru', 'RRB Bengaluru'),
    'bangalore': ('bengaluru', 'RRB Bengaluru'),
    'bhopal': ('bhopal', 'RRB Bhopal'),
    'bhubaneswar': ('bhubaneswar', 'RRB Bhubaneswar'),
    'bilaspur': ('bilaspur', 'RRB Bilaspur'),
    'chandigarh': ('chandigarh', 'RRB Chandigarh'),
    'chennai': ('chennai', 'RRB Chennai'),
    'gorakhpur': ('gorakhpur', 'RRB Gorakhpur'),
    'guwahati': ('guwahati', 'RRB Guwahati'),
    'jammu': ('jammu', 'RRB Jammu-Srinagar'),
    'srinagar': ('jammu', 'RRB Jammu-Srinagar'),
    'kolkata': ('kolkata', 'RRB Kolkata'),
    'malda': ('malda', 'RRB Malda'),
    'mumbai': ('mumbai', 'RRB Mumbai'),
    'muzaffarpur': ('muzaffarpur', 'RRB Muzaffarpur'),
    'patna': ('patna', 'RRB Patna'),
    'ranchi': ('ranchi', 'RRB Ranchi'),
    'secunderabad': ('secunderabad', 'RRB Secunderabad'),
    'siliguri': ('siliguri', 'RRB Siliguri'),
    'thiruvananthapuram': ('thiruvananthapuram', 'RRB Thiruvananthapuram'),
    'trivandrum': ('thiruvananthapuram', 'RRB Thiruvananthapuram'),
}

PACK_DEFS = {
    'formula': ('📘 All-in-One Formula Handbook (Physics, Chem, Maths, Reasoning)', 'RailwayPrep_Physics_Chem_Maths_Formulas.pdf'),
    'maths': ('📐 Top 40 High-Frequency Maths Solved PYQs (Bilingual)', 'RailwayPrep_Top40_Maths_Solved_PYQs.pdf'),
    'science100': ('🧪 Top 60 NCERT General Science Most-Repeated PYQs', 'RailwayPrep_Top60_Science_PYQs_Bilingual.pdf'),
    'gk100': ('🌍 Top 60 Static GK, Polity & Current Affairs PYQs', 'RailwayPrep_Top60_GK_Polity_History_PYQs.pdf'),
}

LINK_RE = re.compile(r'(https?://\S+|t\.me/\S+|telegram\.me/\S+|wa\.me/\S+)', re.IGNORECASE)
ALLOWED_DOMAINS = (
    'railwayprep.com',
    't.me/railwayprep',
    't.me/rrb_alerts_official',
    'indianrailways.gov.in',
    'rrb.indianrailways.gov.in',
    'rrbcdg.gov.in',
    'rrbapply.gov.in',
    'rrb.digialm.com',
    'cdn.digialm.com',
)
DIGIALM_URL_RE = re.compile(r'https?://[^\s<>"\']*digialm\.com/[^\s<>"\']+', re.IGNORECASE)
SPAM_WORDS = ('crypto airdrop', 'betting', '1win', 'aviator', 'earn money fast', 'paid promo', 'dm for leaks', 'paper leak')


def is_allowed_text(text):
    lower = (text or '').lower()
    if any(bad in lower for bad in SPAM_WORDS):
        return False
    for match in LINK_RE.findall(lower):
        if not any(dom in match for dom in ALLOWED_DOMAINS):
            return False
    return True


def find_pyq_matches(keyword, limit=2):
    kw = (keyword or '').strip().lower()
    if not kw:
        return []
    hits = []
    files = sorted(list(DATA_DIR.glob('alp*.json')) + list((DATA_DIR / 'groupd').glob('*.json')))
    for fp in files:
        try:
            rows = json.loads(fp.read_text(encoding='utf-8'))
        except Exception:
            continue
        for q in rows:
            if not isinstance(q, dict):
                continue
            q_obj = q.get('question') or {}
            blob = f"{q_obj.get('en', '')} {q_obj.get('hi', '')} {q.get('topic', '')}".lower()
            if kw in blob:
                hits.append(q)
                if len(hits) >= limit:
                    return hits
    return hits


def _load_live_notices():
    if not LIVE_CACHE_FILE.exists():
        return '', []
    try:
        data = json.loads(LIVE_CACHE_FILE.read_text(encoding='utf-8'))
        return data.get('updated_at_ist', ''), data.get('notices', []) or []
    except Exception:
        return '', []


def _get_or_build_pack_pdf(pack_key):
    from visual_studio import build_lead_magnet_pdf
    PACK_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    _, fname = PACK_DEFS[pack_key]
    out_path = PACK_CACHE_DIR / fname
    if not out_path.exists() or out_path.stat().st_size < 1024:
        build_lead_magnet_pdf(pack_key, out_path)
    return out_path, fname


def _notes_hub_markup():
    return {
        'inline_keyboard': [
            [{'text': '📘 Formula Handbook PDF (All Subjects)', 'callback_data': 'unlock:formula'}],
            [{'text': '📐 Maths Top 40 PYQs Solved PDF', 'callback_data': 'unlock:maths'}],
            [{'text': '🧪 Science Top 60 NCERT PYQs PDF', 'callback_data': 'unlock:science100'}],
            [{'text': '🌍 GK & Current Affairs Top 60 PDF', 'callback_data': 'unlock:gk100'}],
        ]
    }


def _join_gate_markup(pack_key):
    return {
        'inline_keyboard': [
            [
                {'text': '🚨 1. Join @RRB_Alerts_Official', 'url': 'https://t.me/RRB_Alerts_Official'},
                {'text': '📚 2. Join @RailwayPrep_Official', 'url': 'https://t.me/RailwayPrep_Official'},
            ],
            [{'text': '✅ दोनों जॉइन कर लिए — PDF अनलॉक करें 📥', 'callback_data': f'unlock:{pack_key}'}],
        ]
    }


def deliver_lead_pack(user_id, reply_chat_id, pack_key, callback_id=None, is_private=True, reply_to=None):
    key = (pack_key or 'formula').strip().lower()
    if key not in PACK_DEFS:
        key = 'formula'
    title, fname = PACK_DEFS[key]

    if not user_id:
        if callback_id:
            answer_callback_query(callback_id, 'User verification failed.')
        return

    ok_sub, _ = is_user_subscribed(user_id, [NOTICE_CHANNEL_ID, STUDY_CHANNEL_ID])
    if not ok_sub:
        if callback_id:
            answer_callback_query(callback_id, 'पहले दोनों चैनल्स जॉइन करें, फिर दुबारा दबाएँ!', show_alert=True)
        gate_msg = (
            f"🔒 <b>{html.escape(title)}</b>\n\n"
            "यह प्रीमियम रिवीजन PDF पूरी तरह <b>FREE</b> है!\n"
            "अनलॉक करने के लिए नीचे दिए दोनों आधिकारिक चैनल्स को जॉइन करें और फिर <b>✅ PDF अनलॉक करें</b> बटन दबाएँ 👇"
        )
        if is_private:
            send_message(reply_chat_id, gate_msg, reply_markup=_join_gate_markup(key), reply_to=reply_to)
        else:
            send_message(
                reply_chat_id,
                gate_msg,
                reply_markup={
                    'inline_keyboard': [
                        [{'text': '🚨 1. Join @RRB_Alerts_Official', 'url': 'https://t.me/RRB_Alerts_Official'}],
                        [{'text': '📚 2. Join @RailwayPrep_Official', 'url': 'https://t.me/RailwayPrep_Official'}],
                        [{'text': '📥 DM में अभी अनलॉक करें', 'url': f'https://t.me/{BOT_USERNAME}?start={key}'}],
                    ]
                },
                reply_to=reply_to,
            )
        return

    pdf_path, clean_fname = _get_or_build_pack_pdf(key)
    caption = (
        f"🎁 <b>{html.escape(title)}</b>\n\n"
        "✅ आपकी दोनों चैनल्स की सदस्यता सत्यापित हो गई है!\n"
        f"🌐 14,383+ Solved PYQs व Live CBT Mocks के लिए: <a href=\"{SITE_URL}/?utm_source=tg_pdf_pack\">RailwayPrep.com</a>\n"
        "📌 अपने स्टडी ग्रुप्स में जरूर शेयर करें: @RailwayPrep_Official & @RRB_Alerts_Official"
    )
    try:
        send_document(int(user_id), str(pdf_path), caption=caption, filename=clean_fname)
        if callback_id:
            answer_callback_query(callback_id, '✅ PDF आपके DM में भेज दिया गया है!')
        elif not is_private:
            send_message(
                reply_chat_id,
                f"📥 <b>{html.escape(title)}</b> आपके प्राइवेट DM (@{BOT_USERNAME}) में भेज दिया गया है!",
                reply_to=reply_to,
            )
    except Exception as e:
        print('DM pack delivery hint:', e)
        if callback_id:
            answer_callback_query(callback_id, 'DM में PDF पाने के लिए कृपया बॉट स्टार्ट करें!', show_alert=True)
        send_message(
            reply_chat_id,
            f"📥 <b>{html.escape(title)}</b> पाने के लिए नीचे दिए बटन से बॉट DM खोलें (Telegram सुरक्षा हेतु पहली बार Start दबाना जरूरी है):",
            reply_markup={'inline_keyboard': [[{'text': '📥 बॉट DM में PDF प्राप्त करें', 'url': f'https://t.me/{BOT_USERNAME}?start={key}'}]]},
            reply_to=reply_to,
        )


def handle_command(chat_id, text, reply_to=None, user_id=None, chat_type='private'):
    parts = (text or '').strip().split(maxsplit=1)
    cmd = parts[0].split('@')[0].lower()
    arg = parts[1].strip() if len(parts) > 1 else ''
    is_private = (chat_type == 'private')

    if cmd == '/start' and arg.lower() in PACK_DEFS:
        deliver_lead_pack(user_id, chat_id, arg.lower(), is_private=is_private, reply_to=reply_to)
        return

    if cmd in ('/start', '/help'):
        msg = (
            "🚂 <b>RailwayPrep PRO Bot (@RailwayPrepOfficialBot)</b>\n\n"
            "उपलब्ध कमांड्स:\n"
            "• <code>/answerkey</code> — ऑफ़िशियल Digialm URL से Live Score &amp; Normalized Rank देखें\n"
            "• <code>/rank</code> — Raw, Shift, Category, Zone &amp; Shift+Category+Zone Rank\n"
            "• <code>/notes</code> — फ्री Revision PDFs (Formula, Maths, Science, GK)\n"
            "• <code>/status</code> — लाइव CEN परीक्षा स्टेटस व ताज़ा नोटिस\n"
            "• <code>/zone Patna</code> — अपने RRB ज़ोन का लिंक व नोटिस खोजें\n"
            "• <code>/alerts</code> — सभी 21 RRBs के ताज़ा आधिकारिक नोटिस (@RRB_Alerts_Official)\n"
            "• <code>/mock</code> — फ्री RRB ALP, NTPC व Group D CBT Mocks\n"
            "• <code>/pyq Ohm</code> — किसी भी टॉपिक के Official PYQs खोजें\n"
            "• <code>/cutoff</code> — Expected Cutoff मीटर व लाइव रैंक\n"
            "• <code>/pdf</code> — द्विभाषी सॉल्व्ड शिफ्ट PDFs"
        )
        send_message(chat_id, msg, reply_markup=_notes_hub_markup(), reply_to=reply_to)
    elif cmd in ('/notes', '/formula', '/maths', '/science100', '/gk100'):
        if cmd == '/notes':
            send_message(
                chat_id,
                "📚 <b>RailwayPrep Free Revision PDF Library</b>\n\n"
                "नीचे किसी भी पैक पर क्लिक करें (Join-to-Unlock @RRB_Alerts_Official + @RailwayPrep_Official):",
                reply_markup=_notes_hub_markup(),
                reply_to=reply_to,
            )
        else:
            pack_key = cmd.lstrip('/')
            deliver_lead_pack(user_id, chat_id, pack_key, is_private=is_private, reply_to=reply_to)
    elif cmd == '/status':
        updated_ist, notices = _load_live_notices()
        stamp = updated_ist[:16].replace('T', ' ') if updated_ist else 'Live Radar'
        top_items = notices[:4]
        lines = [
            f"📡 <b>LIVE RRB EXAM STATUS RADAR</b> <i>(Updated: {html.escape(stamp)} IST)</i>\n",
            "🔹 <b>NTPC UG (CEN 07/2026):</b> CBT-1 Schedule Radar Active",
            "🔹 <b>ALP & Technician (2024/2026):</b> CBT-1/2 PYQs & Panels Monitoring",
            "🔹 <b>Group D Level-1 (CEN 08/2024):</b> Live 21-RRB Tracking Active",
            "",
            "🗞️ <b>ताज़ा आधिकारिक नोटिस (Latest 4):</b>",
        ]
        for n in top_items:
            cen_str = f"[CEN {n['cen']}] " if n.get('cen') else ''
            lines.append(
                f"• <b>{html.escape(n.get('source', 'RRB'))}</b> {html.escape(cen_str)}"
                f"({html.escape(n.get('published', ''))}): {html.escape((n.get('headline') or '')[:95])}"
            )
        send_message(
            chat_id,
            '\n'.join(lines),
            reply_markup={
                'inline_keyboard': [
                    [{'text': '🚨 @RRB_Alerts_Official लाइव बोर्ड', 'url': 'https://t.me/RRB_Alerts_Official'}],
                    [{'text': '📝 Free CBT Shift Test दें', 'url': f'{SITE_URL}/mock-tests?utm_source=tg_status&utm_medium=telegram'}],
                ]
            },
            reply_to=reply_to,
        )
    elif cmd == '/zone':
        q_zone = re.sub(r'^rrb\s+', '', arg.lower().strip())
        if not q_zone or q_zone not in ZONE_ALIASES:
            zone_list = ', '.join(sorted({k.title() for k in ZONE_ALIASES}))
            send_message(
                chat_id,
                "🗺️ <b>अपना RRB ज़ोन लिखें!</b>\n"
                "उदाहरण: <code>/zone Patna</code> या <code>/zone Mumbai</code>\n\n"
                f"<b>सपोर्टेड ज़ोन:</b> {html.escape(zone_list)}",
                reply_to=reply_to,
            )
            return
        slug, board_name = ZONE_ALIASES[q_zone]
        portal_url = f"https://rrb.indianrailways.gov.in/{slug}"
        _, notices = _load_live_notices()
        matches = [
            n for n in notices
            if board_name.lower() in (n.get('source') or '').lower()
            or 'all 21 official' in (n.get('source') or '').lower()
            or slug in (n.get('headline') or '').lower()
        ][:3]
        lines = [
            f"🏛️ <b>{html.escape(board_name)} — ज़ोनल डैशबोर्ड</b>",
            f"🌐 आधिकारिक पोर्टल: <a href=\"{portal_url}\">{portal_url}</a>\n",
            "📌 <b>इस ज़ोन से संबंधित ताज़ा नोटिस:</b>",
        ]
        if matches:
            for m in matches:
                lines.append(
                    f"• <b>{html.escape(m.get('published', ''))}:</b> "
                    f"<a href=\"{html.escape(m.get('link') or portal_url)}\">{html.escape((m.get('headline') or '')[:105])}</a>"
                )
        else:
            lines.append("• वर्तमान में सभी नए नोटिस @RRB_Alerts_Official पर मॉनिटर किए जा रहे हैं।")
        send_message(
            chat_id,
            '\n'.join(lines),
            reply_markup={
                'inline_keyboard': [
                    [{'text': f'🔗 Open {board_name} Portal', 'url': portal_url}],
                    [{'text': '🚨 Join @RRB_Alerts_Official', 'url': 'https://t.me/RRB_Alerts_Official'}],
                ]
            },
            reply_to=reply_to,
        )
    elif cmd == '/alerts':
        send_message(
            chat_id,
            "🔔 <b>सभी 21 RRBs के सबसे तेज़ ऑफ़िशियल नोटिस व Direct PDFs</b>\n"
            "Admit Card, Exam City, Answer Key, Result व Notice PDF (Page-1 Preview सहित) बिना किसी शोर के तुरंत पाएँ:",
            reply_markup={
                'inline_keyboard': [
                    [{'text': '🚨 @RRB_Alerts_Official जॉइन करें', 'url': 'https://t.me/RRB_Alerts_Official'}],
                    [{'text': '📚 डेली Study व Polls (@RailwayPrep_Official)', 'url': 'https://t.me/RailwayPrep_Official'}],
                ]
            },
            reply_to=reply_to,
        )
    elif cmd in ('/answerkey', '/rank'):
        send_message(
            chat_id,
            "🧮 <b>RRB Answer Key &amp; Live Multi-Shift Rank Checker (FREE • 0 Ads)</b>\n\n"
            "अपनी आधिकारिक <code>rrb.digialm.com</code> URL पेस्ट करें (या .HTML अपलोड करें) और तुरंत पाएं:\n"
            "• <b>Raw Marks + Official TCS Normalized Score</b>\n"
            "• <b>8-Layer Live Rank:</b> Overall, Shift, Category, Zone &amp; Shift+Category+Zone Rank\n"
            "• <b>Smart Subject Split (ALP):</b> Maths, Reasoning, Science &amp; GA अलग-अलग\n"
            "• <b>1080×1350 HD QR Scorecard PNG</b> + Question ID Objection Tracker",
            reply_markup={
                'inline_keyboard': [
                    [{'text': '🧮 Open RRB Answer Key Checker', 'url': f'{SITE_URL}/tools/rrb-answer-key-calculator?utm_source=tg_bot'}],
                    [
                        {'text': '🚆 ALP CBT-1/2', 'url': f'{SITE_URL}/tools/rrb-alp-answer-key-calculator?utm_source=tg_bot'},
                        {'text': '📋 NTPC Grad/UG', 'url': f'{SITE_URL}/tools/rrb-ntpc-answer-key-calculator?utm_source=tg_bot'},
                    ],
                    [
                        {'text': '🔧 Group D L-1', 'url': f'{SITE_URL}/tools/rrb-group-d-answer-key-calculator?utm_source=tg_bot'},
                        {'text': '⚡ Tech / JE', 'url': f'{SITE_URL}/tools/rrb-technician-je-answer-key-calculator?utm_source=tg_bot'},
                    ],
                ]
            },
            reply_to=reply_to,
        )
    elif cmd == '/mock':
        send_message(
            chat_id,
            "🚀 <b>1,075+ Official Bilingual TCS CBT Mock Tests</b>\n"
            "• हर परीक्षा की Shift-1 बिल्कुल FREE (बिना लॉग-इन भी!)\n"
            "• Shifts 2 & 3 फ्री अकाउंट लॉग-इन के बाद अनलॉक!",
            reply_markup={
                'inline_keyboard': [[{'text': '📝 CBT Test Series खोलें', 'url': f'{SITE_URL}/mock-tests?utm_source=tg_bot&utm_medium=telegram'}]]
            },
            reply_to=reply_to,
        )
    elif cmd == '/cutoff':
        send_message(
            chat_id,
            "📊 <b>21 RRB ज़ोन Expected Cutoff व लाइव शिफ्ट रैंक</b>\n"
            "अपनी Answer Key से सभी 21 RRB ज़ोन्स (Patna, Prayagraj, Chandigarh, Secunderabad, Bilaspur आदि) का कट-ऑफ़ व लाइव नॉर्मलाइज्ड रैंक देखें!",
            reply_markup={
                'inline_keyboard': [
                    [{'text': '🧮 Live Rank & Cutoff Checker', 'url': f'{SITE_URL}/tools/rrb-answer-key-calculator?utm_source=tg_bot'}],
                    [{'text': '🗺️ All 21 RRB Zone Portals', 'url': f'{SITE_URL}/rrb?utm_source=tg_bot'}],
                ]
            },
            reply_to=reply_to,
        )
    elif cmd == '/pdf':
        send_message(
            chat_id,
            "📄 <b>द्विभाषी Solved Shift PDFs</b>\n"
            "वेबसाइट पर किसी भी हल किए गए मॉक या PYQ Explorer से तुरंत A4 Solved Paper डाउनलोड करें।",
            reply_markup={
                'inline_keyboard': [[{'text': '🔍 PYQ व PDF टूल्स खोलें', 'url': f'{SITE_URL}/pyq-explorer?utm_source=tg_bot&utm_medium=telegram'}]]
            },
            reply_to=reply_to,
        )
    elif cmd == '/pyq':
        if not arg:
            send_message(
                chat_id,
                "🔍 Topic naam likhein! Example: <code>/pyq Newton</code> ya <code>/pyq Trigonometry</code>",
                reply_markup={'inline_keyboard': [[{'text': '🔍 Open 5-Level PYQ Bank', 'url': f'{SITE_URL}/pyq-explorer?utm_source=tg_bot&utm_medium=telegram'}]]},
                reply_to=reply_to,
            )
            return
        hits = find_pyq_matches(arg, limit=2)
        if not hits:
            send_message(
                chat_id,
                f"🔍 <b>{html.escape(arg)}</b> ke liye website ke full 5-Level PYQ Explorer me search karein 👇",
                reply_markup={'inline_keyboard': [[{'text': '🔍 Search All PYQs on Website', 'url': f'{SITE_URL}/pyq-explorer?utm_source=tg_bot&utm_medium=telegram'}]]},
                reply_to=reply_to,
            )
            return
        lines = [f"🔍 <b>Top PYQs for '{html.escape(arg)}'</b>\n"]
        letters = ['A', 'B', 'C', 'D']
        for i, q in enumerate(hits, 1):
            q_obj = q.get('question') or {}
            opts = (q.get('options') or {}).get('hi') or (q.get('options') or {}).get('en') or []
            c_idx = int(q['correctIndexHi']) if q.get('correctIndexHi') is not None else int(q.get('correctIndex', 0))
            ans = opts[c_idx] if c_idx < len(opts) else ''
            q_txt = q_obj.get('hi') or q_obj.get('en') or ''
            lines.append(
                f"<b>{i}. [{html.escape(q.get('topic', 'PYQ'))}]</b>\n"
                f"{html.escape(q_txt[:220])}\n"
                f"✅ <i>Ans ({letters[c_idx]}): {html.escape(str(ans))}</i>\n"
            )
        send_message(
            chat_id,
            '\n'.join(lines),
            reply_markup={'inline_keyboard': [[{'text': '⚡ Practice Full Topic Quiz', 'url': f'{SITE_URL}/pyq-explorer?utm_source=tg_bot&utm_medium=telegram'}]]},
            reply_to=reply_to,
        )


def check_supabase_admin_queues(state, dry_run=False):
    sb_url = os.getenv('SUPABASE_URL', '').strip().rstrip('/')
    sb_key = os.getenv('SUPABASE_SERVICE_ROLE_KEY', '').strip()
    if not (sb_url and sb_key and ADMIN_CHAT_ID):
        return

    headers = {'apikey': sb_key, 'Authorization': f'Bearer {sb_key}'}
    seen_pay = set(state.get('notified_payment_ids', []))
    seen_rep = set(state.get('notified_report_ids', []))

    try:
        r_pay = requests.get(
            f"{sb_url}/rest/v1/pass_pro_payments?status=eq.pending&select=id,user_email,utr_or_payment_id,amount,created_at&order=created_at.desc&limit=20",
            headers=headers,
            timeout=15,
        )
        if r_pay.ok:
            for p in r_pay.json():
                pid = str(p.get('id'))
                if pid not in seen_pay:
                    msg = (
                        "💳 <b>New Pass Pro UPI Verification Request</b>\n"
                        f"• User: <code>{html.escape(str(p.get('user_email')))}</code>\n"
                        f"• UTR: <code>{html.escape(str(p.get('utr_or_payment_id')))}</code>\n"
                        f"• Amount: ₹{p.get('amount')}\n\n"
                        f"👉 Verify & Approve in Website Admin Queue: {SITE_URL}"
                    )
                    if not dry_run:
                        send_message(ADMIN_CHAT_ID, msg)
                    state.setdefault('notified_payment_ids', []).append(pid)
    except Exception as e:
        print('Admin payment check err:', e)

    try:
        r_rep = requests.get(
            f"{sb_url}/rest/v1/question_reports?status=eq.open&select=id,shift_title,question_no,issue_type,issue_note,reporter_email&order=created_at.desc&limit=20",
            headers=headers,
            timeout=15,
        )
        if r_rep.ok:
            for r in r_rep.json():
                rid = str(r.get('id'))
                if rid not in seen_rep:
                    msg = (
                        "🚩 <b>New Question Error Report</b>\n"
                        f"• Issue: <b>{html.escape(str(r.get('issue_type')))}</b>\n"
                        f"• Shift: {html.escape(str(r.get('shift_title') or 'PYQ'))} (Q.{r.get('question_no') or '-'})\n"
                        f"• Note: {html.escape(str(r.get('issue_note') or '-'))}\n"
                        f"• By: {html.escape(str(r.get('reporter_email') or 'Guest'))}"
                    )
                    if not dry_run:
                        send_message(ADMIN_CHAT_ID, msg)
                    state.setdefault('notified_report_ids', []).append(rid)
    except Exception as e:
        print('Admin report check err:', e)


def sweep_updates(dry_run=False):
    state = load_state()

    # Coexistence guard: if @RailwayPrepOfficialBot is bound to real-time Supabase telegram-community webhook,
    # skip getUpdates polling (prevents 409 Conflict) while keeping admin queue notifier active cleanly.
    if not dry_run:
        try:
            wh = tg_api('getWebhookInfo', {})
            wh_url = str((wh or {}).get('url') or '').strip()
            if 'telegram-community' in wh_url:
                print('Real-time webhook active (%s) — skipping getUpdates polling.' % wh_url)
                check_supabase_admin_queues(state, dry_run=dry_run)
                save_state(state)
                return
        except Exception as e:
            print('getWebhookInfo check warn:', e)

    offset = int(state.get('last_update_id', 0)) + 1

    try:
        updates = tg_api('getUpdates', {'offset': offset, 'limit': 100, 'timeout': 2})
    except Exception as e:
        print('getUpdates warn:', e)
        updates = []

    max_uid = state.get('last_update_id', 0)
    for upd in updates:
        uid = int(upd.get('update_id', 0))
        if uid > max_uid:
            max_uid = uid

        cq = upd.get('callback_query')
        if cq:
            cq_id = cq.get('id')
            data = (cq.get('data') or '').strip()
            from_u = cq.get('from') or {}
            cq_msg = cq.get('message') or {}
            cq_chat = cq_msg.get('chat') or {}
            cq_chat_id = cq_chat.get('id')
            if data.startswith('unlock:') and not dry_run and cq_chat_id:
                pack_key = data.split(':', 1)[1]
                try:
                    deliver_lead_pack(
                        from_u.get('id'),
                        cq_chat_id,
                        pack_key,
                        callback_id=cq_id,
                        is_private=(cq_chat.get('type') == 'private'),
                    )
                except Exception as e:
                    print('callback unlock err:', e)
            elif not dry_run and cq_id:
                try:
                    answer_callback_query(cq_id)
                except Exception:
                    pass
            continue

        msg = upd.get('message')
        if not msg:
            continue
        chat_id = msg['chat']['id']
        chat_type = msg['chat'].get('type', '')
        text = msg.get('text') or msg.get('caption') or ''
        from_user = msg.get('from') or {}
        is_anon_admin = bool(msg.get('sender_chat')) or bool(msg.get('is_automatic_forward'))

        # Group Anti-Spam Guard across all linked discussion groups
        if str(chat_id) in GROUP_IDS and not is_anon_admin and not from_user.get('is_bot'):
            if text and not is_allowed_text(text):
                if not dry_run:
                    try:
                        tg_api('deleteMessage', {'chat_id': chat_id, 'message_id': msg['message_id']})
                        print('DELETED_SPAM_MSG:', msg['message_id'])
                    except Exception:
                        pass
                continue

            if msg.get('new_chat_members') and not dry_run:
                names = ', '.join(m.get('first_name', 'अभ्यर्थी') for m in msg['new_chat_members'] if not m.get('is_bot'))
                if names:
                    send_message(
                        chat_id,
                        f"👋 स्वागत है <b>{html.escape(names)}</b>!\n"
                        f"फ्री Revision PDFs, Answer Key Rank, Topic PYQs व ऑफ़िशियल अलर्ट्स के लिए <code>/answerkey</code>, <code>/notes</code>, <code>/pyq</code> या <code>/status</code> का उपयोग करें।",
                        reply_to=msg['message_id'],
                    )

        # Auto-assist when an aspirant drops a Digialm URL in group or private DM
        digialm_match = DIGIALM_URL_RE.search(text or '') if not text.startswith('/') else None
        if digialm_match and (chat_type == 'private' or str(chat_id) in GROUP_IDS):
            raw_ak_url = digialm_match.group(0).rstrip('.,;)')
            direct_checker = f"{SITE_URL}/tools/rrb-answer-key-calculator?url={quote(raw_ak_url, safe='')}&utm_source=tg_url_assist"
            if not dry_run:
                try:
                    send_message(
                        chat_id,
                        "🧮 <b>1-क्लिक में अपना RRB स्कोर व लाइव Shift + Zone Rank देखें!</b>\n"
                        "आपका Digialm लिंक सुरक्षित रूप से सीधे आपके ब्राउज़र में पार्स होगा (Roll No. पूर्णतः निजी रहता है):",
                        reply_markup={'inline_keyboard': [[{'text': '⚡ Check My Score & Normalized Rank', 'url': direct_checker}]]},
                        reply_to=msg['message_id'],
                    )
                except Exception as e:
                    print('digialm auto assist err:', e)
            continue

        # Command Handler (Protected Groups or Private DM)
        if text.startswith('/') and (chat_type == 'private' or str(chat_id) in GROUP_IDS):
            if not dry_run:
                try:
                    handle_command(
                        chat_id,
                        text,
                        reply_to=msg['message_id'],
                        user_id=from_user.get('id'),
                        chat_type=chat_type,
                    )
                except Exception as e:
                    print('cmd err:', e)

    state['last_update_id'] = max_uid
    check_supabase_admin_queues(state, dry_run=dry_run)
    if not dry_run:
        save_state(state)
    print(f'SWEEP_COMPLETE updates={len(updates)} last_update_id={max_uid}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--dry-run', action='store_true')
    args = parser.parse_args()
    sweep_updates(dry_run=args.dry_run)
