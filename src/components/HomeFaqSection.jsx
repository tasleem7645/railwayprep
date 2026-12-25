import { HOME_FAQS } from '../data/aeoAnswerData';
import React from 'react';
import { ChevronDown, HelpCircle, ShieldCheck } from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';


export default function HomeFaqSection({ onOpenRoute }) {
  return (
    <section
      aria-labelledby="home-faq-heading"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
    >
      <div className="mb-4">
        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#F2F4F7] border border-[#DFE3E8] text-[#1D6FB8] text-[11px] font-bold mb-2">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Aspirant Guide &amp; Platform FAQs</span>
        </div>
        <h2 id="home-faq-heading" className="text-[18px] sm:text-[20px] font-semibold text-[#102A43] tracking-tight">
          Frequently Asked Questions (रेलवे परीक्षा तैयारी गाइड)
        </h2>
        <p className="text-[13px] text-[#68707A] mt-1">
          Everything you need to know about our bilingual CBT engine, free shifts, Mistake Notebook, and Telegram alerts.
        </p>
      </div>

      <div className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-lg shadow-[0_1px_2px_rgba(16,42,67,0.06)] divide-y divide-[#DFE3E8] dark:divide-[#252B3B] overflow-hidden">
        {HOME_FAQS.map((item, idx) => (
          <details
            key={item.q}
            open={idx === 0}
            className="group bg-white dark:bg-[#141822]"
          >
            <summary className="list-none flex items-center justify-between gap-3 px-4 py-3 cursor-pointer text-sm font-semibold text-[#1C2733] select-none">
              <span>{item.q}</span>
              <ChevronDown className="w-4 h-4 text-[#1D6FB8] shrink-0 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="px-4 pb-3.5 text-[13.5px] text-[#3D4A57] leading-6">
              {item.a}
            </div>
          </details>
        ))}
      </div>

      {onOpenRoute && (
        <div className="mt-4 space-y-4">
          <div className="rounded-lg bg-white dark:bg-[#141822] border shadow-[0_1px_2px_rgba(16,42,67,0.06)] border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#1D6FB8]">
                Featured Exam &amp; Formula Study Guides
              </span>
              <a
                href="/guides"
                onClick={(e) => { e.preventDefault(); onOpenRoute('guides'); }}
                className="text-xs font-bold text-[#1D6FB8] hover:text-[#1D6FB8] underline"
              >
                View All 9 Guides
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {[
                { key: 'guides/rrb-alp-syllabus-medical-cbat', label: 'RRB ALP 2026 Syllabus, A-1 Medical & CBAT Guide' },
                { key: 'guides/physics-chemistry-railway-formulas', label: 'Physics & Chemistry Bilingual Formula Handbook' },
                { key: 'guides/maths-mastery-ch1-ch4-shortcuts', label: 'Maths Mastery (Ch 1–4): Divisibility, % & SI-CI Tricks' },
                { key: 'guides/ncert-class-9-10-science-blueprint', label: 'NCERT Class 9 & 10 Complete 26-Chapter Blueprint' },
              ].map((g) => (
                <a
                  key={g.key}
                  href={`/${g.key}`}
                  onClick={(e) => { e.preventDefault(); onOpenRoute(g.key); }}
                  className="px-3 py-2 rounded-md text-[13px] bg-white dark:bg-[#141822] hover:bg-[#F2F4F7] dark:hover:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#B9C4CE] dark:hover:border-[#334155] text-[#1C2733] dark:text-[#F8FAFC] hover:text-[#1D6FB8] font-semibold transition-colors truncate"
                >
                  {g.label}
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-[#68707A]">
            <span className="inline-flex items-center gap-1 text-[#1E7A46] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Transparent Independent Portal
            </span>
            <span>•</span>
            <a
              href="/guides"
              onClick={(e) => { e.preventDefault(); onOpenRoute('guides'); }}
              className="text-[#1D6FB8] hover:text-[#1D6FB8] underline font-bold"
            >
              Exam &amp; Formula Study Guides
            </a>
            <span>•</span>
            <a
              href="/about-us"
              onClick={(e) => { e.preventDefault(); onOpenRoute('about-us'); }}
              className="hover:text-[#1D6FB8] underline"
            >
              About Us
            </a>
            <span>•</span>
            <a
              href="/privacy-policy"
              onClick={(e) => { e.preventDefault(); onOpenRoute('privacy-policy'); }}
              className="hover:text-[#1D6FB8] underline"
            >
              Privacy Policy
            </a>
            <span>•</span>
            <a
              href="/contact-us"
              onClick={(e) => { e.preventDefault(); onOpenRoute('contact-us'); }}
              className="hover:text-[#1D6FB8] underline"
            >
              Contact Support
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
