import React, { useState, useEffect } from 'react';
import {
  CheckCircle2, Sparkles, Play, BookOpen, Layers,
  Eye, Activity, ArrowRight, Calendar, Wrench,
  GraduationCap, Scale, Stethoscope, BrainCircuit,
  FileCheck2, MapPin, ShieldCheck,
} from 'lucide-react';
import { RAILWAY_SYLLABUS } from '../data/railwaySyllabusData';
import {
  KeyFactChips, QuickActionBar, StageCard, StageJourney, SyllabusSubjectCard,
  buildPreparationStrategy, stageKeyFacts,
} from './ExamVisuals';
import { SEO_PAGE, SEO_CARD, SEO_MUTED, SEO_HERO } from './SeoTemplateShell';

// Existing answer-key checker / cutoff routes per exam (same routes the exam
// landing pages link to); exams without a dedicated page use the generic
// checker and tools hub.
const CHECKER_HREFS = {
  'rrb-alp': '/tools/rrb-alp-answer-key-calculator',
  'rrb-ntpc-grad': '/tools/rrb-ntpc-answer-key-calculator',
  'rrb-ntpc-ug': '/tools/rrb-ntpc-answer-key-calculator',
  'rrb-group-d': '/tools/rrb-group-d-answer-key-calculator',
  'rrb-technician': '/tools/rrb-technician-je-answer-key-calculator',
  'rrb-je': '/tools/rrb-technician-je-answer-key-calculator',
};
const CUTOFF_HREFS = {
  'rrb-alp': '/rrb-alp-cutoff',
  'rrb-ntpc-grad': '/rrb-ntpc-cutoff',
  'rrb-ntpc-ug': '/rrb-ntpc-cutoff',
  'rrb-group-d': '/rrb-group-d-cutoff',
  'rrb-technician': '/rrb-technician-cutoff',
};

const QUICK_JUMP_LINKS = [
  { href: '#syllabus-overview', label: 'Overview & Dates' },
  { href: '#syllabus-pipeline', label: 'Selection Pipeline' },
  { href: '#syllabus-pattern', label: 'Exam Pattern' },
  { href: '#syllabus-topics', label: 'Subject Syllabus' },
  { href: '#syllabus-strategy', label: 'Strategy & Cutoffs' },
];

export default function SyllabusView({ onStartMock, onOpenPassPro, activeExamId = null }) {
  const [selectedExamId, setSelectedExamId] = useState(() => activeExamId || RAILWAY_SYLLABUS[0].id);

  useEffect(() => {
    if (activeExamId) {
      setSelectedExamId(activeExamId);
    }
  }, [activeExamId]);

  const activeExam = RAILWAY_SYLLABUS.find((e) => e.id === selectedExamId) || RAILWAY_SYLLABUS[0];

  const keyFacts = [
    ...stageKeyFacts((activeExam.stages || [])[0] || {}),
    ...((activeExam.pipeline || []).length
      ? [{ label: `${activeExam.pipeline.length} selection stages` }]
      : []),
  ];

  return (
    <div className={SEO_PAGE}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 min-w-0">

        {/* Flagship Charcoal CEN Masthead Hero */}
        <section className={`${SEO_HERO} mb-6`}>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-white rp-keep-white text-[11px] font-extrabold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#4ADE80]" aria-hidden="true" />
              <span>Official Railway Board CEN Notifications 2024-2026</span>
            </div>
            <span className="text-[11px] bg-white/10 text-slate-200 border border-white/15 px-3 py-1 rounded-full font-semibold">
              CEN 01/2026 (ALP) • CEN 02/2026 (Tech) • CEN 04/2026 (JE) • CEN 06/2026 (NTPC Grad) • CEN 07/2026 (NTPC UG) • CEN 08/2026 (Station Master) • CEN 09/2025 (Group D)
            </span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div className="min-w-0 max-w-3xl">
              <h1 className="font-display text-[26px] sm:text-[36px] leading-tight font-black text-white tracking-tight">
                Railway Recruitment: Vacancies, Selection Pipeline &amp; Official Syllabus
              </h1>
              <p className="text-[14px] sm:text-[15px] text-slate-300 mt-2.5 leading-relaxed">
                Complete verified roadmap for RRB Technician (6,557 posts CEN 02/2026), RRB Station Master (1,215/1,265 posts CEN 08/2026), RRB ALP (14,627 posts CEN 01/2026, revised), RRB JE (3,993 posts CEN 04/2026), NTPC Graduate (3,548 posts CEN 06/2026), NTPC UG (1,688 posts CEN 07/2026), Group D (22,195 posts CEN 09/2025), and RPF.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onStartMock()}
                className="min-h-[44px] px-5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition-colors shadow-xs"
              >
                <Play className="w-4 h-4 fill-white" aria-hidden="true" />
                Start {activeExam.shortName} Mock
              </button>
              <a
                href={CHECKER_HREFS[activeExam.id] || '/tools/rrb-answer-key-calculator'}
                className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white rp-keep-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors"
              >
                <FileCheck2 className="w-4 h-4 text-[#FDBA74]" aria-hidden="true" />
                Answer Key Checker
              </a>
            </div>
          </div>
        </section>

        {/* Mobile Exam Switcher Pills */}
        <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-4 no-scrollbar" role="tablist" aria-label="Choose railway exam">
          {RAILWAY_SYLLABUS.map((exam) => {
            const isSelected = exam.id === selectedExamId;
            return (
              <button
                key={exam.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedExamId(exam.id)}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer flex items-center gap-2 border ${
                  isSelected
                    ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C] shadow-xs'
                    : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#F8FAFC] hover:border-[#EA580C]/60'
                }`}
              >
                <span>{exam.shortName}</span>
                {exam.tag && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-extrabold ${
                      isSelected
                        ? 'bg-white/20 text-white rp-keep-white'
                        : 'bg-slate-100 dark:bg-[#1E2433] text-[#C24E0A] dark:text-[#FB923C]'
                    }`}
                  >
                    {exam.tag}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Desktop Option 5 Left Sticky Exam Rail + Right Full Open Content Workspace */}
        <div className="flex flex-col lg:flex-row gap-6 items-start">

          {/* Sticky Left Exam Rail (Desktop) */}
          <aside className="hidden lg:block w-[275px] shrink-0 sticky top-20 space-y-4" aria-label="Railway exams navigation">
            <div className={`${SEO_CARD} p-3.5`}>
              <p className="px-2 pb-2 text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                Select Exam CEN ({RAILWAY_SYLLABUS.length})
              </p>
              <div className="space-y-1.5">
                {RAILWAY_SYLLABUS.map((exam) => {
                  const isSelected = exam.id === selectedExamId;
                  return (
                    <button
                      key={exam.id}
                      type="button"
                      onClick={() => setSelectedExamId(exam.id)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        isSelected
                          ? 'bg-[#181B22] border-[#181B22] text-white rp-keep-white shadow-xs'
                          : 'bg-[#F8FAFC] dark:bg-[#1A202C] border-transparent hover:border-[#DFE3E8] dark:hover:border-[#2A3244] text-[#111827] dark:text-[#F8FAFC]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className={`text-[13px] font-bold truncate ${isSelected ? 'text-white rp-keep-white' : 'text-[#111827] dark:text-[#F8FAFC]'}`}>
                          {exam.shortName}
                        </div>
                        <div className={`text-[11px] truncate ${isSelected ? 'text-slate-300' : 'text-[#64748B] dark:text-[#94A3B8]'}`}>
                          {exam.totalVacancies}
                        </div>
                      </div>
                      {exam.tag && (
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold shrink-0 ${
                            isSelected
                              ? 'bg-[#EA580C] text-white rp-keep-white'
                              : 'bg-orange-50 dark:bg-orange-950/50 text-[#C24E0A] dark:text-[#FB923C] border border-orange-200 dark:border-orange-800/60'
                          }`}
                        >
                          {exam.tag}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 pt-3.5 border-t border-[#E5E7EB] dark:border-[#252B3B] space-y-1.5 text-[12.5px]">
                <p className="px-2 text-[10.5px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                  Quick Reference
                </p>
                <a
                  href="/rrb"
                  className="flex items-center justify-between px-2.5 py-2 rounded-lg text-[#111827] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C] font-semibold"
                >
                  <span className="inline-flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-[#EA580C]" /> All 21 RRB Zones</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#64748B]" />
                </a>
                {CUTOFF_HREFS[activeExam.id] && (
                  <a
                    href={CUTOFF_HREFS[activeExam.id]}
                    className="flex items-center justify-between px-2.5 py-2 rounded-lg text-[#111827] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C] font-semibold"
                  >
                    <span className="inline-flex items-center gap-2"><Scale className="w-3.5 h-3.5 text-[#16A34A]" /> Expected Cutoff</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#64748B]" />
                  </a>
                )}
                <a
                  href="/tools"
                  className="flex items-center justify-between px-2.5 py-2 rounded-lg text-[#111827] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C] font-semibold"
                >
                  <span className="inline-flex items-center gap-2"><Wrench className="w-3.5 h-3.5 text-[#0284C7]" /> 23 Free Tools</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#64748B]" />
                </a>
              </div>
            </div>
          </aside>

          {/* Right Open-Scroll Workspace (All Sections Remain Visible & Indexable) */}
          <div className="flex-1 min-w-0 space-y-8">

            {/* Smooth Section Jump Strip */}
            <nav aria-label="Syllabus sections" className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {QUICK_JUMP_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="px-3.5 py-1.5 rounded-full bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-[12.5px] font-bold text-[#475569] dark:text-[#CBD5E1] hover:border-[#EA580C] hover:text-[#C24E0A] dark:hover:text-[#FB923C] shrink-0 transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            {/* Active Exam Summary Bento (Vacancies, Key Facts & Official Specs) */}
            <section id="syllabus-overview" className={`${SEO_CARD} p-5 sm:p-7 space-y-5 scroll-mt-24`}>
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-[#E5E7EB] dark:border-[#252B3B]">
                <div className="min-w-0">
                  <div className="text-xs text-[#C24E0A] dark:text-[#FB923C] font-extrabold uppercase tracking-wider">
                    {activeExam.notificationNo}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-[#111827] dark:text-[#F8FAFC] mt-1">
                    {activeExam.name}
                  </h2>
                  <KeyFactChips className="mt-3" facts={keyFacts} />
                  {activeExam.payScale && (
                    <div className="text-xs sm:text-[13px] text-[#475569] dark:text-[#94A3B8] mt-3 font-medium">
                      Pay Scale: <span className="text-[#111827] dark:text-[#F8FAFC] font-bold">{activeExam.payScale}</span> • Age Limit: <span className="text-[#111827] dark:text-[#F8FAFC] font-bold">{activeExam.ageLimit}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <div className={`${SEO_MUTED} px-4 py-2.5`}>
                    <div className="text-[10px] uppercase font-bold text-[#64748B] dark:text-[#94A3B8]">Total Vacancies</div>
                    <div className="text-sm sm:text-base font-black text-[#111827] dark:text-[#F8FAFC]">{activeExam.totalVacancies}</div>
                  </div>
                  <div className="px-4 py-2.5 rounded-xl bg-orange-50/70 dark:bg-orange-950/35 border border-orange-200 dark:border-orange-800/60">
                    <div className="text-[10px] uppercase font-bold text-[#64748B] dark:text-[#94A3B8]">Marking Scheme</div>
                    <div className="text-sm sm:text-base font-black text-[#C24E0A] dark:text-[#FB923C]">-1/3rd Negative</div>
                  </div>
                </div>
              </div>

              {/* Key Highlights Grid (Dates & Merit Formula) */}
              {activeExam.dates && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className={`${SEO_MUTED} p-3.5`}>
                    <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8] uppercase font-bold flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8]" /> Apply Opening
                    </div>
                    <div className="font-bold text-[#111827] dark:text-[#F8FAFC] mt-1">{activeExam.dates.applyStart}</div>
                  </div>
                  <div className={`${SEO_MUTED} p-3.5`}>
                    <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8] uppercase font-bold flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#DC2626] dark:text-[#FDA4AF]" /> Apply Closing
                    </div>
                    <div className="font-bold text-[#BE123C] dark:text-[#FDA4AF] mt-1">{activeExam.dates.applyEnd}</div>
                  </div>
                  <div className={`${SEO_MUTED} p-3.5`}>
                    <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8] uppercase font-bold flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#EA580C] dark:text-[#FB923C]" /> Modify Form
                    </div>
                    <div className="font-bold text-[#C24E0A] dark:text-[#FB923C] mt-1">{activeExam.dates.editWindow}</div>
                  </div>
                  <div className={`${SEO_MUTED} p-3.5`}>
                    <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8] uppercase font-bold flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#4ADE80]" /> Merit Ratio
                    </div>
                    <div className="font-bold text-[#111827] dark:text-[#F8FAFC] mt-1">{activeExam.meritRatio || activeExam.meritFormula || 'As per CEN Rules'}</div>
                  </div>
                </div>
              )}

              {/* Eligibility & Medical Standards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {activeExam.qualification && (
                  <div className={`${SEO_MUTED} p-4 flex items-start gap-3`}>
                    <GraduationCap className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#111827] dark:text-[#F8FAFC]">Prescribed Qualification: </span>
                      <span className="text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{activeExam.qualification}</span>
                    </div>
                  </div>
                )}

                <div className={`${SEO_MUTED} p-4 flex items-start gap-3`}>
                  <Eye className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[#111827] dark:text-[#F8FAFC]">Medical Fitness Standard: </span>
                    <span className="text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{activeExam.medicalStandard}</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Step-by-Step Selection Pipeline Stepper */}
            <section id="syllabus-pipeline" className="scroll-mt-24">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="w-8 h-8 rounded-xl bg-[#181B22] text-white rp-keep-white inline-flex items-center justify-center">
                  <Activity className="w-4 h-4 text-[#FDBA74]" aria-hidden="true" />
                </span>
                <h2 className="text-lg sm:text-xl font-black text-[#111827] dark:text-[#F8FAFC]">
                  Official Selection Pipeline &amp; Stages
                </h2>
                <span className="text-xs text-[#64748B] dark:text-[#94A3B8] font-medium">(Stage-by-stage qualifying criteria)</span>
              </div>
              <div className={`${SEO_CARD} px-4 sm:px-6 py-5`}>
                <StageJourney steps={activeExam.pipeline} />
              </div>
            </section>

            {/* Main Syllabus Workspace: Split into Exam Stages & Topic Checklist */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">

              {/* Left Column: Stages & Official Spec Tables */}
              <div id="syllabus-pattern" className="xl:col-span-7 space-y-6 scroll-mt-24">
                <div className="pb-3 border-b border-[#E5E7EB] dark:border-[#252B3B]">
                  <h2 className="text-lg sm:text-xl font-black text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                    <Layers className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
                    <span>Exam Pattern &amp; Subject Weightage</span>
                  </h2>
                </div>

                {activeExam.stages.map((stage, sIdx) => (
                  <StageCard key={stage.stageName} stage={stage} index={sIdx} />
                ))}

                {/* Trade Mapping for CBT-2 Part-B if available */}
                {activeExam.tradeMapping && (
                  <div className={`${SEO_CARD} p-5 sm:p-6`}>
                    <div className="flex items-center gap-2 pb-3 border-b border-[#E5E7EB] dark:border-[#252B3B]">
                      <Wrench className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                      <h3 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC] uppercase tracking-wider">
                        CBT-2 Part-B: Trade / Subject Mapping by Engineering Discipline
                      </h3>
                    </div>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-2.5 mb-3">
                      Diploma &amp; Degree candidates must choose one trade from the relevant grouping below. ITI candidates appear in their own trade. Mandatory 35% pass required.
                    </p>
                    <div className="overflow-x-auto max-w-full">
                      <table className="w-full min-w-[520px] text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#DFE3E8] dark:border-[#252B3B] text-[#64748B] dark:text-[#94A3B8]">
                            <th className="pb-2.5 font-bold uppercase">Discipline</th>
                            <th className="pb-2.5 font-bold uppercase">Eligible Trades for Part-B Test</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#252B3B]">
                          {activeExam.tradeMapping.map((tm, idx) => (
                            <tr key={idx} className="hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C]">
                              <td className="py-2.5 pr-3 font-bold text-[#111827] dark:text-[#F8FAFC] align-top">{tm.discipline}</td>
                              <td className="py-2.5 text-[#334155] dark:text-[#CBD5E1]">{tm.trades}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Detailed Medical Fitness Breakdown */}
                {activeExam.medicalBreakdown && (
                  <div className={`${SEO_CARD} p-5 sm:p-6`}>
                    <div className="flex items-center gap-2 pb-3 border-b border-[#E5E7EB] dark:border-[#252B3B]">
                      <Stethoscope className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" />
                      <h3 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC] uppercase tracking-wider">
                        Official Medical Fitness Standards &amp; Vision Parameters
                      </h3>
                    </div>
                    <div className="space-y-2.5 mt-3 text-xs">
                      {activeExam.medicalBreakdown.map((mb, idx) => (
                        <div key={idx} className={`${SEO_MUTED} p-3 flex flex-col sm:flex-row sm:items-start gap-2`}>
                          <span className="font-bold text-[#111827] dark:text-[#F8FAFC] sm:w-48 shrink-0">{mb.param}:</span>
                          <span className="text-[#475569] dark:text-[#CBD5E1]">{mb.detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* CBAT (Computer Based Aptitude Test / Psycho) Criteria */}
                {activeExam.cbatDetails && (
                  <div className={`${SEO_CARD} p-5 sm:p-6`}>
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-[#252B3B]">
                      <div className="flex items-center gap-2">
                        <BrainCircuit className="w-4 h-4 text-[#7C3AED] dark:text-violet-300" />
                        <h3 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC] uppercase tracking-wider">
                          Computer Based Aptitude Test (CBAT / Psycho) — 5 Battery Tests
                        </h3>
                      </div>
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-violet-50 dark:bg-violet-950/50 text-[#7C3AED] dark:text-violet-300 font-bold border border-violet-200 dark:border-violet-800/60">
                        {activeExam.cbatDetails.ratio}
                      </span>
                    </div>

                    <div className="space-y-3 mt-4 text-xs">
                      <div className={`${SEO_MUTED} p-3.5 space-y-2`}>
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80] shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-[#111827] dark:text-[#F8FAFC]">Qualifying Cut-off: </span>
                            <span className="text-[#475569] dark:text-[#CBD5E1]">{activeExam.cbatDetails.qualifyingCriteria}</span>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Scale className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8] shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-[#111827] dark:text-[#F8FAFC]">Merit Contribution: </span>
                            <span className="text-[#475569] dark:text-[#CBD5E1]">{activeExam.cbatDetails.meritContribution}</span>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Eye className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C] shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-[#111827] dark:text-[#F8FAFC]">Mandatory Vision Document: </span>
                            <span className="text-[#475569] dark:text-[#CBD5E1]">{activeExam.cbatDetails.visionDocRequired}</span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                        {activeExam.cbatDetails.batteries.map((b, idx) => (
                          <div key={idx} className={`${SEO_MUTED} p-3.5 flex flex-col justify-between`}>
                            <div className="font-bold text-[#111827] dark:text-[#F8FAFC] text-xs mb-1">{b.name}</div>
                            <p className="text-[#475569] dark:text-[#94A3B8] text-[11.5px] leading-relaxed">{b.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* PET (Physical Efficiency Test) Criteria */}
                {activeExam.petDetails && (
                  <div className={`${SEO_CARD} p-5 sm:p-6`}>
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-[#252B3B]">
                      <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                        <h3 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC] uppercase tracking-wider">
                          Physical Efficiency Test (PET) — Stage 2 Qualifying
                        </h3>
                      </div>
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/50 text-[#0284C7] dark:text-[#38BDF8] font-bold border border-sky-200 dark:border-sky-800/60">
                        3x Shortlisted Candidates
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-xs">
                      <div className={`${SEO_MUTED} p-4`}>
                        <div className="font-bold text-[#111827] dark:text-[#F8FAFC] mb-1.5 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#181B22] dark:bg-slate-300" />
                          <span>Male Candidates</span>
                        </div>
                        <p className="text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{activeExam.petDetails.male}</p>
                      </div>

                      <div className={`${SEO_MUTED} p-4`}>
                        <div className="font-bold text-[#111827] dark:text-[#F8FAFC] mb-1.5 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#EA580C]" />
                          <span>Female &amp; Transgender Candidates</span>
                        </div>
                        <p className="text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{activeExam.petDetails.female}</p>
                      </div>
                    </div>

                    <div className={`${SEO_MUTED} mt-4 p-3.5 space-y-2 text-xs`}>
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80] shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-[#111827] dark:text-[#F8FAFC]">PET Exemptions: </span>
                          <span className="text-[#475569] dark:text-[#CBD5E1]">{activeExam.petDetails.exemptions}</span>
                        </div>
                      </div>
                      {activeExam.petDetails.ccaaBenefit && (
                        <div className="flex items-start gap-2">
                          <Sparkles className="w-4 h-4 text-[#EA580C] dark:text-[#FB923C] shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-[#111827] dark:text-[#F8FAFC]">Railway Act Apprentices (CCAA) 1/3rd Weightage: </span>
                            <span className="text-[#475569] dark:text-[#CBD5E1]">{activeExam.petDetails.ccaaBenefit}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Posts List & Parameters Table */}
                {activeExam.postsList && (
                  <div className={`${SEO_CARD} p-5 sm:p-6`}>
                    <div className="flex items-center gap-2 pb-3 border-b border-[#E5E7EB] dark:border-[#252B3B]">
                      <BookOpen className="w-4 h-4 text-[#0284C7] dark:text-[#38BDF8]" />
                      <h3 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC] uppercase tracking-wider">
                        {activeExam.shortName} Post Parameters &amp; Classification (Annexure-A)
                      </h3>
                    </div>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-2.5 mb-3">
                      {activeExam.qualification}
                    </p>
                    <div className="overflow-x-auto max-w-full">
                      <table className="w-full min-w-[540px] text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#DFE3E8] dark:border-[#252B3B] text-[#64748B] dark:text-[#94A3B8]">
                            <th className="pb-2 font-bold uppercase">Post / Designation</th>
                            <th className="pb-2 font-bold uppercase">Department</th>
                            {activeExam.postsList[0]?.level && <th className="pb-2 font-bold uppercase">Pay Level</th>}
                            {activeExam.postsList[0]?.vacancies && <th className="pb-2 font-bold uppercase text-center">Vacancies</th>}
                            <th className="pb-2 font-bold uppercase text-right">Medical Std.</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#252B3B]">
                          {activeExam.postsList.map((p, idx) => (
                            <tr key={idx} className="hover:bg-[#F8FAFC] dark:hover:bg-[#1A202C]">
                              <td className="py-2.5 pr-3 font-bold text-[#111827] dark:text-[#F8FAFC]">{p.post}</td>
                              <td className="py-2.5 pr-3 text-[#475569] dark:text-[#94A3B8]">{p.dept}</td>
                              {p.level && <td className="py-2.5 pr-3 text-[#111827] dark:text-[#F8FAFC] font-semibold">{p.level}</td>}
                              {p.vacancies && <td className="py-2.5 pr-3 text-center font-bold text-[#111827] dark:text-[#F8FAFC] tabular-nums">{p.vacancies}</td>}
                              <td className="py-2.5 text-right font-black text-[#C24E0A] dark:text-[#FB923C]">{p.medStd}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Quick Action to start mock test */}
                <div className={`${SEO_CARD} p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-l-4 border-l-[#EA580C]`}>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
                      Ready to test your preparation on this pattern?
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#475569] dark:text-[#94A3B8]">
                      Attempt live CBT mock test matching this exact official syllabus.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartMock()}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors shrink-0"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>Attempt Mock Test Now</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Subject-wise Syllabus Checklists */}
              <div id="syllabus-topics" className="xl:col-span-5 space-y-4 scroll-mt-24">
                <div className={`${SEO_CARD} p-5 sm:p-6 xl:sticky xl:top-20`}>
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E5E7EB] dark:border-[#252B3B]">
                    <h2 className="text-sm font-bold text-[#111827] dark:text-[#F8FAFC] uppercase tracking-wider flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#EA580C]" />
                      <span>Subject-wise Syllabus Topics</span>
                    </h2>
                    <span className="text-[11px] text-[#16A34A] dark:text-[#4ADE80] font-bold inline-flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" /> CBSE / DGT Match
                    </span>
                  </div>

                  <div className="space-y-3 xl:max-h-[68vh] xl:overflow-y-auto xl:pr-1">
                    {activeExam.subjectBreakdown.map((sb, sbIdx) => (
                      <SyllabusSubjectCard
                        key={sb.subject}
                        subject={sb}
                        index={sbIdx}
                        defaultOpen={sbIdx === 0}
                        practiceHref="/pyq-explorer"
                        practiceLabel="Practise Topic PYQs"
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={onOpenPassPro}
                    className="mt-5 w-full py-3 rounded-xl bg-[#C24E0A] hover:bg-[#A84308] text-white rp-keep-white font-extrabold text-xs text-center cursor-pointer transition-colors"
                  >
                    Get Full Chapterwise PDF Notes (Pass Pro)
                  </button>
                </div>
              </div>

            </div>

            {/* Preparation Strategy Section (Open Scrollable Section — Full SEO & AdSense Value) */}
            <section id="syllabus-strategy" className="pt-2 scroll-mt-24" aria-label="Preparation strategy">
              <h2 className="text-lg sm:text-xl font-black text-[#111827] dark:text-[#F8FAFC]">
                Preparation Strategy — {activeExam.shortName}
              </h2>
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {buildPreparationStrategy(activeExam).map((point, i) => (
                  <div key={point.title} className={`${SEO_CARD} p-5`}>
                    <p className="flex items-start gap-2.5 text-[15px] font-bold text-[#111827] dark:text-[#F8FAFC] leading-snug">
                      <span className="shrink-0 w-6 h-6 rounded-full bg-[#EA580C] text-white rp-keep-white text-[12px] font-extrabold flex items-center justify-center">
                        {i + 1}
                      </span>
                      {point.title}
                    </p>
                    <p className="mt-2 text-[14.5px] text-[#475569] dark:text-[#94A3B8] leading-relaxed">{point.body}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Cutoff & Score Checking Action Strip */}
            <section className={`${SEO_CARD} p-5 sm:p-6 border-l-4 border-l-[#EA580C]`} aria-label="Cutoff and score checking">
              <h2 className="text-lg font-black text-[#111827] dark:text-[#F8FAFC]">Cutoff &amp; Score Checking</h2>
              <p className="mt-2 text-[14.5px] text-[#475569] dark:text-[#CBD5E1] leading-relaxed max-w-3xl">
                Cutoffs differ by zone, category and post, and they depend on paper difficulty and the
                number of vacancies — so never treat any single number as the final cutoff. After your
                exam, check your score from the official answer key and compare it with the expected
                cutoff benchmarks to understand where you stand.
              </p>
              <div className="mt-4 flex flex-col sm:flex-row sm:flex-wrap gap-3">
                {CUTOFF_HREFS[activeExam.id] && (
                  <a
                    href={CUTOFF_HREFS[activeExam.id]}
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-xl bg-[#181B22] hover:bg-[#252936] text-white rp-keep-white text-sm font-bold transition-colors"
                  >
                    Expected cutoff benchmarks <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                )}
                <a
                  href={CHECKER_HREFS[activeExam.id] || '/tools/rrb-answer-key-calculator'}
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-xl bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#F8FAFC] text-sm font-semibold hover:border-[#EA580C] hover:text-[#C24E0A] dark:hover:text-[#FB923C] transition-colors"
                >
                  Answer key score checker
                </a>
                <a
                  href="/tools"
                  className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-xl bg-[#F8FAFC] dark:bg-[#1A202C] border border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#F8FAFC] text-sm font-semibold hover:border-[#EA580C] hover:text-[#C24E0A] dark:hover:text-[#FB923C] transition-colors"
                >
                  Free aspirant tools
                </a>
              </div>
            </section>

          </div>
        </div>
      </div>

      <QuickActionBar
        actions={[
          { key: 'mock', onClick: () => onStartMock() },
          { key: 'pyq', href: '/pyq-explorer' },
          { key: 'notes', href: '/notes' },
          { key: 'checker', href: CHECKER_HREFS[activeExam.id] || '/tools/rrb-answer-key-calculator' },
        ]}
      />
    </div>
  );
}
