import React from 'react';
import { Newspaper } from 'lucide-react';
import { formatEntryDate } from '../data/currentAffairsData';
import AiInlineActionCard from './AiInlineActionCard';

/**
 * Shared Flagship Paper Light + Cool Midnight Dark Mode editorial Current Affairs capsule card.
 */
export default function CurrentAffairsCapsuleCard({
  cap,
  lang = 'en',
  compact = false,
  user = null,
  onOpenAuth = null,
  onOpenPassPro = null,
}) {
  if (!cap) return null;
  const hi = lang === 'hi';
  const pointsList = hi && cap.pointsHi?.length ? cap.pointsHi : cap.points || [];
  const visiblePoints = compact ? pointsList.slice(0, 3) : pointsList;

  return (
    <article className="min-w-0 p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-xs space-y-3.5 flex flex-col justify-between">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800/70 text-[#EA580C] dark:text-[#FB923C] text-[10px] font-black uppercase tracking-wider">
            <Newspaper className="w-3 h-3 shrink-0" aria-hidden="true" />
            {cap.tag}
          </span>
          <span className="text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8]">
            {cap.date ? formatEntryDate(cap, lang) : cap.dateLabel || (hi ? 'रिवीज़न कैप्सूल' : 'Revision Capsule')}
          </span>
        </div>

        <div>
          <h3 className="text-[16px] sm:text-[17px] font-extrabold text-[#111827] dark:text-[#F8FAFC] leading-snug break-words">
            {hi ? cap.titleHi : cap.titleEn}
          </h3>
          <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] font-medium mt-1 leading-relaxed break-words">
            {hi ? cap.titleEn : cap.titleHi}
          </p>
        </div>

        <ul className="space-y-2 text-[13px] text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
          {visiblePoints.map((pt, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-[#EA580C] font-black shrink-0" aria-hidden="true">
                •
              </span>
              <span className="min-w-0 break-words">{pt}</span>
            </li>
          ))}
        </ul>
      </div>

      <AiInlineActionCard
        title={hi ? 'AI संभावित परीक्षा प्रश्न' : 'AI Expected Exam Angle'}
        buttonLabel={hi ? 'संभावित 1-अंक प्रश्न' : 'Expected 1-Mark MCQ'}
        payloadBuilder={() => ({
          mode: 'concept_help',
          topic: `Current Affairs: ${cap.tag}`,
          conceptTitle: cap.titleEn,
          conceptSnippet: (cap.points || []).join(' | '),
        })}
        lang={lang}
        user={user}
        onOpenAuth={onOpenAuth}
        onOpenPassPro={onOpenPassPro}
        compact
        variant="adaptive"
      />
    </article>
  );
}
