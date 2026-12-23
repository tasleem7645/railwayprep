-- Admin Option 1: entitlement + prize-credit lists need admin read access.
-- Both tables have RLS on with no select policy/grant, so the admin panel
-- would show an empty list even when rows exist. Preview only — apply on
-- live approval together with the email_log GRANT migration.
grant select on public.pass_duration_entitlements to authenticated;
grant select on public.leaderboard_prize_credits to authenticated;
drop policy if exists "Admin can read entitlements" on public.pass_duration_entitlements;
create policy "Admin can read entitlements" on public.pass_duration_entitlements
  for select using (public.is_admin_jwt());
drop policy if exists "Admin can read prize credits" on public.leaderboard_prize_credits;
create policy "Admin can read prize credits" on public.leaderboard_prize_credits
  for select using (public.is_admin_jwt());
revoke all on public.pass_duration_entitlements from anon;
revoke all on public.leaderboard_prize_credits from anon;
