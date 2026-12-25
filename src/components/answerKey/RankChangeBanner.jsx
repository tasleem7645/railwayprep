import React, { useEffect, useState } from 'react';
import { BellRing, X } from 'lucide-react';
import { probeSavedCheckRankChanges, describeRankChange } from '../../utils/rankChange';

/**
 * RankChangeBanner — "rank badla" khabar, in-app only.
 *
 * On mount it quietly probes saved previous checks (throttled to once
 * per 6 hours per check, read-only RPC) and shows a banner for each
 * student whose live rank moved since the last check because more
 * students checked. No push notification is sent or promised — the
 * copy says exactly that. Renders nothing when nothing moved.
 *
 * Props: onRecheck(check) optional — tapping a banner rechecks that
 * student in one tap. compact: smaller variant for the homepage.
 */
export default function RankChangeBanner({ onRecheck = null, onMoved = null, compact = false }) {
  const [moved, setMoved] = useState([]);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let alive = true;
    probeSavedCheckRankChanges()
      .then((list) => {
        if (!alive || !list.length) return;
        setMoved(list);
        onMoved?.(list); // let the parent refresh saved-check cards
      })
      .catch(() => {});
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (dismissed || !moved.length) return null;

  return (
    <div className="space-y-2" role="status" aria-label="Rank change updates">
      {moved.map(({ check, change }) => {
        const name = check.nickname || check.candidateName || '';
        const up = change.delta > 0;
        return (
          <div
            key={check.id}
            className="rounded-2xl bg-[#EEF5FC] border border-[#BFD9F2] px-4 py-3 flex items-start gap-3"
          >
            <span className="w-9 h-9 rounded-xl bg-white dark:bg-[#141822] border border-[#BFD9F2] dark:border-[#252B3B] inline-flex items-center justify-center shrink-0">
              <BellRing className="w-4.5 h-4.5 text-[#1D6FB8]" aria-hidden="true" />
            </span>
            <div className="flex-1 min-w-0">
              <p className={`${compact ? 'text-[13px]' : 'text-sm'} font-extrabold text-[#102A43] leading-snug`}>
                {name ? `${name}: ` : 'Your '}
                {describeRankChange(change).replace('Rank changed', 'rank changed')}
                {' '}
                <span className={up ? 'text-[#1E7A46]' : 'text-[#BE123C]'}>
                  {up ? '▲' : change.delta < 0 ? '▼' : ''}
                </span>
              </p>
              <p className="text-[11.5px] text-[#5B6570] mt-0.5 leading-relaxed">
                Checked just now on this device. Rank updates show here when you open RailwayPrep — no notification is sent.
              </p>
              {onRecheck && (
                <button
                  type="button"
                  onClick={() => onRecheck(check)}
                  className="mt-1.5 text-[12px] font-extrabold text-[#C24E0A] hover:underline cursor-pointer"
                >
                  See latest result →
                </button>
              )}
            </div>
            <button
              type="button"
              aria-label="Dismiss rank update"
              onClick={() => setDismissed(true)}
              className="p-1 rounded-lg text-[#7A8794] hover:text-[#102A43] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
