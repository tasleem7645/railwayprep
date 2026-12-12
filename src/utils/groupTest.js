// Friends Group Test client helpers. Rooms are private: the server only
// returns room details to a verified member (auth uid or guest token).
const GUEST_KEY = 'railwayprep_group_guest_key';
const NAME_KEY = 'railwayprep_group_name';
const ROOM_KEY = 'railwayprep_group_room_v1';

export function getGroupGuestKey() {
  try {
    let k = localStorage.getItem(GUEST_KEY);
    if (!k) {
      k = `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(GUEST_KEY, k);
    }
    return k;
  } catch { return 'guest-device'; }
}
export function getSavedGroupName() {
  try { return localStorage.getItem(NAME_KEY) || ''; } catch { return ''; }
}
export function saveGroupName(name) {
  try { localStorage.setItem(NAME_KEY, name); } catch {}
}
export function saveGroupMembership(code, memberId, token) {
  try { localStorage.setItem(ROOM_KEY, JSON.stringify({ code, memberId, token })); } catch {}
}
export function loadGroupMembership() {
  try { return JSON.parse(localStorage.getItem(ROOM_KEY) || 'null'); } catch { return null; }
}

async function rpc(name, args) {
  const { supabase } = await import('../lib/supabaseClient');
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw new Error(error.message || 'Something went wrong. Please try again.');
  return data;
}

export const createGroupRoom = (a) => rpc('create_group_room', {
  p_name: a.name, p_guest_key: getGroupGuestKey(), p_test_id: a.test.id,
  p_test_title: a.test.title, p_test_exam: a.test.exam || 'RRB',
  p_total_questions: a.test.totalQuestions || a.test.questions?.length || 0,
  p_duration_minutes: a.test.durationMinutes || 60,
  p_max_marks: a.test.maxMarks || a.test.totalMarks || a.test.totalQuestions || 0,
  p_mode: a.mode, p_deadline_hours: a.deadlineHours || 24,
});
export const joinGroupRoom = (code, name) =>
  rpc('join_group_room', { p_code: code, p_name: name, p_guest_key: getGroupGuestKey() });
export const getGroupRoom = (code, memberId, token) =>
  rpc('get_group_room', { p_code: code, p_member_id: memberId, p_token: token });
export const setGroupReady = (memberId, token, ready) =>
  rpc('set_group_ready', { p_member_id: memberId, p_token: token, p_ready: ready });
export const startGroupRoom = (memberId, token) =>
  rpc('start_group_room', { p_member_id: memberId, p_token: token });
export const sendGroupMessage = (memberId, token, body) =>
  rpc('send_group_message', { p_member_id: memberId, p_token: token, p_body: body });
export const reactGroupMessage = (memberId, token, messageId, emoji) =>
  rpc('react_group_message', { p_member_id: memberId, p_token: token, p_message_id: messageId, p_emoji: emoji });
export const rematchGroupRoom = (memberId, token) =>
  rpc('rematch_group_room', { p_member_id: memberId, p_token: token });
export const myGroupHistory = () =>
  rpc('my_group_history', { p_guest_key: getGroupGuestKey() });

export async function submitGroupAttempt(groupRoom, stats) {
  return rpc('submit_group_attempt', {
    p_member_id: groupRoom.memberId, p_token: groupRoom.token,
    p_score: stats.score, p_accuracy: stats.accuracy,
    p_correct: stats.correct, p_wrong: stats.wrong, p_skipped: stats.skipped,
    p_time_taken: stats.timeTakenSeconds, p_answers: stats.answers || {},
    p_subject_stats: stats.subjectStats || {}, p_question_status: stats.questionStatus || [],
  });
}

// Winner streak + trophies from the group's room-winner history.
export function computeStreaks(roomWinners = []) {
  const streaks = {};
  let current = null; let run = 0;
  for (const w of roomWinners) {
    if (w.identity === current) run += 1; else { current = w.identity; run = 1; }
    streaks[w.identity] = run; // overwritten each room: ends as latest run if still winning
    if (w.identity !== roomWinners[roomWinners.length - 1]?.identity) {
      // not the most recent winner: streak is broken
      // (final pass below zeroes non-current winners)
    }
  }
  const last = roomWinners[roomWinners.length - 1]?.identity;
  Object.keys(streaks).forEach((k) => { if (k !== last) streaks[k] = 0; });
  return streaks;
}
export function trophiesFor(wins = 0, streak = 0) {
  const t = [];
  if (wins >= 1) t.push('First Win');
  if (wins >= 3) t.push('Hat-trick Hero');
  if (wins >= 5) t.push('Group Champion');
  if (wins >= 10) t.push('Legend');
  if (streak >= 3) t.push('On Fire Streak');
  return t;
}
export function groupInviteLink(code) {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://railwayprep.com';
  return `${origin}/group-test?room=${encodeURIComponent(code)}`;
}
export const getGroupAllIndia = (code, memberId, token) =>
  rpc('get_group_all_india', { p_code: code, p_member_id: memberId, p_token: token });
export const setGroupNotify = (memberId, token, enabled) =>
  rpc('set_group_notify', { p_member_id: memberId, p_token: token, p_enabled: enabled });
