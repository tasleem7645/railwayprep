import { statusPageQuickAnswer, statusGenericFaqs } from '../data/aeoAnswerData';
import React, { useEffect, useState } from 'react';
import {
  ArrowRight, BadgeCheck, BellRing, BookOpen, Briefcase, CalendarDays,
  ChevronRight, ClipboardCheck, Download, ExternalLink, FileText, GraduationCap,
  IdCard, Landmark, ListChecks, Megaphone, Play, Route, Stethoscope,
  Send, Share2, Target, Users, Wallet,
} from 'lucide-react';
import { Chip, LinkTile, MiniBar, SectionHeading, StatCard, StatGrid, StepList } from './VisualBits';
import { RAILWAY_SYLLABUS } from '../data/railwaySyllabusData';
import {
  EXAM_INFO_EXAMS,
  EXAM_INFO_KINDS,
  EXAM_INFO_LAST_UPDATED,
  OFFICIAL_RRB_HOME,
  cenNumbersForExam,
  examInfoRouteKey,
  getExamInfoPage,
} from '../data/examInfoData';
import { NTPC_POSTS } from '../data/ntpcPostData';
import {
  ALP_CBAT_DV_CHECKLIST,
  ALP_CBAT_FAQS,
  ALP_CBAT_LAST_UPDATED,
  ALP_CBAT_SCORECARD,
  ALP_CBAT_ZONES,
} from '../data/alpCbatResultData';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO, SEO_TABLE_WRAP } from './SeoTemplateShell';
import InlineMiniPyqQuiz from './InlineMiniPyqQuiz';
import { AlpCbatRollCheck, AlpCbatZoneListPanel } from './AlpCbatShortlist';
import {
  EXAM_CYCLE,
  OFFICIAL_UPDATES_VERIFIED_ON,
  getOfficialUpdate,
} from '../data/officialUpdates';

// Exam info pages: vacancy / notification / admit card / result / apply-online /
// application-status / exam-date / city-intimation-slip for the 6 exams.
const KIND_GUIDANCE = {
  vacancy: {
    intro: (exam) =>
      `${exam.fullName} vacancy details from the official notification data we track: total posts, post-wise breakup where available, eligibility, age limit and pay level. Vacancy counts can change through corrigenda, so always confirm the final figure in the official notification PDF on your zone RRB website.`,
    stepsTitle: 'How to check the official vacancy breakup',
    steps: [
      'Open your zone RRB website from the official links hub below.',
      'Find the CEN notification PDF for this exam and open the vacancy annexure (zone-wise and category-wise tables).',
      'Check post-wise eligibility and medical standard before choosing your RRB zone and post preferences.',
    ],
  },
  notification: {
    intro: (exam) =>
      `${exam.fullName} notification details we track: CEN number, application dates from the notification data, eligibility and the selection stages. If a date below has passed or a new corrigendum has been issued, the official RRB notice is the final word.`,
    stepsTitle: 'How to apply (official process)',
    steps: [
      'Apply only on the official RRB application portal linked from your zone RRB website. RailwayPrep never collects application forms or fees.',
      'Keep a recent photograph and signature ready in the exact size the notification specifies.',
      'After submitting, save the registration number and payment receipt for admit card and result stages.',
    ],
  },
  'apply-online': {
    intro: (exam) =>
      `How to apply online for ${exam.fullName} through the official RRB application portal. Applications are accepted only on the official portal linked from the zone RRB websites during the window given in the CEN notification. RailwayPrep never collects application forms, fees or documents, and no other website can submit your form for you. Where the current-cycle application dates are not in the data we track, this page says so plainly — confirm the live window on your zone RRB website.`,
    stepsTitle: 'How to apply online (official process)',
    steps: [
      'Open your zone RRB website from the official links hub below and follow the CEN apply-online link to the official application portal.',
      'Register with your own mobile number and email ID, then fill the form exactly as per your certificates — name, date of birth, category and qualification.',
      'Upload photograph and signature in the size and format the notification specifies, and choose your RRB zone and post preferences carefully; preferences usually cannot be changed later.',
      'Pay the application fee only through the payment options inside the official portal. RailwayPrep never collects fees.',
      'Submit before the last date, then save the registration number, submitted form printout and fee receipt for application status, admit card and result stages.',
    ],
  },
  'application-status': {
    intro: (exam) =>
      `How to check your ${exam.fullName} application status — whether your form was accepted, and what to do if it shows a rejection or a correction notice. Application status is published only on the official RRB websites / application portal for the CEN you applied under. RailwayPrep cannot check or change your application. Where the current-cycle status link is not in the data we track, check your zone RRB website for the official link.`,
    stepsTitle: 'How to check your application status',
    steps: [
      'Open your zone RRB website from the official links hub below and find the application status link for your CEN.',
      'Log in with your registration number and date of birth / password as given in the official notice.',
      'If the status shows accepted, save a screenshot or printout and wait for the exam city intimation and e-call letter on the same official link.',
      'If it shows rejected or a discrepancy, read the exact reason in the official notice. Corrections are possible only if the RRB opens a correction window — no agent or website can fix it outside that process.',
    ],
  },
  'exam-date': {
    intro: (exam) =>
      `${exam.fullName} exam date and schedule information we track, and how the official exam city intimation and e-call letter dates are announced. Exam dates are final only as published by the Railway Recruitment Boards; tentative schedules in the notification can shift through official notices. Where the current-cycle exam date is not in the data we track, this page says so plainly — confirm the schedule on your zone RRB website.`,
    stepsTitle: 'How exam dates are announced',
    steps: [
      'The CEN notification gives the tentative schedule; the firm exam date notice is published later on the zone RRB websites.',
      'Exam city intimation is usually released before the e-call letter, so you can plan travel to your allotted city.',
      'Your exact exam date, shift and centre are printed only on your e-call letter (admit card) — download it from the official link and check every detail.',
      'Use the remaining days for full mock tests in exam timing; try Shift-1 free below and save your rank with free Google login.',
    ],
  },
  'city-intimation-slip': {
    intro: (exam) =>
      `How to check the ${exam.fullName} exam city intimation slip — the advance information that tells you your exam city and date before the admit card is released. City intimation is published only on the official RRB websites. It is not the admit card: you still need the e-call letter and a valid original photo ID to enter the exam centre. RailwayPrep does not issue city intimation slips or admit cards.`,
    stepsTitle: 'How to check your exam city intimation',
    steps: [
      'Open your zone RRB website from the official links hub below when the city intimation link for your CEN is active.',
      'Log in with your registration number and date of birth / password as given in the official notice.',
      'Note your exam city and date, and plan travel and stay early — centres can be in a different city from your home.',
      'Download the e-call letter separately when it is released, usually a few days before the exam, from the same official link.',
    ],
  },
  'admit-card': {
    intro: (exam) =>
      `How to download the ${exam.fullName} e-call letter (admit card) and check exam city intimation. Admit cards are released only on the official RRB websites, usually a few days before the exam. RailwayPrep does not issue admit cards.`,
    stepsTitle: 'How to download your admit card',
    steps: [
      'Open your zone RRB website from the official links hub below when the e-call letter link is active.',
      'Log in with your registration number and date of birth / password as given in the official notice.',
      'Download and print the e-call letter, and carry a valid original photo ID to the exam centre.',
      'Exam city intimation is usually released before the admit card; check the same official link for your city and date.',
    ],
  },
  'answer-key': {
    intro: (exam) =>
      `${exam.fullName} official answer key, response sheet and objection status. The answer key is published only on the official RRB website / Digialm login after the CBT; RailwayPrep never asks for your registration number or date of birth. Once the key is out, check your score, rank and expected cutoff free with the Answer Key Checker linked below.`,
    stepsTitle: 'How to check your score from the official answer key',
    steps: [
      'Open your zone RRB website from the official links hub below when the answer key link for your CEN is active.',
      'Log in with your registration number and date of birth and download your response sheet.',
      'Raise objections only inside the official objection window, with the prescribed fee per question if the notice asks for it.',
      'Use the free Answer Key Checker below for your raw score, All-India and zone rank, and expected cutoff range.',
    ],
  },
  result: {
    intro: (exam) =>
      `How to check the ${exam.fullName} result, scorecard and category-wise cutoff. Results and panels are published only by the zone RRBs. The expected cutoff benchmarks on RailwayPrep are preparation estimates, not official cutoffs.`,
    stepsTitle: 'How to check your result and scorecard',
    steps: [
      'Open your zone RRB website from the official links hub below when the result notice is published.',
      'Check the provisional panel / shortlist PDF for your roll number, then log in to view your scorecard.',
      'Compare your normalized score with the official category-wise cutoff published with the result.',
    ],
  },
};

// ALP CEN 01/2025 CBAT result + scorecard update block, shown only on
// /rrb-alp-result. CBAT has no answer key — the scorecard shows marks
// only — so this is an information + official-link section, not a checker.
function AlpCbatResultSection({ nav, user, onOpenAuth }) {
  const outZones = ALP_CBAT_ZONES.filter((z) => z.status === 'out');
  const [expandedZone, setExpandedZone] = useState(null);
  const toggleZoneList = (name) => {
    setExpandedZone((prev) => (prev === name ? null : name));
    requestAnimationFrame(() => {
      document.getElementById('alp-cbat-zone-list')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };
  return (
    <>
      <section className={`mt-5 ${SEO_CARD} p-5 sm:p-6 border-l-4 border-l-[#EA580C]`} aria-label="ALP CBAT result quick answer">
        <SectionHeading
          icon={BadgeCheck}
          eyebrow="Quick answer · CEN 01/2025"
          title="ALP CBAT result out — scorecard live today, 2:00 PM"
          sub={`The CBAT result and Document Verification shortlist started coming zone-wise on ${ALP_CBAT_SCORECARD.resultDate}. ${outZones.length} of 20 RRB regions have published their lists so far. Your individual scorecard is live from ${ALP_CBAT_SCORECARD.scorecardFrom}, for ${ALP_CBAT_SCORECARD.scorecardDays} days.`}
        />
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[14.5px]">
          <div className={`${SEO_MUTED} p-3.5`}>
            <strong className="block text-[#111827] dark:text-[#F8FAFC]">Scorecard login</strong>
            <span className="text-[#475569] dark:text-[#CBD5E1]">{ALP_CBAT_SCORECARD.loginNeeds} on the official Digialm link.</span>
          </div>
          <div className={`${SEO_MUTED} p-3.5`}>
            <strong className="block text-[#111827] dark:text-[#F8FAFC]">Scorecard shows</strong>
            <span className="text-[#475569] dark:text-[#CBD5E1]">{ALP_CBAT_SCORECARD.shows.join(' · ')}. No answer key — marks only.</span>
          </div>
          <div className={`${SEO_MUTED} p-3.5`}>
            <strong className="block text-[#111827] dark:text-[#F8FAFC]">Final merit formula</strong>
            <span className="text-[#475569] dark:text-[#CBD5E1]">{ALP_CBAT_SCORECARD.formula}. Minimum T-score {ALP_CBAT_SCORECARD.minTScore} in each battery to qualify.</span>
          </div>
          <div className={`${SEO_MUTED} p-3.5`}>
            <strong className="block text-[#111827] dark:text-[#F8FAFC]">Next stage</strong>
            <span className="text-[#475569] dark:text-[#CBD5E1]">Document Verification, then Medical Examination (A-1 standard). DV date and venue come in your e-call letter.</span>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <a
            href={ALP_CBAT_SCORECARD.loginUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 min-h-[48px] bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white font-extrabold text-[15px] px-6 py-3 rounded-xl"
          >
            <IdCard className="w-5 h-5" aria-hidden="true" /> Open official CBAT scorecard login
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
          <a
            href="#alp-cbat-roll-check"
            className="inline-flex items-center gap-2 min-h-[48px] bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 transition-colors text-[#111827] dark:text-[#F8FAFC] font-bold text-[15px] px-5 py-3 rounded-xl"
          >
            <ListChecks className="w-5 h-5 text-[#EA580C]" aria-hidden="true" /> Check your roll number
          </a>
        </div>
        <p className="mt-3 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
          Download your scorecard before the {ALP_CBAT_SCORECARD.scorecardDays}-day link closes. RailwayPrep never asks for your registration number or date of birth — login happens only on the official Digialm page.
        </p>
      </section>

      <section className="mt-5" aria-label="Start your preparation">
        <h2 className="text-[18px] font-bold text-[#111827] dark:text-[#F8FAFC]">Start your preparation now — free</h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <LinkTile href="/mock-tests?exam=alp" onClick={nav('mock-tests')} icon={Play} tone="orange" title="Free ALP mock tests" sub="CBT-1 & CBT-2 bilingual shift papers" />
          <LinkTile href="/daily-quiz" onClick={nav('daily-quiz')} icon={CalendarDays} tone="green" title="Today's Daily Quiz" sub="10 bilingual questions, free" />
          <LinkTile href="/tools/rrb-alp-answer-key-calculator" onClick={nav('tools/rrb-alp-answer-key-calculator')} icon={ClipboardCheck} tone="blue" title="Answer Key Checker" sub="For CBT stages — score, rank & cutoff" />
          <LinkTile href="/notes" onClick={nav('notes')} icon={BookOpen} tone="navy" title="Smart Notes" sub="Maths, Reasoning & Science chapters" />
        </div>
        {!user && onOpenAuth && (
          <div className={`mt-3 ${SEO_CARD} p-4 sm:p-5 flex flex-wrap items-center gap-3 justify-between`}>
            <p className="text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed max-w-xl">
              <strong className="text-[#111827] dark:text-[#F8FAFC]">Free signup benefits:</strong> save your mock-test rank, track weak topics, resume tests and notes where you left off, and get result updates for your exam.
            </p>
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="inline-flex items-center gap-2 min-h-[44px] bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white font-extrabold text-[14px] px-5 py-2.5 rounded-xl"
            >
              Sign up free <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      <AlpCbatRollCheck onOpenAuth={onOpenAuth} user={user} />

      <section id="alp-cbat-zone-result" className="mt-8 scroll-mt-24">
        <SectionHeading
          icon={Landmark}
          eyebrow="Zone-wise status"
          title="ALP CBAT result — zone-wise DV shortlist"
          sub={`Result out for ${outZones.length} regions. For zones marked Awaited, the list has not been published yet — check your official RRB website. Category-wise cutoff marks are in each zone's official result PDF.`}
        />
        <div className={`mt-4 ${SEO_CARD} divide-y divide-[#E5E7EB] dark:divide-[#252B3B] overflow-hidden sm:hidden`}>
          {ALP_CBAT_ZONES.map((z) => (
            <div key={z.name} className="px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold text-[15px] text-[#111827] dark:text-[#F8FAFC]">{z.name}</span>
                {z.status === 'out' ? (
                  <Chip tone="green" icon={BadgeCheck}>Result out</Chip>
                ) : (
                  <Chip tone="amber">Awaited</Chip>
                )}
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-3 text-[13.5px]">
                <span className="text-[#475569] dark:text-[#94A3B8] flex-1 min-w-0">
                  {z.shortlisted ? `${z.shortlisted.toLocaleString('en-IN')} shortlisted for DV` : 'List not published yet'}
                </span>
                <a href={z.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#C24E0A] dark:text-[#FB923C] shrink-0">
                  {z.linkLabel} <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
              {z.status === 'out' && (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <a
                    href={z.pdf}
                    download
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white text-[13.5px] font-bold"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    Download PDF{z.pdfSize ? ` (${z.pdfSize})` : ''}
                  </a>
                  <button
                    type="button"
                    onClick={() => toggleZoneList(z.name)}
                    aria-expanded={expandedZone === z.name}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg border border-[#EA580C]/50 text-[13.5px] font-bold text-[#C24E0A] dark:text-[#FB923C]"
                  >
                    <ListChecks className="w-4 h-4" aria-hidden="true" />
                    {expandedZone === z.name ? 'Hide shortlisted list' : 'View shortlisted list'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
        <div className={`mt-4 ${SEO_TABLE_WRAP} hidden sm:block`}>
          <table className="w-full text-[14.5px]">
            <thead>
              <tr className="border-b border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#1A202C] text-left">
                <th scope="col" className="px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC]">RRB region</th>
                <th scope="col" className="px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC]">Status</th>
                <th scope="col" className="px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC] text-right">Shortlisted</th>
                <th scope="col" className="px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC]">Official link</th>
                <th scope="col" className="px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC]">Result PDF</th>
                <th scope="col" className="px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC]">Shortlisted list</th>
              </tr>
            </thead>
            <tbody>
              {ALP_CBAT_ZONES.map((z) => (
                <tr key={z.name} className="border-b border-[#E5E7EB] dark:border-[#252B3B] last:border-0 hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C]">
                  <td className="px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC]">{z.name}</td>
                  <td className="px-4 py-3">
                    {z.status === 'out' ? (
                      <Chip tone="green" icon={BadgeCheck}>Result out</Chip>
                    ) : (
                      <Chip tone="amber">Awaited</Chip>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-semibold text-[#111827] dark:text-[#F8FAFC]">
                    {z.shortlisted ? z.shortlisted.toLocaleString('en-IN') : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <a href={z.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#C24E0A] dark:text-[#FB923C] hover:underline">
                      {z.linkLabel} <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </td>
                  <td className="px-4 py-3">
                    {z.status === 'out' ? (
                      <a
                        href={z.pdf}
                        download
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white text-[13.5px] font-bold whitespace-nowrap"
                      >
                        <Download className="w-4 h-4" aria-hidden="true" />
                        Download PDF{z.pdfSize ? ` (${z.pdfSize})` : ''}
                      </a>
                    ) : (
                      <span className="text-[#94A3B8]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {z.status === 'out' ? (
                      <button
                        type="button"
                        onClick={() => toggleZoneList(z.name)}
                        aria-expanded={expandedZone === z.name}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg border border-[#EA580C]/50 text-[13.5px] font-bold text-[#C24E0A] dark:text-[#FB923C] whitespace-nowrap"
                      >
                        <ListChecks className="w-4 h-4" aria-hidden="true" />
                        {expandedZone === z.name ? 'Hide list' : 'View list'}
                      </button>
                    ) : (
                      <span className="text-[#94A3B8]">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
          Shortlisted counts are for Document Verification against {ALP_CBAT_SCORECARD.totalVacancies} revised ALP vacancies (CEN 01/2025). Roll numbers are in ascending order, not merit order, and are taken from each zone's official result PDF — the official PDF is final. PDF copies are hosted on RailwayPrep for fast download; source: official RRB notices dated 16-18 December 2026. Last checked: {ALP_CBAT_LAST_UPDATED}.
        </p>
        {expandedZone && (
          <AlpCbatZoneListPanel zoneName={expandedZone} onClose={() => setExpandedZone(null)} />
        )}
      </section>

      <section id="alp-cbat-dv-checklist" className={`mt-8 ${SEO_CARD} p-5 sm:p-6 scroll-mt-24`}>
        <SectionHeading icon={Stethoscope} eyebrow="Next stage" title="Document Verification & Medical checklist" />
        <div className="mt-4">
          <StepList steps={ALP_CBAT_DV_CHECKLIST.map((item) => ({ desc: item }))} />
        </div>
        <p className="mt-4 text-[15px]">
          <a href="/tools/rrb-document-verification-checker" onClick={nav('tools/rrb-document-verification-checker')} className="inline-flex items-center gap-1.5 font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline">
            Open the free DV & certificate checker <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </p>
      </section>

      <section className="mt-8">
        <SectionHeading icon={FileText} eyebrow="FAQs" title="ALP CBAT result & scorecard — common questions" />
        <div className={`mt-3 ${SEO_CARD} divide-y divide-[#E5E7EB] dark:divide-[#252B3B] overflow-hidden`}>
          {ALP_CBAT_FAQS.map((faq) => (
            <details key={faq.q} className="px-4 sm:px-5 py-3.5">
              <summary className="text-[15px] font-semibold text-[#111827] dark:text-[#F8FAFC] cursor-pointer marker:text-[#EA580C]">{faq.q}</summary>
              <p className="mt-2 text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}

// Current official status block — rendered from the single source of truth
// (src/data/officialUpdates.js) so the page, SEO title, static HTML,
// schema, llms.txt and sitemap can never disagree.
function OfficialUpdateSection({ update, exam, nav, user, onOpenAuth, lang = 'en' }) {
  const hi = lang === 'hi';
  const statusTone = {
    live: 'bg-emerald-600', out: 'bg-emerald-600', expected: 'bg-amber-600',
    closed: 'bg-slate-500', awaited: 'bg-amber-600', circulating: 'bg-amber-600',
  }[update.status] || 'bg-slate-500';
  const shareText = encodeURIComponent(`${update.headline} — https://railwayprep.com/${update.route}`);
  return (
    <>
      <section className={`mt-5 ${SEO_CARD} p-5 sm:p-6 border-l-4 border-l-[#EA580C]`} aria-label="Official update quick answer">
        <div className="flex flex-wrap items-center gap-2 mb-2.5">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${statusTone} text-white rp-keep-white text-[11px] font-black uppercase tracking-wider`}>
            <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" /> {update.statusLabel}
          </span>
          <span className={`${SEO_MUTED} px-3 py-1 text-[11px] font-bold text-[#111827] dark:text-[#F8FAFC]`}>CEN {update.cen}</span>
          {update.vacancy && (
            <span className={`${SEO_MUTED} px-3 py-1 text-[11px] font-bold text-[#111827] dark:text-[#F8FAFC]`}>{update.vacancy}</span>
          )}
          <span className="text-[12px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
            {update.status === 'circulating' ? (hi ? 'अंतिम जाँच' : 'Last checked') : (hi ? 'अंतिम सत्यापन' : 'Last verified')}: {OFFICIAL_UPDATES_VERIFIED_ON}
          </span>
        </div>
        <h2 className="text-[19px] sm:text-[21px] font-black text-[#111827] dark:text-[#F8FAFC] leading-snug">
          {hi ? 'त्वरित उत्तर' : 'Quick answer'}
        </h2>
        <p className="mt-2 text-[15px] text-[#334155] dark:text-[#E2E8F0] leading-relaxed">
          {hi ? update.quickAnswerHi : update.quickAnswerEn}
        </p>
        {!hi && (
          <p lang="hi" className="mt-2.5 text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
            {update.quickAnswerHi}
          </p>
        )}
        <div className={`mt-4 ${SEO_TABLE_WRAP}`}>
          <table className="w-full min-w-[320px] text-[14.5px]">
            <tbody>
              {update.keyDates.map((row) => (
                <tr key={row.label} className="border-b border-[#E5E7EB] dark:border-[#252B3B] last:border-0">
                  <th scope="row" className="px-4 py-3 text-left font-semibold text-[#111827] dark:text-[#F8FAFC] align-top w-44">{row.label}</th>
                  <td className="px-4 py-3 text-[#475569] dark:text-[#CBD5E1]">
                    {row.value}
                    {row.status === 'closed' && (
                      <span className="ml-2 inline-block px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-black uppercase">Closed</span>
                    )}
                    {row.status === 'expected' && (
                      <span className="ml-2 inline-block px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 text-[11px] font-black uppercase">Expected</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {update.detailTable && (
          <div className="mt-5">
            <h3 className="text-[16px] font-bold text-[#111827] dark:text-[#F8FAFC]">{update.detailTable.title}</h3>
            <div className={`mt-3 ${SEO_TABLE_WRAP}`}>
              <table className="w-full min-w-[320px] text-[14.5px]">
                <thead>
                  <tr className="border-b border-[#E5E7EB] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#1A202C] text-left">
                    {update.detailTable.columns.map((c) => (
                      <th key={c} scope="col" className="px-4 py-3 font-bold text-[#111827] dark:text-[#F8FAFC]">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {update.detailTable.rows.map((row) => (
                    <tr key={row[0]} className="border-b border-[#E5E7EB] dark:border-[#252B3B] last:border-0">
                      <th scope="row" className="px-4 py-3 text-left font-semibold text-[#111827] dark:text-[#F8FAFC] align-top">{row[0]}</th>
                      <td className="px-4 py-3 text-[#475569] dark:text-[#CBD5E1] font-semibold">{row[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {update.detailTable.note && (
              <p className="mt-2.5 text-[13px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed">{update.detailTable.note}</p>
            )}
          </div>
        )}
        <div className="mt-4 flex flex-wrap gap-2.5">
          <a href={update.officialUrl} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 min-h-[48px] bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white font-extrabold text-[15px] px-6 py-3 rounded-xl">
            {hi ? 'आधिकारिक RRB वेबसाइट खोलें' : 'Open official RRB website'}
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
          {update.officialPdfUrl && (
            <a href={update.officialPdfUrl} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[48px] bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 transition-colors text-[#111827] dark:text-[#F8FAFC] font-bold text-[15px] px-5 py-3 rounded-xl">
              <FileText className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
              {hi ? 'आधिकारिक नोटिस PDF' : 'Official notice PDF'}
            </a>
          )}
          {update.circulatingNoticeUrl && (
            <a href={update.circulatingNoticeUrl} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[48px] bg-amber-50 dark:bg-amber-900/30 border border-amber-300 dark:border-amber-700 hover:border-amber-500 transition-colors text-[#92400E] dark:text-amber-200 font-bold text-[15px] px-5 py-3 rounded-xl">
              <FileText className="w-5 h-5" aria-hidden="true" />
              {update.circulatingNoticeLabel || (hi ? 'Circulating notice (आधिकारिक पुष्टि awaited)' : 'Circulating notice (official confirmation awaited)')}
            </a>
          )}
          <a href={`https://wa.me/?text=${shareText}`} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 min-h-[48px] bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 transition-colors text-[#111827] dark:text-[#F8FAFC] font-bold text-[15px] px-5 py-3 rounded-xl">
            <Share2 className="w-5 h-5 text-[#EA580C]" aria-hidden="true" /> {hi ? 'शेयर करें' : 'Share'}
          </a>
        </div>
        <p className="mt-3 text-[13px] text-[#64748B] dark:text-[#94A3B8]">{update.sourceNote}</p>
      </section>

      <section className="mt-5" aria-label="Free preparation tools">
        <h2 className="text-[18px] font-bold text-[#111827] dark:text-[#F8FAFC]">
          {hi ? 'मुफ़्त तैयारी — अभी शुरू करें' : 'Start your preparation now — free'}
        </h2>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <LinkTile href={exam.mockHref} onClick={nav('mock-tests')} icon={Play} tone="orange"
            title={hi ? 'मुफ़्त मॉक टेस्ट' : `Free ${exam.name} mock tests`} sub={exam.mockLabel} />
          <LinkTile href={`/${exam.answerKeyRoute}`} onClick={nav(exam.answerKeyRoute)} icon={ClipboardCheck} tone="blue"
            title="Answer Key Checker" sub={hi ? 'स्कोर, रैंक और अपेक्षित कटऑफ' : 'Score, rank & expected cutoff'} />
          <LinkTile href="/railway-updates" onClick={nav('railway-updates')} icon={BellRing} tone="green"
            title={hi ? 'सभी नवीनतम रेलवे अपडेट' : 'Latest Railway Updates'} sub={hi ? 'सभी आधिकारिक अपडेट एक जगह' : 'All official updates in one place'} />
          <LinkTile href="/daily-quiz" onClick={nav('daily-quiz')} icon={CalendarDays} tone="navy"
            title={hi ? 'आज की डेली क्विज़' : "Today's Daily Quiz"} sub={hi ? '10 द्विभाषी प्रश्न, मुफ़्त' : '10 bilingual questions, free'} />
        </div>
        {!user && onOpenAuth && (
          <div className={`mt-3 ${SEO_CARD} p-4 sm:p-5 flex flex-wrap items-center gap-3 justify-between`}>
            <p className="text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed max-w-xl">
              <strong className="text-[#111827] dark:text-[#F8FAFC]">{hi ? 'मुफ़्त साइनअप लाभ:' : 'Free signup benefits:'}</strong>{' '}
              {hi
                ? 'अपनी मॉक-टेस्ट रैंक सेव करें, कमज़ोर विषय ट्रैक करें और अपने एग्ज़ाम के अपडेट पाएँ।'
                : 'save your mock-test rank, track weak topics, and get result updates for your exam.'}
            </p>
            <button type="button" onClick={() => onOpenAuth('signup')}
              className="inline-flex items-center gap-2 min-h-[44px] bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white font-extrabold text-[14px] px-5 py-2.5 rounded-xl">
              {hi ? 'मुफ़्त साइन अप करें' : 'Sign up free'} <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      {update.faqs?.length > 0 && (
        <section className="mt-8">
          <SectionHeading icon={FileText} eyebrow="FAQs"
            title={hi ? 'आम प्रश्न' : `${exam.name} ${update.statusLabel} — common questions`} />
          <div className={`mt-3 ${SEO_CARD} divide-y divide-[#E5E7EB] dark:divide-[#252B3B] overflow-hidden`}>
            {update.faqs.map((faq) => (
              <details key={faq.q} className="px-4 sm:px-5 py-3.5">
                <summary className="text-[15px] font-semibold text-[#111827] dark:text-[#F8FAFC] cursor-pointer marker:text-[#EA580C]">{faq.q}</summary>
                <p className="mt-2 text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}
    </>
  );
}


function formatDateKey(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

const KIND_ICONS = {
  vacancy: Briefcase,
  notification: Megaphone,
  'apply-online': ClipboardCheck,
  'application-status': FileText,
  'exam-date': CalendarDays,
  'city-intimation-slip': Landmark,
  'admit-card': IdCard,
  result: BadgeCheck,
  'answer-key': ClipboardCheck,
};

function firstNumber(text) {
  const m = String(text || '').replace(/,/g, '').match(/\d+/);
  return m ? Number(m[0]).toLocaleString('en-IN') : null;
}

export default function ExamInfoPageView({ routeKey, onNavigateTab, user = null, onOpenAuth = null, onStartMock = null }) {
  const lang = String(routeKey || '').toLowerCase().startsWith('hi/') ? 'hi' : 'en';
  const page = getExamInfoPage(routeKey);
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    let cancelled = false;
    fetch('/live_notices_cache.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.notices)) setNotices(data.notices);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!page) return null;
  const { exam, kind, label, heading } = page;
  const guidance = KIND_GUIDANCE[kind];
  const entries = exam.syllabusIds
    .map((id) => RAILWAY_SYLLABUS.find((e) => e.id === id))
    .filter(Boolean);
  const cens = cenNumbersForExam(exam, RAILWAY_SYLLABUS);
  const matchedNotices = notices
    .filter((n) => cens.includes(n.cen))
    .slice(0, 6);

  const nav = (tab, opts) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (!onNavigateTab) return;
    e.preventDefault();
    onNavigateTab(tab, opts);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const KindIcon = KIND_ICONS[kind] || FileText;
  const officialUpdate = getOfficialUpdate(routeKey);
  const cycle = EXAM_CYCLE[exam.key];
  const applyClosed = kind === 'apply-online' && cycle?.applyClosed;

  return (
    <div className={SEO_PAGE}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-[13px] text-[#64748B] dark:text-[#94A3B8] mb-4 flex-wrap">
          <a href="/" onClick={nav('home')} className="hover:text-[#EA580C] hover:underline">Home</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <a href={`/${exam.landingRoute}`} onClick={nav(exam.landingRoute)} className="hover:text-[#EA580C] hover:underline">{exam.name}</a>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="text-[#111827] dark:text-[#F8FAFC] font-semibold">{label}</span>
        </nav>

        {/* Option 2 Charcoal Exam Update Masthead Hero */}
        <header className={SEO_HERO}>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EA580C] text-white rp-keep-white text-[11px] font-black uppercase tracking-wider">
              <KindIcon className="w-3.5 h-3.5" aria-hidden="true" />
              {label}
            </span>
            {cens.map((cen) => (
              <span key={cen} className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-200 text-[11px] font-bold">
                {cen}
              </span>
            ))}
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-sky-500/15 border border-sky-400/30 text-[#7DD3FC] text-[11px] font-bold">
              <CalendarDays className="w-3 h-3" aria-hidden="true" /> Last verified: {officialUpdate ? OFFICIAL_UPDATES_VERIFIED_ON : EXAM_INFO_LAST_UPDATED}
            </span>
          </div>

          <h1 className="font-display text-[26px] sm:text-[35px] font-black tracking-tight text-white leading-tight max-w-4xl">
            {officialUpdate ? officialUpdate.headline : applyClosed ? `${exam.name} Apply Online — Closed (CEN ${cycle.cen})` : `${exam.name} ${heading}`}
          </h1>
          {applyClosed && (
            <p className="mt-3 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/15 border border-red-400/40 text-[#FCA5A5] text-[13.5px] font-bold">
              Applications Closed — {cycle.applyClosedLabel}. Do not pay any website for this form.
            </p>
          )}
          {exam.key === 'rpf' && kind !== 'answer-key' && (
            <p className="mt-3 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-[#FCD34D] text-[13.5px] font-bold">
              Last cycle: CEN 01/2024 (SI) &amp; CEN 02/2024 (Constable). No new RPF notification is open yet.
            </p>
          )}
          <p className="mt-3 text-[14.5px] sm:text-[15.5px] text-slate-300 leading-relaxed max-w-3xl">
            {officialUpdate
              ? (lang === 'hi' ? officialUpdate.quickAnswerHi : officialUpdate.quickAnswerEn)
              : guidance.intro(exam)}
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <a
              href={exam.mockHref}
              onClick={nav('mock-tests')}
              className="inline-flex items-center gap-2 min-h-[44px] bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white font-extrabold text-[14px] px-5 py-2.5 rounded-xl"
            >
              <Play className="w-4 h-4 fill-white" aria-hidden="true" /> Try free {exam.name} mock test
            </a>
            <a
              href={OFFICIAL_RRB_HOME}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 min-h-[44px] bg-white/10 hover:bg-white/20 text-white rp-keep-white border border-white/20 transition-colors font-bold text-[14px] px-4 py-2.5 rounded-xl"
            >
              Official RRB website <ExternalLink className="w-4 h-4 text-[#FDBA74]" aria-hidden="true" />
            </a>
          </div>
        </header>

        {officialUpdate && !(exam.key === 'alp' && kind === 'result') && (
          <OfficialUpdateSection update={officialUpdate} exam={exam} nav={nav} user={user} onOpenAuth={onOpenAuth} lang={lang} />
        )}

        {!officialUpdate && (
          <section aria-label="Quick answer" className={`mt-5 ${SEO_CARD} border-l-4 !border-l-[#EA580C] p-5 sm:p-6`}>
            <h2 className="text-[18px] sm:text-[20px] font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
              Quick answer — {exam.name} {label} status
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[#475569] dark:text-[#CBD5E1]">
              {statusPageQuickAnswer(exam, kind, label).answerEn}
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[320px] text-[14px] border-collapse">
                <tbody>
                  {statusPageQuickAnswer(exam, kind, label).facts.map(([factLabel, , factValue]) => (
                    <tr key={factLabel} className="border-t border-[#E5E7EB] dark:border-[#252B3B]">
                      <th scope="row" className="py-2 pr-3 text-left font-semibold text-[#111827] dark:text-[#F8FAFC] align-top w-40">{factLabel}</th>
                      <td className="py-2 text-[#475569] dark:text-[#CBD5E1]">{factValue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Repeat-traffic strip on the NTPC city-slip page (SEO/CTR fix
            2026-12-19): inline only, no popup/overlay. */}
        {exam.key === 'ntpc' && kind === 'city-intimation-slip' && (
          <section
            aria-label={lang === 'hi' ? 'NTPC अभ्यास विकल्प' : 'NTPC practice options'}
            className={`mt-5 ${SEO_CARD} p-4 sm:p-5`}
          >
            <h2 className="text-[16px] sm:text-[17px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
              {lang === 'hi' ? 'परीक्षा से पहले अभ्यास जारी रखें' : 'Keep practising before your exam'}
            </h2>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <a
                href="/mock-tests?exam=ntpc-grad"
                onClick={nav('mock-tests')}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] bg-[#EA580C] hover:bg-[#C24E0A] transition-colors text-white rp-keep-white font-extrabold text-[14px] px-4 py-2.5 rounded-xl text-center"
              >
                <Play className="w-4 h-4 fill-white" aria-hidden="true" />
                {lang === 'hi' ? 'मुफ़्त NTPC मॉक टेस्ट' : 'Free NTPC Mock Test'}
              </a>
              <a
                href="/daily-quiz"
                onClick={nav('daily-quiz')}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 transition-colors text-[#111827] dark:text-[#F8FAFC] font-bold text-[14px] px-4 py-2.5 rounded-xl text-center"
              >
                <CalendarDays className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                {lang === 'hi' ? 'आज की डेली क्विज़' : "Today's Daily Quiz"}
              </a>
              <a
                href="https://t.me/RailwayPrep_Official"
                target="_blank"
                rel="noopener noreferrer"
                data-telegram-placement="ntpc-city-slip"
                className="inline-flex items-center justify-center gap-2 min-h-[46px] bg-[#181B22] hover:bg-[#252936] transition-colors text-white rp-keep-white font-bold text-[14px] px-4 py-2.5 rounded-xl text-center"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                {lang === 'hi' ? 'Telegram पर एडमिट कार्ड अलर्ट' : 'Admit card alerts on Telegram'}
              </a>
            </div>
            <div className="mt-4 pt-3.5 border-t border-[#DFE3E8] dark:border-[#252B3B]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <h3 className="text-[13.5px] sm:text-[14px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                  {lang === 'hi' ? 'प्रमुख RRB ज़ोन वेबसाइट व अपडेट लिंक' : 'Check your RRB zone portal & city slip updates'}
                </h3>
                <a
                  href="/rrb"
                  onClick={nav('rrb')}
                  className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline"
                >
                  {lang === 'hi' ? 'सभी 21 RRB ज़ोन' : 'All 21 RRB zones'}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { slug: 'bilaspur', label: 'RRB Bilaspur' },
                  { slug: 'ranchi', label: 'RRB Ranchi' },
                  { slug: 'chennai', label: 'RRB Chennai' },
                  { slug: 'gorakhpur', label: 'RRB Gorakhpur' },
                  { slug: 'patna', label: 'RRB Patna' },
                  { slug: 'chandigarh', label: 'RRB Chandigarh' },
                  { slug: 'kolkata', label: 'RRB Kolkata' },
                  { slug: 'muzaffarpur', label: 'RRB Muzaffarpur' },
                ].map((z) => (
                  <a
                    key={z.slug}
                    href={`/rrb/${z.slug}`}
                    onClick={nav(`rrb/${z.slug}`)}
                    className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/60 text-[#111827] dark:text-[#F8FAFC] text-[12.5px] font-bold transition-colors"
                  >
                    {z.label}
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}
        {exam.key === 'alp' && kind === 'result' && (
          <>
            <OfficialUpdateSection update={officialUpdate} exam={exam} nav={nav} user={user} onOpenAuth={onOpenAuth} lang={lang} />
            <AlpCbatResultSection nav={nav} user={user} onOpenAuth={onOpenAuth} />
          </>
        )}

        <InlineMiniPyqQuiz
          examKey={exam.key}
          examLabel={exam.name}
          contextTag={`exam_${exam.key}_${kind}`}
          user={user}
          onStartMock={onStartMock || (() => onNavigateTab?.('mock-tests', ''))}
          onOpenAuth={onOpenAuth}
        />

        {entries.map((entry) => (
          <section key={entry.id} className="mt-8">
            <SectionHeading icon={Landmark} eyebrow={exam.name} title={entry.name} />
            <div className="mt-4">
              <StatGrid>
                {firstNumber(entry.totalVacancies) && (
                  <StatCard icon={Users} tone="orange" label="Vacancies (tracked)" value={firstNumber(entry.totalVacancies)} sub="Full breakup in the table below" />
                )}
                {entry.payScale && (
                  <StatCard icon={Wallet} tone="green" label="Pay level" value={entry.payScale.split('•')[0].trim()} sub={entry.payScale.split('•')[1]?.trim()} />
                )}
                {entry.ageLimit && (
                  <StatCard icon={CalendarDays} tone="blue" label="Age limit" value={entry.ageLimit.split('(')[0].trim()} sub={entry.ageLimit.match(/\(([^)]+)\)/)?.[1]} />
                )}
                {Array.isArray(entry.pipeline) && entry.pipeline.length > 0 && (
                  <StatCard icon={Route} tone="navy" label="Selection stages" value={entry.pipeline.length} sub={entry.pipeline.map((st) => st.type).filter(Boolean).join(' → ') || undefined} />
                )}
              </StatGrid>
            </div>
            <div className={`mt-4 ${SEO_TABLE_WRAP}`}>
              <table className="w-full min-w-[340px] text-[14.5px]">
                <tbody>
                  {entry.notificationNo && (
                    <tr className="border-b border-[#E5E7EB] dark:border-[#252B3B]">
                      <th scope="row" className="px-4 py-3 text-left font-semibold text-[#111827] dark:text-[#F8FAFC] align-top w-44">Notification</th>
                      <td className="px-4 py-3 text-[#475569] dark:text-[#CBD5E1]">{entry.notificationNo}</td>
                    </tr>
                  )}
                  {entry.totalVacancies && (
                    <tr className="border-b border-[#E5E7EB] dark:border-[#252B3B]">
                      <th scope="row" className="px-4 py-3 text-left font-semibold text-[#111827] dark:text-[#F8FAFC] align-top">Vacancies</th>
                      <td className="px-4 py-3 text-[#475569] dark:text-[#CBD5E1]">{entry.totalVacancies}</td>
                    </tr>
                  )}
                  {entry.payScale && (
                    <tr className="border-b border-[#E5E7EB] dark:border-[#252B3B]">
                      <th scope="row" className="px-4 py-3 text-left font-semibold text-[#111827] dark:text-[#F8FAFC] align-top">Pay level</th>
                      <td className="px-4 py-3 text-[#475569] dark:text-[#CBD5E1]">{entry.payScale}</td>
                    </tr>
                  )}
                  {entry.ageLimit && (
                    <tr className="border-b border-[#E5E7EB] dark:border-[#252B3B]">
                      <th scope="row" className="px-4 py-3 text-left font-semibold text-[#111827] dark:text-[#F8FAFC] align-top">Age limit</th>
                      <td className="px-4 py-3 text-[#475569] dark:text-[#CBD5E1]">{entry.ageLimit}</td>
                    </tr>
                  )}
                  {entry.qualification && (
                    <tr className="border-b border-[#E5E7EB] dark:border-[#252B3B]">
                      <th scope="row" className="px-4 py-3 text-left font-semibold text-[#111827] dark:text-[#F8FAFC] align-top">Eligibility</th>
                      <td className="px-4 py-3 text-[#475569] dark:text-[#CBD5E1]">{entry.qualification}</td>
                    </tr>
                  )}
                  {entry.medicalStandard && (
                    <tr>
                      <th scope="row" className="px-4 py-3 text-left font-semibold text-[#111827] dark:text-[#F8FAFC] align-top">Medical standard</th>
                      <td className="px-4 py-3 text-[#475569] dark:text-[#CBD5E1]">{entry.medicalStandard}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {kind === 'vacancy' && Array.isArray(entry.postsList) && entry.postsList.length > 0 && (
              <>
                <h3 className="mt-6 text-[17px] font-bold text-[#111827] dark:text-[#F8FAFC]">Post-wise vacancies (as tracked)</h3>
                <div className={`mt-3 ${SEO_TABLE_WRAP}`}>
                  <table className="w-full text-[14.5px] min-w-[560px]">
                    <thead>
                      <tr className="border-b border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#1A202C] text-left">
                        <th scope="col" className="px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC]">Post</th>
                        <th scope="col" className="px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC]">Department</th>
                        <th scope="col" className="px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC]">Level</th>
                        <th scope="col" className="px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC] text-right">Vacancies</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entry.postsList.map((row) => (
                        <tr key={row.post} className="border-b border-[#E5E7EB] dark:border-[#252B3B] last:border-0 hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C]">
                          <td className="px-4 py-3 font-semibold text-[#111827] dark:text-[#F8FAFC]">{row.post}</td>
                          <td className="px-4 py-3 text-[#475569] dark:text-[#94A3B8]">{row.dept}</td>
                          <td className="px-4 py-3 text-[#475569] dark:text-[#94A3B8]">{row.level}</td>
                          <td className="px-4 py-3 text-right tabular-nums font-semibold text-[#111827] dark:text-[#F8FAFC]">
                            {row.vacancies}
                            <MiniBar value={Number(String(row.vacancies).replace(/[^0-9]/g, '')) || 0} max={Math.max(...entry.postsList.map((r) => Number(String(r.vacancies).replace(/[^0-9]/g, '')) || 0), 1)} tone="orange" className="mt-1.5 ml-auto w-24" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {['notification', 'apply-online', 'exam-date'].includes(kind) && entry.dates && (
              <>
                <h3 className="mt-6 text-[17px] font-bold text-[#111827] dark:text-[#F8FAFC]">Important dates (from notification data)</h3>
                <div className={`mt-3 ${SEO_TABLE_WRAP}`}>
                  <table className="w-full min-w-[340px] text-[14.5px]">
                    <tbody>
                      {Object.entries(entry.dates).map(([key, value]) => (
                        <tr key={key} className="border-b border-[#E5E7EB] dark:border-[#252B3B] last:border-0 hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C]">
                          <th scope="row" className="px-4 py-3 text-left font-semibold text-[#111827] dark:text-[#F8FAFC] align-top w-44">
                            {formatDateKey(key)}
                          </th>
                          <td className="px-4 py-3 text-[#475569] dark:text-[#CBD5E1]">{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-[13px] text-[#64748B] dark:text-[#94A3B8]">
                  Dates can change through corrigenda. Confirm the latest schedule on your zone RRB website before applying.
                </p>
              </>
            )}

            {Array.isArray(entry.pipeline) && entry.pipeline.length > 0 && (
              <>
                <h3 className="mt-7 text-[17px] font-bold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                  <Route className="w-5 h-5 text-[#EA580C]" aria-hidden="true" /> Selection stages
                </h3>
                <div className={`mt-3 ${SEO_CARD} p-4 sm:p-5`}>
                  <StepList steps={entry.pipeline.map((step) => ({ title: step.title, desc: step.desc }))} />
                </div>
              </>
            )}
            {Array.isArray(entry.stages) && entry.stages.length > 0 && (
              <>
                <h3 className="mt-7 text-[17px] font-bold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                  <Target className="w-5 h-5 text-[#EA580C]" aria-hidden="true" /> Exam pattern at a glance
                </h3>
                <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {entry.stages.map((stage) => (
                    <div key={stage.stageName} className={`${SEO_CARD} p-4 sm:p-5`}>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Chip tone="navy">{typeof stage.totalQuestions === 'number' ? `${stage.totalQuestions} questions` : stage.totalQuestions}</Chip>
                        <Chip tone="blue">{stage.duration}</Chip>
                        {stage.totalMarks && <Chip tone="orange">{typeof stage.totalMarks === 'number' ? `${stage.totalMarks} marks` : stage.totalMarks}</Chip>}
                      </div>
                      <h4 className="mt-2.5 text-[15.5px] font-bold text-[#111827] dark:text-[#F8FAFC] leading-snug">{stage.stageName}</h4>
                      {Array.isArray(stage.table) && (
                        <ul className="mt-3 space-y-2.5">
                          {stage.table.map((row) => (
                            <li key={row.subject} className="text-[13.5px]">
                              <span className="flex items-baseline justify-between gap-3">
                                <span className="text-[#475569] dark:text-[#CBD5E1] leading-snug">{row.subject}</span>
                                <strong className="text-[#111827] dark:text-[#F8FAFC] tabular-nums shrink-0">{typeof row.questions === 'number' ? `${row.questions} Qs` : row.questions}</strong>
                              </span>
                              {typeof row.questions === 'number' && typeof stage.totalQuestions === 'number' && (
                                <MiniBar value={row.questions} max={stage.totalQuestions} tone="blue" className="mt-1" />
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                      {stage.marking && <p className="mt-3 text-[13px] text-[#64748B] dark:text-[#94A3B8]">Marking: {stage.marking}</p>}
                      {stage.passPercentage && <p className="mt-1 text-[13px] text-[#64748B] dark:text-[#94A3B8]">Qualifying: {stage.passPercentage}</p>}
                    </div>
                  ))}
                </div>
              </>
            )}

            {Array.isArray(entry.subjectBreakdown) && entry.subjectBreakdown.length > 0 && (
              <>
                <h3 className="mt-7 text-[17px] font-bold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#EA580C]" aria-hidden="true" /> Syllabus subjects — what to study
                </h3>
                <p className="mt-1.5 text-[14px] text-[#64748B] dark:text-[#94A3B8]">Tap a subject to see its tracked topic list. Confirm the final syllabus in the official notification.</p>
                <div className={`mt-3 ${SEO_CARD} divide-y divide-[#E5E7EB] dark:divide-[#252B3B] overflow-hidden`}>
                  {entry.subjectBreakdown.map((subject) => (
                    <details key={subject.subject} className="px-4 sm:px-5 py-3.5">
                      <summary className="text-[15px] font-semibold text-[#111827] dark:text-[#F8FAFC] cursor-pointer marker:text-[#EA580C]">{subject.subject}</summary>
                      <ul className="mt-2.5 space-y-1.5 text-[14px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed list-disc pl-5">
                        {(subject.topics || []).map((topic) => (
                          <li key={topic}>{topic}</li>
                        ))}
                      </ul>
                    </details>
                  ))}
                </div>
              </>
            )}
          </section>
        ))}

        <section className={`mt-8 ${SEO_CARD} p-5 sm:p-6`}>
          <SectionHeading icon={ListChecks} eyebrow="Step by step" title={guidance.stepsTitle} />
          <div className="mt-4">
            <StepList steps={guidance.steps.map((step) => ({ desc: step }))} />
          </div>
          <p className="mt-4 text-[15px]">
            <a href="/tools/rrb-admit-card-links" onClick={nav('tools/rrb-admit-card-links')} className="inline-flex items-center gap-1.5 font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline">
              All 21 official RRB website links <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </p>
        </section>

        <section className="mt-8">
          <SectionHeading
            icon={GraduationCap}
            eyebrow="Preparation strategy"
            title={`How to prepare for ${exam.name} while you wait`}
            sub="General study guidance from RailwayPrep — not an official notice. Dates, vacancies and eligibility are final only in the official notification."
          />
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {[
              { icon: BookOpen, tone: 'blue', title: '1. Cover the syllabus subjects', body: 'Work through the subject list above topic by topic, starting with the sections that carry the most questions in the pattern. Short daily revision beats one long weekly session for formulae and facts.' },
              { icon: Target, tone: 'orange', title: '2. Practise in exam timing', body: 'Attempt full mock tests in the real paper duration, then review every wrong and skipped question the same day. Track accuracy subject-wise so weak topics get the next study slot.' },
              { icon: Stethoscope, tone: 'green', title: '3. Check eligibility early', body: 'Match your qualification, age and medical standard against the summary table on this page before choosing your zone and post preferences — a mismatch found at document verification cannot be fixed later.' },
            ].map((card) => (
              <div key={card.title} className={`${SEO_CARD} p-4 sm:p-5`}>
                <Chip tone={card.tone} icon={card.icon}>{card.title}</Chip>
                <p className="mt-2.5 text-[14px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>
        </section>

        {!officialUpdate && (
          <section className="mt-8">
            <SectionHeading icon={FileText} eyebrow="FAQs" title={`${exam.name} ${label} — common questions`} />
            <div className={`mt-3 ${SEO_CARD} divide-y divide-[#E5E7EB] dark:divide-[#252B3B] overflow-hidden`}>
              {statusGenericFaqs(exam, label).map((faq) => (
                <details key={faq.q} className="px-4 sm:px-5 py-3.5">
                  <summary className="text-[15px] font-semibold text-[#111827] dark:text-[#F8FAFC] cursor-pointer marker:text-[#EA580C]">{faq.q}</summary>
                  <p className="mt-2 text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{faq.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {matchedNotices.length > 0 && (
          <section className="mt-8">
            <SectionHeading icon={BellRing} eyebrow="Official notices" title="Latest official notices we tracked" />
            <ul className={`mt-3 ${SEO_CARD} divide-y divide-[#E5E7EB] dark:divide-[#252B3B] overflow-hidden`}>
              {matchedNotices.map((notice) => (
                <li key={notice.uid} className="px-4 py-3.5 text-[15px]">
                  <a href={notice.link} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#C24E0A] dark:text-[#FB923C] hover:underline">
                    {notice.headline}
                  </a>
                  <span className="block text-[13px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                    {notice.source} · {notice.published}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className={`mt-8 ${SEO_CARD} p-5 sm:p-6`}>
          <h2 className="text-[18px] font-bold text-[#111827] dark:text-[#F8FAFC]">Start your preparation here</h2>
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LinkTile href={`/${exam.landingRoute}`} onClick={nav(exam.landingRoute)} icon={BookOpen} tone="navy" title={`${exam.name} pattern, syllabus & mock tests`} />
            <LinkTile href={exam.mockHref} onClick={nav('mock-tests')} icon={Play} tone="orange" title={`${exam.mockLabel} — Shift-1 free · save rank with Google`} />
            <LinkTile href="/pyq-explorer" onClick={nav('pyq-explorer')} icon={FileText} tone="blue" title="Topic-wise previous-year questions (PYQs)" />
            <LinkTile href="/daily-quiz" onClick={nav('daily-quiz')} icon={CalendarDays} tone="green" title="Today's daily quiz (10 questions)" />
            {exam.cutoffRoute && (
              <LinkTile href={`/${exam.cutoffRoute}`} onClick={nav(exam.cutoffRoute)} icon={Target} tone="amber" title={`${exam.name} expected cutoff benchmarks`} />
            )}
          </div>

          <h3 className="mt-5 text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC]">More {exam.name} pages</h3>
          <ul className="mt-2.5 flex flex-wrap gap-2 text-[14px]">
            {EXAM_INFO_KINDS.filter((k) => k.kind !== kind).map((k) => (
              <li key={k.kind}>
                <a href={`/${examInfoRouteKey(exam, k.kind)}`} onClick={nav(examInfoRouteKey(exam, k.kind))} className={`${SEO_MUTED} inline-block px-3.5 py-1.5 font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C]`}>
                  {exam.name} {k.label}
                </a>
              </li>
            ))}
          </ul>

          {exam.key === 'ntpc' && (
            <>
              <h3 className="mt-5 text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC]">RRB NTPC post-wise pages</h3>
              <ul className="mt-2.5 flex flex-wrap gap-2 text-[14px]">
                {NTPC_POSTS.map((post) => (
                  <li key={post.slug}>
                    <a href={`/${post.slug}`} onClick={nav(post.slug)} className={`${SEO_MUTED} inline-block px-3.5 py-1.5 font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C]`}>
                      {post.name}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}

          <h3 className="mt-5 text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC]">{label} pages for other exams</h3>
          <ul className="mt-2.5 flex flex-wrap gap-2 text-[14px]">
            {EXAM_INFO_EXAMS.filter((e) => e.key !== exam.key).map((e) => (
              <li key={e.key}>
                <a href={`/${examInfoRouteKey(e, kind)}`} onClick={nav(examInfoRouteKey(e, kind))} className={`${SEO_MUTED} inline-block px-3.5 py-1.5 font-semibold text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C]`}>
                  {e.name} {label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-6 text-[13px] text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
          RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the
          Railway Recruitment Boards. Vacancy, dates, admit card and result are final only as published on
          your zone RRB website. Always check the official notification before applying.
        </p>
      </div>
    </div>
  );
}
