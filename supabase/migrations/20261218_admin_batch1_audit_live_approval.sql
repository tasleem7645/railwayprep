-- Admin Add-ons Batch 1 — AUDIT LOG COMPLETION (LIVE-APPROVAL ONLY)
-- =====================================================================
-- DO NOT APPLY before the user approves preview/admin-batch1 for live.
-- This file rewrites EXISTING live admin RPCs (same signatures/behaviour,
-- only audit entries added) and adds audit triggers on tables the admin
-- panel writes directly. Applying it changes live backend behaviour, so it
-- is applied together with the live merge, not during preview.
-- Tested 2026-12-18 inside a transaction with rollback (audit entries
-- proven, nothing persisted). See workspace/admin-batch1/REPORT.md.
--
-- Already writing audit entries before this batch (kept as-is):
--   admin_set_membership, admin_bulk_action, admin_manual_payment,
--   admin_rollback_payment, admin_send_notification,
--   admin_credit_wallet_prize, admin_moderate_ai_item,
--   admin_set_contributor_role, AdminAddons insert helper (create_<table>),
--   admin_user_note_save (new in Batch 1 additive migration).
-- Missing before this batch (fixed here):
--   admin_grant_pass, admin_adjust_points, admin_verify_payment
--   (approve/reject/reconcile), admin_review_shift_question,
--   award_contribution_points, and direct table writes: coupon toggle,
--   banner update/delete, CMS create/update/delete, site settings save,
--   support reply/close, question report resolve/dismiss.
-- =====================================================================

-- 1) Pass grant/revoke (old -> new expiry/plan) ------------------------------
create or replace function public.admin_grant_pass(p_user_id uuid, p_days integer)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  new_expiry timestamptz;
  revoking boolean := coalesce(p_days, 0) <= -3650;
  v_old public.profiles%rowtype;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  if p_days is null or p_days < -3650 or p_days > 3650 then raise exception 'invalid days'; end if;
  select * into v_old from public.profiles where id = p_user_id;
  if not found then raise exception 'user not found'; end if;

  if revoking then
    update public.profiles
    set is_pass_pro = false,
        pass_pro_expires_at = now() - interval '1 second',
        paid_until = null,
        pass_pro_plan = 'free',
        pass_source = 'free',
        updated_at = now()
    where id = p_user_id;
    perform public.log_admin('grant_pass', jsonb_build_object(
      'user_id', p_user_id, 'days', p_days, 'revoked', true,
      'old_plan', v_old.pass_pro_plan, 'old_expires_at', v_old.pass_pro_expires_at,
      'new_plan', 'free'));
    return jsonb_build_object('user_id', p_user_id, 'is_pass_pro', false, 'ad_free', false, 'pass_type', 'free');
  end if;

  select greatest(coalesce(pass_pro_expires_at, now()), now()) + make_interval(days => p_days)
    into new_expiry from public.profiles where id = p_user_id;
  if new_expiry is null then raise exception 'user not found'; end if;

  update public.profiles
  set is_pass_pro = (new_expiry > now()),
      pass_pro_expires_at = new_expiry,
      paid_until = case when pass_pro_plan in ('paid', 'maha_pack_vip') and paid_until > now() then paid_until else null end,
      pass_pro_plan = case when new_expiry > now() then 'admin_grant' else 'free' end,
      pass_source = case when new_expiry > now() then 'admin_grant' else pass_source end,
      updated_at = now()
  where id = p_user_id;

  perform public.log_admin('grant_pass', jsonb_build_object(
    'user_id', p_user_id, 'days', p_days, 'revoked', false,
    'old_plan', v_old.pass_pro_plan, 'old_expires_at', v_old.pass_pro_expires_at,
    'new_plan', case when new_expiry > now() then 'admin_grant' else 'free' end,
    'new_expires_at', new_expiry));
  return jsonb_build_object(
    'user_id', p_user_id,
    'pass_pro_expires_at', new_expiry,
    'ad_free', false,
    'pass_type', 'admin_grant'
  );
end $function$;

-- 2) Points adjustment (old -> new balance) ----------------------------------
create or replace function public.admin_adjust_points(p_user_id uuid, p_delta integer, p_reason text default 'admin_adjustment'::text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare bal integer; old_bal integer;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  if p_delta is null or p_delta = 0 or abs(p_delta) > 10000 then raise exception 'invalid delta'; end if;
  select coalesce(sum(delta),0) into old_bal from points_ledger where user_id = p_user_id;
  insert into points_ledger(user_id, delta, reason, ref_id) values (p_user_id, p_delta, coalesce(nullif(p_reason,''),'admin_adjustment'), 'admin');
  select coalesce(sum(delta),0) into bal from points_ledger where user_id = p_user_id;
  perform public.log_admin('adjust_points', jsonb_build_object(
    'user_id', p_user_id, 'delta', p_delta,
    'reason', coalesce(nullif(p_reason,''),'admin_adjustment'),
    'old_balance', old_bal, 'new_balance', bal));
  return jsonb_build_object('user_id', p_user_id, 'balance', bal);
end $function$;

-- 3) Payment approve / reject / reconcile (old -> new status) ----------------
create or replace function public.admin_verify_payment(p_payment_id uuid, p_approve boolean)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
declare
  v_payment record;
  v_expiry timestamptz;
begin
  if not public.is_admin_jwt() then
    raise exception 'Unauthorized: Admin access required';
  end if;

  select * into v_payment from public.pass_pro_payments where id = p_payment_id;
  if not found then
    raise exception 'Payment record not found';
  end if;

  if p_approve then
    v_expiry := now() + case
      when coalesce(v_payment.plan_key, 'pass_pro_annual') = 'cbat_express_15d' then interval '15 days'
      else interval '547 days'
    end;

    update public.pass_pro_payments
    set status = 'approved', verified_at = now()
    where id = p_payment_id;

    update public.profiles
    set is_pass_pro = true,
        pass_pro_plan = 'paid',
        pass_source = 'paid',
        pass_pro_expires_at = v_expiry,
        paid_until = v_expiry,
        updated_at = now()
    where id = v_payment.user_id;

    perform public._deduct_wallet_for_payment(p_payment_id);
  else
    update public.pass_pro_payments
    set status = 'rejected', verified_at = now()
    where id = p_payment_id;
  end if;

  perform public.log_admin(
    case when p_approve then 'payment_approve' else 'payment_reject' end,
    jsonb_build_object(
      'payment_id', p_payment_id, 'user_id', v_payment.user_id,
      'email', v_payment.user_email, 'amount', v_payment.amount,
      'plan_key', v_payment.plan_key,
      'old_status', v_payment.status,
      'new_status', case when p_approve then 'approved' else 'rejected' end,
      'paid_but_not_activated', coalesce(v_payment.utr_or_payment_id, '') like 'pay\_%',
      'new_expires_at', case when p_approve then v_expiry end));
  return jsonb_build_object('success', true, 'status', case when p_approve then 'approved' else 'rejected' end);
end $function$;

-- 4) Shift question review ----------------------------------------------------
create or replace function public.admin_review_shift_question(p_id uuid, p_action text, p_points integer default 10, p_question text default null::text, p_options jsonb default null::jsonb, p_correct integer default null::integer, p_note text default ''::text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
declare
  row public.shift_question_submissions%rowtype;
  pts int;
  role_sync jsonb := '{}'::jsonb;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  select * into row from public.shift_question_submissions where id = p_id for update;
  if not found then raise exception 'submission not found'; end if;
  if row.status not in ('pending','duplicate') then
    raise exception 'already reviewed (%)', row.status;
  end if;
  if p_action = 'approve' then
    if coalesce(case when jsonb_typeof(coalesce(p_options, row.options)) = 'array'
                     then jsonb_array_length(coalesce(p_options, row.options)) end, 0) < 2 then
      raise exception 'Add at least 2 options before approving';
    end if;
    if coalesce(p_correct, row.correct_option) is null
       or coalesce(p_correct, row.correct_option) < 0
       or coalesce(p_correct, row.correct_option) >= coalesce(case when jsonb_typeof(coalesce(p_options, row.options)) = 'array'
                     then jsonb_array_length(coalesce(p_options, row.options)) end, 0) then
      raise exception 'Confirm the correct option before approving';
    end if;
    pts := least(greatest(coalesce(p_points,10),0),100);
    update public.shift_question_submissions set
      status = 'approved', reward_points = pts, reviewed_at = now(),
      admin_note = coalesce(p_note,''),
      question_text = coalesce(nullif(trim(p_question),''), question_text),
      options = coalesce(p_options, options),
      correct_option = coalesce(p_correct, correct_option)
    where id = p_id;
    if pts > 0 then
      insert into public.points_ledger(user_id, delta, reason, ref_id)
      values (row.user_id, pts, 'shift_question', 'shiftq:' || p_id::text);
    end if;
    role_sync := public.sync_contributor_role(row.user_id, true);
    insert into public.user_notifications(user_id, kind, title, body, link, dedupe_key)
    values (row.user_id, 'shift_question_approved',
      'Your shift question was approved — +' || pts || ' points',
      row.exam || ' • ' || row.exam_date || ' • ' || row.shift ||
        '. It is now part of the Expected Test with your credit. Current role: ' ||
        coalesce(role_sync->>'role_label','Contributor') || '.',
      '/shift-questions', 'shiftq_approved:' || p_id::text)
    on conflict (dedupe_key) do nothing;
  elsif p_action = 'reject' then
    update public.shift_question_submissions set status = 'rejected', reviewed_at = now(),
      admin_note = coalesce(p_note,'') where id = p_id;
  else
    raise exception 'unknown action';
  end if;
  perform public.log_admin('review_shift_question', jsonb_build_object(
    'submission_id', p_id, 'user_id', row.user_id, 'action', p_action,
    'old_status', row.status,
    'new_status', case when p_action = 'approve' then 'approved' else 'rejected' end,
    'points', coalesce(pts, 0), 'exam', row.exam));
  return jsonb_build_object('ok', true, 'action', p_action, 'contributor', role_sync);
end $function$;

-- 5) Contribution points award -------------------------------------------------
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
  -- The question_reports audit trigger would double-log this status change;
  -- this RPC writes its own richer entry below.
  perform set_config('app.audit_skip', '1', true);
  update public.question_reports
  set status = 'resolved', resolved_at = now()
  where id = p_report_id;
  perform set_config('app.audit_skip', '', true);
  select coalesce(sum(delta), 0)::integer into v_balance
  from public.points_ledger where user_id = v_report.reporter_id;
  perform public.log_admin('award_contribution_points', jsonb_build_object(
    'report_id', p_report_id, 'user_id', v_report.reporter_id,
    'points', p_points, 'old_status', v_report.status, 'new_status', 'resolved',
    'new_balance', v_balance));
  return jsonb_build_object(
    'success', true,
    'awarded', p_points,
    'contributor_balance', v_balance
  );
end;
$function$;

-- 6) Membership: enrich existing entry with old plan/expiry -------------------
create or replace function public.admin_set_membership(p_user_id uuid, p_days integer default 0, p_plan text default 'admin_grant'::text, p_ad_free boolean default false, p_note text default ''::text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v_prof public.profiles%rowtype;
  v_plan text := lower(trim(coalesce(p_plan, 'admin_grant')));
  v_expiry timestamptz;
  v_paid_until timestamptz;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  if v_plan not in ('free', 'admin_grant', 'paid', 'maha_pack_vip', 'points', 'coupon', 'referral_trial') then
    raise exception 'invalid membership plan: %', v_plan;
  end if;
  if p_days is null or p_days < -3650 or p_days > 3650 then
    raise exception 'invalid validity days';
  end if;

  select * into v_prof from public.profiles where id = p_user_id for update;
  if not found then raise exception 'user not found'; end if;

  if v_plan = 'free' or p_days <= -3650 then
    update public.profiles
    set is_pass_pro = false,
        pass_pro_plan = 'free',
        pass_source = 'free',
        pass_pro_expires_at = now() - interval '1 second',
        paid_until = null,
        updated_at = now()
    where id = p_user_id;

    perform public.log_admin('set_membership', jsonb_build_object(
      'user_id', p_user_id, 'plan', 'free', 'ad_free', false, 'note', coalesce(p_note, ''),
      'old_plan', v_prof.pass_pro_plan, 'old_expires_at', v_prof.pass_pro_expires_at,
      'new_plan', 'free'
    ));
    return jsonb_build_object('ok', true, 'user_id', p_user_id, 'plan', 'free', 'is_pass_pro', false, 'ad_free', false);
  end if;

  if p_days = 0 then
    v_expiry := case
      when coalesce(v_prof.is_pass_pro, false) and (v_prof.pass_pro_expires_at is null or v_prof.pass_pro_expires_at > now())
        then v_prof.pass_pro_expires_at
      else now() + interval '365 days'
    end;
  else
    v_expiry := greatest(coalesce(v_prof.pass_pro_expires_at, now()), now()) + make_interval(days => p_days);
  end if;

  if coalesce(p_ad_free, false) then
    v_paid_until := coalesce(v_expiry, now() + interval '3650 days');
  else
    v_paid_until := case
      when v_plan in ('paid', 'maha_pack_vip') then '1970-01-01T00:00:00Z'::timestamptz
      else null
    end;
  end if;

  update public.profiles
  set is_pass_pro = (v_expiry is null or v_expiry > now()),
      pass_pro_expires_at = v_expiry,
      pass_pro_plan = v_plan,
      pass_source = v_plan,
      paid_until = v_paid_until,
      updated_at = now()
  where id = p_user_id;

  perform public.log_admin('set_membership', jsonb_build_object(
    'user_id', p_user_id,
    'plan', v_plan,
    'days', p_days,
    'ad_free', coalesce(p_ad_free, false),
    'expires_at', v_expiry,
    'note', coalesce(p_note, ''),
    'old_plan', v_prof.pass_pro_plan,
    'old_expires_at', v_prof.pass_pro_expires_at,
    'new_plan', v_plan,
    'new_expires_at', v_expiry
  ));

  return jsonb_build_object(
    'ok', true,
    'user_id', p_user_id,
    'plan', v_plan,
    'is_pass_pro', (v_expiry is null or v_expiry > now()),
    'pass_pro_expires_at', v_expiry,
    'paid_until', v_paid_until,
    'ad_free', coalesce(p_ad_free, false)
  );
end $function$;

-- 7) Bulk action: enrich with title + target user ids -------------------------
create or replace function public.admin_bulk_action(p_user_ids uuid[], p_action text, p_value integer default 0, p_plan text default 'admin_grant'::text, p_ad_free boolean default false, p_title text default ''::text, p_body text default ''::text, p_link text default null::text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v_action text := lower(trim(coalesce(p_action, '')));
  v_uid uuid;
  v_count integer := 0;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  if p_user_ids is null or array_length(p_user_ids, 1) is null or array_length(p_user_ids, 1) = 0 then
    raise exception 'select at least 1 user';
  end if;
  if array_length(p_user_ids, 1) > 250 then
    raise exception 'maximum 250 users per bulk batch';
  end if;

  if v_action = 'add_points' then
    if coalesce(p_value, 0) = 0 or p_value < -5000 or p_value > 5000 then
      raise exception 'invalid points delta';
    end if;
    foreach v_uid in array p_user_ids loop
      insert into public.points_ledger (user_id, delta, reason, ref_id)
      values (v_uid, p_value, 'admin_bulk_bonus', 'bulk_' || gen_random_uuid()::text);
      v_count := v_count + 1;
    end loop;

  elsif v_action = 'grant_pass' then
    foreach v_uid in array p_user_ids loop
      perform public.admin_set_membership(v_uid, coalesce(p_value, 30), coalesce(p_plan, 'admin_grant'), coalesce(p_ad_free, false), 'bulk_grant');
      v_count := v_count + 1;
    end loop;

  elsif v_action = 'revoke_pass' then
    foreach v_uid in array p_user_ids loop
      perform public.admin_set_membership(v_uid, -3650, 'free', false, 'bulk_revoke');
      v_count := v_count + 1;
    end loop;

  elsif v_action = 'notify' then
    if coalesce(trim(p_title), '') = '' then raise exception 'notification title required'; end if;
    foreach v_uid in array p_user_ids loop
      insert into public.user_notifications (user_id, kind, title, body, link, dedupe_key)
      values (
        v_uid,
        'admin_personal',
        trim(p_title),
        coalesce(p_body, ''),
        nullif(trim(coalesce(p_link, '')), ''),
        'bulk_' || gen_random_uuid()::text
      );
      v_count := v_count + 1;
    end loop;

  else
    raise exception 'unknown bulk action: %', v_action;
  end if;

  perform public.log_admin('bulk_action', jsonb_build_object(
    'action', v_action, 'count', v_count, 'value', p_value, 'plan', p_plan,
    'ad_free', p_ad_free, 'title', nullif(trim(coalesce(p_title, '')), ''),
    'user_id', case when array_length(p_user_ids, 1) = 1 then p_user_ids[1] end,
    'user_ids', to_jsonb(p_user_ids)));
  return jsonb_build_object('ok', true, 'action', v_action, 'affected', v_count);
end $function$;

-- 8) Audit triggers for direct admin table writes ------------------------------
-- Fires only for the admin JWT; student writes (support tickets, reports)
-- never create audit entries. Insert on coupons/banner_schedule is excluded
-- because the AdminAddons insert helper already logs create_<table>.
create or replace function public.admin_audit_trigger()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_old jsonb;
  v_new jsonb;
  v_action text;
  v_user_id uuid;
begin
  if not public.is_admin_jwt() then
    return coalesce(new, old);
  end if;
  if coalesce(current_setting('app.audit_skip', true), '') = '1' then
    return coalesce(new, old);
  end if;
  -- Support reply auto-message is inserted by the ticket-update trigger;
  -- the support_ticket_update entry already covers that admin action.
  if tg_table_name = 'support_ticket_messages' and pg_trigger_depth() > 1 then
    return new;
  end if;
  -- Sanitised row snapshots: drop long/private text bodies.
  if tg_op in ('UPDATE', 'DELETE') then
    v_old := to_jsonb(old) - 'body' - 'message' - 'screenshot_url' - 'meta';
    if v_old ? 'admin_reply' then
      v_old := jsonb_set(v_old, '{admin_reply}',
        to_jsonb(left(coalesce(v_old->>'admin_reply', ''), 200)));
    end if;
    if v_old ? 'value' then
      v_old := jsonb_set(v_old, '{value}',
        to_jsonb(left(coalesce(v_old->>'value', ''), 400)));
    end if;
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    v_new := to_jsonb(new) - 'body' - 'message' - 'screenshot_url' - 'meta';
    if v_new ? 'admin_reply' then
      v_new := jsonb_set(v_new, '{admin_reply}',
        to_jsonb(left(coalesce(v_new->>'admin_reply', ''), 200)));
    end if;
    if v_new ? 'value' then
      v_new := jsonb_set(v_new, '{value}',
        to_jsonb(left(coalesce(v_new->>'value', ''), 400)));
    end if;
  end if;
  v_user_id := nullif(coalesce(v_new->>'user_id', v_old->>'user_id',
                               v_new->>'reporter_id', v_old->>'reporter_id'), '')::uuid;
  v_action := case tg_table_name
    when 'coupons' then 'coupon'
    when 'banner_schedule' then 'banner'
    when 'cms_content' then 'cms'
    when 'site_settings' then 'settings'
    when 'support_tickets' then 'support_ticket'
    when 'support_ticket_messages' then 'support_reply'
    when 'question_reports' then 'question_report'
    else tg_table_name
  end || '_' || lower(tg_op);
  insert into public.admin_activity_log(action, detail, actor)
  values (v_action,
          jsonb_build_object('table', tg_table_name, 'op', tg_op,
                             'user_id', v_user_id, 'old', v_old, 'new', v_new),
          auth.uid());
  return coalesce(new, old);
end $function$;

drop trigger if exists trg_audit_coupons on public.coupons;
create trigger trg_audit_coupons after update or delete on public.coupons
  for each row execute function public.admin_audit_trigger();

drop trigger if exists trg_audit_banner on public.banner_schedule;
create trigger trg_audit_banner after update or delete on public.banner_schedule
  for each row execute function public.admin_audit_trigger();

drop trigger if exists trg_audit_cms on public.cms_content;
create trigger trg_audit_cms after insert or update or delete on public.cms_content
  for each row execute function public.admin_audit_trigger();

drop trigger if exists trg_audit_settings on public.site_settings;
create trigger trg_audit_settings after insert or update on public.site_settings
  for each row execute function public.admin_audit_trigger();

drop trigger if exists trg_audit_support_tickets on public.support_tickets;
create trigger trg_audit_support_tickets after update on public.support_tickets
  for each row execute function public.admin_audit_trigger();

drop trigger if exists trg_audit_support_messages on public.support_ticket_messages;
create trigger trg_audit_support_messages after insert on public.support_ticket_messages
  for each row execute function public.admin_audit_trigger();

drop trigger if exists trg_audit_question_reports on public.question_reports;
create trigger trg_audit_question_reports after update on public.question_reports
  for each row execute function public.admin_audit_trigger();
