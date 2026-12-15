import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  EEA_UK_CONSENT_REGIONS,
  getConsentTelemetryStatus,
  normalizeTrackedPath,
} from '../src/utils/googleServices.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('index.html configures regional Consent Mode defaults before gtag.js without wait_for_update', () => {
  const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const consentIdx = html.indexOf("gtag('consent', 'default'");
  const gtagScriptIdx = html.indexOf('src="https://www.googletagmanager.com/gtag/js');
  assert.ok(consentIdx > 0, 'index.html must configure gtag consent default');
  assert.ok(gtagScriptIdx > consentIdx, 'consent default must execute before async gtag.js script tag');
  assert.equal(html.includes('wait_for_update'), false, 'index.html must not delay pings with wait_for_update');
  assert.ok(html.includes('region: EEA_UK_REGIONS'), 'index.html must scope strict default denied to EEA/UK/CH');
  assert.ok(html.includes("analytics_storage: 'granted'"), 'index.html must default non-EEA visitors to granted unless rejected');
});

test('googleServices.js supports regional consent, unblocked AdSense Limited Ads, and cookieless path normalization', () => {
  assert.ok(EEA_UK_CONSENT_REGIONS.includes('DE') && EEA_UK_CONSENT_REGIONS.includes('GB') && EEA_UK_CONSENT_REGIONS.includes('CH'));
  assert.equal(EEA_UK_CONSENT_REGIONS.includes('IN'), false, 'India must not be inside strict EEA opt-in region list');

  assert.equal(normalizeTrackedPath(''), '/');
  assert.equal(normalizeTrackedPath('https://railwayprep.com/mock-tests/?exam=alp#top'), '/mock-tests');
  assert.equal(normalizeTrackedPath('PYQ-Explorer/'), '/pyq-explorer');
  assert.equal(normalizeTrackedPath('/a'.repeat(80)).length, 100);
  assert.equal(getConsentTelemetryStatus(), 'default');

  const src = fs.readFileSync(path.join(rootDir, 'src', 'utils', 'googleServices.js'), 'utf8');
  assert.equal(src.includes('if (!hasAdsConsent()) return false'), false, 'AdSense loader must allow Limited/NPA ads when cookies rejected');
  assert.equal(src.includes('wait_for_update'), false, 'googleServices.js must not add wait_for_update delay');
  assert.ok(src.includes('/rest/v1/rpc/site_visit_ping'), 'trackSiteVisit must ping cookieless Supabase RPC');
});

test('AdBanner.jsx and App.jsx enable AdSense for all non-paid web users while protecting Paid Pro and Android WebView', () => {
  const banner = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdBanner.jsx'), 'utf8');
  assert.equal(banner.includes('hasAnalyticsConsent'), false, 'AdBanner.jsx must not block ads behind analytics consent');
  assert.equal(banner.includes('consentAccepted'), false, 'AdBanner.jsx must render Limited/NPA ads even without cookie banner click');
  assert.ok(banner.includes('!inAndroidApp'), 'AdBanner.jsx must suppress ads inside Android app');
  assert.ok(banner.includes('!hideAds'), 'AdBanner.jsx must respect Paid Pro hideAds flag');

  const app = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
  assert.ok(app.includes('const hideAdsForUser = isPaidPro || !authResolved;'), 'App.jsx must guard ads while resolving profile and hide for Paid Pro');
  assert.ok(app.includes('if (!idleWidgetsReady || !authResolved || isPaidPro) return;'), 'App.jsx must suppress AdSense script for Paid Pro');
  assert.ok(app.includes('trackSiteVisit(window.location.pathname)'), 'App.jsx must trigger cookieless site visit ping');
});

test('Cookieless Supabase migration & Admin Live Drill-Down views are wired cleanly', () => {
  const sql = fs.readFileSync(
    path.join(rootDir, 'supabase', 'migrations', '20261214_consent_adsense_and_site_visits.sql'),
    'utf8'
  );
  for (const needle of ['site_traffic_buckets', 'site_visit_ping', 'site_visits_today', 'site_visits_15m', 'site_rejected_today']) {
    assert.ok(sql.includes(needle), `Migration missing ${needle}`);
  }

  const addons = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminAddons.jsx'), 'utf8');
  assert.ok(addons.includes("'site_visits_today'"));
  assert.ok(addons.includes("'site_visits_15m'"));

  const drilldown = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminDrilldownPanel.jsx'), 'utf8');
  assert.ok(drilldown.includes("'site_visits_today'"));
  assert.ok(drilldown.includes("'site_visits_15m'"));
  assert.ok(drilldown.includes('consent_rejected'));
});

test('CookieConsentBanner is a compact bottom bar and AppDownloadPopup never stacks on initial load', () => {
  const cookie = fs.readFileSync(path.join(rootDir, 'src', 'components', 'CookieConsentBanner.jsx'), 'utf8');
  assert.ok(cookie.includes('dark:bg-[#141822]') && cookie.includes('rp-keep-white'), 'Cookie banner needs Flagship Light+Dark contrast');
  assert.ok(!cookie.includes('Remember your chosen exams'), 'Cookie banner default view must stay compact without 4-bullet wall');
  assert.ok(cookie.includes('Reject All') && cookie.includes('Accept All') && cookie.includes('Manage'), 'Cookie banner must keep Reject/Accept/Manage controls');

  const appPopup = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AppDownloadPopup.jsx'), 'utf8');
  assert.ok(appPopup.includes('rp-keep-dark') && appPopup.includes('rp-keep-white'), 'AppDownloadPopup must lock dark background and white text contrast');
  assert.ok(appPopup.includes('isCookieBannerCurrentlyOpen') && appPopup.includes('hasStoredConsent'), 'AppDownloadPopup must wait for consent and never stack with Cookie banner');
  assert.equal(appPopup.includes('startClock(12000)'), false, 'AppDownloadPopup must not show in 12s before consent is given');
});
