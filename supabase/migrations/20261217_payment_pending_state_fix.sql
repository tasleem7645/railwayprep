-- Payment pending-state fix (2026-12-17)
-- Problem: a Razorpay row is inserted as `pending` when the order is created,
-- before checkout opens. Abandoned/failed checkouts therefore sat forever in
-- admin as actionable "Pending Approvals" with Approve/Reject, inflated every
-- pending count, and showed `UTR: order_order_…` (double prefix).
-- This migration: (1) fixes stored double-prefix references, (2) expires old
-- abandoned checkout attempts, (3) makes admin counts/queues count only
-- payments that need action (manual UTR verification or paid-but-not-
-- activated), (4) guards admin_verify_payment so an abandoned checkout can
-- never be approved/rejected, and preserves remaining Pass days on approve.
-- Captured payments still activate from expired/failed via verify/webhook.

-- 1) Backfill double `order_order_…` references to the real Order ID.
update public.pass_pro_payments
set utr_or_payment_id = razorpay_order_id
where razorpay_order_id is not null
  and utr_or_payment_id = 'order_' || razorpay_order_id;

-- 2) Expire abandoned checkout attempts older than 30 minutes
--    (order created, no payment id, never paid).
update public.pass_pro_payments
set status = 'expired',
    notes = coalesce(notes || ' | ', '') || 'Checkout not completed — auto-expired'
where status = 'pending'
  and coalesce(payment_method, '') = 'razorpay'
  and coalesce(utr_or_payment_id, '') like 'order\_%'
  and created_at < now() - interval '30 minutes';

create index if not exists pass_pro_payments_status_created_idx
  on public.pass_pro_payments (status, created_at desc);

-- 3) Pending summary: payment items only when admin action is needed.
create or replace function public.admin_pending_summary()
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare result jsonb;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  with items as (
    select 'payment'::text kind, p.id::text ref,
      ('Payment needs action ₹' || p.amount || ' — ' || coalesce(p.plan_key,'Pass Pro')) title,
      coalesce(p.user_email,'') detail, p.created_at,
      extract(epoch from (now() - p.created_at)) / 3600.0 age_hours
    from pass_pro_payments p
    where p.status = 'pending'
      and not (coalesce(p.payment_method,'') = 'razorpay'
               and coalesce(p.utr_or_payment_id,'') like 'order\_%')
    union all
    select case when r.issue_type like 'Contribution:%' then 'contribution' else 'report' end,
      r.id::text,
      case when r.issue_type like 'Contribution:%' then 'Student contribution to review'
           else 'Question error report' end,
      coalesce(r.issue_type,'') , r.created_at,
      extract(epoch from (now() - r.created_at)) / 3600.0
    from question_reports r where r.status = 'open'
    union all
    select 'shift_question', s.id::text,
      ('Exam-day shift question — ' || s.exam || ' ' || s.shift),
      (s.exam_date::text || ' • ' || s.subject || ' • by ' || s.display_name),
      s.created_at, extract(epoch from (now() - s.created_at)) / 3600.0
    from shift_question_submissions s where s.status = 'pending'
    union all
    select 'support', s.id::text, ('Support: ' || s.subject), coalesce(s.email,''),
      s.created_at, extract(epoch from (now() - s.created_at)) / 3600.0
    from support_tickets s where s.status = 'open'
    union all
    select 'telegram', t.id::text, ('Telegram post queued — ' || t.channel),
      left(t.message, 80), t.created_at,
      extract(epoch from (now() - t.created_at)) / 3600.0
    from telegram_queue t where t.status = 'queued'
    union all
    select 'banner_expiring', b.id::text, ('Banner expiring — ' || b.title),
      ('Ends ' || to_char(b.ends_at at time zone 'Asia/Kolkata','DD Mon, HH12:MI AM') || ' IST'),
      b.ends_at, -extract(epoch from (b.ends_at - now())) / 3600.0
    from banner_schedule b
    where b.active and b.ends_at is not null and b.ends_at > now()
      and b.ends_at <= now() + interval '3 days'
    union all
    select 'coupon_expiring', c.code, ('Coupon expiring — ' || c.code),
      ('Ends ' || to_char(c.expires_at at time zone 'Asia/Kolkata','DD Mon, HH12:MI AM') || ' IST'),
      c.expires_at, -extract(epoch from (c.expires_at - now())) / 3600.0
    from coupons c
    where c.active and c.expires_at is not null and c.expires_at > now()
      and c.expires_at <= now() + interval '3 days'
  ), tagged as (
    select *, case
      when kind in ('banner_expiring','coupon_expiring') then
        case when -age_hours <= 24 then 'critical' else 'urgent' end
      when kind = 'payment' and age_hours >= 24 then 'critical'
      when kind = 'shift_question' and age_hours >= 6 then 'critical'
      when kind = 'shift_question' then 'urgent'
      when age_hours >= 48 then 'critical'
      when age_hours >= 12 then 'urgent'
      else 'pending' end urgency
    from items
  )
  select jsonb_build_object(
    'total', (select count(*) from tagged),
    'critical', (select count(*) from tagged where urgency = 'critical'),
    'urgent', (select count(*) from tagged where urgency = 'urgent'),
    'counts', jsonb_build_object(
      'payment', (select count(*) from tagged where kind='payment'),
      'report', (select count(*) from tagged where kind='report'),
      'contribution', (select count(*) from tagged where kind='contribution'),
      'shift_question', (select count(*) from tagged where kind='shift_question'),
      'support', (select count(*) from tagged where kind='support'),
      'telegram', (select count(*) from tagged where kind='telegram'),
      'banner_expiring', (select count(*) from tagged where kind='banner_expiring'),
      'coupon_expiring', (select count(*) from tagged where kind='coupon_expiring')
    ),
    'oldest_hours', coalesce((select max(age_hours) from tagged where age_hours > 0), 0),
    'items', coalesce((select jsonb_agg(x) from (
        select kind, ref, title, detail, created_at,
               round(age_hours::numeric, 1) as age_hours, urgency
        from tagged
        order by case urgency when 'critical' then 0 when 'urgent' then 1 else 2 end,
                 age_hours desc
        limit 30) x), '[]'::jsonb)
  ) into result;
  return result;
end $function$;

-- 4) Dashboard stats: pending_payments counts actionable rows only.
--    (Body copied from live definition; only the pending predicate changes.
--     Admin guard kept exactly as live.)
do $$
declare def text;
begin
  select pg_get_functiondef(p.oid) into def
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'admin_dashboard_stats';
  if def is null then raise exception 'admin_dashboard_stats not found'; end if;
  def := replace(def,
    '(select count(*) from pass_pro_payments where status=''pending'')',
    '(select count(*) from pass_pro_payments where status=''pending'' and not (coalesce(payment_method,'''') = ''razorpay'' and coalesce(utr_or_payment_id,'''') like ''order\_%''))');
  execute def;
end $$;

-- 5) Drilldown: pending_payments lists actionable rows only, and returns the
--    Razorpay order id so the UI can label Order ID vs Payment ID vs UTR.
do $$
declare def text;
begin
  select pg_get_functiondef(p.oid) into def
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = 'admin_metric_drilldown';
  if def is null then raise exception 'admin_metric_drilldown not found'; end if;
  def := replace(def,
    'select id, user_id, user_email, amount, plan_key, payment_method, utr_or_payment_id, status, created_at, verified_at',
    'select id, user_id, user_email, amount, plan_key, payment_method, utr_or_payment_id, razorpay_order_id, status, created_at, verified_at');
  def := replace(def,
    'and (m <> ''pending_payments'' or status = ''pending'')',
    'and (m <> ''pending_payments'' or (status = ''pending'' and not (coalesce(payment_method,'''') = ''razorpay'' and coalesce(utr_or_payment_id,'''') like ''order\_%'')))');
  execute def;
end $$;

-- 6) Admin verify: only actionable pending rows can be approved/rejected;
--    approving extends from the current paid expiry (remaining days survive,
--    matching verify-razorpay-payment) instead of resetting from today.
create or replace function public.admin_verify_payment(p_payment_id uuid, p_approve boolean)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
declare
  v_payment record;
  v_expiry timestamptz;
  v_paid_until timestamptz;
begin
  if not public.is_admin_jwt() then
    raise exception 'Unauthorized: Admin access required';
  end if;

  select * into v_payment from public.pass_pro_payments where id = p_payment_id;
  if not found then
    raise exception 'Payment record not found';
  end if;

  if v_payment.status <> 'pending'
     or (coalesce(v_payment.payment_method,'') = 'razorpay'
         and coalesce(v_payment.utr_or_payment_id,'') like 'order\_%') then
    raise exception 'This is not a payment awaiting verification (incomplete checkout or already processed). No action needed.';
  end if;

  if p_approve then
    select paid_until into v_paid_until from public.profiles where id = v_payment.user_id;
    v_expiry := greatest(now(), coalesce(v_paid_until, now())) + case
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

  return jsonb_build_object('success', true, 'status', case when p_approve then 'approved' else 'rejected' end);
end $function$;

-- 7) Coupon burn guard: redeeming a checkout-discount coupon in the bell
--    box previously consumed it (redemption row + used_count) while
--    granting nothing, so checkout then rejected it as already used.
create or replace function public.redeem_coupon(p_code text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare c coupons; uid uuid := auth.uid(); was_paid boolean;
begin
  if uid is null then raise exception 'login required'; end if;
  select * into c from coupons where upper(code)=upper(trim(p_code)) and active
    and (expires_at is null or expires_at>now()) and (max_uses is null or used_count<max_uses) for update;
  if not found then raise exception 'invalid or expired coupon'; end if;
  if c.kind = 'discount' then
    raise exception 'This is a checkout discount code. Apply it on the Pass Pro payment page — it has not been used.';
  end if;
  if exists(select 1 from coupon_redemptions where user_id=uid and code=c.code) then raise exception 'coupon already used'; end if;
  insert into coupon_redemptions(user_id,code) values(uid,c.code);
  update coupons set used_count=used_count+1 where code=c.code;
  if c.kind='free_days' then
    select (pass_source='paid' and coalesce(pass_pro_expires_at,now())>now()) into was_paid from profiles where id=uid;
    update profiles set is_pass_pro=true,
      pass_pro_expires_at=greatest(coalesce(pass_pro_expires_at,now()),now())+make_interval(days=>c.value),
      pass_source=case when was_paid then 'paid' else 'coupon' end,
      pass_pro_plan=case when was_paid then pass_pro_plan else 'coupon' end
      where id=uid;
  elsif c.kind='points' then
    insert into points_ledger(user_id,delta,reason,ref_id) values(uid,c.value,'coupon',c.code);
  end if;
  return jsonb_build_object('ok',true,'kind',c.kind,'value',c.value);
end $function$;
