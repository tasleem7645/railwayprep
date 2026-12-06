-- =========================================================================
-- RailwayPrep PRO: Global AI Tutor Cache, Website Quotas & Telegram AI Limits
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

CREATE INDEX IF NOT EXISTS idx_ai_explanation_cache_hits
  ON public.ai_explanation_cache (hit_count DESC);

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

ALTER TABLE public.ai_explanation_cache ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_tutor_daily_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telegram_ai_daily_usage ENABLE ROW LEVEL SECURITY;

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
END $$;

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.ai_explanation_cache TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.ai_tutor_daily_usage TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.telegram_ai_daily_usage TO service_role;
GRANT SELECT ON TABLE public.ai_tutor_daily_usage TO authenticated;
