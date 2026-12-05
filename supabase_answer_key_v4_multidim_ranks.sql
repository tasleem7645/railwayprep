-- =========================================================================
-- RAILWAYPREP PORTAL - ANSWER KEY PRO V4 MULTI-DIMENSIONAL RAW & NORMALIZED RANKS
-- Optional idempotent migration (safe on top of V1/V2/V3 without data loss).
-- Run in Supabase Dashboard -> SQL Editor when ready for exact cross-shift SQL ranking.
-- Zero PII stored: anonymous device_hash + shift_key + score metrics only.
-- =========================================================================

ALTER TABLE IF EXISTS public.answer_key_shift_entries
  ADD COLUMN IF NOT EXISTS norm_score NUMERIC DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS reservation TEXT NOT NULL DEFAULT 'none';

CREATE INDEX IF NOT EXISTS idx_ak_exam_raw_rank
  ON public.answer_key_shift_entries (exam_preset, raw_score DESC, accuracy DESC);

CREATE INDEX IF NOT EXISTS idx_ak_exam_norm_rank
  ON public.answer_key_shift_entries (exam_preset, COALESCE(norm_score, raw_score) DESC, accuracy DESC);

CREATE OR REPLACE FUNCTION public.get_answer_key_multidim_ranks(
  p_shift_key TEXT,
  p_exam_preset TEXT DEFAULT 'ntpc-grad-2025',
  p_raw_score NUMERIC DEFAULT NULL,
  p_norm_score NUMERIC DEFAULT NULL,
  p_category TEXT DEFAULT 'UR',
  p_zone_code TEXT DEFAULT 'ALL'
)
RETURNS JSONB AS $$
DECLARE
  v_cat TEXT := UPPER(COALESCE(NULLIF(TRIM(p_category), ''), 'UR'));
  v_zone TEXT := UPPER(COALESCE(NULLIF(TRIM(p_zone_code), ''), 'ALL'));
  v_raw NUMERIC := COALESCE(p_raw_score, 0);
  v_norm NUMERIC := COALESCE(p_norm_score, p_raw_score, 0);

  -- Exam-wide totals & raw ranks
  v_exam_total INT := 0;
  v_exam_cat_total INT := 0;
  v_exam_zone_total INT := 0;
  v_exam_cat_zone_total INT := 0;
  v_raw_overall_rank INT := NULL;
  v_raw_cat_rank INT := NULL;
  v_raw_zone_rank INT := NULL;
  v_raw_cat_zone_rank INT := NULL;

  -- Exam-wide normalized ranks
  v_norm_overall_rank INT := NULL;
  v_norm_cat_rank INT := NULL;
  v_norm_zone_rank INT := NULL;
  v_norm_cat_zone_rank INT := NULL;

  -- Shift-scoped ranks
  v_shift_total INT := 0;
  v_shift_rank INT := NULL;
  v_shift_cat_total INT := 0;
  v_shift_cat_rank INT := NULL;
  v_shift_zone_total INT := 0;
  v_shift_zone_rank INT := NULL;
  v_shift_cat_zone_total INT := 0;
  v_shift_cat_zone_rank INT := NULL;
BEGIN
  -- Exam-wide aggregates
  SELECT
    COUNT(*)::INT,
    COUNT(*) FILTER (WHERE UPPER(category) = v_cat)::INT,
    CASE WHEN v_zone <> 'ALL' THEN COUNT(*) FILTER (WHERE UPPER(zone_code) = v_zone)::INT ELSE COUNT(*)::INT END,
    CASE WHEN v_zone <> 'ALL' THEN COUNT(*) FILTER (WHERE UPPER(zone_code) = v_zone AND UPPER(category) = v_cat)::INT ELSE COUNT(*) FILTER (WHERE UPPER(category) = v_cat)::INT END,
    (COUNT(*) FILTER (WHERE raw_score > v_raw) + 1)::INT,
    (COUNT(*) FILTER (WHERE UPPER(category) = v_cat AND raw_score > v_raw) + 1)::INT,
    CASE WHEN v_zone <> 'ALL' THEN (COUNT(*) FILTER (WHERE UPPER(zone_code) = v_zone AND raw_score > v_raw) + 1)::INT ELSE (COUNT(*) FILTER (WHERE raw_score > v_raw) + 1)::INT END,
    CASE WHEN v_zone <> 'ALL' THEN (COUNT(*) FILTER (WHERE UPPER(zone_code) = v_zone AND UPPER(category) = v_cat AND raw_score > v_raw) + 1)::INT ELSE (COUNT(*) FILTER (WHERE UPPER(category) = v_cat AND raw_score > v_raw) + 1)::INT END,
    (COUNT(*) FILTER (WHERE COALESCE(norm_score, raw_score) > v_norm) + 1)::INT,
    (COUNT(*) FILTER (WHERE UPPER(category) = v_cat AND COALESCE(norm_score, raw_score) > v_norm) + 1)::INT,
    CASE WHEN v_zone <> 'ALL' THEN (COUNT(*) FILTER (WHERE UPPER(zone_code) = v_zone AND COALESCE(norm_score, raw_score) > v_norm) + 1)::INT ELSE (COUNT(*) FILTER (WHERE COALESCE(norm_score, raw_score) > v_norm) + 1)::INT END,
    CASE WHEN v_zone <> 'ALL' THEN (COUNT(*) FILTER (WHERE UPPER(zone_code) = v_zone AND UPPER(category) = v_cat AND COALESCE(norm_score, raw_score) > v_norm) + 1)::INT ELSE (COUNT(*) FILTER (WHERE UPPER(category) = v_cat AND COALESCE(norm_score, raw_score) > v_norm) + 1)::INT END
  INTO
    v_exam_total, v_exam_cat_total, v_exam_zone_total, v_exam_cat_zone_total,
    v_raw_overall_rank, v_raw_cat_rank, v_raw_zone_rank, v_raw_cat_zone_rank,
    v_norm_overall_rank, v_norm_cat_rank, v_norm_zone_rank, v_norm_cat_zone_rank
  FROM public.answer_key_shift_entries
  WHERE exam_preset = p_exam_preset;

  -- Shift-scoped aggregates
  SELECT
    COUNT(*)::INT,
    (COUNT(*) FILTER (WHERE raw_score > v_raw) + 1)::INT,
    COUNT(*) FILTER (WHERE UPPER(category) = v_cat)::INT,
    (COUNT(*) FILTER (WHERE UPPER(category) = v_cat AND raw_score > v_raw) + 1)::INT,
    CASE WHEN v_zone <> 'ALL' THEN COUNT(*) FILTER (WHERE UPPER(zone_code) = v_zone)::INT ELSE COUNT(*)::INT END,
    CASE WHEN v_zone <> 'ALL' THEN (COUNT(*) FILTER (WHERE UPPER(zone_code) = v_zone AND raw_score > v_raw) + 1)::INT ELSE (COUNT(*) FILTER (WHERE raw_score > v_raw) + 1)::INT END,
    CASE WHEN v_zone <> 'ALL' THEN COUNT(*) FILTER (WHERE UPPER(zone_code) = v_zone AND UPPER(category) = v_cat)::INT ELSE COUNT(*) FILTER (WHERE UPPER(category) = v_cat)::INT END,
    CASE WHEN v_zone <> 'ALL' THEN (COUNT(*) FILTER (WHERE UPPER(zone_code) = v_zone AND UPPER(category) = v_cat AND raw_score > v_raw) + 1)::INT ELSE (COUNT(*) FILTER (WHERE UPPER(category) = v_cat AND raw_score > v_raw) + 1)::INT END
  INTO
    v_shift_total, v_shift_rank,
    v_shift_cat_total, v_shift_cat_rank,
    v_shift_zone_total, v_shift_zone_rank,
    v_shift_cat_zone_total, v_shift_cat_zone_rank
  FROM public.answer_key_shift_entries
  WHERE shift_key = p_shift_key;

  RETURN jsonb_build_object(
    'exam_total', v_exam_total,
    'exam_cat_total', v_exam_cat_total,
    'exam_zone_total', v_exam_zone_total,
    'exam_cat_zone_total', v_exam_cat_zone_total,
    'raw_overall_rank', CASE WHEN v_exam_total > 0 THEN v_raw_overall_rank ELSE NULL END,
    'raw_cat_rank', CASE WHEN v_exam_cat_total > 0 THEN v_raw_cat_rank ELSE NULL END,
    'raw_zone_rank', CASE WHEN v_exam_zone_total > 0 THEN v_raw_zone_rank ELSE NULL END,
    'raw_cat_zone_rank', CASE WHEN v_exam_cat_zone_total > 0 THEN v_raw_cat_zone_rank ELSE NULL END,
    'norm_overall_rank', CASE WHEN v_exam_total > 0 THEN v_norm_overall_rank ELSE NULL END,
    'norm_cat_rank', CASE WHEN v_exam_cat_total > 0 THEN v_norm_cat_rank ELSE NULL END,
    'norm_zone_rank', CASE WHEN v_exam_zone_total > 0 THEN v_norm_zone_rank ELSE NULL END,
    'norm_cat_zone_rank', CASE WHEN v_exam_cat_zone_total > 0 THEN v_norm_cat_zone_rank ELSE NULL END,
    'shift_total', v_shift_total,
    'shift_rank', CASE WHEN v_shift_total > 0 THEN v_shift_rank ELSE NULL END,
    'shift_cat_total', v_shift_cat_total,
    'shift_cat_rank', CASE WHEN v_shift_cat_total > 0 THEN v_shift_cat_rank ELSE NULL END,
    'shift_zone_total', v_shift_zone_total,
    'shift_zone_rank', CASE WHEN v_shift_zone_total > 0 THEN v_shift_zone_rank ELSE NULL END,
    'shift_cat_zone_total', v_shift_cat_zone_total,
    'shift_cat_zone_rank', CASE WHEN v_shift_cat_zone_total > 0 THEN v_shift_cat_zone_rank ELSE NULL END
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.submit_answer_key_rank_v2(
  p_shift_key TEXT,
  p_exam_title TEXT DEFAULT 'RRB CBT Exam',
  p_exam_preset TEXT DEFAULT 'ntpc-grad-2025',
  p_category TEXT DEFAULT 'UR',
  p_zone_code TEXT DEFAULT 'ALL',
  p_raw_score NUMERIC DEFAULT 0,
  p_norm_score NUMERIC DEFAULT NULL,
  p_max_marks NUMERIC DEFAULT 100,
  p_accuracy NUMERIC DEFAULT 0,
  p_reservation TEXT DEFAULT 'none',
  p_device_hash TEXT DEFAULT ''
)
RETURNS JSONB AS $$
DECLARE
  v_clean_shift TEXT := LEFT(COALESCE(NULLIF(TRIM(p_shift_key), ''), 'rrb_general_shift'), 120);
  v_clean_hash TEXT := LEFT(COALESCE(NULLIF(TRIM(p_device_hash), ''), 'anon_default'), 64);
  v_preset TEXT := LEFT(COALESCE(NULLIF(TRIM(p_exam_preset), ''), 'ntpc-grad-2025'), 32);
  v_cat TEXT := UPPER(COALESCE(NULLIF(TRIM(p_category), ''), 'UR'));
  v_zone TEXT := UPPER(COALESCE(NULLIF(TRIM(p_zone_code), ''), 'ALL'));
  v_res TEXT := LEFT(COALESCE(NULLIF(TRIM(p_reservation), ''), 'none'), 24);
  v_max NUMERIC := GREATEST(1, LEAST(300, COALESCE(p_max_marks, 100)));
  v_score NUMERIC := GREATEST(0, LEAST(v_max, COALESCE(p_raw_score, 0)));
  v_norm NUMERIC := GREATEST(0, LEAST(v_max, COALESCE(p_norm_score, v_score)));
  v_acc NUMERIC := GREATEST(0, LEAST(100, COALESCE(p_accuracy, 0)));
BEGIN
  INSERT INTO public.answer_key_shift_entries (
    shift_key, exam_title, exam_preset, category, zone_code,
    raw_score, norm_score, max_marks, accuracy, reservation, device_hash, created_at, updated_at
  )
  VALUES (
    v_clean_shift, LEFT(COALESCE(p_exam_title, 'RRB CBT Exam'), 140),
    v_preset, v_cat, LEFT(v_zone, 12), v_score, v_norm, v_max, v_acc, v_res, v_clean_hash, now(), now()
  )
  ON CONFLICT (shift_key, device_hash)
  DO UPDATE SET
    category = EXCLUDED.category,
    zone_code = EXCLUDED.zone_code,
    raw_score = EXCLUDED.raw_score,
    norm_score = EXCLUDED.norm_score,
    max_marks = EXCLUDED.max_marks,
    accuracy = EXCLUDED.accuracy,
    reservation = EXCLUDED.reservation,
    updated_at = now();

  RETURN public.get_answer_key_multidim_ranks(v_clean_shift, v_preset, v_score, v_norm, v_cat, v_zone);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.get_answer_key_multidim_ranks(TEXT, TEXT, NUMERIC, NUMERIC, TEXT, TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_answer_key_rank_v2(TEXT, TEXT, TEXT, TEXT, TEXT, NUMERIC, NUMERIC, NUMERIC, NUMERIC, TEXT, TEXT) TO anon, authenticated;
