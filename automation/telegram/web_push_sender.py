"""Server-side Web Push dispatcher for RailwayPrep PRO Official RRB Notice Radar."""

import base64
import json
import os
import re
import tempfile

import requests

DEFAULT_SUPABASE_URL = 'https://xzzupkexiztaustarwff.supabase.co'

SLUG_TO_ZONE_CODE = {
    'ahmedabad': 'ADI',
    'ajmer': 'AII',
    'prayagraj': 'PRYJ',
    'allahabad': 'PRYJ',
    'bengaluru': 'SBC',
    'bhopal': 'BPL',
    'bhubaneswar': 'BBS',
    'bilaspur': 'BSP',
    'chandigarh': 'CDG',
    'chennai': 'MAS',
    'gorakhpur': 'GKP',
    'guwahati': 'GHY',
    'jammu-srinagar': 'SXR',
    'jammu': 'SXR',
    'kolkata': 'KOAA',
    'malda': 'MLDT',
    'mumbai': 'BB',
    'muzaffarpur': 'MFP',
    'patna': 'PNBE',
    'ranchi': 'RNC',
    'secunderabad': 'SC',
    'siliguri': 'SGUJ',
    'thiruvananthapuram': 'TVC',
}


def _b64u_decode(val: str) -> bytes:
    pad = '=' * ((4 - len(val) % 4) % 4)
    return base64.urlsafe_b64decode(val + pad)


def _vapid_raw_to_pem_bytes(priv_b64u: str) -> bytes:
    from cryptography.hazmat.primitives import serialization
    from cryptography.hazmat.primitives.asymmetric import ec

    raw = _b64u_decode(priv_b64u.strip())
    d_int = int.from_bytes(raw, 'big')
    key = ec.derive_private_key(d_int, ec.SECP256R1())
    return key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption(),
    )


def _infer_notice_zone_and_url(item: dict, site_url: str):
    slug = str(item.get('slug') or '').strip().lower()
    if not slug:
        portal = str(item.get('portal_url') or '').lower()
        m = re.search(r'rrb\.indianrailways\.gov\.in/([a-z-]+)', portal)
        if m:
            slug = m.group(1)
    if not slug:
        src = str(item.get('source') or '').lower()
        for k in SLUG_TO_ZONE_CODE:
            if k in src:
                slug = k
                break

    zone_code = SLUG_TO_ZONE_CODE.get(slug, '')
    hay = f"{item.get('headline', '')} {item.get('cen', '')}".lower()
    if any(k in hay for k in ('answer key', 'objection', 'response sheet')):
        target_path = '/tools/rrb-answer-key-calculator'
    elif any(k in hay for k in ('admit card', 'call letter', 'city intimation', 'exam date')):
        target_path = '/tools/rrb-admit-card-links'
    elif slug and zone_code:
        norm_slug = {'allahabad': 'prayagraj', 'jammu': 'jammu-srinagar'}.get(slug, slug)
        target_path = f'/rrb/{norm_slug}'
    else:
        target_path = '/mock-tests'
    return zone_code, f"{site_url.rstrip('/')}{target_path}?utm_source=web_push"


def dispatch_web_push_for_notice(item: dict, site_url: str = 'https://railwayprep.com') -> int:
    sb_url = os.getenv('SUPABASE_URL', '').strip().rstrip('/') or DEFAULT_SUPABASE_URL
    srv_key = os.getenv('SUPABASE_SERVICE_ROLE_KEY', '').strip()
    priv_raw = os.getenv('VAPID_PRIVATE_KEY', '').strip()
    if not (srv_key and priv_raw):
        return 0

    try:
        from pywebpush import webpush, WebPushException
    except ImportError:
        return 0

    try:
        resp = requests.get(
            f'{sb_url}/rest/v1/push_subscriptions',
            params={'is_active': 'eq.true', 'select': 'id,endpoint,p256dh,auth,rrb_zone_code', 'limit': '500'},
            headers={'apikey': srv_key, 'Authorization': f'Bearer {srv_key}'},
            timeout=12,
        )
        if not resp.ok:
            return 0
        subs = resp.json() or []
    except Exception:
        return 0

    if not subs:
        return 0

    notice_zone, target_url = _infer_notice_zone_and_url(item, site_url)
    is_national = bool(item.get('cen')) or not notice_zone
    title = f"{item.get('source') or 'RRB'} Notice Alert"
    body = str(item.get('headline') or 'New Official RRB Notice published!')[:140]
    payload = json.dumps({'title': title, 'body': body, 'url': target_url})

    pem_bytes = _vapid_raw_to_pem_bytes(priv_raw)
    sent = 0
    with tempfile.NamedTemporaryFile(suffix='.pem', delete=True) as tf:
        tf.write(pem_bytes)
        tf.flush()
        for sub in subs:
            sub_zone = str(sub.get('rrb_zone_code') or '').strip().upper()
            if sub_zone and sub_zone != 'ALL' and not is_national and notice_zone and sub_zone != notice_zone:
                continue
            try:
                webpush(
                    subscription_info={
                        'endpoint': sub['endpoint'],
                        'keys': {'p256dh': sub['p256dh'], 'auth': sub['auth']},
                    },
                    data=payload,
                    vapid_private_key=tf.name,
                    vapid_claims={'sub': 'mailto:support@railwayprep.com'},
                    timeout=8,
                )
                sent += 1
            except WebPushException as exc:
                status = getattr(getattr(exc, 'response', None), 'status_code', None)
                if status in (404, 410) and sub.get('id'):
                    try:
                        requests.patch(
                            f"{sb_url}/rest/v1/push_subscriptions",
                            params={'id': f"eq.{sub['id']}"},
                            json={'is_active': False},
                            headers={'apikey': srv_key, 'Authorization': f'Bearer {srv_key}', 'Content-Type': 'application/json'},
                            timeout=6,
                        )
                    except Exception:
                        pass
            except Exception:
                pass
    if sent > 0:
        print(f'WEB_PUSH_SENT: {sent} subscriber(s) for {title}')
    return sent
