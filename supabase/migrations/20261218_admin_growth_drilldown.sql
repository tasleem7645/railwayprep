-- Admin Growth Funnel clickable drill-down (2026-12-18).
-- Additive + inert for the live site: one new admin-only RPC that returns
-- the actual records behind every Growth Funnel card / funnel step / row,
-- using exactly the same definitions as admin_growth_funnel and
-- admin_growth_batch2 so drill-down counts match the numbers clicked.
-- p_days: 7/30/90, 0 = all time (revenue today/month and expiring ignore it).
-- Row shape: {kind, user_id, full_name, email, title, subtitle, detail,
--             amount, status, badge, created_at, action_metric, action_filter}

create or replace function public.admin_growth_drilldown(
  p_metric text,
  p_filter text default null,
  p_days integer default 0
)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_from timestamptz := case when coalesce(p_days, 0) <= 0
                             then 'epoch'::timestamptz
                             else now() - make_interval(days => p_days) end;
  v_rows jsonb := '[]'::jsonb;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;

  -- ---------- user-list metrics ----------
  if p_metric in ('growth_signups', 'growth_stage_goal', 'growth_ref_signups',
                  'growth_ref_test', 'growth_ref_pro', 'growth_expiring') then
    select coalesce(jsonb_agg(s.x order by s.created_at desc), '[]'::jsonb) into v_rows from (
      select jsonb_build_object(
        'kind', 'user', 'user_id', p.id, 'full_name', p.full_name, 'email', p.email,
        'title', coalesce(nullif(p.full_name, ''), 'Student'),
        'subtitle', p.email,
        'detail', concat_ws(' · ',
          case when p.is_pass_pro then 'PRO' else 'Free' end,
          nullif(array_to_string(coalesce((select array_agg(e) from jsonb_array_elements_text(coalesce(p.exam_preferences, '[]'::jsonb)) e), '{}'), ', '), ''),
          case when p.referred_by is not null then 'via invite' end,
          case when p_metric = 'growth_expiring'
               then 'expires ' || to_char(coalesce(p.paid_until, p.pass_pro_expires_at) at time zone 'Asia/Kolkata', 'DD Mon YYYY') end),
        'badge', case when p.is_pass_pro then coalesce(p.pass_pro_plan, 'PRO') else 'free' end,
        'created_at', p.created_at
      ) as x, p.created_at
      from public.profiles p
      where case
        when p_metric = 'growth_signups' then p.created_at >= v_from
        when p_metric = 'growth_stage_goal' then p.created_at >= v_from
          and jsonb_array_length(coalesce(p.exam_preferences, '[]'::jsonb)) > 0
        when p_metric = 'growth_ref_signups' then p.referred_by is not null and p.created_at >= v_from
        when p_metric = 'growth_ref_test' then p.referred_by is not null and p.created_at >= v_from
          and exists (select 1 from public.test_attempts t where t.user_id = p.id)
        when p_metric = 'growth_ref_pro' then p.referred_by is not null and p.created_at >= v_from and p.is_pass_pro
        when p_metric = 'growth_expiring' then p.is_pass_pro
          and coalesce(p.paid_until, p.pass_pro_expires_at) between now() and now() + interval '30 days'
        else false end
      order by p.created_at desc
      limit 200
    ) s;

  elsif p_metric in ('growth_activation', 'growth_stage_attempted') then
    select coalesce(jsonb_agg(s.x order by s.created_at desc), '[]'::jsonb) into v_rows from (
      select jsonb_build_object(
        'kind', 'user', 'user_id', p.id, 'full_name', p.full_name, 'email', p.email,
        'title', coalesce(nullif(p.full_name, ''), 'Student'), 'subtitle', p.email,
        'detail', count(t.id) || ' test attempt(s) in period · last ' ||
                  to_char(max(t.created_at) at time zone 'Asia/Kolkata', 'DD Mon, HH12:MI AM'),
        'badge', case when p.is_pass_pro then coalesce(p.pass_pro_plan, 'PRO') else 'free' end,
        'created_at', max(t.created_at)
      ) as x, max(t.created_at) as created_at
      from public.test_attempts t
      join public.profiles p on p.id = t.user_id
      where t.created_at >= v_from
      group by p.id, p.full_name, p.email, p.is_pass_pro, p.pass_pro_plan
      order by max(t.created_at) desc
      limit 200
    ) s;

  elsif p_metric = 'growth_stage_points' then
    select coalesce(jsonb_agg(s.x order by s.created_at desc), '[]'::jsonb) into v_rows from (
      select jsonb_build_object(
        'kind', 'user', 'user_id', p.id, 'full_name', p.full_name, 'email', p.email,
        'title', coalesce(nullif(p.full_name, ''), 'Student'), 'subtitle', p.email,
        'detail', '+' || sum(l.delta) || ' points earned in period · ' || count(l.id) || ' entr(ies)',
        'badge', case when p.is_pass_pro then coalesce(p.pass_pro_plan, 'PRO') else 'free' end,
        'created_at', max(l.created_at)
      ) as x, max(l.created_at) as created_at
      from public.points_ledger l
      join public.profiles p on p.id = l.user_id
      where l.delta > 0 and l.created_at >= v_from
      group by p.id, p.full_name, p.email, p.is_pass_pro, p.pass_pro_plan
      order by max(l.created_at) desc
      limit 200
    ) s;

  elsif p_metric in ('growth_stage_checkout', 'growth_paid', 'growth_stage_paid') then
    select coalesce(jsonb_agg(s.x order by s.created_at desc), '[]'::jsonb) into v_rows from (
      select jsonb_build_object(
        'kind', 'user', 'user_id', p.id, 'full_name', p.full_name, 'email', p.email,
        'title', coalesce(nullif(p.full_name, ''), 'Student'), 'subtitle', p.email,
        'detail', count(pay.id) || ' order(s) in period · ₹' || coalesce(sum(pay.amount) filter (where pay.status in ('approved','verified')), 0) || ' paid',
        'badge', case when p.is_pass_pro then coalesce(p.pass_pro_plan, 'PRO') else 'free' end,
        'created_at', max(pay.created_at)
      ) as x, max(pay.created_at) as created_at
      from public.pass_pro_payments pay
      join public.profiles p on p.id = pay.user_id
      where pay.created_at >= v_from
        and (p_metric = 'growth_stage_checkout' or pay.status in ('approved', 'verified'))
      group by p.id, p.full_name, p.email, p.is_pass_pro, p.pass_pro_plan
      order by max(pay.created_at) desc
      limit 200
    ) s;

  elsif p_metric = 'growth_source' then
    -- Same classification as admin_growth_batch2 sources.
    select coalesce(jsonb_agg(s.x order by s.created_at desc), '[]'::jsonb) into v_rows from (
      select jsonb_build_object(
        'kind', 'user', 'user_id', c.id, 'full_name', c.full_name, 'email', c.email,
        'title', coalesce(nullif(c.full_name, ''), 'Student'), 'subtitle', c.email,
        'detail', concat_ws(' · ', c.source,
          case when c.took_test then 'took a test' else 'no test yet' end,
          case when c.is_pass_pro then 'PRO' else 'Free' end),
        'badge', case when c.is_pass_pro then coalesce(c.pass_pro_plan, 'PRO') else 'free' end,
        'created_at', c.created_at
      ) as x, c.created_at
      from (
        select p.id, p.full_name, p.email, p.created_at, p.is_pass_pro, p.pass_pro_plan,
          exists (select 1 from public.test_attempts t where t.user_id = p.id) as took_test,
          case
            when p.referred_by is not null or coalesce((m.meta->>'via_referral_link')::boolean, false) then 'Referral'
            when lower(coalesce(m.meta->>'utm_source','')) like '%telegram%'
              or lower(coalesce(m.meta->>'utm_source','')) in ('tg','telegram')
              or lower(coalesce(m.meta->>'referrer_host','')) like '%t.me%'
              or lower(coalesce(m.meta->>'referrer_host','')) like '%telegram%' then 'Telegram'
            when lower(coalesce(m.meta->>'utm_source','')) in ('chatgpt','openai','gemini','perplexity','claude','copilot','ai')
              or lower(coalesce(m.meta->>'referrer_host','')) like '%chatgpt%'
              or lower(coalesce(m.meta->>'referrer_host','')) like '%gemini%'
              or lower(coalesce(m.meta->>'referrer_host','')) like '%perplexity%'
              or lower(coalesce(m.meta->>'referrer_host','')) like '%claude%'
              or lower(coalesce(m.meta->>'referrer_host','')) like '%copilot%' then 'AI Assistant'
            when lower(coalesce(m.meta->>'utm_source','')) like '%google%'
              or lower(coalesce(m.meta->>'referrer_host','')) like '%google%' then 'Google Search'
            when m.meta is not null and (m.meta ? 'utm_source' or m.meta ? 'referrer_host') then 'Other'
            when exists (select 1 from public.user_activity_events e where e.user_id = p.id) then 'Direct'
            else 'Unknown (before tracking)'
          end as source
        from public.profiles p
        left join lateral (
          select e.meta from public.user_activity_events e
          where e.user_id = p.id
            and e.event_type in ('session_start','login')
            and e.created_at <= p.created_at + interval '7 days'
            and (e.meta ? 'utm_source' or e.meta ? 'referrer_host' or e.meta ? 'via_referral_link')
          order by e.created_at asc limit 1
        ) m on true
        where p.created_at >= v_from
      ) c
      where c.source = coalesce(p_filter, '')
      order by c.created_at desc
      limit 200
    ) s;

  elsif p_metric in ('growth_co_pricing', 'growth_co_pay') then
    select coalesce(jsonb_agg(s.x order by s.created_at desc), '[]'::jsonb) into v_rows from (
      select jsonb_build_object(
        'kind', 'user', 'user_id', p.id, 'full_name', p.full_name, 'email', p.email,
        'title', coalesce(nullif(p.full_name, ''), 'Student'), 'subtitle', p.email,
        'detail', count(e.id) || case when p_metric = 'growth_co_pricing'
                    then ' pricing page view(s)' else ' time(s) tapped Pay' end ||
                  ' · last ' || to_char(max(e.created_at) at time zone 'Asia/Kolkata', 'DD Mon, HH12:MI AM'),
        'badge', case when p.is_pass_pro then coalesce(p.pass_pro_plan, 'PRO') else 'free' end,
        'created_at', max(e.created_at)
      ) as x, max(e.created_at) as created_at
      from public.user_activity_events e
      join public.profiles p on p.id = e.user_id
      where e.created_at >= v_from
        and ((p_metric = 'growth_co_pricing' and e.event_type = 'page_view'
              and (e.page ilike '%pricing%' or e.page ilike '%pass-pro%'))
          or (p_metric = 'growth_co_pay' and e.event_type = 'checkout_start'))
      group by p.id, p.full_name, p.email, p.is_pass_pro, p.pass_pro_plan
      order by max(e.created_at) desc
      limit 200
    ) s;

  -- ---------- payment-row metrics ----------
  elsif p_metric in ('growth_co_orders', 'growth_co_success', 'growth_co_abandoned',
                     'growth_co_pending', 'growth_rev_today', 'growth_rev_7d',
                     'growth_rev_30d', 'growth_rev_month', 'growth_rev_range',
                     'growth_rev_aov', 'growth_rev_refunds', 'growth_fraud_utr') then
    select coalesce(jsonb_agg(s.x order by s.created_at desc), '[]'::jsonb) into v_rows from (
      select jsonb_build_object(
        'kind', 'payment', 'user_id', pay.user_id,
        'full_name', p.full_name, 'email', coalesce(p.email, pay.user_email),
        'title', '₹' || pay.amount || ' · ' || coalesce(pay.plan_key, 'Pass Pro'),
        'subtitle', coalesce(p.full_name || ' · ', '') || coalesce(p.email, pay.user_email, ''),
        'detail', concat_ws(' · ', pay.status,
          case when pay.payment_method = 'razorpay' then 'Razorpay' else coalesce(pay.payment_method, 'Manual') end,
          nullif(pay.utr_or_payment_id, ''),
          to_char(pay.created_at at time zone 'Asia/Kolkata', 'DD Mon YYYY, HH12:MI AM')),
        'amount', pay.amount, 'status', pay.status, 'badge', pay.status,
        'created_at', pay.created_at
      ) as x, pay.created_at
      from public.pass_pro_payments pay
      left join public.profiles p on p.id = pay.user_id
      where case
        when p_metric = 'growth_co_orders' then pay.created_at >= v_from
        when p_metric = 'growth_co_success' then pay.created_at >= v_from and pay.status in ('approved','verified')
        when p_metric = 'growth_co_abandoned' then pay.created_at >= v_from and pay.status in ('expired','failed','rejected')
        when p_metric = 'growth_co_pending' then pay.created_at >= v_from and pay.status = 'pending'
        when p_metric = 'growth_rev_today' then pay.status in ('approved','verified')
          and (pay.created_at at time zone 'Asia/Kolkata')::date = (now() at time zone 'Asia/Kolkata')::date
        when p_metric = 'growth_rev_7d' then pay.status in ('approved','verified') and pay.created_at >= now() - interval '7 days'
        when p_metric = 'growth_rev_30d' then pay.status in ('approved','verified') and pay.created_at >= now() - interval '30 days'
        when p_metric = 'growth_rev_month' then pay.status in ('approved','verified')
          and date_trunc('month', pay.created_at at time zone 'Asia/Kolkata')
            = date_trunc('month', now() at time zone 'Asia/Kolkata')
        when p_metric in ('growth_rev_range', 'growth_rev_aov') then pay.status in ('approved','verified') and pay.created_at >= v_from
        when p_metric = 'growth_rev_refunds' then pay.status ilike '%refund%' and pay.created_at >= v_from
        when p_metric = 'growth_fraud_utr' then upper(trim(coalesce(pay.utr_or_payment_id, ''))) = upper(trim(coalesce(p_filter, '')))
        else false end
      order by pay.created_at desc
      limit 200
    ) s;

  -- ---------- referral clicks ----------
  elsif p_metric = 'growth_ref_clicks' then
    select coalesce(jsonb_agg(s.x order by s.created_at desc), '[]'::jsonb) into v_rows from (
      select jsonb_build_object(
        'kind', 'click', 'user_id', c.referrer_id,
        'full_name', p.full_name, 'email', p.email,
        'title', 'Invite link of ' || coalesce(nullif(p.full_name, ''), c.referral_code),
        'subtitle', 'Code ' || c.referral_code || coalesce(' · ' || p.email, ''),
        'detail', 'Clicked ' || to_char(c.created_at at time zone 'Asia/Kolkata', 'DD Mon YYYY, HH12:MI AM') || ' · visitor identity is not stored',
        'badge', 'click', 'created_at', c.created_at
      ) as x, c.created_at
      from public.referral_link_clicks c
      left join public.profiles p on p.id = c.referrer_id
      where c.created_at >= v_from
      order by c.created_at desc
      limit 200
    ) s;

  -- ---------- fraud ----------
  elsif p_metric = 'growth_fraud' then
    select coalesce(jsonb_agg(s.x order by s.created_at desc), '[]'::jsonb) into v_rows from (
      select jsonb_build_object(
        'kind', 'fraud', 'user_id', null,
        'title', 'Repeated UTR / Payment ID: ' || d.utr,
        'subtitle', d.emails,
        'detail', d.uses || ' uses — tap to see every payment with this ID',
        'badge', 'duplicate', 'created_at', d.last_at,
        'action_metric', 'growth_fraud_utr', 'action_filter', d.utr
      ) as x, d.last_at as created_at
      from (
        select upper(trim(utr_or_payment_id)) as utr, count(*) as uses,
               string_agg(distinct user_email, ', ') as emails, max(created_at) as last_at
        from public.pass_pro_payments
        where coalesce(trim(utr_or_payment_id), '') <> ''
        group by 1 having count(*) > 1
      ) d
      union all
      select jsonb_build_object(
        'kind', 'fraud', 'user_id', a.user_id, 'full_name', p.full_name, 'email', p.email,
        'title', 'Speed anomaly: ' || a.accuracy || '% in ' || a.time_taken_seconds || 's',
        'subtitle', coalesce(p.full_name || ' · ', '') || coalesce(p.email, ''),
        'detail', coalesce(a.test_title, a.test_id) || ' · ' ||
                  to_char(a.created_at at time zone 'Asia/Kolkata', 'DD Mon YYYY, HH12:MI AM'),
        'badge', 'speed run', 'created_at', a.created_at
      ), a.created_at
      from public.test_attempts a
      left join public.profiles p on p.id = a.user_id
      where a.accuracy >= 90 and coalesce(a.time_taken_seconds, 0) between 1 and 45
      union all
      select jsonb_build_object(
        'kind', 'fraud', 'user_id', r.user_id, 'full_name', p.full_name,
        'email', coalesce(p.email, r.user_email),
        'title', r.rejected_count || ' rejected payments',
        'subtitle', coalesce(p.full_name || ' · ', '') || coalesce(p.email, r.user_email, ''),
        'detail', 'Last rejected ' || to_char(r.last_at at time zone 'Asia/Kolkata', 'DD Mon YYYY, HH12:MI AM'),
        'badge', 'rejected', 'created_at', r.last_at
      ), r.last_at
      from (
        select user_id, max(user_email) as user_email, count(*) as rejected_count, max(created_at) as last_at
        from public.pass_pro_payments where status = 'rejected'
        group by user_id having count(*) >= 2
      ) r
      left join public.profiles p on p.id = r.user_id
      order by created_at desc
      limit 200
    ) s;

  -- ---------- coupons ----------
  elsif p_metric = 'growth_coupons' then
    select coalesce(jsonb_agg(s.x order by s.created_at desc), '[]'::jsonb) into v_rows from (
      select jsonb_build_object(
        'kind', 'coupon', 'user_id', null,
        'title', c.code, 'subtitle', c.kind || ' · ' || c.value,
        'detail', 'Used ' || coalesce(c.used_count, 0) ||
                  case when c.max_uses is not null then ' / ' || c.max_uses else '' end ||
                  case when c.expires_at is not null
                       then ' · expires ' || to_char(c.expires_at at time zone 'Asia/Kolkata', 'DD Mon YYYY') else '' end ||
                  ' — tap to see who used it',
        'badge', case when c.active then 'Active' else 'Inactive' end,
        'created_at', c.created_at,
        'action_metric', 'growth_coupon', 'action_filter', c.code
      ) as x, c.created_at
      from public.coupons c
      order by c.created_at desc
      limit 200
    ) s;

  elsif p_metric = 'growth_coupon' then
    select coalesce(jsonb_agg(s.x order by s.created_at desc), '[]'::jsonb) into v_rows from (
      select jsonb_build_object(
        'kind', 'user', 'user_id', p.id, 'full_name', p.full_name, 'email', p.email,
        'title', coalesce(nullif(p.full_name, ''), 'Student'), 'subtitle', p.email,
        'detail', 'Redeemed ' || upper(coalesce(p_filter, '')) || ' on ' ||
                  to_char(r.redeemed_at at time zone 'Asia/Kolkata', 'DD Mon YYYY, HH12:MI AM') ||
                  case when p.is_pass_pro then ' · now PRO' else ' · still Free' end,
        'badge', case when p.is_pass_pro then coalesce(p.pass_pro_plan, 'PRO') else 'free' end,
        'created_at', r.redeemed_at
      ) as x, r.redeemed_at as created_at
      from public.coupon_redemptions r
      join public.profiles p on p.id = r.user_id
      where upper(r.code) = upper(coalesce(p_filter, '')) and r.redeemed_at >= v_from
      order by r.redeemed_at desc
      limit 200
    ) s;

  -- ---------- campaigns ----------
  elsif p_metric = 'growth_campaigns' then
    select coalesce(jsonb_agg(s.x order by s.created_at desc), '[]'::jsonb) into v_rows from (
      select jsonb_build_object(
        'kind', 'campaign', 'user_id', null,
        'title', coalesce(nullif(nc.title, ''), 'Campaign'),
        'subtitle', concat_ws(' · ', nc.category, nc.status, nc.coupon_code),
        'detail', (select count(*) from public.notification_deliveries d where d.campaign_id = nc.id) || ' delivered · ' ||
                  (select count(*) from public.notification_deliveries d where d.campaign_id = nc.id and d.clicked_at is not null) ||
                  ' clicked — tap to see students',
        'badge', coalesce(nc.status, 'campaign'),
        'created_at', nc.created_at,
        'action_metric', 'growth_campaign', 'action_filter', nc.id::text
      ) as x, nc.created_at
      from public.notification_campaigns nc
      where nc.created_at >= v_from
      order by nc.created_at desc
      limit 200
    ) s;

  elsif p_metric = 'growth_campaign' then
    select coalesce(jsonb_agg(s.x order by s.created_at desc), '[]'::jsonb) into v_rows from (
      select jsonb_build_object(
        'kind', 'user', 'user_id', p.id, 'full_name', p.full_name, 'email', p.email,
        'title', coalesce(nullif(p.full_name, ''), 'Student'), 'subtitle', p.email,
        'detail', concat_ws(' · ', d.channel, d.status,
          case when d.clicked_at is not null
               then 'clicked ' || to_char(d.clicked_at at time zone 'Asia/Kolkata', 'DD Mon, HH12:MI AM')
               else 'not clicked' end,
          case when exists (
            select 1 from public.pass_pro_payments pay
            where pay.user_id = d.user_id and pay.status in ('approved','verified')
              and pay.created_at >= coalesce(nc.sent_at, nc.created_at)
              and pay.created_at <= coalesce(nc.sent_at, nc.created_at) + interval '7 days')
            then 'paid within 7 days' end),
        'badge', case when d.clicked_at is not null then 'clicked' else 'delivered' end,
        'created_at', d.created_at
      ) as x, d.created_at
      from public.notification_deliveries d
      join public.notification_campaigns nc on nc.id = d.campaign_id
      left join public.profiles p on p.id = d.user_id
      where d.campaign_id::text = coalesce(p_filter, '')
      order by d.created_at desc
      limit 200
    ) s;

  else
    raise exception 'unknown growth metric: %', p_metric;
  end if;

  return jsonb_build_object(
    'metric', p_metric, 'filter', p_filter, 'days', coalesce(p_days, 0),
    'rows', coalesce(v_rows, '[]'::jsonb)
  );
end $function$;

revoke all on function public.admin_growth_drilldown(text, text, integer) from public, anon;
grant execute on function public.admin_growth_drilldown(text, text, integer) to authenticated;
