import React, { useCallback, useEffect, useState } from 'react';
import { Bell, MonitorSmartphone, Send, Smartphone } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

const inputCls = 'w-full rounded-xl border border-[#DFE3E8] dark:border-[#2A3347] bg-white dark:bg-[#0B0E14] px-3.5 py-2.5 text-sm text-[#1C2733] dark:text-[#F8FAFC] outline-none focus:border-[#EA580C]';
const btnCls = 'min-h-[42px] rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] px-4 py-2 text-sm font-extrabold text-white cursor-pointer disabled:opacity-50 transition-colors';
const ghostCls = 'min-h-[42px] rounded-xl bg-white dark:bg-[#1C2230] border border-[#DFE3E8] dark:border-[#2A3347] px-4 py-2 text-[13px] font-bold text-[#1C2733] dark:text-[#E2E8F0] hover:border-[#EA580C] cursor-pointer disabled:opacity-50 transition-colors';
const cardCls = 'rounded-2xl bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] p-4 shadow-sm';
const labelCls = 'text-[11px] font-black uppercase tracking-wider text-[#EA580C]';
const titleCls = 'font-extrabold text-[#1C2733] dark:text-[#F8FAFC]';
const subCls = 'text-sm text-[#5B6570] dark:text-[#94A3B8]';

const CATEGORIES = [
  ['exam_alert', 'Exam alert (vacancy / admit card / answer key)'],
  ['offer', 'Pass Pro offer (max 2 per week per student)'],
  ['daily_quiz', 'Daily Quiz'],
  ['live_test', 'Live test reminder'],
  ['result', 'Result / rank update'],
];
const SEGMENT_TYPES = [
  ['all', 'All students'],
  ['free', 'Free users (no Pass Pro)'],
  ['pro', 'Pass Pro users'],
  ['pro_expiring_7d', 'Pass Pro expiring in 7 days'],
  ['inactive_7d', 'Inactive 7+ days'],
  ['inactive_30d', 'Inactive 30+ days'],
  ['new_7d', 'New signups (7 days)'],
  ['exam', 'By exam preference'],
  ['zone', 'By RRB zone'],
];
const EXAM_SEGMENTS = ['rrb-alp', 'rrb-ntpc-grad', 'rrb-ntpc-ug', 'rrb-group-d', 'rrb-technician', 'rrb-je', 'ssc-gd', 'ssc-mts', 'ssc-cgl', 'ssc-chsl', 'up-police', 'ctet', 'banking', 'upsc'];

async function fnError(error) {
  try {
    const body = await error?.context?.json?.();
    return body?.error || error.message;
  } catch {
    return error?.message || 'Request failed';
  }
}

export default function AdminPushCampaign({ setMsg }) {
  const [form, setForm] = useState({
    title: '', body: '', link: '/daily-quiz', category: 'exam_alert',
    segmentType: 'all', exam: 'rrb-alp', zone: '',
    coupon: '', expires: '',
    channels: { bell: true, web: true, android: true },
  });
  const [busy, setBusy] = useState('');
  const [audience, setAudience] = useState(null);
  const [history, setHistory] = useState([]);
  const [lastOfferAt, setLastOfferAt] = useState(null);
  const f = (k, v) => setForm((s) => ({ ...s, [k]: v }));

  const loadHistory = useCallback(async () => {
    const { data } = await supabase.from('notification_campaigns')
      .select('*').order('created_at', { ascending: false }).limit(20);
    const rows = data || [];
    if (rows.length) {
      const { data: clicks } = await supabase.from('notification_deliveries')
        .select('campaign_id,clicked_at').in('campaign_id', rows.map((r) => r.id))
        .not('clicked_at', 'is', null).limit(5000);
      const byId = {};
      (clicks || []).forEach((c) => { byId[c.campaign_id] = (byId[c.campaign_id] || 0) + 1; });
      rows.forEach((r) => { r._clicks = byId[r.id] || 0; });
    }
    setHistory(rows);
    const lastOffer = rows.find((r) => r.category === 'offer' && r.status === 'sent');
    setLastOfferAt(lastOffer?.sent_at || null);
  }, []);

  useEffect(() => { loadHistory(); }, [loadHistory]);

  const payload = (mode) => ({
    mode,
    title: form.title.trim(),
    body: form.body.trim(),
    link: form.link.trim() || '/',
    category: form.category,
    segment: form.segmentType === 'exam'
      ? { type: 'exam', exam: form.exam }
      : form.segmentType === 'zone'
        ? { type: 'zone', zone: form.zone.trim().toUpperCase() }
        : { type: form.segmentType },
    channels: form.channels,
    coupon_code: form.coupon.trim().toUpperCase() || null,
    expires_at: form.expires ? new Date(form.expires).toISOString() : null,
  });

  const run = async (mode) => {
    if (!form.title.trim()) { setMsg('Error: Title is required.'); return; }
    if (mode === 'send' && !window.confirm(
      `Send this notification to the selected audience?\n\n${form.title}\n\nThis goes to real students on the selected channels.`
    )) return;
    setBusy(mode);
    setMsg('');
    try {
      const { data, error } = await supabase.functions.invoke('send-push-campaign', { body: payload(mode) });
      if (error) throw new Error(await fnError(error));
      if (!data?.ok) throw new Error(data?.error || 'Campaign failed');
      if (mode === 'dry_run') {
        setAudience(data.audience);
        setMsg('Audience counted. No notification was sent.');
      } else if (mode === 'test') {
        setAudience(data.audience);
        setMsg(`Test sent to your own devices — bell ${data.stats.bell_sent}, browser ${data.stats.web_sent}, Android ${data.stats.android_sent}.`);
        await loadHistory();
      } else {
        setAudience(data.audience);
        setMsg(`Campaign sent — bell ${data.stats.bell_sent}, browser ${data.stats.web_sent}, Android ${data.stats.android_sent}.`);
        await loadHistory();
      }
    } catch (e) {
      setMsg(`Error: ${e.message}`);
    } finally {
      setBusy('');
    }
  };

  const offerTooSoon = form.category === 'offer' && lastOfferAt
    && Date.now() - new Date(lastOfferAt).getTime() < 3 * 86400_000;

  return (
    <div className="space-y-4">
      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <div className={cardCls + ' space-y-3'}>
          <h2 className={titleCls}>Send Notification</h2>
          <p className={subCls}>
            One message to the in-app bell, browser push and Android app.
            Student preferences and the 2-offers-per-week cap are applied automatically.
          </p>
          <input className={inputCls} placeholder="Title (e.g. NTPC Admit Card Live)" maxLength={120}
            value={form.title} onChange={(e) => f('title', e.target.value)} />
          <textarea className={inputCls} rows={3} placeholder="Message" maxLength={500}
            value={form.body} onChange={(e) => f('body', e.target.value)} />
          <input className={inputCls} placeholder="Target link (e.g. /daily-quiz or /pricing)"
            value={form.link} onChange={(e) => f('link', e.target.value)} />
          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block">
              <span className={labelCls}>Category</span>
              <select className={inputCls + ' mt-1'} value={form.category} onChange={(e) => f('category', e.target.value)}>
                {CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
            <label className="block">
              <span className={labelCls}>Audience</span>
              <select className={inputCls + ' mt-1'} value={form.segmentType} onChange={(e) => f('segmentType', e.target.value)}>
                {SEGMENT_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
          </div>
          {form.segmentType === 'exam' && (
            <select className={inputCls} value={form.exam} onChange={(e) => f('exam', e.target.value)}>
              {EXAM_SEGMENTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          )}
          {form.segmentType === 'zone' && (
            <input className={inputCls} placeholder="RRB zone code (e.g. CHENNAI)" value={form.zone}
              onChange={(e) => f('zone', e.target.value.toUpperCase())} />
          )}
          <div className="grid sm:grid-cols-2 gap-3">
            <input className={inputCls} placeholder="Coupon code (optional)" value={form.coupon}
              onChange={(e) => f('coupon', e.target.value.toUpperCase())} />
            <input className={inputCls} type="datetime-local" aria-label="Offer expiry"
              value={form.expires} onChange={(e) => f('expires', e.target.value)} />
          </div>
          <fieldset>
            <legend className={labelCls}>Channels</legend>
            <div className="flex flex-wrap gap-2 mt-2">
              {[['bell', 'In-app bell', Bell], ['web', 'Browser push', MonitorSmartphone], ['android', 'Android app', Smartphone]].map(([key, label, Icon]) => (
                <button key={key} type="button" aria-pressed={form.channels[key]}
                  onClick={() => f('channels', { ...form.channels, [key]: !form.channels[key] })}
                  className={`min-h-[42px] rounded-xl border px-3.5 py-2 text-[13px] font-bold cursor-pointer flex items-center gap-1.5 ${form.channels[key]
                    ? 'bg-[#EA580C]/10 dark:bg-[#EA580C]/20 border-[#EA580C] text-[#EA580C] dark:text-[#FF8A3D]'
                    : 'bg-white dark:bg-[#1C2230] border-[#DFE3E8] dark:border-[#2A3347] text-[#5B6570] dark:text-[#94A3B8]'}`}>
                  <Icon className="w-4 h-4" aria-hidden="true" />{label}
                </button>
              ))}
            </div>
          </fieldset>
          {offerTooSoon && (
            <p className="rounded-xl bg-[#FEF3C7] dark:bg-[#2A2110] border border-[#FCD34D] dark:border-[#D97706]/40 p-3 text-[13px] font-bold text-[#92400E] dark:text-[#FBBF24]" role="alert">
              An offer campaign was sent less than 3 days ago. The per-student cap still applies — consider waiting.
            </p>
          )}
          {audience && (
            <p className="rounded-xl bg-[#EEF5FC] dark:bg-[#1B2230] p-3 text-[13px] font-bold text-[#102A43] dark:text-[#F8FAFC]" role="status">
              Audience: {audience.users} students · bell {audience.bell} · browser devices {audience.web_devices} ·
              Android devices {audience.android_devices}
              {audience.skipped_pref ? ` · ${audience.skipped_pref} opted out` : ''}
              {audience.skipped_cap ? ` · ${audience.skipped_cap} at offer cap` : ''}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={ghostCls} disabled={Boolean(busy)} onClick={() => run('dry_run')}>
              {busy === 'dry_run' ? 'Counting…' : 'Count Audience'}
            </button>
            <button type="button" className={ghostCls} disabled={Boolean(busy) || !form.title.trim()} onClick={() => run('test')}>
              {busy === 'test' ? 'Sending test…' : 'Send Test to My Devices'}
            </button>
            <button type="button" className={btnCls} disabled={Boolean(busy) || !form.title.trim()} onClick={() => run('send')}>
              <Send className="inline w-4 h-4 mr-1" aria-hidden="true" />
              {busy === 'send' ? 'Sending…' : 'Send to Students'}
            </button>
          </div>
        </div>

        <div className={cardCls}>
          <p className={labelCls}>Phone preview</p>
          <div className="rp-keep-dark mx-auto mt-3 w-full max-w-[320px] rounded-[28px] border border-[#DFE3E8] dark:border-[#2A3347] bg-[#0B0E14] p-3 shadow-sm">
            <div className="rounded-2xl bg-[#1C2230] p-3.5 text-left">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EA580C] text-[11px] font-black text-white">R</span>
                <span className="text-[11px] font-bold text-[#94A3B8]">RailwayPrep · now</span>
              </div>
              <p className="mt-2 text-sm font-extrabold text-white break-words">{form.title.trim() || 'Notification title'}</p>
              <p className="mt-0.5 text-[13px] text-[#CBD5E1] break-words">{form.body.trim() || 'Your message will appear here exactly as students see it.'}</p>
              {form.coupon.trim() && (
                <p className="mt-2 inline-block rounded-md bg-[#EA580C]/20 border border-[#EA580C]/50 px-2 py-0.5 text-[11px] font-black text-[#FB923C]">
                  {form.coupon.trim().toUpperCase()}
                </p>
              )}
            </div>
            <p className="mt-3 text-center text-[11px] text-[#64748B]">Tap opens {form.link.trim() || '/'}</p>
          </div>
          <p className={subCls + ' mt-3'}>
            Test send goes only to your own signed-in devices. Count Audience sends nothing.
          </p>
        </div>
      </div>

      <div className={cardCls}>
        <h3 className={titleCls}>Campaign History</h3>
        {!history.length && <p className={subCls + ' mt-2'}>No campaigns yet. Your test sends will appear here first.</p>}
        <div className="mt-3 space-y-3">
          {history.map((r) => (
            <div key={r.id} className="rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#0B0E14] p-3">
              <div className="flex flex-wrap justify-between gap-2">
                <p className="font-bold text-sm text-[#1C2733] dark:text-[#F8FAFC]">{r.title}</p>
                <span className="text-[11px] font-black uppercase text-[#EA580C]">{r.status} · {r.category}</span>
              </div>
              <p className={subCls}>{r.body}</p>
              <p className="text-[12px] text-[#64748B] dark:text-[#94A3B8] mt-1">
                {new Date(r.created_at).toLocaleString('en-IN')}
                {r.stats ? ` · bell ${r.stats.bell_sent ?? 0} · browser ${r.stats.web_sent ?? 0}/${(r.stats.web_sent ?? 0) + (r.stats.web_failed ?? 0)} · Android ${r.stats.android_sent ?? 0}/${(r.stats.android_sent ?? 0) + (r.stats.android_failed ?? 0)}` : ''}
                {` · clicks ${r._clicks || 0}`}
                {r.coupon_code ? ` · coupon ${r.coupon_code}` : ''}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
