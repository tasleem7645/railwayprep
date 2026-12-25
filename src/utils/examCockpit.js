// Exam Cockpit helpers — maps every Railway (RRB), SSC, and Other Exam card
// to its real existing routes (Mocks, PYQs, Answer Key Checkers, Cutoffs,
// Stage-2 Skill/Typing/CBAT/Medical Tools, Zone Portals & Live/Prize Tests)
// plus honest attempt progress & filtered official updates matching.

export function getExamQuickLinks(cardId = '', fallbackMeta = null) {
  const id = String(cardId || '').trim();
  const base = {
    mocks: null,
    pyqs: { label: 'Topic PYQs', tab: 'pyq-explorer' },
    answerKey: null,
    cutoff: null,
    special: [],
    live: { label: 'Live & Prizes', tab: 'live-tests' },
  };

  switch (id) {
    case 'alp':
      return {
        ...base,
        mocks: { label: 'Mocks', tab: 'mock-tests', search: '?exam=alp' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=alp' },
        answerKey: { label: 'Answer Key', tab: 'tools/rrb-alp-answer-key-calculator' },
        cutoff: { label: 'Cutoff', tab: 'rrb-alp-cutoff' },
        special: [
          { label: 'CBAT Psycho', tab: 'mock-tests', search: '?exam=alp&cbt=cbat' },
          { label: 'Eye Test', tab: 'tools/rrb-medical-eye-test-simulator' },
        ],
      };
    case 'ntpc-grad':
      return {
        ...base,
        mocks: { label: 'Mocks', tab: 'mock-tests', search: '?exam=ntpc-grad' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=ntpc-grad' },
        answerKey: { label: 'Answer Key', tab: 'tools/rrb-ntpc-answer-key-calculator' },
        cutoff: { label: 'Cutoff', tab: 'rrb-ntpc-cutoff' },
        special: [
          { label: 'City Slip', tab: 'rrb-ntpc-city-intimation-slip' },
          { label: '21 Zones', tab: 'rrb' },
        ],
      };
    case 'ntpc-ug':
      return {
        ...base,
        mocks: { label: 'Mocks', tab: 'mock-tests', search: '?exam=ntpc-ug' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=ntpc-ug' },
        answerKey: { label: 'Answer Key', tab: 'tools/rrb-ntpc-answer-key-calculator' },
        cutoff: { label: 'Cutoff', tab: 'rrb-ntpc-cutoff' },
        special: [
          { label: 'City Slip', tab: 'rrb-ntpc-city-intimation-slip' },
          { label: '21 Zones', tab: 'rrb' },
        ],
      };
    case 'groupd':
      return {
        ...base,
        mocks: { label: 'Mocks', tab: 'mock-tests', search: '?exam=groupd' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=groupd' },
        answerKey: { label: 'Answer Key', tab: 'tools/rrb-group-d-answer-key-calculator' },
        cutoff: { label: 'Cutoff', tab: 'rrb-group-d-cutoff' },
        special: [{ label: 'Zone Finder', tab: 'tools/rrb-zone-finder' }],
      };
    case 'technician':
      return {
        ...base,
        mocks: { label: 'Mocks', tab: 'mock-tests', search: '?exam=tech3' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=tech3' },
        answerKey: { label: 'Answer Key', tab: 'tools/rrb-technician-je-answer-key-calculator' },
        cutoff: { label: 'Cutoff', tab: 'rrb-technician-cutoff' },
        special: [{ label: '21 Zones', tab: 'rrb' }],
      };
    case 'je':
      return {
        ...base,
        mocks: { label: 'JE Mocks', tab: 'mock-tests', search: '?exam=je' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=je' },
        answerKey: { label: 'Answer Key', tab: 'tools/rrb-technician-je-answer-key-calculator' },
        cutoff: { label: 'Syllabus', tab: 'rrb-je' },
        special: [{ label: '21 Zones', tab: 'rrb' }],
      };
    case 'rpf':
      return {
        ...base,
        mocks: { label: 'RPF Mocks', tab: 'mock-tests', search: '?exam=rpf' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=rpf' },
        answerKey: { label: 'Answer Key', tab: 'tools/rrb-answer-key-calculator' },
        cutoff: { label: 'Syllabus', tab: 'rrb-rpf' },
        special: [{ label: '21 Zones', tab: 'rrb' }],
      };
    case 'rpf-je':
      return {
        ...base,
        mocks: { label: 'JE Mocks', tab: 'mock-tests', search: '?exam=je' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=je' },
        answerKey: { label: 'Answer Key', tab: 'tools/rrb-technician-je-answer-key-calculator' },
        cutoff: null,
        special: [
          { label: 'RPF Mocks', tab: 'mock-tests', search: '?exam=rpf' },
          { label: '21 Zones', tab: 'rrb' },
        ],
      };
    case 'ssc-cgl':
      return {
        ...base,
        mocks: { label: 'Mocks', tab: 'mock-tests', search: '?exam=ssc-cgl' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=ssc-cgl' },
        answerKey: { label: 'Answer Key', tab: 'tools/ssc-cgl-answer-key-calculator' },
        cutoff: { label: 'Syllabus', tab: 'ssc-cgl-tier-1' },
        special: [{ label: 'DEST Typing', tab: 'tools/ssc-cgl-dest-typing-test' }],
      };
    case 'ssc-chsl':
      return {
        ...base,
        mocks: { label: 'Mocks', tab: 'mock-tests', search: '?exam=ssc-chsl' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=ssc-chsl' },
        answerKey: { label: 'Answer Key', tab: 'tools/ssc-chsl-answer-key-calculator' },
        cutoff: { label: 'Syllabus', tab: 'ssc-chsl' },
        special: [{ label: 'Typing Tool', tab: 'tools/ssc-chsl-typing-test' }],
      };
    case 'ssc-gd':
      return {
        ...base,
        mocks: { label: 'Mocks', tab: 'mock-tests', search: '?exam=ssc-gd' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=ssc-gd' },
        answerKey: { label: 'Answer Key', tab: 'tools/ssc-gd-answer-key-calculator' },
        cutoff: { label: 'Syllabus', tab: 'ssc-gd' },
        special: [],
      };
    case 'ssc-mts':
      return {
        ...base,
        mocks: { label: 'Mocks', tab: 'mock-tests', search: '?exam=ssc-mts' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=ssc-mts' },
        answerKey: { label: 'Answer Key', tab: 'tools/ssc-mts-answer-key-calculator' },
        cutoff: { label: 'Syllabus', tab: 'ssc-mts' },
        special: [],
      };
    case 'ssc-dp-constable':
      return {
        ...base,
        mocks: { label: 'Mocks', tab: 'mock-tests', search: '?exam=ssc-dp-constable' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=ssc-dp-constable' },
        answerKey: { label: 'Answer Key', tab: 'tools/ssc-delhi-police-constable-answer-key-calculator' },
        cutoff: { label: 'Syllabus', tab: 'ssc-delhi-police-constable' },
        special: [],
      };
    case 'ssc-selection-post':
      return {
        ...base,
        mocks: { label: 'Mocks', tab: 'mock-tests', search: '?exam=ssc-selection-post' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=ssc-selection-post' },
        answerKey: { label: 'Answer Key', tab: 'tools/ssc-selection-post-answer-key-calculator' },
        cutoff: { label: 'Syllabus', tab: 'ssc-selection-post' },
        special: [],
      };
    case 'ssc-stenographer':
      return {
        ...base,
        mocks: { label: 'Mocks', tab: 'mock-tests', search: '?exam=ssc-stenographer' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=ssc-stenographer' },
        answerKey: { label: 'Answer Key', tab: 'tools/ssc-stenographer-answer-key-calculator' },
        cutoff: { label: 'Syllabus', tab: 'ssc-stenographer' },
        special: [{ label: 'Dictation Tool', tab: 'tools/ssc-stenographer-skill-test' }],
      };
    case 'ssc-je':
      return {
        ...base,
        mocks: { label: 'Mocks', tab: 'mock-tests', search: '?exam=ssc-je' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=ssc-je' },
        answerKey: { label: 'Answer Key', tab: 'tools/ssc-je-answer-key-calculator' },
        cutoff: { label: 'Branches', tab: 'ssc-je' },
        special: [],
      };
    case 'ssc-si-dp-capf':
      return {
        ...base,
        mocks: { label: 'Mocks', tab: 'mock-tests', search: '?exam=ssc-si-dp-capf' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=ssc-si-dp-capf' },
        answerKey: { label: 'Answer Key', tab: 'tools/ssc-cpo-si-answer-key-calculator' },
        cutoff: { label: 'Syllabus', tab: 'ssc-si-delhi-police-capf' },
        special: [],
      };
    case 'ssc-jht':
      return {
        ...base,
        mocks: { label: 'Mocks', tab: 'mock-tests', search: '?exam=ssc-jht' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=ssc-jht' },
        answerKey: { label: 'Answer Key', tab: 'tools/ssc-jht-answer-key-calculator' },
        cutoff: { label: 'Syllabus', tab: 'ssc-jht' },
        special: [{ label: 'Descriptive Tool', tab: 'tools/ssc-jht-descriptive-practice' }],
      };
    case 'ssc-dp-head-constable':
      return {
        ...base,
        mocks: { label: 'Mocks', tab: 'mock-tests', search: '?exam=ssc-dp-head-constable' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=ssc-dp-head-constable' },
        answerKey: { label: 'Answer Key', tab: 'tools/ssc-delhi-police-head-constable-answer-key-calculator' },
        cutoff: { label: 'Syllabus', tab: 'ssc-delhi-police-head-constable' },
        special: [{ label: 'Typing & Dictation', tab: 'ssc-delhi-police-head-constable' }],
      };
    case 'ssc-dp-driver':
      return {
        ...base,
        mocks: { label: 'Mocks', tab: 'mock-tests', search: '?exam=ssc-dp-driver' },
        pyqs: { label: 'PYQs', tab: 'pyq-explorer', search: '?exam=ssc-dp-driver' },
        answerKey: { label: 'Answer Key', tab: 'tools/ssc-delhi-police-driver-answer-key-calculator' },
        cutoff: { label: 'Syllabus', tab: 'ssc-delhi-police-driver' },
        special: [],
      };
    default:
      return {
        ...base,
        mocks: fallbackMeta?.mockSearch
          ? { label: 'Mocks', tab: 'mock-tests', search: fallbackMeta.mockSearch }
          : null,
        pyqs: { label: 'Daily Quiz', tab: 'daily-quiz' },
        answerKey: fallbackMeta?.checker
          ? { label: 'Answer Key', tab: fallbackMeta.checker }
          : { label: 'Tools', tab: 'tools' },
        cutoff: null,
        special: [],
      };
  }
}

const CARD_MATCH_PATTERNS = {
  alp: [/alp/i, /loco/i],
  'ntpc-grad': [/ntpc[-_\s]?grad/i, /ntpc.*graduate/i],
  'ntpc-ug': [/ntpc[-_\s]?ug/i, /ntpc.*12th|undergrad/i],
  groupd: [/group[-_\s]?d/i, /level[-_\s]?1/i],
  technician: [/tech/i, /technician/i],
  je: [/\brrb[-_\s]?je\b/i, /junior[-_\s]?engineer/i],
  rpf: [/\brpf\b/i],
  'rpf-je': [/\brpf\b/i, /rrb[-_\s]?je/i, /junior[-_\s]?engineer/i],
  'ssc-gd': [/ssc[-_\s]?gd/i, /\bgd\b/i],
  'ssc-mts': [/ssc[-_\s]?mts/i, /\bmts\b/i],
  'ssc-cgl': [/ssc[-_\s]?cgl/i, /\bcgl\b/i],
  'ssc-chsl': [/ssc[-_\s]?chsl/i, /\bchsl\b/i],
  'ssc-dp-constable': [/dp[-_\s]?const/i, /delhi[-_\s]?police.*const/i],
  'ssc-selection-post': [/selection[-_\s]?post/i, /\bphase[-_\s]?13\b/i],
  'ssc-stenographer': [/steno/i],
  'ssc-je': [/ssc[-_\s]?je/i],
  'ssc-si-dp-capf': [/cpo/i, /si[-_\s]?dp/i, /capf/i],
  'ssc-jht': [/\bjht\b/i, /hindi[-_\s]?translator/i],
  'ssc-dp-head-constable': [/head[-_\s]?const/i, /dp[-_\s]?hc/i, /awo/i],
  'ssc-dp-driver': [/dp[-_\s]?driver/i, /driver/i],
};

function matchesCardId(cardId, text) {
  const patterns = CARD_MATCH_PATTERNS[cardId];
  if (!patterns || !text) return false;
  return patterns.some((re) => re.test(text));
}

export function getExamTotalTests(cardId, counts = {}) {
  switch (cardId) {
    case 'alp': return counts.alp || 582;
    case 'ntpc-grad': return counts['ntpc-grad'] || 459;
    case 'ntpc-ug': return counts['ntpc-ug'] || 620;
    case 'groupd': return counts.groupd || 850;
    case 'technician': return counts.technician || 164;
    case 'je': return counts.je || 274;
    case 'rpf': return counts.rpf || 366;
    case 'rpf-je': return (counts.rpf || 366) + (counts.je || 274);
    default: return counts[cardId] || 0;
  }
}

export function getExamProgressStats(cardId, attemptSummaries, savedSessions = [], totalTestsCount = 0) {
  const entries = Array.isArray(attemptSummaries)
    ? attemptSummaries.map((a, idx) => [String(a?.testId || idx), a])
    : Object.entries(attemptSummaries || {});

  const matched = entries.filter(([id, summary]) => {
    const hay = `${id} ${summary?.testId || ''} ${summary?.exam || ''} ${summary?.title || ''}`;
    return matchesCardId(cardId, hay);
  });

  const attemptedCount = matched.length;
  const avgAccuracy = attemptedCount
    ? Math.round(
        matched.reduce((sum, [, a]) => sum + Number(a?.accuracy ?? 0), 0) / attemptedCount
      )
    : 0;

  const pausedSession = (Array.isArray(savedSessions) ? savedSessions : []).find((s) => {
    const hay = `${s?.testId || ''} ${s?.exam || ''} ${s?.title || ''}`;
    return matchesCardId(cardId, hay);
  }) || null;

  const progressPct = totalTestsCount > 0 && attemptedCount > 0
    ? Math.min(100, Math.max(2, Math.round((attemptedCount * 100) / totalTestsCount)))
    : 0;

  return {
    attemptedCount,
    avgAccuracy,
    pausedSession,
    progressPct,
  };
}

export function filterUpdatesForCardIds(cardIds = [], rrbUpdates = [], sscUpdates = [], limit = 4) {
  const ids = Array.isArray(cardIds) ? cardIds : [];
  if (!ids.length) return [];

  const seen = new Set();
  const matched = [];

  const pushUnique = (u, board) => {
    if (!u || !u.id || seen.has(u.id)) return;
    seen.add(u.id);
    matched.push({
      id: u.id,
      board,
      route: u.route || (board === 'SSC' ? 'ssc-updates' : 'railway-updates'),
      headline: u.headline || u.title || '',
      status: u.status || 'info',
      statusLabel: u.statusLabel || 'Update',
      noticeDate: u.noticeDate || u.updatedAt || '',
    });
  };

  for (const cardId of ids) {
    const isSsc = String(cardId).startsWith('ssc-');
    const source = isSsc ? sscUpdates : rrbUpdates;
    const board = isSsc ? 'SSC' : 'RRB';
    for (const u of source || []) {
      const hay = `${u.id || ''} ${u.route || ''} ${u.headline || ''}`;
      if (cardId.startsWith('ntpc') && /ntpc/i.test(hay)) pushUnique(u, board);
      else if (cardId === 'alp' && /\balp\b/i.test(hay)) pushUnique(u, board);
      else if (cardId === 'groupd' && /group[-_\s]?d/i.test(hay)) pushUnique(u, board);
      else if (cardId === 'technician' && /technician/i.test(hay)) pushUnique(u, board);
      else if (cardId === 'rpf-je' && (/\brpf\b/i.test(hay) || /\bje\b/i.test(hay))) pushUnique(u, board);
      else if (isSsc && matchesCardId(cardId, hay)) pushUnique(u, board);
    }
  }

  return matched
    .sort((a, b) => {
      const priority = (s) => (s === 'out' || s === 'live' ? 0 : s === 'circulating' ? 1 : 2);
      const pd = priority(a.status) - priority(b.status);
      if (pd !== 0) return pd;
      return String(b.noticeDate).localeCompare(String(a.noticeDate));
    })
    .slice(0, limit);
}

export function getUpdateStatusTone(status = '') {
  if (status === 'out' || status === 'live') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/50';
  }
  if (status === 'circulating') {
    return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/50';
  }
  return 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/50';
}
