/**
 * Shared SPA route & query-string normalization helpers.
 *
 * Keeps tab keys cleanly separated from search strings regardless of whether a
 * caller passes `'mock-tests?exam=alp'`, `('mock-tests', '?exam=alp')`, or
 * `('mock-tests', { search: '?exam=alp' })`, and collapses exact duplicate
 * `?query?query` fragments without corrupting nested `?` inside URL params.
 */

export function normalizeSearchQuery(rawSearch = '') {
  let s = String(rawSearch || '').trim();
  if (!s) return '';
  while (s.startsWith('??')) s = s.slice(1);
  if (!s.startsWith('?')) s = `?${s}`;
  if (s === '?') return '';
  while (s.length > 2 && s.length % 2 === 0) {
    const half = s.slice(0, s.length / 2);
    if (half.startsWith('?') && s.slice(s.length / 2) === half) {
      s = half;
    } else {
      break;
    }
  }
  return s;
}

export function parseRouteTarget(rawTab, searchOrOpts = undefined) {
  const raw = String(rawTab || '').trim();
  const qIdx = raw.indexOf('?');
  const basePart = (qIdx === -1 ? raw : raw.slice(0, qIdx)).replace(/^\/+|\/+$/g, '');
  const embeddedSearch = qIdx === -1 ? '' : normalizeSearchQuery(raw.slice(qIdx));
  const tab = basePart || 'home';

  if (typeof searchOrOpts === 'string') {
    const explicit = normalizeSearchQuery(searchOrOpts);
    return {
      tab,
      search: explicit || embeddedSearch,
      hasExplicitSearch: true,
    };
  }

  if (searchOrOpts && typeof searchOrOpts === 'object' && searchOrOpts.search !== undefined) {
    const explicit = normalizeSearchQuery(searchOrOpts.search);
    return {
      tab,
      search: explicit || embeddedSearch,
      hasExplicitSearch: true,
    };
  }

  if (embeddedSearch) {
    return {
      tab,
      search: embeddedSearch,
      hasExplicitSearch: true,
    };
  }

  return {
    tab,
    search: undefined,
    hasExplicitSearch: false,
  };
}
