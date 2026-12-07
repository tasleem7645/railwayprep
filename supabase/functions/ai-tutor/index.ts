// Supabase Edge Function: Unified Smart AI Tutor & Agentic Saarthi (Website)
// Modes: shortcut | basic | why_wrong | concept_help | photo_doubt | test_recovery |
//        answer_key_advisor | daily_plan | saarthi_chat | followup | cbat_coach |
//        flashcard_mnemonic | feedback | tts | quota

import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  BuiltinTool,
  bumpPromptCacheHit,
  ChatTurn,
  computeCacheKey,
  corsHeaders,
  findSimilarPromptCache,
  getTodayIst,
  invokeGeminiVision,
  invokeSarvamTts,
  invokeTextStreamWaterfall,
  invokeTextWaterfall,
  jsonRes,
  readPromptCache,
  sha256Hex,
  submitCacheFeedback,
  writePromptCache,
} from '../_shared/aiWaterfall.ts';
import { retrieveRrbKnowledge } from '../_shared/rrbKnowledgeBase.ts';

const ADMIN_EMAIL = 'mdtasleem7645@gmail.com';
const FREE_FRESH_LIMIT = 2;
const FREE_TOTAL_LIMIT = 5; // 2 fresh + up to 3 bonus cached doubts/day

const TIER_LIMITS: Record<string, { freshLimit: number; totalLimit: number; preferPremium: boolean }> = {
  free: { freshLimit: FREE_FRESH_LIMIT, totalLimit: FREE_TOTAL_LIMIT, preferPremium: false },
  referral_trial: { freshLimit: 5, totalLimit: 9999, preferPremium: false },
  pass_pro: { freshLimit: 15, totalLimit: 9999, preferPremium: false },
  maha_vip: { freshLimit: 50, totalLimit: 9999, preferPremium: true },
  admin: { freshLimit: 1000, totalLimit: 99999, preferPremium: true },
};

const memoryUsageFallback = new Map<string, { day: string; fresh: number; cached: number }>();

let cachedLiveNotices: { ts: number; summary: string } = { ts: 0, summary: '' };

type TutorMode =
  | 'shortcut'
  | 'basic'
  | 'why_wrong'
  | 'concept_help'
  | 'photo_doubt'
  | 'test_recovery'
  | 'answer_key_advisor'
  | 'daily_plan'
  | 'saarthi_chat'
  | 'followup'
  | 'cbat_coach'
  | 'flashcard_mnemonic'
  | 'feedback'
  | 'tts'
  | 'quota';

export interface SaarthiAction {
  type: 'launch_weak_drill' | 'launch_adaptive_mock' | 'open_mistake_cbt' | 'navigate';
  label: string;
  route?: string;
  filter?: string;
  maxQuestions?: number;
  weakItem?: { subject: string; topic: string };
}

async function resolveUserTier(
  adminClient: SupabaseClient,
  userId: string,
  email: string
): Promise<keyof typeof TIER_LIMITS> {
  if (email.toLowerCase() === ADMIN_EMAIL) return 'admin';

  const { data: prof } = await adminClient
    .from('profiles')
    .select('is_admin, is_pass_pro, pass_pro_plan, pass_pro_expires_at')
    .eq('id', userId)
    .maybeSingle();

  if (prof?.is_admin) return 'admin';

  const isProActive = Boolean(
    prof?.is_pass_pro &&
      (!prof?.pass_pro_expires_at || new Date(prof.pass_pro_expires_at).getTime() > Date.now())
  );
  if (!isProActive) return 'free';
  if (prof?.pass_pro_plan !== 'paid') return 'referral_trial';

  const { data: latestPay } = await adminClient
    .from('pass_pro_payments')
    .select('amount, notes')
    .eq('user_id', userId)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const notes = String(latestPay?.notes || '');
  const amt = Number(latestPay?.amount || 0);
  return amt >= 120 || notes.includes('[MAHA VIP]') ? 'maha_vip' : 'pass_pro';
}

async function readDailyUsage(
  adminClient: SupabaseClient,
  userId: string,
  day: string
): Promise<{ fresh: number; cached: number; useDb: boolean }> {
  try {
    const { data, error } = await adminClient
      .from('ai_tutor_daily_usage')
      .select('fresh_calls, cache_hits')
      .eq('user_id', userId)
      .eq('usage_date', day)
      .maybeSingle();
    if (!error) {
      return {
        fresh: Number(data?.fresh_calls || 0),
        cached: Number(data?.cache_hits || 0),
        useDb: true,
      };
    }
  } catch {}
  const mem = memoryUsageFallback.get(userId);
  if (mem && mem.day === day) return { fresh: mem.fresh, cached: mem.cached, useDb: false };
  return { fresh: 0, cached: 0, useDb: false };
}

async function recordDailyUsage(
  adminClient: SupabaseClient,
  userId: string,
  day: string,
  nextFresh: number,
  nextCached: number,
  modelUsed: string,
  useDb: boolean
) {
  memoryUsageFallback.set(userId, { day, fresh: nextFresh, cached: nextCached });
  if (!useDb) return;
  try {
    await adminClient.from('ai_tutor_daily_usage').upsert(
      {
        user_id: userId,
        usage_date: day,
        fresh_calls: nextFresh,
        cache_hits: nextCached,
        last_model: modelUsed,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,usage_date' }
    );
  } catch {}
}

async function getLiveNoticesBrief(): Promise<string> {
  if (Date.now() - cachedLiveNotices.ts < 5 * 60 * 1000 && cachedLiveNotices.summary) {
    return cachedLiveNotices.summary;
  }
  try {
    const resp = await fetch('https://railwayprep.com/live_notices_cache.json', {
      signal: AbortSignal.timeout(1500),
    });
    if (!resp.ok) return '';
    const json = (await resp.json()) as { notices?: Array<{ cen?: string; headline?: string; source?: string; published?: string }> };
    const top = (json?.notices || []).slice(0, 4).map((n) => `${n.published || ''} ${n.source || ''}: ${n.headline || ''}`.trim());
    const summary = top.join(' | ');
    cachedLiveNotices = { ts: Date.now(), summary };
    return summary;
  } catch {
    return cachedLiveNotices.summary || '';
  }
}

function inferSaarthiRoutes(query: string): Array<{ label: string; route: string }> {
  const q = query.toLowerCase();
  const routes: Array<{ label: string; route: string }> = [];
  if (/(eye|vision|a-1|a1|medical|color|6\/6|चश्मा|आंख|आँख|कलर|मेडिकल)/.test(q)) {
    routes.push({ label: '👁️ A-1/A-2 Medical Eye Simulator', route: 'tools/rrb-medical-eye-test-simulator' });
  }
  if (/(dv|obc|ews|document|certificate|caste|दस्तावेज|जाति|प्रमाण|सर्टिफिकेट)/.test(q)) {
    routes.push({ label: '📋 RRB DV & OBC/EWS Checker', route: 'tools/rrb-document-verification-checker' });
  }
  if (/(answer key|rank|percentile|digialm|normalization|score|रैंक|नॉर्मलाइजेशन|उत्तर कुंजी|स्कोर)/.test(q)) {
    routes.push({ label: '📄 Answer Key Rank Predictor', route: 'tools/rrb-answer-key-calculator' });
  }
  if (/(photo|camera|image|screenshot|फोटो|तस्वीर|स्क्रीनशॉट)/.test(q)) {
    routes.push({ label: '📸 AI Photo Doubt Solver', route: 'tools/ai-photo-doubt-solver' });
  }
  if (/(cbat|psycho|memory test|brick|साइको|मेमोरी|ब्रिक)/.test(q)) {
    routes.push({ label: '🧠 ALP CBAT Psycho Simulator', route: 'tools/alp-cbat-psycho-test' });
  }
  if (/(cutoff|zone|patna|allahabad|prayagraj|mumbai|कटऑफ|जोन)/.test(q)) {
    routes.push({ label: '📊 21 RRB Zone Cutoffs', route: 'tools/zone-cutoff' });
  }
  if (/(salary|age|eligibility|उम्र|आयु|सैलरी|वेतन)/.test(q)) {
    routes.push({ label: '💰 Age & 7th CPC Salary Calc', route: 'tools/age-salary-calculator' });
  }
  if (/(maths|ncert|science|notes|shortcut|formula|गणित|विज्ञान|नोट्स|फॉर्मूला)/.test(q)) {
    routes.push({ label: '📚 Maths & NCERT Notes Vault', route: 'super-coaching' });
  }
  if (/(pyq|repeated|weightage|गलती|mistake|mock|मॉक|प्रैक्टिस)/.test(q)) {
    routes.push({ label: '⚡ 21,525+ PYQ Explorer', route: 'pyq-explorer' });
  }
  if (/(pass|price|pro|149|49|plan|प्लान|वीआईपी|पास)/.test(q)) {
    routes.push({ label: '👑 Pass Pro & Maha VIP Plans', route: 'pricing' });
  }
  return routes.slice(0, 3);
}

const ALLOWED_ACTION_ROUTES = new Set([
  'mock-tests',
  'pyq-explorer',
  'daily-quiz',
  'super-coaching',
  'syllabus',
  'pricing',
  'tools/rrb-answer-key-calculator',
  'tools/rrb-medical-eye-test-simulator',
  'tools/rrb-document-verification-checker',
  'tools/ai-photo-doubt-solver',
  'tools/alp-cbat-psycho-test',
  'tools/zone-cutoff',
  'tools/age-salary-calculator',
  'tools/rapid-flashcards',
]);

function extractSaarthiActions(
  rawText: string,
  query: string,
  appContext: Record<string, unknown>
): { cleanText: string; actions: SaarthiAction[] } {
  const actions: SaarthiAction[] = [];
  const seen = new Set<string>();

  const cleanText = String(rawText || '')
    .replace(/\[\[ACTION:([^\]]+)\]\]/g, (_full, inner) => {
      const parts = String(inner || '').split('|').map((s) => s.trim());
      const kind = (parts[0] || '').toUpperCase();
      if (kind === 'WEAK_DRILL' && parts[2]) {
        const key = `weak:${parts[2].toLowerCase()}`;
        if (!seen.has(key)) {
          seen.add(key);
          actions.push({
            type: 'launch_weak_drill',
            label: `🎯 Launch 15-Q Drill: ${parts[2].slice(0, 26)}`,
            weakItem: { subject: parts[1] || 'Railway Mixed', topic: parts[2] },
          });
        }
      } else if (kind === 'MISTAKE_CBT') {
        const key = 'mistake_cbt';
        if (!seen.has(key)) {
          seen.add(key);
          actions.push({
            type: 'open_mistake_cbt',
            label: '🔁 Open Mistake Notebook CBT',
            filter: parts[1] || 'due',
          });
        }
      } else if (kind === 'ADAPTIVE_MOCK') {
        const qCount = Math.min(50, Math.max(15, Number(parts[1]) || 30));
        const key = `adaptive:${qCount}`;
        if (!seen.has(key)) {
          seen.add(key);
          actions.push({
            type: 'launch_adaptive_mock',
            label: `🧬 Launch ${qCount}-Q Adaptive AI Mock`,
            maxQuestions: qCount,
          });
        }
      } else if (kind === 'OPEN_ROUTE' && parts[1] && ALLOWED_ACTION_ROUTES.has(parts[1])) {
        const key = `route:${parts[1]}`;
        if (!seen.has(key)) {
          seen.add(key);
          actions.push({
            type: 'navigate',
            label: parts[2] || 'Open Tool',
            route: parts[1],
          });
        }
      }
      return '';
    })
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  // Heuristic smart actions from student query + telemetry when student asks for practice/revision
  const q = query.toLowerCase();
  const weakTopics = Array.isArray(appContext?.weakTopics)
    ? (appContext.weakTopics as Array<{ subject?: string; topic?: string; accuracy?: number }>)
    : [];

  if (
    /(adaptive|personalized|custom mock|full mock|मेरे लिए टेस्ट|अडैप्टिव|मॉक बनाओ)/.test(q) &&
    !actions.some((a) => a.type === 'launch_adaptive_mock')
  ) {
    const reqCount = q.includes('50') ? 50 : 30;
    actions.unshift({
      type: 'launch_adaptive_mock',
      label: `🧬 Generate My ${reqCount}-Q Adaptive AI Mock`,
      maxQuestions: reqCount,
    });
  }

  if (
    actions.length === 0 &&
    /(test|drill|practice|weak|मॉक|टेस्ट|प्रैक्टिस|कमजोर|कठिन)/.test(q) &&
    weakTopics.length > 0
  ) {
    const matched =
      weakTopics.find((wt) => q.includes(String(wt.topic || '').toLowerCase())) || weakTopics[0];
    if (matched?.topic) {
      actions.push({
        type: 'launch_weak_drill',
        label: `🎯 Start 15-Q Weak Drill: ${String(matched.topic).slice(0, 24)}`,
        weakItem: {
          subject: String(matched.subject || 'Railway Mixed'),
          topic: String(matched.topic),
        },
      });
    }
  }

  if (
    /(mistake|diary|galati|galti|revision|srs|गलती|डायरी|रिविजन)/.test(q) &&
    Number(appContext?.dueMistakesCount || 0) > 0 &&
    !actions.some((a) => a.type === 'open_mistake_cbt')
  ) {
    actions.push({
      type: 'open_mistake_cbt',
      label: `🔁 Revise ${Number(appContext.dueMistakesCount)} Due Mistakes`,
      filter: 'due',
    });
  }

  return { cleanText, actions: actions.slice(0, 3) };
}

function isMathOrCalcTopic(topic: string, question: string): boolean {
  const blob = `${topic} ${question}`.toLowerCase();
  return /(math|quant|arith|percent|profit|loss|ratio|interest|si|ci|speed|train|time|work|pipe|geometry|trig|algebra|number|lcm|hcf|average|mensuration|physics|ohm|volt|watt|joule|lens|mirror|resistance|force|velocity|acceleration|\d+\s*[+\-*/=^%])/.test(
    blob
  );
}

function parseHistory(rawHistory: unknown): ChatTurn[] {
  if (!Array.isArray(rawHistory)) return [];
  return rawHistory
    .filter((m) => m && typeof m === 'object' && typeof (m as Record<string, unknown>).text === 'string')
    .slice(-8)
    .map((m) => ({
      role: (m as Record<string, unknown>).role === 'assistant' ? ('assistant' as const) : ('user' as const),
      text: String((m as Record<string, unknown>).text || '').trim().slice(0, 700),
    }))
    .filter((m) => m.text.length > 0);
}

function buildModePrompts(
  mode: TutorMode,
  payload: Record<string, unknown>,
  langLabel: string,
  liveNoticesSummary = ''
): {
  systemPrompt: string;
  userPrompt: string;
  cachePrimary: string;
  cacheSecondary: string;
  topic: string;
  tools?: BuiltinTool[];
  thinkingLevel?: 'low' | 'medium' | 'high';
  maxTokens: number;
  history?: ChatTurn[];
} {
  const question = String(payload.question || '').trim().slice(0, 1400);
  const options = Array.isArray(payload.options) ? payload.options.map((o) => String(o)).slice(0, 4) : [];
  const correctOption = String(payload.correctOption || '').trim().slice(0, 300);
  const userWrongOption = String(payload.userWrongOption || '').trim().slice(0, 300);
  const topic = String(payload.topic || 'Railway Exam CBT').trim().slice(0, 100);
  const history = parseHistory(payload.history);

  const systemPrompt =
    'You are RailwayPrep AI Mentor, an expert Indian Railway (RRB ALP, NTPC, Group D, Technician, JE, RPF) CBT coach. Be crisp, calculation-accurate, positive, and output the direct answer without filler preamble. Format clean markdown with **bold** headers and `$...$` KaTeX math only when equations/fractions need it.';

  if (mode === 'concept_help') {
    const title = String(payload.conceptTitle || topic).trim().slice(0, 180);
    const snippet = String(payload.conceptSnippet || question).trim().slice(0, 1000);
    return {
      systemPrompt,
      userPrompt: [
        `Topic: ${topic}`,
        `Concept / Headline: ${title}`,
        snippet ? `Details: ${snippet}` : '',
        `\nIn ${langLabel}, give a crisp Railway CBT cheat note:`,
        `1. **Easy Intuition / Real-Life Example** (2 simple lines)`,
        `2. **Exam Hall Trick or Expected 1-Mark Question + Answer**`,
        `3. **Quick Memory Takeaway** (1 line)`,
      ]
        .filter(Boolean)
        .join('\n'),
      cachePrimary: title,
      cacheSecondary: `${topic}::${snippet.slice(0, 200)}`,
      topic,
      tools: isMathOrCalcTopic(topic, title) ? ['code_execution'] : undefined,
      thinkingLevel: 'low',
      maxTokens: 1000,
    };
  }

  if (mode === 'cbat_coach') {
    const c = (payload.cbatSummary || {}) as Record<string, unknown>;
    return {
      systemPrompt,
      userPrompt: [
        `Analyze this Stage-3 RRB ALP CBAT (Psycho Aptitude) performance telemetry:`,
        JSON.stringify(c).slice(0, 1400),
        `\nRespond in ${langLabel} (remember minimum T-score 42 is required in EVERY single one of the 5 batteries):`,
        `1. **Battery Diagnosis** (identify weakest battery & whether T >= 42 passed)`,
        `2. **Specific Eye-Hand / Memory Technique** (actionable speed+accuracy technique for the weak batteries)`,
        `3. **Next 48-Hr Drill Plan** (2 crisp target drills)`,
      ].join('\n'),
      cachePrimary: '',
      cacheSecondary: '',
      topic: 'ALP CBAT Psycho Coach',
      thinkingLevel: 'low',
      maxTokens: 950,
    };
  }

  if (mode === 'flashcard_mnemonic') {
    const f = (payload.flashcard || {}) as Record<string, unknown>;
    const front = String(f.frontEn || f.frontHi || question).trim().slice(0, 260);
    const back = String(f.back || correctOption).trim().slice(0, 260);
    return {
      systemPrompt,
      userPrompt: [
        `Flashcard Category: ${String(f.category || topic)}`,
        `Prompt: ${front}`,
        `Answer: ${back}`,
        f.tip ? `Existing Note: ${String(f.tip)}` : '',
        `\nIn ${langLabel}, give:`,
        `1. **Funny / Memorable 1-Line Memory Hook** (mnemonic to never forget in exam)`,
        `2. **1 Quick Exam Trap MCQ + Answer** (how RRB twists this fact)`,
      ]
        .filter(Boolean)
        .join('\n'),
      cachePrimary: front,
      cacheSecondary: back,
      topic: 'Flashcard Memory Hook',
      thinkingLevel: 'low',
      maxTokens: 850,
    };
  }

  if (mode === 'followup') {
    const baseQ = question || String(payload.contextTitle || 'Previous Railway Doubt');
    const prevExp = String(payload.previousExplanation || '').trim().slice(0, 1200);
    const followQ = String(payload.followupQuery || payload.query || '').trim().slice(0, 600);
    return {
      systemPrompt,
      userPrompt: [
        `Topic: ${topic}`,
        `Original Question: ${baseQ}`,
        correctOption ? `Correct Answer: ${correctOption}` : '',
        prevExp ? `Previous Solution Summary:\n${prevExp}` : '',
        `\nStudent Follow-up Doubt (${langLabel}): ${followQ}`,
        `Answer the student's follow-up directly and concisely in ${langLabel}.`,
      ]
        .filter(Boolean)
        .join('\n'),
      cachePrimary: '',
      cacheSecondary: '',
      topic,
      history,
      tools: isMathOrCalcTopic(topic, `${baseQ} ${followQ}`) ? ['code_execution'] : undefined,
      thinkingLevel: 'low',
      maxTokens: 1000,
    };
  }

  if (mode === 'test_recovery') {
    const s = (payload.testSummary || {}) as Record<string, unknown>;
    const summaryText = JSON.stringify(s).slice(0, 2000);
    return {
      systemPrompt,
      userPrompt: [
        `Analyze this Indian Railway aspirant's performance telemetry (includes accuracy, negative marking, and speed buckets):`,
        summaryText,
        `\nRespond in ${langLabel} with a laser-focused recovery roadmap:`,
        `1. **Main Score & Speed Leak Diagnosis** (spot rush/silly mistakes vs time-waster traps vs topic gaps in 2–3 lines)`,
        `2. **Next 7-Day Action Plan** (exact daily 30-min task split across weak topics & Mistake Notebook SRS)`,
        `3. **Score Jump Target** (realistic motivating +marks target if mistakes are fixed)`,
      ].join('\n'),
      cachePrimary: '',
      cacheSecondary: '',
      topic: String(s.testTitle || 'Test Recovery'),
      thinkingLevel: 'medium',
      maxTokens: 1300,
    };
  }

  if (mode === 'answer_key_advisor') {
    const r = (payload.rankSummary || {}) as Record<string, unknown>;
    if (r.disputedQuestion) {
      return {
        systemPrompt,
        userPrompt: [
          `Verify and draft an official RRB Answer Key Objection Representation in clear formal English (with 1-line ${langLabel} verdict summary at top):`,
          `Exam: ${String(r.exam || 'RRB CBT')}`,
          `Question ID: ${String(r.questionId || 'N/A')} | Section: ${String(r.section || 'General')}`,
          `Question: ${String(r.disputedQuestion).slice(0, 1000)}`,
          `Candidate Chosen Option: ${String(r.chosenOption || 'N/A')} | Official Marked Key: ${String(r.officialOption || 'N/A')}`,
          `\nVerify carefully using calculation/search whether the challenge is genuinely valid or if the official key is actually correct (be strictly honest — do NOT encourage wasting ₹50 if official key is right!). Then provide a ready-to-paste Objection Justification Paragraph citing exact formula / NCERT / official RRB reasoning.`,
        ].join('\n'),
        cachePrimary: '',
        cacheSecondary: '',
        topic: String(r.exam || 'RRB Objection'),
        tools: ['code_execution', 'google_search'],
        thinkingLevel: 'medium',
        maxTokens: 1300,
      };
    }

    return {
      systemPrompt,
      userPrompt: [
        `Advise this RRB candidate based on parsed Digialm Answer Key data:`,
        JSON.stringify(r).slice(0, 1500),
        `\nGive crisp practical guidance in ${langLabel}:`,
        `1. **Safe Zone & Normalization Reality Check** (2 lines using raw vs normalized vs category/zone threshold)`,
        `2. **Immediate Next 14-Day Priority** (Medical A-1/A-2 Eye Check, CBAT Psycho, DV Certificate FY Check, OR Backup Exam prep)`,
        `3. **Accuracy Booster Tip** (based on wrong-count penalty)`,
      ].join('\n'),
      cachePrimary: '',
      cacheSecondary: '',
      topic: String(r.exam || 'Answer Key Verdict'),
      thinkingLevel: 'low',
      maxTokens: 1150,
    };
  }

  if (mode === 'daily_plan') {
    const d = (payload.dashboardSummary || {}) as Record<string, unknown>;
    return {
      systemPrompt,
      userPrompt: [
        `Generate today's 25-minute micro-routine for this Railway aspirant:`,
        JSON.stringify(d).slice(0, 1300),
        `\nIn ${langLabel} give:`,
        `• **Today's 3-Block 25-Min Schedule** (Minute 0–10 Mistakes/SRS, Minute 10–20 Weak Topic Drill, Minute 20–25 NCERT/Formula)`,
        `• **1-Line Streak Motivation**`,
      ].join('\n'),
      cachePrimary: '',
      cacheSecondary: '',
      topic: String(d.goal || 'Daily Study Plan'),
      thinkingLevel: 'low',
      maxTokens: 950,
    };
  }

  if (mode === 'saarthi_chat') {
    const query = String(payload.query || question).trim().slice(0, 900);
    const appCtx = (payload.appContext && typeof payload.appContext === 'object'
      ? payload.appContext
      : {}) as Record<string, unknown>;
    const needsSearch = /(latest|today|aaj|notice|admit card|exam date|kab hoga|result|2026|2027|नोटिस|रिजल्ट|एडमिट)/.test(
      query.toLowerCase()
    );
    const isMath = isMathOrCalcTopic('saarthi', query);
    const tools: BuiltinTool[] = [];
    if (isMath) tools.push('code_execution');
    if (needsSearch) tools.push('google_search');

    const ctxLines: string[] = [];
    if (appCtx.activeTab) ctxLines.push(`Current Page: ${String(appCtx.activeTab)}`);
    if (appCtx.currentChapter) ctxLines.push(`Open Chapter/Tool: ${String(appCtx.currentChapter)}`);
    if (Number(appCtx.streakDays || 0) > 0) ctxLines.push(`Study Streak: ${Number(appCtx.streakDays)} days`);
    if (Number(appCtx.dueMistakesCount || 0) > 0) ctxLines.push(`Due Mistake Diary Questions: ${Number(appCtx.dueMistakesCount)}`);
    if (Array.isArray(appCtx.weakTopics) && appCtx.weakTopics.length > 0) {
      const wt = (appCtx.weakTopics as Array<{ subject?: string; topic?: string; accuracy?: number }>)
        .slice(0, 4)
        .map((w) => `${w.subject || 'Topic'}:${w.topic || ''} (${w.accuracy ?? '?'}%)`)
        .join(', ');
      ctxLines.push(`Weak Topics: ${wt}`);
    }
    if (liveNoticesSummary) {
      ctxLines.push(`Latest Verified RRB Notices Cache: ${liveNoticesSummary.slice(0, 550)}`);
    }
    const rrbKb = retrieveRrbKnowledge(query, String(appCtx.activeTab || ''));
    if (rrbKb) {
      ctxLines.push(rrbKb);
    }

    const saarthiSystem = [
      'You are "RailwayPrep AI Saarthi", super-intelligent 24x7 coach on railwayprep.com for RRB ALP, Technician, NTPC, Group D, JE & RPF exams.',
      'Respond cleanly in Hinglish (or English if student asks in English) with bullet steps and `$...$` KaTeX math when solving equations.',
      'Portal Capabilities: Free Shift-1 Mocks, Shifts 2-3 after login, ₹19 Express (15d), ₹49 Pass Pro (RAIL10 -> ₹39, 15 fresh AI/day), ₹149 Maha Pack VIP (MAHA20 -> ₹129, 50 fresh AI/day), Answer Key Rank Predictor, A-1/A-2 Medical Eye Test Simulator, DV OBC/EWS Crucial Date Checker, AI Photo Doubt Solver, 26 NCERT Labs, 13 Maths Mastery chapters, 21,525+ PYQs, 5-Battery ALP CBAT Simulator.',
      'Never invent official RRB exam dates — cite the Official Rule / Latest Verified RRB Notices Cache if relevant or advise checking live RRB notices on railwayprep.com.',
      'OPTIONAL AGENTIC ACTIONS: If the student wants to immediately practice a weak topic, adaptive mock, due mistakes, or open a portal tool, append ONE compact marker on the final line:',
      '- Adaptive Personalized Mock (30 or 50 Qs): [[ACTION:ADAPTIVE_MOCK|30]]',
      '- Weak Topic 15-Q Test: [[ACTION:WEAK_DRILL|SubjectName|TopicName]]',
      '- Due Mistake CBT: [[ACTION:MISTAKE_CBT|due]]',
      '- Open Portal Tool: [[ACTION:OPEN_ROUTE|route_slug|Button Label]] (allowed routes: mock-tests, pyq-explorer, daily-quiz, super-coaching, syllabus, pricing, tools/rrb-answer-key-calculator, tools/rrb-medical-eye-test-simulator, tools/rrb-document-verification-checker, tools/ai-photo-doubt-solver, tools/alp-cbat-psycho-test, tools/zone-cutoff, tools/age-salary-calculator, tools/rapid-flashcards)',
    ].join('\n');

    return {
      systemPrompt: saarthiSystem,
      userPrompt: [
        ctxLines.length ? `[Student Live Context]\n${ctxLines.join('\n')}\n` : '',
        `Student Query (${langLabel}): ${query}`,
        `Keep reply helpful, accurate, and concise (under 180 words unless solving a step-by-step math doubt).`,
      ]
        .filter(Boolean)
        .join('\n'),
      cachePrimary: '',
      cacheSecondary: '',
      topic: 'AI Saarthi',
      history,
      tools: tools.length ? tools : undefined,
      thinkingLevel: 'low',
      maxTokens: 1000,
    };
  }

  // Standard PYQ / MCQ Question Modes ('shortcut' | 'basic' | 'why_wrong')
  const timeSpentSeconds = Number(payload.timeSpentSeconds || 0);
  const idealSeconds = Number(payload.idealSeconds || 0);
  const paceLabel = String(payload.paceLabel || '').trim();
  const speedLine =
    timeSpentSeconds > 0
      ? `Student Time Telemetry: Spent ${timeSpentSeconds}s (Ideal benchmark: ${idealSeconds || 45}s${paceLabel ? `, Flag: ${paceLabel}` : ''}).`
      : '';

  const baseLines = [
    `Exam Topic: ${topic}`,
    `Question: ${question}`,
    options.length
      ? `Options: ${options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join(' | ')}`
      : '',
    correctOption ? `Correct Answer: ${correctOption}` : '',
    speedLine,
  ];

  if (mode === 'basic') {
    baseLines.push(
      `\nExplain in ${langLabel} for a beginner student (zero-to-hero clarity):`,
      `1. **Basic Formula / Concept** (1-2 simple lines)`,
      `2. **Step-by-Step Calculation** (clean arithmetic steps, zero skipped algebra)`,
      `3. **Quick Recap** (1 line memory takeaway)`
    );
  } else if (mode === 'why_wrong' && userWrongOption) {
    baseLines.push(
      `Student Selected Wrong Option: ${userWrongOption}`,
      `\nExplain in ${langLabel}:`,
      `1. **Why "${userWrongOption}" is a Classic CBT Trap** (pinpoint exact error${timeSpentSeconds > 0 ? ' + address their speed/pacing pattern' : ''} in 2 lines)`,
      `2. **Correct Approach** (clean 2-3 line fix reaching ${correctOption || 'correct answer'})`,
      `3. **Next-Time Check** (1 line to avoid -0.33 negative marking)`
    );
  } else {
    baseLines.push(
      `\nExplain in ${langLabel}:`,
      `1. **Concept & Direct Logic** (2-3 clean lines)`,
      `2. **5-Second Exam Short Trick / Elimination** (fast CBT tip)`,
      `3. **Common Trap Alert** (1 line so student avoids -0.33 negative marking)`
    );
  }

  const isMath = isMathOrCalcTopic(topic, question);
  return {
    systemPrompt,
    userPrompt: baseLines.filter(Boolean).join('\n'),
    cachePrimary: mode === 'why_wrong' ? '' : question,
    cacheSecondary: mode === 'why_wrong' ? '' : correctOption,
    topic,
    tools: isMath ? ['code_execution'] : undefined,
    thinkingLevel: isMath ? 'medium' : 'low',
    maxTokens: 1100,
  };
}

const PHOTO_DOUBT_SCHEMA = {
  type: 'object',
  properties: {
    transcribed_question: { type: 'string' },
    subject: { type: 'string' },
    topic: { type: 'string' },
    options: { type: 'array', items: { type: 'string' } },
    correct_index: { type: 'integer' },
    solution_markdown: { type: 'string' },
  },
  required: ['transcribed_question', 'subject', 'topic', 'solution_markdown'],
};

function formatPhotoDoubtResult(rawText: string): {
  explanation: string;
  structuredMcq: {
    question: string;
    subject: string;
    topic: string;
    options: string[];
    correctIndex: number;
  } | null;
} {
  const cleaned = String(rawText || '').trim();
  const jsonCandidate = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();
  try {
    const parsed = JSON.parse(jsonCandidate) as Record<string, unknown>;
    if (parsed && typeof parsed === 'object' && typeof parsed.solution_markdown === 'string') {
      const q = String(parsed.transcribed_question || '').trim();
      const subj = String(parsed.subject || 'Mathematics / Science').trim();
      const top = String(parsed.topic || 'AI Photo Doubt').trim();
      const opts = Array.isArray(parsed.options)
        ? parsed.options.map((o) => String(o || '').trim()).filter(Boolean).slice(0, 4)
        : [];
      const idx = Number.isFinite(Number(parsed.correct_index))
        ? Math.max(0, Math.min(Math.max(0, opts.length - 1), Number(parsed.correct_index)))
        : 0;
      const header = q ? `**Question:** ${q}\n\n` : '';
      return {
        explanation: `${header}${parsed.solution_markdown.trim()}`,
        structuredMcq: q
          ? { question: q, subject: subj, topic: top, options: opts, correctIndex: idx }
          : null,
      };
    }
  } catch {}
  return { explanation: cleaned, structuredMcq: null };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return jsonRes({ ok: false, error: 'Missing Supabase server credentials' }, 500);
    }

    const authHeader = req.headers.get('Authorization') || req.headers.get('authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      return jsonRes({ ok: false, error: 'Login required to use AI Doubt Tutor' }, 401);
    }

    const adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: authData, error: authErr } = await adminClient.auth.getUser(token);
    if (authErr || !authData?.user) {
      return jsonRes({ ok: false, error: 'Invalid session — please log in again' }, 401);
    }

    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const rawMode = String(body.mode || 'shortcut').toLowerCase();
    const validModes: TutorMode[] = [
      'shortcut',
      'basic',
      'why_wrong',
      'concept_help',
      'photo_doubt',
      'test_recovery',
      'answer_key_advisor',
      'daily_plan',
      'saarthi_chat',
      'followup',
      'cbat_coach',
      'flashcard_mnemonic',
      'feedback',
      'tts',
      'quota',
    ];
    const mode: TutorMode = validModes.includes(rawMode as TutorMode) ? (rawMode as TutorMode) : 'shortcut';
    const langCode: 'hi' | 'en' = String(body.lang || 'hi').toLowerCase() === 'en' ? 'en' : 'hi';
    const langLabel = langCode === 'en' ? 'English' : 'Simple Hinglish / Hindi + Key English Terms';

    const userId = authData.user.id;
    const userEmail = String(authData.user.email || '');
    const tier = await resolveUserTier(adminClient, userId, userEmail);
    const limits = TIER_LIMITS[tier];
    const today = getTodayIst();
    const usage = await readDailyUsage(adminClient, userId, today);

    // 0A. Live Quota Check (₹0, no usage increment)
    if (mode === 'quota') {
      return jsonRes({
        ok: true,
        tier,
        fresh_used: usage.fresh,
        fresh_limit: limits.freshLimit,
        remaining_fresh: Math.max(0, limits.freshLimit - usage.fresh),
        cached_used: usage.cached,
        total_limit: limits.totalLimit,
      });
    }

    // 0B. Feedback Vote (👍 / 👎 on AI Cache)
    if (mode === 'feedback') {
      const cacheKey = String(body.cacheKey || '').trim();
      const voteRaw = Number(body.vote);
      const vote: 1 | -1 = voteRaw < 0 ? -1 : 1;
      const reason = String(body.reason || '').trim();
      if (!cacheKey) {
        return jsonRes({ ok: false, error: 'Missing cacheKey for feedback' }, 400);
      }
      const fb = await submitCacheFeedback(adminClient, {
        cacheKey,
        actorKey: `web:${userId}`,
        vote,
        reason,
      });
      return jsonRes({ ok: fb.ok, ...fb });
    }

    // 0C. Natural Hinglish Voice Audio (Sarvam Bulbul TTS with graceful unavailable signal)
    if (mode === 'tts') {
      const ttsText = String(body.text || '').trim();
      if (!ttsText) return jsonRes({ ok: false, available: false });
      const ttsRes = await invokeSarvamTts({ text: ttsText, lang: langCode });
      if (!ttsRes.available || !ttsRes.audioBase64) {
        return jsonRes({ ok: true, available: false });
      }
      return jsonRes({
        ok: true,
        available: true,
        audioBase64: ttsRes.audioBase64,
        mimeType: ttsRes.mimeType || 'audio/wav',
      });
    }

    // 1. Photo Doubt Multimodal Vision (with Image Fingerprint Cache + Auto-Zoom + Structured Extraction)
    if (mode === 'photo_doubt') {
      const imageBase64 = String(body.imageBase64 || '').trim();
      const imageMimeType = String(body.imageMimeType || 'image/jpeg').trim();
      const caption = String(body.question || '').trim().slice(0, 600);
      if (!imageBase64 || imageBase64.length > 3_500_000) {
        return jsonRes({ ok: false, error: 'Please upload a valid image (max 2.5 MB).' }, 400);
      }

      const imgFingerprint = await sha256Hex(`${imageBase64.slice(0, 8000)}:${imageBase64.length}`);
      const photoCacheKey = await computeCacheKey('photo_doubt', langCode, imgFingerprint, caption);
      const cachedPhoto = await readPromptCache(adminClient, photoCacheKey);
      if (cachedPhoto) {
        await bumpPromptCacheHit(adminClient, photoCacheKey, cachedPhoto.hit_count);
        await recordDailyUsage(adminClient, userId, today, usage.fresh, usage.cached + 1, cachedPhoto.model_used, usage.useDb);
        return jsonRes({
          ok: true,
          configured: true,
          cached: true,
          cacheKey: photoCacheKey,
          provider: cachedPhoto.provider,
          model: cachedPhoto.model_used,
          mode,
          tier,
          fresh_used: usage.fresh,
          fresh_limit: limits.freshLimit,
          remaining_fresh: Math.max(0, limits.freshLimit - usage.fresh),
          explanation: cachedPhoto.explanation,
          structuredMcq: (cachedPhoto.structured_json as Record<string, unknown> | null) || null,
        });
      }

      if (usage.fresh >= limits.freshLimit) {
        return jsonRes(
          {
            ok: false,
            limit_reached: true,
            tier,
            fresh_limit: limits.freshLimit,
            fresh_used: usage.fresh,
            error:
              tier === 'free'
                ? `Free daily limit (${limits.freshLimit}/day) reached. Upgrade to Maha Pack VIP (₹129 with MAHA20) for daily Camera Photo Doubt Solving!`
                : `Aaj ka ${limits.freshLimit} AI doubts quota poora hua. Kal subah 12 AM IST par reset hoga!`,
          },
          429
        );
      }

      const visionPrompt = [
        caption
          ? `Student Note: ${caption}`
          : 'Read the Railway exam / Maths / Science question shown in this image carefully (use Python zoom/crop if any digit is small or rotated).',
        `\nReturn clean JSON matching the schema with:`,
        `- transcribed_question: clean question text`,
        `- subject: one of Mathematics, Reasoning, General Science, General Awareness, Trade`,
        `- topic: concise chapter/topic name`,
        `- options: up to 4 option strings if visible in image, else []`,
        `- correct_index: 0-based index of correct option (0 if no options)`,
        `- solution_markdown: crisp explanation in ${langLabel} covering Step-by-Step Solution + 5-Second Exam Short Trick + Final Answer (use $...$ KaTeX for math).`,
      ].join('\n');

      const vRes = await invokeGeminiVision({
        imageBase64,
        mimeType: imageMimeType,
        prompt: visionPrompt,
        systemPrompt:
          'You are an expert RRB (ALP, NTPC, Group D, Technician) teacher. Read printed or handwritten questions accurately from images and solve clearly without guessing unreadable digits (mention if blurry).',
        preferPremium: limits.preferPremium,
        maxOutputTokens: 1200,
        enableCodeExecution: true,
        responseSchema: PHOTO_DOUBT_SCHEMA,
      });

      if (!vRes.configured) {
        return jsonRes({
          ok: true,
          configured: false,
          setup_needed: 'GEMINI_API_KEY',
          message: 'Camera Photo Doubt Solver requires Free GEMINI_API_KEY in Supabase Edge Function Secrets.',
        });
      }
      if (!vRes.text || !vRes.model) {
        return jsonRes({ ok: false, error: vRes.error || 'Could not read image clearly — please crop & retry.' }, 502);
      }

      const parsedPhoto = formatPhotoDoubtResult(vRes.text);
      await writePromptCache(adminClient, {
        cacheKey: photoCacheKey,
        mode: 'photo_doubt',
        lang: langCode,
        topic: parsedPhoto.structuredMcq?.topic || 'AI Photo Doubt',
        questionPreview: parsedPhoto.structuredMcq?.question || caption || 'Image Doubt',
        modelUsed: vRes.model,
        provider: vRes.provider || 'gemini',
        explanation: parsedPhoto.explanation,
        sourceType: 'vision',
        structuredJson: parsedPhoto.structuredMcq,
      });

      await recordDailyUsage(adminClient, userId, today, usage.fresh + 1, usage.cached, vRes.model, usage.useDb);
      return jsonRes({
        ok: true,
        configured: true,
        cached: false,
        cacheKey: photoCacheKey,
        provider: vRes.provider || 'gemini',
        model: vRes.model,
        mode,
        tier,
        fresh_used: usage.fresh + 1,
        fresh_limit: limits.freshLimit,
        remaining_fresh: Math.max(0, limits.freshLimit - (usage.fresh + 1)),
        explanation: parsedPhoto.explanation,
        structuredMcq: parsedPhoto.structuredMcq,
      });
    }

    // 2. Diagram-aware Vision Boost for Mock/PYQ Questions with Question Images
    const questionImage = String(body.questionImage || '').trim();
    if (
      questionImage &&
      (mode === 'shortcut' || mode === 'basic' || mode === 'why_wrong' || mode === 'answer_key_advisor')
    ) {
      // Only proceed with Vision if quota allows & no cache hit first
      const qText = String(body.question || body?.rankSummary?.disputedQuestion || '').trim();
      const optText = String(body.correctOption || '').trim();
      const cacheKeyImgQ =
        mode === 'shortcut' || mode === 'basic'
          ? await computeCacheKey(mode, langCode, `${qText} [img:${questionImage.slice(-40)}]`, optText)
          : '';
      const cachedImgRow = await readPromptCache(adminClient, cacheKeyImgQ);
      if (cachedImgRow) {
        await bumpPromptCacheHit(adminClient, cacheKeyImgQ, cachedImgRow.hit_count);
        await recordDailyUsage(adminClient, userId, today, usage.fresh, usage.cached + 1, cachedImgRow.model_used, usage.useDb);
        return jsonRes({
          ok: true,
          configured: true,
          cached: true,
          cacheKey: cacheKeyImgQ,
          provider: cachedImgRow.provider,
          model: cachedImgRow.model_used,
          mode,
          tier,
          fresh_used: usage.fresh,
          fresh_limit: limits.freshLimit,
          remaining_fresh: Math.max(0, limits.freshLimit - usage.fresh),
          explanation: cachedImgRow.explanation,
        });
      }

      if (usage.fresh < limits.freshLimit) {
        const builtForImg = buildModePrompts(mode, body, langLabel);
        const vImgRes = await invokeGeminiVision({
          imageUrl: questionImage,
          prompt: `${builtForImg.userPrompt}\n\n(Also inspect the attached official question figure/diagram carefully before solving.)`,
          systemPrompt: builtForImg.systemPrompt,
          preferPremium: limits.preferPremium,
          maxOutputTokens: builtForImg.maxTokens,
          enableCodeExecution: true,
        });
        if (vImgRes.configured && vImgRes.text && vImgRes.model) {
          if (cacheKeyImgQ) {
            await writePromptCache(adminClient, {
              cacheKey: cacheKeyImgQ,
              mode,
              lang: langCode,
              topic: builtForImg.topic,
              questionPreview: qText,
              modelUsed: vImgRes.model,
              provider: vImgRes.provider || 'gemini',
              explanation: vImgRes.text,
              sourceType: 'vision',
            });
          }
          await recordDailyUsage(adminClient, userId, today, usage.fresh + 1, usage.cached, vImgRes.model, usage.useDb);
          return jsonRes({
            ok: true,
            configured: true,
            cached: false,
            cacheKey: cacheKeyImgQ || undefined,
            provider: vImgRes.provider || 'gemini',
            model: vImgRes.model,
            mode,
            tier,
            fresh_used: usage.fresh + 1,
            fresh_limit: limits.freshLimit,
            remaining_fresh: Math.max(0, limits.freshLimit - (usage.fresh + 1)),
            explanation: vImgRes.text,
          });
        }
      }
    }

    // 3. Text / Agentic Modes
    const liveNoticesSummary = mode === 'saarthi_chat' ? await getLiveNoticesBrief() : '';
    const built = buildModePrompts(mode, body, langLabel, liveNoticesSummary);
    if (
      (mode === 'shortcut' || mode === 'basic' || mode === 'why_wrong') &&
      !String(body.question || '').trim()
    ) {
      return jsonRes({ ok: false, error: 'Question text is required' }, 400);
    }

    // Check Exact Supabase Cache first, then Number-Aware Similar Cache
    const cacheKey = built.cachePrimary
      ? await computeCacheKey(mode, langCode, built.cachePrimary, built.cacheSecondary)
      : '';
    let resolvedCacheKey = cacheKey;
    let cachedRow = await readPromptCache(adminClient, cacheKey);
    let fuzzyMatch = false;

    if (!cachedRow && built.cachePrimary && (mode === 'shortcut' || mode === 'basic' || mode === 'concept_help')) {
      const sim = await findSimilarPromptCache(adminClient, mode, langCode, built.cachePrimary, 0.65);
      if (sim?.explanation) {
        cachedRow = sim;
        resolvedCacheKey = sim.cache_key || cacheKey;
        fuzzyMatch = true;
      }
    }

    if (cachedRow) {
      const totalUsedToday = usage.fresh + usage.cached;
      if (tier === 'free' && totalUsedToday >= limits.totalLimit) {
        return jsonRes(
          {
            ok: false,
            limit_reached: true,
            tier,
            fresh_limit: limits.freshLimit,
            fresh_used: usage.fresh,
            error: `Aaj ke Free AI doubts poore ho gaye (${limits.freshLimit} Fresh + Cached bonus). Maha Pack VIP (₹129 with MAHA20) ya Pass Pro (₹39) se Unlimited Cached AI unlock karein!`,
          },
          429
        );
      }

      await bumpPromptCacheHit(adminClient, resolvedCacheKey, cachedRow.hit_count);
      await recordDailyUsage(adminClient, userId, today, usage.fresh, usage.cached + 1, cachedRow.model_used, usage.useDb);

      return jsonRes({
        ok: true,
        configured: true,
        cached: true,
        fuzzy_cached: fuzzyMatch,
        cacheKey: resolvedCacheKey,
        provider: cachedRow.provider,
        model: cachedRow.model_used,
        mode,
        tier,
        fresh_used: usage.fresh,
        fresh_limit: limits.freshLimit,
        remaining_fresh: Math.max(0, limits.freshLimit - usage.fresh),
        explanation: cachedRow.explanation,
      });
    }

    // Cache miss -> enforce fresh quota
    if (usage.fresh >= limits.freshLimit) {
      return jsonRes(
        {
          ok: false,
          limit_reached: true,
          tier,
          fresh_limit: limits.freshLimit,
          fresh_used: usage.fresh,
          error:
            tier === 'free'
              ? `Free daily limit (${limits.freshLimit}/day) reached. Unlock Maha Pack VIP (₹129 with MAHA20) for 50/day AI + Unlimited Cached Bank!`
              : `Aaj ka ${limits.freshLimit} fresh AI doubts quota poora hua. Kal subah 12 AM IST par reset hoga!`,
        },
        429
      );
    }

    const saarthiQuery = String(body.query || body.question || '');
    const appContext = (body.appContext && typeof body.appContext === 'object'
      ? body.appContext
      : {}) as Record<string, unknown>;

    // 4. Streaming SSE Path (for real-time Saarthi chat & interactive streaming)
    if (body.stream === true) {
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          const sendEvent = (obj: Record<string, unknown>) => {
            try {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify(obj)}\n\n`));
            } catch {}
          };

          try {
            let emittedAny = false;
            const aiRes = await invokeTextStreamWaterfall(
              {
                preferPremium: limits.preferPremium,
                systemPrompt: built.systemPrompt,
                userPrompt: built.userPrompt,
                history: built.history,
                maxTokens: built.maxTokens,
                tools: built.tools,
                thinkingLevel: built.thinkingLevel,
              },
              (chunk) => {
                emittedAny = true;
                // Avoid prematurely leaking hidden action tag fragments by buffering tail if '[' seen?
                // Even simpler: send chunk cleanly and let final done event carry cleanText!
                sendEvent({ type: 'delta', text: chunk });
              }
            );

            if (!aiRes.configured) {
              sendEvent({
                type: 'done',
                ok: true,
                configured: false,
                setup_needed: 'GEMINI_API_KEY',
                suggestedRoutes: mode === 'saarthi_chat' ? inferSaarthiRoutes(saarthiQuery) : undefined,
                message: 'Live AI Mentor requires Free GEMINI_API_KEY in Supabase Edge Function Secrets.',
              });
              controller.close();
              return;
            }

            if (!aiRes.text || !aiRes.model || !aiRes.provider) {
              sendEvent({
                type: 'error',
                ok: false,
                error: aiRes.error || 'AI providers busy right now — please retry in a few seconds.',
              });
              controller.close();
              return;
            }

            if (!emittedAny) {
              sendEvent({ type: 'delta', text: aiRes.text });
            }

            const { cleanText, actions } =
              mode === 'saarthi_chat'
                ? extractSaarthiActions(aiRes.text, saarthiQuery, appContext)
                : { cleanText: aiRes.text, actions: [] };

            if (cacheKey) {
              await writePromptCache(adminClient, {
                cacheKey,
                mode,
                lang: langCode,
                topic: built.topic,
                questionPreview: built.cachePrimary,
                modelUsed: aiRes.model,
                provider: aiRes.provider,
                explanation: cleanText,
              });
            }

            await recordDailyUsage(adminClient, userId, today, usage.fresh + 1, usage.cached, aiRes.model, usage.useDb);

            sendEvent({
              type: 'done',
              ok: true,
              configured: true,
              cached: false,
              cacheKey: cacheKey || undefined,
              provider: aiRes.provider,
              model: aiRes.model,
              mode,
              tier,
              fresh_used: usage.fresh + 1,
              fresh_limit: limits.freshLimit,
              remaining_fresh: Math.max(0, limits.freshLimit - (usage.fresh + 1)),
              suggestedRoutes: mode === 'saarthi_chat' ? inferSaarthiRoutes(saarthiQuery) : undefined,
              suggestedActions: mode === 'saarthi_chat' ? actions : undefined,
              explanation: cleanText,
            });
          } catch (streamErr) {
            sendEvent({ type: 'error', ok: false, error: String((streamErr as Error)?.message || streamErr) });
          } finally {
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: {
          ...corsHeaders,
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache',
        },
      });
    }

    // 5. Standard JSON Waterfall Path
    const aiRes = await invokeTextWaterfall({
      preferPremium: limits.preferPremium,
      systemPrompt: built.systemPrompt,
      userPrompt: built.userPrompt,
      history: built.history,
      maxTokens: built.maxTokens,
      tools: built.tools,
      thinkingLevel: built.thinkingLevel,
    });

    if (!aiRes.configured) {
      return jsonRes({
        ok: true,
        configured: false,
        setup_needed: 'GEMINI_API_KEY',
        suggestedRoutes: mode === 'saarthi_chat' ? inferSaarthiRoutes(saarthiQuery) : undefined,
        message:
          'Live AI Mentor requires Free GEMINI_API_KEY (or GROQ_API_KEY / SARVAM_API_KEY) in Supabase Edge Function Secrets.',
      });
    }

    if (!aiRes.text || !aiRes.model || !aiRes.provider) {
      return jsonRes(
        { ok: false, error: aiRes.error || 'AI providers busy right now — please retry in a few seconds.' },
        502
      );
    }

    const { cleanText, actions } =
      mode === 'saarthi_chat'
        ? extractSaarthiActions(aiRes.text, saarthiQuery, appContext)
        : { cleanText: aiRes.text, actions: [] };

    if (cacheKey) {
      await writePromptCache(adminClient, {
        cacheKey,
        mode,
        lang: langCode,
        topic: built.topic,
        questionPreview: built.cachePrimary,
        modelUsed: aiRes.model,
        provider: aiRes.provider,
        explanation: cleanText,
      });
    }

    await recordDailyUsage(adminClient, userId, today, usage.fresh + 1, usage.cached, aiRes.model, usage.useDb);

    return jsonRes({
      ok: true,
      configured: true,
      cached: false,
      cacheKey: cacheKey || undefined,
      provider: aiRes.provider,
      model: aiRes.model,
      mode,
      tier,
      fresh_used: usage.fresh + 1,
      fresh_limit: limits.freshLimit,
      remaining_fresh: Math.max(0, limits.freshLimit - (usage.fresh + 1)),
      suggestedRoutes: mode === 'saarthi_chat' ? inferSaarthiRoutes(saarthiQuery) : undefined,
      suggestedActions: mode === 'saarthi_chat' ? actions : undefined,
      explanation: cleanText,
    });
  } catch (err) {
    return jsonRes({ ok: false, error: String((err as Error)?.message || err) }, 500);
  }
});
