import React from 'react';
import { CheckSquare, BookOpen, FileText, FileCheck2, Calculator, Zap } from 'lucide-react';
import { examFromGoal } from './navData';
import { TEST_COUNT_LABEL, PYQ_COUNT_LABEL } from '../../constants';

// Homepage "Kya padhna hai?" quick selector — six big buttons so a new
// student never has to guess where things are. Test/PYQ links respect the
// saved exam choice.
export default function QuickSelector({ onNavigate, selectedGoal, lang = 'hi' }) {
  const hi = lang !== 'en';
  const exam = examFromGoal(selectedGoal);

  const buttons = [
    {
      icon: CheckSquare,
      label: hi ? 'टेस्ट दो' : 'Take a Test',
      sub: hi ? `${exam.labelHi} · ${TEST_COUNT_LABEL} मॉक` : `${exam.label} · ${TEST_COUNT_LABEL} mocks`,
      action: exam.testSearch
        ? { tab: 'mock-tests', search: exam.testSearch, examId: exam.id }
        : { tab: exam.landing, examId: exam.id },
      primary: true,
    },
    {
      icon: BookOpen,
      label: hi ? 'नोट्स पढ़ो' : 'Read Notes',
      sub: hi ? 'NCERT व गणित अध्याय' : 'NCERT & maths chapters',
      action: { tab: 'super-coaching', hubMode: 'ncert' },
    },
    {
      icon: FileText,
      label: hi ? 'PYQ अभ्यास' : 'PYQ Practice',
      sub: hi ? `${PYQ_COUNT_LABEL} पिछले प्रश्न` : `${PYQ_COUNT_LABEL} past questions`,
      action: { tab: 'pyq-explorer', search: '' },
    },
    {
      icon: FileCheck2,
      label: hi ? 'आंसर की' : 'Answer Key',
      sub: hi ? 'स्कोर व रैंक मुफ़्त जाँचें' : 'Check score & rank free',
      action: { tab: exam.answerKey, examId: exam.id },
    },
    {
      icon: Calculator,
      label: hi ? 'टूल्स' : 'Tools',
      sub: hi ? 'कटऑफ़, पात्रता, वेतन' : 'Cutoff, eligibility, salary',
      action: { tab: 'tools' },
    },
    {
      icon: Zap,
      label: hi ? 'डेली क्विज़' : 'Daily Quiz',
      sub: hi ? 'आज के 10 प्रश्न' : "Today's 10 questions",
      action: { tab: 'daily-quiz' },
    },
  ];

  return (
    <section
      aria-label={hi ? 'क्या पढ़ना है?' : 'What do you want to study?'}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5"
    >
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h2 className="text-[20px] sm:text-[22px] font-extrabold text-[#102A43]">
          {hi ? 'क्या पढ़ना है?' : 'What do you want to study?'}
        </h2>
        <span className="text-[13px] font-semibold text-[#5B6570] whitespace-nowrap">
          {hi ? `परीक्षा: ${exam.labelHi}` : `Exam: ${exam.label}`}
        </span>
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
