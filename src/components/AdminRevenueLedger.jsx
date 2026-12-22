import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronRight, Download, IndianRupee, Users, Wallet } from 'lucide-react';
import { formatIstDateTime } from '../utils/incomeLedgerExport';
import { paymentReference } from '../utils/paymentState';

// Revenue Ledger (2026-12-22 preview). Real payments only — approved rows
// are revenue; failed/abandoned checkouts are counted separately and never
// added. Fee/GST/settlement/refund columns arrive with the revenue-ledger
// migration + webhook update; until a value is recorded it shows "—",
// never an estimate. Net = Paid − Fee − GST − Refund (only when recorded).

const SETTLED = ['approved', 'verified'];
const inr = (v) => `₹${Number(v || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const inrOrDash = (v) => (v == null || v === '' ? '—' : inr(v));

function istParts(iso) {
  const d = new Date(iso || 0);
  if (Number.isNaN(d.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(d);
  const get = (t) => parts.find((x) => x.type === t)?.value || '';
  return { y: Number(get('year')), m: Number(get('month')), day: `${get('year')}-${get('month')}-${get('day')}` };
}

function periodOf(iso, nowParts) {
  const p = istParts(iso);
  if (!p || !nowParts) return {};
  const fyStart = (x) => (x.m >= 4 ? x.y : x.y - 1);
  return {
    today: p.day === nowParts.day,
    month: p.y === nowParts.y && p.m === nowParts.m,
    year: p.y === nowParts.y,
    fy: fyStart(p) === fyStart(nowParts),
    dayKey: p.day,
  };
}

function netOf(p) {
  if (p.razorpay_fee_inr == null && p.razorpay_tax_inr == null && p.refund_amount_inr == null) return null;
  return Number(p.amount || 0) - Number(p.razorpay_fee_inr || 0)
    - Number(p.razorpay_tax_inr || 0) - Number(p.refund_amount_inr || 0);
}

const PERIODS = [
  ['today', 'Today (IST)'],
  ['month', 'This Month'],
  ['year', 'This Year'],
  ['fy', 'FY (Apr–Mar)'],
  ['all', 'All Time'],
];

export default function AdminRevenueLedger({ payments = [], profiles = [], cardCls, ghostCls, onOpen360, onOpenPayments }) {
  const [period, setPeriod] = useState('month');
  const [dayFilter, setDayFilter] = useState('');
  const nowParts = useMemo(() => istParts(new Date().toISOString()), []);
  const nameById = useMemo(
    () => new Map((profiles || []).map((u) => [String(u.id), u.full_name || ''])),
    [profiles],
  );

  const approved = useMemo(
    () => (payments || []).filter((p) => SETTLED.includes(String(p.status || '').toLowerCase())),
    [payments],
  );
  const notRevenue = useMemo(
    () => (payments || []).filter((p) => !SETTLED.includes(String(p.status || '').toLowerCase())),
    [payments],
  );

  const totals = useMemo(() => {
    const out = {};
    for (const [key] of PERIODS) {
      const rows = key === 'all' ? approved : approved.filter((p) => periodOf(p.verified_at || p.created_at, nowParts)[key]);
      const feeRows = rows.filter((p) => netOf(p) != null);
      out[key] = {
        count: rows.length,
        gross: rows.reduce((s, p) => s + Number(p.amount || 0), 0),
        wallet: rows.reduce((s, p) => s + Number(p.wallet_used_inr || 0), 0),
        feeTax: feeRows.length
          ? feeRows.reduce((s, p) => s + Number(p.razorpay_fee_inr || 0) + Number(p.razorpay_tax_inr || 0), 0)
          : null,
        net: feeRows.length ? feeRows.reduce((s, p) => s + netOf(p), 0) : null,
        feeKnown: feeRows.length,
      };
    }
    return out;
  }, [approved, nowParts]);

  const visible = useMemo(() => {
    let rows = period === 'all'
      ? approved
      : approved.filter((p) => periodOf(p.verified_at || p.created_at, nowParts)[period]);
    if (dayFilter) rows = rows.filter((p) => istParts(p.verified_at || p.created_at)?.day === dayFilter);
    return rows.slice().sort((a, b) => new Date(b.verified_at || b.created_at) - new Date(a.verified_at || a.created_at));
  }, [approved, period, dayFilter, nowParts]);

  const daily = useMemo(() => {
    const map = new Map();
    for (const p of approved) {
      const day = istParts(p.verified_at || p.created_at)?.day;
      if (!day) continue;
      const row = map.get(day) || { day, count: 0, gross: 0, net: null };
      row.count += 1;
      row.gross += Number(p.amount || 0);
      if (netOf(p) != null) row.net = Number(row.net || 0) + netOf(p);
      map.set(day, row);
    }
    return [...map.values()].sort((a, b) => b.day.localeCompare(a.day)).slice(0, 31);
  }, [approved]);

  const perUser = useMemo(() => {
    const map = new Map();
    for (const p of approved) {
      const key = String(p.user_id || p.user_email || '');
      const row = map.get(key) || {
        userId: p.user_id || '', email: p.user_email || '', count: 0, gross: 0, last: p.verified_at || p.created_at,
      };
      row.count += 1;
      row.gross += Number(p.amount || 0);
      if (new Date(p.verified_at || p.created_at) > new Date(row.last)) row.last = p.verified_at || p.created_at;
      map.set(key, row);
    }
    return [...map.values()].sort((a, b) => b.gross - a.gross);
  }, [approved]);

  const exportCsv = () => {
    const head = ['Date (IST)', 'Student', 'Email', 'Plan', 'List Price', 'Wallet Off', 'Coupon', 'Coupon Off',
      'Paid', 'Fee', 'GST', 'Refund', 'Net to Bank', 'Settlement Date', 'Payment ID'];
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = visible.map((p) => [
      formatIstDateTime(p.verified_at || p.created_at),
      nameById.get(String(p.user_id)) || '',
      p.user_email || '',
      p.plan_key || '',
      p.list_price_inr ?? '',
      Number(p.wallet_used_inr || 0),
      p.coupon_code || '',
      p.coupon_discount_inr ?? '',
      Number(p.amount || 0),
      p.razorpay_fee_inr ?? '',
      p.razorpay_tax_inr ?? '',
      p.refund_amount_inr ?? '',
      netOf(p) ?? '',
      formatIstDateTime(p.settled_at),
      paymentReference(p).value,
    ].map(esc).join(','));
    const blob = new Blob([`﻿${[head.map(esc).join(','), ...lines].join('\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `RailwayPrep-Revenue-Ledger-${period}${dayFilter ? `-${dayFilter}` : ''}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const t = totals[period] || {};

  return (
    <section className="space-y-4" aria-label="Revenue ledger">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-black text-[#111827] dark:text-[#F8FAFC] flex items-center gap-1.5">
            <IndianRupee className="w-4 h-4 text-[#EA580C]" />Revenue Ledger
          </h2>
          <p className="text-[11px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
            Approved Razorpay payments only. Wallet amount is discount, not cash. Fee / net shows “—” until
            Razorpay records it — no estimates.
            {payments.length >= 500 ? ' Showing latest 500 loaded payments.' : ''}
          </p>
        </div>
        <button type="button" className={ghostCls + ' !min-h-[34px] !py-1 !px-3 !text-xs'} onClick={exportCsv}>
          <Download className="inline w-3.5 h-3.5 mr-1" />Export CSV
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {PERIODS.map(([key, label]) => {
          const x = totals[key] || {};
          const active = period === key && !dayFilter;
          return (
            <button
              key={key}
              type="button"
              onClick={() => { setPeriod(key); setDayFilter(''); }}
              title={`View ${label} payments`}
              className={`${cardCls} text-left w-full min-w-0 cursor-pointer transition-all hover:border-[#EA580C] ${active ? '!border-[#EA580C] ring-1 ring-[#EA580C]' : ''}`}
            >
              <span className="flex items-center justify-between gap-1 text-[11px] font-black uppercase tracking-wider text-[#EA580C]">
                <span className="truncate">{label}</span>
                <ChevronRight className="w-4 h-4 shrink-0 opacity-70" aria-hidden="true" />
              </span>
              <span className="block mt-1 text-2xl font-black tabular-nums text-[#111827] dark:text-[#F8FAFC]">{inr(x.gross)}</span>
              <span className="block text-[11px] text-[#5B6570] dark:text-[#94A3B8] tabular-nums">
                {x.count || 0} payment{(x.count || 0) === 1 ? '' : 's'} · Net {inrOrDash(x.net)}
              </span>
            </button>
          );
        })}
      </div>

      <div className={cardCls + ' space-y-2'}>
        <p className="text-[12px] font-bold text-[#111827] dark:text-[#F8FAFC] tabular-nums">
          {dayFilter ? `Day: ${dayFilter}` : PERIODS.find(([k]) => k === period)?.[1]} — Paid {inr(t.gross)}
          {' · '}Wallet discount {inr(t.wallet)}
          {' · '}Fee + GST {inrOrDash(t.feeTax)}
          {' · '}Net to bank {inrOrDash(t.net)}
          {t.count && t.feeKnown < t.count ? ` (fee recorded for ${t.feeKnown}/${t.count})` : ''}
        </p>
        <button
          type="button"
          onClick={onOpenPayments}
          className="text-[11px] font-bold text-[#5B6570] dark:text-[#94A3B8] underline decoration-dotted underline-offset-2 cursor-pointer hover:text-[#EA580C]"
        >
          Failed / abandoned / pending checkouts: {notRevenue.length} (not revenue) — view in Payments →
        </button>
        {dayFilter && (
          <button type="button" onClick={() => setDayFilter('')} className="block text-[11px] font-bold text-[#EA580C] underline cursor-pointer">
            Clear day filter
          </button>
        )}
      </div>

      <div className={cardCls + ' space-y-3'}>
        <h3 className="font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-1.5">
          <Wallet className="w-4 h-4 text-[#EA580C]" />Payments
        </h3>
        {visible.length ? (
          <div className="overflow-x-auto -mx-1 px-1">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead>
                <tr className="text-[10px] uppercase tracking-wider text-[#5B6570] dark:text-[#94A3B8] border-b border-[#DFE3E8] dark:border-[#252B3B]">
                  <th className="py-2 pr-2">Date (IST)</th><th className="py-2 pr-2">Student</th>
                  <th className="py-2 pr-2">Plan</th><th className="py-2 pr-2 text-right">List</th>
                  <th className="py-2 pr-2 text-right">Wallet Off</th><th className="py-2 pr-2 text-right">Paid</th>
                  <th className="py-2 pr-2 text-right">Fee + GST</th><th className="py-2 pr-2 text-right">Refund</th>
                  <th className="py-2 pr-2 text-right">Net</th><th className="py-2">Payment ID</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((p) => (
                  <tr key={p.id} className="border-b border-[#EEF2F6] dark:border-[#1C2230] text-[#111827] dark:text-[#F8FAFC]">
                    <td className="py-2 pr-2 whitespace-nowrap">{formatIstDateTime(p.verified_at || p.created_at)}</td>
                    <td className="py-2 pr-2">
                      <button
                        type="button"
                        onClick={() => p.user_id && onOpen360?.(p.user_id, nameById.get(String(p.user_id)) || '')}
                        className="text-left font-bold cursor-pointer hover:text-[#EA580C]"
                        title="Open student 360 profile"
                      >
                        {nameById.get(String(p.user_id)) || p.user_email || 'Student'}
                        <span className="block font-normal text-[#5B6570] dark:text-[#94A3B8] break-all">{p.user_email}</span>
                      </button>
                    </td>
                    <td className="py-2 pr-2">{p.plan_key || 'pass_pro_annual'}{p.coupon_code ? ` · ${p.coupon_code}` : ''}</td>
                    <td className="py-2 pr-2 text-right tabular-nums">{inrOrDash(p.list_price_inr)}</td>
                    <td className="py-2 pr-2 text-right tabular-nums">{inr(p.wallet_used_inr)}</td>
                    <td className="py-2 pr-2 text-right font-black tabular-nums">{inr(p.amount)}</td>
                    <td className="py-2 pr-2 text-right tabular-nums">
                      {(p.razorpay_fee_inr == null && p.razorpay_tax_inr == null)
                        ? '—'
                        : inr(Number(p.razorpay_fee_inr || 0) + Number(p.razorpay_tax_inr || 0))}
                    </td>
                    <td className="py-2 pr-2 text-right tabular-nums">{inrOrDash(p.refund_amount_inr)}</td>
                    <td className="py-2 pr-2 text-right font-bold tabular-nums">{inrOrDash(netOf(p))}</td>
                    <td className="py-2 font-mono break-all">{paymentReference(p).value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">No approved payments in this period yet.</p>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-4 items-start">
        <div className={cardCls + ' space-y-2.5'}>
          <h3 className="font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-1.5">
            <CalendarDays className="w-4 h-4 text-[#EA580C]" />Daily Revenue (IST)
          </h3>
          {daily.length ? daily.map((d) => (
            <button
              key={d.day}
              type="button"
              onClick={() => { setPeriod('all'); setDayFilter(d.day); }}
              title={`View payments on ${d.day}`}
              className="block w-full text-left rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] p-2.5 text-xs cursor-pointer hover:border-[#EA580C] transition-all"
            >
              <span className="flex flex-wrap justify-between gap-2">
                <span className="font-extrabold text-[#111827] dark:text-[#F8FAFC] inline-flex items-center gap-1">
                  {d.day}<ChevronRight className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                </span>
                <span className="font-black tabular-nums text-[#111827] dark:text-[#F8FAFC]">{inr(d.gross)}</span>
              </span>
              <span className="block text-[#5B6570] dark:text-[#94A3B8] tabular-nums mt-0.5">
                {d.count} payment{d.count === 1 ? '' : 's'} · Net {inrOrDash(d.net)}
              </span>
            </button>
          )) : <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">No revenue days yet.</p>}
        </div>

        <div className={cardCls + ' space-y-2.5'}>
          <h3 className="font-extrabold text-[#111827] dark:text-[#F8FAFC] flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#EA580C]" />Per-Student Total
          </h3>
          {perUser.length ? perUser.map((u) => (
            <button
              key={u.userId || u.email}
              type="button"
              onClick={() => u.userId && onOpen360?.(u.userId, nameById.get(String(u.userId)) || '')}
              title="Open student 360 profile"
              className="block w-full text-left rounded-xl border border-[#DFE3E8] dark:border-[#252B3B] p-2.5 text-xs cursor-pointer hover:border-[#EA580C] transition-all"
            >
              <span className="flex flex-wrap justify-between gap-2">
                <span className="font-extrabold text-[#111827] dark:text-[#F8FAFC] inline-flex items-center gap-1 min-w-0">
                  <span className="truncate">{nameById.get(String(u.userId)) || u.email || 'Student'}</span>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0 text-[#EA580C]" aria-hidden="true" />
                </span>
                <span className="font-black tabular-nums text-[#111827] dark:text-[#F8FAFC]">{inr(u.gross)}</span>
              </span>
              <span className="block text-[#5B6570] dark:text-[#94A3B8] tabular-nums mt-0.5 break-all">
                {u.email} · {u.count} payment{u.count === 1 ? '' : 's'} · Last {formatIstDateTime(u.last)}
              </span>
            </button>
          )) : <p className="text-xs text-[#5B6570] dark:text-[#94A3B8]">No paying students yet.</p>}
        </div>
      </div>
    </section>
  );
}
