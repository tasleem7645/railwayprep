-- =========================================================================
-- RailwayPrep PRO: Self-Evolving AI, User Memory, Crowd Telemetry &
--                  Predicted 2026/27 Exam Questions Bank
-- Idempotent migration (safe to run repeatedly in Supabase SQL Editor)
-- =========================================================================

-- 1. Predicted / Unseen Next-Exam Pattern Questions Bank (Self-Growing Pool)
CREATE TABLE IF NOT EXISTS public.ai_predicted_questions (
  id TEXT PRIMARY KEY,
  exam_key TEXT NOT NULL DEFAULT 'all',
  subject TEXT NOT NULL DEFAULT 'General Science',
  chapter TEXT,
  topic TEXT,
  difficulty TEXT NOT NULL DEFAULT 'hard' CHECK (difficulty IN ('pyq_plus', 'moderate', 'hard', 'statement')),
  question_hi TEXT NOT NULL,
  question_en TEXT NOT NULL,
  options_hi JSONB NOT NULL DEFAULT '[]'::jsonb,
  options_en JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_index SMALLINT NOT NULL DEFAULT 0 CHECK (correct_index >= 0 AND correct_index <= 3),
  solution_hi TEXT,
  solution_en TEXT,
  source_pyq_hash TEXT,
  model_used TEXT,
  verified BOOLEAN NOT NULL DEFAULT false,
  thumbs_up INTEGER NOT NULL DEFAULT 0,
  thumbs_down INTEGER NOT NULL DEFAULT 0,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  correct_count INTEGER NOT NULL DEFAULT 0,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ai_predicted_exam_diff
  ON public.ai_predicted_questions (exam_key, difficulty, verified, thumbs_up DESC);

CREATE INDEX IF NOT EXISTS idx_ai_predicted_source_hash
  ON public.ai_predicted_questions (source_pyq_hash, exam_key);

CREATE TABLE IF NOT EXISTS public.predicted_question_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id TEXT NOT NULL REFERENCES public.ai_predicted_questions(id) ON DELETE CASCADE,
  actor_key TEXT NOT NULL,
  vote SMALLINT NOT NULL CHECK (vote IN (-1, 1)),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (question_id, actor_key)
);

-- 2. Crowd Question Telemetry (Learns Trap Questions & Distractors Across All Users)
CREATE TABLE IF NOT EXISTS public.question_telemetry (
  question_uid TEXT PRIMARY KEY,
  exam_key TEXT NOT NULL DEFAULT 'all',
  subject TEXT,
  topic TEXT,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  wrong_count INTEGER NOT NULL DEFAULT 0,
  total_time_sec BIGINT NOT NULL DEFAULT 0,
  ai_doubt_clicks INTEGER NOT NULL DEFAULT 0,
  option_counts JSONB NOT NULL DEFAULT '{"0":0,"1":0,"2":0,"3":0}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_question_telemetry_traps
  ON public.question_telemetry (attempt_count DESC, wrong_count DESC);

-- 3. Persistent Cross-Device User AI Twin Memory
CREATE TABLE IF NOT EXISTS public.user_ai_memory (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  target_exam TEXT NOT NULL DEFAULT 'all',
  skill_level TEXT NOT NULL DEFAULT 'hybrid' CHECK (skill_level IN ('foundation', 'hybrid', 'topper')),
  preferred_style TEXT NOT NULL DEFAULT 'shortcut',
  rolling_summary TEXT,
  chat_history_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  weak_concepts_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  readiness_score SMALLINT DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.ai_predicted_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.predicted_question_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_telemetry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_ai_memory ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'ai_predicted_questions'
      AND policyname = 'Public read non-rejected predicted questions'
  ) THEN
    CREATE POLICY "Public read non-rejected predicted questions"
      ON public.ai_predicted_questions
      FOR SELECT
      TO anon, authenticated
      USING (thumbs_down <= thumbs_up + 2);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'question_telemetry'
      AND policyname = 'Public read question telemetry'
  ) THEN
    CREATE POLICY "Public read question telemetry"
      ON public.question_telemetry
      FOR SELECT
      TO anon, authenticated
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'user_ai_memory'
      AND policyname = 'Users manage own AI memory'
  ) THEN
    CREATE POLICY "Users manage own AI memory"
      ON public.user_ai_memory
      FOR ALL
      TO authenticated
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- 4. Atomic Batch Telemetry Aggregator RPC (called fire-and-forget on test submit)
CREATE OR REPLACE FUNCTION public.record_question_telemetry_batch(p_items JSONB)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_item JSONB;
  v_uid TEXT;
  v_exam TEXT;
  v_subj TEXT;
  v_top TEXT;
  v_is_wrong INTEGER;
  v_time BIGINT;
  v_opt INTEGER;
  v_opt_key TEXT;
  v_existing JSONB;
  v_count INTEGER := 0;
BEGIN
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' THEN
    RETURN 0;
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    EXIT WHEN v_count >= 120;
    v_uid := left(trim(COALESCE(v_item->>'uid', '')), 120);
    IF length(v_uid) < 3 THEN
      CONTINUE;
    END IF;

    v_exam := left(COALESCE(v_item->>'exam_key', 'all'), 32);
    v_subj := left(COALESCE(v_item->>'subject', ''), 80);
    v_top := left(COALESCE(v_item->>'topic', ''), 120);
    v_is_wrong := CASE WHEN COALESCE((v_item->>'is_wrong')::boolean, false) THEN 1 ELSE 0 END;
    v_time := LEAST(600, GREATEST(0, COALESCE((v_item->>'time_sec')::bigint, 0)));
    v_opt := COALESCE((v_item->>'chosen_option')::integer, -1);
    v_opt_key := CASE WHEN v_opt >= 0 AND v_opt <= 3 THEN v_opt::text ELSE NULL END;

    SELECT option_counts INTO v_existing FROM public.question_telemetry WHERE question_uid = v_uid;
    IF v_existing IS NULL THEN
      v_existing := '{"0":0,"1":0,"2":0,"3":0}'::jsonb;
    END IF;
    IF v_opt_key IS NOT NULL THEN
      v_existing := jsonb_set(
        v_existing,
        ARRAY[v_opt_key],
        to_jsonb(COALESCE((v_existing->>v_opt_key)::integer, 0) + 1),
        true
      );
    END IF;

    INSERT INTO public.question_telemetry (
      question_uid, exam_key, subject, topic, attempt_count, wrong_count, total_time_sec, option_counts, updated_at
    )
    VALUES (
      v_uid, v_exam, NULLIF(v_subj, ''), NULLIF(v_top, ''), 1, v_is_wrong, v_time, v_existing, NOW()
    )
    ON CONFLICT (question_uid) DO UPDATE SET
      attempt_count = public.question_telemetry.attempt_count + 1,
      wrong_count = public.question_telemetry.wrong_count + v_is_wrong,
      total_time_sec = public.question_telemetry.total_time_sec + v_time,
      option_counts = CASE
        WHEN v_opt_key IS NOT NULL THEN jsonb_set(
          COALESCE(public.question_telemetry.option_counts, '{"0":0,"1":0,"2":0,"3":0}'::jsonb),
          ARRAY[v_opt_key],
          to_jsonb(COALESCE((public.question_telemetry.option_counts->>v_opt_key)::integer, 0) + 1),
          true
        )
        ELSE public.question_telemetry.option_counts
      END,
      updated_at = NOW();

    -- Also update empirical difficulty counters on ai_predicted_questions if UID matches `pred_<id>`
    IF v_uid LIKE 'pred_%' THEN
      UPDATE public.ai_predicted_questions
      SET attempt_count = attempt_count + 1,
          correct_count = correct_count + (1 - v_is_wrong),
          updated_at = NOW()
      WHERE id = substr(v_uid, 6);
    END IF;

    v_count := v_count + 1;
  END LOOP;

  RETURN v_count;
END;
$$;

-- 5. Bump AI Doubt Click Counter on Hard / Confusing Questions
CREATE OR REPLACE FUNCTION public.bump_question_doubt_click(
  p_uid TEXT,
  p_exam_key TEXT DEFAULT 'all',
  p_subject TEXT DEFAULT '',
  p_topic TEXT DEFAULT ''
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_uid TEXT;
BEGIN
  v_uid := left(trim(COALESCE(p_uid, '')), 120);
  IF length(v_uid) < 3 THEN
    RETURN;
  END IF;

  INSERT INTO public.question_telemetry (
    question_uid, exam_key, subject, topic, ai_doubt_clicks, updated_at
  )
  VALUES (
    v_uid, left(COALESCE(p_exam_key, 'all'), 32), NULLIF(left(COALESCE(p_subject, ''), 80), ''), NULLIF(left(COALESCE(p_topic, ''), 120), ''), 1, NOW()
  )
  ON CONFLICT (question_uid) DO UPDATE SET
    ai_doubt_clicks = public.question_telemetry.ai_doubt_clicks + 1,
    updated_at = NOW();
END;
$$;

-- 6. Community Vote on AI-Generated Unseen Questions
CREATE OR REPLACE FUNCTION public.vote_predicted_question(
  p_question_id TEXT,
  p_actor_key TEXT,
  p_vote SMALLINT
)
RETURNS TABLE (thumbs_up INTEGER, thumbs_down INTEGER, verified BOOLEAN)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_up INTEGER := 0;
  v_down INTEGER := 0;
  v_verified BOOLEAN := false;
BEGIN
  INSERT INTO public.predicted_question_votes (question_id, actor_key, vote)
  VALUES (p_question_id, p_actor_key, CASE WHEN p_vote < 0 THEN -1 ELSE 1 END)
  ON CONFLICT (question_id, actor_key) DO UPDATE SET
    vote = EXCLUDED.vote,
    created_at = NOW();

  SELECT
    COUNT(*) FILTER (WHERE v.vote = 1)::integer,
    COUNT(*) FILTER (WHERE v.vote = -1)::integer
  INTO v_up, v_down
  FROM public.predicted_question_votes v
  WHERE v.question_id = p_question_id;

  v_verified := (v_up >= 2 AND v_down = 0);

  UPDATE public.ai_predicted_questions
  SET thumbs_up = v_up,
      thumbs_down = v_down,
      verified = CASE WHEN v_verified THEN true ELSE verified END,
      updated_at = NOW()
  WHERE id = p_question_id;

  RETURN QUERY SELECT v_up, v_down, v_verified;
END;
$$;

-- 7. Find Flagged / Disliked Cached Answers for Self-Healing Pipeline
CREATE OR REPLACE FUNCTION public.find_stale_negative_ai_cache(p_min_down INTEGER DEFAULT 1)
RETURNS TABLE (
  cache_key TEXT,
  mode TEXT,
  lang TEXT,
  topic TEXT,
  question_preview TEXT,
  explanation TEXT,
  thumbs_up INTEGER,
  thumbs_down INTEGER,
  feedback_reasons TEXT
)
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT
    c.cache_key,
    c.mode,
    c.lang,
    c.topic,
    c.question_preview,
    c.explanation,
    c.thumbs_up,
    c.thumbs_down,
    COALESCE(
      string_agg(DISTINCT f.reason, ' | ') FILTER (WHERE f.reason IS NOT NULL AND length(trim(f.reason)) > 0),
      'User marked unclear or inaccurate'
    ) AS feedback_reasons
  FROM public.ai_explanation_cache c
  LEFT JOIN public.ai_feedback f ON f.cache_key = c.cache_key AND f.vote = -1
  WHERE c.thumbs_down >= GREATEST(1, p_min_down)
    AND c.mode IN ('shortcut', 'basic', 'concept_help')
  GROUP BY c.cache_key, c.mode, c.lang, c.topic, c.question_preview, c.explanation, c.thumbs_up, c.thumbs_down
  ORDER BY (c.thumbs_down - c.thumbs_up) DESC, c.updated_at DESC
  LIMIT 25;
$$;

-- 8. Privileges
REVOKE ALL ON TABLE public.predicted_question_votes FROM anon, authenticated;
GRANT ALL ON TABLE public.ai_predicted_questions TO service_role;
GRANT ALL ON TABLE public.predicted_question_votes TO service_role;
GRANT ALL ON TABLE public.question_telemetry TO service_role;
GRANT ALL ON TABLE public.user_ai_memory TO service_role;

GRANT SELECT ON TABLE public.ai_predicted_questions TO anon, authenticated;
GRANT SELECT ON TABLE public.question_telemetry TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_ai_memory TO authenticated;

GRANT EXECUTE ON FUNCTION public.record_question_telemetry_batch(JSONB) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.bump_question_doubt_click(TEXT, TEXT, TEXT, TEXT) TO service_role;
GRANT EXECUTE ON FUNCTION public.vote_predicted_question(TEXT, TEXT, SMALLINT) TO service_role;
GRANT EXECUTE ON FUNCTION public.find_stale_negative_ai_cache(INTEGER) TO service_role;
