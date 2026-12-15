import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const OPTION_D_FILES = [
  'src/components/StudyGuidesView.jsx',
  'src/components/NotesCategoryView.jsx',
  'src/components/StudyPlanView.jsx',
  'src/components/LegalCompliancePage.jsx',
  'src/components/ExamInfoPageView.jsx',
  'src/components/NtpcPostPageView.jsx',
  'src/components/PyqPaperPageView.jsx',
  'src/components/PyqTopicView.jsx',
];

const FORBIDDEN_LEGACY = [
  '#102A43',
  '#F7F9FB',
  '#F5F8FC',
  '#FFF3EC',
  '#FFF9F5',
  '#EAF2F8',
  '#E1E9F1',
  '#E3EAF2',
  '#EEF1F4',
  '#FDE8D7',
  'ServiceHub',
  'ServiceBackBar',
];

test('Option D remaining 8 SEO & Legal views follow Flagship Paper Light + Cool Midnight Dark Mode with zero legacy tokens', () => {
  for (const rel of OPTION_D_FILES) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    for (const token of FORBIDDEN_LEGACY) {
      assert.ok(!src.includes(token), `${rel} still contains forbidden legacy token/component: ${token}`);
    }
    assert.ok(src.includes('SEO_PAGE'), `${rel} must use SEO_PAGE Flagship canvas`);
    assert.ok(src.includes('SEO_CARD'), `${rel} must use SEO_CARD surface tokens`);
    assert.ok(src.includes('rp-keep-white'), `${rel} must preserve rp-keep-white on Saffron/Charcoal controls`);
  }

  for (const heroView of OPTION_D_FILES.filter((f) => f !== 'src/components/NotesCategoryView.jsx')) {
    const src = fs.readFileSync(path.join(rootDir, heroView), 'utf8');
    assert.ok(src.includes('SEO_HERO'), `${heroView} must use SEO_HERO Charcoal masthead`);
  }

  const notesCat = fs.readFileSync(path.join(rootDir, 'src/components/NotesCategoryView.jsx'), 'utf8');
  assert.ok(notesCat.includes('bg-[#181B22]'), 'NotesCategoryView must use Flagship Charcoal bg-[#181B22] header');
});

test('Option D pages preserve open SEO/AdSense prose, schemas, and interactive tools', () => {
  const guides = fs.readFileSync(path.join(rootDir, 'src/components/StudyGuidesView.jsx'), 'utf8');
  for (const needle of ['InfographicTemplateSVG', 'SEO_TABLE_WRAP', 'Guide contents', 'lg:sticky']) {
    assert.ok(guides.includes(needle), `StudyGuidesView missing ${needle}`);
  }

  const notes = fs.readFileSync(path.join(rootDir, 'src/components/NotesCategoryView.jsx'), 'utf8');
  for (const needle of ['ContinueReadingCard', 'subjectProgress', 'buildFaqPageSchema', 'buildBreadcrumbListSchema']) {
    assert.ok(notes.includes(needle), `NotesCategoryView missing ${needle}`);
  }

  const plan = fs.readFileSync(path.join(rootDir, 'src/components/StudyPlanView.jsx'), 'utf8');
  for (const needle of ['doneCount', 'buildFaqPageSchema', 'plan-week-', 'dark:bg-[#141822]']) {
    assert.ok(plan.includes(needle), `StudyPlanView missing ${needle}`);
  }

  const legal = fs.readFileSync(path.join(rootDir, 'src/components/LegalCompliancePage.jsx'), 'utf8');
  for (const needle of ['getPublicBusinessMeta', 'handleContactMailto', 'dark:bg-[#141822]', 'SEO_HERO']) {
    assert.ok(legal.includes(needle), `LegalCompliancePage missing ${needle}`);
  }

  const examInfo = fs.readFileSync(path.join(rootDir, 'src/components/ExamInfoPageView.jsx'), 'utf8');
  for (const needle of ['InlineMiniPyqQuiz', 'SEO_TABLE_WRAP', 'SEO_MUTED']) {
    assert.ok(examInfo.includes(needle), `ExamInfoPageView missing ${needle}`);
  }

  const ntpc = fs.readFileSync(path.join(rootDir, 'src/components/NtpcPostPageView.jsx'), 'utf8');
  for (const needle of ['InlineMiniPyqQuiz', 'sameCyclePosts', 'MiniBar', 'dark:bg-[#141822]']) {
    assert.ok(ntpc.includes(needle), `NtpcPostPageView missing ${needle}`);
  }

  const pyqPaper = fs.readFileSync(path.join(rootDir, 'src/components/PyqPaperPageView.jsx'), 'utf8');
  for (const needle of ['PAPER_LOADERS', 'sameExamPapers', 'bg-[#16A34A]']) {
    assert.ok(pyqPaper.includes(needle), `PyqPaperPageView missing ${needle}`);
  }

  const pyqTopic = fs.readFileSync(path.join(rootDir, 'src/components/PyqTopicView.jsx'), 'utf8');
  for (const needle of ['buildFaqPageSchema', 'buildBreadcrumbListSchema', 'SEO_MUTED']) {
    assert.ok(pyqTopic.includes(needle), `PyqTopicView missing ${needle}`);
  }
});
