import React, { useCallback, useEffect, useState } from 'react';
import {
  ChevronRight, Crown, Gift, Megaphone, RefreshCw, ShoppingCart, TrendingUp, Users, Wallet,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

// Admin Add-ons Batch 2 — Growth Funnel (signup sources, referral funnel,
// checkout funnel, coupon/campaign performance, clean revenue).
// Real data only: tracking started 2026-12-18, so early buckets are honest
// ("Unknown (before tracking)") until data accumulates after live.

const RANGES = [
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' },
  { days: 0, label: 'All time' },
];

const inr = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;
const pct = (a, b) => (b > 0 ? `${Math.round((Number(a || 0) / b) * 100)}%` : '—');

function FunnelBars({ stages, emptyNote }) {
  const max = Math.max(...stages.map((s) => Number(s.value || 0)), 1);
  const any = stages.some((s) => Number(s.value || 0) > 0);
  return (
    <div className="space-y-2.5">
      {stages.map((s, i) => {
        const val = Number(s.value || 0);
        const prev = i > 0 ? Number(stages[i - 1].value || 0) : 0;
        const drop = i > 0 && prev > 0 ? Math.max(0, Math.round((1 - val / prev) * 100)) : null;
        const StageTag = s.onClick ? 'button' : 'div';
        return (
          <StageTag
            key={s.label}
            type={s.onClick ? 'button' : undefined}
            onClick={s.onClick}
            title={s.onClick ? `View ${s.label}` : undefined}
            className={s.onClick
              ? 'block w-full text-left rounded-xl px-2 py-1.5 -mx-2 cursor-pointer hover:bg-[#F5F0FF] dark:hover:bg-[#1E1830] active:scale-[0.995] transition-all'
              : 'block w-full px-2 py-1.5 -mx-2'}
          >
            <div className="flex flex-wrap justify-between gap-x-2 text-xs font-bold text-[#1C2733] dark:text-[#F8FAFC] mb-1">
              <span className="inline-flex items-center gap-1">{s.label}{s.onClick ? <ChevronRight className="w-3.5 h-3.5 text-[#7C3AED] dark:text-violet-300" aria-hidden="true" /> : null}</span>
              <span className="tabular-nums">
                {val}
                {i > 0 && prev > 0 ? <span className="text-[#5B6570] dark:text-[#94A3B8]"> · {pct(val, prev)} of previous{drop > 0 ? ` · ${drop}% drop-off` : ''}</span> : null}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[#EEF2F6] dark:bg-[#1C2230]">
              <div
                className="h-2.5 rounded-full transition-all"
                style={{ width: `${val > 0 ? Math.max(4, Math.round((val / max) * 100)) : 0}%`, background: s.color }}
              />
            </div>
            {s.note ? <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">{s.note}</p> : null}
          </StageTag>
        );
      })}
      {!any && emptyNote ? <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">{emptyNote}</p> : null}
    </div>
  );
}

function Section({ icon: Icon, title, sub, cardCls, children }) {
  return (
    <div className={cardCls + ' space-y-3'}>
      <div>
        <h3 className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC] flex items-center gap-1.5">
          <Icon className="w-4 h-4 text-[#7C3AED] dark:text-violet-300" />{title}
        </h3>
        {sub ? <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">{sub}</p> : null}
      </div>
      {children}
    </div>
  );
}

export default function AdminBatch2Growth({ setMsg, onOpen360, onOpenDrilldown, cardCls, ghostCls }) {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (d) => {
    setLoading(true);
    try {
      const { data: res, error } = await supabase.rpc('admin_growth_batch2', { p_days: d });
      if (error) throw error;
      setData(res);
    } catch (e) {
      setMsg?.(`Growth Notice: ${e.message}`);
    } finally {
      setLoading(false);
    }
  }, [setMsg]);

  useEffect(() => { load(days); }, [days, load]);

  const sources = Array.isArray(data?.sources) ? data.sources : [];
  const ref = data?.referral_funnel || {};
  const inviters = Array.isArray(data?.inviters) ? data.inviters : [];
  const co = data?.checkout_funnel || {};
  const coupons = Array.isArray(data?.coupons) ? data.coupons : [];
  const campaigns = Array.isArray(data?.campaigns) ? data.campaigns : [];
  const rev = data?.revenue || {};
  const aov = rev.range_orders > 0 ? Math.round(Number(rev.range_revenue || 0) / rev.range_orders) : 0;
  const expectedRenewal = Number(rev.expiring_next_30d || 0) * 49;
  const drill = (metric, { filter = '', title = '', drillDays } = {}) =>
    onOpenDrilldown?.({ metric, filter, title, days: drillDays ?? days, backLabel: 'Back to Growth Funnel' });

  return (
    <section className="space-y-4" aria-label="Growth funnel batch 2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-black text-[#1C2733] dark:text-[#F8FAFC] flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-[#7C3AED] dark:text-violet-300" />
          Growth Funnel — Sources, Referral, Checkout, Revenue
        </h2>
        <div className="flex flex-wrap items-center gap-1.5">
          {RANGES.map((r) => (
            <button
              key={r.days}
              type="button"
              onClick={() => setDays(r.days)}
              className={`rounded-full px-3 py-1.5 text-xs font-extrabold cursor-pointer border transition-colors ${
                days === r.days
                  ? 'bg-[#7C3AED] text-white rp-keep-white border-[#7C3AED]'
                  : 'bg-white dark:bg-[#1C2230] text-[#1C2733] dark:text-[#E2E8F0] border-[#DFE3E8] dark:border-[#2A3347]'
              }`}
            >
              {r.label}
            </button>
          ))}
          <button type="button" className={ghostCls + ' !min-h-[32px] !py-1 !px-3 !text-xs'} onClick={() => load(days)} disabled={loading}>
            <RefreshCw className={`inline w-3.5 h-3.5 mr-1 ${loading ? 'animate-spin' : ''}`} />Refresh
          </button>
        </div>
      </div>
      <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8]">
        Source, referral-click and checkout-start tracking started on 18 Dec 2026. Older students honestly show as
        “Unknown (before tracking)” — these numbers will fill up as new students arrive. No estimated or sample numbers are shown.
      </p>

      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <Section icon={Users} title="Signup Sources" sub="Where new students come from, and how many take a test / become PRO" cardCls={cardCls}>
          {sources.length ? (
            <div className="space-y-2">
              {sources.map((s) => (
                <button
                  key={s.source}
                  type="button"
                  onClick={() => drill('growth_source', { filter: s.source, title: `Signups: ${s.source}` })}
                  title={`View students from ${s.source}`}
                  className="block w-full text-left rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] p-2.5 text-xs cursor-pointer hover:border-[#7C3AED] hover:bg-[#F5F0FF] dark:hover:bg-[#1E1830] active:scale-[0.995] transition-all"
                >
                  <span className="flex flex-wrap justify-between gap-2">
                    <span className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC] inline-flex items-center gap-1">{s.source}<ChevronRight className="w-3.5 h-3.5 text-[#7C3AED] dark:text-violet-300" aria-hidden="true" /></span>
                    <span className="font-black tabular-nums text-[#7C3AED] dark:text-violet-300">{s.signups} signups</span>
                  </span>
                  <span className="block text-[#5B6570] dark:text-[#94A3B8] mt-0.5 tabular-nums">
                    Took a test: {s.took_test} ({pct(s.took_test, s.signups)}) · PRO: {s.pro} ({pct(s.pro, s.signups)})
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">No signups in this period yet.</p>
          )}
        </Section>

        <Section icon={Crown} title="Referral Funnel" sub="Link clicks → signup → first test → PRO (clicks counted once per visitor per day)" cardCls={cardCls}>
          <FunnelBars
            emptyNote="No referral activity yet — clicks will appear here once students share their invite links."
            stages={[
              { label: 'Referral link clicks', value: ref.clicks || 0, color: '#1D6FB8', note: ref.unique_clickers ? `${ref.unique_clickers} unique visitors` : '', onClick: () => drill('growth_ref_clicks', { title: 'Referral Link Clicks' }) },
              { label: 'Signed up via invite', value: ref.signups || 0, color: '#16A34A', onClick: () => drill('growth_ref_signups', { title: 'Signed Up Via Invite' }) },
              { label: 'Took first test', value: ref.took_test || 0, color: '#D97706', onClick: () => drill('growth_ref_test', { title: 'Invited Students Who Took First Test' }) },
              { label: 'Became PRO', value: ref.pro || 0, color: '#7C3AED', onClick: () => drill('growth_ref_pro', { title: 'Invited Students Who Became PRO' }) },
            ]}
          />
          {inviters.length ? (
            <div className="space-y-2 pt-1">
              <p className="text-[11px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">Top inviters in this period</p>
              {inviters.map((u) => (
                <button
                  key={u.user_id}
                  type="button"
                  onClick={() => onOpen360?.(u.user_id, 'Back to Growth Funnel', u.full_name || '')}
                  title="Open 360 profile"
                  className="w-full text-left rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] p-2.5 text-xs flex flex-wrap justify-between gap-2 cursor-pointer hover:border-[#7C3AED] hover:bg-[#F5F0FF] dark:hover:bg-[#1E1830] active:scale-[0.995] transition-all"
                >
                  <span className="min-w-0">
                    <span className="block font-bold text-[#1C2733] dark:text-[#F8FAFC] truncate">{u.full_name || 'Student'} <span className="text-[#5B6570] dark:text-[#94A3B8]">· {u.referral_code || ''}</span></span>
                    <span className="block text-[#5B6570] dark:text-[#94A3B8] tabular-nums">Clicks {u.clicks} · Signups {u.signups} · PRO {u.pro} · Total invites {u.total_invites}</span>
                  </span>
                  <span className="rounded-lg border border-[#DFE3E8] dark:border-[#2A3347] px-2.5 py-1 font-bold self-start inline-flex items-center gap-1">
                    360 Profile<ChevronRight className="w-3.5 h-3.5 text-[#7C3AED] dark:text-violet-300" aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          ) : null}
        </Section>

        <Section icon={ShoppingCart} title="Checkout Funnel" sub="Pricing page → Pay button → order → payment result (logged-in students)" cardCls={cardCls}>
          <FunnelBars
            emptyNote="No checkout activity in this period yet."
            stages={[
              { label: 'Saw pricing / Pass Pro page', value: co.pricing_viewers || 0, color: '#1D6FB8', note: co.pricing_views ? `${co.pricing_views} total views` : 'Views counted from 18 Dec 2026', onClick: () => drill('growth_co_pricing', { title: 'Saw Pricing / Pass Pro Page' }) },
              { label: 'Tapped Pay (checkout started)', value: co.checkout_starts || 0, color: '#D97706', note: 'Counted from 18 Dec 2026', onClick: () => drill('growth_co_pay', { title: 'Tapped Pay (Checkout Started)' }) },
              { label: 'Order created', value: co.orders_created || 0, color: '#EA580C', note: co.orders_total ? `${co.orders_total} orders in total` : '', onClick: () => drill('growth_co_orders', { title: 'Orders Created' }) },
              { label: 'Payment successful', value: co.success_users || 0, color: '#16A34A', note: co.success_orders ? `${co.success_orders} successful orders` : '', onClick: () => drill('growth_co_success', { title: 'Successful Payments' }) },
            ]}
          />
          <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] tabular-nums flex flex-wrap gap-x-3 gap-y-1">
            <button type="button" onClick={() => drill('growth_co_abandoned', { title: 'Abandoned / Failed Orders' })}
              className="font-bold underline decoration-dotted underline-offset-2 cursor-pointer hover:text-[#7C3AED] dark:hover:text-violet-300">
              Abandoned / failed orders: {co.abandoned_orders || 0} →
            </button>
            <button type="button" onClick={() => drill('growth_co_pending', { title: 'Pending Orders' })}
              className="font-bold underline decoration-dotted underline-offset-2 cursor-pointer hover:text-[#7C3AED] dark:hover:text-violet-300">
              Pending orders: {co.pending_orders || 0} →
            </button>
          </p>
        </Section>

        <Section icon={Wallet} title="Revenue" sub="Approved payments only · today/month in IST" cardCls={cardCls}>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              ['Today (IST)', inr(rev.today_ist), 'growth_rev_today', 0],
              ['Last 7 days', inr(rev.last_7d), 'growth_rev_7d', 0],
              ['Last 30 days', inr(rev.last_30d), 'growth_rev_30d', 0],
              ['This month (IST)', inr(rev.this_month_ist), 'growth_rev_month', 0],
              [`Selected period (${rev.range_orders || 0} orders)`, inr(rev.range_revenue), 'growth_rev_range', days],
              ['Average order value', aov ? inr(aov) : '—', 'growth_rev_aov', days],
            ].map(([label, value, metric, drillDays]) => (
              <button
                key={label}
                type="button"
                onClick={() => drill(metric, { title: `Revenue — ${label}`, drillDays })}
                title={`View payments: ${label}`}
                className="text-left rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] p-2.5 cursor-pointer hover:border-[#7C3AED] hover:bg-[#F5F0FF] dark:hover:bg-[#1E1830] active:scale-[0.99] transition-all min-w-0"
              >
                <span className="flex items-center justify-between gap-1 text-[10px] font-black uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8]">
                  <span className="truncate">{label}</span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#7C3AED] dark:text-violet-300" aria-hidden="true" />
                </span>
                <span className="block mt-0.5 text-lg font-black tabular-nums text-[#1C2733] dark:text-[#F8FAFC]">{value}</span>
              </button>
            ))}
          </div>
          <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] tabular-nums flex flex-wrap gap-x-3 gap-y-1">
            <button type="button" onClick={() => drill('growth_co_abandoned', { title: 'Abandoned / Failed Orders' })}
              className="font-bold underline decoration-dotted underline-offset-2 cursor-pointer hover:text-[#7C3AED] dark:hover:text-violet-300">
              Failed / abandoned in period: {rev.range_failed_abandoned || 0} →
            </button>
            <button type="button" onClick={() => drill('growth_rev_refunds', { title: 'Refunded Orders' })}
              className="font-bold underline decoration-dotted underline-offset-2 cursor-pointer hover:text-[#7C3AED] dark:hover:text-violet-300">
              Refunds: {rev.refunded_orders || 0}{rev.refunded_orders ? ` (${inr(rev.refunded_amount)})` : ''} →
            </button>
          </p>
          <button
            type="button"
            onClick={() => drill('growth_expiring', { title: 'PRO Passes Expiring In Next 30 Days', drillDays: 0 })}
            title="View expiring PRO students"
            className="block w-full text-left text-[11px] text-[#5B6570] dark:text-[#94A3B8] rounded-lg px-1.5 py-1 -mx-1.5 cursor-pointer hover:bg-[#F5F0FF] dark:hover:bg-[#1E1830] transition-colors"
          >
            <b>{rev.expiring_next_30d || 0}</b> PRO pass{Number(rev.expiring_next_30d || 0) === 1 ? '' : 'es'} expiring in the next 30 days.
            If all renew at ₹49, expected renewal is about <b>{inr(expectedRenewal)}</b> — this is an estimate, not a promise.
            <span className="font-bold text-[#7C3AED] dark:text-violet-300"> View students →</span>
          </button>
        </Section>

        <Section icon={Gift} title="Coupon Performance" sub="Uses, PRO conversions and revenue attributed after redemption" cardCls={cardCls}>
          {coupons.length ? (
            <div className="space-y-2">
              {coupons.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => drill('growth_coupon', { filter: c.code, title: `Coupon ${c.code} — Redeemers` })}
                  title={`View who used ${c.code}`}
                  className="block w-full text-left rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] p-2.5 text-xs cursor-pointer hover:border-[#7C3AED] hover:bg-[#F5F0FF] dark:hover:bg-[#1E1830] active:scale-[0.995] transition-all"
                >
                  <span className="flex flex-wrap justify-between gap-2">
                    <span className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC]">{c.code}
                      <span className={`ml-1.5 rounded-full px-2 py-0.5 text-[10px] font-black ${c.active ? 'bg-[#DCFCE7] text-[#166534] dark:bg-[#14532D] dark:text-[#BBF7D0]' : 'bg-[#FEE2E2] text-[#991B1B] dark:bg-[#7F1D1D] dark:text-[#FECACA]'}`}>
                        {c.active ? 'Active' : 'Inactive'}
                      </span>
                    </span>
                    <span className="tabular-nums font-bold inline-flex items-center gap-1">{c.kind} · {c.value}<ChevronRight className="w-3.5 h-3.5 text-[#7C3AED] dark:text-violet-300" aria-hidden="true" /></span>
                  </span>
                  <span className="block text-[#5B6570] dark:text-[#94A3B8] mt-0.5 tabular-nums">
                    Used in period: {c.redeemed_in_range} · Total used: {c.used_count || 0}{c.max_uses ? ` / ${c.max_uses}` : ''}
                    {' · '}Redeemers now PRO: {c.redeemers_pro} · Attributed revenue: {inr(c.attributed_revenue)}
                    {c.expires_at ? ` · Expires ${new Date(c.expires_at).toLocaleDateString('en-IN')}` : ''}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <button type="button" onClick={() => drill('growth_coupons', { title: 'All Coupons', drillDays: 0 })}
              className="block w-full text-left text-xs text-[#5B6570] dark:text-[#94A3B8] rounded-lg px-1.5 py-1 -mx-1.5 cursor-pointer hover:bg-[#F5F0FF] dark:hover:bg-[#1E1830] transition-colors">
              No coupons created yet — create one from Coupons &amp; Checkout Offers and its performance will show here.
              <span className="font-bold text-[#7C3AED] dark:text-violet-300"> View all coupons →</span>
            </button>
          )}
        </Section>

        <Section icon={Megaphone} title="Offer / Notification Campaigns" sub="Sent → clicked → paid within 7 days" cardCls={cardCls}>
          {campaigns.length ? (
            <div className="space-y-2">
              {campaigns.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => drill('growth_campaign', { filter: String(c.id), title: `Campaign: ${c.title || 'Campaign'}`, drillDays: 0 })}
                  title="View campaign deliveries"
                  className="block w-full text-left rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] p-2.5 text-xs cursor-pointer hover:border-[#7C3AED] hover:bg-[#F5F0FF] dark:hover:bg-[#1E1830] active:scale-[0.995] transition-all"
                >
                  <span className="flex flex-wrap justify-between gap-2">
                    <span className="font-extrabold text-[#1C2733] dark:text-[#F8FAFC] truncate">{c.title || 'Campaign'}</span>
                    <span className="font-bold inline-flex items-center gap-1">{c.status || ''}{c.coupon_code ? ` · ${c.coupon_code}` : ''}<ChevronRight className="w-3.5 h-3.5 text-[#7C3AED] dark:text-violet-300" aria-hidden="true" /></span>
                  </span>
                  <span className="block text-[#5B6570] dark:text-[#94A3B8] mt-0.5 tabular-nums">
                    Delivered: {c.deliveries} · Clicked: {c.clicks} ({pct(c.clicks, c.deliveries)}) · Paid within 7 days: {c.paid_within_7d}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <button type="button" onClick={() => drill('growth_campaigns', { title: 'All Campaigns' })}
              className="block w-full text-left text-xs text-[#5B6570] dark:text-[#94A3B8] rounded-lg px-1.5 py-1 -mx-1.5 cursor-pointer hover:bg-[#F5F0FF] dark:hover:bg-[#1E1830] transition-colors">
              No campaigns sent yet — campaign results will appear here after the first offer/notification send.
              <span className="font-bold text-[#7C3AED] dark:text-violet-300"> View all campaigns →</span>
            </button>
          )}
        </Section>
      </div>
    </section>
  );
}
