# RailwayPrep backend ops

## Backup (daily)
Free tier has no guaranteed point-in-time backup, so run a JSON export daily
(local cron, GitHub Actions schedule, or any CI) and keep copies outside the repo:

```bash
SUPABASE_URL=https://<project>.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=<service-role-key> \
node scripts/backup-db.mjs
```

- Writes `backups/<timestamp>/<table>.json` + `manifest.json` (gitignored).
- Service-role key: Supabase dashboard → Project Settings → API. Store only in
  shell/CI secrets. Never commit it, never prefix with `VITE_`.
- Restore: re-insert rows per table with the service key (mind FK order:
  profiles first), or use the JSON as reference for manual recovery.

## Payment reconciliation (daily)
```bash
SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/payment-report.mjs
```
Prints activation-pending payments (paid on Razorpay, Pass not active),
  today's activations (IST), and Pass Pro expiring
in 7 days. Add `--send` plus `TELEGRAM_BOT_TOKEN` and
`TELEGRAM_ADMIN_CHAT_ID` env vars to also send it to Telegram.
In-app, the same data is available to the admin account via the
`admin_payment_reconciliation()` RPC.

## Leaderboard
`get_leaderboard('daily'|'weekly', limit)` RPC — anon-readable, returns only
first name, target exam, best score %, best accuracy, attempts. Users appear
only after `profiles.leaderboard_opt_in = true` (default false; frontend
toggle still to be wired by the UI team).

## Personal mock prep
`get_my_weak_topics(limit)` RPC — authenticated only, returns the caller's
mistake-diary topics grouped by subject/topic with counts.

## Cleanup
pg_cron job `railwayprep_cleanup_expired_link_codes` runs daily 22:00 UTC
(03:30 IST) deleting telegram link codes expired more than a day ago.
Resolved question reports are intentionally not auto-deleted yet.
