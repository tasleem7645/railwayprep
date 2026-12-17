-- Admin/backend hardening (2026-12-17 audit batch)
-- Prepared in preview; apply only after user approval. Each DO block is
-- pattern-guarded: if the live definition differs, it raises a notice and
-- skips instead of failing the whole migration.

-- 1) log_admin: any logged-in student could forge audit entries.
create or replace function public.log_admin(p_action text, p_detail jsonb default '{}'::jsonb)
 returns void
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  insert into admin_activity_log(action, detail, actor)
  values (p_action, coalesce(p_detail, '{}'::jsonb), auth.uid());
end $function$;

-- 2) Support tickets: students must not set status/admin_reply/ticket_no on
--    insert, and authenticated tickets get a daily cap (guest already has).
create or replace function public.guard_support_ticket_insert()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare v_recent int;
begin
  if public.is_admin_jwt() then
    return new;
  end if;
  new.status := 'open';
  new.admin_reply := null;
  if auth.uid() is not null then
    select count(*) into v_recent from public.support_tickets
    where user_id = auth.uid() and created_at > now() - interval '24 hours';
    if v_recent >= 5 then
      raise exception 'Daily support ticket limit reached. Please reply on your existing ticket.';
    end if;
  end if;
  return new;
end $function$;

drop trigger if exists guard_support_ticket_insert on public.support_tickets;
create trigger guard_support_ticket_insert
  before insert on public.support_tickets
  for each row execute function public.guard_support_ticket_insert();

-- 3) site_settings public read: allowlist keys only, so a future sensitive
--    key is not automatically world-readable.
do $$
begin
  if exists (select 1 from pg_policies
             where schemaname = 'public' and tablename = 'site_settings'
               and policyname = 'site_settings_public_read') then
    alter policy site_settings_public_read on public.site_settings
      using (key in ('home_banner', 'announcement', 'leaderboard_rewards_config', 'pricing_config', 'maintenance', 'feature_flags'));
  end if;
end $$;

-- 4) normalize_indian_phone search_path (used in profiles unique index).
do $$
begin
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
             where n.nspname = 'public' and p.proname = 'normalize_indian_phone') then
    execute 'alter function public.normalize_indian_phone(text) set search_path = public, pg_temp';
  end if;
end $$;

-- 5) FK indexes flagged by advisors (cheap, prevents slow joins/deletes).
create index if not exists support_ticket_messages_ticket_idx
  on public.support_ticket_messages (ticket_id);
create index if not exists notification_reads_notification_idx
  on public.notification_reads (notification_id);
create index if not exists coupon_redemptions_code_idx
  on public.coupon_redemptions (code);

-- 6) Coupon preview brute-force: checkout already requires login.
revoke execute on function public.preview_discount_coupon(text, integer) from anon;

-- 7) Contributor roles search precedence: searching a name returned that
--    student PLUS every contributor/grantee.
do $$
declare def text;
begin
  select pg_get_functiondef(p.oid) into def
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'admin_list_contributor_roles';
  if def is null then raise notice 'admin_list_contributor_roles not found, skipped'; return; end if;
  if position('where coalesce(trim(p_search),'''') = ''''' in def) = 0 then
    raise notice 'contributor search pattern not found, skipped'; return;
  end if;
  def := replace(def,
    'where coalesce(trim(p_search),'''') = ''''
       or lower(coalesce(p.full_name,'''') || '' '' || coalesce(p.email,''''))
          like ''%'' || lower(trim(p_search)) || ''%''
       or public.contributor_approved_count(p.id) > 0
       or exists (select 1 from public.community_role_grants g where g.user_id = p.id)',
    'where (coalesce(trim(p_search),'''') = ''''
           and (public.contributor_approved_count(p.id) > 0
                or exists (select 1 from public.community_role_grants g where g.user_id = p.id)))
       or (coalesce(trim(p_search),'''') <> ''''
           and lower(coalesce(p.full_name,'''') || '' '' || coalesce(p.email,''''))
               like ''%'' || lower(trim(p_search)) || ''%'')');
  execute def;
end $$;

-- 8) Shift question approve guard: never approve without a confirmed answer
--    and at least 2 options (broken questions entered the Expected Test).
do $$
declare def text;
begin
  select pg_get_functiondef(p.oid) into def
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'admin_review_shift_question';
  if def is null then raise notice 'admin_review_shift_question not found, skipped'; return; end if;
  if position('if p_action = ''approve'' then' in def) = 0 then
    raise notice 'shift review pattern not found, skipped'; return;
  end if;
  def := replace(def,
    'if p_action = ''approve'' then',
    'if p_action = ''approve'' then
    if coalesce(case when jsonb_typeof(coalesce(p_options, row.options)) = ''array''
                     then jsonb_array_length(coalesce(p_options, row.options)) end, 0) < 2 then
      raise exception ''Add at least 2 options before approving'';
    end if;
    if coalesce(p_correct, row.correct_option) is null
       or coalesce(p_correct, row.correct_option) < 0
       or coalesce(p_correct, row.correct_option) >= coalesce(case when jsonb_typeof(coalesce(p_options, row.options)) = ''array''
                     then jsonb_array_length(coalesce(p_options, row.options)) end, 0) then
      raise exception ''Confirm the correct option before approving'';
    end if;');
  execute def;
end $$;

-- 9) award_contribution_points already exists live with admin guard +
--    dedupe; record it in migrations so it is not DB-only knowledge.
create or replace function public.award_contribution_points(p_report_id uuid, p_points integer)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
declare
  v_uid uuid := auth.uid();
  v_report public.question_reports%rowtype;
  v_balance integer;
begin
  if v_uid is null or not exists (
    select 1 from public.profiles where id = v_uid and coalesce(is_admin, false)
  ) then
    raise exception 'Unauthorized: Admin access required';
  end if;
  if p_points is null or p_points < 1 or p_points > 100 then
    raise exception 'Points must be between 1 and 100';
  end if;
  select * into v_report from public.question_reports
  where id = p_report_id for update;
  if not found then
    raise exception 'Contribution not found';
  end if;
  if v_report.issue_type not like 'Contribution:%' then
    raise exception 'Points can only be awarded for contributions';
  end if;
  if v_report.status = 'dismissed' then
    raise exception 'This contribution was dismissed and cannot earn points';
  end if;
  if v_report.reporter_id is null then
    raise exception 'Guest contribution: the contributor must be logged in to receive points';
  end if;
  begin
    insert into public.points_ledger (user_id, delta, reason, ref_id)
    values (v_report.reporter_id, p_points, 'contribution_award', p_report_id::text);
  exception when unique_violation then
    raise exception 'Points have already been awarded for this contribution';
  end;
  update public.question_reports
  set status = 'resolved', resolved_at = now()
  where id = p_report_id;
  select coalesce(sum(delta), 0)::integer into v_balance
  from public.points_ledger where user_id = v_report.reporter_id;
  return jsonb_build_object(
    'success', true,
    'awarded', p_points,
    'contributor_balance', v_balance
  );
end;
$function$;

-- 10) AI fresh-call quota: atomic reserve on the existing usage table
--     (same pattern as TTS) so parallel requests cannot bypass the daily
--     limit. Returns the new fresh_calls count, or -1 when limit reached.
create or replace function public.increment_ai_fresh_usage(p_user_id uuid, p_day date, p_limit integer)
 returns integer
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare v_count integer;
begin
  insert into public.ai_tutor_daily_usage (user_id, usage_date, fresh_calls, cache_hits, updated_at)
  values (p_user_id, p_day, 1, 0, now())
  on conflict (user_id, usage_date) do update
    set fresh_calls = public.ai_tutor_daily_usage.fresh_calls + 1,
        updated_at = now()
    where public.ai_tutor_daily_usage.fresh_calls < p_limit
  returning fresh_calls into v_count;
  return coalesce(v_count, -1);
end $function$;
revoke all on function public.increment_ai_fresh_usage(uuid, date, integer) from public, anon, authenticated;

-- 11) Mobile password login throttling: per-phone attempt counter.
create table if not exists public.mobile_auth_attempts (
  phone_hash text primary key,
  fail_count integer not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.mobile_auth_attempts enable row level security;
