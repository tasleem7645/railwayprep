import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Filter,
  Flame,
  Globe,
  Layers,
  Minus,
  Play,
  Repeat,
  RotateCcw,
  Search,
  Sparkles,
  Swords,
  Copy,
  Check,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { PYQ_WEIGHTAGE_STATS } from '../data/pyqWeightageStatsData';
import { MathText } from './QuestionContentRenderer';
import { buildCustomTopicQuiz } from '../utils/pyqHelper';
import { buildChallengeUrl } from '../utils/challengeLinkHelper';
import { trackEvent } from '../utils/googleServices';
import { PYQ_COUNT_LABEL } from '../constants';

const SUB_TABS = [
  { id: 'weightage', label: 'Chapter Weightage Matrix', icon: BarChart3 },
  { id: 'trends', label: 'Cycle Trend (2025 vs 2026)', icon: TrendingUp },
  { id: 'repeated', label: 'Top Repeated PYQs & Mini CBT', icon: Repeat },
];

const TIER_STYLES = {
  'MUST DO': 'bg-rose-500/15 text-rose-300 border-rose-500/40',
  'HIGH YIELD': 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  CORE: 'bg-slate-800 text-slate-300 border-slate-700',
};

const REPEAT_TYPE_META = {
  exact: { label: 'Exact Verbatim', short: 'Exact Repeat', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' },
  concept: { label: 'Concept Twin', short: 'Concept Twin', cls: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40' },
  template: { label: 'Pattern Template', short: 'High-Freq Pattern', cls: 'bg-purple-500/15 text-purple-300 border-purple-500/40' },
};

const SUBJECT_ACCENT = {
  Mathematics: 'from-cyan-500 to-teal-400',
  'Reasoning & Intelligence': 'from-purple-500 to-indigo-400',
  'General Awareness & GK': 'from-amber-500 to-orange-400',
  'General Science': 'from-emerald-500 to-teal-400',
  'Basic Science & Engineering': 'from-sky-500 to-blue-400',
};

export default function PyqWeightageAnalyzerPanel({
  onStartCustomQuiz = null,
  onStartMock = null,
  onNavigateRoute = null,
}) {
  const { summary, examProfiles, ntpcGradTrends } = PYQ_WEIGHTAGE_STATS;

  const [activeSubTab, setActiveSubTab] = useState('weightage');

  // Tab 1: Chapter Weightage state
  const [selectedExamKey, setSelectedExamKey] = useState('all');
  const [selectedSubject, setSelectedSubject] = useState('ALL');

  // Tab 2: Cycle Trend state
  const [trendSubject, setTrendSubject] = useState('ALL');
  const [trendDirection, setTrendDirection] = useState('all');

  // Tab 3: Repeated PYQs Bank state (lazy loaded to keep initial bundle ultra slim)
  const [repeatedBank, setRepeatedBank] = useState(null);
  const [loadingBank, setLoadingBank] = useState(false);
  const [repeatTypeFilter, setRepeatTypeFilter] = useState('all');
  const [repeatSubjectFilter, setRepeatSubjectFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [lang, setLang] = useState('hi');
  const [visibleCount, setVisibleCount] = useState(12);
  const [pickedAnswers, setPickedAnswers] = useState({});
  const [quizSize, setQuizSize] = useState(10);
  const [copiedChallengeKey, setCopiedChallengeKey] = useState(null);

  useEffect(() => {
    if (activeSubTab !== 'repeated' || repeatedBank !== null) return undefined;
    let alive = true;
    setLoadingBank(true);
    import('../data/repeatedPyqsBankData.js')
      .then((mod) => {
        if (alive) setRepeatedBank(mod.REPEATED_PYQS_BANK || []);
      })
      .catch(() => {
        if (alive) setRepeatedBank([]);
      })
      .finally(() => {
        if (alive) setLoadingBank(false);
      });
    return () => {
      alive = false;
    };
  }, [activeSubTab, repeatedBank]);

  const activeProfile = useMemo(
    () => examProfiles.find((p) => p.key === selectedExamKey) || examProfiles[0],
    [examProfiles, selectedExamKey]
  );

  // Reset subject filter if selected exam does not have that subject
  useEffect(() => {
    if (selectedSubject === 'ALL') return;
    const exists = activeProfile?.subjects?.some((s) => s.subject === selectedSubject);
    if (!exists) setSelectedSubject('ALL');
  }, [activeProfile, selectedSubject]);

  const filteredWeightageSubjects = useMemo(() => {
    if (!activeProfile) return [];
    if (selectedSubject === 'ALL') return activeProfile.subjects;
    return activeProfile.subjects.filter((s) => s.subject === selectedSubject);
  }, [activeProfile, selectedSubject]);

  const trendSubjectsList = useMemo(() => {
    const uniq = new Set((ntpcGradTrends || []).map((t) => t.subject));
    return ['ALL', ...Array.from(uniq)];
  }, [ntpcGradTrends]);

  const filteredTrends = useMemo(() => {
    return (ntpcGradTrends || []).filter((item) => {
      if (trendSubject !== 'ALL' && item.subject !== trendSubject) return false;
      if (trendDirection !== 'all' && item.trend !== trendDirection) return false;
      return true;
    });
  }, [ntpcGradTrends, trendSubject, trendDirection]);

  const repeatedSubjects = useMemo(() => {
    if (!repeatedBank) return ['ALL'];
    const uniq = new Set(repeatedBank.map((q) => q.subject));
    return ['ALL', ...Array.from(uniq)];
  }, [repeatedBank]);

  const repeatTypeCounts = useMemo(() => {
    const bank = repeatedBank || [];
    return {
      all: bank.length,
      exact: bank.filter((q) => q.repeatType === 'exact').length,
      concept: bank.filter((q) => q.repeatType === 'concept').length,
      template: bank.filter((q) => q.repeatType === 'template').length,
    };
  }, [repeatedBank]);

  const filteredRepeatedQuestions = useMemo(() => {
    if (!repeatedBank) return [];
    const qLower = searchTerm.trim().toLowerCase();
    return repeatedBank
      .map((item, idx) => ({ ...item, _bankIndex: idx }))
      .filter((item) => {
        if (repeatTypeFilter !== 'all' && item.repeatType !== repeatTypeFilter) return false;
        if (repeatSubjectFilter !== 'ALL' && item.subject !== repeatSubjectFilter) return false;
        if (qLower) {
          const hay = `${item.question?.en || ''} ${item.question?.hi || ''} ${item.chapter || ''} ${item.subject || ''} ${(item.examBadges || []).join(' ')}`.toLowerCase();
          if (!hay.includes(qLower)) return false;
        }
        return true;
      });
  }, [repeatedBank, repeatTypeFilter, repeatSubjectFilter, searchTerm]);

  const handleChallengeFriend = (item) => {
    const idx = typeof item._bankIndex === 'number' ? item._bankIndex : 0;
    const url = buildChallengeUrl('repeat', idx);
    const stem = (item.question?.hi || item.question?.en || '').slice(0, 120);
    trackEvent('challenge_share', { quiz_id: 'repeat', q_index: idx, channel: 'repeated_pyq_whatsapp' });
    const msg = `*Railway Repeated PYQ Challenge (${item.repeatCount}x Shifts)*\nCan you solve this ${item.chapter} question in 30 seconds?\n\n"${stem}..."\n\nCheck the answer here:\n${url}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopyChallenge = async (item, qKey) => {
    const idx = typeof item._bankIndex === 'number' ? item._bankIndex : 0;
    const url = buildChallengeUrl('repeat', idx);
    trackEvent('challenge_share', { quiz_id: 'repeat', q_index: idx, channel: 'repeated_pyq_copy' });
    try {
      await navigator.clipboard.writeText(url);
      setCopiedChallengeKey(qKey);
      setTimeout(() => setCopiedChallengeKey(null), 2000);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const displayedRepeated = useMemo(
    () => filteredRepeatedQuestions.slice(0, visibleCount),
    [filteredRepeatedQuestions, visibleCount]
  );

  const handleLaunchRepeatedMiniCbt = () => {
    if (!filteredRepeatedQuestions.length) return;
    const typeLabel =
      repeatTypeFilter === 'all'
        ? 'All Verified Repeats'
        : REPEAT_TYPE_META[repeatTypeFilter]?.label || 'Repeated PYQs';
    const customQuiz = buildCustomTopicQuiz({
      examLabel: 'Top Repeated Railway PYQs',
      subjectLabel: repeatSubjectFilter === 'ALL' ? 'All Subjects' : repeatSubjectFilter,
      chapterLabel: typeLabel,
      topicLabel: `${Math.min(quizSize, filteredRepeatedQuestions.length)} Qs TCS Drill`,
      questions: filteredRepeatedQuestions,
      maxQuestions: quizSize,
    });
    if (customQuiz && onStartCustomQuiz) {
      onStartCustomQuiz(customQuiz);
    } else if (onStartMock) {
      onStartMock();
    }
  };

  return (
    <div className="rp-tool-a space-y-6">
      {/* HERO HEADER + KPI STATS */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950/35 border border-slate-800 p-4 sm:p-7 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-300 text-[11px] font-black uppercase tracking-wider mb-2.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>OFFICIAL PYQ INTELLIGENCE • {summary.totalShifts} SHIFTS ANALYZED</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              RRB Exam Weightage, Trend Radar &amp; Top Repeated PYQs Analyzer
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl">
              Chapter-wise weightage and most repeated questions from {PYQ_COUNT_LABEL} official Railway CBT questions (NTPC Graduate 2025/2026, NTPC UG, Group D, Technician Grade III and ALP).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveSubTab('repeated')}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 text-xs font-black flex items-center gap-1.5 shadow-lg shadow-teal-950/60 cursor-pointer"
            >
              <Repeat className="w-3.5 h-3.5" />
              <span>Practice {summary.repeatedBankCount} Top Repeats</span>
            </button>
            {onNavigateRoute && (
              <button
                type="button"
                onClick={() => onNavigateRoute('pyq-explorer')}
                className="px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                <span>Full PYQ Explorer</span>
              </button>
            )}
          </div>
        </div>

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-slate-800/80">
          <div className="rounded-2xl bg-slate-950/75 border border-slate-800/90 p-3.5">
            <div className="text-[11px] font-bold text-slate-400">Official PYQs Audited</div>
            <div className="text-lg sm:text-xl font-black text-white mt-0.5">
              {PYQ_COUNT_LABEL}
            </div>
            <div className="text-[10px] text-teal-400 font-bold">100% Bilingual Official Keys</div>
          </div>
          <div className="rounded-2xl bg-slate-950/75 border border-slate-800/90 p-3.5">
            <div className="text-[11px] font-bold text-slate-400">Official Shifts Parsed</div>
            <div className="text-lg sm:text-xl font-black text-white mt-0.5">{summary.totalShifts}</div>
            <div className="text-[10px] text-cyan-400 font-bold">{summary.examCount} Railway CBT Cycles</div>
          </div>
          <div className="rounded-2xl bg-slate-950/75 border border-slate-800/90 p-3.5">
            <div className="text-[11px] font-bold text-slate-400">NTPC Shift Compare</div>
            <div className="text-lg sm:text-xl font-black text-white mt-0.5">47 vs 24</div>
            <div className="text-[10px] text-amber-400 font-bold">Jun 2025 vs Mar 2026 Shifts</div>
          </div>
          <div className="rounded-2xl bg-slate-950/75 border border-slate-800/90 p-3.5">
            <div className="text-[11px] font-bold text-slate-400">Curated Top Repeats</div>
            <div className="text-lg sm:text-xl font-black text-white mt-0.5">{summary.repeatedBankCount}</div>
            <div className="text-[10px] text-rose-400 font-bold">Exact • Concept • Pattern</div>
          </div>
        </div>
      </div>

      {/* 3 SUB-TABS NAVIGATION */}
      <div className="flex flex-wrap gap-2">
        {SUB_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black border flex items-center gap-2 transition-all cursor-pointer ${
                active
                  ? 'bg-teal-500 text-slate-950 border-teal-400 shadow-lg shadow-teal-950/60'
                  : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ======================= VIEW 1: CHAPTER WEIGHTAGE MATRIX ======================= */}
      {activeSubTab === 'weightage' && activeProfile && (
        <div className="space-y-5">
          {/* Exam Cycle Pills */}
          <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-black text-slate-300 uppercase tracking-wider">
                <Filter className="w-3.5 h-3.5 text-teal-400" />
                <span>Select Exam Track ({examProfiles.length} Datasets)</span>
              </div>
              <span className="text-[11px] font-bold text-teal-300">
                {activeProfile.key === 'all'
                  ? `${activeProfile.shiftsCount} Shifts • ${PYQ_COUNT_LABEL} Official PYQs`
                  : activeProfile.subtitle}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {examProfiles.map((prof) => {
                const isSel = prof.key === activeProfile.key;
                return (
                  <button
                    key={prof.key}
                    type="button"
                    onClick={() => setSelectedExamKey(prof.key)}
                    className={`px-3 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                      isSel
                        ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/70'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {prof.key === 'all' ? 'All Exams (220 Shifts)' : prof.title.replace('RRB ', '')}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subject Overview Cards (clickable filter) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              type="button"
              onClick={() => setSelectedSubject('ALL')}
              className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                selectedSubject === 'ALL'
                  ? 'bg-teal-500/15 border-teal-400 text-white'
                  : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-black uppercase text-teal-300">
                <span>All Subjects</span>
                <Layers className="w-4 h-4" />
              </div>
              <div className="text-xl font-black text-white mt-1">
                {activeProfile.key === 'all'
                  ? `${PYQ_COUNT_LABEL} Qs`
                  : `${activeProfile.totalQuestions.toLocaleString('en-IN')} Qs`}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {activeProfile.shiftsCount} Official Shifts • 100% Weightage
              </div>
            </button>

            {activeProfile.subjects.map((subj) => {
              const isSel = selectedSubject === subj.subject;
              return (
                <button
                  key={subj.subject}
                  type="button"
                  onClick={() => setSelectedSubject(isSel ? 'ALL' : subj.subject)}
                  className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    isSel
                      ? 'bg-teal-500/15 border-teal-400 text-white shadow-lg shadow-teal-950/40'
                      : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-white truncate">{subj.subject}</span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-[10px] font-black text-cyan-300 shrink-0">
                      {subj.pctOfExam}%
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 mt-1.5">
                    <span className="text-lg font-black text-white">
                      {subj.avgPerShift} Q/shift
                    </span>
                    <span className="text-[11px] text-slate-400">
                      ({subj.totalCount.toLocaleString('en-IN')} total)
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-950 overflow-hidden mt-2.5">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${
                        SUBJECT_ACCENT[subj.subject] || 'from-teal-500 to-emerald-400'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(6, subj.pctOfExam))}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Chapter-Wise Weightage Bars per Subject */}
          <div className="space-y-5">
            {filteredWeightageSubjects.map((subj) => {
              const barGradient = SUBJECT_ACCENT[subj.subject] || 'from-teal-500 to-emerald-400';
              return (
                <div
                  key={subj.subject}
                  className="rounded-3xl bg-slate-900/90 border border-slate-800 overflow-hidden"
                >
                  <div className="px-5 py-4 bg-slate-950/75 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base sm:text-lg font-black text-white">{subj.subject}</h3>
                      <p className="text-xs text-slate-400">
                        {subj.totalCount.toLocaleString('en-IN')} questions audited • Avg{' '}
                        <span className="text-teal-300 font-bold">{subj.avgPerShift} questions/shift</span>{' '}
                        ({subj.pctOfExam}% of paper)
                      </p>
                    </div>
                    {onNavigateRoute && (
                      <button
                        type="button"
                        onClick={() => onNavigateRoute('pyq-explorer')}
                        className="px-3.5 py-1.5 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/40 text-teal-300 text-xs font-extrabold flex items-center gap-1 cursor-pointer"
                      >
                        <span>Practice in PYQ Explorer</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="divide-y divide-slate-800/70">
                    {subj.chapters.map((ch, idx) => (
                      <div key={ch.chapter} className="p-4 sm:px-5 hover:bg-slate-800/30 transition-colors">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <span className="w-6 h-6 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-black text-slate-400 flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <span className="text-sm font-black text-white">{ch.chapter}</span>
                            <span
                              className={`px-2 py-0.5 rounded-md border text-[10px] font-black uppercase ${
                                TIER_STYLES[ch.tier] || TIER_STYLES.CORE
                              }`}
                            >
                              {ch.tier === 'MUST DO' && 'Must Do: '}
                              {ch.tier}
                            </span>
                          </div>

                          <div className="flex items-center gap-3 text-xs font-bold shrink-0">
                            <span className="text-slate-400">
                              {ch.count.toLocaleString('en-IN')} Qs
                            </span>
                            <span className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-teal-300 font-black">
                              {ch.avgPerShift} Q/shift
                            </span>
                            <span className="w-14 text-right text-cyan-300 font-black">
                              {ch.pctInSubject}%
                            </span>
                          </div>
                        </div>

                        {/* Weightage Bar */}
                        <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden mt-2.5">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${barGradient}`}
                            style={{ width: `${Math.min(100, Math.max(2, ch.pctInSubject))}%` }}
                          />
                        </div>

                        {/* Top Key Sub-Topics */}
                        {Array.isArray(ch.topTopics) && ch.topTopics.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 mt-2">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Key Sub-Topics:</span>
                            {ch.topTopics.map((tp) => (
                              <span
                                key={tp}
                                className="px-2 py-0.5 rounded-md bg-slate-950/90 border border-slate-800 text-[10px] font-semibold text-slate-300"
                              >
                                {tp}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ======================= VIEW 2: CYCLE TREND RADAR ======================= */}
      {activeSubTab === 'trends' && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                  <Flame className="w-5 h-5 text-amber-400" />
                  <span>NTPC Graduate Pattern Shift: Jun 2025 vs Mar 2026</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Comparison of average questions asked per shift between CEN 05/2024 (47 shifts, Jun 2025) and latest CEN 06/2025 (24 shifts, Mar 2026).
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { k: 'all', label: 'All Shifts' },
                  { k: 'rising', label: '↑ Rising Weightage' },
                  { k: 'cooling', label: '↓ Cooling Down' },
                  { k: 'stable', label: '→ Steady' },
                ].map((d) => (
                  <button
                    key={d.k}
                    type="button"
                    onClick={() => setTrendDirection(d.k)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                      trendDirection === d.k
                        ? 'bg-teal-500 text-slate-950 border-teal-400'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {trendSubjectsList.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setTrendSubject(s)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    trendSubject === s
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {s === 'ALL' ? 'All Subjects' : s}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredTrends.map((tr) => {
                const isUp = tr.trend === 'rising';
                const isDown = tr.trend === 'cooling';
                const badgeCls = isUp
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                  : isDown
                  ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                  : 'bg-slate-800 text-slate-300 border-slate-700';

                return (
                  <div
                    key={`${tr.subject}-${tr.chapter}`}
                    className="rounded-2xl bg-slate-950/85 border border-slate-800 p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 min-w-0"
                  >
                    <div className="min-w-0">
                      <div className="text-[10px] font-black uppercase text-slate-400 truncate">
                        {tr.subject}
                      </div>
                      <div className="text-sm font-black text-white truncate mt-0.5">{tr.chapter}</div>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-1.5">
                        <span>Jun 2025: <strong className="text-slate-200">{tr.prevAvg}</strong>/sh</span>
                        <span>→</span>
                        <span>Mar 2026: <strong className="text-teal-300">{tr.currAvg}</strong>/sh</span>
                      </div>
                    </div>

                    <div className={`px-3 py-2 rounded-xl border text-xs font-black flex items-center gap-1 shrink-0 ${badgeCls}`}>
                      {isUp && <ArrowUpRight className="w-4 h-4" />}
                      {isDown && <ArrowDownRight className="w-4 h-4" />}
                      {!isUp && !isDown && <Minus className="w-3.5 h-3.5" />}
                      <span>
                        {tr.delta > 0 ? `+${tr.delta.toFixed(2)}` : tr.delta.toFixed(2)} Q/sh
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ======================= VIEW 3: TOP REPEATED PYQs & MINI CBT ======================= */}
      {activeSubTab === 'repeated' && (
        <div className="space-y-5">
          {/* Live CBT Drill Launcher Banner */}
          <div className="rounded-3xl bg-gradient-to-r from-indigo-950/70 via-slate-900 to-teal-950/60 border border-teal-500/35 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="text-[11px] font-black uppercase text-teal-300 tracking-wider mb-1">
                1-CLICK TCS iON PRACTICE DRILL
              </div>
              <h3 className="text-base sm:text-lg font-black text-white">
                Attempt Top Repeated Railway PYQs as a Timed Live Mini CBT
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                {filteredRepeatedQuestions.length} verified bilingual questions currently match your filter (Exact Repeats + Concept Twins + High-Freq Templates).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {[10, 15, 25].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setQuizSize(cnt)}
                  className={`px-3 py-2 rounded-xl text-xs font-black border cursor-pointer ${
                    quizSize === cnt
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {cnt} Qs
                </button>
              ))}
              <button
                type="button"
                disabled={loadingBank || !filteredRepeatedQuestions.length}
                onClick={handleLaunchRepeatedMiniCbt}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-black flex items-center gap-1.5 shadow-lg shadow-teal-950/60 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-slate-950" />
                <span>Start {Math.min(quizSize, filteredRepeatedQuestions.length || quizSize)} Q Mini CBT</span>
              </button>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3 justify-between">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'all', label: `All Repeats (${repeatTypeCounts.all})` },
                  { id: 'exact', label: `Exact Repeats (${repeatTypeCounts.exact})` },
                  { id: 'concept', label: `Concept Twins (${repeatTypeCounts.concept})` },
                  { id: 'template', label: `Pattern Templates (${repeatTypeCounts.template})` },
                ].map((rt) => (
                  <button
                    key={rt.id}
                    type="button"
                    onClick={() => {
                      setRepeatTypeFilter(rt.id);
                      setVisibleCount(12);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                      repeatTypeFilter === rt.id
                        ? 'bg-teal-500 text-slate-950 border-teal-400'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {rt.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setLang((l) => (l === 'hi' ? 'en' : 'hi'))}
                className="px-3.5 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-extrabold text-slate-200 inline-flex items-center gap-1.5 self-start cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-teal-400" />
                <span>Language: {lang === 'hi' ? 'Hindi (HI)' : 'English (EN)'}</span>
              </button>
            </div>

            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setVisibleCount(12);
                  }}
                  placeholder="Search question, chapter, theorem, or exam (e.g., Article, trigonometry, NTPC)..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-teal-400"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {repeatedSubjects.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setRepeatSubjectFilter(s);
                      setVisibleCount(12);
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border cursor-pointer ${
                      repeatSubjectFilter === s
                        ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    {s === 'ALL' ? 'All Subjects' : s.replace(' & GK', '').replace(' & Intelligence', '')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Questions List */}
          {loadingBank ? (
            <div className="rounded-3xl bg-slate-900/80 border border-slate-800 py-16 text-center text-sm text-slate-300 font-bold">
              Loading 120 Verified Top Repeated PYQs...
            </div>
          ) : displayedRepeated.length === 0 ? (
            <div className="rounded-3xl bg-slate-900/80 border border-slate-800 py-12 text-center space-y-2">
              <div className="text-sm font-bold text-slate-300">No repeated PYQs matched your filter.</div>
              <button
                type="button"
                onClick={() => {
                  setRepeatTypeFilter('all');
                  setRepeatSubjectFilter('ALL');
                  setSearchTerm('');
                }}
                className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-extrabold text-teal-300 inline-flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {displayedRepeated.map((item, idx) => {
                const qKey = `${idx}-${item.repeatType}-${item.id}`;
                const pickedIdx = pickedAnswers[qKey];
                const isAnswered = pickedIdx !== undefined;
                const correctIdx = lang === 'hi' && typeof item.correctIndexHi === 'number'
                  ? item.correctIndexHi
                  : item.correctIndex;
                const qText = (lang === 'hi' ? item.question?.hi : item.question?.en) || item.question?.en;
                const opts = (lang === 'hi' ? item.options?.hi : item.options?.en) || item.options?.en || [];
                const solText = (lang === 'hi' ? item.solution?.hi : item.solution?.en) || item.solution?.en;
                const meta = REPEAT_TYPE_META[item.repeatType] || REPEAT_TYPE_META.concept;

                return (
                  <div
                    key={qKey}
                    className="rounded-2xl sm:rounded-3xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 space-y-3.5"
                  >
                    {/* Metadata Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-[10px] font-black text-slate-400">
                          #{idx + 1}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-lg border text-[10px] font-black ${meta.cls}`}>
                          Repeated: {meta.short} ({item.repeatCount} shifts)
                        </span>
                        <span className="px-2.5 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-[10px] font-bold text-teal-300">
                          {item.chapter}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        {(item.examBadges || []).map((ex) => (
                          <span
                            key={ex}
                            className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-bold"
                          >
                            {ex}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Question Text */}
                    <div className="text-sm sm:text-base font-bold text-white leading-relaxed whitespace-pre-line">
                      <MathText text={qText} />
                    </div>

                    {/* Interactive Options */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
                      {opts.map((optText, oIdx) => {
                        const isCorrect = oIdx === correctIdx;
                        const isPicked = pickedIdx === oIdx;
                        let optCls =
                          'bg-slate-950 border-slate-800 text-slate-200 hover:border-teal-400/70';
                        if (isAnswered) {
                          if (isCorrect) {
                            optCls = 'bg-emerald-500/15 border-emerald-500 text-emerald-300 font-bold';
                          } else if (isPicked) {
                            optCls = 'bg-rose-500/15 border-rose-500 text-rose-300';
                          }
                        }

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() =>
                              setPickedAnswers((prev) => ({
                                ...prev,
                                [qKey]: oIdx,
                              }))
                            }
                            className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${optCls}`}
                          >
                            <span className="min-w-0">
                              <strong className="mr-1.5">{String.fromCharCode(65 + oIdx)}.</strong>
                              <MathText text={optText} />
                            </span>
                            {isAnswered && isCorrect && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            )}
                            {isAnswered && isPicked && !isCorrect && (
                              <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && solText && (
                      <div className="p-3 rounded-xl bg-slate-950 border border-teal-500/30 text-xs text-teal-200 leading-relaxed">
                        <strong className="text-teal-300 mr-1">Verified Solution:</strong>
                        <MathText text={solText} />
                      </div>
                    )}

                    {/* Viral Challenge Friend Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/70 text-[11px]">
                      <span className="text-slate-400 font-semibold">
                        Challenge a friend with this {item.repeatCount}x repeated PYQ:
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleChallengeFriend(item)}
                          className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-black inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Swords className="w-3.5 h-3.5" />
                          <span>Challenge Friend on WhatsApp</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyChallenge(item, qKey)}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedChallengeKey === qKey ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedChallengeKey === qKey ? 'Copied!' : 'Link'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {visibleCount < filteredRepeatedQuestions.length && (
                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((v) => v + 15)}
                    className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-teal-500/40 text-teal-300 text-xs font-black cursor-pointer"
                  >
                    Load More Repeated PYQs ({filteredRepeatedQuestions.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
