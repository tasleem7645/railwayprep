-- PREVIEW ONLY — do not apply without explicit owner approval.
-- Flags a possible accidental double charge: a second APPROVED payment for
-- the same user + plan within 7 days of an earlier approved payment.
-- The admin panel already computes this client-side (utils/paymentState.js
-- findDuplicateSuspectIds); this column lets the flag persist server-side
-- so alerts/reports can use it even beyond the latest-500 admin window.

alter table public.pass_pro_payments
  add column if not exists duplicate_suspect boolean not null default false;

create or replace function public.flag_duplicate_payment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status in ('approved', 'verified') then
    new.duplicate_suspect := exists (
      select 1
      from public.pass_pro_payments prev
      where prev.id <> new.id
        and prev.user_id = new.user_id
        and coalesce(prev.plan_key, '') = coalesce(new.plan_key, '')
        and prev.status in ('approved', 'verified')
        and prev.created_at <= new.created_at
        and prev.created_at >= new.created_at - interval '7 days'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_flag_duplicate_payment on public.pass_pro_payments;
create trigger trg_flag_duplicate_payment
  before insert or update of status on public.pass_pro_payments
  for each row execute function public.flag_duplicate_payment();

-- Backfill existing rows (same 7-day rule).
update public.pass_pro_payments p
set duplicate_suspect = true
where p.status in ('approved', 'verified')
  and exists (
    select 1 from public.pass_pro_payments prev
    where prev.id <> p.id
      and prev.user_id = p.user_id
      and coalesce(prev.plan_key, '') = coalesce(p.plan_key, '')
      and prev.status in ('approved', 'verified')
      and prev.created_at < p.created_at
      and prev.created_at >= p.created_at - interval '7 days'
  );

-- Activation email duplicate guard: set when RailwayPrep's own
-- "Your Pass Pro is now active" email (Resend) has been claimed/sent for
-- this payment, so verify + webhook racing can never send it twice.
alter table public.pass_pro_payments
  add column if not exists activation_email_sent_at timestamptz;
