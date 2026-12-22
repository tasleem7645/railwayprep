-- Revenue ledger backend (2026-12-22) — ADDITIVE + INERT.
-- New nullable columns on pass_pro_payments (list price, coupon, Razorpay
-- fee/GST, settlement, refund, paid_at), an append-only payment_events
-- evidence table, payment_method default 'razorpay', and an admin-only
-- admin_revenue_report RPC. No existing row is changed, nothing is
-- deleted, and the utr_or_payment_id column keeps its name (it holds the
-- Razorpay pay_/order_ id). Safe to apply before the preview goes live;
-- the live site ignores the new columns until the new code deploys.
-- Backfill of the 3 existing approved payments is a separate, approved
-- step (real Razorpay numbers only, never estimates).

alter table public.pass_pro_payments
  add column if not exists list_price_inr numeric,
  add column if not exists coupon_code text,
  add column if not exists coupon_discount_inr numeric,
  add column if not exists razorpay_fee_inr numeric,
  add column if not exists razorpay_tax_inr numeric,
  add column if not exists settlement_id text,
  add column if not exists settlement_amount_inr numeric,
  add column if not exists settled_at timestamptz,
  add column if not exists refund_id text,
  add column if not exists refund_amount_inr numeric,
  add column if not exists refunded_at timestamptz,
  add column if not exists paid_at timestamptz;

alter table public.pass_pro_payments
  alter column payment_method set default 'razorpay';

create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  payment_ref text,
  entity jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.payment_events enable row level security;
-- No policies: only the service role (edge functions) writes, and the
-- admin reads through security-definer RPCs. Students/anon get nothing.
revoke all on public.payment_events from anon, authenticated;

create index if not exists payment_events_ref_idx
  on public.payment_events (payment_ref, created_at desc);

-- Admin-only revenue report: period totals (today/month/year/FY IST),
-- daily rows, per-student totals and plan-wise totals. Net is null until
-- fee/GST is recorded for a row — never estimated.
create or replace function public.admin_revenue_report()
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_result jsonb;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;

  with approved as (
    select p.*,
      (coalesce(p.paid_at, p.verified_at, p.created_at) at time zone 'Asia/Kolkata')::date as ist_day,
      case when p.razorpay_fee_inr is null and p.razorpay_tax_inr is null
                and p.refund_amount_inr is null then null
           else p.amount - coalesce(p.razorpay_fee_inr, 0)
                - coalesce(p.razorpay_tax_inr, 0)
                - coalesce(p.refund_amount_inr, 0) end as net_inr
    from public.pass_pro_payments p
    where p.status in ('approved', 'verified')
  ),
  periods as (
    select 'today' as k, * from approved where ist_day = v_today
    union all select 'month', * from approved
      where date_trunc('month', ist_day) = date_trunc('month', v_today)
    union all select 'year', * from approved
      where extract(year from ist_day) = extract(year from v_today)
    union all select 'fy', * from approved
      where ist_day >= make_date(
              case when extract(month from v_today) >= 4
                   then extract(year from v_today)::int
                   else extract(year from v_today)::int - 1 end, 4, 1)
        and ist_day < make_date(
              case when extract(month from v_today) >= 4
                   then extract(year from v_today)::int + 1
                   else extract(year from v_today)::int end, 4, 1)
    union all select 'all', * from approved
  )
  select jsonb_build_object(
    'periods', coalesce((
      select jsonb_object_agg(k, jsonb_build_object(
        'count', cnt, 'gross', gross, 'wallet_discount', wallet,
        'fee_tax', fee_tax, 'net', net, 'fee_known', fee_known))
      from (
        select k, count(*) as cnt, coalesce(sum(amount), 0) as gross,
          coalesce(sum(wallet_used_inr), 0) as wallet,
          case when count(net_inr) = 0 then null
               else sum(coalesce(razorpay_fee_inr, 0) + coalesce(razorpay_tax_inr, 0))
                    filter (where net_inr is not null) end as fee_tax,
          case when count(net_inr) = 0 then null else sum(net_inr) end as net,
          count(net_inr) as fee_known
        from periods group by k
      ) s
    ), '{}'::jsonb),
    'daily', coalesce((
      select jsonb_agg(d order by d.day desc) from (
        select ist_day as day, count(*) as count,
          coalesce(sum(amount), 0) as gross,
          case when count(net_inr) = 0 then null else sum(net_inr) end as net
        from approved group by ist_day order by ist_day desc limit 62
      ) d
    ), '[]'::jsonb),
    'per_user', coalesce((
      select jsonb_agg(u order by u.gross desc) from (
        select a.user_id, a.user_email, pr.full_name,
          count(*) as count, coalesce(sum(a.amount), 0) as gross,
          max(coalesce(a.paid_at, a.verified_at, a.created_at)) as last_paid_at
        from approved a left join public.profiles pr on pr.id = a.user_id
        group by a.user_id, a.user_email, pr.full_name
      ) u
    ), '[]'::jsonb),
    'plans', coalesce((
      select jsonb_agg(pl order by pl.gross desc) from (
        select coalesce(plan_key, 'pass_pro_annual') as plan_key,
          count(*) as count, coalesce(sum(amount), 0) as gross
        from approved group by coalesce(plan_key, 'pass_pro_annual')
      ) pl
    ), '[]'::jsonb),
    'not_revenue_count', (
      select count(*) from public.pass_pro_payments
      where status not in ('approved', 'verified')
    )
  ) into v_result;

  return v_result;
end;
$function$;

revoke all on function public.admin_revenue_report() from public, anon;
grant execute on function public.admin_revenue_report() to authenticated;
