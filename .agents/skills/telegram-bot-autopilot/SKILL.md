---
name: telegram-bot-autopilot
description: >-
  Maintains RailwayPrep's 24x7 Telegram notice radar, bilingual PYQ quiz polls, formula PNG
  cards, community/admin bots (`telegram-notify`, `telegram-community`), and GitHub workflows.
---

# Telegram Bot & 24×7 Channel Autopilot

Use this skill when modifying `automation/telegram/*`, `.github/workflows/telegram-autopilot.yml`, `.github/workflows/rrb-fast-notices.yml`, `supabase/functions/telegram-notify/index.ts`, or `supabase/functions/telegram-community/index.ts`.

## Reliability & Formatting Rules
1. **Telegram Callback & Payload Limits:**
   - Keep every inline keyboard `callback_data` string strictly `<= 64` bytes (verified by `scripts/test_ai_upgrades.mjs`).
2. **Devanagari / Hindi Visual Card Rendering:**
   - Ensure Pillow scripts (`daily_capsule_and_card.py`, `visual_studio.py`, `rrb_exam_notices.py`) preserve compatibility with `fonts-dejavu-core`, `fonts-noto-core`, `fonts-lohit-deva`, and `libraqm0` installed in CI.
3. **Deduplication State & Secret Safety:**
   - GitHub Actions commits only `automation/telegram/state.json`, `automation/telegram/live_notices_cache.json`, and `public/live_notices_cache.json` with `[skip ci]`.
   - Never commit `bot_secret.json`, `admin_bot_secret.json`, `.session` files, or raw bot tokens.
4. **Dry-Run & MCP Verification:**
   - Always test Python automation changes with `--dry-run` before pushing:
     - `python3 automation/telegram/daily_pyq_poll.py --dry-run`
     - `python3 automation/telegram/rrb_exam_notices.py --dry-run`
     - `python3 automation/telegram/daily_capsule_and_card.py --mode capsule --dry-run`
   - Run `node --test scripts/test_ai_upgrades.mjs` to validate `telegram-community` exports and `callback_data` byte lengths.
   - Use the `telegram` MCP (`list_chats`, `history`) read-only to inspect live channel/group posts (`@RailwayPrep_Official`, `@RRB_Alerts_Official`, `@RailwayPrepDiscuss`) when verifying delivery.
