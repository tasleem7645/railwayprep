import React, { useEffect } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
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
import { SEO_PAGE, SEO_CARD } from './SeoTemplateShell';

// Topic-wise PYQ landing page (/pyq/<slug>). Counts come from
// PYQ_WEIGHTAGE_STATS via src/data/pyqTopicsData.js — analysed from
// official shift papers, never hand-typed marketing numbers.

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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <nav className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[13px] text-[var(--rp-text-muted)]" aria-label="Breadcrumb">
        <a href="/" onClick={(e) => nav(e, 'home')} className="text-[var(--rp-link)] hover:underline">Home</a>
        <ChevronRight className="w-3.5 h-3.5" />
        <a href="/pyq-explorer" onClick={(e) => nav(e, 'pyq-explorer')} className="text-[var(--rp-link)] hover:underline">PYQ Explorer</a>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[var(--rp-text)] font-semibold">{topic.name}</span>
      </nav>

      <header className="max-w-3xl">
        <h1 className="text-[26px] sm:text-[32px] font-extrabold text-[#102A43] leading-tight">
          {topic.name} — Railway PYQs
        </h1>
        <p className="text-[15px] text-[var(--rp-text-muted)] mt-2">{topic.nameHi} · {topic.subject}</p>
        <p className="text-[15px] leading-relaxed text-[var(--rp-text)] mt-3">{topic.blurb}</p>
        <div className="flex flex-col min-[430px]:flex-row min-[430px]:flex-wrap gap-2.5 mt-5">
          <a
            href={`/pyq-explorer?topic=${topic.slug}`}
            onClick={(e) => nav(e, 'pyq-explorer', { search: `?topic=${topic.slug}` })}
            className="min-h-[48px] justify-center px-5 py-2.5 rounded-[10px] bg-[#C24E0A] hover:bg-[#B34A08] text-white font-bold text-[15px] inline-flex items-center gap-1.5 text-center"
          >
            Practice PYQs <ArrowRight className="w-4 h-4" />
          </a>
          <a
            href="/mock-tests"
            onClick={(e) => nav(e, 'mock-tests')}
            className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-[10px] bg-white border border-[#C3CCD4] hover:border-[#102A43] transition-colors text-[#102A43] font-bold text-[15px] text-center"
          >
            Free mock tests
          </a>
          <a
            href="/daily-quiz"
            onClick={(e) => nav(e, 'daily-quiz')}
            className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-[10px] bg-white border border-[#C3CCD4] hover:border-[#102A43] transition-colors text-[#102A43] font-bold text-[15px] text-center"
          >
            Daily quiz
          </a>
        </div>
      </header>

      <section className="grid grid-cols-3 gap-2 sm:gap-4" aria-label="Topic weightage">
        <div className={`min-w-0 p-3 sm:p-5 ${SEO_CARD} text-center sm:text-left`}>
          <div className="text-[20px] sm:text-[28px] font-extrabold text-[#102A43] tabular-nums break-all">{topic.count.toLocaleString('en-IN')}</div>
          <p className="text-[11px] sm:text-[13px] leading-snug text-[var(--rp-text-muted)] mt-1 break-words">
            questions from this topic in {PYQ_ANALYSED_SHIFTS} analysed official RRB shift papers
          </p>
        </div>
        <div className={`min-w-0 p-3 sm:p-5 ${SEO_CARD} text-center sm:text-left`}>
          <div className="text-[20px] sm:text-[28px] font-extrabold text-[#102A43] tabular-nums break-all">~{topic.avgPerShift}</div>
          <p className="text-[11px] sm:text-[13px] leading-snug text-[var(--rp-text-muted)] mt-1 break-words">average questions per shift from this topic</p>
        </div>
        <div className={`min-w-0 p-3 sm:p-5 ${SEO_CARD} text-center sm:text-left`}>
          <div className="text-[20px] sm:text-[28px] font-extrabold text-[#102A43] tabular-nums break-all">{topic.pctInSubject}%</div>
          <p className="text-[11px] sm:text-[13px] leading-snug text-[var(--rp-text-muted)] mt-1 break-words">
            share of all {topic.subject} questions in the analysed papers
          </p>
        </div>
      </section>

      {topic.subtopics.length > 0 && (
        <section className={`p-4 sm:p-6 ${SEO_CARD}`}>
          <h2 className="text-[19px] font-extrabold text-[#102A43]">Most repeated subtopics</h2>
          <ul className="mt-3 space-y-2 text-[15px] text-[var(--rp-text)]">
            {topic.subtopics.map((s) => (
              <li key={s} className="flex items-start gap-2">
                <span className="text-[#B34A08] font-black">•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
          <p className="text-[13px] text-[var(--rp-text-muted)] mt-4">
            Subtopics are taken from the same shift-paper analysis. The Practice PYQs button above opens
            the PYQ Explorer already filtered to this topic, with Hindi/English solutions.
          </p>
        </section>
      )}

      <section className={`p-4 sm:p-6 ${SEO_CARD}`}>
        <h2 className="text-[19px] font-extrabold text-[#102A43]">Exam relevance</h2>
        <p className="text-[15px] leading-relaxed text-[var(--rp-text)] mt-2">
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
            <a key={href} href={href} onClick={(e) => nav(e, route)} className="inline-flex items-center min-h-[36px] px-3 py-1.5 rounded-full bg-[#F5F8FC] border border-[#E3EAF2] text-[#1D6FB8] font-semibold text-[14px] hover:border-[#102A43] transition-colors">
              {label}
            </a>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-[19px] font-extrabold text-[#102A43]">Related PYQ topics</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          {related.map((t) => (
            <a
              key={t.slug}
              href={t.path}
              onClick={(e) => nav(e, t.routeKey)}
              className={`min-w-0 p-4 ${SEO_CARD} hover:border-[#C24E0A] block break-words`}
            >
              <div className="font-bold text-[15px] text-[#102A43] leading-snug">{t.name}</div>
              <div className="text-[13px] text-[var(--rp-text-muted)] mt-1">
                {t.count.toLocaleString('en-IN')} PYQs · ~{t.avgPerShift}/shift
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className={`p-4 sm:p-6 ${SEO_CARD}`}>
        <h2 className="text-[19px] font-extrabold text-[#102A43]">Frequently asked questions</h2>
        <div className="mt-3 divide-y divide-[#EEF1F4]">
          {faqs.map((f) => (
            <details key={f.q} className="py-3">
              <summary className="font-bold text-[15px] text-[#102A43] cursor-pointer marker:text-[#B34A08]">{f.q}</summary>
              <p className="text-[15px] text-[var(--rp-text-muted)] mt-2 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      </div>
    </div>
  );
}
