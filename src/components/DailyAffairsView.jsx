import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Newspaper,
  Search,
  Target,
  TrainFront,
  Zap,
} from 'lucide-react';
import { getCurrentAffairsEntries, formatEntryDate, latestDatedEntry, entryAgeLabel } from '../data/currentAffairsData';
import { getVisibleDailyQuizzes } from '../data/dailyQuizzesData';
import { MONETIZATION_CONFIG } from '../config/monetizationConfig';
import TelegramCta from './TelegramCta';
import CmsPublished from './CmsPublished';
import { parseCmsAffairsPayload } from '../utils/cmsBridge';
import CurrentAffairsCapsuleCard from './CurrentAffairsCapsuleCard';
import InstantMcqDigestPanel from './InstantMcqDigestPanel';
import DailyCrossPromoStrip from './DailyCrossPromoStrip';
import { filterLiveCmsRows } from '../utils/cmsPublish';

export default function DailyAffairsView({
  user = null,
  onOpenAuth = null,
  onOpenPassPro = null,
  onOpenDailyQuiz,
  onStartMock,
  onNavigateTab = null,
  lang = 'en',
}) {
  const hi = lang === 'hi';
  const [cmsEntries, setCmsEntries] = useState([]);
  const [section, setSection] = useState('capsules'); // 'capsules' | 'practice' | 'railway'
  const [selectedTag, setSelectedTag] = useState('All');
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let alive = true;
    import('../lib/supabaseClient')
      .then(({ supabase }) =>
        supabase
          .from('cms_content')
          .select('id,kind,title,body,publish_date,updated_at')
          .eq('status', 'published')
          .eq('kind', 'current_affairs')
          .order('updated_at', { ascending: false })
          .limit(15)
      )
      .then(({ data }) => {
        if (!alive) return;
        setCmsEntries(filterLiveCmsRows(data).map(parseCmsAffairsPayload).filter(Boolean));
      })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  const entries = useMemo(() => [...cmsEntries, ...getCurrentAffairsEntries()], [cmsEntries]);
  const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const hasTodayEntry = entries.some((e) => e.date === todayIso);
  const todayLabel = new Date().toLocaleDateString(hi ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });

  const nav = (e, route) => {
    if (!onNavigateTab) {
      if (e.currentTarget?.tagName === 'BUTTON') window.location.assign(`/${route}`);
      return;
    }
    e.preventDefault();
    onNavigateTab(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const tags = useMemo(() => ['All', ...new Set(entries.map((c) => c.tag))], [entries]);
  const datedEntries = useMemo(
    () => entries.filter((e) => e.date).slice().sort((a, b) => String(b.date).localeCompare(String(a.date))),
    [entries]
  );
  // CMS rows are prepended unsorted, so always derive the newest dated
  // capsule by date, never by position.
  const latestDated = latestDatedEntry(entries);
  const latestAge = latestDated ? entryAgeLabel(latestDated, lang, todayIso) : '';
  const latestDateLabel = latestDated ? formatEntryDate(latestDated, lang) : '';
  const railwayEntries = useMemo(
    () =>
      entries.filter(
        (e) =>
          /railway/i.test(e.tag || '') ||
          /railway|irfc|kavach|vande bharat/i.test(`${e.titleEn || ''} ${(e.points || []).join(' ')}`)
      ),
    [entries]
  );

  const monthOptions = useMemo(() => {
    const map = new Map();
    datedEntries.forEach((e) => {
      const ym = String(e.date).slice(0, 7);
      if (!ym || map.has(ym)) return;
      const lbl = new Date(`${e.date}T00:00:00+05:30`).toLocaleDateString(hi ? 'hi-IN' : 'en-IN', {
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Kolkata',
      });
      map.set(ym, lbl);
    });
    return Array.from(map.entries()).map(([value, label]) => ({ value, label }));
  }, [datedEntries, hi]);

  const filteredCapsules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((c) => {
      if (selectedTag !== 'All' && c.tag !== selectedTag) return false;
      if (selectedMonth === 'evergreen' && c.date) return false;
      if (selectedMonth !== 'all' && selectedMonth !== 'evergreen') {
        if (!c.date || !String(c.date).startsWith(selectedMonth)) return false;
      }
      if (!q) return true;
      return (
        String(c.titleEn || '').toLowerCase().includes(q) ||
        String(c.titleHi || '').toLowerCase().includes(q) ||
        String(c.tag || '').toLowerCase().includes(q) ||
        (c.points || []).some((p) => p.toLowerCase().includes(q)) ||
        (c.pointsHi || []).some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [entries, selectedTag, selectedMonth, searchQuery]);

  const quickMcqs = useMemo(() => {
    const out = [];
    for (const qz of getVisibleDailyQuizzes()) {
      for (const item of qz.questions || []) {
        out.push({ quizTitle: qz.title, ...item });
        if (out.length >= 5) return out;
      }
    }
    return out;
  }, []);

  const featuredQuiz = getVisibleDailyQuizzes()[0] || null;
  const { community } = MONETIZATION_CONFIG;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5">
      <CmsPublished kinds={['current_affairs', 'notification']} />

      {/* 1. Flagship Charcoal Command Hero */}
      <section
        aria-label={hi ? 'रेलवे करंट अफेयर्स हब' : 'Railway Current Affairs Hub'}
        className="rp-keep-dark rounded-2xl bg-gradient-to-r from-[#181B22] to-[#242936] border border-[#2A303E] p-5 sm:p-6 text-white shadow-sm"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-8 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[#4ADE80] text-[10.5px] font-black uppercase tracking-wider">
                <Calendar className="w-3 h-3" aria-hidden="true" />
                {hasTodayEntry ? (hi ? 'आज' : 'TODAY') : (hi ? 'अंतिम अपडेट' : 'LAST UPDATED')} · {hasTodayEntry || !latestDated ? todayLabel : `${latestDateLabel} (${latestAge})`}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#EA580C]/20 border border-[#EA580C]/45 text-[#FDBA74] text-[10.5px] font-black uppercase tracking-wider">
                {entries.length} {hi ? 'कैप्सूल' : 'High-Yield Capsules'}
              </span>
            </div>

            <h1 className="mt-2.5 text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
              {hi ? `रेलवे करंट अफेयर्स — ${hasTodayEntry || !latestDated ? todayLabel : `${latestDateLabel} (${latestAge})`}` : hasTodayEntry || !latestDated ? `Railway Current Affairs — ${todayLabel}` : `Railway Current Affairs — Last Updated ${latestDateLabel} (${latestAge})`}
            </h1>
            <p className="mt-1.5 text-[13.5px] text-slate-300 max-w-3xl leading-relaxed">
              {hi
                ? 'RRB NTPC, ALP, Group D व Technician के लिए रेल, विज्ञान, ISRO और संविधान के सबसे ज़रूरी रिवीज़न बुलेट्स + तुरंत 5 MCQ अभ्यास।'
                : 'High-yield revision capsules covering Indian Railways, Science, ISRO & Polity for RRB NTPC, ALP, Group D & Technician, plus instant 5-MCQ practice.'}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {featuredQuiz && (
                <button
                  type="button"
                  onClick={() => (onOpenDailyQuiz ? onOpenDailyQuiz() : nav({ preventDefault: () => {} }, 'daily-quiz'))}
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white text-[13.5px] font-extrabold inline-flex items-center gap-2 cursor-pointer transition"
                >
                  <Zap className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {hi
                      ? `10Q डेली क्विज़ शुरू करें`
                      : `Start ${featuredQuiz.questionsCount}Q Daily Quiz →`}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setSection('practice')}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-[13px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
              >
                <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" aria-hidden="true" />
                <span>{hi ? 'तुरंत 5-MCQ अभ्यास' : '5-MCQ Instant Practice'}</span>
              </button>

              <div className="inline-flex items-center rounded-xl bg-white/10 border border-white/15 p-1 text-[12px] font-bold" role="group" aria-label="Language">
                <a
                  href="/current-affairs"
                  onClick={(e) => nav(e, 'current-affairs')}
                  aria-current={!hi ? 'true' : undefined}
                  className={`px-3 py-1.5 rounded-lg transition ${!hi ? 'bg-white text-[#111827] font-black' : 'text-slate-300 hover:text-white'}`}
                >
                  English
                </a>
                <a
                  href="/hi/current-affairs"
                  onClick={(e) => nav(e, 'hi/current-affairs')}
                  aria-current={hi ? 'true' : undefined}
                  className={`px-3 py-1.5 rounded-lg transition ${hi ? 'bg-white text-[#111827] font-black' : 'text-slate-300 hover:text-white'}`}
                >
                  हिन्दी
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl bg-[#11151E] border border-white/15 p-4 space-y-2.5">
            <p className="text-[10.5px] font-black uppercase tracking-wider text-[#FDBA74]">
              {hi ? 'रिवीज़न स्नैपशॉट' : 'Revision Snapshot'}
            </p>
            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="rounded-xl bg-white/5 border border-white/10 p-2.5">
                <p className="text-lg font-black text-white tabular-nums">{datedEntries.length}</p>
                <p className="text-[10.5px] text-slate-400">{hi ? 'दिनांकित कैप्सूल' : 'Dated Briefings'}</p>
              </div>
              <div className="rounded-xl bg-white/5 border border-white/10 p-2.5">
                <p className="text-lg font-black text-[#4ADE80] tabular-nums">{railwayEntries.length}</p>
                <p className="text-[10.5px] text-slate-400">{hi ? 'रेलवे स्पेशल' : 'Railway Specials'}</p>
              </div>
            </div>
            <p className="text-[11.5px] text-slate-300 leading-relaxed">
              {hasTodayEntry
                ? hi
                  ? '✓ आज का नया करंट अफेयर्स कैप्सूल प्रकाशित है।'
                  : '✓ Today’s dated Current Affairs capsule is live.'
                : latestDated
                  ? `${hi ? 'अंतिम अपडेट:' : 'Last updated:'} ${latestDateLabel} (${latestAge})`
                  : hi
                    ? 'एवरग्रीन रेलवे GK कैप्सूल नीचे उपलब्ध हैं।'
                    : 'Evergreen high-yield capsules ready below.'}
            </p>
          </div>
        </div>
      </section>

      {/* Honest Missing-Today Notice */}
      {!hasTodayEntry && (
        <p className="text-[13px] px-4 py-3 rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/35 text-[#92400E] dark:text-[#FCD34D] leading-relaxed">
          {hi
            ? `आज (${todayLabel}) का नया कैप्सूल अभी जोड़ा नहीं गया है। अंतिम दिनांकित कैप्सूल ${latestDateLabel} का है (${latestAge}) — नीचे वही व एवरग्रीन रेलवे कैप्सूल उपलब्ध हैं।`
            : `No capsule for today (${todayLabel}) has been added yet. The latest dated capsule is from ${latestDateLabel} (${latestAge}) — it and the evergreen railway capsules are below.`}
        </p>
      )}

      {/* 2. Clean 3-Tab Navigation Bar */}
      <nav
        aria-label={hi ? 'करंट अफेयर्स सेक्शन' : 'Current Affairs Tabs'}
        className="flex flex-wrap items-center gap-2 rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-1.5 shadow-xs"
      >
        {[
          { id: 'capsules', label: hi ? 'सभी कैप्सूल व आर्काइव' : 'All Capsules & Archive', icon: Newspaper },
          { id: 'practice', label: hi ? 'तुरंत 5-MCQ अभ्यास' : 'Instant 5-MCQ Practice', icon: Zap },
          { id: 'railway', label: hi ? 'रेलवे GK व PYQ लिंक' : 'Railway GK & PYQ Links', icon: TrainFront },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => setSection(tab.id)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-[13px] font-extrabold inline-flex items-center gap-2 cursor-pointer transition ${
                active
                  ? 'bg-[#EA580C] text-white shadow-xs'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:bg-[#FAF9F6] dark:hover:bg-[#1C2230] hover:text-[#111827] dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* TAB 1: ALL CAPSULES WITH TOPIC + MONTH + SEARCH FILTER */}
      {section === 'capsules' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 shadow-xs space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {tags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={selectedTag === t}
                    onClick={() => setSelectedTag(t)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition ${
                      selectedTag === t
                        ? 'bg-[#EA580C] border-[#EA580C] text-white'
                        : 'bg-[#FAF9F6] dark:bg-[#0B0E14] border-[#DFE3E8] dark:border-[#252B3B] text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    {t === 'All' ? (hi ? 'सभी विषय' : 'All Topics') : t}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                <select
                  aria-label="Filter by month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="h-9 px-3 rounded-xl border border-[#DFE3E8] dark:border-[#2E3648] bg-[#FAF9F6] dark:bg-[#0B0E14] text-xs font-bold text-[#111827] dark:text-[#F8FAFC] focus:outline-none focus:border-[#EA580C]"
                >
                  <option value="all">{hi ? 'सभी महीने व एवरग्रीन' : 'All Months & Evergreen'}</option>
                  {monthOptions.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                  <option value="evergreen">{hi ? 'एवरग्रीन रेलवे GK' : 'Evergreen Static GK'}</option>
                </select>

                <div className="relative flex-1 sm:w-56">
                  <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={hi ? 'खोजें (IRFC, ISRO...)' : 'Search (IRFC, ISRO, Kavach...)'}
                    aria-label="Search current affairs capsules"
                    className="w-full h-9 pl-8 pr-3 rounded-xl border border-[#DFE3E8] dark:border-[#2E3648] bg-[#FAF9F6] dark:bg-[#0B0E14] text-xs text-[#111827] dark:text-[#F8FAFC] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
              </div>
            </div>
          </div>

          {filteredCapsules.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-6 text-center text-sm text-[#64748B] dark:text-[#94A3B8]">
              {hi ? 'इस फ़िल्टर में कोई कैप्सूल नहीं मिला।' : 'No capsules match your current filters.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredCapsules.map((cap) => (
                <CurrentAffairsCapsuleCard
                  key={cap.id}
                  cap={cap}
                  lang={lang}
                  user={user}
                  onOpenAuth={onOpenAuth}
                  onOpenPassPro={onOpenPassPro}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: INSTANT 5-MCQ DIGEST PRACTICE */}
      {section === 'practice' && (
        <InstantMcqDigestPanel
          questions={quickMcqs}
          lang={lang}
          onStartFullQuiz={() => (onOpenDailyQuiz ? onOpenDailyQuiz() : nav({ preventDefault: () => {} }, 'daily-quiz'))}
          fullQuizLabel={hi ? 'पूरा डेली क्विज़ दें' : 'Full Daily Quizzes'}
        />
      )}

      {/* TAB 3: RAILWAY GK & DIRECT PYQ TOPIC LINKS */}
      {section === 'railway' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <a
              href="/pyq/indian-polity"
              onClick={(e) => nav(e, 'pyq/indian-polity')}
              className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C] p-4 flex items-center justify-between gap-3 transition shadow-xs"
            >
              <div>
                <span className="text-[10.5px] font-black uppercase text-[#EA580C]">PYQ Topic Bank</span>
                <p className="mt-0.5 text-[15px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                  {hi ? 'भारतीय राजव्यवस्था PYQs' : 'Indian Polity Previous-Year Questions'}
                </p>
              </div>
              <Target className="w-5 h-5 text-[#EA580C] shrink-0" aria-hidden="true" />
            </a>

            <a
              href="/pyq/awards-sports-books"
              onClick={(e) => nav(e, 'pyq/awards-sports-books')}
              className="rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] hover:border-[#EA580C] p-4 flex items-center justify-between gap-3 transition shadow-xs"
            >
              <div>
                <span className="text-[10.5px] font-black uppercase text-[#16A34A]">Static &amp; Current PYQs</span>
                <p className="mt-0.5 text-[15px] font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                  {hi ? 'पुरस्कार, खेल व पुस्तकें PYQs' : 'Awards, Sports & Books PYQs'}
                </p>
              </div>
              <ArrowRight className="w-5 h-5 text-[#16A34A] shrink-0" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {railwayEntries.map((cap) => (
              <CurrentAffairsCapsuleCard
                key={cap.id}
                cap={cap}
                lang={lang}
                user={user}
                onOpenAuth={onOpenAuth}
                onOpenPassPro={onOpenPassPro}
              />
            ))}
          </div>
        </div>
      )}

      {/* Persistent Cross-Promotion & Telegram CTA */}
      <DailyCrossPromoStrip onNavigateTab={onNavigateTab} onStartMock={onStartMock} hi={hi} />

      <TelegramCta
        compact
        placement="current-affairs"
        lang={lang}
        title={hi ? 'Telegram पर GK कैप्सूल व क्विज़ पाएँ' : 'Get GK Capsules & Quizzes on Telegram'}
        subtitle={`${community.telegramChannelName} · ${community.telegramAlertsChannelName}`}
      />
    </div>
  );
}
