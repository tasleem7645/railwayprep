import React from 'react';
import { ArrowRight, ClipboardCheck, ClipboardList, FileText } from 'lucide-react';

const EXCLUDED_ROUTES = new Set([
  'home',
  'hi',
  'admin',
  'not-found',
  'about-us',
  'contact-us',
  'privacy-policy',
  'terms-and-conditions',
  'refund-policy',
  'shipping-policy',
  'disclaimer',
]);

function resolveExamContext(routeKey = '') {
  const k = String(routeKey || '').toLowerCase().replace(/^hi\//, '');
  // SSC routes get SSC tiles only — never the Railway promo. Anchored to
  // the real SSC routes so bssc/upsssc pages do not match.
  if (k === 'ssc-gd' || k === 'ssc-mts' || k === 'ssc-cgl-tier-1' || k === 'ssc-cgl-tier-2' || k === 'ssc-chsl' || k === 'ssc-delhi-police-constable' || k.startsWith('tools/ssc-')) {
    const isDp = k.includes('ssc-delhi-police-constable');
    const isChsl = k.includes('ssc-chsl');
    const isCgl = k.includes('ssc-cgl');
    const isMts = k.includes('ssc-mts');
    const isGd = k.includes('ssc-gd');
    return {
      isSsc: true,
      examLabel: isDp ? 'SSC Delhi Police Constable' : isChsl ? 'SSC CHSL (Tier-I + Tier-II)' : isCgl ? (k.includes('tier-1') ? 'SSC CGL Tier-I' : 'SSC CGL Tier-II') : isMts ? 'SSC MTS' : isGd ? 'SSC GD' : 'SSC',
      mockTab: isDp ? 'ssc-delhi-police-constable' : isChsl ? 'ssc-chsl' : isCgl ? (k.includes('tier-1') ? 'ssc-cgl-tier-1' : 'ssc-cgl-tier-2') : isMts ? 'ssc-mts' : 'ssc-gd',
      mockHref: isDp ? '/ssc-delhi-police-constable' : isChsl ? '/ssc-chsl' : isCgl ? (k.includes('tier-1') ? '/ssc-cgl-tier-1' : '/ssc-cgl-tier-2') : isMts ? '/ssc-mts' : '/ssc-gd',
      mockTag: isDp ? '383 SSC DELHI POLICE TESTS' : isChsl ? '532 SSC CHSL TESTS' : isCgl ? (k.includes('tier-1') ? '498 SSC CGL TIER-I TESTS' : '160 SSC CGL TIER-II TESTS') : isMts ? '409 SSC MTS TESTS' : '567 SSC GD TESTS',
      otherLabel: isDp || isChsl || isCgl || isMts ? 'SSC GD' : 'SSC MTS',
      otherTab: isDp || isChsl || isCgl || isMts ? 'ssc-gd' : 'ssc-mts',
      otherHref: isDp || isChsl || isCgl || isMts ? '/ssc-gd' : '/ssc-mts',
      otherTag: isDp || isChsl || isCgl || isMts ? '567 SSC GD TESTS' : '409 SSC MTS TESTS',
      akTab: isDp ? 'tools/ssc-delhi-police-constable-answer-key-calculator' : isChsl ? 'tools/ssc-chsl-answer-key-calculator' : isCgl ? 'tools/ssc-cgl-answer-key-calculator' : isMts ? 'tools/ssc-mts-answer-key-calculator' : 'tools/ssc-gd-answer-key-calculator',
      akHref: isDp ? '/tools/ssc-delhi-police-constable-answer-key-calculator' : isChsl ? '/tools/ssc-chsl-answer-key-calculator' : isCgl ? '/tools/ssc-cgl-answer-key-calculator' : isMts ? '/tools/ssc-mts-answer-key-calculator' : '/tools/ssc-gd-answer-key-calculator',
    };
  }
  if (k.includes('alp')) {
    return {
      examLabel: 'RRB ALP',
      mockTab: 'mock-tests',
      mockSearch: '?exam=alp',
      mockHref: '/mock-tests?exam=alp',
      akTab: 'tools/rrb-alp-answer-key-calculator',
      akHref: '/tools/rrb-alp-answer-key-calculator',
    };
  }
  if (k.includes('ntpc')) {
    const isUg = k.includes('ug') || k.includes('12th');
    const examParam = isUg ? 'ntpc-ug' : 'ntpc-grad';
    return {
      examLabel: isUg ? 'RRB NTPC UG' : 'RRB NTPC',
      mockTab: 'mock-tests',
      mockSearch: `?exam=${examParam}`,
      mockHref: `/mock-tests?exam=${examParam}`,
      akTab: 'tools/rrb-ntpc-answer-key-calculator',
      akHref: '/tools/rrb-ntpc-answer-key-calculator',
    };
  }
  if (k.includes('group-d') || k.includes('groupd')) {
    return {
      examLabel: 'RRB Group D',
      mockTab: 'mock-tests',
      mockSearch: '?exam=groupd',
      mockHref: '/mock-tests?exam=groupd',
      akTab: 'tools/rrb-group-d-answer-key-calculator',
      akHref: '/tools/rrb-group-d-answer-key-calculator',
    };
  }
  if (k.includes('technician') || k.includes('tech3')) {
    return {
      examLabel: 'RRB Technician',
      mockTab: 'mock-tests',
      mockSearch: '?exam=tech3',
      mockHref: '/mock-tests?exam=tech3',
      akTab: 'tools/rrb-technician-je-answer-key-calculator',
      akHref: '/tools/rrb-technician-je-answer-key-calculator',
    };
  }
  return {
    examLabel: 'Railway',
    mockTab: 'mock-tests',
    mockSearch: '',
    mockHref: '/mock-tests',
    akTab: 'tools/rrb-answer-key-calculator',
    akHref: '/tools/rrb-answer-key-calculator',
  };
}

export default function CoreStrengthsBanner({ activeTab = '', onNavigateTab }) {
  const key = String(activeTab || '').toLowerCase();
  if (!key || EXCLUDED_ROUTES.has(key) || key.startsWith('embed/')) return null;

  const isMockPage = key === 'mock-tests';
  const isPyqPage = key === 'pyq-explorer';
  const isAnswerKeyPage = key.includes('answer-key-calculator');
  const isHi = key === 'hi' || key.startsWith('hi/');
  const ctx = resolveExamContext(key);

  const cards = [];
  const baseKey = key.replace(/^hi\//, '');

  if (ctx.isSsc) {
    if (baseKey !== ctx.mockTab) {
      cards.push({
        id: 'ssc-mocks',
        href: ctx.mockHref,
        onClick: (e) => {
          if (!onNavigateTab) return;
          e.preventDefault();
          onNavigateTab(ctx.mockTab);
        },
        icon: ClipboardList,
        tint: 'bg-[#F1EAFE] text-[#6D28D9]',
        tag: ctx.mockTag,
        title: isHi ? `${ctx.examLabel} टेस्ट सीरीज़` : `${ctx.examLabel} Mock Test Series`,
        desc: isHi
          ? 'फुल, सेक्शनल और चैप्टर टेस्ट हिंदी व अंग्रेज़ी में — मुफ़्त शुरू करें।'
          : 'Full, sectional and chapter tests in Hindi & English — free to start.',
        cta: isHi ? 'मॉक टेस्ट शुरू करें' : 'Open Test Series',
      });
    }
    cards.push({
      id: 'ssc-other',
      href: ctx.otherHref,
      onClick: (e) => {
        if (!onNavigateTab) return;
        e.preventDefault();
        onNavigateTab(ctx.otherTab);
      },
      icon: FileText,
      tint: 'bg-[#E7F8EE] text-[#14532D]',
      tag: ctx.otherTag,
      title: isHi ? `${ctx.otherLabel} टेस्ट सीरीज़` : `${ctx.otherLabel} Mock Test Series`,
      desc: isHi
        ? 'SSC का अलग अनुभाग — फुल, सेक्शनल और चैप्टर टेस्ट हिंदी व अंग्रेज़ी में।'
        : 'The separate SSC section — full, sectional and chapter tests in Hindi & English.',
      cta: isHi ? 'टेस्ट खोलें' : 'Open Test Series',
    });
    if (!isAnswerKeyPage) {
      cards.push({
        id: 'ssc-answer-key',
        href: ctx.akHref,
        onClick: (e) => {
          if (!onNavigateTab) return;
          e.preventDefault();
          onNavigateTab(ctx.akTab);
        },
        icon: ClipboardCheck,
        tint: 'bg-[#FFF3EC] text-[#C24E0A]',
        tag: 'FREE · NO LOGIN',
        title: isHi ? `${ctx.examLabel} आंसर की व रैंक चेकर` : `${ctx.examLabel} Answer Key & Rank Checker`,
        desc: isHi
          ? 'अपना SSC स्कोर, शिफ्ट रैंक और संभावित कटऑफ तुरंत देखें।'
          : 'Check your SSC score, shift rank and expected cutoff estimate.',
        cta: isHi ? 'स्कोर चेक करें' : 'Check Score & Rank',
      });
    }
  } else if (!isMockPage) {
    cards.push({
      id: 'mocks',
      href: ctx.mockHref,
      onClick: (e) => {
        if (!onNavigateTab) return;
        e.preventDefault();
        const yearParam = ctx.mockSearch ? new URLSearchParams(ctx.mockSearch.slice(1)).get('exam') : null;
        onNavigateTab('mock-tests', yearParam ? { year: yearParam } : {});
      },
      icon: ClipboardList,
      tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
      tag: '8,300+ CBT MOCKS',
      title: isHi ? `${ctx.examLabel} CBT टेस्ट सीरीज़` : `${ctx.examLabel} CBT Mock Test Series`,
      desc: isHi
        ? 'CBT-1, CBT-2, ट्रेड टेस्ट और साल-वार फुल/सेक्शनल पेपर हिंदी व अंग्रेज़ी में।'
        : 'Stage-wise CBT-1, CBT-2, Trades & Year-wise Full + Sectional mocks in Hindi & English.',
      cta: isHi ? 'मॉक टेस्ट शुरू करें' : 'Open Test Series',
    });
  }

  if (!ctx.isSsc && !isPyqPage) {
    cards.push({
      id: 'pyqs',
      href: '/pyq-explorer',
      onClick: (e) => {
        if (!onNavigateTab) return;
        e.preventDefault();
        onNavigateTab('pyq-explorer');
      },
      icon: FileText,
      tint: 'bg-[#E7F8EE] text-[#14532D]',
      tag: '21,483+ SOLVED PYQs',
      title: isHi ? 'पिछले वर्षों के प्रश्न (PYQ बैंक)' : 'Previous Year Question Bank (PYQs)',
      desc: isHi
        ? 'सभी शिफ्ट्स के हल किए गए प्रश्न विषय और अध्याय के अनुसार तुरंत प्रैक्टिस करें।'
        : 'Topic-wise & official shift-wise bilingual questions with detailed step solutions.',
      cta: isHi ? 'PYQ अभ्यास करें' : 'Explore PYQ Bank',
    });
  }

  if (!ctx.isSsc && !isAnswerKeyPage) {
    cards.push({
      id: 'answer-key',
      href: ctx.akHref,
      onClick: (e) => {
        if (!onNavigateTab) return;
        e.preventDefault();
        onNavigateTab(ctx.akTab);
      },
      icon: ClipboardCheck,
      tint: 'bg-[#FFF3EC] text-[#C24E0A]',
      tag: 'FREE · NO LOGIN',
      title: isHi ? `${ctx.examLabel} आंसर की व रैंक चेकर` : `${ctx.examLabel} Answer Key & Rank Checker`,
      desc: isHi
        ? 'Digialm रिस्पॉन्स शीट लिंक पेस्ट करें — तुरंत रॉ मार्क्स, नॉर्मलाइज़ेशन और रैंक देखें।'
        : 'Paste your official RRB Digialm link or HTML file for instant score, shift rank & cutoff estimate.',
      cta: isHi ? 'स्कोर चेक करें' : 'Check Score & Rank',
    });
  }

  if (cards.length === 0) return null;

  return (
    <section
      aria-label="Core practice and score tools"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8 print:hidden"
    >
      <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-6 shadow-xs space-y-4">
        <div className="rp-keep-dark rounded-xl bg-gradient-to-r from-[#181B22] to-[#252936] border border-[#2A303E] px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="inline-block px-2 py-0.5 rounded-full bg-[#EA580C] text-white text-[10px] font-extrabold uppercase tracking-wider">
              {ctx.isSsc ? (isHi ? 'SSC तैयारी मॉड्यूल' : 'SSC CORE') : isHi ? 'मुख्य तैयारी मॉड्यूल' : 'RAILWAYPREP CORE'}
            </span>
            <h2 className="mt-1 font-display text-base sm:text-lg font-extrabold text-white">
              {ctx.isSsc
                ? isHi ? 'SSC मॉक टेस्ट व स्कोर चेकर' : 'SSC Mock Tests & Score Checker'
                : isHi ? 'अपनी तैयारी को अगले स्तर पर ले जाएँ' : 'Practice Tests, Solved PYQs & Score Checker'}
            </h2>
          </div>
          <p className="text-xs text-slate-300 max-w-md">
            {ctx.isSsc
              ? isHi
                ? 'SSC GD, MTS, CGL, CHSL, Delhi Police Constable, Selection Post, Stenographer, JE Civil, Electrical व Mechanical टेस्ट सीरीज़ और SSC आंसर की चेकर — हर पेज से 1 क्लिक में पहुँचें।'
                : 'Jump straight into SSC GD, MTS, CGL, CHSL, Delhi Police Constable, Selection Post, Stenographer, JE Civil, Electrical & Mechanical mocks or the SSC answer key checker.'
              : isHi
                ? 'टेस्ट सीरीज़, 21,483+ PYQ और Digialm आंसर की — हर पेज से 1 क्लिक में पहुँचें।'
                : 'Jump straight into exam-wise CBT mocks, 21,483+ PYQs, or Digialm rank checking.'}
          </p>
        </div>

        <div className={`grid grid-cols-1 ${cards.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-3 sm:gap-4`}>
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <a
                key={c.id}
                href={c.href}
                onClick={c.onClick}
                className="group rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14]/70 border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 p-4 flex flex-col justify-between gap-3 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`w-9 h-9 rounded-lg inline-flex items-center justify-center ${c.tint}`}>
                      <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[#33506E] dark:text-slate-300 text-[10px] font-extrabold tracking-wide">
                      {c.tag}
                    </span>
                  </div>
                  <h3 className="text-[15px] font-extrabold text-[#102A43] dark:text-[#F8FAFC] group-hover:text-[#EA580C] dark:group-hover:text-[#FB923C] transition-colors">
                    {c.title}
                  </h3>
                  <p className="text-xs sm:text-[12.5px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                    {c.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[#EA580C] dark:text-[#FB923C]">
                  {c.cta} <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
