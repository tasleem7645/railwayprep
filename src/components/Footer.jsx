import React from 'react';
import {
  FileText,
  Send,
  AlertCircle,
  Bookmark,
  CheckSquare,
  Crown,
  Mail,
  Info,
  BarChart3,
  ArrowUpRight,
} from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';

export default function Footer({
  onOpenPassPro,
  onOpenLegalModal,
  onOpenMistakes,
  onNavigateTab,
}) {
  const { community, payments } = MONETIZATION_CONFIG;

  const handleNav = (tab, filter = null) => {
    if (onNavigateTab) {
      onNavigateTab(tab, filter);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAnchorNav = (e, tab, filter = null) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      handleNav(tab, filter);
    }
  };

  return (
    <footer className="rp-navy-chrome rp-footer-navy print:hidden border-t border-[#0D2238] text-slate-300 text-[14px] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-9 pb-24 lg:py-9">
        {/* Top Architectural 4-Column Directory (Balanced Heights per Footer.design) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Col 1: Brand Identity & Status */}
          <div className="lg:col-span-4 space-y-3.5">
            <a
              href="/"
              onClick={(e) => handleAnchorNav(e, 'home')}
              className="flex items-center gap-2.5 cursor-pointer group w-fit"
            >
              <img
                src="/logo.webp"
                alt="RailwayPrep PRO"
                width="36"
                height="36"
                loading="lazy"
                className="w-9 h-9 rounded-lg object-cover border border-white/25 shadow-md "
              />
              <div>
                <span className="font-display text-base font-extrabold text-white group-hover:text-white transition-colors block leading-none">
                  RailwayPrep PRO
                </span>
                <span className="text-[10px] font-mono text-slate-400 mt-1 block">
                  railwayprep.com
                </span>
              </div>
            </a>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              India&apos;s dedicated computer-based exam simulator, Digialm answer key analyzer, and bilingual NCERT Science revision portal for RRB aspirants.
            </p>

            {/* Live Portal Status Indicator */}
            <div className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-white/5 border border-white/10 text-[12px] text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F06414] shrink-0" />
              <span>21 RRB zones · 1,075+ CBT mock tests</span>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <a
                href="/about-us"
                onClick={(e) => handleAnchorNav(e, 'about-us')}
                className="inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-white font-bold transition-colors"
              >
                <Info className="w-3.5 h-3.5 text-slate-400" />
                <span>About Us</span>
              </a>
              <span aria-hidden="true" className="text-slate-500">•</span>
              <a
                href="/pricing"
                onClick={(e) => handleAnchorNav(e, 'pricing')}
                className="inline-flex items-center gap-1 text-[11px] text-[#FF9E5E] font-bold hover:underline"
              >
                <Crown className="w-3.5 h-3.5 text-[#FF9E5E]" />
                <span>Pass Pro ₹{payments.passProPrice}/Yr</span>
              </a>
            </div>
          </div>

          {/* Col 2: Exams & Mock Series */}
          <div className="lg:col-span-2">
            <h3 className="font-bold text-white text-[11px] uppercase tracking-wider mb-2.5">
              Exams &amp; Mocks
            </h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="/mock-tests"
                  onClick={(e) => handleAnchorNav(e, 'mock-tests', { year: 'all' })}
                  className="hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>1,075+ CBT Mocks</span>
                </a>
              </li>
              <li>
                <a
                  href="/rrb-alp"
                  onClick={(e) => handleAnchorNav(e, 'rrb-alp')}
                  className="hover:text-white transition-colors block"
                >
                  RRB ALP (2026 / 2025)
                </a>
              </li>
              <li>
                <a
                  href="/rrb-technician"
                  onClick={(e) => handleAnchorNav(e, 'rrb-technician')}
                  className="hover:text-white transition-colors block"
                >
                  Technician Gr I &amp; III
                </a>
              </li>
              <li>
                <a
                  href="/rrb-ntpc"
                  onClick={(e) => handleAnchorNav(e, 'rrb-ntpc')}
                  className="hover:text-white transition-colors block"
                >
                  RRB NTPC (Grad &amp; UG)
                </a>
              </li>
              <li>
                <a
                  href="/rrb-group-d"
                  onClick={(e) => handleAnchorNav(e, 'rrb-group-d')}
                  className="hover:text-white transition-colors block"
                >
                  RRB Group D (Level-1)
                </a>
              </li>
              <li>
                <a
                  href="/rrb-rpf"
                  onClick={(e) => handleAnchorNav(e, 'rrb-rpf')}
                  className="hover:text-white transition-colors block"
                >
                  RPF SI &amp; Constable
                </a>
              </li>
              <li>
                <a
                  href="/rrb-je"
                  onClick={(e) => handleAnchorNav(e, 'rrb-je')}
                  className="hover:text-white transition-colors block"
                >
                  RRB JE (Junior Engineer)
                </a>
              </li>
              <li>
                <a
                  href="/daily-quiz"
                  onClick={(e) => handleAnchorNav(e, 'daily-quiz')}
                  className="hover:text-white transition-colors block"
                >
                  Daily Quiz (10 Questions)
                </a>
              </li>
              <li>
                <a
                  href="/pyq-explorer"
                  onClick={(e) => handleAnchorNav(e, 'pyq-explorer')}
                  className="hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <span>21,483+ PYQ Bank</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Visual Notes & Guides */}
          <div className="lg:col-span-3">
            <h3 className="font-bold text-white text-[11px] uppercase tracking-wider mb-2.5">
              Study Labs &amp; Guides
            </h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="/super-coaching"
                  onClick={(e) => handleAnchorNav(e, 'super-coaching')}
                  className="hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Maths &amp; Science Pro Studio</span>
                </a>
              </li>
              <li>
                <a
                  href="/notes"
                  onClick={(e) => handleAnchorNav(e, 'notes')}
                  className="hover:text-white transition-colors block"
                >
                  All 26 NCERT Chapter Notes
                </a>
              </li>
              {[['maths', 'Maths Notes'], ['science', 'Science Notes'], ['reasoning', 'Reasoning Notes'], ['general-awareness', 'General Awareness Notes']].map(([slug, label]) => (
                <li key={slug}>
                  <a
                    href={`/notes/${slug}`}
                    onClick={(e) => handleAnchorNav(e, `notes/${slug}`)}
                    className="hover:text-white transition-colors block"
                  >
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/tools/ncert-chapter-quiz"
                  onClick={(e) => handleAnchorNav(e, 'tools/ncert-chapter-quiz')}
                  className="hover:text-white transition-colors block"
                >
                  NCERT 26 Chapter PYQ Quizzer
                </a>
              </li>
              <li>
                <a
                  href="/guides"
                  onClick={(e) => handleAnchorNav(e, 'guides')}
                  className="hover:text-white transition-colors block"
                >
                  Exam &amp; Formula Study Guides
                </a>
              </li>
              <li>
                <a
                  href="/free-pdfs"
                  onClick={(e) => handleAnchorNav(e, 'free-pdfs')}
                  className="hover:text-white transition-colors block"
                >
                  Free Notes &amp; Formula PDF Hub
                </a>
              </li>
              <li>
                <a
                  href="/current-affairs"
                  onClick={(e) => handleAnchorNav(e, 'current-affairs')}
                  className="hover:text-white transition-colors block"
                >
                  Daily Current Affairs &amp; GK
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenMistakes && onOpenMistakes()}
                  className="hover:text-slate-200 text-left transition-colors cursor-pointer flex items-center gap-1.5 font-semibold text-slate-300"
                >
                  <Bookmark className="w-3.5 h-3.5  shrink-0" />
                  <span>गलती डायरी (Mistake Notebook)</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Smart Aspirant Tools & 21 RRBs */}
          <div className="lg:col-span-3">
            <h3 className="font-bold text-white text-[11px] uppercase tracking-wider mb-2.5">
              Smart Tools &amp; 21 RRBs
            </h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="/tools/rrb-paramedical-answer-key-calculator"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-paramedical-answer-key-calculator')}
                  className="hover:text-white transition-colors flex items-center gap-1.5 font-semibold text-slate-200"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F06414] shrink-0" />
                  <span>Paramedical 2026 Answer Key</span>
                </a>
              </li>
              <li><a href="/tools/free-railway-tools" onClick={(e) => handleAnchorNav(e, 'tools/free-railway-tools')} className="hover:text-white transition-colors block font-semibold text-slate-200">Free Railway Tools</a></li>
              <li><a href="/contribute" onClick={(e) => handleAnchorNav(e, 'contribute')} className="hover:text-white transition-colors block">Fix Questions, Earn Points</a></li>
              <li><a href="/open-question-bank" onClick={(e) => handleAnchorNav(e, 'open-question-bank')} className="hover:text-white transition-colors block">Open Question Bank</a></li>
              <li><a href="/daily-quiz-widget" onClick={(e) => handleAnchorNav(e, 'daily-quiz-widget')} className="hover:text-white transition-colors block">Daily Quiz Widget for Websites</a></li>
              <li><a href="/telegram-daily-question" onClick={(e) => handleAnchorNav(e, 'telegram-daily-question')} className="hover:text-white transition-colors block">Daily Question on Telegram</a></li>
              <li>
                <a
                  href="/tools/rrb-answer-key-calculator"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-answer-key-calculator')}
                  className="hover:text-white transition-colors block"
                >
                  RRB Answer Key Score Checker
                </a>
              </li>
              <li>
                <a
                  href="/tools/railway-pyq-weightage-repeated"
                  onClick={(e) => handleAnchorNav(e, 'tools/railway-pyq-weightage-repeated')}
                  className="hover:text-white transition-colors flex items-center gap-1.5"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-[#FF9E5E] shrink-0" />
                  <span>PYQ Weightage &amp; Top Repeats</span>
                </a>
              </li>
              <li>
                <a
                  href="/rrb"
                  onClick={(e) => handleAnchorNav(e, 'rrb')}
                  className="hover:text-white transition-colors block"
                >
                  All 21 RRB Zone Portals &amp; Cutoffs
                </a>
              </li>
              <li>
                <a
                  href="/tools/rrb-admit-card-links"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-admit-card-links')}
                  className="hover:text-white transition-colors block"
                >
                  Live Admit Card &amp; 21 RRB Links
                </a>
              </li>
              <li>
                <a
                  href="/tools/rrb-medical-eye-test-simulator"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-medical-eye-test-simulator')}
                  className="hover:text-white transition-colors block"
                >
                  A-1/A-2 Medical Eye &amp; DV Check
                </a>
              </li>
              <li>
                <a
                  href="/tools/alp-cbat-psycho-test"
                  onClick={(e) => handleAnchorNav(e, 'tools/alp-cbat-psycho-test')}
                  className="hover:text-white transition-colors block"
                >
                  ALP CBAT Psycho Simulator
                </a>
              </li>
              <li className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400 pt-0.5">
                <a
                  href="/tools/rrb-photo-signature-resizer"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-photo-signature-resizer')}
                  className="hover:text-white transition-colors"
                >
                  Photo Resizer
                </a>
                <span aria-hidden="true">•</span>
                <a
                  href="/tools/rrb-age-salary-calculator"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-age-salary-calculator')}
                  className="hover:text-white transition-colors"
                >
                  Age &amp; Salary
                </a>
                <span aria-hidden="true">•</span>
                <a
                  href="/tools/railway-flashcards"
                  onClick={(e) => handleAnchorNav(e, 'tools/railway-flashcards')}
                  className="hover:text-white transition-colors"
                >
                  Flashcards
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Community & Support Architectural Action Strip */}
        <div className="mt-7 p-4 rounded-lg bg-white/5 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="font-display text-sm font-bold text-white">
              Official Community &amp; Aspirant Support Desk
            </div>
            <p className="text-xs text-slate-400">
              Join {community.membersCount} for daily revision quizzes, 21-RRB PDF alerts &amp; direct support at{' '}
              <a href={`mailto:${community.emailContact}`} className="text-[#7FB3E0] hover:underline font-mono">
                {community.emailContact}
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={community.telegramAlertsChannelUrl || 'https://t.me/RRB_Alerts_Official'}
              target="_blank"
              rel="noopener noreferrer"
              className="rp-cta-primary inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 font-bold text-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Alerts ({community.telegramAlertsChannelName || '@RRB_Alerts_Official'})</span>
            </a>
            <a
              href={community.telegramChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-2 rounded-md bg-white/5 hover:bg-white/10 border border-white/20 text-white font-semibold text-xs transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Study ({community.telegramChannelName})</span>
            </a>
            <a
              href={community.telegramBotUrl || 'https://t.me/RailwayPrepOfficialBot'}
              target="_blank"
              rel="noopener noreferrer"
              className="rp-press inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-2 rounded-md bg-white/5 hover:bg-white/10 border border-white/20 text-slate-200 font-semibold text-xs transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Notes Bot</span>
              <ArrowUpRight className="w-3 h-3 opacity-75" />
            </a>
            <a
              href="/contact-us"
              onClick={(e) => handleAnchorNav(e, 'contact-us')}
              className="rp-press inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3.5 py-2 rounded-md bg-white/5 hover:bg-white/10 border border-white/20 text-slate-200 font-semibold text-xs transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span>Contact</span>
            </a>
          </div>
        </div>

        {/* Disclaimer Banner */}
        <div className="my-6 p-3.5 rounded-lg bg-white/5 border border-white/10 text-[11px] text-slate-400 flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-[#FF9E5E] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Disclaimer:</strong> RailwayPrep PRO is an independent private educational portal. We are{' '}
            <strong>not affiliated with, associated with, or endorsed by</strong> the Ministry of Railways, Railway Recruitment Boards (RRBs), RDSO, any government organization, or Tata Consultancy Services (TCS / TCS iON). Official notices and recruitment forms should always be verified on government websites (indianrailways.gov.in).
          </p>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="pt-5 border-t border-white/10 flex flex-col lg:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <div>
            © {new Date().getFullYear()} RailwayPrep PRO. All Rights Reserved. Independent Educational Portal for Indian Railway Aspirants.
          </div>
          <nav aria-label="Footer legal and support links" className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2">
            <a
              href="/about-us"
              onClick={(e) => handleAnchorNav(e, 'about-us')}
              className="inline-flex items-center min-h-[28px] px-1 hover:text-white transition-colors"
            >
              About Us
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="/pricing"
              onClick={(e) => handleAnchorNav(e, 'pricing')}
              className="inline-flex items-center min-h-[28px] px-1 hover:text-white transition-colors font-semibold text-slate-300"
            >
              Pricing (₹{payments.passProPrice})
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="/privacy-policy"
              onClick={(e) => handleAnchorNav(e, 'privacy-policy')}
              className="inline-flex items-center min-h-[28px] px-1 hover:text-white transition-colors"
            >
              Privacy Policy
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="/terms-and-conditions"
              onClick={(e) => handleAnchorNav(e, 'terms-and-conditions')}
              className="inline-flex items-center min-h-[28px] px-1 hover:text-white transition-colors"
            >
              Terms &amp; Conditions
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="/refund-policy"
              onClick={(e) => handleAnchorNav(e, 'refund-policy')}
              className="inline-flex items-center min-h-[28px] px-1 hover:text-white transition-colors"
            >
              Refund Policy
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="/shipping-policy"
              onClick={(e) => handleAnchorNav(e, 'shipping-policy')}
              className="inline-flex items-center min-h-[28px] px-1 hover:text-white transition-colors"
            >
              Digital Delivery
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="/disclaimer"
              onClick={(e) => handleAnchorNav(e, 'disclaimer')}
              className="inline-flex items-center min-h-[28px] px-1 hover:text-white transition-colors"
            >
              Disclaimer
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="/contact-us"
              onClick={(e) => handleAnchorNav(e, 'contact-us')}
              className="inline-flex items-center min-h-[28px] px-1 hover:text-white transition-colors"
            >
              Contact Us
            </a>
            {onOpenLegalModal && (
              <>
                <span aria-hidden="true">•</span>
                <button
                  type="button"
                  onClick={() => onOpenLegalModal('privacy')}
                  className="inline-flex items-center min-h-[28px] px-1 hover:text-white transition-colors cursor-pointer text-slate-300"
                >
                  Quick Policy Viewer
                </button>
              </>
            )}
          </nav>
        </div>

      </div>
    </footer>
  );
}
