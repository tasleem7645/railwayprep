import React from 'react';
import { ChevronRight, Home } from 'lucide-react';

// Compact "where am I" bar for inner pages that don't render their own
// breadcrumb (exam/cutoff/zone/guide/tool/test/PYQ pages already do).
const LABELS = {
  'super-coaching': ['Notes', 'नोट्स'],
  notes: ['Notes', 'नोट्स'],
  'daily-quiz': ['Daily Quiz', 'डेली क्विज़'],
  'hi/daily-quiz': ['Daily Quiz', 'डेली क्विज़'],
  'current-affairs': ['Current Affairs', 'करंट अफेयर्स'],
  'hi/current-affairs': ['Current Affairs', 'करंट अफेयर्स'],
  syllabus: ['Syllabus & Vacancies', 'सिलेबस व रिक्तियाँ'],
  pricing: ['Plans & Pricing', 'प्लान व कीमत'],
  books: ['Recommended Books', 'सुझाई गई किताबें'],
  'free-pdfs': ['Free Notes PDFs', 'मुफ़्त नोट्स PDF'],
  hi: ['हिंदी होम', 'हिंदी होम'],
};

export default function BreadcrumbBar({ activeTab, lang = 'hi', onNavigate }) {
  const hi = lang !== 'en';
  let label = LABELS[activeTab];
  if (!label && String(activeTab).startsWith('notes/')) label = ['Subject Notes', 'विषय नोट्स'];
  if (!label && String(activeTab).includes('study-plan/')) label = ['30-Day Study Plan', '30-दिन अध्ययन योजना'];
  if (!label) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 print:hidden"
    >
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13.5px]">
        <li>
          <button
            type="button"
            onClick={() => onNavigate({ tab: 'home', search: '' })}
            className="min-h-[36px] inline-flex items-center gap-1 font-semibold text-[#1D6FB8] hover:underline cursor-pointer touch-manipulation"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            {hi ? 'होम' : 'Home'}
          </button>
        </li>
        <li aria-hidden="true" className="text-[#98A2AD]">
          <ChevronRight className="w-4 h-4" />
        </li>
        <li aria-current="page" className="font-bold text-[#1C2733]">
          {hi ? label[1] : label[0]}
        </li>
      </ol>
    </nav>
  );
}
