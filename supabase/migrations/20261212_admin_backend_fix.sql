-- Admin backend fix: table grants (RLS still governs rows) + grant-pass constraint.
grant select on public.cms_content to anon, authenticated;
grant insert, update, delete on public.cms_content to authenticated;
grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;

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
    paid_until = new_expiry,
    pass_pro_plan = case when new_expiry > now() then 'paid' else 'free' end,
    pass_source = case when new_expiry > now() then 'paid' else pass_source end,
    updated_at = now()
  where id = p_user_id;
  return jsonb_build_object('user_id', p_user_id, 'pass_pro_expires_at', new_expiry, 'paid_until', new_expiry);
end $$;
revoke all on function public.admin_grant_pass(uuid, integer) from public, anon;
grant execute on function public.admin_grant_pass(uuid, integer) to authenticated;
