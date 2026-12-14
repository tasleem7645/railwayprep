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
import RevisionDueCard from './RevisionDueCard';
import { chaptersReadingProgress, chapterTileProgress } from '../utils/progressSummary';
import { chapterPyqStatsByChapter } from '../utils/pyqProgress';
import { getLatestReadingProgress, loadReadingProgressMap, saveReadingProgress } from '../utils/readingProgress';
import ImportantPointsView from './ImportantPointsView';
import { ServiceHub, ServiceBackBar } from './ServiceHub';
import { countImportantPoints } from '../utils/importantPoints';
import InfographicTemplateSVG from './infographics/InfographicTemplateSVG';
import { FORMULA_VAULT_INFOGRAPHICS } from '../data/infographics/portalInfographicsData';
import { lazyWithRetry, isChunkLoadError, triggerOneTimeChunkReload } from '../utils/chunkRecovery';

const NcertProReader = lazyWithRetry(() => import('./ncert/NcertProReader'), lazy);
const MathsProReader = lazyWithRetry(() => import('./maths/MathsProReader'), lazy);
const CmsPublished = lazyWithRetry(() => import('./CmsPublished'), lazy);
import {
  BookOpen, Sparkles, Zap, Download, Clock, Search,
  CheckCircle2, Printer, Copy, Check, Crown, X, Lock,
  Atom, FlaskConical, Dna, ChevronRight, Layers, Globe, Calculator, Star, Brain, Bookmark, Sigma, ArrowRight
} from 'lucide-react';

const SUBJECT_ICONS = {
  biology: Dna,
  physics: Atom,
  chemistry: FlaskConical,
};

const SUBJECT_STYLES = {
  emerald: {
    border: 'border-[#BFDCCB]',
    badge: 'bg-[#E7F3EC] text-[#1E7A46] border-[#BFDCCB]',
    iconBg: 'bg-[#E7F3EC] text-[#1E7A46]',
  },
  cyan: {
    border: 'border-[#C9DCEC]',
    badge: 'bg-[#EAF2F8] text-[#1D6FB8] border-[#C9DCEC]',
    iconBg: 'bg-[#EEF3F9] text-[#102A43]',
  },
  amber: {
    border: 'border-[#F5C6A8]',
    badge: 'bg-[#FFF3EC] text-[#B34700] border-[#F5C6A8]',
    iconBg: 'bg-[#FFF3EC] text-[#C24E0A]',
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
  ); // 'home' | 'all' | 'maths' | 'ncert' | 'shortcuts' | 'important'
  const [selectedClass, setSelectedClass] = useState('class9'); // 'all' | 'class9' | 'class10'
  const [subjectFilter, setSubjectFilter] = useState('all'); // 'all' | 'biology' | 'physics' | 'chemistry'
  const [mathsTrackFilter, setMathsTrackFilter] = useState('all');
  const [catalogLang, setCatalogLang] = useState('hi'); // chapter content language
  // Step-by-step selector flow: 'subject' -> 'classTrack' (class / track /
  // category) -> 'branch' (NCERT Science only) -> 'content' (chapter list).
  // Only the current step's options are visible; earlier choices collapse
  // into the path bar. Subjects with fewer steps skip straight to content.
  const [notesStep, setNotesStep] = useState(() =>
    !initialHubMode || initialHubMode === 'home' ? 'subject' : 'content'
  );
  // True when the shortcut notes were reached via Formula & Shortcut Vault
  // (so Category is a real step); Reasoning / General Awareness chosen
  // directly as subjects skip the category step.
  const [vaultFlow, setVaultFlow] = useState(
    () => initialHubMode === 'shortcuts'
  );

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
  // Shortcut notes: tiles first; clicking a tile opens that note's reader
  // with a back bar. Direct Reasoning / GK deep links open the reader.
  const [noteReaderOpen, setNoteReaderOpen] = useState(() => String(initialHubMode || '').startsWith('shortcuts'));
  const [copiedAll, setCopiedAll] = useState(false);

  const isPdfUnlocked = hasPassPro;

  useEffect(() => {
    if (!initialHubMode) return;
    if (String(initialHubMode).startsWith('shortcuts')) {
      setHubMode('shortcuts');
      if (initialHubMode === 'shortcuts:reasoning') {
        setSelectedSubject('Reasoning');
        setVaultFlow(false);
        setActiveNote(SUPER_COACHING_DATA.find((n) => n.subject === 'Reasoning') || SUPER_COACHING_DATA[0]);
      } else if (initialHubMode === 'shortcuts:gk') {
        setSelectedSubject('Static GK & CA');
        setVaultFlow(false);
        setActiveNote(SUPER_COACHING_DATA.find((n) => n.subject === 'Static GK & CA') || SUPER_COACHING_DATA[0]);
      } else {
        setVaultFlow(true);
      }
      // Preselected subject: land on the content step, back bar on top.
      setNoteReaderOpen(true);
      setNotesStep('content');
      return;
    }
    setHubMode(initialHubMode);
    setNotesStep(initialHubMode === 'home' ? 'subject' : 'content');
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
    setNotesStep('content');
    setSelectedClass(target.classId);
    if (activeChapterData?.id !== target.id) {
      handleOpenNcertChapter(target, { skipUrlCallback: true });
    }
  }, [initialNcertChapterId]);

  const openChapterFromProgress = (entry) => {
    if (!entry) return;
    if (entry.hub === 'shortcut') {
      const note = SUPER_COACHING_DATA.find((n) => n.id === entry.chapterId);
      if (note) {
        setHubMode('shortcuts');
        setSelectedSubject(note.subject);
        setVaultFlow(note.subject !== 'Reasoning' && note.subject !== 'Static GK & CA');
        setActiveNote(note);
        setNotesStep('content');
        setNoteReaderOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (entry.hub === 'maths') {
      const target = MATHS_CHAPTER_CATALOG.find((c) => c.id === entry.chapterId);
      if (target) { setHubMode('maths'); setNotesStep('content'); handleOpenMathsChapter(target); }
    } else {
      const target = NCERT_CHAPTER_CATALOG.find((c) => c.id === entry.chapterId);
      if (target) { setHubMode('ncert'); setNotesStep('content'); setSelectedClass(target.classId); handleOpenNcertChapter(target); }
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


  // Tile progress objects (real reading data) for every notes level.
  const pyqStatsByChapter = chapterPyqStatsByChapter();
  const chapterTileProgressWithPyq = (hub, ch) => {
    if (ch.status !== 'live') return null;
    const base = chapterTileProgress(chapterProgress(hub, ch.id));
    const stats = pyqStatsByChapter[`${hub}:${ch.id}`];
    if (stats?.weak) {
      return { ...base, note: `Weak chapter \u2022 PYQ accuracy ${stats.accuracy}% (${stats.correct}/${stats.attempted} correct) \u2014 revise this chapter` };
    }
    if (stats?.attempted > 0) {
      return { ...base, note: `Chapter PYQs: ${stats.attempted} attempted \u2022 ${stats.correct} correct` };
    }
    return base;
  };
  const notesProgress = (notes) =>
    chaptersReadingProgress('shortcut', notes.map((n) => ({ id: n.id, status: 'live' })), progressMap);

  // Checker-tile badge for a chapter: real status / reading progress.
  const chapterBadge = (hub, ch, revised) => {
    if (loadingChapterId === ch.id) return 'Loading';
    if (ch.status !== 'live') return 'Coming soon';
    if (revised) return 'Revised';
    const entry = chapterProgress(hub, ch.id);
    if (entry?.completed) return 'Completed';
    const pct = Math.min(100, Math.max(0, entry?.progressPct || 0));
    return pct > 0 ? `${pct}% read` : 'Available';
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
      else { if (selectedClass !== 'all') setSelectedClass(ch.classId); handleOpenNcertChapter(ch); }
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

  // ---- 'All' flexibility helpers ----
  // All Subjects combines the chapter catalogues with the Reasoning and
  // General Awareness notes. The Formula Vault holds those same shortcut
  // notes, so its entries are not repeated here (no duplicates).
  const reasoningNotes = SUPER_COACHING_DATA.filter((n) => n.subject === 'Reasoning');
  const gaNotes = SUPER_COACHING_DATA.filter((n) => n.subject === 'Static GK & CA');
  const classShortLabel = (classId) =>
    classId === 'class9' ? 'Class 9' : classId === 'class10' ? 'Class 10'
      : NCERT_CLASSES.find((c) => c.id === classId)?.label.en || classId;
  const inSelectedClass = (ch) => selectedClass === 'all' || ch.classId === selectedClass;
  const matchesChapterSearch = (ch) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return ch.title.en.toLowerCase().includes(q) || ch.title.hi.toLowerCase().includes(q)
      || ch.tagline.en.toLowerCase().includes(q) || ch.tagline.hi.toLowerCase().includes(q);
  };
  const matchesNoteSearch = (note) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return note.title.toLowerCase().includes(q) || note.overview.toLowerCase().includes(q);
  };

  const renderSearchBox = (placeholder, wide = false) => (
    <div className={`relative w-full ${wide ? '' : 'sm:w-80'}`}>
      <Search className="w-5 h-5 text-[#5B6570] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
      <input
        type="text"
        placeholder={placeholder}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full min-h-[52px] pl-10 pr-4 py-2 rounded-[14px] bg-white border border-[#D7E1EC] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] text-sm text-[#102A43] placeholder:text-[#5B6570] focus:outline-none focus:border-[#C24E0A] focus:ring-2 focus:ring-[#C24E0A]/20 transition-colors"
      />
    </div>
  );

  // ---- Nested checker tiles -------------------------------------------
  // Chapter and note lists are grouped ServiceHub tiles: icon, title,
  // one line with the real counts, and a status badge. Clicking a tile
  // opens exactly that chapter reader / note.
  const mathsChapterTile = (ch) => {
    const track = MATHS_TRACKS.find((t) => t.id === ch.trackId)?.shortLabel.en;
    return {
      icon: Calculator,
      tint: 'bg-[#FFE3D3] text-[#C24E0A]',
      title: ch.title[catalogLang],
      desc: `Chapter ${ch.chapterNumber}${track ? ` \u2022 ${track}` : ''} \u2022 ${ch.pyqHits}+ PYQs \u2022 ${ch.tagline[catalogLang]}`,
      badge: chapterBadge('maths', ch, Boolean(mathsRevisedMap[ch.id])),
      progress: chapterTileProgressWithPyq('maths', ch),
      onClick: () => handleOpenMathsChapter(ch),
    };
  };
  const ncertChapterTile = (ch) => {
    const branch = SUBJECT_SECTIONS.find((x) => x.id === ch.subjectId)?.shortLabel.en;
    return {
      icon: SUBJECT_ICONS[ch.subjectId] || FlaskConical,
      tint: ch.subjectId === 'biology' ? 'bg-[#ECFDF5] text-[#1E7A46]' : ch.subjectId === 'chemistry' ? 'bg-[#FFF3EC] text-[#C24E0A]' : 'bg-[#EEF5FC] text-[#1D6FB8]',
      title: ch.title[catalogLang],
      desc: `${classShortLabel(ch.classId)} \u2022 Chapter ${ch.chapterNumber}${branch ? ` \u2022 ${branch}` : ''} \u2022 ${ch.pyqHits}+ PYQs \u2022 ${ch.activitiesCount} activities`,
      badge: chapterBadge('ncert', ch, Boolean(revisedMap[ch.id])),
      progress: chapterTileProgressWithPyq('ncert', ch),
      onClick: () => handleOpenNcertChapter(ch),
    };
  };
  const shortcutNoteTile = (note) => ({
    icon: note.subject === 'Reasoning' ? Brain : note.subject === 'Static GK & CA' ? Globe : note.subject === 'Mathematics' ? Calculator : FlaskConical,
    tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
    title: note.title,
    desc: `${note.subject} \u2022 ${note.category} \u2022 ${note.points.length} key points \u2022 ${note.readTime}`,
    badge: progressMap[`shortcut:${note.id}`]?.completed ? 'Completed' : note.badge,
    progress: chapterTileProgress(progressMap[`shortcut:${note.id}`] || null),
    onClick: () => {
      const prev = progressMap[`shortcut:${note.id}`];
      if (!prev?.completed) {
        saveReadingProgress({
          key: `shortcut:${note.id}`, hub: 'shortcut', chapterId: note.id,
          title: note.title, sectionId: note.id, sectionTitle: note.category,
          scrollY: 0, progressPct: prev?.progressPct || 0,
        });
      }
      setHubMode('shortcuts');
      setSelectedSubject(note.subject);
      setVaultFlow(note.subject !== 'Reasoning' && note.subject !== 'Static GK & CA');
      setActiveNote(note);
      setSearchQuery('');
      setNotesStep('content');
      setNoteReaderOpen(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
  });

  // If full Maths Mastery Pro Reader is open
  if (activeMathsData) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <Suspense
          fallback={
            <div className="rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] py-20 text-center text-xs font-bold text-[#5B6570]">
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
          title={`AI Maths Concept Trick: ${activeMathsData.title || 'Chapter Doubt'}`}
          subtitle="The easiest exam-hall shortcut for this chapter, plus the expected one-mark trap"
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
  if (activeChapterData) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <Suspense
          fallback={
            <div className="rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] py-20 text-center text-xs font-bold text-[#5B6570]">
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
          title={`AI NCERT Concept Summary: ${activeChapterData.title || 'Science Chapter'}`}
          subtitle="An exam-hall memory trick and the expected RRB Group D / ALP question pattern"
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 min-w-0">
      {chapterLoadError && (
        <div className="mb-4 p-3.5 rounded-2xl bg-[#FBEDEB] border border-[#EFC4C0] text-[#B42318] text-xs sm:text-sm flex items-center justify-between gap-3">
          <span>{chapterLoadError}</span>
          <button
            type="button"
            onClick={() => setChapterLoadError('')}
            className="p-1 rounded-[8px] hover:bg-white/60 text-[#B42318] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      <div className="rp-keep-dark rounded-2xl bg-gradient-to-r from-[#181B22] to-[#252936] border border-[#2A303E] p-5 sm:p-6 text-white shadow-sm mb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EA580C] text-white text-[10px] font-extrabold uppercase tracking-wider">
            BILINGUAL EN + HI REVISION
          </span>
          <h1 className="mt-2 text-[24px] sm:text-[32px] font-extrabold text-white tracking-tight">Smart Notes &amp; NCERT Revision Hub</h1>
          <p className="text-[13.5px] text-slate-300 mt-1">Chapter-wise visual capsules, formulas, PYQ mapping &amp; chapter mini-tests for RRB exams</p>
        </div>
        {onNavigateTab && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab('mock-tests')}
              className="h-9 px-3.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold cursor-pointer transition"
            >
              2,640+ Mock Tests →
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('free-pdfs')}
              className="h-9 px-3.5 rounded-lg bg-[#EA580C] hover:bg-[#C24E0A] text-white text-xs font-bold cursor-pointer transition"
            >
              Free Formula PDFs →
            </button>
          </div>
        )}
      </div>
      {(notesStep === 'subject' || hubMode === 'home') && (
        <div className="mt-4 space-y-4">
          {renderSearchBox('Search chapters, formulas, topics', true)}
          <Suspense fallback={null}>
            <CmsPublished kinds={['note', 'notification']} />
          </Suspense>
        </div>
      )}
      {/* Step-by-step selector: Subject -> Class/Track/Category -> Branch
          -> chapter list. Choosing an option hides that step's list and
          shows only the next step; chosen steps stay in the path bar. */}
      <section aria-label="Notes" className="mt-5 mb-5">
        {(() => {
          const subjectLabel =
            hubMode === 'all' ? 'All Subjects'
            : hubMode === 'maths' ? 'Maths'
            : hubMode === 'ncert' ? 'NCERT Science'
            : hubMode === 'important' ? 'My Important Points'
            : hubMode === 'shortcuts'
              ? (vaultFlow ? 'Formula & Shortcut Vault'
                : selectedSubject === 'Reasoning' ? 'Reasoning'
                : selectedSubject === 'Static GK & CA' ? 'General Awareness'
                : 'Formula & Shortcut Vault')
            : null;
          const step2Label =
            hubMode === 'maths' ? 'Select Track'
            : hubMode === 'ncert' ? 'Select Class'
            : 'Select Category';
          const step2Value =
            hubMode === 'maths'
              ? (mathsTrackFilter === 'all' ? 'All Tracks' : MATHS_TRACKS.find((t) => t.id === mathsTrackFilter)?.shortLabel.en)
            : hubMode === 'ncert'
              ? (selectedClass === 'all' ? 'All Classes' : classShortLabel(selectedClass))
            : hubMode === 'shortcuts' && vaultFlow
              ? (selectedSubject === 'All' ? 'All Categories' : selectedSubject)
            : null;
          const branchValue = hubMode === 'ncert'
            ? (subjectFilter === 'all' ? 'All Branches' : SUBJECT_SECTIONS.find((x) => x.id === subjectFilter)?.shortLabel.en)
            : null;
          // Never show a later step without a subject; Branch is NCERT-only.
          const step = hubMode === 'home' ? 'subject'
            : notesStep === 'branch' && hubMode !== 'ncert' ? 'content'
            : notesStep;
          const goSubject = () => { setNotesStep('subject'); setSearchQuery(''); };
          const goStep2 = () => setNotesStep('classTrack');
          const goBranch = () => setNotesStep('branch');
          // Back bar at every nested level: returns to the previous level
          // (subject -> track/class/category -> branch -> chapters).
          const backTarget =
            step === 'branch' ? { label: 'Select Class', onBack: goStep2 }
            : step === 'content' && hubMode === 'ncert' ? { label: 'Select Branch', onBack: goBranch }
            : step === 'content' && hubMode === 'maths' ? { label: 'Select Track', onBack: goStep2 }
            : step === 'content' && hubMode === 'shortcuts' && vaultFlow ? { label: 'Select Category', onBack: goStep2 }
            : { label: hubMode === 'all' ? 'Smart Notes' : 'All Subjects', onBack: goSubject };
          const backTitle = [
            subjectLabel,
            step === 'classTrack' ? step2Label : (step === 'branch' || step === 'content') ? step2Value : null,
            step === 'branch' ? 'Select Branch' : step === 'content' ? branchValue : null,
          ].filter(Boolean).join(' \u2022 ');

          return (
            <div className="space-y-3">
              {step !== 'subject' && (
                <ServiceBackBar title={backTitle} backLabel={backTarget.label} onBack={backTarget.onBack} />
              )}

              {step === 'subject' && (() => {
                const goAll = () => { setHubMode('all'); setSearchQuery(''); setNotesStep('content'); };
                const goMaths = () => { setHubMode('maths'); setSearchQuery(''); setNotesStep('classTrack'); };
                const goNcert = () => { setHubMode('ncert'); setSearchQuery(''); setNotesStep('classTrack'); };
                const goReasoning = () => (onNavigateTab ? onNavigateTab('notes/reasoning') : (setHubMode('shortcuts'), setSelectedSubject('Reasoning'), setVaultFlow(false), setNotesStep('content')));
                const goGa = () => (onNavigateTab ? onNavigateTab('notes/general-awareness') : (setHubMode('shortcuts'), setSelectedSubject('Static GK & CA'), setVaultFlow(false), setNotesStep('content')));
                const goVault = () => { setHubMode('shortcuts'); setSelectedSubject('All'); setVaultFlow(true); setSearchQuery(''); setNoteReaderOpen(false); setNotesStep('classTrack'); };
                const goImportant = () => { setHubMode('important'); setSearchQuery(''); setNotesStep('content'); };
                const mathsLive = MATHS_CHAPTER_CATALOG.filter((c) => c.status === 'live').length;
                const ncertLive = NCERT_CHAPTER_CATALOG.filter((c) => c.status === 'live').length;

                // Live search across chapters, formulas and topics.
                if (searchQuery.trim()) {
                  const groups = [
                    { label: 'Maths Chapters', tiles: MATHS_CHAPTER_CATALOG.filter(matchesChapterSearch).map(mathsChapterTile) },
                    { label: 'NCERT Science Chapters', tiles: NCERT_CHAPTER_CATALOG.filter(matchesChapterSearch).map(ncertChapterTile) },
                    { label: 'Formulas & Shortcut Notes', tiles: SUPER_COACHING_DATA.filter(matchesNoteSearch).map(shortcutNoteTile) },
                  ].filter((g) => g.tiles.length > 0);
                  const total = groups.reduce((acc, g) => acc + g.tiles.length, 0);
                  return (
                    <div className="space-y-3">
                      <ServiceBackBar title="Search Results" backLabel="All Subjects" onBack={() => setSearchQuery('')} />
                      {groups.length === 0 ? (
                        <p className="text-sm text-[#5B6570] py-6">No chapter, formula or topic matches your search. Clear the search to browse all subjects.</p>
                      ) : (
                        <ServiceHub
                          title="Matching Chapters & Notes"
                          subtitle={`${total} ${total === 1 ? 'result' : 'results'} for \u201c${searchQuery.trim()}\u201d \u2022 Select one to open it.`}
                          ariaLabel="Search results"
                          groups={groups}
                        />
                      )}
                    </div>
                  );
                }

                return (
                  <div className="space-y-4">
                    <div className="empty:hidden">
                      <ContinueReadingCard onContinue={openChapterFromProgress} />
                    </div>
                    <RevisionDueCard onOpenChapter={openChapterFromProgress} />
                    <ServiceHub
                      title="All Subjects"
                      subtitle="Select a subject, then its class or track, then open a chapter. Chapter notes are in Hindi and English."
                      ariaLabel="Smart Notes subjects"
                      groups={[
                        {
                          label: 'Study by Subject',
                          tiles: [
                            { icon: Calculator, tint: 'bg-[#FFE3D3] text-[#C24E0A]', title: 'Maths', desc: `${mathsLive} of ${MATHS_CHAPTER_CATALOG.length} chapters live`, progress: chaptersReadingProgress('maths', MATHS_CHAPTER_CATALOG, progressMap), onClick: goMaths },
                            { icon: FlaskConical, tint: 'bg-[#DCE8F5] text-[#102A43]', title: 'NCERT Science', desc: `Class 9-10 · ${ncertLive} of ${NCERT_CHAPTER_CATALOG.length} chapters live`, progress: chaptersReadingProgress('ncert', NCERT_CHAPTER_CATALOG, progressMap), onClick: goNcert },
                            { icon: Brain, tint: 'bg-[#FFE3D3] text-[#C24E0A]', title: 'Reasoning', desc: `Methods and practice notes · ${reasoningNotes.length} ${reasoningNotes.length === 1 ? 'note' : 'notes'}`, progress: notesProgress(reasoningNotes), onClick: goReasoning },
                            { icon: Globe, tint: 'bg-[#DCE8F5] text-[#102A43]', title: 'General Awareness', desc: `GK, polity, economy and current affairs · ${gaNotes.length} ${gaNotes.length === 1 ? 'note' : 'notes'}`, progress: notesProgress(gaNotes), onClick: goGa },
                          ],
                        },
                        {
                          label: 'Quick Revision',
                          tiles: [
                            { icon: Layers, tint: 'bg-[#EEF5FC] text-[#1D6FB8]', title: 'All Subjects', desc: 'Browse every chapter and note together', onClick: goAll },
                            { icon: Sigma, tint: 'bg-[#FFE3D3] text-[#C24E0A]', title: 'Formula & Shortcut Vault', desc: `All formulas and shortcuts in one place · ${SUPER_COACHING_DATA.length} notes`, progress: notesProgress(SUPER_COACHING_DATA), onClick: goVault },
                            { icon: Bookmark, tint: 'bg-[#DCE8F5] text-[#102A43]', title: 'My Important Points', desc: `${importantCount} saved for revision`, onClick: goImportant },
                          ],
                        },
                      ]}
                    />
                  </div>
                );
              })()}

              {step === 'classTrack' && hubMode === 'maths' && (
                <ServiceHub
                  title="Select Track"
                  subtitle="Choose a Maths track to open its chapters."
                  ariaLabel="Select Maths track"
                  groups={[
                    {
                      label: 'All Tracks',
                      tiles: [{
                        icon: Layers, tint: 'bg-[#EEF4FA] text-[#102A43]', title: 'All Tracks',
                        desc: `${MATHS_CHAPTER_CATALOG.filter((c) => c.status === 'live').length} of ${MATHS_CHAPTER_CATALOG.length} chapters live \u2022 Every track together`,
                        badge: mathsTrackFilter === 'all' ? 'Selected' : 'Free',
                        progress: chaptersReadingProgress('maths', MATHS_CHAPTER_CATALOG, progressMap),
                        onClick: () => { setMathsTrackFilter('all'); setNotesStep('content'); },
                      }],
                    },
                    {
                      label: 'Maths Tracks',
                      tiles: MATHS_TRACKS.map((trk) => {
                        const chapters = MATHS_CHAPTER_CATALOG.filter((c) => c.trackId === trk.id);
                        return {
                          icon: Calculator, tint: 'bg-[#FFE3D3] text-[#C24E0A]', title: trk.shortLabel.en,
                          desc: `${chapters.filter((c) => c.status === 'live').length} of ${chapters.length} chapters live \u2022 ${trk.label.en}`,
                          badge: mathsTrackFilter === trk.id ? 'Selected' : undefined,
                          progress: chaptersReadingProgress('maths', chapters, progressMap),
                          onClick: () => { setMathsTrackFilter(trk.id); setNotesStep('content'); },
                        };
                      }),
                    },
                  ]}
                />
              )}

              {step === 'classTrack' && hubMode === 'ncert' && (
                <ServiceHub
                  title="Select Class"
                  subtitle="Choose a class to open its Science branches."
                  ariaLabel="Select NCERT class"
                  groups={[
                    {
                      label: 'All Classes',
                      tiles: [{
                        icon: Layers, tint: 'bg-[#EEF4FA] text-[#102A43]', title: 'All Classes',
                        desc: `${NCERT_CHAPTER_CATALOG.filter((c) => c.status === 'live').length} of ${NCERT_CHAPTER_CATALOG.length} chapters live \u2022 Class 9 and Class 10 together`,
                        badge: selectedClass === 'all' ? 'Selected' : 'Free',
                        progress: chaptersReadingProgress('ncert', NCERT_CHAPTER_CATALOG, progressMap),
                        onClick: () => { setSelectedClass('all'); setNotesStep('branch'); },
                      }],
                    },
                    {
                      label: 'Classes',
                      tiles: NCERT_CLASSES.map((cls) => {
                        const chapters = NCERT_CHAPTER_CATALOG.filter((c) => c.classId === cls.id);
                        return {
                          icon: BookOpen, tint: 'bg-[#DCE8F5] text-[#102A43]', title: cls.label.en,
                          desc: `${chapters.filter((c) => c.status === 'live').length} of ${chapters.length} chapters live \u2022 ${cls.bookTitle.en}`,
                          badge: selectedClass === cls.id ? 'Selected' : undefined,
                          progress: chaptersReadingProgress('ncert', chapters, progressMap),
                          onClick: () => { setSelectedClass(cls.id); setNotesStep('branch'); },
                        };
                      }),
                    },
                  ]}
                />
              )}

              {step === 'classTrack' && hubMode === 'shortcuts' && (
                <ServiceHub
                  title="Select Category"
                  subtitle="Choose a category to open its formula and shortcut notes."
                  ariaLabel="Select note category"
                  groups={[
                    {
                      label: 'All Categories',
                      tiles: [{
                        icon: Layers, tint: 'bg-[#EEF4FA] text-[#102A43]', title: 'All Categories',
                        desc: `${SUPER_COACHING_DATA.length} formula and shortcut notes \u2022 Every subject together`,
                        badge: selectedSubject === 'All' ? 'Selected' : 'Free',
                        progress: notesProgress(SUPER_COACHING_DATA),
                        onClick: () => { setSelectedSubject('All'); setNoteReaderOpen(false); setNotesStep('content'); },
                      }],
                    },
                    {
                      label: 'Categories',
                      tiles: ['General Science', 'Mathematics', 'Reasoning', 'Static GK & CA'].map((sub) => ({
                        icon: sub === 'Reasoning' ? Brain : sub === 'Static GK & CA' ? Globe : sub === 'Mathematics' ? Calculator : FlaskConical,
                        tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                        title: sub,
                        desc: `${SUPER_COACHING_DATA.filter((n) => n.subject === sub).length} formula and shortcut notes`,
                        badge: selectedSubject === sub ? 'Selected' : undefined,
                        progress: notesProgress(SUPER_COACHING_DATA.filter((n) => n.subject === sub)),
                        onClick: () => { setSelectedSubject(sub); setNoteReaderOpen(false); setNotesStep('content'); },
                      })),
                    },
                  ]}
                />
              )}

              {step === 'branch' && hubMode === 'ncert' && (
                <ServiceHub
                  title="Select Branch"
                  subtitle={`${selectedClass === 'all' ? 'All Classes' : classShortLabel(selectedClass)} \u2022 Choose a branch to open its chapters.`}
                  ariaLabel="Select Science branch"
                  groups={[
                    {
                      label: 'All Branches',
                      tiles: [{
                        icon: Layers, tint: 'bg-[#EEF4FA] text-[#102A43]', title: 'All Branches',
                        desc: `${NCERT_CHAPTER_CATALOG.filter((c) => inSelectedClass(c) && c.status === 'live').length} of ${NCERT_CHAPTER_CATALOG.filter(inSelectedClass).length} chapters live \u2022 Biology, Physics and Chemistry`,
                        badge: subjectFilter === 'all' ? 'Selected' : 'Free',
                        progress: chaptersReadingProgress('ncert', NCERT_CHAPTER_CATALOG.filter(inSelectedClass), progressMap),
                        onClick: () => { setSubjectFilter('all'); setNotesStep('content'); },
                      }],
                    },
                    {
                      label: 'Science Branches',
                      tiles: SUBJECT_SECTIONS.map((sub) => {
                        const chapters = NCERT_CHAPTER_CATALOG.filter((c) => inSelectedClass(c) && c.subjectId === sub.id);
                        return {
                          icon: SUBJECT_ICONS[sub.id] || FlaskConical,
                          tint: sub.id === 'biology' ? 'bg-[#ECFDF5] text-[#1E7A46]' : sub.id === 'chemistry' ? 'bg-[#FFF3EC] text-[#C24E0A]' : 'bg-[#EEF5FC] text-[#1D6FB8]',
                          title: sub.shortLabel.en,
                          desc: `${chapters.filter((c) => c.status === 'live').length} of ${chapters.length} chapters live \u2022 ${sub.description.en}`,
                          badge: subjectFilter === sub.id ? 'Selected' : undefined,
                          progress: chaptersReadingProgress('ncert', chapters, progressMap),
                          onClick: () => { setSubjectFilter(sub.id); setNotesStep('content'); },
                        };
                      }),
                    },
                  ]}
                />
              )}
            </div>
          );
        })()}
      </section>
      {hubMode !== 'home' && notesStep === 'content' && <AdBanner slot="inFeedNative" onOpenPassPro={onOpenPassPro} hideAds={hideAds} />}

      {hubMode === 'all' && notesStep === 'content' && (
        <div className="space-y-3 mt-5">
          {renderSearchBox('Search chapter or topic...')}
          {(() => {
            const groups = [
              { label: 'Maths Chapters', tiles: MATHS_CHAPTER_CATALOG.filter(matchesChapterSearch).map(mathsChapterTile) },
              { label: 'NCERT Science Chapters', tiles: NCERT_CHAPTER_CATALOG.filter(matchesChapterSearch).map(ncertChapterTile) },
              { label: 'Reasoning Notes', tiles: reasoningNotes.filter(matchesNoteSearch).map(shortcutNoteTile) },
              { label: 'General Awareness Notes', tiles: gaNotes.filter(matchesNoteSearch).map(shortcutNoteTile) },
            ].filter((g) => g.tiles.length > 0);
            if (groups.length === 0) return <p className="text-sm text-[#5B6570] py-6">No chapter matches your search. Clear the search to see all chapters.</p>;
            const total = groups.reduce((acc, g) => acc + g.tiles.length, 0);
            return (
              <ServiceHub
                title="All Chapters & Notes"
                subtitle={`${total} chapters and notes \u2022 Select one to open it.`}
                ariaLabel="All chapters and notes"
                groups={groups}
              />
            );
          })()}
        </div>
      )}

      {hubMode === 'maths' && notesStep === 'content' && (
        <div className="space-y-3 mt-5">
          {renderSearchBox('Search chapter or topic...')}
          {(() => {
            const chapters = MATHS_CHAPTER_CATALOG.filter((ch) =>
              (mathsTrackFilter === 'all' || ch.trackId === mathsTrackFilter) && matchesChapterSearch(ch));
            if (chapters.length === 0) return <p className="text-sm text-[#5B6570] py-6">No chapter matches your search. Clear the search to see all chapters.</p>;
            const live = chapters.filter((ch) => ch.status === 'live').length;
            // All Tracks: group tiles by track so combined chapters stay labelled.
            const groups = mathsTrackFilter !== 'all'
              ? [{ label: `${MATHS_TRACKS.find((t) => t.id === mathsTrackFilter)?.shortLabel.en || 'Maths'} Chapters`, tiles: chapters.map(mathsChapterTile) }]
              : MATHS_TRACKS.map((trk) => ({
                  label: `${trk.shortLabel.en} Chapters`,
                  tiles: chapters.filter((ch) => ch.trackId === trk.id).map(mathsChapterTile),
                })).filter((g) => g.tiles.length > 0);
            return (
              <ServiceHub
                title="Select Chapter"
                subtitle={`${live} of ${chapters.length} Maths chapters live \u2022 Select a chapter to open its notes.`}
                ariaLabel="Select Maths chapter"
                groups={groups}
              />
            );
          })()}
        </div>
      )}

      {/* ================= MODE 1: NCERT CLASS 9 & 10 PRO HUB ================= */}
      {hubMode === 'ncert' && notesStep === 'content' && (
        <div className="space-y-3 mt-5">
          {renderSearchBox('Search chapter or topic...')}
          {(() => {
            const chapters = NCERT_CHAPTER_CATALOG.filter((ch) =>
              inSelectedClass(ch)
              && (subjectFilter === 'all' || ch.subjectId === subjectFilter)
              && matchesChapterSearch(ch));
            if (chapters.length === 0) return <p className="text-sm text-[#5B6570] py-6">No chapter matches your selection. Use Back to change the class or branch, or clear the search.</p>;
            const live = chapters.filter((ch) => ch.status === 'live').length;
            // Group tiles by class (All Classes), else by branch (All Branches).
            const groups = selectedClass === 'all'
              ? NCERT_CLASSES.map((cls) => ({
                  label: `${cls.label.en} Chapters`,
                  tiles: chapters.filter((ch) => ch.classId === cls.id).map(ncertChapterTile),
                })).filter((g) => g.tiles.length > 0)
              : subjectFilter === 'all'
                ? SUBJECT_SECTIONS.map((sub) => ({
                    label: `${sub.shortLabel.en} Chapters`,
                    tiles: chapters.filter((ch) => ch.subjectId === sub.id).map(ncertChapterTile),
                  })).filter((g) => g.tiles.length > 0)
                : [{
                    label: `${classShortLabel(selectedClass)} ${SUBJECT_SECTIONS.find((x) => x.id === subjectFilter)?.shortLabel.en || 'Science'} Chapters`,
                    tiles: chapters.map(ncertChapterTile),
                  }];
            return (
              <ServiceHub
                title="Select Chapter"
                subtitle={`${live} of ${chapters.length} NCERT Science chapters live \u2022 Select a chapter to open its notes.`}
                ariaLabel="Select NCERT Science chapter"
                groups={groups}
              />
            );
          })()}
        </div>
      )}

      {/* ================= MODE: MY IMPORTANT POINTS ================= */}
      {hubMode === 'important' && notesStep === 'content' && (
        <div className="mt-5">
          <h3 className="text-base sm:text-lg font-extrabold text-[#102A43] mb-1 flex items-center gap-2">
            <Star className="w-5 h-5 text-[#C24E0A] fill-[#C24E0A]" />
            My Important Points
          </h3>
          <p className="text-sm text-[#5B6570] mb-4">Your chosen key points from every chapter, in one place for pre-exam revision.</p>
          <ImportantPointsView
            lang={catalogLang}
            onJump={jumpToImportantPoint}
            onBrowseNotes={() => { setHubMode('ncert'); setNotesStep('classTrack'); }}
          />
        </div>
      )}

      {/* ================= MODE 2: CLASSIC SHORTCUT & FORMULA HUB ================= */}
      {hubMode === 'shortcuts' && notesStep === 'content' && (
        <div>
          {!noteReaderOpen && <div className="my-5">{renderSearchBox('Search notes or formulas...')}</div>}

          {!noteReaderOpen ? (() => {
            const notes = SUPER_COACHING_DATA.filter((note) => {
              const matchSub = selectedSubject === 'All' || note.subject === selectedSubject;
              const matchSearch =
                note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                note.teacher.toLowerCase().includes(searchQuery.toLowerCase());
              return matchSub && matchSearch;
            });
            if (notes.length === 0) return <p className="text-sm text-[#5B6570] py-6">No note matches your search. Clear the search to see all notes.</p>;
            const groups = selectedSubject === 'All'
              ? [...new Set(notes.map((n) => n.subject))].map((sub) => ({
                  label: `${sub} Notes`,
                  tiles: notes.filter((n) => n.subject === sub).map(shortcutNoteTile),
                }))
              : [{ label: `${selectedSubject} Notes`, tiles: notes.map(shortcutNoteTile) }];
            return (
              <ServiceHub
                title="Select Note"
                subtitle={`${notes.length} formula and shortcut ${notes.length === 1 ? 'note' : 'notes'} \u2022 Select one to open it.`}
                ariaLabel="Select formula or shortcut note"
                groups={groups}
              />
            );
          })() : (
          <div className="space-y-3 mt-5">
            <ServiceBackBar
              title={activeNote.title}
              backLabel="All Notes"
              onBack={() => { setNoteReaderOpen(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            />
            <div className="bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] rounded-2xl p-5 sm:p-8">
              <div className="pb-4 border-b border-[#E3EAF2]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#C24E0A] uppercase tracking-[0.08em]">
                    {activeNote.subject} • {activeNote.category}
                  </span>
                  <span className="text-xs text-[#B34700] font-bold bg-[#FFF3EC] px-2.5 py-0.5 rounded-full border border-[#F5C6A8]">
                    {activeNote.badge}
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#102A43] tracking-tight mt-2">{activeNote.title}</h3>
                <p className="text-xs sm:text-sm text-[#5B6570] leading-relaxed mt-1">{activeNote.overview}</p>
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
                  <div key={idx} className="p-4 sm:p-5 rounded-[12px] bg-[#F5F8FC] border border-[#E3EAF2]">
                    <h4 className="text-sm font-extrabold text-[#102A43] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#1E7A46] shrink-0" />
                      <span>{point.title}</span>
                    </h4>

                    {point.formula && (
                      <div className="my-3 p-3 rounded-[10px] bg-white border border-[#F5C6A8] text-sm text-[#102A43] overflow-x-auto">
                        <MathText text={`$$${point.formula}$$`} />
                      </div>
                    )}

                    <p className="text-xs sm:text-sm text-[#3D4A57] leading-relaxed mt-2 font-normal">
                      {point.content}
                    </p>
                  </div>
                ))}
              </div>

              {/* Chapter completion + PYQ practice for this note */}
              <div className="mt-8 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl bg-[#F5F8FC] border border-[#E3EAF2] p-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-extrabold text-[#102A43]">
                      {progressMap[`shortcut:${activeNote.id}`]?.completed ? 'Chapter completed' : 'Finished this chapter?'}
                    </p>
                    <p className="text-[12.5px] text-[#5B6570]">
                      {progressMap[`shortcut:${activeNote.id}`]?.completed
                        ? 'Marked as done. It will appear in Revision Due after 7 days.'
                        : 'Mark it as done to track your notes progress and revision.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-pressed={Boolean(progressMap[`shortcut:${activeNote.id}`]?.completed)}
                    onClick={() => {
                      const done = Boolean(progressMap[`shortcut:${activeNote.id}`]?.completed);
                      saveReadingProgress({
                        key: `shortcut:${activeNote.id}`, hub: 'shortcut', chapterId: activeNote.id,
                        title: activeNote.title, sectionId: activeNote.id, sectionTitle: activeNote.category,
                        scrollY: 0, progressPct: done ? 0 : 100, completedOverride: !done,
                        completedAt: done ? undefined : Date.now(),
                      });
                      setProgressMap(loadReadingProgressMap());
                    }}
                    className={`shrink-0 inline-flex items-center justify-center gap-1.5 min-h-[48px] px-5 rounded-[10px] text-sm font-extrabold cursor-pointer touch-manipulation ${
                      progressMap[`shortcut:${activeNote.id}`]?.completed
                        ? 'bg-[#1E7A46] text-white'
                        : 'bg-white border border-[#1E7A46] text-[#1E7A46]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    {progressMap[`shortcut:${activeNote.id}`]?.completed ? 'Done' : 'Mark as Done'}
                  </button>
                </div>
                <ServiceHub
                  title="Chapter PYQs"
                  subtitle="Practise previous-year questions for this chapter, with answer checking and explanations."
                  ariaLabel="Chapter PYQ practice"
                  groups={[{
                    label: 'PYQ Practice',
                    tiles: (
                      activeNote.subject === 'Reasoning'
                        ? [
                            { label: 'Analogy & Classification PYQs', route: 'pyq/analogy-classification' },
                            { label: 'Series & Missing Numbers PYQs', route: 'pyq/series-missing-numbers' },
                            { label: 'Coding-Decoding PYQs', route: 'pyq/coding-decoding' },
                            { label: 'Blood Relations & Direction PYQs', route: 'pyq/blood-relations-direction' },
                          ]
                        : activeNote.subject === 'Static GK & CA'
                          ? [
                              { label: 'Indian Polity PYQs', route: 'pyq/indian-polity' },
                              { label: 'Awards, Sports & Books PYQs', route: 'pyq/awards-sports-books' },
                              { label: 'Economy, Banking & Schemes PYQs', route: 'pyq/economy-banking-schemes' },
                              { label: 'Science, Tech & Computers PYQs', route: 'pyq/science-tech-computers' },
                            ]
                          : activeNote.subject === 'Mathematics'
                            ? [
                                { label: 'Number System PYQs', route: 'pyq/number-system' },
                                { label: 'Ratio & Mixture PYQs', route: 'pyq/ratio-proportion-mixture' },
                                { label: 'Trigonometry PYQs', route: 'pyq/trigonometry' },
                              ]
                            : [{ label: 'Science, Tech & Computers PYQs', route: 'pyq/science-tech-computers' }]
                    ).map((l) => ({
                      icon: Zap,
                      tint: 'bg-[#EEF5FC] text-[#1D6FB8]',
                      title: l.label,
                      desc: 'Chapter-wise previous-year questions with solutions',
                      badge: 'Free',
                      onClick: () => (onNavigateTab ? onNavigateTab(l.route) : window.location.assign(`/${l.route}`)),
                    })),
                  }]}
                />
              </div>

              <div className="mt-8 p-5 sm:p-6 rounded-2xl bg-[#102A43] flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h5 className="text-[15px] font-extrabold text-white">Need a printable PDF for quick revision?</h5>
                  <p className="text-xs text-[#C9DCEC] mt-0.5">
                    Complete formula sheets + short notes ready for print & offline study.
                  </p>
                </div>
                <button
                  onClick={handleDownloadClick}
                  className="min-h-[48px] px-5 py-2 rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] text-white text-sm font-extrabold shrink-0 cursor-pointer transition-colors"
                >
                  {hasPassPro ? 'Print / Save as PDF' : 'Get PDF via Pass Pro (₹49)'}
                </button>
              </div>
            </div>
          </div>
          )}
        </div>
      )}

      {showExportModal && (
        <div className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4 overflow-y-auto overscroll-contain">
          <div className="max-w-md w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain bg-white border border-[#E3EAF2] rounded-2xl p-5 pt-12 sm:p-6 shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] relative space-y-4 my-auto">
            <button
              onClick={() => setShowExportModal(false)}
              className="absolute top-2.5 right-2.5 z-10 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-[10px] text-[#5B6570] hover:text-[#102A43] hover:bg-[#F5F8FC] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center pt-2">
              <div className="w-12 h-12 rounded-[12px] bg-[#EEF3F9] text-[#102A43] flex items-center justify-center mx-auto mb-3">
                <Printer className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-extrabold text-[#102A43]">Print / Export Notes PDF</h3>
              <p className="text-xs text-[#5B6570] mt-1">
                Pass Pro Active! You have full access to print and copy all formula sheets.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                onClick={() => window.print()}
                className="w-full min-h-[48px] py-3 rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] text-white font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>Print or Save as PDF (Chrome / Android)</span>
              </button>

              <button
                onClick={handleCopyFormulas}
                className="w-full min-h-[48px] py-2.5 rounded-[10px] bg-white hover:bg-[#F5F8FC] text-[#102A43] font-bold text-sm flex items-center justify-center gap-2 border border-[#D7E1EC] cursor-pointer transition-colors"
              >
                {copiedAll ? <Check className="w-4 h-4 text-[#1E7A46]" /> : <Copy className="w-4 h-4" />}
                <span>{copiedAll ? 'All Formulas Copied!' : 'Copy All Formulas to Clipboard'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
