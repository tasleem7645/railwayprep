import React from 'react';
import { CheckSquare, BookOpen, FileText, FileCheck2, Calculator, Zap } from 'lucide-react';
import { NAV_EXAMS, examFromGoal } from './navData';
import { TEST_COUNT_LABEL, PYQ_COUNT_LABEL } from '../../constants';
import { getLightCardBadgeClass } from '../../utils/promoBadges';

// Homepage "Start Studying" quick selector. The selected exam is changeable
// right here (chip row), the primary button names that exam, and JE/RPF —
// which have no dedicated mock track yet — are honestly labelled
// "Practice Sets" instead of "Mock Tests".
export default function QuickSelector({ onNavigate, selectedGoal, onSelectExamGoal }) {
  const exam = examFromGoal(selectedGoal);

  const buttons = [
    {
      icon: CheckSquare,
      label: exam.testSearch ? `${exam.label} Mock Tests` : `${exam.label} Practice Sets`,
      sub: exam.testSearch
        ? `${TEST_COUNT_LABEL} mock tests · free to start`
        : 'PYQ practice sets by subject',
      action: exam.testSearch
        ? { tab: 'mock-tests', search: exam.testSearch, examId: exam.id }
        : { tab: exam.landing, examId: exam.id },
      badge: exam.testSearch ? '🎯 FREE SHIFT-1' : '🎯 FREE',
      primary: true,
    },
    {
      icon: BookOpen,
      label: 'Notes',
      sub: 'Maths and NCERT Science chapters',
      action: { tab: 'super-coaching', hubMode: 'home' },
    },
    {
      icon: FileText,
      label: 'PYQ Practice',
      sub: `${PYQ_COUNT_LABEL} previous-year questions`,
      action: { tab: 'pyq-explorer', search: '' },
    },
    {
      icon: FileCheck2,
      label: 'Answer Key Checker',
      sub: 'Check your score and rank for free',
      action: { tab: exam.answerKey, examId: exam.id },
      badge: '⚡ TRENDING',
    },
    {
      icon: Calculator,
      label: 'Tools',
      sub: 'Cutoff, eligibility and salary',
      action: { tab: 'tools' },
      badge: '23 FREE',
    },
    {
      icon: Zap,
      label: 'Daily Quiz',
      sub: "Today's 10 questions",
      action: { tab: 'daily-quiz' },
      badge: '✨ NEW',
    },
  ];

  return (
    <section aria-label="Start Studying" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 mb-2">
        <h2 className="text-[20px] sm:text-[22px] font-extrabold text-[#102A43]">Start Studying</h2>
        <span className="text-[13px] font-semibold text-[#5B6570]">
          {`Selected Exam: ${exam.label}`}
        </span>
      </div>

      {/* Changeable exam selector — selection persists across the site */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-1 mb-3" role="group" aria-label="Selected Exam">
        {NAV_EXAMS.map((e) => {
          const selected = e.id === exam.id;
          return (
            <button
              key={e.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelectExamGoal?.(e.goal)}
              className={`min-h-[44px] px-3.5 rounded-full border text-[13.5px] font-bold whitespace-nowrap cursor-pointer touch-manipulation transition-colors ${
                selected
                  ? 'bg-[#102A43] border-[#102A43] text-white'
                  : 'bg-white dark:bg-[#141822] border-[#C9D1D9] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] hover:border-[#C24E0A]'
              }`}
            >
              {e.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3">
        {buttons.map((b) => {
          const Icon = b.icon;
          return (
            <button
              key={b.label}
              type="button"
              onClick={() => onNavigate(b.action)}
              className={`min-h-[96px] px-3.5 py-3.5 rounded-lg border text-left cursor-pointer touch-manipulation transition-colors ${
                b.primary
                  ? 'bg-[#C24E0A] border-[#C24E0A] text-white hover:bg-[#B34A08]'
                  : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#1C2733] dark:text-[#F8FAFC] hover:border-[#C24E0A]'
              }`}
            >
              <span className="flex items-start justify-between gap-2">
                <Icon className={`w-6 h-6 mb-2 ${b.primary ? 'text-white' : 'text-[#C24E0A]'}`} aria-hidden="true" />
                {b.badge && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold leading-none ${
                      b.primary
                        ? 'bg-white/20 text-white border border-white/30'
                        : getLightCardBadgeClass(b.badge)
                    }`}
                  >
                    {b.badge}
                  </span>
                )}
              </span>
              <span className="block text-[16px] font-extrabold leading-tight">{b.label}</span>
              <span className={`block text-[12.5px] leading-snug mt-1 ${b.primary ? 'text-orange-50' : 'text-[#5B6570]'}`}>
                {b.sub}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
