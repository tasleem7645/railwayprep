-- Admin V2 upgrades: checkout discount coupon preview, AI cache & predicted question moderation
-- Safe idempotent RPCs preserving strict admin JWT & public read boundaries.

create or replace function public.preview_discount_coupon(p_code text, p_base_price integer default 49)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  c coupons;
  clean_code text := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9_-]', '', 'g'));
  base_amt integer := greatest(19, coalesce(p_base_price, 49));
  disc_inr integer := 0;
  final_amt integer := base_amt;
begin
  if clean_code = '' then
    return jsonb_build_object('valid', false, 'message', 'Enter a coupon code.');
  end if;

  select * into c
  from public.coupons
  where upper(code) = clean_code
    and active = true
    and kind = 'discount'
    and (expires_at is null or expires_at > now())
    and (max_uses is null or used_count < max_uses)
  limit 1;

  if not found then
    return jsonb_build_object('valid', false, 'code', clean_code, 'message', 'Invalid or expired discount code.');
  end if;

  -- If user is signed in, prevent reusing a single-use code they already redeemed
  if auth.uid() is not null and exists (
    select 1 from public.coupon_redemptions r where r.user_id = auth.uid() and r.code = c.code
  ) then
    return jsonb_build_object('valid', false, 'code', c.code, 'message', 'You have already used this coupon code.');
  end if;

  disc_inr := greatest(1, round((base_amt * least(75, greatest(1, coalesce(c.value, 10)))) / 100.0)::integer);
  disc_inr := least(disc_inr, greatest(0, base_amt - 19));
  final_amt := greatest(19, base_amt - disc_inr);

  return jsonb_build_object(
    'valid', true,
    'code', c.code,
    'value_pct', c.value,
    'discount_inr', disc_inr,
    'final_price', final_amt,
    'message', format('%s applied (%s%% / ₹%s OFF)', c.code, c.value, disc_inr)
  );
end $$;

create or replace function public.admin_ai_overview()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  ist_today date := (now() at time zone 'Asia/Kolkata')::date;
begin
  if not public.is_admin_jwt() then
    raise exception 'admin only';
  end if;

  return jsonb_build_object(
    'cache_rows', (select count(*) from public.ai_explanation_cache),
    'verified_cache_rows', (select count(*) from public.ai_explanation_cache where verified = true),
    'total_cache_hits', coalesce((select sum(hit_count) from public.ai_explanation_cache), 0),
    'fresh_calls_today', coalesce((select sum(fresh_calls) from public.ai_tutor_daily_usage where usage_date = ist_today), 0),
    'cache_hits_today', coalesce((select sum(cache_hits) from public.ai_tutor_daily_usage where usage_date = ist_today), 0),
    'tts_calls_today', coalesce((select sum(tts_calls) from public.ai_tutor_daily_usage where usage_date = ist_today), 0),
    'feedback_up', (select count(*) from public.ai_feedback where vote > 0),
    'feedback_down', (select count(*) from public.ai_feedback where vote < 0),
    'predicted_total', (select count(*) from public.ai_predicted_questions),
    'predicted_verified', (select count(*) from public.ai_predicted_questions where verified = true),
    'predicted_unverified', (select count(*) from public.ai_predicted_questions where verified = false),
    'recent_cache', coalesce((
      select jsonb_agg(x) from (
        select cache_key, mode, lang, topic, question_preview, model_used, provider, hit_count, verified, thumbs_up, thumbs_down, last_used_at
        from public.ai_explanation_cache
        order by last_used_at desc nulls last, created_at desc
        limit 25
      ) x
    ), '[]'::jsonb),
    'predicted_queue', coalesce((
      select jsonb_agg(y) from (
        select id, exam_key, subject, chapter, topic, difficulty, question_en, question_hi, options_en, options_hi, correct_index, solution_en, solution_hi, model_used, verified, thumbs_up, thumbs_down, created_at
        from public.ai_predicted_questions
        order by verified asc, created_at desc
        limit 30
      ) y
    ), '[]'::jsonb)
  );
end $$;

create or replace function public.admin_moderate_ai_item(p_target text, p_id text, p_action text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin_jwt() then
    raise exception 'admin only';
  end if;

  if p_target = 'predicted' then
    if p_action = 'verify' then
      update public.ai_predicted_questions set verified = true, updated_at = now() where id = p_id;
    elsif p_action = 'unverify' then
      update public.ai_predicted_questions set verified = false, updated_at = now() where id = p_id;
    elsif p_action = 'delete' then
      delete from public.ai_predicted_questions where id = p_id;
    else
      raise exception 'unknown action';
    end if;
  elsif p_target = 'cache' then
    if p_action = 'verify' then
      update public.ai_explanation_cache set verified = true, updated_at = now() where cache_key = p_id;
    elsif p_action = 'delete' then
      delete from public.ai_explanation_cache where cache_key = p_id;
    else
      raise exception 'unknown action';
    end if;
  else
    raise exception 'unknown target';
  end if;

  perform public.log_admin('moderate_ai', jsonb_build_object('target', p_target, 'id', p_id, 'action', p_action));
  return jsonb_build_object('ok', true);
end $$;

revoke all on function public.preview_discount_coupon(text, integer) from public;
grant execute on function public.preview_discount_coupon(text, integer) to anon, authenticated;

revoke all on function public.admin_ai_overview(), public.admin_moderate_ai_item(text, text, text) from public, anon;
grant execute on function public.admin_ai_overview(), public.admin_moderate_ai_item(text, text, text) to authenticated;
