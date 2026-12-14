/**
 * Builds a targeted 15-Question Timed Mini-CBT Mock directly from any Weak Topic item
 * using unlocked official shifts and the 5-level PYQ Taxonomy classifier.
 */

import { classifyQuestionTaxonomy } from './pyqTaxonomy.js';
import { buildCustomTopicQuiz } from './pyqHelper.js';
import { loadTestQuestions } from '../data/testQuestionLoader.js';
import {
  assembleAdaptiveQuestionsPool,
  fetchPredictedQuestionsPool,
  normalizeExamKey,
  selectWeakTopicQuestions,
  testMatchesExamKey,
} from './questionTelemetry.js';

export { selectWeakTopicQuestions, assembleAdaptiveQuestionsPool };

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
    ? ['ntpc-grad-2025', 'ntpc-grad-2024', 'ntpc-ug-2024', 'groupd-2025', 'alp-2025-cbt2', 'alp-2025-cbt1', 'alp-2026-cbt1']
    : ['ntpc-grad-2025', 'ntpc-grad-2024', 'ntpc-ug-2024', 'alp-2026-cbt1', 'groupd-2025', 'alp-2025-cbt1', 'alp-2025-cbt2'];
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

export async function buildAdaptivePersonalizedMock({
  weakTopics = [],
  speedProfiles = {},
  railwayTests = [],
  getTestAccess,
  maxQuestions = 30,
  targetExam = 'all',
  gear = 'hybrid',
  predictedPool = null,
  crowdTrapMap = {},
}) {
  const safeMax = Math.max(15, Math.min(75, Number(maxQuestions) || 30));
  const safeGear = ['foundation', 'hybrid', 'topper'].includes(gear) ? gear : 'hybrid';
  const normExam = normalizeExamKey(targetExam);

  const accessibleTests = (Array.isArray(railwayTests) ? railwayTests : []).filter((t) => {
    if (!t || t.category === 'sectional') return false;
    return getTestAccess ? getTestAccess(t) === 'open' : Boolean(t.isFreeDemo);
  });

  // Load unseen predicted questions in parallel with exam-matched PYQ shifts
  const predPromise = Array.isArray(predictedPool)
    ? Promise.resolve(predictedPool)
    : safeGear === 'foundation'
    ? Promise.resolve([])
    : fetchPredictedQuestionsPool({ examKey: normExam, maxLimit: 80 });

  // Order accessible shifts so tests matching user's targetExam load first
  const examMatched = accessibleTests.filter((t) => testMatchesExamKey(t, normExam));
  const orderedSource = examMatched.length >= 4 ? [...examMatched, ...accessibleTests] : accessibleTests;
  const dedupedShifts = [];
  const seenShiftIds = new Set();
  for (const t of orderedSource) {
    if (!t?.id || seenShiftIds.has(t.id)) continue;
    seenShiftIds.add(t.id);
    dedupedShifts.push(t);
    if (dedupedShifts.length >= 16) break;
  }

  const [resolvedPred, loadedChunks] = await Promise.all([
    predPromise,
    Promise.all(
      dedupedShifts.map(async (test) => {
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
    ),
  ]);

  const allPool = loadedChunks.flat();
  if (allPool.length === 0 && (!resolvedPred || resolvedPred.length === 0)) return null;

  const { questions: assembled, unseenCount, pyqCount } = assembleAdaptiveQuestionsPool({
    pyqPool: allPool,
    predictedPool: resolvedPred,
    weakTopics,
    speedProfiles,
    maxQuestions: safeMax,
    gear: safeGear,
    targetExam: normExam,
    crowdTrapMap,
  });

  if (assembled.length === 0) return null;

  const examPretty = normExam === 'all' ? 'RRB Mixed' : normExam.toUpperCase();
  const gearBadge =
    safeGear === 'topper'
      ? 'Gear 3: Topper Unseen'
      : safeGear === 'hybrid'
      ? 'Gear 2: 2026 Hybrid'
      : 'Gear 1: PYQ Base';

  const baseQuiz = buildCustomTopicQuiz({
    examLabel: `${examPretty} ${gearBadge}`,
    subjectLabel: unseenCount > 0 ? 'PYQ + Predicted New Pattern' : 'PYQ Focus',
    chapterLabel: gearBadge,
    topicLabel: `${examPretty} ${gearBadge} (${assembled.length} Qs)`,
    questions: assembled,
    maxQuestions: safeMax,
  });

  // Preserve custom index & telemetry IDs (`pred_...` or official shift UID) on reindexed array
  const enrichedQuestions = (baseQuiz.questions || []).map((q, i) => ({
    ...q,
    _telemetryUid: assembled[i]?._uid || (assembled[i]?.isPredictedNew ? assembled[i]?.id : `${q.originalId || q.id}`),
    isPredictedNew: Boolean(assembled[i]?.isPredictedNew),
    difficulty: assembled[i]?.difficulty || q.difficulty,
  }));

  return {
    ...baseQuiz,
    questions: enrichedQuestions,
    id: `adaptive_${normExam}_${safeGear}_${Date.now()}`,
    isAdaptiveMock: true,
    isWeakTopicDrill: true,
    adaptiveGear: safeGear,
    targetExam: normExam,
    unseenCount,
    title: `${examPretty} ${gearBadge} (${enrichedQuestions.length} Qs)`,
    subTitle:
      unseenCount > 0
        ? `${unseenCount} New/Twisted 2026 Qs + ${pyqCount} Weak/Speed PYQs • +1 / -1/3 Marking`
        : `50% Weak Topics • 30% Speed Traps • 20% Mixed Revision • +1 / -1/3 Marking`,
    badge: gearBadge,
    badgeColor: safeGear === 'topper' ? 'amber' : 'indigo',
    durationMinutes: Math.max(15, Math.round(enrichedQuestions.length * (safeGear === 'topper' ? 0.95 : 0.85))),
  };
}
