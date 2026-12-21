-- Abandoned Pass Pro checkout auto follow-up (21 Dec 2026, PREVIEW).
-- Apply to production only after owner approval of the preview.
--
-- A student who starts a Razorpay checkout (order created, pending row in
-- pass_pro_payments) but never completes payment becomes a lead here.
-- The abandoned-checkout-followup edge function (hourly pg_cron) sends at
-- most TWO messages per lead: first ~3 hours after checkout, second ~3
-- days after checkout, each = email (Resend, RailwayPrep Support) + in-app
-- bell notification. Guards are enforced in SQL at claim time, not just in
-- the edge function: no message if the Pass is active / a payment was
-- approved, owner test accounts (profiles.checkout_followup_excluded) are
-- never messaged, and a support ticket from the student stops everything.
-- No extra discount and no fake urgency in any copy.

-- 1) Failure detail from the Razorpay payment.failed webhook, so the
--    follow-up can give the right advice (e.g. bank-account UPI retry
--    when the UPI instrument type was not accepted).
alter table public.pass_pro_payments
  add column if not exists failure_reason text,
  add column if not exists failure_description text;

-- 2) Owner/test accounts: never auto-message. Owner toggles this from the
--    admin Abandoned Leads list ("Never message — test account").
alter table public.profiles
  add column if not exists checkout_followup_excluded boolean not null default false;

-- 3) Lead bookkeeping. One row per abandoned checkout payment row.
create table if not exists public.abandoned_checkout_leads (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null unique references public.pass_pro_payments(id) on delete cascade,
  user_id uuid not null,
  plan_key text not null default 'pass_pro_annual',
  checkout_at timestamptz not null,
  failure_reason text,
  status text not null default 'open'
    check (status in ('open', 'converted', 'stopped', 'excluded', 'done')),
  stopped_reason text,
  first_claimed_at timestamptz,
  first_sent_at timestamptz,
  second_claimed_at timestamptz,
  second_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists abandoned_leads_user_idx
  on public.abandoned_checkout_leads(user_id, checkout_at desc);
alter table public.abandoned_checkout_leads enable row level security;
-- No policies: service_role (edge function) + admin RPCs only.

-- A lead is only "still abandoned" while ALL of these hold. Used by both
-- the candidate scan and the atomic claim, so a payment/reply that lands
-- between scan and send still blocks the message.
create or replace function public.abandoned_lead_still_valid(p_lead public.abandoned_checkout_leads)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select case
    when exists (
      select 1 from public.profiles pr
      where pr.id = p_lead.user_id and pr.checkout_followup_excluded
    ) then 'excluded_test_account'
    when exists (
      select 1 from public.profiles pr
      where pr.id = p_lead.user_id
        and pr.is_pass_pro
        and (pr.pass_pro_expires_at is null or pr.pass_pro_expires_at > now())
    ) then 'pass_active'
    when exists (
      select 1 from public.pass_pro_payments pp
      where pp.user_id = p_lead.user_id
        and pp.status in ('approved', 'verified')
        and pp.created_at >= p_lead.checkout_at - interval '1 day'
    ) then 'payment_completed'
    when exists (
      select 1 from public.support_tickets st
      where st.user_id = p_lead.user_id
        and st.created_at >= p_lead.checkout_at
    ) then 'student_contacted_support'
    else null
  end;
$$;
revoke all on function public.abandoned_lead_still_valid(public.abandoned_checkout_leads)
  from public, anon, authenticated;
grant execute on function public.abandoned_lead_still_valid(public.abandoned_checkout_leads)
  to service_role;

-- 4) Candidate scan (edge function, hourly): first sync new leads from
--    incomplete checkouts, close leads that converted/stopped, then return
--    leads whose next message is due.
--    Timing: first message >= 3h after checkout (student may still be
--    retrying; earlier feels like spying), second >= 72h after checkout
--    and >= 48h after the first. Leads older than 14 days are never
--    messaged (stale intent), they just show in admin.
create or replace function public.abandoned_followup_candidates(p_limit integer default 50)
returns table (
  lead_id uuid, payment_id uuid, user_id uuid, email text, full_name text,
  target_exam text, plan_key text, amount numeric, checkout_at timestamptz,
  failure_reason text, stage integer
)
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Sync: every incomplete Razorpay checkout of the last 14 days.
  insert into public.abandoned_checkout_leads
    (payment_id, user_id, plan_key, checkout_at, failure_reason)
  select pp.id, pp.user_id, coalesce(pp.plan_key, 'pass_pro_annual'),
         pp.created_at, pp.failure_reason
  from public.pass_pro_payments pp
  where pp.payment_method = 'razorpay'
    and pp.status in ('pending', 'expired', 'failed')
    and pp.created_at >= now() - interval '14 days'
    and pp.created_at <= now() - interval '3 hours'
  on conflict on constraint abandoned_checkout_leads_payment_id_key do update
    set failure_reason = coalesce(excluded.failure_reason,
                                  public.abandoned_checkout_leads.failure_reason),
        updated_at = now();

  -- Close leads whose guard now trips.
  update public.abandoned_checkout_leads l
  set status = case
        when public.abandoned_lead_still_valid(l) = 'excluded_test_account' then 'excluded'
        when public.abandoned_lead_still_valid(l) in ('pass_active', 'payment_completed') then 'converted'
        else 'stopped' end,
      stopped_reason = public.abandoned_lead_still_valid(l),
      updated_at = now()
  where l.status = 'open'
    and public.abandoned_lead_still_valid(l) is not null;

  return query
  select l.id, l.payment_id, l.user_id,
         coalesce(pr.email, pp.user_email), pr.full_name, pr.target_exam,
         l.plan_key, pp.amount, l.checkout_at,
         coalesce(l.failure_reason, pp.failure_reason),
         case when l.first_sent_at is null then 1 else 2 end
  from public.abandoned_checkout_leads l
  join public.pass_pro_payments pp on pp.id = l.payment_id
  left join public.profiles pr on pr.id = l.user_id
  where l.status = 'open'
    and coalesce(pr.email, pp.user_email) is not null
    and (
      (l.first_sent_at is null and l.first_claimed_at is null
        and l.checkout_at <= now() - interval '3 hours')
      or
      (l.first_sent_at is not null and l.second_sent_at is null
        and l.second_claimed_at is null
        and l.checkout_at <= now() - interval '72 hours'
        and l.first_sent_at <= now() - interval '48 hours')
    )
    -- One active lead per student: if they abandoned twice, only the
    -- newest checkout is followed up.
    and not exists (
      select 1 from public.abandoned_checkout_leads newer
      where newer.user_id = l.user_id and newer.status = 'open'
        and newer.checkout_at > l.checkout_at
    )
  order by l.checkout_at asc
  limit least(greatest(p_limit, 1), 100);
end $$;
revoke all on function public.abandoned_followup_candidates(integer)
  from public, anon, authenticated;
grant execute on function public.abandoned_followup_candidates(integer) to service_role;

-- 5) Atomic claim: re-checks every guard inside the claim, so two cron
--    runs (or a payment landing mid-run) can never double-send.
create or replace function public.abandoned_followup_claim(p_lead_id uuid, p_stage integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare v_lead public.abandoned_checkout_leads; v_block text;
begin
  select * into v_lead from public.abandoned_checkout_leads
  where id = p_lead_id for update;
  if not found or v_lead.status <> 'open' then return false; end if;
  if p_stage = 1 and (v_lead.first_claimed_at is not null or v_lead.first_sent_at is not null) then
    return false;
  end if;
  if p_stage = 2 and (v_lead.first_sent_at is null
      or v_lead.second_claimed_at is not null or v_lead.second_sent_at is not null) then
    return false;
  end if;
  v_block := public.abandoned_lead_still_valid(v_lead);
  if v_block is not null then
    update public.abandoned_checkout_leads
    set status = case when v_block = 'excluded_test_account' then 'excluded'
                      when v_block in ('pass_active', 'payment_completed') then 'converted'
                      else 'stopped' end,
        stopped_reason = v_block, updated_at = now()
    where id = p_lead_id;
    return false;
  end if;
  if p_stage = 1 then
    update public.abandoned_checkout_leads
    set first_claimed_at = now(), updated_at = now() where id = p_lead_id;
  else
    update public.abandoned_checkout_leads
    set second_claimed_at = now(), updated_at = now() where id = p_lead_id;
  end if;
  return true;
end $$;
revoke all on function public.abandoned_followup_claim(uuid, integer)
  from public, anon, authenticated;
grant execute on function public.abandoned_followup_claim(uuid, integer) to service_role;

create or replace function public.abandoned_followup_mark_sent(p_lead_id uuid, p_stage integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_stage = 1 then
    update public.abandoned_checkout_leads
    set first_sent_at = now(), updated_at = now() where id = p_lead_id;
  else
    update public.abandoned_checkout_leads
    set second_sent_at = now(), status = 'done', updated_at = now()
    where id = p_lead_id;
  end if;
end $$;
revoke all on function public.abandoned_followup_mark_sent(uuid, integer)
  from public, anon, authenticated;
grant execute on function public.abandoned_followup_mark_sent(uuid, integer) to service_role;

-- Send failed: release the claim so the next hourly run retries.
create or replace function public.abandoned_followup_unclaim(p_lead_id uuid, p_stage integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_stage = 1 then
    update public.abandoned_checkout_leads
    set first_claimed_at = null, updated_at = now()
    where id = p_lead_id and first_sent_at is null;
  else
    update public.abandoned_checkout_leads
    set second_claimed_at = null, updated_at = now()
    where id = p_lead_id and second_sent_at is null;
  end if;
end $$;
revoke all on function public.abandoned_followup_unclaim(uuid, integer)
  from public, anon, authenticated;
grant execute on function public.abandoned_followup_unclaim(uuid, integer) to service_role;

-- 6) Admin list + test-account toggle (owner only).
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
             l.first_sent_at, l.second_sent_at,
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

create or replace function public.admin_set_followup_excluded(p_user_id uuid, p_excluded boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  update public.profiles
  set checkout_followup_excluded = coalesce(p_excluded, false)
  where id = p_user_id;
  if coalesce(p_excluded, false) then
    update public.abandoned_checkout_leads
    set status = 'excluded', stopped_reason = 'excluded_test_account', updated_at = now()
    where user_id = p_user_id and status = 'open';
  end if;
end $$;
revoke all on function public.admin_set_followup_excluded(uuid, boolean) from public, anon;
grant execute on function public.admin_set_followup_excluded(uuid, boolean) to authenticated;

-- 7) Hourly cron (same vault-secret pattern as pending-otp-reminder).
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'project_url') then
    perform vault.create_secret('https://xzzupkexiztaustarwff.supabase.co', 'project_url');
  end if;
  if not exists (select 1 from vault.secrets where name = 'abandoned_followup_cron_secret') then
    perform vault.create_secret(
      replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
      'abandoned_followup_cron_secret'
    );
  end if;
end $$;

create or replace function public.abandoned_followup_cron_secret_ok(p_secret text)
returns boolean
language sql
security definer
set search_path = public, vault
as $$
  select p_secret is not null and exists (
    select 1 from vault.decrypted_secrets
    where name = 'abandoned_followup_cron_secret'
      and decrypted_secret = p_secret
  );
$$;
revoke all on function public.abandoned_followup_cron_secret_ok(text)
  from public, anon, authenticated;
grant execute on function public.abandoned_followup_cron_secret_ok(text) to service_role;

create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.unschedule(jobid) from cron.job
where jobname = 'railwayprep_abandoned_checkout_followup';
select cron.schedule(
  'railwayprep_abandoned_checkout_followup',
  '7 * * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
           || '/functions/v1/abandoned-checkout-followup',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets
                        where name = 'abandoned_followup_cron_secret')
    ),
    body := '{}'::jsonb
  );
  $$
);
