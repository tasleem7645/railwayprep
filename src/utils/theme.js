import { syncNativeTheme } from './nativeAppBridge';

// Site-wide theme (light Option A default, optional dark).
// The inline script in index.html applies the stored choice before first
// paint; this module keeps React state, the <html> class and storage in sync.
export const THEME_KEY = 'railwayprep_theme_v2';
export const LEGACY_SIDEPANEL_DARK_KEY = 'railwayprep_sidepanel_dark_v1';
export const THEME_EVENT = 'railwayprep:theme-change';

export function getStoredTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    // Migrate the old side-panel-only dark choice to the site-wide theme.
    if (localStorage.getItem(LEGACY_SIDEPANEL_DARK_KEY) === '1') return 'dark';
  } catch {}
  return 'light';
}

export function applyTheme(theme) {
  const dark = theme === 'dark';
  try {
    const root = document.documentElement;
    root.classList.toggle('dark', dark);
    root.dataset.theme = dark ? 'dark' : 'light';
    root.style.colorScheme = dark ? 'dark' : 'light';
    const cs = document.querySelector('meta[name="color-scheme"]');
    if (cs) cs.content = dark ? 'dark' : 'light';
    const tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.content = dark ? '#0B0E14' : '#181B22';
    syncNativeTheme(dark);
  } catch {}
  return dark ? 'dark' : 'light';
}

export function setTheme(theme) {
  const next = applyTheme(theme);
  try {
    localStorage.setItem(THEME_KEY, next);
    localStorage.setItem(LEGACY_SIDEPANEL_DARK_KEY, next === 'dark' ? '1' : '0');
  } catch {}
  try {
    window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { theme: next } }));
  } catch {}
  return next;
}

export function initTheme() {
  return applyTheme(getStoredTheme());
}
