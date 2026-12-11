import React, { useEffect, useRef, useState } from 'react';
import { Trophy } from 'lucide-react';

// Automatic leaderboard: every student with a scored attempt is included.
// Only safe fields come back from get_leaderboard (first name, target exam,
// best score %, accuracy, attempts) — never email or full name.
// Users can opt out from their dashboard.
export default function LeaderboardCard({ limit = 10 }) {
  const [period, setPeriod] = useState('weekly');
  const [rows, setRows] = useState(null); // null = loading
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(false);
  const rootRef = useRef(null);

  // Defer the Supabase chunk (~220 KB) until the card is near the viewport;
  // homepage first paint never pays for the leaderboard.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '400px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    let cancelled = false;
    setRows(null);
    setFailed(false);
    import('../lib/supabaseClient')
      .then(({ supabase }) => supabase.rpc('get_leaderboard', { p_period: period, p_limit: limit }))
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          setFailed(true);
          setRows([]);
        } else {
          setRows(Array.isArray(data) ? data : []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFailed(true);
          setRows([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [period, limit, visible]);

  return (
    <div ref={rootRef} className="rounded-lg bg-white border border-[#DFE3E8] shadow-[0_1px_2px_rgba(16,42,67,0.06)] p-4 sm:p-5 mt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[17px] sm:text-lg font-bold text-[#102A43]">
          <Trophy className="w-5 h-5 text-[#B34A08]" aria-hidden="true" />
          Leaderboard
        </h2>
        <div className="flex rounded-md border border-[#DFE3E8] overflow-hidden" role="tablist" aria-label="Leaderboard period">
          {[
            ['daily', 'Today'],
            ['weekly', 'This Week'],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={period === value}
              onClick={() => setPeriod(value)}
              className={`min-h-[40px] px-3 sm:px-3.5 py-1.5 text-sm font-semibold cursor-pointer ${
                period === value ? 'bg-[#102A43] text-white' : 'bg-white text-[#3D4A57] hover:bg-[#F2F4F7]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-1 text-sm text-[#4A5560]">
        Ranked by best mock test score. Every student who attempts a test is included automatically.
      </p>

      {rows === null ? (
        <p className="mt-4 text-sm text-[#4A5560]">Loading leaderboard…</p>
      ) : rows.length === 0 ? (
        <p className="mt-4 text-sm text-[#4A5560]">
          {failed
            ? 'The leaderboard could not be loaded right now. Please try again shortly.'
            : period === 'daily'
              ? 'No scored attempts yet today. Attempt a mock test to appear here.'
              : 'No scored attempts yet this week. Attempt a mock test to appear here.'}
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[440px] text-left text-sm sm:text-[15px]">
            <thead>
              <tr className="border-b border-[#DFE3E8] text-[#4A5560]">
                <th className="py-2 pr-2 font-semibold w-12">Rank</th>
                <th className="py-2 pr-2 font-semibold">Student</th>
                <th className="py-2 pr-2 font-semibold hidden sm:table-cell">Target Exam</th>
                <th className="py-2 pr-2 font-semibold text-right">Best Score</th>
                <th className="py-2 pr-2 font-semibold text-right hidden sm:table-cell">Accuracy</th>
                <th className="py-2 font-semibold text-right">Tests</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={`${r.rank}-${r.display_name}`} className="border-b border-[#EEF1F4] last:border-0">
                  <td className="py-2.5 pr-2 font-bold text-[#102A43] tabular-nums">{r.rank}</td>
                  <td className="py-2.5 pr-2 font-semibold text-[#1C2733] break-words max-w-[160px]">{r.display_name}</td>
                  <td className="py-2.5 pr-2 text-[#3D4A57] hidden sm:table-cell">{r.target_exam || '—'}</td>
                  <td className="py-2.5 pr-2 text-right font-bold text-[#1E7A46] tabular-nums">
                    {r.best_score_pct != null ? `${Number(r.best_score_pct).toFixed(1)}%` : '—'}
                  </td>
                  <td className="py-2.5 pr-2 text-right text-[#3D4A57] tabular-nums hidden sm:table-cell">
                    {r.best_accuracy != null ? `${Number(r.best_accuracy).toFixed(1)}%` : '—'}
                  </td>
                  <td className="py-2.5 text-right text-[#3D4A57] tabular-nums">{r.attempts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
