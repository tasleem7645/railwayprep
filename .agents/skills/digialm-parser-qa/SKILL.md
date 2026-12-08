---
name: digialm-parser-qa
description: >-
  Validates RRB Digialm response-sheet parsing, URL fetch proxy guards, single-section
  subject splitting, negative-marking presets, and 8-dimensional shift rank RPCs.
---

# Digialm Answer Key Parser & Rank Matrix QA

Use this skill when modifying `src/components/AnswerKeyCheckerPanel.jsx`, `src/components/AnswerKeyVisualAnalytics.jsx`, `src/utils/answerKeyParser.js`, `src/utils/answerKeyUrlFetcher.js`, `src/utils/shiftRankService.js`, `src/utils/answerKeyMistakeBridge.js`, `src/utils/scoreCardGenerator.js`, or `supabase/functions/rrb-proxy/index.ts`.

## Core Engineering & Product Rules
1. **Zero-PII Offline-First Parsing:**
   - All `.html` response-sheet parsing happens strictly client-side. Never upload candidate roll numbers, names, centers, or raw HTML sheets to Supabase or logs.
2. **Digialm Login URL Guard:**
   - Always route pasted URLs through `isDigialmLoginPortalUrl` / `fetchAnswerKeyHtmlFromUrl` (`src/utils/answerKeyUrlFetcher.js`) so candidates pasting `login.html` instead of their `AssessmentQPHTMLMode1` response sheet URL get clear bilingual recovery guidance.
3. **CEN Preset & Subject Split Parity:**
   - Verify `inferExamPreset`, `classifyBilingualQuestionSubject`, `getCutoffBenchmark`, and `PARSING` rules across:
     - `alp-cbt1`, `alp-cbt2` (+ 35% Trade Part B qualifying check), `ntpc-grad`, `ntpc-ug`, `group-d`, `technician`, `je`, and `paramedical-2026` (`CEN 05/2026`).
   - Preserve automated Single-Section Subject Split for unified RRB ALP CBT-1 papers.
4. **Multi-Dimensional Rank & Objection RPCs:**
   - Keep `submit_answer_key_rank_v2`, `get_answer_key_shift_stats_v2`, `get_answer_key_multidim_ranks`, `get_exam_shifts_comparison`, `get_shift_objection_counts`, and `flag_answer_key_objection` signatures synchronized with SQL migrations.

## Verification Checklist
1. Run `node --test scripts/test_paramedical_and_wallet.mjs`.
2. Verify any new HTML parser pattern with an inline or fixture test covering `totalQuestions`, `correct`, `wrong`, `unattempted`, `rawScore`, `sections`, and `examPreset`.
3. Run `pnpm build` and confirm `AnswerKeyCheckerPanel` stays cleanly code-split.
