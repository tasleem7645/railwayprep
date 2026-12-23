-- Referral Credit (2026-12-23, user-confirmed rule)
-- Signup Bonus Rs40 = checkout discount only, cannot buy a Pass.
-- Successful referral = friend's first approved Pass payment >= Rs49
-- (Razorpay pay_ id). Referrer earns one Rs40 Referral Credit, no limit.
-- One credit redeems a 3-month Referral Pass at Rs0 extra. Ads still show
-- on Referral Pass (paid_until is never extended by redeem); only a paid
-- Pass is ad-free. Old signup wallet balances are untouched.

insert into public.site_settings (key, value)
values ('referral_credit_config', jsonb_build_object(
  'enabled', true,
  'credit_inr', 40,
  'min_friend_payment_inr', 49,
  'pass_months', 3,
  'refund_reversal', true
))
on conflict (key) do nothing;

create table if not exists public.referral_credits (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references public.profiles(id) on delete cascade,
  referred_user_id uuid not null unique references public.profiles(id) on delete cascade,
  payment_id uuid not null unique references public.pass_pro_payments(id) on delete cascade,
  credit_inr numeric not null default 40,
  pass_months int not null default 3,
  status text not null default 'earned' check (status in ('earned','redeemed','reversed')),
  earned_at timestamptz not null default now(),
  redeemed_at timestamptz,
  reversed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_referral_credits_referrer
  on public.referral_credits (referrer_id, status, earned_at);

alter table public.referral_credits enable row level security;
drop policy if exists "referral_credits own or admin read" on public.referral_credits;
create policy "referral_credits own or admin read"
  on public.referral_credits for select
  using (referrer_id = auth.uid() or public.is_admin_jwt());
grant select on public.referral_credits to authenticated;
grant select, insert, update, delete on public.referral_credits to service_role;

create or replace function public._referral_credit_config()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(
    (select value from public.site_settings where key = 'referral_credit_config'),
    '{"enabled":true,"credit_inr":40,"min_friend_payment_inr":49,"pass_months":3,"refund_reversal":true}'::jsonb)
$$;
revoke all on function public._referral_credit_config() from public, anon, authenticated;

-- Friend verification now only counts the referral. No signup wallet,
-- no 4-signup Referral PRO: the reward moved to the friend's payment.
create or replace function public._process_referral_verification(p_referred_user_id uuid)
returns void language plpgsql security definer set search_path = public, pg_temp as $function$
declare v_ref_row record;
begin
  perform pg_advisory_xact_lock(99887766);
  select * into v_ref_row from public.referrals
  where referred_user_id = p_referred_user_id and status = 'pending';
  if not found then return; end if;
  update public.referrals set status = 'verified', verified_at = now() where id = v_ref_row.id;
  update public.profiles set referral_count = referral_count + 1, updated_at = now()
  where id = v_ref_row.referrer_id;
end;
$function$;

create or replace function public._award_referral_credit_for_payment(p_payment_id uuid)
returns void language plpgsql security definer set search_path = public, pg_temp as $function$
declare
  v_pay record; v_cfg jsonb; v_referrer uuid; v_credit_id uuid;
begin
  v_cfg := public._referral_credit_config();
  if not coalesce((v_cfg->>'enabled')::boolean, true) then return; end if;
  select * into v_pay from public.pass_pro_payments where id = p_payment_id;
  if not found or v_pay.status <> 'approved' then return; end if;
  if coalesce(v_pay.plan_key, 'pass_pro_annual') <> 'pass_pro_annual' then return; end if;
  if coalesce(v_pay.amount, 0) < coalesce((v_cfg->>'min_friend_payment_inr')::numeric, 49) then return; end if;
  if coalesce(v_pay.utr_or_payment_id, '') not like 'pay\_%' then return; end if;
  select referred_by into v_referrer from public.profiles where id = v_pay.user_id;
  if v_referrer is null or v_referrer = v_pay.user_id then return; end if;

  insert into public.referral_credits
    (referrer_id, referred_user_id, payment_id, credit_inr, pass_months)
  values (v_referrer, v_pay.user_id, v_pay.id,
    coalesce((v_cfg->>'credit_inr')::numeric, 40),
    coalesce((v_cfg->>'pass_months')::int, 3))
  on conflict do nothing
  returning id into v_credit_id;
  if v_credit_id is null then return; end if;

  insert into public.user_notifications (user_id, kind, title, body, link, dedupe_key)
  values (v_referrer, 'referral_credit',
    'Your friend bought Pass Pro',
    'Rs' || coalesce((v_cfg->>'credit_inr')::int, 40) ||
      ' referral credit added. Redeem it for a ' ||
      coalesce((v_cfg->>'pass_months')::int, 3) || '-month Pass at Rs0 extra.',
    '/pass-pro', 'referral_credit_' || v_credit_id::text)
  on conflict (dedupe_key) do nothing;
end;
$function$;
revoke all on function public._award_referral_credit_for_payment(uuid) from public, anon, authenticated;

create or replace function public._referral_credit_payment_trigger()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $function$
begin
  if new.status = 'approved' and (tg_op = 'INSERT' or old.status is distinct from 'approved') then
    perform public._award_referral_credit_for_payment(new.id);
  end if;
  -- Full refund reverses the credit (unused: reversed; redeemed: the
  -- added months are taken back from the Referral Pass expiry).
  if coalesce(new.refund_amount_inr, 0) >= coalesce(new.amount, 0)
     and coalesce(new.amount, 0) > 0
     and (tg_op = 'INSERT' or coalesce(old.refund_amount_inr, 0) < coalesce(new.amount, 0))
     and coalesce((public._referral_credit_config()->>'refund_reversal')::boolean, true) then
    update public.profiles p
    set pass_pro_expires_at = greatest(now(), p.pass_pro_expires_at - make_interval(months => c.pass_months)),
        is_pass_pro = (greatest(now(), p.pass_pro_expires_at - make_interval(months => c.pass_months)) > now()
                       or coalesce(p.paid_until, now()) > now()),
        updated_at = now()
    from public.referral_credits c
    where c.payment_id = new.id and c.status = 'redeemed' and p.id = c.referrer_id
      and coalesce(p.paid_until, now()) <= now();
    update public.referral_credits
    set status = 'reversed', reversed_at = now(), updated_at = now()
    where payment_id = new.id and status in ('earned','redeemed');
  end if;
  return new;
end;
$function$;
revoke all on function public._referral_credit_payment_trigger() from public, anon, authenticated;

drop trigger if exists trg_referral_credit_on_payment on public.pass_pro_payments;
create trigger trg_referral_credit_on_payment
  after insert or update of status, refund_amount_inr on public.pass_pro_payments
  for each row execute function public._referral_credit_payment_trigger();

create or replace function public.redeem_referral_credit()
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $function$
declare
  v_uid uuid := auth.uid(); v_credit record; v_prof record; v_expiry timestamptz;
begin
  if v_uid is null then
    return jsonb_build_object('redeemed', false, 'reason', 'not_authenticated');
  end if;
  select * into v_credit from public.referral_credits
  where referrer_id = v_uid and status = 'earned'
  order by earned_at asc limit 1 for update;
  if not found then
    return jsonb_build_object('redeemed', false, 'reason', 'no_credit');
  end if;
  select * into v_prof from public.profiles where id = v_uid for update;
  v_expiry := greatest(now(), coalesce(v_prof.pass_pro_expires_at, now()))
              + make_interval(months => v_credit.pass_months);
  update public.referral_credits
  set status = 'redeemed', redeemed_at = now(), updated_at = now()
  where id = v_credit.id;
  -- paid_until untouched: Referral Pass shows ads, paid Pass stays ad-free.
  update public.profiles
  set is_pass_pro = true,
      pass_pro_expires_at = v_expiry,
      pass_pro_plan = case
        when coalesce(paid_until, now()) > now() then pass_pro_plan
        else 'referral_trial' end,
      pass_source = case
        when coalesce(paid_until, now()) > now() then pass_source
        else 'referral' end,
      updated_at = now()
  where id = v_uid;
  return jsonb_build_object('redeemed', true, 'pass_months', v_credit.pass_months,
    'expires_at', v_expiry,
    'credits_left', (select count(*) from public.referral_credits
                     where referrer_id = v_uid and status = 'earned'));
end;
$function$;
revoke all on function public.redeem_referral_credit() from public, anon;
grant execute on function public.redeem_referral_credit() to authenticated;

create or replace function public.admin_update_referral_credit_config(p_config jsonb)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $function$
declare v_cfg jsonb;
begin
  if not coalesce(public.is_admin_jwt(), false) then
    raise exception 'admin only';
  end if;
  v_cfg := jsonb_build_object(
    'enabled', coalesce((p_config->>'enabled')::boolean, true),
    'credit_inr', greatest(0, least(1000, coalesce((p_config->>'credit_inr')::numeric, 40))),
    'min_friend_payment_inr', greatest(1, least(10000, coalesce((p_config->>'min_friend_payment_inr')::numeric, 49))),
    'pass_months', greatest(1, least(24, coalesce((p_config->>'pass_months')::int, 3))),
    'refund_reversal', coalesce((p_config->>'refund_reversal')::boolean, true));
  insert into public.site_settings (key, value, updated_at, updated_by)
  values ('referral_credit_config', v_cfg, now(), auth.uid())
  on conflict (key) do update
    set value = excluded.value, updated_at = now(), updated_by = auth.uid();
  return v_cfg;
end;
$function$;
revoke all on function public.admin_update_referral_credit_config(jsonb) from public, anon;
grant execute on function public.admin_update_referral_credit_config(jsonb) to authenticated;
