import React from 'react';
import { FileText, Send, AlertCircle, Bookmark, CheckSquare, Crown, ShieldCheck, Truck, Mail, Info, Tag, BarChart3 } from 'lucide-react';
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
    <footer className="print:hidden bg-[#050811] border-t border-slate-800/80 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24 lg:py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand Info */}
          <div className="space-y-3">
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
              <span className="font-display text-base font-extrabold text-white group-hover:text-teal-400 transition-colors">
                RailwayPrep PRO
              </span>
            </a>
            <p className="text-xs text-slate-400 leading-relaxed">
              India&apos;s dedicated computer-based exam simulator and bilingual NCERT Science revision portal for RRB ALP, Technician, NTPC, and Group D aspirants.
            </p>
            <div className="text-[11px] text-teal-400 font-semibold">
              Real-Exam CBT Pattern Test Simulator
            </div>
            <div className="pt-1">
              <a
                href="/about-us"
                onClick={(e) => handleAnchorNav(e, 'about-us')}
                className="inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-teal-300 font-bold transition-colors"
              >
                <Info className="w-3.5 h-3.5 text-teal-400" />
                <span>About RailwayPrep PRO →</span>
              </a>
            </div>
          </div>

          {/* Col 2: Exams Covered (Crawlable Anchor Links) */}
          <div>
            <h3 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Exams Covered</h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="/mock-tests"
                  onClick={(e) => handleAnchorNav(e, 'mock-tests', { year: 'all' })}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                  <span>RRB Assistant Loco Pilot (ALP 2026/2025)</span>
                </a>
              </li>
              <li>
                <a
                  href="/syllabus"
                  onClick={(e) => handleAnchorNav(e, 'syllabus', { examId: 'tech_02_2026' })}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                  <span>RRB Technician Grade I &amp; III (CEN 02/2026)</span>
                </a>
              </li>
              <li>
                <a
                  href="/syllabus"
                  onClick={(e) => handleAnchorNav(e, 'syllabus', { examId: 'ntpc_grad_06_2026' })}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                  <span>RRB NTPC (Graduate &amp; 12th Level)</span>
                </a>
              </li>
              <li>
                <a
                  href="/syllabus"
                  onClick={(e) => handleAnchorNav(e, 'syllabus', { examId: 'groupd_09_2025' })}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                  <span>RRB Group D (Level-1 Trackman)</span>
                </a>
              </li>
              <li>
                <a
                  href="/syllabus"
                  onClick={(e) => handleAnchorNav(e, 'syllabus', { examId: 'rpf_si_constable' })}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                  <span>RPF Sub-Inspector &amp; Constable</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Quick Links, Plans & Study Features */}
          <div>
            <h3 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Study Features &amp; Plans</h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="/mock-tests"
                  onClick={(e) => handleAnchorNav(e, 'mock-tests', { filter: 'all' })}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-teal-400" />
                  <span>1,075+ Bilingual CBT Mock Tests</span>
                </a>
              </li>
              <li>
                <a
                  href="/super-coaching"
                  onClick={(e) => handleAnchorNav(e, 'super-coaching')}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-emerald-400" />
                  <span>NCERT Class 9 &amp; 10 Visual Science Notes</span>
                </a>
              </li>
              <li>
                <a
                  href="/notes"
                  onClick={(e) => handleAnchorNav(e, 'notes')}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-teal-400" />
                  <span>All 26 NCERT Chapter Notes Index</span>
                </a>
              </li>
              <li>
                <a
                  href="/rrb"
                  onClick={(e) => handleAnchorNav(e, 'rrb')}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-cyan-400" />
                  <span>All 21 RRB Zones Portals &amp; Cutoffs</span>
                </a>
              </li>
              <li>
                <a
                  href="/pyq-explorer"
                  onClick={(e) => handleAnchorNav(e, 'pyq-explorer')}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-purple-400" />
                  <span>21,483+ Topic-Wise PYQ Bank</span>
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenMistakes && onOpenMistakes()}
                  className="hover:text-rose-300 text-left transition-colors cursor-pointer flex items-center gap-1.5 font-semibold text-rose-400"
                >
                  <Bookmark className="w-3.5 h-3.5 fill-rose-500/20" />
                  <span>गलती डायरी (Mistake Notebook)</span>
                </button>
              </li>
              <li>
                <a
                  href="/guides"
                  onClick={(e) => handleAnchorNav(e, 'guides')}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-sky-400" />
                  <span>Exam &amp; Formula Study Guides</span>
                </a>
              </li>
              <li>
                <a
                  href="/free-pdfs"
                  onClick={(e) => handleAnchorNav(e, 'free-pdfs')}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Free Notes &amp; Formula PDF Hub</span>
                </a>
              </li>
              <li>
                <a
                  href="/current-affairs"
                  onClick={(e) => handleAnchorNav(e, 'current-affairs')}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-amber-400" />
                  <span>Daily Current Affairs &amp; GK</span>
                </a>
              </li>
              <li>
                <a
                  href="/tools/rrb-admit-card-links"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-admit-card-links')}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-rose-400" />
                  <span>Live Admit Card &amp; 21 RRB Links</span>
                </a>
              </li>
              <li>
                <a
                  href="/tools/ncert-chapter-quiz"
                  onClick={(e) => handleAnchorNav(e, 'tools/ncert-chapter-quiz')}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-cyan-400" />
                  <span>NCERT 26 Chapter PYQ Quizzer</span>
                </a>
              </li>
              <li>
                <a
                  href="/tools/railway-pyq-weightage-repeated"
                  onClick={(e) => handleAnchorNav(e, 'tools/railway-pyq-weightage-repeated')}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
                  <span>PYQ Weightage &amp; Top Repeats</span>
                </a>
              </li>
              <li>
                <a
                  href="/tools/rrb-medical-eye-test-simulator"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-medical-eye-test-simulator')}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-cyan-400" />
                  <span>A-1/A-2 Medical Eye Test &amp; DV Check</span>
                </a>
              </li>
              <li>
                <a
                  href="/tools/rrb-paramedical-answer-key-calculator"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-paramedical-answer-key-calculator')}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5 font-semibold text-rose-300"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-rose-400" />
                  <span>Paramedical 2026 Answer Key</span>
                </a>
              </li>
              <li>
                <a
                  href="/tools/rrb-answer-key-calculator"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-answer-key-calculator')}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-teal-400" />
                  <span>RRB Answer Key Score Checker</span>
                </a>
              </li>
              <li>
                <a
                  href="/tools/rrb-photo-signature-resizer"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-photo-signature-resizer')}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Photo &amp; Sign KB Resizer</span>
                </a>
              </li>
              <li>
                <a
                  href="/tools/rrb-age-salary-calculator"
                  onClick={(e) => handleAnchorNav(e, 'tools/rrb-age-salary-calculator')}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-amber-400" />
                  <span>RRB Age &amp; Salary Calculator</span>
                </a>
              </li>
              <li>
                <a
                  href="/tools/railway-flashcards"
                  onClick={(e) => handleAnchorNav(e, 'tools/railway-flashcards')}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-sky-400" />
                  <span>Railway Rapid Flashcards</span>
                </a>
              </li>
              <li>
                <a
                  href="/tools/alp-cbat-psycho-test"
                  onClick={(e) => handleAnchorNav(e, 'tools/alp-cbat-psycho-test')}
                  className="hover:text-teal-300 text-left transition-colors flex items-center gap-1.5"
                >
                  <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                  <span>ALP CBAT Psycho Simulator</span>
                </a>
              </li>
              <li>
                <a
                  href="/pricing"
                  onClick={(e) => handleAnchorNav(e, 'pricing')}
                  className="text-amber-400 font-bold hover:underline flex items-center gap-1.5"
                >
                  <Crown className="w-3.5 h-3.5 fill-amber-400" />
                  <span>Pass Pro Pricing (₹{payments.passProPrice}/Yr)</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Community & Support */}
          <div>
            <h3 className="font-bold text-white text-xs uppercase tracking-wider mb-3">Support &amp; Community</h3>
            <p className="text-xs text-slate-400 mb-3">
              Join {community.membersCount} for daily revision quizzes, exam updates, and support at{' '}
              <a href={`mailto:${community.emailContact}`} className="text-teal-300 hover:underline font-mono">
                {community.emailContact}
              </a>.
            </p>
            <div className="flex flex-col gap-2">
              <a
                href={community.telegramAlertsChannelUrl || 'https://t.me/RRB_Alerts_Official'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 hover:brightness-110 text-slate-950 font-black text-xs shadow-md shadow-rose-950/30 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Alerts ({community.telegramAlertsChannelName || '@RRB_Alerts_Official'})</span>
              </a>
              <a
                href={community.telegramChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl bg-sky-700 hover:bg-sky-600 text-white rp-keep-white font-bold text-xs shadow-md shadow-sky-950 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Study ({community.telegramChannelName})</span>
              </a>
              <a
                href={community.telegramBotUrl || 'https://t.me/RailwayPrepOfficialBot'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/40 text-teal-300 font-bold text-xs transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Support &amp; Notes Bot ({community.telegramBotName || '@RailwayPrepOfficialBot'})</span>
              </a>
              <a
                href="/contact-us"
                onClick={(e) => handleAnchorNav(e, 'contact-us')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-teal-500/30 text-teal-300 font-bold text-xs transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Contact &amp; Grievance Desk</span>
              </a>
            </div>
          </div>
        </div>

        {/* Disclaimer Banner for Compliance & Trademark Clarity */}
        <div className="my-8 p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Disclaimer:</strong> RailwayPrep PRO is an independent private educational portal. We are{' '}
            <strong>not affiliated with, associated with, or endorsed by</strong> the Ministry of Railways, Railway Recruitment Boards (RRBs), RDSO, any government organization, or Tata Consultancy Services (TCS / TCS iON). Official notices and recruitment forms should always be verified on government websites (indianrailways.gov.in).
          </p>
        </div>

        {/* Crawlable Trust, Pricing & Compliance Footer Links */}
        <div className="pt-6 border-t border-slate-900 flex flex-col lg:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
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
      </div>
    </footer>
  );
}
