// Supabase Edge Function: unified notification campaign sender (preview).
// Channels: in-app bell (user_notifications), browser Web Push (existing
// VAPID pair), Android push (FCM HTTP v1). Admin-only, internal auth check
// because functions deploy with --no-verify-jwt.
// Secrets: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, FCM_SERVICE_ACCOUNT_JSON,
// SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY.
// Modes: dry_run (counts only), test (admin's own devices only), send.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { getCorsHeaders } from '../_shared/cors.ts';

const CATEGORY_PREF: Record<string, string> = {
  exam_alert: 'exam_alerts',
  offer: 'offers',
  daily_quiz: 'daily_quiz',
  live_test: 'live_tests',
  result: 'results',
};
const OFFER_CAP_PER_WEEK = 2;

// ---------- base64url helpers ----------
function b64urlToBytes(s: string): Uint8Array {
  const pad = '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function bytesToB64url(bytes: Uint8Array): string {
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function concatBytes(...parts: Uint8Array[]): Uint8Array {
  const len = parts.reduce((n, p) => n + p.length, 0);
  const out = new Uint8Array(len);
  let off = 0;
  for (const p of parts) { out.set(p, off); off += p.length; }
  return out;
}
async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, length: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey('raw', ikm as BufferSource, 'HKDF', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt: salt as BufferSource, info: info as BufferSource },
    key, length * 8,
  );
  return new Uint8Array(bits);
}

// ---------- Web Push (RFC 8291 aes128gcm + VAPID) ----------
async function vapidJwt(endpoint: string, publicKey: string, privateKey: string): Promise<string> {
  const pub = b64urlToBytes(publicKey); // 65-byte uncompressed point
  const jwk = {
    kty: 'EC', crv: 'P-256',
    x: bytesToB64url(pub.slice(1, 33)),
    y: bytesToB64url(pub.slice(33, 65)),
    d: privateKey,
  };
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const enc = new TextEncoder();
  const header = bytesToB64url(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const aud = new URL(endpoint).origin;
  const claims = bytesToB64url(enc.encode(JSON.stringify({
    aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'mailto:support@railwayprep.com',
  })));
  const unsigned = `${header}.${claims}`;
  const sig = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(unsigned),
  );
  return `${unsigned}.${bytesToB64url(new Uint8Array(sig))}`;
}

async function sendWebPush(
  sub: { endpoint: string; p256dh: string; auth: string },
  payload: string,
  vapidPublic: string,
  vapidPrivate: string,
): Promise<{ ok: boolean; status: number; error?: string }> {
  const uaPublic = b64urlToBytes(sub.p256dh);
  const authSecret = b64urlToBytes(sub.auth);
  const ephemeral = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'],
  );
  const asPublic = new Uint8Array(await crypto.subtle.exportKey('raw', ephemeral.publicKey));
  const uaKey = await crypto.subtle.importKey(
    'raw', uaPublic as BufferSource, { name: 'ECDH', namedCurve: 'P-256' }, false, [],
  );
  const shared = new Uint8Array(await crypto.subtle.deriveBits(
    { name: 'ECDH', public: uaKey }, ephemeral.privateKey, 256,
  ));
  const enc = new TextEncoder();
  const keyInfo = concatBytes(enc.encode('WebPush: info\0'), uaPublic, asPublic);
  const ikm = await hkdf(authSecret, shared, keyInfo, 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const aesKey = await crypto.subtle.importKey('raw', cek as BufferSource, 'AES-GCM', false, ['encrypt']);
  const plaintext = concatBytes(enc.encode(payload), new Uint8Array([2]));
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: nonce as BufferSource }, aesKey, plaintext as BufferSource,
  ));
  const rs = new Uint8Array(4);
  new DataView(rs.buffer).setUint32(0, 4096);
  const body = concatBytes(salt, rs, new Uint8Array([asPublic.length]), asPublic, ciphertext);
  const jwt = await vapidJwt(sub.endpoint, vapidPublic, vapidPrivate);
  const res = await fetch(sub.endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/octet-stream',
      'Content-Encoding': 'aes128gcm',
      TTL: '86400',
      Urgency: 'normal',
      Authorization: `vapid t=${jwt}, k=${vapidPublic}`,
    },
    body: body as BodyInit,
  });
  return { ok: res.status >= 200 && res.status < 300, status: res.status };
}

// ---------- FCM HTTP v1 ----------
let fcmTokenCache: { token: string; exp: number } | null = null;
async function fcmAccessToken(sa: Record<string, string>): Promise<string> {
  if (fcmTokenCache && fcmTokenCache.exp > Date.now() + 60_000) return fcmTokenCache.token;
  const enc = new TextEncoder();
  const header = bytesToB64url(enc.encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const now = Math.floor(Date.now() / 1000);
  const claims = bytesToB64url(enc.encode(JSON.stringify({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now, exp: now + 3600,
  })));
  const unsigned = `${header}.${claims}`;
  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const der = b64urlToBytes(pem.replace(/\+/g, '-').replace(/\//g, '_'));
  const key = await crypto.subtle.importKey(
    'pkcs8', der as BufferSource, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign'],
  );
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, enc.encode(unsigned));
  const assertion = `${unsigned}.${bytesToB64url(new Uint8Array(sig))}`;
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) throw new Error('FCM auth failed');
  fcmTokenCache = { token: data.access_token, exp: Date.now() + (data.expires_in || 3600) * 1000 };
  return data.access_token;
}

async function sendFcm(
  sa: Record<string, string>, deviceToken: string,
  title: string, body: string, data: Record<string, string>,
): Promise<{ ok: boolean; status: number; unregistered: boolean }> {
  const accessToken = await fcmAccessToken(sa);
  const res = await fetch(
    `https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: {
          token: deviceToken,
          notification: { title, body },
          data,
          android: { priority: 'high', notification: { sound: 'default' } },
        },
      }),
    },
  );
  const text = await res.text().catch(() => '');
  return {
    ok: res.ok, status: res.status,
    unregistered: res.status === 404 || text.includes('UNREGISTERED'),
  };
}

// ---------- segment resolution ----------
type Profile = Record<string, any>;
function segmentMatches(p: Profile, segment: any, presence: Map<string, string>): boolean {
  const type = segment?.type || 'all';
  const now = Date.now();
  const pro = Boolean(p.is_pass_pro) && (!p.pass_pro_expires_at || new Date(p.pass_pro_expires_at).getTime() > now);
  switch (type) {
    case 'all': return true;
    case 'free': return !pro;
    case 'pro': return pro;
    case 'pro_expiring_7d': {
      if (!pro || !p.pass_pro_expires_at) return false;
      const t = new Date(p.pass_pro_expires_at).getTime();
      return t > now && t <= now + 7 * 86400_000;
    }
    case 'inactive_7d':
    case 'inactive_30d': {
      const days = type === 'inactive_7d' ? 7 : 30;
      const seen = presence.get(p.id);
      return !seen || new Date(seen).getTime() < now - days * 86400_000;
    }
    case 'new_7d':
      return p.created_at && new Date(p.created_at).getTime() > now - 7 * 86400_000;
    case 'exam': {
      const prefs = Array.isArray(p.exam_preferences) ? p.exam_preferences : [];
      return segment.exam === 'all' || prefs.includes(segment.exam);
    }
    case 'zone':
      return String(p.rrb_zone || '').toUpperCase() === String(segment.zone || '').toUpperCase();
    default: return true;
  }
}

Deno.serve(async (req) => {
  const cors = getCorsHeaders(req, { methods: 'POST, OPTIONS' });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
    status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
    const ANON = Deno.env.get('SUPABASE_ANON_KEY') || '';
    const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    if (!SUPABASE_URL || !SERVICE) return json({ error: 'Server configuration incomplete' }, 503);

    const authHeader = req.headers.get('Authorization') || '';
    const userClient = createClient(SUPABASE_URL, ANON, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) return json({ error: 'Authentication required' }, 401);

    const db = createClient(SUPABASE_URL, SERVICE);
    const { data: me } = await db.from('profiles').select('id,is_admin,email').eq('id', user.id).maybeSingle();
    const isAdmin = Boolean(me?.is_admin) || user.email === Deno.env.get('ADMIN_EMAIL');
    if (!isAdmin) return json({ error: 'Admin only' }, 403);

    const body = await req.json().catch(() => ({}));
    const mode = ['dry_run', 'test', 'send'].includes(body.mode) ? body.mode : 'dry_run';
    const title = String(body.title || '').trim().slice(0, 120);
    let text = String(body.body || '').trim().slice(0, 500);
    const category = CATEGORY_PREF[body.category] ? body.category : 'exam_alert';
    const segment = body.segment && typeof body.segment === 'object' ? body.segment : { type: 'all' };
    const channels = {
      bell: body.channels?.bell !== false,
      web: body.channels?.web !== false,
      android: body.channels?.android !== false,
    };
    const coupon = body.coupon_code ? String(body.coupon_code).trim().toUpperCase().slice(0, 40) : null;
    let link = body.link ? String(body.link).trim().slice(0, 500) : '/';
    if (!link.startsWith('/') && !link.startsWith('https://railwayprep.com')) link = '/';
    if (!title) return json({ error: 'Title is required' }, 400);
    // Make sure the coupon code itself reaches the student on every channel.
    if (coupon && !text.toUpperCase().includes(coupon)) {
      text = `${text}${text ? ' ' : ''}Use code ${coupon}.`.slice(0, 500);
    }

    // Audience
    const { data: profiles } = await db.from('profiles')
      .select('id,is_pass_pro,pass_pro_expires_at,created_at,exam_preferences,rrb_zone,notification_prefs')
      .limit(5000);
    const { data: presenceRows } = await db.from('user_presence').select('user_id,last_seen').limit(5000);
    const presence = new Map((presenceRows || []).map((r: any) => [r.user_id, r.last_seen]));

    let targets = (profiles || []).filter((p: Profile) => segmentMatches(p, segment, presence));
    if (mode === 'test') targets = (profiles || []).filter((p: Profile) => p.id === user.id);

    // Preference + offer frequency cap (test mode bypasses both: admin only)
    const prefKey = CATEGORY_PREF[category];
    let skippedPref = 0;
    let skippedCap = 0;
    if (mode !== 'test') {
      targets = targets.filter((p: Profile) => {
        const prefs = p.notification_prefs || {};
        if (prefs[prefKey] === false) { skippedPref++; return false; }
        return true;
      });
      if (category === 'offer' && targets.length) {
        const since = new Date(Date.now() - 7 * 86400_000).toISOString();
        const { data: recent } = await db.from('notification_deliveries')
          .select('user_id').eq('category', 'offer').eq('status', 'sent')
          .gte('created_at', since).limit(10000);
        const counts = new Map<string, number>();
        (recent || []).forEach((r: any) => {
          if (r.user_id) counts.set(r.user_id, (counts.get(r.user_id) || 0) + 1);
        });
        targets = targets.filter((p: Profile) => {
          if ((counts.get(p.id) || 0) >= OFFER_CAP_PER_WEEK) { skippedCap++; return false; }
          return true;
        });
      }
    }
    const targetIds = new Set(targets.map((p: Profile) => p.id));

    const { data: webSubs } = channels.web
      ? await db.from('push_subscriptions').select('id,endpoint,p256dh,auth,user_id')
          .eq('is_active', true).limit(5000)
      : { data: [] };
    const { data: fcmRows } = channels.android
      ? await db.from('fcm_tokens').select('id,token,user_id').eq('is_active', true).limit(5000)
      : { data: [] };
    const webTargets = (webSubs || []).filter((s: any) =>
      mode === 'test' ? s.user_id === user.id : (s.user_id && targetIds.has(s.user_id)));
    const fcmTargets = (fcmRows || []).filter((s: any) =>
      mode === 'test' ? s.user_id === user.id : (s.user_id && targetIds.has(s.user_id)));

    const audience = {
      users: targets.length,
      bell: channels.bell ? targets.length : 0,
      web_devices: webTargets.length,
      android_devices: fcmTargets.length,
      skipped_pref: skippedPref,
      skipped_cap: skippedCap,
    };
    if (mode === 'dry_run') return json({ ok: true, mode, audience });

    // Campaign record
    const { data: campaign, error: campErr } = await db.from('notification_campaigns').insert({
      title, body: text, link, category, segment, channels,
      coupon_code: coupon,
      expires_at: body.expires_at || null,
      status: 'sending', created_by: user.id,
    }).select('id').single();
    if (campErr || !campaign) return json({ error: campErr?.message || 'Campaign create failed' }, 500);

    const trackedLink = `${link}${link.includes('?') ? '&' : '?'}utm_source=push&utm_campaign=${campaign.id}` +
      (coupon ? `&coupon=${encodeURIComponent(coupon)}` : '');
    const deliveries: any[] = [];
    const stats: Record<string, number> = {
      targeted_users: targets.length, bell_sent: 0, web_sent: 0, web_failed: 0,
      android_sent: 0, android_failed: 0, skipped_pref: skippedPref, skipped_cap: skippedCap,
    };

    // Bell channel
    if (channels.bell && targets.length) {
      const rows = targets.map((p: Profile) => ({
        user_id: p.id, kind: category === 'offer' ? 'offer' : 'campaign',
        title, body: text, link: trackedLink,
        dedupe_key: `campaign:${campaign.id}:${p.id}`,
      }));
      const { error } = await db.from('user_notifications').insert(rows);
      if (!error) {
        stats.bell_sent = rows.length;
        rows.forEach((r) => deliveries.push({
          campaign_id: campaign.id, user_id: r.user_id, channel: 'bell', category, status: 'sent',
        }));
      }
    }

    // Browser channel (existing VAPID pair — never rotate)
    const vapidPublic = (Deno.env.get('VAPID_PUBLIC_KEY') || '').trim();
    const vapidPrivate = (Deno.env.get('VAPID_PRIVATE_KEY') || '').trim();
    if (channels.web && webTargets.length) {
      if (!vapidPublic || !vapidPrivate) {
        stats.web_failed = webTargets.length;
      } else {
        const payload = JSON.stringify({ title, body: text, url: trackedLink, campaign_id: campaign.id, category });
        for (const sub of webTargets) {
          try {
            const r = await sendWebPush(sub, payload, vapidPublic, vapidPrivate);
            if (r.ok) {
              stats.web_sent++;
              deliveries.push({ campaign_id: campaign.id, user_id: sub.user_id, channel: 'web', category, status: 'sent' });
            } else {
              stats.web_failed++;
              deliveries.push({ campaign_id: campaign.id, user_id: sub.user_id, channel: 'web', category, status: 'failed', error: `http_${r.status}` });
              if (r.status === 404 || r.status === 410) {
                await db.from('push_subscriptions').update({ is_active: false }).eq('id', sub.id);
              }
            }
          } catch (e) {
            stats.web_failed++;
            deliveries.push({ campaign_id: campaign.id, user_id: sub.user_id, channel: 'web', category, status: 'failed', error: String((e as Error)?.message || e).slice(0, 200) });
          }
        }
      }
    }

    // Android channel (FCM)
    if (channels.android && fcmTargets.length) {
      let sa: Record<string, string> | null = null;
      try { sa = JSON.parse(Deno.env.get('FCM_SERVICE_ACCOUNT_JSON') || ''); } catch { sa = null; }
      if (!sa?.project_id || !sa?.client_email || !sa?.private_key) {
        stats.android_failed = fcmTargets.length;
      } else {
        for (const row of fcmTargets) {
          try {
            const r = await sendFcm(sa, row.token, title, text, {
              url: trackedLink, campaign_id: campaign.id, category,
            });
            if (r.ok) {
              stats.android_sent++;
              deliveries.push({ campaign_id: campaign.id, user_id: row.user_id, channel: 'android', category, status: 'sent' });
            } else {
              stats.android_failed++;
              deliveries.push({ campaign_id: campaign.id, user_id: row.user_id, channel: 'android', category, status: 'failed', error: `http_${r.status}` });
              if (r.unregistered) {
                await db.from('fcm_tokens').update({ is_active: false, updated_at: new Date().toISOString() }).eq('id', row.id);
              }
            }
          } catch (e) {
            stats.android_failed++;
            deliveries.push({ campaign_id: campaign.id, user_id: row.user_id, channel: 'android', category, status: 'failed', error: String((e as Error)?.message || e).slice(0, 200) });
          }
        }
      }
    }

    if (deliveries.length) await db.from('notification_deliveries').insert(deliveries);
    await db.from('notification_campaigns').update({
      status: mode === 'test' ? 'test' : 'sent',
      sent_at: new Date().toISOString(), stats,
    }).eq('id', campaign.id);

    return json({ ok: true, mode, campaign_id: campaign.id, audience, stats });
  } catch (e) {
    console.error('send-push-campaign error', e);
    return json({ error: 'Campaign failed. Please try again.' }, 500);
  }
});
