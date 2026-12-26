import React from 'react';
import { Home, CheckSquare, FileText, Calculator, Crown } from 'lucide-react';

// Sticky Mobile Bottom Navigation Bar (44px+ touch targets, Shadcn Slate/Zinc aesthetic):
// Home · Mocks · PYQ SRS · Rank Tools · Pass ₹49
export default function MobileBottomNav({
  activeTab,
  onSelectTab,
  onOpenExplore,
}) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'mock-tests', label: 'Mocks', icon: CheckSquare },
    { id: 'pyq-explorer', label: 'PYQ SRS', icon: FileText },
    { id: 'tools/rrb-answer-key-calculator', label: 'Rank Tools', icon: Calculator },
    { id: 'pricing', label: 'Pass ₹49', icon: Crown, highlight: true },
  ];

  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="md:hidden print:hidden fixed bottom-0 inset-x-0 z-[var(--rp-z-bottomnav)] bg-white/95 dark:bg-[#09090B]/95 backdrop-blur-md border-t border-[#E2E8F0] dark:border-[#27272A] px-1 pt-1 pb-[calc(0.4rem+env(safe-area-inset-bottom))] shadow-[0_-2px_10px_rgba(15,23,42,0.06)]"
    >
      <div className="grid grid-cols-5 items-center max-w-md mx-auto gap-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            activeTab === item.id ||
            (item.id === 'pyq-explorer' && String(activeTab).startsWith('pyq/')) ||
            (item.id === 'tools/rrb-answer-key-calculator' && String(activeTab).includes('answer-key'));
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'tools/rrb-answer-key-calculator' && active && onOpenExplore) {
                  onOpenExplore();
                  return;
                }
                onSelectTab(item.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-current={active ? 'page' : undefined}
              className={`relative min-h-[48px] min-w-0 px-0.5 flex flex-col items-center justify-center rounded-xl transition-colors cursor-pointer touch-manipulation ${
                active
                  ? 'text-[#2563EB] dark:text-[#60A5FA] font-bold bg-[#EFF6FF] dark:bg-[#2563EB]/15'
                  : item.highlight
                    ? 'text-[#B45309] dark:text-[#FCD34D] font-bold'
                    : 'text-[#475569] dark:text-[#A1A1AA] hover:text-[#0F172A] dark:hover:text-white font-medium'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-[#2563EB] dark:bg-[#60A5FA]"
                />
              )}
              <Icon aria-hidden="true" className={`w-5 h-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.9]'}`} />
              <span className="text-[10.5px] mt-0.5 leading-none truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
