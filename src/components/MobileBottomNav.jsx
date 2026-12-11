import React from 'react';
import { Home, CheckSquare, Search, Zap, BookOpen } from 'lucide-react';

export default function MobileBottomNav({
  activeTab,
  onSelectTab,
}) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'mock-tests', label: 'Tests', icon: CheckSquare },
    { id: 'super-coaching', label: 'Notes', ariaLabel: 'Maths and Notes', icon: BookOpen, hot: true },
    { id: 'pyq-explorer', label: 'PYQs', icon: Search },
    { id: 'daily-quiz', label: 'Quiz', icon: Zap },
  ];

  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="lg:hidden print:hidden fixed bottom-0 inset-x-0 z-[var(--rp-z-bottomnav)] bg-[var(--rp-surface)] border-t border-[var(--rp-border)] px-2 pt-1 pb-[calc(0.4rem+env(safe-area-inset-bottom))] shadow-[0_-1px_3px_rgba(16,42,67,0.08)]"
    >
      <div className="grid grid-cols-5 items-center max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectTab(item.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`rp-press relative min-h-[48px] min-w-0 px-0.5 flex flex-col items-center justify-center py-1 rounded-md transition-colors cursor-pointer touch-manipulation ${
                active
                  ? 'text-[#F06414] font-bold bg-[#FFF3EC]'
                  : 'text-[#5B6570] hover:text-[#1C2733] font-medium'
              }`}
              aria-label={item.ariaLabel || item.label}
              aria-current={active ? 'page' : undefined}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-7 h-0.5 rounded-full bg-[#F06414]"
                />
              )}
              {item.hot && (
                <span aria-hidden="true" className="absolute top-0.5 right-1.5 px-1 py-0 rounded-sm bg-[#F06414] text-white text-[8px] font-bold leading-tight">
                  NEW
                </span>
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
