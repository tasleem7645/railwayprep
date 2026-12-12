import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Crown, Trophy } from 'lucide-react';
import PassTypeBadge from './PassTypeBadge';
import ContributorRoleBadge from './ContributorRoleBadge';
import { passTypeFromKey } from '../utils/passType';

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

  const initials = (name = '') => {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'S';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  return (
    <div ref={rootRef} className="rounded-3xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.05)] p-4 sm:p-5 mt-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[17px] sm:text-lg font-extrabold text-[#102A43]">
          <Trophy className="w-5 h-5 text-[#C24E0A]" aria-hidden="true" />
          Leaderboard
        </h2>
        <div className="flex rounded-full border border-[#DCE6F0] overflow-hidden" role="tablist" aria-label="Leaderboard period">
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
              className={`min-h-[40px] px-3 sm:px-3.5 py-1.5 text-sm font-bold cursor-pointer ${
                period === value ? 'bg-[#102A43] text-white' : 'bg-white text-[#5B6B7C] hover:bg-[#F2F6FA]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-1 text-sm text-[#5B6B7C]">
        Ranked by best mock test score. Every student who attempts a test is included automatically.
      </p>

      {rows === null ? (
        <p className="mt-4 text-sm text-[#5B6B7C]">Loading leaderboard…</p>
      ) : rows.length === 0 ? (
        <p className="mt-4 text-sm text-[#5B6B7C]">
          {failed
            ? 'The leaderboard could not be loaded right now. Please try again shortly.'
            : period === 'daily'
              ? 'No scored attempts yet today. Attempt a mock test to appear here.'
              : 'No scored attempts yet this week. Attempt a mock test to appear here.'}
        </p>
      ) : (
        <ol className="mt-3.5 space-y-2.5">
          {rows.map((r) => { const passType = passTypeFromKey(r.pass_type); return (
            <li
              key={`${r.rank}-${r.display_name}`}
              className={`flex items-center gap-3 rounded-2xl border px-3.5 py-3 ${passType.rowClass} ${Number(r.rank) === 1 ? 'border-2' : ''}`}
            >
              <span className="w-6 shrink-0 text-center text-[15px] font-extrabold text-[#5B6B7C] tabular-nums">{r.rank}</span>
              <span
                className={`flex w-10 h-10 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold ${passType.key === 'free' && Number(r.rank) === 1 ? 'bg-[#C24E0A] text-white' : passType.avatarClass}`}
                aria-hidden="true"
              >
                {initials(r.display_name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-1.5 font-extrabold text-[#102A43]">
                  {passType.vip && <Crown className="h-4 w-4 shrink-0 text-[#B45309]" aria-label="VIP pass" />}
                  <span className="truncate">{r.display_name}</span><PassTypeBadge passType={passType.key} short /><ContributorRoleBadge role={r.contributor_role} badge={r.contributor_badge} short />
                </span>
                <span className="block text-[12.5px] text-[#5B6B7C] truncate">
                  {r.target_exam || 'Railway aspirant'} · {r.attempts} {Number(r.attempts) === 1 ? 'test' : 'tests'}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className={`block font-extrabold tabular-nums ${Number(r.rank) === 1 ? 'text-[#C24E0A]' : 'text-[#102A43]'}`}>
                  {r.best_score_pct != null ? `${Number(r.best_score_pct).toFixed(1)}%` : '—'}
                </span>
                {r.best_accuracy != null && (
                  <span className="block text-[12.5px] font-semibold text-[#1E7A46] tabular-nums">
                    {Number(r.best_accuracy).toFixed(0)}% acc
                  </span>
                )}
              </span>
            </li>
          ); })}
        </ol>
      )}

      <a
        href="/leaderboard"
        className="mt-4 flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border-2 border-[#C24E0A] text-[14.5px] font-extrabold text-[#C24E0A] hover:bg-[#FFF3EC] transition-colors"
      >
        View Full Leaderboard
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </a>
    </div>
  );
}
