// CMS scheduling: a published row with a future publish_date must not be
// visible to students until that date (IST). Readers previously filtered
// only status='published', so tomorrow's quiz went live immediately.
export function todayIstDateString(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function isCmsRowLive(row, today = todayIstDateString()) {
  if (!row) return false;
  const d = row.publish_date ? String(row.publish_date).slice(0, 10) : '';
  return !d || d <= today;
}

export function filterLiveCmsRows(rows) {
  const today = todayIstDateString();
  return (rows || []).filter((r) => isCmsRowLive(r, today));
}
