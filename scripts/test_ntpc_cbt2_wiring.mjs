import fs from 'fs';
import assert from 'assert';
import { NTPC_CBT2_TESTS } from '../src/data/ntpcCbt2TestsData.js';
import { classifyCatalogTest, EXAM_CATALOG_DEFS } from '../src/utils/testSeriesHierarchy.js';

assert.equal(NTPC_CBT2_TESTS.length, 60);
const byCat = {};
for (const t of NTPC_CBT2_TESTS) byCat[t.category] = (byCat[t.category] || 0) + 1;
assert.deepEqual(byCat, { official: 5, sectional: 25, 'chapter-wise': 30 });
assert.equal(new Set(NTPC_CBT2_TESTS.map(t => t.id)).size, 60);
for (const t of NTPC_CBT2_TESTS) {
  assert.ok(t.accessTier && t.cen && t.heldIn, t.id);
  const m = classifyCatalogTest(t);
  assert.equal(m.cbtKey, 'cbt2', t.id);
  assert.ok(['ntpc-grad', 'ntpc-ug'].includes(m.examKey), t.id);
}
// question files: 600 Q, mismatch 0, sections 50/35/35
const files = ['ntpcgrad/rrbNtpcGrad2024Cbt2_shift1.json','ntpcgrad/rrbNtpcGrad2024Cbt2_shift2.json',
 'ntpcgrad/rrbNtpcGrad2025Cbt2_shift1.json','ntpcug/rrbNtpcUg2024Cbt2_shift1.json','ntpcug/rrbNtpcUg2025Cbt2_shift1.json'];
let total = 0;
for (const f of files) {
  const d = JSON.parse(fs.readFileSync(new URL('../src/data/' + f, import.meta.url)));
  assert.equal(d.length, 120, f); total += d.length;
  const sec = {};
  for (const q of d) {
    sec[q.section] = (sec[q.section] || 0) + 1;
    assert.equal(q.correctIndex, q.correctIndexHi, f + ' q' + q.shiftQuestionNo);
    assert.equal(q.options.en.length, 4); assert.equal(q.options.hi.length, 4);
    assert.ok(q.question.en && q.question.hi && q.solution.en && q.solution.hi && q.chapter);
  }
  assert.deepEqual(sec, { 'General Awareness': 50, 'Mathematics': 35, 'General Intelligence & Reasoning': 35 }, f);
}
assert.equal(total, 600);
// chapter pool totals match question counts
for (const t of NTPC_CBT2_TESTS.filter(t => t.category === 'chapter-wise')) {
  let n = 0;
  for (const part of t.questionSource.files) {
    const d = JSON.parse(fs.readFileSync(new URL('../src/data/' + part.file.slice(2), import.meta.url)));
    n += d.filter(q => q.chapter === part.chapterFilter).length;
  }
  assert.equal(n, t.totalQuestions, t.id);
}
console.log('NTPC CBT-2 wiring OK: 60 tests, 600 questions, mismatch 0');
