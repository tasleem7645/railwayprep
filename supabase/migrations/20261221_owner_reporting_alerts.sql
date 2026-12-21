-- Owner reporting for abandoned-checkout follow-up (21 Dec 2026, PREVIEW).
-- Apply to production only after owner approval of the preview.
--
-- The owner wants to know what is happening while auto follow-up messages
-- go to students: instant Telegram admin-bot alerts (new lead, message
-- sent, student reply/ticket, conversion) + counts in the nightly digest
-- and admin panel.
--
-- Guards:
-- * owner_alert_events.event_key is UNIQUE and rows are claimed before
--   sending, so the same event can never alert twice.
-- * Events for owner test accounts (checkout_followup_excluded) are never
--   enqueued.
-- * Only events after this migration is applied are collected
--   (owner_reporting_state.started_at), so old leads (Shekhar/Rohit era)
--   do not flood the owner on day one.
-- * Alert sending happens AFTER student messages in the edge function and
--   is wrapped so an alert failure can never block a student follow-up;
--   failed alerts retry on the next hourly run (max 5 attempts).
-- * Alerts carry name/exam/event/time only — never email or phone.

create table if not exists public.owner_reporting_state (
  id boolean primary key default true check (id),
  started_at timestamptz not null default now()
);
insert into public.owner_reporting_state (id) values (true)
on conflict (id) do nothing;
alter table public.owner_reporting_state enable row level security;

create table if not exists public.owner_alert_events (
  id uuid primary key default gen_random_uuid(),
  event_key text not null unique,
  event_type text not null
    check (event_type in ('new_lead', 'message_sent', 'student_reply', 'converted')),
  lead_id uuid references public.abandoned_checkout_leads(id) on delete cascade,
  user_id uuid,
  stage integer,
  event_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  claimed_at timestamptz,
  sent_at timestamptz,
  attempts integer not null default 0,
  last_error text
);
alter table public.owner_alert_events enable row level security;
-- No policies: service_role (edge functions) only.

-- Exact conversion time for digest/admin counts (updated_at moves for
-- other reasons too).
alter table public.abandoned_checkout_leads
  add column if not exists converted_at timestamptz;

create or replace function public.abandoned_lead_mark_converted_at()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'converted' and old.status is distinct from 'converted'
     and new.converted_at is null then
    new.converted_at := now();
  end if;
  return new;
end $$;
drop trigger if exists abandoned_lead_converted_at on public.abandoned_checkout_leads;
create trigger abandoned_lead_converted_at
  before update on public.abandoned_checkout_leads
  for each row execute function public.abandoned_lead_mark_converted_at();

-- Enqueue one owner alert. Returns false when the event already exists
-- (duplicate) or the student is an excluded test account.
create or replace function public.owner_alert_enqueue(
  p_event_key text,
  p_event_type text,
  p_lead_id uuid,
  p_stage integer default null,
  p_event_at timestamptz default now()
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare v_user uuid;
begin
  select user_id into v_user from public.abandoned_checkout_leads where id = p_lead_id;
  if v_user is null then return false; end if;
  if exists (select 1 from public.profiles pr
             where pr.id = v_user and pr.checkout_followup_excluded) then
    return false;
  end if;
  insert into public.owner_alert_events
    (event_key, event_type, lead_id, user_id, stage, event_at)
  values (p_event_key, p_event_type, p_lead_id, v_user, p_stage, coalesce(p_event_at, now()))
  on conflict (event_key) do nothing;
  return found;
end $$;
revoke all on function public.owner_alert_enqueue(text, text, uuid, integer, timestamptz)
  from public, anon, authenticated;
grant execute on function public.owner_alert_enqueue(text, text, uuid, integer, timestamptz)
  to service_role;

-- Collect state-change events the edge function cannot see directly:
-- new leads synced, conversions, student support tickets. Called hourly
-- by abandoned-checkout-followup after the candidate scan (which syncs
-- and closes leads), so transitions are fresh. Idempotent via event_key.
create or replace function public.owner_alert_collect()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare v_started timestamptz; v_count integer := 0; v_n integer;
begin
  select started_at into v_started from public.owner_reporting_state where id;
  if v_started is null then return 0; end if;

  -- New lead: checkout happened after go-live and lead row just synced.
  insert into public.owner_alert_events (event_key, event_type, lead_id, user_id, event_at)
  select 'new_lead:' || l.id::text, 'new_lead', l.id, l.user_id, l.checkout_at
  from public.abandoned_checkout_leads l
  join public.profiles pr on pr.id = l.user_id
  where l.checkout_at >= v_started
    and l.status = 'open'
    and not coalesce(pr.checkout_followup_excluded, false)
  on conflict (event_key) do nothing;
  get diagnostics v_n = row_count; v_count := v_count + v_n;

  -- Conversion after go-live (even for a lead from before go-live).
  insert into public.owner_alert_events (event_key, event_type, lead_id, user_id, event_at)
  select 'converted:' || l.id::text, 'converted', l.id, l.user_id,
         coalesce(l.converted_at, l.updated_at)
  from public.abandoned_checkout_leads l
  join public.profiles pr on pr.id = l.user_id
  where l.status = 'converted'
    and coalesce(l.converted_at, l.updated_at) >= v_started
    and not coalesce(pr.checkout_followup_excluded, false)
  on conflict (event_key) do nothing;
  get diagnostics v_n = row_count; v_count := v_count + v_n;

  -- Student raised a support ticket after checkout (reply route).
  insert into public.owner_alert_events (event_key, event_type, lead_id, user_id, event_at)
  select 'student_reply:' || st.id::text, 'student_reply', l.id, l.user_id, st.created_at
  from public.support_tickets st
  join public.abandoned_checkout_leads l
    on l.user_id = st.user_id and st.created_at >= l.checkout_at
  join public.profiles pr on pr.id = l.user_id
  where st.created_at >= v_started
    and not coalesce(pr.checkout_followup_excluded, false)
  on conflict (event_key) do nothing;
  get diagnostics v_n = row_count; v_count := v_count + v_n;

  return v_count;
end $$;
revoke all on function public.owner_alert_collect() from public, anon, authenticated;
grant execute on function public.owner_alert_collect() to service_role;

-- Claim pending alerts for sending (name/exam only, never email/phone).
create or replace function public.owner_alert_claim_pending(p_limit integer default 20)
returns table (
  event_key text, event_type text, stage integer, event_at timestamptz,
  full_name text, target_exam text, amount numeric, failure_reason text
)
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
  with claimed as (
    update public.owner_alert_events e
    set claimed_at = now(), attempts = e.attempts + 1
    where e.id in (
      select id from public.owner_alert_events
      where sent_at is null and attempts < 5
        and (claimed_at is null or claimed_at <= now() - interval '15 minutes')
      order by created_at asc
      limit least(greatest(p_limit, 1), 50)
      for update skip locked
    )
    returning e.*
  )
  select c.event_key, c.event_type, c.stage, c.event_at,
         pr.full_name, pr.target_exam, pp.amount,
         coalesce(l.failure_reason, pp.failure_reason)
  from claimed c
  left join public.abandoned_checkout_leads l on l.id = c.lead_id
  left join public.pass_pro_payments pp on pp.id = l.payment_id
  left join public.profiles pr on pr.id = c.user_id
  order by c.created_at asc;
end $$;
revoke all on function public.owner_alert_claim_pending(integer)
  from public, anon, authenticated;
grant execute on function public.owner_alert_claim_pending(integer) to service_role;

create or replace function public.owner_alert_mark(
  p_event_key text, p_ok boolean, p_error text default null
)
returns void
language sql
security definer
set search_path = public
as $$
  update public.owner_alert_events
  set sent_at = case when p_ok then now() else sent_at end,
      claimed_at = case when p_ok then claimed_at else null end,
      last_error = case when p_ok then null else left(coalesce(p_error, 'send failed'), 300) end
  where event_key = p_event_key;
$$;
revoke all on function public.owner_alert_mark(text, boolean, text)
  from public, anon, authenticated;
grant execute on function public.owner_alert_mark(text, boolean, text) to service_role;

-- Admin list now also returns converted_at/updated_at so the panel can
-- show today's counts at a glance. (Same body as before + 2 columns.)
create or replace function public.admin_abandoned_checkout_leads(p_limit integer default 100)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  return coalesce((
    select jsonb_agg(x order by x.checkout_at desc)
    from (
      select l.id as lead_id, l.payment_id, l.user_id,
             pr.full_name, coalesce(pr.email, pp.user_email) as email,
             pr.target_exam, l.plan_key, pp.amount, l.checkout_at,
             coalesce(l.failure_reason, pp.failure_reason) as failure_reason,
             pp.status as payment_status, l.status, l.stopped_reason,
             l.first_sent_at, l.second_sent_at, l.converted_at, l.updated_at,
             coalesce(pr.checkout_followup_excluded, false) as followup_excluded,
             coalesce(pr.is_pass_pro, false) as is_pass_pro,
             exists (select 1 from public.support_tickets st
                     where st.user_id = l.user_id
                       and st.created_at >= l.checkout_at) as contacted_support,
             (select n.read_at from public.user_notifications n
              where n.dedupe_key = 'abandoned_checkout_' || l.payment_id::text
              limit 1) as notification_read_at
      from public.abandoned_checkout_leads l
      join public.pass_pro_payments pp on pp.id = l.payment_id
      left join public.profiles pr on pr.id = l.user_id
      order by l.checkout_at desc
      limit least(greatest(p_limit, 1), 200)
    ) x
  ), '[]'::jsonb);
end $$;
revoke all on function public.admin_abandoned_checkout_leads(integer) from public, anon;
grant execute on function public.admin_abandoned_checkout_leads(integer) to authenticated;
