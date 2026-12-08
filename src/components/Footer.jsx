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
    <footer className="print:hidden bg-[#050811] border-t border-slate-800/80 text-slate-400 text-xs relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 lg:py-12">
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
                className="w-9 h-9 rounded-lg object-cover border border-teal-500/40 shadow-md group-hover:scale-105 transition-transform"
              />
              <div>
                <span className="font-display text-base font-extrabold text-white group-hover:text-teal-400 transition-colors block leading-none">
                  RailwayPrep PRO
                </span>
                <span className="text-[10px] font-mono text-teal-400/90 mt-1 block">
                  railwayprep.com
                </span>
              </div>
            </a>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              India&apos;s dedicated computer-based exam simulator, Digialm answer key analyzer, and bilingual NCERT Science revision portal for RRB aspirants.
            </p>

            {/* Live Portal Status Indicator */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-[11px] font-semibold text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <span>21 RRBs Live • 1,075+ CBT Shifts Ready</span>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <a
                href="/about-us"
                onClick={(e) => handleAnchorNav(e, 'about-us')}
                className="inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-teal-300 font-bold transition-colors"
              >
                <Info className="w-3.5 h-3.5 text-teal-400" />
                <span>About Us</span>
              </a>
              <span aria-hidden="true" className="text-slate-700">•</span>
              <a
                href="/pricing"
                onClick={(e) => handleAnchorNav(e, 'pricing')}
                className="inline-flex items-center gap-1 text-[11px] text-amber-400 font-bold hover:underline"
              >
                <Crown className="w-3.5 h-3.5 fill-amber-400" />
                <span>Pass Pro ₹{payments.passProPrice}/Yr</span>
              </a>
            </div>
          </div>

          {/* Col 2: Exams & Mock Series */}
          <div className="lg:col-span-2">
            <h3 className="font-bold text-white text-[11px] uppercase tracking-wider mb-3.5">
              Exams &amp; Mocks
            </h3>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="/mock-tests"
                  onClick={(e) => handleAnchorNav(e, 'mock-tests', { year: 'all' })}
                  className="hover:text-teal-300 transition-colors flex items-center gap-1.5"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  <span>1,075+ CBT Mocks</span>
                </a>
              </li>
              <li>
                <a
                  href="/mock-tests"
                  onClick={(e) => handleAnchorNav(e, 'mock-tests', { year: 'alp' })}
                  className="hover:text-teal-300 transition-colors block"
                >
                  RRB ALP (2026 / 2025)
                </a>
              </li>
              <li>
                <a
                  href="/syllabus"
                  onClick={(e) => handleAnchorNav(e, 'syllabus', { examId: 'tech_02_2026' })}
                  className="hover:text-teal-300 transition-colors block"
                >
                  Technician Gr I &amp; III
                </a>
              </li>
              <li>
                <a
                  href="/syllabus"
                  onClick={(e) => handleAnchorNav(e, 'syllabus', { examId: 'ntpc_grad_06_2026' })}
                  className="hover:text-teal-300 transition-colors block"
                >
                  RRB NTPC (Grad &amp; UG)
                </a>
              </li>
              <li>
                <a
                  href="/syllabus"
                  onClick={(e) => handleAnchorNav(e, 'syllabus', { examId: 'groupd_09_2025' })}
                  className="hover:text-teal-300 transition-colors block"
                >
                  RRB Group D (Level-1)
                </a>
              </li>
              <li>
                <a
                  href="/syllabus"
                  onClick={(e) => handleAnchorNav(e, 'syllabus', { examId: 'rpf_si_constable' })}
                  className="hover:text-teal-300 transition-colors block"
                >
                  RPF SI &amp; Constable
                </a>
              </li>
              <li>
                <a
                  href="/pyq-explorer"
                  onClick={(e) => handleAnchorNav(e, 'pyq-explorer')}
                  className="hover:text-teal-300 transition-colors flex items-center gap-1.5"
                >
                  <span>21,483+ PYQ Bank</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Visual Notes & Guides */}
          <div className="lg:col-span-3">
            <h3 className="font-bold text-white text-[11px] uppercase tracking-wider mb-3.5">
              Study Labs &amp; Guides
            </h3>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="/super-coaching"
                  onClick={(e) => handleAnchorNav(e, 'super-coaching')}
                  className="hover:text-teal-300 transition-colors flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>Maths &amp; Science Pro Studio</span>
                </a>
              </li>
              <li>
                <a
                  href="/notes"
                  onClick={(e) => handleAnchorNav(e, 'notes')}
                  className="hover:text-teal-300 transition-colors block"
                >
                  All 26 NCERT Chapter Notes
                </a>
              </li>
              <li>
                <a
                  href="/tools/ncert-chapter-quiz"
                  onClick={(e) => handleAnchorNav(e, 'tools/ncert-chapter-quiz')}
                  className="hover:text-teal-300 transition-colors block"
                >
                  NCERT 26 Chapter PYQ Quizzer
                </a>
              </li>
              <li>
                <a
                  href="/guides"
                  onClick={(e) => handleAnchorNav(e, 'guides')}
                  className="hover:text-teal-300 transition-colors block"
                >
                  Exam &amp; Formula Study Guides
                </a>
              </li>
              <li>
                <a
                  href="/free-pdfs"
                  onClick={(e) => handleAnchorNav(e, 'free-pdfs')}
                  className="hover:text-teal-300 transition-colors block"
                >
                  Free Notes &amp; Formula PDF Hub
                </a>
              </li>
              <li>
                <a
                  href="/current-affairs"
                  onClick={(e) => handleAnchorNav(e, 'current-affairs')}
                  className="hover:text-teal-300 transition-colors block"
                >
                  Daily Current Affairs &amp; GK
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenMistakes && onOpenMistakes()}
                  className="hover:text-rose-300 text-left transition-colors cursor-pointer flex items-center gap-1.5 font-semibold text-rose-400"
                >
                  <Bookmark className="w-3.5 h-3.5 fill-rose-500/20 shrink-0" />
                  <span>गलती डायरी (Mistake Notebook)</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Smart Aspirant Tools & 21 RRBs */}
          <div className="lg:col-span-3">
            <h3 className="font-bold text-white text-[11px] uppercase tracking-wider mb-3.5">
              Smart Tools &amp; 21 RRBs
            </h3>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="/tools/rrb-paramedical-answer-key-calculator"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-paramedical-answer-key-calculator')}
                  className="hover:text-teal-300 transition-colors flex items-center gap-1.5 font-semibold text-rose-300"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                  <span>Paramedical 2026 Answer Key</span>
                </a>
              </li>
              <li>
                <a
                  href="/tools/rrb-answer-key-calculator"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-answer-key-calculator')}
                  className="hover:text-teal-300 transition-colors block"
                >
                  RRB Answer Key Score Checker
                </a>
              </li>
              <li>
                <a
                  href="/tools/railway-pyq-weightage-repeated"
                  onClick={(e) => handleAnchorNav(e, 'tools/railway-pyq-weightage-repeated')}
                  className="hover:text-teal-300 transition-colors flex items-center gap-1.5"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>PYQ Weightage &amp; Top Repeats</span>
                </a>
              </li>
              <li>
                <a
                  href="/rrb"
                  onClick={(e) => handleAnchorNav(e, 'rrb')}
                  className="hover:text-teal-300 transition-colors block"
                >
                  All 21 RRB Zone Portals &amp; Cutoffs
                </a>
              </li>
              <li>
                <a
                  href="/tools/rrb-admit-card-links"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-admit-card-links')}
                  className="hover:text-teal-300 transition-colors block"
                >
                  Live Admit Card &amp; 21 RRB Links
                </a>
              </li>
              <li>
                <a
                  href="/tools/rrb-medical-eye-test-simulator"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-medical-eye-test-simulator')}
                  className="hover:text-teal-300 transition-colors block"
                >
                  A-1/A-2 Medical Eye &amp; DV Check
                </a>
              </li>
              <li>
                <a
                  href="/tools/alp-cbat-psycho-test"
                  onClick={(e) => handleAnchorNav(e, 'tools/alp-cbat-psycho-test')}
                  className="hover:text-teal-300 transition-colors block"
                >
                  ALP CBAT Psycho Simulator
                </a>
              </li>
              <li className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-400 pt-0.5">
                <a
                  href="/tools/rrb-photo-signature-resizer"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-photo-signature-resizer')}
                  className="hover:text-teal-300 transition-colors"
                >
                  Photo Resizer
                </a>
                <span aria-hidden="true">•</span>
                <a
                  href="/tools/rrb-age-salary-calculator"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-age-salary-calculator')}
                  className="hover:text-teal-300 transition-colors"
                >
                  Age &amp; Salary
                </a>
                <span aria-hidden="true">•</span>
                <a
                  href="/tools/railway-flashcards"
                  onClick={(e) => handleAnchorNav(e, 'tools/railway-flashcards')}
                  className="hover:text-teal-300 transition-colors"
                >
                  Flashcards
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Community & Support Architectural Action Strip */}
        <div className="mt-9 p-4 sm:p-5 rounded-2xl bg-slate-900/70 border border-slate-800/90 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="font-display text-sm font-bold text-white">
              Official Community &amp; Aspirant Support Desk
            </div>
            <p className="text-xs text-slate-400">
              Join {community.membersCount} for daily revision quizzes, 21-RRB PDF alerts &amp; direct support at{' '}
              <a href={`mailto:${community.emailContact}`} className="text-teal-300 hover:underline font-mono">
                {community.emailContact}
              </a>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={community.telegramAlertsChannelUrl || 'https://t.me/RRB_Alerts_Official'}
              target="_blank"
              rel="noopener noreferrer"
              className="rp-press inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Alerts ({community.telegramAlertsChannelName || '@RRB_Alerts_Official'})</span>
            </a>
            <a
              href={community.telegramChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rp-press inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-sky-700 hover:bg-sky-600 text-white rp-keep-white font-bold text-xs shadow-sm transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Study ({community.telegramChannelName})</span>
            </a>
            <a
              href={community.telegramBotUrl || 'https://t.me/RailwayPrepOfficialBot'}
              target="_blank"
              rel="noopener noreferrer"
              className="rp-press inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-teal-500/35 text-teal-300 font-bold text-xs transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Notes Bot</span>
              <ArrowUpRight className="w-3 h-3 opacity-75" />
            </a>
            <a
              href="/contact-us"
              onClick={(e) => handleAnchorNav(e, 'contact-us')}
              className="rp-press inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-teal-400" />
              <span>Contact</span>
            </a>
          </div>
        </div>

        {/* Disclaimer Banner */}
        <div className="my-6 p-3.5 rounded-2xl bg-slate-900/50 border border-slate-800/80 text-[11px] text-slate-400 flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Disclaimer:</strong> RailwayPrep PRO is an independent private educational portal. We are{' '}
            <strong>not affiliated with, associated with, or endorsed by</strong> the Ministry of Railways, Railway Recruitment Boards (RRBs), RDSO, any government organization, or Tata Consultancy Services (TCS / TCS iON). Official notices and recruitment forms should always be verified on government websites (indianrailways.gov.in).
          </p>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="pt-5 border-t border-slate-800/70 flex flex-col lg:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <div>
            © {new Date().getFullYear()} RailwayPrep PRO. All Rights Reserved. Independent Educational Portal for Indian Railway Aspirants.
          </div>
          <nav aria-label="Footer legal and support links" className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2">
            <a
              href="/about-us"
              onClick={(e) => handleAnchorNav(e, 'about-us')}
              className="inline-flex items-center min-h-[28px] px-1 hover:text-teal-300 transition-colors"
            >
              About Us
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="/pricing"
              onClick={(e) => handleAnchorNav(e, 'pricing')}
              className="inline-flex items-center min-h-[28px] px-1 hover:text-amber-300 transition-colors font-semibold text-slate-300"
            >
              Pricing (₹{payments.passProPrice})
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="/privacy-policy"
              onClick={(e) => handleAnchorNav(e, 'privacy-policy')}
              className="inline-flex items-center min-h-[28px] px-1 hover:text-teal-300 transition-colors"
            >
              Privacy Policy
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="/terms-and-conditions"
              onClick={(e) => handleAnchorNav(e, 'terms-and-conditions')}
              className="inline-flex items-center min-h-[28px] px-1 hover:text-teal-300 transition-colors"
            >
              Terms &amp; Conditions
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="/refund-policy"
              onClick={(e) => handleAnchorNav(e, 'refund-policy')}
              className="inline-flex items-center min-h-[28px] px-1 hover:text-teal-300 transition-colors"
            >
              Refund Policy
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="/shipping-policy"
              onClick={(e) => handleAnchorNav(e, 'shipping-policy')}
              className="inline-flex items-center min-h-[28px] px-1 hover:text-teal-300 transition-colors"
            >
              Digital Delivery
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="/disclaimer"
              onClick={(e) => handleAnchorNav(e, 'disclaimer')}
              className="inline-flex items-center min-h-[28px] px-1 hover:text-teal-300 transition-colors"
            >
              Disclaimer
            </a>
            <span aria-hidden="true">•</span>
            <a
              href="/contact-us"
              onClick={(e) => handleAnchorNav(e, 'contact-us')}
              className="inline-flex items-center min-h-[28px] px-1 hover:text-teal-300 transition-colors"
            >
              Contact Us
            </a>
            {onOpenLegalModal && (
              <>
                <span aria-hidden="true">•</span>
                <button
                  type="button"
                  onClick={() => onOpenLegalModal('privacy')}
                  className="inline-flex items-center min-h-[28px] px-1 hover:text-teal-300 transition-colors cursor-pointer text-slate-300"
                >
                  Quick Policy Viewer
                </button>
              </>
            )}
          </nav>
        </div>

        {/* Restrained Architectural Wordmark Anchor (Footer.design signature craft) */}
        <div
          aria-hidden="true"
          className="rp-footer-wordmark mt-6 select-none text-center font-display font-black tracking-[-0.04em] text-[clamp(2.2rem,8.5vw,6.2rem)] leading-none pointer-events-none"
        >
          RAILWAYPREP PRO
        </div>
      </div>
    </footer>
  );
}
