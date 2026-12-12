import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Users, Trophy, Crown, Copy, Share2, Send, Play, RotateCcw, Lock, Search,
  Timer, CalendarClock, Flame, Medal, ChevronRight, CheckCircle2, XCircle,
  MinusCircle, MessageCircle, History, Globe2, Swords,
} from 'lucide-react';
import {
  createGroupRoom, joinGroupRoom, getGroupRoom, getGroupAllIndia, setGroupReady,
  startGroupRoom, sendGroupMessage, reactGroupMessage, rematchGroupRoom,
  myGroupHistory, getSavedGroupName, saveGroupName, saveGroupMembership,
  loadGroupMembership, computeStreaks, trophiesFor, groupInviteLink, setGroupNotify,
} from '../utils/groupTest';
import { FEATURED_HOME_TESTS, loadFullRailwayTests } from '../data/featuredHomeTests';
import PassTypeBadge, { PassTypeLegend } from './PassTypeBadge';
import ContributorRoleBadge from './ContributorRoleBadge';
import { passTypeFromKey } from '../utils/passType';

/**
 * /group-test — Friends Group Test (Stitch design screen d0f57540).
 * Private room: invite link/code, live-together countdown or async deadline,
 * group leaderboard, All India rank with gaps, head-to-head + subject-wise +
 * question-wise compare, chat/reactions, rematch, winner history, trophies
 * and all-time group leaderboard. Only members can see room details.
 */
const EXAM_CHIPS = ['All', 'ALP', 'NTPC', 'Group D', 'Technician'];
const REACTIONS = ['👏', '🔥', '😄', '💪', '🎉'];
const fmtTime = (s = 0) => `${Math.floor(s / 60)}m ${String(Math.round(s % 60)).padStart(2, '0')}s`;
const initials = (n = '?') => n.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

const DEMO = {
  room: { code: 'RP-DEMO42', test_title: 'RRB NTPC CBT-1 Full Mock Test 01', test_exam: 'RRB NTPC', mode: 'live', status: 'live', total_questions: 100, duration_minutes: 90, max_marks: 100, starts_at: null, deadline_at: null },
  members: [
    { id: 'm1', display_name: 'You', is_host: true, ready: true, pass_type: 'pass_pro_annual', contributor_role: 'question_star', contributor_badge: 'Question Star' },
    { id: 'm2', display_name: 'Aman', is_host: false, ready: true, pass_type: 'maha_pack_vip', contributor_role: 'trusted_contributor', contributor_badge: 'Shift Hero' },
    { id: 'm3', display_name: 'Priya', is_host: false, ready: true, pass_type: 'points', contributor_role: 'contributor', contributor_badge: 'Active Contributor' },
    { id: 'm4', display_name: 'Rahul', is_host: false, ready: false, pass_type: 'free' },
  ],
  attempts: [
    { member_id: 'm2', score: 78.5, accuracy: 88, correct_count: 80, wrong_count: 11, skipped_count: 9, time_taken_seconds: 4980, subject_stats: { Mathematics: { correct: 24, wrong: 4, skipped: 2, total: 30 }, Reasoning: { correct: 26, wrong: 3, skipped: 1, total: 30 }, 'General Awareness': { correct: 30, wrong: 4, skipped: 6, total: 40 } }, question_status: Array.from({ length: 100 }, (_, i) => (i % 9 === 0 ? 'wrong' : i % 11 === 0 ? 'skipped' : 'correct')) },
    { member_id: 'm1', score: 72, accuracy: 84, correct_count: 74, wrong_count: 14, skipped_count: 12, time_taken_seconds: 5220, subject_stats: { Mathematics: { correct: 20, wrong: 7, skipped: 3, total: 30 }, Reasoning: { correct: 25, wrong: 4, skipped: 1, total: 30 }, 'General Awareness': { correct: 29, wrong: 3, skipped: 8, total: 40 } }, question_status: Array.from({ length: 100 }, (_, i) => (i % 7 === 0 ? 'wrong' : i % 9 === 0 ? 'skipped' : 'correct')) },
    { member_id: 'm3', score: 65.5, accuracy: 79, correct_count: 68, wrong_count: 18, skipped_count: 14, time_taken_seconds: 5400, subject_stats: { Mathematics: { correct: 18, wrong: 9, skipped: 3, total: 30 }, Reasoning: { correct: 22, wrong: 6, skipped: 2, total: 30 }, 'General Awareness': { correct: 28, wrong: 3, skipped: 9, total: 40 } }, question_status: Array.from({ length: 100 }, (_, i) => (i % 6 === 0 ? 'wrong' : i % 8 === 0 ? 'skipped' : 'correct')) },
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
    { identity: 'i1', display_name: 'You' }, { identity: 'i2', display_name: 'Aman' },
    { identity: 'i3', display_name: 'Priya' }, { identity: 'i2', display_name: 'Aman' },
    { identity: 'i1', display_name: 'You' }, { identity: 'i2', display_name: 'Aman' },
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

  useEffect(() => { const t = setInterval(() => setNowMs(Date.now()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    let alive = true;
    (ensureCatalog ? ensureCatalog() : loadFullRailwayTests())
      .then((tests) => { if (alive && tests?.length) setCatalog(tests); }).catch(() => {});
    return () => { alive = false; };
  }, [ensureCatalog]);

  const refresh = useCallback(async (mem = membership) => {
    if (isDemo || !mem?.code) return;
    try {
      const [room, ai] = await Promise.all([
        getGroupRoom(mem.code, mem.memberId, mem.token),
        getGroupAllIndia(mem.code, mem.memberId, mem.token).catch(() => []),
      ]);
      setData(room); setAiRank(ai || []); setError('');
    } catch (e) { setError(e.message); }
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
    return catalog.filter((t) => {
      if (chip !== 'All' && !`${t.exam || ''} ${t.title || ''}`.toLowerCase().includes(chip.toLowerCase())) return false;
      if (q && !`${t.title || ''} ${t.exam || ''}`.toLowerCase().includes(q)) return false;
      return true;
    }).slice(0, 8);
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
  const compareAttempt = attempts.find((a) => a.member_id === compareId)
    || attempts.find((a) => a.member_id !== membership?.memberId) || null;

  const act = async (key, fn, after) => {
    if (isDemo) { setNotice('Sample preview — create a real room to use this.'); return; }
    setBusy(key); setError('');
    try { const r = await fn(); if (after) await after(r); }
    catch (e) { setError(e.message); }
    finally { setBusy(''); }
  };
  const adoptMembership = (r) => {
    const mem = { code: r.room.code, memberId: r.member_id, token: r.token };
    saveGroupMembership(mem.code, mem.memberId, mem.token);
    saveGroupName(name.trim());
    setMembership(mem);
    window.history.replaceState(null, '', `/group-test?room=${encodeURIComponent(mem.code)}`);
    setTimeout(() => refresh(mem), 50);
  };
  const requireName = () => {
    if (name.trim().length < 2) { setError('Please enter your name so friends can recognise you.'); return false; }
    return true;
  };
  const create = () => requireName() && selectedTest && act('create',
    () => createGroupRoom({ name: name.trim(), test: selectedTest, mode, deadlineHours }), adoptMembership);
  const join = (code = joinCode) => requireName() && code.trim() && act('join',
    () => joinGroupRoom(code.trim().toUpperCase(), name.trim()), adoptMembership);

  const startTest = async () => {
    const test = catalog.find((t) => t.id === room?.test_id)
      || (await (ensureCatalog ? ensureCatalog() : loadFullRailwayTests()).catch(() => [])).find((t) => t.id === room?.test_id);
    if (!test) { setError('This test could not be loaded from the catalogue.'); return; }
    onStartMock({ ...test, forceRestart: true, groupRoom: { code: room.code, memberId: membership.memberId, token: membership.token } });
  };
  const copy = async (text, label) => {
    try { await navigator.clipboard.writeText(text); setNotice(`${label} copied.`); }
    catch { setNotice(text); }
  };
  const shareText = room ? `Join my Friends Group Test on RailwayPrep!\n${room.test_title}\nRoom code: ${room.code}\n${groupInviteLink(room.code)}` : '';

  const card = 'rounded-3xl bg-white border border-[#E3EAF2] shadow-[0_2px_10px_rgba(16,42,67,0.05)] p-5';
  const btnPrimary = 'inline-flex items-center justify-center gap-2 rounded-2xl bg-[#C24E0A] text-white font-extrabold px-5 py-3 text-[15px] disabled:opacity-50';
  const input = 'w-full rounded-2xl border border-[#D7E1EC] bg-white px-4 py-3 text-[15px] font-semibold text-[#102A43] outline-none focus:border-[#C24E0A]';

  return (
    <div className="bg-[#F5F8FC]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-5">
        <header>
          <h1 className="text-[30px] sm:text-[36px] font-black text-[#0B2A5B] leading-tight">
            Friends Group Test{' '}
            <span className="align-middle text-[12px] font-extrabold bg-[#B9F5D3] text-[#14532D] px-2.5 py-1 rounded-full">FREE</span>
            {isDemo && <span className="align-middle text-[12px] font-extrabold bg-[#FFF3EC] text-[#C24E0A] px-2.5 py-1 rounded-full ml-1">Sample preview</span>}
          </h1>
          <p className="text-[15px] text-[#486581] mt-1">
            Attempt any mock test or PYQ paper together with friends — at the same time or anytime —
            and compare score, accuracy, subject-wise and question-wise performance.
          </p>
        </header>

        {error && <div role="alert" className="rounded-2xl bg-[#FDECEC] border border-[#F5C6C6] text-[#B42318] font-semibold px-4 py-3 text-[14px]">{error}</div>}
        {notice && <div className="rounded-2xl bg-[#E7F8EE] border border-[#B9E7C9] text-[#14532D] font-semibold px-4 py-3 text-[14px]">{notice}</div>}

        {/* Create / join */}
        {!room && (
          <>
            <section className={card} aria-label="Create group room">
              <h2 className="text-[19px] font-extrabold text-[#0B2A5B] flex items-center gap-2"><Users className="w-5 h-5 text-[#C24E0A]" /> Create a Group Room</h2>
              <label className="block mt-4 text-[13px] font-bold text-[#486581]">Your name (friends will see this)
                <input className={`${input} mt-1`} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Tasleem" maxLength={40} />
              </label>
              <h3 className="mt-5 text-[15px] font-extrabold text-[#0B2A5B]">Choose Test or PYQ Paper</h3>
              <div className="relative mt-2">
                <Search className="w-4.5 h-4.5 absolute left-3.5 top-3.5 text-[#829AB1]" />
                <input className={`${input} pl-10`} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search mock tests or PYQ papers..." />
              </div>
              <div className="flex gap-2 mt-3 flex-wrap">
                {EXAM_CHIPS.map((c) => (
                  <button key={c} type="button" onClick={() => setChip(c)}
                    className={`px-4 py-2 rounded-full text-[13px] font-extrabold border ${chip === c ? 'bg-[#0B2A5B] border-[#0B2A5B] [&]:!text-white' : 'bg-white text-[#334E68] border-[#D7E1EC]'}`}>{c}</button>
                ))}
              </div>
              <div className="mt-3 space-y-2">
                {filteredTests.map((t) => (
                  <button key={t.id} type="button" onClick={() => setSelectedTest(t)}
                    className={`w-full text-left rounded-2xl border p-3.5 ${selectedTest?.id === t.id ? 'border-[#C24E0A] bg-[#FFF7F0]' : 'border-[#E3EAF2] bg-[#F8FAFC]'}`}>
                    <span className="text-[11px] font-extrabold text-[#1E7A46]">{selectedTest?.id === t.id ? 'SELECTED · ' : ''}{t.exam || 'RRB'}</span>
                    <span className="block font-bold text-[#102A43] text-[14.5px] leading-snug">{t.title}</span>
                    <span className="text-[12.5px] text-[#627D98]">{t.totalQuestions || '—'} Qs · {t.durationMinutes || '—'} Mins · Bilingual</span>
                  </button>
                ))}
                {filteredTests.length === 0 && <p className="text-[14px] text-[#627D98]">No test matches your search.</p>}
              </div>
              <h3 className="mt-5 text-[15px] font-extrabold text-[#0B2A5B]">Test Mode</h3>
              <div className="grid grid-cols-2 gap-3 mt-2">
                <button type="button" onClick={() => setMode('live')}
                  className={`rounded-2xl border-2 p-4 text-left ${mode === 'live' ? 'border-[#C24E0A] bg-[#FFF7F0]' : 'border-[#E3EAF2] bg-white'}`}>
                  <Timer className="w-6 h-6 text-[#C24E0A]" />
                  <span className="block font-extrabold text-[#0B2A5B] mt-1">Live Together</span>
                  <span className="text-[12.5px] text-[#627D98]">Same-time start with countdown. Host starts, everyone begins together.</span>
                </button>
                <button type="button" onClick={() => setMode('async')}
                  className={`rounded-2xl border-2 p-4 text-left ${mode === 'async' ? 'border-[#C24E0A] bg-[#FFF7F0]' : 'border-[#E3EAF2] bg-white'}`}>
                  <CalendarClock className="w-6 h-6 text-[#0B2A5B]" />
                  <span className="block font-extrabold text-[#0B2A5B] mt-1">Anytime</span>
                  <span className="text-[12.5px] text-[#627D98]">Friends attempt whenever free, before the deadline.</span>
                </button>
              </div>
              {mode === 'async' && (
                <div className="flex gap-2 mt-3 flex-wrap" aria-label="Deadline">
                  {[6, 24, 48, 72].map((h) => (
                    <button key={h} type="button" onClick={() => setDeadlineHours(h)}
                      className={`px-4 py-2 rounded-full text-[13px] font-extrabold border ${deadlineHours === h ? 'bg-[#0B2A5B] [&]:!text-white' : 'bg-white text-[#334E68] border-[#D7E1EC]'}`}>
                      {h} hours</button>
                  ))}
                </div>
              )}
              <button type="button" className={`${btnPrimary} w-full mt-5`} disabled={busy === 'create' || !selectedTest} onClick={create}>
                <Users className="w-5 h-5" /> {busy === 'create' ? 'Creating room…' : 'Create Room & Invite Friends'}
              </button>
              <p className="flex items-center gap-1.5 text-[12.5px] text-[#627D98] mt-3"><Lock className="w-3.5 h-3.5" /> Only group members can see room details and scores. Guests can join with just a name.</p>
            </section>

            <section className={card} aria-label="Join group room">
              <h2 className="text-[19px] font-extrabold text-[#0B2A5B]">Join a Friend&rsquo;s Room</h2>
              <div className="flex gap-2 mt-3">
                <input className={input} value={joinCode} onChange={(e) => setJoinCode(e.target.value.toUpperCase())} placeholder="Room code, e.g. RP-8429AB" />
                <button type="button" className={btnPrimary} disabled={busy === 'join'} onClick={() => join()}>Join</button>
              </div>
              {urlRoom && <p className="text-[13px] text-[#486581] mt-2">You were invited to room <strong>{urlRoom}</strong>. Enter your name above and tap Join.</p>}
            </section>
          </>
        )}

        {room && (
          <>
            {/* Invite */}
            <section className={card} aria-label="Invite friends">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[19px] font-extrabold text-[#0B2A5B]">Invite Friends to Room</h2>
                <span className="text-[11px] font-extrabold bg-[#FFE4D1] text-[#9A3D05] px-2.5 py-1 rounded-full uppercase">{room.mode === 'live' ? 'Live Together' : 'Anytime'}</span>
              </div>
              <p className="font-bold text-[#102A43] mt-1">{room.test_title}</p>
              <p className="text-[13px] text-[#627D98]">{room.test_exam} · {room.total_questions} Qs · {room.duration_minutes} Mins</p>
              <div className="mt-3 rounded-2xl bg-[#EEF3F9] p-4 flex items-center justify-between gap-3">
                <div><span className="text-[11px] font-extrabold tracking-wide text-[#627D98]">ROOM CODE</span>
                  <span className="block text-[24px] font-black text-[#0B2A5B]">{room.code}</span></div>
                <button type="button" onClick={() => copy(room.code, 'Room code')} className="inline-flex items-center gap-1.5 rounded-xl border border-[#D7E1EC] bg-white px-4 py-2.5 font-extrabold text-[#0B2A5B]"><Copy className="w-4 h-4" /> Copy</button>
              </div>
              <button type="button" onClick={() => copy(groupInviteLink(room.code), 'Invite link')} className="w-full mt-3 rounded-2xl bg-[#DCE9F7] text-[#0B2A5B] font-extrabold py-3 inline-flex items-center justify-center gap-2"><Share2 className="w-4.5 h-4.5" /> Copy Invite Link</button>
              <div className="grid grid-cols-2 gap-3 mt-3">
                <a className="rounded-2xl bg-[#128C4B] text-white font-extrabold py-3 text-center" target="_blank" rel="noreferrer"
                  href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}>Share on WhatsApp</a>
                <a className="rounded-2xl bg-[#2A7FB8] text-white font-extrabold py-3 text-center" target="_blank" rel="noreferrer"
                  href={`https://t.me/share/url?url=${encodeURIComponent(groupInviteLink(room.code))}&text=${encodeURIComponent(shareText)}`}>Share on Telegram</a>
              </div>
              <p className="flex items-center gap-1.5 text-[12.5px] text-[#627D98] mt-3"><Lock className="w-3.5 h-3.5" /> Only group members can see room details and scores.</p>
            </section>

            {/* Lobby */}
            <section className={card} aria-label="Room lobby">
              <h2 className="text-[19px] font-extrabold text-[#0B2A5B]">Room Lobby ({members.length} Joined)</h2>
              <ul className="mt-3 divide-y divide-[#EDF2F7]">
                {members.map((m) => {
                  const att = attempts.find((a) => a.member_id === m.id);
                  const passType = passTypeFromKey(m.pass_type);
                  return (
                    <li key={m.id} className={`my-1.5 rounded-2xl border px-3 py-2.5 flex items-center gap-3 ${passType.rowClass}`}>
                      <span className={`w-10 h-10 rounded-full font-extrabold flex items-center justify-center text-[14px] ${passType.key === 'free' ? 'bg-[#0B2A5B] text-white' : passType.avatarClass}`}>{initials(m.display_name)}</span>
                      <span className="flex-1 min-w-0">
                        <span className="flex flex-wrap items-center gap-1.5 font-bold text-[#102A43]">
                          {passType.vip && <Crown className={`h-4 w-4 ${passType.accentClass}`} aria-label="VIP pass" />}
                          {m.display_name}{m.id === membership?.memberId ? ' (You)' : ''}
                          <PassTypeBadge passType={passType.key} short /><ContributorRoleBadge role={m.contributor_role} badge={m.contributor_badge} short />
                          {m.is_host && <span className="text-[10.5px] font-extrabold bg-[#FFF3EC] text-[#C24E0A] px-2 py-0.5 rounded-full">HOST</span>}
                        </span>
                      </span>
                      <span className={`text-[12px] font-extrabold px-2.5 py-1 rounded-full ${att ? 'bg-[#E7F8EE] text-[#14532D]' : m.ready ? 'bg-[#E7F8EE] text-[#1E7A46]' : 'bg-[#EEF3F9] text-[#627D98]'}`}>
                        {att ? `Submitted · ${att.score}` : m.ready ? 'Ready' : 'Joining…'}</span>
                    </li>
                  );
                })}
              </ul>
              {room.mode === 'live' && room.status === 'lobby' && (
                <p className="text-[14px] text-[#486581] mt-2">{iAmHost ? 'Start when all friends have joined — a 15-second countdown will begin for everyone.' : 'Waiting for the host to start. Keep this page open.'}</p>
              )}
              {room.mode === 'live' && startsIn !== null && startsIn > 0 && (
                <p className="mt-3 rounded-2xl bg-[#FDECEC] text-[#B42318] font-black text-center py-3 text-[18px]">Test starts in {startsIn}s — get ready!</p>
              )}
              {room.mode === 'async' && deadlineIn !== null && (
                <p className="text-[14px] font-bold text-[#486581] mt-2">
                  {deadlineIn > 0 ? `Deadline: ${new Date(room.deadline_at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}` : 'Deadline has passed.'}
                </p>
              )}
              <div className="flex gap-2 mt-4 flex-wrap">
                {!myAttempt && (
                  <button type="button" className="rounded-2xl border border-[#D7E1EC] bg-white px-4 py-3 font-extrabold text-[#0B2A5B]"
                    onClick={() => act('ready', () => setGroupReady(membership.memberId, membership.token, true), () => refresh())}>
                    I&rsquo;m Ready</button>
                )}
                {iAmHost && room.status === 'lobby' && (
                  <button type="button" className={btnPrimary} disabled={busy === 'start'}
                    onClick={() => act('start', () => startGroupRoom(membership.memberId, membership.token), () => refresh())}>
                    <Play className="w-5 h-5" /> {room.mode === 'live' ? 'Start Test for Everyone' : 'Open Test for Everyone'}</button>
                )}
                {!myAttempt && (room.mode === 'async' || (room.status === 'live' && (startsIn === null || startsIn <= 0))) && (
                  <button type="button" className={btnPrimary} onClick={startTest}>
                    <Play className="w-5 h-5" /> Start My Test</button>
                )}
                <label className="inline-flex items-center gap-2 text-[13px] font-bold text-[#486581] cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 accent-[#C24E0A]"
                    checked={!members.find((m) => m.id === membership?.memberId)?.notify_opt_out}
                    onChange={(e) => act('notify', () => setGroupNotify(membership.memberId, membership.token, e.target.checked), () => refresh())} />
                  Notify me when a friend attempts
                </label>
                {myAttempt && <span className="inline-flex items-center gap-1.5 font-extrabold text-[#14532D]"><CheckCircle2 className="w-5 h-5" /> Your attempt is submitted — see the group result below.</span>}
              </div>
            </section>

            {/* Leaderboard */}
            <section className={card} aria-label="Group leaderboard">
              <h2 className="text-[19px] font-extrabold text-[#0B2A5B] flex items-center gap-2"><Trophy className="w-5 h-5 text-[#C24E0A]" /> Group Leaderboard</h2>
              {attempts.length === 0 && <p className="text-[14px] text-[#627D98] mt-2">No attempts yet. The leaderboard appears as soon as friends submit.</p>}
              {winner && (
                <div className="mt-3 rounded-2xl bg-[#FFF7E0] border border-[#F3DF9E] p-4 text-center">
                  <Crown className="w-8 h-8 mx-auto text-[#B8860B]" />
                  <p className="font-black text-[#0B2A5B] text-[18px]">{memberById[winner.member_id]?.display_name} wins this round!</p>
                  <div className="mt-2 flex flex-wrap justify-center gap-1.5"><PassTypeBadge passType={memberById[winner.member_id]?.pass_type || 'free'} /><ContributorRoleBadge role={memberById[winner.member_id]?.contributor_role} badge={memberById[winner.member_id]?.contributor_badge} short /></div>
                  <p className="text-[13px] text-[#627D98]">Score {winner.score} · Accuracy {winner.accuracy}% · {fmtTime(winner.time_taken_seconds)}</p>
                </div>
              )}
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-[14px]">
                  <thead><tr className="text-left text-[11.5px] uppercase tracking-wide text-[#829AB1]">
                    <th className="py-2 pr-2">Rank</th><th className="py-2 pr-2">Friend</th><th className="py-2 pr-2">Score</th>
                    <th className="py-2 pr-2">Accuracy</th><th className="py-2">Time</th></tr></thead>
                  <tbody>
                    {attempts.map((a, i) => { const passType = passTypeFromKey(memberById[a.member_id]?.pass_type); return (
                      <tr key={a.member_id} className={`border-t border-[#EDF2F7] ${passType.rowClass} ${a.member_id === membership?.memberId ? 'font-bold outline outline-2 outline-[#C24E0A]' : ''}`}>
                        <td className="py-2.5 pr-2 font-black text-[#0B2A5B]">#{i + 1}{i === 0 && attempts.length >= 2 ? ' 👑' : ''}</td>
                        <td className="py-2.5 pr-2"><span className="flex flex-wrap items-center gap-1.5">{passType.vip && <Crown className={`h-4 w-4 ${passType.accentClass}`} aria-label="VIP pass" />}{memberById[a.member_id]?.display_name || 'Friend'}<PassTypeBadge passType={passType.key} short /><ContributorRoleBadge role={memberById[a.member_id]?.contributor_role} badge={memberById[a.member_id]?.contributor_badge} short /></span></td>
                        <td className="py-2.5 pr-2 font-extrabold">{a.score}</td>
                        <td className="py-2.5 pr-2">{a.accuracy}%</td>
                        <td className="py-2.5">{fmtTime(a.time_taken_seconds)}</td>
                      </tr>
                    ); })}
                  </tbody>
                </table>
              </div>
              <div className="mt-4"><PassTypeLegend compact /></div>
            </section>

            {/* All India rank + gaps */}
            {aiRank.length > 0 && (
              <section className={card} aria-label="All India rank">
                <h2 className="text-[19px] font-extrabold text-[#0B2A5B] flex items-center gap-2"><Globe2 className="w-5 h-5 text-[#C24E0A]" /> All India Rank — This Test</h2>
                <p className="text-[13px] text-[#627D98] mt-1">Rank among all {aiRank[0]?.ai_total} students who attempted this paper on RailwayPrep.</p>
                <ul className="mt-3 space-y-2.5">
                  {aiRank.map((r, i) => {
                    const above = aiRank[i - 1];
                    const below = aiRank[i + 1];
                    const passType = passTypeFromKey(r.pass_type || memberById[r.member_id]?.pass_type);
                    return (
                      <li key={r.member_id} className={`rounded-2xl border p-3.5 ${passType.rowClass} ${r.member_id === membership?.memberId ? 'ring-2 ring-[#C24E0A]' : ''}`}>
                        <div className="flex items-center gap-3">
                          <span className={`w-9 h-9 rounded-full font-extrabold flex items-center justify-center text-[13px] ${passType.key === 'free' ? 'bg-[#0B2A5B] text-white' : passType.avatarClass}`}>{initials(r.display_name)}</span>
                          <span className="flex flex-1 flex-wrap items-center gap-1.5 font-bold text-[#102A43]">{passType.vip && <Crown className={`h-4 w-4 ${passType.accentClass}`} aria-label="VIP pass" />}{r.display_name}{r.member_id === membership?.memberId ? ' (You)' : ''}<PassTypeBadge passType={passType.key} short /><ContributorRoleBadge role={r.contributor_role || memberById[r.member_id]?.contributor_role} badge={r.contributor_badge || memberById[r.member_id]?.contributor_badge} short /></span>
                          <span className="text-right">
                            <span className="block font-black text-[#0B2A5B]">AI Rank #{r.ai_rank}</span>
                            <span className="text-[12px] text-[#627D98]">{r.score} marks · {r.percentile} percentile</span>
                          </span>
                        </div>
                        <p className="text-[12.5px] font-semibold text-[#486581] mt-1.5">
                          {above
                            ? `${above.display_name === 'You' ? 'You are' : `${above.display_name} is`} ahead of ${r.display_name === 'You' ? 'you' : r.display_name} by ${(above.score - r.score).toFixed(2).replace(/\.00$/, '')} marks and ${r.ai_rank - above.ai_rank} All India ranks.`
                            : below
                              ? `Leading the group — ahead of ${below.display_name === 'You' ? 'you' : below.display_name} by ${(r.score - below.score).toFixed(2).replace(/\.00$/, '')} marks and ${below.ai_rank - r.ai_rank} All India ranks.`
                              : 'Only submitted attempt so far.'}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}

            {/* Compare */}
            {myAttempt && compareAttempt && (
              <section className={card} aria-label="Compare with friend">
                <h2 className="text-[19px] font-extrabold text-[#0B2A5B] flex items-center gap-2"><Swords className="w-5 h-5 text-[#C24E0A]" /> Head-to-Head Compare</h2>
                <div className="flex gap-2 mt-3 flex-wrap">
                  {attempts.filter((a) => a.member_id !== membership?.memberId).map((a) => (
                    <button key={a.member_id} type="button" onClick={() => setCompareId(a.member_id)}
                      className={`px-4 py-2 rounded-full text-[13px] font-extrabold border ${compareAttempt.member_id === a.member_id ? 'bg-[#0B2A5B] [&]:!text-white' : 'bg-white text-[#334E68] border-[#D7E1EC]'}`}>
                      vs {memberById[a.member_id]?.display_name}</button>
                  ))}
                </div>
                {[
                  ['Score', myAttempt.score, compareAttempt.score, room.max_marks || 100],
                  ['Accuracy %', myAttempt.accuracy, compareAttempt.accuracy, 100],
                  ['Correct', myAttempt.correct_count, compareAttempt.correct_count, room.total_questions || 100],
                ].map(([label, mine, theirs, max]) => (
                  <div key={label} className="mt-3">
                    <p className="text-[13px] font-extrabold text-[#334E68]">{label}: You {mine} · {memberById[compareAttempt.member_id]?.display_name} {theirs}</p>
                    <div className="h-2.5 rounded-full bg-[#EEF3F9] mt-1 overflow-hidden"><div className="h-full bg-[#C24E0A] rounded-full" style={{ width: `${Math.min(100, (mine / max) * 100)}%` }} /></div>
                    <div className="h-2.5 rounded-full bg-[#EEF3F9] mt-1 overflow-hidden"><div className="h-full bg-[#0B2A5B] rounded-full" style={{ width: `${Math.min(100, (theirs / max) * 100)}%` }} /></div>
                  </div>
                ))}
                <h3 className="mt-5 text-[15px] font-extrabold text-[#0B2A5B]">Subject-Wise Comparison</h3>
                <div className="mt-2 space-y-2">
                  {Object.keys({ ...(myAttempt.subject_stats || {}), ...(compareAttempt.subject_stats || {}) }).map((sub) => {
                    const m = myAttempt.subject_stats?.[sub]; const t = compareAttempt.subject_stats?.[sub];
                    const mAcc = m?.total ? Math.round((m.correct / m.total) * 100) : 0;
                    const tAcc = t?.total ? Math.round((t.correct / t.total) * 100) : 0;
                    return (
                      <div key={sub} className="rounded-2xl bg-[#F8FAFC] border border-[#E3EAF2] p-3">
                        <p className="text-[13.5px] font-extrabold text-[#102A43]">{sub}</p>
                        <p className="text-[12.5px] text-[#486581]">You {m?.correct ?? 0}/{m?.total ?? 0} correct ({mAcc}%) · {memberById[compareAttempt.member_id]?.display_name} {t?.correct ?? 0}/{t?.total ?? 0} ({tAcc}%)</p>
                        <div className="h-2 rounded-full bg-[#EEF3F9] mt-1.5 overflow-hidden"><div className="h-full bg-[#C24E0A]" style={{ width: `${mAcc}%` }} /></div>
                        <div className="h-2 rounded-full bg-[#EEF3F9] mt-1 overflow-hidden"><div className="h-full bg-[#0B2A5B]" style={{ width: `${tAcc}%` }} /></div>
                      </div>
                    );
                  })}
                </div>
                <h3 className="mt-5 text-[15px] font-extrabold text-[#0B2A5B]">Question-Wise Status</h3>
                {[['You', myAttempt], [memberById[compareAttempt.member_id]?.display_name, compareAttempt]].map(([label, att]) => (
                  <div key={label} className="mt-2">
                    <p className="text-[12.5px] font-bold text-[#486581] flex items-center gap-3">
                      {label}
                      <span className="inline-flex items-center gap-1 text-[#1E7A46]"><CheckCircle2 className="w-3.5 h-3.5" />{att.correct_count}</span>
                      <span className="inline-flex items-center gap-1 text-[#B42318]"><XCircle className="w-3.5 h-3.5" />{att.wrong_count}</span>
                      <span className="inline-flex items-center gap-1 text-[#829AB1]"><MinusCircle className="w-3.5 h-3.5" />{att.skipped_count}</span>
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1.5" aria-label={`${label} question status`}>
                      {(att.question_status || []).map((s, i) => (
                        <span key={i} title={`Q${i + 1}: ${s}`} className={`w-3.5 h-3.5 rounded-[4px] text-[8px] font-bold text-white flex items-center justify-center ${s === 'correct' ? 'bg-[#1E7A46]' : s === 'wrong' ? 'bg-[#D64545]' : 'bg-[#BCCCDC]'}`}>{i + 1}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* Winner history / all-time */}
            {(data?.all_time?.length > 0) && (
              <section className={card} aria-label="Winner history and all-time leaderboard">
                <h2 className="text-[19px] font-extrabold text-[#0B2A5B] flex items-center gap-2"><Medal className="w-5 h-5 text-[#C24E0A]" /> Winner History & All-Time Leaderboard</h2>
                <p className="text-[13px] text-[#627D98] mt-1">Across every round this group has played ({data.room_winners?.length || 0} rounds with a winner).</p>
                <ul className="mt-3 space-y-2.5">
                  {data.all_time.map((p, i) => {
                    const streak = streaks[p.identity] || 0;
                    const trophies = trophiesFor(p.wins, streak);
                    const passType = passTypeFromKey(p.pass_type);
                    return (
                      <li key={p.identity} className={`rounded-2xl border p-3.5 ${passType.rowClass}`}>
                        <div className="flex items-center gap-3">
                          <span className="font-black text-[#0B2A5B]">#{i + 1}</span>
                          <span className={`w-9 h-9 rounded-full font-extrabold flex items-center justify-center text-[13px] ${passType.key === 'free' ? 'bg-[#0B2A5B] text-white' : passType.avatarClass}`}>{initials(p.display_name)}</span>
                          <span className="flex-1 min-w-0">
                            <span className="flex flex-wrap items-center gap-1.5 font-bold text-[#102A43]">{passType.vip && <Crown className={`h-4 w-4 ${passType.accentClass}`} aria-label="VIP pass" />}{p.display_name}<PassTypeBadge passType={passType.key} short /><ContributorRoleBadge role={p.contributor_role} badge={p.contributor_badge} short /></span>
                            <span className="block text-[12.5px] text-[#627D98]">Played {p.played} · Best {p.best_score} · Avg accuracy {p.avg_accuracy}%</span>
                          </span>
                          <span className="text-right">
                            <span className="block font-black text-[#0B2A5B]">🏆 {p.wins} {p.wins === 1 ? 'win' : 'wins'}</span>
                            {streak >= 2 && <span className="inline-flex items-center gap-1 text-[12px] font-extrabold text-[#B42318]"><Flame className="w-3.5 h-3.5" />{streak}-win streak</span>}
                          </span>
                        </div>
                        {trophies.length > 0 && (
                          <div className="flex gap-1.5 flex-wrap mt-2">
                            {trophies.map((t) => <span key={t} className="text-[11px] font-extrabold bg-[#FFF7E0] text-[#8A5A00] px-2.5 py-1 rounded-full">🏅 {t}</span>)}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {data.room_winners?.length > 0 && (
                  <p className="text-[13px] text-[#486581] mt-3">
                    <strong className="text-[#0B2A5B]">Round winners:</strong>{' '}
                    {data.room_winners.map((w, i) => `Round ${i + 1}: ${w.display_name}`).join(' · ')}
                  </p>
                )}
                <button type="button" className={`${btnPrimary} w-full mt-4`} disabled={busy === 'rematch'}
                  onClick={() => act('rematch', () => rematchGroupRoom(membership.memberId, membership.token), adoptMembership)}>
                  <RotateCcw className="w-5 h-5" /> Rematch with Same Group</button>
                <p className="text-[12.5px] text-[#627D98] mt-2">Rematch creates a new room for the same test. Share the new code — winner history and trophies carry forward.</p>
              </section>
            )}

            {/* Chat */}
            <section className={card} aria-label="Group chat">
              <h2 className="text-[19px] font-extrabold text-[#0B2A5B] flex items-center gap-2"><MessageCircle className="w-5 h-5 text-[#C24E0A]" /> Group Chat</h2>
              <ul className="mt-3 space-y-3 max-h-80 overflow-y-auto">
                {(data?.messages || []).map((msg) => (
                  <li key={msg.id} className={msg.member_id === membership?.memberId ? 'text-right' : ''}>
                    <span className={`inline-block max-w-[85%] rounded-2xl px-3.5 py-2.5 text-left ${msg.member_id === membership?.memberId ? 'bg-[#0B2A5B] text-white' : 'bg-[#EEF3F9] text-[#102A43]'}`}>
                      <span className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-extrabold opacity-90">{msg.display_name}<ContributorRoleBadge role={msg.contributor_role || memberById[msg.member_id]?.contributor_role} short /></span>
                      <span className="text-[14.5px]">{msg.body}</span>
                    </span>
                    <span className="flex gap-1 mt-1 flex-wrap" style={{ justifyContent: msg.member_id === membership?.memberId ? 'flex-end' : 'flex-start' }}>
                      {REACTIONS.map((e) => {
                        const count = msg.reactions?.[e]?.length || 0;
                        return (
                          <button key={e} type="button" aria-label={`React ${e}`}
                            onClick={() => act('react', () => reactGroupMessage(membership.memberId, membership.token, msg.id, e), () => refresh())}
                            className={`text-[12px] font-bold rounded-full px-2 py-0.5 border ${count ? 'bg-[#FFF3EC] border-[#F3C9A8]' : 'bg-white border-[#E3EAF2]'}`}>
                            {e}{count ? ` ${count}` : ''}</button>
                        );
                      })}
                    </span>
                  </li>
                ))}
                {(data?.messages || []).length === 0 && <li className="text-[14px] text-[#627D98]">No messages yet. Wish your friends all the best!</li>}
              </ul>
              <div className="flex gap-2 mt-3">
                <input className={input} value={chatText} maxLength={500} placeholder="Add message…"
                  onChange={(e) => setChatText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && chatText.trim()) act('chat', () => sendGroupMessage(membership.memberId, membership.token, chatText.trim()), () => { setChatText(''); return refresh(); }); }} />
                <button type="button" className={btnPrimary} disabled={!chatText.trim() || busy === 'chat'}
                  onClick={() => act('chat', () => sendGroupMessage(membership.memberId, membership.token, chatText.trim()), () => { setChatText(''); return refresh(); })}>
                  <Send className="w-4.5 h-4.5" /></button>
              </div>
            </section>
          </>
        )}

        {/* History */}
        {!isDemo && history.length > 0 && (
          <section className={card} aria-label="Past group history">
            <h2 className="text-[19px] font-extrabold text-[#0B2A5B] flex items-center gap-2"><History className="w-5 h-5 text-[#C24E0A]" /> Past Group History</h2>
            <ul className="mt-3 divide-y divide-[#EDF2F7]">
              {history.map((h) => (
                <li key={h.code}>
                  <button type="button" className="w-full py-3 flex items-center gap-3 text-left" onClick={() => join(h.code)}>
                    <span className="flex-1 min-w-0">
                      <span className="block font-bold text-[#102A43] truncate">{h.test_title}</span>
                      <span className="text-[12.5px] text-[#627D98]">
                        {new Date(h.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {h.members} friends · {h.submitted} submitted
                        {h.winner_name ? ` · Winner: ${h.winner_name}` : ''}
                      </span>
                    </span>
                    {h.my_rank && <span className="text-[12.5px] font-extrabold bg-[#FFF3EC] text-[#C24E0A] px-2.5 py-1 rounded-full">#{h.my_rank} · {h.my_score}</span>}
                    <ChevronRight className="w-4.5 h-4.5 text-[#829AB1]" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* How it works / SEO content */}
        <section className={card} aria-label="How group test works">
          <h2 className="text-[19px] font-extrabold text-[#0B2A5B]">How Friends Group Test Works</h2>
          <ol className="mt-2 space-y-1.5 text-[14.5px] text-[#334E68] list-decimal pl-5">
            <li>Create a room and choose any mock test or PYQ paper — RRB ALP, NTPC, Group D, Technician and more.</li>
            <li>Share the invite link or room code on WhatsApp or Telegram. Friends join with just their name; no login is required.</li>
            <li>Play <strong>Live Together</strong> with a same-time countdown start, or <strong>Anytime</strong> with a deadline of 6 to 72 hours.</li>
            <li>After submitting, everyone in the group can see the leaderboard, All India rank, marks and rank gap to the next friend, subject-wise and question-wise comparison.</li>
            <li>Chat, react, and hit Rematch. Wins, win streaks and trophies build your group&rsquo;s all-time leaderboard.</li>
          </ol>
          <p className="text-[13.5px] text-[#627D98] mt-3">
            Room details are private — only group members can see scores and comparisons.
            Looking for solo practice? Try <button type="button" className="font-extrabold text-[#C24E0A]" onClick={() => onNavigateTab?.('mock-tests')}>Mock Tests</button> or
            the daily <button type="button" className="font-extrabold text-[#C24E0A]" onClick={() => onNavigateTab?.('live-tests')}>All-India Live Test</button>.
          </p>
        </section>
      </div>
    </div>
  );
}
