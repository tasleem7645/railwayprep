import React, { useEffect } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { CUTOFF_CATEGORIES, RRB_ZONES, getCutoffBenchmark } from '../utils/cutoffCalculator';
import {
  buildBreadcrumbListSchema,
  buildFaqPageSchema,
  injectPageJsonLd,
} from '../utils/seoConfig';
import { SEO_PAGE, SEO_CARD, SEO_TABLE_WRAP } from './SeoTemplateShell';

// Expected-cutoff benchmark pages. Every number here comes from
// src/utils/cutoffCalculator.js, which stores calibrated *estimates*
// (safe-score targets), not official RRB cutoffs — the page says so plainly.
const CUTOFF_PAGES = {
  'rrb-ntpc-cutoff': {
    crumb: 'RRB NTPC Cutoff',
    heading: 'RRB NTPC Expected Cutoff Benchmarks — Zone & Category Wise',
    intro:
      'Use these expected safe-score benchmarks to set your RRB NTPC CBT-1 preparation target. They are calibrated estimates for CBT-2 shortlisting, shown category-wise (UR, OBC, EWS, SC, ST) and zone-wise — not official RRB cutoffs, which are published only with the result.',
    examLink: { href: '/rrb-ntpc', route: 'rrb-ntpc', label: 'RRB NTPC pattern, syllabus & mock tests' },
    tracks: [
      { label: 'NTPC Graduate CBT-1 (100 marks)', test: { exam: 'RRB NTPC Graduate', examYear: 'ntpc-grad-2025', maxMarks: 100 } },
      { label: 'NTPC UG (12th) CBT-1 (100 marks)', test: { exam: 'RRB NTPC', maxMarks: 100 } },
    ],
    faqs: [
      {
        q: 'Are these the official RRB NTPC cutoffs?',
        a: 'No. These are expected safe-score benchmarks calibrated for preparation targets. The official category-wise cutoff for your zone is published by your RRB along with the CBT-1 result and scorecard.',
      },
      {
        q: 'Why does the benchmark differ by zone?',
        a: 'Competition and vacancy counts differ across RRB zones, so the score needed for CBT-2 shortlisting is usually higher in high-competition zones such as Prayagraj and Chandigarh than in lower-competition zones.',
      },
      {
        q: 'How should I use these numbers?',
        a: 'Treat the benchmark for your category and zone as a minimum target in full mock tests, and aim a few marks above it to allow for shift difficulty and normalization.',
      },
    ],
  },
  'rrb-alp-cutoff': {
    crumb: 'RRB ALP Cutoff',
    heading: 'RRB ALP Expected Cutoff Benchmarks — Zone & Category Wise',
    intro:
      'Use these expected safe-score benchmarks to set your RRB ALP preparation target for CBT-1 shortlisting and CBT-2 Part A merit. They are calibrated estimates, not official RRB cutoffs. CBT-2 Part B (trade) has a fixed official qualifying rule: 35% marks for all categories.',
    examLink: { href: '/rrb-alp', route: 'rrb-alp', label: 'RRB ALP pattern, syllabus & mock tests' },
    tracks: [
      { label: 'ALP CBT-1 (75 marks)', test: { title: 'RRB ALP CBT-1', maxMarks: 75 } },
      { label: 'ALP CBT-2 Part A (100 marks)', test: { stage: 'CBT-2', examYear: 'cbt2', maxMarks: 100 } },
    ],
    faqs: [
      {
        q: 'Are these the official RRB ALP cutoffs?',
        a: 'No. These are expected safe-score benchmarks calibrated for preparation targets. The official category-wise cutoff for your zone is published by your RRB along with the result.',
      },
      {
        q: 'What is the qualifying mark for ALP CBT-2 Part B?',
        a: 'Part B is a qualifying trade test: you must score at least 35% (26.25 out of 75) regardless of category or zone. Part B marks are not added to the merit score.',
      },
      {
        q: 'How should I use these numbers?',
        a: 'Treat the benchmark for your category and zone as a minimum target in full mock tests, and aim a few marks above it to allow for shift difficulty and normalization.',
      },
    ],
  },
  'rrb-group-d-cutoff': {
    crumb: 'RRB Group D Cutoff',
    heading: 'RRB Group D Expected Cutoff Benchmarks — Zone & Category Wise',
    intro:
      'Use these expected safe-score benchmarks to set your RRB Group D Level-1 CBT preparation target for PET shortlisting. They are calibrated estimates shown category-wise (UR, OBC, EWS, SC, ST) and zone-wise — not official RRB cutoffs, which are published only with the result.',
    examLink: { href: '/rrb-group-d', route: 'rrb-group-d', label: 'RRB Group D pattern, syllabus & mock tests' },
    tracks: [
      { label: 'Group D Level-1 CBT (100 marks)', test: { exam: 'Group D', examYear: 'groupd-2025', maxMarks: 100 } },
    ],
    faqs: [
      {
        q: 'Are these the official RRB Group D cutoffs?',
        a: 'No. These are expected safe-score benchmarks calibrated for preparation targets. The official category-wise cutoff for your zone is published by your RRB along with the CBT result.',
      },
      {
        q: 'Why does the benchmark differ by zone?',
        a: 'Competition and vacancy counts differ across RRB zones, so the score needed for PET shortlisting is usually higher in high-competition zones such as Prayagraj and Chandigarh than in lower-competition zones.',
      },
      {
        q: 'How should I use these numbers?',
        a: 'Treat the benchmark for your category and zone as a minimum target in full mock tests, and aim a few marks above it to allow for shift difficulty and normalization.',
      },
    ],
  },
  'rrb-technician-cutoff': {
    crumb: 'RRB Technician Cutoff',
    heading: 'RRB Technician Expected Cutoff Benchmarks — Zone & Category Wise',
    intro:
      'Use these expected safe-score benchmarks to set your RRB Technician Grade-III CBT preparation target. They are calibrated estimates shown category-wise (UR, OBC, EWS, SC, ST) and zone-wise — not official RRB cutoffs, which are published only with the result.',
    examLink: { href: '/rrb-technician', route: 'rrb-technician', label: 'RRB Technician pattern, syllabus & mock tests' },
    tracks: [
      { label: 'Technician Grade-III CBT (100 marks)', test: { exam: 'Technician', examYear: 'tech3-2024', maxMarks: 100 } },
    ],
    faqs: [
      {
        q: 'Are these the official RRB Technician cutoffs?',
        a: 'No. These are expected safe-score benchmarks calibrated for preparation targets. The official category-wise cutoff for your zone is published by your RRB along with the CBT result.',
      },
      {
        q: 'Why does the benchmark differ by zone?',
        a: 'Competition and vacancy counts differ across RRB zones, so the merit score is usually higher in high-competition zones such as Prayagraj and Chandigarh than in lower-competition zones.',
      },
      {
        q: 'How should I use these numbers?',
        a: 'Treat the benchmark for your category and zone as a minimum target in full mock tests, and aim a few marks above it to allow for shift difficulty and normalization.',
      },
    ],
  },
};

const OTHER_CUTOFF_LINKS = [
  { href: '/rrb-ntpc-cutoff', route: 'rrb-ntpc-cutoff', label: 'NTPC cutoff benchmarks' },
  { href: '/rrb-alp-cutoff', route: 'rrb-alp-cutoff', label: 'ALP cutoff benchmarks' },
  { href: '/rrb-group-d-cutoff', route: 'rrb-group-d-cutoff', label: 'Group D cutoff benchmarks' },
  { href: '/rrb-technician-cutoff', route: 'rrb-technician-cutoff', label: 'Technician cutoff benchmarks' },
];

export default function CutoffPageView({ routeKey = 'rrb-ntpc-cutoff', onNavigateTab }) {
  const page = CUTOFF_PAGES[routeKey] || CUTOFF_PAGES['rrb-ntpc-cutoff'];

  // FAQPage + BreadcrumbList JSON-LD matching the visible FAQ section and
  // breadcrumb below (the static generator emits the same schema).
  useEffect(
    () =>
      injectPageJsonLd([
        buildFaqPageSchema(page.faqs),
        buildBreadcrumbListSchema([
          { name: 'Home', path: '/' },
          { name: page.crumb.replace(' Cutoff', ''), path: page.examLink.href },
          { name: 'Expected Cutoff', path: `/${routeKey}` },
        ]),
      ]),
    // page is derived from routeKey alone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [routeKey]
  );

  const nav = (tab, opts) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigateTab) return;
    e.preventDefault();
    onNavigateTab(tab, opts);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className={SEO_PAGE}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-1 gap-y-1 text-[13px] text-[#5B6570] mb-3">
          <a href="/" onClick={nav('home')} className="hover:text-[#102A43] hover:underline">Home</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <a href={page.examLink.href} onClick={nav(page.examLink.route)} className="hover:text-[#102A43] hover:underline">{page.crumb.replace(' Cutoff', '')}</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-[#102A43] font-semibold">Expected Cutoff</span>
        </nav>

        <h1 className="text-[26px] sm:text-[32px] font-extrabold tracking-tight text-[#102A43] leading-tight">{page.heading}</h1>
        <p className="mt-3 text-[15px] sm:text-base text-[#3D4A57] leading-relaxed max-w-3xl">{page.intro}</p>
        <p className="mt-3 border border-l-[6px] border-[#F0C9A8] border-l-[#C24E0A] bg-[#FFF3EC] rounded-2xl px-4 py-3 text-[14px] font-medium text-[#7A3E0A] leading-relaxed">
          These are <strong>expected benchmarks (estimates)</strong> for setting a preparation target — not official
          RRB cutoffs and not previous-year official figures. Always check your official scorecard and zone RRB
          notice for the real cutoff.
        </p>

        {page.tracks.map((track) => {
          const allIndia = getCutoffBenchmark(track.test, 'ALL');
          return (
            <section key={track.label} className="mt-9">
              <h2 className="text-[20px] sm:text-[22px] font-bold text-[#102A43]">{track.label}</h2>
              <p className="mt-1 text-[14px] text-[#5B6570]">{allIndia.label}. {allIndia.note}</p>

              <h3 className="mt-5 text-[17px] font-bold text-[#102A43]">All-India expected benchmark by category</h3>
              <div className={`mt-3 ${SEO_TABLE_WRAP}`}>
                <table className="w-full min-w-[560px] text-[15px]">
                  <thead>
                    <tr className="border-b border-[#DFE3E8] bg-[#F5F8FC] text-left">
                      <th scope="col" className="px-3 sm:px-4 py-2.5 font-semibold text-[#102A43]">Category</th>
                      {CUTOFF_CATEGORIES.map((cat) => (
                        <th key={cat} scope="col" className="px-3 sm:px-4 py-2.5 font-semibold text-[#102A43] text-right">{cat}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="px-3 sm:px-4 py-2.5">Expected safe score / {allIndia.maxMarks}</td>
                      {CUTOFF_CATEGORIES.map((cat) => (
                        <td key={cat} className="px-3 sm:px-4 py-2.5 text-right tabular-nums font-semibold">{allIndia.cutoffs[cat]}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>

              <h3 className="mt-6 text-[17px] font-bold text-[#102A43]">Zone-wise expected benchmark</h3>
              <div className={`mt-3 ${SEO_TABLE_WRAP}`}>
                <table className="w-full text-[15px] min-w-[640px]">
                  <thead>
                    <tr className="border-b border-[#DFE3E8] bg-[#F5F8FC] text-left">
                      <th scope="col" className="px-3 sm:px-4 py-2.5 font-semibold text-[#102A43]">RRB zone</th>
                      <th scope="col" className="px-3 sm:px-4 py-2.5 font-semibold text-[#102A43]">Competition</th>
                      {CUTOFF_CATEGORIES.map((cat) => (
                        <th key={cat} scope="col" className="px-3 sm:px-4 py-2.5 font-semibold text-[#102A43] text-right">{cat}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {RRB_ZONES.filter((z) => z.code !== 'ALL').map((zone) => {
                      const bench = getCutoffBenchmark(track.test, zone.code);
                      return (
                        <tr key={zone.code} className="border-b border-[#EEF1F4] last:border-0 hover:bg-[#F7F9FB]">
                          <td className="px-3 sm:px-4 py-2.5">{zone.name}</td>
                          <td className="px-3 sm:px-4 py-2.5 text-[#3D4A57]">{zone.competition}</td>
                          {CUTOFF_CATEGORIES.map((cat) => (
                            <td key={cat} className="px-3 sm:px-4 py-2.5 text-right tabular-nums">{bench.cutoffs[cat]}</td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}

        <section className={`mt-9 ${SEO_CARD} p-4 sm:p-6`}>
          <h2 className="text-[18px] font-bold text-[#102A43]">Reach the safe score</h2>
          <ul className="mt-3 space-y-2.5 text-[15px]">
            <li>
              <a href={page.examLink.href} onClick={nav(page.examLink.route)} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline break-words">
                {page.examLink.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/mock-tests" onClick={nav('mock-tests')} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline break-words">
                Full CBT mock tests <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/pyq-explorer" onClick={nav('pyq-explorer')} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline break-words">
                Topic-wise previous-year questions (PYQs) <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/daily-quiz" onClick={nav('daily-quiz')} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline break-words">
                Today&apos;s daily quiz (10 questions) <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/cutoff-predictor" onClick={nav('cutoff-predictor')} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline break-words">
                Cutoff Predictor — check your marks against real student data <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/tools/rrb-cutoff-competition-archive" onClick={nav('tools/rrb-cutoff-competition-archive')} className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline break-words">
                Zone cutoff &amp; competition explorer tool <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
          </ul>
          <h3 className="mt-5 text-[15px] font-bold text-[#102A43]">Other exams&apos; cutoff benchmarks</h3>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
            {OTHER_CUTOFF_LINKS.filter((l) => l.route !== routeKey).map((l) => (
              <li key={l.route}>
                <a href={l.href} onClick={nav(l.route)} className="font-semibold text-[#1D6FB8] hover:underline">{l.label}</a>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-9">
          <h2 className="text-[20px] font-bold text-[#102A43]">Frequently asked questions</h2>
          <div className={`mt-3 ${SEO_CARD} divide-y divide-[#EEF1F4] overflow-hidden`}>
            {page.faqs.map((faq) => (
              <details key={faq.q} className="px-4 sm:px-5 py-3.5">
                <summary className="text-[15px] font-semibold text-[#102A43] cursor-pointer marker:text-[#B34A08]">{faq.q}</summary>
                <p className="mt-2 text-[15px] text-[#3D4A57] leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-[#5B6570] leading-relaxed">
            RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the
            Railway Recruitment Boards. Official cutoffs are published only by your zone RRB with the result.
          </p>
        </section>
      </div>
    </div>
  );
}
