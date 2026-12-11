import React, { useState, useMemo, useEffect, lazy, Suspense } from 'react';
import { SUPER_COACHING_DATA } from '../data/superCoachingData';
import {
  NCERT_CLASSES,
  SUBJECT_SECTIONS,
  NCERT_CHAPTER_CATALOG,
} from '../data/ncert/ncertCatalog';
import { getNcertSlugByChapterId } from '../data/seoExpansionData';
import {
  MATHS_TRACKS,
  MATHS_CHAPTER_CATALOG,
} from '../data/maths/mathsCatalog';
import { MathText } from './QuestionContentRenderer';
import AdBanner from './AdBanner';
import AiInlineActionCard from './AiInlineActionCard';
import ContinueReadingCard from './ContinueReadingCard';
import { getLatestReadingProgress, loadReadingProgressMap } from '../utils/readingProgress';
import ImportantPointsView from './ImportantPointsView';
import { countImportantPoints } from '../utils/importantPoints';
import InfographicTemplateSVG from './infographics/InfographicTemplateSVG';
import { FORMULA_VAULT_INFOGRAPHICS } from '../data/infographics/portalInfographicsData';
import { lazyWithRetry, isChunkLoadError, triggerOneTimeChunkReload } from '../utils/chunkRecovery';

const NcertProReader = lazyWithRetry(() => import('./ncert/NcertProReader'), lazy);
const MathsProReader = lazyWithRetry(() => import('./maths/MathsProReader'), lazy);
import {
  BookOpen, Sparkles, Zap, Download, Clock, Search,
  CheckCircle2, Printer, Copy, Check, Crown, X, Lock,
  Atom, FlaskConical, Dna, ChevronRight, Layers, Globe, Calculator, Star
} from 'lucide-react';

const SUBJECT_ICONS = {
  biology: Dna,
  physics: Atom,
  chemistry: FlaskConical,
};

const SUBJECT_STYLES = {
  emerald: {
    border: 'border-emerald-500/35',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    iconBg: 'bg-emerald-500/15 text-emerald-300',
  },
  cyan: {
    border: 'border-cyan-500/35',
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35',
    iconBg: 'bg-cyan-500/15 text-cyan-300',
  },
  amber: {
    border: 'border-amber-500/35',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    iconBg: 'bg-amber-500/15 text-amber-300',
  },
};

export default function SuperCoachingView({
  user = null,
  onOpenAuth = null,
  onOpenPassPro,
  hasPassPro = false,
  hideAds = false,
  onStartChapterQuiz,
  initialHubMode = 'home',
  initialNcertChapterId = null,
  onNcertChapterChange = null,
  onNavigateTab = null,
}) {
  const [hubMode, setHubMode] = useState(() =>
    String(initialHubMode || '').startsWith('shortcuts') ? 'shortcuts' : initialHubMode || 'home'
  ); // 'home' | 'maths' | 'ncert' | 'shortcuts' | 'important'
  const [selectedClass, setSelectedClass] = useState('class9'); // 'class9' | 'class10'
  const [subjectFilter, setSubjectFilter] = useState('all'); // 'all' | 'biology' | 'physics' | 'chemistry'
  const [mathsTrackFilter, setMathsTrackFilter] = useState('all');
  const [catalogLang, setCatalogLang] = useState('hi'); // 'hi' | 'en'

  // Active NCERT / Maths Chapter Reader State
  const [activeChapterData, setActiveChapterData] = useState(null);
  const [activeMathsData, setActiveMathsData] = useState(null);
  const [loadingChapterId, setLoadingChapterId] = useState(null);
  const [chapterLoadError, setChapterLoadError] = useState('');
  const [progressMap, setProgressMap] = useState(() => loadReadingProgressMap());
  const [importantCount, setImportantCount] = useState(() => countImportantPoints());

  // Refresh real reading progress whenever the hub (re)appears.
  useEffect(() => {
    if (!activeChapterData && !activeMathsData) {
      setProgressMap(loadReadingProgressMap());
      setImportantCount(countImportantPoints());
    }
  }, [activeChapterData, activeMathsData, hubMode]);

  // Classic Formula / Shortcut Notes State
  const [selectedSubject, setSelectedSubject] = useState(() => {
    if (initialHubMode === 'shortcuts:reasoning') return 'Reasoning';
    if (initialHubMode === 'shortcuts:gk') return 'Static GK & CA';
    return 'All';
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [activeNote, setActiveNote] = useState(() => {
    if (initialHubMode === 'shortcuts:reasoning') {
      return SUPER_COACHING_DATA.find((n) => n.subject === 'Reasoning') || SUPER_COACHING_DATA[0];
    }
    if (initialHubMode === 'shortcuts:gk') {
      return SUPER_COACHING_DATA.find((n) => n.subject === 'Static GK & CA') || SUPER_COACHING_DATA[0];
    }
    return SUPER_COACHING_DATA[0];
  });
  const [showExportModal, setShowExportModal] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);

  const isPdfUnlocked = hasPassPro;

  useEffect(() => {
    if (!initialHubMode) return;
    if (String(initialHubMode).startsWith('shortcuts')) {
      setHubMode('shortcuts');
      if (initialHubMode === 'shortcuts:reasoning') {
        setSelectedSubject('Reasoning');
        setActiveNote(SUPER_COACHING_DATA.find((n) => n.subject === 'Reasoning') || SUPER_COACHING_DATA[0]);
      } else if (initialHubMode === 'shortcuts:gk') {
        setSelectedSubject('Static GK & CA');
        setActiveNote(SUPER_COACHING_DATA.find((n) => n.subject === 'Static GK & CA') || SUPER_COACHING_DATA[0]);
      }
      return;
    }
    setHubMode(initialHubMode);
  }, [initialHubMode]);

  const handleOpenMathsChapter = async (chapter) => {
    if (chapter.status !== 'live' || !chapter.loader) return;
    setLoadingChapterId(chapter.id);
    setChapterLoadError('');
    try {
      const mod = await chapter.loader();
      const loaded =
        (mod && mod.sections ? mod : null) ||
        mod?.CH1_NUMBER_SYSTEM_DATA ||
        mod?.default ||
        Object.values(mod || {}).find((v) => v && typeof v === 'object' && Array.isArray(v.sections)) ||
        Object.values(mod || {})[0];
      if (!loaded) throw new Error('Empty chapter module');
      setActiveMathsData(loaded);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Failed to load Maths chapter:', err);
      if (isChunkLoadError(err) && triggerOneTimeChunkReload()) return;
      setChapterLoadError(catalogLang === 'hi' ? 'अध्याय लोड करने में समस्या आई। कृपया पुनः प्रयास करें।' : 'Failed to load chapter. Please retry.');
    } finally {
      setLoadingChapterId(null);
    }
  };

  const handleOpenNcertChapter = async (chapter, opts = {}) => {
    if (chapter.status !== 'live' || !chapter.loader) return;
    setLoadingChapterId(chapter.id);
    setChapterLoadError('');
    try {
      const mod = await chapter.loader();
      const loaded =
        (mod && mod.sections ? mod : null) ||
        mod?.CH2_CELL_DATA ||
        mod?.default ||
        Object.values(mod || {}).find((v) => v && typeof v === 'object' && Array.isArray(v.sections)) ||
        Object.values(mod || {})[0];
      if (!loaded) throw new Error('Empty chapter module');
      setActiveChapterData(loaded);
      if (!opts.skipUrlCallback) {
        onNcertChapterChange?.(chapter);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Failed to load NCERT chapter:', err);
      if (isChunkLoadError(err) && triggerOneTimeChunkReload()) return;
      setChapterLoadError(catalogLang === 'hi' ? 'अध्याय लोड करने में समस्या आई। कृपया पेज रीलोड करके पुनः प्रयास करें।' : 'Failed to load chapter. Please reload and retry.');
    } finally {
      setLoadingChapterId(null);
    }
  };

  useEffect(() => {
    if (!initialNcertChapterId) {
      setActiveChapterData(null);
      return;
    }
    const target = NCERT_CHAPTER_CATALOG.find((c) => c.id === initialNcertChapterId);
    if (!target) return;
    setHubMode('ncert');
    setSelectedClass(target.classId);
    if (activeChapterData?.id !== target.id) {
      handleOpenNcertChapter(target, { skipUrlCallback: true });
    }
  }, [initialNcertChapterId]);

  const openChapterFromProgress = (entry) => {
    if (!entry) return;
    if (entry.hub === 'maths') {
      const target = MATHS_CHAPTER_CATALOG.find((c) => c.id === entry.chapterId);
      if (target) { setHubMode('maths'); handleOpenMathsChapter(target); }
    } else {
      const target = NCERT_CHAPTER_CATALOG.find((c) => c.id === entry.chapterId);
      if (target) { setHubMode('ncert'); setSelectedClass(target.classId); handleOpenNcertChapter(target); }
    }
  };

  // Homepage "Continue reading" hands off via sessionStorage.
  useEffect(() => {
    try {
      if (sessionStorage.getItem('rp_resume_reading_open') === '1') {
        sessionStorage.removeItem('rp_resume_reading_open');
        openChapterFromProgress(getLatestReadingProgress());
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chapterProgress = (hub, chapterId) => progressMap[`${hub}:${chapterId}`] || null;

  const renderChapterProgress = (hub, ch) => {
    if (ch.status !== 'live') return null;
    const entry = chapterProgress(hub, ch.id);
    const pct = entry?.completed ? 100 : Math.min(100, Math.max(0, entry?.progressPct || 0));
    const started = Boolean(entry && (pct > 0 || entry.sectionId));
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold">
          <span className={entry?.completed ? 'text-emerald-300' : started ? 'text-teal-300' : 'text-slate-400'}>
            {entry?.completed
              ? catalogLang === 'hi' ? '✓ पूर्ण हो गया' : '✓ Completed'
              : started
              ? catalogLang === 'hi' ? `${pct}% पढ़ा` : `${pct}% read`
              : catalogLang === 'hi' ? 'शुरू करें' : 'Start'}
          </span>
          {started && !entry?.completed && entry.sectionTitle && (
            <span className="text-slate-400 truncate max-w-[55%]">{entry.sectionTitle}</span>
          )}
        </div>
        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden" aria-hidden="true">
          <div
            className={`h-full rounded-full ${entry?.completed ? 'bg-emerald-400' : 'bg-teal-400'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    );
  };

  // Next / related live chapter for the chapter-end card.
  const neighbourChapters = (hub, currentId) => {
    const catalog = hub === 'maths' ? MATHS_CHAPTER_CATALOG : NCERT_CHAPTER_CATALOG;
    const live = catalog.filter((c) => c.status === 'live' && c.loader);
    const idx = live.findIndex((c) => c.id === currentId);
    if (idx < 0) return {};
    const current = live[idx];
    const next = live[idx + 1] || null;
    const related =
      live.find(
        (c) =>
          c.id !== currentId &&
          c.id !== next?.id &&
          (hub === 'maths' ? c.trackId === current.trackId : c.subjectId === current.subjectId && c.classId === current.classId)
      ) || live.find((c) => c.id !== currentId && c.id !== next?.id) || null;
    const open = (ch) => () => {
      if (!ch) return;
      if (hub === 'maths') handleOpenMathsChapter(ch);
      else { setSelectedClass(ch.classId); handleOpenNcertChapter(ch); }
    };
    return {
      nextChapterTitle: next?.title?.[catalogLang] || '',
      onNextChapter: next ? open(next) : null,
      relatedTitle: related?.title?.[catalogLang] || '',
      onRelated: related ? open(related) : null,
    };
  };

  const jumpToImportantPoint = (item) => {
    if (!item) return;
    try {
      sessionStorage.setItem(
        'rp_jump_section',
        JSON.stringify({ key: `${item.hub}:${item.chapterId}`, sectionId: item.sectionId })
      );
    } catch {}
    openChapterFromProgress({ hub: item.hub, chapterId: item.chapterId });
  };

  const handleDownloadClick = () => {
    if (isPdfUnlocked) {
      setShowExportModal(true);
    } else {
      onOpenPassPro();
    }
  };

  const handleCopyFormulas = () => {
    const text = activeNote.points
      .map((p) => `${p.title}\nFormula: ${p.formula || 'N/A'}\n${p.content}\n`)
      .join('\n---\n\n');
    navigator.clipboard?.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2500);
  };

  const revisedMap = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('railwayprep_ncert_revised_v1') || '{}');
    } catch {
      return {};
    }
  }, [activeChapterData]);

  const mathsRevisedMap = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('railwayprep_maths_revised_v1') || '{}');
    } catch {
      return {};
    }
  }, [activeMathsData]);

  // If full Maths Mastery Pro Reader is open
  if (hubMode === 'maths' && activeMathsData) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <Suspense
          fallback={
            <div className="rounded-3xl bg-slate-900/80 border border-slate-800 py-20 text-center text-xs font-bold text-slate-300">
              Loading Interactive Maths Mastery Reader...
            </div>
          }
        >
          <MathsProReader
            chapterData={activeMathsData}
            onBack={() => setActiveMathsData(null)}
            hasPassPro={hasPassPro}
            onOpenPassPro={onOpenPassPro}
            onStartChapterQuiz={onStartChapterQuiz}
            {...neighbourChapters('maths', activeMathsData.id)}
          />
        </Suspense>
        <AiInlineActionCard
          title={`✨ AI Maths Concept Trick: ${activeMathsData.title || 'Chapter Doubt'}`}
          subtitle="Is chapter ka easiest exam-hall shortcut + expected 1-mark trap samjhein"
          buttonLabel="Explain Chapter Trick with AI"
          payloadBuilder={() => ({
            mode: 'concept_help',
            topic: 'Railway Maths Mastery',
            conceptTitle: activeMathsData.title || activeMathsData.id,
            conceptSnippet: activeMathsData.summary || activeMathsData.subtitle || '',
          })}
          lang={catalogLang}
          user={user}
          onOpenAuth={onOpenAuth}
          onOpenPassPro={onOpenPassPro}
          compact
        />
      </div>
    );
  }

  // If a full NCERT Chapter Reader is open, render the immersive reader workspace
  if (hubMode === 'ncert' && activeChapterData) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <Suspense
          fallback={
            <div className="rounded-3xl bg-slate-900/80 border border-slate-800 py-20 text-center text-xs font-bold text-slate-300">
              Loading Interactive NCERT Visual Lab...
            </div>
          }
        >
          <NcertProReader
            chapterData={activeChapterData}
            onBack={() => {
              setActiveChapterData(null);
              onNcertChapterChange?.(null);
            }}
            hasPassPro={hasPassPro}
            onOpenPassPro={onOpenPassPro}
            onStartChapterQuiz={onStartChapterQuiz}
            {...neighbourChapters('ncert', activeChapterData.id)}
          />
        </Suspense>
        <AiInlineActionCard
          title={`✨ AI NCERT Concept Summary: ${activeChapterData.title || 'Science Chapter'}`}
          subtitle="Exam-hall memory trick + expected RRB Group D / ALP MCQ samjhein"
          buttonLabel="Get AI NCERT Cheat Note"
          payloadBuilder={() => ({
            mode: 'concept_help',
            topic: 'NCERT Class 9-10 Science',
            conceptTitle: activeChapterData.title || activeChapterData.id,
            conceptSnippet: activeChapterData.summary || activeChapterData.subtitle || '',
          })}
          lang={catalogLang}
          user={user}
          onOpenAuth={onOpenAuth}
          onOpenPassPro={onOpenPassPro}
          compact
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 min-w-0">
      {chapterLoadError && (
        <div className="mb-4 p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs sm:text-sm flex items-center justify-between gap-3">
          <span>{chapterLoadError}</span>
          <button
            type="button"
            onClick={() => setChapterLoadError('')}
            className="p-1 rounded-lg hover:bg-rose-500/20 text-rose-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      <div className="mb-6">
        <ContinueReadingCard lang={catalogLang} onContinue={openChapterFromProgress} />
      </div>
      {hubMode === 'home' && (
        <section aria-label="Notes" className="mb-6">
          <h1 className="text-[24px] sm:text-[28px] font-extrabold text-[#102A43]">Notes</h1>
          <p className="text-[14px] text-[#5B6570] mt-1 mb-4">
            Choose a subject to start reading. Chapter notes are in Hindi and English.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                title: 'Maths Chapters',
                sub: 'Number system, percentage, ratio, algebra and more — short methods with PYQ practice',
                onClick: () => setHubMode('maths'),
              },
              {
                title: 'NCERT Science Chapters',
                sub: 'Class 9–10 Physics, Chemistry and Biology — every chapter, activity and table',
                onClick: () => setHubMode('ncert'),
              },
              {
                title: 'Reasoning Notes',
                sub: 'Simple methods and practice sets for reasoning topics',
                onClick: () => (onNavigateTab ? onNavigateTab('notes/reasoning') : setHubMode('shortcuts')),
              },
              {
                title: 'General Awareness Notes',
                sub: 'GK, polity, economy, awards and current affairs',
                onClick: () => (onNavigateTab ? onNavigateTab('notes/general-awareness') : setHubMode('shortcuts')),
              },
              {
                title: 'Formula & Shortcut Vault',
                sub: 'Quick revision formulas and shortcut methods',
                onClick: () => setHubMode('shortcuts'),
              },
              {
                title: `My Important Points${importantCount > 0 ? ` (${importantCount})` : ''}`,
                sub: 'Your pinned points in one place for last-night revision',
                onClick: () => setHubMode('important'),
              },
            ].map((card) => (
              <button
                key={card.title}
                type="button"
                onClick={card.onClick}
                className="min-h-[88px] p-4 rounded-lg bg-white border border-[#DFE3E8] hover:border-[#F06414] text-left cursor-pointer touch-manipulation flex items-center justify-between gap-3"
              >
                <span>
                  <span className="block text-[17px] font-extrabold text-[#102A43]">{card.title}</span>
                  <span className="block text-[13px] text-[#5B6570] leading-snug mt-1">{card.sub}</span>
                </span>
                <ChevronRight className="w-5 h-5 text-[#F06414] shrink-0" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      )}
      {hubMode !== 'home' && (<>
      {/* Studio Banner with Bespoke Lab Visual */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-5 sm:p-6 mb-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center shadow-lg">
        <div className="lg:col-span-8">
          <div className="flex items-center gap-2 mb-2.5 flex-wrap">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/12 text-teal-300 border border-teal-500/30 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-teal-400" />
              <span>RailwayPrep Pro Study Vault</span>
            </div>
            {hasPassPro && (
              <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/35 flex items-center gap-1">
                <Crown className="w-3 h-3 fill-amber-300" />
                <span>Pass Pro Active • Pro Labs &amp; PDFs Unlocked</span>
              </span>
            )}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {hubMode === 'maths'
              ? catalogLang === 'hi'
                ? 'गणित मास्टरी प्रो (Zero-to-Topper) — 13 अध्याय'
                : 'Railway Maths Mastery Pro (Zero-to-Topper)'
              : hubMode === 'ncert'
              ? catalogLang === 'hi'
                ? 'NCERT कक्षा 9 व 10 विज्ञान — Pro Notes'
                : 'NCERT Class 9 & 10 Science — Pro Notes'
              : 'High-Yield Formula & Shortcut Hub'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
            {hubMode === 'maths'
              ? catalogLang === 'hi'
                ? 'शून्य से टॉपर संपूर्ण क्लास: सभी नियम, 5-इन-1 एनिमेटेड SVG लैब, टाइप-वाइज PYQs (बेसिक + स्मार्ट + 3-सेकंड ऑप्शन ट्रिक) — बिना किसी कोचिंग के एग्जाम क्रैक करें!'
                : 'Complete classroom replacement: zero-base theory, animated SVG labs, Decision Matrix, RRB Trap Alerts & Type-wise PYQs solved with 2–4 methods!'
              : hubMode === 'ncert'
              ? catalogLang === 'hi'
                ? 'नया 2026–27 पाठ्यक्रम: भौतिकी, रसायन और जीव विज्ञान में प्रत्येक टॉपिक, क्रियाकलाप, तालिका, एनिमेटेड SVG लैब और रेलवे PYQ।'
                : 'New 2026–27 Syllabus organized cleanly into Biology, Physics & Chemistry with Activities, Tables, SVG Labs & RRB PYQs.'
              : '2-Second Maths Shortcuts, Reasoning rules and quick revision formula packs for NTPC, Group D & ALP.'}
          </p>

          <div className="flex flex-wrap items-center gap-2 mt-4">
            <button
              onClick={() => setCatalogLang((l) => (l === 'hi' ? 'en' : 'hi'))}
              className="px-3.5 py-2 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-700 hover:border-teal-500/50 text-teal-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{catalogLang === 'hi' ? 'अ | EN' : 'EN | अ'}</span>
            </button>

            {!hasPassPro && (
              <button
                onClick={onOpenPassPro}
                className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
              >
                <Crown className="w-4 h-4 fill-slate-950" />
                <span>Unlock Pass Pro (₹49)</span>
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="rp-keep-dark relative rounded-xl overflow-hidden border border-slate-800 bg-[#0B1120] aspect-[16/9]">
            <img
              src="/images/slide-ncert-labs.webp"
              alt="Interactive NCERT Visual Labs and Maths Mastery Studio"
              width="1200"
              height="670"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[10px] font-bold">
              <span className="px-2 py-0.5 rounded bg-slate-950/85 border border-white/15 text-teal-300">
                26 NCERT + 13 Maths
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-950/85 border border-white/15 text-amber-300">
                Interactive SVG Labs
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Workspace Segmented Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 my-5">
        <div className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <button
            onClick={() => setHubMode('home')}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
              hubMode === 'home'
                ? 'bg-teal-500 text-slate-950 font-extrabold shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Notes Home</span>
          </button>
          <button
            onClick={() => setHubMode('maths')}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
              hubMode === 'maths'
                ? 'bg-teal-500 text-slate-950 font-extrabold shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>
              {catalogLang === 'hi'
                ? 'गणित मास्टरी प्रो (Ch 1–4 LIVE)'
                : 'Maths Mastery Pro (Ch 1–4 LIVE)'}
            </span>
          </button>

          <button
            onClick={() => setHubMode('ncert')}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
              hubMode === 'ncert'
                ? 'bg-teal-500 text-slate-950 font-extrabold shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>
              {catalogLang === 'hi'
                ? 'NCERT कक्षा 9 एवं 10 विज्ञान'
                : 'NCERT Class 9 & 10 Science'}
            </span>
          </button>

          <button
            onClick={() => setHubMode('shortcuts')}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
              hubMode === 'shortcuts'
                ? 'bg-teal-500 text-slate-950 font-extrabold shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>
              {catalogLang === 'hi'
                ? 'शॉर्टकट फॉर्मूला Vault'
                : 'Formula & Shortcut Vault'}
            </span>
          </button>

          <button
            onClick={() => setHubMode('important')}
            className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all ${
              hubMode === 'important'
                ? 'bg-amber-400 text-slate-950 font-extrabold shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
            }`}
          >
            <Star className="w-4 h-4" />
            <span>
              {catalogLang === 'hi' ? 'मेरे Important Points' : 'My Important Points'}
              {importantCount > 0 ? ` (${importantCount})` : ''}
            </span>
          </button>
        </div>
      </div>

      <AdBanner slot="inFeedNative" onOpenPassPro={onOpenPassPro} hideAds={hideAds} />
      </>)}

      {/* ================= MODE 0: MATHS MASTERY PRO (ZERO-TO-TOPPER) ================= */}
      {hubMode === 'maths' && (
        <div className="space-y-6 mt-5">
          {/* Track Filter Pills + Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setMathsTrackFilter('all')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                  mathsTrackFilter === 'all'
                    ? 'bg-white text-slate-950 border-white'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                {catalogLang === 'hi' ? 'सभी 13 अध्याय' : 'All 13 Chapters'}
              </button>
              {MATHS_TRACKS.map((trk) => (
                <button
                  key={trk.id}
                  type="button"
                  onClick={() => setMathsTrackFilter(trk.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                    mathsTrackFilter === trk.id
                      ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {trk.shortLabel[catalogLang]}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={catalogLang === 'hi' ? 'गणित अध्याय या टॉपिक खोजें...' : 'Search Maths chapter...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <div className="space-y-6">
            {MATHS_TRACKS.filter((t) => mathsTrackFilter === 'all' || mathsTrackFilter === t.id).map((trk) => {
              const sty = SUBJECT_STYLES[trk.accent] || SUBJECT_STYLES.emerald;
              const chapters = MATHS_CHAPTER_CATALOG.filter((ch) => {
                if (ch.trackId !== trk.id) return false;
                if (!searchQuery.trim()) return true;
                const q = searchQuery.toLowerCase();
                return (
                  ch.title.en.toLowerCase().includes(q) ||
                  ch.title.hi.toLowerCase().includes(q) ||
                  ch.tagline.en.toLowerCase().includes(q) ||
                  ch.tagline.hi.toLowerCase().includes(q)
                );
              });
              if (chapters.length === 0) return null;

              return (
                <div key={trk.id} className={`rounded-3xl bg-slate-900/55 border ${sty.border} p-5 sm:p-6 space-y-4`}>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/90">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${sty.iconBg}`}>
                        <Calculator className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-black text-white">{trk.label[catalogLang]}</h3>
                        <p className="text-xs text-slate-400">{trk.description[catalogLang]}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full border text-[11px] font-black ${sty.badge}`}>
                      {chapters.length} {catalogLang === 'hi' ? 'अध्याय' : 'Chapters'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {chapters.map((ch) => {
                      const isLive = ch.status === 'live';
                      const isRev = Boolean(mathsRevisedMap[ch.id]);
                      return (
                        <div
                          key={ch.id}
                          role={isLive ? 'button' : undefined}
                          tabIndex={isLive ? 0 : undefined}
                          aria-disabled={!isLive || undefined}
                          onKeyDown={(e) => { if (isLive && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); handleOpenMathsChapter(ch); } }}
                          onClick={() => isLive ? handleOpenMathsChapter(ch) : setChapterLoadError(catalogLang === 'hi' ? 'यह अध्याय अभी तैयार हो रहा है। कृपया उपलब्ध अध्यायों से शुरुआत करें।' : 'This chapter is still being prepared. Please start with an available chapter.')}
                          className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                            isLive
                              ? 'bg-[#080E1E] border-emerald-400/65 hover:border-emerald-300 shadow-lg shadow-emerald-950/30 cursor-pointer hover:scale-[1.01]'
                              : 'bg-slate-950/45 border-slate-800/80 opacity-80'
                          }`}
                        >
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="px-2 py-0.5 rounded-lg bg-slate-800 text-slate-200 text-[10px] font-black">
                                  Ch {ch.chapterNumber}
                                </span>
                                {isLive ? (
                                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black uppercase animate-pulse">
                                    ● LIVE • DEEP-DIVE STUDIO
                                  </span>
                                ) : (
                                  <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px] font-bold">
                                    {catalogLang === 'hi' ? 'क्रमशः अगला अध्याय' : 'Queued 1-by-1'}
                                  </span>
                                )}
                                {isRev && (
                                  <span className="px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 text-[9px] font-black">
                                    ✓ Revised
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] font-bold text-amber-300">
                                🔥 {ch.pyqHits}+ Shift PYQs
                              </span>
                            </div>

                            <h4 className="text-sm sm:text-base font-black text-white">{ch.title[catalogLang]}</h4>
                            <p className="text-xs text-slate-400 leading-relaxed">{ch.tagline[catalogLang]}</p>
                            {renderChapterProgress('maths', ch)}
                          </div>

                          {isLive ? (
                            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-teal-300 flex items-center gap-1.5">
                                <Layers className="w-3.5 h-3.5" />
                                <span>
                                  {ch.typesCount} Types • {ch.methodsPerQuestion} • {ch.svgLabsCount} SVG Labs
                                </span>
                              </span>
                              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black">
                                <span>
                                  {loadingChapterId === ch.id
                                    ? 'Loading...'
                                    : catalogLang === 'hi'
                                    ? 'क्लास खोलें'
                                    : 'Open Class'}
                                </span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          ) : (
                            <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                              <span>{ch.typesCount} Types • {ch.methodsPerQuestion}</span>
                              <span className="inline-flex items-center gap-1">
                                <Lock className="w-3 h-3" />
                                {catalogLang === 'hi' ? 'क्रम से अपडेट होगा' : 'Next Queue'}
                              </span>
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

      {/* ================= MODE 1: NCERT CLASS 9 & 10 PRO HUB ================= */}
      {hubMode === 'ncert' && (
        <div className="space-y-6 mt-5">
          {/* Class 9th vs Class 10th Cards + Subject Filter */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {NCERT_CLASSES.map((cls) => {
              const active = selectedClass === cls.id;
              const liveCount = NCERT_CHAPTER_CATALOG.filter(
                (c) => c.classId === cls.id && c.status === 'live'
              ).length;
              return (
                <button
                  key={cls.id}
                  onClick={() => setSelectedClass(cls.id)}
                  className={`p-5 rounded-3xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-br from-slate-900 via-[#0C162D] to-teal-950/35 border-teal-400 shadow-xl shadow-teal-950/40 ring-1 ring-teal-400/40'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-teal-500/15 border border-teal-500/35 text-teal-300 text-[10px] font-black uppercase">
                      {cls.badge[catalogLang]}
                    </span>
                    <span className="text-[11px] font-bold text-emerald-300">
                      {liveCount > 0 ? `${liveCount} Live Now` : catalogLang === 'hi' ? 'जल्द आ रहा है' : 'Next Queue'}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-black text-white">{cls.label[catalogLang]}</h3>
                  <p className="text-xs text-slate-400 mt-1">{cls.bookTitle[catalogLang]}</p>
                </button>
              );
            })}
          </div>

          {/* Subject Pills & Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <button
                onClick={() => setSubjectFilter('all')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                  subjectFilter === 'all'
                    ? 'bg-white text-slate-950 border-white'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600'
                }`}
              >
                {catalogLang === 'hi' ? 'सभी विषय (Bio • Phy • Chem)' : 'All Subjects'}
              </button>
              {SUBJECT_SECTIONS.map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => setSubjectFilter(sub.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                    subjectFilter === sub.id
                      ? 'bg-teal-500 text-slate-950 border-teal-300'
                      : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  {sub.shortLabel[catalogLang]}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={catalogLang === 'hi' ? 'अध्याय या टॉपिक खोजें...' : 'Search chapter or topic...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          {/* Strict Subject Sections (Biology -> Physics -> Chemistry) */}
          <div className="space-y-6">
            {SUBJECT_SECTIONS.filter((sub) => subjectFilter === 'all' || subjectFilter === sub.id).map(
              (sub) => {
                const SubIcon = SUBJECT_ICONS[sub.id] || BookOpen;
                const sty = SUBJECT_STYLES[sub.accent] || SUBJECT_STYLES.emerald;
                const chapters = NCERT_CHAPTER_CATALOG.filter((ch) => {
                  if (ch.classId !== selectedClass || ch.subjectId !== sub.id) return false;
                  if (!searchQuery.trim()) return true;
                  const q = searchQuery.toLowerCase();
                  return (
                    ch.title.en.toLowerCase().includes(q) ||
                    ch.title.hi.toLowerCase().includes(q) ||
                    ch.tagline.en.toLowerCase().includes(q) ||
                    ch.tagline.hi.toLowerCase().includes(q)
                  );
                });

                if (chapters.length === 0) return null;

                return (
                  <div
                    key={sub.id}
                    className={`rounded-3xl bg-slate-900/55 border ${sty.border} p-5 sm:p-6 space-y-4`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800/90">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${sty.iconBg}`}>
                          <SubIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-base sm:text-lg font-black text-white">
                            {sub.label[catalogLang]}
                          </h3>
                          <p className="text-xs text-slate-400">{sub.description[catalogLang]}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full border text-[11px] font-black ${sty.badge}`}>
                        {chapters.length} {catalogLang === 'hi' ? 'अध्याय' : 'Chapters'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {chapters.map((ch) => {
                        const isLive = ch.status === 'live';
                        const isRev = Boolean(revisedMap[ch.id]);
                        return (
                          <div
                            key={ch.id}
                            role={isLive ? 'button' : undefined}
                            tabIndex={isLive ? 0 : undefined}
                            aria-disabled={!isLive || undefined}
                            onKeyDown={(e) => { if (isLive && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); handleOpenNcertChapter(ch); } }}
                            onClick={() => isLive ? handleOpenNcertChapter(ch) : setChapterLoadError(catalogLang === 'hi' ? 'यह अध्याय अभी तैयार हो रहा है। कृपया उपलब्ध अध्यायों से शुरुआत करें।' : 'This chapter is still being prepared. Please start with an available chapter.')}
                            className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                              isLive
                                ? 'bg-[#080E1E] border-emerald-400/60 hover:border-emerald-300 shadow-lg shadow-emerald-950/30 cursor-pointer hover:scale-[1.01]'
                                : 'bg-slate-950/45 border-slate-800/80 opacity-80'
                            }`}
                          >
                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="px-2 py-0.5 rounded-lg bg-slate-800 text-slate-200 text-[10px] font-black">
                                    Ch {ch.chapterNumber}
                                  </span>
                                  {isLive ? (
                                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black uppercase animate-pulse">
                                      ● LIVE • PRO LABS
                                    </span>
                                  ) : (
                                    <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px] font-bold">
                                      {catalogLang === 'hi' ? 'अगले अपडेट में' : 'Up Next'}
                                    </span>
                                  )}
                                  {ch.isNew2026Topic && (
                                    <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-[9px] font-black">
                                      2026-27 NEW
                                    </span>
                                  )}
                                  {isRev && (
                                    <span className="px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 text-[9px] font-black">
                                      ✓ Revised
                                    </span>
                                  )}
                                </div>

                                <span className="text-[10px] font-bold text-amber-300">
                                  🔥 {ch.pyqHits}+ PYQs
                                </span>
                              </div>

                              <h4 className="text-sm sm:text-base font-black text-white">
                                {ch.title[catalogLang]}
                              </h4>
                              <p className="text-xs text-slate-400 leading-relaxed">
                                {ch.tagline[catalogLang]}
                              </p>
                              {renderChapterProgress('ncert', ch)}
                            </div>

                            {isLive ? (
                              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-teal-300 flex items-center gap-1.5">
                                  <Layers className="w-3.5 h-3.5" />
                                  <span>
                                    {ch.activitiesCount} Activities • {ch.figuresCount} Figs Mapped • {ch.pages}p
                                  </span>
                                </span>
                                <a
                                  href={`/notes/${getNcertSlugByChapterId(ch.id) || ch.id}`}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleOpenNcertChapter(ch);
                                  }}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black"
                                >
                                  <span>
                                    {loadingChapterId === ch.id
                                      ? 'Loading...'
                                      : catalogLang === 'hi'
                                      ? 'नोट्स खोलें'
                                      : 'Open Studio'}
                                  </span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            ) : (
                              <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
                                <span>{ch.pages} NCERT Pages</span>
                                <span className="inline-flex items-center gap-1">
                                  <Lock className="w-3 h-3" />
                                  {catalogLang === 'hi' ? 'शीघ्र अपलोड होगा' : 'Queued Next'}
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>
      )}

      {/* ================= MODE: MY IMPORTANT POINTS ================= */}
      {hubMode === 'important' && (
        <div className="mt-5">
          <h3 className="text-base sm:text-lg font-black text-white mb-1 flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-300 fill-amber-300" />
            {catalogLang === 'hi' ? 'मेरे Important Points' : 'My Important Points'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-400 mb-4">
            {catalogLang === 'hi'
              ? 'सभी अध्यायों से चुने हुए ज़रूरी point, परीक्षा से पहले के revision के लिए एक ही जगह।'
              : 'Your chosen key points from every chapter, in one place for pre-exam revision.'}
          </p>
          <ImportantPointsView
            lang={catalogLang}
            onJump={jumpToImportantPoint}
            onBrowseNotes={() => setHubMode('ncert')}
          />
        </div>
      )}

      {/* ================= MODE 2: CLASSIC SHORTCUT & FORMULA HUB ================= */}
      {hubMode === 'shortcuts' && (
        <div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 my-6">
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              {['All', 'General Science', 'Mathematics', 'Reasoning', 'Static GK & CA'].map((sub) => (
                <button
                  key={sub}
                  onClick={() => setSelectedSubject(sub)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    selectedSubject === sub
                      ? 'bg-teal-500 text-slate-950 font-bold shadow-md shadow-teal-900/50'
                      : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search notes, formulas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 space-y-3">
              {SUPER_COACHING_DATA.filter((note) => {
                const matchSub = selectedSubject === 'All' || note.subject === selectedSubject;
                const matchSearch =
                  note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  note.teacher.toLowerCase().includes(searchQuery.toLowerCase());
                return matchSub && matchSearch;
              }).map((note) => {
                const isSelected = activeNote.id === note.id;
                return (
                  <button
                    type="button"
                    key={note.id}
                    onClick={() => setActiveNote(note)}
                    aria-pressed={isSelected}
                    className={`block w-full text-left p-4 rounded-2xl border transition-all cursor-pointer touch-manipulation ${
                      isSelected
                        ? 'bg-slate-900 border-teal-500 shadow-lg shadow-teal-950 ring-1 ring-teal-500/50'
                        : 'bg-slate-900/60 border-slate-800/80 hover:bg-slate-800/50 hover:border-slate-700'
                    }`}
                  >
                    <span className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-teal-500/20 text-teal-300">
                        {note.teacher} • {note.role}
                      </span>
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" aria-hidden="true" /> {note.readTime}
                      </span>
                    </span>

                    <span className="block text-sm font-bold text-white line-clamp-1">{note.title}</span>
                    <span className="block text-xs text-slate-400 mt-1 line-clamp-2">{note.overview}</span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-8 bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-8">
              <div className="pb-4 border-b border-slate-800/80">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-teal-400 uppercase tracking-wider">
                    {activeNote.subject} • {activeNote.category}
                  </span>
                  <span className="text-xs text-amber-400 font-bold bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                    {activeNote.badge}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white mt-2">{activeNote.title}</h3>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">{activeNote.overview}</p>
              </div>

              <div className="mt-6 space-y-6">
                {activeNote?.infographicKey && FORMULA_VAULT_INFOGRAPHICS[activeNote.infographicKey] && (
                  <InfographicTemplateSVG
                    spec={FORMULA_VAULT_INFOGRAPHICS[activeNote.infographicKey]}
                    lang={catalogLang}
                    badgeLabel={catalogLang === 'hi' ? 'इन्फोग्राफिक सारांश चार्ट' : 'Visual Infographic Summary'}
                  />
                )}

                {activeNote.points.map((point, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
                    <h4 className="text-sm font-bold text-teal-300 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{point.title}</span>
                    </h4>

                    {point.formula && (
                      <div className="my-3 p-3 rounded-xl bg-slate-900 border border-teal-500/30 text-sm text-teal-200 overflow-x-auto">
                        <MathText text={`$$${point.formula}$$`} />
                      </div>
                    )}

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mt-2 font-normal">
                      {point.content}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 p-4 rounded-2xl bg-gradient-to-r from-teal-950/40 to-slate-900 border border-teal-500/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h5 className="text-sm font-bold text-white">Need printable PDF for quick revision?</h5>
                  <p className="text-xs text-slate-400">
                    Complete formula sheets + short notes ready for print & offline study.
                  </p>
                </div>
                <button
                  onClick={handleDownloadClick}
                  className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-bold shrink-0 cursor-pointer shadow-md"
                >
                  {hasPassPro ? '🖨️ Print / Save as PDF' : 'Get PDF via Pass Pro (₹49)'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showExportModal && (
        <div className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4 overflow-y-auto overscroll-contain">
          <div className="max-w-md w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain bg-[#090D1A] border border-teal-500/40 rounded-2xl sm:rounded-3xl p-5 pt-12 sm:p-6 shadow-2xl relative space-y-4 my-auto">
            <button
              onClick={() => setShowExportModal(false)}
              className="absolute top-2.5 right-2.5 z-10 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center pt-2">
              <div className="w-12 h-12 rounded-2xl bg-teal-500/20 text-teal-400 flex items-center justify-center mx-auto mb-3">
                <Printer className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-white">Print / Export Notes PDF</h3>
              <p className="text-xs text-slate-400 mt-1">
                Pass Pro Active! You have full access to print and copy all formula sheets.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                onClick={() => window.print()}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                <Printer className="w-4 h-4" />
                <span>Print or Save as PDF (Chrome / Android)</span>
              </button>

              <button
                onClick={handleCopyFormulas}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-teal-300 font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 cursor-pointer"
              >
                {copiedAll ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiedAll ? 'All Formulas Copied!' : 'Copy All Formulas to Clipboard'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
