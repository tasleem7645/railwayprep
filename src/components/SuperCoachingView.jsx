import React, { useState, useMemo, useEffect, lazy, Suspense } from 'react';
import { SUPER_COACHING_DATA } from '../data/superCoachingData';
import {
  NCERT_CLASSES,
  SUBJECT_SECTIONS,
  NCERT_CHAPTER_CATALOG,
} from '../data/ncert/ncertCatalog';
import { getNcertSlugByChapterId, getReasoningSlugByChapterId } from '../data/seoExpansionData';
import {
  MATHS_TRACKS,
  MATHS_CHAPTER_CATALOG,
} from '../data/maths/mathsCatalog';
import {
  REASONING_TRACKS,
  REASONING_CHAPTER_CATALOG,
  REASONING_QUICK_REVISION_ITEMS,
} from '../data/reasoning/reasoningCatalog';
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
const ReasoningProReader = lazyWithRetry(() => import('./reasoning/ReasoningProReader'), lazy);
const ReasoningQuickRevisionView = lazyWithRetry(() => import('./reasoning/ReasoningQuickRevisionView'), lazy);
const CmsPublished = lazyWithRetry(() => import('./CmsPublished'), lazy);
import { FREE_PDF_PACKS, buildFreePdfSheetHtml } from '../utils/freePdfBuilder';
import { trackEvent } from '../utils/googleServices';
import ProgressBar from './ProgressBar';
import {
  BookOpen, Sparkles, Zap, Download, Clock, Search,
  CheckCircle2, Printer, Copy, Check, X,
  Atom, FlaskConical, Dna, Layers, Globe, Calculator, Star, Brain, Bookmark, Sigma,
  FileDown, ClipboardList, Target, ArrowRight, FileText
} from 'lucide-react';

const SUBJECT_ICONS = {
  biology: Dna,
  physics: Atom,
  chemistry: FlaskConical,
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
  initialReasoningChapterId = null,
  initialReasoningQuickRevision = false,
  onReasoningChapterChange = null,
  onNavigateTab = null,
}) {
  const [hubMode, setHubMode] = useState(() =>
    String(initialHubMode || '').startsWith('shortcuts') ? 'shortcuts' : initialHubMode || 'home'
  ); // 'home' | 'all' | 'maths' | 'ncert' | 'reasoning' | 'shortcuts' | 'important' | 'pdfs'
  const [selectedClass, setSelectedClass] = useState('all'); // 'all' | 'class9' | 'class10'
  const [subjectFilter, setSubjectFilter] = useState('all'); // 'all' | 'biology' | 'physics' | 'chemistry'
  const [mathsTrackFilter, setMathsTrackFilter] = useState('all');
  const [reasoningTrackFilter, setReasoningTrackFilter] = useState('all');
  const [catalogLang, setCatalogLang] = useState('hi'); // chapter content language
  const [downloadedPackId, setDownloadedPackId] = useState(null);
  // Active NCERT / Maths / Reasoning Chapter Reader State
  const [activeChapterData, setActiveChapterData] = useState(null);
  const [activeMathsData, setActiveMathsData] = useState(null);
  const [activeReasoningData, setActiveReasoningData] = useState(null);
  const [quickRevisionOpen, setQuickRevisionOpen] = useState(() => Boolean(initialReasoningQuickRevision));
  const [loadingChapterId, setLoadingChapterId] = useState(null);
  const [chapterLoadError, setChapterLoadError] = useState('');
  const [progressMap, setProgressMap] = useState(() => loadReadingProgressMap());
  const [importantCount, setImportantCount] = useState(() => countImportantPoints());

  // Refresh real reading progress whenever the hub (re)appears.
  useEffect(() => {
    if (!activeChapterData && !activeMathsData && !activeReasoningData && !quickRevisionOpen) {
      setProgressMap(loadReadingProgressMap());
      setImportantCount(countImportantPoints());
    }
  }, [activeChapterData, activeMathsData, activeReasoningData, quickRevisionOpen, hubMode]);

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

  const handleDownloadFreePdfPack = (packId, mode = 'print') => {
    trackEvent('free_pdf_open', { pack_id: packId, action: mode });
    const html = buildFreePdfSheetHtml(packId);
    if (mode === 'download') {
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `RailwayPrep_${packId}_Free_Sheet.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDownloadedPackId(packId);
      setTimeout(() => setDownloadedPackId(null), 2500);
      return;
    }
    const win = window.open('', '_blank');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
      setTimeout(() => {
        try {
          win.print();
        } catch {}
      }, 250);
    }
  };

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
      } else {
        setSelectedSubject('All');
      }
      setNoteReaderOpen(true);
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

  const handleOpenReasoningChapter = async (chapter, opts = {}) => {
    if (!chapter?.loader) return;
    setLoadingChapterId(chapter.id);
    setChapterLoadError('');
    try {
      const mod = await chapter.loader();
      const loaded =
        (mod && mod.sections ? mod : null) ||
        mod?.default ||
        Object.values(mod || {}).find((v) => v && typeof v === 'object' && Array.isArray(v.sections)) ||
        Object.values(mod || {})[0];
      if (!loaded) throw new Error('Empty chapter module');
      setActiveChapterData(null);
      setActiveMathsData(null);
      setQuickRevisionOpen(false);
      setActiveReasoningData(loaded);
      if (!opts.skipUrlCallback) {
        onReasoningChapterChange?.(chapter);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Failed to load Reasoning chapter:', err);
      if (isChunkLoadError(err) && triggerOneTimeChunkReload()) return;
      setChapterLoadError(catalogLang === 'hi' ? 'रीज़निंग अध्याय लोड करने में समस्या आई। कृपया पुनः प्रयास करें।' : 'Failed to load Reasoning chapter. Please retry.');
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

  useEffect(() => {
    if (initialReasoningQuickRevision) {
      setHubMode('reasoning');
      setActiveReasoningData(null);
      setQuickRevisionOpen(true);
      return;
    }
    setQuickRevisionOpen(false);
    if (!initialReasoningChapterId) {
      setActiveReasoningData(null);
      return;
    }
    const target = REASONING_CHAPTER_CATALOG.find((c) => c.id === initialReasoningChapterId);
    if (!target) return;
    setHubMode('reasoning');
    setReasoningTrackFilter('all');
    if (activeReasoningData?.id !== target.id) {
      handleOpenReasoningChapter(target, { skipUrlCallback: true });
    }
  }, [initialReasoningChapterId, initialReasoningQuickRevision]);

  const openChapterFromProgress = (entry) => {
    if (!entry) return;
    if (entry.hub === 'shortcut') {
      const note = SUPER_COACHING_DATA.find((n) => n.id === entry.chapterId);
      if (note) {
        setHubMode('shortcuts');
        setSelectedSubject(note.subject);
        setActiveNote(note);
        setNoteReaderOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (entry.hub === 'maths') {
      const target = MATHS_CHAPTER_CATALOG.find((c) => c.id === entry.chapterId);
      if (target) { setHubMode('maths'); handleOpenMathsChapter(target); }
    } else if (entry.hub === 'reasoning') {
      const target = REASONING_CHAPTER_CATALOG.find((c) => c.id === entry.chapterId);
      if (target) { setHubMode('reasoning'); handleOpenReasoningChapter(target); }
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


  // Tile progress objects (real reading data) for every notes level.
  const pyqStatsByChapter = chapterPyqStatsByChapter();
  const chapterTileProgressWithPyq = (hub, ch) => {
    if (ch.status && ch.status !== 'live') return null;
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
    if (ch.status && ch.status !== 'live') return 'Coming soon';
    if (revised) return 'Revised';
    const entry = chapterProgress(hub, ch.id);
    if (entry?.completed) return 'Completed';
    const pct = Math.min(100, Math.max(0, entry?.progressPct || 0));
    return pct > 0 ? `${pct}% read` : 'Available';
  };

  // Next / related live chapter for the chapter-end card.
  const neighbourChapters = (hub, currentId) => {
    const catalog = hub === 'maths' ? MATHS_CHAPTER_CATALOG : hub === 'reasoning' ? REASONING_CHAPTER_CATALOG : NCERT_CHAPTER_CATALOG;
    const live = catalog.filter((c) => (!c.status || c.status === 'live') && c.loader);
    const idx = live.findIndex((c) => c.id === currentId);
    if (idx < 0) return {};
    const current = live[idx];
    const next = live[idx + 1] || null;
    const related =
      live.find(
        (c) =>
          c.id !== currentId &&
          c.id !== next?.id &&
          (hub === 'maths' || hub === 'reasoning' ? c.trackId === current.trackId : c.subjectId === current.subjectId && c.classId === current.classId)
      ) || live.find((c) => c.id !== currentId && c.id !== next?.id) || null;
    const open = (ch) => () => {
      if (!ch) return;
      if (hub === 'maths') handleOpenMathsChapter(ch);
      else if (hub === 'reasoning') handleOpenReasoningChapter(ch);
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

  const reasoningRevisedMap = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('railwayprep_reasoning_revised_v1') || '{}');
    } catch {
      return {};
    }
  }, [activeReasoningData]);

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
      <Search className="w-4 h-4 text-[#5B6570] dark:text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
      <input
        type="text"
        placeholder={placeholder}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full min-h-[46px] pl-10 pr-9 py-2 rounded-xl bg-white dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-sm text-[#102A43] dark:text-[#F8FAFC] placeholder:text-[#5B6570] dark:placeholder:text-[#94A3B8] focus:outline-none focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20 transition-colors"
      />
      {searchQuery && (
        <button
          type="button"
          onClick={() => setSearchQuery('')}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#5B6570] dark:text-[#94A3B8] hover:text-[#102A43] dark:hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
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
      tint: 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D]',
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
      tint: ch.subjectId === 'biology'
        ? 'bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80]'
        : ch.subjectId === 'chemistry'
          ? 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D]'
          : 'bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA]',
      title: ch.title[catalogLang],
      desc: `${classShortLabel(ch.classId)} \u2022 Chapter ${ch.chapterNumber}${branch ? ` \u2022 ${branch}` : ''} \u2022 ${ch.pyqHits}+ PYQs \u2022 ${ch.activitiesCount} activities`,
      badge: chapterBadge('ncert', ch, Boolean(revisedMap[ch.id])),
      progress: chapterTileProgressWithPyq('ncert', ch),
      onClick: () => handleOpenNcertChapter(ch),
    };
  };
  const reasoningChapterTile = (ch) => {
    const track = REASONING_TRACKS.find((t) => t.id === ch.trackId)?.shortLabel.en;
    return {
      icon: Brain,
      tint: 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D]',
      title: `Ch ${ch.chapterNumber}: ${ch.title[catalogLang]}`,
      desc: `${track ? `${track} \u2022 ` : ''}${ch.pyqHits}+ PYQs \u2022 2-3 Qs/Type \u2022 ${ch.tagline[catalogLang]}`,
      badge: chapterBadge('reasoning', ch, Boolean(reasoningRevisedMap[ch.id])),
      progress: chapterTileProgressWithPyq('reasoning', ch),
      onClick: () => handleOpenReasoningChapter(ch),
    };
  };
  const shortcutNoteTile = (note) => ({
    icon: note.subject === 'Reasoning' ? Brain : note.subject === 'Static GK & CA' ? Globe : note.subject === 'Mathematics' ? Calculator : FlaskConical,
    tint: 'bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA]',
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
      setActiveNote(note);
      setSearchQuery('');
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
            <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm py-20 text-center text-xs font-bold text-[#5B6570] dark:text-[#94A3B8]">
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
            <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm py-20 text-center text-xs font-bold text-[#5B6570] dark:text-[#94A3B8]">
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

  // If a full Reasoning Chapter Reader is open
  if (activeReasoningData) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <Suspense
          fallback={
            <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm py-20 text-center text-xs font-bold text-[#5B6570] dark:text-[#94A3B8]">
              Loading Interactive Reasoning Reader &amp; 3D Visual Lab...
            </div>
          }
        >
          <ReasoningProReader
            chapterData={activeReasoningData}
            allChapters={REASONING_CHAPTER_CATALOG}
            onSelectChapter={(ch) => handleOpenReasoningChapter(ch)}
            onOpenQuickRevision={() => {
              setActiveReasoningData(null);
              setQuickRevisionOpen(true);
              onReasoningChapterChange?.('quick-revision');
            }}
            onBack={() => {
              setActiveReasoningData(null);
              onReasoningChapterChange?.(null);
            }}
            onStartChapterQuiz={onStartChapterQuiz}
            {...neighbourChapters('reasoning', activeReasoningData.id)}
          />
        </Suspense>
        <AiInlineActionCard
          title={`AI Reasoning Shortcut: ${activeReasoningData.title?.[catalogLang] || activeReasoningData.title?.en || 'Reasoning Chapter'}`}
          subtitle="Instant exam-hall shortcut, polarity/pattern check, and top RRB PYQ trap alert"
          buttonLabel="Explain Reasoning Trick with AI"
          payloadBuilder={() => ({
            mode: 'concept_help',
            topic: 'Railway Reasoning Mastery',
            conceptTitle: activeReasoningData.title?.en || activeReasoningData.id,
            conceptSnippet: activeReasoningData.subtitle?.en || activeReasoningData.quickRevision60Sec?.[0]?.en || '',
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

  // If Exam-Eve All-19 Quick Revision Vault is open
  if (quickRevisionOpen) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
        <Suspense
          fallback={
            <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm py-20 text-center text-xs font-bold text-[#5B6570] dark:text-[#94A3B8]">
              Loading Exam-Eve 19-Chapter Reasoning Formula Vault...
            </div>
          }
        >
          <ReasoningQuickRevisionView
            tracks={REASONING_TRACKS}
            chapters={REASONING_CHAPTER_CATALOG}
            revisionItems={REASONING_QUICK_REVISION_ITEMS}
            onOpenChapter={(ch) => handleOpenReasoningChapter(ch)}
            onBack={() => {
              setQuickRevisionOpen(false);
              onReasoningChapterChange?.(null);
            }}
          />
        </Suspense>
      </div>
    );
  }

  const ncertProgress = chaptersReadingProgress('ncert', NCERT_CHAPTER_CATALOG, progressMap);
  const mathsProgress = chaptersReadingProgress('maths', MATHS_CHAPTER_CATALOG, progressMap);
  const reasoningProgress = chaptersReadingProgress('reasoning', REASONING_CHAPTER_CATALOG, progressMap);
  const activePillar =
    hubMode === 'pdfs'
      ? 'pdfs'
      : hubMode === 'shortcuts' || hubMode === 'important'
      ? 'shortcuts'
      : 'notes';
  const effectiveSubjectTab = hubMode === 'home' ? 'ncert' : hubMode;

  const goRoute = (route) => {
    if (onNavigateTab) {
      onNavigateTab(route);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.assign(`/${route}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-6 min-w-0">
      {chapterLoadError && (
        <div className="p-3.5 rounded-2xl bg-[#FFF1F2] dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-[#BE123C] dark:text-[#FB7185] text-xs sm:text-sm flex items-center justify-between gap-3">
          <span>{chapterLoadError}</span>
          <button
            type="button"
            onClick={() => setChapterLoadError('')}
            className="p-1 rounded-lg hover:bg-white/60 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Option 1 + Option 5 Top 60/40 Command Hero Bento */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Flagship Charcoal Hero + Instant Search */}
        <div className="lg:col-span-7 rp-keep-dark rounded-2xl bg-[#181B22] border border-white/10 p-5 sm:p-6 text-white shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EA580C] text-white rp-keep-white text-[10px] font-black uppercase tracking-wider">
                BILINGUAL EN + HI REVISION
              </span>
              <div
                className="inline-flex items-center rounded-xl bg-white/10 border border-white/15 p-0.5 text-[11px] font-bold"
                role="group"
                aria-label="Catalog language"
              >
                <button
                  type="button"
                  onClick={() => setCatalogLang('en')}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                    catalogLang === 'en' ? 'bg-[#EA580C] text-white rp-keep-white' : 'text-white/75 hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setCatalogLang('hi')}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer transition-colors ${
                    catalogLang === 'hi' ? 'bg-[#EA580C] text-white rp-keep-white' : 'text-white/75 hover:text-white'
                  }`}
                >
                  हिन्दी
                </button>
              </div>
            </div>

            <div>
              <h1 className="font-display text-2xl sm:text-[30px] font-extrabold text-white leading-tight tracking-tight">
                Smart Notes, Formula Vault &amp; Free A4 PDFs
              </h1>
              <p className="text-xs sm:text-sm text-white/75 mt-1 leading-relaxed">
                Chapter-wise NCERT &amp; Maths visual capsules, printable A4 cheat sheets, PYQ topic mapping, and spaced 7-day revision.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
              <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/10 text-white">
                {NCERT_CHAPTER_CATALOG.length} NCERT Science
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/10 text-white">
                {REASONING_CHAPTER_CATALOG.length} Reasoning Chapters
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/10 text-white">
                {MATHS_CHAPTER_CATALOG.filter((c) => c.status === 'live').length}/{MATHS_CHAPTER_CATALOG.length} Maths Live
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/10 text-white">
                {SUPER_COACHING_DATA.length} Shortcut Vault
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-[#16A34A]/20 border border-[#16A34A]/35 text-[#4ADE80]">
                {FREE_PDF_PACKS.length} Free A4 PDFs
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            {renderSearchBox("Search Optics, Syllogism, Coding, Blood Relation, CI/SI tricks...", true)}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-white/55 font-semibold mr-1">Trending:</span>
              {['Optics', 'Syllogism', 'Coding', 'Percentage', 'Railway Zones'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSearchQuery(tag)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-white/90 font-semibold cursor-pointer transition-colors"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setHubMode('pdfs');
                window.scrollTo({ top: 280, behavior: 'smooth' });
              }}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs font-black inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>Instant Free A4 PDFs</span>
            </button>
            <button
              type="button"
              onClick={() => goRoute('mock-tests')}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold cursor-pointer transition-colors"
            >
              3,110+ CBT Mocks →
            </button>
            <button
              type="button"
              onClick={() => goRoute('tools/rrb-answer-key-calculator')}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold cursor-pointer transition-colors"
            >
              Answer Key Rank →
            </button>
          </div>
        </div>

        {/* Right Retention & Reading Mastery Panel */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                Notes Mastery &amp; Revision
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setHubMode('important');
                }}
                className="px-2.5 py-1 rounded-full bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D] text-[11px] font-black cursor-pointer hover:underline"
              >
                {importantCount} Imp Points →
              </button>
            </div>

            <div className="space-y-2.5">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#243444] dark:text-[#E2E8F0]">NCERT Class 9–10 Science</span>
                  <span className="font-extrabold text-[#102A43] dark:text-[#F8FAFC] tabular-nums">{ncertProgress.label}</span>
                </div>
                <ProgressBar pct={ncertProgress.pct} tone="green" className="mt-1" />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#243444] dark:text-[#E2E8F0]">Railway Maths Mastery</span>
                  <span className="font-extrabold text-[#102A43] dark:text-[#F8FAFC] tabular-nums">{mathsProgress.label}</span>
                </div>
                <ProgressBar pct={mathsProgress.pct} tone="green" className="mt-1" />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#243444] dark:text-[#E2E8F0]">Railway Reasoning Mastery (19 Ch)</span>
                  <span className="font-extrabold text-[#102A43] dark:text-[#F8FAFC] tabular-nums">{reasoningProgress?.label || 'Not started yet • 0%'}</span>
                </div>
                <ProgressBar pct={reasoningProgress?.pct || 0} tone="green" className="mt-1" />
              </div>
            </div>
          </div>

          <div className="empty:hidden">
            <ContinueReadingCard onContinue={openChapterFromProgress} />
          </div>
          <RevisionDueCard onOpenChapter={openChapterFromProgress} />
        </div>
      </div>

      {/* CMS Published Notices/Notes */}
      <Suspense fallback={null}>
        <CmsPublished kinds={['note', 'notification']} />
      </Suspense>

      {/* Search Results Override OR Option 5 3-Pillar Switcher + Direct Explorer */}
      {searchQuery.trim() ? (() => {
        const q = searchQuery.trim().toLowerCase();
        const matchingPdfs = FREE_PDF_PACKS.filter((p) =>
          `${p.title} ${p.titleHi} ${p.description} ${p.badge}`.toLowerCase().includes(q)
        );
        const groups = [
          { label: 'Reasoning Chapters (19)', tiles: REASONING_CHAPTER_CATALOG.filter(matchesChapterSearch).map(reasoningChapterTile) },
          { label: 'NCERT Science Chapters', tiles: NCERT_CHAPTER_CATALOG.filter(matchesChapterSearch).map(ncertChapterTile) },
          { label: 'Maths Chapters', tiles: MATHS_CHAPTER_CATALOG.filter(matchesChapterSearch).map(mathsChapterTile) },
          { label: 'Formulas & Shortcut Vault', tiles: SUPER_COACHING_DATA.filter(matchesNoteSearch).map(shortcutNoteTile) },
        ].filter((g) => g.tiles.length > 0);
        const total = groups.reduce((acc, g) => acc + g.tiles.length, 0) + matchingPdfs.length;

        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#DFE3E8] dark:border-[#252B3B]">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                  Search Results for &ldquo;{searchQuery.trim()}&rdquo;
                </h2>
                <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">{total} matching notes, chapters &amp; PDFs</p>
              </div>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-bold text-[#102A43] dark:text-[#F8FAFC] cursor-pointer"
              >
                Clear Search ×
              </button>
            </div>

            {matchingPdfs.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {matchingPdfs.map((pack) => (
                  <div
                    key={pack.id}
                    className="p-4 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-black uppercase text-[#EA580C]">{pack.badge} • A4 PDF</span>
                      <div className="text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC] truncate">{pack.title}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadFreePdfPack(pack.id, 'print')}
                      className="shrink-0 px-3.5 py-2 rounded-xl bg-[#EA580C] text-white rp-keep-white text-xs font-black cursor-pointer"
                    >
                      Print PDF
                    </button>
                  </div>
                ))}
              </div>
            )}

            {groups.length === 0 && matchingPdfs.length === 0 ? (
              <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-8 text-center">
                <p className="text-sm font-bold text-[#102A43] dark:text-[#F8FAFC]">No chapter or formula matched your query.</p>
                <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] mt-1">Clear search or try keywords like Optics, Electricity, Percentage or Railway Zones.</p>
              </div>
            ) : (
              groups.length > 0 && (
                <ServiceHub
                  title="Matching Chapters & Formula Notes"
                  subtitle={`${total} results ready — click any item to open it directly.`}
                  ariaLabel="Search results"
                  groups={groups}
                />
              )
            )}
          </div>
        );
      })() : (
        <div className="space-y-6">
          {/* Option 5: 3 Clean Pillar Switchers */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3" role="tablist" aria-label="Study Notes & PDF pillars">
            {[
              {
                id: 'notes',
                icon: BookOpen,
                badge: 'CHAPTER HUB',
                title: 'Chapter-Wise Smart Notes',
                desc: `${NCERT_CHAPTER_CATALOG.length} NCERT + ${REASONING_CHAPTER_CATALOG.length} Reasoning + ${MATHS_CHAPTER_CATALOG.length} Maths & GK`,
                onClick: () => {
                  if (activePillar !== 'notes') setHubMode('ncert');
                  setNoteReaderOpen(false);
                },
              },
              {
                id: 'pdfs',
                icon: FileDown,
                badge: 'FREE A4 PRINT',
                title: 'Free Printable A4 PDFs',
                desc: `${FREE_PDF_PACKS.length} Instant Cheat Sheets + ${NCERT_CHAPTER_CATALOG.length} Chapter Readers`,
                onClick: () => {
                  setHubMode('pdfs');
                  setNoteReaderOpen(false);
                },
              },
              {
                id: 'shortcuts',
                icon: Sigma,
                badge: `${importantCount} IMP SAVED`,
                title: 'Shortcut Vault & Imp Points',
                desc: `${SUPER_COACHING_DATA.length} High-Speed Capsules + Bookmarked Revision Points`,
                onClick: () => {
                  if (hubMode !== 'important') setHubMode('shortcuts');
                  setNoteReaderOpen(false);
                },
              },
            ].map((p) => {
              const Icon = p.icon;
              const isSelected = activePillar === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={p.onClick}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
                    isSelected
                      ? 'bg-white dark:bg-[#141822] border-[#EA580C] ring-2 ring-[#EA580C]/15 shadow-sm'
                      : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/50'
                  }`}
                >
                  <span
                    className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center ${
                      isSelected
                        ? 'bg-[#EA580C] text-white rp-keep-white'
                        : 'bg-[#F4F7FA] dark:bg-[#1B2230] text-[#102A43] dark:text-[#F8FAFC]'
                    }`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#EA580C]">{p.badge}</span>
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-[#16A34A]" aria-hidden="true" />
                      )}
                    </span>
                    <span className="block text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC] mt-0.5">{p.title}</span>
                    <span className="block text-[11px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5 leading-snug">{p.desc}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* PILLAR 1: CHAPTER-WISE SMART NOTES (Direct 1-Click Subject + Branch Filters) */}
          {activePillar === 'notes' && (
            <div className="space-y-4">
              {/* Subject Tabs Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-2.5 shadow-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'ncert', label: `NCERT Science (${NCERT_CHAPTER_CATALOG.length})` },
                    { id: 'reasoning', label: `Reasoning (${REASONING_CHAPTER_CATALOG.length})` },
                    { id: 'maths', label: `Mathematics (${MATHS_CHAPTER_CATALOG.length})` },
                    { id: 'all', label: 'All Subjects' },
                  ].map((tab) => {
                    const active = effectiveSubjectTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setHubMode(tab.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white'
                            : 'text-[#3D4A57] dark:text-[#CBD5E1] hover:bg-[#F4F7FA] dark:hover:bg-[#1B2230]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setQuickRevisionOpen(true);
                      onReasoningChapterChange?.('quick-revision');
                    }}
                    className="px-3 py-2 rounded-xl text-xs font-extrabold text-[#EA580C] dark:text-[#FF8A3D] bg-[#EA580C]/10 dark:bg-[#EA580C]/20 hover:bg-[#EA580C]/15 cursor-pointer"
                  >
                    ⚡ Reasoning Quick Formula Vault
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigateTab
                        ? onNavigateTab('notes/general-awareness')
                        : (setHubMode('shortcuts'), setSelectedSubject('Static GK & CA'), setNoteReaderOpen(true))
                    }
                    className="px-3 py-2 rounded-xl text-xs font-bold text-[#3D4A57] dark:text-[#CBD5E1] hover:bg-[#F4F7FA] dark:hover:bg-[#1B2230] cursor-pointer"
                  >
                    General Awareness ({gaNotes.length})
                  </button>
                </div>
              </div>

              {/* NCERT Filter Pills + Grid */}
              {effectiveSubjectTab === 'ncert' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 pr-3 border-r border-[#DFE3E8] dark:border-[#252B3B]">
                      {[
                        { id: 'all', label: 'All Classes' },
                        { id: 'class9', label: 'Class 9' },
                        { id: 'class10', label: 'Class 10' },
                      ].map((cls) => (
                        <button
                          key={cls.id}
                          type="button"
                          onClick={() => setSelectedClass(cls.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                            selectedClass === cls.id
                              ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                              : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1]'
                          }`}
                        >
                          {cls.label}
                        </button>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { id: 'all', label: 'All Branches' },
                        ...SUBJECT_SECTIONS.map((s) => ({ id: s.id, label: s.shortLabel.en })),
                      ].map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setSubjectFilter(sub.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                            subjectFilter === sub.id
                              ? 'bg-[#181B22] dark:bg-[#1D6FB8] text-white rp-keep-white border-transparent'
                              : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1]'
                          }`}
                        >
                          {sub.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <AdBanner slot="inFeedNative" onOpenPassPro={onOpenPassPro} hideAds={hideAds} />

                  {(() => {
                    const chapters = NCERT_CHAPTER_CATALOG.filter(
                      (ch) =>
                        inSelectedClass(ch) &&
                        (subjectFilter === 'all' || ch.subjectId === subjectFilter)
                    );
                    return (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {chapters.map((ch) => {
                          const Icon = SUBJECT_ICONS[ch.subjectId] || FlaskConical;
                          const branch = SUBJECT_SECTIONS.find((x) => x.id === ch.subjectId)?.shortLabel.en || ch.subjectId;
                          const badge = chapterBadge('ncert', ch, Boolean(revisedMap[ch.id]));
                          const entry = chapterProgress('ncert', ch.id);
                          const pct = Math.min(100, Math.max(0, Math.round(entry?.progressPct || 0)));
                          const tintCls =
                            ch.subjectId === 'biology'
                              ? 'bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80]'
                              : ch.subjectId === 'chemistry'
                              ? 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D]'
                              : 'bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA]';
                          return (
                            <div
                              key={ch.id}
                              className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/50 shadow-sm p-4 flex flex-col justify-between gap-3 transition-colors"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${tintCls}`}>
                                    <Icon className="w-3.5 h-3.5" />
                                    <span>{branch}</span>
                                  </span>
                                  <span className="text-[11px] font-black text-[#EA580C] dark:text-[#FF8A3D]">
                                    {ch.pyqHits}+ PYQs Mapped
                                  </span>
                                </div>
                                <div>
                                  <div className="text-[11px] font-bold text-[#5B6570] dark:text-[#94A3B8]">
                                    {classShortLabel(ch.classId)} • Chapter {ch.chapterNumber} • {ch.activitiesCount} Labs
                                  </div>
                                  <h3 className="text-sm sm:text-base font-extrabold text-[#102A43] dark:text-[#F8FAFC] mt-0.5 leading-snug">
                                    {ch.title[catalogLang]}
                                  </h3>
                                  <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] mt-1 line-clamp-2">
                                    {ch.tagline[catalogLang]}
                                  </p>
                                </div>
                              </div>

                              <div className="space-y-2.5 pt-1">
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between text-[11px]">
                                    <span className="font-semibold text-[#5B6570] dark:text-[#94A3B8]">Mastery</span>
                                    <span className="font-extrabold text-[#16A34A] dark:text-[#4ADE80] tabular-nums">
                                      {badge}
                                    </span>
                                  </div>
                                  <ProgressBar pct={entry?.completed ? 100 : pct} tone="green" />
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenNcertChapter(ch)}
                                    disabled={loadingChapterId === ch.id}
                                    className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs font-black cursor-pointer transition-colors disabled:opacity-60"
                                  >
                                    {loadingChapterId === ch.id ? 'Loading...' : 'Read Notes'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => goRoute(`notes/${getNcertSlugByChapterId(ch.id) || ''}`)}
                                    className="px-3 min-h-[38px] rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-bold text-[#102A43] dark:text-[#F8FAFC] cursor-pointer"
                                    title="Permalink"
                                  >
                                    Share URL
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Reasoning Track Filter Pills + Quick Revision Banner + 19-Chapter Grid */}
              {effectiveSubjectTab === 'reasoning' && (
                <div className="space-y-4">
                  {/* Reasoning Quick Revision & Visual Hero Banner */}
                  <div className="rp-keep-dark rounded-2xl bg-[#181B22] border border-white/10 p-4 sm:p-5 text-white shadow-sm grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    <div className="md:col-span-8 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#EA580C] text-white rp-keep-white text-[10px] font-black uppercase">
                          ALP • NTPC • GROUP D • JE • TECH
                        </span>
                        <span className="text-[11px] font-bold text-white/75">
                          19 PYQ-Mapped Chapters • 2–3 Qs per Type
                        </span>
                      </div>
                      <h2 className="font-display text-lg sm:text-xl font-extrabold text-white">
                        Interactive Railway Reasoning Hub (Flowcharts, 3D Labs &amp; Bilingual Tricks)
                      </h2>
                      <p className="text-xs text-white/75 leading-relaxed">
                        Every topic uses concise visual rules, 3D interactive simulators (Compass, Seating, 100–50 Syllogism, EJOTY Coding, Age/Blood Tree), decision flowcharts &amp; exam-eve formulas.
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setQuickRevisionOpen(true);
                            onReasoningChapterChange?.('quick-revision');
                          }}
                          className="px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Zap className="w-4 h-4" />
                          <span>Exam-Eve All-19 Quick Formula Revision</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadFreePdfPack('reasoning-alp-a4', 'print')}
                          className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Print All-19 A4 PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => goRoute('notes/reasoning')}
                          className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold cursor-pointer transition-colors"
                        >
                          SEO Directory →
                        </button>
                      </div>
                    </div>
                    <div className="md:col-span-4">
                      <img
                        src="/reasoning-notes/hero-reasoning-hub.webp"
                        alt="Railway Reasoning 3D Concept Illustration"
                        loading="lazy"
                        className="w-full h-36 sm:h-40 object-cover rounded-xl border border-white/15"
                      />
                    </div>
                  </div>

                  {/* 4 Track Filter Pills */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setReasoningTrackFilter('all')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                        reasoningTrackFilter === 'all'
                          ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                          : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1]'
                      }`}
                    >
                      All Tracks ({REASONING_CHAPTER_CATALOG.length})
                    </button>
                    {REASONING_TRACKS.map((trk) => (
                      <button
                        key={trk.id}
                        type="button"
                        onClick={() => setReasoningTrackFilter(trk.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                          reasoningTrackFilter === trk.id
                            ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                            : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1]'
                        }`}
                      >
                        {trk.shortLabel[catalogLang] || trk.shortLabel.en}
                      </button>
                    ))}
                  </div>

                  <AdBanner slot="inFeedNative" onOpenPassPro={onOpenPassPro} hideAds={hideAds} />

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {REASONING_CHAPTER_CATALOG.filter(
                      (ch) => reasoningTrackFilter === 'all' || ch.trackId === reasoningTrackFilter
                    ).map((ch) => {
                      const track = REASONING_TRACKS.find((t) => t.id === ch.trackId)?.shortLabel?.[catalogLang] || 'Reasoning';
                      const badge = chapterBadge('reasoning', ch, Boolean(reasoningRevisedMap[ch.id]));
                      const entry = chapterProgress('reasoning', ch.id);
                      const pct = Math.min(100, Math.max(0, Math.round(entry?.progressPct || 0)));
                      return (
                        <div
                          key={ch.id}
                          className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/50 shadow-sm p-4 flex flex-col justify-between gap-3 transition-colors"
                        >
                          <div className="space-y-2">
                            {ch.imageUrl && (
                              <img
                                src={ch.imageUrl}
                                alt={ch.title[catalogLang]}
                                loading="lazy"
                                className="w-full h-24 object-cover rounded-xl border border-[#DFE3E8] dark:border-[#252B3B]"
                              />
                            )}
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D] text-[10px] font-black uppercase">
                                <Brain className="w-3.5 h-3.5" />
                                <span>{track}</span>
                              </span>
                              <span className="text-[11px] font-black text-[#EA580C] dark:text-[#FF8A3D]">
                                {ch.pyqHits}+ PYQs
                              </span>
                            </div>
                            <div>
                              <div className="text-[11px] font-bold text-[#5B6570] dark:text-[#94A3B8]">
                                Chapter {ch.chapterNumber} • {badge}
                              </div>
                              <h3 className="text-sm sm:text-base font-extrabold text-[#102A43] dark:text-[#F8FAFC] mt-0.5 leading-snug">
                                {ch.title[catalogLang]}
                              </h3>
                              <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] mt-1 line-clamp-2">
                                {ch.tagline[catalogLang]}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-2.5 pt-1">
                            <ProgressBar pct={entry?.completed ? 100 : pct} tone="green" />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={loadingChapterId === ch.id}
                                onClick={() => handleOpenReasoningChapter(ch)}
                                className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs font-black transition-colors cursor-pointer"
                              >
                                {loadingChapterId === ch.id ? 'Loading...' : 'Open Interactive Notes →'}
                              </button>
                              <button
                                type="button"
                                onClick={() => goRoute(`notes/${getReasoningSlugByChapterId(ch.id) || ''}`)}
                                className="px-3 min-h-[38px] rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-bold text-[#102A43] dark:text-[#F8FAFC] cursor-pointer"
                                title="Permalink"
                              >
                                Share URL
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Maths Track Filter Pills + Grid */}
              {effectiveSubjectTab === 'maths' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setMathsTrackFilter('all')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                        mathsTrackFilter === 'all'
                          ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                          : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1]'
                      }`}
                    >
                      All Tracks ({MATHS_CHAPTER_CATALOG.length})
                    </button>
                    {MATHS_TRACKS.map((trk) => (
                      <button
                        key={trk.id}
                        type="button"
                        onClick={() => setMathsTrackFilter(trk.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                          mathsTrackFilter === trk.id
                            ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                            : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1]'
                        }`}
                      >
                        {trk.shortLabel.en}
                      </button>
                    ))}
                  </div>

                  <AdBanner slot="inFeedNative" onOpenPassPro={onOpenPassPro} hideAds={hideAds} />

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {MATHS_CHAPTER_CATALOG.filter(
                      (ch) => mathsTrackFilter === 'all' || ch.trackId === mathsTrackFilter
                    ).map((ch) => {
                      const track = MATHS_TRACKS.find((t) => t.id === ch.trackId)?.shortLabel.en || 'Maths';
                      const badge = chapterBadge('maths', ch, Boolean(mathsRevisedMap[ch.id]));
                      const entry = chapterProgress('maths', ch.id);
                      const pct = Math.min(100, Math.max(0, Math.round(entry?.progressPct || 0)));
                      const isLive = ch.status === 'live';
                      return (
                        <div
                          key={ch.id}
                          className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/50 shadow-sm p-4 flex flex-col justify-between gap-3 transition-colors"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D] text-[10px] font-black uppercase">
                                <Calculator className="w-3.5 h-3.5" />
                                <span>{track}</span>
                              </span>
                              <span className="text-[11px] font-black text-[#EA580C] dark:text-[#FF8A3D]">
                                {ch.pyqHits}+ PYQs
                              </span>
                            </div>
                            <div>
                              <div className="text-[11px] font-bold text-[#5B6570] dark:text-[#94A3B8]">
                                Chapter {ch.chapterNumber} • {badge}
                              </div>
                              <h3 className="text-sm sm:text-base font-extrabold text-[#102A43] dark:text-[#F8FAFC] mt-0.5 leading-snug">
                                {ch.title[catalogLang]}
                              </h3>
                              <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] mt-1 line-clamp-2">
                                {ch.tagline[catalogLang]}
                              </p>
                            </div>
                          </div>

                          <div className="space-y-2.5 pt-1">
                            {isLive && (
                              <div className="space-y-1">
                                <ProgressBar pct={entry?.completed ? 100 : pct} tone="green" />
                              </div>
                            )}
                            <button
                              type="button"
                              disabled={!isLive || loadingChapterId === ch.id}
                              onClick={() => handleOpenMathsChapter(ch)}
                              className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-black transition-colors ${
                                isLive
                                  ? 'bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white cursor-pointer'
                                  : 'bg-[#F4F7FA] dark:bg-[#1B2230] text-[#5B6570] dark:text-[#94A3B8] border border-[#DFE3E8] dark:border-[#252B3B] cursor-not-allowed'
                              }`}
                            >
                              {loadingChapterId === ch.id ? 'Loading...' : isLive ? 'Open Interactive Maths →' : 'Coming Soon'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Combined All Subjects View */}
              {effectiveSubjectTab === 'all' && (
                <div className="space-y-4">
                  <AdBanner slot="inFeedNative" onOpenPassPro={onOpenPassPro} hideAds={hideAds} />
                  <ServiceHub
                    title="All Chapters & Notes"
                    subtitle={`${REASONING_CHAPTER_CATALOG.length + MATHS_CHAPTER_CATALOG.length + NCERT_CHAPTER_CATALOG.length + SUPER_COACHING_DATA.length} chapters and shortcut capsules`}
                    ariaLabel="All chapters and notes"
                    groups={[
                      { label: 'Reasoning Chapters (19)', tiles: REASONING_CHAPTER_CATALOG.map(reasoningChapterTile) },
                      { label: 'NCERT Science Chapters', tiles: NCERT_CHAPTER_CATALOG.map(ncertChapterTile) },
                      { label: 'Maths Chapters', tiles: MATHS_CHAPTER_CATALOG.map(mathsChapterTile) },
                      { label: 'Reasoning Shortcut Vault', tiles: reasoningNotes.map(shortcutNoteTile) },
                      { label: 'General Awareness Notes', tiles: gaNotes.map(shortcutNoteTile) },
                    ]}
                  />
                </div>
              )}
            </div>
          )}

          {/* PILLAR 2: FREE PRINTABLE A4 PDF PACKS */}
          {activePillar === 'pdfs' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-[#102A43] dark:text-[#F8FAFC]">
                    Instant Printable A4 Formula PDF Packs (No Login Required)
                  </h2>
                  <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">
                    Print clean A4 revision sheets or save offline files for Physics, Chemistry, Maths &amp; 18 Railway Zones.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => goRoute('free-pdfs')}
                  className="px-4 py-2 rounded-xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-extrabold text-[#EA580C] dark:text-[#FF8A3D] hover:border-[#EA580C] cursor-pointer"
                >
                  Open Full 26 NCERT PDF Hub →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {FREE_PDF_PACKS.map((pack) => (
                  <div
                    key={pack.id}
                    className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-5 shadow-sm flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D] text-[10px] font-black uppercase">
                          {pack.badge}
                        </span>
                        <span className="text-[11px] font-bold text-[#5B6570] dark:text-[#94A3B8]">
                          {pack.topicCount} Topics / Cards
                        </span>
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold text-[#102A43] dark:text-[#F8FAFC]">{pack.title}</h3>
                      <p className="text-xs text-[#1D6FB8] dark:text-[#60A5FA] font-semibold">{pack.titleHi}</p>
                      <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] leading-relaxed">{pack.description}</p>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleDownloadFreePdfPack(pack.id, 'print')}
                        className="flex-1 min-w-[150px] min-h-[42px] px-4 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Printer className="w-4 h-4" />
                        <span>Print / Save A4 PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadFreePdfPack(pack.id, 'download')}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] border border-[#DFE3E8] dark:border-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        {downloadedPackId === pack.id ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" />
                            <span className="text-[#16A34A] dark:text-[#4ADE80]">Saved!</span>
                          </>
                        ) : (
                          <>
                            <Download className="w-4 h-4" />
                            <span>Offline File</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PILLAR 3: OPTION 4 VISUAL FORMULA FLASH-CARDS & MY IMPORTANT POINTS */}
          {activePillar === 'shortcuts' && (
            <div className="space-y-4">
              {/* Switch between Shortcut Vault vs My Important Points */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-2.5 shadow-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setHubMode('shortcuts');
                      setNoteReaderOpen(false);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                      hubMode === 'shortcuts'
                        ? 'bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white'
                        : 'text-[#3D4A57] dark:text-[#CBD5E1] hover:bg-[#F4F7FA] dark:hover:bg-[#1B2230]'
                    }`}
                  >
                    Formula &amp; Shortcut Vault ({SUPER_COACHING_DATA.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHubMode('important');
                      setNoteReaderOpen(false);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer ${
                      hubMode === 'important'
                        ? 'bg-[#181B22] dark:bg-[#EA580C] text-white rp-keep-white'
                        : 'text-[#3D4A57] dark:text-[#CBD5E1] hover:bg-[#F4F7FA] dark:hover:bg-[#1B2230]'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5" />
                    <span>My Important Points ({importantCount})</span>
                  </button>
                </div>

                {hubMode === 'shortcuts' && !noteReaderOpen && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {['All', 'General Science', 'Mathematics', 'Reasoning', 'Static GK & CA'].map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => setSelectedSubject(sub)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer border ${
                          selectedSubject === sub
                            ? 'bg-[#EA580C] text-white rp-keep-white border-[#EA580C]'
                            : 'bg-[#F4F7FA] dark:bg-[#1B2230] border-[#DFE3E8] dark:border-[#252B3B] text-[#3D4A57] dark:text-[#CBD5E1]'
                        }`}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {hubMode === 'important' ? (
                <ImportantPointsView
                  lang={catalogLang}
                  onJump={jumpToImportantPoint}
                  onBrowseNotes={() => setHubMode('ncert')}
                />
              ) : !noteReaderOpen ? (
                /* Option 4 Visual Formula Flash-Cards Grid */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {SUPER_COACHING_DATA.filter(
                    (note) => selectedSubject === 'All' || note.subject === selectedSubject
                  ).map((note) => {
                    const firstFormula = note.points?.find((p) => p.formula);
                    const done = Boolean(progressMap[`shortcut:${note.id}`]?.completed);
                    return (
                      <div
                        key={note.id}
                        className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C]/50 shadow-sm p-4 sm:p-5 flex flex-col justify-between gap-3.5 transition-colors"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-0.5 rounded-lg bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA] text-[10px] font-black uppercase">
                              {note.subject} • {note.points.length} Points
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                done
                                  ? 'bg-[#ECFDF5] dark:bg-[#16A34A]/20 text-[#16A34A] dark:text-[#4ADE80]'
                                  : 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 text-[#EA580C] dark:text-[#FF8A3D]'
                              }`}
                            >
                              {done ? 'Completed ✓' : note.readTime}
                            </span>
                          </div>

                          <h3 className="text-base font-extrabold text-[#102A43] dark:text-[#F8FAFC] leading-snug">
                            {note.title}
                          </h3>

                          {firstFormula ? (
                            <div className="p-2.5 rounded-xl bg-[#F4F7FA] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-xs text-[#102A43] dark:text-[#F8FAFC] overflow-x-auto">
                              <MathText text={`$$${firstFormula.formula}$$`} />
                            </div>
                          ) : (
                            <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] line-clamp-2">{note.overview}</p>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const prev = progressMap[`shortcut:${note.id}`];
                              if (!prev?.completed) {
                                saveReadingProgress({
                                  key: `shortcut:${note.id}`,
                                  hub: 'shortcut',
                                  chapterId: note.id,
                                  title: note.title,
                                  sectionId: note.id,
                                  sectionTitle: note.category,
                                  scrollY: 0,
                                  progressPct: prev?.progressPct || 0,
                                });
                              }
                              setActiveNote(note);
                              setNoteReaderOpen(true);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-xs font-black cursor-pointer transition-colors"
                          >
                            Read Capsule →
                          </button>
                          <button
                            type="button"
                            onClick={handleDownloadClick}
                            className="px-3 min-h-[38px] rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] border border-[#DFE3E8] dark:border-[#252B3B] text-xs font-bold text-[#102A43] dark:text-[#F8FAFC] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>PDF</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                /* Open Capsule Reader View */
                <div className="space-y-4">
                  <ServiceBackBar
                    title={activeNote.title}
                    backLabel="All Formula Capsules"
                    onBack={() => {
                      setNoteReaderOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                  <div className="bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-sm rounded-2xl p-5 sm:p-8">
                    <div className="pb-4 border-b border-[#DFE3E8] dark:border-[#252B3B]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#EA580C] uppercase tracking-[0.08em]">
                          {activeNote.subject} • {activeNote.category}
                        </span>
                        <span className="text-xs text-[#EA580C] dark:text-[#FF8A3D] font-bold bg-[#EA580C]/10 dark:bg-[#EA580C]/20 px-2.5 py-0.5 rounded-full border border-[#EA580C]/25">
                          {activeNote.badge}
                        </span>
                      </div>
                      <h3 className="text-xl sm:text-2xl font-extrabold text-[#102A43] dark:text-[#F8FAFC] tracking-tight mt-2">
                        {activeNote.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5B6570] dark:text-[#94A3B8] leading-relaxed mt-1">
                        {activeNote.overview}
                      </p>
                    </div>

                    <div className="mt-6 space-y-4">
                      {activeNote?.infographicKey && FORMULA_VAULT_INFOGRAPHICS[activeNote.infographicKey] && (
                        <InfographicTemplateSVG
                          spec={FORMULA_VAULT_INFOGRAPHICS[activeNote.infographicKey]}
                          lang={catalogLang}
                          badgeLabel={catalogLang === 'hi' ? 'इन्फोग्राफिक सारांश चार्ट' : 'Visual Infographic Summary'}
                        />
                      )}

                      {activeNote.points.map((point, idx) => (
                        <div key={idx} className="p-4 sm:p-5 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B]">
                          <h4 className="text-sm font-extrabold text-[#102A43] dark:text-[#F8FAFC] flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80] shrink-0" />
                            <span>{point.title}</span>
                          </h4>

                          {point.formula && (
                            <div className="my-3 p-3 rounded-xl bg-white dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-sm text-[#102A43] dark:text-[#F8FAFC] overflow-x-auto">
                              <MathText text={`$$${point.formula}$$`} />
                            </div>
                          )}

                          <p className="text-xs sm:text-sm text-[#3D4A57] dark:text-[#CBD5E1] leading-relaxed mt-2">
                            {point.content}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6">
                      <AiInlineActionCard
                        title={`AI Formula & Trap Explainer: ${activeNote.title}`}
                        subtitle="Get an exam-hall 15-second shortcut and common numerical mistake warning"
                        buttonLabel="Explain Shortcut with AI"
                        payloadBuilder={() => ({
                          mode: 'concept_help',
                          topic: activeNote.subject,
                          conceptTitle: activeNote.title,
                          conceptSnippet: activeNote.overview || '',
                        })}
                        lang={catalogLang}
                        user={user}
                        onOpenAuth={onOpenAuth}
                        onOpenPassPro={onOpenPassPro}
                        compact
                      />
                    </div>

                    {/* Completion + Chapter PYQs */}
                    <div className="mt-6 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl bg-[#F4F7FA] dark:bg-[#1B2230] border border-[#DFE3E8] dark:border-[#252B3B] p-4">
                        <div className="flex-1 min-w-0">
                          <p className="text-[14px] font-extrabold text-[#102A43] dark:text-[#F8FAFC]">
                            {progressMap[`shortcut:${activeNote.id}`]?.completed ? 'Chapter completed' : 'Finished this capsule?'}
                          </p>
                          <p className="text-[12.5px] text-[#5B6570] dark:text-[#94A3B8]">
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
                              key: `shortcut:${activeNote.id}`,
                              hub: 'shortcut',
                              chapterId: activeNote.id,
                              title: activeNote.title,
                              sectionId: activeNote.id,
                              sectionTitle: activeNote.category,
                              scrollY: 0,
                              progressPct: done ? 0 : 100,
                              completedOverride: !done,
                              completedAt: done ? undefined : Date.now(),
                            });
                            setProgressMap(loadReadingProgressMap());
                          }}
                          className={`shrink-0 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 rounded-xl text-sm font-extrabold cursor-pointer touch-manipulation ${
                            progressMap[`shortcut:${activeNote.id}`]?.completed
                              ? 'bg-[#16A34A] text-white rp-keep-white'
                              : 'bg-white dark:bg-[#141822] border border-[#16A34A] text-[#16A34A] dark:text-[#4ADE80]'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          {progressMap[`shortcut:${activeNote.id}`]?.completed ? 'Done ✓' : 'Mark as Done'}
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
                            tint: 'bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA]',
                            title: l.label,
                            desc: 'Chapter-wise previous-year questions with solutions',
                            badge: 'Free',
                            onClick: () => goRoute(l.route),
                          })),
                        }]}
                      />
                    </div>

                    <div className="rp-keep-dark mt-6 p-5 sm:p-6 rounded-2xl bg-[#181B22] border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-white">
                      <div>
                        <h5 className="text-[15px] font-extrabold text-white">Need a printable PDF for quick revision?</h5>
                        <p className="text-xs text-white/75 mt-0.5">
                          Complete formula sheets + short notes ready for print &amp; offline study.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleDownloadClick}
                        className="min-h-[44px] px-5 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white text-sm font-black shrink-0 cursor-pointer transition-colors"
                      >
                        {hasPassPro ? 'Print / Save as PDF' : 'Get PDF via Pass Pro (₹49)'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Bottom Dual Promo Strip (Site Core Strengths: 3,110+ CBT Mocks & Answer Key Checker) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rp-keep-dark p-5 sm:p-6 rounded-2xl bg-[#181B22] border border-white/10 flex flex-col justify-between gap-4 text-white">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#FF8A3D]">FULL-LENGTH TEST SERIES</span>
            <h3 className="text-base sm:text-lg font-extrabold text-white mt-1">
              Test Your Revised Chapters in a Real TCS CBT Mock
            </h3>
            <p className="text-xs text-white/75 mt-1">
              3,110+ RRB ALP, NTPC, Group D &amp; JE shifts with bilingual UI &amp; instant AIR.
            </p>
          </div>
          <button
            type="button"
            onClick={() => goRoute('mock-tests')}
            className="w-full sm:w-auto min-h-[42px] px-5 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <ClipboardList className="w-4 h-4" />
            <span>Explore 3,110+ Mock Tests →</span>
          </button>
        </div>

        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] flex flex-col justify-between gap-4 shadow-sm">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#16A34A] dark:text-[#4ADE80]">DIGIALM RESPONSE SHEET TOOL</span>
            <h3 className="text-base sm:text-lg font-extrabold text-[#102A43] dark:text-[#F8FAFC] mt-1">
              Instant RRB Answer Key &amp; Normalized Rank Checker
            </h3>
            <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] mt-1">
              Paste your RRB answer key URL to calculate normalized marks, zone cutoff buffer &amp; shift rank.
            </p>
          </div>
          <button
            type="button"
            onClick={() => goRoute('tools/rrb-answer-key-calculator')}
            className="w-full sm:w-auto min-h-[42px] px-5 py-2 rounded-xl bg-[#181B22] dark:bg-[#1B2230] hover:bg-[#252B3B] text-white rp-keep-white font-black text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors border border-[#252B3B]"
          >
            <Target className="w-4 h-4 text-[#FF8A3D]" />
            <span>Check Answer Key Rank →</span>
          </button>
        </div>
      </div>

      {showExportModal && (
        <div className="fixed inset-0 z-[70] bg-[#0B0E14]/75 backdrop-blur-md flex items-center justify-center p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4 overflow-y-auto overscroll-contain">
          <div className="max-w-md w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-5 pt-12 sm:p-6 shadow-2xl relative space-y-4 my-auto">
            <button
              type="button"
              onClick={() => setShowExportModal(false)}
              className="absolute top-2.5 right-2.5 z-10 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#5B6570] dark:text-[#94A3B8] hover:text-[#102A43] dark:hover:text-white hover:bg-[#F4F7FA] dark:hover:bg-[#1B2230] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center pt-2">
              <div className="w-12 h-12 rounded-xl bg-[#EEF5FC] dark:bg-[#1D6FB8]/20 text-[#1D6FB8] dark:text-[#60A5FA] flex items-center justify-center mx-auto mb-3">
                <Printer className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-extrabold text-[#102A43] dark:text-[#F8FAFC]">Print / Export Notes PDF</h3>
              <p className="text-xs text-[#5B6570] dark:text-[#94A3B8] mt-1">
                Pass Pro Active! You have full access to print and copy all formula sheets.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full min-h-[46px] py-3 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Printer className="w-4 h-4" />
                <span>Print or Save as PDF (Chrome / Android)</span>
              </button>

              <button
                type="button"
                onClick={handleCopyFormulas}
                className="w-full min-h-[46px] py-2.5 rounded-xl bg-[#F4F7FA] dark:bg-[#1B2230] hover:bg-[#EEF2F6] dark:hover:bg-[#252B3B] text-[#102A43] dark:text-[#F8FAFC] font-bold text-sm flex items-center justify-center gap-2 border border-[#DFE3E8] dark:border-[#252B3B] cursor-pointer transition-colors"
              >
                {copiedAll ? <Check className="w-4 h-4 text-[#16A34A] dark:text-[#4ADE80]" /> : <Copy className="w-4 h-4" />}
                <span>{copiedAll ? 'All Formulas Copied!' : 'Copy All Formulas to Clipboard'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
