import React, { useMemo } from 'react';
import { TrendingUp } from 'lucide-react';

/**
 * RankHistoryGraph — one student's live rank over time, as more students
 * check their answer keys and the rank pool grows.
 *
 * Props:
 *   snapshots?: Array<{ ts, rank, rankTotal, normalised? }>  (preferred)
 *   check?:     a previousChecks entry; uses check.history if present
 *   title?:     string (default "Your rank over time")
 *
 * INTEGRATION NOTE — snapshot history does not exist yet and must be stored:
 * previousChecks entries currently keep only the latest rank/normalised
 * (overwritten on every recheck in AnswerKeyCheckerPanel's update effect).
 * To feed this graph, append a snapshot there whenever rank/rankTotal
 * changes, e.g.:
 *   updatePreviousCheck(cur.id, { normalised, rank, rankTotal, category,
 *     zoneCode, history: appendRankSnapshot(existing, { rank, rankTotal, normalised }) })
 * savePreviousCheck already preserves unknown fields across rechecks
 * ({...existing, ...entry}), so `history` survives. Cap is 30 snapshots;
 * dedupe on identical rank+rankTotal keeps localStorage tiny.
 * Honest empty state is shown until at least 2 snapshots exist.
 */

export function appendRankSnapshot(check, { rank, rankTotal, normalised } = {}, now = Date.now()) {
  const history = Array.isArray(check?.history) ? check.history : [];
  if (!rank) return history;
  const last = history[history.length - 1];
  if (last && last.rank === rank && last.rankTotal === rankTotal) return history;
  return [...history, { ts: now, rank, rankTotal: rankTotal ?? null, normalised: normalised ?? null }].slice(-30);
}

const dateLabel = (ts) => {
  try { return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }); } catch { return ''; }
};

export default function RankHistoryGraph({ snapshots, check, title = 'Your rank over time' }) {
  const points = useMemo(() => {
    const raw = snapshots || check?.history || [];
    return raw.filter((s) => s && s.rank).sort((a, b) => (a.ts || 0) - (b.ts || 0));
  }, [snapshots, check]);

  const W = 340, H = 150, PAD = { l: 34, r: 14, t: 16, b: 26 };
  const ranks = points.map((p) => p.rank);
  const minR = Math.min(...ranks, 1);
  const maxR = Math.max(...ranks, minR + 1);
  const x = (i) => PAD.l + (points.length < 2 ? 0 : (i / (points.length - 1)) * (W - PAD.l - PAD.r));
  // Rank 1 at the top: better rank = higher on the graph.
  const y = (r) => PAD.t + ((r - minR) / (maxR - minR || 1)) * (H - PAD.t - PAD.b);
  const line = points.map((p, i) => `${x(i)},${y(p.rank)}`).join(' ');
  const first = points[0];
  const last = points[points.length - 1];
  const delta = points.length >= 2 ? first.rank - last.rank : 0;

  return (
    <section aria-label={title} className="rounded-2xl bg-white border border-[#DFE3E8] p-4 space-y-2">
      <h3 className="text-sm font-black text-[#102A43] inline-flex items-center gap-1.5">
        <TrendingUp className="w-4 h-4 text-[#1D6FB8]" /> {title}
      </h3>

      {points.length < 2 ? (
        <p className="text-xs text-[#5B6570] leading-relaxed py-1">
          Your rank history will appear here after you check again later. As more students check their
          answer keys, your live rank moves — checking again records a new point on this graph.
          {points.length === 1 && last?.rank ? ` Current rank: #${last.rank}${last.rankTotal ? ` of ${last.rankTotal} checked` : ''}.` : ''}
        </p>
      ) : (
        <>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img"
            aria-label={`Rank moved from #${first.rank} to #${last.rank} across ${points.length} checks`}>
            <text x={4} y={y(minR) + 4} fontSize="10" fontWeight="700" fill="#5B6570">#{minR}</text>
            <text x={4} y={y(maxR) + 4} fontSize="10" fontWeight="700" fill="#5B6570">#{maxR}</text>
            <polyline points={line} fill="none" stroke="#1D6FB8" strokeWidth="2.5"
              strokeLinejoin="round" strokeLinecap="round" />
            {points.map((p, i) => (
              <g key={`${p.ts}-${i}`}>
                <circle cx={x(i)} cy={y(p.rank)} r={i === points.length - 1 ? 5 : 3.5}
                  fill={i === points.length - 1 ? '#C24E0A' : '#1D6FB8'} stroke="#fff" strokeWidth="1.5" />
                {(i === 0 || i === points.length - 1) && (
                  <>
                    <text x={x(i)} y={y(p.rank) - 10} textAnchor="middle" fontSize="11" fontWeight="900" fill="#102A43">
                      #{p.rank}
                    </text>
                    <text x={x(i)} y={H - 6} textAnchor="middle" fontSize="10" fontWeight="700" fill="#5B6570">
                      {dateLabel(p.ts)}
                    </text>
                  </>
                )}
              </g>
            ))}
          </svg>
          <p className="text-[11px] text-[#5B6570] leading-relaxed">
            {delta > 0
              ? `Improved by ${delta} place${delta === 1 ? '' : 's'} since your first check`
              : delta < 0
                ? `Moved down ${Math.abs(delta)} place${delta === -1 ? '' : 's'} as more students checked`
                : 'Rank unchanged since your first check'}
            {last.rankTotal ? ` · now #${last.rank} of ${last.rankTotal} students checked` : ''}.
            Live rank among RailwayPrep checkers only — not an official RRB rank.
          </p>
        </>
      )}
    </section>
  );
}
