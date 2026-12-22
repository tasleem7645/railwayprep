import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeSearchQuery, parseRouteTarget } from '../src/utils/routeNavigation.js';
import { buildGaPageViewPayload } from '../src/utils/googleServices.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('normalizeSearchQuery collapses repeated duplicate ?query fragments without corrupting nested ?url values', () => {
  assert.equal(normalizeSearchQuery(''), '');
  assert.equal(normalizeSearchQuery('?'), '');
  assert.equal(normalizeSearchQuery('exam=alp'), '?exam=alp');
  assert.equal(normalizeSearchQuery('??exam=alp'), '?exam=alp');
  assert.equal(normalizeSearchQuery('?exam=alp?exam=alp'), '?exam=alp');
  assert.equal(normalizeSearchQuery('?exam=ntpc-grad?exam=ntpc-grad'), '?exam=ntpc-grad');
  assert.equal(normalizeSearchQuery('?tab=referral?tab=referral'), '?tab=referral');
  assert.equal(normalizeSearchQuery('?app=android&appv=1.0.6?app=android&appv=1.0.6'), '?app=android&appv=1.0.6');
  assert.equal(
    normalizeSearchQuery('?exam=alp&year=2026&cbt=cbt1&mode=full?exam=alp&year=2026&cbt=cbt1&mode=full'),
    '?exam=alp&year=2026&cbt=cbt1&mode=full'
  );
  // Legitimate nested URL inside ?url= must remain untouched
  assert.equal(
    normalizeSearchQuery('?url=https://digialm.com/per/g01/pub?id=123'),
    '?url=https://digialm.com/per/g01/pub?id=123'
  );
});

test('parseRouteTarget handles combined routes, string search args, and { search } option objects uniformly', () => {
  assert.deepEqual(parseRouteTarget('mock-tests?exam=ntpc-grad'), {
    tab: 'mock-tests',
    search: '?exam=ntpc-grad',
    hasExplicitSearch: true,
  });
  assert.deepEqual(parseRouteTarget('mock-tests', '?exam=ntpc-grad'), {
    tab: 'mock-tests',
    search: '?exam=ntpc-grad',
    hasExplicitSearch: true,
  });
  assert.deepEqual(parseRouteTarget('shift-wise-marks-analysis', { search: '?exam=alp' }), {
    tab: 'shift-wise-marks-analysis',
    search: '?exam=alp',
    hasExplicitSearch: true,
  });
  assert.deepEqual(parseRouteTarget('/pass-pro?tab=referral', '?tab=referral'), {
    tab: 'pass-pro',
    search: '?tab=referral',
    hasExplicitSearch: true,
  });
  assert.deepEqual(parseRouteTarget('mock-tests?exam=ntpc-grad', ''), {
    tab: 'mock-tests',
    search: '?exam=ntpc-grad',
    hasExplicitSearch: true,
  });
  assert.deepEqual(parseRouteTarget('mock-tests', { year: 'ntpc-grad' }), {
    tab: 'mock-tests',
    search: undefined,
    hasExplicitSearch: false,
  });
  assert.deepEqual(parseRouteTarget('/'), {
    tab: 'home',
    search: undefined,
    hasExplicitSearch: false,
  });
});

test('buildGaPageViewPayload always keeps page_path query-free while preserving query string on page_location', () => {
  const mocksPayload = buildGaPageViewPayload('/mock-tests?exam=alp', 'Mock Tests');
  assert.equal(mocksPayload.page_path, '/mock-tests');
  assert.equal(mocksPayload.page_location, 'https://railwayprep.com/mock-tests?exam=alp');
  assert.equal(mocksPayload.page_title, 'Mock Tests');

  const dedupedPayload = buildGaPageViewPayload('/pass-pro?tab=referral?tab=referral', 'Pass Pro');
  assert.equal(dedupedPayload.page_path, '/pass-pro');
  assert.equal(dedupedPayload.page_location, 'https://railwayprep.com/pass-pro?tab=referral');

  const appPayload = buildGaPageViewPayload('/?app=android&appv=1.0.6', 'Home');
  assert.equal(appPayload.page_path, '/');
  assert.equal(appPayload.page_location, 'https://railwayprep.com/?app=android&appv=1.0.6');
});

test('index.html GA4 page_view sends page_location with search and pathname-only page_path', () => {
  const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  assert.ok(
    html.includes('page_location: window.location.origin + pathname + search'),
    'index.html must pass explicit page_location on initial page_view'
  );
  assert.ok(
    html.includes('page_path: pathname'),
    'index.html must pass pathname-only page_path (no ?search duplication)'
  );
  assert.equal(
    html.includes('page_path: window.location.pathname + window.location.search'),
    false,
    'index.html must not pass query string inside page_path'
  );
});

test('App.jsx and AspirantToolsHub normalize embedded/duplicate queries consistently', () => {
  const app = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
  assert.ok(app.includes('parseRouteTarget(tab, customSearch)'), 'setActiveTab must parse embedded queries');
  assert.ok(app.includes('parseRouteTarget(tab, opts)'), 'handleNavigateFromFooter must accept string or object search args');
  assert.ok(app.includes('normalizeSearchQuery(rawSearch)'), 'syncFromBrowserLocation must clean duplicate query URLs');

  const hub = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AspirantToolsHub.jsx'), 'utf8');
  assert.ok(hub.includes('parseRouteTarget(tab, opts)'), 'AspirantToolsHub CutoffPredictorView wiring must preserve opts');
});
