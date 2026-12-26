import React from 'react';
import { ChevronDown, HelpCircle, ShieldCheck } from 'lucide-react';
import { HOME_FAQS } from '../data/aeoAnswerData';

export default function HomeFaqSection({ onOpenRoute }) {
  return (
    <section
      aria-labelledby="home-faq-heading"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10"
    >
      <div className="mb-5">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EFF6FF] dark:bg-[#2563EB]/15 border border-[#BFDBFE] dark:border-[#2563EB]/30 text-[#2563EB] dark:text-[#60A5FA] text-[11px] font-semibold mb-2">
          <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Aspirant Guide &amp; Bilingual FAQs</span>
        </div>
        <h2 id="home-faq-heading" className="text-[20px] sm:text-[24px] font-bold text-[#0F172A] dark:text-[#FAFAFA] tracking-tight">
          Frequently Asked Questions (रेलवे परीक्षा तैयारी गाइड)
        </h2>
        <p className="text-[13.5px] text-[#475569] dark:text-[#A1A1AA] mt-1">
          Answers covering bilingual CBT mocks, ₹49 Pass Pro (18M · ₹99 base), Mistake Notebook SRS, Answer Key Checker &amp; Telegram alerts.
        </p>
      </div>

      <div className="bg-white dark:bg-[#18181B] border border-[#E2E8F0] dark:border-[#27272A] rounded-2xl shadow-sm divide-y divide-[#E2E8F0] dark:divide-[#27272A] overflow-hidden">
        {HOME_FAQS.map((item, idx) => (
          <details
            key={item.q}
            open={idx === 0}
            className="group"
          >
            <summary className="list-none flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 cursor-pointer text-[14px] font-semibold text-[#0F172A] dark:text-[#FAFAFA] hover:bg-[#F8FAFC] dark:hover:bg-[#27272A]/60 transition-colors select-none">
              <span>{item.q}</span>
              <ChevronDown className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA] shrink-0 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="px-4 sm:px-5 pb-4 text-[13.5px] text-[#475569] dark:text-[#A1A1AA] leading-relaxed">
              {item.a}
            </div>
          </details>
        ))}
      </div>

      {onOpenRoute && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-[12px] text-[#475569] dark:text-[#A1A1AA]">
          <span className="inline-flex items-center gap-1 text-[#047857] dark:text-[#34D399] font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" /> Independent Exam Prep Platform
          </span>
          <span aria-hidden="true">·</span>
          <a href="/guides" onClick={(e) => { e.preventDefault(); onOpenRoute('guides'); }} className="text-[#2563EB] dark:text-[#60A5FA] hover:underline font-semibold">
            All 12 Study Guides
          </a>
          <span aria-hidden="true">·</span>
          <a href="/about-us" onClick={(e) => { e.preventDefault(); onOpenRoute('about-us'); }} className="hover:text-[#2563EB] underline">
            About Us
          </a>
          <span aria-hidden="true">·</span>
          <a href="/privacy-policy" onClick={(e) => { e.preventDefault(); onOpenRoute('privacy-policy'); }} className="hover:text-[#2563EB] underline">
            Privacy Policy
          </a>
          <span aria-hidden="true">·</span>
          <a href="/contact-us" onClick={(e) => { e.preventDefault(); onOpenRoute('contact-us'); }} className="hover:text-[#2563EB] underline">
            Contact Support
          </a>
        </div>
      )}
    </section>
  );
}
