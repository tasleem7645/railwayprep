import React, { useEffect, useState } from 'react';
import { Bell, X } from 'lucide-react';

async function getSupabaseClient() {
  const { supabase } = await import('../lib/supabaseClient');
  return supabase;
}

export default function NotificationBell({ user = null, profile = null }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [personal, setPersonal] = useState([]);
  const [reads, setReads] = useState(new Set());
  const [coupon, setCoupon] = useState('');
  const [support, setSupport] = useState({ subject: '', message: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!user) return undefined;
    let alive = true;
    let timerId = null;
    const prefs = profile?.exam_preferences || [];
    (async () => {
      try {
        const supabase = await getSupabaseClient();
        if (!alive) return;
        supabase.from('admin_notifications').select('*').eq('active', true)
          .order('created_at', { ascending: false }).limit(50)
          .then(({ data }) => {
            if (!alive) return;
            setItems((data || []).filter((n) => n.segment === 'all' || prefs.includes(n.segment)));
          });
        supabase.from('user_notifications').select('*').eq('user_id', user.id)
          .order('created_at', { ascending: false }).limit(30)
          .then(({ data }) => { if (alive) setPersonal(data || []); });
        supabase.from('notification_reads').select('notification_id').eq('user_id', user.id)
          .then(({ data }) => { if (alive) setReads(new Set((data || []).map((r) => r.notification_id))); });
        const beat = () => supabase.rpc('heartbeat', { p_page: window.location.pathname }).then(() => {}, () => {});
        beat();
        timerId = setInterval(beat, 60000);
        // Push registration refresh (no prompt here): Android FCM token +
        // browser subscription claim for this signed-in user.
        import('../utils/nativePush').then((m) => m.initNativePush(user.id)).catch(() => {});
        import('../utils/webPushHelper').then((m) => m.refreshPushSubscription(user.id)).catch(() => {});
        // Campaign click attribution from push links (?utm_campaign=<id>)
        try {
          const params = new URLSearchParams(window.location.search);
          const campaignId = params.get('utm_campaign');
          if (campaignId) supabase.rpc('log_campaign_click', { p_campaign_id: campaignId }).then(() => {}, () => {});
          // Offer push links carry ?coupon=CODE — prefill the redeem box
          // and open the bell so the student can apply it in one tap.
          const couponCode = params.get('coupon');
          if (couponCode) {
            setCoupon(couponCode.trim().toUpperCase().slice(0, 40));
            setOpen(true);
          }
        } catch {}
      } catch {}
    })();
    return () => {
      alive = false;
      if (timerId) clearInterval(timerId);
    };
  }, [user, profile]);

  if (!user) return null;
  const unread = items.filter((n) => !reads.has(n.id)).length + personal.filter((n) => !n.read_at).length;

  const markPersonalRead = async () => {
    const ids = personal.filter((n) => !n.read_at).map((n) => n.id);
    if (!ids.length) return;
    const supabase = await getSupabaseClient();
    await supabase.from('user_notifications').update({ read_at: new Date().toISOString() }).in('id', ids);
    setPersonal((prev) => prev.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() })));
  };
  const markAll = async () => {
    const rows = items.filter((n) => !reads.has(n.id)).map((n) => ({ user_id: user.id, notification_id: n.id }));
    if (rows.length) {
      const supabase = await getSupabaseClient();
      await supabase.from('notification_reads').upsert(rows);
    }
    setReads(new Set(items.map((n) => n.id)));
  };

  return (
    <div className="relative shrink-0">
      <button type="button" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        onClick={() => { setOpen(!open); if (!open) { markAll(); markPersonalRead(); } }}
        className="relative min-w-[40px] min-h-[44px] flex items-center justify-center rounded-lg text-[#102A43] hover:bg-[#EEF3F8] cursor-pointer">
        <Bell className="w-5 h-5" />
        {unread > 0 && <span className="absolute top-1 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C24E0A] text-white text-[10px] font-black flex items-center justify-center">{unread}</span>}
      </button>
      {open && (
        <div className="rp-notification-panel fixed inset-x-3 top-[calc(env(safe-area-inset-top,0px)+60px)] z-50 max-h-[calc(100dvh-76px)] overflow-auto rounded-2xl bg-white border border-[#DFE3E8] shadow-xl p-4 space-y-3 sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-[360px] sm:max-h-[75vh]">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-extrabold text-[#102A43]">Notifications</h2>
            <button type="button" aria-label="Close notifications" onClick={() => setOpen(false)}
              className="min-w-[36px] min-h-[36px] -mr-1 flex items-center justify-center rounded-lg text-[#5B6570] hover:bg-[#EEF3F8] hover:text-[#102A43] cursor-pointer touch-manipulation">
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
          {personal.map((n) => (
            <a key={n.id} href={n.link || '#'} onClick={(e) => { if (!n.link) e.preventDefault(); }}
              className={`block rounded-xl border p-3 ${n.kind === 'admin_pending' ? 'bg-[#FFF5F4] border-2 border-[#B42318]' : n.kind === 'group_attempt' ? 'bg-[#FFF7F0] border-[#F3C9A8]' : 'bg-[#F7FAFC] border-[#E4EAF1]'}`}>
              <p className="font-bold text-sm text-[#102A43]">{n.kind === 'admin_pending' ? '⚠ ' : ''}{n.title}</p>
              <p className="text-[13px] text-[#5B6570]">{n.body}</p>
              {n.kind === 'group_attempt' && <p className="text-[13px] font-extrabold text-[#C24E0A] mt-1">Attempt the same test →</p>}
              {n.kind === 'admin_pending' && <p className="text-[13px] font-extrabold text-[#B42318] mt-1">Open Admin Panel →</p>}
              <p className="text-[11px] text-[#7A8794]">{new Date(n.created_at).toLocaleString('en-IN')}</p>
            </a>))}
          {items.map((n) => (
            <a key={n.id} href={n.link || '#'} onClick={(e) => { if (!n.link) e.preventDefault(); }}
              className="block rounded-xl bg-[#F7FAFC] border border-[#E4EAF1] p-3">
              <p className="font-bold text-sm text-[#102A43]">{n.title}</p>
              <p className="text-[13px] text-[#5B6570]">{n.body}</p>
              <p className="text-[11px] text-[#7A8794]">{new Date(n.created_at).toLocaleString('en-IN')}</p>
            </a>))}
          {!items.length && !personal.length && <p className="text-sm text-[#5B6570]">No notifications yet.</p>}
          <div className="border-t border-[#E4EAF1] pt-3 space-y-2">
            <p className="font-bold text-sm text-[#102A43]">Have a coupon?</p>
            <div className="flex gap-2">
              <input className="flex-1 min-w-0 rounded-xl border border-[#DFE3E8] px-3 py-2 text-sm" placeholder="Coupon code" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} />
              <button className="rounded-full bg-[#C24E0A] px-4 text-sm font-extrabold text-white cursor-pointer" disabled={!coupon}
                onClick={async () => {
                  const supabase = await getSupabaseClient();
                  const { data, error } = await supabase.rpc('redeem_coupon', { p_code: coupon });
                  setMsg(error ? error.message : `Coupon applied: ${data.kind} ${data.value}. Refresh to see benefits.`);
                }}>Apply</button>
            </div>
          </div>
          <div className="border-t border-[#E4EAF1] pt-3 space-y-2">
            <p className="font-bold text-sm text-[#102A43]">Need help?</p>
            <p className="text-[13px] text-[#5B6570]">Payment, Pass, test or account issue — get instant answers or send a ticket. Replies come by email and in My Tickets.</p>
            <a href="/support" className="inline-block rounded-full bg-[#102A43] px-4 py-2 text-sm font-extrabold text-white">Open Help &amp; Support</a>
          </div>
          {msg && <p className="text-[13px] font-bold text-[#102A43]">{msg}</p>}
        </div>
      )}
    </div>
  );
}
