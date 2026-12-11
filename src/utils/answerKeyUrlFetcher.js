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

export const RRB_PARAMEDICAL_LOGIN_URL =
  'https://rrb.digialm.com//EForms/configuredHtml/33244/103377/VCEkJmRHV2o6qDNSV4/login.html';

export function isDigialmLoginPortalUrl(rawUrl = '') {
  const s = String(rawUrl || '').trim();
  if (!s) return false;
  return /digialm\.com\/+EForms\/configuredHtml\/|\/login\.html(?:[?#]|$)/i.test(s);
}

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

// Accept messy pasted text: a link surrounded by other words (e.g. a WhatsApp
// forward), missing https://, quotes or trailing punctuation. Extracts the
// first official-looking URL so the student never has to clean it up.
export function extractAnswerKeyUrl(text = '') {
  const raw = String(text || '');
  if (!raw.trim()) return '';
  const withScheme = raw.match(/https?:\/\/[^\s"'<>]+/i);
  const bare = raw.match(/(?:[a-z0-9-]+\.)*(?:digialm\.com|tcsion\.com|cbexams\.com)[^\s"'<>]*/i);
  let candidate = withScheme ? withScheme[0] : bare ? `https://${bare[0]}` : '';
  if (!candidate) return '';
  candidate = candidate.replace(/[),.;!?\]]+$/, '');
  return candidate.replace(/^(https?:\/\/)rrb\.digialm\.com/i, '$1cdn.digialm.com');
}

export function normalizeAnswerKeyUrl(rawUrl = '') {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  const extracted = extractAnswerKeyUrl(trimmed);
  if (extracted) return extracted;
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

function inspectHtmlProblem(html) {
  if (typeof html !== 'string') return 'busy';
  const trimmed = html.trim();
  if (trimmed.length < 300 || trimmed[0] === '{' || trimmed[0] === '[') return 'busy';
  const titleMatch = trimmed.match(/<title[^>]*>([\s\S]{0,200}?)<\/title>/i);
  const title = titleMatch ? titleMatch[1] : '';
  if (/\b(404|410)\b|not found/i.test(title)) return 'broken';
  if (
    /server error in '\/' application|server too busy|service unavailable|runtime error|just a moment/i.test(
      trimmed.slice(0, 5000)
    )
  ) {
    return 'busy';
  }
  const hasQuestionBlock = /(question-pnl|questionRowTbl|rightAns|wrngAns|Chosen\s*Option)/i.test(trimmed);
  if (
    !hasQuestionBlock &&
    /(login\.html|EForms\/configuredHtml|Candidate\s*Login|User\s*ID.*Password|Registration\s*Number)/i.test(
      trimmed.slice(0, 12000)
    )
  ) {
    return 'login_portal';
  }
  return null;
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
    const htmlProb = inspectHtmlProblem(body.html);
    if (!htmlProb) {
      return { html: body.html, finalUrl: body.finalUrl || normUrl };
    }
    const probErr = new Error(
      htmlProb === 'broken'
        ? 'Response sheet page not found (404)'
        : htmlProb === 'login_portal'
        ? 'Digialm Login Portal URL detected instead of personal Response Sheet URL'
        : 'Exam server temporarily busy'
    );
    probErr.kind = htmlProb;
    throw probErr;
  }
  const kind = body?.kind || (resp.status === 404 || resp.status === 403 || resp.status === 400 ? 'broken' : 'busy');
  const err = new Error(body?.error || `HTTP ${resp.status}`);
  err.kind = kind;
  throw err;
}

export async function fetchAnswerKeyHtmlFromUrl(rawUrl, onStatus = null) {
  const normUrl = normalizeAnswerKeyUrl(rawUrl);
  if (isDigialmLoginPortalUrl(normUrl)) {
    const err = new Error(
      'This is the Digialm Login page URL. Please log in first, open your Candidate Response tab, and copy that new response sheet URL (or save the page as .html).'
    );
    err.kind = 'login_portal';
    throw err;
  }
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
        if (err?.kind === 'broken' || err?.kind === 'login_portal') break;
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
  if (!isLikelyAnswerKeyUrl(normUrl) || isDigialmLoginPortalUrl(normUrl) || normUrl.length < 48) return;
  if (!/(\.html?|\.aspx|viewcand|per\/)/i.test(normUrl)) return;
  if (getCachedHtml(normUrl) || inFlight.has(normUrl)) return;
  fetchAnswerKeyHtmlFromUrl(normUrl).catch(() => {});
}

const IDB_NAME = 'RailwayPrepAnswerKeyVault';
const IDB_STORE = 'sheets';

function openVaultDb() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'shiftKey' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbPutSheet(entry) {
  const db = await openVaultDb();
  if (!db) return;
  try {
    await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put({ ...entry, savedAt: Date.now() });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore IDB write error
  }
}

export async function loadFullHistorySheet(shiftKey) {
  if (!shiftKey) return null;
  const db = await openVaultDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(shiftKey);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export const DIGIALM_BOOKMARKLET_CODE =
  "javascript:(function(){var u=location.href;if(!/digialm|tcsion|cbexams/i.test(u)){var f=document.querySelector('iframe[src*=\"digialm\"],iframe[src*=\"cdn.\"]');if(f&&f.src)u=f.src;}window.open('https://railwayprep.com/tools/rrb-answer-key-calculator?url='+encodeURIComponent(u),'_blank');})();";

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
  // Store full 150-question payload safely in IndexedDB (avoids 5MB localStorage quota overflow)
  idbPutSheet({
    ...entry,
    questions: Array.isArray(entry.questions) ? entry.questions.slice(0, 200) : [],
  });
  try {
    const prev = loadAnswerKeyHistory().filter((x) => x.shiftKey !== entry.shiftKey);
    const lightweightSummary = {
      ...entry,
      questions: [],
      hasIndexedQuestions: Array.isArray(entry.questions) && entry.questions.length > 0,
      savedAt: Date.now(),
    };
    const next = [lightweightSummary, ...prev].slice(0, 8);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    return next;
  } catch {
    return [];
  }
}
