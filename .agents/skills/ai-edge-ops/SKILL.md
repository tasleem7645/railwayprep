---
name: ai-edge-ops
description: >-
  Maintains and debugs Supabase Edge Functions (`ai-tutor`, `aiWaterfall.ts`, `rrb-proxy`),
  Gemini API model & thinking configuration, timeout budgets, and AI cache pre-warming scripts.
---

# AI & Edge Reliability Operations

Use this skill when modifying `supabase/functions/`, `src/utils/aiMentorHelper.js`, `scripts/prewarm_ai_cache.mjs`, or `scripts/self_heal_ai_cache.mjs`.

## Official Gemini Model & Thinking Rules (Verified via `gemini-api-docs`)
- Check `gemini_search_docs` before changing Gemini model IDs or parameters.
- Supported current models & `thinking_level`:
  - `gemini-3.5-flash-lite`: default `minimal` (supports `minimal`, `low`, `medium`, `high`). Best FIRST choice for fast interactive UI modes (`test_recovery`, `daily_plan`, `shortcut`, `concept_help`, `twin_check`, `saarthi_chat`).
  - `gemini-3.8-flash`: default `medium` (supports `low`, `medium`, `high` — does NOT support `minimal`). Best for complex `photo_doubt`, `next_variant`, `answer_key_advisor`, and `code_execution`.
- **CRITICAL Timeout Budget Rule (`aiWaterfall.ts`):**
  - Supabase Edge Functions have tight wall-clock limits. Never let a single provider's internal retries (`interactions` + fallback `interactions` + `generateContent`) exceed the provider's budget and starve `sarvam` / `groq` / `mistral`!
  - Always check `remainingMs = Math.min(providerDeadline, globalDeadline) - Date.now()` before EVERY HTTP call inside `callGeminiSingleAttempt` and `callGeminiModels`.
  - Cap Gemini total time budget at `<= 12500ms` (with fast `perCallTimeoutMs <= 6500ms` for text modes) inside a `24000ms` global deadline so `sarvam` and `groq` ALWAYS get `>= 10s` if Gemini times out or rate-limits.
  - Pass `thinkingConfig` cleanly in `generateContent` fallback too (`thinkingBudget: 0` or `thinkingLevel: 'low'`) when fast response is needed so `gemini-3.8-flash` doesn't spend 15s thinking silently.

## Verification Checklist
1. Run `node --test scripts/test_ai_upgrades.mjs`.
2. Verify `.github/workflows/deploy-supabase-functions.yml` includes all active `supabase_*.sql` files (`supabase_admin_ledger_fix.sql`, `supabase_ai_tutor_cache.sql`, `supabase_ai_evolution.sql`).
3. Run dry-run checks: `node scripts/self_heal_ai_cache.mjs --dry-run` and `node scripts/prewarm_ai_cache.mjs --dry-run --limit=10`.
