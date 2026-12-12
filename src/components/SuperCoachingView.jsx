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
import { StepPathBar, StepOptions } from './navigation/CascadeSelector';
import { countImportantPoints } from '../utils/importantPoints';
import InfographicTemplateSVG from './infographics/InfographicTemplateSVG';
import { FORMULA_VAULT_INFOGRAPHICS } from '../data/infographics/portalInfographicsData';
import { lazyWithRetry, isChunkLoadError, triggerOneTimeChunkReload } from '../utils/chunkRecovery';

const NcertProReader = lazyWithRetry(() => import('./ncert/NcertProReader'), lazy);
const MathsProReader = lazyWithRetry(() => import('./maths/MathsProReader'), lazy);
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
      // Preselected subject: land on the content step, path bar on top.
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
    if (entry.hub === 'maths') {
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

  // Real subject progress: average read % across live chapters only.
  const subjectProgress = (hub, catalog) => {
    const live = catalog.filter((c) => c.status === 'live');
    if (!live.length) return 0;
    const total = live.reduce((sum, ch) => {
      const entry = chapterProgress(hub, ch.id);
      return sum + (entry?.completed ? 100 : Math.min(100, Math.max(0, entry?.progressPct || 0)));
    }, 0);
    return Math.round(total / live.length);
  };

  const renderChapterProgress = (hub, ch) => {
    if (ch.status !== 'live') return null;
    const entry = chapterProgress(hub, ch.id);
    const pct = entry?.completed ? 100 : Math.min(100, Math.max(0, entry?.progressPct || 0));
    const started = Boolean(entry && (pct > 0 || entry.sectionId));
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold">
          <span className={entry?.completed ? 'text-[#1E7A46]' : started ? 'text-[#C24E0A]' : 'text-[#5B6570]'}>
            {entry?.completed ? '✓ Completed' : started ? `${pct}% read` : 'Start'}
          </span>
          {started && !entry?.completed && entry.sectionTitle && (
            <span className="text-[#5B6570] truncate max-w-[55%]">{entry.sectionTitle}</span>
          )}
        </div>
        <div className="h-1.5 rounded-full bg-[#E8EDF1] overflow-hidden" aria-hidden="true">
          <div
            className={`h-full rounded-full ${entry?.completed ? 'bg-[#1E7A46]' : 'bg-[#C24E0A]'}`}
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

  const renderGroupHeading = (label, count) => (
    <h2 className="text-[15px] font-extrabold text-[#102A43] pt-3 first:pt-0">
      {label} <span className="text-[12px] font-bold text-[#5B6570]">({count})</span>
    </h2>
  );

  const subjectChip = (label) => label ? (
    <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3EC] text-[#B34700] border border-[#F5C6A8]">{label}</span>
  ) : null;

  const renderMathsChapterRow = (ch, subjectLabel = null) => {
    const isLive = ch.status === 'live';
    const isRev = Boolean(mathsRevisedMap[ch.id]);
    const track = MATHS_TRACKS.find((t) => t.id === ch.trackId)?.shortLabel.en;
    return (
      <div key={`maths-${ch.id}`} className="rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] hover:border-[#C9DCEC] transition-colors p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
            {subjectChip(subjectLabel)}
            <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3F9] text-[#102A43]">Chapter {ch.chapterNumber}</span>
            {track && <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3F9] text-[#102A43]">{track}</span>}
            <span className={isLive ? 'text-[#1E7A46]' : 'text-[#5B6570]'}>{isLive ? 'Available' : 'Coming soon'}</span>
            {isRev && <span className="text-[#1E7A46]">✓ Revised</span>}
            <span className="text-[#5B6570]">{ch.pyqHits}+ PYQs</span>
          </div>
          <h3 className="text-[16px] font-extrabold text-[#102A43]">{ch.title[catalogLang]}</h3>
          <p className="text-[13px] text-[#5B6570] leading-snug">{ch.tagline[catalogLang]}</p>
          {renderChapterProgress('maths', ch)}
        </div>
        {isLive ? (
          <button
            type="button"
            onClick={() => handleOpenMathsChapter(ch)}
            className="shrink-0 min-h-[48px] px-5 rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] text-white text-sm font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer touch-manipulation transition-colors"
          >
            {loadingChapterId === ch.id ? 'Loading...' : 'Open Notes'}
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <span className="shrink-0 min-h-[48px] px-5 rounded-[10px] bg-[#F5F8FC] border border-[#E3EAF2] text-[#5B6570] text-sm font-bold inline-flex items-center gap-1.5">
            <Lock className="w-4 h-4" /> Coming soon
          </span>
        )}
      </div>
    );
  };

  const renderNcertChapterRow = (ch, subjectLabel = null) => {
    const isLive = ch.status === 'live';
    const isRev = Boolean(revisedMap[ch.id]);
    const branch = SUBJECT_SECTIONS.find((x) => x.id === ch.subjectId)?.shortLabel.en;
    return (
      <div key={`ncert-${ch.id}`} className="rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] hover:border-[#C9DCEC] transition-colors p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
            {subjectChip(subjectLabel)}
            <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3F9] text-[#102A43]">{classShortLabel(ch.classId)}</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3F9] text-[#102A43]">Chapter {ch.chapterNumber}</span>
            {branch && <span className="px-2.5 py-0.5 rounded-full bg-[#EEF3F9] text-[#102A43]">{branch}</span>}
            <span className={isLive ? 'text-[#1E7A46]' : 'text-[#5B6570]'}>{isLive ? 'Available' : 'Coming soon'}</span>
            {isRev && <span className="text-[#1E7A46]">✓ Revised</span>}
            <span className="text-[#5B6570]">{ch.pyqHits}+ PYQs</span>
          </div>
          <h3 className="text-[16px] font-extrabold text-[#102A43]">{ch.title[catalogLang]}</h3>
          <p className="text-[13px] text-[#5B6570] leading-snug">{ch.tagline[catalogLang]}</p>
          <p className="text-[12px] font-semibold text-[#5B6570]">{ch.activitiesCount} Activities • {ch.figuresCount} Figures • {ch.pages} Pages</p>
          {renderChapterProgress('ncert', ch)}
        </div>
        {isLive ? (
          <a
            href={`/notes/${getNcertSlugByChapterId(ch.id) || ch.id}`}
            onClick={(e) => { e.preventDefault(); handleOpenNcertChapter(ch); }}
            className="shrink-0 min-h-[48px] px-5 rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] text-white text-sm font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer touch-manipulation transition-colors"
          >
            {loadingChapterId === ch.id ? 'Loading...' : 'Open Notes'}
            <ChevronRight className="w-4 h-4" />
          </a>
        ) : (
          <span className="shrink-0 min-h-[48px] px-5 rounded-[10px] bg-[#F5F8FC] border border-[#E3EAF2] text-[#5B6570] text-sm font-bold inline-flex items-center gap-1.5">
            <Lock className="w-4 h-4" /> Coming soon
          </span>
        )}
      </div>
    );
  };

  const renderShortcutNoteRow = (note, subjectLabel) => (
    <div key={`note-${note.id}`} className="rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] hover:border-[#C9DCEC] transition-colors p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-3">
      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
          {subjectChip(subjectLabel)}
          <span className="text-[#5B6570] inline-flex items-center gap-1"><Clock className="w-3 h-3" aria-hidden="true" /> {note.readTime}</span>
        </div>
        <h3 className="text-[16px] font-extrabold text-[#102A43]">{note.title}</h3>
        <p className="text-[13px] text-[#5B6570] leading-snug">{note.overview}</p>
      </div>
      <button
        type="button"
        onClick={() => { setHubMode('shortcuts'); setSelectedSubject(note.subject); setVaultFlow(note.subject !== 'Reasoning' && note.subject !== 'Static GK & CA'); setActiveNote(note); setSearchQuery(''); setNotesStep('content'); }}
        className="shrink-0 min-h-[48px] px-5 rounded-[10px] bg-[#C24E0A] hover:bg-[#A84308] text-white text-sm font-extrabold inline-flex items-center justify-center gap-1 cursor-pointer touch-manipulation transition-colors"
      >
        Open Notes
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );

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
      <h1 className="text-[30px] sm:text-[36px] font-extrabold text-[#102A43] tracking-tight">Smart Notes</h1>
      <p className="text-[15px] text-[#5B6570] mt-1">Chapter-wise notes for RRB exams</p>
      {(notesStep === 'subject' || hubMode === 'home') && (
        <div className="mt-4">
          {renderSearchBox('Search chapters, formulas, topics', true)}
        </div>
      )}
      <div className="my-4 empty:hidden">
        <ContinueReadingCard onContinue={openChapterFromProgress} />
      </div>
      {/* Step-by-step selector: Subject -> Class/Track/Category -> Branch
          -> chapter list. Choosing an option hides that step's list and
          shows only the next step; chosen steps stay in the path bar. */}
      <section aria-label="Notes" className="mb-5">
        <p className="text-[13px] text-[#5B6570] mb-4">
          Select a subject, then its class or track, then open a chapter. Choose All Subjects or All Classes to browse everything together. Chapter notes are in Hindi and English.
        </p>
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
          const hasStep2 = hubMode === 'maths' || hubMode === 'ncert' || (hubMode === 'shortcuts' && vaultFlow);
          const totalSteps = hubMode === 'ncert' ? 3 : hasStep2 ? 2 : 1;
          // Never show a later step without a subject; Branch is NCERT-only.
          const step = hubMode === 'home' ? 'subject'
            : notesStep === 'branch' && hubMode !== 'ncert' ? 'content'
            : notesStep;
          const goSubject = () => { setNotesStep('subject'); setSearchQuery(''); };
          const goStep2 = () => setNotesStep('classTrack');
          const goBranch = () => setNotesStep('branch');
          const backTarget =
            step === 'classTrack' ? goSubject
            : step === 'branch' ? goStep2
            : step === 'content'
              ? (hubMode === 'ncert' ? goBranch : hasStep2 ? goStep2 : goSubject)
            : null;
          const pathSteps = [
            step !== 'subject' && subjectLabel
              ? { label: 'Subject', value: subjectLabel, onClick: goSubject }
              : null,
            (step === 'branch' || step === 'content') && step2Value
              ? { label: step2Label.replace('Select ', ''), value: step2Value, onClick: goStep2 }
              : null,
            step === 'content' && branchValue
              ? { label: 'Branch', value: branchValue, onClick: goBranch }
              : null,
          ].filter(Boolean);

          return (
            <div className="space-y-3">
              {step !== 'subject' && (
                <StepPathBar steps={pathSteps} onBack={backTarget} onChange={goSubject} />
              )}

              {step === 'subject' && (() => {
                const goAll = () => { setHubMode('all'); setSearchQuery(''); setNotesStep('content'); };
                const goMaths = () => { setHubMode('maths'); setSearchQuery(''); setNotesStep('classTrack'); };
                const goNcert = () => { setHubMode('ncert'); setSearchQuery(''); setNotesStep('classTrack'); };
                const goReasoning = () => (onNavigateTab ? onNavigateTab('notes/reasoning') : (setHubMode('shortcuts'), setSelectedSubject('Reasoning'), setVaultFlow(false), setNotesStep('content')));
                const goGa = () => (onNavigateTab ? onNavigateTab('notes/general-awareness') : (setHubMode('shortcuts'), setSelectedSubject('Static GK & CA'), setVaultFlow(false), setNotesStep('content')));
                const goVault = () => { setHubMode('shortcuts'); setSelectedSubject('All'); setVaultFlow(true); setSearchQuery(''); setNotesStep('classTrack'); };
                const goImportant = () => { setHubMode('important'); setSearchQuery(''); setNotesStep('content'); };
                const chips = [
                  { key: 'all', label: 'All Subjects', selected: hubMode === 'all' || hubMode === 'home', onSelect: goAll },
                  { key: 'maths', label: 'Maths', selected: hubMode === 'maths', onSelect: goMaths },
                  { key: 'ncert', label: 'Science', selected: hubMode === 'ncert', onSelect: goNcert },
                  { key: 'reasoning', label: 'Reasoning', selected: hubMode === 'shortcuts' && !vaultFlow && selectedSubject === 'Reasoning', onSelect: goReasoning },
                  { key: 'ga', label: 'General Awareness', selected: hubMode === 'shortcuts' && !vaultFlow && selectedSubject === 'Static GK & CA', onSelect: goGa },
                ];
                const mathsLive = MATHS_CHAPTER_CATALOG.filter((c) => c.status === 'live').length;
                const ncertLive = NCERT_CHAPTER_CATALOG.filter((c) => c.status === 'live').length;

                // Live search across chapters, formulas and topics.
                if (searchQuery.trim()) {
                  const groups = [
                    { label: 'Maths', rows: MATHS_CHAPTER_CATALOG.filter(matchesChapterSearch).map((ch) => renderMathsChapterRow(ch, 'Maths')) },
                    { label: 'NCERT Science', rows: NCERT_CHAPTER_CATALOG.filter(matchesChapterSearch).map((ch) => renderNcertChapterRow(ch, 'NCERT Science')) },
                    { label: 'Formulas & Shortcut Notes', rows: SUPER_COACHING_DATA.filter(matchesNoteSearch).map((note) => renderShortcutNoteRow(note, note.subject)) },
                  ].filter((g) => g.rows.length > 0);
                  return (
                    <div className="space-y-3">
                      <p className="text-[13px] font-bold text-[#5B6570]">
                        Search results for &ldquo;{searchQuery.trim()}&rdquo;
                      </p>
                      {groups.length === 0 ? (
                        <p className="text-sm text-[#5B6570] py-6">No chapter, formula or topic matches your search. Clear the search to browse all subjects.</p>
                      ) : groups.map((g) => (
                        <React.Fragment key={g.label}>
                          {renderGroupHeading(g.label, g.rows.length)}
                          {g.rows}
                        </React.Fragment>
                      ))}
                    </div>
                  );
                }

                return (
                  <div className="space-y-4">
                    <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 pb-0.5" role="tablist" aria-label="Notes subjects">
                      {chips.map((chip) => (
                        <button
                          key={chip.key}
                          type="button"
                          role="tab"
                          aria-selected={chip.selected}
                          onClick={chip.onSelect}
                          className={`shrink-0 min-h-[48px] px-5 rounded-full border text-[15px] font-extrabold whitespace-nowrap cursor-pointer touch-manipulation transition-colors ${
                            chip.selected
                              ? 'bg-[#102A43] border-[#102A43] text-white'
                              : 'bg-white border-[#E3D9CF] text-[#102A43] hover:border-[#C24E0A]'
                          }`}
                        >
                          {chip.label}
                        </button>
                      ))}
                    </div>

                    <StepOptions
                      label="Select Subject"
                      stepNumber={1}
                      totalSteps={3}
                      variant="cards"
                      options={[
                        { key: 'maths', label: 'Maths', icon: Calculator, iconBg: 'bg-[#FFE3D3] text-[#C24E0A]', sub: `${mathsLive} chapters available now`, count: MATHS_CHAPTER_CATALOG.length, countLabel: 'Chapters', progress: subjectProgress('maths', MATHS_CHAPTER_CATALOG), selected: hubMode === 'maths', onSelect: goMaths },
                        { key: 'ncert', label: 'NCERT Science', icon: FlaskConical, iconBg: 'bg-[#DCE8F5] text-[#102A43]', sub: `Class 9-10 · ${ncertLive} chapters available`, count: NCERT_CHAPTER_CATALOG.length, countLabel: 'Chapters', progress: subjectProgress('ncert', NCERT_CHAPTER_CATALOG), selected: hubMode === 'ncert', onSelect: goNcert },
                        { key: 'reasoning', label: 'Reasoning', icon: Brain, iconBg: 'bg-[#FFE3D3] text-[#C24E0A]', sub: 'Methods and practice notes', count: reasoningNotes.length, countLabel: reasoningNotes.length === 1 ? 'Note' : 'Notes', progress: null, selected: hubMode === 'shortcuts' && !vaultFlow && selectedSubject === 'Reasoning', onSelect: goReasoning },
                        { key: 'ga', label: 'General Awareness', icon: Globe, iconBg: 'bg-[#DCE8F5] text-[#102A43]', sub: 'GK, polity, economy and current affairs', count: gaNotes.length, countLabel: gaNotes.length === 1 ? 'Note' : 'Notes', progress: null, selected: hubMode === 'shortcuts' && !vaultFlow && selectedSubject === 'Static GK & CA', onSelect: goGa },
                      ]}
                    />

                    <button
                      type="button"
                      onClick={goVault}
                      className="w-full text-left rounded-2xl bg-[#FFF0E6] border border-[#F5C6A8] p-4 sm:p-5 flex items-center gap-4 cursor-pointer touch-manipulation hover:border-[#C24E0A] transition-colors"
                    >
                      <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#C24E0A] text-white shrink-0">
                        <Sigma className="w-7 h-7" aria-hidden="true" />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-[17px] font-extrabold text-[#102A43] leading-snug">Formula &amp; Shortcut Vault</span>
                        <span className="block text-[13px] text-[#5B6570] mt-0.5">All formulas and shortcuts in one place · {SUPER_COACHING_DATA.length} notes</span>
                      </span>
                      <span className="shrink-0 inline-flex items-center gap-1.5 min-h-[48px] px-4 rounded-[12px] bg-[#C24E0A] text-white text-sm font-extrabold">
                        Open <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={goImportant}
                      className="w-full text-left rounded-2xl bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] p-4 sm:p-5 flex items-center gap-4 cursor-pointer touch-manipulation hover:border-[#C9DCEC] transition-colors"
                    >
                      <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#DCE8F5] text-[#102A43] shrink-0">
                        <Bookmark className="w-6 h-6" aria-hidden="true" />
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-[17px] font-extrabold text-[#102A43] leading-snug">My Important Points</span>
                        <span className="block text-[13px] text-[#5B6570] mt-0.5">Your saved points from notes</span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block text-[15px] font-extrabold text-[#102A43] tabular-nums">{importantCount} saved</span>
                        <span className="block text-[12px] font-semibold text-[#5B6570]">for revision</span>
                      </span>
                    </button>
                  </div>
                );
              })()}

              {step === 'classTrack' && hubMode === 'maths' && (
                <StepOptions
                  label="Select Track"
                  stepNumber={2}
                  totalSteps={totalSteps}
                  options={[
                    { key: 'all', label: 'All Tracks', sub: 'Every Maths chapter together, grouped by track', count: MATHS_CHAPTER_CATALOG.length, selected: mathsTrackFilter === 'all', onSelect: () => { setMathsTrackFilter('all'); setNotesStep('content'); } },
                    ...MATHS_TRACKS.map((trk) => ({
                      key: trk.id, label: trk.shortLabel.en, sub: trk.label.en,
                      count: MATHS_CHAPTER_CATALOG.filter((c) => c.trackId === trk.id).length,
                      selected: mathsTrackFilter === trk.id,
                      onSelect: () => { setMathsTrackFilter(trk.id); setNotesStep('content'); },
                    })),
                  ]}
                />
              )}

              {step === 'classTrack' && hubMode === 'ncert' && (
                <StepOptions
                  label="Select Class"
                  stepNumber={2}
                  totalSteps={totalSteps}
                  options={[
                    { key: 'all', label: 'All Classes', sub: 'Class 9 and Class 10 chapters together', count: NCERT_CHAPTER_CATALOG.length, selected: selectedClass === 'all', onSelect: () => { setSelectedClass('all'); setNotesStep('branch'); } },
                    ...NCERT_CLASSES.map((cls) => ({
                      key: cls.id, label: cls.label.en, sub: cls.bookTitle.en,
                      count: NCERT_CHAPTER_CATALOG.filter((c) => c.classId === cls.id).length,
                      selected: selectedClass === cls.id,
                      onSelect: () => { setSelectedClass(cls.id); setNotesStep('branch'); },
                    })),
                  ]}
                />
              )}

              {step === 'classTrack' && hubMode === 'shortcuts' && (
                <StepOptions
                  label="Select Category"
                  stepNumber={2}
                  totalSteps={totalSteps}
                  options={['All', 'General Science', 'Mathematics', 'Reasoning', 'Static GK & CA'].map((sub) => ({
                    key: sub, label: sub === 'All' ? 'All Categories' : sub,
                    count: sub === 'All' ? SUPER_COACHING_DATA.length : SUPER_COACHING_DATA.filter((n) => n.subject === sub).length,
                    selected: selectedSubject === sub,
                    onSelect: () => { setSelectedSubject(sub); setNotesStep('content'); },
                  }))}
                />
              )}

              {step === 'branch' && hubMode === 'ncert' && (
                <StepOptions
                  label="Select Branch"
                  stepNumber={3}
                  totalSteps={totalSteps}
                  options={[
                    { key: 'all', label: 'All Branches', sub: 'Biology, Physics and Chemistry', count: NCERT_CHAPTER_CATALOG.filter(inSelectedClass).length, selected: subjectFilter === 'all', onSelect: () => { setSubjectFilter('all'); setNotesStep('content'); } },
                    ...SUBJECT_SECTIONS.map((sub) => ({
                      key: sub.id, label: sub.shortLabel.en, sub: sub.description.en,
                      count: NCERT_CHAPTER_CATALOG.filter((c) => inSelectedClass(c) && c.subjectId === sub.id).length,
                      selected: subjectFilter === sub.id,
                      onSelect: () => { setSubjectFilter(sub.id); setNotesStep('content'); },
                    })),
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
              { label: 'Maths', rows: MATHS_CHAPTER_CATALOG.filter(matchesChapterSearch).map((ch) => renderMathsChapterRow(ch, 'Maths')) },
              { label: 'NCERT Science', rows: NCERT_CHAPTER_CATALOG.filter(matchesChapterSearch).map((ch) => renderNcertChapterRow(ch, 'NCERT Science')) },
              { label: 'Reasoning', rows: reasoningNotes.filter(matchesNoteSearch).map((note) => renderShortcutNoteRow(note, 'Reasoning')) },
              { label: 'General Awareness', rows: gaNotes.filter(matchesNoteSearch).map((note) => renderShortcutNoteRow(note, 'General Awareness')) },
            ].filter((g) => g.rows.length > 0);
            if (groups.length === 0) return <p className="text-sm text-[#5B6570] py-6">No chapter matches your search. Clear the search to see all chapters.</p>;
            return groups.map((g) => (
              <React.Fragment key={g.label}>
                {renderGroupHeading(g.label, g.rows.length)}
                {g.rows}
              </React.Fragment>
            ));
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
            if (mathsTrackFilter !== 'all') return chapters.map((ch) => renderMathsChapterRow(ch));
            // All Tracks: group by track so combined chapters stay labelled.
            return MATHS_TRACKS.map((trk) => {
              const rows = chapters.filter((ch) => ch.trackId === trk.id);
              if (rows.length === 0) return null;
              return (
                <React.Fragment key={trk.id}>
                  {renderGroupHeading(trk.shortLabel.en, rows.length)}
                  {rows.map((ch) => renderMathsChapterRow(ch))}
                </React.Fragment>
              );
            });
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
            if (selectedClass !== 'all') return chapters.map((ch) => renderNcertChapterRow(ch));
            // All Classes: group by class; each row also carries its class tag.
            return NCERT_CLASSES.map((cls) => {
              const rows = chapters.filter((ch) => ch.classId === cls.id);
              if (rows.length === 0) return null;
              return (
                <React.Fragment key={cls.id}>
                  {renderGroupHeading(cls.label.en, rows.length)}
                  {rows.map((ch) => renderNcertChapterRow(ch))}
                </React.Fragment>
              );
            });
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
          <div className="my-5">{renderSearchBox('Search notes or formulas...')}</div>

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
                    className={`block w-full text-left p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer touch-manipulation shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] ${
                      isSelected
                        ? 'bg-[#102A43] border-[#102A43]'
                        : 'bg-white border-[#E3EAF2] hover:border-[#C9DCEC] hover:bg-[#F5F8FC]'
                    }`}
                  >
                    <span className="flex items-center justify-between mb-2">
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${isSelected ? 'bg-white/10 text-white' : 'bg-[#EEF3F9] text-[#102A43]'}`}>
                        {note.teacher} • {note.role}
                      </span>
                      <span className={`text-[10px] flex items-center gap-1 ${isSelected ? 'text-[#C9DCEC]' : 'text-[#5B6570]'}`}>
                        <Clock className="w-3 h-3" aria-hidden="true" /> {note.readTime}
                      </span>
                    </span>

                    <span className={`block text-[15px] font-extrabold line-clamp-1 ${isSelected ? 'text-white' : 'text-[#102A43]'}`}>{note.title}</span>
                    <span className={`block text-xs mt-1 line-clamp-2 leading-relaxed ${isSelected ? 'text-[#C9DCEC]' : 'text-[#5B6570]'}`}>{note.overview}</span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-8 bg-white border border-[#E3EAF2] shadow-[0_1px_3px_rgba(16,42,67,0.07),0_4px_14px_rgba(16,42,67,0.04)] rounded-2xl p-5 sm:p-8">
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
