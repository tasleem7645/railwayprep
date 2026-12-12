-- Admin pending urgency: real pending counts + oldest-first urgent items,
-- admin bell notification when new pending work arrives, daily summary.
-- Admin = JWT email (existing pattern). No student data leaves the admin gate.

create or replace function public.admin_pending_summary()
returns jsonb language plpgsql security definer set search_path = public as $$
declare result jsonb;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  with items as (
    select 'payment'::text kind, p.id::text ref,
      ('UPI payment ₹' || p.amount || ' — ' || coalesce(p.plan_key,'Pass Pro')) title,
      coalesce(p.user_email,'') detail, p.created_at,
      extract(epoch from (now() - p.created_at)) / 3600.0 age_hours
    from pass_pro_payments p where p.status = 'pending'
    union all
    select case when r.issue_type like 'Contribution:%' then 'contribution' else 'report' end,
      r.id::text,
      case when r.issue_type like 'Contribution:%' then 'Student contribution to review'
           else 'Question error report' end,
      coalesce(r.issue_type,'') , r.created_at,
      extract(epoch from (now() - r.created_at)) / 3600.0
    from question_reports r where r.status = 'open'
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
end $$;
revoke all on function public.admin_pending_summary() from public, anon;
grant execute on function public.admin_pending_summary() to authenticated;

-- Bell alert to the admin account (user_notifications, deduped per item).
create or replace function public.notify_admin_pending(p_kind text, p_ref text, p_title text, p_body text)
returns void language plpgsql security definer set search_path = public as $$
declare admin_id uuid;
begin
  select id into admin_id from profiles where email = 'mdtasleem7645@gmail.com' limit 1;
  if admin_id is null then return; end if;
  insert into user_notifications(user_id, kind, title, body, link, dedupe_key)
  values (admin_id, 'admin_pending', p_title, coalesce(p_body,''), '/admin',
          'admin_pending:' || p_kind || ':' || p_ref)
  on conflict (dedupe_key) do nothing;
end $$;
revoke all on function public.notify_admin_pending(text,text,text,text) from public, anon, authenticated;

create or replace function public.trg_admin_pending_alert()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'pass_pro_payments' and new.status = 'pending' then
    perform public.notify_admin_pending('payment', new.id::text,
      'New pending UPI payment ₹' || new.amount,
      'Verify the UTR and approve or reject it in the Admin Panel.');
  elsif tg_table_name = 'question_reports' and new.status = 'open' then
    if new.issue_type like 'Contribution:%' then
      perform public.notify_admin_pending('contribution', new.id::text,
        'New student contribution to review',
        'Approve it and award points from the Admin Panel.');
    else
      perform public.notify_admin_pending('report', new.id::text,
        'New question error report',
        'A student reported a question. Review it in the Admin Panel.');
    end if;
  elsif tg_table_name = 'support_tickets' and new.status = 'open' then
    perform public.notify_admin_pending('support', new.id::text,
      'New support ticket: ' || new.subject,
      'Reply to the student from the Admin Panel support inbox.');
  end if;
  return new;
end $$;
revoke all on function public.trg_admin_pending_alert() from public, anon, authenticated;

drop trigger if exists admin_pending_alert on public.pass_pro_payments;
create trigger admin_pending_alert after insert on public.pass_pro_payments
  for each row execute function public.trg_admin_pending_alert();
drop trigger if exists admin_pending_alert on public.question_reports;
create trigger admin_pending_alert after insert on public.question_reports
  for each row execute function public.trg_admin_pending_alert();
drop trigger if exists admin_pending_alert on public.support_tickets;
create trigger admin_pending_alert after insert on public.support_tickets
  for each row execute function public.trg_admin_pending_alert();

-- Daily pending summary (bell, deduped per IST date) + expiring alerts.
create or replace function public.admin_daily_pending_summary()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  ist_date date := (now() at time zone 'Asia/Kolkata')::date;
  c_payment int; c_report int; c_contrib int; c_support int; c_telegram int;
  c_expiring int; total int; body text;
begin
  select count(*) into c_payment from pass_pro_payments where status='pending';
  select count(*) into c_report from question_reports where status='open' and issue_type not like 'Contribution:%';
  select count(*) into c_contrib from question_reports where status='open' and issue_type like 'Contribution:%';
  select count(*) into c_support from support_tickets where status='open';
  select count(*) into c_telegram from telegram_queue where status='queued';
  select (select count(*) from banner_schedule where active and ends_at > now() and ends_at <= now() + interval '3 days')
       + (select count(*) from coupons where active and expires_at > now() and expires_at <= now() + interval '3 days')
    into c_expiring;
  total := c_payment + c_report + c_contrib + c_support + c_telegram + c_expiring;
  if total > 0 then
    body := concat_ws(' • ',
      case when c_payment > 0 then c_payment || ' UPI payment(s)' end,
      case when c_report > 0 then c_report || ' question report(s)' end,
      case when c_contrib > 0 then c_contrib || ' contribution(s)' end,
      case when c_support > 0 then c_support || ' support ticket(s)' end,
      case when c_telegram > 0 then c_telegram || ' Telegram post(s) queued' end,
      case when c_expiring > 0 then c_expiring || ' banner/coupon expiring soon' end);
    perform public.notify_admin_pending('daily_summary', ist_date::text,
      'Admin pending summary: ' || total || ' item(s) need attention', body);
  end if;
  return jsonb_build_object('date', ist_date, 'total', total,
    'payment', c_payment, 'report', c_report, 'contribution', c_contrib,
    'support', c_support, 'telegram', c_telegram, 'expiring', c_expiring);
end $$;
revoke all on function public.admin_daily_pending_summary() from public, anon, authenticated;

-- 09:00 IST daily = 03:30 UTC.
create extension if not exists pg_cron;
select cron.unschedule(jobid) from cron.job where jobname = 'railwayprep_admin_pending_summary';
select cron.schedule('railwayprep_admin_pending_summary', '30 3 * * *',
  $$select public.admin_daily_pending_summary()$$);
