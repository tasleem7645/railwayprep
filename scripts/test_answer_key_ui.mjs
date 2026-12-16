import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('AnswerKeyCheckerPanel implements Option 1+5 Input Cockpit, Option 2+4 Result Studio & Cool Midnight Dark Mode', () => {
  const panel = fs.readFileSync(
    path.join(rootDir, 'src', 'components', 'AnswerKeyCheckerPanel.jsx'),
    'utf8'
  );

  // Default opens directly on the interactive check cockpit (no hidden wall)
  assert.ok(panel.includes("useState('check')"), 'AnswerKeyCheckerPanel should default activeService to check');

  // Cool Midnight Navy dark tokens & Flagship Charcoal surfaces
  for (const token of ['dark:bg-[#141822]', 'dark:border-[#252B3B]', 'dark:bg-[#0B0E14]', 'bg-[#181B22]', 'rp-keep-dark']) {
    assert.ok(panel.includes(token), `AnswerKeyCheckerPanel missing Flagship/Midnight token: ${token}`);
  }

  // Option 1+5 Cockpit + Public Data Grid
  for (const label of [
    'Digialm Answer Key Checker & Rank Predictor',
    'Saved Checks on This Device',
    '3-Step Digialm Check Guide',
    'All Public Data &amp; Answer Key Tools',
    'Unlock 18M Pass Pro (₹99)',
  ]) {
    assert.ok(panel.includes(label), `Missing Landing Cockpit section: ${label}`);
  }

  // Option 2 + Option 4 Tabbed Result Cockpit + Mobile Right Slider Question Grid
  for (const tabOrControl of [
    'Overview & Rank',
    'Cutoffs & Normalization',
    'Analysis & Objections',
    'Share & 1v1 Battle',
    'Instant Score Recovery Plan',
    'Digialm Response Sheet Question Inspector',
    'Question Jump Grid',
    'Slide open Digialm question grid',
    'Collapse question grid slider',
    'jumpToAuditQuestion',
  ]) {
    assert.ok(panel.includes(tabOrControl), `Missing Result Studio / Question Grid feature: ${tabOrControl}`);
  }

  // Contrast bug fixed on HD Scorecard PNG CTA (no dark navy text on orange gradient)
  assert.equal(panel.includes('shadow-amber-950/40'), false, 'Legacy warm shadow-amber-950 class should be removed');
});

test('BoardExamStageSelector & AnswerKeyVisualAnalytics use Flagship Paper/Cool Midnight tokens without duplicate histogram', () => {
  const selector = fs.readFileSync(
    path.join(rootDir, 'src', 'components', 'BoardExamStageSelector.jsx'),
    'utf8'
  );
  assert.equal(selector.includes('bg-[#FFFBF6]'), false, 'Remove warm beige #FFFBF6 from BoardExamStageSelector');
  assert.ok(selector.includes('dark:bg-[#141822]') && selector.includes('dark:border-[#252B3B]'), 'BoardExamStageSelector needs Cool Midnight dark mode classes');

  const analytics = fs.readFileSync(
    path.join(rootDir, 'src', 'components', 'AnswerKeyVisualAnalytics.jsx'),
    'utf8'
  );
  const histMatches = analytics.match(/Shift Score Distribution Curve/g) || [];
  assert.equal(histMatches.length, 1, 'Duplicate Shift Score Distribution Curve block should be removed from AnswerKeyVisualAnalytics');
  assert.equal(analytics.includes('divide-slate-800'), false, 'Remove dark divide-slate-800 divider on light/themed table');
});
