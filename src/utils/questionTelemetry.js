/**
 * Crowd Question Trap Telemetry, Predicted 2026/27 Exam Bank Loader,
 * and Selection Readiness + 3-Gear Difficulty Recommender.
 */

import { supabase } from '../lib/supabaseClient.js';
import { PREDICTED_QUESTIONS_BANK } from '../data/predictedQuestionsBank.js';

export const EXAM_TRACK_OPTIONS = [
  { id: 'all', label: 'All RRB Mix' },
  { id: 'alp', label: 'RRB ALP' },
  { id: 'ntpc', label: 'RRB NTPC' },
  { id: 'groupd', label: 'Group D' },
  { id: 'technician', label: 'Technician' },
  { id: 'je', label: 'RRB JE' },
  { id: 'rpf', label: 'RPF SI/Const.' },
  { id: 'ssc-gd', label: 'SSC GD' },
  { id: 'ssc-mts', label: 'SSC MTS' },
  { id: 'ssc-cgl', label: 'SSC CGL' },
  { id: 'ssc-chsl', label: 'SSC CHSL' },
  { id: 'ssc-dp-constable', label: 'SSC Delhi Police Constable' },
  { id: 'ssc-selection-post', label: 'SSC Selection Post' },
];

export const GEAR_LEVEL_OPTIONS = [
  {
    id: 'foundation',
    shortLabel: 'Gear 1: PYQ Base',
    label: 'Gear 1 — PYQ Foundation',
    desc: '100% Exam PYQs • Weak Topics + Speed Base',
  },
  {
    id: 'hybrid',
    shortLabel: 'Gear 2: 2026 Hybrid',
    label: 'Gear 2 — 2026 Hybrid (60% PYQ + 40% New)',
    desc: 'PYQs + Unseen Multi-Step & Statement Twists',
  },
  {
    id: 'topper',
    shortLabel: 'Gear 3: Unseen Tough',
    label: 'Gear 3 — Topper Surprise (100% Unseen)',
    desc: 'New 2026/27 Pattern Tough Questions • Rank Booster',
  },
];

export function normalizeExamKey(raw = '') {
  const s = String(raw || '').trim().toLowerCase();
  if (!s || s === 'all') return 'all';
  // SSC first: SSC JE is not RRB JE, and a plain SSC target is not All RRB Mix.
  if (s.includes('ssc')) {
    if (s.includes('selection post')) return 'ssc-selection-post';
    if (s.includes('delhi police') || s.includes('dp-constable')) return 'ssc-dp-constable';
    if (s.includes('gd') || s.includes('constable')) return 'ssc-gd';
    if (s.includes('mts') || s.includes('havaldar')) return 'ssc-mts';
    if (s.includes('cgl')) return 'ssc-cgl';
    if (s.includes('chsl')) return 'ssc-chsl';
    if (/\bje\b/.test(s) || s.includes('junior engineer')) return 'ssc-je';
    return 'ssc';
  }
  if (s.includes('constable') && !s.includes('rpf')) return 'ssc-gd';
  if (s.includes('havaldar')) return 'ssc-mts';
  if (s.includes('tech')) return 'technician';
  if (s.includes('group') || s.includes('level-1') || s.includes('level 1')) return 'groupd';
  if (s.includes('ntpc')) return 'ntpc';
  if (/\bje\b/.test(s) || s.includes('junior engineer')) return 'je';
  if (s.includes('rpf')) return 'rpf';
  if (s.includes('alp') || s.includes('loco')) return 'alp';
  return 'all';
}

export function testMatchesExamKey(test = {}, examKey = 'all') {
  const k = normalizeExamKey(examKey);
  if (k === 'all') return true;
  const hay = `${test.id || ''} ${test.exam || ''} ${test.title || ''} ${test.examYear || ''}`.toLowerCase();
  // Board separation: SSC targets only match SSC tests, Railway targets
  // never match SSC tests (SSC JE must not fall into the RRB JE bucket).
  if (k === 'ssc-selection-post') return hay.includes('selection post') || hay.includes('ssc-selection-post');
  if (k === 'ssc-dp-constable') return hay.includes('delhi police') || hay.includes('ssc-dp-constable');
  if (k === 'ssc-gd') return hay.includes('ssc') && (hay.includes('gd') || (hay.includes('constable') && !hay.includes('delhi')));
  if (k === 'ssc-mts') return hay.includes('ssc') && (hay.includes('mts') || hay.includes('havaldar'));
  if (k === 'ssc-cgl') return hay.includes('ssc') && hay.includes('cgl');
  if (k === 'ssc-chsl') return hay.includes('ssc') && hay.includes('chsl');
  if (k === 'ssc-je') return hay.includes('ssc') && /\bje\b/.test(hay);
  if (k === 'ssc') return hay.includes('ssc');
  if (hay.includes('ssc')) return false;
  if (k === 'alp') return hay.includes('alp') || hay.includes('cbt2') || hay.includes('cbt-2');
  if (k === 'technician') return hay.includes('tech') || hay.includes('alp');
  if (k === 'ntpc') return hay.includes('ntpc');
  if (k === 'groupd') return hay.includes('group d') || hay.includes('groupd') || hay.includes('level-1');
  if (k === 'je') return hay.includes('je') || hay.includes('cbt-2') || hay.includes('alp');
  if (k === 'rpf') return hay.includes('rpf') || hay.includes('ntpc') || hay.includes('group d');
  return true;
}

export function computeExamReadinessScore({
  testAttempts = [],
  weakTopicsReport = null,
  speedProfiles = {},
  mistakes = [],
  pyqProgress = {},
  targetExam = 'all',
} = {}) {
  const safeAttempts = Array.isArray(testAttempts) ? testAttempts : [];
  const recent5 = safeAttempts.slice(0, 5);
  const avgAccuracy =
    recent5.length > 0
      ? Math.round(
          recent5.reduce((sum, a) => sum + Number(a?.accuracy || 0), 0) / recent5.length
        )
      : Number(weakTopicsReport?.overallAccuracy || 0);

  let totalFlagged = 0;
  let rushOrSlowCount = 0;
  Object.values(speedProfiles || {}).forEach((prof) => {
    if (prof && typeof prof === 'object') {
      const b = prof.buckets || {};
      const rush = Number(b.rush_mistake || 0);
      const slowWrong = Number(b.overtime_wrong || 0);
      const sunk = Number(b.sunk_cost_skip || 0);
      const superfast = Number(b.superfast_right || 0);
      const ideal = Number(b.ideal_right || 0);
      rushOrSlowCount += rush + slowWrong + sunk;
      totalFlagged += rush + slowWrong + sunk + superfast + ideal;
    }
  });
  const speedTrapRate =
    totalFlagged > 0 ? Math.round((rushOrSlowCount / totalFlagged) * 100) : 0;

  const solvedPyqs = Object.values(pyqProgress?.attempts || {}).length;
  const safeMistakes = Array.isArray(mistakes) ? mistakes : [];
  const masteredMistakes = safeMistakes.filter((m) => m?.srsMastered).length;
  const masteryBonus = safeMistakes.length > 0 ? Math.round((masteredMistakes / safeMistakes.length) * 12) : 4;
  const practiceVolumeScore = Math.min(20, Math.round(recent5.length * 3 + Math.min(10, solvedPyqs / 15)));

  const rawReadiness = Math.round(
    avgAccuracy * 0.62 +
      Math.max(0, 18 - Math.round(speedTrapRate * 0.4)) +
      practiceVolumeScore +
      masteryBonus
  );
  const readinessPct = avgAccuracy === 0 && recent5.length === 0 && solvedPyqs === 0
    ? 28
    : Math.max(15, Math.min(98, rawReadiness));

  let recommendedGear = 'hybrid';
  if (avgAccuracy > 0 && avgAccuracy < 58) {
    recommendedGear = 'foundation';
  } else if (avgAccuracy >= 76 && speedTrapRate < 22 && (recent5.length >= 2 || solvedPyqs >= 20)) {
    recommendedGear = 'topper';
  }

  const gearMeta = GEAR_LEVEL_OPTIONS.find((g) => g.id === recommendedGear) || GEAR_LEVEL_OPTIONS[1];
  const examLabel =
    EXAM_TRACK_OPTIONS.find((e) => e.id === normalizeExamKey(targetExam))?.label ||
    ({ ssc: 'SSC', 'ssc-je': 'SSC JE' })[normalizeExamKey(targetExam)] ||
    'RRB Exam';

  let diagnosis = '';
  if (recommendedGear === 'foundation') {
    diagnosis = `First raise your ${examLabel} accuracy (${avgAccuracy}%) to 65%+ with Gear-1 PYQs and weak-topic practice, then move on to the Hybrid New Pattern.`;
  } else if (recommendedGear === 'topper') {
    diagnosis = `Your PYQ base (${avgAccuracy}%) is strong. Practise Gear-3 (100% Unseen Tough) so that unfamiliar questions in the examination hall do not catch you off guard.`;
  } else {
    diagnosis =
      speedTrapRate >= 25
        ? `Speed traps (${speedTrapRate}%) are costing you marks — Gear-2 practice (60% PYQ + 40% Unseen Pattern) will help you most.`
        : `Use Gear-2 Hybrid (60% PYQ + 40% New Twists) to master the upcoming ${examLabel} exam pattern and negative marking.`;
  }

  return {
    readinessPct,
    avgAccuracy,
    speedTrapRate,
    solvedPyqs,
    recommendedGear,
    gearLabel: gearMeta.shortLabel,
    diagnosis,
  };
}

const telemetryCacheMap = new Map();

export async function submitTestQuestionTelemetry(test, answers = {}, questionTimes = {}, examKeyOverride = '') {
  if (!test || !Array.isArray(test.questions) || test.questions.length === 0) return 0;
  try {
    const examKey = normalizeExamKey(examKeyOverride || test.exam || test.title || 'all');
    const items = [];
    for (const q of test.questions.slice(0, 120)) {
      const userAns = answers?.[q.id];
      if (userAns === undefined) continue;
      const uid = q._telemetryUid || q._uid || (q.isPredictedNew ? q.id : `${test.id}_${q.originalId || q.id}`);
      if (!uid) continue;
      items.push({
        uid: String(uid).slice(0, 120),
        exam_key: examKey,
        subject: String(q._subject || q.subject || q.section || '').slice(0, 80),
        topic: String(q._topic || q.topic || '').slice(0, 120),
        is_wrong: Number(userAns) !== Number(q.correctIndex),
        time_sec: Math.round(Number(questionTimes?.[q.id] || 0)),
        chosen_option: Number(userAns),
      });
    }
    if (items.length === 0) return 0;
    const { data, error } = await supabase.rpc('record_question_telemetry_batch', { p_items: items });
    if (error) return 0;
    return Number(data || items.length);
  } catch {
    return 0;
  }
}

export async function fetchCrowdTrapMap(questionUids = []) {
  const uniqueUids = Array.from(new Set((questionUids || []).filter(Boolean).map(String))).slice(0, 120);
  const result = {};
  const missing = [];
  const now = Date.now();

  for (const uid of uniqueUids) {
    const cached = telemetryCacheMap.get(uid);
    if (cached && now - cached.ts < 5 * 60 * 1000) {
      result[uid] = cached.stat;
    } else {
      missing.push(uid);
    }
  }

  if (missing.length === 0) return result;

  try {
    const { data, error } = await supabase
      .from('question_telemetry')
      .select('question_uid, attempt_count, wrong_count, total_time_sec, ai_doubt_clicks, option_counts')
      .in('question_uid', missing);

    if (!error && Array.isArray(data)) {
      for (const row of data) {
        const attempts = Number(row.attempt_count || 0);
        const wrongCount = Number(row.wrong_count || 0);
        const doubtClicks = Number(row.ai_doubt_clicks || 0);
        const wrongRate = attempts >= 3 ? Math.round((wrongCount / attempts) * 100) : 0;
        const avgTimeSec = attempts >= 3 ? Math.round(Number(row.total_time_sec || 0) / attempts) : 0;
        const optCounts = row.option_counts && typeof row.option_counts === 'object' ? row.option_counts : {};
        let mostWrongOptIdx = null;
        let maxOptCnt = 0;
        Object.entries(optCounts).forEach(([idxStr, cnt]) => {
          const n = Number(cnt || 0);
          if (n > maxOptCnt) {
            maxOptCnt = n;
            mostWrongOptIdx = Number(idxStr);
          }
        });
        const isHighTrap = (attempts >= 5 && wrongRate >= 58) || doubtClicks >= 4;
        const stat = {
          attempts,
          wrongCount,
          wrongRate,
          avgTimeSec,
          doubtClicks,
          optionCounts: optCounts,
          mostWrongOptIdx,
          isHighTrap,
          badgeText:
            attempts >= 5 && wrongRate >= 55
              ? `🔥 Crowd Trap • ${wrongRate}% Missed`
              : doubtClicks >= 3
              ? `⚡ High Doubt PYQ (${doubtClicks} AI solves)`
              : '',
        };
        telemetryCacheMap.set(row.question_uid, { ts: now, stat });
        result[row.question_uid] = stat;
      }
    }
  } catch {}
  return result;
}

function normalizeRemotePredictedRow(row) {
  if (!row || !row.id) return null;
  const optsHi = Array.isArray(row.options_hi) ? row.options_hi : [];
  const optsEn = Array.isArray(row.options_en) ? row.options_en : optsHi;
  if (optsHi.length < 2 && optsEn.length < 2) return null;
  return {
    id: `pred_${row.id}`,
    predictedDbId: String(row.id),
    isPredictedNew: true,
    examTags: [normalizeExamKey(row.exam_key || 'all'), 'all'],
    section: row.subject || 'General Science',
    subject: row.subject || 'General Science',
    topic: row.topic || 'Next-Exam Variant',
    difficulty: row.difficulty || 'hard',
    verified: Boolean(row.verified),
    thumbsUp: Number(row.thumbs_up || 0),
    question: {
      hi: String(row.question_hi || row.question_en || ''),
      en: String(row.question_en || row.question_hi || ''),
    },
    options: {
      hi: optsHi.length >= 2 ? optsHi : optsEn,
      en: optsEn.length >= 2 ? optsEn : optsHi,
    },
    correctIndex: Math.max(0, Math.min(3, Number(row.correct_index || 0))),
    solution: {
      hi: String(row.solution_hi || row.solution_en || ''),
      en: String(row.solution_en || row.solution_hi || ''),
    },
  };
}

export async function fetchPredictedQuestionsPool({ examKey = 'all', maxLimit = 80 } = {}) {
  const normExam = normalizeExamKey(examKey);
  const combined = [...PREDICTED_QUESTIONS_BANK];
  try {
    let query = supabase
      .from('ai_predicted_questions')
      .select(
        'id, exam_key, subject, chapter, topic, difficulty, question_hi, question_en, options_hi, options_en, correct_index, solution_hi, solution_en, verified, thumbs_up, thumbs_down'
      )
      // Only admin-verified predicted questions reach students; unverified
      // AI rows stay in the admin review queue.
      .eq('verified', true)
      .order('thumbs_up', { ascending: false })
      .limit(maxLimit);

    if (normExam !== 'all') {
      // SSC targets get SSC-tagged predicted questions only; the 'all' pool
      // is Railway-pattern content and must not leak into an SSC mock.
      query = query.in('exam_key', normExam.startsWith('ssc') ? [normExam] : [normExam, 'all']);
    }

    const { data, error } = await query;
    if (!error && Array.isArray(data)) {
      const seenPrompts = new Set(
        combined.map((q) => String(q.question?.en || q.question?.hi || '').slice(0, 90).toLowerCase())
      );
      for (const row of data) {
        if (Number(row.thumbs_down || 0) > Number(row.thumbs_up || 0) + 1) continue;
        const normalized = normalizeRemotePredictedRow(row);
        if (!normalized) continue;
        const pKey = String(normalized.question.en || normalized.question.hi).slice(0, 90).toLowerCase();
        if (!seenPrompts.has(pKey)) {
          seenPrompts.add(pKey);
          combined.unshift(normalized); // Prefer fresh verified community questions at front
        }
      }
    }
  } catch {}

  if (normExam === 'all') return combined;
  const matched = combined.filter(
    (q) =>
      Array.isArray(q.examTags) &&
      (q.examTags.includes(normExam) || (!normExam.startsWith('ssc') && q.examTags.includes('all')))
  );
  // Put strict exam-tag matches before `'all'` fallbacks
  return [
    ...matched.filter((q) => q.examTags.includes(normExam)),
    ...matched.filter((q) => !q.examTags.includes(normExam)),
  ];
}

export function normalizeSubjectBucket(raw = '') {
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

/**
 * Pure selector assembling Adaptive Mock questions across 3 readiness gears:
 * - 'foundation': 100% PYQ Shifts (50% weak topics, 30% speed traps, 20% mixed/trap PYQs)
 * - 'hybrid':     60% Exam-matched Weak/Speed PYQs + 40% Unseen 2026/27 Pattern Questions
 * - 'topper':     100% Unseen Tough/Statement Questions (falls back to high-trap PYQs only if needed)
 */
export function assembleAdaptiveQuestionsPool({
  pyqPool = [],
  predictedPool = [],
  weakTopics = [],
  speedProfiles = {},
  maxQuestions = 30,
  gear = 'hybrid',
  targetExam = 'all',
  crowdTrapMap = {},
} = {}) {
  const safeMax = Math.max(15, Math.min(75, Number(maxQuestions) || 30));
  const safeGear = ['foundation', 'hybrid', 'topper'].includes(gear) ? gear : 'hybrid';
  const normExam = normalizeExamKey(targetExam);
  const safePyq = Array.isArray(pyqPool) ? pyqPool : [];
  const safePredRaw = Array.isArray(predictedPool) ? predictedPool : [];

  const weakBucketSet = new Set(
    (Array.isArray(weakTopics) ? weakTopics : [])
      .map((w) => normalizeSubjectBucket(w?.subject || ''))
      .filter(Boolean)
  );
  const slowSections = [];
  Object.values(speedProfiles || {}).forEach((prof) => {
    if (Array.isArray(prof?.slowSections)) {
      prof.slowSections.forEach((s) => slowSections.push(s));
    }
  });
  const targetSlowBuckets = Array.from(
    new Set(slowSections.map((s) => normalizeSubjectBucket(s)).filter(Boolean))
  );

  // Score unseen predicted questions so target-exam + user-weak-subject items rise first
  const scoredPred = safePredRaw
    .map((q) => {
      let score = q.verified ? 3 : 1;
      if (normExam !== 'all' && Array.isArray(q.examTags) && q.examTags.includes(normExam)) {
        score += 5;
      }
      const qBucket = normalizeSubjectBucket(q.subject || q.section || '');
      if (weakBucketSet.has(qBucket)) score += 3;
      if (targetSlowBuckets.includes(qBucket)) score += 2;
      if (q.difficulty === 'hard' || q.difficulty === 'statement') score += 1;
      return { q, score };
    })
    .sort((a, b) => b.score - a.score || Math.random() - 0.5)
    .map((x) => x.q);

  const unseenQuota =
    safeGear === 'topper'
      ? safeMax
      : safeGear === 'hybrid'
      ? Math.round(safeMax * 0.4)
      : 0;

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

  let unseenCount = 0;
  for (const pq of scoredPred) {
    if (unseenCount >= unseenQuota || picked.length >= safeMax) break;
    if (addUnique({ ...pq, isPredictedNew: true })) {
      unseenCount += 1;
    }
  }

  const pyqTargetTotal = Math.max(0, safeMax - picked.length);
  const weakQuota = picked.length + Math.round(pyqTargetTotal * 0.55);
  const safeWeak = Array.isArray(weakTopics) ? weakTopics : [];
  if (safeWeak.length > 0 && picked.length < safeMax) {
    const perWeak = Math.max(2, Math.ceil((weakQuota - picked.length) / Math.min(4, safeWeak.length)));
    for (const wt of safeWeak.slice(0, 4)) {
      if (picked.length >= weakQuota || picked.length >= safeMax) break;
      const matches = selectWeakTopicQuestions(safePyq, wt, perWeak);
      for (const m of matches) {
        if (picked.length >= weakQuota || picked.length >= safeMax) break;
        addUnique(m);
      }
    }
  }

  const trapQuota = Math.min(safeMax, picked.length + Math.round(pyqTargetTotal * 0.28));
  if (targetSlowBuckets.length > 0 && picked.length < trapQuota) {
    for (const q of safePyq) {
      if (picked.length >= trapQuota) break;
      const qb = normalizeSubjectBucket(q._subject || q.section || '');
      if (targetSlowBuckets.includes(qb)) {
        addUnique(q);
      }
    }
  }

  const sortedPyqRest = [...safePyq].sort((a, b) => {
    const wa = Number(crowdTrapMap?.[a._uid]?.wrongRate || 0);
    const wb = Number(crowdTrapMap?.[b._uid]?.wrongRate || 0);
    if (wb !== wa) return wb - wa;
    return Math.random() - 0.5;
  });
  for (const q of sortedPyqRest) {
    if (picked.length >= safeMax) break;
    addUnique(q);
  }

  const finalOrdered =
    unseenCount > 0 && unseenCount < picked.length
      ? (() => {
          const unseenList = picked.filter((q) => q.isPredictedNew);
          const pyqList = picked.filter((q) => !q.isPredictedNew);
          const merged = [];
          let ui = 0;
          let pi = 0;
          while (ui < unseenList.length || pi < pyqList.length) {
            if (pi < pyqList.length) merged.push(pyqList[pi++]);
            if (pi < pyqList.length) merged.push(pyqList[pi++]);
            if (ui < unseenList.length) merged.push(unseenList[ui++]);
          }
          return merged;
        })()
      : picked;

  return {
    questions: finalOrdered.slice(0, safeMax),
    unseenCount: finalOrdered.filter((q) => q.isPredictedNew).length,
    pyqCount: finalOrdered.filter((q) => !q.isPredictedNew).length,
  };
}
