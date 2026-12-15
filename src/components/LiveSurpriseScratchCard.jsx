import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Gift, Lock, LogIn, Sparkles, Trophy, Wallet } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { notifyStudyStateChanged } from '../utils/studySyncEvents';

const LOCAL_CLAIM_KEY = 'railwayprep_live_surprise_claims_v1';

function readLocalClaim(testId) {
  try {
    const raw = localStorage.getItem(LOCAL_CLAIM_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed?.[testId] || null;
  } catch {
    return null;
  }
}

function saveLocalClaim(testId, reward) {
  if (!testId || !reward) return;
  try {
    const raw = localStorage.getItem(LOCAL_CLAIM_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    localStorage.setItem(LOCAL_CLAIM_KEY, JSON.stringify({ ...parsed, [testId]: reward }));
  } catch {}
}

export default function LiveSurpriseScratchCard({
  testId,
  user = null,
  isLocked = false,
  unlockLabel = '9:00 PM IST',
  attemptedQuestions = 0,
  onOpenAuth = null,
  onRewardClaimed = null,
}) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(Boolean(user && testId && !isLocked));
  const [claiming, setClaiming] = useState(false);
  const [claimedReward, setClaimedReward] = useState(() => readLocalClaim(testId));
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!testId || isLocked || !user) {
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    supabase
      .rpc('get_my_live_surprise', { p_test_id: testId })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (!error && data) {
          setStatus(data);
          if (data.claimed && data.reward) {
            setClaimedReward(data.reward);
            saveLocalClaim(testId, data.reward);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [testId, user, isLocked]);

  if (!testId || (!String(testId).startsWith('live_daily_') && !String(testId).startsWith('live_subject_') && !String(testId).startsWith('live_mega_'))) {
    return null;
  }

  const handleScratch = async () => {
    if (claiming || isLocked) return;
    if (!user) {
      onOpenAuth?.('Log in free to scratch your 9:00 PM Mystery Surprise Card:');
      return;
    }
    setClaiming(true);
    setErrorMsg('');
    try {
      const { data, error } = await supabase.rpc('claim_live_surprise_reward', {
        p_test_id: testId,
      });
      if (error) throw error;
      const reward = {
        reward_type: data?.reward_type || 'points',
        reward_value: data?.reward_value || 20,
        reward_label: data?.reward_label || 'Surprise Gift Unlocked!',
      };
      setClaimedReward(reward);
      saveLocalClaim(testId, reward);
      notifyStudyStateChanged();
      onRewardClaimed?.(data);
      try {
        confetti({ particleCount: 55, spread: 70, origin: { y: 0.68 } });
      } catch {}
    } catch (e) {
      const rawMsg = String(e?.message || '');
      if (rawMsg.toLowerCase().includes('function') && rawMsg.toLowerCase().includes('does not exist')) {
        setErrorMsg('9 PM Mystery Gift activation pending database sync — check back shortly!');
      } else {
        setErrorMsg(rawMsg || 'Could not reveal surprise gift right now.');
      }
    } finally {
      setClaiming(false);
    }
  };

  if (isLocked) {
    return (
      <div className="rounded-2xl border border-[#F0C9A8] dark:border-[#EA580C]/40 bg-[#FFF7EF] dark:bg-[#1B1612] p-4 flex items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="w-10 h-10 rounded-xl bg-[#EA580C]/15 text-[#EA580C] flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-black uppercase tracking-wider text-[#C24E0A] dark:text-[#FB923C]">
              9 PM MYSTERY SURPRISE CARD LOCKED
            </p>
            <p className="text-[13px] font-bold text-[#102A43] dark:text-[#F8FAFC] mt-0.5">
              Return at {unlockLabel} to scratch for +20–30 Points, ₹5–₹10 Wallet or Trial Pass!
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#F3C9A8] dark:border-[#EA580C]/45 bg-gradient-to-br from-[#FFF7EF] via-white to-[#ECFDF5] dark:from-[#1B1816] dark:via-[#141822] dark:to-[#0F1E17] p-4 sm:p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <span className="w-11 h-11 rounded-2xl bg-[#EA580C] text-white flex items-center justify-center shrink-0 shadow-xs">
            <Gift className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EA580C]/12 dark:bg-[#EA580C]/20 text-[#C24E0A] dark:text-[#FB923C] text-[10px] font-black uppercase tracking-wider">
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              Post-Window Gift Drop
            </span>
            <h3 className="mt-1 text-[15px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
              {claimedReward
                ? `Unlocked: ${claimedReward.reward_label}`
                : '9:00 PM Mystery Surprise Gift Ready!'}
            </h3>
            <p className="mt-0.5 text-[12.5px] text-[#475569] dark:text-[#94A3B8]">
              {claimedReward
                ? 'Credited directly to your RailwayPrep account. Attempt tomorrow’s 9 AM Live Test for another surprise!'
                : !user
                  ? 'Log in free to scratch and claim +20–30 Points, ₹5–₹10 Study Wallet cash, or a 3–7 day Study Pass.'
                  : attemptedQuestions > 0 && attemptedQuestions < 5
                    ? 'Solve at least 5 questions in your next live attempt to qualify for the surprise gift.'
                    : 'Every verified live participant wins a mystery gift after closing: Wallet cash, Points or Study Pass!'}
            </p>
            {errorMsg && (
              <p className="mt-1.5 text-xs font-bold text-[#B91C1C] dark:text-red-400" role="alert">
                {errorMsg}
              </p>
            )}
          </div>
        </div>

        <div className="shrink-0">
          {claimedReward ? (
            <div className="px-4 py-2.5 rounded-xl bg-[#ECFDF5] dark:bg-[#0F2419] border border-[#86EFAC] dark:border-[#16A34A]/40 text-[#15803D] dark:text-[#4ADE80] text-xs font-black inline-flex items-center gap-1.5">
              {claimedReward.reward_type === 'wallet' ? (
                <Wallet className="w-4 h-4" />
              ) : (
                <Trophy className="w-4 h-4" />
              )}
              <span>Claimed: {claimedReward.reward_label}</span>
            </div>
          ) : !user ? (
            <button
              type="button"
              onClick={handleScratch}
              className="min-h-[42px] px-4 rounded-xl bg-[#181B22] dark:bg-[#252B3B] hover:bg-[#252936] text-white text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4 text-[#FB923C]" />
              <span>Login &amp; Scratch Gift</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={loading || claiming || (status && status.attempted === false)}
              onClick={handleScratch}
              className="min-h-[42px] px-4 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs font-extrabold inline-flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-50 transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>{claiming ? 'Revealing Gift…' : loading ? 'Checking…' : 'Tap to Scratch Gift'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
