-- Combined welcome + ₹49 offer mail (23 Dec 2026, PREVIEW).
-- Apply to production only after owner approval of the preview.
-- First-time successful signup (email OTP verified / Google) par ek hi
-- combined mail support@railwayprep.com se. Ek user ek hi baar, purane
-- users ko kabhi nahi (migration ke time sab existing profiles mark ho
-- jate hain). Unsubscribe sirf offer mail band karta hai, OTP/receipt nahi.

alter table public.profiles
  add column if not exists welcome_mail_sent_at timestamptz,
  add column if not exists offer_email_opt_out boolean not null default false,
  add column if not exists offer_unsubscribe_token uuid not null default gen_random_uuid();

-- Purane users ko welcome mail nahi jayega.
update public.profiles set welcome_mail_sent_at = now()
where welcome_mail_sent_at is null;

-- Atomic claim: candidate ko pehle mark karo, phir edge function bheje.
-- Double-send guard yahi hai — do cron run ek hi user ko nahi le sakte.
-- Sirf verified email (OTP verify / Google) wale naye signup.
create or replace function public.claim_welcome_mail_candidates(p_limit int default 20)
returns table (user_id uuid, email text, full_name text, unsubscribe_token uuid)
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  return query
  with candidates as (
    select p.id
    from public.profiles p
    join auth.users u on u.id = p.id
    where p.welcome_mail_sent_at is null
      and not p.offer_email_opt_out
      and not coalesce(p.is_admin, false)
      and u.email_confirmed_at is not null
      and p.email is not null and p.email <> ''
    order by p.created_at asc
    limit greatest(1, least(coalesce(p_limit, 20), 50))
    for update of p skip locked
  ), claimed as (
    update public.profiles p
    set welcome_mail_sent_at = now()
    from candidates c
    where p.id = c.id
    returning p.id, p.email, p.full_name, p.offer_unsubscribe_token
  )
  select claimed.id, claimed.email, claimed.full_name, claimed.offer_unsubscribe_token from claimed;
end;
$$;
revoke all on function public.claim_welcome_mail_candidates(int) from public, anon, authenticated;
grant execute on function public.claim_welcome_mail_candidates(int) to service_role;

-- Bhejna fail ho to claim wapas kholo taaki agla cron run retry kare.
create or replace function public.release_welcome_mail_claim(p_user_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.profiles set welcome_mail_sent_at = null where id = p_user_id;
$$;
revoke all on function public.release_welcome_mail_claim(uuid) from public, anon, authenticated;
grant execute on function public.release_welcome_mail_claim(uuid) to service_role;

-- One-click unsubscribe (token link, login nahi chahiye).
create or replace function public.unsubscribe_offer_email(p_token uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare v_rows int;
begin
  update public.profiles set offer_email_opt_out = true
  where offer_unsubscribe_token = p_token;
  get diagnostics v_rows = row_count;
  return v_rows > 0;
end;
$$;
revoke all on function public.unsubscribe_offer_email(uuid) from public, anon, authenticated;
grant execute on function public.unsubscribe_offer_email(uuid) to service_role;

-- Cron secret (vault pattern, abandoned-checkout jaisa).
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'project_url') then
    perform vault.create_secret('https://xzzupkexiztaustarwff.supabase.co', 'project_url');
  end if;
  if not exists (select 1 from vault.secrets where name = 'welcome_mail_cron_secret') then
    perform vault.create_secret(
      replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
      'welcome_mail_cron_secret'
    );
  end if;
end $$;

create or replace function public.welcome_mail_cron_secret_ok(p_secret text)
returns boolean
language sql
security definer
set search_path = public, vault
as $$
  select p_secret is not null and exists (
    select 1 from vault.decrypted_secrets
    where name = 'welcome_mail_cron_secret'
      and decrypted_secret = p_secret
  );
$$;
revoke all on function public.welcome_mail_cron_secret_ok(text) from public, anon, authenticated;
grant execute on function public.welcome_mail_cron_secret_ok(text) to service_role;

create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.unschedule(jobid) from cron.job
where jobname = 'railwayprep_welcome_mail';
select cron.schedule(
  'railwayprep_welcome_mail',
  '*/5 * * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
           || '/functions/v1/welcome-mail',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets
                        where name = 'welcome_mail_cron_secret')
    ),
    body := '{}'::jsonb
  );
  $$
);
