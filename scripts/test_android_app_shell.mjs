import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('AdSense is strictly disabled inside Android App WebView (policy protection)', () => {
  const appJsx = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
  assert.ok(appJsx.includes('!isAndroidApp()'), 'App.jsx must guard ensureAdSenseScriptLoaded with !isAndroidApp()');

  const adBanner = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdBanner.jsx'), 'utf8');
  assert.ok(adBanner.includes('isAndroidApp'), 'AdBanner.jsx must import isAndroidApp');
  assert.ok(adBanner.includes('!inAndroidApp'), 'AdBanner.jsx must suppress AdSense units in Android app');
});

test('Android App Links (.well-known/assetlinks.json) exists with verified SHA-256 fingerprint', () => {
  const assetLinksPath = path.join(rootDir, 'public', '.well-known', 'assetlinks.json');
  assert.ok(fs.existsSync(assetLinksPath), 'public/.well-known/assetlinks.json must exist');
  const data = JSON.parse(fs.readFileSync(assetLinksPath, 'utf8'));
  assert.equal(data[0]?.target?.package_name, 'com.railwayprep.app');
  assert.equal(
    data[0]?.target?.sha256_cert_fingerprints?.[0],
    '5D:26:E6:0F:33:36:DA:5D:A4:31:22:D3:E4:D3:60:8E:AD:28:C3:26:D2:F8:64:DC:AA:6E:63:8E:8D:C0:70:85'
  );
  const builtAssetLinks = path.join(rootDir, 'dist', '.well-known', 'assetlinks.json');
  assert.ok(fs.existsSync(builtAssetLinks), 'dist/.well-known/assetlinks.json must be emitted by build');
});

test('Native bridge utilities, WakeLock, Haptics, Offline Pack & Flagship /app UI exist', () => {
  const bridge = fs.readFileSync(path.join(rootDir, 'src', 'utils', 'nativeAppBridge.js'), 'utf8');
  assert.ok(bridge.includes('enableExamWakeLock'));
  assert.ok(bridge.includes('warmOfflineAppPack'));
  assert.ok(bridge.includes('triggerNativeHaptic'));
  assert.ok(bridge.includes('shareViaNativeOrWeb'));

  const cbt = fs.readFileSync(path.join(rootDir, 'src', 'components', 'CBTMockTestModal.jsx'), 'utf8');
  assert.ok(cbt.includes('enableExamWakeLock'), 'CBT exam modal must enable screen WakeLock');
  assert.ok(cbt.includes('triggerNativeHaptic'), 'CBT exam modal must use light tactile feedback');

  const appHtml = fs.readFileSync(path.join(rootDir, 'public', 'app', 'index.html'), 'utf8');
  assert.ok(appHtml.includes('#181B22') && appHtml.includes('#EA580C'), '/app page must use Flagship Slate + Saffron');
  assert.ok(appHtml.includes('Version 1.0.6'), '/app page fallback must reflect current 1.0.6 version');
  assert.equal(appHtml.includes('/logo.jpg'), false, '/app page must use lightweight logo.webp');

  const mainJava = fs.readFileSync(
    path.join(rootDir, 'android', 'app', 'src', 'main', 'java', 'com', 'railwayprep', 'app', 'MainActivity.java'),
    'utf8'
  );
  for (const method of ['setTheme', 'setKeepScreenOn', 'haptic', 'shareText']) {
    assert.ok(mainJava.includes(method), `MainActivity.java missing native bridge method: ${method}`);
  }

  const gradSettings = fs.readFileSync(path.join(rootDir, 'android', 'capacitor.settings.gradle'), 'utf8');
  assert.equal(gradSettings.includes('railwayprep-app'), false, 'capacitor.settings.gradle must not point to old railwayprep-app path');

  const versionJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'public', 'app-version.json'), 'utf8'));
  assert.equal(versionJson.version, '1.0.6', 'Keep public/app-version.json synced to live APK 1.0.6 until v1.0.7 APK is signed');
});
