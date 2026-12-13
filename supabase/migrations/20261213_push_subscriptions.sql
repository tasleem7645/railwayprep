-- =========================================================================
-- Migration: Browser Web Push & Zone Alert Subscriptions
-- Project: RailwayPrep PRO (Supabase)
-- Purpose: Store Web Push (VAPID) endpoints + preferred RRB Zone & Exam Goal
--          for zero-spam Official RRB Notice, Answer Key, and SM-2 alerts.
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  rrb_zone_code TEXT,
  exam_goal TEXT,
  user_agent TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_zone_active
  ON public.push_subscriptions (rrb_zone_code)
  WHERE is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user
  ON public.push_subscriptions (user_id);

ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can register a web push endpoint" ON public.push_subscriptions;
CREATE POLICY "Anyone can register a web push endpoint"
  ON public.push_subscriptions
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (char_length(endpoint) > 10 AND char_length(p256dh) > 10 AND char_length(auth) > 5);

DROP POLICY IF EXISTS "Users can update own push subscription" ON public.push_subscriptions;
CREATE POLICY "Users can update own push subscription"
  ON public.push_subscriptions
  FOR UPDATE
  TO authenticated
  USING (user_id IS NULL OR auth.uid() = user_id)
  WITH CHECK (user_id IS NULL OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can read own push subscription" ON public.push_subscriptions;
CREATE POLICY "Users can read own push subscription"
  ON public.push_subscriptions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);
