-- Answer-key distribution + top 10, category-wise.
-- Adds optional p_category to both RPCs (null/'ALL' = all categories).
-- Category values: UR (General), OBC, EWS, SC, ST; horizontal
-- reservations stored in `reservation` are exposed as PwBD (oh/hh/vh)
-- and EXSM (ex_sm). The 3-argument versions are replaced by
-- 4-argument versions with a default, so existing named-argument
-- calls with three parameters keep working.
-- Aggregates / anonymised rows only; no personal data is returned.

drop function if exists public.get_answer_key_distribution(text, text, text);
drop function if exists public.get_answer_key_top10(text, text, text);

create or replace function public.get_answer_key_distribution(
  p_exam_preset text default null,
  p_shift_key text default null,
  p_zone_code text default null,
  p_category text default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_preset text := nullif(trim(coalesce(p_exam_preset, '')), '');
  v_shift text := nullif(trim(coalesce(p_shift_key, '')), '');
  v_zone_raw text := nullif(trim(coalesce(p_zone_code, '')), '');
  v_zone text := case
    when v_zone_raw is null or upper(v_zone_raw) = 'ALL' then null
    else v_zone_raw
  end;
  v_cat_raw text := nullif(trim(coalesce(p_category, '')), '');
  v_cat text := case
    when v_cat_raw is null or upper(v_cat_raw) in ('ALL', 'ALL CATEGORIES') then null
    when upper(v_cat_raw) in ('UR', 'GENERAL', 'GEN', 'UNRESERVED') then 'UR'
    when upper(v_cat_raw) in ('PWBD', 'PWD', 'PH') then 'PwBD'
    when upper(v_cat_raw) in ('EXSM', 'EX-SM', 'EX-SERVICEMAN', 'EX-SERVICEMEN', 'ESM') then 'EXSM'
    else upper(v_cat_raw)
  end;
  v_result jsonb;
begin
  with scope as (
    select e.raw_score, e.max_marks, e.zone_code, e.category, e.reservation,
      case
        when upper(coalesce(e.category, '')) in ('UR', 'GENERAL', 'GEN', 'UNRESERVED') then 'UR'
        when upper(coalesce(e.category, '')) like 'OBC%' then 'OBC'
        else nullif(upper(trim(coalesce(e.category, ''))), '')
      end as cat_code
    from public.answer_key_shift_entries e
    where case
      when v_shift is not null then e.shift_key = v_shift
      when v_preset is not null then e.exam_preset = v_preset
      else true
    end
  ),
  zone_filtered as (
    select *
    from scope
    where v_zone is null or upper(coalesce(zone_code, '')) = upper(v_zone)
  ),
  cat_filtered as (
    -- Category filter only (zone ignored) so zone choices stay complete.
    select *
    from scope
    where v_cat is null
      or (v_cat = 'PwBD' and lower(coalesce(reservation, '')) in ('oh', 'hh', 'vh', 'pwbd', 'pwd'))
      or (v_cat = 'EXSM' and lower(coalesce(reservation, '')) in ('ex_sm', 'exsm', 'esm'))
      or (v_cat not in ('PwBD', 'EXSM') and cat_code = v_cat)
  ),
  filtered as (
    select *
    from cat_filtered
    where v_zone is null or upper(coalesce(zone_code, '')) = upper(v_zone)
  ),
  stats as (
    select
      (select count(*)::int from filtered) as total,
      (select max(max_marks) from scope) as max_marks
  ),
  bucket_ranges as (
    select -1::numeric as sort_key, null::numeric as bucket_min, 0::numeric as bucket_max
    where exists (select 1 from filtered where raw_score < 0)
    union all
    select gs, gs, least(gs + 10, s.max_marks)
    from stats s,
      lateral generate_series(
        0::numeric,
        case
          when s.max_marks % 10 = 0 then s.max_marks - 10
          else floor(s.max_marks / 10) * 10
        end,
        10::numeric
      ) as gs
    where s.max_marks > 0
  ),
  bucket_defs as (
    select
      sort_key,
      bucket_min,
      bucket_max,
      case
        when sort_key = -1 then 'Below 0'
        else
          (case when bucket_min = trunc(bucket_min)
             then trunc(bucket_min)::bigint::text
             else rtrim(rtrim(bucket_min::text, '0'), '.') end)
          || '-' ||
          (case when bucket_max = trunc(bucket_max)
             then trunc(bucket_max)::bigint::text
             else rtrim(rtrim(bucket_max::text, '0'), '.') end)
      end as label
    from bucket_ranges
  ),
  bucket_counts as (
    select
      case
        when f.raw_score < 0 then -1::numeric
        else least(
          floor(f.raw_score / 10) * 10,
          case
            when s.max_marks % 10 = 0 then s.max_marks - 10
            else floor(s.max_marks / 10) * 10
          end
        )
      end as sort_key,
      count(*)::int as cnt
    from filtered f
    cross join stats s
    where f.raw_score is not null and s.max_marks > 0
    group by 1
  ),
  category_defs as (
    select * from (values
      ('UR', 'General (UR)', 1),
      ('OBC', 'OBC', 2),
      ('EWS', 'EWS', 3),
      ('SC', 'SC', 4),
      ('ST', 'ST', 5),
      ('PwBD', 'PwBD', 6),
      ('EXSM', 'Ex-Serviceman', 7)
    ) as d(code, label, sort_key)
  ),
  category_stats as (
    select
      d.code,
      d.label,
      d.sort_key,
      count(z.raw_score)::int as total,
      max(z.raw_score) as top_score,
      round(avg(z.raw_score), 1) as average_score
    from category_defs d
    left join zone_filtered z on
      (d.code = 'PwBD' and lower(coalesce(z.reservation, '')) in ('oh', 'hh', 'vh', 'pwbd', 'pwd'))
      or (d.code = 'EXSM' and lower(coalesce(z.reservation, '')) in ('ex_sm', 'exsm', 'esm'))
      or (d.code not in ('PwBD', 'EXSM') and z.cat_code = d.code)
    group by d.code, d.label, d.sort_key
  )
  select jsonb_build_object(
    'total_participants', s.total,
    'max_marks', s.max_marks,
    'exam_preset', v_preset,
    'shift_key', v_shift,
    'zone_code', v_zone,
    'category', v_cat,
    'buckets', coalesce((
      select jsonb_agg(jsonb_build_object(
        'label', d.label,
        'bucket_min', d.bucket_min,
        'bucket_max', d.bucket_max,
        'count', coalesce(c.cnt, 0),
        'share_pct', coalesce(round(coalesce(c.cnt, 0) * 100.0 / nullif(s.total, 0), 1), 0)
      ) order by d.sort_key)
      from bucket_defs d
      left join bucket_counts c on c.sort_key = d.sort_key
    ), '[]'::jsonb),
    'zones', coalesce((
      select jsonb_agg(jsonb_build_object(
        'zone_code', z.zone_code,
        'total', z.total
      ) order by z.total desc, z.zone_code asc)
      from (
        select zone_code, count(*)::int as total
        from cat_filtered
        group by zone_code
      ) z
    ), '[]'::jsonb),
    'categories', coalesce((
      select jsonb_agg(jsonb_build_object(
        'category', c.code,
        'label', c.label,
        'total', c.total,
        'top_score', c.top_score,
        'average_score', c.average_score
      ) order by c.sort_key)
      from category_stats c
    ), '[]'::jsonb),
    'generated_at', now()
  )
  into v_result
  from stats s;

  return v_result;
end;
$$;

revoke all on function public.get_answer_key_distribution(text, text, text, text) from public;
grant execute on function public.get_answer_key_distribution(text, text, text, text) to anon, authenticated;

comment on function public.get_answer_key_distribution(text, text, text, text) is
  'Aggregate answer-key score distribution (10-mark buckets) with zone and category counts. Optional p_category: UR/OBC/EWS/SC/ST/PwBD/EXSM. Returns no row-level identifiers.';

create or replace function public.get_answer_key_top10(
  p_exam_preset text default null,
  p_shift_key text default null,
  p_zone_code text default null,
  p_category text default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_preset text := nullif(trim(coalesce(p_exam_preset, '')), '');
  v_shift text := nullif(trim(coalesce(p_shift_key, '')), '');
  v_zone_raw text := nullif(trim(coalesce(p_zone_code, '')), '');
  v_zone text := case
    when v_zone_raw is null or upper(v_zone_raw) = 'ALL' then null
    else v_zone_raw
  end;
  v_cat_raw text := nullif(trim(coalesce(p_category, '')), '');
  v_cat text := case
    when v_cat_raw is null or upper(v_cat_raw) in ('ALL', 'ALL CATEGORIES') then null
    when upper(v_cat_raw) in ('UR', 'GENERAL', 'GEN', 'UNRESERVED') then 'UR'
    when upper(v_cat_raw) in ('PWBD', 'PWD', 'PH') then 'PwBD'
    when upper(v_cat_raw) in ('EXSM', 'EX-SM', 'EX-SERVICEMAN', 'EX-SERVICEMEN', 'ESM') then 'EXSM'
    else upper(v_cat_raw)
  end;
  v_result jsonb;
begin
  with ranked as (
    select
      row_number() over (
        order by e.raw_score desc nulls last,
                 e.accuracy desc nulls last,
                 e.created_at asc,
                 e.id asc
      ) as rank,
      e.raw_score,
      e.norm_score,
      e.accuracy,
      e.category,
      e.zone_code,
      e.max_marks
    from public.answer_key_shift_entries e
    where case
        when v_shift is not null then e.shift_key = v_shift
        when v_preset is not null then e.exam_preset = v_preset
        else true
      end
      and (v_zone is null or upper(coalesce(e.zone_code, '')) = upper(v_zone))
      and (
        v_cat is null
        or (v_cat = 'PwBD' and lower(coalesce(e.reservation, '')) in ('oh', 'hh', 'vh', 'pwbd', 'pwd'))
        or (v_cat = 'EXSM' and lower(coalesce(e.reservation, '')) in ('ex_sm', 'exsm', 'esm'))
        or (v_cat not in ('PwBD', 'EXSM') and (
          case
            when upper(coalesce(e.category, '')) in ('UR', 'GENERAL', 'GEN', 'UNRESERVED') then 'UR'
            when upper(coalesce(e.category, '')) like 'OBC%' then 'OBC'
            else nullif(upper(trim(coalesce(e.category, ''))), '')
          end
        ) = v_cat)
      )
    order by e.raw_score desc nulls last,
             e.accuracy desc nulls last,
             e.created_at asc,
             e.id asc
    limit 10
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'rank', rank,
    'display_name', 'Student #' || rank,
    'raw_score', raw_score,
    'norm_score', norm_score,
    'accuracy', accuracy,
    'category', category,
    'zone_code', zone_code,
    'max_marks', max_marks
  ) order by rank), '[]'::jsonb)
  into v_result
  from ranked;

  return v_result;
end;
$$;

revoke all on function public.get_answer_key_top10(text, text, text, text) from public;
grant execute on function public.get_answer_key_top10(text, text, text, text) to anon, authenticated;

comment on function public.get_answer_key_top10(text, text, text, text) is
  'Top 10 answer-key entries by raw score, anonymised as Student #<rank>. Optional p_category filter. Never returns device_hash or id.';
