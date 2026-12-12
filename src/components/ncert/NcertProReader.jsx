import React, { useState, useMemo, useRef, lazy, Suspense } from 'react';
import {
  ArrowLeft, Crown, Sparkles, BookOpen, FlaskConical, Table2,
  Lightbulb, Zap, CheckCircle2, Printer, Maximize2, X,
  Award, HelpCircle, ChevronDown, ChevronUp, Play, Layers, Globe,
  GitBranch, Star, AlertTriangle, BarChart3, Bookmark, Check
} from 'lucide-react';
import { MathText, RichFormatText as RichHighlightText } from '../QuestionContentRenderer';
import { useReaderEnhancements, FontSizeControl, ResumeReadingBanner, useTopicNav, TopicNavBar, TopicPrevNext } from '../ReaderEnhancements';
import ChapterNextSteps from '../ChapterNextSteps';
import { useChapterPyq, ChapterPyqProgressBar, ChapterPyqBookmarkButton } from '../ChapterPyqProgress';
import { setImportantPoint, cleanSnippet } from '../../utils/importantPoints';
import { notifyStudyStateChanged } from '../../utils/studySyncEvents';
import ProFeatureGate from './ProFeatureGate';
import SectionFlowDiagramSVG from './SectionFlowDiagramSVG';
import InfographicTemplateSVG from '../infographics/InfographicTemplateSVG';
import { buildChapterVisualInfographic } from '../../data/infographics/chapterInfographicBuilder';
import { buildCustomTopicQuiz } from '../../utils/pyqHelper';
import { renderPrintableNcertWindow } from '../../utils/ncertPdfGenerator';
import {
  pickLocalized,
  pickLocalizedArray,
  normalizeConfusionBreaker,
} from '../../utils/ncertDataHelper';

const lazyNamed = (loader, exportName) =>
  lazy(() => loader().then((m) => ({ default: m[exportName] })));

const NCERT_LAB_COMPONENTS = {
 'microscope-scale': lazyNamed(() => import('./CellInteractiveLabs'), 'MicroscopeScaleExplorerSVG'),
 'osmosis-bilayer': lazyNamed(() => import('./CellInteractiveLabs'), 'OsmosisBilayerSimulatorSVG'),
 'cell-explorer': lazyNamed(() => import('./CellInteractiveLabs'), 'InteractiveCellExplorerSVG'),
 'mitosis-meiosis': lazyNamed(() => import('./CellInteractiveLabs'), 'MitosisMeiosisAnimatorSVG'),
 'motion-graph-lab': lazyNamed(() => import('./MotionInteractiveLabs'), 'MotionSimulatorLabSVG'),
 'energy-machines-lab': lazyNamed(() => import('./EnergyMachinesLab'), 'EnergyMachinesLabSVG'),
 'atom-builder-lab': lazyNamed(() => import('./AtomBuilderLabSVG'), 'AtomBuilderLabSVG'),
 'forces-motion-lab': lazyNamed(() => import('./ForcesMotionLabSVG'), 'ForcesMotionLabSVG'),
 'acids-bases-ph-lab': lazyNamed(() => import('./AcidsBasesPhLabSVG'), 'AcidsBasesPhLabSVG'),
 'optics-ray-lens-lab': lazyNamed(() => import('./OpticsRayLensLabSVG'), 'OpticsRayLensLabSVG'),
 'electricity-circuit-lab': lazyNamed(() => import('./ElectricityCircuitLabSVG'), 'ElectricityCircuitLabSVG'),
 'mixtures-separation-lab': lazyNamed(() => import('./MixturesSeparationLabSVG'), 'MixturesSeparationLabSVG'),
 'carbon-allotrope-iupac-lab': lazyNamed(() => import('./CarbonAllotropeIupacLabSVG'), 'CarbonAllotropeIupacLabSVG'),
 'ecosystem-energy-ozone-lab': lazyNamed(() => import('./EcosystemEnergyOzoneLabSVG'), 'EcosystemEnergyOzoneLabSVG'),
 'chemical-reactions-balance-lab': lazyNamed(() => import('./ChemicalReactionsBalanceLabSVG'), 'ChemicalReactionsBalanceLabSVG'),
 'life-processes-system-lab': lazyNamed(() => import('./LifeProcessesSystemLabSVG'), 'LifeProcessesSystemLabSVG'),
 'metals-reactivity-metallurgy-lab': lazyNamed(() => import('./MetalsReactivityMetallurgyLabSVG'), 'MetalsReactivityMetallurgyLabSVG'),
 'reproduction-modes-anatomy-lab': lazyNamed(() => import('./ReproductionModesAnatomyLabSVG'), 'ReproductionModesAnatomyLabSVG'),
 'magnetic-effects-domestic-lab': lazyNamed(() => import('./MagneticEffectsDomesticLabSVG'), 'MagneticEffectsDomesticLabSVG'),
 'control-coordination-lab': lazyNamed(() => import('./ControlCoordinationLabSVG'), 'ControlCoordinationLabSVG'),
 'mendel-genetics-sex-lab': lazyNamed(() => import('./MendelGeneticsSexLabSVG'), 'MendelGeneticsSexLabSVG'),
 'human-eye-prism-lab': lazyNamed(() => import('./HumanEyePrismLabSVG'), 'HumanEyePrismLabSVG'),
 'science-method-units-lab': lazyNamed(() => import('./ScienceMethodUnitsLabSVG'), 'ScienceMethodUnitsLabSVG'),
 'sound-waves-sonar-lab': lazyNamed(() => import('./SoundWavesSonarLabSVG'), 'SoundWavesSonarLabSVG'),
 'chem-formula-valency-lab': lazy(() => import('./ChemicalFormulaValencyLabSVG')),
 'reproduction-pollination-cycle-lab': lazy(() => import('./ReproductionPollinationCycleLabSVG')),
 'diversity-taxonomy-hierarchy-lab': lazy(() => import('./DiversityTaxonomyHierarchyLabSVG')),
 'earth-energy-carbon-lab': lazy(() => import('./EarthEnergyCarbonLabSVG')),
};

const REVISION_STORAGE_KEY = 'railwayprep_ncert_revised_v1';
const MASTERY_STORAGE_KEY = 'railwayprep_ncert_mastery_v1';

function loadStorageMap(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}');
  } catch {
    return {};
  }
}

export default function NcertProReader({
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
  const [lang, setLang] = useState('hi'); // 'hi' | 'en'
  const [depthMode, setDepthMode] = useState('all'); // 'all' | 'easy' | 'ranker' | 'traps_only'
  const [activeSubTab, setActiveSubTab] = useState('all');
  const [zoomedVisual, setZoomedVisual] = useState(null);
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [expandedInText, setExpandedInText] = useState({});
  const [expandedEx, setExpandedEx] = useState({});
  const [flippedCards, setFlippedCards] = useState({});
  const [activityPredictions, setActivityPredictions] = useState({});
  const [revisedMap, setRevisedMap] = useState(() => loadStorageMap(REVISION_STORAGE_KEY));
  const [masteryMap, setMasteryMap] = useState(() => loadStorageMap(MASTERY_STORAGE_KEY));
  const readerRootRef = useRef(null);
  const reader = useReaderEnhancements({
    rootRef: readerRootRef,
    progressKey: `ncert:${chapterData.id}`,
    hub: 'ncert',
    chapterId: chapterData.id,
    title: pickLocalized(chapterData.title, lang),
    lang,
  });

  const topicNav = useTopicNav(
    (chapterData.sections || []).map((sec) => ({
      id: sec.id,
      label: `${sec.number ? `${sec.number} ` : ''}${pickLocalized(sec.title, lang)}`,
    }))
  );

  const pyqLookup = useMemo(() => new Map((chapterData.pyqBank || []).map((q) => [q.id, q])), [chapterData.pyqBank]);
  const chapterPyq = useChapterPyq('ncert', chapterData.id, chapterData.pyqBank || [], {
    subject: 'General Science',
    chapter: pickLocalized(chapterData.title, 'en') || chapterData.id,
  });
  const pyqAnswers = chapterPyq.answers;
  const isRevised = Boolean(revisedMap[chapterData.id]);

  const totalBlocks = useMemo(
    () => (chapterData.sections || []).reduce((acc, s) => acc + (s.blocks?.length || 0), 0),
    [chapterData.sections]
  );
  const chapterInfographic = useMemo(
    () => buildChapterVisualInfographic(chapterData, 'ncert'),
    [chapterData]
  );

  const chapterMastery = masteryMap[chapterData.id] || { done: {}, pinned: {} };
  const doneCount = Object.values(chapterMastery.done || {}).filter(Boolean).length;
  const pinnedCount = Object.values(chapterMastery.pinned || {}).filter(Boolean).length;

  const toggleBlockFlag = (blockId, field, snapshot = null) => {
    if (field === 'pinned') {
      const nowPinned = !chapterMastery.pinned?.[blockId];
      setImportantPoint(
        {
          hub: 'ncert',
          chapterId: chapterData.id,
          chapterTitle: pickLocalized(chapterData.title, lang),
          blockId,
          lang,
          ...(snapshot || {}),
        },
        nowPinned
      );
      notifyStudyStateChanged();
    }
    setMasteryMap((prev) => {
      const cur = prev[chapterData.id] || { done: {}, pinned: {} };
      const nextGroup = { ...(cur[field] || {}), [blockId]: !cur[field]?.[blockId] };
      const next = { ...prev, [chapterData.id]: { ...cur, [field]: nextGroup } };
      try {
        localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const toggleRevised = () => {
    const next = { ...revisedMap, [chapterData.id]: !isRevised };
    setRevisedMap(next);
    try {
      localStorage.setItem(REVISION_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleOpenPdfOption = async (pdfLangMode) => {
    const win = window.open('', '_blank');
    setShowPdfModal(false);
    await renderPrintableNcertWindow(chapterData, { langMode: pdfLangMode }, win);
  };

  const renderSvgLab = (labKey, titleObj) => {
    const LabComp = NCERT_LAB_COMPONENTS[labKey];
    if (!LabComp) return null;

    return (
      <div className="my-5">
        <ProFeatureGate
          hasPassPro={hasPassPro}
          onOpenPassPro={onOpenPassPro}
          lang={lang}
          featureTitle={titleObj}
          featureSubtitle={{
            en: 'Interactive Pass Pro SVG Lab: tap parts, toggle solutions & master NCERT concepts visually.',
            hi: 'Pass Pro इंटरैक्टिव लैब: किसी भी भाग को टच करें, एनिमेशन चलाएं और 100% कॉन्सेप्ट पक्का करें।',
          }}
        >
          <Suspense
            fallback={
              <div className="rounded-2xl border border-[#E3EAF2] bg-white py-12 text-center text-xs font-bold text-[#5B6570]">
                {lang === 'hi' ? 'इंटरैक्टिव लैब लोड हो रही है...' : 'Loading Interactive SVG Lab...'}
              </div>
            }
          >
            <LabComp lang={lang} />
          </Suspense>
        </ProFeatureGate>
      </div>
    );
  };

  const handleLaunchChapterPyqCbt = () => {
    if (!hasPassPro) {
      onOpenPassPro();
      return;
    }
    if (!onStartChapterQuiz || !Array.isArray(chapterData.pyqBank) || chapterData.pyqBank.length === 0) return;
    const quiz = buildCustomTopicQuiz({
      examLabel: 'NCERT Pro Chapter Drill',
      subjectLabel: pickLocalized(chapterData.subjectLabel, lang) || 'General Science',
      chapterLabel: pickLocalized(chapterData.title, lang),
      topicLabel: pickLocalized(chapterData.title, 'en'),
      questions: chapterData.pyqBank,
      maxQuestions: chapterData.pyqBank.length,
    });
    onStartChapterQuiz(quiz, lang);
  };

  const showConcepts = activeSubTab === 'all' || activeSubTab === 'concepts';
  const showActivitiesAndTables = activeSubTab === 'all' || activeSubTab === 'activities';
  const showVisualsAndScientists = activeSubTab === 'all' || activeSubTab === 'visuals';
  const showExercisesAndCards = activeSubTab === 'all' || activeSubTab === 'exercises';
  const showPyqs = activeSubTab === 'all' || activeSubTab === 'pyqs';

  const pyqStats = chapterPyq.stats;

  return (
    <div ref={readerRootRef} className={`space-y-6 pb-56 md:pb-44 print:hidden ${reader.readerClassName}`} style={reader.readerStyle}>
      {/* Sticky Toolbar: Language + Read Depth + Revision + Pro A4 Booklet Export */}
      <div className="px-3 sm:px-4 py-3 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5F8FC] hover:bg-[#EEF3F9] border border-[#E3EAF2] text-xs font-bold text-[#243B53] cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? 'अध्याय' : 'Chapters'}</span>
            </button>
            <span className="text-sm sm:text-base font-extrabold text-[#102A43] truncate">
              {pickLocalized(chapterData.title, lang)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setLang((l) => (l === 'hi' ? 'en' : 'hi'))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EEF3F9] hover:bg-[#EEF3F9] border border-[#C9DCEC] text-[#102A43] text-xs font-extrabold cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'hi' ? 'अ -> English' : 'EN -> हिन्दी'}</span>
            </button>

            <FontSizeControl fontScale={reader.fontScale} onChange={reader.changeFontScale} lang={lang} />

            <button
              onClick={toggleRevised}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                isRevised
                  ? 'bg-[#1E7A46] text-white border-[#BFDCCB]'
                  : 'bg-[#F5F8FC] text-[#5B6570] border-[#E3EAF2] hover:border-[#BFDCCB]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isRevised ? (lang === 'hi' ? 'रिवाइज़्ड ✓' : 'Revised ✓') : lang === 'hi' ? 'रिवाइज़' : 'Mark Done'}</span>
            </button>

            <button
              onClick={() => (hasPassPro ? setShowPdfModal(true) : onOpenPassPro())}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#C24E0A] to-[#A84308] text-white text-xs font-extrabold cursor-pointer shadow-md "
            >
              {hasPassPro ? <Printer className="w-3.5 h-3.5" /> : <Crown className="w-3.5 h-3.5" />}
              <span>{hasPassPro ? (lang === 'hi' ? 'A4 E-Book PDF' : 'A4 PDF Studio') : lang === 'hi' ? 'Pro PDF' : 'Unlock PDF'}</span>
            </button>
          </div>
        </div>

        {/* Depth Selector & Live Topic Progress */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#E3EAF2]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-[#5B6570] mr-1">
              {lang === 'hi' ? 'अध्ययन मोड:' : 'Study Depth:'}
            </span>
            {[
              { id: 'all', en: '✨ Complete Lecture', hi: '✨ संपूर्ण क्लास नोट्स' },
              { id: 'easy', en: '📘 Concepts + Memory Keys', hi: '📘 शिक्षक व्याख्या + ट्रिक्स' },
              { id: 'ranker', en: '🎯 NCERT+ CBT Ranker', hi: '🎯 उच्च-स्तरीय CBT + Traps' },
              { id: 'traps_only', en: '⚡ Last-Night PYQ & Diagrams', hi: '⚡ लास्ट-नाइट चित्र व PYQ' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setDepthMode(m.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer border transition-all ${
                  depthMode === m.id
                    ? 'bg-[#C24E0A] text-white border-[#C9DCEC]'
                    : 'bg-[#F5F8FC] text-[#5B6570] border-[#E3EAF2] hover:border-[#E3EAF2]'
                }`}
              >
                {m[lang]}
              </button>
            ))}
          </div>

          {totalBlocks > 0 && (
            <div className="flex items-center gap-2 text-[11px] font-bold text-[#5B6570]">
              <span className="px-2 py-0.5 rounded-md bg-[#E7F3EC] text-[#1E7A46] border border-[#BFDCCB]">
                ✓ {doneCount}/{totalBlocks} {lang === 'hi' ? 'पूर्ण' : 'Done'}
              </span>
              {pinnedCount > 0 && (
                <span className="px-2 py-0.5 rounded-md bg-[#FFF3EC] text-[#B34700] border border-[#F5C6A8]">
                  ⭐ {pinnedCount} Imp
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <ResumeReadingBanner sectionTitle={reader.resumedSectionTitle} lang={lang} />

      <TopicNavBar
        topics={(chapterData.sections || []).map((sec) => ({
          id: sec.id,
          label: `${sec.number ? `${sec.number} ` : ''}${pickLocalized(sec.title, lang)}`,
        }))}
        activeIndex={topicNav.activeIndex}
        onSelect={(i) => { setActiveSubTab('all'); topicNav.scrollToTopic(i); }}
        isDone={isRevised}
        onToggleDone={toggleRevised}
      />

      {/* Hero Banner */}
      <div className="rounded-2xl border border-[#BFDCCB] bg-white overflow-hidden shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)]">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 p-5 sm:p-7 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <span className="inline-block px-3 py-1 rounded-full bg-[#E7F3EC] border border-[#BFDCCB] text-[#1E7A46] text-[11px] font-extrabold">
                {chapterData.sourceCode}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#102A43] leading-tight">
                {pickLocalized(chapterData.title, lang)}
              </h1>
              <p className="text-sm sm:text-base text-[#243B53] leading-relaxed">
                {pickLocalized(chapterData.subtitle, lang)}
              </p>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2">
              {[
                { val: chapterData.metrics?.pages ?? 0, en: 'Pages', hi: 'पृष्ठ' },
                { val: chapterData.activities?.length ?? 0, en: 'Activities', hi: 'क्रियाकलाप' },
                { val: chapterData.tables?.length ?? 0, en: 'Tables', hi: 'तालिकाएँ' },
                { val: chapterData.metrics?.svgLabs ?? 0, en: 'SVG Labs', hi: 'SVG लैब' },
                { val: chapterData.exercises?.length ?? 0, en: 'Exercises', hi: 'अभ्यास' },
                { val: chapterData.pyqBank?.length ?? 0, en: 'RRB PYQs', hi: 'रेलवे PYQ' },
              ].map((stat, idx) => (
                <div key={idx} className="p-2.5 rounded-xl bg-[#F5F8FC] border border-[#E3EAF2] text-center">
                  <div className="text-base font-extrabold text-[#102A43]">{stat.val}</div>
                  <div className="text-[11px] text-[#5B6570] font-bold">{stat[lang]}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 relative bg-white min-h-[220px]">
            {chapterData.hero?.imageUrl && (
              <img src={chapterData.hero.imageUrl} alt={pickLocalized(chapterData.title, lang)} className="w-full h-full object-cover max-h-80 lg:max-h-full" />
            )}
            <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-black/80 via-black/50 to-transparent">
              <p className="text-xs text-white leading-snug">{pickLocalized(chapterData.hero?.caption, lang)}</p>
            </div>
          </div>
        </div>

        {/* 60-Second Rapid Cheat Sheet */}
        <div className="border-t border-[#E3EAF2] p-4 sm:p-6 bg-[#F5F8FC]">
          <div className="rounded-2xl bg-gradient-to-br from-[#C24E0A] via-white to-white border border-[#C9DCEC] p-4 sm:p-5">
            <div className="text-sm font-extrabold text-[#102A43] flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-[#B34700]" />
              <span>{lang === 'hi' ? '60-सेकंड परीक्षा सुपर-रिवीजन (पूरा निचोड़)' : '60-Second Rapid Exam Summary'}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(chapterData.quickRevision60Sec || []).map((bullet, i) => (
                <div key={i} className="flex items-start gap-2.5 text-[14px] sm:text-[15px] text-[#243B53] leading-relaxed bg-[#F5F8FC] p-3 rounded-xl border border-[#E3EAF2]">
                  <span className="text-[#102A43] font-extrabold shrink-0">{i + 1}.</span>
                  <RichHighlightText text={pickLocalized(bullet, lang)} />
                </div>
              ))}
            </div>
          </div>

          {/* Chapter Blueprint Mind-Map & RRB Sub-Topic Weightage Radar */}
          {(chapterInfographic || chapterData.blueprintSvgKey || Array.isArray(chapterData.weightageBars)) && (
            <div className="mt-4 space-y-3">
              {chapterInfographic && (
                <InfographicTemplateSVG
                  spec={chapterInfographic}
                  lang={lang}
                  badgeLabel={lang === 'hi' ? 'विज़ुअल अध्याय इन्फोग्राफिक (4-मोड)' : 'Visual Chapter Infographic'}
                />
              )}
              {chapterData.blueprintSvgKey && (
                <SectionFlowDiagramSVG flowKey={chapterData.blueprintSvgKey} lang={lang} />
              )}
              {Array.isArray(chapterData.weightageBars) && (
                <div className="p-3.5 rounded-2xl bg-[#F5F8FC] border border-[#E3EAF2] space-y-2.5">
                  <div className="text-xs font-extrabold text-[#102A43] flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4" />
                    <span>{lang === 'hi' ? 'RRB CBT परीक्षा भार विश्लेषण (पिछले प्रश्न-पत्रों पर आधारित)' : 'RRB CBT Weightage Radar (Based on Shift PYQs)'}</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {chapterData.weightageBars.map((w, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-[#F5F8FC] border border-[#E3EAF2] space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold text-[#102A43]">
                          <span className="truncate pr-2">{pickLocalized(w.label, lang)}</span>
                          <span className="text-[#102A43] font-extrabold shrink-0">{w.pct}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-[#E3EAF2] overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-[#C24E0A] to-[#A84308]" style={{ width: `${w.pct}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Section Filter Pills */}
      <div className="flex overflow-x-auto no-scrollbar gap-2 py-1">
        {[
          { id: 'all', en: 'All Content (Complete NCERT+)', hi: 'संपूर्ण नोट्स (100% क्रमवार)' },
          { id: 'concepts', en: 'Concepts + Diagrams + Tricks', hi: 'संपूर्ण व्याख्या + चित्र + सूत्र' },
          { id: 'activities', en: `Activities (${chapterData.activities?.length ?? 0}) & Tables`, hi: `क्रियाकलाप (${chapterData.activities?.length ?? 0}) व तालिकाएँ` },
          { id: 'visuals', en: 'Microscopy & Scientists', hi: 'असली चित्र व वैज्ञानिक' },
          { id: 'exercises', en: `Exercises (${chapterData.exercises?.length ?? 0}) & Flashcards`, hi: `अभ्यास (${chapterData.exercises?.length ?? 0}) व फ्लैशकार्ड` },
          { id: 'pyqs', en: `All ${chapterData.pyqBank?.length ?? 0} RRB PYQs`, hi: `सभी ${chapterData.pyqBank?.length ?? 0} रेलवे PYQ` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer border transition-all ${
              activeSubTab === tab.id
                ? 'bg-[#C24E0A] text-white border-[#C9DCEC] shadow-md'
                : 'bg-white text-[#5B6570] border-[#E3EAF2] hover:border-[#C9DCEC]'
            }`}
          >
            {tab[lang]}
          </button>
        ))}
      </div>

      {/* 1. CONCEPTS, DESI INTUITION, FLOWCHARTS, REAL IMAGES, MNEMONICS & INLINE PYQs */}
      {showConcepts && (
        <div className="space-y-7">
          {chapterData.sections.map((sec) => (
            <section key={sec.id} data-rp-section={sec.id} data-rp-section-title={pickLocalized(sec.title, lang)} className="scroll-mt-48 rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] p-4 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E3EAF2]">
                <div className="flex items-center gap-3">
                  <span className="px-3 py-1 rounded-xl bg-[#C24E0A] text-white text-xs font-extrabold">
                    {sec.number}
                  </span>
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#102A43]">{pickLocalized(sec.title, lang)}</h2>
                </div>
                <span className="text-xs font-bold text-[#5B6570]">{pickLocalized(sec.summaryTag, lang)}</span>
              </div>

              {sec.flowDiagramKey && <SectionFlowDiagramSVG flowKey={sec.flowDiagramKey} lang={lang} />}

              {sec.realImage && (sec.realImage.url || sec.realImage.imageUrl) && (
                <ProFeatureGate
                  hasPassPro={hasPassPro}
                  onOpenPassPro={onOpenPassPro}
                  lang={lang}
                  featureTitle={sec.realImage.title || sec.title}
                  featureSubtitle={{
                    en: 'Unlock crisp authentic laboratory micrographs & scientific archival visual plates.',
                    hi: 'असली प्रयोगशाला माइक्रोस्कोप चित्र और ऐतिहासिक वैज्ञानिक फोटो अनलॉक करें।',
                  }}
                >
                  <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#E3EAF2] space-y-2.5">
                    {pickLocalized(sec.realImage.title, lang) && (
                      <div className="text-xs sm:text-sm font-extrabold text-[#B34700]">{pickLocalized(sec.realImage.title, lang)}</div>
                    )}
                    <img
                      src={sec.realImage.url || sec.realImage.imageUrl}
                      alt={pickLocalized(sec.realImage.title, lang) || pickLocalized(sec.title, lang)}
                      onClick={() =>
                        setZoomedVisual({
                          imageUrl: sec.realImage.url || sec.realImage.imageUrl,
                          title: sec.realImage.title || sec.title,
                          figRef: { en: `NCERT Sec ${sec.number}`, hi: `NCERT भाग ${sec.number}` },
                          hotspots: sec.realImage.caption ? [sec.realImage.caption] : [],
                        })
                      }
                      className="w-full max-h-72 object-contain rounded-xl bg-[#F5F8FC] border border-[#E3EAF2] cursor-pointer hover:brightness-110"
                    />
                    {pickLocalized(sec.realImage.caption, lang) && (
                      <p className="text-xs sm:text-[13px] text-[#5B6570] leading-relaxed">{pickLocalized(sec.realImage.caption, lang)}</p>
                    )}
                  </div>
                </ProFeatureGate>
              )}

              <div className="space-y-6">
                {(sec.blocks || []).map((blk, bIdx) => {
                  const blockId = `${sec.id}_${bIdx}`;
                  const isBlkDone = Boolean(chapterMastery.done?.[blockId]);
                  const isBlkPinned = Boolean(chapterMastery.pinned?.[blockId]);
                  const blkHeading = blk.heading || blk.title || { en: '', hi: '' };
                  const isMnemonicBlk = blk.type === 'mnemonic' || blk.type === 'viralTrick';
                  const conceptBody = !isMnemonicBlk ? (blk.conceptStory || blk.desiIntuition || blk.content) : null;
                  const mnemonicBody = blk.viralTrick || (isMnemonicBlk ? (blk.content || blk.conceptStory || blk.desiIntuition) : null);

                  return (
                    <div
                      key={bIdx}
                      className={`p-4 sm:p-6 rounded-2xl bg-white border space-y-4 transition-colors ${
                        isBlkPinned ? 'border-[#F5C6A8] shadow-lg ' : 'border-[#E3EAF2]'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className={`text-base sm:text-lg font-extrabold flex items-center gap-2 ${isMnemonicBlk ? 'text-[#B34700]' : 'text-[#1E7A46]'}`}>
                          {isMnemonicBlk ? <Lightbulb className="w-5 h-5 shrink-0" /> : <BookOpen className="w-5 h-5 shrink-0" />}
                          <span>{pickLocalized(blkHeading, lang)}</span>
                        </h3>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              toggleBlockFlag(blockId, 'pinned', {
                                sectionId: sec.id,
                                sectionTitle: pickLocalized(sec.title, lang),
                                title: pickLocalized(blkHeading, lang),
                                snippet: cleanSnippet(
                                  pickLocalized(conceptBody || mnemonicBody, lang) ||
                                    (Array.isArray(blk.bullets) ? pickLocalized(blk.bullets[0], lang) : '')
                                ),
                              })
                            }
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                              isBlkPinned
                                ? 'bg-[#FFF3EC] border-[#F5C6A8] text-[#B34700]'
                                : 'bg-[#F5F8FC] border-[#E3EAF2] text-[#5B6570] hover:text-[#B34700]'
                            }`}
                          >
                            <Bookmark className="w-3 h-3" />
                            <span>{isBlkPinned ? (lang === 'hi' ? 'महत्वपूर्ण ★' : 'Pinned ★') : 'Imp'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleBlockFlag(blockId, 'done')}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                              isBlkDone
                                ? 'bg-[#E7F3EC] border-[#BFDCCB] text-[#1E7A46]'
                                : 'bg-[#F5F8FC] border-[#E3EAF2] text-[#5B6570] hover:text-[#1E7A46]'
                            }`}
                          >
                            <Check className="w-3 h-3" />
                            <span>{isBlkDone ? (lang === 'hi' ? 'पूर्ण' : 'Done') : lang === 'hi' ? 'पढ़ा' : 'Mark'}</span>
                          </button>
                        </div>
                      </div>

                      {/* Layer 1: Full Classroom Teacher Explanation */}
                      {conceptBody && depthMode !== 'ranker' && depthMode !== 'traps_only' && (
                        <div className="p-3.5 sm:p-4 rounded-2xl bg-[#E7F3EC] border border-[#BFDCCB] text-[15px] sm:text-base text-[#1E7A46] leading-relaxed whitespace-pre-line">
                          <span className="inline-block text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#E7F3EC] text-[#1E7A46] border border-[#BFDCCB] mb-1.5">
                            {lang === 'hi' ? '📘 शिक्षक व्याख्या (Concept Clarity)' : '📘 Teacher Explanation (Mechanism & Why)'}
                          </span>
                          <div>
                            <RichHighlightText text={pickLocalized(conceptBody, lang)} />
                          </div>
                        </div>
                      )}

                      {/* Layer 2: Structured Highlighted Facts + Bilingual Terms */}
                      {Array.isArray(blk.bullets) && depthMode !== 'traps_only' && (
                        <ul className="space-y-3 pl-1">
                          {blk.bullets.map((bullet, k) => (
                            <li key={k} className="flex items-start gap-2.5 text-[15px] sm:text-base text-[#243B53] leading-7">
                              <span className="mt-2.5 w-2 h-2 rounded-full bg-[#C24E0A] shrink-0" />
                              <div>
                                <RichHighlightText text={pickLocalized(bullet, lang)} />
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}

                      {/* Block-Level Crisp Labeled Vector Plate (Synced with Light PDF Print!) */}
                      {blk.diagramKey && <SectionFlowDiagramSVG flowKey={blk.diagramKey} lang={lang} />}

                      {/* Contextual Real Public-Domain / CC0 Microscope & Historical Images */}
                      {blk.realImage && (
                        <ProFeatureGate
                          hasPassPro={hasPassPro}
                          onOpenPassPro={onOpenPassPro}
                          lang={lang}
                          featureTitle={blk.realImage.title}
                          featureSubtitle={{
                            en: 'Unlock crisp authentic laboratory micrographs & scientific archival visual plates.',
                            hi: 'असली प्रयोगशाला माइक्रोस्कोप चित्र और ऐतिहासिक वैज्ञानिक फोटो अनलॉक करें।',
                          }}
                        >
                          <div className="p-3.5 sm:p-4 rounded-2xl bg-[#F5F8FC] border border-[#E3EAF2] space-y-2.5">
                            <div className="text-xs sm:text-sm font-extrabold text-[#B34700]">{pickLocalized(blk.realImage.title, lang)}</div>
                            <div className={`grid gap-3 ${blk.realImage.secondaryUrl ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
                              <img
                                src={blk.realImage.url}
                                alt={pickLocalized(blk.realImage.title, lang)}
                                onClick={() => setZoomedVisual({ imageUrl: blk.realImage.url, title: blk.realImage.title, figRef: { en: 'Real Microscopy / Historical Asset', hi: 'असली प्रयोगशाला चित्र' }, hotspots: blk.realImage.caption ? [blk.realImage.caption] : [] })}
                                className="w-full max-h-64 object-contain rounded-xl bg-[#F5F8FC] border border-[#E3EAF2] cursor-pointer hover:brightness-110"
                              />
                              {blk.realImage.secondaryUrl && (
                                <img
                                  src={blk.realImage.secondaryUrl}
                                  alt="Comparison view"
                                  onClick={() => setZoomedVisual({ imageUrl: blk.realImage.secondaryUrl, title: blk.realImage.title, figRef: { en: 'Real Comparison Image', hi: 'तुलनात्मक चित्र' }, hotspots: blk.realImage.caption ? [blk.realImage.caption] : [] })}
                                  className="w-full max-h-64 object-contain rounded-xl bg-[#F5F8FC] border border-[#E3EAF2] cursor-pointer hover:brightness-110"
                                />
                              )}
                            </div>
                            <p className="text-xs sm:text-[13px] text-[#5B6570] leading-relaxed">{pickLocalized(blk.realImage.caption, lang)}</p>
                          </div>
                        </ProFeatureGate>
                      )}

                      {/* Exam Memory Key Card */}
                      {mnemonicBody && (
                        <div className="p-3.5 sm:p-4 rounded-2xl bg-[#FFF3EC] border border-[#F5C6A8] text-[14.5px] sm:text-[15px] text-[#B34700] leading-relaxed whitespace-pre-line">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#FFF3EC] text-[#B34700] mb-1.5">
                            <Lightbulb className="w-3.5 h-3.5" />
                            <span>{lang === 'hi' ? '🧠 परीक्षा स्मृति सूत्र (Exam Memory Key)' : '🧠 Exam Memory Key / Mnemonic'}</span>
                          </span>
                          <div>
                            <RichHighlightText text={pickLocalized(mnemonicBody, lang)} />
                          </div>
                        </div>
                      )}

                      {/* Layer 3: NCERT+ CBT Edge */}
                      {blk.topperEdge && depthMode !== 'easy' && depthMode !== 'traps_only' && (
                        <div className="p-3.5 sm:p-4 rounded-2xl bg-[#EFEDFB] border border-[#D6D0F5] text-[14.5px] sm:text-[15px] text-[#5B4CAD] leading-relaxed whitespace-pre-line">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#EFEDFB] text-[#5B4CAD] mb-1.5">
                            <Star className="w-3.5 h-3.5" />
                            <span>{lang === 'hi' ? '🎯 NCERT+ एवं CBT उच्च-स्तरीय बिंदु' : '🎯 NCERT+ & Railway CBT Edge'}</span>
                          </span>
                          <div>
                            <RichHighlightText text={pickLocalized(blk.topperEdge, lang)} />
                          </div>
                        </div>
                      )}

                      {/* Layer 4: Common Negative Marking Trap Alert (-0.33 Trap) */}
                      {blk.trapAlert && depthMode !== 'easy' && (
                        <div className="p-3.5 sm:p-4 rounded-2xl bg-[#FBEDEB] border border-[#EFC4C0] text-[14.5px] sm:text-[15px] text-[#B42318] leading-relaxed">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#FBEDEB] text-[#B42318] mb-1.5">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>{lang === 'hi' ? '⚠️ -0.33 Trap Alert (परीक्षा में सावधानी)' : '⚠️ -0.33 Exam Trap Alert'}</span>
                          </span>
                          <div>
                            <RichHighlightText text={pickLocalized(blk.trapAlert, lang)} />
                          </div>
                        </div>
                      )}

                      {/* Concept -> Immediate Inline Dated RRB PYQ(s) */}
                    {Array.isArray(blk.inlinePyqIds) && blk.inlinePyqIds.length > 0 && (
                      <div className="space-y-3 pt-1">
                        {blk.inlinePyqIds.map((pid) => {
                          const pq = pyqLookup.get(pid);
                          if (!pq) return null;
                          const picked = pyqAnswers[pq.id];
                          const isAns = picked !== undefined;
                          return (
                            <div key={pq.id} className="p-3.5 sm:p-4 rounded-2xl bg-[#EEF3F9] border border-[#C9DCEC] space-y-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#EEF3F9] text-[#102A43] border border-[#C9DCEC]">
                                  <Zap className="w-3 h-3 text-[#B34700]" />
                                  <span>{lang === 'hi' ? `सीधा परीक्षा प्रश्न • ${pq.examTag}` : `Instant PYQ • ${pq.examTag}`}</span>
                                </span>
                              </div>
                              <p className="text-sm sm:text-[15px] font-bold text-[#102A43] leading-relaxed">
                                <MathText text={pickLocalized(pq.question, lang)} />
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {pickLocalizedArray(pq.options, lang).map((opt, oIdx) => {
                                  const isCorr = oIdx === pq.correctIndex;
                                  const isPick = picked === oIdx;
                                  let cls = 'bg-[#F5F8FC] border-[#E3EAF2] text-[#243B53] hover:border-[#C9DCEC]';
                                  if (isAns) {
                                    if (isCorr) cls = 'bg-[#E7F3EC] border-[#BFDCCB] text-[#1E7A46] font-bold';
                                    else if (isPick) cls = 'bg-[#FBEDEB] border-[#EFC4C0] text-[#B42318]';
                                    else cls = 'bg-[#F5F8FC] border-[#E3EAF2] text-[#5B6570]';
                                  }
                                  return (
                                    <button
                                      key={oIdx}
                                      onClick={() => chapterPyq.answer(pq, oIdx)}
                                      className={`px-3 py-2 rounded-xl border text-left text-xs sm:text-sm transition-all cursor-pointer ${cls}`}
                                    >
                                      <span className="font-extrabold mr-1.5">{String.fromCharCode(65 + oIdx)}.</span>
                                      <span>{opt}</span>
                                    </button>
                                  );
                                })}
                              </div>
                              {isAns && (
                                <div className="p-2.5 rounded-xl bg-[#E7F3EC] border border-[#BFDCCB] text-xs sm:text-sm text-[#1E7A46] leading-relaxed">
                                  <MathText text={pickLocalized(pq.solution, lang)} />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
                })}
              </div>

              {sec.svgLab && renderSvgLab(sec.svgLab, sec.svgLabTitle)}
            </section>
          ))}

          {/* Confusion Breaker VS Cards */}
          {Array.isArray(chapterData.confusionBreakers) && (
            <div className="rounded-2xl bg-white border border-[#EFC4C0] p-5 sm:p-7 space-y-4">
              <div className="flex items-center gap-2 text-[#B42318] font-extrabold text-base sm:text-lg">
                <GitBranch className="w-5 h-5" />
                <span>{lang === 'hi' ? 'अक्सर ग़लत होने वाले जोड़े (-0.33 Marks बचाएं!)' : 'High-Frequency Confusion Breakers (Save -0.33 Marks!)'}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {chapterData.confusionBreakers.map((cb, idx) => {
                  const { heading, isTrapPair, leftCard, rightCard } = normalizeConfusionBreaker(cb);
                  return (
                    <div key={idx} className="p-4 rounded-2xl bg-white border border-[#E3EAF2] space-y-2.5">
                      <div className="text-sm font-extrabold text-[#B34700]">
                        <RichHighlightText text={pickLocalized(heading, lang)} />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm">
                        <div className="p-2.5 rounded-xl bg-[#EEF3F9] border border-[#C9DCEC] text-[#243B53] leading-relaxed space-y-1">
                          {isTrapPair && (
                            <div className="text-[10px] font-extrabold uppercase text-[#1E7A46]">
                              {lang === 'hi' ? '✅ सही नियम (Fact)' : '✅ Correct Rule'}
                            </div>
                          )}
                          <div>
                            <RichHighlightText text={pickLocalized(leftCard, lang)} />
                          </div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-[#FBEDEB] border border-[#EFC4C0] text-[#243B53] leading-relaxed space-y-1">
                          {isTrapPair && (
                            <div className="text-[10px] font-extrabold uppercase text-[#B42318]">
                              {lang === 'hi' ? '⚠️ भ्रम / Trap' : '⚠️ Common Trap'}
                            </div>
                          )}
                          <div>
                            <RichHighlightText text={pickLocalized(rightCard, lang)} />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. ACTIVITIES & DATA TABLES */}
      {showActivitiesAndTables && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white border border-[#BFDCCB] p-5 sm:p-7 space-y-4">
            <div className="flex items-center gap-2 text-[#1E7A46] font-extrabold text-base sm:text-lg">
              <FlaskConical className="w-5 h-5" />
              <span>
                {lang === 'hi'
                  ? `सभी ${(chapterData.activities || []).length} NCERT क्रियाकलाप (प्रयोग सारांश)`
                  : `All ${(chapterData.activities || []).length} NCERT Activities Lab Manual`}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {(chapterData.activities || []).map((act, actIdx) => {
                const actNum = act.num ?? (typeof act.id === 'string' ? act.id.replace(/^act-/i, '').replace(/-/g, '.') : String(actIdx + 1));
                const actKey = act.num ?? act.id ?? actIdx;
                const actSteps = act.steps || act.setup;
                const actTakeaway = act.examTakeaway || act.observation;
                const pred = act.predictQuestion;
                const predPrompt = pred?.prompt || pred?.question;

                return (
                  <div key={actKey} className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E3EAF2] space-y-3">
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#E7F3EC] text-[#1E7A46] border border-[#BFDCCB] text-xs font-extrabold">
                      {lang === 'hi' ? `क्रियाकलाप ${actNum}` : `Activity ${actNum}`}
                    </span>
                    <h3 className="text-base font-extrabold text-[#102A43]">{pickLocalized(act.title, lang)}</h3>
                    {pickLocalized(act.materials, lang) && (
                      <div className="text-xs sm:text-sm text-[#B34700] font-semibold">
                        {lang === 'hi' ? 'सामग्री: ' : 'Materials: '}
                        {pickLocalized(act.materials, lang)}
                      </div>
                    )}
                    {pickLocalized(actSteps, lang) && (
                      <div className="text-sm text-[#243B53] leading-relaxed whitespace-pre-line">
                        <RichHighlightText text={pickLocalized(actSteps, lang)} />
                      </div>
                    )}
                    {pickLocalized(actTakeaway, lang) && (
                      <div className="p-3 rounded-xl bg-[#E7F3EC] border border-[#BFDCCB] text-sm text-[#1E7A46] leading-relaxed">
                        <span className="font-extrabold text-[#1E7A46] block text-xs uppercase mb-0.5">
                          {lang === 'hi' ? '🎯 परीक्षा निष्कर्ष' : '🎯 Exam Takeaway'}
                        </span>
                        <RichHighlightText text={pickLocalized(actTakeaway, lang)} />
                      </div>
                    )}

                    {/* Interactive 1-Tap Activity Observation Predictor */}
                    {pred && predPrompt && (
                      <div className="p-3 rounded-xl bg-[#EEF3F9] border border-[#C9DCEC] space-y-2">
                        <div className="text-[11px] font-extrabold text-[#102A43] uppercase">
                          {lang === 'hi' ? '🔬 प्रयोग पूर्वानुमान (बताइए आगे क्या होगा?)' : '🔬 Lab Observation Predictor'}
                        </div>
                        <div className="text-xs font-bold text-[#102A43]">{pickLocalized(predPrompt, lang)}</div>
                        <div className="flex flex-wrap gap-1.5">
                          {pickLocalizedArray(pred.options, lang).map((opt, oIdx) => {
                            const picked = activityPredictions[actKey];
                            const isDone = picked !== undefined;
                            const isCorr = oIdx === pred.correctIndex;
                            let bCls = 'bg-[#F5F8FC] border-[#E3EAF2] text-[#5B6570] hover:border-[#C9DCEC]';
                            if (isDone) {
                              if (isCorr) bCls = 'bg-[#E7F3EC] border-[#BFDCCB] text-[#1E7A46] font-bold';
                              else if (picked === oIdx) bCls = 'bg-[#FBEDEB] border-[#EFC4C0] text-[#B42318]';
                            }
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() => setActivityPredictions((p) => ({ ...p, [actKey]: oIdx }))}
                                className={`px-2.5 py-1 rounded-lg border text-[11px] cursor-pointer transition-all ${bCls}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {activityPredictions[actKey] !== undefined && pickLocalized(pred.reason, lang) && (
                          <p className="text-[11px] text-[#1E7A46] leading-snug pt-0.5">
                            <RichHighlightText text={pickLocalized(pred.reason, lang)} />
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#C9DCEC] p-5 sm:p-7 space-y-5">
            <div className="flex items-center gap-2 text-[#102A43] font-extrabold text-base sm:text-lg">
              <Table2 className="w-5 h-5" />
              <span>{lang === 'hi' ? 'पूर्ण NCERT तालिकाएँ & मास्टर तुलना सारणी' : 'Complete NCERT & Master Tables'}</span>
            </div>

            {(chapterData.tables || []).map((tbl) => (
              <div key={tbl.id} className="space-y-2">
                <h3 className="text-sm sm:text-base font-extrabold text-[#102A43]">{pickLocalized(tbl.title, lang)}</h3>
                <div className="overflow-x-auto rounded-2xl border border-[#E3EAF2] -mx-1 px-0 sm:mx-0" tabIndex={0} aria-label="Table, scroll horizontally">
                  <table className="w-full min-w-[520px] text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="bg-[#EEF3F9] border-b border-[#E3EAF2]">
                        {pickLocalizedArray(tbl.headers, lang).map((h, i) => (
                          <th key={i} className="px-3.5 py-3 font-extrabold text-[#102A43] whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E3EAF2] bg-white">
                      {(tbl.rows || []).map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-white">
                          {(Array.isArray(row) ? row : []).map((cell, cIdx) => (
                            <td key={cIdx} className={`px-3.5 py-3 leading-relaxed ${cIdx === 0 ? 'font-bold text-[#102A43]' : 'text-[#243B53]'}`}>
                              <MathText text={typeof cell === 'object' ? pickLocalized(cell, lang) : String(cell)} />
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
        </div>
      )}

      {/* 3. GENERATED HD STUDIO VISUALS + REAL SCIENTIFIC PORTRAITS */}
      {showVisualsAndScientists && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white border border-[#F5C6A8] p-5 sm:p-7 space-y-4">
            <h2 className="text-base sm:text-lg font-extrabold text-[#B34700] flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              <span>{lang === 'hi' ? 'HD स्टूडियो प्रयोग चित्र (ज़ूम करने के लिए टैप करें)' : 'HD Generated Studio Visuals (Tap to Zoom)'}</span>
            </h2>

            <ProFeatureGate
              hasPassPro={hasPassPro}
              onOpenPassPro={onOpenPassPro}
              lang={lang}
              featureTitle={{ en: 'HD Microscopy & Lab Gallery', hi: 'HD माइक्रोस्कोपी गैलरी अनलॉक करें' }}
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {(chapterData.visualGallery || []).map((vis) => (
                  <div key={vis.id} className="rounded-2xl bg-white border border-[#E3EAF2] overflow-hidden flex flex-col">
                    <button type="button" onClick={() => setZoomedVisual(vis)} aria-label={pickLocalized(vis.title, lang)} className="relative group cursor-pointer touch-manipulation aspect-video bg-[#F5F8FC] overflow-hidden block w-full text-left">
                      <img src={vis.imageUrl} alt={pickLocalized(vis.title, lang)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/75 border border-[#E3EAF2] text-[10px] font-extrabold text-[#B34700]">
                        {pickLocalized(vis.figRef, lang)}
                      </div>
                      <span aria-hidden="true" className="absolute bottom-2.5 right-2.5 p-1.5 rounded-lg bg-black/75 text-white border border-[#E3EAF2]">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </span>
                    </button>
                    <div className="p-4 space-y-2 flex-1">
                      <h3 className="text-sm font-extrabold text-[#102A43] leading-snug">{pickLocalized(vis.title, lang)}</h3>
                      <div className="space-y-1.5">
                        {(vis.hotspots || []).map((hs, i) => (
                          <div key={i} className="text-xs sm:text-sm text-[#5B6570] leading-relaxed flex items-start gap-1.5">
                            <span className="text-[#102A43] font-extrabold">•</span>
                            <RichHighlightText text={pickLocalized(hs, lang)} />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ProFeatureGate>
          </div>

          <div className="rounded-2xl bg-white border border-[#E3EAF2] p-5 sm:p-7 space-y-4">
            <h2 className="text-base sm:text-lg font-extrabold text-[#102A43] flex items-center gap-2">
              <Award className="w-5 h-5 text-[#B34700]" />
              <span>{lang === 'hi' ? 'महान वैज्ञानिक एवं खोजें (असली ऐतिहासिक पोर्ट्रेट)' : 'Landmark Pioneers & Discoveries'}</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {(chapterData.pioneers || []).map((p, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-white border border-[#E3EAF2] space-y-3">
                  <div className="flex items-center gap-3">
                    {p.photoUrl && (
                      <img src={p.photoUrl} alt={pickLocalized(p.name, lang)} className="w-14 h-14 rounded-2xl object-cover border border-[#F5C6A8] shrink-0 bg-[#F5F8FC]" />
                    )}
                    <div className="min-w-0">
                      <span className="inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#FFF3EC] text-[#B34700] border border-[#F5C6A8]">
                        {pickLocalized(p.badge, lang)}
                      </span>
                      <h3 className="text-sm font-extrabold text-[#102A43] mt-1 leading-snug">{pickLocalized(p.name, lang)}</h3>
                      <div className="text-[11px] text-[#5B6570]">{pickLocalized(p.country, lang)}</div>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#243B53] leading-relaxed">
                    <RichHighlightText text={pickLocalized(p.fact, lang)} />
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. EXERCISES & FLASHCARDS */}
      {showExercisesAndCards && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white border border-[#D6D0F5] p-5 sm:p-7 space-y-4">
            <h2 className="text-base sm:text-lg font-extrabold text-[#5B4CAD] flex items-center gap-2">
              <Layers className="w-5 h-5" />
              <span>{lang === 'hi' ? 'एक्टिव रिकॉल फ्लैशकार्ड्स (टैप करके उत्तर देखें)' : 'Active Recall Flip Flashcards'}</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {(chapterData.flashcards || []).map((card, i) => {
                const flipped = Boolean(flippedCards[i]);
                return (
                  <button
                    key={i}
                    onClick={() => setFlippedCards((prev) => ({ ...prev, [i]: !prev[i] }))}
                    className={`text-left p-4 rounded-2xl border min-h-[130px] flex flex-col justify-between transition-all cursor-pointer ${
                      flipped ? 'bg-[#E7F3EC] border-[#BFDCCB] text-[#1E7A46]' : 'bg-white border-[#E3EAF2] hover:border-[#D6D0F5] text-[#102A43]'
                    }`}
                  >
                    <span className="text-[11px] font-extrabold uppercase text-[#5B4CAD]">
                      {flipped ? (lang === 'hi' ? 'उत्तर ✓' : 'Answer ✓') : lang === 'hi' ? `कार्ड #${i + 1} • टैप करें` : `Card #${i + 1} • Flip`}
                    </span>
                    <div className="text-sm font-bold leading-relaxed my-1">
                      <MathText text={pickLocalized(flipped ? card.back : card.front, lang)} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E3EAF2] p-5 sm:p-7 space-y-3">
            <h2 className="text-base sm:text-lg font-extrabold text-[#102A43] flex items-center gap-2">
              <HelpCircle className="w-5 h-5" />
              <span>{lang === 'hi' ? `पाठ्यपुस्तक "सोचिए और बताइए" (${(chapterData.inTextQuestions || []).length} हल सहित)` : `NCERT In-Text Think & Answer (All ${(chapterData.inTextQuestions || []).length})`}</span>
            </h2>
            <div className="space-y-2.5">
              {(chapterData.inTextQuestions || []).map((item, i) => {
                const open = expandedInText[i] ?? true;
                return (
                  <div key={i} className="rounded-2xl bg-white border border-[#E3EAF2] overflow-hidden">
                    <button
                      onClick={() => setExpandedInText((p) => ({ ...p, [i]: !open }))}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div className="text-sm sm:text-base font-bold text-[#102A43]">
                        <span className="text-[#102A43] mr-2">[{item.num}]</span>
                        <MathText text={pickLocalized(item.q, lang)} />
                      </div>
                      {open ? <ChevronUp className="w-4 h-4 text-[#5B6570] shrink-0" /> : <ChevronDown className="w-4 h-4 text-[#5B6570] shrink-0" />}
                    </button>
                    {open && (
                      <div className="px-4 pb-3.5 pt-2 text-sm text-[#243B53] leading-relaxed border-t border-[#E3EAF2]">
                        <RichHighlightText text={pickLocalized(item.a, lang)} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-white border border-[#E3EAF2] p-5 sm:p-7 space-y-3">
            <h2 className="text-base sm:text-lg font-extrabold text-[#102A43] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#1E7A46]" />
              <span>{lang === 'hi' ? `सभी ${(chapterData.exercises || []).length} NCERT अभ्यास प्रश्न (संपूर्ण सरल हल)` : `All ${(chapterData.exercises || []).length} Solved NCERT Exercises`}</span>
            </h2>
            <div className="space-y-2.5">
              {(chapterData.exercises || []).map((ex) => {
                const open = expandedEx[ex.num] ?? ex.num <= 4;
                return (
                  <div key={ex.num} className="rounded-2xl bg-white border border-[#E3EAF2] overflow-hidden">
                    <button
                      onClick={() => setExpandedEx((p) => ({ ...p, [ex.num]: !open }))}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#F5F8FC]"
                    >
                      <div className="text-sm sm:text-base font-bold text-[#102A43]">
                        <span className="text-[#1E7A46] font-extrabold mr-2">Q{ex.num}.</span>
                        <MathText text={pickLocalized(ex.q, lang)} />
                      </div>
                      {open ? <ChevronUp className="w-4 h-4 text-[#5B6570] shrink-0" /> : <ChevronDown className="w-4 h-4 text-[#5B6570] shrink-0" />}
                    </button>
                    {open && (
                      <div className="px-4 pb-4 pt-2 text-sm text-[#1E7A46] leading-relaxed border-t border-[#E3EAF2] bg-[#E7F3EC]">
                        <RichHighlightText text={pickLocalized(ex.a, lang)} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 5. COMPLETE 18-Q RRB PYQ DRILL & LIVE CBT LAUNCHER */}
      {showPyqs && (
        <div className="rounded-2xl bg-white border border-[#F5C6A8] p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E3EAF2]">
            <div>
              <h2 className="text-base sm:text-xl font-extrabold text-[#B34700] flex items-center gap-2">
                <Zap className="w-5 h-5" />
                <span>{lang === 'hi' ? `अध्याय के सभी ${(chapterData.pyqBank || []).length} रेलवे PYQs (CBT टेस्ट मोड)` : `All ${(chapterData.pyqBank || []).length} Verified Railway PYQs`}</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#5B6570] mt-0.5">
                {lang === 'hi' ? 'RRB Group D, ALP, Technician Gr-III व NTPC से सत्यापित प्रश्न' : 'Verified from RRB Group D, ALP, Tech Gr-III & NTPC CBT shifts'}
              </p>
            </div>

            <button
              onClick={handleLaunchChapterPyqCbt}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#C24E0A] to-[#A84308] hover:brightness-105 text-white font-extrabold text-xs sm:text-sm shadow-lg cursor-pointer"
            >
              {hasPassPro ? <Play className="w-4 h-4 fill-white" /> : <Crown className="w-4 h-4 fill-white" />}
              <span>{lang === 'hi' ? `लाइव ${(chapterData.pyqBank || []).length}-Q Chapter CBT दें` : `Launch ${(chapterData.pyqBank || []).length}-Q Chapter CBT`}</span>
            </button>
          </div>

          <ChapterPyqProgressBar stats={pyqStats} onReset={chapterPyq.reset} lang={lang} />
          {(() => {
            const bank = chapterData.pyqBank || [];
            const freeCount = hasPassPro ? bank.length : Math.min(5, bank.length);
            const renderList = (list, offset) => (
            <div className="space-y-4">
              {list.map((pq, idx) => {
                const picked = pyqAnswers[pq.id];
                const isAnswered = picked !== undefined;
                return (
                  <div key={pq.id} className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E3EAF2] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#FFF3EC] text-[#B34700] border border-[#F5C6A8]">
                        {pq.examTag}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <span className="text-xs text-[#5B6570] font-bold">PYQ #{offset + idx + 1}</span>
                        <ChapterPyqBookmarkButton
                          bookmarked={chapterPyq.isBookmarked(pq.id)}
                          onToggle={() => chapterPyq.toggleBookmark(pq.id)}
                          lang={lang}
                        />
                      </span>
                    </div>
                    <p className="text-sm sm:text-base font-bold text-[#102A43] leading-relaxed">
                      <MathText text={pickLocalized(pq.question, lang)} />
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {pickLocalizedArray(pq.options, lang).map((opt, oIdx) => {
                        const isCorrect = oIdx === pq.correctIndex;
                        const isPicked = picked === oIdx;
                        let cls = 'bg-[#F5F8FC] border-[#E3EAF2] text-[#243B53] hover:border-[#C9DCEC]';
                        if (isAnswered) {
                          if (isCorrect) cls = 'bg-[#E7F3EC] border-[#BFDCCB] text-[#1E7A46] font-bold';
                          else if (isPicked) cls = 'bg-[#FBEDEB] border-[#EFC4C0] text-[#B42318]';
                          else cls = 'bg-[#F5F8FC] border-[#E3EAF2] text-[#5B6570]';
                        }
                        return (
                          <button
                            key={oIdx}
                            onClick={() => chapterPyq.answer(pq, oIdx)}
                            className={`px-3.5 py-2.5 rounded-xl border text-left text-xs sm:text-sm transition-all cursor-pointer ${cls}`}
                          >
                            <span className="font-extrabold mr-1.5">{String.fromCharCode(65 + oIdx)}.</span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                    {isAnswered && (
                      <div className="p-3 rounded-xl bg-[#EEF3F9] border border-[#C9DCEC] text-xs sm:text-sm text-[#102A43] leading-relaxed">
                        <MathText text={pickLocalized(pq.solution, lang)} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            );
            return (
              <>
                {bank.length > 0 && !hasPassPro && (
                  <p className="text-[13px] font-bold text-[#33506E]">
                    {lang === 'hi'
                      ? `पहले ${freeCount} अध्याय PYQ मुफ़्त अभ्यास के लिए उपलब्ध हैं।`
                      : `First ${freeCount} chapter PYQs are free to practise with explanations.`}
                  </p>
                )}
                {renderList(bank.slice(0, freeCount), 0)}
                {bank.length > freeCount && (
                  <ProFeatureGate
                    hasPassPro={hasPassPro}
                    onOpenPassPro={onOpenPassPro}
                    lang={lang}
                    featureTitle={{ en: `Remaining ${bank.length - freeCount} Chapter PYQs`, hi: `शेष ${bank.length - freeCount} अध्याय PYQs अनलॉक करें` }}
                  >
                    {renderList(bank.slice(freeCount), freeCount)}
                  </ProFeatureGate>
                )}
              </>
            );
          })()}
        </div>
      )}

      {/* Pro A4 Coaching Booklet Print/Download Modal */}
      {showPdfModal && (
        <div onClick={() => setShowPdfModal(false)} className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="max-w-md w-full rounded-2xl bg-white border border-[#C9DCEC] p-6 shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] space-y-4 relative">
            <button onClick={() => setShowPdfModal(false)} className="absolute top-4 right-4 p-1.5 rounded-xl text-[#5B6570] hover:text-[#102A43] cursor-pointer">
              <X className="w-5 h-5" />
            </button>
            <div className="space-y-3 pt-1">
              <div className="text-center pt-1">
                <div className="w-12 h-12 rounded-2xl bg-[#EEF3F9] text-[#102A43] flex items-center justify-center mx-auto mb-3">
                  <Printer className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-extrabold text-[#102A43]">RailwayPrep PRO • A4 E-Book PDF</h3>
                <p className="text-xs text-[#5B6570] mt-1 leading-relaxed">
                  Clean white A4 study booklet with RailwayPrep PRO header/footer & watermark, sharp typography, light-mode vector plates, real micrographs & solved PYQs.
                </p>
              </div>
              <div className="space-y-2.5 pt-2">
                <button
                  onClick={() => handleOpenPdfOption('hi')}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C24E0A] to-[#A84308] text-white font-extrabold text-xs sm:text-sm cursor-pointer shadow-lg"
                >
                  🇮🇳 हिन्दी Pro A4 Booklet डाउनलोड / प्रिंट करें
                </button>
                <button
                  onClick={() => handleOpenPdfOption('en')}
                  className="w-full py-2.5 rounded-xl bg-[#F5F8FC] hover:bg-[#EEF3F9] border border-[#E3EAF2] text-[#102A43] font-bold text-xs sm:text-sm cursor-pointer"
                >
                  🇬🇧 English Pro A4 Booklet Print / Save PDF
                </button>
                <button
                  onClick={() => handleOpenPdfOption('bilingual')}
                  className="w-full py-2.5 rounded-xl bg-[#FFF3EC] hover:bg-[#FFF3EC] border border-[#F5C6A8] text-[#B34700] font-bold text-xs sm:text-sm cursor-pointer"
                >
                  🌐 Bilingual (हिन्दी + English Together) A4 Booklet
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

        <TopicPrevNext
          topics={(chapterData.sections || []).map((sec) => ({ id: sec.id, label: pickLocalized(sec.title, lang) }))}
          activeIndex={topicNav.activeIndex}
          onSelect={(i) => { setActiveSubTab('all'); topicNav.scrollToTopic(i); }}
        />
      {activeSubTab === 'all' && (
        <ChapterNextSteps
          lang={lang}
          chapterTitle={pickLocalized(chapterData.title, lang)}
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

      {/* HD Visual Zoom Lightbox */}
      {zoomedVisual && (
        <div onClick={() => setZoomedVisual(null)} className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="max-w-4xl w-full rounded-2xl bg-white border border-[#E3EAF2] overflow-hidden shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)]">
            <div className="p-3.5 border-b border-[#E3EAF2] flex items-center justify-between">
              <div>
                <span className="text-[10px] font-extrabold text-[#B34700] uppercase">{pickLocalized(zoomedVisual.figRef, lang)}</span>
                <h4 className="text-sm font-extrabold text-[#102A43]">{pickLocalized(zoomedVisual.title, lang)}</h4>
              </div>
              <button onClick={() => setZoomedVisual(null)} className="p-1.5 rounded-xl bg-[#E3EAF2] hover:bg-[#EEF3F9] text-[#5B6570] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <img src={zoomedVisual.imageUrl} alt={pickLocalized(zoomedVisual.title, lang)} className="w-full max-h-[70vh] object-contain bg-black" />
            <div className="p-4 space-y-1.5 bg-[#F5F8FC]">
              {(zoomedVisual.hotspots || []).map((hs, i) => (
                <div key={i} className="text-sm text-[#243B53] flex items-start gap-2">
                  <span className="text-[#102A43] font-extrabold">•</span>
                  <RichHighlightText text={pickLocalized(hs, lang)} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
