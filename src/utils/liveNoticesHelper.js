import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../lib/supabaseConfig.js';

const PROXY_NOTICES_URL = `${SUPABASE_URL}/functions/v1/rrb-proxy?mode=notices`;

async function fetchCacheJson(url, headers = {}, timeoutMs = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, { signal: controller.signal, cache: 'no-store', headers });
    if (!resp.ok) return null;
    const data = await resp.json();
    if (!data || !Array.isArray(data.notices)) return null;
    return data;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Loads the freshest RRB Live Notices cache across the static `/live_notices_cache.json`
 * bundle and the Supabase `rrb-proxy?mode=notices` edge endpoint (private-repo safe).
 */
export async function fetchLatestLiveNotices() {
  const [localData, proxyData] = await Promise.all([
    fetchCacheJson('/live_notices_cache.json', {}, 2500),
    fetchCacheJson(PROXY_NOTICES_URL, { apikey: SUPABASE_ANON_KEY }, 3500),
  ]);

  if (proxyData && localData) {
    const pTs = Date.parse(proxyData.updated_at_ist || '') || 0;
    const lTs = Date.parse(localData.updated_at_ist || '') || 0;
    return pTs >= lTs ? proxyData : localData;
  }
  return proxyData || localData;
}
