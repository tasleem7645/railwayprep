import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('Core Student Tools & Analytics remove ServiceHub click-walls and follow Paper Light + Cool Midnight Dark Mode', () => {
  const allFiles = [
    'src/components/AspirantToolsHub.jsx',
    'src/components/AiPersonalMockView.jsx',
    'src/components/CutoffPredictorView.jsx',
    'src/components/ShiftWiseAnalysisView.jsx',
    'src/components/ToughestQuestionsView.jsx',
    'src/components/ZoneCutoffExplorerPanel.jsx',
    'src/components/NtpcPostPreferencePanel.jsx',
    'src/components/answerKey/CategoryCutoffTable.jsx',
  ];

  const forbiddenTokens = [
    'ServiceHub',
    'ServiceBackBar',
    '#FFF3EC',
    '#FFE3D3',
    '#FFF7EF',
    '#FFF7F0',
    '#102A43',
    '#F7F9FB',
    '#F5F8FC',
    'bg-slate-900/70',
  ];

  for (const rel of allFiles) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    for (const legacy of forbiddenTokens) {
      assert.ok(!src.includes(legacy), `${rel} must not contain legacy token ${legacy}`);
    }
    assert.ok(src.includes('dark:bg-[#141822]'), `${rel} missing dark:bg-[#141822]`);
    assert.ok(src.includes('dark:border-[#252B3B]'), `${rel} missing dark:border-[#252B3B]`);
  }

  const pageShellFiles = [
    'src/components/AspirantToolsHub.jsx',
    'src/components/AiPersonalMockView.jsx',
    'src/components/CutoffPredictorView.jsx',
    'src/components/ShiftWiseAnalysisView.jsx',
    'src/components/ToughestQuestionsView.jsx',
  ];

  for (const rel of pageShellFiles) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.ok(src.includes('rp-keep-dark'), `${rel} missing rp-keep-dark masthead`);
    assert.ok(src.includes('dark:bg-[#0B0E14]'), `${rel} missing dark:bg-[#0B0E14]`);
    assert.ok(src.includes('DailyCrossPromoStrip'), `${rel} missing DailyCrossPromoStrip`);
  }
});

test('AspirantToolsHub & sub-tools preserve all 23 tools, left-rail navigation, and quality CTA assertion', () => {
  const hubSrc = fs.readFileSync(path.join(rootDir, 'src/components/AspirantToolsHub.jsx'), 'utf8');
  for (const symbol of [
    'TOOL_TABS',
    'TOOL_HUB_GROUPS',
    'AnswerKeyCheckerPanel',
    'CbatPsychoSimulator',
    'ZoneCutoffExplorerPanel',
    'NtpcPostPreferencePanel',
    'PhotoDoubtSolverPanel',
    'AgeSalaryCalculatorPanel',
    'PhotoSignatureResizerPanel',
    'bg-[#C24E0A] hover:bg-[#A84308] text-white',
  ]) {
    assert.ok(hubSrc.includes(symbol), `AspirantToolsHub missing required symbol: ${symbol}`);
  }
});

test('Analytics views preserve crowd cutoff predictions, shift normalization, toughest Q bank, and AI Personal Mock builders', () => {
  const cpSrc = fs.readFileSync(path.join(rootDir, 'src/components/CutoffPredictorView.jsx'), 'utf8');
  for (const s of ['fetchCutoffPredictor', 'estimateCutoffRange', 'exportMarksAnalysisPdf', 'exportToppersCsv', 'AnswerKeyCheckerPanel', 'CategoryCutoffTable']) {
    assert.ok(cpSrc.includes(s), `CutoffPredictorView missing ${s}`);
  }

  const swaSrc = fs.readFileSync(path.join(rootDir, 'src/components/ShiftWiseAnalysisView.jsx'), 'utf8');
  for (const s of ['fetchShiftWiseAnalysis', 'enrichShifts', 'downloadShiftReportPdf', 'exportShiftAnalysisCsv', 'ownShiftRef']) {
    assert.ok(swaSrc.includes(s), `ShiftWiseAnalysisView missing ${s}`);
  }

  const tqSrc = fs.readFileSync(path.join(rootDir, 'src/components/ToughestQuestionsView.jsx'), 'utf8');
  for (const s of ['fetchServerToughest', 'buildFallbackToughest', 'downloadToughestPdf', 'buildToughestMockTest', 'TOUGHNESS_COUNTS']) {
    assert.ok(tqSrc.includes(s), `ToughestQuestionsView missing ${s}`);
  }

  const aiSrc = fs.readFileSync(path.join(rootDir, 'src/components/AiPersonalMockView.jsx'), 'utf8');
  for (const s of ['getPersonalMockProfile', 'PERSONAL_MOCK_SIZES', 'onStartPersonalMock']) {
    assert.ok(aiSrc.includes(s), `AiPersonalMockView missing ${s}`);
  }
});
