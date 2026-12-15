import {
  getCutoffBenchmark,
  estimateNormalizedScore,
  evaluateCutoffStatus,
  RRB_ZONES,
} from './cutoffCalculator';

async function getSupabaseClient() {
  const { supabase } = await import('../lib/supabaseClient');
  return supabase;
}

const DEVICE_HASH_KEY = 'railwayprep_ak_device_v1';
const LOCAL_SHIFT_CACHE_KEY = 'railwayprep_ak_local_shifts_v1';
const LOCAL_OBJ_FLAGS_KEY = 'railwayprep_ak_user_obj_flags_v1';

export const HORIZONTAL_RESERVATIONS = [
  { id: 'none', label: 'None (Standard)', offsetRatio: 0 },
  { id: 'ex_sm', label: 'Ex-Servicemen (Ex-SM)', offsetRatio: -0.14 },
  { id: 'oh', label: 'PwBD - OH (Orthopaedic)', offsetRatio: -0.10 },
  { id: 'hh', label: 'PwBD - HH (Hearing)', offsetRatio: -0.15 },
  { id: 'vh', label: 'PwBD - VH (Visual)', offsetRatio: -0.12 },
];

export const RANK_EXAM_PRESETS = [
  { id: 'paramedical-2026', label: 'RRB Paramedical Categories (CEN 05/2026)', examYear: 'paramedical-2026', stage: 'CBT', exam: 'RRB Paramedical', maxMarks: 100 },
  { id: 'ntpc-grad-2025', label: 'RRB NTPC Graduate CBT-1 (CEN 05/2024 & 06/2025)', examYear: 'ntpc-grad-2025', stage: 'CBT-1', exam: 'RRB NTPC Graduate', maxMarks: 100 },
  { id: 'ntpc-ug-2024', label: 'RRB NTPC UG 12th Level CBT-1 (CEN 06/2024)', examYear: 'ntpc-ug-2024', stage: 'CBT-1', exam: 'RRB NTPC UG', maxMarks: 100 },
  { id: 'groupd-2025', label: 'RRB Group D Level-1 (CEN 09/2025)', examYear: 'groupd-2025', stage: 'CBT', exam: 'RRB Group D', maxMarks: 100 },
  { id: 'tech3-2024', label: 'RRB Technician Grade-III (CEN 02/2024)', examYear: 'tech3-2024', stage: 'CBT', exam: 'RRB Technician Grade III', maxMarks: 100 },
  { id: 'alp-cbt1', label: 'RRB ALP CBT-1 (CEN 01/2026 • Held in Nov 2026)', examYear: 'alp-2026-cbt1', stage: 'CBT-1', exam: 'RRB ALP', maxMarks: 75 },
  { id: 'cbt2', label: 'RRB ALP CBT-2 (Part A Merit + Part B Qualifying)', examYear: 'alp-2025-cbt2', stage: 'CBT-2', exam: 'RRB ALP CBT-2', maxMarks: 100 },
  { id: 'ntpc-grad-cbt2', label: 'RRB NTPC Graduate CBT-2', examYear: 'ntpc-grad-cbt2', stage: 'CBT-2', exam: 'RRB NTPC Graduate', maxMarks: 120 },
  { id: 'ntpc-ug-cbt2', label: 'RRB NTPC UG CBT-2', examYear: 'ntpc-ug-cbt2', stage: 'CBT-2', exam: 'RRB NTPC UG', maxMarks: 120 },
  { id: 'tech1-2024', label: 'RRB Technician Grade-I CBT', examYear: 'tech1-2024', stage: 'CBT', exam: 'RRB Technician Grade I', maxMarks: 100 },
  { id: 'je-cbt1', label: 'RRB JE CBT-1', examYear: 'je-cbt1', stage: 'CBT-1', exam: 'RRB JE', maxMarks: 100 },
  { id: 'je-cbt2', label: 'RRB JE CBT-2', examYear: 'je-cbt2', stage: 'CBT-2', exam: 'RRB JE', maxMarks: 150 },
  { id: 'rpf-constable', label: 'RRB RPF Constable CBT', examYear: 'rpf-constable', stage: 'CBT', exam: 'RRB RPF Constable', maxMarks: 120 },
  { id: 'rpf-si', label: 'RRB RPF Sub-Inspector CBT', examYear: 'rpf-si', stage: 'CBT', exam: 'RRB RPF Sub-Inspector', maxMarks: 120 },
  { id: 'ministerial-isolated-2026', label: 'RRB Ministerial & Isolated Categories CBT (CEN 09/2026)', examYear: 'ministerial-isolated-2026', stage: 'CBT', exam: 'RRB Ministerial & Isolated', maxMarks: 100 },
  { id: 'ministerial-translator-2026', label: 'RRB Junior Translator (Hindi) CBT (CEN 09/2026)', examYear: 'ministerial-translator-2026', stage: 'CBT', exam: 'RRB Junior Translator', maxMarks: 100 },
  { id: 'section-controller-2026', label: 'RRB Section Controller CBT', examYear: 'section-controller-2026', stage: 'CBT', exam: 'RRB Section Controller', maxMarks: 100 },
  { id: 'station-master-2026', label: 'RRB Station Master CBT (CEN 08/2026)', examYear: 'station-master-2026', stage: 'CBT', exam: 'RRB Station Master', maxMarks: 100 },
];

let rpcUnavailable = false;
let v3StatsUnavailable = false;
let v3ShiftsUnavailable = false;
let v3ObjUnavailable = false;
let v4MultiUnavailable = false;

function isMissingRpcError(error) {
  const msg = `${error?.code || ''} ${error?.message || ''}`.toLowerCase();
  return msg.includes('pgrst202') || msg.includes('does not exist') || msg.includes('42883') || error?.status === 404;
}

export function getOrCreateAnonDeviceHash() {
  if (typeof window === 'undefined') return 'ssr_anon';
  try {
    let existing = window.localStorage.getItem(DEVICE_HASH_KEY);
    if (!existing) {
      const rand = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      existing = `ak_${rand}`;
      window.localStorage.setItem(DEVICE_HASH_KEY, existing);
    }
    return existing;
  } catch {
    return 'anon_mem';
  }
}

export function getPresetMeta(examPreset = 'ntpc-grad-2025', maxMarksOverride = null) {
  const preset = RANK_EXAM_PRESETS.find((p) => p.id === examPreset) || RANK_EXAM_PRESETS[0];
  return {
    ...preset,
    maxMarks: Number(maxMarksOverride || preset.maxMarks || 100),
  };
}

export function buildRankCompareUrl({
  examPreset = 'ntpc-grad-2025',
  shiftKey = '',
  examTitle = '',
  friendScore = null,
  friendAcc = null,
  friendRank = null,
  friendMax = null,
  routePath = '/tools/rrb-answer-key-calculator',
  refCode = '',
  origin = 'https://railwayprep.com',
}) {
  const cleanPath = routePath.startsWith('/') ? routePath : `/${routePath}`;
  const base = `${String(origin).replace(/\/$/, '')}${cleanPath}`;
  const sp = new URLSearchParams();
  if (examPreset) sp.set('exam', examPreset);
  if (shiftKey) sp.set('shift', shiftKey);
  if (examTitle) sp.set('label', examTitle.slice(0, 80));
  if (friendScore !== null && friendScore !== undefined && Number.isFinite(Number(friendScore))) {
    sp.set('fs', String(friendScore));
  }
  if (friendAcc !== null && friendAcc !== undefined && Number.isFinite(Number(friendAcc))) {
    sp.set('fa', String(friendAcc));
  }
  // Challenge-a-friend: rank + max marks only. Name/roll never enter the URL.
  if (friendRank !== null && friendRank !== undefined && Number.isFinite(Number(friendRank)) && Number(friendRank) > 0) {
    sp.set('fr', String(Math.round(Number(friendRank))));
  }
  if (friendMax !== null && friendMax !== undefined && Number.isFinite(Number(friendMax)) && Number(friendMax) > 0) {
    sp.set('fm', String(friendMax));
  }
  if (refCode && String(refCode).trim().length >= 4) {
    sp.set('ref', String(refCode).trim().toUpperCase());
  }
  return `${base}?${sp.toString()}`;
}

export function parseRankShareParams(search = '') {
  const sp = new URLSearchParams(search || '');
  const exam = sp.get('exam') || '';
  const shift = sp.get('shift') || '';
  const label = sp.get('label') || '';
  const fsRaw = sp.get('fs');
  const faRaw = sp.get('fa');
  const friendScore = fsRaw !== null && Number.isFinite(Number(fsRaw)) ? Number(fsRaw) : null;
  const friendAcc = faRaw !== null && Number.isFinite(Number(faRaw)) ? Number(faRaw) : null;
  const frRaw = sp.get('fr');
  const fmRaw = sp.get('fm');
  const friendRank = frRaw !== null && Number.isFinite(Number(frRaw)) && Number(frRaw) > 0 ? Math.round(Number(frRaw)) : null;
  const friendMax = fmRaw !== null && Number.isFinite(Number(fmRaw)) && Number(fmRaw) > 0 ? Number(fmRaw) : null;
  if (!exam && !shift && friendScore === null) return null;
  return { exam, shift, label, friendScore, friendAcc, friendRank, friendMax };
}

function readLocalShiftScores(shiftKey) {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_SHIFT_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return Array.isArray(parsed[shiftKey]) ? parsed[shiftKey] : [];
  } catch {
    return [];
  }
}

function writeLocalShiftScore(shiftKey, deviceHash, rawScore, category, zoneCode = 'ALL') {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_SHIFT_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const list = Array.isArray(parsed[shiftKey]) ? parsed[shiftKey] : [];
    const idx = list.findIndex((x) => x.d === deviceHash);
    const row = {
      d: deviceHash,
      s: Number(rawScore),
      c: String(category || 'UR'),
      z: String(zoneCode || 'ALL'),
    };
    if (idx >= 0) list[idx] = row;
    else list.push(row);
    parsed[shiftKey] = list.slice(-150);
    window.localStorage.setItem(LOCAL_SHIFT_CACHE_KEY, JSON.stringify(parsed));
    return list;
  } catch {
    return [{ d: deviceHash, s: Number(rawScore), c: String(category || 'UR'), z: String(zoneCode || 'ALL') }];
  }
}

function buildFallbackDistribution(rawScore, maxMarks, percentile) {
  const pct = maxMarks > 0 ? (rawScore / maxMarks) * 100 : 50;
  // Bell-curve shaped weights calibrated smoothly when single/small sample exists
  const base = [12, 26, 34, 20, 8];
  const band = pct < 30 ? 0 : pct < 45 ? 1 : pct < 60 ? 2 : pct < 75 ? 3 : 4;
  if (percentile !== null && percentile !== undefined && percentile > 80 && band >= 3) {
    base[4] = Math.max(base[4], 12);
  }
  return { counts: base, userBand: band, isEstimated: true };
}

function computeDistributionBands(entries = [], rawScore = 0, maxMarks = 100) {
  const pct = maxMarks > 0 ? (rawScore / maxMarks) * 100 : 50;
  const userBand = pct < 30 ? 0 : pct < 45 ? 1 : pct < 60 ? 2 : pct < 75 ? 3 : 4;
  const counts = [0, 0, 0, 0, 0];
  entries.forEach((e) => {
    const ep = maxMarks > 0 ? (Number(e.s || 0) / maxMarks) * 100 : 50;
    const b = ep < 30 ? 0 : ep < 45 ? 1 : ep < 60 ? 2 : ep < 75 ? 3 : 4;
    counts[b] += 1;
  });
  return { counts, userBand, isEstimated: entries.length < 5 };
}

function clampNum(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function normalCdf(z) {
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-x * x);
  return 0.5 * (1 + sign * y);
}

function invNormalCdf(p) {
  const prob = clampNum(Number(p || 0.5), 0.005, 0.995);
  const sign = prob < 0.5 ? -1 : 1;
  const q = prob < 0.5 ? prob : 1 - prob;
  const t = Math.sqrt(-2 * Math.log(q));
  const c0 = 2.515517;
  const c1 = 0.802853;
  const c2 = 0.010328;
  const d1 = 1.432788;
  const d2 = 0.189269;
  const d3 = 0.001308;
  const num = c0 + c1 * t + c2 * t * t;
  const den = 1 + d1 * t + d2 * t * t + d3 * t * t * t;
  return sign * (t - num / den);
}

const DEFAULT_CAT_SHARES = { UR: 0.38, OBC: 0.32, EWS: 0.11, SC: 0.13, ST: 0.06 };

export function computeCrowdTcsNormalization({
  rawScore = 0,
  maxMarks = 100,
  difficultyId = 'auto',
  shiftStats = null,
  examShifts = null,
}) {
  const baseEst = estimateNormalizedScore(rawScore, maxMarks, difficultyId);
  const shiftsList = Array.isArray(examShifts?.shifts) ? examShifts.shifts : [];
  const totalInShift = Number(shiftStats?.total_in_shift || 0);
  const mIq = Number(shiftStats?.shift_avg);
  const mTi = Number(shiftStats?.shift_top_avg);
  const mGm = Number(examShifts?.global_avg);
  const mGtRaw = Number(examShifts?.global_top);

  if (
    totalInShift >= 5 &&
    shiftsList.length >= 2 &&
    Number.isFinite(mIq) &&
    Number.isFinite(mTi) &&
    Number.isFinite(mGm) &&
    Number.isFinite(mGtRaw) &&
    mTi > mIq + 3 &&
    mGtRaw > mGm + 3
  ) {
    const safeMax = Math.max(1, Number(maxMarks || 100));
    const maxShiftMean = Math.max(mIq, ...shiftsList.map((s) => Number(s.avg_score || 0)));
    const mGt = Math.max(mGtRaw * 0.92, mGm + safeMax * 0.14);
    const mGq = mGm + safeMax * 0.10;
    const rawScale = (mGt - mGq) / Math.max(3, mTi - mIq);
    const scale = clampNum(rawScale, 0.82, 1.28);
    const tcsScore = Number(
      clampNum(scale * (Number(rawScore || 0) - mIq) + maxShiftMean, 0, safeMax).toFixed(2)
    );
    return {
      ...baseEst,
      normalizedScore: tcsScore,
      boost: Number((tcsScore - Number(rawScore || 0)).toFixed(2)),
      method: 'crowd_tcs',
      methodLabel: 'TCS Official Crowd Formula',
    };
  }

  return {
    ...baseEst,
    method: 'difficulty_est',
    methodLabel: 'Automatic — updates as students check',
  };
}

export function computeMultiDimRankMatrix({
  rawScore = 0,
  normScore = 0,
  maxMarks = 100,
  category = 'UR',
  zoneCode = 'ALL',
  zoneName = 'All-India',
  shiftStats = null,
  examShifts = null,
  multidimStats = null,
}) {
  const catUpper = String(category || 'UR').toUpperCase();
  const zoneUpper = String(zoneCode || 'ALL').toUpperCase();
  const useSqlV4 = Boolean(multidimStats && Number(multidimStats.exam_total || 0) > 0);
  const sTotal = Number((useSqlV4 && multidimStats.shift_total) || shiftStats?.total_in_shift || 0);
  const sRank = (useSqlV4 && multidimStats.shift_rank) ? Number(multidimStats.shift_rank) : (shiftStats?.overall_rank ? Number(shiftStats.overall_rank) : null);
  const sCatTotal = Number((useSqlV4 && multidimStats.shift_cat_total) ?? shiftStats?.category_total ?? 0);
  const sCatRank = (useSqlV4 && multidimStats.shift_cat_rank) ? Number(multidimStats.shift_cat_rank) : (shiftStats?.category_rank ? Number(shiftStats.category_rank) : null);
  const sZoneTotal = zoneUpper === 'ALL' ? sTotal : Number((useSqlV4 && multidimStats.shift_zone_total) ?? shiftStats?.zone_total ?? 0);
  const sZoneRank = zoneUpper === 'ALL' ? sRank : ((useSqlV4 && multidimStats.shift_zone_rank) ? Number(multidimStats.shift_zone_rank) : (shiftStats?.zone_rank ? Number(shiftStats.zone_rank) : null));
  const sCatZoneTotal = zoneUpper === 'ALL' ? sCatTotal : Number((useSqlV4 && multidimStats.shift_cat_zone_total) ?? shiftStats?.zone_cat_total ?? 0);
  const sCatZoneRank = zoneUpper === 'ALL' ? sCatRank : ((useSqlV4 && multidimStats.shift_cat_zone_rank) ? Number(multidimStats.shift_cat_zone_rank) : (shiftStats?.zone_cat_rank ? Number(shiftStats.zone_cat_rank) : null));

  const shiftsList = Array.isArray(examShifts?.shifts) ? examShifts.shifts : [];
  const examTotalFromShifts = shiftsList.reduce((sum, sh) => sum + Number(sh.candidates || 0), 0);
  const hasMultiShift = (shiftsList.length >= 2 && examTotalFromShifts > sTotal && sTotal > 0) || (useSqlV4 && Number(multidimStats.exam_total || 0) > sTotal);
  const examTotal = useSqlV4 ? Number(multidimStats.exam_total || sTotal) : Math.max(sTotal, examTotalFromShifts);

  const catShare = sTotal >= 5 && sCatTotal > 0 ? clampNum(sCatTotal / sTotal, 0.08, 0.62) : (DEFAULT_CAT_SHARES[catUpper] || 0.25);
  const zoneShare = zoneUpper === 'ALL' ? 1 : (sTotal >= 5 && sZoneTotal > 0 ? clampNum(sZoneTotal / sTotal, 0.04, 0.45) : 0.12);

  const examCatTotal = useSqlV4 ? Number(multidimStats.exam_cat_total || 0) : (hasMultiShift ? Math.max(sCatTotal, Math.round(examTotal * catShare)) : sCatTotal);
  const examZoneTotal = zoneUpper === 'ALL' ? examTotal : (useSqlV4 ? Number(multidimStats.exam_zone_total || 0) : (hasMultiShift ? Math.max(sZoneTotal, Math.round(examTotal * zoneShare)) : sZoneTotal));
  const examCatZoneTotal = zoneUpper === 'ALL' ? examCatTotal : (useSqlV4 ? Number(multidimStats.exam_cat_zone_total || 0) : (hasMultiShift ? Math.max(sCatZoneTotal, Math.round(examZoneTotal * catShare)) : sCatZoneTotal));

  let examRawRank = useSqlV4 ? (multidimStats.raw_overall_rank ?? sRank) : sRank;
  let examNormRank = useSqlV4 ? (multidimStats.norm_overall_rank ?? sRank) : sRank;
  let examRawCatRank = useSqlV4 ? (multidimStats.raw_cat_rank ?? sCatRank) : sCatRank;
  let examNormCatRank = useSqlV4 ? (multidimStats.norm_cat_rank ?? sCatRank) : sCatRank;
  let examRawZoneRank = useSqlV4 ? (multidimStats.raw_zone_rank ?? sZoneRank) : sZoneRank;
  let examNormZoneRank = useSqlV4 ? (multidimStats.norm_zone_rank ?? sZoneRank) : sZoneRank;
  let examRawCatZoneRank = useSqlV4 ? (multidimStats.raw_cat_zone_rank ?? sCatZoneRank) : sCatZoneRank;
  let examNormCatZoneRank = useSqlV4 ? (multidimStats.norm_cat_zone_rank ?? sCatZoneRank) : sCatZoneRank;

  if (!useSqlV4 && sTotal > 0 && sRank) {
    const safeMax = Math.max(1, Number(maxMarks || 100));
    const shiftMean = Number(shiftStats?.shift_avg ?? rawScore);
    const globalMean = Number(examShifts?.global_avg ?? shiftMean);
    const topRef = Math.max(Number(shiftStats?.shift_topper || 0), Number(examShifts?.global_top || 0), safeMax * 0.8);
    const spread = Math.max(safeMax * 0.08, (topRef - globalMean) * 0.55, 4);

    const pShift = clampNum((sTotal - sRank + 0.5) / sTotal, 0.008, 0.992);
    const zShift = invNormalCdf(pShift);
    const zRawExam = hasMultiShift ? zShift + (shiftMean - globalMean) / spread * 0.6 : zShift;
    const boostDelta = Number(normScore || rawScore) - Number(rawScore || 0);
    const zNormExam = zRawExam + Math.max(0, boostDelta) / spread;

    const rawSurv = 1 - normalCdf(zRawExam);
    const normSurv = 1 - normalCdf(zNormExam);

    if (hasMultiShift) {
      examRawRank = clampNum(Math.round(rawSurv * examTotal) + 1, Math.max(1, sRank), examTotal);
      examNormRank = clampNum(Math.round(normSurv * examTotal) + 1, 1, examRawRank);

      const catScaleRaw = clampNum((sCatRank && sCatTotal > 0 ? sCatRank / sCatTotal : rawSurv), 0.01, 1);
      const catScaleNorm = clampNum(rawSurv > 0 ? catScaleRaw * (normSurv / Math.max(0.005, rawSurv)) : normSurv, 0.005, catScaleRaw);
      examRawCatRank = examCatTotal > 0 ? clampNum(Math.round(catScaleRaw * examCatTotal), Math.max(1, sCatRank || 1), examCatTotal) : null;
      examNormCatRank = examCatTotal > 0 && examRawCatRank ? clampNum(Math.round(catScaleNorm * examCatTotal), 1, examRawCatRank) : null;

      if (zoneUpper !== 'ALL') {
        const zScaleRaw = clampNum((sZoneRank && sZoneTotal > 0 ? sZoneRank / sZoneTotal : rawSurv), 0.01, 1);
        const zScaleNorm = clampNum(rawSurv > 0 ? zScaleRaw * (normSurv / Math.max(0.005, rawSurv)) : normSurv, 0.005, zScaleRaw);
        examRawZoneRank = examZoneTotal > 0 ? clampNum(Math.round(zScaleRaw * examZoneTotal), Math.max(1, sZoneRank || 1), examZoneTotal) : null;
        examNormZoneRank = examZoneTotal > 0 && examRawZoneRank ? clampNum(Math.round(zScaleNorm * examZoneTotal), 1, examRawZoneRank) : null;

        const czScaleRaw = clampNum((sCatZoneRank && sCatZoneTotal > 0 ? sCatZoneRank / sCatZoneTotal : catScaleRaw), 0.01, 1);
        const czScaleNorm = clampNum(rawSurv > 0 ? czScaleRaw * (normSurv / Math.max(0.005, rawSurv)) : normSurv, 0.005, czScaleRaw);
        examRawCatZoneRank = examCatZoneTotal > 0 ? clampNum(Math.round(czScaleRaw * examCatZoneTotal), Math.max(1, sCatZoneRank || 1), examCatZoneTotal) : null;
        examNormCatZoneRank = examCatZoneTotal > 0 && examRawCatZoneRank ? clampNum(Math.round(czScaleNorm * examCatZoneTotal), 1, examRawCatZoneRank) : null;
      } else {
        examRawZoneRank = examRawRank;
        examNormZoneRank = examNormRank;
        examRawCatZoneRank = examRawCatRank;
        examNormCatZoneRank = examNormCatRank;
      }
    }
  }

  const mkRow = ({ key, label, iconType, accent, rank, outOf, scope, isExactLive, rawRefRank = null }) => {
    const safeOutOf = Number(outOf || 0);
    const valid = Boolean(rank && safeOutOf > 0);
    const safeRank = valid ? clampNum(Number(rank), 1, safeOutOf) : null;
    const pctVal = valid ? clampNum((safeRank / safeOutOf) * 100, 0.1, 100) : null;
    const topPctLabel = pctVal !== null ? (pctVal <= 1 ? 'Top 1%' : `Top ${pctVal.toFixed(1)}%`) : null;
    const safeRawRef = rawRefRank && safeOutOf > 0 ? clampNum(Number(rawRefRank), 1, safeOutOf) : null;
    const rankJump = valid && safeRawRef && safeRawRef > safeRank ? safeRawRef - safeRank : 0;
    return {
      key,
      label,
      iconType,
      accent,
      rank: safeRank,
      outOf: safeOutOf,
      topPctLabel,
      scope,
      isExactLive,
      rankJump,
    };
  };

  const zoneTitle = zoneUpper === 'ALL' ? 'All-India' : zoneName || zoneUpper;

  const rawCards = [
    mkRow({ key: 'overall', label: 'All India rank (comparison only)', iconType: 'trophy', accent: 'rose', rank: examRawRank, outOf: examTotal, scope: hasMultiShift ? 'exam' : 'shift', isExactLive: useSqlV4 || !hasMultiShift }),
    mkRow({ key: 'shift', label: 'Shift rank', iconType: 'clock', accent: 'sky', rank: sRank, outOf: sTotal, scope: 'shift', isExactLive: true }),
    mkRow({ key: 'category', label: `Category rank (${catUpper})`, iconType: 'tag', accent: 'amber', rank: examRawCatRank, outOf: examCatTotal, scope: hasMultiShift ? 'exam' : 'shift', isExactLive: useSqlV4 || !hasMultiShift }),
    ...(zoneUpper !== 'ALL' ? [mkRow({ key: 'zone', label: `Zone rank — ${zoneTitle} (selection-relevant)`, iconType: 'pin', accent: 'emerald', rank: examRawZoneRank, outOf: examZoneTotal, scope: hasMultiShift ? 'exam' : 'shift', isExactLive: useSqlV4 || !hasMultiShift })] : []),
    mkRow({ key: 'shift_category', label: 'Shift category rank', iconType: 'grid', accent: 'indigo', rank: sCatRank, outOf: sCatTotal, scope: 'shift', isExactLive: true }),
    ...(zoneUpper !== 'ALL' ? [
      mkRow({ key: 'shift_zone', label: 'Shift zone rank', iconType: 'grid', accent: 'teal', rank: sZoneRank, outOf: sZoneTotal, scope: 'shift', isExactLive: true }),
      mkRow({ key: 'shift_category_zone', label: 'Shift category zone rank', iconType: 'grid', accent: 'violet', rank: sCatZoneRank, outOf: sCatZoneTotal, scope: 'shift', isExactLive: true }),
      mkRow({ key: 'category_zone', label: 'Zone + category rank (selection-relevant)', iconType: 'grid', accent: 'cyan', rank: examRawCatZoneRank, outOf: examCatZoneTotal, scope: hasMultiShift ? 'exam' : 'shift', isExactLive: useSqlV4 || !hasMultiShift }),
    ] : []),
  ].filter((c) => c.rank !== null && c.outOf > 0);

  const normCards = [
    mkRow({ key: 'overall', label: 'All India rank (comparison only)', iconType: 'trophy', accent: 'rose', rank: examNormRank, outOf: examTotal, scope: hasMultiShift ? 'exam' : 'shift', isExactLive: useSqlV4, rawRefRank: examRawRank }),
    mkRow({ key: 'shift', label: 'Shift rank', iconType: 'clock', accent: 'sky', rank: sRank, outOf: sTotal, scope: 'shift', isExactLive: true }),
    mkRow({ key: 'category', label: `Category rank (${catUpper})`, iconType: 'tag', accent: 'amber', rank: examNormCatRank, outOf: examCatTotal, scope: hasMultiShift ? 'exam' : 'shift', isExactLive: useSqlV4, rawRefRank: examRawCatRank }),
    ...(zoneUpper !== 'ALL' ? [mkRow({ key: 'zone', label: `Zone rank — ${zoneTitle} (selection-relevant)`, iconType: 'pin', accent: 'emerald', rank: examNormZoneRank, outOf: examZoneTotal, scope: hasMultiShift ? 'exam' : 'shift', isExactLive: useSqlV4, rawRefRank: examRawZoneRank })] : []),
    mkRow({ key: 'shift_category', label: 'Shift category rank', iconType: 'grid', accent: 'indigo', rank: sCatRank, outOf: sCatTotal, scope: 'shift', isExactLive: true }),
    ...(zoneUpper !== 'ALL' ? [
      mkRow({ key: 'shift_zone', label: 'Shift zone rank', iconType: 'grid', accent: 'teal', rank: sZoneRank, outOf: sZoneTotal, scope: 'shift', isExactLive: true }),
      mkRow({ key: 'shift_category_zone', label: 'Shift category zone rank', iconType: 'grid', accent: 'violet', rank: sCatZoneRank, outOf: sCatZoneTotal, scope: 'shift', isExactLive: true }),
      mkRow({ key: 'category_zone', label: 'Zone + category rank (selection-relevant)', iconType: 'grid', accent: 'cyan', rank: examNormCatZoneRank, outOf: examCatZoneTotal, scope: hasMultiShift ? 'exam' : 'shift', isExactLive: useSqlV4, rawRefRank: examRawCatZoneRank }),
    ] : []),
  ].filter((c) => c.rank !== null && c.outOf > 0);

  return {
    rawCards,
    normCards,
    hasMultiShift,
    isSqlV4: useSqlV4,
    shiftCount: shiftsList.length,
    examTotal,
    shiftTotal: sTotal,
  };
}

function computeLocalShiftStats(entries = [], rawScore = 0, category = 'UR', zoneCode = 'ALL', maxMarks = 100) {
  if (!entries.length) {
    return {
      total_in_shift: 0,
      shift_avg: null,
      shift_topper: null,
      overall_rank: null,
      percentile: null,
      category,
      category_total: 0,
      category_rank: null,
      zone_code: zoneCode,
      zone_total: 0,
      zone_rank: null,
      zone_cat_total: 0,
      zone_cat_rank: null,
      distribution: buildFallbackDistribution(rawScore, maxMarks, null).counts,
    };
  }
  const scores = entries.map((e) => Number(e.s || 0));
  const total = scores.length;
  const avg = Number((scores.reduce((a, b) => a + b, 0) / total).toFixed(2));
  const topper = Number(Math.max(...scores).toFixed(2));
  const higher = scores.filter((s) => s > rawScore).length;
  const rank = higher + 1;
  const pct = Number(Math.max(1, Math.min(100, ((total - higher) / total) * 100)).toFixed(1));

  const catScores = entries
    .filter((e) => String(e.c || 'UR').toUpperCase() === String(category || 'UR').toUpperCase())
    .map((e) => Number(e.s || 0));
  const catTotal = catScores.length;
  const catHigher = catScores.filter((s) => s > rawScore).length;

  const zoneUpper = String(zoneCode || 'ALL').toUpperCase();
  const zoneScores =
    zoneUpper === 'ALL'
      ? scores
      : entries
          .filter((e) => String(e.z || 'ALL').toUpperCase() === zoneUpper)
          .map((e) => Number(e.s || 0));
  const zoneTotal = zoneScores.length;
  const zoneHigher = zoneScores.filter((s) => s > rawScore).length;

  const zoneCatScores =
    zoneUpper === 'ALL'
      ? catScores
      : entries
          .filter(
            (e) =>
              String(e.z || 'ALL').toUpperCase() === zoneUpper &&
              String(e.c || 'UR').toUpperCase() === String(category || 'UR').toUpperCase()
          )
          .map((e) => Number(e.s || 0));
  const zoneCatTotal = zoneCatScores.length;
  const zoneCatHigher = zoneCatScores.filter((s) => s > rawScore).length;

  const dist = computeDistributionBands(entries, rawScore, maxMarks);

  return {
    total_in_shift: total,
    shift_avg: avg,
    shift_topper: topper,
    overall_rank: rank,
    percentile: pct,
    category,
    category_total: catTotal,
    category_rank: catTotal > 0 ? catHigher + 1 : null,
    zone_code: zoneUpper,
    zone_total: zoneTotal,
    zone_rank: zoneTotal > 0 ? zoneHigher + 1 : null,
    zone_cat_total: zoneCatTotal,
    zone_cat_rank: zoneCatTotal > 0 ? zoneCatHigher + 1 : null,
    distribution: dist.counts,
  };
}

/**
 * Computes Zone Cutoff Verdict + Difficulty-Adjusted Normalization + Crowdsourced Shift/Zone Rank + Distribution.
 */
export async function fetchShiftRankAndPrediction({
  shiftKey,
  examTitle,
  examPreset = 'ntpc-grad-2025',
  category = 'UR',
  reservation = 'none',
  zoneCode = 'ALL',
  postId = 'all',
  rawScore = 0,
  maxMarks = 100,
  accuracy = 0,
  isSampleDemo = false,
  difficultyId = 'auto',
  questionStatsResult = null,
  shiftLabel = '',
  // ALP CBT-2: merit pool takes Part A marks only, and only from students
  // who cleared Part B qualifying (35%) — Part B score goes to its own
  // aggregate pool, never into merit.
  poolEligible = true,
  qualifyingSummary = null,
}) {
  // Toughest Questions crowd data: anonymised per-question
  // correct/wrong/skipped counts (no name/roll/link). Fire-and-forget;
  // server counts each device once per shift.
  if (questionStatsResult && !isSampleDemo && shiftKey) {
    import('./toughestQuestions.js')
      .then((m) => m.submitAnswerKeyQuestionStats({
        result: questionStatsResult,
        examPreset,
        shiftKey,
        shiftLabel: shiftLabel || examTitle || '',
      }))
      .catch(() => {});
  }
  const testDesc = getPresetMeta(examPreset, maxMarks);
  // RRB cutoff/merit is decided zone-wise. Without one specific zone there
  // is NO personal cutoff threshold — never substitute an All-India average.
  const hasZoneCutoff = Boolean(zoneCode && zoneCode !== 'ALL' && RRB_ZONES.some((z) => z.code === zoneCode));
  const cutoffBenchmark = getCutoffBenchmark(testDesc, hasZoneCutoff ? zoneCode : 'ALL', postId);
  const resMeta = HORIZONTAL_RESERVATIONS.find((r) => r.id === reservation) || HORIZONTAL_RESERVATIONS[0];
  const baseThreshold = cutoffBenchmark.cutoffs[category] ?? cutoffBenchmark.cutoffs.UR;
  const threshold = hasZoneCutoff ? Number(
    Math.max(testDesc.maxMarks * 0.25, baseThreshold + testDesc.maxMarks * resMeta.offsetRatio).toFixed(2)
  ) : null;
  const normEst = estimateNormalizedScore(rawScore, testDesc.maxMarks, difficultyId);
  const rawCutoffEval = hasZoneCutoff ? evaluateCutoffStatus(rawScore, threshold, testDesc.maxMarks) : null;
  const normCutoffEval = hasZoneCutoff ? evaluateCutoffStatus(normEst.normalizedScore, threshold, testDesc.maxMarks) : null;

  const allZoneBenchmarks = RRB_ZONES.filter((z) => z.code !== 'ALL').map((z) => {
    const zb = getCutoffBenchmark(testDesc, z.code, postId);
    const zThreshBase = zb.cutoffs[category] ?? zb.cutoffs.UR;
    const zThresh = Number(
      Math.max(testDesc.maxMarks * 0.25, zThreshBase + testDesc.maxMarks * resMeta.offsetRatio).toFixed(2)
    );
    const ev = evaluateCutoffStatus(normEst.normalizedScore, zThresh, testDesc.maxMarks);
    return {
      code: z.code,
      name: z.name,
      competition: z.competition,
      cutoff: zThresh,
      delta: ev.delta,
      status: ev.status,
    };
  });

  const deviceHash = getOrCreateAnonDeviceHash();
  // Part B fail (ALP CBT-2): read rank for reference, do not enter merit pool.
  const readOnlyPool = isSampleDemo || !poolEligible;
  let shiftStats = null;
  let multidimStats = null;
  let sourceMode = 'local_verified';

  if (!rpcUnavailable && shiftKey) {
    try {
      const supabase = await getSupabaseClient();
      if (qualifyingSummary && !isSampleDemo) {
        // Part B qualifying aggregate — separate preset/shift key, never merit.
        supabase.rpc('submit_answer_key_rank', {
          p_shift_key: `${shiftKey}:partb-qualifying`,
          p_exam_title: `${examTitle || testDesc.label} — Part B Qualifying`,
          p_exam_preset: 'alp-cbt2-partb-qualifying',
          p_category: category,
          p_zone_code: zoneCode,
          p_raw_score: Number(qualifyingSummary.qualifyingScore || 0),
          p_max_marks: Number(qualifyingSummary.qualifyingMaxMarks || 75),
          p_accuracy: 0,
          p_device_hash: deviceHash,
        }).then(() => {}, () => {});
      }
      if (!readOnlyPool && !v4MultiUnavailable) {
        const { data: v4Data, error: v4Err } = await supabase.rpc('submit_answer_key_rank_v2', {
          p_shift_key: shiftKey,
          p_exam_title: examTitle || testDesc.label,
          p_exam_preset: testDesc.id,
          p_category: category,
          p_zone_code: zoneCode,
          p_raw_score: Number(rawScore),
          p_norm_score: Number(normEst.normalizedScore),
          p_max_marks: testDesc.maxMarks,
          p_accuracy: Number(accuracy || 0),
          p_reservation: reservation || 'none',
          p_device_hash: deviceHash,
        });
        if (v4Err) {
          if (isMissingRpcError(v4Err)) v4MultiUnavailable = true;
        } else if (v4Data && typeof v4Data === 'object') {
          multidimStats = v4Data;
          sourceMode = 'live_supabase_v4';
        }
      }

      if (!multidimStats) {
        const rpcName = readOnlyPool ? 'get_answer_key_shift_stats' : 'submit_answer_key_rank';
        const rpcPayload = readOnlyPool
          ? {
              p_shift_key: shiftKey,
              p_raw_score: Number(rawScore),
              p_category: category,
            }
          : {
              p_shift_key: shiftKey,
              p_exam_title: examTitle || testDesc.label,
              p_exam_preset: testDesc.id,
              p_category: category,
              p_zone_code: zoneCode,
              p_raw_score: Number(rawScore),
              p_max_marks: testDesc.maxMarks,
              p_accuracy: Number(accuracy || 0),
              p_device_hash: deviceHash,
            };

        const { data, error } = await supabase.rpc(rpcName, rpcPayload);
        if (error) {
          if (isMissingRpcError(error)) rpcUnavailable = true;
        } else if (data && typeof data === 'object') {
          shiftStats = data;
          sourceMode = 'live_supabase';
        }
      }

      if ((multidimStats || shiftStats) && !v3StatsUnavailable) {
        const { data: v2Data, error: v2Err } = await supabase.rpc('get_answer_key_shift_stats_v2', {
          p_shift_key: shiftKey,
          p_raw_score: Number(rawScore),
          p_category: category,
          p_zone_code: zoneCode,
          p_max_marks: testDesc.maxMarks,
        });
        if (v2Err) {
          if (isMissingRpcError(v2Err)) v3StatsUnavailable = true;
        } else if (v2Data && typeof v2Data === 'object') {
          shiftStats = { ...(shiftStats || {}), ...v2Data };
        }
      }

      if (readOnlyPool && !v4MultiUnavailable && !multidimStats) {
        const { data: v4Read, error: v4ReadErr } = await supabase.rpc('get_answer_key_multidim_ranks', {
          p_shift_key: shiftKey,
          p_exam_preset: testDesc.id,
          p_raw_score: Number(rawScore),
          p_norm_score: Number(normEst.normalizedScore),
          p_category: category,
          p_zone_code: zoneCode,
        });
        if (v4ReadErr) {
          if (isMissingRpcError(v4ReadErr)) v4MultiUnavailable = true;
        } else if (v4Read && typeof v4Read === 'object') {
          multidimStats = v4Read;
          sourceMode = 'live_supabase_v4';
        }
      }
    } catch {
      rpcUnavailable = true;
    }
  }

  if (!shiftStats) {
    const entries = readOnlyPool
      ? readLocalShiftScores(shiftKey)
      : writeLocalShiftScore(shiftKey, deviceHash, rawScore, category, zoneCode);
    shiftStats = computeLocalShiftStats(entries, rawScore, category, zoneCode, testDesc.maxMarks);
  }

  const distRaw = Array.isArray(shiftStats.distribution) ? shiftStats.distribution : null;
  const hasRealDist = distRaw && distRaw.reduce((a, b) => a + Number(b || 0), 0) >= 5;
  const fallbackDist = buildFallbackDistribution(rawScore, testDesc.maxMarks, shiftStats.percentile);
  const distribution = {
    counts: hasRealDist ? distRaw.map((n) => Number(n || 0)) : fallbackDist.counts,
    userBand: fallbackDist.userBand,
    isEstimated: !hasRealDist,
  };

  return {
    sourceMode,
    shiftStats,
    multidimStats,
    distribution,
    cutoffBenchmark,
    hasZoneCutoff,
    threshold,
    rawCutoffEval,
    normCutoffEval,
    normEst,
    testDesc,
    allZoneBenchmarks,
  };
}

export async function fetchExamShiftsComparison(examPreset = 'ntpc-grad-2025') {
  if (v3ShiftsUnavailable) {
    return { source: 'baseline', global_avg: null, global_top: null, shifts: [] };
  }
  try {
    const supabase = await getSupabaseClient();
    const { data, error } = await supabase.rpc('get_exam_shifts_comparison', {
      p_exam_preset: examPreset,
    });
    if (error) {
      if (isMissingRpcError(error)) v3ShiftsUnavailable = true;
    } else if (data && typeof data === 'object') {
      return {
        source: 'live_supabase',
        global_avg: data.global_avg ?? null,
        global_top: data.global_top ?? null,
        shifts: Array.isArray(data.shifts) ? data.shifts : [],
      };
    }
  } catch {
    v3ShiftsUnavailable = true;
  }
  return { source: 'baseline', global_avg: null, global_top: null, shifts: [] };
}

export function getLocalUserFlaggedQids(shiftKey) {
  if (typeof window === 'undefined' || !shiftKey) return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_OBJ_FLAGS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return Array.isArray(parsed[shiftKey]) ? parsed[shiftKey] : [];
  } catch {
    return [];
  }
}

export async function fetchShiftObjectionCounts(shiftKey) {
  const userFlagged = getLocalUserFlaggedQids(shiftKey);
  const counts = {};
  userFlagged.forEach((qid) => {
    counts[qid] = Math.max(1, counts[qid] || 0);
  });
  if (v3ObjUnavailable || !shiftKey) {
    return { counts, userFlagged, isLive: false };
  }
  try {
    const supabase = await getSupabaseClient();
    const { data, error } = await supabase.rpc('get_shift_objection_counts', {
      p_shift_key: shiftKey,
    });
    if (error) {
      if (isMissingRpcError(error)) v3ObjUnavailable = true;
    } else if (data && typeof data === 'object') {
      return { counts: { ...counts, ...data }, userFlagged, isLive: true };
    }
  } catch {
    v3ObjUnavailable = true;
  }
  return { counts, userFlagged, isLive: false };
}

export async function toggleQuestionObjectionFlag({ shiftKey, questionId, examPreset = 'ntpc-grad-2025' }) {
  if (!shiftKey || !questionId) return null;
  const qidStr = String(questionId);
  let active = true;
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(LOCAL_OBJ_FLAGS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      const curr = Array.isArray(parsed[shiftKey]) ? parsed[shiftKey] : [];
      if (curr.includes(qidStr)) {
        active = false;
        parsed[shiftKey] = curr.filter((x) => x !== qidStr);
      } else {
        active = true;
        parsed[shiftKey] = [qidStr, ...curr].slice(0, 60);
      }
      window.localStorage.setItem(LOCAL_OBJ_FLAGS_KEY, JSON.stringify(parsed));
    } catch {
      // Ignore storage failures
    }
  }

  const deviceHash = getOrCreateAnonDeviceHash();
  if (!v3ObjUnavailable) {
    try {
      const supabase = await getSupabaseClient();
      const { data, error } = await supabase.rpc('flag_answer_key_objection', {
        p_shift_key: shiftKey,
        p_question_id: qidStr,
        p_exam_preset: examPreset,
        p_device_hash: deviceHash,
        p_active: active,
      });
      if (error) {
        if (isMissingRpcError(error)) v3ObjUnavailable = true;
      } else if (data && typeof data === 'object') {
        return { counts: data, userFlagged: getLocalUserFlaggedQids(shiftKey), active, isLive: true };
      }
    } catch {
      v3ObjUnavailable = true;
    }
  }
  const userFlagged = getLocalUserFlaggedQids(shiftKey);
  const counts = {};
  userFlagged.forEach((id) => {
    counts[id] = 1;
  });
  return { counts, userFlagged, active, isLive: false };
}
