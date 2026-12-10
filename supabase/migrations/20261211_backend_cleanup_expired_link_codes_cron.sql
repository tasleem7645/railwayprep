create extension if not exists pg_cron;

-- Remove any previous version of this job, then schedule daily 03:30 IST (22:00 UTC)
select cron.unschedule(jobid) from cron.job where jobname = 'railwayprep_cleanup_expired_link_codes';
select cron.schedule(
  'railwayprep_cleanup_expired_link_codes',
  '0 22 * * *',
  $$delete from public.telegram_link_codes where expires_at < now() - interval '1 day'$$
);
