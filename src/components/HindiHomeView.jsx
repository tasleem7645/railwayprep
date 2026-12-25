import React from 'react';
import { ArrowRight, BookOpen, Play, Zap } from 'lucide-react';

// Hindi home landing (/hi) — entry point for Hindi Google searches.
// Railway exams and SSC exams stay in separate labeled groups.
const RAILWAY_CARDS = [
  {
    href: '/hi/rrb-ntpc', route: 'hi/rrb-ntpc', title: 'RRB NTPC',
    desc: 'CBT-1 और CBT-2 पैटर्न, सिलेबस और हिंदी + English मॉक टेस्ट।',
  },
  {
    href: '/hi/rrb-alp', route: 'hi/rrb-alp', title: 'RRB ALP (Assistant Loco Pilot)',
    desc: 'CBT-1, CBT-2 Part A/B ट्रेड पैटर्न, सिलेबस और मॉक टेस्ट।',
  },
  {
    href: '/hi/rrb-group-d', route: 'hi/rrb-group-d', title: 'RRB Group D (Level-1)',
    desc: 'CBT पैटर्न, सिलेबस, PET चरण और मॉक टेस्ट।',
  },
  {
    href: '/hi/rrb-rpf', route: 'hi/rrb-rpf', title: 'RPF SI और Constable',
    desc: 'CBT पैटर्न, सिलेबस, PMT/PET चरण और पिछले वर्षों के प्रश्नों से प्रैक्टिस सेट।',
  },
  {
    href: '/hi/rrb-technician', route: 'hi/rrb-technician', title: 'RRB Technician Grade I और III',
    desc: 'Grade-III और Grade-I Signal CBT पैटर्न, सिलेबस और मॉक टेस्ट।',
  },
  {
    href: '/hi/rrb-je', route: 'hi/rrb-je', title: 'RRB JE (Junior Engineer)',
    desc: 'CBT-1 और CBT-2 पैटर्न, सिलेबस और पिछले वर्षों के प्रश्नों से प्रैक्टिस सेट।',
  },
];

const SSC_CARDS = [
  {
    href: '/hi/ssc-gd', route: 'hi/ssc-gd', title: 'SSC GD Constable',
    desc: '102 शिफ्ट के 965 टेस्ट — फुल, सेक्शनल और चैप्टर टेस्ट हिंदी + English में, 121 टेस्ट मुफ़्त।',
  },
  {
    href: '/hi/ssc-mts', route: 'hi/ssc-mts', title: 'SSC MTS और Havaldar',
    desc: '2025 की 36 शिफ्ट के 409 टेस्ट — Session-I और Session-II पैटर्न, हिंदी + English में, 72 टेस्ट मुफ़्त।',
  },
  {
    href: '/hi/ssc-cgl-tier-1', route: 'hi/ssc-cgl-tier-1', title: 'SSC CGL (Tier-I + Tier-II)',
    desc: 'Tier-I 2026 की 53 शिफ्ट के 498 टेस्ट और Tier-II Paper-I, JSO, AAO व DEST के 160 टेस्ट — कुल 658 टेस्ट हिंदी + English में, 163 टेस्ट मुफ़्त।',
  },
  {
    href: '/hi/ssc-chsl', route: 'hi/ssc-chsl', title: 'SSC CHSL (Tier-I + Tier-II)',
    desc: 'Tier-I 126 शिफ्ट के 1,183 टेस्ट और Tier-II पिछले वर्ष के पेपरों के 78 टेस्ट — कुल 1,261 टेस्ट हिंदी + English में, 205 टेस्ट मुफ़्त, टाइपिंग अभ्यास सहित।',
  },
  {
    href: '/hi/ssc-delhi-police-constable', route: 'hi/ssc-delhi-police-constable', title: 'SSC Delhi Police Constable',
    desc: '2025 की 39 शिफ्ट के 383 टेस्ट — GK 50, Reasoning 25, Numerical 15, Computer 10; हिंदी + English में, 60 टेस्ट मुफ़्त।',
  },
];

const DAILY_QUIZ_CARD = {
  href: '/hi/daily-quiz', route: 'hi/daily-quiz', title: 'रोज़ का डेली क्विज़',
  desc: 'रोज़ 10 प्रश्न हिंदी + English में, हल और स्टडी स्ट्रीक के साथ।',
};

export default function HindiHomeView({ onNavigateTab }) {
  const nav = (tab) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigateTab) return;
    e.preventDefault();
    onNavigateTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderCard = (card) => (
    <a
      key={card.route}
      href={card.href}
      onClick={nav(card.route)}
      className={`block min-w-0 border border-[#E3EAF2] dark:border-[#252B3B] rounded-2xl p-4 sm:p-5 shadow-[0_4px_18px_rgba(16,42,67,0.06)] hover:border-[#C24E0A] bg-white dark:bg-[#141822] ${card.route === 'hi/daily-quiz' ? 'sm:col-span-2 border-l-[6px] border-l-[#C24E0A] bg-[#FFF7F0]' : ''}`}
    >
      <span className="flex flex-wrap items-center gap-2 text-[16px] font-bold text-[#102A43] break-words">
        {card.route === 'hi/daily-quiz'
          ? <Zap className="w-4 h-4 text-[#B34A08]" aria-hidden="true" />
          : <Play className="w-4 h-4 text-[#B34A08]" aria-hidden="true" />}
        {card.title}
      </span>
      <span className="mt-1.5 block text-[15px] text-[#3D4A57] leading-relaxed">{card.desc}</span>
      <span className="mt-2.5 inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#1D6FB8]">
        खोलें <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </span>
    </a>
  );

  return (
    <div className="bg-[#F5F8FC] text-[#1C2733]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <p className="mb-2 text-[14px] text-[#5B6570]">
          <span className="font-semibold text-[#102A43]">हिंदी</span>
          {' | '}
          <a href="/" onClick={nav('home')} className="font-semibold text-[#1D6FB8] hover:underline">English</a>
        </p>
        <h1 className="text-[26px] sm:text-[32px] font-bold text-[#102A43] leading-tight">
          रेलवे परीक्षा की तैयारी हिंदी में — मॉक टेस्ट, PYQ और डेली क्विज़
        </h1>
        <p className="mt-3 text-[15px] sm:text-base text-[#3D4A57] leading-relaxed max-w-3xl">
          RRB NTPC, ALP, Group D, RPF, Technician और JE के लिए परीक्षा पैटर्न, सिलेबस सारांश और द्विभाषी (हिंदी + English)
          मॉक टेस्ट एक ही जगह। प्रश्न हल करते समय आप हिंदी और English के बीच भाषा बदल सकते हैं।
          SSC GD, SSC MTS, SSC CGL (Tier-I + Tier-II), SSC CHSL (Tier-I + Tier-II) और SSC Delhi Police Constable की तैयारी नीचे अलग SSC परीक्षाएँ अनुभाग में है।
        </p>

        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums" aria-label="RailwayPrep की सामग्री">
          {[
            ['8,300+', 'द्विभाषी CBT मॉक टेस्ट'],
            ['21,483+', 'पिछले वर्षों के प्रश्न (PYQ)'],
            ['Pay ₹49 (₹350 Cut)', 'Pass Pro — 1 Yr + 6M Free (18M)'],
            ['₹0', 'पहला मॉक टेस्ट, बिना लॉगिन'],
          ].map(([value, label]) => (
            <div key={label} className="min-w-0 rounded-2xl border border-[#E3EAF2] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-4 shadow-[0_4px_18px_rgba(16,42,67,0.06)]">
              <div className="text-[20px] font-extrabold tracking-tight text-[#102A43]">{value}</div>
              <div className="mt-0.5 text-[13px] leading-snug text-[#5B6570]">{label}</div>
            </div>
          ))}
        </div>

        <h2 className="mt-7 text-[20px] font-bold text-[#102A43]">रेलवे परीक्षाएँ</h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {RAILWAY_CARDS.map(renderCard)}
        </div>

        <h2 className="mt-7 text-[20px] font-bold text-[#102A43]">SSC परीक्षाएँ</h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SSC_CARDS.map(renderCard)}
        </div>

        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {renderCard(DAILY_QUIZ_CARD)}
        </div>

        <section className="mt-8 border border-[#E3EAF2] dark:border-[#252B3B] rounded-2xl bg-white dark:bg-[#141822] p-4 sm:p-5 shadow-[0_4px_18px_rgba(16,42,67,0.06)]">
          <h2 className="text-[18px] font-bold text-[#102A43]">अभ्यास शुरू करें</h2>
          <ul className="mt-3 space-y-2.5 text-[15px]">
            <li>
              <a href="/mock-tests" onClick={nav('mock-tests')} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline break-words">
                सभी रेलवे मॉक टेस्ट <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/pyq-explorer" onClick={nav('pyq-explorer')} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline break-words">
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                विषयवार पिछले वर्षों के प्रश्न (PYQ) <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/syllabus" onClick={nav('syllabus')} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline break-words">
                पूरा सिलेबस और चयन चरण <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/live-tests" onClick={nav('live-tests')} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline break-words">
                दैनिक अखिल भारतीय लाइव टेस्ट (प्रातः 9 – सायं 9 बजे) <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/pricing" onClick={nav('pricing')} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline break-words">
                Pass Pro (1 Yr + 6M Free) — Pay ₹49 (base ₹99, ₹350 की जगह), ₹40 Signup + free 3-month Pass per friend who buys <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
          </ul>
          <p className="mt-4 text-[13px] text-[#5B6570] leading-relaxed">
            RailwayPrep एक स्वतंत्र अभ्यास पोर्टल है और भारतीय रेल, रेलवे भर्ती बोर्डों या कर्मचारी चयन आयोग (SSC) से संबद्ध नहीं है।
            नवीनतम अधिसूचना, तिथियाँ और योग्यता हमेशा आधिकारिक RRB / SSC वेबसाइट पर ज़रूर जाँचें।
          </p>
        </section>
      </div>
    </div>
  );
}
