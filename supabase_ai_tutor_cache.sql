-- =========================================================================
-- RailwayPrep PRO: Global AI Tutor Cache, Website Quotas, Feedback & TG Sync
-- Idempotent migration (safe to run repeatedly via CI or SQL Editor)
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.ai_explanation_cache (
  cache_key TEXT PRIMARY KEY,
  mode TEXT NOT NULL DEFAULT 'shortcut',
  lang TEXT NOT NULL DEFAULT 'hi',
  topic TEXT,
  question_preview TEXT,
  model_used TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'gemini',
  explanation TEXT NOT NULL,
  hit_count INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.ai_explanation_cache
  ADD COLUMN IF NOT EXISTS verified BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.ai_explanation_cache
  ADD COLUMN IF NOT EXISTS thumbs_up INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.ai_explanation_cache
  ADD COLUMN IF NOT EXISTS thumbs_down INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.ai_explanation_cache
  ADD COLUMN IF NOT EXISTS source_type TEXT NOT NULL DEFAULT 'live';
ALTER TABLE public.ai_explanation_cache
  ADD COLUMN IF NOT EXISTS structured_json JSONB;
ALTER TABLE public.ai_explanation_cache
  ADD COLUMN IF NOT EXISTS normalized_prompt TEXT;

CREATE INDEX IF NOT EXISTS idx_ai_explanation_cache_hits
  ON public.ai_explanation_cache (hit_count DESC);

CREATE INDEX IF NOT EXISTS idx_ai_explanation_cache_mode_lang
  ON public.ai_explanation_cache (mode, lang);

CREATE INDEX IF NOT EXISTS idx_ai_explanation_cache_fts
  ON public.ai_explanation_cache
  USING GIN (to_tsvector('simple', COALESCE(normalized_prompt, lower(COALESCE(question_preview, '')))));

CREATE TABLE IF NOT EXISTS public.ai_tutor_daily_usage (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  usage_date DATE NOT NULL,
  fresh_calls INTEGER NOT NULL DEFAULT 0,
  cache_hits INTEGER NOT NULL DEFAULT 0,
  last_model TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, usage_date)
);

CREATE TABLE IF NOT EXISTS public.telegram_ai_daily_usage (
  tg_user_id BIGINT NOT NULL,
  usage_date DATE NOT NULL,
  fresh_calls INTEGER NOT NULL DEFAULT 0,
  cache_hits INTEGER NOT NULL DEFAULT 0,
  last_model TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (tg_user_id, usage_date)
);

CREATE TABLE IF NOT EXISTS public.ai_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cache_key TEXT NOT NULL,
  actor_key TEXT NOT NULL,
  vote SMALLINT NOT NULL CHECK (vote IN (-1, 1)),
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (cache_key, actor_key)
);

CREATE INDEX IF NOT EXISTS idx_ai_feedback_cache_key
  ON public.ai_feedback (cache_key);

CREATE TABLE IF NOT EXISTS public.telegram_account_links (
  tg_user_id BIGINT PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  tg_username TEXT,
  linked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.telegram_link_codes (
  code TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_telegram_link_codes_user
  ON public.telegram_link_codes (user_id, expires_at DESC);

ALTER TABLE public.ai_explanation_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_tutor_daily_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telegram_ai_daily_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telegram_account_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telegram_link_codes ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'ai_tutor_daily_usage'
      AND policyname = 'Users read own AI usage'
  ) THEN
    CREATE POLICY "Users read own AI usage"
      ON public.ai_tutor_daily_usage
      FOR SELECT
      TO authenticated
      USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'telegram_account_links'
      AND policyname = 'Users manage own Telegram link'
  ) THEN
    CREATE POLICY "Users manage own Telegram link"
      ON public.telegram_account_links
      FOR ALL
      TO authenticated
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'telegram_link_codes'
      AND policyname = 'Users manage own Telegram link codes'
  ) THEN
    CREATE POLICY "Users manage own Telegram link codes"
      ON public.telegram_link_codes
      FOR ALL
      TO authenticated
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Number-aware full-text + Jaccard token similarity lookup for fuzzy AI cache hits
CREATE OR REPLACE FUNCTION public.find_similar_ai_cache(
  p_mode TEXT,
  p_lang TEXT,
  p_query TEXT,
  p_min_score REAL DEFAULT 0.62
)
RETURNS TABLE (
  cache_key TEXT,
  explanation TEXT,
  model_used TEXT,
  provider TEXT,
  hit_count INTEGER,
  structured_json JSONB,
  verified BOOLEAN,
  thumbs_up INTEGER,
  thumbs_down INTEGER,
  sim_score REAL
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_clean TEXT;
  v_q_tokens TEXT[];
  v_q_nums TEXT[];
BEGIN
  v_clean := trim(regexp_replace(lower(COALESCE(p_query, '')), '\s+', ' ', 'g'));
  IF length(v_clean) < 18 THEN
    RETURN;
  END IF;

  SELECT ARRAY(
    SELECT DISTINCT tok
    FROM unnest(regexp_split_to_array(regexp_replace(v_clean, '[[:space:][:punct:]₹।॥]+', ' ', 'g'), '\s+')) AS tok
    WHERE length(tok) >= 2
  ) INTO v_q_tokens;

  IF COALESCE(array_length(v_q_tokens, 1), 0) < 4 THEN
    RETURN;
  END IF;

  SELECT ARRAY(
    SELECT DISTINCT num_tok
    FROM unnest(v_q_tokens) AS num_tok
    WHERE num_tok ~ '^[0-9]+$'
  ) INTO v_q_nums;

  RETURN QUERY
  WITH candidates AS (
    SELECT
      c.cache_key,
      c.explanation,
      c.model_used,
      c.provider,
      c.hit_count,
      c.structured_json,
      c.verified,
      c.thumbs_up,
      c.thumbs_down,
      COALESCE(c.normalized_prompt, lower(COALESCE(c.question_preview, ''))) AS norm_txt
    FROM public.ai_explanation_cache c
    WHERE c.mode = p_mode
      AND c.lang = p_lang
      AND c.thumbs_down <= c.thumbs_up + 1
      AND (
        to_tsvector('simple', COALESCE(c.normalized_prompt, lower(COALESCE(c.question_preview, ''))))
        @@ plainto_tsquery('simple', left(v_clean, 240))
      )
    ORDER BY c.verified DESC, c.hit_count DESC
    LIMIT 25
  ),
  scored AS (
    SELECT
      cand.*,
      ARRAY(
        SELECT DISTINCT rt
        FROM unnest(regexp_split_to_array(regexp_replace(cand.norm_txt, '[[:space:][:punct:]₹।॥]+', ' ', 'g'), '\s+')) AS rt
        WHERE length(rt) >= 2
      ) AS r_tokens
    FROM candidates cand
  ),
  ranked AS (
    SELECT
      s.cache_key,
      s.explanation,
      s.model_used,
      s.provider,
      s.hit_count,
      s.structured_json,
      s.verified,
      s.thumbs_up,
      s.thumbs_down,
      (
        SELECT COUNT(*)::REAL FROM unnest(v_q_tokens) qt WHERE qt = ANY(s.r_tokens)
      ) / GREATEST(array_length(v_q_tokens, 1), array_length(s.r_tokens, 1), 1)::REAL AS j_score,
      ARRAY(
        SELECT DISTINCT rn
        FROM unnest(s.r_tokens) AS rn
        WHERE rn ~ '^[0-9]+$'
      ) AS r_nums
    FROM scored s
  )
  SELECT
    r.cache_key,
    r.explanation,
    r.model_used,
    r.provider,
    r.hit_count,
    r.structured_json,
    r.verified,
    r.thumbs_up,
    r.thumbs_down,
    r.j_score AS sim_score
  FROM ranked r
  WHERE r.j_score >= p_min_score
    AND r.r_nums @> v_q_nums
    AND v_q_nums @> r.r_nums
  ORDER BY r.verified DESC, r.j_score DESC, r.hit_count DESC
  LIMIT 1;
END;
$$;

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.ai_explanation_cache TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.ai_tutor_daily_usage TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.telegram_ai_daily_usage TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.ai_feedback TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.telegram_account_links TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.telegram_link_codes TO service_role;
GRANT SELECT ON TABLE public.ai_tutor_daily_usage TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.telegram_account_links TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.telegram_link_codes TO authenticated;
GRANT EXECUTE ON FUNCTION public.find_similar_ai_cache(TEXT, TEXT, TEXT, REAL) TO service_role;
