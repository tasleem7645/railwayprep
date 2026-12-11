import React from 'react';
import { Home, CheckSquare, Compass, BookOpen, FileText } from 'lucide-react';

// Mobile bottom nav: Home · Tests · Options (big centre button opening the
// full-screen selector) · Notes · PYQs. Everything else lives in Explore.
export default function MobileBottomNav({
  activeTab,
  onSelectTab,
  onOpenExplore,
  lang = 'hi',
}) {
  const hi = lang !== 'en';
  const navItems = [
    { id: 'home', label: hi ? 'मुख्य पृष्ठ' : 'Home', icon: Home },
    { id: 'mock-tests', label: hi ? 'मॉक टेस्ट' : 'Tests', icon: CheckSquare },
    { id: 'explore', label: hi ? 'विकल्प' : 'Options', icon: Compass, centre: true },
    { id: 'super-coaching', label: hi ? 'नोट्स' : 'Notes', ariaLabel: hi ? 'गणित व नोट्स' : 'Maths and Notes', icon: BookOpen },
    { id: 'pyq-explorer', label: 'PYQ', icon: FileText },
  ];

  return (
    <nav
      aria-label="Mobile Quick Navigation"
      className="lg:hidden print:hidden fixed bottom-0 inset-x-0 z-[var(--rp-z-bottomnav)] bg-[var(--rp-surface)] border-t border-[var(--rp-border)] px-2 pt-1 pb-[calc(0.4rem+env(safe-area-inset-bottom))] shadow-[0_-1px_3px_rgba(16,42,67,0.08)]"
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
                aria-label={hi ? 'सभी विकल्प खोलें — मॉक टेस्ट, नोट्स, PYQ व उपकरण देखें' : 'Open all options — view mock tests, notes, PYQs and tools'}
                className="rp-press relative min-h-[56px] min-w-0 px-0.5 flex flex-col items-center justify-end cursor-pointer touch-manipulation"
              >
                <span className="w-12 h-12 -mt-5 rounded-full bg-[#F06414] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(240,100,20,0.45)] border-4 border-white">
                  <Icon aria-hidden="true" className="w-6 h-6 stroke-[2.2]" />
                </span>
                <span className="text-[11.5px] mt-0.5 leading-none font-extrabold text-[#C24E0A] truncate max-w-full">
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
              <Icon aria-hidden="true" className={`w-5 h-5 transition-transform duration-200 ${active ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
              <span className="text-[11.5px] mt-0.5 leading-none truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
