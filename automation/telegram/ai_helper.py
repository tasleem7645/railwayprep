"""Optional Free-Tier AI Enhancement Helper for Telegram Channels (@RailwayPrep_Official & @RRB_Alerts_Official).
Gracefully returns None when no AI key is configured or rate-limited — cron scripts never break.
"""

import os
import re
import requests


def _strip_md(text):
    t = re.sub(r'[*_`#]+', '', str(text or ''))
    return re.sub(r'\s+', ' ', t).strip()


def _extract_interactions_text(data):
    if not isinstance(data, dict):
        return ''
    if data.get('output_text'):
        return str(data['output_text']).strip()
    for arr_key in ('outputs', 'steps'):
        items = data.get(arr_key)
        if isinstance(items, list):
            for item in reversed(items):
                if isinstance(item, dict):
                    if item.get('text'):
                        return str(item['text']).strip()
                    content = item.get('content')
                    if isinstance(content, list):
                        parts = [str(p.get('text', '')) for p in content if isinstance(p, dict) and p.get('text')]
                        if parts:
                            return ' '.join(parts).strip()
    return ''


def generate_short_ai_tip(prompt, system_prompt='You are a concise Indian Railway CBT coach. Output plain clean Hinglish in <= 35 words.', timeout=8):
    gemini_key = os.getenv('GEMINI_API_KEY', '').strip()
    sarvam_key = os.getenv('SARVAM_API_KEY', '').strip()
    groq_key = os.getenv('GROQ_API_KEY', '').strip()

    if gemini_key:
        for model in ('gemini-3.5-flash-lite', 'gemini-3.8-flash'):
            try:
                r = requests.post(
                    'https://generativelanguage.googleapis.com/v1beta/interactions',
                    headers={'x-goog-api-key': gemini_key, 'Content-Type': 'application/json'},
                    json={
                        'model': model,
                        'input': prompt,
                        'system_instruction': system_prompt,
                        'store': False,
                        'generation_config': {'max_output_tokens': 160},
                    },
                    timeout=timeout,
                )
                if r.ok:
                    txt = _extract_interactions_text(r.json())
                    if txt:
                        return _strip_md(txt)
            except Exception:
                pass

    if sarvam_key:
        try:
            r = requests.post(
                'https://api.sarvam.ai/v1/chat/completions',
                headers={'api-subscription-key': sarvam_key, 'Content-Type': 'application/json'},
                json={
                    'model': 'sarvam-105b',
                    'messages': [
                        {'role': 'system', 'content': system_prompt},
                        {'role': 'user', 'content': prompt},
                    ],
                    'max_tokens': 160,
                },
                timeout=timeout,
            )
            if r.ok:
                txt = (r.json().get('choices') or [{}])[0].get('message', {}).get('content', '')
                if txt:
                    return _strip_md(txt)
        except Exception:
            pass

    if groq_key:
        try:
            r = requests.post(
                'https://api.groq.com/openai/v1/chat/completions',
                headers={'Authorization': f'Bearer {groq_key}', 'Content-Type': 'application/json'},
                json={
                    'model': 'openai/gpt-oss-20b',
                    'messages': [
                        {'role': 'system', 'content': system_prompt},
                        {'role': 'user', 'content': prompt},
                    ],
                    'max_tokens': 160,
                },
                timeout=timeout,
            )
            if r.ok:
                txt = (r.json().get('choices') or [{}])[0].get('message', {}).get('content', '')
                if txt:
                    return _strip_md(txt)
        except Exception:
            pass

    return None


def generate_poll_trick_tip(question, answer_text):
    tip = generate_short_ai_tip(
        f"Give a 1-sentence 5-second exam shortcut or -0.33 trap alert in Hinglish (max 150 chars) for:\nQ: {question[:300]}\nAns: {answer_text[:120]}"
    )
    if tip and len(tip) > 190:
        tip = tip[:187] + '...'
    return tip


def generate_capsule_mnemonic(title, points):
    pts = '; '.join(points[:4])
    return generate_short_ai_tip(
        f"Create 1 memorable funny/easy Hinglish memory trick (max 25 words) to remember:\n{title}\nPoints: {pts[:350]}"
    )


def decode_notice_key_points(headline, source):
    txt = generate_short_ai_tip(
        f"In 2 crisp short Hinglish phrases separated by ' | ' (no numbering, max 28 words total), tell students what action/eligibility to check for this RRB notice:\n{headline[:260]} ({source})"
    )
    if not txt:
        return []
    return [p.strip() for p in txt.split('|') if p.strip()][:2]
