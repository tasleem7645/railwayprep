-- Allow one saved (paused) session per test per user, instead of a
-- single saved test overall. Existing rows are preserved.
alter table public.saved_sessions drop constraint saved_sessions_pkey;
alter table public.saved_sessions
  add constraint saved_sessions_pkey primary key (user_id, test_id);
