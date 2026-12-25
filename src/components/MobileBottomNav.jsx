import React from 'react';
import { examFromGoal } from './navigation/navData';
import { examById, prefIdToMockExamKey } from '../utils/examPreferences';
import { Home, CheckSquare, Compass, BookOpen, FileText } from 'lucide-react';

// Mobile bottom nav: Home · Mocks · Explore (big centre button opening the
// full-screen selector) · Notes · PYQs. Always honours the student's chosen
// exams (Railway OR SSC) without truncating labels on 360px phones.
export default function MobileBottomNav({
  activeTab,
  onSelectTab,
  onOpenExplore,
  selectedGoal = '',
  examPreferences = [],
}) {
  const firstPref = Array.isArray(examPreferences) && examPreferences.length ? examPreferences[0] : null;
  const firstPrefMeta = firstPref ? examById(firstPref) : null;
  const firstPrefMockKey = firstPref ? prefIdToMockExamKey(firstPref) : null;
  const exam = examFromGoal(selectedGoal);
  const mocksLabel = firstPrefMockKey || exam.testSearch ? 'Mocks' : 'Sets';
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    {
      id: 'mock-tests',
      label: mocksLabel,
      ariaLabel: firstPrefMeta ? `Mock Tests — ${firstPrefMeta.label}` : 'Mock Tests',
      icon: CheckSquare,
    },
    { id: 'explore', label: 'Explore', icon: Compass, centre: true },
    { id: 'super-coaching', label: 'Notes', ariaLabel: 'Notes — Maths and NCERT chapters', icon: BookOpen },
    { id: 'pyq-explorer', label: 'PYQs', ariaLabel: 'PYQ Practice — Previous year questions', icon: FileText },
  ];

  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="md:hidden print:hidden fixed bottom-0 inset-x-0 z-[var(--rp-z-bottomnav)] bg-[var(--rp-surface)] border-t border-[var(--rp-border)] px-1.5 pt-1 pb-[calc(0.4rem+env(safe-area-inset-bottom))] shadow-[0_-1px_3px_rgba(16,42,67,0.08)]"
    >
      <div className="grid grid-cols-5 items-end max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          if (item.centre) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenExplore?.()}
                aria-label="Explore — view mock tests, notes, PYQ practice and tools"
                className="rp-press relative min-h-[56px] min-w-0 px-0.5 flex flex-col items-center justify-end cursor-pointer touch-manipulation"
              >
                <span className="w-12 h-12 -mt-5 rounded-full bg-[#C24E0A] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(194,78,10,0.35)] border-4 border-white dark:border-[#141822]">
                  <Icon aria-hidden="true" className="w-6 h-6 stroke-[2.2]" />
                </span>
                <span className="text-[11.5px] mt-0.5 leading-none font-extrabold text-[#C24E0A] dark:text-[#FB923C] truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          }
          const active = activeTab === item.id
            || (item.id === 'super-coaching' && String(activeTab).startsWith('notes'))
            || (item.id === 'pyq-explorer' && String(activeTab).startsWith('pyq/'));
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`rp-press relative min-h-[52px] min-w-0 px-0.5 flex flex-col items-center justify-center py-1 rounded-md transition-colors cursor-pointer touch-manipulation ${
                active
                  ? 'text-[#C24E0A] dark:text-[#FB923C] font-bold bg-[#FFF3EC] dark:bg-[#EA580C]/15'
                  : 'text-[#5B6570] dark:text-[#94A3B8] hover:text-[#1C2733] dark:hover:text-[#F8FAFC] font-medium'
              }`}
              aria-label={item.ariaLabel || item.label}
              aria-current={active ? 'page' : undefined}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-7 h-0.5 rounded-full bg-[#C24E0A] dark:bg-[#FB923C]"
                />
              )}
              <Icon aria-hidden="true" className={`w-5 h-5 transition-transform duration-200 ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
              <span className="text-[11.5px] mt-0.5 leading-none truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
