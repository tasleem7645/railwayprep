// Android app update check.
//
// The RailwayPrep Android app (direct APK from railwayprep.com/app) loads
// this website with ?app=android&appv=<version>. We remember that version,
// then compare it with /app-version.json. If a newer APK exists, show a
// small banner linking to the download page. Website content itself always
// updates instantly; this is only for native app updates.

const APP_VERSION_KEY = 'railwayprep_android_app_version';

// True when this page is running inside the RailwayPrep Android app
// (it loads the site with ?app=android&appv=<version>; the version is
// remembered so in-app navigation without the query still counts).
export function isAndroidApp() {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('app') === 'android') return true;
    return Boolean(localStorage.getItem(APP_VERSION_KEY));
  } catch {
    return false;
  }
}

function compareVersions(a, b) {
  const pa = String(a).split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  }
  return 0;
}

export function initAndroidAppUpdateCheck() {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('app') === 'android' && params.get('appv')) {
      localStorage.setItem(APP_VERSION_KEY, params.get('appv'));
    }
    const installed = localStorage.getItem(APP_VERSION_KEY);
    if (!installed) return; // Not the Android app; nothing to check.

    // Mark app mode so CSS can keep the header and drawer clear of the
    // phone status bar (the app WebView draws edge-to-edge).
    document.documentElement.classList.add('rp-android-app');

    fetch('/app-version.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((latest) => {
        if (!latest || !latest.version) return;
        if (compareVersions(latest.version, installed) <= 0) return;
        if (document.getElementById('rp-app-update-banner')) return;

        const banner = document.createElement('div');
        banner.id = 'rp-app-update-banner';
        banner.setAttribute('role', 'status');
        banner.style.cssText = [
          'position:fixed', 'left:12px', 'right:12px', 'bottom:12px', 'z-index:9998',
          'background:#102A43', 'color:#fff', 'border-radius:14px', 'padding:14px 16px',
          'display:flex', 'gap:12px', 'align-items:center', 'justify-content:space-between',
          'box-shadow:0 10px 30px rgba(0,0,0,.35)', 'font-family:system-ui,sans-serif',
        ].join(';');
        banner.innerHTML =
          '<span style="font-size:14px;line-height:1.45">A new RailwayPrep app update ' +
          '(v' + latest.version + ') is available.</span>' +
          '<a href="/app" style="background:#C24E0A;color:#fff;font-weight:800;' +
          'padding:10px 14px;border-radius:10px;text-decoration:none;white-space:nowrap">Update</a>' +
          '<button type="button" aria-label="Dismiss" style="background:none;border:0;' +
          'color:#C9D8E8;font-size:18px;cursor:pointer;padding:4px">×</button>';
        banner.querySelector('button').addEventListener('click', () => banner.remove());
        document.body.appendChild(banner);
      })
      .catch(() => {});
  } catch {
    // Update check must never break the site.
  }
}
