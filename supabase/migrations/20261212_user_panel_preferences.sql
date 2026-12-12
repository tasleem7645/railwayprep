-- User panel: daily goal + notification preferences on own profile.
alter table public.profiles
  add column if not exists daily_goal_questions integer not null default 20
    check (daily_goal_questions between 5 and 200),
  add column if not exists notification_prefs jsonb not null default
    '{"friend_attempts":true,"live_tests":true,"results":true,"exam_alerts":true}'::jsonb;
comment on column public.profiles.daily_goal_questions is 'Student daily practice goal (questions/day), user panel setting.';
comment on column public.profiles.notification_prefs is 'Student notification preferences, user panel setting.';
