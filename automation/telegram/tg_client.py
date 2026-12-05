"""Shared Telegram Bot API client and persistent state helpers (no hardcoded secrets)."""

import html as html_lib
import json
import os
from pathlib import Path
import re
import requests

REPO_ROOT = Path(__file__).resolve().parents[2]
STATE_FILE = Path(__file__).resolve().parent / 'state.json'
LIVE_CACHE_FILE = Path(__file__).resolve().parent / 'live_notices_cache.json'
PUBLIC_LIVE_CACHE_FILE = REPO_ROOT / 'public' / 'live_notices_cache.json'
DATA_DIR = REPO_ROOT / 'src' / 'data'

SITE_URL = os.getenv('SITE_URL', 'https://railwayprep.com').rstrip('/')
BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN', '').strip()

# Dual-channel architecture:
# - CHANNEL_ID / STUDY_CHANNEL_ID: @RailwayPrep_Official (-1002047409648) for Study, PYQ Polls, Cards & Website funnel
# - NOTICE_CHANNEL_ID: Dedicated search-friendly Railway Alerts channel (falls back to CHANNEL_ID if secret unset)
CHANNEL_ID = os.getenv('TELEGRAM_CHANNEL_ID', '-1002047409648').strip()
STUDY_CHANNEL_ID = os.getenv('TELEGRAM_STUDY_CHANNEL_ID', '').strip() or CHANNEL_ID
NOTICE_CHANNEL_ID = os.getenv('TELEGRAM_NOTICE_CHANNEL_ID', '').strip() or '-1006042419890'

GROUP_ID = os.getenv('TELEGRAM_GROUP_ID', '-1002815379745').strip()
NOTICE_GROUP_ID = os.getenv('TELEGRAM_NOTICE_GROUP_ID', '').strip() or '-1006052201333'
GROUP_IDS = tuple(dict.fromkeys([g for g in (GROUP_ID, NOTICE_GROUP_ID) if g]))
ADMIN_CHAT_ID = os.getenv('TELEGRAM_ADMIN_CHAT_ID', '').strip()


DEFAULT_STATE = {
    'sent_pyq_uids': [],
    'seen_notices': [],
    'seen_notice_fps': [],
    'capsule_index': 0,
    'card_index': 0,
    'checkin_index': 0,
    'last_update_id': 0,
    'notified_payment_ids': [],
    'notified_report_ids': [],
    'zone_trackers': {},
}


def load_state():
    if STATE_FILE.exists():
        try:
            data = json.loads(STATE_FILE.read_text(encoding='utf-8'))
            for k, v in DEFAULT_STATE.items():
                if isinstance(v, list):
                    data.setdefault(k, list(v))
                elif isinstance(v, dict):
                    data.setdefault(k, dict(v))
                else:
                    data.setdefault(k, v)
            return data
        except Exception:
            pass
    return {
        k: (list(v) if isinstance(v, list) else (dict(v) if isinstance(v, dict) else v))
        for k, v in DEFAULT_STATE.items()
    }


def save_state(state):
    state['sent_pyq_uids'] = state.get('sent_pyq_uids', [])[-5000:]
    state['seen_notices'] = state.get('seen_notices', [])[-1500:]
    state['seen_notice_fps'] = state.get('seen_notice_fps', [])[-1000:]
    state['notified_payment_ids'] = state.get('notified_payment_ids', [])[-500:]
    state['notified_report_ids'] = state.get('notified_report_ids', [])[-500:]
    STATE_FILE.write_text(json.dumps(state, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')


def tg_api(method, payload=None, files=None, timeout=30):
    if not BOT_TOKEN:
        raise RuntimeError('TELEGRAM_BOT_TOKEN env var is missing.')
    url = f'https://api.telegram.org/bot{BOT_TOKEN}/{method}'
    if files:
        resp = requests.post(url, data=payload or {}, files=files, timeout=timeout)
    else:
        resp = requests.post(url, json=payload or {}, timeout=timeout)
    data = resp.json()
    if not data.get('ok'):
        raise RuntimeError(f'Telegram API {method} failed: {data}')
    return data['result']


_TG_TOKEN_RE = re.compile(r'<[^>]+>|&[A-Za-z0-9#]+;|[^<&]+|<|&')
_TG_TAG_NAME_RE = re.compile(r'^<\s*(/?)\s*([a-zA-Z0-9_-]+)')
_TG_SELF_CLOSING_TAGS = {'br', 'hr', 'img'}


def _utf16_len(s):
    """Return length in UTF-16 code units (matching Telegram Bot API limits)."""
    return len(str(s).encode('utf-16-le')) // 2


def visible_utf16_len(text, parse_mode='HTML'):
    """Measure visible message length in UTF-16 code units after HTML unescaping."""
    raw = str(text or '')
    if str(parse_mode or '').upper() != 'HTML':
        return _utf16_len(raw)
    total = 0
    for tok in _TG_TOKEN_RE.findall(raw):
        if tok.startswith('<') and tok.endswith('>') and _TG_TAG_NAME_RE.match(tok):
            continue
        if tok.startswith('&') and tok.endswith(';'):
            total += _utf16_len(html_lib.unescape(tok))
        else:
            total += _utf16_len(tok)
    return total


def truncate_telegram_text(text, max_len, parse_mode='HTML'):
    """Truncate text/HTML cleanly to <= max_len UTF-16 chars without breaking entities or tags."""
    raw = str(text or '')
    if max_len <= 0:
        return ''

    if str(parse_mode or '').upper() != 'HTML':
        if _utf16_len(raw) <= max_len:
            return raw
        out_chars = []
        used = 0
        budget = max(max_len - 1, 0)
        for ch in raw:
            u = _utf16_len(ch)
            if used + u > budget:
                break
            out_chars.append(ch)
            used += u
        return ''.join(out_chars).rstrip() + ('…' if max_len >= 1 else '')

    tokens = _TG_TOKEN_RE.findall(raw)
    total_visible = visible_utf16_len(raw, parse_mode='HTML')
    need_trim = total_visible > max_len
    budget = max(max_len - 1, 0) if need_trim else max_len

    out_parts = []
    # Stack items: [tag_name, out_idx_before_open_tag, has_visible_content]
    open_stack = []
    used = 0
    truncated = False

    def _mark_stack_has_content():
        for frame in open_stack:
            frame[2] = True

    for tok in tokens:
        if tok.startswith('<') and tok.endswith('>'):
            m = _TG_TAG_NAME_RE.match(tok)
            if m:
                is_close, tag_name = bool(m.group(1)), m.group(2).lower()
                if is_close:
                    for idx in range(len(open_stack) - 1, -1, -1):
                        if open_stack[idx][0] == tag_name:
                            # Remove matched frame (and implicitly close any stray inner frames)
                            while len(open_stack) - 1 > idx:
                                stray = open_stack.pop()
                                out_parts.append(f'</{stray[0]}>')
                            open_stack.pop()
                            out_parts.append(tok)
                            break
                elif tag_name not in _TG_SELF_CLOSING_TAGS and not tok.endswith('/>'):
                    open_stack.append([tag_name, len(out_parts), False])
                    out_parts.append(tok)
                else:
                    out_parts.append(tok)
                continue

        if tok.startswith('&') and tok.endswith(';'):
            u = _utf16_len(html_lib.unescape(tok))
            if used + u > budget:
                truncated = True
                break
            out_parts.append(tok)
            used += u
            _mark_stack_has_content()
            continue

        tok_u = _utf16_len(tok)
        if used + tok_u <= budget:
            out_parts.append(tok)
            used += tok_u
            if tok:
                _mark_stack_has_content()
            continue

        # Partial char-by-char fit on plain text chunk
        chunk = []
        for ch in tok:
            cu = _utf16_len(ch)
            if used + cu > budget:
                break
            chunk.append(ch)
            used += cu
        partial = ''.join(chunk).rstrip()
        if partial:
            out_parts.append(partial)
            _mark_stack_has_content()
        truncated = True
        break

    # Drop trailing empty open tags whose content didn't fit before truncation
    while open_stack and not open_stack[-1][2]:
        _, start_idx, _ = open_stack.pop()
        out_parts = out_parts[:start_idx]

    result = ''.join(out_parts)
    if truncated:
        result = result.rstrip() + '…'

    for tag_name, _, _ in reversed(open_stack):
        result += f'</{tag_name}>'
    return result


def send_message(chat_id, text, reply_markup=None, parse_mode='HTML', disable_preview=True, reply_to=None, disable_notification=False):
    payload = {
        'chat_id': chat_id,
        'text': truncate_telegram_text(text, 4096, parse_mode=parse_mode),
        'parse_mode': parse_mode,
        'disable_web_page_preview': disable_preview,
    }
    if disable_notification:
        payload['disable_notification'] = True
    if reply_markup:
        payload['reply_markup'] = reply_markup
    if reply_to:
        payload['reply_to_message_id'] = reply_to
    return tg_api('sendMessage', payload)


def edit_message_text(chat_id, message_id, text, reply_markup=None, parse_mode='HTML', disable_preview=True):
    payload = {
        'chat_id': chat_id,
        'message_id': int(message_id),
        'text': truncate_telegram_text(text, 4096, parse_mode=parse_mode),
        'parse_mode': parse_mode,
        'disable_web_page_preview': disable_preview,
    }
    if reply_markup:
        payload['reply_markup'] = reply_markup
    return tg_api('editMessageText', payload)


def send_poll(chat_id, question, options, correct_option_id, explanation='', reply_markup=None, disable_notification=False):
    payload = {
        'chat_id': chat_id,
        'question': question[:300],
        'options': [{'text': str(opt)[:100]} for opt in options],
        'type': 'quiz',
        'correct_option_id': int(correct_option_id),
        'is_anonymous': True,
    }
    if disable_notification:
        payload['disable_notification'] = True
    if explanation:
        payload['explanation'] = str(explanation)[:200]
    if reply_markup:
        payload['reply_markup'] = reply_markup
    return tg_api('sendPoll', payload)


def send_photo(chat_id, photo_path, caption='', reply_markup=None, parse_mode='HTML', disable_notification=False):
    payload = {
        'chat_id': chat_id,
        'caption': truncate_telegram_text(caption, 1024, parse_mode=parse_mode),
        'parse_mode': parse_mode,
    }
    if disable_notification:
        payload['disable_notification'] = 'true'
    if reply_markup:
        payload['reply_markup'] = json.dumps(reply_markup)
    with open(photo_path, 'rb') as fp:
        return tg_api('sendPhoto', payload=payload, files={'photo': fp})


def send_document(chat_id, doc_path, caption='', reply_markup=None, parse_mode='HTML', filename=None, disable_notification=False):
    payload = {
        'chat_id': chat_id,
        'caption': truncate_telegram_text(caption, 1024, parse_mode=parse_mode),
        'parse_mode': parse_mode,
    }
    if disable_notification:
        payload['disable_notification'] = 'true'
    if reply_markup:
        payload['reply_markup'] = json.dumps(reply_markup)
    out_name = filename or Path(doc_path).name
    with open(doc_path, 'rb') as fp:
        return tg_api('sendDocument', payload=payload, files={'document': (out_name, fp, 'application/pdf')}, timeout=60)


def answer_callback_query(callback_query_id, text='', show_alert=False, url=''):
    payload = {'callback_query_id': callback_query_id}
    if text:
        payload['text'] = str(text)[:200]
    if show_alert:
        payload['show_alert'] = True
    if url:
        payload['url'] = url
    return tg_api('answerCallbackQuery', payload)


def get_chat_member(chat_id, user_id):
    try:
        return tg_api('getChatMember', {'chat_id': chat_id, 'user_id': int(user_id)}, timeout=15)
    except Exception:
        return None


def is_user_subscribed(user_id, chat_ids=None):
    targets = chat_ids or [NOTICE_CHANNEL_ID, STUDY_CHANNEL_ID]
    missing = []
    for cid in targets:
        member = get_chat_member(cid, user_id)
        status = (member or {}).get('status', '')
        if status not in ('member', 'administrator', 'creator'):
            missing.append(str(cid))
    return (len(missing) == 0), missing


def set_chat_menu_button(url, text='🚀 Open CBT App', chat_id=None):
    payload = {
        'menu_button': {
            'type': 'web_app',
            'text': text,
            'web_app': {'url': url},
        }
    }
    if chat_id:
        payload['chat_id'] = chat_id
    return tg_api('setChatMenuButton', payload)


def set_my_commands(commands, scope=None):
    payload = {'commands': commands}
    if scope:
        payload['scope'] = scope
    return tg_api('setMyCommands', payload)


def pin_chat_message(chat_id, message_id, disable_notification=True):
    return tg_api(
        'pinChatMessage',
        {
            'chat_id': chat_id,
            'message_id': int(message_id),
            'disable_notification': bool(disable_notification),
        },
    )


def set_chat_description(chat_id, description):
    return tg_api(
        'setChatDescription',
        {
            'chat_id': chat_id,
            'description': str(description or '')[:255],
        },
    )
