import { useEffect, useRef, useState } from 'react';
import {
  getLiveRegistrations,
  isRegisteredForLive,
  registerForLive,
  unregisterForLive,
} from '../utils/liveTestSchedule';

/**
 * Live-test registration state for one slot.
 *
 * Logged-in students register on the server (public.live_registrations, own-row
 * RLS), so the registration follows them across devices. Guests keep the
 * localStorage registration on this device. A guest registration made before
 * logging in is pushed to the account once on login; a server registration
 * cancelled on another device clears the local mirror here.
 *
 * `source` is 'server' | 'local' | null so copy can stay honest about where
 * the registration is saved. `counts` is the real aggregate from
 * get_live_participant_counts (registrations / attempts / participants).
 */

const EVENT = 'railwayprep:live-registration';

function announce(liveTestId, registered, source) {
  try {
    window.dispatchEvent(new CustomEvent(EVENT, { detail: { liveTestId, registered, source } }));
  } catch {}
}

async function loadSupabase() {
  const { supabase } = await import('../lib/supabaseClient');
  return supabase;
}

export function useLiveRegistration(liveTestId, meta = {}, { enabled = true } = {}) {
  const [registered, setRegistered] = useState(() => isRegisteredForLive(liveTestId));
  const [source, setSource] = useState(() => (isRegisteredForLive(liveTestId) ? 'local' : null));
  const [counts, setCounts] = useState(null);
  const [busy, setBusy] = useState(false);
  const metaRef = useRef(meta);
  metaRef.current = meta;
  const stateRef = useRef({ registered, source });
  stateRef.current = { registered, source };

  const apply = (nextRegistered, nextSource, { broadcast = true } = {}) => {
    setRegistered(nextRegistered);
    setSource(nextSource);
    if (broadcast) announce(liveTestId, nextRegistered, nextSource);
  };

  const refreshCounts = async () => {
    if (!liveTestId) return;
    try {
      const supabase = await loadSupabase();
      const { data } = await supabase.rpc('get_live_participant_counts', {
        p_live_test_ids: [liveTestId],
      });
      const row = Array.isArray(data) ? data[0] : null;
      if (row) {
        setCounts({
          registrations: Number(row.registrations || 0),
          attempts: Number(row.attempts || 0),
          participants: Number(row.participants || 0),
        });
      }
    } catch {}
  };

  // Real participant counts (aggregate only, works for guests too).
  useEffect(() => {
    if (!enabled) return;
    setCounts(null);
    refreshCounts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveTestId, enabled]);

  // Keep every card for the same slot in sync within the page.
  useEffect(() => {
    const onEvent = (e) => {
      if (e.detail?.liveTestId !== liveTestId) return;
      setRegistered(Boolean(e.detail.registered));
      setSource(e.detail.source || null);
    };
    window.addEventListener(EVENT, onEvent);
    return () => window.removeEventListener(EVENT, onEvent);
  }, [liveTestId]);

  // Server sync: on mount and whenever auth state changes.
  useEffect(() => {
    setRegistered(isRegisteredForLive(liveTestId));
    setSource(isRegisteredForLive(liveTestId) ? 'local' : null);
    if (!liveTestId || !enabled) return undefined;
    let cancelled = false;
    let unsubscribe = null;

    const sync = async (supabase, session) => {
      const userId = session?.user?.id;
      if (!userId || cancelled) return;
      try {
        const { data, error } = await supabase
          .from('live_registrations')
          .select('live_test_id')
          .eq('user_id', userId)
          .eq('live_test_id', liveTestId)
          .maybeSingle();
        if (cancelled || error) return;
        if (data) {
          registerForLive(liveTestId, { ...metaRef.current, serverSynced: true });
          apply(true, 'server');
          return;
        }
        const local = getLiveRegistrations()[liveTestId];
        if (local && !local.serverSynced) {
          // Registered as a guest on this device, then logged in: save it to
          // the account so it is available on every device.
          const { error: insertError } = await supabase
            .from('live_registrations')
            .insert({ user_id: userId, live_test_id: liveTestId });
          if (cancelled) return;
          if (!insertError || insertError.code === '23505') {
            registerForLive(liveTestId, { ...metaRef.current, serverSynced: true });
            apply(true, 'server');
            refreshCounts();
          }
        } else if (local?.serverSynced) {
          // Was saved to the account but is gone now: cancelled on another
          // device, so clear the local mirror too.
          unregisterForLive(liveTestId);
          apply(false, null);
        }
      } catch {}
    };

    (async () => {
      try {
        const supabase = await loadSupabase();
        const { data } = await supabase.auth.getSession();
        if (cancelled) return;
        await sync(supabase, data?.session);
        const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
          sync(supabase, session);
        });
        unsubscribe = () => sub?.subscription?.unsubscribe();
      } catch {}
    })();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveTestId, enabled]);

  const toggle = async () => {
    if (!liveTestId || busy) return;
    setBusy(true);
    try {
      const supabase = await loadSupabase().catch(() => null);
      const session = supabase
        ? (await supabase.auth.getSession().catch(() => null))?.data?.session
        : null;
      const userId = session?.user?.id || null;

      if (stateRef.current.registered) {
        unregisterForLive(liveTestId);
        apply(false, null);
        if (userId) {
          const { error } = await supabase
            .from('live_registrations')
            .delete()
            .eq('user_id', userId)
            .eq('live_test_id', liveTestId);
          if (error) {
            // Server still holds it: restore the honest registered state.
            registerForLive(liveTestId, { ...metaRef.current, serverSynced: true });
            apply(true, 'server');
          } else {
            refreshCounts();
          }
        }
        return;
      }

      registerForLive(liveTestId, { ...metaRef.current });
      apply(true, 'local');
      if (userId) {
        const { error } = await supabase
          .from('live_registrations')
          .insert({ user_id: userId, live_test_id: liveTestId });
        if (!error || error.code === '23505') {
          registerForLive(liveTestId, { ...metaRef.current, serverSynced: true });
          apply(true, 'server');
          refreshCounts();
        }
        // On error the local registration stays, and the copy says so.
      }
    } finally {
      setBusy(false);
    }
  };

  return { registered, source, counts, busy, toggle };
}
