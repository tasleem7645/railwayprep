create or replace function public.admin_payment_reconciliation()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_result jsonb;
begin
  if v_email <> 'mdtasleem7645@gmail.com' then
    raise exception 'Unauthorized: Admin access required';
  end if;

  select jsonb_build_object(
    'generated_at', now(),
    'pending_utr', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.created_at)
      from (
        select id, user_id, user_email, amount, plan_key, utr_or_payment_id, created_at
        from public.pass_pro_payments
        where status = 'pending'
        order by created_at
        limit 200
      ) x
    ), '[]'::jsonb),
    'pending_count', (select count(*) from public.pass_pro_payments where status = 'pending'),
    'pending_amount_inr', (select coalesce(sum(amount),0) from public.pass_pro_payments where status = 'pending'),
    'activated_today', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.verified_at desc)
      from (
        select id, user_id, user_email, amount, plan_key, status, verified_at
        from public.pass_pro_payments
        where status in ('approved','verified')
          and verified_at >= date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'
        order by verified_at desc
        limit 200
      ) x
    ), '[]'::jsonb),
    'activated_today_count', (
      select count(*) from public.pass_pro_payments
      where status in ('approved','verified')
        and verified_at >= date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'
    ),
    'activated_today_amount_inr', (
      select coalesce(sum(amount),0) from public.pass_pro_payments
      where status in ('approved','verified')
        and verified_at >= date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'
    ),
    'expiring_in_7_days', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.pass_pro_expires_at)
      from (
        select id as user_id, email, full_name, pass_pro_plan, pass_pro_expires_at
        from public.profiles
        where is_pass_pro = true
          and pass_pro_expires_at is not null
          and pass_pro_expires_at >= now()
          and pass_pro_expires_at < now() + interval '7 days'
        order by pass_pro_expires_at
        limit 200
      ) x
    ), '[]'::jsonb),
    'expiring_in_7_days_count', (
      select count(*) from public.profiles
      where is_pass_pro = true
        and pass_pro_expires_at is not null
        and pass_pro_expires_at >= now()
        and pass_pro_expires_at < now() + interval '7 days'
    )
  ) into v_result;

  return v_result;
end;
$$;

revoke all on function public.admin_payment_reconciliation() from public, anon;
grant execute on function public.admin_payment_reconciliation() to authenticated;
