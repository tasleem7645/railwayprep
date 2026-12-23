-- Welcome mail INSTANT (23 Dec 2026, PREVIEW).
-- Apply to production only after owner approval of the preview.
--
-- Abhi welcome mail pg_cron se har 5 minute me jata hai. Is migration ke
-- baad signup verify hote hi (Google signup par turant, email OTP verify
-- par usi second) database trigger welcome-mail edge function ko bula
-- dega, mail turant jayega. pg_cron waisa hi backup/retry rahega:
-- instant call fail ho jaye to agla cron run bhej dega.
--
-- Double-send guard wahi purana hai: claim_welcome_mail_candidates
-- atomic hai (skip locked), instant aur cron ek saath chal jayein to
-- bhi ek user ko ek hi mail jayega. Purane users pehle se marked hain,
-- unko kabhi nahi jayega. Trigger kabhi signup ko fail nahi karega —
-- http call exception me bhi signup aage badhega, cron backup hai.

create extension if not exists pg_net;

create or replace function public.trigger_welcome_mail_instant()
returns trigger
language plpgsql
security definer
set search_path = public, vault, net
as $$
declare
  v_url text;
  v_secret text;
begin
  begin
    select decrypted_secret into v_url
    from vault.decrypted_secrets where name = 'project_url';
    select decrypted_secret into v_secret
    from vault.decrypted_secrets where name = 'welcome_mail_cron_secret';

    if v_url is not null and v_secret is not null then
      perform net.http_post(
        url := v_url || '/functions/v1/welcome-mail',
        headers := jsonb_build_object(
          'Content-Type', 'application/json',
          'x-cron-secret', v_secret
        ),
        body := jsonb_build_object('source', 'instant', 'user_id', new.id)
      );
    end if;
  exception when others then
    -- Signup kabhi is wajah se fail nahi hona chahiye.
    -- pg_cron (har 5 minute) backup retry hai.
    null;
  end;
  return new;
end;
$$;
revoke all on function public.trigger_welcome_mail_instant() from public, anon, authenticated;

-- Google signup: email pehle se confirmed hota hai, auth user bante hi.
drop trigger if exists trg_welcome_mail_instant_insert on auth.users;
create trigger trg_welcome_mail_instant_insert
  after insert on auth.users
  for each row
  when (new.email_confirmed_at is not null)
  execute function public.trigger_welcome_mail_instant();

-- Email OTP signup: verify hote hi email_confirmed_at bhar jata hai.
drop trigger if exists trg_welcome_mail_instant_confirm on auth.users;
create trigger trg_welcome_mail_instant_confirm
  after update of email_confirmed_at on auth.users
  for each row
  when (old.email_confirmed_at is null and new.email_confirmed_at is not null)
  execute function public.trigger_welcome_mail_instant();

-- Belt-and-braces: profile confirmed email ke baad bane to bhi turant.
-- (Unconfirmed OTP signup par profile pehle banta hai — tab ye trigger
-- kuch nahi karta, confirm wala trigger kaam karega.)
create or replace function public.trigger_welcome_mail_instant_profile()
returns trigger
language plpgsql
security definer
set search_path = public, auth, vault, net
as $$
declare
  v_url text;
  v_secret text;
begin
  begin
    if new.welcome_mail_sent_at is null
       and exists (
         select 1 from auth.users u
         where u.id = new.id and u.email_confirmed_at is not null
       ) then
      select decrypted_secret into v_url
      from vault.decrypted_secrets where name = 'project_url';
      select decrypted_secret into v_secret
      from vault.decrypted_secrets where name = 'welcome_mail_cron_secret';

      if v_url is not null and v_secret is not null then
        perform net.http_post(
          url := v_url || '/functions/v1/welcome-mail',
          headers := jsonb_build_object(
            'Content-Type', 'application/json',
            'x-cron-secret', v_secret
          ),
          body := jsonb_build_object('source', 'instant', 'user_id', new.id)
        );
      end if;
    end if;
  exception when others then
    null;
  end;
  return new;
end;
$$;
revoke all on function public.trigger_welcome_mail_instant_profile() from public, anon, authenticated;

drop trigger if exists trg_welcome_mail_instant_profile on public.profiles;
create trigger trg_welcome_mail_instant_profile
  after insert on public.profiles
  for each row
  execute function public.trigger_welcome_mail_instant_profile();
