-- Admin Add-ons Batch 1 (additive, preview-safe)
-- Applied 2026-12-18 for preview/admin-batch1. Everything here is NEW:
-- a notes/tags/follow-up table + admin-only read RPCs. No existing live
-- RPC/table behaviour changes, so the live site is unaffected (inert).
-- The audit-writing changes to EXISTING RPCs live in
-- 20261218_admin_batch1_audit_live_approval.sql and must only be applied
-- after the user approves the preview for live.

-- 1) Admin-only notes / tags / follow-up per user ---------------------------
create table if not exists public.admin_user_notes (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  note text not null default '',
  tags text[] not null default '{}',
  follow_up_date date,
  updated_at timestamptz not null default now(),
  updated_by uuid
);
alter table public.admin_user_notes enable row level security;
-- No policies + no grants: students (anon/authenticated) can never read this.
-- Only the admin-only SECURITY DEFINER RPCs below touch it.
revoke all on public.admin_user_notes from anon, authenticated;

create or replace function public.admin_user_note_get(p_user_id uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare v_row public.admin_user_notes%rowtype;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  select * into v_row from public.admin_user_notes where user_id = p_user_id;
  if not found then
    return jsonb_build_object('user_id', p_user_id, 'note', '', 'tags', '[]'::jsonb,
      'follow_up_date', null, 'updated_at', null);
  end if;
  return jsonb_build_object('user_id', v_row.user_id, 'note', v_row.note,
    'tags', to_jsonb(v_row.tags), 'follow_up_date', v_row.follow_up_date,
    'updated_at', v_row.updated_at);
end $function$;

create or replace function public.admin_user_note_save(
  p_user_id uuid, p_note text default '', p_tags text[] default '{}',
  p_follow_up_date date default null)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_old public.admin_user_notes%rowtype;
  v_tags text[];
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  if not exists (select 1 from public.profiles where id = p_user_id) then
    raise exception 'user not found';
  end if;
  select * into v_old from public.admin_user_notes where user_id = p_user_id;
  -- Normalise tags: trim, drop empties/dupes, cap length + count.
  select coalesce(array_agg(distinct left(trim(t), 40)), '{}')
    into v_tags
    from unnest(coalesce(p_tags, '{}')) as t
   where trim(t) <> '';
  if coalesce(array_length(v_tags, 1), 0) > 12 then
    raise exception 'maximum 12 tags per user';
  end if;
  insert into public.admin_user_notes(user_id, note, tags, follow_up_date, updated_at, updated_by)
  values (p_user_id, left(coalesce(p_note, ''), 4000), v_tags, p_follow_up_date, now(), auth.uid())
  on conflict (user_id) do update
    set note = excluded.note, tags = excluded.tags,
        follow_up_date = excluded.follow_up_date,
        updated_at = now(), updated_by = auth.uid();
  perform public.log_admin('user_note_save', jsonb_build_object(
    'user_id', p_user_id,
    'old_tags', coalesce(to_jsonb(v_old.tags), '[]'::jsonb),
    'new_tags', to_jsonb(v_tags),
    'old_follow_up_date', v_old.follow_up_date,
    'new_follow_up_date', p_follow_up_date,
    'note_changed', coalesce(v_old.note, '') is distinct from left(coalesce(p_note, ''), 4000)
  ));
  return public.admin_user_note_get(p_user_id);
end $function$;

-- 2) Audit log reader (existing admin_activity_log, read-only) --------------
create or replace function public.admin_audit_log_list(
  p_action text default null, p_search text default null,
  p_from date default null, p_to date default null,
  p_limit integer default 50, p_offset integer default 0)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_limit integer := least(greatest(coalesce(p_limit, 50), 1), 200);
  v_offset integer := greatest(coalesce(p_offset, 0), 0);
  v_total bigint;
  v_rows jsonb;
  v_actions jsonb;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  with base as (
    select l.id, l.action, l.detail, l.created_at, l.actor,
           tp.full_name as target_name, tp.email as target_email,
           ap.full_name as actor_name, ap.email as actor_email
      from public.admin_activity_log l
      left join public.profiles tp
        on tp.id = nullif(l.detail->>'user_id', '')::uuid
      left join public.profiles ap on ap.id = l.actor
     where (nullif(trim(coalesce(p_action, '')), '') is null or l.action = trim(p_action))
       and (p_from is null or l.created_at >= (p_from::timestamp at time zone 'Asia/Kolkata'))
       and (p_to is null or l.created_at < ((p_to + 1)::timestamp at time zone 'Asia/Kolkata'))
       and (nullif(trim(coalesce(p_search, '')), '') is null
            or l.action ilike '%' || trim(p_search) || '%'
            or tp.full_name ilike '%' || trim(p_search) || '%'
            or tp.email ilike '%' || trim(p_search) || '%'
            or l.detail::text ilike '%' || trim(p_search) || '%')
  )
  select count(*) into v_total from base;
  with base as (
    select l.id, l.action, l.detail, l.created_at, l.actor,
           tp.full_name as target_name, tp.email as target_email,
           ap.full_name as actor_name, ap.email as actor_email
      from public.admin_activity_log l
      left join public.profiles tp
        on tp.id = nullif(l.detail->>'user_id', '')::uuid
      left join public.profiles ap on ap.id = l.actor
     where (nullif(trim(coalesce(p_action, '')), '') is null or l.action = trim(p_action))
       and (p_from is null or l.created_at >= (p_from::timestamp at time zone 'Asia/Kolkata'))
       and (p_to is null or l.created_at < ((p_to + 1)::timestamp at time zone 'Asia/Kolkata'))
       and (nullif(trim(coalesce(p_search, '')), '') is null
            or l.action ilike '%' || trim(p_search) || '%'
            or tp.full_name ilike '%' || trim(p_search) || '%'
            or tp.email ilike '%' || trim(p_search) || '%'
            or l.detail::text ilike '%' || trim(p_search) || '%')
  )
  select coalesce(jsonb_agg(to_jsonb(b) order by b.created_at desc), '[]'::jsonb)
    into v_rows
    from (select * from base order by created_at desc limit v_limit offset v_offset) b;
  select coalesce(jsonb_agg(jsonb_build_object('action', action, 'count', c) order by c desc), '[]'::jsonb)
    into v_actions
    from (select action, count(*) c from public.admin_activity_log group by action) s;
  return jsonb_build_object('total', v_total, 'rows', v_rows, 'actions', v_actions);
end $function$;

-- 3) Retention / follow-up lists (read-only, real data only) ----------------
-- Payment classification mirrors src/utils/paymentState.js classifyPayment():
--   pending + pay_... id            -> paid, activation pending (actionable)
--   pending + Razorpay order only   -> incomplete checkout after 30 min
--   expired / failed                -> abandoned checkout
--   pending manual UTR              -> NOT abandoned (awaiting verification)
create or replace function public.admin_batch1_lists()
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_result jsonb;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;

  with last_active as (
    select p.id,
           greatest(up.last_seen, ae.last_event) as last_active_at
      from public.profiles p
      left join public.user_presence up on up.user_id = p.id
      left join (select user_id, max(created_at) as last_event
                   from public.user_activity_events group by user_id) ae
        on ae.user_id = p.id
  ),
  pro as (
    select p.*, la.last_active_at,
           ceil(extract(epoch from (p.pass_pro_expires_at - now())) / 86400)::int as days_left
      from public.profiles p
      join last_active la on la.id = p.id
     where coalesce(p.is_pass_pro, false)
       and (p.pass_pro_expires_at is null or p.pass_pro_expires_at > now())
  ),
  pay as (
    select pp.*,
           case
             when pp.status = 'pending' and coalesce(pp.utr_or_payment_id, '') like 'pay\_%'
               then 'paid_not_activated'
             when pp.status in ('expired', 'failed') then 'abandoned'
             when pp.status = 'pending'
                  and coalesce(pp.utr_or_payment_id, '') not like 'pay\_%'
                  and (coalesce(pp.razorpay_order_id, '') <> ''
                       or coalesce(pp.utr_or_payment_id, '') like 'order\_%'
                       or pp.payment_method = 'razorpay')
                  and pp.created_at < now() - interval '30 minutes'
               then 'abandoned'
             when pp.status = 'pending'
                  and coalesce(pp.utr_or_payment_id, '') not like 'pay\_%'
                  and (coalesce(pp.razorpay_order_id, '') <> ''
                       or coalesce(pp.utr_or_payment_id, '') like 'order\_%'
                       or pp.payment_method = 'razorpay')
               then 'checkout_in_progress'
             else 'other'
           end as bucket
      from public.pass_pro_payments pp
  )
  select jsonb_build_object(
    'generated_at', now(),
    'expiry_7', coalesce((select jsonb_agg(x order by x.pass_pro_expires_at) from (
        select id, full_name, email, phone, pass_pro_plan, pass_pro_expires_at, days_left, last_active_at
          from pro where pass_pro_expires_at is not null
           and pass_pro_expires_at <= now() + interval '7 days') x), '[]'::jsonb),
    'expiry_30', coalesce((select jsonb_agg(x order by x.pass_pro_expires_at) from (
        select id, full_name, email, phone, pass_pro_plan, pass_pro_expires_at, days_left, last_active_at
          from pro where pass_pro_expires_at is not null
           and pass_pro_expires_at > now() + interval '7 days'
           and pass_pro_expires_at <= now() + interval '30 days') x), '[]'::jsonb),
    'inactive_pro', coalesce((select jsonb_agg(x order by x.last_active_at nulls first) from (
        select id, full_name, email, phone, pass_pro_plan, pass_pro_expires_at, last_active_at,
               case when last_active_at is null then null
                    else floor(extract(epoch from (now() - last_active_at)) / 86400)::int end as inactive_days
          from pro
         where last_active_at is null or last_active_at < now() - interval '7 days') x), '[]'::jsonb),
    'followups_due', coalesce((select jsonb_agg(x order by x.follow_up_date) from (
        select p.id, p.full_name, p.email, p.phone, p.is_pass_pro, p.pass_pro_plan,
               n.note, to_jsonb(n.tags) as tags, n.follow_up_date, n.updated_at
          from public.admin_user_notes n
          join public.profiles p on p.id = n.user_id
         where n.follow_up_date is not null and n.follow_up_date <= v_today) x), '[]'::jsonb),
    'followups_upcoming', coalesce((select jsonb_agg(x order by x.follow_up_date) from (
        select p.id, p.full_name, p.email, p.phone, p.is_pass_pro, p.pass_pro_plan,
               n.note, to_jsonb(n.tags) as tags, n.follow_up_date, n.updated_at
          from public.admin_user_notes n
          join public.profiles p on p.id = n.user_id
         where n.follow_up_date is not null and n.follow_up_date > v_today
         order by n.follow_up_date limit 20) x), '[]'::jsonb),
    'paid_not_activated', coalesce((select jsonb_agg(x order by x.created_at desc) from (
        select pay.id as payment_id, pay.user_id, pay.user_email, pay.amount, pay.plan_key,
               pay.payment_method, pay.utr_or_payment_id, pay.created_at, pay.status,
               p.full_name, p.is_pass_pro, p.pass_pro_expires_at
          from pay left join public.profiles p on p.id = pay.user_id
         where pay.bucket = 'paid_not_activated') x), '[]'::jsonb),
    'abandoned_checkouts', coalesce((select jsonb_agg(x order by x.created_at desc) from (
        select pay.id as payment_id, pay.user_id, pay.user_email, pay.amount, pay.plan_key,
               pay.payment_method, pay.utr_or_payment_id, pay.razorpay_order_id,
               pay.created_at, pay.status,
               p.full_name, p.is_pass_pro, p.pass_pro_plan
          from pay left join public.profiles p on p.id = pay.user_id
         where pay.bucket = 'abandoned'
         order by pay.created_at desc limit 50) x), '[]'::jsonb),
    'checkout_in_progress_count', (select count(*) from pay where bucket = 'checkout_in_progress'),
    'online_now', coalesce((select jsonb_agg(x order by x.last_seen desc) from (
        select p.id, p.full_name, p.email, p.is_pass_pro, p.pass_pro_plan,
               up.last_seen, up.page
          from public.user_presence up
          join public.profiles p on p.id = up.user_id
         where up.last_seen > now() - interval '5 minutes') x), '[]'::jsonb),
    'top_inviters', coalesce((select jsonb_agg(x order by x.invites desc, x.pro_invites desc) from (
        select p.id, p.full_name, p.email, p.is_pass_pro, p.pass_pro_plan, p.referral_code,
               count(inv.id) as invites,
               count(inv.id) filter (where coalesce(inv.is_pass_pro, false)) as pro_invites
          from public.profiles p
          join public.profiles inv on inv.referred_by = p.id
         group by p.id, p.full_name, p.email, p.is_pass_pro, p.pass_pro_plan, p.referral_code
         order by invites desc, pro_invites desc limit 10) x), '[]'::jsonb)
  ) into v_result;
  return v_result;
end $function$;

-- Small counts for the overview Needs Attention strip + menu badge.
create or replace function public.admin_batch1_overview()
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_lists jsonb := public.admin_batch1_lists();
begin
  return jsonb_build_object(
    'expiry_7', jsonb_array_length(v_lists->'expiry_7'),
    'expiry_30', jsonb_array_length(v_lists->'expiry_30'),
    'inactive_pro', jsonb_array_length(v_lists->'inactive_pro'),
    'followups_due', jsonb_array_length(v_lists->'followups_due'),
    'paid_not_activated', jsonb_array_length(v_lists->'paid_not_activated'),
    'abandoned_checkouts', jsonb_array_length(v_lists->'abandoned_checkouts'),
    'online_now', jsonb_array_length(v_lists->'online_now')
  );
end $function$;

revoke all on function public.admin_user_note_get(uuid) from public, anon;
revoke all on function public.admin_user_note_save(uuid, text, text[], date) from public, anon;
revoke all on function public.admin_audit_log_list(text, text, date, date, integer, integer) from public, anon;
revoke all on function public.admin_batch1_lists() from public, anon;
revoke all on function public.admin_batch1_overview() from public, anon;
grant execute on function public.admin_user_note_get(uuid) to authenticated;
grant execute on function public.admin_user_note_save(uuid, text, text[], date) to authenticated;
grant execute on function public.admin_audit_log_list(text, text, date, date, integer, integer) to authenticated;
grant execute on function public.admin_batch1_lists() to authenticated;
grant execute on function public.admin_batch1_overview() to authenticated;
