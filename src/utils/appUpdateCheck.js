// Android app update check + in-app update banner.
//
// The RailwayPrep Android app (direct APK from railwayprep.com/app) loads
// this website with ?app=android&appv=<version>. The installed version is
// read from the native bridge (window.RailwayPrepNative.appVersion(), app
// v1.0.3+), the appv marker, and the remembered version — taking the
// newest of the three, because any one signal can be stale or missing:
// after an in-place update Android may resume the existing WebView page
// without reloading it, SPA navigation drops the appv query, and the
// bridge can appear a moment after the page loads, so the old version
// stayed remembered and the banner kept showing for the version already
// installed. A timed re-check in the first seconds also removes a
// banner decided before the bridge appeared. We compare the installed
// version with /app-version.json; if a newer APK exists we show a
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
export const APP_DOWNLOADED_KEY = 'railwayprep_app_popup_downloaded_at';

// Remember (permanently, this browser) that the student already went to
// download/install the app, so the download pop-up never shows again.
export function markAppDownloaded() {
  try { localStorage.setItem(APP_DOWNLOADED_KEY, String(Date.now())); } catch {}
}
const DISMISS_KEY = 'railwayprep_update_dismissed_for';
// Dismiss is session-only now: closing the banner with x or Later hides
// it for this app session, and it comes back next time the app opens,
// until the student actually updates. (Older builds remembered the
// dismiss permanently in localStorage; that key is cleared below.)
const SESSION_DISMISS_KEY = 'railwayprep_update_dismissed_session_for';

// True when this page is running inside the RailwayPrep Android app.
export function isAndroidApp() {
  if (typeof window === 'undefined') return false;
  try {
    if (window.RailwayPrepNative && window.RailwayPrepNative.appVersion) return true;
    const params = new URLSearchParams(window.location.search);
    if (params.get('app') === 'android') return true;
    return Boolean(localStorage.getItem(APP_VERSION_KEY));
  } catch {
    return false;
  }
}

// The version actually installed on the phone. The native bridge is
// ground truth (it reads the installed package version), so when it is
// visible its answer wins outright — a remembered newer version must
// not hide a genuine update, and a remembered older version must not
// resurrect the banner after updating. When the bridge is not visible
// yet (it can appear a moment after the page loads, and old apps have
// none), fall back to the newest of the appv launch marker and the
// remembered version: SPA navigation drops the appv query, and the
// remembered version lags behind an in-place update, so if either
// signal already says the latest version the banner must not show.
export function getInstalledAppVersion() {
  const clean = (value) => {
    const version = String(value || '').trim();
    return /^\d+(\.\d+)*$/.test(version) ? version : null;
  };
  let bridgeVersion = null;
  try {
    if (window.RailwayPrepNative && window.RailwayPrepNative.appVersion) {
      bridgeVersion = clean(window.RailwayPrepNative.appVersion());
    }
  } catch {}
  if (bridgeVersion) {
    try { localStorage.setItem(APP_VERSION_KEY, bridgeVersion); } catch {}
    return bridgeVersion;
  }
  const signals = [];
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('app') === 'android') {
      const marker = clean(params.get('appv'));
      if (marker) signals.push(marker);
    }
  } catch {}
  try {
    const remembered = clean(localStorage.getItem(APP_VERSION_KEY));
    if (remembered) signals.push(remembered);
  } catch {}
  if (!signals.length) return null;
  const newest = signals.reduce((best, version) =>
    (compareVersions(version, best) > 0 ? version : best));
  // Remember the newest signal so a later page load (bridge not yet
  // visible, appv query gone) cannot fall back to the old version.
  try { localStorage.setItem(APP_VERSION_KEY, newest); } catch {}
  return newest;
}

function getInstalledVersion() {
  return getInstalledAppVersion();
}

function compareVersions(a, b) {
  const pa = String(a).split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  }
  return 0;
}

let resumeListenerAdded = false;
let timedRecheckScheduled = false;

// options.force: show the banner even if it was dismissed this session
// (the side panel "Check for Latest Version" button). options.checkOnly:
// only report the status, never create the banner. options.autoStart:
// create the banner and press its Update Now button, so the in-app
// download starts right away. Resolves to { status, installed, latest }
// with status 'latest' | 'available' | 'error' | 'not-app'.
export function initAndroidAppUpdateCheck(options = {}) {
  if (typeof window === 'undefined') return Promise.resolve({ status: 'not-app' });
  try {
    // The native bridge can appear a moment after the page loads. If
    // the first check ran before it was visible, the banner may have
    // been decided from a stale signal, so re-check a few times in
    // the first seconds: a late bridge reporting the latest version
    // removes any wrong banner right away. Scheduled once per page
    // load, and harmless in a plain browser (no version, no banner).
    if (!timedRecheckScheduled) {
      timedRecheckScheduled = true;
      [2000, 5000, 10000].forEach((delay) => {
        setTimeout(() => initAndroidAppUpdateCheck(), delay);
      });
    }

    if (!getInstalledVersion()) return Promise.resolve({ status: 'not-app' }); // Not the Android app.

    // Mark app mode so CSS can keep the header and drawer clear of the
    // phone status bar (the app WebView draws edge-to-edge).
    document.documentElement.classList.add('rp-android-app');
    try {
      const dark = document.documentElement.classList.contains('dark');
      window.RailwayPrepNative?.setTheme?.(dark);
    } catch {}

    // After an in-place update Android may resume this same page without
    // reloading it, so re-check whenever the app comes back to the front:
    // the native version will have changed and any stale banner is removed.
    if (!resumeListenerAdded) {
      resumeListenerAdded = true;
      const recheck = () => {
        if (document.visibilityState === 'hidden') return;
        initAndroidAppUpdateCheck();
      };
      document.addEventListener('visibilitychange', recheck);
      window.addEventListener('pageshow', recheck);
      window.addEventListener('focus', recheck);
    }

    const installed = getInstalledVersion();
    return fetch('/app-version.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((latest) => {
        if (!latest || !latest.version) return { status: 'error', installed };
        if (compareVersions(latest.version, installed) <= 0) {
          // Already on the latest (or a newer) version: never show the
          // banner, remove a stale one, and clear the remembered dismiss.
          const stale = document.getElementById('rp-app-update-banner');
          if (stale) stale.remove();
          try { localStorage.removeItem(DISMISS_KEY); } catch {}
          return { status: 'latest', installed, latest: latest.version };
        }
        if (options.checkOnly) {
          return { status: 'available', installed, latest: latest.version };
        }
        try { localStorage.removeItem(DISMISS_KEY); } catch {}
        if (options.force) {
          // Manual check from the side panel: a session dismiss must
          // not hide the banner the student just asked for, and a
          // stale banner is replaced so its buttons are fresh.
          try { sessionStorage.removeItem(SESSION_DISMISS_KEY); } catch {}
          const stale = document.getElementById('rp-app-update-banner');
          if (stale) stale.remove();
        } else {
          try {
            if (sessionStorage.getItem(SESSION_DISMISS_KEY) === latest.version) {
              return { status: 'available', installed, latest: latest.version };
            }
          } catch {}
          if (document.getElementById('rp-app-update-banner')) {
            return { status: 'available', installed, latest: latest.version };
          }
        }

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
          'position:fixed', 'left:12px', 'right:12px',
          'bottom:max(12px, calc(env(safe-area-inset-bottom, 0px) + 12px))', 'z-index:9998',
          'background:#181B22', 'color:#F8FAFC', 'border:1px solid #2A303E', 'border-radius:16px', 'padding:14px 16px',
          'box-shadow:0 12px 32px rgba(0,0,0,.45)', 'font-family:system-ui,sans-serif',
        ].join(';');
        banner.innerHTML =
          '<div style="display:flex;gap:12px;align-items:flex-start;justify-content:space-between">' +
            '<span style="font-size:14px;line-height:1.5">' +
              '<strong>App update available (v' + latest.version + ')' + sizeMb + '.</strong><br>' +
              'You are on v' + installed + '.<br>' +
              'Your tests, notes and quiz already update automatically. ' +
              'Updating the app is optional — it keeps working without it.' +
            '</span>' +
            '<button type="button" data-rp-dismiss aria-label="Dismiss" ' +
              'style="background:none;border:0;color:#94A3B8;font-size:20px;cursor:pointer;padding:2px 4px">×</button>' +
          '</div>' +
          '<div style="display:flex;gap:10px;align-items:center;margin-top:12px">' +
            '<button type="button" data-rp-update ' +
              'style="background:#EA580C;color:#fff;font-weight:800;border:0;cursor:pointer;' +
              'padding:11px 18px;border-radius:12px;font-size:15px">Update Now</button>' +
            '<button type="button" data-rp-later ' +
              'style="background:none;border:0;color:#CBD5E1;font-weight:700;cursor:pointer;' +
              'padding:11px 6px;font-size:14px">Later</button>' +
            '<span data-rp-progress style="font-size:13px;color:#CBD5E1"></span>' +
          '</div>' +
          '<div data-rp-bar-wrap style="display:none;height:6px;border-radius:99px;' +
            'background:rgba(255,255,255,.16);margin-top:10px;overflow:hidden">' +
            '<div data-rp-bar style="height:100%;width:0%;background:#16A34A;transition:width .3s"></div>' +
          '</div>' +
          '<div data-rp-actions style="display:none;gap:10px;align-items:center;margin-top:12px;flex-wrap:wrap">' +
            '<button type="button" data-rp-retry ' +
              'style="background:#EA580C;color:#fff;font-weight:800;border:0;cursor:pointer;' +
              'padding:11px 18px;border-radius:12px;font-size:15px">Try Again</button>' +
            '<button type="button" data-rp-browser ' +
              'style="background:none;border:1px solid #475569;color:#F8FAFC;font-weight:700;cursor:pointer;' +
              'padding:10px 14px;border-radius:12px;font-size:14px">Download in Browser</button>' +
          '</div>';

        const dismiss = () => {
          // Session-only: x and Later both hide the banner for now, and
          // it returns on the next app session until the update is done.
          try { sessionStorage.setItem(SESSION_DISMISS_KEY, latest.version); } catch {}
          stopInstallWatchdog();
          banner.remove();
        };
        banner.querySelector('[data-rp-dismiss]').addEventListener('click', dismiss);
        banner.querySelector('[data-rp-later]').addEventListener('click', dismiss);

        const updateBtn = banner.querySelector('[data-rp-update]');
        const laterBtn = banner.querySelector('[data-rp-later]');
        const progressText = banner.querySelector('[data-rp-progress]');
        const barWrap = banner.querySelector('[data-rp-bar-wrap]');
        const bar = banner.querySelector('[data-rp-bar]');
        const actions = banner.querySelector('[data-rp-actions]');
        const retryBtn = banner.querySelector('[data-rp-retry]');
        const browserBtn = banner.querySelector('[data-rp-browser]');

        // The install screen must never leave the banner stuck on
        // "Opening install…". Older apps open Settings silently when
        // the install permission is missing and never tell the page,
        // so after the download completes we watch for the install
        // screen: if this page is still in front ~15 visible seconds
        // later, the install did not open and we offer a clear way
        // forward instead of hanging forever. Time spent in Settings
        // or the install screen (page hidden) does not count.
        let installWatchdog = null;
        let installWaitedMs = 0;
        // 'downloading' | 'installing' | 'help' | 'idle'
        let updatePhase = 'idle';
        let watchdogGeneration = 0;
        const stopInstallWatchdog = () => {
          watchdogGeneration += 1;
          if (installWatchdog) clearInterval(installWatchdog);
          installWatchdog = null;
          installWaitedMs = 0;
        };
        const showInstallHelp = (message) => {
          stopInstallWatchdog();
          updatePhase = 'help';
          progressText.textContent = message;
          updateBtn.style.display = 'none';
          laterBtn.style.display = 'none';
          actions.style.display = 'flex';
        };
        const hideInstallHelp = () => {
          actions.style.display = 'none';
          updateBtn.style.display = '';
          laterBtn.style.display = '';
        };
        // One watchdog for both phases. While downloading it only fires
        // after 60 visible seconds with NO progress movement, so a slow
        // but moving download never shows Try Again / Download in
        // Browser. Once the download is complete it fires after 15
        // visible seconds if no install screen opened. Each start bumps
        // the generation, so a watchdog from an earlier try can never
        // fire during a later try.
        const startInstallWatchdog = () => {
          stopInstallWatchdog();
          const generation = watchdogGeneration;
          installWatchdog = setInterval(() => {
            if (generation !== watchdogGeneration) return;
            if (!document.body.contains(banner)) { stopInstallWatchdog(); return; }
            if (document.visibilityState === 'hidden') return;
            installWaitedMs += 1000;
            if (updatePhase === 'downloading' && installWaitedMs >= 60000) {
              showInstallHelp(
                'The download seems to have stopped. Please check your ' +
                'connection, then tap Try Again.');
            } else if (updatePhase === 'installing' && installWaitedMs >= 15000) {
              showInstallHelp(
                'The install screen did not open. If Android asked for permission, ' +
                'allow installs from RailwayPrep, then tap Try Again.');
            }
          }, 1000);
        };

        // Native side (v1.0.6+) reports install state here; older apps
        // never call it, which is exactly what the watchdog covers.
        window.__rpUpdateState = (state) => {
          if (state === 'permission') {
            showInstallHelp(
              'One permission is needed: allow installs from RailwayPrep in the ' +
              'Settings screen, come back here, then tap Try Again. ' +
              'The update is already downloaded.');
          } else if (state === 'installing') {
            updatePhase = 'installing';
            hideInstallHelp();
            progressText.textContent = 'Opening install screen…';
            startInstallWatchdog();
          } else if (state === 'failed') {
            showInstallHelp('The update could not be installed. Please tap Try Again.');
          }
        };

        // Native side (v1.0.3+) reports download progress here.
        window.__rpUpdateProgress = (pct) => {
          barWrap.style.display = 'block';
          if (pct >= 100) {
            updatePhase = 'installing';
            hideInstallHelp();
            bar.style.width = '100%';
            progressText.textContent = 'Download complete. Opening install…';
            startInstallWatchdog();
          } else if (pct >= 0) {
            // Download is moving: never show the fallback buttons, and
            // restart the stuck timer from this progress update.
            updatePhase = 'downloading';
            hideInstallHelp();
            bar.style.width = pct + '%';
            progressText.textContent = 'Downloading… ' + pct + '%';
            installWaitedMs = 0;
            if (!installWatchdog) startInstallWatchdog();
          } else {
            showInstallHelp('Download failed. Please tap Try Again.');
          }
        };

        browserBtn.addEventListener('click', () => {
          // Different host => the app opens the phone browser, which
          // downloads and installs the APK the usual way.
          progressText.textContent = 'Opening download in your browser…';
          window.location.href = browserApkUrl;
        });
        retryBtn.addEventListener('click', () => {
          stopInstallWatchdog();
          updatePhase = 'idle';
          actions.style.display = 'none';
          updateBtn.style.display = '';
          laterBtn.style.display = '';
          updateBtn.disabled = false;
          updateBtn.textContent = 'Update Now';
          updateBtn.click();
        });

        updateBtn.addEventListener('click', () => {
          let bridgeStarted = false;
          try {
            if (window.RailwayPrepNative && window.RailwayPrepNative.downloadUpdate) {
              // In-app download with progress, then the install screen.
              updateBtn.disabled = true;
              updateBtn.textContent = 'Downloading…';
              barWrap.style.display = 'block';
              progressText.textContent = 'Starting download…';
              window.RailwayPrepNative.downloadUpdate(apkUrl);
              bridgeStarted = true;
            }
          } catch {
            bridgeStarted = false;
          }
          if (bridgeStarted) {
            // Download is running inside the app. The watchdog only
            // fires if progress stops and no install screen opens.
            updatePhase = 'downloading';
            startInstallWatchdog();
          } else if (compareVersions(installed, '1.0.3') >= 0) {
            // App v1.0.3+ has a native WebView download listener even if
            // the JS bridge is not visible on this page, so a same-host
            // APK link downloads inside the app and opens the install
            // screen — no browser involved.
            updateBtn.disabled = true;
            updateBtn.textContent = 'Downloading…';
            progressText.textContent = 'Downloading update inside the app…';
            updatePhase = 'downloading';
            startInstallWatchdog();
            window.location.href = apkUrl;
          } else {
            // Old app without a download handler: open the APK in the
            // phone browser (different host => external), which
            // downloads and installs it normally.
            progressText.textContent = 'Opening download in your browser…';
            window.location.href = browserApkUrl;
          }
        });

        document.body.appendChild(banner);
        if (options.autoStart) updateBtn.click();
        return { status: 'available', installed, latest: latest.version };
      })
      .catch(() => ({ status: 'error', installed: getInstalledVersion() }));
  } catch {
    // Update check must never break the site.
    return Promise.resolve({ status: 'error' });
  }
}

// Side panel "Check for Latest Version" (app only): report whether an
// update exists without showing the banner yet.
export function checkForLatestAppVersion() {
  return initAndroidAppUpdateCheck({ checkOnly: true });
}

// Start the update from the side panel: show the banner (even if it
// was dismissed this session) and press Update Now, reusing the exact
// in-app download/install flow, progress and fallback buttons.
export function startAppUpdateFromPanel() {
  return initAndroidAppUpdateCheck({ force: true, autoStart: true });
}
