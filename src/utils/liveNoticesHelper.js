import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../lib/supabaseConfig.js';

const PROXY_NOTICES_URL = `${SUPABASE_URL}/functions/v1/rrb-proxy?mode=notices`;

async function fetchCacheJson(url, headers = {}, timeoutMs = 3500, cacheMode = 'default') {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, { signal: controller.signal, cache: cacheMode, headers });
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
 * Returns edge-cached `/live_notices_cache.json` immediately (~20-50ms) instead of blocking
 * on the remote Supabase Edge Function, then refreshes from `rrb-proxy?mode=notices` in background.
 */
export async function fetchLatestLiveNotices(onFreshUpdate = null) {
  const localData = await fetchCacheJson('/live_notices_cache.json', {}, 2000, 'default');

  const refreshFromProxy = async () => {
    const proxyData = await fetchCacheJson(
      PROXY_NOTICES_URL,
      { apikey: SUPABASE_ANON_KEY },
      3500,
      'no-store'
    );
    if (!proxyData) return localData;
    if (localData) {
      const pTs = Date.parse(proxyData.updated_at_ist || '') || 0;
      const lTs = Date.parse(localData.updated_at_ist || '') || 0;
      if (pTs > lTs) {
        onFreshUpdate?.(proxyData);
        return proxyData;
      }
      return localData;
    }
    onFreshUpdate?.(proxyData);
    return proxyData;
  };

  if (localData) {
    if (typeof window !== 'undefined') {
      const scheduleRefresh = () => {
        void refreshFromProxy();
      };
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(scheduleRefresh, { timeout: 3000 });
      } else {
        setTimeout(scheduleRefresh, 1800);
      }
    }
    return localData;
  }

  return refreshFromProxy();
}
