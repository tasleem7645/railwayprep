#!/usr/bin/env node
/**
 * RailwayPrep database backup (public tables -> timestamped JSON files).
 *
 * Usage:
 *   SUPABASE_URL=https://<project>.supabase.co \
 *   SUPABASE_SERVICE_ROLE_KEY=<service-role-key> \
 *   node scripts/backup-db.mjs
 *
 * Optional:
 *   BACKUP_TABLES=profiles,test_attempts   (comma list; default = all known)
 *   BACKUP_DIR=backups                     (default; gitignored)
 *
 * The service-role key bypasses RLS. Keep it only in your shell/CI secrets,
 * never in the repo or frontend env (no VITE_ prefix).
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const BACKUP_DIR = process.env.BACKUP_DIR || 'backups';

const DEFAULT_TABLES = [
  'profiles', 'test_attempts', 'saved_sessions', 'pass_pro_payments',
  'referrals', 'question_reports', 'user_study_state',
  'answer_key_shift_entries', 'answer_key_objection_flags',
  'ai_explanation_cache', 'ai_tutor_daily_usage', 'telegram_ai_daily_usage',
  'ai_feedback', 'telegram_account_links', 'telegram_link_codes',
  'ai_predicted_questions', 'predicted_question_votes', 'question_telemetry',
  'user_ai_memory', 'wallet_transactions',
];

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY env vars.');
  process.exit(1);
}

const tables = (process.env.BACKUP_TABLES || DEFAULT_TABLES.join(','))
  .split(',').map((t) => t.trim()).filter(Boolean);

async function fetchTable(table) {
  const rows = [];
  const pageSize = 1000;
  for (let from = 0; ; from += pageSize) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*`, {
      headers: {
        apikey: SERVICE_KEY,
        Authorization: `Bearer ${SERVICE_KEY}`,
        Range: `${from}-${from + pageSize - 1}`,
      },
    });
    if (!res.ok) throw new Error(`${table}: HTTP ${res.status} ${await res.text()}`);
    const batch = await res.json();
    rows.push(...batch);
    if (batch.length < pageSize) break;
  }
  return rows;
}

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const outDir = path.join(BACKUP_DIR, stamp);
await mkdir(outDir, { recursive: true });

const manifest = { project: 'railwayprep', taken_at: new Date().toISOString(), tables: {} };
for (const table of tables) {
  const rows = await fetchTable(table);
  await writeFile(path.join(outDir, `${table}.json`), JSON.stringify(rows, null, 1));
  manifest.tables[table] = rows.length;
  console.log(`${table}: ${rows.length} rows`);
}
await writeFile(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 1));
console.log(`Backup saved to ${outDir}`);
