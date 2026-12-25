import React from 'react';
import { Trophy, Users, TrendingUp, Award, RefreshCw, LogIn, Share2, Crown } from 'lucide-react';
import PassTypeBadge, { PassTypeLegend } from './PassTypeBadge';
import ContributorRoleBadge, { ContributorRoleLegend } from './ContributorRoleBadge';
import { passTypeFromKey } from '../utils/passType';

export default function ShiftLeaderboardTab({
  test,
  finalScore,
  user,
  leaderboard,
  loading,
  error,
  onRefresh,
  onOpenAuth,
}) {
  const formatTime = (secs = 0) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  const toppers = Array.isArray(leaderboard?.toppers) ? leaderboard.toppers : [];
  const totalParticipants =
    leaderboard && leaderboard.total_participants != null
      ? Number(leaderboard.total_participants)
      : null;
  const topScore = leaderboard?.top_score ?? null;
  const avgScore = leaderboard?.avg_score ?? null;
  const myRow = leaderboard?.my_row || null;
  const userRank = leaderboard?.user_rank ?? myRow?.rank ?? null;

  // Pinned "Your rank" row when the user is outside the visible top 10.
  const userInToppers = toppers.some((entry) => entry.is_me);
  const showPinnedMyRow = Boolean(myRow && !userInToppers);
  const showPinnedRankSummary = Boolean(
    !myRow && !userInToppers && userRank && userRank > toppers.length && toppers.length > 0
  );

  const challengeText = `I scored ${finalScore}/${test.maxMarks} on "${test.title}" on RailwayPrep. Try the same test and compare your score:\n${window.location.origin}/`;

  const statCards = [
    {
      icon: Users,
      label: 'Students Attempted',
      value: loading && !leaderboard ? '…' : totalParticipants !== null ? totalParticipants : '—',
    },
    {
      icon: Crown,
      label: 'Top Score',
      value: topScore !== null ? topScore : '—',
    },
    {
      icon: TrendingUp,
      label: 'Average Score',
      value: avgScore !== null ? avgScore : '—',
    },
    {
      icon: Award,
      label: 'Your Rank',
      value: userRank ? `#${userRank}` : '—',
    },
  ];

  const initials = (name = '') => {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'S';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  const renderEntryRow = (entry, { pinned = false } = {}) => {
    const passType = passTypeFromKey(entry.pass_type);
    return (
      <div
        key={`${pinned ? 'pinned-' : ''}${entry.rank}-${entry.display_name}-${entry.score}`}
        className={`px-3.5 py-3 rounded-2xl flex items-center justify-between gap-3 text-xs border ${passType.rowClass} ${
          entry.is_me || pinned ? 'border-2 ring-2 ring-[#C24E0A] ring-offset-1' : entry.rank === 1 ? 'border-2' : ''
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-6 shrink-0 text-center text-[15px] font-extrabold text-[#5B6B7C] dark:text-[#94A3B8] tabular-nums">
            {entry.rank}
          </span>
          <span
            className={`flex w-10 h-10 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold ${passType.key === 'free' && entry.rank === 1 ? 'bg-[#EA580C] text-white' : passType.avatarClass}`}
            aria-hidden="true"
          >
            {initials(entry.display_name)}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              {passType.vip && <Crown className="h-4 w-4 shrink-0 text-[#B45309]" aria-label="VIP pass" />}
              <span className="font-semibold text-[#1C2733] dark:text-[#F8FAFC] truncate">
                {pinned ? 'Your rank' : entry.display_name}
              </span>
              <PassTypeBadge passType={passType.key} short />
              <ContributorRoleBadge role={entry.contributor_role} badge={entry.contributor_badge} short />
              {(entry.is_me || pinned) && (
                <span className="px-1.5 py-0.5 rounded-[4px] bg-[#EA580C] text-white text-[10px] font-bold uppercase">
                  You
                </span>
              )}
            </div>
            <div className="text-[11px] text-[#68707A] dark:text-[#94A3B8] tabular-nums">
              {entry.accuracy != null && (
                <>
                  <b className="text-[#16A34A] dark:text-[#4ADE80]">{entry.accuracy}% acc</b>
                  {' • '}
                </>
              )}
              Time: {formatTime(entry.time_taken_seconds)}
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className={`text-[15px] font-extrabold tabular-nums ${entry.rank === 1 ? 'text-[#C24E0A]' : 'text-[#102A43] dark:text-[#F8FAFC]'}`}>{entry.score}</div>
          <div className="text-[10px] text-[#68707A] dark:text-[#94A3B8] tabular-nums">
            / {entry.total_marks || test.maxMarks}
          </div>
        </div>
      </div>
    );
  };

  if (leaderboard?.locked) {
    return (
      <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#141822] border border-[#F3C9A8] dark:border-[#EA580C]/40 text-center space-y-2.5">
        <Trophy className="w-8 h-8 text-[#C24E0A] mx-auto" aria-hidden="true" />
        <h3 className="text-base font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
          Live All-India Standings Sealed Until Window Closing
        </h3>
        <p className="text-xs sm:text-[13px] text-[#5B6570] dark:text-[#94A3B8] max-w-md mx-auto">
          {totalParticipants !== null
            ? `${totalParticipants} aspirants have submitted so far. Toppers, your All-India Rank & Winner Certificates unlock automatically when the live test closes.`
            : 'Toppers, All-India Rank & Winner Certificates unlock automatically when the live test window closes.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Summary Strip — real recorded data only */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        {statCards.map(({ icon: Icon, label, value }) => (
          <div
            key={label}
            className="p-3.5 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-[0_2px_10px_rgba(16,42,67,0.05)] dark:shadow-none text-center"
          >
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[#68707A] dark:text-[#94A3B8] flex items-center justify-center gap-1">
              <Icon className="w-3.5 h-3.5 text-[#C24E0A]" />
              <span>{label}</span>
            </div>
            <div className="text-xl font-bold text-[#102A43] dark:text-[#F8FAFC] mt-1 tabular-nums">{value}</div>
          </div>
        ))}
      </div>

      {/* Guest Save Prompt */}
      {!user && onOpenAuth && (
        <div className="p-4 rounded-xl bg-[#EAF2F8] dark:bg-[#141822] border border-[#C9DCEC] dark:border-[#252B3B] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-[#1C2733] dark:text-[#E2E8F0] text-center sm:text-left">
            <strong className="text-[#102A43] dark:text-white">Guest mode:</strong> your score of{' '}
            <b>
              {finalScore}/{test.maxMarks}
            </b>{' '}
            is not saved on the leaderboard yet. Log in free to record your score and rank.
          </div>
          <button
            type="button"
            onClick={() =>
              onOpenAuth('Log in to save your test score and rank on the leaderboard:')
            }
            className="h-[36px] px-4 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white font-semibold text-[13px] flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Save Score on Leaderboard</span>
          </button>
        </div>
      )}

      {/* Leaderboard List Card */}
      <div className="p-3.5 sm:p-5 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-[0_2px_10px_rgba(16,42,67,0.05)] dark:shadow-none space-y-4 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#C24E0A]" />
            <h3 className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">Live Leaderboard (Top 10)</h3>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="h-[32px] px-3 rounded-lg bg-white dark:bg-[#1B2230] hover:bg-[#F7F9FB] dark:hover:bg-[#252B3B] border border-[#C9D1D9] dark:border-[#2A3347] text-[#102A43] dark:text-[#F8FAFC] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {error ? (
          <div className="p-4 rounded-xl bg-[#FFF3E8] dark:bg-[#1B2230] border border-[#F3C9A8] dark:border-[#EA580C]/40 text-xs text-[#B34A08] dark:text-[#FB923C]">
            The live leaderboard could not be loaded right now. Your score, section analysis and
            solutions are unaffected — please try Refresh in a moment.
          </div>
        ) : loading && toppers.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#68707A] dark:text-[#94A3B8]">Loading leaderboard…</div>
        ) : toppers.length === 0 ? (
          <div className="py-8 px-4 text-center rounded-xl bg-[#F7F9FB] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-2">
            <div className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">
              {totalParticipants !== null && totalParticipants > 0
                ? 'No public leaderboard entries yet'
                : 'No recorded attempts on this test yet'}
            </div>
            <p className="text-xs text-[#68707A] dark:text-[#94A3B8] max-w-md mx-auto">
              {totalParticipants !== null && totalParticipants > 0
                ? 'Students have attempted this test, but none are listed publicly yet.'
                : 'You are among the first students to attempt this test. Challenge your study group so the competition builds up.'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {toppers.map((entry) => renderEntryRow(entry))}
            {showPinnedMyRow && (
              <>
                <div className="flex items-center gap-3 py-1" aria-hidden="true">
                  <span className="flex-1 border-t border-dashed border-[#C9D1D9] dark:border-[#2A3347]" />
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-[#68707A] dark:text-[#94A3B8]">
                    Your position
                  </span>
                  <span className="flex-1 border-t border-dashed border-[#C9D1D9] dark:border-[#2A3347]" />
                </div>
                {renderEntryRow(myRow, { pinned: true })}
              </>
            )}
            {showPinnedRankSummary && (
              <div className="p-3 rounded-xl border border-[#F3C9A8] dark:border-[#EA580C]/40 bg-[#FFF3E8] dark:bg-[#1B2230] text-xs font-semibold text-[#102A43] dark:text-[#F8FAFC] tabular-nums">
                Your rank: #{userRank}
                {totalParticipants !== null ? ` of ${totalParticipants} students` : ''}
              </div>
            )}
          </div>
        )}

        <div className="space-y-3"><ContributorRoleLegend compact /><PassTypeLegend compact /></div>
        {/* WhatsApp Challenge Friends CTA */}
        <div className="pt-1 flex justify-end">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(challengeText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="h-[36px] px-4 rounded-lg bg-white dark:bg-[#1B2230] hover:bg-[#F7F9FB] dark:hover:bg-[#252B3B] border border-[#C9D1D9] dark:border-[#2A3347] text-[#102A43] dark:text-[#F8FAFC] text-[13px] font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Challenge Friends on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
