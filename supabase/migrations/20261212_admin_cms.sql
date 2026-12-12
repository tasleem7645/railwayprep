-- Admin Panel + CMS: site settings, CMS content, admin stats/actions.
-- Admin identity matches existing pattern: JWT email check.
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid
);
alter table public.site_settings enable row level security;
drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read on public.site_settings for select using (true);
drop policy if exists site_settings_admin_write on public.site_settings;
create policy site_settings_admin_write on public.site_settings for all
  using ((auth.jwt() ->> 'email') = 'mdtasleem7645@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'mdtasleem7645@gmail.com');

create table if not exists public.cms_content (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('daily_quiz','current_affairs','note','banner','notification')),
  title text not null,
  body jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft','published')),
  publish_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid
);
alter table public.cms_content enable row level security;
drop policy if exists cms_public_read on public.cms_content;
create policy cms_public_read on public.cms_content for select using (status = 'published');
drop policy if exists cms_admin_all on public.cms_content;
create policy cms_admin_all on public.cms_content for all
  using ((auth.jwt() ->> 'email') = 'mdtasleem7645@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'mdtasleem7645@gmail.com');

create or replace function public.admin_dashboard_stats()
returns jsonb language plpgsql security definer set search_path = public as $$
declare result jsonb;
begin
  if (auth.jwt() ->> 'email') is distinct from 'mdtasleem7645@gmail.com' then
    raise exception 'admin only';
  end if;
  select jsonb_build_object(
    'users', (select count(*) from profiles),
    'pass_pro_users', (select count(*) from profiles where is_pass_pro and (pass_pro_expires_at is null or pass_pro_expires_at > now())),
    'tests_attempted', (select count(*) from test_attempts),
    'tests_today', (select count(*) from test_attempts where created_at >= date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'),
    'sales_inr', coalesce((select sum(amount) from pass_pro_payments where status in ('approved','verified')),0),
    'pending_payments', (select count(*) from pass_pro_payments where status='pending'),
    'points_issued', coalesce((select sum(delta) from points_ledger where delta>0),0),
    'points_balance_total', coalesce((select sum(delta) from points_ledger),0),
    'open_reports', (select count(*) from question_reports where status='open' and issue_type not like 'Contribution:%'),
    'open_contributions', (select count(*) from question_reports where status='open' and issue_type like 'Contribution:%'),
    'answer_key_entries', (select count(*) from answer_key_shift_entries),
    'exam_preferences', coalesce((select jsonb_object_agg(pref, cnt) from (
        select pref, count(*) cnt from profiles, jsonb_array_elements_text(coalesce(exam_preferences,'[]'::jsonb)) pref group by pref
      ) s),'{}'::jsonb),
    'answer_key_by_exam', coalesce((select jsonb_object_agg(exam_preset, cnt) from (
        select coalesce(exam_preset,'unknown') exam_preset, count(*) cnt from answer_key_shift_entries group by 1
      ) s),'{}'::jsonb)
  ) into result;
  return result;
end $$;
revoke all on function public.admin_dashboard_stats() from public, anon;
grant execute on function public.admin_dashboard_stats() to authenticated;

create or replace function public.admin_grant_pass(p_user_id uuid, p_days integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare new_expiry timestamptz;
begin
  if (auth.jwt() ->> 'email') is distinct from 'mdtasleem7645@gmail.com' then raise exception 'admin only'; end if;
  if p_days is null or p_days < -3650 or p_days > 3650 then raise exception 'invalid days'; end if;
  select greatest(coalesce(pass_pro_expires_at, now()), now()) + make_interval(days => p_days)
    into new_expiry from profiles where id = p_user_id;
  if new_expiry is null then raise exception 'user not found'; end if;
  update profiles set
    is_pass_pro = (new_expiry > now()),
    pass_pro_expires_at = new_expiry,
    pass_pro_plan = case when new_expiry > now() then 'paid' else 'free' end,
    pass_source = case when new_expiry > now() then 'admin_grant' else pass_source end,
    updated_at = now()
  where id = p_user_id;
  return jsonb_build_object('user_id', p_user_id, 'pass_pro_expires_at', new_expiry);
end $$;
revoke all on function public.admin_grant_pass(uuid, integer) from public, anon;
grant execute on function public.admin_grant_pass(uuid, integer) to authenticated;

create or replace function public.admin_adjust_points(p_user_id uuid, p_delta integer, p_reason text default 'admin_adjustment')
returns jsonb language plpgsql security definer set search_path = public as $$
declare bal integer;
begin
  if (auth.jwt() ->> 'email') is distinct from 'mdtasleem7645@gmail.com' then raise exception 'admin only'; end if;
  if p_delta is null or p_delta = 0 or abs(p_delta) > 10000 then raise exception 'invalid delta'; end if;
  insert into points_ledger(user_id, delta, reason, ref_id) values (p_user_id, p_delta, coalesce(nullif(p_reason,''),'admin_adjustment'), 'admin');
  select coalesce(sum(delta),0) into bal from points_ledger where user_id = p_user_id;
  return jsonb_build_object('user_id', p_user_id, 'balance', bal);
end $$;
revoke all on function public.admin_adjust_points(uuid, integer, text) from public, anon;
grant execute on function public.admin_adjust_points(uuid, integer, text) to authenticated;
