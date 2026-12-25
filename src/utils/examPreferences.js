// Multi-exam preferences: one student often prepares for several exams
// (for example RRB ALP + SSC GD + UP Police). The chosen exams are saved
// on the device and on the student's profile, and the homepage is ordered
// around them. Other exams always remain accessible below.

export const EXAM_PREFERENCES_KEY = 'railwayprep_exam_preferences_v1';
export const EXAM_PREFERENCES_EVENT = 'railwayprep:exam-preferences';

// tab/search point at real routes. mockSearch is null where the exam has
// no dedicated mock track yet (honest: the shortcut opens the checker or
// practice material instead of promising mocks that do not exist).
export const EXAM_CATALOG = [
  // Railway (RRB)
  { id: 'rrb-alp', board: 'Railway (RRB)', label: 'RRB ALP', sub: 'Assistant Loco Pilot', mockSearch: '?exam=alp', checker: 'tools/rrb-alp-answer-key-calculator', landing: 'rrb-alp' },
  { id: 'rrb-ntpc-grad', board: 'Railway (RRB)', label: 'NTPC Graduate', sub: 'Graduate level posts', mockSearch: '?exam=ntpc-grad', checker: 'tools/rrb-ntpc-answer-key-calculator', landing: 'rrb-ntpc' },
  { id: 'rrb-ntpc-ug', board: 'Railway (RRB)', label: 'NTPC Undergraduate', sub: '12th level posts', mockSearch: '?exam=ntpc-ug', checker: 'tools/rrb-ntpc-answer-key-calculator', landing: 'rrb-ntpc' },
  { id: 'rrb-group-d', board: 'Railway (RRB)', label: 'Group D / Level-1', sub: 'Single-stage CBT', mockSearch: '?exam=groupd', checker: 'tools/rrb-group-d-answer-key-calculator', landing: 'rrb-group-d' },
  { id: 'rrb-technician', board: 'Railway (RRB)', label: 'Technician I / III', sub: 'Grade I Signal & Grade III', mockSearch: '?exam=tech3', checker: 'tools/rrb-technician-je-answer-key-calculator', landing: 'rrb-technician' },
  { id: 'rrb-je', board: 'Railway (RRB)', label: 'RRB JE', sub: 'Junior Engineer (CBT-1 & CBT-2)', mockSearch: '?exam=je', checker: 'tools/rrb-technician-je-answer-key-calculator', landing: 'rrb-je' },
  { id: 'rrb-rpf', board: 'Railway (RRB)', label: 'RPF SI & Constable', sub: 'Railway Protection Force', mockSearch: '?exam=rpf', checker: 'tools/rrb-answer-key-calculator', landing: 'rrb-rpf' },
  { id: 'rrb-paramedical', board: 'Railway (RRB)', label: 'Paramedical', sub: 'Staff Nurse & allied posts', mockSearch: null, checker: 'tools/rrb-paramedical-answer-key-calculator', landing: 'syllabus' },
  { id: 'rrb-station-master', board: 'Railway (RRB)', label: 'Station Master', sub: 'CEN 08/2026', mockSearch: null, checker: 'tools/rrb-answer-key-calculator', landing: 'syllabus' },
  // SSC
  { id: 'ssc-gd', board: 'SSC', label: 'SSC GD', sub: 'GD Constable', mockSearch: '?exam=ssc-gd', checker: 'tools/ssc-gd-answer-key-calculator', landing: 'ssc-gd' },
  { id: 'ssc-mts', board: 'SSC', label: 'SSC MTS', sub: 'MTS & Havaldar', mockSearch: '?exam=ssc-mts', checker: 'tools/ssc-mts-answer-key-calculator', landing: 'ssc-mts' },
  { id: 'ssc-cgl', board: 'SSC', label: 'SSC CGL', sub: 'Tier-I 53 shifts + Tier-II Paper-I/JSO/AAO/DEST · 658 tests', mockSearch: '?exam=ssc-cgl', checker: 'tools/ssc-cgl-answer-key-calculator', landing: 'ssc-cgl-tier-1' },
  { id: 'ssc-chsl', board: 'SSC', label: 'SSC CHSL', sub: 'Tier-I 126 shifts + Tier-II PYQ + Typing · 1,261 tests', mockSearch: '?exam=ssc-chsl', checker: 'tools/ssc-chsl-answer-key-calculator', landing: 'ssc-chsl' },
  { id: 'ssc-stenographer', board: 'SSC', label: 'SSC Stenographer', sub: 'Grade C & D · 187 tests + Skill Tool', mockSearch: '?exam=ssc-stenographer', checker: 'tools/ssc-stenographer-answer-key-calculator', landing: 'ssc-stenographer' },
  { id: 'ssc-si-dp-capf', board: 'SSC', label: 'SSC SI Delhi Police & CAPF', sub: 'Paper-I + Paper-II', mockSearch: '?exam=ssc-si-dp-capf', checker: 'tools/ssc-cpo-si-answer-key-calculator', landing: 'ssc-si-delhi-police-capf' },
  { id: 'ssc-jht', board: 'SSC', label: 'SSC JHT', sub: 'Combined Hindi Translators · Paper-I + Descriptive', mockSearch: '?exam=ssc-jht', checker: 'tools/ssc-jht-answer-key-calculator', landing: 'ssc-jht' },
  { id: 'ssc-dp-head-constable', board: 'SSC', label: 'SSC DP Head Constable', sub: 'Ministerial + AWO/TPO · 29 shifts', mockSearch: '?exam=ssc-dp-head-constable', checker: 'tools/ssc-delhi-police-head-constable-answer-key-calculator', landing: 'ssc-delhi-police-head-constable' },
  { id: 'ssc-dp-driver', board: 'SSC', label: 'SSC DP Driver', sub: 'Constable Driver · 3 shifts', mockSearch: '?exam=ssc-dp-driver', checker: 'tools/ssc-delhi-police-driver-answer-key-calculator', landing: 'ssc-delhi-police-driver' },
  { id: 'ssc-je', board: 'SSC', label: 'SSC JE', sub: 'Junior Engineer (Civil live)', mockSearch: '?exam=ssc-je', checker: 'tools/ssc-je-answer-key-calculator', landing: 'ssc-je' },
  { id: 'ssc-selection-post', board: 'SSC', label: 'SSC Selection Post', sub: 'Phase-13 · 20 papers · 201 tests (Matriculation / Higher Secondary / Graduation)', mockSearch: '?exam=ssc-selection-post', checker: 'tools/ssc-selection-post-answer-key-calculator', landing: 'ssc-selection-post' },
  { id: 'ssc-delhi-police', board: 'SSC', label: 'SSC Delhi Police Constable', sub: 'Constable 2025 · 39 shifts · 383 tests (HC, Driver & SI checker too)', mockSearch: '?exam=ssc-dp-constable', checker: 'tools/ssc-delhi-police-constable-answer-key-calculator', landing: 'ssc-delhi-police-constable' },
  // Other government exams
  { id: 'up-police', board: 'Other Exams', label: 'UP Police', sub: 'Constable & SI', mockSearch: null, checker: 'tools/up-police-constable-answer-key-checker', landing: 'tools/up-police-constable-answer-key-checker' },
  { id: 'ctet', board: 'Other Exams', label: 'CTET', sub: 'Paper I & II', mockSearch: null, checker: 'tools/ctet-answer-key-checker', landing: 'tools/ctet-answer-key-checker' },
  { id: 'banking', board: 'Other Exams', label: 'Banking', sub: 'IBPS, SBI & RBI', mockSearch: null, checker: 'tools/rrb-answer-key-calculator', landing: 'tools' },
  { id: 'upsc', board: 'Other Exams', label: 'UPSC Prelims', sub: 'GS & CSAT', mockSearch: null, checker: 'tools/upsc-prelims-answer-key-checker', landing: 'tools/upsc-prelims-answer-key-checker' },
  { id: 'state-exams', board: 'Other Exams', label: 'State Exams', sub: 'Police, UPSSSC, BSSC, DSSSB', mockSearch: null, checker: 'tools/bihar-police-constable-answer-key-checker', landing: 'tools' },
];

export const EXAM_BOARDS = ['Railway (RRB)', 'SSC', 'Other Exams'];
const VALID_IDS = new Set(EXAM_CATALOG.map((e) => e.id));

export function sanitizeExamPreferences(ids) {
  if (!Array.isArray(ids)) return [];
  const seen = new Set();
  return ids.filter((id) => {
    if (!VALID_IDS.has(id) || seen.has(id)) return false;
    seen.add(id);
    return true;
  }).slice(0, 12);
}

export function examById(id) {
  return EXAM_CATALOG.find((e) => e.id === id) || null;
}

const PREF_TO_MOCK_EXAM_KEY = {
  'rrb-alp': 'alp',
  'rrb-ntpc-grad': 'ntpc-grad',
  'rrb-ntpc-ug': 'ntpc-ug',
  'rrb-group-d': 'groupd',
  'rrb-technician': 'tech3',
  'rrb-je': 'je',
  'rrb-rpf': 'rpf',
  'ssc-gd': 'ssc-gd',
  'ssc-mts': 'ssc-mts',
  'ssc-cgl': 'ssc-cgl',
  'ssc-chsl': 'ssc-chsl',
  'ssc-delhi-police': 'ssc-dp-constable',
  'ssc-dp-constable': 'ssc-dp-constable',
  'ssc-selection-post': 'ssc-selection-post',
  'ssc-stenographer': 'ssc-stenographer',
  'ssc-je': 'ssc-je',
  'ssc-si-dp-capf': 'ssc-si-dp-capf',
  'ssc-jht': 'ssc-jht',
  'ssc-dp-head-constable': 'ssc-dp-head-constable',
  'ssc-dp-driver': 'ssc-dp-driver',
};

export function prefIdToMockExamKey(prefId) {
  return PREF_TO_MOCK_EXAM_KEY[String(prefId || '').trim()] || null;
}

export function prefIdToHomeCardId(prefId) {
  const id = String(prefId || '').trim();
  if (id === 'rrb-alp') return 'alp';
  if (id === 'rrb-ntpc-grad') return 'ntpc-grad';
  if (id === 'rrb-ntpc-ug') return 'ntpc-ug';
  if (id === 'rrb-group-d') return 'groupd';
  if (id === 'rrb-technician') return 'technician';
  if (id === 'rrb-je') return 'je';
  if (id === 'rrb-rpf') return 'rpf';
  if (id === 'ssc-delhi-police') return 'ssc-dp-constable';
  return id;
}

const PREF_TO_PYQ_EXAM_KEY = {
  'rrb-alp': 'alp',
  'rrb-ntpc-grad': 'ntpc-grad',
  'rrb-ntpc-ug': 'ntpc-ug',
  'rrb-group-d': 'groupd',
  'rrb-technician': 'tech3',
  'rrb-je': 'je',
  'rrb-rpf': 'rpf',
  'ssc-gd': 'ssc-gd',
  'ssc-mts': 'ssc-mts',
  'ssc-cgl': 'ssc-cgl',
  'ssc-chsl': 'ssc-chsl',
  'ssc-delhi-police': 'ssc-dp-constable',
  'ssc-dp-constable': 'ssc-dp-constable',
  'ssc-selection-post': 'ssc-selection-post',
  'ssc-stenographer': 'ssc-stenographer',
  'ssc-je': 'ssc-je',
  'ssc-si-dp-capf': 'ssc-si-dp-capf',
  'ssc-jht': 'ssc-jht',
  'ssc-dp-head-constable': 'ssc-dp-head-constable',
  'ssc-dp-driver': 'ssc-dp-driver',
};

export function prefIdToPyqExamKey(prefId) {
  return PREF_TO_PYQ_EXAM_KEY[String(prefId || '').trim()] || null;
}

export function isSscPyqKey(key) {
  return String(key || '').trim().toLowerCase().startsWith('ssc-');
}

export function prefIdToBoard(prefId) {
  const meta = examById(prefId);
  if (!meta) return 'other';
  if (meta.board === 'Railway (RRB)') return 'railway';
  if (meta.board === 'SSC') return 'ssc';
  return 'other';
}

export function cardIdToPrefId(cardId) {
  const id = String(cardId || '').trim();
  if (id === 'alp') return 'rrb-alp';
  if (id === 'ntpc-grad') return 'rrb-ntpc-grad';
  if (id === 'ntpc-ug') return 'rrb-ntpc-ug';
  if (id === 'groupd') return 'rrb-group-d';
  if (id === 'technician' || id === 'tech3') return 'rrb-technician';
  if (id === 'je') return 'rrb-je';
  if (id === 'rpf') return 'rrb-rpf';
  if (id === 'ssc-dp-constable') return 'ssc-delhi-police';
  return VALID_IDS.has(id) ? id : null;
}

const ALL_PYQ_EXAM_KEYS = new Set([
  'alp',
  'ntpc-grad',
  'ntpc-ug',
  'groupd',
  'tech3',
  'je',
  'rpf',
  'ssc-gd',
  'ssc-mts',
  'ssc-cgl',
  'ssc-chsl',
  'ssc-dp-constable',
  'ssc-selection-post',
  'ssc-stenographer',
  'ssc-je',
  'ssc-si-dp-capf',
  'ssc-jht',
  'ssc-dp-head-constable',
  'ssc-dp-driver',
]);

export function mockExamKeyToPyqKey(examKey) {
  const k = String(examKey || '').trim();
  if (ALL_PYQ_EXAM_KEYS.has(k)) return k;
  return null;
}

export function prefIdToGoalLabel(prefId) {
  const id = String(prefId || '').trim();
  if (id === 'rrb-alp') return 'RRB ALP (Loco Pilot 2025–26)';
  if (id === 'rrb-ntpc-grad' || id === 'rrb-ntpc-ug') return 'RRB NTPC Graduate & UG (CEN 06/2024)';
  if (id === 'rrb-group-d') return 'RRB Group D (Level-1)';
  if (id === 'rrb-technician') return 'RRB Technician Grade III (CEN 02/2024)';
  if (id === 'rrb-je') return 'RRB JE & DMS (CEN 04/2026)';
  if (id === 'rrb-rpf') return 'RPF SI & Constable';
  return null;
}

// Migrate the old single-goal storage into a one-item preference list.
function migrateLegacyGoal() {
  try {
    const raw = localStorage.getItem('railwayprep_exam_goal');
    if (!raw) return [];
    const { exam } = JSON.parse(raw) || {};
    const text = String(exam || '');
    if (/ALP/i.test(text)) return ['rrb-alp'];
    if (/NTPC/i.test(text)) return ['rrb-ntpc-grad'];
    if (/Group D/i.test(text)) return ['rrb-group-d'];
    if (/Technician/i.test(text)) return ['rrb-technician'];
    if (/SSC GD/i.test(text)) return ['ssc-gd'];
    if (/SSC CGL/i.test(text)) return ['ssc-cgl'];
    if (/SSC CHSL/i.test(text)) return ['ssc-chsl'];
    if (/SSC MTS/i.test(text)) return ['ssc-mts'];
    if (/Selection Post/i.test(text)) return ['ssc-selection-post'];
    if (/Delhi Police/i.test(text)) return ['ssc-delhi-police'];
    if (/UP Police/i.test(text)) return ['up-police'];
    if (/CTET/i.test(text)) return ['ctet'];
    if (/Banking/i.test(text)) return ['banking'];
    if (/UPSC/i.test(text)) return ['upsc'];
  } catch {}
  return [];
}

export function loadExamPreferences() {
  try {
    const raw = localStorage.getItem(EXAM_PREFERENCES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const ids = sanitizeExamPreferences(parsed?.examIds || parsed);
      if (ids.length) return ids;
    }
  } catch {}
  return migrateLegacyGoal();
}

export function saveExamPreferences(ids, { silent = false } = {}) {
  const clean = sanitizeExamPreferences(ids);
  try {
    localStorage.setItem(EXAM_PREFERENCES_KEY, JSON.stringify({ examIds: clean, updatedAt: Date.now() }));
    // Keep the legacy single-goal keys in step for older surfaces (Railway goals only).
    const firstRailway = clean.find((id) => prefIdToBoard(id) === 'railway');
    const goalLabel = firstRailway ? prefIdToGoalLabel(firstRailway) : null;
    if (goalLabel) {
      localStorage.setItem('railwayprep_target_goal_v1', goalLabel);
    }
    if (clean.length) {
      const first = examById(clean[0]);
      localStorage.setItem('railwayprep_exam_goal', JSON.stringify({ board: first?.board || '', exam: first?.label || '' }));
    }
  } catch {}
  if (!silent && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EXAM_PREFERENCES_EVENT, { detail: { examIds: clean } }));
  }
  return clean;
}
