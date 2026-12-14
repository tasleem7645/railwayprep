import React, { useEffect } from 'react';
import { BookOpen, CalendarDays, ChevronRight, FileText, Gauge, Info, Play, Scale, Target, TrendingDown, TrendingUp } from 'lucide-react';
import { Chip, LinkTile, MiniBar, SectionHeading, StatCard, StatGrid, competitionTone } from './VisualBits';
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
      { label: 'ALP CBT-2 Part A (100 marks)', test: { stage: 'CBT-2', examYear: 'alp-2025-cbt2', maxMarks: 100 } },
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
          Cutoff is decided zone-wise in RRB recruitment; All India rank is for comparison only. These are <strong>expected zone benchmarks (estimates)</strong> for setting a preparation target — not official
          RRB cutoffs and not previous-year official figures. Always check your official scorecard and zone RRB
          notice for the real cutoff.
        </p>

        {page.tracks.map((track) => {
          const trackBench = getCutoffBenchmark(track.test, 'ALL'); // label/note only — no All India cutoff is shown
          const zoneRows = RRB_ZONES.filter((z) => z.code !== 'ALL').map((zone) => ({
            zone,
            bench: getCutoffBenchmark(track.test, zone.code),
          }));
          const urValues = zoneRows.map((r) => r.bench.cutoffs.UR).filter((v) => typeof v === 'number');
          const highest = zoneRows.reduce((a, b) => (b.bench.cutoffs.UR > a.bench.cutoffs.UR ? b : a), zoneRows[0]);
          const lowest = zoneRows.reduce((a, b) => (b.bench.cutoffs.UR < a.bench.cutoffs.UR ? b : a), zoneRows[0]);
          const maxMarks = track.test.maxMarks || trackBench.maxMarks || 100;
          return (
            <section key={track.label} className="mt-9">
              <SectionHeading icon={Target} eyebrow="Expected benchmark — estimate, not official cutoff" title={track.label} sub={`${trackBench.label}. ${trackBench.note}`} />
              <div className="mt-4">
                <StatGrid>
                  <StatCard icon={TrendingUp} tone="red" label="Highest UR benchmark" value={`${highest.bench.cutoffs.UR} / ${maxMarks}`} sub={highest.zone.name} barValue={highest.bench.cutoffs.UR} barMax={maxMarks} />
                  <StatCard icon={TrendingDown} tone="green" label="Lowest UR benchmark" value={`${lowest.bench.cutoffs.UR} / ${maxMarks}`} sub={lowest.zone.name} barValue={lowest.bench.cutoffs.UR} barMax={maxMarks} />
                  <StatCard icon={Gauge} tone="orange" label="Zone-to-zone UR gap" value={`${(Math.max(...urValues) - Math.min(...urValues)).toFixed(1)} marks`} sub="Why zone choice matters" />
                  <StatCard icon={Scale} tone="blue" label="Categories shown" value={CUTOFF_CATEGORIES.join(' · ')} sub={`${zoneRows.length} RRB zones compared`} />
                </StatGrid>
              </div>

              <h3 className="mt-6 text-[17px] font-bold text-[#102A43]">Zone-wise expected cutoff benchmark by category</h3>
              <div className={`mt-3 ${SEO_TABLE_WRAP}`}>
                <table className="w-full text-[15px] min-w-[640px]">
                  <thead>
                    <tr className="border-b border-[#DFE3E8] bg-[#F5F8FC] text-left">
                      <th scope="col" className="px-3 sm:px-4 py-2.5 font-semibold text-[#102A43]">RRB zone</th>
                      <th scope="col" className="px-3 sm:px-4 py-2.5 font-semibold text-[#102A43]">Competition</th>
                      {CUTOFF_CATEGORIES.map((cat) => (
                        <th key={cat} scope="col" className="px-3 sm:px-4 py-2.5 font-semibold text-[#102A43] text-right">
                          <Chip tone={cat === 'UR' ? 'orange' : 'blue'}>{cat}</Chip>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {zoneRows.map(({ zone, bench }) => (
                      <tr key={zone.code} className="border-b border-[#EEF1F4] last:border-0 hover:bg-[#F7F9FB]">
                        <td className="px-3 sm:px-4 py-2.5 font-semibold text-[#102A43]">{zone.name}</td>
                        <td className="px-3 sm:px-4 py-2.5"><Chip tone={competitionTone(zone.competition)}>{zone.competition}</Chip></td>
                        {CUTOFF_CATEGORIES.map((cat) => (
                          <td key={cat} className={`px-3 sm:px-4 py-2.5 text-right tabular-nums ${cat === 'UR' ? 'font-extrabold text-[#102A43]' : 'text-[#3D4A57]'}`}>
                            {bench.cutoffs[cat]}
                            {cat === 'UR' && <MiniBar value={bench.cutoffs[cat]} max={maxMarks} tone={competitionTone(zone.competition)} className="mt-1.5 ml-auto w-16" />}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}

        <section className="mt-9">
          <SectionHeading
            icon={Info}
            eyebrow="How to use these benchmarks"
            title="Reading the table without fooling yourself"
            sub="Original preparation guidance. These benchmarks are calibrated estimates for setting a target — they are not official cutoffs and not previous-year official figures."
          />
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              { icon: Target, tone: 'orange', title: 'Set your target above the line', body: 'Find your zone and category row, then aim a few marks above that benchmark in full mock tests. The margin covers a harder shift, normalisation movement and exam-day mistakes.' },
              { icon: Scale, tone: 'blue', title: 'Normalisation changes raw marks', body: 'RRB exams run in multiple shifts, so raw scores are normalised before shortlisting. A raw score near the benchmark in an easy shift may normalise lower — judge yourself on consistent mock performance, not one paper.' },
              { icon: Gauge, tone: 'green', title: 'Zone choice is a real decision', body: 'The gap between the highest and lowest UR benchmarks above shows how much competition differs by zone. Choose a zone you can genuinely join and stay in, and prepare to that zone\u2019s benchmark.' },
            ].map((card) => (
              <div key={card.title} className={`${SEO_CARD} p-4`}>
                <Chip tone={card.tone} icon={card.icon}>{card.title}</Chip>
                <p className="mt-2.5 text-[14px] text-[#3D4A57] leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>
          <div className={`mt-3 ${SEO_CARD} p-4 sm:p-5`}>
            <h3 className="text-[16px] font-bold text-[#102A43]">A simple weekly routine to reach the safe score</h3>
            <ol className="mt-2.5 space-y-2 text-[15px] text-[#3D4A57] leading-relaxed list-decimal pl-5">
              <li>Take two full mock tests a week in real exam timing and note your score against your zone benchmark each time.</li>
              <li>After every mock, revise the topics behind your wrong and skipped questions before attempting the next test.</li>
              <li>Use topic-wise previous-year questions for weak subjects, and the daily quiz to keep General Awareness current.</li>
              <li>Once your mock scores stay above the benchmark consistently, shift to speed: fewer guesses, cleaner attempt order.</li>
            </ol>
          </div>
        </section>

        <section className={`mt-9 ${SEO_CARD} p-4 sm:p-6`}>
          <h2 className="text-[18px] font-bold text-[#102A43]">Reach the safe score</h2>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <LinkTile href={page.examLink.href} onClick={nav(page.examLink.route)} icon={BookOpen} tone="navy" title={page.examLink.label} />
            <LinkTile href="/mock-tests" onClick={nav('mock-tests')} icon={Play} tone="orange" title="Full CBT mock tests" />
            <LinkTile href="/pyq-explorer" onClick={nav('pyq-explorer')} icon={FileText} tone="blue" title="Topic-wise previous-year questions (PYQs)" />
            <LinkTile href="/daily-quiz" onClick={nav('daily-quiz')} icon={CalendarDays} tone="green" title="Today's daily quiz (10 questions)" />
            <LinkTile href="/cutoff-predictor" onClick={nav('cutoff-predictor')} icon={Gauge} tone="amber" title="Cutoff Predictor — check your marks against real student data" />
            <LinkTile href="/tools/rrb-cutoff-competition-archive" onClick={nav('tools/rrb-cutoff-competition-archive')} icon={Scale} tone="blue" title="Zone cutoff & competition explorer tool" />
          </div>
          <h3 className="mt-5 text-[15px] font-bold text-[#102A43]">Other exams&apos; cutoff benchmarks</h3>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-[15px]">
            {OTHER_CUTOFF_LINKS.filter((l) => l.route !== routeKey).map((l) => (
              <li key={l.route}>
                <a href={l.href} onClick={nav(l.route)} className="inline-block px-3 py-1.5 rounded-full bg-[#F5F8FC] border border-[#DFE3E8] font-semibold text-[#102A43] hover:border-[#102A43]">{l.label}</a>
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
