-- Answer-key score distribution + top 10 (aggregates / anonymised rows only).
-- Source: public.answer_key_shift_entries (no name column exists, so top-10
-- rows are labelled 'Student #<rank>'; device_hash and id are never returned).
--
-- Filter logic (both RPCs):
--   * p_shift_key, when provided, scopes to that shift; otherwise
--     p_exam_preset, when provided, scopes to that exam preset;
--     neither provided = all entries.
--   * p_zone_code filters only when it is not null / '' / 'ALL'.
--   * In the distribution RPC, `zones` counts ignore the zone filter
--     (exam/shift scope only) so the UI can offer zone choices, and
--     `max_marks` is taken from that same scope so a zone with no
--     entries still returns the full bucket skeleton with zero counts.

create or replace function public.get_answer_key_distribution(
  p_exam_preset text default null,
  p_shift_key text default null,
  p_zone_code text default null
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
  v_result jsonb;
begin
  with scope as (
    select e.raw_score, e.max_marks, e.zone_code
    from public.answer_key_shift_entries e
    where case
      when v_shift is not null then e.shift_key = v_shift
      when v_preset is not null then e.exam_preset = v_preset
      else true
    end
  ),
  filtered as (
    select *
    from scope
    where v_zone is null or upper(coalesce(zone_code, '')) = upper(v_zone)
  ),
  stats as (
    select
      (select count(*)::int from filtered) as total,
      (select max(max_marks) from scope) as max_marks
  ),
  bucket_ranges as (
    -- Negative scores (penalty marking) get their own bucket, only when present.
    select -1::numeric as sort_key, null::numeric as bucket_min, 0::numeric as bucket_max
    where exists (select 1 from filtered where raw_score < 0)
    union all
    -- 10-mark ranges from 0; the top bucket is capped at max_marks
    -- (e.g. 70-75 when max_marks = 75, 90-100 when max_marks = 100).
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
        -- Clamp a perfect (or anomalous over-max) score into the top bucket.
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
  )
  select jsonb_build_object(
    'total_participants', s.total,
    'max_marks', s.max_marks,
    'exam_preset', v_preset,
    'shift_key', v_shift,
    'zone_code', v_zone,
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
        from scope
        group by zone_code
      ) z
    ), '[]'::jsonb),
    'generated_at', now()
  )
  into v_result
  from stats s;

  return v_result;
end;
$$;

revoke all on function public.get_answer_key_distribution(text, text, text) from public;
grant execute on function public.get_answer_key_distribution(text, text, text) to anon, authenticated;

comment on function public.get_answer_key_distribution(text, text, text) is
  'Aggregate answer-key score distribution (10-mark buckets) and per-zone counts. Returns no row-level identifiers.';

create or replace function public.get_answer_key_top10(
  p_exam_preset text default null,
  p_shift_key text default null,
  p_zone_code text default null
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

revoke all on function public.get_answer_key_top10(text, text, text) from public;
grant execute on function public.get_answer_key_top10(text, text, text) to anon, authenticated;

comment on function public.get_answer_key_top10(text, text, text) is
  'Top 10 answer-key entries by raw score, anonymised as Student #<rank>. Never returns device_hash or id.';
