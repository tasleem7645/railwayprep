-- AI cache: hit_count already exists; add last-used tracking + lookup indexes
alter table public.ai_explanation_cache add column if not exists last_used_at timestamptz;
create index if not exists idx_ai_explanation_cache_last_used
  on public.ai_explanation_cache (last_used_at desc nulls last);
create index if not exists idx_ai_explanation_cache_mode_lang_hits
  on public.ai_explanation_cache (mode, lang, hit_count desc);
-- Leaderboard / reconciliation supporting indexes
create index if not exists idx_test_attempts_created_user
  on public.test_attempts (created_at desc, user_id);
create index if not exists idx_pass_pro_payments_status_created
  on public.pass_pro_payments (status, created_at);
create index if not exists idx_profiles_pass_expiry
  on public.profiles (pass_pro_expires_at) where is_pass_pro = true;
