import React, { useState, useMemo, useRef } from 'react';
import {
  ArrowLeft, Sparkles, BookOpen, Table2, Zap, CheckCircle2, Printer,
  Layers, Globe, AlertTriangle, Play, ChevronDown, ChevronUp, Compass,
  Filter, Target, Download, ArrowUpRight, Bookmark, Grid, Search, ChevronRight
} from 'lucide-react';
import { MathText } from '../QuestionContentRenderer';
import { useReaderEnhancements, FontSizeControl, ResumeReadingBanner, useTopicNav, TopicNavBar, TopicPrevNext } from '../ReaderEnhancements';
import ChapterNextSteps from '../ChapterNextSteps';
import { useChapterPyq, ChapterPyqProgressBar, ChapterPyqBookmarkButton } from '../ChapterPyqProgress';
import { setImportantPoint, isImportantPoint, cleanSnippet } from '../../utils/importantPoints';
import { notifyStudyStateChanged } from '../../utils/studySyncEvents';
import { buildCustomTopicQuiz } from '../../utils/pyqHelper';
import {
  triggerReasoningSavePdfDialog,
  downloadOfflineReasoningBooklet,
} from '../../utils/reasoningPdfGenerator';
import { ReasoningRichText } from './ReasoningRichText';
import ReasoningFlowchart from './ReasoningFlowchart';
import ReasoningInteractiveLabs from './ReasoningInteractiveLabs';
import ReasoningMultiMethodBox from './ReasoningMultiMethodBox';

const STORAGE_KEY_REVISED = 'railwayprep_reasoning_revised_v1';

function loadRevisedMap() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY_REVISED) || '{}');
  } catch {
    return {};
  }
}

/**
 * Flagship Light + Cool Midnight Navy Dark Mode Interactive Reader
 * for RailwayPrep PRO Reasoning Mastery Notes (ALP / NTPC / Group D / JE / Tech).
 */
export default function ReasoningProReader({
  chapterData,
  allChapters = [],
  onSelectChapter = null,
  onOpenQuickRevision = null,
  onBack,
  onStartChapterQuiz,
  nextChapterTitle = '',
  onNextChapter = null,
  relatedTitle = '',
  onRelated = null,
}) {
  const [lang, setLang] = useState('hi'); // 'hi' | 'en'
  const [studentMode, setStudentMode] = useState('all'); // 'all' | 'basic' | 'topper' | 'traps'
  const [activeSubTab, setActiveSubTab] = useState('all'); // 'all' | 'concepts' | 'labs' | 'pyqs' | 'tables'
  const [levelFilter, setLevelFilter] = useState('all');
  const [selectedTypeId, setSelectedTypeId] = useState('all');
  const [highlightedId, setHighlightedId] = useState(null);
  const [openSolutions, setOpenSolutions] = useState({});
  const [flippedCards, setFlippedCards] = useState({});
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [pdfLangChoice, setPdfLangChoice] = useState('hi');
  const [showChapterDrawer, setShowChapterDrawer] = useState(false);
  const [drawerQuery, setDrawerQuery] = useState('');
  const [revisedMap, setRevisedMap] = useState(loadRevisedMap);

  const [pinnedSections, setPinnedSections] = useState(() => {
    const init = {};
    (chapterData.sections || []).forEach((sec) => {
      init[sec.id] = isImportantPoint('reasoning', chapterData.id, sec.id);
    });
    return init;
  });

  const isHi = lang !== 'en';
  const pick = (v) => (typeof v === 'object' && v !== null ? v[lang] || v.hi || v.en || '' : String(v || ''));

  const containerRef = useRef(null);
  const reader = useReaderEnhancements({
    rootRef: containerRef,
    progressKey: `reasoning:${chapterData.id}`,
    hub: 'reasoning',
    chapterId: chapterData.id,
    title: pick(chapterData.title),
    lang,
  });

  const topicNav = useTopicNav(
    (chapterData.sections || []).map((sec) => ({
      id: sec.id,
      label: sec.shortLabel || `${sec.number ? `${sec.number} ` : ''}${pick(sec.title)}`,
    }))
  );

  const chapterPyq = useChapterPyq('reasoning', chapterData.id, chapterData.pyqBank || [], {
    subject: 'Reasoning',
    chapter: chapterData.title?.en || chapterData.id,
  });
  const pyqAnswers = chapterPyq.answers;
  const pyqStats = chapterPyq.stats;
  const pyqMap = useMemo(
    () => new Map((chapterData.pyqBank || []).map((q) => [q.id, q])),
    [chapterData.pyqBank]
  );

  const isRevised = Boolean(revisedMap[chapterData.id]);
  const toggleRevised = () => {
    const next = { ...revisedMap, [chapterData.id]: !isRevised };
    setRevisedMap(next);
    try {
      localStorage.setItem(STORAGE_KEY_REVISED, JSON.stringify(next));
    } catch {}
  };

  const toggleSectionPin = (sec) => {
    const nowPinned = !pinnedSections[sec.id];
    setPinnedSections((prev) => ({ ...prev, [sec.id]: nowPinned }));
    setImportantPoint(
      {
        hub: 'reasoning',
        chapterId: chapterData.id,
        chapterTitle: pick(chapterData.title),
        sectionId: sec.id,
        sectionTitle: pick(sec.title),
        blockId: sec.id,
        title: pick(sec.title),
        snippet: cleanSnippet(pick(sec.summaryTag) || pick(sec.boardCards?.[0]?.points?.[0]) || ''),
        lang,
      },
      nowPinned
    );
    notifyStudyStateChanged();
  };

  const jumpToElement = (elId, { switchTab, pyqType } = {}) => {
    if (switchTab) setActiveSubTab(switchTab);
    if (pyqType) setSelectedTypeId(pyqType);
    setHighlightedId(elId);
    setTimeout(() => {
      const target = document.getElementById(elId);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 90);
    setTimeout(() => setHighlightedId(null), 2200);
  };

  const handleLaunchChapterQuiz = () => {
    if (!onStartChapterQuiz || !chapterData.pyqBank?.length) return;
    const formatted = chapterData.pyqBank.map((pq, idx) => ({
      id: idx + 1,
      shiftQuestionNo: idx + 1,
      section: 'General Intelligence & Reasoning',
      subject: 'Reasoning',
      topic: `${chapterData.title.en} • ${pq.examTag || 'Practice'}`,
      question: pq.question,
      options: pq.options,
      correctIndex: pq.correctIndex,
      correctIndexHi: pq.correctIndex,
      solution: pq.solution,
    }));
    const quiz = buildCustomTopicQuiz({
      examLabel: 'Reasoning Mastery Drill',
      subjectLabel: 'Reasoning',
      chapterLabel: pick(chapterData.title),
      topicLabel: `Ch ${chapterData.chapterNumber}: ${formatted.length} Selected Questions`,
      questions: formatted,
      maxQuestions: formatted.length,
    });
    onStartChapterQuiz(quiz, lang);
  };

  const showConcepts = activeSubTab === 'all' || activeSubTab === 'concepts';
  const showLabs = activeSubTab === 'all' || activeSubTab === 'labs';
  const showPyqs = activeSubTab === 'all' || activeSubTab === 'pyqs';
  const showTables = activeSubTab === 'all' || activeSubTab === 'tables';

  const drawerFiltered = useMemo(() => {
    const q = drawerQuery.trim().toLowerCase();
    if (!q) return allChapters;
    return allChapters.filter(
      (c) =>
        c.title?.en?.toLowerCase().includes(q) ||
        c.title?.hi?.toLowerCase().includes(q) ||
        `ch ${c.chapterNumber}`.includes(q)
    );
  }, [allChapters, drawerQuery]);

  return (
    <div ref={containerRef} className={`space-y-5 pb-48 md:pb-36 print:hidden ${reader.readerClassName}`} style={reader.readerStyle}>
      {/* Top Compact Sticky Toolbar */}
      <div className="px-3 sm:px-4 py-3 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#F4F7FA] dark:bg-[#0B0E14] hover:bg-[#E2E8F0] dark:hover:bg-[#1E293B] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-extrabold text-[#111827] dark:text-[#F8FAFC] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{isHi ? 'सभी 19 अध्याय' : 'All 19 Chapters'}</span>
          </button>

          {allChapters.length > 0 && (
            <button
              type="button"
              onClick={() => setShowChapterDrawer((s) => !s)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#EA580C]/10 dark:bg-[#EA580C]/20 border border-[#EA580C]/30 text-xs font-black text-[#C24E0A] dark:text-[#FF8A3D] cursor-pointer shrink-0"
            >
              <Grid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ch {chapterData.chapterNumber}/19</span>
              <ChevronDown className="w-3 h-3" aria-hidden="true" />
            </button>
          )}

          <span className="text-xs sm:text-sm font-black text-[#111827] dark:text-[#F8FAFC] truncate">
            {pick(chapterData.title)}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenQuickRevision && (
            <button
              type="button"
              onClick={onOpenQuickRevision}
              className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#ECFDF5] dark:bg-[#16A34A]/20 border border-[#BBF7D0] dark:border-[#16A34A]/40 text-[11px] font-black text-[#166534] dark:text-[#4ADE80] cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{isHi ? 'All Formulas' : 'Quick Revision'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setLang((l) => (l === 'hi' ? 'en' : 'hi'))}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#F4F7FA] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-[11px] font-extrabold text-[#111827] dark:text-[#F8FAFC] cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
            <span>{isHi ? 'हिन्दी' : 'English'}</span>
          </button>

          <FontSizeControl fontScale={reader.fontScale} onChange={reader.changeFontScale} lang={lang} />

          <button
            type="button"
            onClick={toggleRevised}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[11px] font-extrabold cursor-pointer ${
              isRevised
                ? 'bg-[#16A34A] text-white rp-keep-white border-[#16A34A]'
                : 'bg-[#F4F7FA] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#CBD5E1]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{isRevised ? (isHi ? 'पूर्ण ✓' : 'Done ✓') : isHi ? 'मार्क करें' : 'Mark Done'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPdfModal(true)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-[11px] font-black cursor-pointer shadow-xs"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* Quick Chapter Jump Switcher Drawer */}
      {showChapterDrawer && (
        <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#EA580C]/50 p-4 shadow-md space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs sm:text-sm font-black text-[#111827] dark:text-[#F8FAFC]">
              {isHi ? 'सीधे किसी भी रीजनिंग अध्याय पर जाएं (1-Click Chapter Switch)' : 'Quick Chapter Switcher (All 19 Chapters)'}
            </h3>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[#64748B]" aria-hidden="true" />
              <input
                type="text"
                value={drawerQuery}
                onChange={(e) => setDrawerQuery(e.target.value)}
                placeholder={isHi ? 'अध्याय खोजें...' : 'Filter chapters...'}
                className="pl-8 pr-3 py-1.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-bold text-[#111827] dark:text-[#F8FAFC]"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-72 overflow-y-auto pr-1">
            {drawerFiltered.map((ch) => {
              const current = ch.id === chapterData.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    setShowChapterDrawer(false);
                    onSelectChapter?.(ch);
                  }}
                  className={`text-left px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    current
                      ? 'bg-[#EA580C] border-[#EA580C] text-white rp-keep-white'
                      : 'bg-[#F8FAFC] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#E2E8F0] hover:border-[#EA580C]'
                  }`}
                >
                  <span className="truncate">
                    Ch {ch.chapterNumber}: {pick(ch.title)}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      <ResumeReadingBanner sectionTitle={reader.resumedSectionTitle} lang={lang} />

      <TopicNavBar
        topics={(chapterData.sections || []).map((sec) => ({
          id: sec.id,
          label: sec.shortLabel || `${sec.number ? `${sec.number} ` : ''}${pick(sec.title)}`,
        }))}
        activeIndex={topicNav.activeIndex}
        onSelect={(i) => {
          setActiveSubTab('all');
          topicNav.scrollToTopic(i);
        }}
        isDone={isRevised}
        onToggleDone={toggleRevised}
      />

      {/* Single-Row Scrollable Tabs & Learning Mode */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar" role="tablist" aria-label="Chapter study views">
          {[
            { id: 'all', hi: '📋 संपूर्ण स्मार्ट बोर्ड', en: '📋 Complete Board' },
            { id: 'concepts', hi: `1. कॉन्सेप्ट व नियम (${chapterData.sections?.length || 0})`, en: `1. Concepts (${chapterData.sections?.length || 0})` },
            { id: 'labs', hi: '2. 3D विज़ुअल लैब', en: '2. 3D Visual Lab' },
            { id: 'pyqs', hi: `3. टॉपिक-वाइज प्रश्न (${chapterData.pyqBank?.length || 0})`, en: `3. Type Questions (${chapterData.pyqBank?.length || 0})` },
            { id: 'tables', hi: '4. टेबल्स व फ्लैशकार्ड्स', en: '4. Tables & Cards' },
          ].map((tab) => {
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSubTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border-b-2 whitespace-nowrap cursor-pointer transition-colors shrink-0 ${
                  active
                    ? 'bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                    : 'bg-white dark:bg-[#141822] border-transparent text-[#475569] dark:text-[#CBD5E1] hover:border-[#EA580C]/40'
                }`}
              >
                {tab[isHi ? 'hi' : 'en']}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-[11px]">
          {[
            { id: 'all', hi: '🎯 सभी मोड (Basic + Shortcut)', en: '🎯 All Modes' },
            { id: 'basic', hi: '🌱 बेसिक स्टेप्स', en: '🌱 Basic Only' },
            { id: 'topper', hi: '⚡ स्मार्ट ट्रिक्स', en: '⚡ Shortcuts Only' },
            { id: 'traps', hi: '⚠️ एग्जाम ट्रैप्स', en: '⚠️ Exam Traps' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setStudentMode(m.id)}
              className={`px-3 py-1 rounded-lg font-extrabold border whitespace-nowrap cursor-pointer shrink-0 ${
                studentMode === m.id
                  ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                  : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#CBD5E1]'
              }`}
            >
              {m[isHi ? 'hi' : 'en']}
            </button>
          ))}
        </div>
      </div>

      {/* Hero Bento Card + Weightage Bars */}
      <div className="rounded-3xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-5 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-black">
              <span className="px-2.5 py-1 rounded-full bg-[#181B22] text-white rp-keep-dark">
                CHAPTER {chapterData.chapterNumber} • {chapterData.pyqHits || 'High'}+ RAILWAY PYQs
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#166534] dark:text-[#4ADE80]">
                {isHi ? 'ALP • NTPC • Group D • JE • Tech' : 'ALP • NTPC • Group D • JE • Tech'}
              </span>
            </div>

            <h1 className="font-display text-xl sm:text-2xl font-black text-[#111827] dark:text-[#F8FAFC] leading-snug">
              {pick(chapterData.title)}
            </h1>
            <p className="text-xs sm:text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              {pick(chapterData.subtitle)}
            </p>

            {/* Clickable Type Weightage Bars */}
            {Array.isArray(chapterData.weightageBars) && chapterData.weightageBars.length > 0 && (
              <div className="space-y-2 pt-1">
                {chapterData.weightageBars.map((wb, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() =>
                      jumpToElement(wb.targetSectionId || 'pyq-section-anchor', {
                        switchTab: activeSubTab === 'labs' || activeSubTab === 'tables' ? 'concepts' : activeSubTab,
                        pyqType: wb.targetPyqTypeId,
                      })
                    }
                    className="w-full text-left p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#0B0E14] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#252B3B] transition-all cursor-pointer group space-y-1.5"
                  >
                    <div className="flex justify-between items-center text-xs font-extrabold text-[#111827] dark:text-[#F8FAFC] gap-2">
                      <span className="flex items-center gap-1.5">
                        <span>{pick(wb.label)}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                      </span>
                      <span className="text-[#EA580C] dark:text-[#FF8A3D] shrink-0 tabular-nums">{wb.pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#E2E8F0] dark:bg-[#1E293B] overflow-hidden">
                      <div className="h-full rounded-full bg-[#EA580C]" style={{ width: `${wb.pct}%` }} />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {chapterData.hero?.imageUrl && (
            <div className="lg:col-span-5 relative bg-[#181B22] min-h-[200px]">
              <img
                src={chapterData.hero.imageUrl}
                alt={pick(chapterData.title)}
                loading="lazy"
                className="w-full h-full object-cover max-h-80 lg:max-h-full"
              />
              <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/90 via-black/60 to-transparent">
                <p className="text-[11px] font-semibold text-white leading-snug">{pick(chapterData.hero.caption)}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 60-Second Rapid Revision Board */}
      {Array.isArray(chapterData.quickRevision60Sec) && chapterData.quickRevision60Sec.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#111827] dark:text-[#F8FAFC] font-black text-sm sm:text-base">
              <Zap className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
              <span>{isHi ? '60-सेकंड फॉर्मूला व ट्रिक बोर्ड (टैप करके मॉड्यूल खोलें)' : '60-Second Concept & Trick Board'}</span>
            </div>
          </div>

          {/* 1-Tap Module Jump Pills */}
          <div className="flex flex-wrap gap-1.5">
            {(chapterData.sections || []).map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => jumpToElement(sec.id, { switchTab: 'all', pyqType: sec.pyqTypeId })}
                className="px-3 py-1.5 rounded-xl bg-[#F4F7FA] dark:bg-[#0B0E14] hover:border-[#EA580C] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-extrabold text-[#111827] dark:text-[#F8FAFC] cursor-pointer flex items-center gap-1"
              >
                <span>{sec.shortLabel || `${sec.number} Slide`}</span>
                <ArrowUpRight className="w-3 h-3 text-[#EA580C]" aria-hidden="true" />
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {chapterData.quickRevision60Sec.map((card, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => card.targetSectionId && jumpToElement(card.targetSectionId, { switchTab: 'concepts' })}
                className="text-left p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C] transition-all cursor-pointer space-y-2 group"
              >
                <div className="flex items-center justify-between text-xs sm:text-sm font-black text-[#16A34A] dark:text-[#4ADE80]">
                  <span>{pick(card.title)}</span>
                  <span className="text-[11px] text-[#EA580C] group-hover:translate-x-0.5 transition-transform">
                    {isHi ? 'खोलें →' : 'Jump →'}
                  </span>
                </div>
                <div className="text-[13px] text-[#334155] dark:text-[#CBD5E1] leading-relaxed whitespace-pre-line">
                  <ReasoningRichText text={pick(card.points)} />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Flowchart Diagram */}
      <ReasoningFlowchart
        flowchart={chapterData.flowchart}
        lang={lang}
        onJumpNode={(node) =>
          jumpToElement(node.targetSectionId || 'pyq-section-anchor', {
            switchTab: node.targetSectionId ? 'concepts' : 'pyqs',
            pyqType: node.targetPyqTypeId,
          })
        }
      />

      {/* Decision Matrix & Exam Traps */}
      {(studentMode === 'all' || studentMode === 'topper' || studentMode === 'traps') &&
        (chapterData.decisionMatrix || chapterData.trapAlerts?.length > 0) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {chapterData.decisionMatrix && (
              <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-5 space-y-3">
                <h2 className="text-sm sm:text-base font-black text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                  <Compass className="w-5 h-5 text-[#1D6FB8]" aria-hidden="true" />
                  <span>{pick(chapterData.decisionMatrix.title)}</span>
                </h2>
                <div className="space-y-2.5">
                  {(chapterData.decisionMatrix.rows || []).map((row, i) => (
                    <div key={i} className="p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-1 text-xs sm:text-[13px]">
                      <div className="font-black text-[#111827] dark:text-[#F8FAFC]">
                        <ReasoningRichText text={pick(row.trigger)} />
                      </div>
                      <div className="text-[#16A34A] dark:text-[#4ADE80] font-bold">
                        ✓ <ReasoningRichText text={pick(row.firstCheck)} />
                      </div>
                      <div className="text-rose-700 dark:text-rose-300 text-xs font-semibold">
                        ✕ <ReasoningRichText text={pick(row.avoid)} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {Array.isArray(chapterData.trapAlerts) && chapterData.trapAlerts.length > 0 && (
              <div className="lg:col-span-5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 p-5 space-y-3">
                <h2 className="text-sm sm:text-base font-black text-rose-800 dark:text-rose-300 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                  <span>{isHi ? 'सामान्य RRB गलतियाँ व जाल (Traps)' : 'Common Negative-Marking Traps'}</span>
                </h2>
                <div className="space-y-2.5">
                  {chapterData.trapAlerts.map((tr, i) => (
                    <div key={i} className="p-3 rounded-xl bg-white dark:bg-[#141822] border border-rose-200 dark:border-rose-900/40 text-xs sm:text-[13px] space-y-1">
                      <div className="font-black text-rose-700 dark:text-rose-300">{pick(tr.title)}</div>
                      <div className="text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
                        <ReasoningRichText text={pick(tr.detail)} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      {/* 1. Smart Board Concept Slides */}
      {showConcepts && studentMode !== 'traps' && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-[#16A34A] dark:text-[#4ADE80] font-black text-lg">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
            <span>
              {isHi
                ? `स्मार्ट बोर्ड कॉन्सेप्ट स्लाइड्स (${chapterData.sections?.length || 0} मॉड्यूल)`
                : `Concept & Trick Modules (${chapterData.sections?.length || 0})`}
            </span>
          </div>

          {(chapterData.sections || []).map((sec) => {
            const isHiLight = highlightedId === sec.id;
            return (
              <section
                id={sec.id}
                key={sec.id}
                data-rp-section={sec.id}
                data-rp-section-title={pick(sec.title)}
                className={`scroll-mt-36 rounded-2xl bg-white dark:bg-[#141822] border p-4 sm:p-7 space-y-5 transition-all ${
                  isHiLight
                    ? 'border-[#EA580C] ring-2 ring-[#EA580C]/40'
                    : 'border-[#DFE3E8] dark:border-[#252B3B]'
                }`}
              >
                <div className="border-b border-[#DFE3E8] dark:border-[#252B3B] pb-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#181B22] text-white rp-keep-dark text-[11px] font-black">
                      MODULE {sec.number}
                    </span>
                    <h3 className="text-base sm:text-xl font-black text-[#111827] dark:text-[#F8FAFC] mt-2">
                      <ReasoningRichText text={pick(sec.title)} />
                    </h3>
                    {sec.summaryTag && (
                      <p className="text-xs sm:text-[13px] text-[#5B6570] dark:text-[#94A3B8] mt-1">{pick(sec.summaryTag)}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleSectionPin(sec)}
                      className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-[11px] font-bold border cursor-pointer min-h-[38px] ${
                        pinnedSections[sec.id]
                          ? 'bg-[#FFF7ED] dark:bg-[#EA580C]/20 border-[#EA580C] text-[#C24E0A] dark:text-[#FF8A3D]'
                          : 'bg-[#F8FAFC] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#CBD5E1]'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{pinnedSections[sec.id] ? (isHi ? 'Pinned ★' : 'Pinned ★') : 'Pin'}</span>
                    </button>

                    {sec.pyqTypeId && (
                      <button
                        type="button"
                        onClick={() =>
                          jumpToElement('pyq-section-anchor', {
                            switchTab: 'pyqs',
                            pyqType: sec.pyqTypeId,
                          })
                        }
                        className="px-3 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs font-extrabold cursor-pointer flex items-center gap-1.5"
                      >
                        <Target className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isHi ? 'इस टाइप के प्रश्न →' : 'Questions →'}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  {(sec.boardCards || []).map((card) => (
                    <div
                      key={card.id}
                      className="p-4 sm:p-5 rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] space-y-3.5"
                    >
                      <h4 className="text-[15px] sm:text-base font-black text-[#111827] dark:text-[#F8FAFC]">
                        <ReasoningRichText text={pick(card.title)} />
                      </h4>

                      {card.formula && (
                        <div className="px-3.5 py-2.5 rounded-xl bg-[#FFF7ED] dark:bg-[#431407]/40 border border-[#FED7AA] dark:border-[#9A3412] text-sm font-bold text-[#9A3412] dark:text-[#FDBA74] overflow-x-auto">
                          <span className="block text-[10px] font-black uppercase tracking-wider opacity-80 mb-1">
                            {isHi ? 'मुख्य नियम / सूत्र (Formula / Rule)' : 'Key Rule / Formula'}
                          </span>
                          <MathText text={pick(card.formula)} />
                        </div>
                      )}

                      <ul className="space-y-2 text-[14px] sm:text-[15px] text-[#334155] dark:text-[#CBD5E1] leading-relaxed">
                        {(card.points || []).map((pt, pIdx) => (
                          <li key={pIdx} className="flex items-start gap-2.5">
                            <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#EA580C] shrink-0" />
                            <span>
                              <ReasoningRichText text={pick(pt)} />
                            </span>
                          </li>
                        ))}
                      </ul>

                      {card.trap && (
                        <div className="px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 text-xs sm:text-[13px] font-bold text-rose-800 dark:text-rose-200 flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                          <ReasoningRichText text={pick(card.trap)} />
                        </div>
                      )}

                      {card.example && (
                        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] space-y-2.5">
                          <div className="text-xs sm:text-sm font-black text-[#EA580C] dark:text-[#FF8A3D]">
                            💡 <ReasoningRichText text={pick(card.example.title)} />
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[13px] sm:text-sm">
                            {(studentMode === 'all' || studentMode === 'basic') && card.example.basic && (
                              <div className="p-3 rounded-xl bg-[#EEF5FC] dark:bg-[#1D6FB8]/15 border border-[#BAE6FD] dark:border-[#1D6FB8]/35 space-y-1">
                                <div className="font-black text-[#075985] dark:text-[#7DD3FC] text-xs">
                                  {isHi ? 'विधि 1: Basic स्टेप' : 'Method 1: Basic Step'}
                                </div>
                                <div className="text-[#1E293B] dark:text-[#E2E8F0] leading-relaxed whitespace-pre-line">
                                  <ReasoningRichText text={pick(card.example.basic)} />
                                </div>
                              </div>
                            )}
                            {(studentMode === 'all' || studentMode === 'topper') && card.example.smart && (
                              <div className="p-3 rounded-xl bg-[#ECFDF5] dark:bg-[#16A34A]/15 border border-[#BBF7D0] dark:border-[#16A34A]/35 space-y-1">
                                <div className="font-black text-[#166534] dark:text-[#4ADE80] text-xs">
                                  {isHi ? 'विधि 2: Smart 5-Sec ट्रिक' : 'Method 2: Smart Trick'}
                                </div>
                                <div className="text-[#1E293B] dark:text-[#DCFCE7] leading-relaxed whitespace-pre-line">
                                  <ReasoningRichText text={pick(card.example.smart)} />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* 2. Interactive 3D & Animated Visual Reasoning Lab */}
      {showLabs && <ReasoningInteractiveLabs labKey={chapterData.labKey || 'alphabet_coding'} lang={lang} />}

      {/* 3. Type-Wise Worked Questions (2-3 per Topic & Type) */}
      {showPyqs && Array.isArray(chapterData.typeWiseGroups) && (
        <div id="pyq-section-anchor" className="scroll-mt-24 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#DFE3E8] dark:border-[#252B3B]">
            <div>
              <h2 className="text-base sm:text-xl font-black text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                <Target className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
                <span>
                  {isHi
                    ? `टॉपिक व टाइप-वाइज सॉल्व्ड प्रश्न (${chapterData.pyqBank?.length || 0} चयनित प्रश्न)`
                    : `Type-Wise Selected Practice (${chapterData.pyqBank?.length || 0} Questions)`}
                </span>
              </h2>
              <p className="text-xs sm:text-[13px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
                {isHi
                  ? 'प्रत्येक टॉपिक/टाइप से 2–3 सबसे महत्वपूर्ण प्रश्न — Basic व Smart Trick हल सहित'
                  : 'Curated 2–3 essential questions per pattern type with dual solutions'}
              </p>
            </div>

            {onStartChapterQuiz && chapterData.pyqBank?.length > 0 && (
              <button
                type="button"
                onClick={handleLaunchChapterQuiz}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-black text-xs sm:text-sm shadow-sm cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" aria-hidden="true" />
                <span>{isHi ? `${chapterData.pyqBank.length}-Q Mini CBT शुरू करें` : `Start ${chapterData.pyqBank.length}-Q Mini CBT`}</span>
              </button>
            )}
          </div>

          {/* Level + Type Filters */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-extrabold text-[#5B6570] dark:text-[#94A3B8] flex items-center gap-1 mr-1">
                <Filter className="w-3.5 h-3.5" aria-hidden="true" /> {isHi ? 'स्तर:' : 'Level:'}
              </span>
              {[
                { id: 'all', hi: 'सभी', en: 'All' },
                { id: 'level1_basic', hi: 'Level 1 Basic', en: 'Level 1 Basic' },
                { id: 'level2_mod', hi: 'Level 2 मध्यम', en: 'Level 2 Moderate' },
                { id: 'level3_hard', hi: 'Level 3 कठिन', en: 'Level 3 Hard' },
              ].map((lv) => (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => setLevelFilter(lv.id)}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                    levelFilter === lv.id
                      ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                      : 'bg-[#F8FAFC] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#CBD5E1]'
                  }`}
                >
                  {lv[isHi ? 'hi' : 'en']}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedTypeId('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  selectedTypeId === 'all'
                    ? 'bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white border-transparent'
                    : 'bg-[#F8FAFC] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#CBD5E1]'
                }`}
              >
                {isHi ? `सभी ${chapterData.typeWiseGroups.length} टाइप्स` : `All ${chapterData.typeWiseGroups.length} Types`}
              </button>
              {chapterData.typeWiseGroups.map((tg) => (
                <button
                  key={tg.typeId}
                  type="button"
                  onClick={() => setSelectedTypeId(tg.typeId)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                    selectedTypeId === tg.typeId
                      ? 'bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white border-transparent'
                      : 'bg-[#F8FAFC] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#CBD5E1]'
                  }`}
                >
                  Type {tg.typeNumber}
                </button>
              ))}
            </div>
          </div>

          <ChapterPyqProgressBar stats={pyqStats} onReset={chapterPyq.reset} lang={lang} />

          <div className="space-y-6">
            {chapterData.typeWiseGroups
              .filter((tg) => selectedTypeId === 'all' || selectedTypeId === tg.typeId)
              .map((tg) => {
                const items = (tg.questionIds || [])
                  .map((qid) => pyqMap.get(qid))
                  .filter((pq) => pq && (levelFilter === 'all' || pq.level === levelFilter));
                if (items.length === 0) return null;

                return (
                  <div key={tg.typeId} className="rounded-2xl bg-[#F8FAFC] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#DFE3E8] dark:border-[#252B3B]">
                      <div>
                        <span className="text-[10px] font-black uppercase text-[#EA580C] dark:text-[#FF8A3D] bg-[#FFF7ED] dark:bg-[#EA580C]/15 border border-[#FED7AA] dark:border-[#EA580C]/30 px-2.5 py-0.5 rounded-full">
                          TYPE {tg.typeNumber} • {items.length} Questions
                        </span>
                        <h3 className="text-sm sm:text-base font-black text-[#111827] dark:text-[#F8FAFC] mt-1.5">
                          <ReasoningRichText text={pick(tg.title)} />
                        </h3>
                      </div>
                      {tg.conceptHint && (
                        <div className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-bold text-[#111827] dark:text-[#CBD5E1] max-w-md">
                          💡 <ReasoningRichText text={pick(tg.conceptHint)} />
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      {items.map((pq) => {
                        const picked = pyqAnswers[pq.id];
                        const isAnswered = picked !== undefined;
                        const solOpen = openSolutions[pq.id] ?? isAnswered;
                        return (
                          <div key={pq.id} className="p-4 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#7DD3FC]">
                                {pq.examTag || 'RRB PATTERN'}
                              </span>
                              <ChapterPyqBookmarkButton
                                bookmarked={chapterPyq.isBookmarked(pq.id)}
                                onToggle={() => chapterPyq.toggleBookmark(pq.id)}
                                lang={lang}
                              />
                            </div>

                            <div className="text-[14.5px] sm:text-[15.5px] font-bold text-[#111827] dark:text-[#F8FAFC] leading-relaxed whitespace-pre-line">
                              <ReasoningRichText text={pick(pq.question)} />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {(pick(pq.options) || []).map((opt, oIdx) => {
                                const isCorr = oIdx === pq.correctIndex;
                                const isPicked = picked === oIdx;
                                let cls =
                                  'bg-[#F8FAFC] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#1E293B] dark:text-[#E2E8F0] hover:border-[#EA580C]/60';
                                if (isAnswered) {
                                  if (isCorr)
                                    cls = 'bg-[#ECFDF5] dark:bg-[#16A34A]/20 border-[#16A34A] text-[#166534] dark:text-[#4ADE80] font-bold';
                                  else if (isPicked)
                                    cls = 'bg-rose-50 dark:bg-rose-950/30 border-rose-400 text-rose-800 dark:text-rose-200';
                                }
                                return (
                                  <button
                                    key={oIdx}
                                    type="button"
                                    onClick={() => chapterPyq.answer(pq, oIdx)}
                                    className={`px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-sm transition-all cursor-pointer ${cls}`}
                                  >
                                    <span className="font-black mr-1.5">{String.fromCharCode(65 + oIdx)}.</span>
                                    <MathText text={opt} />
                                  </button>
                                );
                              })}
                            </div>

                            <div className="pt-1">
                              <button
                                type="button"
                                onClick={() => setOpenSolutions((p) => ({ ...p, [pq.id]: !solOpen }))}
                                className="inline-flex items-center gap-1.5 text-xs font-black text-[#EA580C] dark:text-[#FF8A3D] cursor-pointer"
                              >
                                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>
                                  {solOpen
                                    ? isHi ? 'हल छुपाएं' : 'Hide Solution'
                                    : isHi ? 'Basic + Smart ट्रिक हल देखें' : 'View Dual Solution'}
                                </span>
                                {solOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                              </button>
                            </div>

                            {solOpen && (
                              <div className="pt-2 border-t border-[#DFE3E8] dark:border-[#252B3B]">
                                <ReasoningMultiMethodBox
                                  solution={pq.solution}
                                  lang={lang}
                                  defaultShowAll={studentMode === 'basic' || studentMode === 'topper'}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* 4. Master Cheat Tables & Flashcards */}
      {showTables && (
        <div className="space-y-6">
          {Array.isArray(chapterData.tables) && chapterData.tables.length > 0 && (
            <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-7 space-y-5">
              <div className="flex items-center gap-2 text-[#111827] dark:text-[#F8FAFC] font-black text-base sm:text-lg">
                <Table2 className="w-5 h-5 text-[#1D6FB8]" aria-hidden="true" />
                <span>{isHi ? 'मास्टर फॉर्मूला व नियम टेबल्स' : 'Master Reference Tables'}</span>
              </div>
              {chapterData.tables.map((tbl) => (
                <div key={tbl.id} className="space-y-2">
                  <h3 className="text-sm sm:text-base font-extrabold text-[#111827] dark:text-[#F8FAFC]">{pick(tbl.title)}</h3>
                  <div className="overflow-x-auto rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B]" tabIndex={0}>
                    <table className="w-full min-w-[480px] text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="bg-[#F4F7FA] dark:bg-[#0B0E14] border-b border-[#DFE3E8] dark:border-[#252B3B]">
                          {(pick(tbl.headers) || []).map((h, i) => (
                            <th key={i} className="px-3.5 py-3 font-black text-[#111827] dark:text-[#F8FAFC] whitespace-nowrap">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DFE3E8] dark:divide-[#252B3B] bg-white dark:bg-[#141822]">
                        {(tbl.rows || []).map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-3.5 py-3 leading-relaxed ${
                                  cIdx === 0 ? 'font-bold text-[#111827] dark:text-[#F8FAFC]' : 'text-[#334155] dark:text-[#CBD5E1]'
                                }`}
                              >
                                <ReasoningRichText text={typeof cell === 'object' ? pick(cell) : String(cell)} />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}

          {Array.isArray(chapterData.flashcards) && chapterData.flashcards.length > 0 && (
            <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 sm:p-7 space-y-4">
              <h2 className="text-base sm:text-lg font-black text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#7C3AED]" aria-hidden="true" />
                <span>{isHi ? 'एक्टिव रिकॉल फ्लैशकार्ड्स (पलटने के लिए टैप करें)' : 'Active Recall Flashcards (Tap to Flip)'}</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {chapterData.flashcards.map((card, i) => {
                  const flipped = Boolean(flippedCards[i]);
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setFlippedCards((prev) => ({ ...prev, [i]: !prev[i] }))}
                      className={`text-left p-4 rounded-2xl border min-h-[116px] flex flex-col justify-between transition-all cursor-pointer ${
                        flipped
                          ? 'bg-[#ECFDF5] dark:bg-[#16A34A]/20 border-[#16A34A] text-[#166534] dark:text-[#4ADE80]'
                          : 'bg-[#F8FAFC] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C] text-[#111827] dark:text-[#F8FAFC]'
                      }`}
                    >
                      <span className="text-[10px] font-black uppercase text-[#EA580C] dark:text-[#FF8A3D]">
                        {flipped ? (isHi ? 'उत्तर ✓' : 'Answer ✓') : isHi ? `कार्ड #${i + 1} • टैप` : `Card #${i + 1} • Flip`}
                      </span>
                      <div className="text-xs sm:text-sm font-bold leading-relaxed my-1">
                        <ReasoningRichText text={flipped ? pick(card.back) : pick(card.front)} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <TopicPrevNext
        topics={(chapterData.sections || []).map((sec) => ({ id: sec.id, label: pick(sec.title) }))}
        activeIndex={topicNav.activeIndex}
        onSelect={(i) => {
          setActiveSubTab('all');
          topicNav.scrollToTopic(i);
        }}
      />

      {activeSubTab === 'all' && (
        <ChapterNextSteps
          lang={lang}
          chapterTitle={pick(chapterData.title)}
          pyqCount={chapterData.pyqBank?.length || 0}
          onStartPyq={onStartChapterQuiz ? handleLaunchChapterQuiz : null}
          nextChapterTitle={nextChapterTitle}
          onNextChapter={onNextChapter}
          relatedTitle={relatedTitle}
          onRelated={onRelated}
          onBackToHub={onBack}
          onReachedEnd={reader.markCompleted}
        />
      )}

      {/* Printable A4 & Offline Download Modal */}
      {showPdfModal && (
        <div onClick={() => setShowPdfModal(false)} className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="max-w-md w-full rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-6 shadow-xl space-y-4">
            <div className="text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#EA580C]/10 text-[#EA580C] flex items-center justify-center mx-auto mb-3">
                <Download className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-black text-[#111827] dark:text-[#F8FAFC]">
                {isHi ? `अध्याय ${chapterData.chapterNumber} PDF बुकलेट` : `Save Chapter ${chapterData.chapterNumber} PDF`}
              </h3>
              <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] mt-1">
                {isHi ? 'प्रिंट / Save as PDF करें या ऑफलाइन HTML फाइल डाउनलोड करें।' : 'Save clean A4 PDF or offline HTML study booklet.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {[
                { id: 'hi', label: '🇮🇳 हिन्दी मोड' },
                { id: 'en', label: '🇬🇧 English Mode' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPdfLangChoice(opt.id)}
                  className={`py-2 rounded-xl font-extrabold border cursor-pointer ${
                    pdfLangChoice === opt.id
                      ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                      : 'bg-[#F8FAFC] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#CBD5E1]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  triggerReasoningSavePdfDialog(chapterData, { langMode: pdfLangChoice });
                  setShowPdfModal(false);
                }}
                className="w-full py-3 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-black text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>{isHi ? 'Save as PDF (प्रिंट डायलॉग)' : 'Save as PDF (Print Dialog)'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadOfflineReasoningBooklet(chapterData, { langMode: pdfLangChoice });
                  setShowPdfModal(false);
                }}
                className="w-full py-2.5 rounded-xl bg-[#F4F7FA] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#F8FAFC] font-extrabold text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{isHi ? '1-टैप ऑफलाइन बुकलेट (.html)' : '1-Tap Offline Booklet (.html)'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
