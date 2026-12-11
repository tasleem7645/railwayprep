import React from 'react';
import { CheckSquare, BookOpen, FileText, FileCheck2, Calculator, Zap } from 'lucide-react';
import { examFromGoal, NAV_EXAMS } from './navData';
import { TEST_COUNT_LABEL, PYQ_COUNT_LABEL } from '../../constants';

// Homepage "Start Studying" quick selector — six big buttons so a new
// student never has to guess where things are. Test/PYQ links respect the
// saved exam choice.
export default function QuickSelector({ onNavigate, selectedGoal, onSelectGoal }) {
  const exam = examFromGoal(selectedGoal);

  const buttons = [
    {
      icon: CheckSquare,
      label: 'Take a Mock Test',
      sub: `${exam.label} · ${TEST_COUNT_LABEL} mock tests`,
      action: exam.testSearch
        ? { tab: 'mock-tests', search: exam.testSearch, examId: exam.id }
        : { tab: exam.landing, examId: exam.id },
      primary: true,
    },
    {
      icon: BookOpen,
      label: 'Read Notes',
      sub: 'NCERT and Maths chapters',
      action: { tab: 'super-coaching', hubMode: 'ncert' },
    },
    {
      icon: FileText,
      label: 'PYQ Practice',
      sub: `${PYQ_COUNT_LABEL} previous-year questions`,
      action: { tab: 'pyq-explorer', search: '' },
    },
    {
      icon: FileCheck2,
      label: 'Answer Key',
      sub: 'Check your score and rank for free',
      action: { tab: exam.answerKey, examId: exam.id },
    },
    {
      icon: Calculator,
      label: 'Tools',
      sub: 'Cutoff, eligibility and salary',
      action: { tab: 'tools' },
    },
    {
      icon: Zap,
      label: 'Daily Quiz',
      sub: "Today's 10 questions",
      action: { tab: 'daily-quiz' },
    },
  ];

  return (
    <section
      aria-label="Start Studying"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5"
    >
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h2 className="text-[20px] sm:text-[22px] font-extrabold text-[#102A43]">
          Start Studying
        </h2>
        <span className="text-[13px] font-semibold text-[#5B6570] whitespace-nowrap">
          {`Selected Exam: ${exam.label}`}
        </span>
      </div>
      {onSelectGoal && (
        <div className="mb-3">
          <p className="text-[13px] font-semibold text-[#5B6570] mb-2">
            Choose your exam — tests, notes and PYQs below will match it. Free mock tests need no login to start.
          </p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Choose your exam">
            {NAV_EXAMS.map((e) => {
              const active = e.id === exam.id;
              return (
                <button
                  key={e.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectGoal(e.goal)}
                  className={`min-h-[44px] px-3.5 py-2 rounded-lg border text-[14px] font-bold cursor-pointer touch-manipulation transition-colors ${
                    active
                      ? 'bg-[#102A43] border-[#102A43] text-white'
                      : 'bg-white border-[#C3CCD4] text-[#102A43] hover:border-[#102A43]'
                  }`}
                >
                  {e.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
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
                  ? 'bg-[#F06414] border-[#F06414] text-white hover:bg-[#D9570F]'
                  : 'bg-white border-[#DFE3E8] text-[#1C2733] hover:border-[#F06414]'
              }`}
            >
              <Icon className={`w-6 h-6 mb-2 ${b.primary ? 'text-white' : 'text-[#F06414]'}`} aria-hidden="true" />
              <span className="block text-[16.5px] font-extrabold leading-tight">{b.label}</span>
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
