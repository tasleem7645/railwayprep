import { supabase } from '../lib/supabaseClient';
import {
  getCutoffBenchmark,
  estimateNormalizedScore,
  evaluateCutoffStatus,
  RRB_ZONES,
} from './cutoffCalculator';

const DEVICE_HASH_KEY = 'railwayprep_ak_device_v1';
const LOCAL_SHIFT_CACHE_KEY = 'railwayprep_ak_local_shifts_v1';
const LOCAL_OBJ_FLAGS_KEY = 'railwayprep_ak_user_obj_flags_v1';

const SB_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) ||
  'https://xzzupkexiztaustarwff.supabase.co';
const SB_ANON =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY) ||
  'sb_publishable_ZfuiNOVgwfPbafSTWO5yhg_mxuKZAdU';

export const HORIZONTAL_RESERVATIONS = [
  { id: 'none', label: 'None (Standard)', offsetRatio: 0 },
  { id: 'ex_sm', label: 'Ex-Servicemen (Ex-SM)', offsetRatio: -0.14 },
  { id: 'oh', label: 'PwBD - OH (Orthopaedic)', offsetRatio: -0.10 },
  { id: 'hh', label: 'PwBD - HH (Hearing)', offsetRatio: -0.15 },
  { id: 'vh', label: 'PwBD - VH (Visual)', offsetRatio: -0.12 },
];

export const RANK_EXAM_PRESETS = [
  { id: 'ntpc-grad-2025', label: 'RRB NTPC Graduate CBT-1 (CEN 05/2024 & 06/2025)', examYear: 'ntpc-grad-2025', stage: 'CBT-1', exam: 'RRB NTPC Graduate', maxMarks: 100 },
  { id: 'ntpc-ug-2025', label: 'RRB NTPC UG 12th Level CBT-1 (CEN 06/2024)', examYear: 'ntpc-ug-2025', stage: 'CBT-1', exam: 'RRB NTPC UG', maxMarks: 100 },
  { id: 'groupd-2025', label: 'RRB Group D Level-1 (CEN 09/2025)', examYear: 'groupd-2025', stage: 'CBT', exam: 'RRB Group D', maxMarks: 100 },
  { id: 'tech3-2024', label: 'RRB Technician Grade-III (CEN 02/2024)', examYear: 'tech3-2024', stage: 'CBT', exam: 'RRB Technician Grade III', maxMarks: 100 },
  { id: 'alp-cbt1', label: 'RRB ALP CBT-1 (CEN 01/2024 & 2026)', examYear: 'alp-2026', stage: 'CBT-1', exam: 'RRB ALP', maxMarks: 75 },
  { id: 'cbt2', label: 'RRB ALP CBT-2 Part A (Merit 100 Marks)', examYear: 'cbt2', stage: 'CBT-2', exam: 'RRB ALP CBT-2 Part A', maxMarks: 100 },
];

let rpcUnavailable = false;
let v3CapsPromise = null;

/**
 * Inspects PostgREST OpenAPI paths once per session (HTTP 200 OK) so optional v3 RPCs
 * are only called after SQL migration runs — guaranteeing 0 console 404 errors.
 */
async function getDeployedV3Capabilities() {
  if (typeof window === 'undefined') {
    return { statsV2: false, shiftsCmp: false, objFlags: false };
  }
  if (!v3CapsPromise) {
    v3CapsPromise = fetch(`${SB_URL}/rest/v1/?apikey=${encodeURIComponent(SB_ANON)}`, {
      method: 'GET',
      headers: {
        apikey: SB_ANON,
        Accept: 'application/openapi+json',
      },
      signal: AbortSignal.timeout(5000),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((doc) => {
        const paths = doc?.paths || {};
        return {
          statsV2: Boolean(paths['/rpc/get_answer_key_shift_stats_v2']),
          shiftsCmp: Boolean(paths['/rpc/get_exam_shifts_comparison']),
          objFlags: Boolean(
            paths['/rpc/get_shift_objection_counts'] && paths['/rpc/flag_answer_key_objection']
          ),
        };
      })
      .catch(() => ({ statsV2: false, shiftsCmp: false, objFlags: false }));
  }
  return v3CapsPromise;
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
  origin = 'https://railwayprep.com',
}) {
  const base = `${String(origin).replace(/\/$/, '')}/tools/rrb-answer-key-calculator`;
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
  if (!exam && !shift && friendScore === null) return null;
  return { exam, shift, label, friendScore, friendAcc };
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
  rawScore = 0,
  maxMarks = 100,
  accuracy = 0,
  isSampleDemo = false,
  difficultyId = 'moderate',
}) {
  const testDesc = getPresetMeta(examPreset, maxMarks);
  const cutoffBenchmark = getCutoffBenchmark(testDesc, zoneCode);
  const resMeta = HORIZONTAL_RESERVATIONS.find((r) => r.id === reservation) || HORIZONTAL_RESERVATIONS[0];
  const baseThreshold = cutoffBenchmark.cutoffs[category] ?? cutoffBenchmark.cutoffs.UR;
  const threshold = Number(
    Math.max(testDesc.maxMarks * 0.25, baseThreshold + testDesc.maxMarks * resMeta.offsetRatio).toFixed(2)
  );
  const normEst = estimateNormalizedScore(rawScore, testDesc.maxMarks, difficultyId);
  const rawCutoffEval = evaluateCutoffStatus(rawScore, threshold, testDesc.maxMarks);
  const normCutoffEval = evaluateCutoffStatus(normEst.normalizedScore, threshold, testDesc.maxMarks);

  const allZoneBenchmarks = RRB_ZONES.filter((z) => z.code !== 'ALL').map((z) => {
    const zb = getCutoffBenchmark(testDesc, z.code);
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
  let shiftStats = null;
  let sourceMode = 'local_verified';
  const caps = await getDeployedV3Capabilities();

  if (!rpcUnavailable && shiftKey) {
    try {
      const rpcName = isSampleDemo ? 'get_answer_key_shift_stats' : 'submit_answer_key_rank';
      const rpcPayload = isSampleDemo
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
        const msg = `${error.code || ''} ${error.message || ''}`.toLowerCase();
        if (msg.includes('pgrst202') || msg.includes('does not exist') || msg.includes('42883') || error.status === 404) {
          rpcUnavailable = true;
        }
      } else if (data && typeof data === 'object') {
        shiftStats = data;
        sourceMode = 'live_supabase';
        // Upgrade with v2 Zone-Wise Rank & Distribution Histogram if v3 SQL migration is deployed
        if (caps.statsV2) {
          const { data: v2Data } = await supabase.rpc('get_answer_key_shift_stats_v2', {
            p_shift_key: shiftKey,
            p_raw_score: Number(rawScore),
            p_category: category,
            p_zone_code: zoneCode,
            p_max_marks: testDesc.maxMarks,
          });
          if (v2Data && typeof v2Data === 'object') {
            shiftStats = { ...shiftStats, ...v2Data };
          }
        }
      }
    } catch {
      rpcUnavailable = true;
    }
  }

  if (!shiftStats) {
    const entries = isSampleDemo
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
    distribution,
    cutoffBenchmark,
    threshold,
    rawCutoffEval,
    normCutoffEval,
    normEst,
    testDesc,
    allZoneBenchmarks,
  };
}

export async function fetchExamShiftsComparison(examPreset = 'ntpc-grad-2025') {
  const caps = await getDeployedV3Capabilities();
  if (!caps.shiftsCmp) {
    return { source: 'baseline', global_avg: null, global_top: null, shifts: [] };
  }
  try {
    const { data, error } = await supabase.rpc('get_exam_shifts_comparison', {
      p_exam_preset: examPreset,
    });
    if (!error && data && typeof data === 'object') {
      return {
        source: 'live_supabase',
        global_avg: data.global_avg ?? null,
        global_top: data.global_top ?? null,
        shifts: Array.isArray(data.shifts) ? data.shifts : [],
      };
    }
  } catch {
    // Graceful baseline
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
  const caps = await getDeployedV3Capabilities();
  if (!caps.objFlags || !shiftKey) {
    return { counts, userFlagged, isLive: false };
  }
  try {
    const { data, error } = await supabase.rpc('get_shift_objection_counts', {
      p_shift_key: shiftKey,
    });
    if (!error && data && typeof data === 'object') {
      return { counts: { ...counts, ...data }, userFlagged, isLive: true };
    }
  } catch {
    // Fallback cleanly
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

  const caps = await getDeployedV3Capabilities();
  const deviceHash = getOrCreateAnonDeviceHash();
  if (caps.objFlags) {
    try {
      const { data, error } = await supabase.rpc('flag_answer_key_objection', {
        p_shift_key: shiftKey,
        p_question_id: qidStr,
        p_exam_preset: examPreset,
        p_device_hash: deviceHash,
        p_active: active,
      });
      if (!error && data && typeof data === 'object') {
        return { counts: data, userFlagged: getLocalUserFlaggedQids(shiftKey), active, isLive: true };
      }
    } catch {
      // Ignore network fallback
    }
  }
  const userFlagged = getLocalUserFlaggedQids(shiftKey);
  const counts = {};
  userFlagged.forEach((id) => {
    counts[id] = 1;
  });
  return { counts, userFlagged, active, isLive: false };
}
