import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('SuperCoachingView implements Option 1+4+5 Notes & PDF Hub, 3-Pillar switcher & Cool Midnight Dark Mode', () => {
  const src = fs.readFileSync(
    path.join(rootDir, 'src', 'components', 'SuperCoachingView.jsx'),
    'utf8'
  );

  // Zero legacy multi-step trap or warm tint classes
  for (const legacy of ['notesStep', 'vaultFlow', '#FFF3EC', '#F5C6A8', '#FFE3D3']) {
    assert.ok(!src.includes(legacy), `SuperCoachingView must not contain legacy token: ${legacy}`);
  }

  // Flagship Light + Cool Midnight Navy Dark Mode tokens
  for (const token of ['bg-[#181B22]', 'rp-keep-dark', 'dark:bg-[#141822]', 'dark:border-[#252B3B]', 'dark:bg-[#0B0E14]']) {
    assert.ok(src.includes(token), `SuperCoachingView missing token: ${token}`);
  }

  // Option 1 + 4 + 5 sections & core CTAs
  for (const feature of [
    'Smart Notes, Formula Vault &amp; Free A4 PDFs',
    'Chapter-Wise Smart Notes',
    'Free Printable A4 PDFs',
    'Shortcut Vault & Imp Points',
    'tone="green"',
    'FREE_PDF_PACKS',
    'buildFreePdfSheetHtml',
    'AI Formula & Trap Explainer',
    'Explore 4,250+ Mock Tests',
    'Check Answer Key Rank',
  ]) {
    assert.ok(src.includes(feature), `Missing Notes/PDF hub feature: ${feature}`);
  }
});

test('FreePdfHubView, NotesCategoryView & reading retention cards implement Flagship Light + Cool Midnight Dark Mode', () => {
  const freePdf = fs.readFileSync(path.join(rootDir, 'src', 'components', 'FreePdfHubView.jsx'), 'utf8');
  const notesCat = fs.readFileSync(path.join(rootDir, 'src', 'components', 'NotesCategoryView.jsx'), 'utf8');
  const contRead = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ContinueReadingCard.jsx'), 'utf8');
  const revDue = fs.readFileSync(path.join(rootDir, 'src', 'components', 'RevisionDueCard.jsx'), 'utf8');
  const impPts = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ImportantPointsView.jsx'), 'utf8');

  for (const [name, content] of [
    ['FreePdfHubView', freePdf],
    ['ContinueReadingCard', contRead],
    ['RevisionDueCard', revDue],
    ['ImportantPointsView', impPts],
  ]) {
    assert.ok(content.includes('dark:bg-[#141822]'), `${name} missing dark:bg-[#141822]`);
    assert.ok(content.includes('dark:border-[#252B3B]'), `${name} missing dark:border-[#252B3B]`);
    assert.ok(!content.includes('#FFF3EC'), `${name} must not contain #FFF3EC`);
  }

  assert.ok(notesCat.includes('bg-[#181B22]'), 'NotesCategoryView missing Flagship Charcoal hero');
  assert.ok(!notesCat.includes('#FFE3D3'), 'NotesCategoryView must not contain #FFE3D3');
  assert.ok(freePdf.includes('tools/rrb-answer-key-calculator'), 'FreePdfHubView missing Answer Key Rank promo');
  assert.ok(freePdf.includes('tone="green"'), 'FreePdfHubView missing Emerald progress bar');
});
