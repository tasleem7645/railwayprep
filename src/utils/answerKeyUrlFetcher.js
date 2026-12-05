// Client-side Answer Key URL Normalizer, Prefetcher, 30-Min Cache & Recent History Manager
// Mirrors Digialm CDN auto-rewrite + edge proxy retry without blocking UI.

const SUPABASE_PROXY_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL
    ? import.meta.env.VITE_SUPABASE_URL
    : 'https://xzzupkexiztaustarwff.supabase.co') + '/functions/v1/rrb-proxy';

const SUPABASE_ANON_KEY =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY) ||
  'sb_publishable_ZfuiNOVgwfPbafSTWO5yhg_mxuKZAdU';

const HTML_CACHE_PREFIX = 'railwayprep_ak_html_';
const HTML_CACHE_TTL_MS = 30 * 60 * 1000;
const HISTORY_KEY = 'railwayprep_ak_history_v1';

const memCache = new Map();
const inFlight = new Map();

export function isLikelyAnswerKeyUrl(str = '') {
  const s = String(str || '').trim();
  if (!/^https?:\/\//i.test(s)) return false;
  try {
    const u = new URL(s);
    return /(digialm\.com|tcsion\.com|cbexams\.com|sscexam\.)/i.test(u.hostname);
  } catch {
    return false;
  }
}

export function normalizeAnswerKeyUrl(rawUrl = '') {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  return trimmed.replace(/^(https?:\/\/)rrb\.digialm\.com/i, '$1cdn.digialm.com');
}

function hashUrl(str = '') {
  let h = 5381;
  for (let i = 0; i < str.length; i += 1) {
    h = (((h << 5) + h) ^ str.charCodeAt(i)) | 0;
  }
  return (h >>> 0).toString(36);
}

function getCachedHtml(url) {
  if (memCache.has(url)) return memCache.get(url);
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(HTML_CACHE_PREFIX + hashUrl(url));
    if (!raw) return null;
    const { ts, html } = JSON.parse(raw);
    if (Date.now() - ts < HTML_CACHE_TTL_MS && typeof html === 'string' && html.length > 300) {
      memCache.set(url, html);
      return html;
    }
    window.localStorage.removeItem(HTML_CACHE_PREFIX + hashUrl(url));
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function setCachedHtml(url, html) {
  if (!html || html.length < 300) return;
  memCache.set(url, html);
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HTML_CACHE_PREFIX + hashUrl(url), JSON.stringify({ ts: Date.now(), html }));
  } catch {
    try {
      Object.keys(window.localStorage)
        .filter((k) => k.startsWith(HTML_CACHE_PREFIX))
        .forEach((k) => window.localStorage.removeItem(k));
      window.localStorage.setItem(HTML_CACHE_PREFIX + hashUrl(url), JSON.stringify({ ts: Date.now(), html }));
    } catch {
      // Ignore quota fallback
    }
  }
}

async function fetchProxyOnce(normUrl) {
  const endpoint = `${SUPABASE_PROXY_BASE}?mode=answerkey&url=${encodeURIComponent(normUrl)}`;
  const resp = await fetch(endpoint, {
    method: 'GET',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
    signal: AbortSignal.timeout(22000),
  });
  let body = null;
  try {
    body = await resp.json();
  } catch {
    body = null;
  }
  if (resp.ok && body?.ok && typeof body.html === 'string' && body.html.length > 300) {
    return { html: body.html, finalUrl: body.finalUrl || normUrl };
  }
  const kind = body?.kind || (resp.status === 404 || resp.status === 403 || resp.status === 400 ? 'broken' : 'busy');
  const err = new Error(body?.error || `HTTP ${resp.status}`);
  err.kind = kind;
  throw err;
}

export async function fetchAnswerKeyHtmlFromUrl(rawUrl, onStatus = null) {
  const normUrl = normalizeAnswerKeyUrl(rawUrl);
  if (!isLikelyAnswerKeyUrl(normUrl)) {
    const err = new Error('Please paste a valid https://cdn.digialm.com or https://rrb.digialm.com response sheet URL.');
    err.kind = 'broken';
    throw err;
  }

  const cached = getCachedHtml(normUrl);
  if (cached) {
    onStatus?.('Loaded from instant cache!');
    return { html: cached, finalUrl: normUrl, fromCache: true };
  }

  if (inFlight.has(normUrl)) {
    onStatus?.('Completing background prefetch...');
    return inFlight.get(normUrl);
  }

  const job = (async () => {
    const maxAttempts = 3;
    let lastErr = null;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        if (attempt > 1) {
          onStatus?.(`Exam server busy, retrying (${attempt}/${maxAttempts})...`);
          await new Promise((r) => setTimeout(r, 1500 * attempt));
        } else {
          onStatus?.('Fetching response sheet via Mumbai proxy...');
        }
        const res = await fetchProxyOnce(normUrl);
        setCachedHtml(normUrl, res.html);
        return { ...res, fromCache: false };
      } catch (err) {
        lastErr = err;
        if (err?.kind === 'broken') break;
      }
    }
    throw lastErr || new Error('Could not fetch answer key URL');
  })().finally(() => {
    inFlight.delete(normUrl);
  });

  inFlight.set(normUrl, job);
  return job;
}

export function prefetchAnswerKeyHtml(rawUrl) {
  const normUrl = normalizeAnswerKeyUrl(rawUrl);
  if (!isLikelyAnswerKeyUrl(normUrl) || normUrl.length < 48) return;
  if (!/(\.html?|\.aspx|viewcand|per\/)/i.test(normUrl)) return;
  if (getCachedHtml(normUrl) || inFlight.has(normUrl)) return;
  fetchAnswerKeyHtmlFromUrl(normUrl).catch(() => {});
}

export function loadAnswerKeyHistory() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveAnswerKeyHistoryEntry(entry) {
  if (typeof window === 'undefined' || !entry?.shiftKey) return [];
  try {
    const prev = loadAnswerKeyHistory().filter((x) => x.shiftKey !== entry.shiftKey);
    const compact = {
      ...entry,
      questions: Array.isArray(entry.questions) ? entry.questions.slice(0, 150) : [],
      savedAt: Date.now(),
    };
    const next = [compact, ...prev].slice(0, 5);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}
