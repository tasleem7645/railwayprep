-- CBAT is included free in Pass Pro; legacy CBAT Express users map to Pass Pro.
create or replace function public.pass_type_for_user(p_user_id uuid)
returns text language plpgsql stable security definer set search_path = public, pg_temp as $$
declare p public.profiles%rowtype; v_plan text;
begin
  if p_user_id is null then return 'free'; end if;
  select * into p from public.profiles where id = p_user_id;
  if not found or not coalesce(p.is_pass_pro,false)
     or (p.pass_pro_expires_at is not null and p.pass_pro_expires_at <= now()) then return 'free'; end if;
  if p.pass_source = 'admin_grant' or p.pass_pro_plan = 'admin_grant' then return 'admin_grant'; end if;
  if p.pass_source = 'coupon' or p.pass_pro_plan = 'coupon' then return 'coupon'; end if;
  if p.pass_source = 'points' or p.pass_pro_plan = 'points' then return 'points'; end if;
  if p.pass_source = 'referral' or p.pass_pro_plan = 'referral_trial' then return 'referral'; end if;
  select plan_key into v_plan from public.pass_pro_payments where user_id = p_user_id and status in ('approved','verified') order by created_at desc limit 1;
  if v_plan = 'maha_pack_vip' then return v_plan; end if;
  return 'pass_pro_annual';
end $$;
revoke all on function public.pass_type_for_user(uuid) from public, anon, authenticated;
