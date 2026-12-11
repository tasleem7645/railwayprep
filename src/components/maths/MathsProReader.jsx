import React, { useState, useMemo, useRef } from 'react';
import {
  ArrowLeft, Crown, Sparkles, BookOpen, Table2,
  Zap, CheckCircle2, Printer, Layers, Globe, AlertTriangle, Play,
  RotateCcw, ChevronDown, ChevronUp, Compass, Filter, Target, Download, ExternalLink, ArrowUpRight, Bookmark
} from 'lucide-react';
import { MathText, RichFormatText } from '../QuestionContentRenderer';
import { useReaderEnhancements, FontSizeControl, ResumeReadingBanner, useTopicNav, TopicNavBar, TopicPrevNext } from '../ReaderEnhancements';
import ChapterNextSteps from '../ChapterNextSteps';
import { setImportantPoint, isImportantPoint, cleanSnippet } from '../../utils/importantPoints';
import { notifyStudyStateChanged } from '../../utils/studySyncEvents';
import MultiMethodSolutionBox from '../MultiMethodSolutionBox';
import NumberSystemLabSVG from './NumberSystemLabSVG';
import PercentageLabSVG from './PercentageLabSVG';
import ProfitLossLabSVG from './ProfitLossLabSVG';
import SiCiLabSVG from './SiCiLabSVG';
import ProFeatureGate from '../ncert/ProFeatureGate';
import InfographicTemplateSVG from '../infographics/InfographicTemplateSVG';
import { buildChapterVisualInfographic } from '../../data/infographics/chapterInfographicBuilder';
import { renderMathsDiagramSvg } from '../../data/maths/diagrams/mathsDiagramRegistry';
import { buildCustomTopicQuiz } from '../../utils/pyqHelper';
import {
  triggerMathsSavePdfDialog,
  downloadOfflineMathsBooklet,
  openMathsBlobPreviewTab,
} from '../../utils/mathsPdfGenerator';

const STORAGE_KEY_REVISED = 'railwayprep_maths_revised_v1';

const CH1_PILL_META = {
 'mod-1-classification': { label: '1.1 Number Tree', typeId: 'type-1-primes-parity' },
 'mod-2-divisibility': { label: '1.2 Divisibility', typeId: 'type-2-composite-divisibility' },
 'mod-3-unit-c9': { label: '1.3 Unit Digit & C9', typeId: 'type-7-unit-digit-perfect-sq' },
 'mod-4-factors-remainders': { label: '1.4 Factors & Rem', typeId: 'type-8-remainder-consecutive' },
 'mod-5-hcf-lcm': { label: '1.5 HCF & LCM', typeId: 'type-3-hcf-lcm-basics-decimals' },
 'mod-6-vbodmas-simplification': { label: '1.6 VBODMAS & 4ab', typeId: 'type-9-vbodmas-brackets' },
 'mod-7-recurring-surds-indices': { label: '1.7 Bar p/q & Surds', typeId: 'type-11-recurring-decimals' },
};

function loadRevisedMap() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY_REVISED) || '{}');
  } catch {
    return {};
  }
}

export default function MathsProReader({
  chapterData,
  onBack,
  hasPassPro = false,
  onOpenPassPro,
  onStartChapterQuiz,
  nextChapterTitle = '',
  onNextChapter = null,
  relatedTitle = '',
  onRelated = null,
}) {
  const [lang, setLang] = useState('hi'); // 'hi' = Smart Board Hinglish (Eng terms + Hindi logic) | 'en' = Pure English
  const [studentMode, setStudentMode] = useState('all'); // 'all' | 'basic' | 'topper' | 'traps'
  const [activeSubTab, setActiveSubTab] = useState('all'); // 'all' | 'concepts' | 'labs' | 'pyqs' | 'tables'
  const [levelFilter, setLevelFilter] = useState('all');
  const [selectedTypeId, setSelectedTypeId] = useState('all');
  const [highlightedId, setHighlightedId] = useState(null);
  const [pyqAnswers, setPyqAnswers] = useState({});
  const [openSolutions, setOpenSolutions] = useState({});
  const [flippedCards, setFlippedCards] = useState({});
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [pdfLangChoice, setPdfLangChoice] = useState('hi');
  const [revisedMap, setRevisedMap] = useState(loadRevisedMap);
  const [pinnedSections, setPinnedSections] = useState(() => {
    const init = {};
    (chapterData.sections || []).forEach((sec) => {
      init[sec.id] = isImportantPoint('maths', chapterData.id, sec.id);
    });
    return init;
  });

  const toggleSectionPin = (sec) => {
    const nowPinned = !pinnedSections[sec.id];
    setPinnedSections((prev) => ({ ...prev, [sec.id]: nowPinned }));
    setImportantPoint(
      {
        hub: 'maths',
        chapterId: chapterData.id,
        chapterTitle: chapterData.title?.[lang] || chapterData.title?.hi || '',
        sectionId: sec.id,
        sectionTitle: sec.title?.[lang] || '',
        blockId: sec.id,
        title: sec.title?.[lang] || '',
        snippet: cleanSnippet(
          sec.summaryTag?.[lang] || sec.boardCards?.[0]?.points?.[0]?.[lang] || ''
        ),
        lang,
      },
      nowPinned
    );
    notifyStudyStateChanged();
  };
  const containerRef = useRef(null);
  const reader = useReaderEnhancements({
    rootRef: containerRef,
    progressKey: `maths:${chapterData.id}`,
    hub: 'maths',
    chapterId: chapterData.id,
    title: chapterData.title?.[lang] || chapterData.title?.en || '',
    lang,
  });

  const topicNav = useTopicNav(
    (chapterData.sections || []).map((sec) => ({
      id: sec.id,
      label: sec.shortLabel || `${sec.number ? `${sec.number} ` : ''}${sec.title?.[lang] || ''}`,
    }))
  );

  const isHi = lang !== 'en';
  const isRevised = Boolean(revisedMap[chapterData.id]);

  const pyqMap = useMemo(
    () => new Map((chapterData.pyqBank || []).map((q) => [q.id, q])),
    [chapterData.pyqBank]
  );

  const pyqStats = useMemo(() => {
    const answered = Object.keys(pyqAnswers).length;
    const correct = Object.entries(pyqAnswers).filter(
      ([qid, optIdx]) => pyqMap.get(qid)?.correctIndex === optIdx
    ).length;
    return { answered, correct };
  }, [pyqAnswers, pyqMap]);

  const jumpToElement = (elId, { switchTab, pyqType } = {}) => {
    if (switchTab) setActiveSubTab(switchTab);
    if (pyqType) setSelectedTypeId(pyqType);
    setHighlightedId(elId);
    setTimeout(() => {
      const target = document.getElementById(elId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 90);
    setTimeout(() => setHighlightedId(null), 2200);
  };

  const toggleRevised = () => {
    const next = { ...revisedMap, [chapterData.id]: !isRevised };
    setRevisedMap(next);
    try {
      localStorage.setItem(STORAGE_KEY_REVISED, JSON.stringify(next));
    } catch {}
  };

  const handleLaunchChapterPyqCbt = () => {
    if (!hasPassPro) {
      onOpenPassPro();
      return;
    }
    if (!onStartChapterQuiz || !chapterData.pyqBank?.length) return;
    const formattedQuestions = chapterData.pyqBank.map((pq, idx) => ({
      id: idx + 1,
      shiftQuestionNo: idx + 1,
      section: 'Mathematics',
      subject: 'Mathematics',
      topic: `${chapterData.taxonomyChapterName || chapterData.title.en} • ${pq.examTag}`,
      question: pq.question,
      options: pq.options,
      correctIndex: pq.correctIndex,
      correctIndexHi: pq.correctIndex,
      solution: pq.solution,
    }));

    const quiz = buildCustomTopicQuiz({
      examLabel: 'Maths Mastery Pro CBT',
      subjectLabel: 'Mathematics',
      chapterLabel: chapterData.title[lang],
      topicLabel: `Ch ${chapterData.chapterNumber}: All ${formattedQuestions.length} Type-Wise PYQs`,
      questions: formattedQuestions,
      maxQuestions: formattedQuestions.length,
    });
    onStartChapterQuiz(quiz, lang);
  };

  const showConcepts = activeSubTab === 'all' || activeSubTab === 'concepts';
  const showLabs = activeSubTab === 'all' || activeSubTab === 'labs';
  const showPyqs = activeSubTab === 'all' || activeSubTab === 'pyqs';
  const showTables = activeSubTab === 'all' || activeSubTab === 'tables';

  const moduleQuickPills = useMemo(
    () =>
      (chapterData.sections || []).map((sec) => {
        const fallback = CH1_PILL_META[sec.id];
        return {
          id: sec.id,
          label: sec.shortLabel || fallback?.label || `${sec.number} Slide`,
          typeId: sec.pyqTypeId || fallback?.typeId || chapterData.typeWiseGroups?.[0]?.typeId || 'all',
        };
      }),
    [chapterData.sections, chapterData.typeWiseGroups]
  );

  const blueprintSvgHtml = useMemo(
    () =>
      chapterData.blueprintSvgKey
        ? renderMathsDiagramSvg(chapterData.blueprintSvgKey, { lang, theme: 'light' })
        : '',
    [chapterData.blueprintSvgKey, lang]
  );
  const mathsInfographic = useMemo(
    () => buildChapterVisualInfographic(chapterData, 'maths'),
    [chapterData]
  );

  return (
    <div ref={containerRef} className={`space-y-5 pb-56 md:pb-44 print:hidden ${reader.readerClassName}`} style={reader.readerStyle}>
      {/* Compact 1-Row Sticky Toolbar (Zero Screen Clutter on Mobile!) */}
      <div className="px-3 sm:px-4 py-3 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#F5F8FC] hover:bg-[#EEF3F9] border border-[#E3EAF2] text-xs font-bold text-[#243B53] cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isHi ? 'Chapters' : 'Chapters'}</span>
          </button>
          <span className="text-xs sm:text-sm font-extrabold text-[#102A43] truncate">
            {chapterData.title[lang]}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setLang((l) => (l === 'hi' ? 'en' : 'hi'))}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#F5F8FC] border border-[#C9DCEC] text-[11px] font-extrabold text-[#102A43] cursor-pointer"
            title={isHi ? 'English में बदलें' : 'हिन्दी में बदलें'}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{isHi ? 'हिन्दी' : 'English'}</span>
          </button>

          <FontSizeControl fontScale={reader.fontScale} onChange={reader.changeFontScale} lang={lang} />

          <button
            type="button"
            onClick={toggleRevised}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[11px] font-extrabold cursor-pointer ${
              isRevised
                ? 'bg-[#1E7A46] text-white border-[#BFDCCB]'
                : 'bg-[#F5F8FC] border-[#E3EAF2] text-[#5B6570]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isRevised ? (isHi ? 'पूर्ण ✓' : 'Revised ✓') : (isHi ? 'पूर्ण मार्क करें' : 'Mark Done')}</span>
          </button>

          <button
            type="button"
            onClick={() => (hasPassPro ? setShowPdfModal(true) : onOpenPassPro())}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#C24E0A] to-[#A84308] text-white text-[11px] font-extrabold cursor-pointer shadow"
          >
            {hasPassPro ? <Download className="w-3.5 h-3.5" /> : <Crown className="w-3.5 h-3.5" />}
            <span>PDF</span>
          </button>
        </div>
      </div>

      <ResumeReadingBanner sectionTitle={reader.resumedSectionTitle} lang={lang} />

      <TopicNavBar
        topics={(chapterData.sections || []).map((sec) => ({
          id: sec.id,
          label: sec.shortLabel || `${sec.number ? `${sec.number} ` : ''}${sec.title?.[lang] || ''}`,
        }))}
        activeIndex={topicNav.activeIndex}
        onSelect={(i) => { setActiveSubTab('all'); topicNav.scrollToTopic(i); }}
        isDone={isRevised}
        onToggleDone={toggleRevised}
      />

      {/* Scrollable Sub-Tabs + Mode Strip (Non-Sticky so Content Breathes Freely!) */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {[
            { id: 'all', hi: '📋 संपूर्ण क्लास बोर्ड', en: '📋 Full Board' },
            { id: 'concepts', hi: '1. स्मार्ट बोर्ड नियम', en: '1. Rules Board' },
            { id: 'labs', hi: '2. 5 इंटरैक्टिव लैब्स', en: '2. SVG Labs' },
            { id: 'pyqs', hi: `3. टाइप-वाइज PYQs (${chapterData.pyqBank.length})`, en: `3. Type PYQs (${chapterData.pyqBank.length})` },
            { id: 'tables', hi: '4. चार्ट व फ्लैशकार्ड्स', en: '4. Tables & Cards' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border whitespace-nowrap cursor-pointer transition-all shrink-0 ${
                activeSubTab === tab.id
                  ? 'bg-[#C24E0A] text-white border-[#C9DCEC] shadow'
                  : 'bg-[#F5F8FC] border-[#E3EAF2] text-[#5B6570] hover:border-[#C9DCEC]'
              }`}
            >
              {tab[lang]}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-[11px]">
          {[
            { id: 'all', hi: '🎯 सभी स्तर (Basic + Tricks)', en: '🎯 All (Basic + Tricks)' },
            { id: 'basic', hi: '🌱 बेसिक छात्र (Step 1)', en: '🌱 Basic Mode' },
            { id: 'topper', hi: '⚡ स्मार्ट ट्रिक्स (Topper)', en: '⚡ Smart Tricks' },
            { id: 'traps', hi: '⚠️ RRB जाल (Traps)', en: '⚠️ RRB Traps' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setStudentMode(m.id)}
              className={`px-3 py-1 rounded-lg font-extrabold border whitespace-nowrap cursor-pointer shrink-0 ${
                studentMode === m.id
                  ? 'bg-[#C24E0A] text-white border-[#F5C6A8]'
                  : 'bg-[#F5F8FC] border-[#E3EAF2] text-[#5B6570] hover:text-[#102A43]'
              }`}
            >
              {m[lang]}
            </button>
          ))}
        </div>
      </div>

      {/* HERO BANNER WITH CLICKABLE WEIGHTAGE BARS */}
      <div className="rounded-2xl bg-gradient-to-br from-white via-white to-[#F5F8FC] border border-[#C9DCEC] overflow-hidden shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-5 sm:p-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold">
              <span className="px-2.5 py-0.5 rounded-full bg-[#E7F3EC] border border-[#BFDCCB] text-[#1E7A46]">
                CHAPTER {chapterData.chapterNumber} • SMART BOARD PRO
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3EC] border border-[#F5C6A8] text-[#B34700]">
                {isHi ? 'सीधे टॉपिक पर जाने हेतु किसी भी Weightage Bar पर टैप करें!' : 'Tap any weightage bar below to jump directly!'}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold text-[#102A43] leading-snug">
              {chapterData.title[lang]}
            </h1>
            <p className="text-sm text-[#5B6570] leading-relaxed">
              {chapterData.subtitle[lang]}
            </p>

            {/* CLICKABLE RRB Weightage Bars */}
            <div className="space-y-2 pt-1">
              {chapterData.weightageBars.map((wb, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() =>
                    jumpToElement(activeSubTab === 'pyqs' ? 'pyq-section-anchor' : wb.targetSectionId, {
                      switchTab: activeSubTab === 'labs' || activeSubTab === 'tables' ? 'concepts' : activeSubTab,
                      pyqType: wb.targetPyqTypeId,
                    })
                  }
                  className="w-full text-left p-2.5 -mx-2 rounded-xl hover:bg-[#EEF3F9] transition-all cursor-pointer group border border-transparent hover:border-[#C9DCEC] space-y-1.5"
                >
                  <div className="flex justify-between items-center text-xs font-bold text-[#243B53] group-hover:text-[#102A43] gap-2">
                    <span className="flex items-center gap-1.5">
                      <span>{wb.label[lang]}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#102A43] opacity-75 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                    <span className="text-[#102A43] font-extrabold shrink-0">{wb.pct}% →</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F5F8FC] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#C24E0A] to-[#A84308] group-hover:brightness-110"
                      style={{ width: `${wb.pct}%` }}
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {chapterData.hero?.imageUrl && (
            <div className="lg:col-span-5 relative bg-[#F5F8FC] min-h-[190px]">
              <img
                src={chapterData.hero.imageUrl}
                alt={chapterData.title[lang]}
                className="w-full h-full object-cover max-h-72 lg:max-h-full"
              />
              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 via-black/60 to-transparent">
                <p className="text-[11px] text-white leading-snug">{chapterData.hero.caption[lang]}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CLICKABLE SMART BOARD ROADMAP & 60-SEC REVISION */}
      <div className="rounded-2xl bg-white border border-[#C9DCEC] p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#102A43] font-extrabold text-sm sm:text-base">
            <Zap className="w-5 h-5" />
            <span>{isHi ? '60-सेकंड रिविजन बोर्ड (सीधे जाने हेतु किसी भी कार्ड पर टैप करें)' : '60-Second Formula Board (Tap to Jump)'}</span>
          </div>
          <span className="text-[11px] text-[#5B6570] font-semibold">
            {isHi ? '1-टैप सीधा मॉड्यूल नेविगेशन' : '1-Tap Direct Module Navigation'}
          </span>
        </div>

        {/* Clickable Quick Jump Chips */}
        <div className="flex flex-wrap gap-1.5">
          {moduleQuickPills.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => jumpToElement(m.id, { switchTab: 'all', pyqType: m.typeId })}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#EEF3F9] border border-[#E3EAF2] hover:border-[#C9DCEC] text-xs font-extrabold text-[#102A43] cursor-pointer transition-all flex items-center gap-1"
            >
              <span>{m.label}</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {chapterData.quickRevision60Sec.map((card, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => jumpToElement(card.targetSectionId, { switchTab: 'concepts' })}
              className="text-left p-4 rounded-2xl bg-white hover:bg-white border border-[#E3EAF2] hover:border-[#C9DCEC] transition-all cursor-pointer space-y-2 group"
            >
              <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold text-[#1E7A46]">
                <span>{card.title[lang]}</span>
                <span className="text-[11px] text-[#102A43] group-hover:translate-x-0.5 transition-transform">
                  {isHi ? 'खोलें →' : 'Open →'}
                </span>
              </div>
              <div className="text-[13px] sm:text-sm text-[#243B53] leading-relaxed whitespace-pre-line">
                <RichFormatText text={card.points[lang]} />
              </div>
            </button>
          ))}
        </div>

        {mathsInfographic && (
          <InfographicTemplateSVG
            spec={mathsInfographic}
            lang={lang}
            badgeLabel={isHi ? 'स्मार्ट बोर्ड विज़ुअल इन्फोग्राफिक' : 'Smart Board Visual Infographic'}
          />
        )}

        {blueprintSvgHtml && (
          <div
            className="pt-1 overflow-hidden rounded-2xl border border-[#E3EAF2]"
            dangerouslySetInnerHTML={{ __html: blueprintSvgHtml }}
          />
        )}
      </div>

      {/* EXAM-HALL DECISION MATRIX + TRAP ALERTS */}
      {(studentMode === 'all' || studentMode === 'topper' || studentMode === 'traps') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-2xl bg-white border border-[#C9DCEC] p-5 space-y-3">
            <h2 className="text-sm sm:text-base font-extrabold text-[#102A43] flex items-center gap-2">
              <Compass className="w-5 h-5" />
              <span>{chapterData.decisionMatrix.title[lang]}</span>
            </h2>
            <div className="space-y-2.5">
              {chapterData.decisionMatrix.rows.map((row, i) => (
                <div key={i} className="p-3.5 rounded-2xl bg-white border border-[#E3EAF2] space-y-1 text-xs sm:text-[13px]">
                  <div className="font-extrabold text-[#102A43]">
                    <RichFormatText text={row.trigger[lang]} />
                  </div>
                  <div className="text-[#1E7A46] font-bold">
                    ✓ <RichFormatText text={row.firstCheck[lang]} />
                  </div>
                  <div className="text-[#B42318] text-xs">
                    ✕ <RichFormatText text={row.avoid[lang]} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl bg-[#FBEDEB] border border-[#EFC4C0] p-5 space-y-3">
            <h2 className="text-sm sm:text-base font-extrabold text-[#B42318] flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              <span>{isHi ? '6 सामान्य RRB नेगेटिव-मार्किंग जाल (Traps)' : '6 Negative-Marking Traps'}</span>
            </h2>
            <div className="space-y-2.5">
              {chapterData.trapAlerts.map((tr, i) => (
                <div key={i} className="p-3 rounded-xl bg-[#F5F8FC] border border-[#EFC4C0] text-xs sm:text-[13px] space-y-1">
                  <div className="font-extrabold text-[#B42318]">{tr.title[lang]}</div>
                  <div className="text-[#5B6570] leading-relaxed">
                    <RichFormatText text={tr.detail[lang]} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 1. SMART BOARD MODULES */}
      {showConcepts && studentMode !== 'traps' && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-[#1E7A46] font-extrabold text-lg">
            <BookOpen className="w-5 h-5" />
            <span>
              {isHi
                ? `स्मार्ट बोर्ड कॉन्सेप्ट स्लाइड्स (${chapterData.sections.length} मॉड्यूल)`
                : `Smart Board Classroom Modules (${chapterData.sections.length})`}
            </span>
          </div>

          {chapterData.sections.map((sec, sIdx) => {
            const plateHtml = sec.diagramKey
              ? renderMathsDiagramSvg(sec.diagramKey, { lang, theme: 'light' })
              : '';
            const matchingPill = moduleQuickPills[sIdx];
            const isHiLight = highlightedId === sec.id;

            return (
              <section
                id={sec.id}
                key={sec.id}
                data-rp-section={sec.id}
                data-rp-section-title={sec.title?.[lang] || ''}
                className={`scroll-mt-48 rounded-2xl bg-white border p-4 sm:p-7 space-y-5 transition-all ${
                  isHiLight
                    ? 'border-[#BFDCCB] ring-2 ring-[#BFDCCB] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] '
                    : 'border-[#E3EAF2]'
                }`}
              >
                <div className="border-b border-[#E3EAF2] pb-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3F9] border border-[#C9DCEC] text-[#102A43] text-[11px] font-extrabold">
                      SLIDE {sec.number}
                    </span>
                    <h3 className="text-base sm:text-xl font-extrabold text-[#102A43] mt-2">
                      <RichFormatText text={sec.title[lang]} />
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#5B6570] mt-1">{sec.summaryTag[lang]}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleSectionPin(sec)}
                      className={`inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-[11px] font-bold border cursor-pointer min-h-[40px] ${
                        pinnedSections[sec.id]
                          ? 'bg-[#FFF3EC] border-[#F5C6A8] text-[#B34700]'
                          : 'bg-[#F5F8FC] border-[#E3EAF2] text-[#5B6570] hover:text-[#B34700]'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      <span>{pinnedSections[sec.id] ? (isHi ? 'महत्वपूर्ण ★' : 'Pinned ★') : 'Imp'}</span>
                    </button>
                  {matchingPill && (
                    <button
                      type="button"
                      onClick={() =>
                        jumpToElement('pyq-section-anchor', {
                          switchTab: 'pyqs',
                          pyqType: matchingPill.typeId,
                        })
                      }
                      className="px-3.5 py-2 rounded-xl bg-[#FFF3EC] hover:bg-[#FFF3EC] border border-[#F5C6A8] text-[#B34700] text-xs font-extrabold cursor-pointer flex items-center gap-1.5 shrink-0"
                    >
                      <Target className="w-3.5 h-3.5" />
                      <span>{isHi ? 'PYQs हल करें →' : 'Solve PYQs →'}</span>
                    </button>
                  )}
                  </div>
                </div>

                {plateHtml && (
                  <div
                    className="rounded-2xl overflow-hidden border border-[#E3EAF2]"
                    dangerouslySetInnerHTML={{ __html: plateHtml }}
                  />
                )}

                <div className="space-y-4">
                  {(sec.boardCards || []).map((card) => (
                    <div
                      key={card.id}
                      className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E3EAF2] space-y-3.5"
                    >
                      <h4 className="text-[15px] sm:text-base font-extrabold text-[#102A43]">
                        <RichFormatText text={card.title[lang]} />
                      </h4>

                      {/* Prominent Chalkboard Formula Strip */}
                      {card.formula && (
                        <div className="px-3.5 py-2.5 rounded-xl bg-[#FFF3EC] border border-[#F5C6A8] text-sm sm:text-[15px] font-bold text-[#102A43] overflow-x-auto">
                          <span className="block text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#B34700] mb-1">Formula</span>
                          <MathText text={card.formula} />
                        </div>
                      )}

                      {/* Crisp Smart-Board Short Bullets (15px airy readability) */}
                      <ul className="space-y-2 text-[14px] sm:text-[15px] text-[#243B53] leading-relaxed">
                        {(card.points || []).map((pt, pIdx) => (
                          <li key={pIdx} className="flex items-start gap-2.5">
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#C24E0A] shrink-0" />
                            <span>
                              <RichFormatText text={pt[lang]} />
                            </span>
                          </li>
                        ))}
                      </ul>

                      {/* Trap Pill */}
                      {card.trap && (
                        <div className="px-3.5 py-2 rounded-xl bg-[#FBEDEB] border border-[#EFC4C0] text-xs sm:text-[13px] font-bold text-[#B42318] flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-[#B42318] shrink-0" />
                          <RichFormatText text={card.trap[lang]} />
                        </div>
                      )}

                      {/* Side-by-Side Board Example */}
                      {card.example && (
                        <div className="p-3.5 rounded-2xl bg-[#F5F8FC] border border-[#F5C6A8] space-y-2.5">
                          <div className="text-xs sm:text-sm font-extrabold text-[#B34700]">
                            💡 <RichFormatText text={card.example.title[lang]} />
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[13px] sm:text-sm">
                            {(studentMode === 'all' || studentMode === 'basic') && (
                              <div className="p-3 rounded-xl bg-[#EEF3F9] border border-[#C9DCEC] space-y-1">
                                <div className="font-extrabold text-[#102A43] text-xs">
                                  {isHi ? 'विधि 1: Basic स्टेप-बाय-स्टेप' : 'Method 1: Basic Step-by-Step'}
                                </div>
                                <div className="text-[#243B53] leading-relaxed whitespace-pre-line">
                                  <RichFormatText text={card.example.basic[lang]} />
                                </div>
                              </div>
                            )}
                            {(studentMode === 'all' || studentMode === 'topper') && (
                              <div className="p-3 rounded-xl bg-[#E7F3EC] border border-[#BFDCCB] space-y-1">
                                <div className="font-extrabold text-[#1E7A46] text-xs">
                                  {isHi ? 'विधि 2: Smart 5-Sec ट्रिक' : 'Method 2: Smart 5-Sec Trick'}
                                </div>
                                <div className="text-[#243B53] leading-relaxed whitespace-pre-line">
                                  <RichFormatText text={card.example.smart[lang]} />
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

      {/* 2. INTERACTIVE ANIMATED SVG CONCEPTS LABS */}
      {showLabs && (
        <ProFeatureGate
          hasPassPro={hasPassPro}
          onOpenPassPro={onOpenPassPro}
          lang={lang}
          featureTitle={
            chapterData.labMeta?.featureTitle || {
              en: '5-in-1 Interactive Animated Maths Lab',
              hi: '5-in-1 इंटरैक्टिव एनिमेटेड गणित सिम्युलेटर लैब',
            }
          }
          featureSubtitle={
            chapterData.labMeta?.featureSubtitle || {
              en: 'Divisibility/C9 X-Ray, Unit Digit Wheel, Bell LCM Animator, VBODMAS Step Peeler & Bar Decimal Converter.',
              hi: 'विभाज्यता/C9 एक्स-रे, इकाई अंक चक्र, घंटी LCM एनिमेटर, VBODMAS स्टेप-पीलर व बार दशमलव कन्वर्टर।',
            }
          }
        >
          {chapterData.labKey === 'ch4-si-ci' ? (
            <SiCiLabSVG lang={lang} />
          ) : chapterData.labKey === 'ch3-profit-loss' ? (
            <ProfitLossLabSVG lang={lang} />
          ) : chapterData.labKey === 'ch2-percentage' ? (
            <PercentageLabSVG lang={lang} />
          ) : (
            <NumberSystemLabSVG lang={lang} />
          )}
        </ProFeatureGate>
      )}

      {/* 3. TYPE-WISE SOLVED RAILWAY PYQs */}
      {showPyqs && (
        <div id="pyq-section-anchor" className="scroll-mt-24 rounded-2xl bg-white border border-[#F5C6A8] p-4 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E3EAF2]">
            <div>
              <h2 className="text-base sm:text-xl font-extrabold text-[#B34700] flex items-center gap-2">
                <Target className="w-5 h-5" />
                <span>
                  {isHi
                    ? `टाइप-वाइज सॉल्व्ड रेलवे PYQs (${chapterData.pyqBank.length} प्रश्न • 2–4 विधियाँ)`
                    : `Type-Wise Real Railway PYQs (${chapterData.pyqBank.length} Questions)`}
                </span>
              </h2>
              <p className="text-xs sm:text-[13px] text-[#5B6570] mt-0.5">
                {isHi
                  ? 'ALP, CBT-2 Part A, NTPC UG, Group D व Tech Gr-III • Basic + Smart + 3-Sec ट्रिक्स'
                  : 'ALP, CBT-2 Part A, NTPC UG, Group D & Tech Gr-III • Basic + Smart + 3-Sec Elimination Tricks'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLaunchChapterPyqCbt}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#C24E0A] to-[#A84308] hover:brightness-105 text-white font-extrabold text-xs sm:text-sm shadow-lg cursor-pointer"
            >
              {hasPassPro ? <Play className="w-4 h-4 fill-white" /> : <Crown className="w-4 h-4 fill-white" />}
              <span>
                {isHi
                  ? `${chapterData.pyqBank.length}-प्रश्नों का Chapter CBT शुरू करें`
                  : `Launch ${chapterData.pyqBank.length}-Q Chapter CBT`}
              </span>
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="font-extrabold text-[#5B6570] flex items-center gap-1 mr-1">
                <Filter className="w-3.5 h-3.5" /> {isHi ? 'स्तर:' : 'Level:'}
              </span>
              {[
                { id: 'all', hi: 'सभी स्तर', en: 'All Levels' },
                { id: 'level1_basic', hi: 'Level 1: Basic', en: 'Level 1: Basic' },
                { id: 'level2_mod', hi: 'Level 2: मध्यम', en: 'Level 2: Moderate' },
                { id: 'level3_hard', hi: 'Level 3: कठिन / CBT-2', en: 'Level 3: Hard / CBT-2' },
              ].map((lv) => (
                <button
                  key={lv.id}
                  type="button"
                  onClick={() => setLevelFilter(lv.id)}
                  className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer ${
                    levelFilter === lv.id
                      ? 'bg-[#C24E0A] text-white border-[#C9DCEC]'
                      : 'bg-[#F5F8FC] border-[#E3EAF2] text-[#5B6570] hover:border-[#C9DCEC]'
                  }`}
                >
                  {lv[lang]}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedTypeId('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  selectedTypeId === 'all'
                    ? 'bg-[#C24E0A] text-white border-[#F5C6A8]'
                    : 'bg-[#F5F8FC] border-[#E3EAF2] text-[#5B6570]'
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
                      ? 'bg-[#C24E0A] text-white border-[#F5C6A8]'
                      : 'bg-[#F5F8FC] border-[#E3EAF2] text-[#5B6570] hover:border-[#F5C6A8]'
                  }`}
                >
                  Type {tg.typeNumber}
                </button>
              ))}
            </div>
          </div>

          {pyqStats.answered > 0 && (
            <div className="p-3 rounded-2xl bg-[#F5F8FC] border border-[#E3EAF2] flex items-center justify-between text-xs sm:text-sm">
              <span className="font-bold text-[#102A43]">
                {isHi
                  ? `लाइव स्कोर: ${pyqStats.correct} / ${pyqStats.answered} सही`
                  : `Live Score: ${pyqStats.correct} / ${pyqStats.answered} Correct`}
              </span>
              <button
                type="button"
                onClick={() => setPyqAnswers({})}
                className="inline-flex items-center gap-1 text-[#5B6570] hover:text-[#102A43] font-bold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isHi ? 'रीसेट' : 'Reset'}</span>
              </button>
            </div>
          )}

          <div className="space-y-6">
            {chapterData.typeWiseGroups
              .filter((tg) => selectedTypeId === 'all' || selectedTypeId === tg.typeId)
              .map((tg) => {
                const items = tg.questionIds
                  .map((qid) => pyqMap.get(qid))
                  .filter((pq) => pq && (levelFilter === 'all' || pq.level === levelFilter));
                if (items.length === 0) return null;

                return (
                  <div key={tg.typeId} className="rounded-2xl bg-white border border-[#E3EAF2] p-4 sm:p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E3EAF2]">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase text-[#B34700] bg-[#FFF3EC] border border-[#F5C6A8] px-2.5 py-0.5 rounded-full">
                          TYPE {tg.typeNumber} • {items.length} PYQs
                        </span>
                        <h3 className="text-sm sm:text-base font-extrabold text-[#102A43] mt-1.5">
                          <RichFormatText text={tg.title[lang]} />
                        </h3>
                      </div>
                      <div className="px-3 py-1.5 rounded-xl bg-[#EEF3F9] border border-[#C9DCEC] text-xs font-bold text-[#102A43] max-w-md">
                        💡 <RichFormatText text={tg.conceptHint[lang]} />
                      </div>
                    </div>

                    <div className="space-y-4">
                      {items.map((pq) => {
                        const picked = pyqAnswers[pq.id];
                        const isAnswered = picked !== undefined;
                        const solOpen = openSolutions[pq.id] ?? isAnswered;
                        const levelBadge =
                          pq.level === 'level1_basic'
                            ? { cls: 'bg-[#E7F3EC] text-[#1E7A46] border-[#BFDCCB]', txt: 'Level 1 Basic' }
                            : pq.level === 'level2_mod'
                            ? { cls: 'bg-[#EEF3F9] text-[#102A43] border-[#C9DCEC]', txt: isHi ? 'Level 2 मध्यम' : 'Level 2 Moderate' }
                            : { cls: 'bg-[#FBEDEB] text-[#B42318] border-[#EFC4C0]', txt: isHi ? 'Level 3 कठिन' : 'Level 3 Hard' };

                        return (
                          <div key={pq.id} className="p-4 rounded-2xl bg-white border border-[#E3EAF2] space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#FFF3EC] text-[#B34700] border border-[#F5C6A8]">
                                {pq.examTag}
                              </span>
                              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${levelBadge.cls}`}>
                                {levelBadge.txt}
                              </span>
                            </div>

                            <div className="text-[15px] sm:text-base font-bold text-[#102A43] leading-relaxed">
                              <MathText text={pq.question[lang]} />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {pq.options[lang].map((opt, oIdx) => {
                                const isCorr = oIdx === pq.correctIndex;
                                const isPicked = picked === oIdx;
                                let cls = 'bg-[#F5F8FC] border-[#E3EAF2] text-[#243B53] hover:border-[#C9DCEC]';
                                if (isAnswered) {
                                  if (isCorr) cls = 'bg-[#E7F3EC] border-[#BFDCCB] text-[#1E7A46] font-bold';
                                  else if (isPicked) cls = 'bg-[#FBEDEB] border-[#EFC4C0] text-[#B42318]';
                                  else cls = 'bg-[#F5F8FC] border-[#E3EAF2] text-[#5B6570]';
                                }
                                return (
                                  <button
                                    key={oIdx}
                                    type="button"
                                    onClick={() => setPyqAnswers((prev) => ({ ...prev, [pq.id]: oIdx }))}
                                    className={`px-3.5 py-2.5 rounded-xl border text-left text-sm transition-all cursor-pointer ${cls}`}
                                  >
                                    <span className="font-extrabold mr-1.5">{String.fromCharCode(65 + oIdx)}.</span>
                                    <MathText text={opt} />
                                  </button>
                                );
                              })}
                            </div>

                            <div className="flex items-center justify-between pt-1">
                              <button
                                type="button"
                                onClick={() => setOpenSolutions((p) => ({ ...p, [pq.id]: !solOpen }))}
                                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#102A43] hover:text-[#102A43] cursor-pointer"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>
                                  {solOpen
                                    ? (isHi ? 'मल्टी-मेथड सॉल्यूशन छुपाएं' : 'Hide Multi-Method Solution')
                                    : (isHi
                                        ? `${pq.solution.methods.length} विधियाँ देखें (Basic + Smart ट्रिक)`
                                        : `View ${pq.solution.methods.length} Methods (Basic + Smart Trick)`)}
                                </span>
                                {solOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                              </button>
                            </div>

                            {solOpen && (
                              <div className="pt-2 border-t border-[#E3EAF2]">
                                <MultiMethodSolutionBox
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

      {/* 4. MASTER CHEAT TABLES & FLASHCARDS */}
      {showTables && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white border border-[#C9DCEC] p-4 sm:p-7 space-y-5">
            <div className="flex items-center gap-2 text-[#102A43] font-extrabold text-base sm:text-lg">
              <Table2 className="w-5 h-5" />
              <span>{isHi ? 'मास्टर फॉर्मूला व चीट टेबल्स (5 संदर्भ चार्ट)' : 'Master Formula & Cheat Tables'}</span>
            </div>
            {chapterData.tables.map((tbl) => (
              <div key={tbl.id} className="space-y-2">
                <h3 className="text-sm sm:text-base font-extrabold text-[#102A43]">{tbl.title[lang]}</h3>
                <div className="overflow-x-auto rounded-2xl border border-[#E3EAF2] -mx-1 px-0 sm:mx-0" tabIndex={0} aria-label="Table, scroll horizontally">
                  <table className="w-full min-w-[520px] text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-[#EEF3F9] border-b border-[#E3EAF2]">
                        {tbl.headers[lang].map((h, i) => (
                          <th key={i} className="px-3.5 py-3 font-extrabold text-[#102A43] whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E3EAF2] bg-white">
                      {tbl.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-white">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-3.5 py-3 leading-relaxed ${
                                cIdx === 0 ? 'font-bold text-[#102A43]' : 'text-[#243B53]'
                              }`}
                            >
                              <RichFormatText text={typeof cell === 'object' ? cell[lang] : String(cell)} />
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

          <div className="rounded-2xl bg-white border border-[#D6D0F5] p-4 sm:p-7 space-y-4">
            <h2 className="text-base sm:text-lg font-extrabold text-[#5B4CAD] flex items-center gap-2">
              <Layers className="w-5 h-5" />
              <span>{isHi ? 'एक्टिव रिकॉल फ्लैशकार्ड्स (पलटने के लिए टैप करें)' : 'Active Recall Flashcards (Tap Card to Flip)'}</span>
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
                        ? 'bg-[#E7F3EC] border-[#BFDCCB] text-[#1E7A46]'
                        : 'bg-white border-[#E3EAF2] hover:border-[#D6D0F5] text-[#102A43]'
                    }`}
                  >
                    <span className="text-[10px] font-extrabold uppercase text-[#5B4CAD]">
                      {flipped ? (isHi ? 'उत्तर ✓' : 'Answer ✓') : (isHi ? `कार्ड #${i + 1} • टैप करें` : `Card #${i + 1} • Tap`)}
                    </span>
                    <div className="text-xs sm:text-sm font-bold leading-relaxed my-1">
                      <RichFormatText text={flipped ? card.back[lang] : card.front[lang]} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

        <TopicPrevNext
          topics={(chapterData.sections || []).map((sec) => ({ id: sec.id, label: sec.title?.[lang] || '' }))}
          activeIndex={topicNav.activeIndex}
          onSelect={(i) => { setActiveSubTab('all'); topicNav.scrollToTopic(i); }}
        />
      {activeSubTab === 'all' && (
        <ChapterNextSteps
          lang={lang}
          chapterTitle={chapterData.title?.[lang] || ''}
          pyqCount={(chapterData.pyqBank || []).length}
          onStartPyq={handleLaunchChapterPyqCbt}
          nextChapterTitle={nextChapterTitle}
          onNextChapter={onNextChapter}
          relatedTitle={relatedTitle}
          onRelated={onRelated}
          onBackToHub={onBack}
          onReachedEnd={reader.markCompleted}
        />
      )}

      {/* FIXED 3-WAY ANDROID & DESKTOP PDF DOWNLOAD MODAL */}
      {showPdfModal && (
        <div onClick={() => setShowPdfModal(false)} className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="max-w-md w-full rounded-2xl bg-white border border-[#C9DCEC] p-6 shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] space-y-4">
            <div className="text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#EEF3F9] text-[#102A43] flex items-center justify-center mx-auto mb-3">
                <Download className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-extrabold text-[#102A43]">
                {isHi
                  ? `अध्याय ${chapterData.chapterNumber} स्टडी बुकलेट सेव करें`
                  : `Save Chapter ${chapterData.chapterNumber} Study Booklet`}
              </h3>
              <p className="text-xs text-[#5B6570] mt-1">
                {isHi
                  ? 'Android Chrome पर सीधे Save as PDF या ऑफलाइन फ़ाइल डाउनलोड करें (अब about:blank समस्या नहीं!)।'
                  : 'Use native Save as PDF dialog or 1-tap offline download (Android Chrome & Desktop friendly!).'}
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
                      ? 'bg-[#C24E0A] text-white border-[#C9DCEC]'
                      : 'bg-[#F5F8FC] border-[#E3EAF2] text-[#5B6570]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  triggerMathsSavePdfDialog(chapterData, { langMode: pdfLangChoice });
                  setShowPdfModal(false);
                }}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C24E0A] to-[#A84308] text-white font-extrabold text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>{isHi ? 'Save as PDF (Android / Desktop प्रिंट डायलॉग)' : 'Save as PDF (Android / Desktop Print Dialog)'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  downloadOfflineMathsBooklet(chapterData, { langMode: pdfLangChoice });
                  setShowPdfModal(false);
                }}
                className="w-full py-2.5 rounded-xl bg-[#C24E0A] hover:bg-[#A84308] text-white font-extrabold text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>{isHi ? '1-टैप डायरेक्ट डाउनलोड (.html ऑफलाइन बुकलेट)' : '1-Tap Direct Download (.html Offline Booklet)'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  openMathsBlobPreviewTab(chapterData, { langMode: pdfLangChoice });
                  setShowPdfModal(false);
                }}
                className="w-full py-2 rounded-xl bg-[#F5F8FC] hover:bg-[#EEF3F9] border border-[#E3EAF2] text-[#5B6570] font-bold text-xs cursor-pointer flex items-center justify-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{isHi ? 'ब्राउज़र टैब में प्रीव्यू देखें' : 'Preview in Browser Tab'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
