import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseCmsQuizPayload,
  parseCmsAffairsPayload,
  convertQuestionBankRowToMockQuestion,
  buildCustomMockPayload,
  routeFromAdminLink,
} from '../src/utils/cmsBridge.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('parseCmsQuizPayload parses Visual Builder bilingual daily_quiz payload cleanly', () => {
  const row = {
    id: '42',
    title: 'Railway Science Express',
    publish_date: '2026-12-13',
    body: {
      subject: 'General Science',
      subTitle: 'Bilingual CMS Quiz',
      durationMins: 12,
      questions: [
        {
          question_en: 'SI unit of Electric Charge?',
          question_hi: 'विद्युत आवेश की SI इकाई क्या है?',
          options_en: ['Volt', 'Coulomb', 'Ampere', 'Ohm'],
          options_hi: ['वोल्ट', 'कूलॉम', 'एम्पीयर', 'ओम'],
          correctIndex: 1,
          explanation_en: 'Coulomb (C) is the SI unit of charge.',
        },
        {
          question_en: 'Invalid single option question',
          options_en: ['Only one'],
        },
      ],
    },
  };

  const out = parseCmsQuizPayload(row);
  assert.ok(out);
  assert.equal(out.id, 'cms-42');
  assert.equal(out.isCms, true);
  assert.equal(out.questionsCount, 1);
  assert.equal(out.durationMins, 12);
  assert.equal(out.questions[0].correctIndex, 1);
  assert.equal(out.questions[0].question.hi, 'विद्युत आवेश की SI इकाई क्या है?');
  assert.equal(out.questions[0].options.hi[1], 'कूलॉम');
  assert.equal(parseCmsQuizPayload({ id: '99', body: { questions: [] } }), null);
});

test('parseCmsAffairsPayload handles both structured arrays and plain text fallback', () => {
  const structured = parseCmsAffairsPayload({
    id: 'ca1',
    title: 'Railway Budget Highlights',
    publish_date: '2026-12-13',
    body: {
      tag: 'Railways',
      titleEn: 'Railways Budget 2026',
      titleHi: 'रेलवे बजट 2026',
      points: ['40,000 Vande Bharat coaches planned', 'Kavach 4.0 corridor expansion'],
      pointsHi: ['40,000 वंदे भारत कोच', 'कवच 4.0 विस्तार'],
    },
  });
  assert.equal(structured.id, 'cms-ca-ca1');
  assert.equal(structured.points.length, 2);
  assert.equal(structured.pointsHi[0], '40,000 वंदे भारत कोच');

  const fallback = parseCmsAffairsPayload({
    id: 'ca2',
    title: 'Quick Bulletin',
    body: { text: 'Point A\nPoint B' },
  });
  assert.deepEqual(fallback.points, ['Point A', 'Point B']);
});

test('buildCustomMockPayload hydrates published tests only and maps QBank IDs cleanly', () => {
  const qRows = [
    {
      id: 'q-uuid-1',
      exam: 'RRB ALP',
      subject: 'Mathematics',
      chapter: 'Percentage',
      question: 'What is 25% of 200?',
      options: ['40', '50', '60', '75'],
      correct_index: 1,
      explanation: '25/100 * 200 = 50',
      source_ref: 'rep-1',
    },
  ];

  const draftTest = { id: 't1', title: 'Draft Test', status: 'draft', question_ids: ['q-uuid-1'] };
  assert.equal(buildCustomMockPayload(draftTest, qRows), null);

  const pubTest = {
    id: 't2',
    title: 'ALP Special Maths',
    exam: 'RRB ALP',
    duration_minutes: 15,
    status: 'published',
    question_ids: ['q-uuid-1'],
  };
  const hydrated = buildCustomMockPayload(pubTest, qRows);
  assert.ok(hydrated);
  assert.equal(hydrated.id, 'custom_t2');
  assert.equal(hydrated.isCustomAdminTest, true);
  assert.equal(hydrated.questions.length, 1);
  assert.equal(hydrated.questions[0].correctIndex, 1);
  assert.equal(hydrated.questions[0]._sourceRef, 'rep-1');

  const directQ = convertQuestionBankRowToMockQuestion(qRows[0], 0);
  assert.equal(directQ.subject, 'Mathematics');
});

test('routeFromAdminLink normalizes internal paths and preserves external URLs', () => {
  assert.equal(routeFromAdminLink('/daily-quiz'), 'daily-quiz');
  assert.equal(routeFromAdminLink(''), 'mock-tests');
  assert.equal(routeFromAdminLink('https://railwayprep.com/notes'), 'https://railwayprep.com/notes');
});

test('admin v2 SQL migration, edge function, and Flagship Slate-Saffron UI contracts exist', () => {
  const sql = fs.readFileSync(path.join(rootDir, 'supabase', 'migrations', '20261213_admin_v2_upgrades.sql'), 'utf8');
  assert.ok(sql.includes('preview_discount_coupon'));
  assert.ok(sql.includes('admin_ai_overview'));
  assert.ok(sql.includes('admin_moderate_ai_item'));
  assert.ok(sql.includes('is_admin_jwt()'));

  const edgeFn = fs.readFileSync(path.join(rootDir, 'supabase', 'functions', 'telegram-notify', 'index.ts'), 'utf8');
  assert.ok(edgeFn.includes("mode === 'publish_channel_post'"));
  assert.ok(edgeFn.includes('@RailwayPrep_Official'));

  const adminPanel = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AdminPanel.jsx'), 'utf8');
  assert.ok(adminPanel.includes('AdminCmsEditor'));
  assert.ok(adminPanel.includes('Fix / Override in QBank'));
  assert.ok(adminPanel.includes('Duplicate UTR'));

  const contrib = fs.readFileSync(path.join(rootDir, 'src', 'components', 'ContributorPanels.jsx'), 'utf8');
  assert.equal(contrib.includes('from-[#2E1065]'), false, 'Legacy purple banner gradient must be replaced');
});
