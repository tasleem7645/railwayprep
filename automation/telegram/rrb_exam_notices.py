"""Real-time Official 21-RRB Notice Radar, Newspaper/PIB/FreeJobAlert Feed & Visual PDF Dispatcher.

Zero-stale-spam guarantee:
1. Primary layer scrapes all 21 official RRB boards (rrb.indianrailways.gov.in/<slug>) across
   Pre-Exam (notifications), Exam (E-Call Letters / City Slip), and Post-Exam (Objection / Result / Cut-Off).
2. Secondary layer monitors strictly <= 36h Railway breaking news (Google News HI/EN `when:1d`,
   FreeJobAlert Railway table with dd/mm/yyyy validation, PIB Railways RSS).
3. Strictly drops undated items, items older than max-age cutoff, IBPS/Bank false positives, and SEO clickbait.
4. Downloads official RRB PDFs, renders a branded Page-1 PNG preview via pdftoppm + Pillow,
   dispatches Photo + Official PDF document, and cross-links contextual RailwayPrep PRO mock/rank CTAs.
"""

import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
import glob
import hashlib
import html
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
from urllib.parse import quote, quote_plus
import feedparser
import requests
import urllib3

from tg_client import (
    CHANNEL_ID,
    LIVE_CACHE_FILE,
    NOTICE_CHANNEL_ID,
    PUBLIC_LIVE_CACHE_FILE,
    SITE_URL,
    load_state,
    save_state,
    send_document,
    send_message,
    send_photo,
    truncate_telegram_text,
    visible_utf16_len,
)
from ai_helper import decode_notice_key_points
from web_push_sender import dispatch_web_push_for_notice

urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

IST = timezone(timedelta(hours=5, minutes=30))
RRB_BASE = 'https://rrb.indianrailways.gov.in'
SUPABASE_EDGE_ANON_KEY = os.getenv('SUPABASE_ANON_KEY', '').strip() or 'sb_publishable_ZfuiNOVgwfPbafSTWO5yhg_mxuKZAdU'
_ENV_PROXY = os.getenv('RRB_PROXY_URL', '').strip()
RRB_PROXY_CANDIDATES = list(dict.fromkeys(
    p for p in (
        _ENV_PROXY,
        'https://xzzupkexiztaustarwff.supabase.co/functions/v1/rrb-proxy',
        f"{SITE_URL.rstrip('/')}/api/rrb-proxy",
    ) if p
))
RRB_PROXY_URL = RRB_PROXY_CANDIDATES[0]

RRB_BOARDS = [
    ('ahmedabad', 'RRB Ahmedabad'),
    ('ajmer', 'RRB Ajmer'),
    ('prayagraj', 'RRB Prayagraj'),
    ('bengaluru', 'RRB Bengaluru'),
    ('bhopal', 'RRB Bhopal'),
    ('bhubaneswar', 'RRB Bhubaneswar'),
    ('bilaspur', 'RRB Bilaspur'),
    ('chandigarh', 'RRB Chandigarh'),
    ('chennai', 'RRB Chennai'),
    ('gorakhpur', 'RRB Gorakhpur'),
    ('guwahati', 'RRB Guwahati'),
    ('jammu', 'RRB Jammu-Srinagar'),
    ('kolkata', 'RRB Kolkata'),
    ('malda', 'RRB Malda'),
    ('mumbai', 'RRB Mumbai'),
    ('muzaffarpur', 'RRB Muzaffarpur'),
    ('patna', 'RRB Patna'),
    ('ranchi', 'RRB Ranchi'),
    ('secunderabad', 'RRB Secunderabad'),
    ('siliguri', 'RRB Siliguri'),
    ('thiruvananthapuram', 'RRB Thiruvananthapuram'),
]

NEWS_FEEDS = [
    (
        'Google News HI (24h)',
        f"https://news.google.com/rss/search?q={quote_plus('(\"रेलवे भर्ती\" OR \"आरआरबी\" OR \"रेलवे बोर्ड\" OR \"एनटीपीसी\" OR \"ग्रुप डी\" OR \"एएलपी\") (नोटिस OR स्टेटस OR एडमिट OR रिजल्ट OR कटऑफ OR कोटा OR वैकेंसी OR परीक्षा) when:1d')}&hl=hi-IN&gl=IN&ceid=IN:hi",
    ),
    (
        'Google News EN (24h)',
        f"https://news.google.com/rss/search?q={quote_plus('(RRB OR RRC OR \"Railway Board\" OR \"Railway Recruitment\") (notice OR status OR \"admit card\" OR \"city intimation\" OR \"answer key\" OR result OR cutoff OR vacancy OR RBE OR quota OR schedule) when:1d')}&hl=en-IN&gl=IN&ceid=IN:en",
    ),
    (
        'PIB Railways',
        'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3',
    ),
]

RAILWAY_POSITIVE_RE = re.compile(
    r'(\brrb\b|\brrc\b|\brpf\b|\brbe\b|railway|\bdfccil\b|\bmrvc\b|\bmaha ?metro\b|\bdmrc\b|आरआरबी|रेलवे|एनटीपीसी|ग्रुप डी|एएलपी|लोको पायलट)',
    re.I,
)

ACTION_POSITIVE_RE = re.compile(
    r'(notification|vacancy|vacancies|recruitment|admit ?card|hall ?ticket|e-?call ?letter|city ?intimation|application ?status|exam ?date|schedule|re-?schedule|answer ?key|objection|result|cut ?off|cutoff|score ?card|scorecard|selection ?list|pet\b|pst\b|document ?verification|\bdv\b|corrigendum|enhancement|quota|\brbe\b|नोटिस|नोटिफिकेशन|भर्ती|वैकेंसी|एडमिट|स्टेटस|परीक्षा|आंसर|रिजल्ट|कटऑफ|कोटा|संशोधन)',
    re.I,
)

NOISE_REJECT_RE = re.compile(
    r'(\bibps\b|\brssb\b|\brsmssb\b|rajasthan cet|\bcet 12th\b|\bcet graduation\b|gramin bank|regional rural bank|office assistant|officer scale|bank po|bank clerk|\bsbi po\b|\bsbi clerk\b|\bhprca\b|\bcsir net\b|\bagniveer\b|army rally|recruitment fraud|booked for.*fraud|\bfraud\b|\barrested\b|accident|derail|crash|ticket price|vande bharat food|freight|share price|stock market|infinity offer|mahapack|coupon|testbook pass|course price|best books|preparation tips|how to prepare|salary and job profile|station name.*change|बदलेगा नाम)',
    re.I,
)

ZONE_SPECIFIC_CATEGORIES = ('exam results', 'selection list', 'cut off', 'cutoff', 'dv', 'document verification')

UA_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    'Accept-Language': 'en-IN,en;q=0.9,hi;q=0.8',
}


def clean_text(raw_html):
    txt = re.sub(r'<[^>]+>', ' ', raw_html or '')
    return re.sub(r'\s+', ' ', html.unescape(txt)).strip()


def make_uid(*parts):
    joined = '|'.join(re.sub(r'\s+', ' ', str(p or '').lower()).strip() for p in parts)
    return hashlib.sha1(joined.encode('utf-8')).hexdigest()[:16]


def parse_dd_mm_yyyy_ist(s):
    m = re.search(r'(\d{2})[-/](\d{2})[-/](20\d{2})', str(s or ''))
    if not m:
        return None
    d, mo, y = int(m.group(1)), int(m.group(2)), int(m.group(3))
    # End-of-day IST so date-only official notices remain valid cleanly across full 48-60h window
    return datetime(y, mo, d, 23, 59, tzinfo=IST).astimezone(timezone.utc)


def parse_rss_dt_utc(entry):
    raw = (entry.get('published') or entry.get('updated') or '').strip()
    if raw:
        try:
            dt = parsedate_to_datetime(raw)
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            return dt.astimezone(timezone.utc)
        except Exception:
            pass
    st = entry.get('published_parsed') or entry.get('updated_parsed')
    if st:
        return datetime(*st[:6], tzinfo=timezone.utc)
    return None


def is_within_age(dt_utc, max_hours, now_utc=None):
    if dt_utc is None:
        return False
    now_utc = now_utc or datetime.now(timezone.utc)
    age_sec = (now_utc - dt_utc).total_seconds()
    return -7200 <= age_sec <= max_hours * 3600


def detect_exam_tag(text):
    t = (text or '').lower()
    if '06/2026' in t or '05/2025' in t or 'ntpc' in t or 'station master' in t or 'goods train manager' in t or 'train manager' in t or 'गुड्स ट्रेन मैनेजर' in t or 'ट्रेन मैनेजर' in t or 'एनटीपीसी' in t:
        return 'ntpc'
    if '01/2025' in t or '01/2026' in t or 'alp' in t or 'loco pilot' in t or 'एएलपी' in t or 'cbat' in t:
        return 'alp'
    if '09/2025' in t or '08/2024' in t or '10/2026' in t or 'group d' in t or 'level-1' in t or 'level 1' in t or 'ग्रुप डी' in t or 'rrc' in t:
        return 'groupd'
    if '02/2026' in t or 'technician' in t or 'टेक्नीशियन' in t:
        return 'technician'
    if '04/2026' in t or '03/2024' in t or 'rrb je' in t or 'je, dms' in t:
        return 'je'
    if '05/2026' in t or 'paramedical' in t or 'पैरामेडिकल' in t:
        return 'paramedical'
    if '09/2026' in t or 'isolated' in t or 'rpf' in t:
        return 'isolated_rpf'
    return 'railway'


def compute_event_fingerprint(title, dt_utc):
    blob = (title or '').lower()
    exam = detect_exam_tag(blob)
    if 'application status' in blob or 'स्टेटस' in blob:
        ev = 'app_status'
    elif 'admit card' in blob or 'e-call' in blob or 'call letter' in blob or 'एडमिट' in blob:
        ev = 'admit_card'
    elif 'city intimation' in blob or 'एग्जाम सिटी' in blob:
        ev = 'city_slip'
    elif 'answer key' in blob or 'objection tracker' in blob or 'response sheet' in blob or 'आंसर' in blob:
        ev = 'answer_key'
    elif 'result' in blob or 'selection list' in blob or 'रिजल्ट' in blob:
        ev = 'result'
    elif 'cut off' in blob or 'cutoff' in blob or 'कटऑफ' in blob:
        ev = 'cutoff'
    elif 'quota' in blob or 'कोटा' in blob or 'सीधी भर्ती' in blob or 'goods train manager' in blob or 'गुड्स ट्रेन मैनेजर' in blob:
        ev = 'quota_update'
    elif 'corrigendum' in blob or 'extension' in blob or 'enhancement' in blob:
        ev = 'corrigendum'
    elif 'exam date' in blob or 'schedule' in blob or 'परीक्षा' in blob:
        ev = 'exam_date'
    else:
        ev = re.sub(r'[^a-z0-9]+', '_', blob)[:32]
    day_bucket = dt_utc.astimezone(IST).strftime('%Y-%m-%d') if dt_utc else 'unknown'
    return f"{exam}:{ev}:{day_bucket}"


def _curl_fetch_bytes(url, referer, cookie_jar, max_time=14):
    """Fallback HTTP/1.1 fetch via system curl + shared cookie jar (when urllib3 fails)."""
    if not shutil.which('curl'):
        return None
    try:
        res = subprocess.run(
            [
                'curl', '-skL', '--http1.1',
                '--connect-timeout', '6', '--max-time', str(max_time),
                '-A', UA_HEADERS['User-Agent'],
                '-H', f'Accept-Language: {UA_HEADERS["Accept-Language"]}',
                '-H', f'Referer: {referer}',
                '-c', str(cookie_jar), '-b', str(cookie_jar),
                url,
            ],
            capture_output=True,
            timeout=max_time + 3,
        )
        if res.returncode == 0 and res.stdout:
            return res.stdout
    except Exception:
        pass
    return None


def _parse_tab_rows(tab_html, slug, board_name, portal_url, max_age_hours, now_utc):
    """Parse notice rows from an official RRB /getdata HTML table fragment."""
    found = []
    if not tab_html or 'Request Rejected' in tab_html:
        return found
    for row_html in re.findall(r'<tr[^>]*>(.*?)</tr>', tab_html, re.S | re.I)[1:]:
        tds = [clean_text(td) for td in re.findall(r'<td[^>]*>(.*?)</td>', row_html, re.S | re.I)]
        if len(tds) < 5:
            continue
        cen, category, title, pub_str = tds[1], tds[2], tds[3], tds[4]
        dt_utc = parse_dd_mm_yyyy_ist(pub_str)
        if not is_within_age(dt_utc, max_age_hours, now_utc):
            continue

        pdfs = []
        for opt_val, opt_lbl in re.findall(r'<option[^>]+value="([^"]+)"[^>]*>(.*?)</option>', row_html, re.S | re.I):
            if '.pdf' in opt_val.lower() or '/-/image/' in opt_val.lower():
                full_pdf = opt_val if opt_val.startswith('http') else f'{RRB_BASE}{quote(opt_val, safe="/:-_.()~")}'
                lbl = clean_text(opt_lbl) or 'Notice PDF'
                pdfs.append((lbl, full_pdf))

        ext_links = re.findall(r"confirmAndOpen\(['\"]([^'\"]+)['\"]\)", row_html)
        ext_links = [u.replace('//EForms', '/EForms') for u in ext_links]

        found.append({
            'kind': 'official_rrb',
            'slug': slug,
            'board': board_name,
            'cen': cen,
            'category': category,
            'title': title,
            'pub_str': pub_str,
            'dt_utc': dt_utc,
            'portal_url': portal_url,
            'pdfs': pdfs,
            'ext_links': ext_links,
        })
    return found


def fetch_board_recent_rows(slug, board_name, max_age_hours, now_utc, use_curl=False):
    """Fetch recent notices for one official RRB board via warm session + getdata."""
    portal_url = f'{RRB_BASE}/{slug}'
    found = []

    def get_text_with_mode(url, s=None, cookie_jar=None):
        if use_curl and cookie_jar is not None:
            raw = _curl_fetch_bytes(url, portal_url, cookie_jar, max_time=12)
            return raw.decode('utf-8', errors='replace') if raw else ''
        r = s.get(url, timeout=(6, 11))
        return r.text if r.status_code == 200 else ''

    s = requests.Session()
    s.headers.update({**UA_HEADERS, 'Referer': portal_url, 'Connection': 'keep-alive'})
    s.verify = False
    try:
        with tempfile.TemporaryDirectory() as jar_dir:
            cookie_jar = Path(jar_dir) / 'cookies.txt'
            html0 = get_text_with_mode(portal_url, s=s, cookie_jar=cookie_jar)
            if 'notificationsCollectData' not in html0:
                return found

            # Collect distinct /getdata?... links on homepage whose date badge is within max_age_hours
            cat_links = {}
            for href, inner in re.findall(r'<a[^>]+href="(/getdata\?[^"]+)"[^>]*>(.*?)</a>', html0, re.S | re.I):
                dt_m = re.search(r'\((\d{2}-\d{2}-20\d{2})\)', inner)
                if not dt_m:
                    continue
                dt_utc = parse_dd_mm_yyyy_ist(dt_m.group(1))
                if not is_within_age(dt_utc, max_age_hours, now_utc):
                    continue
                cat_links[html.unescape(href)] = dt_utc

            for rel_href in list(cat_links.keys())[:6]:
                q_part = rel_href.replace(' ', '%20')
                tab_html = get_text_with_mode(f'{RRB_BASE}{q_part}', s=s, cookie_jar=cookie_jar)
                found.extend(_parse_tab_rows(tab_html, slug, board_name, portal_url, max_age_hours, now_utc))
    except Exception as e:
        print(f'RRB board warn ({slug}): {type(e).__name__}')
    return found


def _proxy_headers(proxy_url):
    headers = {**UA_HEADERS}
    if '.supabase.co/functions/' in (proxy_url or ''):
        headers['x-region'] = 'ap-south-1'
        if SUPABASE_EDGE_ANON_KEY:
            headers['apikey'] = SUPABASE_EDGE_ANON_KEY
            if SUPABASE_EDGE_ANON_KEY.startswith('eyJ'):
                headers['Authorization'] = f'Bearer {SUPABASE_EDGE_ANON_KEY}'
    return headers


def fetch_board_via_proxy(slug, board_name, max_age_hours, now_utc, proxy_url=RRB_PROXY_URL):
    """Fetch recent notices for one official RRB board via regional/edge proxy."""
    portal_url = f'{RRB_BASE}/{slug}'
    found = []
    if not proxy_url:
        return found
    try:
        r = requests.get(
            proxy_url,
            params={'mode': 'board', 'slug': slug, 'hours': str(int(max_age_hours))},
            headers=_proxy_headers(proxy_url),
            timeout=(8, 22),
        )
        if r.status_code != 200:
            return found
        data = r.json()
        if not data.get('ok'):
            return found
        for tab in data.get('tabs') or []:
            found.extend(_parse_tab_rows(tab.get('html', ''), slug, board_name, portal_url, max_age_hours, now_utc))
    except Exception as e:
        print(f'RRB proxy warn ({slug}): {type(e).__name__}')
    return found


def fetch_all_official_rrb(max_age_hours=48):
    now_utc = datetime.now(timezone.utc)
    raw_rows = []
    # Quick single-board connectivity probe (avoids multi-minute hang if runner IP is blocked)
    use_curl = False
    use_proxy = False
    active_proxy_url = ''
    probe_ok = False
    try:
        r_chk = requests.get(f'{RRB_BASE}/chandigarh', headers=UA_HEADERS, timeout=(6, 10), verify=False)
        probe_ok = r_chk.status_code == 200 and 'notificationsCollectData' in r_chk.text
    except Exception:
        pass
    if not probe_ok:
        with tempfile.TemporaryDirectory() as td:
            raw_chk = _curl_fetch_bytes(f'{RRB_BASE}/chandigarh', f'{RRB_BASE}/chandigarh', Path(td) / 'c.txt', max_time=10)
            if raw_chk and b'notificationsCollectData' in raw_chk:
                probe_ok = True
                use_curl = True
    if not probe_ok and RRB_PROXY_CANDIDATES:
        for candidate_proxy in RRB_PROXY_CANDIDATES:
            for proxy_probe_slug in ('ahmedabad', 'bengaluru', 'chandigarh'):
                try:
                    r_px = requests.get(
                        candidate_proxy,
                        params={'mode': 'board', 'slug': proxy_probe_slug, 'hours': str(int(max_age_hours))},
                        headers=_proxy_headers(candidate_proxy),
                        timeout=(8, 16),
                    )
                    if r_px.status_code == 200 and 'application/json' in (r_px.headers.get('content-type') or '') and r_px.json().get('ok'):
                        probe_ok = True
                        use_proxy = True
                        active_proxy_url = candidate_proxy
                        print(f'Direct RRB blocked — using proxy ({candidate_proxy}) via {proxy_probe_slug} for 21-RRB scan!')
                        break
                    print(f'RRB proxy probe ({candidate_proxy.split("/")[2]}:{proxy_probe_slug}): http={r_px.status_code}')
                    if r_px.status_code in (401, 404):
                        break
                except Exception as e_px:
                    print(f'RRB proxy probe warn ({proxy_probe_slug}): {type(e_px).__name__}')
            if probe_ok:
                break

    if not probe_ok:
        print('Official RRB portal unreachable from current runner IP — using fresh news/FreeJobAlert/PIB feeds.')
        return []

    fetcher = (
        (lambda s, n, h, dt: fetch_board_via_proxy(s, n, h, dt, active_proxy_url))
        if use_proxy
        else (lambda s, n, h, dt: fetch_board_recent_rows(s, n, h, dt, use_curl))
    )
    pool = ThreadPoolExecutor(max_workers=4)
    try:
        futs = [pool.submit(fetcher, slug, name, max_age_hours, now_utc) for slug, name in RRB_BOARDS]
        try:
            for f in as_completed(futs, timeout=28):
                raw_rows.extend(f.result())
        except TimeoutError:
            print('Official RRB scan hit 28s time budget; continuing with boards already fetched.')
    finally:
        pool.shutdown(wait=False, cancel_futures=True)

    # Deduplicate central notices posted identically across 21 zones while preserving zone-specific Result/Cut-Off PDFs
    grouped = {}
    for row in raw_rows:
        norm_title = re.sub(r'\b(hindi version|english version|hindi|english)\b', '', row['title'].lower())
        norm_title = re.sub(r'[^a-z0-9]+', ' ', norm_title).strip()
        is_zone_specific = any(z in row['category'].lower() or z in norm_title for z in ZONE_SPECIFIC_CATEGORIES)
        g_key = f"{row['cen']}|{norm_title}|{row['pub_str']}|{row['slug'] if is_zone_specific else 'central'}"
        if g_key not in grouped:
            grouped[g_key] = {
                **row,
                'boards': [row['board']],
                'pdfs_map': {lbl: url for lbl, url in row['pdfs']},
                'all_ext': list(row['ext_links']),
                'is_zone_specific': is_zone_specific,
            }
        else:
            g = grouped[g_key]
            if row['board'] not in g['boards']:
                g['boards'].append(row['board'])
            for lbl, url in row['pdfs']:
                if lbl not in g['pdfs_map']:
                    g['pdfs_map'][lbl] = url
            for u in row['ext_links']:
                if u not in g['all_ext']:
                    g['all_ext'].append(u)
            # Prefer English wording cleanly if first variant was "(hindi version)"
            if 'hindi version' in g['title'].lower() and 'english' in row['title'].lower():
                g['title'] = re.sub(r'\s*\((?:English|hindi version)\)\s*', '', row['title'], flags=re.I).strip()

    items = []
    for g_key, g in grouped.items():
        clean_title = re.sub(r'\s*\((?:English|hindi version)\)\s*$', '', g['title'], flags=re.I).strip()
        board_label = g['boards'][0] if len(g['boards']) == 1 else f"All {len(g['boards'])} Official RRBs"
        items.append({
            'uid': make_uid('official', g['cen'], clean_title, g['pub_str'], g['slug'] if g['is_zone_specific'] else 'central'),
            'event_fp': compute_event_fingerprint(f"CEN {g['cen']} {g['category']} {clean_title}", g['dt_utc']),
            'kind': 'official_rrb',
            'slug': g['slug'],
            'use_proxy': use_proxy,
            'proxy_url': active_proxy_url,
            'cen': g['cen'],
            'category': g['category'],
            'headline': f"CEN {g['cen']}: {clean_title}",
            'source': board_label,
            'link': g['all_ext'][0] if g['all_ext'] else (list(g['pdfs_map'].values())[0] if g['pdfs_map'] else g['portal_url']),
            'portal_url': g['portal_url'],
            'ext_link': g['all_ext'][0] if g['all_ext'] else '',
            'pdfs_map': g['pdfs_map'],
            'published': g['pub_str'],
            'dt_utc': g['dt_utc'],
            'priority': 1,
        })
    return items


def _parse_freejobalert_html(page_html, max_age_hours, now_utc):
    items = []
    for row_html in re.findall(r'<tr[^>]*>(.*?)</tr>', page_html or '', re.S | re.I):
        tds_raw = re.findall(r'<td[^>]*>(.*?)</td>', row_html, re.S | re.I)
        if len(tds_raw) < 3:
            continue
        tds = [clean_text(c) for c in tds_raw]
        dt_utc = parse_dd_mm_yyyy_ist(tds[0])
        if not is_within_age(dt_utc, max_age_hours, now_utc):
            continue
        row_blob = ' | '.join(tds)
        if NOISE_REJECT_RE.search(row_blob) or not RAILWAY_POSITIVE_RE.search(row_blob):
            continue
        link_m = re.search(r'href="(https?://[^"]+)"', row_html)
        if not link_m:
            continue
        headline = ' — '.join(c for c in tds[1:4] if c)
        items.append({
            'uid': make_uid('fja', headline, tds[0]),
            'event_fp': compute_event_fingerprint(headline, dt_utc),
            'kind': 'portal_news',
            'cen': '',
            'category': 'Railway Vacancy / Notice',
            'headline': headline[:180],
            'source': 'FreeJobAlert Railway',
            'link': link_m.group(1),
            'portal_url': 'https://www.freejobalert.com/railway-jobs/',
            'ext_link': '',
            'pdfs_map': {},
            'published': tds[0],
            'dt_utc': dt_utc,
            'priority': 2,
        })
    return items


def fetch_freejobalert_railway(max_age_hours=36):
    now_utc = datetime.now(timezone.utc)
    try:
        r = requests.get('https://www.freejobalert.com/railway-jobs/', headers=UA_HEADERS, timeout=12)
        if r.status_code == 200:
            return _parse_freejobalert_html(r.text, max_age_hours, now_utc)
    except Exception as e:
        print('FreeJobAlert direct warn:', type(e).__name__)
    for p_url in RRB_PROXY_CANDIDATES:
        try:
            rp = requests.get(p_url, params={'mode': 'freejobalert'}, headers=_proxy_headers(p_url), timeout=14)
            if rp.status_code == 200 and 'application/json' in (rp.headers.get('content-type') or ''):
                payload = rp.json()
                if payload.get('ok'):
                    return _parse_freejobalert_html(payload.get('html', ''), max_age_hours, now_utc)
        except Exception as ep:
            print('FreeJobAlert proxy warn:', type(ep).__name__)
    return []


def fetch_fresh_news_feeds(max_age_hours=36):
    items = []
    now_utc = datetime.now(timezone.utc)
    for src_tag, url in NEWS_FEEDS:
        try:
            r = requests.get(url, headers=UA_HEADERS, timeout=12)
            parsed = feedparser.parse(r.content)
            for entry in parsed.entries[:25]:
                title = (entry.get('title') or '').strip()
                link = (entry.get('link') or '').strip()
                summary = clean_text(entry.get('summary') or '')
                if not title or not link:
                    continue
                dt_utc = parse_rss_dt_utc(entry)
                if not is_within_age(dt_utc, max_age_hours, now_utc):
                    continue
                blob = f'{title} {summary}'
                if NOISE_REJECT_RE.search(blob):
                    continue
                if not (RAILWAY_POSITIVE_RE.search(blob) and ACTION_POSITIVE_RE.search(blob)):
                    continue

                parts = title.rsplit(' - ', 1)
                headline = parts[0].strip()
                publisher = parts[1].strip() if len(parts) == 2 else src_tag
                ist_str = dt_utc.astimezone(IST).strftime('%d %b %Y, %H:%M IST')
                items.append({
                    'uid': make_uid('news', headline, link),
                    'event_fp': compute_event_fingerprint(headline, dt_utc),
                    'kind': 'news',
                    'cen': '',
                    'category': 'Railway Breaking Update',
                    'headline': headline,
                    'source': publisher,
                    'link': link,
                    'portal_url': link,
                    'ext_link': '',
                    'pdfs_map': {},
                    'published': ist_str,
                    'dt_utc': dt_utc,
                    'priority': 3,
                })
        except Exception as e:
            print(f'News feed warn ({src_tag}): {e}')
    return items


def render_pdf_preview_png(pdf_path, out_png_path, badge_title):
    """Render Page 1 of an official RRB PDF with pdftoppm and add a crisp RailwayPrep header/footer."""
    if not shutil.which('pdftoppm'):
        return False
    try:
        from PIL import Image, ImageDraw, ImageFont

        with tempfile.TemporaryDirectory() as td:
            prefix = os.path.join(td, 'pg')
            subprocess.run(
                ['pdftoppm', '-png', '-r', '135', '-f', '1', '-l', '1', str(pdf_path), prefix],
                check=True,
                timeout=15,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            pages = sorted(glob.glob(f'{prefix}*.png'))
            if not pages:
                return False
            src = Image.open(pages[0]).convert('RGB')
            # Clamp extreme widths while staying crisp
            max_w = 1400
            if src.width > max_w:
                new_h = int(src.height * (max_w / src.width))
                src = src.resize((max_w, new_h), Image.Resampling.LANCZOS)

            top_h, bot_h = 32, 28
            canvas = Image.new('RGB', (src.width, src.height + top_h + bot_h), '#FFFFFF')
            canvas.paste(src, (0, top_h))
            draw = ImageDraw.Draw(canvas)
            draw.rectangle([0, 0, canvas.width, top_h], fill='#0F172A')
            draw.rectangle([0, canvas.height - bot_h, canvas.width, canvas.height], fill='#115E59')

            font_hdr = ImageFont.load_default()
            font_ftr = font_hdr
            for fpath in (
                '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
                '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
                '/system/fonts/Roboto-Bold.ttf',
            ):
                if os.path.exists(fpath):
                    try:
                        font_hdr = ImageFont.truetype(fpath, 16)
                        font_ftr = ImageFont.truetype(fpath, 14)
                        break
                    except Exception:
                        pass

            draw.text((14, 7), f'VERIFIED OFFICIAL RRB NOTICE  •  {badge_title[:48]}  •  @RRB_Alerts_Official', fill='#FBBF24', font=font_hdr)
            draw.text(
                (14, canvas.height - bot_h + 6),
                'Free CBT Mock & Solved PYQs: railwayprep.com   |   Join Alerts: @RRB_Alerts_Official',
                fill='#ECFEFF',
                font=font_ftr,
            )
            canvas.save(out_png_path, format='PNG', optimize=True)
            return True
    except subprocess.TimeoutExpired:
        print('PDF render warn: pdftoppm timed out (>15s), falling back to text+PDF.')
        return False
    except Exception as e:
        print('PDF render warn:', e)
        return False


def extract_pdf_key_points(pdf_path, max_points=3):
    """Extract up to 3 complete high-signal factual sentences/bullets from Page 1 via pdftotext."""
    if not shutil.which('pdftotext'):
        return []
    try:
        res = subprocess.run(
            ['pdftotext', '-f', '1', '-l', '1', str(pdf_path), '-'],
            capture_output=True,
            text=True,
            timeout=6,
        )
        if res.returncode != 0 or not res.stdout:
            return []
        skip_re = re.compile(
            r'^(government of india|ministry of railways|railway recruitment boards?|centralised employment notice|notice\s*$|cen\s*no\.?|\[various posts|website|page\s*\d+|dated?\s*[:\-]?\s*$)|beware of touts|illegal consideration|refer only to the official websites|unauthenticated sources',
            re.I,
        )
        signal_re = re.compile(
            r'(20\d{2}|january|february|march|april|may|june|july|august|september|october|november|december|tentative|schedule|cbt|shift|exam ?date|admit|e-?call|city intimation|shortlist|panel|cut ?off|cutoff|dv|medical|objection|answer key|vacancy|vacancies|portal|अभ्यर्थी|परीक्षा|तिथि)',
            re.I,
        )
        # Rejoin wrapped PDF prose lines into logical paragraphs/numbered clauses
        blocks = re.split(r'\n\s*\n|(?=\n\s*(?:\d+\.|[•\-●🔹])\s+)', res.stdout)
        points = []
        seen_norm = set()
        for raw_blk in blocks:
            blk = re.sub(r'\s+', ' ', raw_blk).strip(' :-•|')
            if len(blk) < 30:
                continue
            if skip_re.search(blk):
                continue
            if not signal_re.search(blk):
                continue
            # Trim cleanly after 110+ chars at sentence end (not "No."/"Sl.") or word boundary under 225 chars
            if len(blk) > 225:
                sent_end = re.search(r'^(.{110,220}?(?<!No)(?<!Sl)(?<!Sr)\.\s|.{140,220}\s)', blk)
                blk = (sent_end.group(1) if sent_end else blk[:218]).strip(' ,;') + '...'
            norm = re.sub(r'[^a-z0-9]+', '', blk.lower())[:45]
            if norm in seen_norm:
                continue
            seen_norm.add(norm)
            points.append(blk)
            if len(points) >= max_points:
                break
        return points
    except Exception:
        return []


def human_pdf_filename(item, lbl, raw_url):
    """Build clean readable @trendgk-style PDF filename without leading epoch hashes."""
    stem = raw_url.split('/')[-2] if '/examsDocuments' in raw_url else ''
    stem = re.sub(r'^\d{10,15}', '', stem)
    stem = re.sub(r'[_\s]+', ' ', stem).replace('.pdf', '').strip(' -_')
    stem = re.sub(r'\s*\(\d+\)\s*$', '', stem).strip()
    if len(stem) < 10:
        cen = re.sub(r'[^A-Za-z0-9-]+', '-', item.get('cen') or '').strip('-')
        base_t = re.sub(r'[^A-Za-z0-9\s-]+', '', item.get('headline') or 'RRB Official Notice').strip()
        stem = f'RRB {cen} {base_t}'.strip()
    if not stem.lower().startswith('rrb'):
        stem = f'RRB {stem}'
    lang_tag = f' ({lbl})' if lbl and lbl.lower() not in stem.lower() and lbl.lower() != 'notice pdf' else ''
    return f'{stem[:58].strip()}{lang_tag}.pdf'


def download_official_pdfs(pdfs_map, tmp_dir, portal_url=f'{RRB_BASE}/chandigarh', use_proxy=False, board_slug='', proxy_url=''):
    """Download valid official PDF files (max 15 MB each) via warm session, curl, or regional proxy."""
    downloaded = []
    if not pdfs_map:
        return downloaded
    slug = (board_slug or portal_url.rstrip('/').rsplit('/', 1)[-1] or 'chandigarh').lower()
    s = requests.Session()
    s.headers.update({**UA_HEADERS, 'Referer': portal_url, 'Connection': 'keep-alive'})
    s.verify = False
    jar_path = Path(tmp_dir) / 'dl_cookies.txt'
    use_curl = False
    if not use_proxy:
        try:
            s.get(portal_url, timeout=12)
        except Exception:
            use_curl = bool(_curl_fetch_bytes(portal_url, portal_url, jar_path, max_time=15))

    # Order cleanly: English first (best crisp PNG preview), then Hindi
    ordered = sorted(
        pdfs_map.items(),
        key=lambda kv: (0 if 'english' in kv[0].lower() else 1, kv[0]),
    )
    proxy_list = list(dict.fromkeys([p for p in ([proxy_url] + RRB_PROXY_CANDIDATES) if p]))
    for lbl, url in ordered[:2]:
        try:
            content = b''
            if not use_proxy:
                if not use_curl:
                    try:
                        r = s.get(url, timeout=22)
                        if r.status_code == 200:
                            content = r.content
                    except Exception:
                        use_curl = True
                if (use_curl or not content) and not content.startswith(b'%PDF'):
                    if not jar_path.exists():
                        _curl_fetch_bytes(portal_url, portal_url, jar_path, max_time=15)
                    content = _curl_fetch_bytes(url, portal_url, jar_path, max_time=25) or b''
            if use_proxy or content[:4] != b'%PDF':
                for p_url in proxy_list:
                    try:
                        rp = requests.get(
                            p_url,
                            params={'mode': 'pdf', 'slug': slug, 'url': url},
                            headers=_proxy_headers(p_url),
                            timeout=28,
                        )
                        if rp.status_code == 200 and rp.content[:4] == b'%PDF':
                            content = rp.content
                            break
                    except Exception as ep:
                        print('PDF proxy warn:', url[:55], type(ep).__name__)
            if content[:4] == b'%PDF' and len(content) <= 15 * 1024 * 1024:
                safe_name = re.sub(r'[^A-Za-z0-9._-]+', '_', url.split('/')[-2] if '/examsDocuments' in url else lbl)[:80]
                if not safe_name.lower().endswith('.pdf'):
                    safe_name += '.pdf'
                out_p = Path(tmp_dir) / safe_name
                out_p.write_bytes(content)
                downloaded.append((lbl, out_p, url))
        except Exception as e:
            print('PDF fetch warn:', url[:60], e)
    return downloaded


def build_notice_markup(item):
    # Match @trendgk's zero-button viral forwarding layout (clickable links live cleanly inside HTML prose)
    return None


def _build_engagement_prompt(item):
    t = f"{item.get('headline', '')} {item.get('category', '')}".lower()
    if 'application status' in t or 'स्टेटस' in t:
        return "💬 <i>आपका Application Status Accept दिखा या Reject? नीचे कमेंट में बताएँ 👇</i>"
    if 'admit card' in t or 'city intimation' in t or 'schedule' in t or 'exam date' in t:
        return "💬 <i>आप किस RRB ज़ोन से परीक्षा दे रहे हैं और शिफ्ट किस तारीख़ को है? नीचे कमेंट में लिखें 👇</i>"
    if 'answer key' in t or 'objection' in t:
        return "💬 <i>आपके Raw Marks कितने बन रहे हैं और किस शिफ्ट में थे? कमेंट में साझा करें 👇</i>"
    if 'result' in t or 'cut off' in t or 'cutoff' in t or 'panel' in t or 'list' in t or 'dv' in t:
        return "💬 <i>क्या आपका रोल नंबर चयनित सूची में आया? कटऑफ़ व ज़ोन नीचे कमेंट में बताएँ 👇</i>"
    return "💬 <i>इस अपडेट पर आपका क्या सवाल या सुझाव है? नीचे कमेंट में लिखें 👇</i>"


def _clip_plain(text, limit):
    s = str(text or '').strip()
    if len(s) <= limit:
        return s
    return s[: max(limit - 1, 1)].rstrip() + '…'


# CEN -> corresponding RailwayPrep update page. Mirrors CEN_PAGE_MAP in
# src/data/officialUpdates.js (single source of truth for official
# updates); keep both in sync when a new CEN page is added. The radar
# post draft links the corresponding page, not just a generic hub.
CEN_PAGE_MAP = {
    '06/2026': '/rrb-ntpc-admit-card',
    '07/2026': '/rrb-ntpc-exam-date',
    '01/2026': '/rrb-alp-answer-key',
    '01/2025': '/rrb-alp-result',
    '02/2026': '/rrb-technician-answer-key',
    '03/2026': '/rrb-section-controller-result',
    '04/2026': '/rrb-je-answer-key',
    '05/2026': '/rrb-paramedical-answer-key',
    '08/2026': '/rrb-station-master-exam-date',
    '09/2026': '/rrb-ministerial-exam-date',
    '09/2025': '/rrb-group-d-result',
}


def page_link_for_item(item):
    cen = str(item.get('cen') or '').strip()
    path = CEN_PAGE_MAP.get(cen, '/railway-updates')
    return f"{SITE_URL}{path}?utm_source=tg_radar&utm_medium=telegram"


def _pick_contextual_cta(item):
    # Corresponding update page first — the student lands on the exact
    # status page for this CEN, with official link + quick answer.
    if str(item.get('cen') or '').strip() in CEN_PAGE_MAP:
        return page_link_for_item(item), "पूरी जानकारी / Full Details"
    hay = f"{item.get('headline', '')} {item.get('source', '')} {item.get('cen', '')} {item.get('portal_url', '')}".lower()
    if any(k in hay for k in ('answer key', 'objection', 'response sheet')):
        return f"{SITE_URL}/tools/rrb-answer-key-calculator?utm_source=tg_radar&utm_medium=telegram", "Answer Key Rank Checker"
    if any(k in hay for k in ('admit card', 'call letter', 'city intimation', 'exam date')):
        return f"{SITE_URL}/tools/rrb-admit-card-links?utm_source=tg_radar&utm_medium=telegram", "Admit Card & Zone Hub"
    zone_slug_match = re.search(r'rrb\.indianrailways\.gov\.in/([a-z-]+)', hay)
    if zone_slug_match:
        slug = zone_slug_match.group(1)
        return f"{SITE_URL}/rrb/{slug}?utm_source=tg_radar&utm_medium=telegram", f"RRB {slug.title()} Cutoff & Mocks"
    if 'alp' in hay or 'loco pilot' in hay:
        return f"{SITE_URL}/rrb-alp?utm_source=tg_radar&utm_medium=telegram", "RRB ALP Free CBT Hub"
    if 'ntpc' in hay:
        return f"{SITE_URL}/rrb-ntpc?utm_source=tg_radar&utm_medium=telegram", "RRB NTPC Free CBT Hub"
    if 'group d' in hay or 'level 1' in hay or 'level-1' in hay:
        return f"{SITE_URL}/rrb-group-d?utm_source=tg_radar&utm_medium=telegram", "RRB Group D CBT Hub"
    if 'technician' in hay:
        return f"{SITE_URL}/rrb-technician?utm_source=tg_radar&utm_medium=telegram", "RRB Technician CBT Hub"
    return f"{SITE_URL}/mock-tests?utm_source=tg_radar&utm_medium=telegram", "Free CBT Mock"


def format_caption(item, key_points=None, max_len=1024):
    best_link = item.get('ext_link') or item.get('portal_url') or item.get('link') or ''
    mock_link, mock_label = _pick_contextual_cta(item)
    prompt_line = _build_engagement_prompt(item)

    if item['kind'] == 'official_rrb':
        pts = [str(p).strip() for p in (key_points or []) if str(p).strip()][:3]

        def _render_official(headline_str, bullet_list):
            bullets = ''
            if bullet_list:
                bullets = "\n\n📌 <b>मुख्य बातें:</b>\n" + '\n'.join(
                    f"🔹 {html.escape(pt)}" for pt in bullet_list
                )
            return (
                f"📢 <b>{html.escape(headline_str)}</b>\n\n"
                f"🏛 <b>बोर्ड:</b> {html.escape(item['source'])} ({html.escape(item['published'])})"
                f"{bullets}\n\n"
                f"🔗 <a href=\"{html.escape(best_link)}\">आधिकारिक पोर्टल / लिंक खोलें</a> • "
                f"🎯 <a href=\"{mock_link}\">{html.escape(mock_label)}</a>\n\n"
                f"{prompt_line}\n"
                f"📲 <b>सबसे तेज़ रेलवे अलर्ट्स:</b> @RRB_Alerts_Official"
            )

        raw_headline = str(item.get('headline') or '')
        attempts = [
            (raw_headline, pts),
            (raw_headline, [_clip_plain(p, 130) for p in pts]),
            (raw_headline, [_clip_plain(p, 110) for p in pts[:2]]),
            (raw_headline, [_clip_plain(p, 110) for p in pts[:1]]),
            (raw_headline, []),
            (_clip_plain(raw_headline, 180), []),
        ]
        for h_cand, b_cand in attempts:
            candidate = _render_official(h_cand, b_cand)
            if visible_utf16_len(candidate) <= max_len:
                return candidate
        return truncate_telegram_text(_render_official(_clip_plain(raw_headline, 180), []), max_len)

    news_caption = (
        f"📢 <b>{html.escape(item['headline'])}</b>\n\n"
        f"🔹 <b>स्रोत:</b> {html.escape(item['source'])} • {html.escape(item['published'])}\n"
        f"🔗 <a href=\"{html.escape(best_link)}\">पूरी जानकारी देखें</a> • "
        f"🎯 <a href=\"{mock_link}\">{html.escape(mock_label)}</a>\n\n"
        f"{prompt_line}\n"
        f"📲 <b>ताज़ा रेलवे अपडेट्स:</b> @RRB_Alerts_Official"
    )
    if visible_utf16_len(news_caption) <= max_len:
        return news_caption
    compact_news = (
        f"📢 <b>{html.escape(_clip_plain(item['headline'], 180))}</b>\n\n"
        f"🔹 <b>स्रोत:</b> {html.escape(item['source'])} • {html.escape(item['published'])}\n"
        f"🔗 <a href=\"{html.escape(best_link)}\">पूरी जानकारी देखें</a> • "
        f"🎯 <a href=\"{mock_link}\">{html.escape(mock_label)}</a>\n\n"
        f"{prompt_line}\n"
        f"📲 <b>ताज़ा रेलवे अपडेट्स:</b> @RRB_Alerts_Official"
    )
    return truncate_telegram_text(compact_news, max_len)


def gather_all_candidates(official_hours=48, news_hours=36):
    combined = fetch_all_official_rrb(official_hours) + fetch_freejobalert_railway(news_hours) + fetch_fresh_news_feeds(news_hours)
    # Prefer direct Official RRB (priority 1) and FreeJobAlert (priority 2) over secondary news blogs within the same freshness window!
    combined.sort(key=lambda x: (-x['priority'], x['dt_utc'].timestamp()), reverse=True)
    return combined


def update_live_cache(candidates):
    serializable = [
        {
            'uid': c['uid'],
            'kind': c['kind'],
            'cen': c['cen'],
            'category': c['category'],
            'headline': c['headline'],
            'source': c['source'],
            'link': c['link'],
            'published': c['published'],
            'dt_iso': c['dt_utc'].astimezone(IST).isoformat(),
        }
        for c in candidates[:25]
    ]
    payload = json.dumps({'updated_at_ist': datetime.now(IST).isoformat(), 'notices': serializable}, indent=2, ensure_ascii=False) + '\n'
    LIVE_CACHE_FILE.write_text(payload, encoding='utf-8')
    try:
        PUBLIC_LIVE_CACHE_FILE.parent.mkdir(parents=True, exist_ok=True)
        PUBLIC_LIVE_CACHE_FILE.write_text(payload, encoding='utf-8')
    except Exception as e:
        print('Public live cache write warn:', e)


HIGH_PRIORITY_PATTERNS = (
    'admit card', 'hall ticket', 'e-call', 'ecall', 'call letter',
    'city intimation', 'exam city', 'city slip',
    'answer key', 'objection', 'response sheet',
    'exam date', 'exam schedule', 'tentative schedule', 'postponed',
    'result', 'cut off', 'cutoff', 'cut-off', 'scorecard', 'score card', 'merit list',
    'vacancy', 'vacancies', 'recruitment', 'online application', 'apply online',
    'application status', 'modification link', 'shortlist', 'cbt-1', 'cbt-2', 'cbt 1', 'cbt 2',
)

ROUTINE_SILENT_PATTERNS = (
    'panel', 'replacement', 'additional', 'divisional allotment',
    'medical', 'absentee', 'block date', 'corrigendum', 'empanelment',
    'joining', 'appointment letter', 'waiting', 'standby',
)


def is_high_priority_alert(item):
    """Nationwide exam/admit-card/result/news alerts chime loudly; minor routine zone panels stay silent."""
    if item.get('kind') != 'official_rrb':
        return True
    txt = f"{item.get('headline', '')} {item.get('cen', '')}".lower()
    if any(p in txt for p in HIGH_PRIORITY_PATTERNS):
        return True
    if any(p in txt for p in ROUTINE_SILENT_PATTERNS):
        return False
    return True


def run(dry_run=False, seed_only=False, max_posts=4, official_hours=48, news_hours=36):
    state = load_state()
    seen_uids = set(state.get('seen_notices', []))
    seen_fps = set(state.get('seen_notice_fps', []))

    candidates = gather_all_candidates(official_hours=official_hours, news_hours=news_hours)
    if not dry_run:
        update_live_cache(candidates)

    fresh = []
    batch_uids = set()
    batch_fps = set()
    for item in candidates:
        if item['uid'] in seen_uids or item['uid'] in batch_uids:
            continue
        # For news articles, deduplicate same-day identical topics; official zone PDFs stay unique
        if item['kind'] != 'official_rrb' and (item['event_fp'] in seen_fps or item['event_fp'] in batch_fps):
            continue
        fresh.append(item)
        batch_uids.add(item['uid'])
        if item['kind'] != 'official_rrb':
            batch_fps.add(item['event_fp'])

    if seed_only:
        for item in fresh:
            state.setdefault('seen_notices', []).append(item['uid'])
            state.setdefault('seen_notice_fps', []).append(item['event_fp'])
        save_state(state)
        print(f'SEEDED {len(fresh)} notices into state.json without posting.')
        return

    if not fresh:
        print('No new fresh (<=36h news / <=48h official) RRB notices found.')
        return

    to_post = fresh[:max_posts]
    target_chat = NOTICE_CHANNEL_ID
    print(f'Dispatching {len(to_post)} fresh notices (out of {len(fresh)} unseen, {len(candidates)} total) to chat={target_chat}...')

    posted_count = 0
    failed_count = 0
    for item in to_post:
        markup = build_notice_markup(item)
        silent_mode = not is_high_priority_alert(item)

        if dry_run:
            prio_tag = 'SILENT' if silent_mode else 'SOUND_ON'
            visual_tag = f"PDFs: {list(item['pdfs_map'].keys())}" if item['pdfs_map'] else 'CARD_PNG'
            print(
                f"DRY_RUN [{item['kind']}][{prio_tag}][{visual_tag}] ({item['published']}) {item['source']} -> {item['headline']}"
                + (f" | EXT: {item['ext_link'][:60]}" if item.get('ext_link') else '')
            )
            continue

        try:
            posted_via_photo = False
            if item['pdfs_map']:
                with tempfile.TemporaryDirectory() as td:
                    dl_pdfs = download_official_pdfs(
                        item['pdfs_map'],
                        td,
                        portal_url=item.get('portal_url') or f'{RRB_BASE}/chandigarh',
                        use_proxy=item.get('use_proxy', False),
                        board_slug=item.get('slug', ''),
                        proxy_url=item.get('proxy_url', ''),
                    )
                    if dl_pdfs:
                        key_points = extract_pdf_key_points(dl_pdfs[0][1], max_points=3)
                        if not key_points:
                            key_points = decode_notice_key_points(item['headline'], item['source'])
                        preview_png = Path(td) / 'preview.png'
                        badge = f"CEN {item['cen']} • {item['published']}" if item['cen'] else item['published']
                        if render_pdf_preview_png(dl_pdfs[0][1], preview_png, badge):
                            caption = format_caption(item, key_points=key_points, max_len=1024)
                            send_photo(target_chat, str(preview_png), caption=caption, reply_markup=markup, disable_notification=silent_mode)
                            posted_via_photo = True
                        else:
                            caption = format_caption(item, key_points=key_points, max_len=4096)
                            send_message(target_chat, caption, reply_markup=markup, disable_notification=silent_mode)
                            posted_via_photo = True
                        # Attach official PDF document(s) quietly right below with human-readable filename!
                        for lbl, pdf_path, raw_pdf_url in dl_pdfs:
                            clean_fname = human_pdf_filename(item, lbl, raw_pdf_url)
                            doc_cap = (
                                f"📄 <b>{html.escape(clean_fname[:-4])}</b>\n"
                                f"📌 सेव व दोस्तों के साथ शेयर करें: @RRB_Alerts_Official"
                            )
                            send_document(target_chat, str(pdf_path), caption=doc_cap, filename=clean_fname, disable_notification=True)

            if not posted_via_photo:
                fallback_pts = decode_notice_key_points(item['headline'], item['source']) if item['kind'] == 'official_rrb' else []
                try:
                    from visual_studio import render_breaking_news_card
                    with tempfile.TemporaryDirectory() as td:
                        card_png = Path(td) / 'breaking_card.png'
                        render_breaking_news_card(item, card_png)
                        caption = format_caption(item, key_points=fallback_pts, max_len=1024)
                        send_photo(target_chat, str(card_png), caption=caption, reply_markup=markup, disable_notification=silent_mode)
                        posted_via_photo = True
                except Exception as e:
                    print('Breaking card fallback:', e)
                if not posted_via_photo:
                    caption = format_caption(item, key_points=fallback_pts, max_len=4096)
                    send_message(target_chat, caption, reply_markup=markup, disable_notification=silent_mode)

            print('POSTED FRESH NOTICE:', item['headline'])
            if not silent_mode or item.get('kind') == 'official_rrb':
                try:
                    dispatch_web_push_for_notice(item, site_url=SITE_URL)
                except Exception as push_exc:
                    print('Web push warn:', push_exc)
            state.setdefault('seen_notices', []).append(item['uid'])
            state.setdefault('seen_notice_fps', []).append(item['event_fp'])
            posted_count += 1
            save_state(state)
        except Exception as exc:
            failed_count += 1
            print(f"ERROR posting notice [{item.get('source', '')}] {item.get('headline', '')[:80]}: {exc}")

    if not dry_run:
        save_state(state)
    if failed_count > 0:
        raise RuntimeError(f'{failed_count} notice(s) failed to post (posted_count={posted_count}).')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--dry-run', action='store_true')
    parser.add_argument('--seed-only', action='store_true', help='Mark current candidates as seen without sending to Telegram')
    parser.add_argument('--max-posts', type=int, default=4)
    parser.add_argument('--official-hours', type=int, default=48)
    parser.add_argument('--news-hours', type=int, default=36)
    args = parser.parse_args()
    run(
        dry_run=args.dry_run,
        seed_only=args.seed_only,
        max_posts=args.max_posts,
        official_hours=args.official_hours,
        news_hours=args.news_hours,
    )
