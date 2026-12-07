/**
 * Builds a targeted 15-Question Timed Mini-CBT Mock directly from any Weak Topic item
 * using unlocked official shifts and the 5-level PYQ Taxonomy classifier.
 */

import { classifyQuestionTaxonomy } from './pyqTaxonomy.js';
import { buildCustomTopicQuiz } from './pyqHelper.js';
import { loadTestQuestions } from '../data/testQuestionLoader.js';

function normalizeSubjectBucket(raw = '') {
  const s = String(raw || '').toLowerCase();
  if (s.includes('engineering') || s.includes('bse') || s.includes('trade')) return 'bse';
  if (s.includes('science') || s.includes('physics') || s.includes('chem') || s.includes('bio')) return 'science';
  if (s.includes('math') || s.includes('quant') || s.includes('arith')) return 'math';
  if (s.includes('reason') || s.includes('intel')) return 'reasoning';
  if (s.includes('awareness') || s.includes('gk') || s.includes('current') || s === 'ga') return 'ga';
  return s;
}

function getSearchTokens(text = '') {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((tok) => tok.length >= 3 && !['and', 'the', 'for', 'with', 'mix', 'all', 'practice', 'official'].includes(tok));
}

export function selectWeakTopicQuestions(classifiedQuestions = [], weakItem = {}, maxQuestions = 15) {
  const safePool = Array.isArray(classifiedQuestions) ? classifiedQuestions : [];
  if (safePool.length === 0) return [];

  const targetTopic = String(weakItem?.topic || '').trim().toLowerCase();
  const targetSubjectBucket = normalizeSubjectBucket(weakItem?.subject || '');
  const topicTokens = getSearchTokens(targetTopic);

  const tier1 = [];
  const tier2 = [];
  const tier3 = [];
  const seenPrompts = new Set();

  safePool.forEach((q) => {
    const qText = (q.question?.en || q.question?.hi || String(q.question || '')).slice(0, 120).trim();
    if (!qText || seenPrompts.has(qText)) return;
    seenPrompts.add(qText);

    const taxTopic = String(q._topic || q.topic || '').toLowerCase();
    const taxChapter = String(q._chapter || '').toLowerCase();
    const taxSubjectBucket = normalizeSubjectBucket(q._subject || q.section || '');
    const blob = `${taxTopic} ${taxChapter} ${qText.toLowerCase()}`;

    const isExactTopic = targetTopic && (taxTopic === targetTopic || taxTopic.includes(targetTopic) || targetTopic.includes(taxTopic));
    const tokenHits = topicTokens.filter((tok) => blob.includes(tok)).length;

    if (isExactTopic) {
      tier1.push(q);
    } else if (tokenHits >= 1 && (!targetSubjectBucket || taxSubjectBucket === targetSubjectBucket)) {
      tier2.push(q);
    } else if (targetSubjectBucket && taxSubjectBucket === targetSubjectBucket) {
      tier3.push(q);
    }
  });

  const combined = [...tier1, ...tier2];
  if (combined.length < maxQuestions) {
    combined.push(...tier3.slice(0, maxQuestions - combined.length));
  }
  if (combined.length === 0) {
    combined.push(...safePool.slice(0, maxQuestions));
  }

  return combined.slice(0, maxQuestions);
}

export async function buildWeakTopicMiniTest({
  weakItem,
  railwayTests = [],
  getTestAccess,
  maxQuestions = 15,
}) {
  const accessibleTests = (Array.isArray(railwayTests) ? railwayTests : []).filter((t) => {
    if (!t || t.category === 'sectional') return false;
    return getTestAccess ? getTestAccess(t) === 'open' : Boolean(t.isFreeDemo);
  });

  // Balance shifts across ALP, NTPC UG, Group D & CBT-2 so General Awareness, Maths & Reasoning all find deep matches
  const bucketMap = new Map();
  accessibleTests.forEach((t) => {
    const key = t.examYear || (t.stage?.includes('CBT-2') ? 'cbt2' : 'alp-2026');
    if (!bucketMap.has(key)) bucketMap.set(key, []);
    bucketMap.get(key).push(t);
  });

  const targetBucket = normalizeSubjectBucket(weakItem?.subject || '');
  const preferredOrder = targetBucket === 'ga'
    ? ['ntpc-grad-2025', 'ntpc-grad-2024', 'ntpc-ug-2025', 'groupd-2025', 'cbt2', '2025', '2026']
    : ['ntpc-grad-2025', 'ntpc-grad-2024', 'ntpc-ug-2025', '2026', 'groupd-2025', '2025', 'cbt2'];
  const allBucketKeys = [...new Set([...preferredOrder.filter((k) => bucketMap.has(k)), ...bucketMap.keys()])];

  const prioritizedShifts = [];
  let roundIdx = 0;
  while (prioritizedShifts.length < 16) {
    let addedInRound = false;
    for (const key of allBucketKeys) {
      const list = bucketMap.get(key);
      if (roundIdx < list.length) {
        prioritizedShifts.push(list[roundIdx]);
        addedInRound = true;
        if (prioritizedShifts.length >= 16) break;
      }
    }
    if (!addedInRound) break;
    roundIdx += 1;
  }

  const loadedChunks = await Promise.all(
    prioritizedShifts.map(async (test) => {
      try {
        const qs = await loadTestQuestions(test);
        return (qs || []).map((q, idx) => {
          const tax = classifyQuestionTaxonomy(q);
          return {
            ...q,
            _uid: `${test.id}_${q.id || idx}`,
            _subject: tax.subject,
            _chapter: tax.chapter,
            _topic: tax.topic,
          };
        });
      } catch (e) {
        return [];
      }
    })
  );

  const selected = selectWeakTopicQuestions(loadedChunks.flat(), weakItem, maxQuestions);
  if (selected.length === 0) return null;

  const baseQuiz = buildCustomTopicQuiz({
    examLabel: 'Weak-Topic Target',
    subjectLabel: weakItem?.subject || 'Railway Mixed',
    chapterLabel: weakItem?.topic || 'Weak Topic Drill',
    topicLabel: weakItem?.topic || weakItem?.subject || 'Weak Topic',
    questions: selected,
    maxQuestions,
  });

  return {
    ...baseQuiz,
    id: `pyq_topic_weak_${Date.now()}`,
    isWeakTopicDrill: true,
    targetWeakTopic: weakItem?.topic || weakItem?.subject || 'Weak Topic',
    title: `Weak Topic Drill: ${weakItem?.topic || weakItem?.subject || 'Targeted Practice'} (${selected.length} Qs)`,
    subTitle: `Weak-Topic Radar 15-Q Timed Mini-CBT • ${weakItem?.subject || 'Railway'} • +1 / -1/3 Negative Marking`,
    badge: 'Weak Topic 15-Q CBT',
    badgeColor: 'amber',
    durationMinutes: Math.max(8, selected.length),
  };
}

/**
 * Builds a personalized Adaptive Mock blending:
 * - 50% Weak Topics (from topicPerformance)
 * - 30% Speed-Trap / Slow Sections (from speedAnalytics speedProfiles)
 * - 20% Mixed Revision Boosters across unlocked official shifts
 */
export async function buildAdaptivePersonalizedMock({
  weakTopics = [],
  speedProfiles = {},
  railwayTests = [],
  getTestAccess,
  maxQuestions = 30,
}) {
  const safeMax = Math.max(15, Math.min(75, Number(maxQuestions) || 30));
  const accessibleTests = (Array.isArray(railwayTests) ? railwayTests : []).filter((t) => {
    if (!t || t.category === 'sectional') return false;
    return getTestAccess ? getTestAccess(t) === 'open' : Boolean(t.isFreeDemo);
  });
  if (accessibleTests.length === 0) return null;

  // Pick a balanced pool of up to 16 shifts across available exam presets
  const bucketMap = new Map();
  accessibleTests.forEach((t) => {
    const key = t.examYear || (t.stage?.includes('CBT-2') ? 'cbt2' : 'alp-2026');
    if (!bucketMap.has(key)) bucketMap.set(key, []);
    bucketMap.get(key).push(t);
  });
  const prioritizedShifts = [];
  let rIdx = 0;
  const keys = Array.from(bucketMap.keys());
  while (prioritizedShifts.length < 16) {
    let added = false;
    for (const k of keys) {
      const list = bucketMap.get(k);
      if (rIdx < list.length) {
        prioritizedShifts.push(list[rIdx]);
        added = true;
        if (prioritizedShifts.length >= 16) break;
      }
    }
    if (!added) break;
    rIdx += 1;
  }

  const loadedChunks = await Promise.all(
    prioritizedShifts.map(async (test) => {
      try {
        const qs = await loadTestQuestions(test);
        return (qs || []).map((q, idx) => {
          const tax = classifyQuestionTaxonomy(q);
          return {
            ...q,
            _uid: `${test.id}_${q.id || idx}`,
            _subject: tax.subject,
            _chapter: tax.chapter,
            _topic: tax.topic,
          };
        });
      } catch {
        return [];
      }
    })
  );

  const allPool = loadedChunks.flat();
  if (allPool.length === 0) return null;

  const picked = [];
  const usedPrompts = new Set();
  const addUnique = (q) => {
    if (!q) return false;
    const key = (q.question?.en || q.question?.hi || String(q.question || '')).slice(0, 120).trim();
    if (!key || usedPrompts.has(key)) return false;
    usedPrompts.add(key);
    picked.push(q);
    return true;
  };

  // 1. 50% Weak Topics
  const weakQuota = Math.round(safeMax * 0.5);
  const safeWeak = Array.isArray(weakTopics) ? weakTopics : [];
  if (safeWeak.length > 0) {
    const perWeak = Math.max(3, Math.ceil(weakQuota / Math.min(4, safeWeak.length)));
    for (const wt of safeWeak.slice(0, 4)) {
      if (picked.length >= weakQuota) break;
      const matches = selectWeakTopicQuestions(allPool, wt, perWeak);
      for (const m of matches) {
        if (picked.length >= weakQuota) break;
        addUnique(m);
      }
    }
  }

  // 2. 30% Speed-Trap / Slow Sections from speedProfiles
  const trapQuota = picked.length + Math.round(safeMax * 0.3);
  const slowSections = [];
  Object.values(speedProfiles || {}).forEach((prof) => {
    if (Array.isArray(prof?.slowSections)) {
      prof.slowSections.forEach((s) => slowSections.push(s));
    }
  });
  const targetSlowBuckets = Array.from(new Set(slowSections.map((s) => normalizeSubjectBucket(s)).filter(Boolean)));
  if (targetSlowBuckets.length > 0) {
    for (const q of allPool) {
      if (picked.length >= trapQuota) break;
      const qb = normalizeSubjectBucket(q._subject || q.section || '');
      if (targetSlowBuckets.includes(qb)) {
        addUnique(q);
      }
    }
  }

  // 3. Remaining 20%+ Confidence / Mixed Revision across all subjects
  const shuffled = [...allPool].sort(() => Math.random() - 0.5);
  for (const q of shuffled) {
    if (picked.length >= safeMax) break;
    addUnique(q);
  }

  const baseQuiz = buildCustomTopicQuiz({
    examLabel: 'Adaptive AI Mock',
    subjectLabel: 'Personalized Mixed',
    chapterLabel: 'Weak Topics + Speed Traps',
    topicLabel: `Adaptive ${picked.length}-Q Personalized CBT`,
    questions: picked,
    maxQuestions: safeMax,
  });

  return {
    ...baseQuiz,
    id: `adaptive_mock_${Date.now()}`,
    isAdaptiveMock: true,
    isWeakTopicDrill: true,
    title: `Adaptive AI Mock (${picked.length} Qs) — Weak & Speed Focus`,
    subTitle: '50% Weak Topics • 30% Speed Traps • 20% Mixed Revision • +1 / -1/3 Marking',
    badge: 'Adaptive AI CBT',
    badgeColor: 'indigo',
    durationMinutes: Math.max(15, Math.round(picked.length * 0.85)),
  };
}
