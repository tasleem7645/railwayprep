import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('TestResultModal implements Option 1+2+4 Overview + Option 3 Solutions Studio + Cool Midnight Dark Mode', () => {
  const modal = fs.readFileSync(
    path.join(rootDir, 'src', 'components', 'TestResultModal.jsx'),
    'utf8'
  );

  // 1. Flagship Charcoal notch-safe header & theme sync
  for (const fn of ['getStoredTheme', 'setTheme', 'THEME_EVENT']) {
    assert.ok(modal.includes(fn), `TestResultModal missing theme helper: ${fn}`);
  }
  assert.ok(modal.includes('bg-[#181B22]'), 'Missing Flagship Charcoal #181B22 header/card surface');
  assert.ok(modal.includes('env(safe-area-inset-top)'), 'Missing notch-safe safe-area-inset-top on TestResultModal header');

  // 2. Cool Midnight Navy dark mode palette (zero warm brown tint)
  for (const token of ['dark:bg-[#0B0E14]', 'dark:bg-[#141822]', 'dark:border-[#252B3B]']) {
    assert.ok(modal.includes(token), `Missing Cool Midnight Navy token in TestResultModal: ${token}`);
  }

  // 3. Three primary navigation tabs
  for (const tabLabel of ['Overview Analytics', 'Live Shift Leaderboard', 'Detailed Solutions']) {
    assert.ok(modal.includes(tabLabel), `Missing TestResultModal navigation tab: ${tabLabel}`);
  }

  // 4. Overview Option 1 + 2 + 4 Bento & Diagnostics + Retained Features
  for (const section of [
    'Total Score',
    'ExpectedCutoffCard',
    'Section Mastery',
    'Confidence &amp; What-If ROI',
    'Question Speed Diagnostics',
    'Score Recovery Plan',
    'Challenge Friends (1v1 CBT)',
    'AiInlineActionCard',
    'PassProBanner',
    'AdBanner',
    'ShareScoreCardModal',
    'ReportQuestionModal',
    'renderPrintableShiftWindow',
    'savedCutoffContext',
  ]) {
    assert.ok(modal.includes(section), `Missing Overview section or retained integration: ${section}`);
  }

  // 5. Option 3 Detailed Solutions Studio + Single-Language [E | अ] + Mobile Right Slider
  for (const solutionFeature of [
    'value={selectedSection}',
    'Slide open solution palette',
    'Collapse solution palette slider',
    'Structured Solution &amp; AI Doubt Solver',
    'MultiMethodSolutionBox',
    'AiTrickTutorBox',
    'handleToggleSolutionBookmark',
    'markedReviewCount',
  ]) {
    assert.ok(modal.includes(solutionFeature), `Missing Detailed Solutions Studio feature: ${solutionFeature}`);
  }
});

test('ShiftLeaderboardTab applies Cool Midnight Navy Dark Mode & Brand Saffron Accent', () => {
  const leaderboard = fs.readFileSync(
    path.join(rootDir, 'src', 'components', 'ShiftLeaderboardTab.jsx'),
    'utf8'
  );

  for (const token of ['dark:bg-[#141822]', 'dark:border-[#252B3B]', 'bg-[#EA580C]']) {
    assert.ok(leaderboard.includes(token), `ShiftLeaderboardTab missing design token: ${token}`);
  }
});

test('App passes defaultLang into TestResultModal', () => {
  const app = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
  assert.ok(
    app.includes('<TestResultModal') && app.includes('defaultLang={selectedLang}'),
    'App.jsx must pass defaultLang={selectedLang} to <TestResultModal>'
  );
});
