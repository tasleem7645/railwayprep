import React, { useEffect, useState } from 'react';
import {
  Home, ClipboardList, FileText, BookOpen, CalendarCheck, Trophy, PenLine,
  KeyRound, Wrench, HelpCircle, Newspaper, Megaphone, IndianRupee, Moon,
  Languages, Crown, Phone, Settings, ArrowLeftRight, X, Sparkles, LogIn,
} from 'lucide-react';
import { PYQ_COUNT_LABEL, TEST_COUNT_LABEL } from '../constants';

const DARK_KEY = 'railwayprep_sidepanel_dark_v1';

/**
 * Left side panel (drawer) opened from the header hamburger.
 * Structure: profile header, Study section, More section, honest-counts
 * footer. Every row navigates to a real page/view through the app's
 * existing navigation handlers. Dark toggle styles the drawer itself
 * (the site design is light-only) and persists the choice.
 */
export default function SidePanel({
  open,
  onClose,
  user = null,
  profile = null,
  hasPassPro = false,
  selectedLang = 'en',
  setSelectedLang,
  onNavigate,
  onOpenAuth,
  onOpenDashboard,
  onOpenPassPro,
  onOpenMistakes,
}) {
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem(DARK_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  const toggleDark = () => {
    setDark((d) => {
      try {
        localStorage.setItem(DARK_KEY, d ? '0' : '1');
      } catch {}
      return !d;
    });
  };

  const go = (action) => {
    onClose();
    if (onNavigate) onNavigate(action);
  };
  const run = (fn) => {
    onClose();
    if (fn) fn();
  };
  const goLeaderboard = () => {
    onClose();
    if (onNavigate) onNavigate({ tab: 'home', search: '' });
    // Leaderboard lives on the home page (StudentRetentionHub card).
    window.setTimeout(() => {
      document.getElementById('rp-leaderboard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 450);
  };
  const askDoubt = () => {
    onClose();
    window.dispatchEvent(new CustomEvent('railwayprep:open-ai-saarthi'));
  };
  const openAccount = () => run(user ? onOpenDashboard : onOpenAuth);

  const displayName = profile?.full_name || user?.email?.split('@')[0] || '';
  const initials = (displayName || 'RP')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');

  const panel = dark ? 'bg-[#10151F] text-slate-100' : 'bg-white text-[#1C2733]';
  const sectionLabel = dark ? 'text-slate-300' : 'text-[#5B6570]';
  const rowHover = dark ? 'hover:bg-[#1A2334]' : 'hover:bg-[#EEF4FB]';
  const iconColor = dark ? 'text-[#FF9E5E]' : 'text-[#102A43]';
  const muted = dark ? 'text-slate-300' : 'text-[#5B6570]';
  const border = dark ? 'border-[#26324A]' : 'border-[#DFE3E8]';

  const Row = ({ icon: Icon, label, right, onClick }) => (
    <button
      type="button"
      onClick={onClick}
      className={`w-full min-h-[52px] sm:min-h-[60px] sm:max-xl:min-h-[68px] flex items-center gap-3.5 sm:gap-4 sm:max-xl:gap-5 px-5 sm:px-6 sm:max-xl:px-7 py-3 sm:py-4 sm:max-xl:py-5 text-left cursor-pointer transition-colors ${rowHover}`}
    >
      <Icon className={`w-6 h-6 sm:w-7 sm:h-7 sm:max-xl:w-8 sm:max-xl:h-8 shrink-0 ${iconColor}`} aria-hidden="true" />
      <span className={`text-[15.5px] sm:text-[17px] font-bold leading-snug ${dark ? 'text-slate-100' : 'text-[#1C2733]'}`}>{label}</span>
      {right}
    </button>
  );
  const badge = (text) => (
    <span className={`ml-auto text-[13px] sm:text-[14px] font-bold whitespace-nowrap ${muted}`}>{text}</span>
  );
  const earn = (text) => (
    <span className="ml-auto text-[13px] sm:text-[14px] font-extrabold whitespace-nowrap text-[#C24E0A]">{text}</span>
  );

  return (
    <div
      className={`fixed inset-0 z-[var(--rp-z-drawer)] print:hidden ${open ? '' : 'pointer-events-none'}`}
      aria-hidden={!open}
    >
      {/* Overlay */}
      <button
        type="button"
        aria-label="Close side panel"
        onClick={onClose}
        className={`absolute inset-0 bg-[#041024]/55 transition-opacity duration-300 cursor-pointer ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
        tabIndex={open ? 0 : -1}
      />
      {/* Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="RailwayPrep menu"
        className={`absolute left-0 top-0 bottom-0 w-[88vw] max-w-[350px] sm:max-w-[430px] sm:max-xl:w-[90vw] sm:max-xl:max-w-[500px] overflow-y-auto shadow-[20px_0_50px_rgba(0,0,0,0.3)] transition-transform duration-300 ${panel} ${dark ? 'rp-keep-dark' : ''} ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Profile header */}
        <div className="relative bg-gradient-to-br from-[#0A1F44] to-[#16407F] text-white px-5 sm:px-6 sm:max-xl:px-7 pt-6 sm:pt-7 sm:max-xl:pt-8 pb-5 sm:pb-6 sm:max-xl:pb-7">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close side panel"
            className="absolute right-3.5 top-3.5 w-9 h-9 sm:w-10 sm:h-10 sm:max-xl:w-12 sm:max-xl:h-12 rounded-full border border-white/40 flex items-center justify-center cursor-pointer hover:bg-white/10"
          >
            <X className="w-4.5 h-4.5 sm:w-5 sm:h-5 sm:max-xl:w-6 sm:max-xl:h-6" aria-hidden="true" />
          </button>
          <div className="relative w-16 h-16 sm:w-[72px] sm:h-[72px] sm:max-xl:w-20 sm:max-xl:h-20">
            <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] sm:max-xl:w-20 sm:max-xl:h-20 rounded-2xl flex items-center justify-center text-[22px] sm:text-[25px] sm:max-xl:text-[28px] font-extrabold text-white" style={{ background: 'linear-gradient(135deg,#F06414,#FF9E5E)' }}>
              {user ? initials : 'RP'}
            </div>
            {hasPassPro && (
              <span className="absolute -right-2 -bottom-1.5 bg-white text-[#102A43] text-[10px] sm:max-xl:text-[12px] font-extrabold px-1.5 sm:max-xl:px-2 py-0.5 sm:max-xl:py-1 rounded-md">
                PASS
              </span>
            )}
          </div>
          {user ? (
            <>
              <div className="mt-3.5 text-[20px] sm:text-[23px] font-extrabold tracking-tight leading-tight truncate">
                {displayName}
              </div>
              <div className="text-[13px] sm:text-[14.5px] font-semibold leading-relaxed" style={{ color: '#C8D7F2' }}>
                {hasPassPro ? 'Pass Pro Member' : 'Free Account'}
                <br />
                Goal: RRB Selection
              </div>
              <button
                type="button"
                onClick={openAccount}
                className="mt-2 text-[13.5px] sm:text-[15px] font-extrabold text-[#7DB4FF] hover:underline cursor-pointer"
              >
                User Settings
              </button>
            </>
          ) : (
            <>
              <div className="mt-3.5 text-[20px] sm:text-[23px] font-extrabold tracking-tight leading-tight">
                RailwayPrep
              </div>
              <div className="text-[13px] sm:text-[14.5px] font-semibold leading-relaxed" style={{ color: '#C8D7F2' }}>
                Goal: Your RRB Selection
                <br />
                Free mock — no card needed
              </div>
              <button
                type="button"
                onClick={() => run(onOpenAuth)}
                className="mt-3 inline-flex items-center gap-1.5 bg-[#F06414] hover:bg-[#D9570D] text-white text-sm sm:text-base font-extrabold px-4 sm:px-5 sm:max-xl:px-6 py-2.5 sm:py-3 sm:max-xl:py-3.5 rounded-lg cursor-pointer"
              >
                <LogIn className="w-4 h-4 sm:max-xl:w-5 sm:max-xl:h-5" aria-hidden="true" /> Login / Start Free
              </button>
            </>
          )}
        </div>

        {/* Study */}
        <div className={`px-5 sm:px-6 sm:max-xl:px-7 pt-4 sm:pt-5 sm:max-xl:pt-6 pb-1 text-[11.5px] sm:text-[12.5px] font-extrabold uppercase tracking-[0.12em] ${sectionLabel}`}>
          Study
        </div>
        <Row icon={Home} label="Home" onClick={() => go({ tab: 'home', search: '' })} />
        <Row
          icon={ClipboardList}
          label="Mock Tests"
          right={badge(TEST_COUNT_LABEL)}
          onClick={() => go({ tab: 'mock-tests', search: '' })}
        />
        <Row
          icon={FileText}
          label="PYQs"
          right={badge(PYQ_COUNT_LABEL)}
          onClick={() => go({ tab: 'pyq-explorer', search: '' })}
        />
        <Row
          icon={BookOpen}
          label="Smart Notes"
          onClick={() => go({ tab: 'super-coaching', hubMode: 'home' })}
        />
        <Row
          icon={CalendarCheck}
          label="Daily Quiz"
          right={earn('Today')}
          onClick={() => go({ tab: 'daily-quiz', search: '' })}
        />
        <Row icon={Trophy} label="Leaderboard" onClick={goLeaderboard} />
        <Row icon={PenLine} label="Mistake Diary" onClick={() => run(onOpenMistakes)} />
        <Row
          icon={KeyRound}
          label="Answer Key Checker"
          onClick={() => go({ tab: 'tools/rrb-answer-key-calculator', search: '' })}
        />
        <Row icon={Wrench} label="Free Tools" onClick={() => go({ tab: 'tools', search: '' })} />

        {/* More */}
        <div className={`px-5 sm:px-6 sm:max-xl:px-7 pt-4 sm:pt-5 sm:max-xl:pt-6 pb-1 text-[11.5px] sm:text-[12.5px] font-extrabold uppercase tracking-[0.12em] ${sectionLabel}`}>
          More
        </div>
        <div className="w-full min-h-[52px] sm:min-h-[60px] sm:max-xl:min-h-[68px] flex items-center gap-3.5 sm:gap-4 sm:max-xl:gap-5 px-5 sm:px-6 sm:max-xl:px-7 py-3 sm:py-4 sm:max-xl:py-5">
          <HelpCircle className={`w-6 h-6 sm:w-7 sm:h-7 sm:max-xl:w-8 sm:max-xl:h-8 shrink-0 ${iconColor}`} aria-hidden="true" />
          <span className={`text-[15.5px] sm:text-[17px] font-bold ${dark ? 'text-slate-100' : 'text-[#1C2733]'}`}>Doubts</span>
          <button
            type="button"
            onClick={askDoubt}
            className="ml-auto inline-flex items-center gap-1 bg-[#1D6FB8] hover:bg-[#185C99] text-white text-[13px] sm:text-[14.5px] font-extrabold px-3 sm:px-4 sm:max-xl:px-5 py-2.5 sm:py-3 sm:max-xl:py-3.5 whitespace-nowrap rounded-lg cursor-pointer"
          >
            Ask a Doubt <Sparkles className="w-3.5 h-3.5 sm:max-xl:w-[18px] sm:max-xl:h-[18px]" aria-hidden="true" />
          </button>
        </div>
        <Row
          icon={Newspaper}
          label="Daily Current Affairs"
          onClick={() => go({ tab: selectedLang === 'hi' ? 'hi/current-affairs' : 'current-affairs', search: '' })}
        />
        <Row
          icon={Megaphone}
          label="Vacancy, Admit Card & Result"
          onClick={() => go({ tab: 'tools/rrb-admit-card-links', search: '' })}
        />
        <Row
          icon={IndianRupee}
          label="Refer & Earn Points"
          right={earn('Start Earning!')}
          onClick={() => go({ tab: 'contribute', search: '' })}
        />
        <div className="w-full min-h-[52px] sm:min-h-[60px] sm:max-xl:min-h-[68px] flex items-center gap-3.5 sm:gap-4 sm:max-xl:gap-5 px-5 sm:px-6 sm:max-xl:px-7 py-3 sm:py-4 sm:max-xl:py-5">
          <Moon className={`w-6 h-6 sm:w-7 sm:h-7 sm:max-xl:w-8 sm:max-xl:h-8 shrink-0 ${iconColor}`} aria-hidden="true" />
          <span className={`text-[15.5px] sm:text-[17px] font-bold ${dark ? 'text-slate-100' : 'text-[#1C2733]'}`}>Dark Theme</span>
          <button
            type="button"
            role="switch"
            aria-checked={dark}
            aria-label="Dark theme for side panel"
            onClick={toggleDark}
            className={`ml-auto relative w-[52px] h-[29px] sm:w-[58px] sm:h-[32px] sm:max-xl:w-[66px] sm:max-xl:h-[36px] rounded-full transition-colors cursor-pointer shrink-0 ${
              dark ? 'bg-[#1D6FB8]' : 'bg-[#CBD8EC]'
            }`}
          >
            <span
              className={`absolute top-[3px] w-[23px] h-[23px] sm:w-[26px] sm:h-[26px] sm:max-xl:w-[30px] sm:max-xl:h-[30px] rounded-full bg-white shadow transition-all ${
                dark ? 'left-[26px] sm:left-[29px] sm:max-xl:left-[33px]' : 'left-[3px]'
              }`}
            />
          </button>
          <span className={`text-[13px] sm:text-[14px] font-extrabold ${muted}`}>{dark ? 'ON' : 'OFF'}</span>
        </div>
        <Row
          icon={Languages}
          label="Language"
          right={badge(selectedLang === 'hi' ? 'Hindi' : 'English')}
          onClick={() => setSelectedLang && setSelectedLang(selectedLang === 'hi' ? 'en' : 'hi')}
        />
        <Row
          icon={Crown}
          label="Promo — Pass Pro ₹49/Year"
          onClick={() => go({ tab: 'pricing', search: '' })}
        />
        <Row
          icon={Phone}
          label="Support"
          onClick={() => go({ tab: 'contact-us', search: '' })}
        />
        <Row icon={Settings} label="Settings" onClick={openAccount} />
        <Row
          icon={ArrowLeftRight}
          label="Transactions"
          onClick={() => (user ? run(onOpenDashboard) : go({ tab: 'pricing', search: '' }))}
        />

        {/* Footer: honest counts only */}
        <div className={`border-t ${border} mt-3 px-5 sm:px-6 sm:max-xl:px-7 py-4 sm:py-5 sm:max-xl:py-6 text-[14px] sm:text-[15.5px] font-bold leading-[1.9] ${muted}`}>
          <span className="text-[#C24E0A] font-extrabold">{TEST_COUNT_LABEL}</span> Mock Tests
          <br />
          <span className="text-[#C24E0A] font-extrabold">{PYQ_COUNT_LABEL}</span> PYQs
          <br />
          Struggle → Practice → Improve →{' '}
          <span className="text-[#C24E0A] font-extrabold">Success</span>
        </div>
      </aside>
    </div>
  );
}
