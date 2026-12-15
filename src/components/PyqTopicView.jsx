import React, { useEffect } from 'react';
import { ArrowRight, BarChart3, ChevronRight, Play } from 'lucide-react';
import {
  PYQ_ANALYSED_SHIFTS,
  getPyqTopicBySlug,
  getRelatedPyqTopics,
} from '../data/pyqTopicsData';
import {
  buildBreadcrumbListSchema,
  buildFaqPageSchema,
  injectPageJsonLd,
} from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';

// Topic-wise PYQ landing page (/pyq/<slug>).
export function pyqTopicFaqs(topic) {
  return [
    {
      q: `How many ${topic.name} questions came in recent RRB papers?`,
      a: `In our analysis of ${PYQ_ANALYSED_SHIFTS} official RRB shift papers, ${topic.count.toLocaleString('en-IN')} questions were from ${topic.name} — an average of about ${topic.avgPerShift} questions per shift.`,
    },
    {
      q: `Which RRB exams ask ${topic.name} questions?`,
      a: `${topic.subject} is part of the CBT syllabus for RRB NTPC, ALP, Group D, Technician and RPF, so this topic is relevant across railway exams. Check your exam's pattern page for the exact subject weightage.`,
    },
    {
      q: 'Are the solutions available in Hindi and English?',
      a: 'Yes. Previous-year questions in the PYQ Explorer have Hindi and English toggle support with step-by-step solutions.',
    },
  ];
}

export default function PyqTopicView({ slug = '', onNavigateTab = null }) {
  const topic = getPyqTopicBySlug(slug);

  useEffect(() => {
    if (!topic) return;
    injectPageJsonLd([
      buildBreadcrumbListSchema([
        { name: 'Home', path: '/' },
        { name: 'PYQ Explorer', path: '/pyq-explorer' },
        { name: topic.name, path: topic.path },
      ]),
      buildFaqPageSchema(pyqTopicFaqs(topic)),
    ]);
  }, [topic]);

  if (!topic) return null;
  const related = getRelatedPyqTopics(topic);
  const faqs = pyqTopicFaqs(topic);

  const nav = (e, route, opts) => {
    if (!onNavigateTab) return;
    e.preventDefault();
    onNavigateTab(route, opts);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={SEO_PAGE}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-7">
        <nav className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[13px] text-[#64748B] dark:text-[#94A3B8]" aria-label="Breadcrumb">
          <a href="/" onClick={(e) => nav(e, 'home')} className="hover:text-[#EA580C] hover:underline">Home</a>
          <ChevronRight className="w-3.5 h-3.5" />
          <a href="/pyq-explorer" onClick={(e) => nav(e, 'pyq-explorer')} className="hover:text-[#EA580C] hover:underline">PYQ Explorer</a>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#111827] dark:text-[#F8FAFC] font-semibold">{topic.name}</span>
        </nav>

        {/* Option 3 Charcoal Topic Masthead */}
        <header className={SEO_HERO}>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white rp-keep-white text-[11px] font-black uppercase tracking-wider">
              <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
              {topic.subject}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 text-[11px] font-bold">
              {topic.nameHi}
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/35 text-[#86EFAC] text-[11px] font-bold">
              Analysed across {PYQ_ANALYSED_SHIFTS} Shifts
            </span>
          </div>

          <h1 className="font-display text-[26px] sm:text-[35px] font-black text-white leading-tight max-w-3xl">
            {topic.name} — Railway PYQs
          </h1>
          <p className="text-[14.5px] sm:text-[15.5px] leading-relaxed text-slate-300 mt-2.5 max-w-3xl">{topic.blurb}</p>

          <div className="flex flex-col min-[430px]:flex-row min-[430px]:flex-wrap gap-2.5 mt-5">
            <a
              href={`/pyq-explorer?topic=${topic.slug}`}
              onClick={(e) => nav(e, 'pyq-explorer', { search: `?topic=${topic.slug}` })}
              className="min-h-[46px] justify-center px-5 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-extrabold text-[14.5px] inline-flex items-center gap-1.5 text-center transition-colors"
            >
              <Play className="w-4 h-4 fill-white" aria-hidden="true" /> Practice PYQs <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="/mock-tests"
              onClick={(e) => nav(e, 'mock-tests')}
              className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 transition-colors text-white rp-keep-white font-bold text-[14px] text-center"
            >
              Free mock tests
            </a>
            <a
              href="/daily-quiz"
              onClick={(e) => nav(e, 'daily-quiz')}
              className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 transition-colors text-white rp-keep-white font-bold text-[14px] text-center"
            >
              Daily quiz
            </a>
          </div>
        </header>

        <section className="grid grid-cols-3 gap-2.5 sm:gap-4" aria-label="Topic weightage">
          <div className={`min-w-0 p-3.5 sm:p-5 ${SEO_CARD} text-center sm:text-left`}>
            <div className="text-[20px] sm:text-[28px] font-extrabold text-[#111827] dark:text-[#F8FAFC] tabular-nums break-all">{topic.count.toLocaleString('en-IN')}</div>
            <p className="text-[11px] sm:text-[13px] leading-snug text-[#64748B] dark:text-[#94A3B8] mt-1 break-words">
              questions from this topic in {PYQ_ANALYSED_SHIFTS} analysed official RRB shift papers
            </p>
          </div>
          <div className={`min-w-0 p-3.5 sm:p-5 ${SEO_CARD} text-center sm:text-left`}>
            <div className="text-[20px] sm:text-[28px] font-extrabold text-[#EA580C] dark:text-[#FB923C] tabular-nums break-all">~{topic.avgPerShift}</div>
            <p className="text-[11px] sm:text-[13px] leading-snug text-[#64748B] dark:text-[#94A3B8] mt-1 break-words">average questions per shift from this topic</p>
          </div>
          <div className={`min-w-0 p-3.5 sm:p-5 ${SEO_CARD} text-center sm:text-left`}>
            <div className="text-[20px] sm:text-[28px] font-extrabold text-[#16A34A] dark:text-[#4ADE80] tabular-nums break-all">{topic.pctInSubject}%</div>
            <p className="text-[11px] sm:text-[13px] leading-snug text-[#64748B] dark:text-[#94A3B8] mt-1 break-words">
              share of all {topic.subject} questions in the analysed papers
            </p>
          </div>
        </section>

        {topic.subtopics.length > 0 && (
          <section className={`p-5 sm:p-6 ${SEO_CARD}`}>
            <h2 className="text-[19px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">Most repeated subtopics</h2>
            <ul className="mt-3 space-y-2 text-[15px] text-[#334155] dark:text-[#CBD5E1]">
              {topic.subtopics.map((s) => (
                <li key={s} className="flex items-start gap-2.5">
                  <span className="text-[#EA580C] font-black">•</span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
            <p className="text-[13px] text-[#64748B] dark:text-[#94A3B8] mt-4">
              Subtopics are taken from the same shift-paper analysis. The Practice PYQs button above opens
              the PYQ Explorer already filtered to this topic, with Hindi/English solutions.
            </p>
          </section>
        )}

        <section className={`p-5 sm:p-6 ${SEO_CARD}`}>
          <h2 className="text-[19px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">Exam relevance</h2>
          <p className="text-[15px] leading-relaxed text-[#475569] dark:text-[#CBD5E1] mt-2">
            {topic.subject} is asked in RRB NTPC, ALP, Group D, Technician and RPF CBT papers. See the
            pattern and syllabus for your exam, then practise this topic chapter-wise before full mocks.
          </p>
          <div className="flex flex-wrap gap-2 mt-4">
            {[
              ['/rrb-ntpc', 'rrb-ntpc', 'RRB NTPC'],
              ['/rrb-alp', 'rrb-alp', 'RRB ALP'],
              ['/rrb-group-d', 'rrb-group-d', 'RRB Group D'],
              ['/rrb-technician', 'rrb-technician', 'RRB Technician'],
              ['/current-affairs', 'current-affairs', 'Current affairs & GK'],
            ].map(([href, route, label]) => (
              <a
                key={href}
                href={href}
                onClick={(e) => nav(e, route)}
                className={`${SEO_MUTED} inline-flex items-center min-h-[36px] px-3.5 py-1.5 font-semibold text-[14px] text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C] hover:text-[#EA580C] transition-colors`}
              >
                {label}
              </a>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-[19px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">Related PYQ topics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
            {related.map((t) => (
              <a
                key={t.slug}
                href={t.path}
                onClick={(e) => nav(e, t.routeKey)}
                className={`min-w-0 p-4 ${SEO_CARD} hover:border-[#EA580C] block break-words transition-colors group`}
              >
                <div className="font-bold text-[15px] text-[#111827] dark:text-[#F8FAFC] group-hover:text-[#EA580C] leading-snug">{t.name}</div>
                <div className="text-[13px] text-[#64748B] dark:text-[#94A3B8] mt-1">
                  {t.count.toLocaleString('en-IN')} PYQs · ~{t.avgPerShift}/shift
                </div>
              </a>
            ))}
          </div>
        </section>

        <section className={`p-5 sm:p-6 ${SEO_CARD}`}>
          <h2 className="text-[19px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">Frequently asked questions</h2>
          <div className="mt-3 divide-y divide-[#E5E7EB] dark:divide-[#252B3B]">
            {faqs.map((f) => (
              <details key={f.q} className="py-3.5">
                <summary className="font-bold text-[15px] text-[#111827] dark:text-[#F8FAFC] cursor-pointer marker:text-[#EA580C]">{f.q}</summary>
                <p className="text-[14.5px] sm:text-[15px] text-[#475569] dark:text-[#CBD5E1] mt-2 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
