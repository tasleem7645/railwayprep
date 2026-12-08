import React from 'react';
import { ChevronDown, HelpCircle, ShieldCheck } from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';

const HOME_FAQS = [
  {
    q: 'क्या RailwayPrep PRO पर Shift-1 मॉक टेस्ट और NCERT नोट्स बिना लॉग-इन के फ्री हैं?',
    a: 'हाँ। प्रत्येक रेलवे परीक्षा (RRB ALP, NTPC Graduate, NTPC UG, Group D व Technician Grade III) का Shift-1 पेपर बिना लॉग-इन के बिल्कुल फ्री है। साथ ही NCERT Class 9 व 10 विज्ञान के सभी टेक्स्ट नोट्स व Daily Rapid Quiz हमेशा 100% फ्री हैं।',
  },
  {
    q: 'Shifts 2 & 3 और बाकी 1,075+ CBT मॉक टेस्ट कैसे अनलॉक होते हैं?',
    a: `मुफ़्त Student Account (Google या Email Login) बनाते ही सभी परीक्षाओं की Shifts 2 व 3 तुरंत फ्री अनलॉक हो जाती हैं। सभी 1,075+ टेस्ट, 15 ITI ट्रेड टेस्ट व ऑफ़लाइन सॉल्व्ड PDFs अनलॉक करने के लिए आप ₹${MONETIZATION_CONFIG.payments.passProPrice}/वर्ष का Pass Pro ले सकते हैं या 4 दोस्तों को रेफ़र करके 90 दिन का Pass Pro फ्री पा सकते हैं।`,
  },
  {
    q: 'क्या सभी प्रश्न हिंदी और English (Bilingual) दोनों भाषाओं में उपलब्ध हैं?',
    a: 'जी हाँ। हमारा TCS iON पैटर्न CBT सिम्युलेटर व 21,483+ PYQ बैंक पूरी तरह द्विभाषी (हिंदी + English) है — आप परीक्षा के दौरान किसी भी प्रश्न पर एक क्लिक में भाषा बदल सकते हैं।',
  },
  {
    q: 'गलती डायरी (Mistake Notebook) और Spaced Repetition परीक्षा में कैसे मदद करता है?',
    a: 'मॉक टेस्ट में आपसे जो भी प्रश्न गलत होते हैं, वे स्वतः विषय-वार गलती डायरी में सेव हो जाते हैं। Spaced Repetition (Day 1 -> Day 3 -> Day 7 -> Day 21) के आधार पर आप उन कमजोर टॉपिक्स का मिनी CBT Re-Test देकर अपनी नेगेटिव मार्किंग कम कर सकते हैं।',
  },
  {
    q: 'नए RRB नोटिस, Admit Card और Free Revision PDFs Telegram पर कैसे पाएँ?',
    a: 'सभी 21 क्षेत्रीय RRBs के आधिकारिक PDF नोटिस (Page-1 प्रीव्यू सहित) @RRB_Alerts_Official पर और रोज़ाना फ्री क्विज़, फॉर्मूला कार्ड्स व Lead-Magnet PDF पैक्स @RailwayPrep_Official / @RailwayPrepOfficialBot (/notes) पर उपलब्ध हैं।',
  },
];

export default function HomeFaqSection({ onOpenRoute }) {
  return (
    <section
      aria-labelledby="home-faq-heading"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
    >
      <div className="text-center max-w-2xl mx-auto mb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-[11px] font-bold mb-2">
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Aspirant Guide &amp; Platform FAQs</span>
        </div>
        <h2 id="home-faq-heading" className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-tight">
          Frequently Asked Questions (रेलवे परीक्षा तैयारी गाइड)
        </h2>
        <p className="text-xs text-slate-400 mt-1.5">
          Everything you need to know about our bilingual CBT engine, free shifts, Mistake Notebook, and Telegram alerts.
        </p>
      </div>

      <div className="space-y-3">
        {HOME_FAQS.map((item, idx) => (
          <details
            key={item.q}
            open={idx === 0}
            className="rp-details-panel rp-card-editorial group rounded-2xl bg-slate-900/75 border border-slate-800 open:border-teal-500/45 transition-colors"
          >
            <summary className="list-none flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 cursor-pointer text-xs sm:text-sm font-bold text-slate-100 select-none">
              <span>{item.q}</span>
              <ChevronDown className="w-4 h-4 text-teal-400 shrink-0 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="px-4 sm:px-5 pb-4 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/70 pt-3">
              {item.a}
            </div>
          </details>
        ))}
      </div>

      {onOpenRoute && (
        <div className="mt-8 space-y-5">
          <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-black uppercase tracking-wider text-teal-300">
                Featured Exam &amp; Formula Study Guides
              </span>
              <a
                href="/guides"
                onClick={(e) => { e.preventDefault(); onOpenRoute('guides'); }}
                className="text-xs font-bold text-teal-400 hover:text-teal-300 underline"
              >
                View All 9 Guides →
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {[
                { key: 'guides/rrb-alp-syllabus-medical-cbat', label: '🚆 RRB ALP 2026 Syllabus, A-1 Medical & CBAT Guide' },
                { key: 'guides/physics-chemistry-railway-formulas', label: '⚗️ Physics & Chemistry Bilingual Formula Handbook' },
                { key: 'guides/maths-mastery-ch1-ch4-shortcuts', label: '📐 Maths Mastery (Ch 1–4): Divisibility, % & SI-CI Tricks' },
                { key: 'guides/ncert-class-9-10-science-blueprint', label: '🧬 NCERT Class 9 & 10 Complete 26-Chapter Blueprint' },
              ].map((g) => (
                <a
                  key={g.key}
                  href={`/${g.key}`}
                  onClick={(e) => { e.preventDefault(); onOpenRoute(g.key); }}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-950/70 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/40 text-slate-200 hover:text-teal-300 font-semibold transition-colors truncate"
                >
                  {g.label}
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Transparent Independent Portal
            </span>
            <span>•</span>
            <a
              href="/guides"
              onClick={(e) => { e.preventDefault(); onOpenRoute('guides'); }}
              className="text-teal-300 hover:text-teal-200 underline font-bold"
            >
              Exam &amp; Formula Study Guides
            </a>
            <span>•</span>
            <a
              href="/about-us"
              onClick={(e) => { e.preventDefault(); onOpenRoute('about-us'); }}
              className="hover:text-teal-300 underline"
            >
              About Us
            </a>
            <span>•</span>
            <a
              href="/privacy-policy"
              onClick={(e) => { e.preventDefault(); onOpenRoute('privacy-policy'); }}
              className="hover:text-teal-300 underline"
            >
              Privacy Policy
            </a>
            <span>•</span>
            <a
              href="/contact-us"
              onClick={(e) => { e.preventDefault(); onOpenRoute('contact-us'); }}
              className="hover:text-teal-300 underline"
            >
              Contact Support
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
