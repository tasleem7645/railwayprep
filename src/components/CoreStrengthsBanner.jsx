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
  const k = String(routeKey || '').toLowerCase();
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

  if (!isMockPage) {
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
      tag: '1,075+ CBT MOCKS',
      title: isHi ? `${ctx.examLabel} CBT टेस्ट सीरीज़` : `${ctx.examLabel} CBT Mock Test Series`,
      desc: isHi
        ? 'CBT-1, CBT-2, ट्रेड टेस्ट और साल-वार फुल/सेक्शनल पेपर हिंदी व अंग्रेज़ी में।'
        : 'Stage-wise CBT-1, CBT-2, Trades & Year-wise Full + Sectional mocks in Hindi & English.',
      cta: isHi ? 'मॉक टेस्ट शुरू करें' : 'Open Test Series',
    });
  }

  if (!isPyqPage) {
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

  if (!isAnswerKeyPage) {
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
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 print:hidden"
    >
      <div className="rounded-2xl bg-[#F8FAFC] border border-[#DFE3E8] p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-display text-base sm:text-lg font-extrabold text-[#102A43]">
              {isHi ? 'अपनी तैयारी को अगले स्तर पर ले जाएँ' : 'Practice Tests, Solved PYQs & Score Checker'}
            </h2>
            <p className="text-xs sm:text-[13px] text-[#5B6570]">
              {isHi
                ? 'RailwayPrep के मुख्य टूल्स — बिना किसी विज्ञापन या झंझट के सीधे अभ्यास शुरू करें।'
                : 'Quick jump to RailwayPrep’s core preparation modules — structured exam-wise & year-wise.'}
            </p>
          </div>
        </div>

        <div className={`grid grid-cols-1 ${cards.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-3 sm:gap-4`}>
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <a
                key={c.id}
                href={c.href}
                onClick={c.onClick}
                className="group rounded-xl bg-white border border-[#DFE3E8] hover:border-[#BFD9F2] shadow-sm p-4 flex flex-col justify-between gap-3 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`w-9 h-9 rounded-lg inline-flex items-center justify-center ${c.tint}`}>
                      <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#F2F6FA] text-[#33506E] text-[10px] font-extrabold tracking-wide">
                      {c.tag}
                    </span>
                  </div>
                  <h3 className="text-[15px] font-extrabold text-[#102A43] group-hover:text-[#1D6FB8] transition-colors">
                    {c.title}
                  </h3>
                  <p className="text-xs sm:text-[12.5px] text-[#5B6570] leading-relaxed">
                    {c.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-[#C24E0A]">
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
