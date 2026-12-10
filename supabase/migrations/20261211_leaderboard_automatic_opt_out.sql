-- Leaderboard is automatic for everyone (owner decision 2026-12-11).
-- Column kept so a user can opt out from their dashboard.
alter table public.profiles alter column leaderboard_opt_in set default true;
update public.profiles set leaderboard_opt_in = true where leaderboard_opt_in = false;
