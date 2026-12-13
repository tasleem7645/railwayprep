/**
 * Live bridge between Supabase Admin/CMS tables (`site_settings`, `banner_schedule`,
 * `cms_content`, `custom_mock_tests`, `question_bank_admin`) and public UI components.
 * Pure formatters run client/SSR cleanly and degrade silently if offline.
 */

function safeParseJson(val) {
  if (val && typeof val === 'object') return val;
  if (typeof val !== 'string') return null;
  try {
    return JSON.parse(val);
  } catch {
    return null;
  }
}

export function normalizeBilingualText(val, fallback = '') {
  if (val && typeof val === 'object') {
    return {
      en: String(val.en || val.text || val.hi || fallback),
      hi: String(val.hi || val.en || val.text || fallback),
    };
  }
  const s = String(val || fallback);
  return { en: s, hi: s };
}

export function parseCmsQuizPayload(row) {
  if (!row) return null;
  const body = safeParseJson(row.body);
  if (!body || !Array.isArray(body.questions) || body.questions.length === 0) {
    return null;
  }

  const questions = body.questions
    .map((q, idx) => {
      if (!q) return null;
      const qEn = String(q.question?.en ?? q.question_en ?? q.question ?? '').trim();
      const qHi = String(q.question?.hi ?? q.question_hi ?? qEn).trim();
      if (!qEn && !qHi) return null;

      const rawOptsEn = Array.isArray(q.options?.en)
        ? q.options.en
        : Array.isArray(q.options_en)
          ? q.options_en
          : Array.isArray(q.options)
            ? q.options
            : [];
      const rawOptsHi = Array.isArray(q.options?.hi)
        ? q.options.hi
        : Array.isArray(q.options_hi)
          ? q.options_hi
          : rawOptsEn;

      const optsEn = rawOptsEn.map((o) => String(o || '')).filter(Boolean);
      const optsHi = rawOptsHi.map((o) => String(o || '')).filter(Boolean);
      if (optsEn.length < 2) return null;

      const expEn = String(q.explanation?.en ?? q.explanation_en ?? q.explanation ?? '').trim();
      const expHi = String(q.explanation?.hi ?? q.explanation_hi ?? expEn).trim();

      return {
        id: idx + 1,
        shiftQuestionNo: idx + 1,
        section: String(q.section || body.subject || 'General Awareness'),
        subject: String(q.subject || body.subject || 'General Awareness'),
        topic: String(q.topic || 'CMS Daily Quiz'),
        question: { en: qEn || qHi, hi: qHi || qEn },
        options: { en: optsEn, hi: optsHi.length >= 2 ? optsHi : optsEn },
        correctIndex: Math.max(0, Math.min(optsEn.length - 1, Number(q.correctIndex ?? q.correct_index ?? 0))),
        explanation: { en: expEn, hi: expHi },
      };
    })
    .filter(Boolean);

  if (questions.length === 0) return null;

  return {
    id: `cms-${row.id}`,
    isCms: true,
    title: row.title || 'Special Daily Quiz',
    subTitle: body.subTitle || 'Published by RailwayPrep Editorial',
    subject: body.subject || 'Mixed Railway Pattern',
    date: row.publish_date || null,
    questionsCount: questions.length,
    durationMins: Math.max(5, Number(body.durationMins || questions.length)),
    maxMarks: questions.length,
    tag: 'TODAY LIVE',
    tagColor: 'emerald',
    questions,
  };
}

export function parseCmsAffairsPayload(row) {
  if (!row) return null;
  const body = safeParseJson(row.body);
  if (!body) return null;

  const rawPoints = Array.isArray(body.points)
    ? body.points
    : typeof body.text === 'string' && body.text.trim()
      ? body.text.split('\n').map((s) => s.trim()).filter(Boolean)
      : [];
  if (rawPoints.length === 0) return null;

  const pointsEn = rawPoints.map((p) => (typeof p === 'string' ? p : String(p?.en || p?.text || ''))).filter(Boolean);
  const pointsHiRaw = Array.isArray(body.pointsHi) ? body.pointsHi : [];
  const pointsHi = pointsHiRaw.length
    ? pointsHiRaw.map((p) => String(p || '')).filter(Boolean)
    : pointsEn;

  return {
    id: `cms-ca-${row.id}`,
    isCms: true,
    date: row.publish_date || null,
    dateLabel: row.publish_date || 'Latest Update',
    tag: String(body.tag || 'Editorial Digest'),
    titleEn: String(body.titleEn || row.title || 'Railway Current Affairs Update'),
    titleHi: String(body.titleHi || body.titleEn || row.title || 'रेलवे करंट अफेयर्स अपडेट'),
    points: pointsEn,
    pointsHi,
  };
}

export function convertQuestionBankRowToMockQuestion(row, idx = 0) {
  const opts = Array.isArray(row?.options) ? row.options.map((x) => String(x || '')).filter(Boolean) : [];
  const qPair = normalizeBilingualText(safeParseJson(row?.question) || row?.question);
  const ePair = normalizeBilingualText(safeParseJson(row?.explanation) || row?.explanation);
  return {
    id: idx + 1,
    _adminId: row.id,
    _sourceRef: row.source_ref || null,
    shiftQuestionNo: idx + 1,
    section: row.subject || 'General',
    subject: row.subject || 'General',
    chapter: row.chapter || '',
    topic: row.topic || '',
    question: qPair,
    options: { en: opts, hi: opts },
    correctIndex: Math.max(0, Math.min(Math.max(0, opts.length - 1), Number(row.correct_index || 0))),
    explanation: ePair,
  };
}

export function buildCustomMockPayload(testRow, qbankRows = []) {
  if (!testRow || testRow.status !== 'published') return null;
  const qMap = new Map((qbankRows || []).map((q) => [String(q.id), q]));
  const ids = Array.isArray(testRow.question_ids) ? testRow.question_ids : [];
  const questions = ids
    .map((entry, idx) => {
      if (entry && typeof entry === 'object' && entry.question) {
        return convertQuestionBankRowToMockQuestion(entry, idx);
      }
      const matched = qMap.get(String(entry || '').trim());
      return matched ? convertQuestionBankRowToMockQuestion(matched, idx) : null;
    })
    .filter((q) => q && q.options.en.length >= 2);

  if (questions.length === 0) return null;

  const sections = [...new Set(questions.map((q) => q.section).filter(Boolean))];
  const duration = Math.max(5, Number(testRow.duration_minutes || Math.max(10, questions.length)));
  return {
    id: `custom_${testRow.id}`,
    title: testRow.title,
    subTitle: `${questions.length} Qs · ${duration} Mins · Admin Curated CBT Mock`,
    exam: testRow.exam || 'Railway Special',
    stage: 'Special CBT',
    category: 'custom-admin',
    badge: 'CURATED MOCK',
    badgeColor: 'emerald',
    isFreeDemo: true,
    isCustomAdminTest: true,
    durationMinutes: duration,
    totalQuestions: questions.length,
    maxMarks: questions.length,
    positiveMarks: 1,
    negativeMarks: 0.33,
    sections: sections.length ? sections : ['General'],
    sectionSummary: sections.join(' · '),
    questions,
  };
}

export function routeFromAdminLink(link = '') {
  const s = String(link || '').trim();
  if (!s) return 'mock-tests';
  if (s.startsWith('http://') || s.startsWith('https://')) return s;
  return s.replace(/^\/+/, '') || 'mock-tests';
}

export async function fetchActiveHomepageCms(supabase) {
  if (!supabase) return { announcement: '', customSlides: [] };
  try {
    const nowIso = new Date().toISOString();
    const [setRes, schedRes, cmsBannerRes] = await Promise.all([
      supabase.from('site_settings').select('key,value').in('key', ['home_banner', 'announcement']),
      supabase
        .from('banner_schedule')
        .select('id,title,body,link,starts_at,ends_at,active')
        .eq('active', true)
        .lte('starts_at', nowIso)
        .order('created_at', { ascending: false })
        .limit(5),
      supabase
        .from('cms_content')
        .select('id,title,body,publish_date,updated_at')
        .eq('status', 'published')
        .eq('kind', 'banner')
        .order('updated_at', { ascending: false })
        .limit(3),
    ]);

    const settingsMap = Object.fromEntries((setRes.data || []).map((x) => [x.key, x.value]));
    const announcement =
      settingsMap.announcement?.active && settingsMap.announcement?.text
        ? String(settingsMap.announcement.text).trim()
        : '';

    const slides = [];

    if (settingsMap.home_banner?.active && settingsMap.home_banner?.title) {
      slides.push({
        id: 'site-setting-banner',
        pill: 'FEATURED ANNOUNCEMENT',
        title: String(settingsMap.home_banner.title),
        desc: announcement || 'Important RailwayPrep exam update & study shortcut.',
        cta: 'Explore Mock Tests',
        target: 'mock-tests',
      });
    }

    const nowMs = Date.now();
    (schedRes.data || []).forEach((b) => {
      if (b.ends_at && new Date(b.ends_at).getTime() <= nowMs) return;
      slides.push({
        id: `sched-${b.id}`,
        pill: 'LIMITED ANNOUNCEMENT',
        title: b.title,
        desc: b.body || 'Tap below for the latest featured railway preparation update.',
        cta: 'Open Now',
        target: routeFromAdminLink(b.link),
      });
    });

    (cmsBannerRes.data || []).forEach((c) => {
      const b = safeParseJson(c.body) || {};
      slides.push({
        id: `cms-banner-${c.id}`,
        pill: String(b.pill || 'ANNOUNCEMENT'),
        title: c.title,
        desc: String(b.desc || b.text || 'Latest update from RailwayPrep PRO.'),
        cta: String(b.cta || 'Check Details'),
        target: routeFromAdminLink(b.link),
      });
    });

    return { announcement, customSlides: slides };
  } catch {
    return { announcement: '', customSlides: [] };
  }
}

let cachedCustomBundle = { ts: 0, customTests: [], adminQuestions: [] };

export async function fetchAdminCustomTestsAndQuestions(supabase, { force = false } = {}) {
  if (!supabase) return { customTests: [], adminQuestions: [] };
  if (!force && cachedCustomBundle.ts > Date.now() - 45_000) {
    return cachedCustomBundle;
  }
  try {
    const [testsRes, qbankRes] = await Promise.all([
      supabase
        .from('custom_mock_tests')
        .select('id,title,exam,question_ids,duration_minutes,status,created_at')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(40),
      supabase
        .from('question_bank_admin')
        .select('id,exam,subject,chapter,topic,question,options,correct_index,explanation,status,source_ref,updated_at')
        .eq('status', 'active')
        .order('updated_at', { ascending: false })
        .limit(400),
    ]);

    const adminQuestions = qbankRes.data || [];
    const customTests = (testsRes.data || [])
      .map((row) => buildCustomMockPayload(row, adminQuestions))
      .filter(Boolean);

    cachedCustomBundle = { ts: Date.now(), customTests, adminQuestions };
    return cachedCustomBundle;
  } catch {
    return cachedCustomBundle;
  }
}
