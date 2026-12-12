-- Pass type + VIP visual treatment. Rank order remains score-only.
alter table public.profiles drop constraint if exists profiles_pass_source_check;
alter table public.profiles add constraint profiles_pass_source_check
  check (pass_source is null or pass_source in ('paid','points','referral','coupon','admin_grant','free'));

create or replace function public.pass_type_for_user(p_user_id uuid)
returns text language plpgsql stable security definer set search_path = public, pg_temp as $$
declare p public.profiles%rowtype; v_plan text;
begin
  if p_user_id is null then return 'free'; end if;
  select * into p from public.profiles where id = p_user_id;
  if not found or not coalesce(p.is_pass_pro,false)
     or (p.pass_pro_expires_at is not null and p.pass_pro_expires_at <= now()) then
    return 'free';
  end if;
  if p.pass_source = 'admin_grant' or p.pass_pro_plan = 'admin_grant' then return 'admin_grant'; end if;
  if p.pass_source = 'coupon' or p.pass_pro_plan = 'coupon' then return 'coupon'; end if;
  if p.pass_source = 'points' or p.pass_pro_plan = 'points' then return 'points'; end if;
  if p.pass_source = 'referral' or p.pass_pro_plan = 'referral_trial' then return 'referral'; end if;
  select plan_key into v_plan from public.pass_pro_payments
   where user_id = p_user_id and status in ('approved','verified')
   order by created_at desc limit 1;
  if v_plan in ('maha_pack_vip','cbat_express_15d','pass_pro_annual') then return v_plan; end if;
  if p.pass_pro_plan in ('maha_pack_vip','cbat_express_15d','pass_pro_annual') then return p.pass_pro_plan; end if;
  return 'pass_pro_annual';
end $$;
revoke all on function public.pass_type_for_user(uuid) from public, anon, authenticated;

drop function if exists public.get_leaderboard(text, integer, text, text, text);
create function public.get_leaderboard(
  p_period text default 'weekly', p_limit integer default 50,
  p_zone text default null, p_category text default null, p_gender text default null)
returns table(rank bigint, display_name text, target_exam text, best_score_pct numeric,
  best_accuracy numeric, attempts bigint, last_attempt_at timestamptz,
  rrb_zone text, category text, is_me boolean, pass_type text)
language sql stable security definer set search_path = public, pg_temp as $$
  with bounds as (
    select case when lower(coalesce(p_period,'weekly')) = 'daily'
      then date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'
      else now() - interval '7 days' end as since
  ), filters as (
    select
      nullif(nullif(nullif(trim(coalesce(p_zone,'')), ''), 'all'), 'prefer_not_to_say') as zone,
      nullif(nullif(nullif(trim(coalesce(p_category,'')), ''), 'all'), 'prefer_not_to_say') as category,
      nullif(nullif(nullif(trim(coalesce(p_gender,'')), ''), 'all'), 'prefer_not_to_say') as gender
  ), per_user as (
    select a.user_id,
      max(case when a.total_marks > 0 then round(a.score / a.total_marks * 100, 2) end) as best_score_pct,
      max(a.accuracy) as best_accuracy, count(*) as attempts, max(a.created_at) as last_attempt_at
    from public.test_attempts a, bounds b
    where a.created_at >= b.since
      and a.correct_count + a.wrong_count > 0 and a.score <= a.total_marks
      and a.score >= -a.total_marks and a.accuracy between 0 and 100 and a.total_marks > 0
      and a.test_id not like 'pyq_topic_%' and a.test_id not like 'mistake_retest_%'
      and a.test_id not like 'adaptive_%' and a.test_id not like 'personal\_%'
      and a.test_id not like 'ak\_reattempt\_%'
    group by a.user_id
  )
  select row_number() over (order by u.best_score_pct desc nulls last, u.best_accuracy desc nulls last, u.attempts desc) as rank,
    coalesce(nullif(split_part(trim(p.full_name), ' ', 1), ''), 'Student') as display_name,
    p.target_exam, u.best_score_pct, u.best_accuracy, u.attempts, u.last_attempt_at,
    case when p.rrb_zone = 'prefer_not_to_say' then null else p.rrb_zone end as rrb_zone,
    case when p.category = 'prefer_not_to_say' then null else p.category end as category,
    (auth.uid() is not null and u.user_id = auth.uid()) as is_me,
    public.pass_type_for_user(u.user_id) as pass_type
  from per_user u join public.profiles p on p.id = u.user_id cross join filters f
  where p.leaderboard_opt_in = true
    and not exists (select 1 from public.leaderboard_exclusions e where e.user_id = u.user_id)
    and (f.zone is null or p.rrb_zone = f.zone)
    and (f.category is null or p.category = f.category)
    and (f.gender is null or p.gender = f.gender)
  order by rank limit least(greatest(coalesce(p_limit, 50), 1), 100);
$$;
revoke all on function public.get_leaderboard(text, integer, text, text, text) from public;
grant execute on function public.get_leaderboard(text, integer, text, text, text) to anon, authenticated;

create or replace function public.get_shift_leaderboard(p_test_id text, p_user_score numeric default null)
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
declare v_uid uuid := auth.uid(); v_result jsonb;
begin
  with best as (
    select distinct on (a.user_id) a.user_id, a.score, a.total_marks, a.accuracy,
      a.time_taken_seconds, a.created_at,
      coalesce(nullif(split_part(trim(p.full_name), ' ', 1), ''), 'Student') as display_name,
      coalesce(p.leaderboard_opt_in, true) as listed
    from public.test_attempts a left join public.profiles p on p.id = a.user_id
    where a.test_id = p_test_id and a.test_id not like 'personal\_%' and a.test_id not like 'adaptive\_%'
      and a.correct_count + a.wrong_count > 0 and a.score <= a.total_marks
      and a.score >= -a.total_marks and a.accuracy between 0 and 100 and a.total_marks > 0
    order by a.user_id, a.score desc, a.time_taken_seconds asc, a.created_at asc
  ), ranked as (
    select *, row_number() over (order by score desc, time_taken_seconds asc, created_at asc) as rank
    from best where listed or user_id = v_uid
  ), stats as (
    select count(*)::int as total, round(avg(score), 2) as avg_score, max(score) as top_score from ranked
  ), me as (select * from ranked where user_id = v_uid limit 1),
  guest_rank as (
    select case when p_user_score is null or v_uid is not null then null
      else (select count(*)::int + 1 from ranked where score > least(greatest(p_user_score, -1000), 1000)) end as rank
  )
  select jsonb_build_object(
    'test_id', p_test_id, 'total_participants', (select total from stats),
    'avg_score', (select avg_score from stats), 'top_score', (select top_score from stats),
    'user_rank', coalesce((select rank from me), (select rank from guest_rank)),
    'user_percentile', case when (select total from stats) > 1
       and coalesce((select rank from me), (select rank from guest_rank)) is not null
      then round(((select total from stats) - coalesce((select rank from me), (select rank from guest_rank)))::numeric
        / ((select total from stats) - 1) * 100, 1) else null end,
    'toppers', coalesce((select jsonb_agg(jsonb_build_object(
        'rank', rank, 'display_name', display_name, 'pass_type', public.pass_type_for_user(user_id),
        'score', score, 'total_marks', total_marks, 'accuracy', accuracy,
        'time_taken_seconds', time_taken_seconds, 'is_me', (v_uid is not null and user_id = v_uid)
      ) order by rank) from (select * from ranked where listed order by rank limit 10) t), '[]'::jsonb),
    'my_row', (select case when exists (select 1 from me) then jsonb_build_object(
        'rank', (select rank from me), 'display_name', (select display_name from me),
        'pass_type', public.pass_type_for_user(v_uid), 'score', (select score from me),
        'total_marks', (select total_marks from me), 'accuracy', (select accuracy from me),
        'time_taken_seconds', (select time_taken_seconds from me), 'is_me', true) else null end)
  ) into v_result;
  return v_result;
end $$;
revoke all on function public.get_shift_leaderboard(text, numeric) from public;
grant execute on function public.get_shift_leaderboard(text, numeric) to anon, authenticated;
create or replace function public.get_group_room(p_code text, p_member_id uuid, p_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare r public.group_rooms; m public.group_members;
begin
  m := public.group_member_ok(p_member_id,p_token);
  select * into r from public.group_rooms where code=upper(trim(p_code));
  if r.id is null or r.id <> m.room_id then raise exception 'room not found for member'; end if;
  return jsonb_build_object(
    'room', to_jsonb(r),
    'members', coalesce((select jsonb_agg(jsonb_build_object(
        'id',gm.id,'display_name',gm.display_name,'pass_type',public.pass_type_for_user(gm.user_id),'is_host',gm.is_host,'ready',gm.ready,'notify_opt_out',gm.notify_opt_out,'joined_at',gm.joined_at)
        order by gm.joined_at) from public.group_members gm where gm.room_id=r.id),'[]'::jsonb),
    'attempts', coalesce((select jsonb_agg(to_jsonb(ga) order by ga.score desc, ga.accuracy desc, ga.time_taken_seconds asc)
        from public.group_attempts ga where ga.room_id=r.id),'[]'::jsonb),
    'messages', coalesce((select jsonb_agg(jsonb_build_object(
        'id',msg.id,'member_id',msg.member_id,'display_name',gm.display_name,'body',msg.body,
        'reactions',msg.reactions,'created_at',msg.created_at) order by msg.created_at)
        from (select * from public.group_messages where room_id=r.id order by created_at desc limit 100) msg
        join public.group_members gm on gm.id=msg.member_id),'[]'::jsonb),
    -- All-time across this group (rematch chain): wins, played, best score.
    'all_time', coalesce((
      with winners as (
        select distinct on (ga.room_id) ga.room_id,
          coalesce(gm.user_id::text, gm.guest_key_hash) as identity,
          gm.display_name
        from public.group_attempts ga
        join public.group_members gm on gm.id=ga.member_id
        join public.group_rooms gr on gr.id=ga.room_id
        where gr.group_id=r.group_id
          and (select count(*) from public.group_attempts x where x.room_id=ga.room_id) >= 2
        order by ga.room_id, ga.score desc, ga.accuracy desc, ga.time_taken_seconds asc
      ), played as (
        select coalesce(gm.user_id::text, gm.guest_key_hash) as identity,
          (array_agg(gm.display_name order by ga.submitted_at desc))[1] as display_name,
          (array_agg(gm.user_id order by ga.submitted_at desc))[1] as user_id,
          count(distinct ga.room_id) as played, max(ga.score) as best_score,
          round(avg(ga.accuracy),1) as avg_accuracy
        from public.group_attempts ga
        join public.group_members gm on gm.id=ga.member_id
        join public.group_rooms gr on gr.id=ga.room_id
        where gr.group_id=r.group_id
        group by 1
      )
      select jsonb_agg(jsonb_build_object(
          'identity',p.identity,'display_name',p.display_name,'pass_type',public.pass_type_for_user(p.user_id),'played',p.played,
          'wins',(select count(*) from winners w where w.identity=p.identity),
          'best_score',p.best_score,'avg_accuracy',p.avg_accuracy)
        order by (select count(*) from winners w where w.identity=p.identity) desc, p.best_score desc)
      from played p),'[]'::jsonb),
    -- Winner of every finished room in this group, oldest first (streaks).
    'room_winners', coalesce((
      select jsonb_agg(jsonb_build_object('room_id',w.room_id,'code',w.code,'identity',w.identity,
          'display_name',w.display_name,'pass_type',public.pass_type_for_user(w.user_id),'created_at',w.created_at) order by w.created_at)
      from (
        select distinct on (ga.room_id) ga.room_id, gr.code, gr.created_at,
          coalesce(gm.user_id::text, gm.guest_key_hash) as identity, gm.display_name, gm.user_id
        from public.group_attempts ga
        join public.group_members gm on gm.id=ga.member_id
        join public.group_rooms gr on gr.id=ga.room_id
        where gr.group_id=r.group_id
          and (select count(*) from public.group_attempts x where x.room_id=ga.room_id) >= 2
        order by ga.room_id, ga.score desc, ga.accuracy desc, ga.time_taken_seconds asc
      ) w),'[]'::jsonb)
  );
end $$;

create or replace function public.get_group_all_india(p_code text, p_member_id uuid, p_token text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare m public.group_members; r public.group_rooms;
begin
  m := public.group_member_ok(p_member_id,p_token);
  select * into r from public.group_rooms where code=upper(trim(p_code));
  if r.id is null or r.id <> m.room_id then raise exception 'room not found for member'; end if;
  return coalesce((
    with unified as (
      select identity, max(score) as best from (
        select 'u:'||user_id::text as identity, score from public.test_attempts where test_id=r.test_id
        union all
        select case when gm.user_id is not null then 'u:'||gm.user_id::text else 'g:'||gm.id::text end,
               ga.score
        from public.group_attempts ga join public.group_members gm on gm.id=ga.member_id
        where ga.room_id=r.id
      ) s group by identity
    ), total as (select count(*) as n from unified)
    select jsonb_agg(jsonb_build_object(
        'member_id', gm.id, 'display_name', gm.display_name, 'pass_type', public.pass_type_for_user(gm.user_id), 'score', ga.score,
        'ai_rank', 1 + (select count(*) from unified u where u.best > ga.score),
        'ai_total', (select n from total),
        'percentile', case when (select n from total) > 1
          then round(100.0 * (select count(*) from unified u where u.best < ga.score)
                     / ((select n from total) - 1), 1) else 100 end)
      order by ga.score desc, ga.accuracy desc, ga.time_taken_seconds asc)
    from public.group_attempts ga
    join public.group_members gm on gm.id=ga.member_id
    where ga.room_id=r.id),'[]'::jsonb);
end $$;
revoke all on function public.get_group_room(text, uuid, text) from public;
grant execute on function public.get_group_room(text, uuid, text) to anon, authenticated;
revoke all on function public.get_group_all_india(text, uuid, text) from public;
grant execute on function public.get_group_all_india(text, uuid, text) to anon, authenticated;

create or replace function public.admin_grant_pass(p_user_id uuid, p_days integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare new_expiry timestamptz;
begin
  if not public.is_admin_jwt() then raise exception 'admin only'; end if;
  if p_days is null or p_days < -3650 or p_days > 3650 then raise exception 'invalid days'; end if;
  select greatest(coalesce(pass_pro_expires_at, now()), now()) + make_interval(days => p_days)
    into new_expiry from profiles where id = p_user_id;
  if new_expiry is null then raise exception 'user not found'; end if;
  update profiles set is_pass_pro = (new_expiry > now()), pass_pro_expires_at = new_expiry,
    paid_until = new_expiry,
    pass_pro_plan = case when new_expiry > now() then 'admin_grant' else 'free' end,
    pass_source = case when new_expiry > now() then 'admin_grant' else pass_source end,
    updated_at = now() where id = p_user_id;
  return jsonb_build_object('user_id', p_user_id, 'pass_pro_expires_at', new_expiry, 'paid_until', new_expiry, 'pass_type', 'admin_grant');
end $$;
revoke all on function public.admin_grant_pass(uuid, integer) from public, anon;
grant execute on function public.admin_grant_pass(uuid, integer) to authenticated;

create or replace function public.redeem_coupon(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c coupons; uid uuid := auth.uid(); was_paid boolean;
begin
  if uid is null then raise exception 'login required'; end if;
  select * into c from coupons where upper(code)=upper(trim(p_code)) and active
    and (expires_at is null or expires_at>now()) and (max_uses is null or used_count<max_uses) for update;
  if not found then raise exception 'invalid or expired coupon'; end if;
  if exists(select 1 from coupon_redemptions where user_id=uid and code=c.code) then raise exception 'coupon already used'; end if;
  insert into coupon_redemptions(user_id,code) values(uid,c.code);
  update coupons set used_count=used_count+1 where code=c.code;
  if c.kind='free_days' then
    select (pass_source='paid' and coalesce(pass_pro_expires_at,now())>now()) into was_paid from profiles where id=uid;
    update profiles set is_pass_pro=true,
      pass_pro_expires_at=greatest(coalesce(pass_pro_expires_at,now()),now())+make_interval(days=>c.value),
      pass_source=case when was_paid then 'paid' else 'coupon' end,
      pass_pro_plan=case when was_paid then pass_pro_plan else 'coupon' end
      where id=uid;
  elsif c.kind='points' then
    insert into points_ledger(user_id,delta,reason,ref_id) values(uid,c.value,'coupon',c.code);
  end if;
  return jsonb_build_object('ok',true,'kind',c.kind,'value',c.value);
end $$;
revoke all on function public.redeem_coupon(text) from public, anon;
grant execute on function public.redeem_coupon(text) to authenticated;
