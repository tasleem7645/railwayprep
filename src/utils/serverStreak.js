/**
 * Server-verified streak.
 *
 * The streak is computed on the server from recorded test_attempts only
 * (IST calendar days) via the get_my_streak() RPC. Client-side streak
 * data (localStorage) is shown to guests as a local preview and is never
 * trusted for rewards — milestone points are granted only by the
 * claim_streak_reward() RPC after it re-checks the server streak.
 */

export async function fetchServerStreak() {
  try {
    const { supabase } = await import('../lib/supabaseClient');
    const { data, error } = await supabase.rpc('get_my_streak');
    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
}

export async function claimStreakReward(milestoneDays) {
  const { supabase } = await import('../lib/supabaseClient');
  const { data, error } = await supabase.rpc('claim_streak_reward', {
    p_milestone: milestoneDays,
  });
  if (error) throw error;
  return data;
}

/**
 * Merge the local streak object with the server streak. When the server
 * value exists it wins for current/best/today; local session counts and
 * badges stay as supporting detail.
 */
export function mergeServerStreak(local, server) {
  if (!server) return { ...local, serverStreak: null, isServerVerified: false };
  return {
    ...local,
    currentStreak: server.current_streak ?? 0,
    activeStreak: server.current_streak ?? 0,
    bestStreak: Math.max(local?.bestStreak || 0, server.longest_streak || 0),
    practicedToday: Boolean(server.today_done),
    serverStreak: server,
    isServerVerified: true,
  };
}
