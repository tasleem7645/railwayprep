import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isAnswerKeyOrCheckerRoute } from '../src/utils/googleIdentityAuth.js';
import { getInlineMiniPyqs } from '../src/data/inlineMiniPyqs.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('isAnswerKeyOrCheckerRoute keeps all answer key & checker pages 100% login-free', () => {
  for (const route of [
    'tools/rrb-answer-key-calculator',
    'tools/rrb-alp-answer-key-calculator',
    'tools/rrb-ntpc-answer-key-calculator',
    'tools/rrb-group-d-answer-key-calculator',
    'tools/rrb-technician-je-answer-key-calculator',
    'tools/rrb-paramedical-answer-key-calculator',
    'tools/bssc-answer-key-checker',
    'tools/ctet-answer-key-checker',
    'tools/rrb-form-rejection-checker',
  ]) {
    assert.equal(isAnswerKeyOrCheckerRoute(route), true, `Expected ${route} to stay uninterrupted/login-free`);
  }
  for (const route of ['home', 'rrb/chennai', 'rrb-ntpc-city-intimation-slip', 'rrb-ntpc-station-master', 'daily-quiz']) {
    assert.equal(isAnswerKeyOrCheckerRoute(route), false, `Did not expect ${route} to match answer-key exclusion`);
  }
});

test('inlineMiniPyqs provides 3 bilingual 4-option questions per track', () => {
  for (const key of ['ntpc', 'alp', 'groupd', 'zone']) {
    const qs = getInlineMiniPyqs(key);
    assert.equal(qs.length, 3, `${key} should return 3 inline PYQs`);
    for (const q of qs) {
      assert.ok(q.q.en && q.q.hi, `${q.id} missing bilingual question text`);
      assert.equal(q.options.en.length, 4, `${q.id} EN options count`);
      assert.equal(q.options.hi.length, 4, `${q.id} HI options count`);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < 4, `${q.id} valid correctIndex`);
    }
  }
});

test('App, Navbar, SidePanel, SEO views & post-quiz modals wire retention and non-blocking login hooks', () => {
  const app = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
  assert.ok(app.includes('if (isAnswerKeyOrCheckerRoute(activeTab)) return undefined;'), 'One-Tap must skip Answer Key Checker routes');
  assert.ok(app.includes("trackEvent('login', { method: 'google_onetap' })"), 'App.jsx must track google_onetap login');
  assert.ok(app.includes('isAnswerKeyOrCheckerRoute(activeTab)'), 'AppDownloadPopup suppression must include Answer Key Checker routes');

  const navbar = fs.readFileSync(path.join(rootDir, 'src', 'components', 'Navbar.jsx'), 'utf8');
  assert.ok(navbar.includes('canInstallApp') && navbar.includes('onInstallApp'), 'Navbar must wire PWA install props');
  assert.ok(navbar.includes('Free Login'), 'Navbar must label unauthenticated login button clearly');

  const sidePanel = fs.readFileSync(path.join(rootDir, 'src', 'components', 'SidePanel.jsx'), 'utf8');
  assert.ok(sidePanel.includes('canInstallApp') && sidePanel.includes('onInstallApp'), 'SidePanel must wire PWA install props');

  const zoneView = fs.readFileSync(path.join(rootDir, 'src', 'components', 'RrbZonePageView.jsx'), 'utf8');
  const examView = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ExamInfoPageView.jsx'), 'utf8');
  const postView = fs.readFileSync(path.join(rootDir, 'src', 'components', 'NtpcPostPageView.jsx'), 'utf8');
  assert.ok(zoneView.includes('InlineMiniPyqQuiz'), 'RrbZonePageView must embed InlineMiniPyqQuiz');
  assert.ok(examView.includes('InlineMiniPyqQuiz'), 'ExamInfoPageView must embed InlineMiniPyqQuiz');
  assert.ok(postView.includes('InlineMiniPyqQuiz'), 'NtpcPostPageView must embed InlineMiniPyqQuiz');

  const resultModal = fs.readFileSync(path.join(rootDir, 'src', 'components', 'TestResultModal.jsx'), 'utf8');
  assert.ok(resultModal.includes('Save Free with Google'), 'TestResultModal must expose top-of-overview Google save CTA');

  const dailyQuiz = fs.readFileSync(path.join(rootDir, 'src', 'components', 'DailyQuizView.jsx'), 'utf8');
  assert.ok(dailyQuiz.includes('Save Streak'), 'DailyQuizView must expose post-quiz Save Streak CTA');
});
