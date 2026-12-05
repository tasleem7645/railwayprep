-- =========================================================================
-- RAILWAYPREP PORTAL - ANSWER KEY PRO V3 ADDONS (BATCH A & B)
-- Safe idempotent migration: preserves all existing data in answer_key_shift_entries.
-- Run once in Supabase Dashboard -> SQL Editor -> Run
-- =========================================================================

-- 1. Upgrade Shift Stats RPC with Zone-Wise Rank & 5-Band Marks Histogram
CREATE OR REPLACE FUNCTION public.get_answer_key_shift_stats_v2(
  p_shift_key TEXT,
  p_raw_score NUMERIC DEFAULT NULL,
  p_category TEXT DEFAULT 'UR',
  p_zone_code TEXT DEFAULT 'ALL',
  p_max_marks NUMERIC DEFAULT 100
)
RETURNS JSONB AS $$
DECLARE
  v_total INT := 0;
  v_avg NUMERIC := NULL;
  v_top NUMERIC := NULL;
  v_top10_avg NUMERIC := NULL;
  v_higher INT := 0;
  v_rank INT := NULL;
  v_percentile NUMERIC := NULL;
  v_cat_total INT := 0;
  v_cat_higher INT := 0;
  v_cat_rank INT := NULL;
  v_zone_total INT := 0;
  v_zone_higher INT := 0;
  v_zone_rank INT := NULL;
  v_zone_cat_total INT := 0;
  v_zone_cat_rank INT := NULL;
  v_cat TEXT := UPPER(COALESCE(NULLIF(TRIM(p_category), ''), 'UR'));
  v_zone TEXT := UPPER(COALESCE(NULLIF(TRIM(p_zone_code), ''), 'ALL'));
  v_max NUMERIC := GREATEST(1, COALESCE(p_max_marks, 100));
  v_b1 INT := 0;
  v_b2 INT := 0;
  v_b3 INT := 0;
  v_b4 INT := 0;
  v_b5 INT := 0;
BEGIN
  SELECT
    COUNT(*),
    ROUND(AVG(raw_score), 2),
    MAX(raw_score),
    COUNT(*) FILTER (WHERE (raw_score / GREATEST(1, max_marks)) < 0.30),
    COUNT(*) FILTER (WHERE (raw_score / GREATEST(1, max_marks)) >= 0.30 AND (raw_score / GREATEST(1, max_marks)) < 0.45),
    COUNT(*) FILTER (WHERE (raw_score / GREATEST(1, max_marks)) >= 0.45 AND (raw_score / GREATEST(1, max_marks)) < 0.60),
    COUNT(*) FILTER (WHERE (raw_score / GREATEST(1, max_marks)) >= 0.60 AND (raw_score / GREATEST(1, max_marks)) < 0.75),
    COUNT(*) FILTER (WHERE (raw_score / GREATEST(1, max_marks)) >= 0.75)
  INTO v_total, v_avg, v_top, v_b1, v_b2, v_b3, v_b4, v_b5
  FROM public.answer_key_shift_entries
  WHERE shift_key = p_shift_key;

  IF v_total > 0 THEN
    SELECT ROUND(AVG(sub.raw_score), 2)
    INTO v_top10_avg
    FROM (
      SELECT raw_score
      FROM public.answer_key_shift_entries
      WHERE shift_key = p_shift_key
      ORDER BY raw_score DESC
      LIMIT GREATEST(1, CEIL(v_total * 0.10)::INT)
    ) sub;
  END IF;

  SELECT COUNT(*)
  INTO v_cat_total
  FROM public.answer_key_shift_entries
  WHERE shift_key = p_shift_key AND UPPER(category) = v_cat;

  IF v_zone <> 'ALL' THEN
    SELECT COUNT(*)
    INTO v_zone_total
    FROM public.answer_key_shift_entries
    WHERE shift_key = p_shift_key AND UPPER(zone_code) = v_zone;

    SELECT COUNT(*)
    INTO v_zone_cat_total
    FROM public.answer_key_shift_entries
    WHERE shift_key = p_shift_key AND UPPER(zone_code) = v_zone AND UPPER(category) = v_cat;
  END IF;

  IF v_total > 0 AND p_raw_score IS NOT NULL THEN
    SELECT COUNT(*) INTO v_higher
    FROM public.answer_key_shift_entries
    WHERE shift_key = p_shift_key AND raw_score > p_raw_score;

    v_rank := v_higher + 1;
    v_percentile := ROUND(GREATEST(1, LEAST(100, ((v_total - v_higher)::numeric / v_total) * 100)), 1);

    IF v_cat_total > 0 THEN
      SELECT COUNT(*) INTO v_cat_higher
      FROM public.answer_key_shift_entries
      WHERE shift_key = p_shift_key AND UPPER(category) = v_cat AND raw_score > p_raw_score;
      v_cat_rank := v_cat_higher + 1;
    END IF;

    IF v_zone <> 'ALL' AND v_zone_total > 0 THEN
      SELECT COUNT(*) INTO v_zone_higher
      FROM public.answer_key_shift_entries
      WHERE shift_key = p_shift_key AND UPPER(zone_code) = v_zone AND raw_score > p_raw_score;
      v_zone_rank := v_zone_higher + 1;

      IF v_zone_cat_total > 0 THEN
        SELECT COUNT(*) INTO v_zone_cat_rank
        FROM (
          SELECT 1 FROM public.answer_key_shift_entries
          WHERE shift_key = p_shift_key AND UPPER(zone_code) = v_zone AND UPPER(category) = v_cat AND raw_score > p_raw_score
        ) zc;
        v_zone_cat_rank := v_zone_cat_rank + 1;
      END IF;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'shift_key', p_shift_key,
    'total_in_shift', v_total,
    'shift_avg', v_avg,
    'shift_topper', v_top,
    'shift_top_avg', COALESCE(v_top10_avg, v_top),
    'overall_rank', v_rank,
    'percentile', v_percentile,
    'category', v_cat,
    'category_total', v_cat_total,
    'category_rank', v_cat_rank,
    'zone_code', v_zone,
    'zone_total', v_zone_total,
    'zone_rank', v_zone_rank,
    'zone_cat_total', v_zone_cat_total,
    'zone_cat_rank', v_zone_cat_rank,
    'distribution', jsonb_build_array(v_b1, v_b2, v_b3, v_b4, v_b5)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. All-Shifts Comparison & Normalization Calibration RPC
CREATE OR REPLACE FUNCTION public.get_exam_shifts_comparison(
  p_exam_preset TEXT DEFAULT 'ntpc-grad-2025'
)
RETURNS JSONB AS $$
DECLARE
  v_global_avg NUMERIC := NULL;
  v_global_top NUMERIC := NULL;
  v_shifts JSONB := '[]'::jsonb;
BEGIN
  SELECT ROUND(AVG(raw_score), 2), ROUND(MAX(raw_score), 2)
  INTO v_global_avg, v_global_top
  FROM public.answer_key_shift_entries
  WHERE exam_preset = p_exam_preset;

  SELECT COALESCE(jsonb_agg(row_to_json(t)), '[]'::jsonb)
  INTO v_shifts
  FROM (
    SELECT
      shift_key,
      MAX(exam_title) AS exam_title,
      COUNT(*)::INT AS candidates,
      ROUND(AVG(raw_score), 2) AS avg_score,
      ROUND(MAX(raw_score), 2) AS topper_score,
      MAX(max_marks) AS max_marks
    FROM public.answer_key_shift_entries
    WHERE exam_preset = p_exam_preset
    GROUP BY shift_key
    ORDER BY COUNT(*) DESC, MAX(updated_at) DESC
    LIMIT 15
  ) t;

  RETURN jsonb_build_object(
    'exam_preset', p_exam_preset,
    'global_avg', v_global_avg,
    'global_top', v_global_top,
    'shifts', v_shifts
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Crowd-Verified Official Answer Key Objection Flagging Table & RPCs
CREATE TABLE IF NOT EXISTS public.answer_key_objection_flags (
  id BIGSERIAL PRIMARY KEY,
  shift_key TEXT NOT NULL,
  question_id TEXT NOT NULL,
  exam_preset TEXT NOT NULL DEFAULT 'ntpc-grad',
  device_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_ak_obj_flag UNIQUE (shift_key, question_id, device_hash)
);

CREATE INDEX IF NOT EXISTS idx_ak_obj_shift
  ON public.answer_key_objection_flags (shift_key, question_id);

ALTER TABLE public.answer_key_objection_flags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "No direct obj flag reads" ON public.answer_key_objection_flags;
CREATE POLICY "No direct obj flag reads"
  ON public.answer_key_objection_flags
  FOR SELECT
  USING (false);

CREATE OR REPLACE FUNCTION public.get_shift_objection_counts(
  p_shift_key TEXT
)
RETURNS JSONB AS $$
DECLARE
  v_counts JSONB := '{}'::jsonb;
BEGIN
  SELECT COALESCE(jsonb_object_agg(question_id, cnt), '{}'::jsonb)
  INTO v_counts
  FROM (
    SELECT question_id, COUNT(*)::INT AS cnt
    FROM public.answer_key_objection_flags
    WHERE shift_key = p_shift_key
    GROUP BY question_id
    ORDER BY cnt DESC
    LIMIT 100
  ) sub;
  RETURN v_counts;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.flag_answer_key_objection(
  p_shift_key TEXT,
  p_question_id TEXT,
  p_exam_preset TEXT DEFAULT 'ntpc-grad',
  p_device_hash TEXT DEFAULT '',
  p_active BOOLEAN DEFAULT true
)
RETURNS JSONB AS $$
DECLARE
  v_shift TEXT := LEFT(COALESCE(NULLIF(TRIM(p_shift_key), ''), 'rrb_general_shift'), 120);
  v_qid TEXT := LEFT(COALESCE(NULLIF(TRIM(p_question_id), ''), '0'), 48);
  v_hash TEXT := LEFT(COALESCE(NULLIF(TRIM(p_device_hash), ''), 'anon_default'), 64);
BEGIN
  IF p_active THEN
    INSERT INTO public.answer_key_objection_flags (shift_key, question_id, exam_preset, device_hash)
    VALUES (v_shift, v_qid, LEFT(COALESCE(p_exam_preset, 'ntpc-grad'), 32), v_hash)
    ON CONFLICT (shift_key, question_id, device_hash) DO NOTHING;
  ELSE
    DELETE FROM public.answer_key_objection_flags
    WHERE shift_key = v_shift AND question_id = v_qid AND device_hash = v_hash;
  END IF;

  RETURN public.get_shift_objection_counts(v_shift);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.get_answer_key_shift_stats_v2(TEXT, NUMERIC, TEXT, TEXT, NUMERIC) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_exam_shifts_comparison(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_shift_objection_counts(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.flag_answer_key_objection(TEXT, TEXT, TEXT, TEXT, BOOLEAN) TO anon, authenticated;
