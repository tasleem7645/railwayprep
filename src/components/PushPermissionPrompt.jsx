import React, { useEffect, useState } from 'react';
import { BellRing, X } from 'lucide-react';
import { enableExamPushAlerts, getPushPermissionState } from '../utils/webPushHelper';
import { initNativePush, nativePushPermissionState } from '../utils/nativePush';
import { isAndroidApp } from '../utils/appUpdateCheck';

const DISMISS_KEY = 'railwayprep_push_prompt_dismissed_at';
const COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000;

/**
 * Soft-ask for notification permission at a value moment (test result).
 * Shows only when permission is still undecided and the student has not
 * dismissed it recently. The native/browser prompt fires only on tap.
 */
export default function PushPermissionPrompt({ user = null, profile = null }) {
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || 0);
        if (dismissedAt && Date.now() - dismissedAt < COOLDOWN_MS) return;
        if (isAndroidApp()) {
          const state = await nativePushPermissionState();
          if (alive && (state === 'prompt' || state === 'prompt-with-rationale')) setVisible(true);
        } else {
          const state = getPushPermissionState();
          if (alive && state === 'default') setVisible(true);
        }
      } catch {}
    })();
    return () => { alive = false; };
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch {}
    setVisible(false);
  };

  const enable = async () => {
    setBusy(true);
    try {
      if (isAndroidApp()) {
        const res = await initNativePush(user?.id, { requestPermission: true });
        if (res.ok) setDone(true);
        else dismiss();
      } else {
        const res = await enableExamPushAlerts({
          userId: user?.id || null,
          rrbZoneCode: profile?.rrb_zone || '',
          examGoal: profile?.target_exam || '',
          title: 'RailwayPrep Alerts Enabled',
        });
        if (res.ok) setDone(true);
        else dismiss();
      }
    } catch {
      dismiss();
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <section aria-label="Notifications enabled" className="rounded-2xl border border-[#BFDCCB] dark:border-[#16A34A]/40 bg-[#E7F3EC] dark:bg-[#0F2419] p-4 flex items-start gap-3">
        <BellRing className="w-5 h-5 text-[#15803D] dark:text-[#4ADE80] shrink-0 mt-0.5" aria-hidden="true" />
        <div className="min-w-0">
          <h2 className="font-extrabold text-sm text-[#102A43] dark:text-[#F8FAFC]">Alerts are on</h2>
          <p className="text-[13px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
            Admit card, answer key and Daily Quiz updates will reach this device. You can change this anytime in Profile settings.
          </p>
        </div>
        <button type="button" aria-label="Dismiss" onClick={() => setVisible(false)}
          className="ml-auto min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#5B6570] hover:bg-white/60 dark:hover:bg-white/10 cursor-pointer">
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </section>
    );
  }

  return (
    <section aria-label="Enable notifications" className="rounded-2xl border border-[#F3C9A8] dark:border-[#EA580C]/40 bg-[#FFF7F0] dark:bg-[#231912] p-4 flex items-start gap-3">
      <BellRing className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <h2 className="font-extrabold text-sm text-[#102A43] dark:text-[#F8FAFC]">Get admit card and answer key alerts</h2>
        <p className="text-[13px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
          One notification when it matters — exam notices, Daily Quiz and occasional Pass Pro offers. No spam, turn off anytime in Profile.
        </p>
        <div className="flex flex-wrap gap-2 mt-3">
          <button type="button" disabled={busy} onClick={enable}
            className="min-h-[42px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-4 py-2 text-sm font-extrabold text-white cursor-pointer disabled:opacity-50">
            {busy ? 'Enabling…' : 'Enable Alerts'}
          </button>
          <button type="button" disabled={busy} onClick={dismiss}
            className="min-h-[42px] rounded-xl bg-white dark:bg-[#1C2230] border border-[#DFE3E8] dark:border-[#2A3347] px-4 py-2 text-sm font-bold text-[#1C2733] dark:text-[#E2E8F0] cursor-pointer disabled:opacity-50">
            Not now
          </button>
        </div>
      </div>
      <button type="button" aria-label="Dismiss" onClick={dismiss}
        className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#5B6570] hover:bg-white/60 dark:hover:bg-white/10 cursor-pointer shrink-0">
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </section>
  );
}
