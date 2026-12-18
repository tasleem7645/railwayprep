/**
 * Expected Cutoff, RRB Zone-Wise Predictor & Shift Normalization utility
 * for Indian Railway exams (ALP, CBT-2 Part A/B, Group D).
 */

export const CUTOFF_CATEGORIES = ['UR', 'OBC', 'EWS', 'SC', 'ST'];

export const PARAMEDICAL_POSTS = [
  { id: 'all', label: 'All Paramedical Categories (590 Posts Avg)', vacancies: 590, offsetRatio: 0 },
  { id: 'nursing', label: 'Nursing Superintendent (Level-7 • 365 Posts)', vacancies: 365, offsetRatio: -0.02 },
  { id: 'pharmacist', label: 'Pharmacist Entry Grade (Level-5 • 118 Posts)', vacancies: 118, offsetRatio: 0.02 },
  { id: 'health_inspector', label: 'Health & Malaria Inspector Gr-II (Level-6 • 43 Posts)', vacancies: 43, offsetRatio: 0.03 },
  { id: 'lab_assistant', label: 'Laboratory Assistant Gr-II (Level-3 • 31 Posts)', vacancies: 31, offsetRatio: 0.01 },
  { id: 'radiographer', label: 'Radiographer / X-Ray Tech (Level-5 • 25 Posts)', vacancies: 25, offsetRatio: 0.015 },
  { id: 'ecg_allied', label: 'ECG / Optometrist / Dialysis / Audiologist (8 Posts)', vacancies: 8, offsetRatio: 0.04 },
];

export function getParamedicalMinimumQualifying(category = 'UR', maxMarks = 100) {
  const cat = String(category || 'UR').toUpperCase();
  const minPct = cat === 'ST' ? 25 : cat === 'OBC' || cat === 'SC' ? 30 : 40;
  return {
    category: cat,
    minPct,
    minMarks: Number(((Number(maxMarks || 100) * minPct) / 100).toFixed(2)),
  };
}

export const RRB_ZONES = [
  { code: 'ALL', name: 'All-India Average', competition: 'Standard', offsetRatio: 0, expectedCutoff: 48 },
  { code: 'PRYJ', name: 'Prayagraj (Allahabad)', competition: 'Very High', offsetRatio: 0.03, expectedCutoff: 54 },
  { code: 'CDG', name: 'Chandigarh', competition: 'Very High', offsetRatio: 0.03, expectedCutoff: 55 },
  { code: 'PNBE', name: 'Patna', competition: 'High', offsetRatio: 0.02, expectedCutoff: 52 },
  { code: 'AII', name: 'Ajmer', competition: 'High', offsetRatio: 0.02, expectedCutoff: 52 },
  { code: 'KOAA', name: 'Kolkata', competition: 'High', offsetRatio: 0.01, expectedCutoff: 50 },
  { code: 'RNC', name: 'Ranchi', competition: 'Moderate', offsetRatio: 0.01, expectedCutoff: 50 },
  { code: 'ADI', name: 'Ahmedabad', competition: 'Moderate', offsetRatio: 0, expectedCutoff: 48 },
  { code: 'SC', name: 'Secunderabad', competition: 'Moderate', offsetRatio: -0.01, expectedCutoff: 47 },
  { code: 'MAS', name: 'Chennai', competition: 'Moderate', offsetRatio: -0.01, expectedCutoff: 47 },
  { code: 'BB', name: 'Mumbai', competition: 'Moderate', offsetRatio: -0.015, expectedCutoff: 46 },
  { code: 'BSP', name: 'Bilaspur', competition: 'Moderate', offsetRatio: -0.02, expectedCutoff: 45 },
  { code: 'SBC', name: 'Bengaluru', competition: 'Moderate', offsetRatio: -0.025, expectedCutoff: 44 },
  { code: 'BPL', name: 'Bhopal', competition: 'Moderate', offsetRatio: -0.01, expectedCutoff: 47 },
  { code: 'GKP', name: 'Gorakhpur', competition: 'Moderate', offsetRatio: 0, expectedCutoff: 49 },
  { code: 'BBS', name: 'Bhubaneswar', competition: 'Moderate', offsetRatio: -0.015, expectedCutoff: 46 },
  { code: 'MLDT', name: 'Malda', competition: 'Moderate', offsetRatio: -0.015, expectedCutoff: 46 },
  { code: 'MFP', name: 'Muzaffarpur', competition: 'Moderate', offsetRatio: -0.01, expectedCutoff: 47 },
  { code: 'TVC', name: 'Thiruvananthapuram', competition: 'Moderate', offsetRatio: -0.02, expectedCutoff: 45 },
  { code: 'SXR', name: 'Jammu-Srinagar', competition: 'Low', offsetRatio: -0.03, expectedCutoff: 43 },
  { code: 'SGUJ', name: 'Siliguri', competition: 'Low', offsetRatio: -0.03, expectedCutoff: 43 },
  { code: 'GHY', name: 'Guwahati', competition: 'Low', offsetRatio: -0.04, expectedCutoff: 42 },
];

export const SHIFT_DIFFICULTY_LEVELS = [
  { id: 'tough', label: 'Tough Shift', bonusRatio: 0.08, badge: '+6–8 Est.' },
  { id: 'moderate', label: 'Moderate Shift', bonusRatio: 0.04, badge: '+3–4 Est.' },
  { id: 'easy', label: 'Easy Shift', bonusRatio: 0.008, badge: '+0.5 Est.' },
];

const RATIO_SETS = {
  tradeQualifying: {
    label: 'RRB ALP CBT-2 Part B (Official 35% Qualifying)',
    mode: 'qualifying',
    note: 'Part B Trade test strictly requires 35% qualifying marks across all categories & zones.',
    ratios: { UR: 0.35, OBC: 0.35, EWS: 0.35, SC: 0.35, ST: 0.35 },
  },
  sscMts: {
    label: 'SSC MTS (Official Qualifying Marks)',
    mode: 'qualifying',
    note: 'SSC MTS minimum qualifying percentage in BOTH sessions: UR 30%, OBC/EWS 25%, all other categories 20%. Merit is decided on Session-II only and the final cutoff is state-wise.',
    ratios: { UR: 0.30, OBC: 0.25, EWS: 0.25, SC: 0.20, ST: 0.20 },
  },
  sscCgl: {
    label: 'SSC CGL Tier-II (Official Qualifying Marks)',
    mode: 'qualifying',
    note: 'SSC CGL Tier-II: every section must be qualified separately — UR 30%, OBC/EWS 25%, all other categories 20%. Merit is Paper-I Section-I + Section-II out of 390 (590 with JSO Paper-II / AAO Paper-III). Computer Knowledge and DEST are qualifying only. Final cutoff is category × post, All-India.',
    ratios: { UR: 0.30, OBC: 0.25, EWS: 0.25, SC: 0.20, ST: 0.20 },
  },
  sscChsl: {
    label: 'SSC CHSL Tier-I (Official Qualifying Marks)',
    mode: 'qualifying',
    note: 'SSC CHSL Tier-I is shortlisting only — its marks do not count in final merit. Minimum qualifying percentage: UR 30%, OBC/EWS 25%, all other categories 20%. Final merit is decided in Tier-II out of 360, with Computer Knowledge and Typing/Skill qualifying separately.',
    ratios: { UR: 0.30, OBC: 0.25, EWS: 0.25, SC: 0.20, ST: 0.20 },
  },
  sscGd: {
    label: 'SSC GD Constable (Official Qualifying Marks)',
    mode: 'qualifying',
    note: 'Official SSC GD minimum qualifying percentage: UR 30%, OBC/EWS 25%, all other categories 20%. Final merit cutoff is state-wise and higher.',
    ratios: { UR: 0.30, OBC: 0.25, EWS: 0.25, SC: 0.20, ST: 0.20 },
  },
  groupD: {
    label: 'RRB Group D Level-1 Expected Benchmark',
    mode: 'merit',
    note: 'Zone-calibrated safe marks based on historical RRB Group D PET shortlists.',
    ratios: { UR: 0.67, OBC: 0.63, EWS: 0.60, SC: 0.56, ST: 0.51 },
  },
  ntpcUgCbt1: {
    label: 'RRB NTPC UG (CEN 06/2024) CBT-1 Benchmark',
    mode: 'merit',
    note: 'Safe CBT-2 shortlisting range calibrated across RRB zones (estimate, not the official cutoff).',
    ratios: { UR: 0.71, OBC: 0.67, EWS: 0.64, SC: 0.59, ST: 0.52 },
  },
  ntpcGradCbt1: {
    label: 'RRB NTPC Graduate (CEN 06/2025) CBT-1 Benchmark',
    mode: 'merit',
    note: 'Safe CBT-2 shortlisting range (15x vacancies) calibrated across RRB zones for Graduate posts.',
    ratios: { UR: 0.73, OBC: 0.69, EWS: 0.66, SC: 0.61, ST: 0.54 },
  },
  tech3: {
    label: 'RRB Technician Grade III (CEN 02/2024) Benchmark',
    mode: 'merit',
    note: 'Zone-calibrated safe merit range for RRB Technician Grade III CBT (100 Marks).',
    ratios: { UR: 0.68, OBC: 0.64, EWS: 0.61, SC: 0.56, ST: 0.50 },
  },
  alpCbt2PartA: {
    label: 'RRB ALP CBT-2 Part A Merit Benchmark',
    mode: 'merit',
    note: 'Part A accounts for 70% merit weight alongside 30% CBAT T-Score.',
    ratios: { UR: 0.72, OBC: 0.68, EWS: 0.65, SC: 0.58, ST: 0.50 },
  },
  alpCbt1: {
    label: 'RRB ALP CBT-1 Expected Cutoff Benchmark',
    mode: 'merit',
    note: 'Safe CBT-2 shortlisting range (15x vacancies) calibrated across RRB zones.',
    ratios: { UR: 0.62, OBC: 0.57, EWS: 0.54, SC: 0.48, ST: 0.40 },
  },
  paramedical: {
    label: 'RRB Paramedical Categories (CEN 05/2026) DV Benchmark',
    mode: 'merit',
    note: 'Single-stage CBT merit calibrated for 1:1 DV shortlisting across Nursing, Pharmacist, HMI, Lab Asst & Radiographer posts.',
    ratios: { UR: 0.64, OBC: 0.59, EWS: 0.56, SC: 0.51, ST: 0.44 },
  },
};

export function getCutoffBenchmark(test, zoneCode = 'ALL', postId = 'all') {
  const maxMarks = Number(test?.maxMarks || test?.questions?.length || 75);
  let preset = RATIO_SETS.alpCbt1;

  if (test?.examYear === 'ssc-chsl-2025' || test?.exam?.includes('SSC CHSL')) {
    preset = RATIO_SETS.sscChsl;
  } else if (test?.examYear === 'ssc-cgl-tier2' || test?.exam?.includes('SSC CGL')) {
    preset = RATIO_SETS.sscCgl;
  } else if (test?.examYear === 'ssc-mts-2025' || test?.exam?.includes('SSC MTS')) {
    preset = RATIO_SETS.sscMts;
  } else if (test?.examYear === 'ssc-gd-2026' || test?.exam?.includes('SSC GD')) {
    preset = RATIO_SETS.sscGd;
  } else if (test?.stage === 'CBT-2 Part B' || test?.category === 'cbt2-part-b') {
    preset = RATIO_SETS.tradeQualifying;
  } else if (test?.examYear === 'paramedical-2026' || test?.exam?.includes('Paramedical')) {
    preset = RATIO_SETS.paramedical;
  } else if (test?.examYear === 'tech3-2024' || test?.exam?.includes('Technician')) {
    preset = RATIO_SETS.tech3;
  } else if (test?.examYear === 'ntpc-grad-2025' || test?.examYear === 'ntpc-grad-2024' || test?.exam?.includes('Graduate')) {
    preset = RATIO_SETS.ntpcGradCbt1;
  } else if (test?.examYear === 'ntpc-ug-2024' || test?.exam?.includes('NTPC')) {
    preset = RATIO_SETS.ntpcUgCbt1;
  } else if (test?.examYear === 'groupd-2025' || test?.examYear === 'groupd-2024' || test?.exam?.includes('Group D')) {
    preset = RATIO_SETS.groupD;
  } else if (test?.stage === 'CBT-2' || test?.examYear === 'alp-2025-cbt2') {
    preset = RATIO_SETS.alpCbt2PartA;
  }

  const zone = RRB_ZONES.find((z) => z.code === zoneCode) || RRB_ZONES[0];
  const zoneOffset = preset.mode === 'qualifying' ? 0 : Number(zone.offsetRatio || 0);
  const paraPost =
    preset === RATIO_SETS.paramedical
      ? PARAMEDICAL_POSTS.find((p) => p.id === postId) || PARAMEDICAL_POSTS[0]
      : null;
  const postOffset = paraPost ? Number(paraPost.offsetRatio || 0) : 0;

  const cutoffs = {};
  for (const cat of CUTOFF_CATEGORIES) {
    const adjustedRatio = preset.mode === 'qualifying'
      ? preset.ratios[cat]
      : Math.max(0.28, Math.min(0.92, preset.ratios[cat] + zoneOffset + postOffset));
    cutoffs[cat] = Number((maxMarks * adjustedRatio).toFixed(2));
  }

  return {
    maxMarks,
    zone,
    post: paraPost,
    label: paraPost && paraPost.id !== 'all' ? `${paraPost.label} Benchmark` : preset.label,
    mode: preset.mode,
    note: preset.note,
    cutoffs,
  };
}

export function estimateNormalizedScore(rawScore, maxMarks = 75, difficultyId = 'auto') {
  const safeMax = Math.max(1, Number(maxMarks || 75));
  const safeRaw = Math.max(0, Number(rawScore || 0));
  // Automatic: students never judge shift difficulty. Without enough
  // submitted shift data there is no invented boost — normalised = raw.
  // computeCrowdTcsNormalization replaces this once real shift data exists.
  if (!difficultyId || difficultyId === 'auto') {
    return {
      normalizedScore: Number(Math.min(safeMax, safeRaw).toFixed(2)),
      boost: 0,
      difficulty: { id: 'auto', label: 'Automatic (from student data)', bonusRatio: 0, badge: 'Auto' },
    };
  }
  const lvl = SHIFT_DIFFICULTY_LEVELS.find((l) => l.id === difficultyId) || SHIFT_DIFFICULTY_LEVELS[1];
  // Scale bonus gently so scores near top saturate cleanly under maxMarks
  const headroom = Math.max(0, 1 - safeRaw / safeMax);
  const boost = Number((safeMax * lvl.bonusRatio * (0.45 + 0.55 * headroom)).toFixed(2));
  return {
    normalizedScore: Number(Math.min(safeMax, safeRaw + boost).toFixed(2)),
    boost,
    difficulty: lvl,
  };
}

export function evaluateCutoffStatus(score, threshold, maxMarks) {
  const safeMax = Math.max(1, maxMarks || 100);
  const delta = Number((score - threshold).toFixed(2));
  const scorePct = Math.min(100, Math.max(0, (score / safeMax) * 100));
  const cutoffPct = Math.min(100, Math.max(0, (threshold / safeMax) * 100));

  let status = 'below';
  if (score >= threshold) {
    status = 'safe';
  } else if (score >= threshold - safeMax * 0.08) {
    status = 'borderline';
  }

  return { status, delta, scorePct, cutoffPct };
}
