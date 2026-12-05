-- =========================================================================
-- RAILWAYPREP PORTAL - CROWDSOURCED ANSWER KEY SHIFT RANK & PERCENTILE
-- Run once in Supabase Dashboard -> SQL Editor -> Run
-- Zero PII stored: anonymous device_hash + shift_key + score metrics only.
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.answer_key_shift_entries (
  id BIGSERIAL PRIMARY KEY,
  shift_key TEXT NOT NULL,
  exam_title TEXT NOT NULL DEFAULT 'RRB CBT Exam',
  exam_preset TEXT NOT NULL DEFAULT 'ntpc-grad',
  category TEXT NOT NULL DEFAULT 'UR',
  zone_code TEXT NOT NULL DEFAULT 'ALL',
  raw_score NUMERIC NOT NULL,
  max_marks NUMERIC NOT NULL DEFAULT 100,
  accuracy NUMERIC NOT NULL DEFAULT 0,
  device_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_answer_key_shift_device UNIQUE (shift_key, device_hash)
);

CREATE INDEX IF NOT EXISTS idx_ak_shift_rank_score
  ON public.answer_key_shift_entries (shift_key, raw_score DESC, accuracy DESC);

CREATE INDEX IF NOT EXISTS idx_ak_exam_preset
  ON public.answer_key_shift_entries (exam_preset);

ALTER TABLE public.answer_key_shift_entries ENABLE ROW LEVEL SECURITY;

-- Block direct client mutations; all writes/aggregates flow through SECURITY DEFINER RPCs
DROP POLICY IF EXISTS "No direct table reads" ON public.answer_key_shift_entries;
CREATE POLICY "No direct table reads"
  ON public.answer_key_shift_entries
  FOR SELECT
  USING (false);

CREATE OR REPLACE FUNCTION public.get_answer_key_shift_stats(
  p_shift_key TEXT,
  p_raw_score NUMERIC DEFAULT NULL,
  p_category TEXT DEFAULT 'UR'
)
RETURNS JSONB AS $$
DECLARE
  v_total INT := 0;
  v_avg NUMERIC := NULL;
  v_top NUMERIC := NULL;
  v_higher INT := 0;
  v_rank INT := NULL;
  v_percentile NUMERIC := NULL;
  v_cat_total INT := 0;
  v_cat_higher INT := 0;
  v_cat_rank INT := NULL;
  v_cat TEXT := UPPER(COALESCE(NULLIF(TRIM(p_category), ''), 'UR'));
BEGIN
  SELECT COUNT(*), ROUND(AVG(raw_score), 2), MAX(raw_score)
  INTO v_total, v_avg, v_top
  FROM public.answer_key_shift_entries
  WHERE shift_key = p_shift_key;

  SELECT COUNT(*)
  INTO v_cat_total
  FROM public.answer_key_shift_entries
  WHERE shift_key = p_shift_key AND UPPER(category) = v_cat;

  IF v_total > 0 AND p_raw_score IS NOT NULL THEN
    SELECT COUNT(*)
    INTO v_higher
    FROM public.answer_key_shift_entries
    WHERE shift_key = p_shift_key AND raw_score > p_raw_score;

    v_rank := v_higher + 1;
    v_percentile := ROUND(GREATEST(1, LEAST(100, ((v_total - v_higher)::numeric / v_total) * 100)), 1);

    IF v_cat_total > 0 THEN
      SELECT COUNT(*)
      INTO v_cat_higher
      FROM public.answer_key_shift_entries
      WHERE shift_key = p_shift_key AND UPPER(category) = v_cat AND raw_score > p_raw_score;
      v_cat_rank := v_cat_higher + 1;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'shift_key', p_shift_key,
    'total_in_shift', v_total,
    'shift_avg', v_avg,
    'shift_topper', v_top,
    'overall_rank', v_rank,
    'percentile', v_percentile,
    'category', v_cat,
    'category_total', v_cat_total,
    'category_rank', v_cat_rank
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.submit_answer_key_rank(
  p_shift_key TEXT,
  p_exam_title TEXT DEFAULT 'RRB CBT Exam',
  p_exam_preset TEXT DEFAULT 'ntpc-grad',
  p_category TEXT DEFAULT 'UR',
  p_zone_code TEXT DEFAULT 'ALL',
  p_raw_score NUMERIC DEFAULT 0,
  p_max_marks NUMERIC DEFAULT 100,
  p_accuracy NUMERIC DEFAULT 0,
  p_device_hash TEXT DEFAULT ''
)
RETURNS JSONB AS $$
DECLARE
  v_clean_shift TEXT := LEFT(COALESCE(NULLIF(TRIM(p_shift_key), ''), 'rrb_general_shift'), 120);
  v_clean_hash TEXT := LEFT(COALESCE(NULLIF(TRIM(p_device_hash), ''), 'anon_default'), 64);
  v_cat TEXT := UPPER(COALESCE(NULLIF(TRIM(p_category), ''), 'UR'));
  v_zone TEXT := UPPER(COALESCE(NULLIF(TRIM(p_zone_code), ''), 'ALL'));
  v_max NUMERIC := GREATEST(1, LEAST(300, COALESCE(p_max_marks, 100)));
  v_score NUMERIC := GREATEST(0, LEAST(v_max, COALESCE(p_raw_score, 0)));
  v_acc NUMERIC := GREATEST(0, LEAST(100, COALESCE(p_accuracy, 0)));
BEGIN
  INSERT INTO public.answer_key_shift_entries (
    shift_key, exam_title, exam_preset, category, zone_code,
    raw_score, max_marks, accuracy, device_hash, created_at, updated_at
  )
  VALUES (
    v_clean_shift, LEFT(COALESCE(p_exam_title, 'RRB CBT Exam'), 140),
    LEFT(COALESCE(p_exam_preset, 'ntpc-grad'), 32),
    v_cat, LEFT(v_zone, 12), v_score, v_max, v_acc, v_clean_hash, now(), now()
  )
  ON CONFLICT (shift_key, device_hash)
  DO UPDATE SET
    category = EXCLUDED.category,
    zone_code = EXCLUDED.zone_code,
    raw_score = EXCLUDED.raw_score,
    max_marks = EXCLUDED.max_marks,
    accuracy = EXCLUDED.accuracy,
    updated_at = now();

  RETURN public.get_answer_key_shift_stats(v_clean_shift, v_score, v_cat);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.get_answer_key_shift_stats(TEXT, NUMERIC, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_answer_key_rank(TEXT, TEXT, TEXT, TEXT, TEXT, NUMERIC, NUMERIC, NUMERIC, TEXT) TO anon, authenticated;
