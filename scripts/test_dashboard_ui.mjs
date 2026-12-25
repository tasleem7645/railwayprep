import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('UserDashboardModal implements Flagship Option 1+5 Cockpit, 6 workspace tabs, Moon/Sun theme toggle & Cool Midnight Dark Mode', () => {
  const modal = fs.readFileSync(
    path.join(rootDir, 'src', 'components', 'UserDashboardModal.jsx'),
    'utf8'
  );

  // Opens directly on Overview & Progress (honoring ?tab= deep link) without hidden 15-tile wall
  assert.ok(
    modal.includes("const [activeTab, setActiveTab] = useState(() =>") &&
      modal.includes(": 'overview';"),
    'UserDashboardModal should default activeTab to overview'
  );
  for (const legacy of ['dashView', 'inDash(', 'backToHub']) {
    assert.ok(!modal.includes(legacy), `UserDashboardModal should not reference legacy hub symbol: ${legacy}`);
  }

  // Flagship Light + Cool Midnight Dark Mode tokens + Charcoal Header Strip
  for (const token of [
    'dark:bg-[#0B0E14]',
    'dark:bg-[#141822]',
    'dark:border-[#252B3B]',
    'dark:text-[#F8FAFC]',
    'bg-[#181B22]',
    'rp-keep-dark',
  ]) {
    assert.ok(modal.includes(token), `UserDashboardModal missing Flagship/Midnight token: ${token}`);
  }

  // Global Moon/Sun Dark Mode toggle sync
  for (const sym of ['toggleDashTheme', 'getStoredTheme', 'setTheme', 'THEME_EVENT']) {
    assert.ok(modal.includes(sym), `UserDashboardModal missing theme sync symbol: ${sym}`);
  }

  // 6 Clean Workspace Tabs
  for (const tabLabel of [
    'Overview & Progress',
    'Weak Topics & AI Radar',
    'Test History',
    'Friends, Wallet & Pass',
    'Exams & Settings',
    "label: 'Admin'",
  ]) {
    assert.ok(modal.includes(tabLabel), `Missing dashboard workspace tab: ${tabLabel}`);
  }

  // Option 1+5 Executive Bento & Option 2+4 Radar Simulator components
  for (const feature of [
    'My Preparation Progress',
    'tone="green"',
    '<StreakCard',
    '<ScoreGraph',
    'Priority Weak Topics',
    'AI Personal Mock Builder',
    'AiInlineActionCard',
    'GEAR_LEVEL_OPTIONS',
    'onLaunchAdaptiveMock',
    'ExamPreferencePicker',
  ]) {
    assert.ok(modal.includes(feature), `Missing dashboard feature/component: ${feature}`);
  }

  // No warm beige or slate-950 icon fill regressions
  assert.ok(!modal.includes('fill-slate-950'), 'UserDashboardModal must not contain fill-slate-950');
  assert.ok(!modal.includes('#FFF3EA'), 'UserDashboardModal must not contain warm #FFF3EA background');
});

test('UserPanelExtras & StreakCard implement Flagship Paper Light + Cool Midnight Dark Mode styling', () => {
  const extras = fs.readFileSync(
    path.join(rootDir, 'src', 'components', 'UserPanelExtras.jsx'),
    'utf8'
  );
  const streak = fs.readFileSync(
    path.join(rootDir, 'src', 'components', 'StreakCard.jsx'),
    'utf8'
  );

  for (const token of ['dark:bg-[#141822]', 'dark:stroke-[#252B3B]', 'bg-[#EA580C]']) {
    assert.ok(extras.includes(token), `UserPanelExtras missing token: ${token}`);
  }
  assert.ok(!extras.includes('#FFF3EA'), 'UserPanelExtras must not contain warm #FFF3EA');

  for (const token of ['dark:bg-[#141822]', 'bg-[#16A34A]', 'bg-[#EA580C]']) {
    assert.ok(streak.includes(token), `StreakCard missing token: ${token}`);
  }
  assert.ok(!streak.includes('#FFF3EA'), 'StreakCard must not contain warm #FFF3EA');
});
