import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Copy,
  Crown,
  Flame,
  Globe2,
  History,
  Lock,
  Medal,
  MessageCircle,
  MinusCircle,
  PenLine,
  Play,
  RotateCcw,
  Search,
  Send,
  Share2,
  Swords,
  Timer,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';
import {
  createGroupRoom,
  joinGroupRoom,
  getGroupRoom,
  getGroupAllIndia,
  setGroupReady,
  startGroupRoom,
  sendGroupMessage,
  reactGroupMessage,
  rematchGroupRoom,
  myGroupHistory,
  getSavedGroupName,
  saveGroupName,
  saveGroupMembership,
  loadGroupMembership,
  computeStreaks,
  trophiesFor,
  groupInviteLink,
  setGroupNotify,
} from '../utils/groupTest';
import { FEATURED_HOME_TESTS, loadFullRailwayTests } from '../data/featuredHomeTests';
import PassTypeBadge, { PassTypeLegend } from './PassTypeBadge';
import ContributorRoleBadge from './ContributorRoleBadge';
import { passTypeFromKey } from '../utils/passType';
import DailyCrossPromoStrip from './DailyCrossPromoStrip';

const EXAM_CHIPS = ['All', 'ALP', 'NTPC', 'Group D', 'Technician'];
const REACTIONS = ['👏', '🔥', '😄', '💪', '🎉'];
const fmtTime = (s = 0) => `${Math.floor(s / 60)}m ${String(Math.round(s % 60)).padStart(2, '0')}s`;
const initials = (n = '?') => n.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || 'F';

const DEMO = {
  room: {
    code: 'RP-DEMO42',
    test_title: 'RRB NTPC CBT-1 Full Mock Test 01',
    test_exam: 'RRB NTPC',
    mode: 'live',
    status: 'live',
    total_questions: 100,
    duration_minutes: 90,
    max_marks: 100,
    starts_at: null,
    deadline_at: null,
  },
  members: [
    { id: 'm1', display_name: 'You', is_host: true, ready: true, pass_type: 'pass_pro_annual', contributor_role: 'question_star', contributor_badge: 'Question Star' },
    { id: 'm2', display_name: 'Aman', is_host: false, ready: true, pass_type: 'maha_pack_vip', contributor_role: 'trusted_contributor', contributor_badge: 'Shift Hero' },
    { id: 'm3', display_name: 'Priya', is_host: false, ready: true, pass_type: 'points', contributor_role: 'contributor', contributor_badge: 'Active Contributor' },
    { id: 'm4', display_name: 'Rahul', is_host: false, ready: false, pass_type: 'free' },
  ],
  attempts: [
    {
      member_id: 'm2',
      score: 78.5,
      accuracy: 88,
      correct_count: 80,
      wrong_count: 11,
      skipped_count: 9,
      time_taken_seconds: 4980,
      subject_stats: {
        Mathematics: { correct: 24, wrong: 4, skipped: 2, total: 30 },
        Reasoning: { correct: 26, wrong: 3, skipped: 1, total: 30 },
        'General Awareness': { correct: 30, wrong: 4, skipped: 6, total: 40 },
      },
      question_status: Array.from({ length: 100 }, (_, i) => (i % 9 === 0 ? 'wrong' : i % 11 === 0 ? 'skipped' : 'correct')),
    },
    {
      member_id: 'm1',
      score: 72,
      accuracy: 84,
      correct_count: 74,
      wrong_count: 14,
      skipped_count: 12,
      time_taken_seconds: 5220,
      subject_stats: {
        Mathematics: { correct: 20, wrong: 7, skipped: 3, total: 30 },
        Reasoning: { correct: 25, wrong: 4, skipped: 1, total: 30 },
        'General Awareness': { correct: 29, wrong: 3, skipped: 8, total: 40 },
      },
      question_status: Array.from({ length: 100 }, (_, i) => (i % 7 === 0 ? 'wrong' : i % 9 === 0 ? 'skipped' : 'correct')),
    },
    {
      member_id: 'm3',
      score: 65.5,
      accuracy: 79,
      correct_count: 68,
      wrong_count: 18,
      skipped_count: 14,
      time_taken_seconds: 5400,
      subject_stats: {
        Mathematics: { correct: 18, wrong: 9, skipped: 3, total: 30 },
        Reasoning: { correct: 22, wrong: 6, skipped: 2, total: 30 },
        'General Awareness': { correct: 28, wrong: 3, skipped: 9, total: 40 },
      },
      question_status: Array.from({ length: 100 }, (_, i) => (i % 6 === 0 ? 'wrong' : i % 8 === 0 ? 'skipped' : 'correct')),
    },
  ],
  messages: [
    { id: 'x1', member_id: 'm2', display_name: 'Aman', body: 'All the best everyone!', reactions: { '🔥': ['m1', 'm3'] }, created_at: new Date().toISOString() },
    { id: 'x2', member_id: 'm3', display_name: 'Priya', body: 'Maths section was tricky', reactions: { '👏': ['m2'] }, created_at: new Date().toISOString() },
  ],
  all_time: [
    { identity: 'i2', display_name: 'Aman', pass_type: 'maha_pack_vip', contributor_role: 'trusted_contributor', contributor_badge: 'Shift Hero', played: 6, wins: 3, best_score: 82, avg_accuracy: 86 },
    { identity: 'i1', display_name: 'You', pass_type: 'pass_pro_annual', contributor_role: 'question_star', contributor_badge: 'Question Star', played: 6, wins: 2, best_score: 79.5, avg_accuracy: 83 },
    { identity: 'i3', display_name: 'Priya', pass_type: 'points', contributor_role: 'contributor', contributor_badge: 'Active Contributor', played: 5, wins: 1, best_score: 74, avg_accuracy: 80 },
  ],
  room_winners: [
    { identity: 'i1', display_name: 'You' },
    { identity: 'i2', display_name: 'Aman' },
    { identity: 'i3', display_name: 'Priya' },
    { identity: 'i2', display_name: 'Aman' },
    { identity: 'i1', display_name: 'You' },
    { identity: 'i2', display_name: 'Aman' },
  ],
};

const DEMO_AI = [
  { member_id: 'm2', display_name: 'Aman', pass_type: 'maha_pack_vip', contributor_role: 'trusted_contributor', contributor_badge: 'Shift Hero', score: 78.5, ai_rank: 142, ai_total: 5210, percentile: 97.3 },
  { member_id: 'm1', display_name: 'You', pass_type: 'pass_pro_annual', contributor_role: 'question_star', contributor_badge: 'Question Star', score: 72, ai_rank: 386, ai_total: 5210, percentile: 92.6 },
  { member_id: 'm3', display_name: 'Priya', pass_type: 'points', contributor_role: 'contributor', contributor_badge: 'Active Contributor', score: 65.5, ai_rank: 812, ai_total: 5210, percentile: 84.4 },
];

export default function GroupTestView({ railwayTests = [], ensureCatalog, onStartMock, profile, onNavigateTab }) {
  const isDemo = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('demo');
  const urlRoom = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('room') : null;
  const [name, setName] = useState(() => getSavedGroupName() || profile?.full_name || profile?.name || '');
  const [mode, setMode] = useState('live');
  const [deadlineHours, setDeadlineHours] = useState(24);
  const [catalog, setCatalog] = useState(railwayTests.length ? railwayTests : FEATURED_HOME_TESTS);
  const [search, setSearch] = useState('');
  const [chip, setChip] = useState('All');
  const [selectedTest, setSelectedTest] = useState(FEATURED_HOME_TESTS[1] || FEATURED_HOME_TESTS[0]);
  const [joinCode, setJoinCode] = useState(urlRoom || '');
  const [membership, setMembership] = useState(() => (isDemo ? { code: 'RP-DEMO42', memberId: 'm1', token: 'demo' } : loadGroupMembership()));
  const [data, setData] = useState(isDemo ? DEMO : null);
  const [aiRank, setAiRank] = useState(isDemo ? DEMO_AI : []);
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [chatText, setChatText] = useState('');
  const [compareId, setCompareId] = useState(null);
  const [nowMs, setNowMs] = useState(Date.now());
  const pollRef = useRef(null);

  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let alive = true;
    (ensureCatalog ? ensureCatalog() : loadFullRailwayTests())
      .then((tests) => {
        if (alive && tests?.length) setCatalog(tests);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [ensureCatalog]);

  const refresh = useCallback(async (mem = membership) => {
    if (isDemo || !mem?.code) return;
    try {
      const [roomRes, ai] = await Promise.all([
        getGroupRoom(mem.code, mem.memberId, mem.token),
        getGroupAllIndia(mem.code, mem.memberId, mem.token).catch(() => []),
      ]);
      setData(roomRes);
      setAiRank(ai || []);
      setError('');
    } catch (e) {
      console.error('Group room load failed:', e);
      setError('Group room could not be loaded right now. Please try again.');
    }
  }, [membership, isDemo]);

  useEffect(() => {
    if (isDemo) return undefined;
    refresh();
    myGroupHistory().then((h) => setHistory(h || [])).catch(() => {});
    pollRef.current = setInterval(() => refresh(), 6000);
    return () => clearInterval(pollRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [membership?.code, isDemo]);

  const filteredTests = useMemo(() => {
    const q = search.trim().toLowerCase();
    return catalog
      .filter((t) => {
        if (chip !== 'All' && !`${t.exam || ''} ${t.title || ''}`.toLowerCase().includes(chip.toLowerCase())) return false;
        if (q && !`${t.title || ''} ${t.exam || ''}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .slice(0, 8);
  }, [catalog, search, chip]);

  const room = data?.room;
  const members = data?.members || [];
  const attempts = data?.attempts || [];
  const memberById = useMemo(() => Object.fromEntries(members.map((m) => [m.id, m])), [members]);
  const myAttempt = attempts.find((a) => a.member_id === membership?.memberId);
  const iAmHost = members.find((m) => m.id === membership?.memberId)?.is_host;
  const winner = attempts.length >= 2 ? attempts[0] : null;
  const startsIn = room?.starts_at ? Math.ceil((new Date(room.starts_at).getTime() - nowMs) / 1000) : null;
  const deadlineIn = room?.deadline_at ? new Date(room.deadline_at).getTime() - nowMs : null;
  const streaks = useMemo(() => computeStreaks(data?.room_winners || []), [data]);
  const compareAttempt =
    attempts.find((a) => a.member_id === compareId) ||
    attempts.find((a) => a.member_id !== membership?.memberId) ||
    null;

  const act = async (key, fn, after) => {
    if (isDemo) {
      setNotice('Sample preview — create a real room to use this.');
      return;
    }
    setBusy(key);
    setError('');
    try {
      const r = await fn();
      if (after) await after(r);
    } catch (e) {
      console.error('Group test action failed:', e);
      setError('Something went wrong. Please try again.');
    } finally {
      setBusy('');
    }
  };

  const adoptMembership = (r) => {
    const mem = { code: r.room.code, memberId: r.member_id, token: r.token };
    saveGroupMembership(mem.code, mem.memberId, mem.token);
    saveGroupName(name.trim());
    setMembership(mem);
    window.history.replaceState(null, '', `/group-test?room=${encodeURIComponent(mem.code)}`);
    setTimeout(() => refresh(mem), 50);
  };

  const leaveRoomView = () => {
    setMembership(null);
    setData(null);
    setAiRank([]);
    setNotice('');
    try { localStorage.removeItem('railwayprep_group_room_v1'); } catch {}
    if (typeof window !== 'undefined') window.history.replaceState(null, '', '/group-test');
  };

  const requireName = () => {
    if (name.trim().length < 2) {
      setError('Please enter your name so friends can recognise you.');
      return false;
    }
    return true;
  };
  const create = () =>
    requireName() &&
    selectedTest &&
    act('create', () => createGroupRoom({ name: name.trim(), test: selectedTest, mode, deadlineHours }), adoptMembership);
  const join = (code = joinCode) =>
    requireName() && code.trim() && act('join', () => joinGroupRoom(code.trim().toUpperCase(), name.trim()), adoptMembership);

  const startTest = async () => {
    const test =
      catalog.find((t) => t.id === room?.test_id) ||
      (await (ensureCatalog ? ensureCatalog() : loadFullRailwayTests()).catch(() => [])).find((t) => t.id === room?.test_id);
    if (!test) {
      setError('This test could not be loaded from the catalogue.');
      return;
    }
    onStartMock({ ...test, forceRestart: true, groupRoom: { code: room.code, memberId: membership.memberId, token: membership.token } });
  };

  const copy = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(`${label} copied.`);
    } catch {
      setNotice(text);
    }
  };

  const shareText = room
    ? `Join my Friends Group Test on RailwayPrep!\n${room.test_title}\nRoom code: ${room.code}\n${groupInviteLink(room.code)}`
    : '';

  const cardCls = 'rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] shadow-xs p-5';
  const btnPrimary =
    'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white font-extrabold px-5 py-2.5 text-sm cursor-pointer disabled:opacity-50 transition';
  const inputCls =
    'w-full rounded-xl border border-[#DFE3E8] dark:border-[#2E3648] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm font-semibold text-[#111827] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]';

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5">
      {/* 1. Flagship Charcoal Command Hero */}
      {!room ? (
        <section
          aria-label="Friends Group Test Hub"
          className="rp-keep-dark rounded-2xl bg-gradient-to-r from-[#181B22] to-[#242936] border border-[#2A303E] p-5 sm:p-6 text-white shadow-sm"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[#4ADE80] text-[10.5px] font-black uppercase tracking-wider">
                  <Users className="w-3 h-3" aria-hidden="true" />
                  FREE COMMUNITY · FREE WITH SIGNUP
                </span>
                {isDemo && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EA580C]/20 border border-[#EA580C]/45 text-[#FDBA74] text-[10.5px] font-black uppercase">
                    Sample Preview
                  </span>
                )}
              </div>

              <h1 className="mt-2.5 text-2xl sm:text-3xl font-black tracking-tight text-white">
                Friends Group Test &amp; Private Battle Rooms
              </h1>
              <p className="mt-1.5 text-[13.5px] text-slate-300 max-w-2xl leading-relaxed">
                Attempt any RRB ALP, NTPC, Group D or PYQ paper together with friends — live countdown or flexible 6–72h mode — with instant head-to-head subject bars, question heatmap &amp; All-India rank gaps.
              </p>
            </div>

            {onNavigateTab && (
              <div className="flex flex-wrap gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigateTab('shift-questions')}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer transition"
                >
                  <PenLine className="w-3.5 h-3.5 text-[#FB923C]" aria-hidden="true" />
                  Exam-Day Shift Contributors →
                </button>
              </div>
            )}
          </div>
        </section>
      ) : (
        /* Option 2 Live Room Charcoal Banner */
        <section
          aria-label="Active Group Room Header"
          className="rp-keep-dark rounded-2xl bg-gradient-to-r from-[#181B22] to-[#242936] border border-[#2A303E] p-5 sm:p-6 text-white shadow-sm space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-[#4ADE80] text-[10.5px] font-black uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] animate-pulse" />
                {room.mode === 'live' ? 'LIVE TOGETHER ROOM' : 'ANYTIME ROOM'} · {room.code}
              </span>
              <span className="text-xs font-bold text-slate-300 tabular-nums">
                {members.length} Friends Joined · {room.total_questions} Qs · {room.duration_minutes} Mins
              </span>
            </div>
            {!isDemo && (
              <button
                type="button"
                onClick={leaveRoomView}
                className="text-xs font-bold text-slate-300 hover:text-white underline cursor-pointer"
              >
                Switch / New Room
              </button>
            )}
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <h1 className="text-xl sm:text-2xl font-black text-white leading-snug">{room.test_title}</h1>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => copy(room.code, 'Room code')}
                className="min-h-[38px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" /> Copy {room.code}
              </button>
              <a
                target="_blank"
                rel="noreferrer"
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                className="min-h-[38px] px-3.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-xs font-extrabold text-white inline-flex items-center"
              >
                WhatsApp
              </a>
              <a
                target="_blank"
                rel="noreferrer"
                href={`https://t.me/share/url?url=${encodeURIComponent(groupInviteLink(room.code))}&text=${encodeURIComponent(shareText)}`}
                className="min-h-[38px] px-3.5 rounded-xl bg-[#1D6FB8] hover:opacity-90 text-xs font-extrabold text-white inline-flex items-center"
              >
                Telegram
              </a>
              {!myAttempt && (room.mode === 'async' || (room.status === 'live' && (startsIn === null || startsIn <= 0))) && (
                <button type="button" className={btnPrimary + ' !min-h-[38px] !py-1.5'} onClick={startTest}>
                  <Play className="w-4 h-4" /> Start Test Now
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {error && (
        <div role="alert" className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/70 text-[#B91C1C] dark:text-[#FCA5A5] font-semibold px-4 py-3 text-sm">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 text-[#15803D] dark:text-[#4ADE80] font-semibold px-4 py-3 text-sm">
          {notice}
        </div>
      )}

      {/* 2. NO-ROOM STATE: OPTION 1 (60/40 SETUP BENTO) + OPTION 4 HOW IT WORKS */}
      {!room && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 60%: Create Group Room */}
          <section className={`lg:col-span-7 ${cardCls} space-y-4`} aria-label="Create group room">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#EA580C]" /> Create a Friends Group Room
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 text-[#15803D] dark:text-[#4ADE80] text-[10.5px] font-black uppercase">
                Instant Setup
              </span>
            </div>

            <label className="block text-xs font-extrabold text-[#475569] dark:text-[#94A3B8]">
              Your Display Name (friends will see this)
              <input
                className={`${inputCls} mt-1.5`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Tasleem"
                maxLength={40}
              />
            </label>

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#111827] dark:text-[#F8FAFC]">Choose Mock Test or PYQ Paper</h3>
                <div className="flex gap-1.5 flex-wrap">
                  {EXAM_CHIPS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setChip(c)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer transition ${
                        chip === c
                          ? 'bg-[#EA580C] border-[#EA580C] text-white'
                          : 'bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#475569] dark:text-[#94A3B8] border-[#DFE3E8] dark:border-[#252B3B]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-3 text-[#64748B]" />
                <input
                  className={`${inputCls} pl-10`}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search mock tests or PYQ papers..."
                />
              </div>

              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {filteredTests.map((t) => {
                  const selected = selectedTest?.id === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTest(t)}
                      className={`w-full text-left rounded-xl border p-3.5 cursor-pointer transition ${
                        selected
                          ? 'border-[#EA580C] bg-orange-50/60 dark:bg-orange-950/30 ring-1 ring-[#EA580C]/40'
                          : 'border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] hover:border-[#EA580C]/50'
                      }`}
                    >
                      <span className="text-[10.5px] font-black uppercase text-[#16A34A] dark:text-[#4ADE80]">
                        {selected ? 'SELECTED · ' : ''}{t.exam || 'RRB'}
                      </span>
                      <span className="block font-bold text-[#111827] dark:text-[#F8FAFC] text-sm leading-snug mt-0.5">{t.title}</span>
                      <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">{t.totalQuestions || '—'} Qs · {t.durationMinutes || '—'} Mins · Bilingual</span>
                    </button>
                  );
                })}
                {filteredTests.length === 0 && <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">No test matches your search.</p>}
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-[#111827] dark:text-[#F8FAFC]">Attempt Mode</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMode('live')}
                  className={`rounded-xl border-2 p-3.5 text-left cursor-pointer transition ${
                    mode === 'live'
                      ? 'border-[#EA580C] bg-orange-50/50 dark:bg-orange-950/30'
                      : 'border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14]'
                  }`}
                >
                  <Timer className="w-5 h-5 text-[#EA580C]" />
                  <span className="block font-extrabold text-[#111827] dark:text-[#F8FAFC] text-sm mt-1">Live Together</span>
                  <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">Synchronized 15s countdown when host starts.</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode('async')}
                  className={`rounded-xl border-2 p-3.5 text-left cursor-pointer transition ${
                    mode === 'async'
                      ? 'border-[#EA580C] bg-orange-50/50 dark:bg-orange-950/30'
                      : 'border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14]'
                  }`}
                >
                  <CalendarClock className="w-5 h-5 text-[#1D6FB8]" />
                  <span className="block font-extrabold text-[#111827] dark:text-[#F8FAFC] text-sm mt-1">Anytime Window</span>
                  <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">Friends attempt within deadline (6–72 hrs).</span>
                </button>
              </div>
              {mode === 'async' && (
                <div className="flex gap-2 pt-1 flex-wrap" aria-label="Deadline">
                  {[6, 24, 48, 72].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setDeadlineHours(h)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                        deadlineHours === h
                          ? 'bg-[#181B22] border-[#181B22] text-white'
                          : 'bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#475569] dark:text-[#94A3B8] border-[#DFE3E8] dark:border-[#252B3B]'
                      }`}
                    >
                      {h} hours
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button type="button" className={`${btnPrimary} w-full`} disabled={busy === 'create' || !selectedTest} onClick={create}>
              <Users className="w-4 h-4" /> {busy === 'create' ? 'Creating room…' : 'Create Room & Invite Friends'}
            </button>
            <p className="flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
              <Lock className="w-3.5 h-3.5 shrink-0" /> Private room — only members see room scores &amp; chats. Friends join free with a name; attempting the test needs a free account.
            </p>
          </section>

          {/* Right 40%: Join Room + Past History + Shift Promo + How It Works */}
          <div className="lg:col-span-5 space-y-4">
            <section className={cardCls} aria-label="Join group room">
              <h2 className="text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC]">Join a Friend&rsquo;s Room</h2>
              <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">Have an invite code? Enter it below to join the lobby.</p>
              <div className="flex gap-2 mt-3">
                <input
                  className={inputCls}
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="Room code, e.g. RP-8429AB"
                />
                <button type="button" className={btnPrimary} disabled={busy === 'join'} onClick={() => join()}>
                  Join
                </button>
              </div>
              {urlRoom && (
                <p className="text-xs font-bold text-[#EA580C] mt-2">
                  Invited to room <strong>{urlRoom}</strong>. Enter your name &amp; tap Join!
                </p>
              )}
            </section>

            {!isDemo && history.length > 0 && (
              <section className={cardCls} aria-label="Past group history">
                <h2 className="text-base font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                  <History className="w-4 h-4 text-[#EA580C]" /> Past Group Rooms
                </h2>
                <ul className="mt-3 divide-y divide-[#ECEFF4] dark:divide-[#232938]">
                  {history.slice(0, 5).map((h) => (
                    <li key={h.code}>
                      <button
                        type="button"
                        className="w-full py-2.5 flex items-center gap-3 text-left cursor-pointer"
                        onClick={() => join(h.code)}
                      >
                        <span className="flex-1 min-w-0">
                          <span className="block font-bold text-sm text-[#111827] dark:text-[#F8FAFC] truncate">{h.test_title}</span>
                          <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                            {new Date(h.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {h.members} friends
                            {h.winner_name ? ` · Winner: ${h.winner_name}` : ''}
                          </span>
                        </span>
                        {h.my_rank && (
                          <span className="text-xs font-black bg-orange-50 dark:bg-orange-950/50 text-[#EA580C] px-2 py-0.5 rounded-full">
                            #{h.my_rank}
                          </span>
                        )}
                        <ChevronRight className="w-4 h-4 text-[#64748B]" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className={cardCls} aria-label="How group test works">
              <h2 className="text-base font-extrabold text-[#111827] dark:text-[#F8FAFC]">How Group Battles Work</h2>
              <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
                {[
                  ['STEP 01', 'Pick any Mock or PYQ paper'],
                  ['STEP 02', 'Share room code on WhatsApp'],
                  ['STEP 03', 'Attempt Live or Anytime mode'],
                  ['STEP 04', 'Compare subject & AIR rank gaps'],
                ].map(([st, desc]) => (
                  <div key={st} className="rounded-xl bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] p-2.5">
                    <span className="text-[10px] font-black text-[#EA580C]">{st}</span>
                    <p className="mt-0.5 font-semibold text-[#111827] dark:text-[#E2E8F0]">{desc}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* 3. ACTIVE ROOM STATE: OPTION 2 60/40 BATTLE WORKBENCH */}
      {room && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 60%: Lobby + Group Leaderboard + Head-to-Head + Chat */}
          <div className="lg:col-span-7 space-y-4">
            <section className={cardCls} aria-label="Room lobby">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC]">
                  Room Lobby ({members.length} Joined)
                </h2>
                <span className="text-xs font-bold text-[#16A34A] dark:text-[#4ADE80]">Live Synced</span>
              </div>

              <ul className="mt-3 space-y-2">
                {members.map((m) => {
                  const att = attempts.find((a) => a.member_id === m.id);
                  const passType = passTypeFromKey(m.pass_type);
                  return (
                    <li
                      key={m.id}
                      className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] px-3.5 py-2.5 flex items-center gap-3"
                    >
                      <span className="w-9 h-9 rounded-full bg-[#181B22] text-white font-black flex items-center justify-center text-xs shrink-0">
                        {initials(m.display_name)}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="flex flex-wrap items-center gap-1.5 font-bold text-sm text-[#111827] dark:text-[#F8FAFC]">
                          {passType.vip && <Crown className="h-3.5 w-3.5 text-[#D97706]" aria-label="VIP pass" />}
                          {m.display_name}{m.id === membership?.memberId ? ' (You)' : ''}
                          <PassTypeBadge passType={passType.key} short />
                          <ContributorRoleBadge role={m.contributor_role} badge={m.contributor_badge} short />
                          {m.is_host && (
                            <span className="text-[10px] font-black bg-orange-50 dark:bg-orange-950/50 text-[#EA580C] px-2 py-0.5 rounded-full">
                              HOST
                            </span>
                          )}
                        </span>
                      </span>
                      <span
                        className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                          att
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-[#15803D] dark:text-[#4ADE80]'
                            : m.ready
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-[#15803D] dark:text-[#4ADE80]'
                              : 'bg-[#F1F5F9] dark:bg-[#1C2230] text-[#64748B] dark:text-[#94A3B8]'
                        }`}
                      >
                        {att ? `Submitted · ${att.score}` : m.ready ? 'Ready' : 'Joining…'}
                      </span>
                    </li>
                  );
                })}
              </ul>

              {room.mode === 'live' && room.status === 'lobby' && (
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-3">
                  {iAmHost ? 'Start when everyone is ready — a 15-second countdown will begin for all.' : 'Waiting for host to start the synchronized test.'}
                </p>
              )}
              {room.mode === 'live' && startsIn !== null && startsIn > 0 && (
                <p className="mt-3 rounded-xl bg-red-50 dark:bg-red-950/40 text-[#B91C1C] dark:text-[#FCA5A5] font-black text-center py-2.5 text-base">
                  Test starts in {startsIn}s — get ready!
                </p>
              )}
              {room.mode === 'async' && deadlineIn !== null && (
                <p className="text-xs font-bold text-[#64748B] dark:text-[#94A3B8] mt-2">
                  {deadlineIn > 0 ? `Deadline: ${new Date(room.deadline_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}` : 'Deadline has passed.'}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2.5 mt-4">
                {!myAttempt && (
                  <button
                    type="button"
                    className="rounded-xl border border-[#DFE3E8] dark:border-[#2E3648] bg-[#FAF9F6] dark:bg-[#0B0E14] px-4 py-2.5 text-xs font-extrabold text-[#111827] dark:text-[#F8FAFC] cursor-pointer"
                    onClick={() => act('ready', () => setGroupReady(membership.memberId, membership.token, true), () => refresh())}
                  >
                    I&rsquo;m Ready
                  </button>
                )}
                {iAmHost && room.status === 'lobby' && (
                  <button
                    type="button"
                    className={btnPrimary}
                    disabled={busy === 'start'}
                    onClick={() => act('start', () => startGroupRoom(membership.memberId, membership.token), () => refresh())}
                  >
                    <Play className="w-4 h-4" /> {room.mode === 'live' ? 'Start Test for Everyone' : 'Open Test for Everyone'}
                  </button>
                )}
                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#475569] dark:text-[#94A3B8] cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-[#EA580C]"
                    checked={!members.find((m) => m.id === membership?.memberId)?.notify_opt_out}
                    onChange={(e) => act('notify', () => setGroupNotify(membership.memberId, membership.token, e.target.checked), () => refresh())}
                  />
                  Notify when friend submits
                </label>
              </div>
            </section>

            {/* Group Standings */}
            <section className={cardCls} aria-label="Group leaderboard">
              <h2 className="text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#EA580C]" /> Group Standings
              </h2>
              {attempts.length === 0 && (
                <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mt-2">No attempts yet — leaderboard updates live as friends submit.</p>
              )}
              {winner && (
                <div className="mt-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 p-3.5 text-center">
                  <Crown className="w-6 h-6 mx-auto text-[#D97706]" />
                  <p className="font-black text-[#111827] dark:text-[#F8FAFC] text-base mt-1">{memberById[winner.member_id]?.display_name} leads this round!</p>
                  <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">Score {winner.score} · Accuracy {winner.accuracy}% · {fmtTime(winner.time_taken_seconds)}</p>
                </div>
              )}
              {attempts.length > 0 && (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-[11px] uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] border-b border-[#ECEFF4] dark:border-[#232938]">
                        <th className="py-2 pr-2">Rank</th>
                        <th className="py-2 pr-2">Friend</th>
                        <th className="py-2 pr-2">Score</th>
                        <th className="py-2 pr-2">Accuracy</th>
                        <th className="py-2">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECEFF4] dark:divide-[#232938]">
                      {attempts.map((a, i) => {
                        const passType = passTypeFromKey(memberById[a.member_id]?.pass_type);
                        const isMe = a.member_id === membership?.memberId;
                        return (
                          <tr key={a.member_id} className={isMe ? 'bg-orange-50/50 dark:bg-orange-950/25 font-bold' : ''}>
                            <td className="py-2.5 pr-2 font-black text-[#111827] dark:text-[#F8FAFC]">#{i + 1}</td>
                            <td className="py-2.5 pr-2">
                              <span className="flex flex-wrap items-center gap-1.5 text-[#111827] dark:text-[#F8FAFC]">
                                {memberById[a.member_id]?.display_name || 'Friend'}
                                <PassTypeBadge passType={passType.key} short />
                              </span>
                            </td>
                            <td className="py-2.5 pr-2 font-black text-[#EA580C] tabular-nums">{a.score}</td>
                            <td className="py-2.5 pr-2 text-[#16A34A] dark:text-[#4ADE80] font-bold tabular-nums">{a.accuracy}%</td>
                            <td className="py-2.5 text-[#64748B] dark:text-[#94A3B8] tabular-nums">{fmtTime(a.time_taken_seconds)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="mt-3"><PassTypeLegend compact /></div>
            </section>

            {/* Head-to-Head Compare */}
            {myAttempt && compareAttempt && (
              <section className={cardCls} aria-label="Compare with friend">
                <h2 className="text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                  <Swords className="w-5 h-5 text-[#EA580C]" /> Head-to-Head Compare
                </h2>
                <div className="flex gap-2 mt-3 flex-wrap">
                  {attempts.filter((a) => a.member_id !== membership?.memberId).map((a) => (
                    <button
                      key={a.member_id}
                      type="button"
                      onClick={() => setCompareId(a.member_id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                        compareAttempt.member_id === a.member_id
                          ? 'bg-[#181B22] border-[#181B22] text-white'
                          : 'bg-[#FAF9F6] dark:bg-[#0B0E14] text-[#475569] dark:text-[#94A3B8] border-[#DFE3E8] dark:border-[#252B3B]'
                      }`}
                    >
                      vs {memberById[a.member_id]?.display_name}
                    </button>
                  ))}
                </div>

                {[
                  ['Score', myAttempt.score, compareAttempt.score, room.max_marks || 100],
                  ['Accuracy %', myAttempt.accuracy, compareAttempt.accuracy, 100],
                ].map(([label, mine, theirs, max]) => (
                  <div key={label} className="mt-3">
                    <p className="text-xs font-bold text-[#475569] dark:text-[#CBD5E1]">
                      {label}: You <strong className="text-[#EA580C]">{mine}</strong> · {memberById[compareAttempt.member_id]?.display_name} <strong>{theirs}</strong>
                    </p>
                    <div className="h-2 rounded-full bg-[#ECEFF4] dark:bg-[#252B3B] mt-1 overflow-hidden">
                      <div className="h-full bg-[#EA580C] rounded-full" style={{ width: `${Math.min(100, (mine / max) * 100)}%` }} />
                    </div>
                    <div className="h-2 rounded-full bg-[#ECEFF4] dark:bg-[#252B3B] mt-1 overflow-hidden">
                      <div className="h-full bg-[#181B22] dark:bg-[#38BDF8] rounded-full" style={{ width: `${Math.min(100, (theirs / max) * 100)}%` }} />
                    </div>
                  </div>
                ))}

                <h3 className="mt-4 text-sm font-extrabold text-[#111827] dark:text-[#F8FAFC]">Question-Wise Status</h3>
                {[['You', myAttempt], [memberById[compareAttempt.member_id]?.display_name, compareAttempt]].map(([label, att]) => (
                  <div key={label} className="mt-2">
                    <p className="text-xs font-bold text-[#475569] dark:text-[#94A3B8] flex items-center gap-3">
                      {label}
                      <span className="inline-flex items-center gap-1 text-[#16A34A]"><CheckCircle2 className="w-3.5 h-3.5" />{att.correct_count}</span>
                      <span className="inline-flex items-center gap-1 text-[#DC2626]"><XCircle className="w-3.5 h-3.5" />{att.wrong_count}</span>
                      <span className="inline-flex items-center gap-1 text-[#64748B]"><MinusCircle className="w-3.5 h-3.5" />{att.skipped_count}</span>
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1.5" aria-label={`${label} question status`}>
                      {(att.question_status || []).slice(0, 40).map((s, i) => (
                        <span
                          key={i}
                          title={`Q${i + 1}: ${s}`}
                          className={`w-4 h-4 rounded text-[10px] font-bold text-white flex items-center justify-center ${
                            s === 'correct' ? 'bg-[#16A34A]' : s === 'wrong' ? 'bg-[#DC2626]' : 'bg-[#94A3B8] dark:bg-[#334155]'
                          }`}
                        >
                          {i + 1}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* Chat */}
            <section className={cardCls} aria-label="Group chat">
              <h2 className="text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-[#EA580C]" /> Room Live Chat
              </h2>
              <ul className="mt-3 space-y-3 max-h-72 overflow-y-auto">
                {(data?.messages || []).map((msg) => {
                  const mine = msg.member_id === membership?.memberId;
                  return (
                    <li key={msg.id} className={mine ? 'text-right' : ''}>
                      <span
                        className={`inline-block max-w-[85%] rounded-2xl px-3.5 py-2 text-left text-sm ${
                          mine
                            ? 'bg-[#181B22] dark:bg-[#EA580C] text-white'
                            : 'bg-[#FAF9F6] dark:bg-[#0B0E14] border border-[#DFE3E8] dark:border-[#252B3B] text-[#111827] dark:text-[#F8FAFC]'
                        }`}
                      >
                        <span className="block text-[11px] font-extrabold opacity-80">{msg.display_name}</span>
                        <span>{msg.body}</span>
                      </span>
                      <span className="flex gap-1 mt-1 flex-wrap" style={{ justifyContent: mine ? 'flex-end' : 'flex-start' }}>
                        {REACTIONS.map((e) => {
                          const count = msg.reactions?.[e]?.length || 0;
                          return (
                            <button
                              key={e}
                              type="button"
                              aria-label={`React ${e}`}
                              onClick={() => act('react', () => reactGroupMessage(membership.memberId, membership.token, msg.id, e), () => refresh())}
                              className={`text-xs font-bold rounded-full px-2 py-0.5 border cursor-pointer ${
                                count
                                  ? 'bg-orange-50 dark:bg-orange-950/50 border-orange-200 dark:border-orange-800/70'
                                  : 'bg-white dark:bg-[#141822] border-[#DFE3E8] dark:border-[#252B3B]'
                              }`}
                            >
                              {e}{count ? ` ${count}` : ''}
                            </button>
                          );
                        })}
                      </span>
                    </li>
                  );
                })}
                {(data?.messages || []).length === 0 && (
                  <li className="text-sm text-[#64748B] dark:text-[#94A3B8]">No messages yet. Wish your friends all the best!</li>
                )}
              </ul>
              <div className="flex gap-2 mt-3">
                <input
                  className={inputCls}
                  value={chatText}
                  maxLength={500}
                  placeholder="Add message…"
                  onChange={(e) => setChatText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && chatText.trim()) {
                      act('chat', () => sendGroupMessage(membership.memberId, membership.token, chatText.trim()), () => {
                        setChatText('');
                        return refresh();
                      });
                    }
                  }}
                />
                <button
                  type="button"
                  className={btnPrimary}
                  disabled={!chatText.trim() || busy === 'chat'}
                  onClick={() =>
                    act('chat', () => sendGroupMessage(membership.memberId, membership.token, chatText.trim()), () => {
                      setChatText('');
                      return refresh();
                    })
                  }
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </section>
          </div>

          {/* Right 40%: All India Gap + Winner History & Rematch */}
          <div className="lg:col-span-5 space-y-4">
            {aiRank.length > 0 && (
              <section className={cardCls} aria-label="All India rank">
                <h2 className="text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                  <Globe2 className="w-5 h-5 text-[#16A34A]" /> All-India Rank &amp; Gap
                </h2>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1">
                  Compared across {aiRank[0]?.ai_total} students who attempted this paper.
                </p>
                <ul className="mt-3 space-y-2.5">
                  {aiRank.map((r, i) => {
                    const above = aiRank[i - 1];
                    return (
                      <li
                        key={r.member_id}
                        className={`rounded-xl border p-3 ${
                          r.member_id === membership?.memberId
                            ? 'border-[#EA580C] bg-orange-50/50 dark:bg-orange-950/30'
                            : 'border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-[#111827] dark:text-[#F8FAFC]">
                            {r.display_name}{r.member_id === membership?.memberId ? ' (You)' : ''}
                          </span>
                          <span className="text-right">
                            <span className="block font-black text-sm text-[#EA580C]">AIR #{r.ai_rank}</span>
                            <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">{r.score} marks · {r.percentile}%ile</span>
                          </span>
                        </div>
                        {above && (
                          <p className="text-[11.5px] text-[#64748B] dark:text-[#94A3B8] mt-1">
                            Behind {above.display_name} by {(above.score - r.score).toFixed(2).replace(/\.00$/, '')} marks ({r.ai_rank - above.ai_rank} AIR ranks).
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {data?.all_time?.length > 0 && (
              <section className={cardCls} aria-label="Winner history and all-time leaderboard">
                <h2 className="text-lg font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-2">
                  <Medal className="w-5 h-5 text-[#EA580C]" /> Winner History &amp; Streaks
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {data.all_time.map((p, i) => {
                    const streak = streaks[p.identity] || 0;
                    const trophies = trophiesFor(p.wins, streak);
                    return (
                      <li key={p.identity} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#FAF9F6] dark:bg-[#0B0E14] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <span className="font-black text-xs text-[#64748B] mr-1.5">#{i + 1}</span>
                            <span className="font-extrabold text-sm text-[#111827] dark:text-[#F8FAFC]">{p.display_name}</span>
                            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                              Played {p.played} · Best {p.best_score} · {p.avg_accuracy}% acc
                            </p>
                          </div>
                          <div className="text-right">
                            <span className="block font-black text-sm text-[#16A34A]">{p.wins} {p.wins === 1 ? 'win' : 'wins'}</span>
                            {streak >= 2 && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-black text-[#EA580C]">
                                <Flame className="w-3 h-3" />{streak} streak
                              </span>
                            )}
                          </div>
                        </div>
                        {trophies.length > 0 && (
                          <div className="flex gap-1.5 flex-wrap mt-2">
                            {trophies.map((t) => (
                              <span key={t} className="text-[10.5px] font-extrabold bg-amber-50 dark:bg-amber-950/50 text-[#B45309] dark:text-[#FBBF24] px-2 py-0.5 rounded-full">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
                <button
                  type="button"
                  className={`${btnPrimary} w-full mt-4`}
                  disabled={busy === 'rematch'}
                  onClick={() => act('rematch', () => rematchGroupRoom(membership.memberId, membership.token), adoptMembership)}
                >
                  <RotateCcw className="w-4 h-4" /> Rematch with Same Group
                </button>
              </section>
            )}
          </div>
        </div>
      )}

      {/* 4. Bottom Cross-Promotion Strip */}
      <DailyCrossPromoStrip onNavigateTab={onNavigateTab} />
    </div>
  );
}
