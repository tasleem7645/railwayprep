import React from 'react';
import { ArrowRight, BookOpen, ChevronRight, FileCheck2, Play } from 'lucide-react';
import { RAILWAY_SYLLABUS } from '../data/railwaySyllabusData';

// Canonical exam landing pages (/rrb-ntpc, /rrb-alp). All pattern / syllabus
// facts come from railwaySyllabusData.js — nothing is invented here.
const EXAM_PAGES = {
  'rrb-ntpc': {
    heading: 'RRB NTPC — CBT-1 & CBT-2 Pattern, Syllabus and Mock Tests',
    intro:
      'Prepare for RRB NTPC Graduate level and NTPC Undergraduate (12th level) in one place: the CBT-1 and CBT-2 exam pattern, a subject-wise syllabus summary, bilingual (हिंदी + English) mock tests filtered to NTPC, and previous-year questions.',
    syllabusIds: ['rrb-ntpc-grad', 'rrb-ntpc-ug'],
    mockLinks: [
      { label: 'NTPC Graduate mock tests', href: '/mock-tests?exam=ntpc-grad', track: 'ntpc-grad' },
      { label: 'NTPC UG (12th) mock tests', href: '/mock-tests?exam=ntpc-ug', track: 'ntpc-ug' },
    ],
    guide: {
      href: '/guides/rrb-ntpc-ug-graduate-exam-guide',
      route: 'guides/rrb-ntpc-ug-graduate-exam-guide',
      label: 'Read the NTPC UG & Graduate exam guide',
    },
    answerKey: {
      href: '/tools/rrb-ntpc-answer-key-calculator',
      route: 'tools/rrb-ntpc-answer-key-calculator',
      label: 'NTPC answer key score checker',
    },
    otherExam: { href: '/rrb-alp', route: 'rrb-alp', label: 'RRB ALP (Assistant Loco Pilot)' },
    faqs: [
      {
        q: 'What is the RRB NTPC CBT-1 exam pattern?',
        a: 'CBT-1 has 100 questions in 90 minutes: General Awareness 40, Mathematics 30 and General Intelligence & Reasoning 30. Each correct answer carries +1 mark and each wrong answer deducts 0.33 marks.',
      },
      {
        q: 'How is NTPC CBT-2 different from CBT-1?',
        a: 'CBT-2 has 120 questions in 90 minutes: General Awareness 50, Mathematics 35 and General Intelligence & Reasoning 35. As per the syllabus data on this page, the 2nd Stage CBT score decides the final merit.',
      },
      {
        q: 'Are NTPC mock tests available in Hindi and English?',
        a: 'Yes. The NTPC mock tests and previous-year questions on RailwayPrep are bilingual, so you can practise in Hindi or English and switch language while solving.',
      },
      {
        q: 'Where can I see the full NTPC syllabus and selection stages?',
        a: 'The subject-wise summary is on this page, and the complete syllabus page covers eligibility, medical standards and the full selection pipeline for NTPC Graduate and UG.',
      },
    ],
  },
  'rrb-alp': {
    heading: 'RRB ALP — CBT-1 & CBT-2 Pattern, Syllabus and Mock Tests',
    intro:
      'Prepare for RRB ALP (Assistant Loco Pilot) in one place: the CBT-1 screening pattern, CBT-2 Part A and Part B trade pattern, a subject-wise syllabus summary, the CBAT stage overview, bilingual (हिंदी + English) mock tests filtered to ALP, and previous-year questions.',
    syllabusIds: ['rrb-alp'],
    mockLinks: [{ label: 'ALP mock tests', href: '/mock-tests?exam=alp', track: 'alp' }],
    guide: {
      href: '/guides/rrb-alp-syllabus-medical-cbat',
      route: 'guides/rrb-alp-syllabus-medical-cbat',
      label: 'Read the ALP syllabus, medical & CBAT guide',
    },
    answerKey: {
      href: '/tools/rrb-alp-answer-key-calculator',
      route: 'tools/rrb-alp-answer-key-calculator',
      label: 'ALP answer key score checker',
    },
    otherExam: { href: '/rrb-ntpc', route: 'rrb-ntpc', label: 'RRB NTPC (Graduate & UG)' },
    faqs: [
      {
        q: 'What is the RRB ALP CBT-1 exam pattern?',
        a: 'CBT-1 is a screening test of 75 questions in 60 minutes: Mental Ability (Reasoning) 25, Mathematics 20, General Science 20 and General Awareness 10. Each correct answer carries +1 mark and each wrong answer deducts 0.33 marks.',
      },
      {
        q: 'What are CBT-2 Part A and Part B in RRB ALP?',
        a: 'CBT-2 Part A has 100 questions in 90 minutes (Basic Science & Engineering, Mathematics, Reasoning and General Awareness). Part B is a 75-question trade test in 60 minutes with a mandatory 35% qualifying mark.',
      },
      {
        q: 'What happens after ALP CBT-2?',
        a: 'Shortlisted candidates appear for the CBAT (computer-based aptitude test) with five test batteries, followed by document verification and the A-1 medical examination, as summarised in the selection stages on this page.',
      },
      {
        q: 'Are ALP mock tests available in Hindi and English?',
        a: 'Yes. The ALP mock tests and previous-year questions on RailwayPrep are bilingual, so you can practise in Hindi or English and switch language while solving.',
      },
    ],
  },
};

export default function ExamLandingView({ routeKey = 'rrb-ntpc', onNavigateTab }) {
  const page = EXAM_PAGES[routeKey] || EXAM_PAGES['rrb-ntpc'];
  const exams = page.syllabusIds
    .map((id) => RAILWAY_SYLLABUS.find((e) => e.id === id))
    .filter(Boolean);

  // Real hrefs for crawlers / open-in-new-tab; SPA navigation on plain click.
  const nav = (tab, opts) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigateTab) return;
    e.preventDefault();
    onNavigateTab(tab, opts);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-white text-[#1C2733]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-[#68707A] mb-3">
          <a href="/" onClick={nav('home')} className="hover:underline">Home</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <a href="/syllabus" onClick={nav('syllabus')} className="hover:underline">Railway Exams</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-[#1C2733] font-medium">{routeKey === 'rrb-alp' ? 'RRB ALP' : 'RRB NTPC'}</span>
        </nav>

        <h1 className="text-[26px] sm:text-[32px] font-bold text-[#102A43] leading-tight">{page.heading}</h1>
        <p className="mt-3 text-[15px] sm:text-base text-[#3D4A57] leading-relaxed max-w-3xl">{page.intro}</p>

        <div className="mt-5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5">
          {page.mockLinks.map((link, i) => (
            <a
              key={link.track}
              href={link.href}
              onClick={nav('mock-tests', { year: link.track })}
              className={
                i === 0
                  ? 'inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg bg-[#F06414] text-white text-[15px] font-semibold hover:bg-[#D9550D]'
                  : 'inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg bg-white border border-[#C3CCD4] text-[#102A43] text-[15px] font-semibold hover:border-[#102A43]'
              }
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              {link.label}
            </a>
          ))}
          <a
            href="/pyq-explorer"
            onClick={nav('pyq-explorer')}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-lg bg-white border border-[#C3CCD4] text-[#102A43] text-[15px] font-semibold hover:border-[#102A43]"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            Previous-year questions
          </a>
        </div>

        {exams.map((exam) => (
          <section key={exam.id} className="mt-9">
            <h2 className="text-[20px] sm:text-[22px] font-bold text-[#102A43]">{exam.name}</h2>
            {exam.qualification && (
              <p className="mt-2 text-[15px] text-[#3D4A57] leading-relaxed">
                <span className="font-semibold text-[#1C2733]">Qualification: </span>
                {exam.qualification}
              </p>
            )}

            <h3 className="mt-6 text-[17px] font-bold text-[#102A43]">Exam pattern</h3>
            <div className="mt-3 space-y-4">
              {(exam.stages || []).map((stage) => (
                <div key={stage.stageName} className="border border-[#DFE3E8] rounded-lg overflow-hidden">
                  <div className="px-4 py-3 bg-[#F7F8FA] border-b border-[#DFE3E8]">
                    <p className="text-[15px] font-semibold text-[#102A43]">{stage.stageName}</p>
                    <p className="text-[13px] text-[#68707A] mt-0.5">
                      {stage.duration} · {stage.totalQuestions} questions · {stage.marking}
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-[15px]">
                      <thead>
                        <tr className="border-b border-[#DFE3E8] text-left">
                          <th scope="col" className="px-4 py-2.5 font-semibold text-[#102A43]">Subject</th>
                          <th scope="col" className="px-4 py-2.5 font-semibold text-[#102A43] text-right">Questions</th>
                          <th scope="col" className="px-4 py-2.5 font-semibold text-[#102A43] text-right">Marks</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(stage.table || []).map((row) => (
                          <tr key={row.subject} className="border-b border-[#EEF1F4] last:border-0">
                            <td className="px-4 py-2.5">{row.subject}</td>
                            <td className="px-4 py-2.5 text-right tabular-nums">{row.questions}</td>
                            <td className="px-4 py-2.5 text-right tabular-nums">{row.marks}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>

            <h3 className="mt-7 text-[17px] font-bold text-[#102A43]">Syllabus summary</h3>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
              {(exam.subjectBreakdown || []).map((subject) => (
                <div key={subject.subject} className="border border-[#DFE3E8] rounded-lg p-4">
                  <h4 className="text-[15px] font-semibold text-[#102A43]">{subject.subject}</h4>
                  <ul className="mt-2 space-y-1.5 text-[15px] text-[#3D4A57] leading-relaxed list-disc pl-5">
                    {(subject.topics || []).map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {(exam.pipeline || []).length > 0 && (
              <>
                <h3 className="mt-7 text-[17px] font-bold text-[#102A43]">Selection stages</h3>
                <ol className="mt-3 border border-[#DFE3E8] rounded-lg divide-y divide-[#EEF1F4]">
                  {exam.pipeline.map((step) => (
                    <li key={step.step} className="px-4 py-3 text-[15px] leading-relaxed">
                      <span className="font-semibold text-[#102A43]">{step.step}. {step.title}</span>
                      <span className="text-[#3D4A57]"> — {step.desc}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </section>
        ))}

        <section className="mt-9 border border-[#DFE3E8] rounded-lg p-4 sm:p-5">
          <h2 className="text-[18px] font-bold text-[#102A43]">Start practising</h2>
          <ul className="mt-3 space-y-2.5 text-[15px]">
            {page.mockLinks.map((link) => (
              <li key={link.track}>
                <a href={link.href} onClick={nav('mock-tests', { year: link.track })} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                  {link.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </li>
            ))}
            <li>
              <a href="/pyq-explorer" onClick={nav('pyq-explorer')} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                Topic-wise previous-year questions (PYQs) <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="/syllabus" onClick={nav('syllabus', { examId: exams[0]?.id })} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                Full syllabus, eligibility &amp; medical standards <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href={page.guide.href} onClick={nav(page.guide.route)} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                {page.guide.label} <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href={page.answerKey.href} onClick={nav(page.answerKey.route)} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                <FileCheck2 className="w-4 h-4" aria-hidden="true" /> {page.answerKey.label}
              </a>
            </li>
            <li>
              <a href={page.otherExam.href} onClick={nav(page.otherExam.route)} className="inline-flex items-center gap-1.5 font-semibold text-[#1D6FB8] hover:underline">
                Also preparing for {page.otherExam.label}? <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </li>
          </ul>
        </section>

        <section className="mt-9">
          <h2 className="text-[20px] font-bold text-[#102A43]">Frequently asked questions</h2>
          <div className="mt-3 border border-[#DFE3E8] rounded-lg divide-y divide-[#EEF1F4]">
            {page.faqs.map((faq) => (
              <details key={faq.q} className="px-4 py-3">
                <summary className="text-[15px] font-semibold text-[#1C2733] cursor-pointer">{faq.q}</summary>
                <p className="mt-2 text-[15px] text-[#3D4A57] leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-4 text-[13px] text-[#68707A] leading-relaxed">
            RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the
            Railway Recruitment Boards. Always verify the latest notification, dates and eligibility on the
            official RRB website for your zone.
          </p>
        </section>
      </div>
    </div>
  );
}
