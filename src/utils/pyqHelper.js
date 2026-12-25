/**
 * Helper utilities for Topic-Wise PYQ Explorer & Instant Topic Quiz.
 */

export const HOT_PYQ_KEYWORDS = [
  "Ohm's Law",
  'Newton',
  'Trigonometry',
  'Percentage',
  'Profit',
  'Ratio',
  'Syllogism',
  'Blood',
  'Periodic',
  'Vitamin',
  'Light',
  'Series',
];

export function getPyqOptions(q, lang = 'hi') {
  if (!q || !q.options) return [];
  if (Array.isArray(q.options)) {
    return q.options.map((o) =>
      typeof o === 'object' && o !== null ? o[lang] || o.en || o.hi || '' : String(o)
    );
  }
  const primary = q.options[lang];
  if (Array.isArray(primary) && primary.length > 0) return primary;
  if (Array.isArray(q.options.en) && q.options.en.length > 0) return q.options.en;
  if (Array.isArray(q.options.hi) && q.options.hi.length > 0) return q.options.hi;
  return [];
}

export function getQuestionImage(q, lang = 'en') {
  if (!q) return null;
  if (lang === 'hi') {
    if (q.image_hi) return q.image_hi;
    const hiText = typeof q.question === 'object' ? (q.question.hi || '') : '';
    if (hiText.includes('![')) return null;
    return q.image || null;
  }
  return q.image_en || q.image || null;
}

export function getPyqCorrectIndex(q) {
  if (!q) return 0;
  return q.correctIndex ?? 0;
}

function slugifyQuizPart(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildCustomTopicQuiz({
  examLabel,
  subjectLabel,
  chapterLabel,
  topicLabel,
  filterLabel,
  title,
  subTitle,
  questions,
  maxQuestions,
  limit,
  positiveMarks = 1.0,
  negativeMarks = 0.33,
}) {
  const effectiveMaxQuestions = maxQuestions || limit || 10;
  const pool = [...questions];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picked = pool.slice(0, Math.max(1, Math.min(effectiveMaxQuestions, pool.length)));
  const uniqueSections = Array.from(new Set(picked.map((q) => q.section || 'General')));

  const reindexed = picked.map((q, idx) => ({
    ...q,
    id: idx + 1,
    shiftQuestionNo: idx + 1,
    originalId: q.id,
  }));

  const drillTitle =
    topicLabel && topicLabel !== 'All'
      ? topicLabel
      : chapterLabel && chapterLabel !== 'All'
      ? chapterLabel
      : subjectLabel && subjectLabel !== 'All'
      ? subjectLabel
      : examLabel || 'Railway PYQ Mix';

  // Stable ID (no timestamp) so attempts on the same topic quiz aggregate
  // into one per-quiz leaderboard instead of a new board per attempt.
  const slugParts = [examLabel, subjectLabel, chapterLabel, topicLabel, filterLabel, title]
    .filter((part) => part && String(part).trim().toLowerCase() !== 'all')
    .map(slugifyQuizPart)
    .filter(Boolean);
  const stableSlug = (slugParts.join('-') || 'railway-pyq-mix').slice(0, 140).replace(/-+$/, '');

  return {
    id: `pyq_topic_stable_${stableSlug}`,
    isCustomTopicQuiz: true,
    isStableTopicQuiz: true,
    isFreeDemo: true,
    title: title || `${drillTitle} (${reindexed.length} PYQs)`,
    subTitle: subTitle || `${examLabel || 'Railway'} • Official Answer Key Questions • TCS iON CBT Drill`,
    exam: examLabel || 'Railway PYQ Bank',
    stage: 'Topic Drill',
    category: 'topic-quiz',
    badge: 'Chapter PYQ Mock',
    badgeColor: 'teal',
    shiftDate: 'Official PYQ Drill',
    durationMinutes: Math.max(5, reindexed.length),
    totalQuestions: reindexed.length,
    maxMarks: Number((reindexed.length * positiveMarks).toFixed(2)),
    positiveMarks,
    negativeMarks,
    sections: ['All Sections', ...uniqueSections],
    questions: reindexed,
  };
}
