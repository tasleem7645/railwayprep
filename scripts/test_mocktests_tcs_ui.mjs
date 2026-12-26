import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('TestSeriesExplorer implements Option 5 Bento Control Hub + Cool Midnight Dark Mode', () => {
  const explorer = fs.readFileSync(
    path.join(rootDir, 'src', 'components', 'TestSeriesExplorer.jsx'),
    'utf8'
  );

  for (const label of ['EXAM', 'STAGE', 'YEAR', 'FORMAT', 'Free Only', 'Attempted']) {
    assert.ok(explorer.includes(label), `Missing Option 5 filter control: ${label}`);
  }

  for (const symbol of ['CBT2_PART_B_TRADES', 'EXAM_CATALOG_DEFS', 'UPCOMING_SYLLABUS_EXAMS']) {
    assert.ok(explorer.includes(symbol), `Missing hierarchy catalog import/use: ${symbol}`);
  }

  assert.ok(explorer.includes('Launch CBAT Simulator'), 'Missing CBAT Simulator panel');
  assert.ok(explorer.includes('Core Strengths &amp; Tools'), 'Missing Bento Core Strengths & Tools card');
  assert.ok(explorer.includes('Pass Pro Offer Strip') && (explorer.includes('from-[#0F172A]') || explorer.includes('from-[#181B22]')), 'Missing full-width Pass Pro strip');
  assert.ok(explorer.includes('ExamEmblem') && explorer.includes('Popular Exams from SSC Tests'), 'Missing Oliveboard-clean separate Railway/SSC circular emblem directory');

  // redesign-v2 Shadcn Zinc dark mode tokens (no brown/warm tint)
  for (const token of ['dark:bg-[#09090B]', 'dark:bg-[#18181B]', 'dark:border-[#27272A]']) {
    assert.ok(explorer.includes(token), `Missing redesign-v2 Zinc token in TestSeriesExplorer: ${token}`);
  }
});

test('CBTMockTestModal implements TCS Option 2 Final, Single-Language, 5-State Palette & Mobile Right Slider', () => {
  const cbt = fs.readFileSync(
    path.join(rootDir, 'src', 'components', 'CBTMockTestModal.jsx'),
    'utf8'
  );

  // Native bridge & theme sync preserved
  for (const fn of ['enableExamWakeLock', 'triggerNativeHaptic', 'getStoredTheme', 'setTheme', 'THEME_EVENT']) {
    assert.ok(cbt.includes(fn), `CBTMockTestModal missing required utility: ${fn}`);
  }

  // Distraction-free notch-safe Slate header with Auto-saved indicator & A-/A+ zoom
  assert.ok(cbt.includes('bg-[#181B22]'), 'Missing distraction-free #181B22 CBT header');
  assert.ok(cbt.includes('env(safe-area-inset-top)'), 'Missing safe-area-inset-top on CBT header');
  assert.ok(cbt.includes('Auto-saved'), 'Missing green Auto-saved badge in timer pill');
  assert.ok(cbt.includes('adjustFontScale(-1)') && cbt.includes('adjustFontScale(1)'), 'Missing A-/A+ text zoom controls');

  // Strict single-language question mode (compact Globe toggle button)
  assert.ok(cbt.includes('currentQLang') && cbt.includes('toggleQuestionLang'), 'Missing single-language switcher');
  assert.ok(cbt.includes('Single-Language View'), 'Instructions modal should document single-language TCS flow');

  // Authentic 5-State TCS Palette colors (Green, Crimson Red, Solid Violet, Violet+Green dot)
  assert.ok(cbt.includes('bg-[#16A34A]'), 'Missing TCS Green #16A34A for Answered');
  assert.ok(cbt.includes('bg-[#DC2626]'), 'Missing TCS Crimson #DC2626 for Not Answered');
  assert.ok(cbt.includes('bg-[#7C3AED]'), 'Missing TCS Violet #7C3AED for Marked for Review');
  assert.ok(cbt.includes('bg-[#22C55E]'), 'Missing Emerald corner dot for Answered & Marked');
  assert.ok(cbt.includes('candidateName ='), 'Missing candidateName prop for palette strip');

  // Cool Midnight Navy dark mode tokens
  for (const token of ['dark:bg-[#0B0E14]', 'dark:bg-[#141822]', 'dark:border-[#252B3B]']) {
    assert.ok(cbt.includes(token), `Missing Cool Midnight Navy token in CBTMockTestModal: ${token}`);
  }

  // Responsive question palette: right panel open on desktop, header-toggled drawer on mobile (no floating pull-tab over options)
  assert.ok(cbt.includes('window.innerWidth >= 1024') && cbt.includes('isDesktopViewport'), 'Palette should detect desktop breakpoint >= 1024px');
  assert.ok(cbt.includes('aria-label="Toggle Question Palette"'), 'Missing header Toggle Question Palette button on CBT test');
  assert.ok(cbt.includes('aria-label="Close question palette"'), 'Missing Close question palette button in CBT palette drawer');
  assert.ok(cbt.includes('isPaletteOpen && !isDesktopViewport'), 'Mobile viewport must render palette as a collapsible drawer');

  // Pinned footer separated from scrolling <main> so Confidence bar never clips
  assert.ok(cbt.includes('PINNED BOTTOM ACTION BAR') && cbt.includes('</main>'), 'Footer action bar must live outside scrolling <main>');
});

test('App.jsx forwards candidateName to CBTMockTestModal, persists active tests across auth/reload, and keeps Desktop sidebar folded by default', () => {
  const app = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
  assert.ok(app.includes('<CBTMockTestModal') && app.includes('candidateName='), 'App.jsx must pass candidateName to CBTMockTestModal');
  assert.ok(app.includes('ACTIVE_TEST_RESUME_STORAGE_KEY') && app.includes('if (!authResolved || testRestoreDoneRef.current) return undefined;'), 'Active test restore must persist across reloads and wait for authResolved');
  assert.ok(app.includes('const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(false);'), 'Desktop left sidebar must default closed');

  const navbar = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
  assert.ok(navbar.includes('Toggle side panel'), 'Navbar must expose unified hamburger menu toggle for desktop/mobile sidebar');
});

test('ContinueTestsSection renders compact 1-row bar with +N Paused drawer & Discard All, and TestSeriesExplorer passes matching handler props', () => {
  const cont = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ContinueTestsSection.jsx'), 'utf8');
  const explorer = fs.readFileSync(path.join(rootDir, 'src', 'components', 'TestSeriesExplorer.jsx'), 'utf8');
  const store = fs.readFileSync(path.join(rootDir, 'src', 'utils', 'savedTestSessions.js'), 'utf8');

  assert.ok(store.includes('export function removeSavedSessions'), 'savedTestSessions must export removeSavedSessions batch helper');
  assert.ok(cont.includes('Resume • Last Attempted'), 'ContinueTestsSection must show primary last-attempted bar');
  assert.ok(cont.includes('Paused') && cont.includes('Discard All'), 'ContinueTestsSection must fold remaining paused tests into expandable drawer with Discard All');
  assert.ok(
    explorer.includes('onResumeTest={onResumeTest}') &&
    explorer.includes('onDiscardSavedSession={onDiscardSavedSession}') &&
    explorer.includes('onDiscardAllSavedSessions={onDiscardAllSavedSessions}'),
    'TestSeriesExplorer must wire exact onResumeTest/onDiscardSavedSession/onDiscardAllSavedSessions props'
  );
  assert.equal(explorer.includes('onResume={onResumeTest}'), false, 'Stale broken onResume prop must not remain in TestSeriesExplorer');
});
