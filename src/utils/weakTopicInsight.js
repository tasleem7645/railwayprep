// Weak-topic insight from actual attempts.
// Question `topic` fields in shift data are generic ("Mathematics (18 Feb…)"),
// so topics come from the same taxonomy classifier the PYQ Explorer uses
// (subject -> chapter). Links map to real notes-category and PYQ-topic pages.

import { classifyQuestionTaxonomy } from './pyqTaxonomy.js';
import { PYQ_TOPICS } from '../data/pyqTopicsData.js';

const NOTES_BY_SUBJECT = [
  [/math/i, { slug: 'maths', label: 'Maths notes' }],
  [/reason|intelligence/i, { slug: 'reasoning', label: 'Reasoning notes' }],
  [/science|physics|chem|bio|engineering|trade/i, { slug: 'science', label: 'Science notes' }],
  [/awareness|gk|current/i, { slug: 'general-awareness', label: 'General Awareness notes' }],
];

export function notesLinkForSubject(subject = '') {
  const hit = NOTES_BY_SUBJECT.find(([re]) => re.test(String(subject)));
  if (!hit) return null;
  return { href: `/notes/${hit[1].slug}`, route: `notes/${hit[1].slug}`, label: hit[1].label };
}

export function pyqTopicForChapter(subject = '', chapter = '') {
  const c = String(chapter || '').toLowerCase();
  return (
    PYQ_TOPICS.find(
      (t) =>
        t.explorerSubject === subject &&
        (t.explorerChapter.toLowerCase() === c || t.name.toLowerCase() === c)
    ) ||
    PYQ_TOPICS.find(
      (t) => t.explorerChapter.toLowerCase() === c || t.name.toLowerCase() === c
    ) ||
    null
  );
}

function decorate(row) {
  const topic = pyqTopicForChapter(row.subject, row.chapter);
  return {
    ...row,
    accuracy: row.attempted > 0 ? Math.round((row.correct / row.attempted) * 100) : 0,
    notesLink: notesLinkForSubject(row.subject),
    pyqLink: topic
      ? { href: topic.path, route: topic.routeKey, label: `${topic.name} PYQs` }
      : {
          href: '/pyq-explorer',
          route: 'pyq-explorer',
          label: 'Practise in PYQ Explorer',
        },
  };
}

/**
 * Per-chapter accuracy for one submitted test.
 * Returns weakest chapters (attempted >= 2, at least one wrong) plus an
 * `insufficient` flag when the attempt is too small to judge topics.
 */
export function computeWeakTopics(questions = [], answers = {}) {
  const byChapter = new Map();
  const bySubject = new Map();
  let attemptedTotal = 0;

  (questions || []).forEach((q) => {
    const userAns = answers?.[q.id];
    if (userAns === undefined) return;
    attemptedTotal += 1;
    const tax = classifyQuestionTaxonomy(q);
    const isCorrect = userAns === q.correctIndex;
    const key = `${tax.subject}::${tax.chapter}`;
    if (!byChapter.has(key)) {
      byChapter.set(key, {
        subject: tax.subject,
        chapter: tax.chapter,
        attempted: 0,
        correct: 0,
        wrong: 0,
      });
    }
    const row = byChapter.get(key);
    row.attempted += 1;
    if (isCorrect) row.correct += 1;
    else row.wrong += 1;

    if (!bySubject.has(tax.subject)) {
      bySubject.set(tax.subject, { subject: tax.subject, attempted: 0, correct: 0, wrong: 0 });
    }
    const s = bySubject.get(tax.subject);
    s.attempted += 1;
    if (isCorrect) s.correct += 1;
    else s.wrong += 1;
  });

  const chapters = [...byChapter.values()].map(decorate);
  const weakest = chapters
    .filter((r) => r.attempted >= 2 && r.wrong > 0)
    .sort((a, b) => a.accuracy - b.accuracy || b.wrong - a.wrong || b.attempted - a.attempted)
    .slice(0, 3);
  const subjects = [...bySubject.values()]
    .map((s) => ({ ...s, accuracy: s.attempted ? Math.round((s.correct / s.attempted) * 100) : 0 }))
    .sort((a, b) => a.accuracy - b.accuracy);

  return {
    attemptedTotal,
    // Too few answers (or no chapter with 2+ attempts) to call a topic weak.
    insufficient: attemptedTotal < 10 || weakest.length === 0,
    weakest,
    subjects,
  };
}

/** Aggregate weak chapters from the Mistake Notebook (wrong answers only). */
export function aggregateMistakeWeakTopics(mistakes = [], limit = 3) {
  const real = (Array.isArray(mistakes) ? mistakes : []).filter(
    (m) => m && !String(m.id || '').startsWith('sample_')
  );
  const byChapter = new Map();
  real.forEach((m) => {
    const tax = classifyQuestionTaxonomy({
      section: m.subject || m.section || '',
      topic: m.topic || '',
      question: m.question || {},
      solution: m.solution || {},
    });
    const key = `${tax.subject}::${tax.chapter}`;
    if (!byChapter.has(key)) {
      byChapter.set(key, { subject: tax.subject, chapter: tax.chapter, attempted: 0, correct: 0, wrong: 0 });
    }
    const row = byChapter.get(key);
    row.attempted += 1;
    row.wrong += 1;
  });
  return [...byChapter.values()]
    .map(decorate)
    .sort((a, b) => b.wrong - a.wrong)
    .slice(0, limit);
}
