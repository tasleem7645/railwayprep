/**
 * Lazy loader for CBT exam question banks.
 * Splits ~15.5 MB of shift JSONs into individual on-demand chunks so the
 * initial portal bundle loads in ~300 KB instead of 16 MB.
 */

const questionModules = import.meta.glob([
  './alp*.json',
  './je*.json',
  './rpf*.json',
  './groupd/*.json',
  // Group D Full Mocks (2026 Pattern) question files.
  './groupD*.json',
  // Group D 2024 pre-generated pooled chapter files (one lazy chunk each;
  // './groupd/*.json' alone does not match this subfolder).
  './groupd/chapters2024/*.json',
  './ntpcug/*.json',
  './ntpcgrad/*.json',
  './tech3/*.json',
  './tech1/*.json',
  './trades/*.json',
  // SSC GD 2026 shift files + pooled chapter files.
  './sscgd/*.json',
  './sscgd/chapters/*.json',
  './sscgd/chapters-2025/*.json',
  // SSC MTS 2025 shift files + pooled chapter files.
  './sscmts/*.json',
  './sscmts/chapters/*.json',
  // SSC CGL Tier-II paper files + pooled chapter files.
  './ssccgl/*.json',
  './ssccgl/chapters/*.json',
  // SSC CGL Tier-I 2026 shift files + pooled chapter files.
  './ssccglt1/*.json',
  './ssccglt1/chapters/*.json',
  // SSC CHSL Tier-I 2025 shift files + pooled chapter files.
  './sscchsl/*.json',
  './sscchsl/chapters/*.json',
  './sscchsl/chapters-2024/*.json',
  './sscchsl/chapters-2023/*.json',
  './sscchsl/chapters-tier2-2025/*.json',
  // SSC CHSL Tier-II paper files (in sscchsl/) + pooled chapter files.
  './sscchsl/chapters-tier2/*.json',
  // SSC Delhi Police Constable 2025 shift files + pooled chapter files.
  './sscdp/*.json',
  './sscdp/chapters/*.json',
  // SSC Selection Post Phase-13 paper files + level-wise chapter files.
  './sscsp/*.json',
  './sscsp/chapters/*.json',
  // SSC Stenographer Grade C&D 2025+2024 paper files + pooled chapter files.
  './sscsteno/*.json',
  './sscsteno/chapters/*.json',
  // SSC JE Civil Paper-I/Paper-II files + pooled chapter files.
  './sscjecivil/*.json',
  './sscjecivil/chapters/*.json',
  // SSC JE Electrical Paper-I/Paper-II files + pooled chapter files.
  './sscjeelectrical/*.json',
  './sscjeelectrical/chapters/*.json',
  // SSC JE Mechanical Paper-I/Paper-II files + pooled chapter files.
  './sscjemechanical/*.json',
  './sscjemechanical/chapters/*.json',
  './sscsi/*.json',
  './sscsi/chapters/*.json',
  './sscjht/*.json',
  './sscjht/chapters/*.json',
  './sscdphc/*.json',
  './sscdphc/chapters/*.json',
]);

const rawShiftCache = new Map();
const rawInFlight = new Map();
const testQuestionsCache = new Map();

async function loadRawShiftFile(file) {
  if (rawShiftCache.has(file)) {
    return rawShiftCache.get(file);
  }
  if (rawInFlight.has(file)) {
    return rawInFlight.get(file);
  }
  const loader = questionModules[file];
  if (!loader) {
    throw new Error(`Question bank file not found: ${file}`);
  }
  const promise = loader()
    .then((mod) => {
      const data = mod?.default || mod;
      rawShiftCache.set(file, data);
      rawInFlight.delete(file);
      return data;
    })
    .catch((err) => {
      rawInFlight.delete(file);
      throw err;
    });
  rawInFlight.set(file, promise);
  return promise;
}

function applySourceFilters(raw, spec, rootOverrideSection = null) {
  let derived = Array.isArray(raw) ? raw : (raw?.questions || []);
  if (spec.sectionFilter) {
    const wanted = Array.isArray(spec.sectionFilter) ? spec.sectionFilter : [spec.sectionFilter];
    derived = derived.filter((q) => wanted.includes(q.section));
  }
  if (spec.chapterFilter) {
    derived = derived.filter((q) => q.chapter === spec.chapterFilter);
  }
  if (spec.subSectionFilter) {
    derived = derived.filter((q) => q.subSection === spec.subSectionFilter);
  }
  if (Array.isArray(spec.slice)) {
    derived = derived.slice(spec.slice[0], spec.slice[1]);
  }
  const secOverride = spec.overrideSection || rootOverrideSection;
  if (secOverride) {
    derived = derived.map((q) => ({ ...q, section: secOverride }));
  }
  return derived;
}

// Live Static Overrides must apply on every question-load path (CBT,
// PYQ Explorer, Personal Mock, Chapter Mastery…), not only hydrateTest.
// Cached fetch (60s) + 800ms timeout so a slow network never blocks tests.
async function withQuestionOverrides(testId, questions) {
  if (!testId || !Array.isArray(questions) || !questions.length) return questions;
  try {
    const overridePromise = Promise.all([
      import('../lib/supabaseClient'),
      import('../utils/cmsBridge'),
    ]).then(async ([{ supabase }, { fetchQuestionOverrides, applyQuestionOverridesToList }]) => {
      const overrides = await fetchQuestionOverrides(supabase);
      return applyQuestionOverridesToList(testId, questions, overrides);
    });
    const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(questions), 800));
    return await Promise.race([overridePromise, timeoutPromise]);
  } catch {
    return questions;
  }
}

export async function loadTestQuestions(test) {
  if (!test) return [];
  if (Array.isArray(test.questions)) {
    return withQuestionOverrides(test.id, test.questions);
  }
  if (testQuestionsCache.has(test.id)) {
    return withQuestionOverrides(test.id, testQuestionsCache.get(test.id));
  }

  const source = test.questionSource;
  if (!source?.file && !Array.isArray(source?.files)) {
    throw new Error(`No questionSource configured for test: ${test.id}`);
  }

  let derived;
  if (Array.isArray(source.files)) {
    const chunks = await Promise.all(
      source.files.map(async (part) => {
        const raw = await loadRawShiftFile(part.file);
        return applySourceFilters(raw, part, source.overrideSection || null);
      })
    );
    derived = chunks.flat();
    if (Array.isArray(source.slice)) {
      derived = derived.slice(source.slice[0], source.slice[1]);
    }
  } else {
    const raw = await loadRawShiftFile(source.file);
    derived = applySourceFilters(raw, source, source.overrideSection || null);
  }

  if (source.dedupe) {
    const seen = new Set();
    derived = derived.filter((q) => {
      const stem = String(q.question?.en || '').trim().toLowerCase().replace(/\s+/g, ' ');
      // dedupeExact: only exact duplicates (same stem AND same options) are
      // dropped, so repeated stems with different data/options are kept.
      const key = source.dedupeExact
        ? stem + '||' + (Array.isArray(q.options?.en) ? q.options.en.join('|') : '')
        : stem;
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }
  if (source.reindex || Array.isArray(source.files)) {
    derived = derived.map((q, idx) => ({ ...q, id: idx + 1, shiftQuestionNo: idx + 1, originalId: q.id }));
  }

  testQuestionsCache.set(test.id, derived);
  return withQuestionOverrides(test.id, derived);
}

export async function hydrateTest(test) {
  if (!test) return null;
  let questions;
  if (Array.isArray(test.questions)) {
    questions = test.questions;
  } else if (test.liveMixConfig) {
    const [{ loadFullRailwayTests }, { assembleLiveMixedQuestions }] = await Promise.all([
      import('./featuredHomeTests'),
      import('../utils/liveMixedPaper'),
    ]);
    const catalogTests = await loadFullRailwayTests();
    questions = await assembleLiveMixedQuestions({
      liveMixConfig: test.liveMixConfig,
      catalogTests,
      loadTestQuestions,
    });
  } else {
    questions = await loadTestQuestions(test);
  }
  try {
    const overridePromise = Promise.all([
      import('../lib/supabaseClient'),
      import('../utils/cmsBridge'),
    ]).then(async ([{ supabase }, { fetchQuestionOverrides, applyQuestionOverridesToList }]) => {
      const overrides = await fetchQuestionOverrides(supabase);
      return applyQuestionOverridesToList(test.id, questions, overrides);
    });
    const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(questions), 800));
    questions = await Promise.race([overridePromise, timeoutPromise]);
  } catch {}
  return { ...test, questions };
}
