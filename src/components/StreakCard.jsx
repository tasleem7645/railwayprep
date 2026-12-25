import React, { useState } from 'react';
import { Flame, Check, Gift } from 'lucide-react';
import { claimStreakReward } from '../utils/serverStreak';

const DAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

/**
 * Server-verified streak card: flame count, last-7-days dots (IST) and
 * milestone reward claim (7 days = 20 points, 30 days = 100 points).
 * Guests see their local streak with a login-to-save note; rewards are
 * granted only by the server after re-checking recorded attempts.
 */
export default function StreakCard({ studyStreak, user = null, onOpenAuth = null, onClaimed = null, compact = false }) {
  const [claiming, setClaiming] = useState(null);
  const [message, setMessage] = useState('');
  const server = studyStreak?.serverStreak || null;
  const current = studyStreak?.activeStreak ?? studyStreak?.currentStreak ?? 0;
  const week = server?.week || null;
  const milestones = server?.milestones || [
    { days: 3, points: 10, walletInr: 0, giftLabel: '+10 Points Spark Box', reached: false, claimed: false },
    { days: 7, points: 25, walletInr: 0, giftLabel: '+25 Pts & 3d Trial Pass', reached: false, claimed: false },
    { days: 14, points: 25, walletInr: 10, giftLabel: '₹10 Wallet + 25 Pts', reached: false, claimed: false },
    { days: 30, points: 100, walletInr: 20, giftLabel: '₹20 Wallet + 100 Pts', reached: false, claimed: false },
  ];
  const claimable = milestones.find((m) => m.reached && !m.claimed);

  const handleClaim = async (days) => {
    setClaiming(days);
    setMessage('');
    try {
      const res = await claimStreakReward(days);
      const walletPart = res.wallet_awarded > 0 ? ` + ₹${res.wallet_awarded} Wallet Gift` : '';
      setMessage(`+${res.points_awarded} pts${walletPart} added! Balance: ${res.points_balance} pts.`);
      onClaimed?.();
    } catch (e) {
      setMessage(e?.message || 'Could not claim right now. Please try again.');
    } finally {
      setClaiming(null);
    }
  };

  return (
    <section
      aria-label="Daily study streak"
      className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-xs p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#EA580C]/10 dark:bg-[#EA580C]/20 shrink-0">
            <Flame className={`w-6 h-6 ${current > 0 ? 'text-[#C24E0A] fill-[#EA580C]' : 'text-[#98A2AD] dark:text-slate-500'}`} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[17px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] leading-tight tabular-nums flex flex-wrap items-center gap-1.5">
              <span>{current}-day streak</span>
              {server && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#E7F8EE] dark:bg-emerald-950/60 text-[#16A34A] dark:text-emerald-300">SERVER VERIFIED</span>}
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/60 text-[#C24E0A] dark:text-[#FB923C]">
                🎁 WIN ₹20 + PRO
              </span>
            </p>
            <p className="text-[12px] text-[#5B6570] dark:text-slate-400 leading-snug">
              {server
                ? server.today_done
                  ? 'Today is done. Come back tomorrow to keep it alive.'
                  : 'Submit any test or daily quiz today to keep it alive.'
                : user
                  ? 'Loading your verified streak…'
                  : 'Login to save your streak and earn reward points.'}
            </p>
          </div>
        </div>
        {week && (
          <div className="flex items-center gap-1.5" aria-label="Last 7 days activity">
            {week.map((d) => {
              const label = DAY_LABELS[new Date(`${d.date}T00:00:00`).getDay()];
              return (
                <span key={d.date} className="flex flex-col items-center gap-1">
                  <span
                    title={d.date}
                    className={`w-7 h-7 rounded-full inline-flex items-center justify-center text-[10px] font-bold ${
                      d.done ? 'bg-[#16A34A] text-white rp-keep-white' : 'bg-[#EEF2F6] dark:bg-[#0B0E14] text-[#98A2AD] dark:text-slate-500 border border-[#DFE3E8] dark:border-[#252B3B]'
                    }`}
                  >
                    {d.done ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : '·'}
                  </span>
                  <span className="text-[10px] font-semibold text-[#98A2AD] dark:text-slate-400">{label}</span>
                </span>
              );
            })}
          </div>
        )}
      </div>

      {!compact && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[12px]">
          {milestones.map((m) => (
            <span
              key={m.days}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border font-semibold tabular-nums ${
                m.claimed
                  ? 'bg-[#E7F8EE] dark:bg-emerald-950/60 border-[#A7E8C5] dark:border-emerald-800/60 text-[#16A34A] dark:text-emerald-300'
                  : m.reached
                    ? 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 border-[#EA580C]/35 dark:border-[#EA580C]/45 text-[#C24E0A] dark:text-[#FF8A3D]'
                    : 'bg-[#F8FAFC] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#5B6570] dark:text-slate-400'
              }`}
            >
              <Gift className="w-3.5 h-3.5" aria-hidden="true" />
              {m.days}d Gift: {m.giftLabel || `${m.points} pts`}{m.claimed ? ' · Claimed' : ''}
            </span>
          ))}
          <span className="text-[#98A2AD] dark:text-slate-400">Streak boxes reset only if a day is missed</span>
        </div>
      )}

      {claimable && (
        <button
          type="button"
          disabled={claiming !== null}
          onClick={() => handleClaim(claimable.days)}
          className="mt-3.5 w-full sm:w-auto min-h-[46px] px-5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] disabled:opacity-60 text-white rp-keep-white text-[13px] font-bold inline-flex items-center justify-center gap-2 cursor-pointer touch-manipulation"
        >
          <Gift className="w-4 h-4" aria-hidden="true" />
          {claiming === claimable.days ? 'Opening Gift Box…' : `Open ${claimable.days}-Day Gift Box (${claimable.giftLabel || `${claimable.points} pts`})`}
        </button>
      )}
      {!user && onOpenAuth && (
        <button
          type="button"
          onClick={() => onOpenAuth('Login to save your streak and earn points for 7-day and 30-day streaks.')}
          className="mt-3.5 w-full sm:w-auto min-h-[44px] px-5 rounded-xl bg-[#181B22] hover:bg-[#252936] text-white rp-keep-white text-[13px] font-bold inline-flex items-center justify-center cursor-pointer touch-manipulation"
        >
          Login to save streak & earn points
        </button>
      )}
      {message && <p className="mt-2.5 text-[12.5px] font-semibold text-[#16A34A] dark:text-emerald-400" role="status">{message}</p>}
    </section>
  );
}
