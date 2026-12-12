// Android app update check + in-app update banner.
//
// The RailwayPrep Android app (direct APK from railwayprep.com/app) loads
// this website with ?app=android&appv=<version>. We remember that version,
// then compare it with /app-version.json. If a newer APK exists we show a
// dismissible banner. Updating is always optional: the app keeps working
// on the old version, and website content (tests, notes, quiz) already
// updates instantly because it loads live from railwayprep.com.
//
// "Update Now" behaviour:
//  - App v1.0.3+ exposes window.RailwayPrepNative.downloadUpdate(), which
//    downloads the APK inside the app (with progress) and opens the
//    Android install screen when done.
//  - Older apps (1.0.1/1.0.2) have no download handler in their WebView,
//    so a same-host APK link silently does nothing there. For them the
//    button points at the www host instead: Capacitor treats a different
//    host as external and opens the phone browser, which downloads the
//    APK normally. That is how old-app students reach 1.0.3.

const APP_VERSION_KEY = 'railwayprep_android_app_version';
const DISMISS_KEY = 'railwayprep_update_dismissed_for';

// True when this page is running inside the RailwayPrep Android app.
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
        if (localStorage.getItem(DISMISS_KEY) === latest.version) return;
        if (document.getElementById('rp-app-update-banner')) return;

        const apkPath = latest.apkUrl || '/downloads/railwayprep.apk';
        const apkUrl = new URL(apkPath, window.location.origin).href;
        // Different host => Capacitor opens the external browser.
        const browserApkUrl = apkUrl.replace('://railwayprep.com', '://www.railwayprep.com');
        const sizeMb = latest.sizeBytes
          ? ` (${(latest.sizeBytes / 1048576).toFixed(1)} MB)`
          : '';

        const banner = document.createElement('div');
        banner.id = 'rp-app-update-banner';
        banner.setAttribute('role', 'status');
        banner.style.cssText = [
          'position:fixed', 'left:12px', 'right:12px', 'bottom:12px', 'z-index:9998',
          'background:#102A43', 'color:#fff', 'border-radius:14px', 'padding:14px 16px',
          'box-shadow:0 10px 30px rgba(0,0,0,.35)', 'font-family:system-ui,sans-serif',
        ].join(';');
        banner.innerHTML =
          '<div style="display:flex;gap:12px;align-items:flex-start;justify-content:space-between">' +
            '<span style="font-size:14px;line-height:1.5">' +
              '<strong>App update available (v' + latest.version + ')' + sizeMb + '.</strong><br>' +
              'Your tests, notes and quiz already update automatically. ' +
              'Updating the app is optional — it keeps working without it.' +
            '</span>' +
            '<button type="button" data-rp-dismiss aria-label="Dismiss" ' +
              'style="background:none;border:0;color:#C9D8E8;font-size:20px;cursor:pointer;padding:2px 4px">×</button>' +
          '</div>' +
          '<div style="display:flex;gap:10px;align-items:center;margin-top:12px">' +
            '<button type="button" data-rp-update ' +
              'style="background:#C24E0A;color:#fff;font-weight:800;border:0;cursor:pointer;' +
              'padding:11px 18px;border-radius:10px;font-size:15px">Update Now</button>' +
            '<button type="button" data-rp-later ' +
              'style="background:none;border:0;color:#C9D8E8;font-weight:700;cursor:pointer;' +
              'padding:11px 6px;font-size:14px">Later</button>' +
            '<span data-rp-progress style="font-size:13px;color:#C9D8E8"></span>' +
          '</div>' +
          '<div data-rp-bar-wrap style="display:none;height:6px;border-radius:99px;' +
            'background:rgba(255,255,255,.18);margin-top:10px;overflow:hidden">' +
            '<div data-rp-bar style="height:100%;width:0%;background:#F59E0B;transition:width .3s"></div>' +
          '</div>';

        const dismiss = () => {
          try { localStorage.setItem(DISMISS_KEY, latest.version); } catch {}
          banner.remove();
        };
        banner.querySelector('[data-rp-dismiss]').addEventListener('click', dismiss);
        banner.querySelector('[data-rp-later]').addEventListener('click', dismiss);

        const updateBtn = banner.querySelector('[data-rp-update]');
        const progressText = banner.querySelector('[data-rp-progress]');
        const barWrap = banner.querySelector('[data-rp-bar-wrap]');
        const bar = banner.querySelector('[data-rp-bar]');

        // Native side (v1.0.3+) reports download progress here.
        window.__rpUpdateProgress = (pct) => {
          barWrap.style.display = 'block';
          if (pct >= 0) {
            bar.style.width = pct + '%';
            progressText.textContent = pct >= 100
              ? 'Download complete. Opening install…'
              : 'Downloading… ' + pct + '%';
          } else {
            progressText.textContent = 'Download failed. Please try again.';
            updateBtn.disabled = false;
            updateBtn.textContent = 'Update Now';
          }
        };

        updateBtn.addEventListener('click', () => {
          if (window.RailwayPrepNative && window.RailwayPrepNative.downloadUpdate) {
            // In-app download with progress, then the install screen.
            updateBtn.disabled = true;
            updateBtn.textContent = 'Downloading…';
            barWrap.style.display = 'block';
            progressText.textContent = 'Starting download…';
            window.RailwayPrepNative.downloadUpdate(apkUrl);
          } else {
            // Old app without a download handler: open the APK in the
            // phone browser (different host => external), which
            // downloads and installs it normally.
            progressText.textContent = 'Opening download in your browser…';
            window.location.href = browserApkUrl;
          }
        });

        document.body.appendChild(banner);
      })
      .catch(() => {});
  } catch {
    // Update check must never break the site.
  }
}
