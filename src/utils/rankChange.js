import { loadPreviousChecks, updatePreviousCheck } from './previousChecks';

export function appendRankSnapshot(check, { rank, rankTotal, normalised } = {}, now = Date.now()) {
  const history = Array.isArray(check?.history) ? check.history : [];
  if (!rank) return history;
  const last = history[history.length - 1];
  if (last && last.rank === rank && last.rankTotal === rankTotal) return history;
  return [...history, { ts: now, rank, rankTotal: rankTotal ?? null, normalised: normalised ?? null }].slice(-30);
}

/**
 * Rank-change khabar (in-app only — no push notification is sent or
 * promised). Previous checks already store rank snapshots on this device.
 * On checker/homepage revisit we quietly re-read the current rank for
 * saved checks (read-only RPC, throttled per check) and surface a banner
 * when the rank moved because more students checked.
 *
 * Privacy: the probe sends only shift key + score + category + zone —
 * the same anonymous fields the checker already submits. Names and
 * answer-key links never leave this device.
 */

export const RANK_PROBE_THROTTLE_MS = 6 * 60 * 60 * 1000; // 6 hours
const MAX_PROBES_PER_VISIT = 5;

export function rankChangeFromSnapshots(history = []) {
  const pts = (Array.isArray(history) ? history : []).filter((s) => s && s.rank);
  if (pts.length < 2) return null;
  const prev = pts[pts.length - 2];
  const last = pts[pts.length - 1];
  if (prev.rank === last.rank && prev.rankTotal === last.rankTotal) return null;
  return {
    from: prev.rank,
    to: last.rank,
    delta: prev.rank - last.rank, // positive = rank improved (moved up)
    fromTotal: prev.rankTotal ?? null,
    toTotal: last.rankTotal ?? null,
    newStudents: prev.rankTotal != null && last.rankTotal != null
      ? Math.max(0, last.rankTotal - prev.rankTotal)
      : null,
    at: last.ts || null,
  };
}

export function describeRankChange(change) {
  if (!change) return '';
  const dir = change.delta > 0 ? `up ${change.delta}` : change.delta < 0 ? `down ${Math.abs(change.delta)}` : 'same position';
  const pool = change.newStudents != null && change.newStudents > 0
    ? ` — ${change.newStudents.toLocaleString('en-IN')} new student${change.newStudents === 1 ? '' : 's'} checked`
    : '';
  return `Rank changed: #${change.from} to #${change.to} (${dir}) since the last check${pool}`;
}

/**
 * Probe saved checks for rank movement. Returns [{ check, change }] for
 * checks whose rank moved. Updates the saved snapshot + history so the
 * banner and rank-history graph stay in sync. Throttled: each check is
 * probed at most once per RANK_PROBE_THROTTLE_MS unless force=true.
 */
export async function probeSavedCheckRankChanges({ force = false } = {}) {
  const checks = loadPreviousChecks();
  const now = Date.now();
  const candidates = checks
    .filter((c) => c.shiftKey && c.score != null && c.rank)
    .filter((c) => force || !c.lastRankProbeAt || now - c.lastRankProbeAt >= RANK_PROBE_THROTTLE_MS)
    .slice(0, MAX_PROBES_PER_VISIT);
  if (!candidates.length) return [];

  const { supabase } = await import('../lib/supabaseClient');
  const moved = [];
  for (const check of candidates) {
    try {
      const { data, error } = await supabase.rpc('get_answer_key_shift_stats_v2', {
        p_shift_key: check.shiftKey,
        p_raw_score: Number(check.score),
        p_category: check.category || 'UR',
        p_zone_code: check.zoneCode || 'ALL',
        p_max_marks: Number(check.maxMarks || 100),
      });
      if (error || !data || typeof data !== 'object') continue;
      const rank = data.overall_rank ?? null;
      const rankTotal = data.total_in_shift ?? null;
      if (!rank) {
        updatePreviousCheck(check.id, { lastRankProbeAt: now });
        continue;
      }
      const history = appendRankSnapshot(check, { rank, rankTotal, normalised: check.normalised ?? null }, now);
      const updated = updatePreviousCheck(check.id, {
        rank, rankTotal, history, lastRankProbeAt: now,
      }).find((x) => x.id === check.id) || { ...check, rank, rankTotal, history };
      const change = rankChangeFromSnapshots(history);
      // Only announce movement that this probe actually discovered.
      if (change && (check.rank !== rank || check.rankTotal !== rankTotal)) {
        moved.push({ check: updated, change });
      }
    } catch {
      // Offline / RPC unavailable: stay silent, banner simply won't show.
    }
  }
  return moved;
}
