/**
 * Shared normalization & safe bilingual text helpers for NCERT chapter data.
 * Handles alternative chapter object schemas uniformly across Reader & PDF Export.
 */

export function pickLocalized(value, lang = 'hi') {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (typeof value === 'object') {
    const fallbackLang = lang === 'hi' ? 'en' : 'hi';
    const picked = value[lang] ?? value[fallbackLang];
    if (picked !== undefined && picked !== null) return String(picked);
    const firstStr = Object.values(value).find((v) => typeof v === 'string' || typeof v === 'number');
    return firstStr !== undefined ? String(firstStr) : '';
  }
  return '';
}

export function pickLocalizedArray(value, lang = 'hi') {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== 'object') return [];
  const fallbackLang = lang === 'hi' ? 'en' : 'hi';
  const arr = value[lang] ?? value[fallbackLang];
  return Array.isArray(arr) ? arr : [];
}

/**
 * Unifies the three confusionBreakers item shapes across Class 9 & Class 10 modules:
 *  1) { pair, left, right }
 *  2) { pair, trap, truth }
 *  3) { title, wrong, right }
 */
export function normalizeConfusionBreaker(cb) {
  if (!cb || typeof cb !== 'object') {
    return { heading: null, isTrapPair: false, leftCard: null, rightCard: null };
  }
  const heading = cb.pair ?? cb.title ?? null;
  const isTrapPair = Boolean(
    cb.trap !== undefined || cb.truth !== undefined || cb.wrong !== undefined
  );
  if (isTrapPair) {
    return {
      heading,
      isTrapPair: true,
      leftCard: cb.truth ?? cb.right ?? cb.left ?? null,
      rightCard: cb.trap ?? cb.wrong ?? null,
    };
  }
  return {
    heading,
    isTrapPair: false,
    leftCard: cb.left ?? null,
    rightCard: cb.right ?? null,
  };
}
