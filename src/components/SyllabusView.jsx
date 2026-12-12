import React, { useState, useEffect } from 'react';
import { RAILWAY_SYLLABUS } from '../data/railwaySyllabusData';
import {
  KeyFactChips, QuickActionBar, StageCard, StageJourney, SyllabusSubjectCard,
  buildPreparationStrategy, stageKeyFacts,
} from './ExamVisuals';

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
import {
  CheckCircle2, Sparkles, Play, BookOpen, Layers,
  Eye, Activity, ArrowRight, Calendar, Wrench,
  GraduationCap, Scale, Stethoscope, BrainCircuit
} from 'lucide-react';

export default function SyllabusView({ onStartMock, onOpenPassPro, activeExamId = null }) {
  const [selectedExamId, setSelectedExamId] = useState(() => activeExamId || RAILWAY_SYLLABUS[0].id);

  useEffect(() => {
    if (activeExamId) {
      setSelectedExamId(activeExamId);
    }
  }, [activeExamId]);

  const activeExam = RAILWAY_SYLLABUS.find(e => e.id === selectedExamId) || RAILWAY_SYLLABUS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 min-w-0">
      
      {/* Top Title Banner */}
      <div className="pb-6 border-b border-[#E3EAF2]">
        <div className="flex flex-wrap items-center gap-2 mb-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7F9FB] text-[#1D6FB8] border border-[#E3EAF2] text-xs font-bold uppercase">
            <span className="w-2 h-2 rounded-full bg-[#1E7A46]"></span>
            <span>Official Railway Board CEN Notifications 2024-2026</span>
          </div>
          <span className="text-xs bg-[#F7F9FB] text-[#5B6B7C] border border-[#E3EAF2] px-2.5 py-1 rounded-full font-semibold">
            CEN 01/2026 (ALP) • CEN 02/2026 (Tech) • CEN 04/2026 (JE) • CEN 06/2026 (NTPC Grad) • CEN 07/2026 (NTPC UG) • CEN 08/2026 (Station Master) • CEN 09/2025 (Group D)
          </span>
        </div>

        <h2 className="font-display text-[26px] sm:text-[36px] leading-tight font-extrabold text-[#102A43] tracking-tight">
          Railway Recruitment: Vacancies, Selection Pipeline &amp; Official Syllabus
        </h2>
        <p className="text-[13.5px] sm:text-[15px] text-[#5B6B7C] mt-1.5 max-w-3xl leading-relaxed">
          Complete verified roadmap for RRB Technician (6,557 posts CEN 02/2026), RRB Station Master (1,215/1,265 posts CEN 08/2026), RRB ALP (11,127 posts CEN 01/2026), RRB JE (3,993 posts CEN 04/2026), NTPC Graduate (3,548 posts CEN 06/2026), NTPC UG (1,688 posts CEN 07/2026), Group D (22,195 posts CEN 09/2025), and RPF.
        </p>
      </div>

      {/* Exam Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto py-6 no-scrollbar">
        {RAILWAY_SYLLABUS.map((exam) => {
          const isSelected = exam.id === selectedExamId;
          return (
            <button
              key={exam.id}
              onClick={() => setSelectedExamId(exam.id)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold shrink-0 transition-all cursor-pointer flex items-center gap-2 border ${
                isSelected
                  ? 'bg-[#102A43] text-white border-[#102A43] font-black'
                  : 'bg-[var(--rp-surface)] border-[#E3EAF2] text-[#102A43] hover:bg-[#F7F9FB] hover:text-[#102A43]'
              }`}
            >
              <span>{exam.shortName}</span>
              {exam.tag && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-[#F7F9FB] text-[#1D6FB8]'
                }`}>
                  {exam.tag}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Exam Summary Card (Vacancies & Official Specs) */}
      <div className="mb-8 p-6 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.04)] space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E3EAF2]">
          <div>
            <div className="text-xs text-[#5B6B7C] font-bold uppercase tracking-wider">{activeExam.notificationNo}</div>
            <h3 className="text-xl sm:text-2xl font-black text-[#102A43] mt-1">{activeExam.name}</h3>
            <KeyFactChips
              className="mt-3"
              facts={[
                ...stageKeyFacts((activeExam.stages || [])[0] || {}),
                ...((activeExam.pipeline || []).length
                  ? [{ label: `${activeExam.pipeline.length} selection stages` }]
                  : []),
              ]}
            />
            {activeExam.payScale && (
              <div className="text-xs text-[#5B6B7C] mt-1 font-medium">
                Pay Scale: <span className="text-[#102A43] font-bold">{activeExam.payScale}</span> • Age Limit: <span className="text-[#102A43] font-bold">{activeExam.ageLimit}</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2 rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2]">
              <div className="text-[10px] uppercase font-bold text-[#5B6B7C]">Total Vacancies</div>
              <div className="text-sm sm:text-base font-black text-[#102A43]">{activeExam.totalVacancies}</div>
            </div>
            <div className="px-4 py-2 rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2] text-[#C24E0A]">
              <div className="text-[10px] uppercase font-bold text-[#5B6B7C]">Marking Scheme</div>
              <div className="text-sm sm:text-base font-black text-[#C24E0A]">-1/3rd Negative</div>
            </div>
          </div>
        </div>

        {/* 2026 Key Highlights Grid (Dates, Merit Formula, Eligibility) */}
        {activeExam.dates && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2]">
              <div className="text-[10px] text-[#5B6B7C] uppercase font-semibold flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#1D6FB8]" /> Apply Opening
              </div>
              <div className="font-bold text-[#102A43] mt-0.5">{activeExam.dates.applyStart}</div>
            </div>
            <div className="p-3 rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2]">
              <div className="text-[10px] text-[#5B6B7C] uppercase font-semibold flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#B42318]" /> Apply Closing
              </div>
              <div className="font-bold text-[#B42318] mt-0.5">{activeExam.dates.applyEnd}</div>
            </div>
            <div className="p-3 rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2]">
              <div className="text-[10px] text-[#5B6B7C] uppercase font-semibold flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#C24E0A]" /> Modify Form
              </div>
              <div className="font-bold text-[#C24E0A] mt-0.5">{activeExam.dates.editWindow}</div>
            </div>
            <div className="p-3 rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2]">
              <div className="text-[10px] text-[#5B6B7C] uppercase font-semibold flex items-center gap-1">
                <Scale className="w-3 h-3 text-[#1D6FB8]" /> Merit Ratio
              </div>
              <div className="font-bold text-[#102A43] mt-0.5">{activeExam.meritRatio || activeExam.meritFormula || 'As per CEN Rules'}</div>
            </div>
          </div>
        )}

        {/* Eligibility & Merit Formula */}
        {activeExam.qualification && (
          <div className="p-3.5 rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2] flex items-start gap-3 text-xs">
            <GraduationCap className="w-4 h-4 text-[#1D6FB8] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#102A43]">Prescribed Qualification: </span>
              <span className="text-[#102A43]">{activeExam.qualification}</span>
            </div>
          </div>
        )}

        {/* Medical standard summary banner */}
        <div className="p-3.5 rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2] flex items-start gap-3 text-xs">
          <Eye className="w-4 h-4 text-[#1D6FB8] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-[#102A43]">Medical Fitness Standard: </span>
            <span className="text-[#102A43]">{activeExam.medicalStandard}</span>
          </div>
        </div>
      </div>

      {/* Step-by-Step Selection Pipeline Stepper (CBT1 -> CBT2 -> Psycho/Typing -> DV -> Medical -> Final) */}
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-4 h-4 text-[#1D6FB8]" />
          <h3 className="text-lg font-black text-[#102A43]">Official Selection Pipeline &amp; Stages</h3>
          <span className="text-xs text-[#5B6B7C] font-medium">(Stage-by-stage qualifying criteria)</span>
        </div>
        <div className="rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.04)] px-4 sm:px-6 py-5">
          <StageJourney steps={activeExam.pipeline} />
        </div>
      </div>

      {/* Main Syllabus Workspace: Split into Exam Stages & Topic Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Stages & Tables (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="pb-3 border-b border-[#E3EAF2]">
            <h3 className="text-lg font-black text-[#102A43] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#1D6FB8]" />
              <span>Exam Pattern &amp; Subject Weightage</span>
            </h3>
          </div>

          {activeExam.stages.map((stage, sIdx) => (
            <StageCard key={stage.stageName} stage={stage} index={sIdx} />
          ))}

          {/* Trade Mapping for CBT-2 Part-B if available */}
          {activeExam.tradeMapping && (
            <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.04)]">
              <div className="flex items-center gap-2 pb-3 border-b border-[#E3EAF2]">
                <Wrench className="w-4 h-4 text-[#1D6FB8]" />
                <h4 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
                  CBT-2 Part-B: Trade / Subject Mapping by Engineering Discipline
                </h4>
              </div>
              <p className="text-xs text-[#5B6B7C] mt-2 mb-3">
                Diploma & Degree candidates must choose one trade from the relevant grouping below. ITI candidates appear in their own trade. Mandatory 35% pass required.
              </p>
              <div className="overflow-x-auto max-w-full">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E3EAF2] text-[#5B6B7C]">
                      <th className="pb-2 font-bold uppercase">Discipline</th>
                      <th className="pb-2 font-bold uppercase">Eligible Trades for Part-B Test</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3EAF2]">
                    {activeExam.tradeMapping.map((tm, idx) => (
                      <tr key={idx} className="hover:bg-[#F7F9FB]">
                        <td className="py-2.5 font-bold text-[#102A43] align-top">{tm.discipline}</td>
                        <td className="py-2.5 text-[#102A43]">{tm.trades}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Detailed Medical Fitness Breakdown if available */}
          {activeExam.medicalBreakdown && (
            <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.04)]">
              <div className="flex items-center gap-2 pb-3 border-b border-[#E3EAF2]">
                <Stethoscope className="w-4 h-4 text-[#1D6FB8]" />
                <h4 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
                  Official Medical Fitness Standards & Vision Parameters
                </h4>
              </div>
              <div className="space-y-3 mt-3 text-xs">
                {activeExam.medicalBreakdown.map((mb, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2] flex flex-col sm:flex-row sm:items-start gap-2">
                    <span className="font-bold text-[#102A43] sm:w-48 shrink-0">{mb.param}:</span>
                    <span className="text-[#102A43]">{mb.detail}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CBAT (Computer Based Aptitude Test / Psycho) Criteria if available */}
          {activeExam.cbatDetails && (
            <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.04)]">
              <div className="flex items-center justify-between pb-3 border-b border-[#E3EAF2]">
                <div className="flex items-center gap-2">
                  <BrainCircuit className="w-4 h-4 text-[#1D6FB8]" />
                  <h4 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
                    Computer Based Aptitude Test (CBAT / Psycho) — 5 Battery Tests
                  </h4>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F7F9FB] text-[#1D6FB8] font-bold border border-[#E3EAF2]">
                  {activeExam.cbatDetails.ratio}
                </span>
              </div>

              <div className="space-y-3 mt-4 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2] space-y-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#1E7A46] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#102A43]">Qualifying Cut-off: </span>
                      <span className="text-[#102A43]">{activeExam.cbatDetails.qualifyingCriteria}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Scale className="w-4 h-4 text-[#1D6FB8] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#102A43]">Merit Contribution: </span>
                      <span className="text-[#102A43]">{activeExam.cbatDetails.meritContribution}</span>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Eye className="w-4 h-4 text-[#1D6FB8] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#102A43]">Mandatory Vision Document: </span>
                      <span className="text-[#102A43]">{activeExam.cbatDetails.visionDocRequired}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                  {activeExam.cbatDetails.batteries.map((b, idx) => (
                    <div key={idx} className="p-3.5 rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2] flex flex-col justify-between">
                      <div className="font-bold text-[#102A43] text-xs mb-1">{b.name}</div>
                      <p className="text-[#5B6B7C] text-[11px] leading-relaxed">{b.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PET (Physical Efficiency Test) Criteria if available */}
          {activeExam.petDetails && (
            <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.04)]">
              <div className="flex items-center justify-between pb-3 border-b border-[#E3EAF2]">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#1D6FB8]" />
                  <h4 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
                    Physical Efficiency Test (PET) — Stage 2 Qualifying
                  </h4>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F7F9FB] text-[#1D6FB8] font-bold border border-[#E3EAF2]">
                  3x Shortlisted Candidates
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-xs">
                {/* Male */}
                <div className="p-4 rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2]">
                  <div className="font-bold text-[#102A43] mb-1.5 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#102A43]"></span>
                    <span>Male Candidates</span>
                  </div>
                  <p className="text-[#102A43] leading-relaxed">{activeExam.petDetails.male}</p>
                </div>

                {/* Female */}
                <div className="p-4 rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2]">
                  <div className="font-bold text-[#102A43] mb-1.5 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--rp-link)]"></span>
                    <span>Female & Transgender Candidates</span>
                  </div>
                  <p className="text-[#102A43] leading-relaxed">{activeExam.petDetails.female}</p>
                </div>
              </div>

              {/* PET Exemptions & CCAA 1/3 Weightage */}
              <div className="mt-4 p-3.5 rounded-2xl bg-[#F7F9FB] border border-[#E3EAF2] space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1E7A46] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-[#102A43]">PET Exemptions: </span>
                    <span className="text-[#102A43]">{activeExam.petDetails.exemptions}</span>
                  </div>
                </div>
                {activeExam.petDetails.ccaaBenefit && (
                  <div className="flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-[#C24E0A] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#102A43]">Railway Act Apprentices (CCAA) 1/3rd Weightage: </span>
                      <span className="text-[#102A43]">{activeExam.petDetails.ccaaBenefit}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Posts List & Parameters Table if available */}
          {activeExam.postsList && (
            <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.04)]">
              <div className="flex items-center gap-2 pb-3 border-b border-[#E3EAF2]">
                <BookOpen className="w-4 h-4 text-[#1D6FB8]" />
                <h4 className="text-sm font-bold text-[#102A43] uppercase tracking-wider">
                  {activeExam.shortName} Post Parameters & Classification (Annexure-A)
                </h4>
              </div>
              <p className="text-xs text-[#5B6B7C] mt-2 mb-3">
                {activeExam.qualification}
              </p>
              <div className="overflow-x-auto max-w-full">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E3EAF2] text-[#5B6B7C]">
                      <th className="pb-2 font-bold uppercase">Post / Designation</th>
                      <th className="pb-2 font-bold uppercase">Department</th>
                      {activeExam.postsList[0]?.level && <th className="pb-2 font-bold uppercase">Pay Level</th>}
                      {activeExam.postsList[0]?.vacancies && <th className="pb-2 font-bold uppercase text-center">Vacancies</th>}
                      <th className="pb-2 font-bold uppercase text-right">Medical Std.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3EAF2]">
                    {activeExam.postsList.map((p, idx) => (
                      <tr key={idx} className="hover:bg-[#F7F9FB]">
                        <td className="py-2.5 font-bold text-[#102A43]">{p.post}</td>
                        <td className="py-2.5 text-[#5B6B7C]">{p.dept}</td>
                        {p.level && <td className="py-2.5 text-[#102A43] font-semibold">{p.level}</td>}
                        {p.vacancies && <td className="py-2.5 text-center font-bold text-[#102A43]">{p.vacancies}</td>}
                        <td className="py-2.5 text-right font-black text-[#102A43]">{p.medStd}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Quick Action to start mock test */}
          <div className="p-5 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.04)] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h5 className="text-sm font-bold text-[#102A43]">Ready to test your preparation on this pattern?</h5>
              <p className="text-xs text-[#5B6B7C]">Attempt live CBT mock test matching this exact official syllabus.</p>
            </div>
            <button
              onClick={() => onStartMock()}
              className="px-5 py-2.5 rounded-2xl bg-[#C24E0A] hover:bg-[#B34A08] text-white font-extrabold text-xs flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Attempt Mock Test Now</span>
            </button>
          </div>
        </div>

        {/* Right Column: Topic Checklists (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.04)] sticky top-24">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#E3EAF2]">
              <h4 className="text-sm font-bold text-[#102A43] uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#1D6FB8]" />
                <span>Subject-wise Syllabus Topics</span>
              </h4>
              <span className="text-[11px] text-[#5B6B7C] font-bold">100% CBSE / DGT Match</span>
            </div>

            <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
              {activeExam.subjectBreakdown.map((sb, sbIdx) => (
                <SyllabusSubjectCard
                  key={sb.subject}
                  subject={sb}
                  index={sbIdx}
                  defaultOpen={sbIdx === 0}
                />
              ))}
            </div>

            <button
              onClick={onOpenPassPro}
              className="mt-6 w-full py-3 rounded-2xl bg-[#C24E0A] hover:bg-[#B34A08] text-white font-extrabold text-xs text-center cursor-pointer"
            >
              Get Full Chapterwise PDF Notes (Pass Pro)
            </button>
          </div>
        </div>

      </div>

      {/* Preparation strategy derived from this exam's pattern/syllabus data */}
      <section className="mt-10" aria-label="Preparation strategy">
        <h3 className="text-lg font-black text-[#102A43]">Preparation Strategy — {activeExam.shortName}</h3>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {buildPreparationStrategy(activeExam).map((point, i) => (
            <div key={point.title} className="rounded-2xl border border-[#E3EAF2] bg-white shadow-[0_2px_10px_rgba(16,42,67,0.04)] p-5">
              <p className="flex items-start gap-2.5 text-[15px] font-bold text-[#102A43] leading-snug">
                <span className="shrink-0 w-6 h-6 rounded-full bg-[#C24E0A] text-white text-[12px] font-extrabold flex items-center justify-center">{i + 1}</span>
                {point.title}
              </p>
              <p className="mt-2 text-[14.5px] text-[#3D4A57] leading-relaxed">{point.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cutoff & score checking — honest note, existing pages only */}
      <section className="mt-6 rounded-2xl border border-[#E3EAF2] bg-white shadow-[0_2px_10px_rgba(16,42,67,0.04)] p-5 sm:p-6" aria-label="Cutoff and score checking">
        <h3 className="text-lg font-black text-[#102A43]">Cutoff &amp; Score Checking</h3>
        <p className="mt-2 text-[14.5px] text-[#3D4A57] leading-relaxed max-w-3xl">
          Cutoffs differ by zone, category and post, and they depend on paper difficulty and the
          number of vacancies — so never treat any single number as the final cutoff. After your
          exam, check your score from the official answer key and compare it with the expected
          cutoff benchmarks to understand where you stand.
        </p>
        <div className="mt-4 flex flex-col sm:flex-row sm:flex-wrap gap-3">
          {CUTOFF_HREFS[activeExam.id] && (
            <a href={CUTOFF_HREFS[activeExam.id]} className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-[10px] bg-[#102A43] text-white text-sm font-bold hover:bg-[#1B3A5C] transition-colors">
              Expected cutoff benchmarks <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          )}
          <a href={CHECKER_HREFS[activeExam.id] || '/tools/rrb-answer-key-calculator'} className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-[10px] bg-white border border-[#E3EAF2] text-[#102A43] text-sm font-semibold hover:border-[#C24E0A]/60 hover:text-[#C24E0A] transition-colors">
            Answer key score checker
          </a>
          <a href="/tools" className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-[10px] bg-white border border-[#E3EAF2] text-[#102A43] text-sm font-semibold hover:border-[#C24E0A]/60 hover:text-[#C24E0A] transition-colors">
            Free aspirant tools
          </a>
        </div>
      </section>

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
