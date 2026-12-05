"""One-time / manual-dispatch Telegram broadcaster & pin helper for Answer Key Checker & Live Rank Engine."""

import argparse
from datetime import datetime, timezone

from tg_client import (
    BOT_TOKEN,
    NOTICE_CHANNEL_ID,
    SITE_URL,
    STUDY_CHANNEL_ID,
    load_state,
    pin_chat_message,
    save_state,
    send_message,
    set_chat_description,
    set_my_commands,
)

ANNOUNCEMENT_HTML = (
    "🚆 <b>RRB ALP / NTPC / Group D Answer Key &amp; Live Shift Rank Checker (FREE • 0 Ads)</b>\n\n"
    "अपनी आधिकारिक <b>Digialm URL</b> सीधे पेस्ट करें (या सेव की गई <code>.html</code> फ़ाइल अपलोड करें) और 2 सेकंड में पाएं:\n\n"
    "✅ <b>Raw Marks + Official TCS Normalized Score</b> (सटीक +1 / -0.333 नियम)\n"
    "✅ <b>8-Layer Live Rank Matrix:</b> Overall, Shift, Category, Zone, Shift+Category, Shift+Zone, Category+Zone व <b>Shift+Category+Zone Rank</b>\n"
    "✅ <b>Single-Section ALP CBT-1 Smart Subject Split:</b> Maths, Reasoning, Science &amp; Current Affairs अलग-अलग\n"
    "✅ <b>सभी 21 RRB ज़ोन Cutoffs + Question ID Objection Tracker</b>\n"
    "✅ <b>1080×1350 HD QR Scorecard PNG</b> (Roll No. पूर्णतः निजी व मास्क्ड)\n\n"
    f"👉 अभी अपना स्कोर व लाइव रैंक चेक करें: <a href=\"{SITE_URL}/tools/rrb-answer-key-calculator?utm_source=tg_pinned\">{SITE_URL}/tools/rrb-answer-key-calculator</a>\n"
    f"📚 1,075+ Free Shift Mocks &amp; 26 NCERT Notes: <a href=\"{SITE_URL}/?utm_source=tg_pinned\">{SITE_URL}</a>"
)

REPLY_MARKUP = {
    'inline_keyboard': [
        [
            {
                'text': '🧮 Open Answer Key & Live Rank Checker',
                'url': f'{SITE_URL}/tools/rrb-answer-key-calculator?utm_source=tg_pinned',
            }
        ],
        [
            {
                'text': '🚆 ALP CBT-1 / 2',
                'url': f'{SITE_URL}/tools/rrb-alp-answer-key-calculator?utm_source=tg_pinned',
            },
            {
                'text': '📋 NTPC Grad / UG',
                'url': f'{SITE_URL}/tools/rrb-ntpc-answer-key-calculator?utm_source=tg_pinned',
            },
        ],
        [
            {
                'text': '🔧 Group D Level-1',
                'url': f'{SITE_URL}/tools/rrb-group-d-answer-key-calculator?utm_source=tg_pinned',
            },
            {
                'text': '🗺️ 21 RRB Cutoffs',
                'url': f'{SITE_URL}/rrb?utm_source=tg_pinned',
            },
        ],
    ]
}

BOT_COMMANDS = [
    {'command': 'answerkey', 'description': 'Digialm Answer Key & Live Normalized Rank'},
    {'command': 'rank', 'description': 'Shift, Zone & Category Rank Checker'},
    {'command': 'notes', 'description': 'Free Formula, Maths, Science & GK PDFs'},
    {'command': 'status', 'description': 'Live RRB CEN Exam Status & Notices'},
    {'command': 'zone', 'description': 'Zone Portal & Safe Cutoff (e.g. /zone Patna)'},
    {'command': 'pyq', 'description': 'Search Bilingual Official PYQs (/pyq Ohm)'},
    {'command': 'mock', 'description': '1,075+ Bilingual CBT Mock Tests'},
    {'command': 'cutoff', 'description': 'All 21 RRB Zone Cutoffs & Predictor'},
    {'command': 'alerts', 'description': 'Official 21 RRB Alerts Channel'},
]

CHANNEL_DESCRIPTIONS = {
    STUDY_CHANNEL_ID: (
        '🚂 RailwayPrep PRO — Official Portal: https://railwayprep.com | '
        'Free RRB ALP, NTPC & Group D Answer Key Rank Checker: https://railwayprep.com/tools/rrb-answer-key-calculator | '
        '1,075+ CBT Mocks, 26 NCERT Labs & Daily PYQs (@RRB_Alerts_Official)'
    ),
    NOTICE_CHANNEL_ID: (
        '🚨 All 21 RRBs Official Alerts, Admit Card & Answer Key Check: https://railwayprep.com/tools/rrb-answer-key-calculator | '
        'Live Website: https://railwayprep.com | Study Channel: @RailwayPrep_Official'
    ),
}


def run_broadcast(dry_run=False, force=False, bio_only=False):
    state = load_state()
    if not bio_only and state.get('pinned_answer_key_v1') and not force:
        print('SKIP: pinned_answer_key_v1 already completed; pass --force to re-send.')
        return

    channels = []
    for cid in (STUDY_CHANNEL_ID, NOTICE_CHANNEL_ID):
        if cid and cid not in channels:
            channels.append(cid)

    if dry_run or not BOT_TOKEN:
        print('DRY_RUN targets:', channels, '| bio_only=', bio_only)
        print('Announcement HTML chars:', len(ANNOUNCEMENT_HTML))
        return

    try:
        set_my_commands(BOT_COMMANDS)
        print('BOT_COMMANDS_UPDATED:', len(BOT_COMMANDS))
    except Exception as exc:
        print('setMyCommands non-fatal warn:', exc)

    results = {}
    bio_results = {}
    for cid in channels:
        desc = CHANNEL_DESCRIPTIONS.get(cid)
        if desc:
            try:
                set_chat_description(cid, desc)
                bio_results[str(cid)] = True
                print('UPDATED_CHANNEL_DESC:', cid)
            except Exception as exc:
                bio_results[str(cid)] = False
                print(f'setChatDescription skip ({cid}): {exc}')

        if bio_only:
            continue

        try:
            sent = send_message(
                cid,
                ANNOUNCEMENT_HTML,
                reply_markup=REPLY_MARKUP,
                disable_preview=True,
                disable_notification=False,
            )
            msg_id = sent.get('message_id')
            print('SENT_ANNOUNCEMENT:', cid, msg_id)
            pinned = False
            if msg_id:
                try:
                    pin_chat_message(cid, msg_id, disable_notification=True)
                    pinned = True
                    print('PINNED_ANNOUNCEMENT:', cid, msg_id)
                except Exception as pexc:
                    print(f'pinChatMessage skip ({cid}): {pexc}')
            results[str(cid)] = {'message_id': msg_id, 'pinned': pinned}
        except Exception as sexc:
            print(f'send_message error ({cid}): {sexc}')

    if bio_only:
        if any(bio_results.values()):
            entry = dict(state.get('pinned_answer_key_v1') or {})
            entry['bio_updated_at'] = datetime.now(timezone.utc).isoformat()
            entry['bio_channels'] = bio_results
            state['pinned_answer_key_v1'] = entry
            save_state(state)
            print('SAVED_BIO_STATE:', bio_results)
        return

    if results:
        state['pinned_answer_key_v1'] = {
            'sent_at': datetime.now(timezone.utc).isoformat(),
            'channels': results,
            'bio_channels': bio_results,
        }
        save_state(state)
        print('SAVED_BROADCAST_STATE:', results)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--dry-run', action='store_true')
    parser.add_argument('--force', action='store_true')
    parser.add_argument('--bio-only', action='store_true')
    args = parser.parse_args()
    run_broadcast(dry_run=args.dry_run, force=args.force, bio_only=args.bio_only)
