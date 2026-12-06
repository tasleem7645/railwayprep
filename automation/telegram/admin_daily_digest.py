"""Nightly 09:00 PM IST Telegram Business & Income Digest for RailwayPrep PRO Admin."""

import argparse
from datetime import datetime, timedelta, timezone
import hashlib
import os
import sys
from pathlib import Path
import requests

sys.path.insert(0, str(Path(__file__).resolve().parent))
from tg_client import ADMIN_CHAT_ID, BOT_TOKEN, SITE_URL  # noqa: E402

IST = timezone(timedelta(hours=5, minutes=30))


def to_ist_date(iso_str: str) -> str:
    if not iso_str:
        return ''
    try:
        clean = iso_str.replace('Z', '+00:00')
        return datetime.fromisoformat(clean).astimezone(IST).strftime('%Y-%m-%d')
    except Exception:
        return str(iso_str)[:10]


def fetch_table(sb_url: str, sb_key: str, table: str, select: str) -> list:
    url = f"{sb_url.rstrip('/')}/rest/v1/{table}?select={select}&limit=5000"
    headers = {'apikey': sb_key, 'Authorization': f'Bearer {sb_key}'}
    r = requests.get(url, headers=headers, timeout=20)
    if not r.ok:
        return []
    return r.json() if isinstance(r.json(), list) else []


def send_admin_digest(dry_run: bool = False):
    sb_url = os.getenv('SUPABASE_URL', '').strip()
    sb_key = os.getenv('SUPABASE_SERVICE_ROLE_KEY', '').strip()
    wh_secret = os.getenv('TELEGRAM_ADMIN_WEBHOOK_SECRET', '').strip()
    admin_token = os.getenv('TELEGRAM_ADMIN_BOT_TOKEN', '').strip() or BOT_TOKEN

    if not (sb_url and sb_key):
        if (wh_secret or admin_token) and not dry_run:
            edge_base = (sb_url or 'https://xzzupkexiztaustarwff.supabase.co').rstrip('/')
            digest_sig = (
                hashlib.sha256(f'{admin_token}:railwayprep-digest'.encode('utf-8')).hexdigest()[:48]
                if admin_token
                else ''
            )
            hdrs = {'Content-Type': 'application/json'}
            if wh_secret:
                hdrs['x-telegram-bot-api-secret-token'] = wh_secret
            if digest_sig:
                hdrs['x-admin-digest-secret'] = digest_sig
            r = requests.post(
                f'{edge_base}/functions/v1/telegram-notify',
                headers=hdrs,
                json={'mode': 'send_digest'},
                timeout=20,
            )
            print('ADMIN_DIGEST_EDGE:', r.status_code, r.text[:200])
            return
        print('ADMIN_DIGEST: SUPABASE_SERVICE_ROLE_KEY & TELEGRAM_ADMIN_WEBHOOK_SECRET not set — skipping.')
        return
    if not (admin_token and ADMIN_CHAT_ID):
        print('ADMIN_DIGEST: Bot token / ADMIN_CHAT_ID missing — skipping.')
        return

    today_ist = datetime.now(IST).strftime('%Y-%m-%d')
    profiles = fetch_table(sb_url, sb_key, 'profiles', 'id,pass_pro_plan,created_at')
    payments = fetch_table(sb_url, sb_key, 'pass_pro_payments', 'id,amount,status,created_at,verified_at')
    reports = fetch_table(sb_url, sb_key, 'question_reports', 'id,status')

    today_users = sum(1 for u in profiles if to_ist_date(u.get('created_at', '')) == today_ist)
    paid_users = sum(1 for u in profiles if u.get('pass_pro_plan') == 'paid')

    approved_pays = [p for p in payments if p.get('status') == 'approved']
    pending_pays = [p for p in payments if p.get('status') == 'pending']
    today_income = sum(
        float(p.get('amount') or 0)
        for p in approved_pays
        if to_ist_date(p.get('verified_at') or p.get('created_at', '')) == today_ist
    )
    total_income = sum(float(p.get('amount') or 0) for p in approved_pays)
    open_reports = sum(1 for r in reports if r.get('status') == 'open')

    now_label = datetime.now(IST).strftime('%d %b %Y, %I:%M %p IST')
    msg = (
        f"🌙 <b>RailwayPrep PRO — Nightly Business Digest</b>\n"
        f"🗓 <i>{now_label}</i>\n\n"
        f"👥 <b>Students CRM:</b>\n"
        f"• Today's New Signups: <b>{today_users}</b>\n"
        f"• Total Registered: <b>{len(profiles)}</b> (VIP Paid: <b>{paid_users}</b>)\n\n"
        f"💰 <b>Revenue &amp; Income Proof:</b>\n"
        f"• Today's Approved Income: <b>₹{int(today_income)}</b>\n"
        f"• Total Settled Revenue: <b>₹{int(total_income)}</b> ({len(approved_pays)} txns)\n"
        f"• Pending UTR Queue: <b>{len(pending_pays)}</b>\n\n"
        f"🚩 <b>Open Question Reports:</b> <b>{open_reports}</b>\n"
    )

    if pending_pays:
        msg += "\n👉 Tap /pending inside Admin Bot or check website Admin Queue to approve."

    if dry_run:
        print('DRY_RUN_DIGEST:\n', msg)
        return

    resp = requests.post(
        f'https://api.telegram.org/bot{admin_token}/sendMessage',
        json={
            'chat_id': ADMIN_CHAT_ID,
            'text': msg,
            'parse_mode': 'HTML',
            'disable_web_page_preview': True,
            'reply_markup': {
                'inline_keyboard': [
                    [{'text': '🌐 Open RailwayPrep Admin', 'url': f'{SITE_URL}/?utm_source=tg_digest&utm_medium=telegram'}]
                ]
            },
        },
        timeout=20,
    )
    print('ADMIN_DIGEST_SENT:', resp.status_code, resp.text[:160])


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--dry-run', action='store_true')
    args = ap.parse_args()
    send_admin_digest(dry_run=args.dry_run)
