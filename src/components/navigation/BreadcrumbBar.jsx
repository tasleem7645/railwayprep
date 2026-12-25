import React from 'react';
import { ChevronRight, Home } from 'lucide-react';

// Compact "where am I" bar for inner pages that don't render their own
// breadcrumb (exam/cutoff/zone/guide/tool/test/PYQ pages already do).
// UI chrome is professional English even on Hindi content pages.
const LABELS = {
  'super-coaching': 'Notes',
  notes: 'Notes',
  'live-tests': 'Live Tests',
  leaderboard: 'Leaderboard',
  'daily-quiz': 'Daily Quiz',
  'hi/daily-quiz': 'Daily Quiz (Hindi)',
  'current-affairs': 'Current Affairs',
  'hi/current-affairs': 'Current Affairs (Hindi)',
  syllabus: 'Syllabus & Vacancies',
  pricing: 'Plans & Pricing',
  books: 'Recommended Books',
  'free-pdfs': 'Free Notes PDFs',
  'group-test': 'Group Test',
  'railway-updates': 'Railway Updates',
  'ssc-updates': 'SSC Updates',
  support: 'Help & Support',
  'cutoff-predictor': 'Cutoff Predictor',
  'shift-wise-marks-analysis': 'Shift-wise Analysis',
  'ai-personal-mock': 'My Personal Mock',
  hi: 'Hindi Home',
};

export default function BreadcrumbBar({ activeTab, onNavigate }) {
  let label = LABELS[activeTab];
  if (!label && String(activeTab).startsWith('notes/')) label = 'Subject Notes';
  if (!label && String(activeTab).includes('study-plan/')) label = '30-Day Study Plan';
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
            className="min-h-[44px] inline-flex items-center gap-1 font-semibold text-[#1D6FB8] dark:text-[#38BDF8] hover:underline cursor-pointer touch-manipulation"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            Home
          </button>
        </li>
        <li aria-hidden="true" className="text-[#98A2AD] dark:text-slate-500">
          <ChevronRight className="w-4 h-4" />
        </li>
        <li aria-current="page" className="font-bold text-[#1C2733] dark:text-[#F8FAFC]">
          {label}
        </li>
      </ol>
    </nav>
  );
}
