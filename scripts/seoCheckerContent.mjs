import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  extractGuideSlug,
  extractNcertNoteSlug,
  extractRrbZoneSlug,
  extractToolSubTab,
  isNcertNotesRoute,
  isRrbZoneRoute,
  isStudyGuideRoute,
  isToolRoute,
  isExamLandingRoute,
  isCutoffRoute,
  isPyqTopicRoute,
  extractPyqTopicSlug,
  isNotesCategoryRoute,
  extractNotesCategorySlug,
  isStudyPlanRoute,
  extractStudyPlanSlug,
  getHreflangAlternates,
  isHindiRoute,
  SEO_ROUTES,
  SITE_ORIGIN,
  LEGAL_PAGE_KEYS,
  routeKeyToLegalTab,
  TOOL_SUBROUTES,
  buildBreadcrumbListSchema,
  buildFaqPageSchema,
  LIVE_TEST_FAQS,
} from '../src/utils/seoConfig.js';
import {
  NCERT_SEO_CHAPTERS,
  RRB_ZONE_SEO_ENTRIES,
  getNcertSeoBySlug,
  getRrbZoneSeoBySlug,
  matchNoticesForZone,
} from '../src/data/seoExpansionData.js';
import {
  getLegalPolicySections,
  getPublicBusinessMeta,
} from '../src/data/legalPoliciesContent.js';
import {
  cleanMathMarkupToReadable,
  getAllStudyGuides,
  getStudyGuideBySlug,
} from '../src/data/studyGuidesData.js';
import { RAILWAY_SYLLABUS } from '../src/data/railwaySyllabusData.js';
import { getExamInfoPage, getPyqPaper, EXAM_INFO_EXAMS, EXAM_INFO_KINDS, examInfoRouteKey } from '../src/data/examInfoData.js';
import { getOfficialUpdate, LATEST_OFFICIAL_UPDATES } from '../src/data/officialUpdates.js';
import { getSscUpdate, LATEST_SSC_UPDATES } from '../src/data/sscUpdates.js';
import { getNtpcPost, NTPC_POSTS, MEDICAL_VISION_NOTES, ntpcPostTitle } from '../src/data/ntpcPostData.js';
import { MATHS_CHAPTER_CATALOG } from '../src/data/maths/mathsCatalog.js';
import { NCERT_CHAPTER_CATALOG } from '../src/data/ncert/ncertCatalog.js';
import {
  normalizeConfusionBreaker,
  pickLocalized,
} from '../src/utils/ncertDataHelper.js';
import { CHEATSHEETS_DATA } from '../src/data/cheatsheetsData.js';
import { RAILWAY_FLASHCARDS } from '../src/data/railwayFlashcardsData.js';
import {
  FORM_REJECTION_CHECKS,
  OFFICIAL_21_RRB_ZONES_LINKS,
  SYLLABUS_TRACKER_EXAMS,
} from '../src/data/trafficToolsData.js';
import {
  getCurrentAffairsEntries,
  formatEntryDate,
} from '../src/data/currentAffairsData.js';
import {
  PYQ_TOPICS,
  PYQ_ANALYSED_SHIFTS,
  getPyqTopicBySlug,
  getRelatedPyqTopics,
} from '../src/data/pyqTopicsData.js';
import { FREE_PDF_PACKS } from '../src/utils/freePdfBuilder.js';
import { SSC_EXAMS } from '../src/utils/sscExamRules.js';
import { MORE_EXAMS } from '../src/utils/moreExamRules.js';
import { NOTES_CATEGORIES, getNotesCategoryBySlug, notesCategoryFaqs } from '../src/data/notesCategoriesData.js';
import { getStudyPlanBySlug, studyPlanFaqs } from '../src/data/studyPlansData.js';
import { RAILWAY_AGE_BENCHMARKS, RAILWAY_PAY_LEVELS } from '../src/utils/ageAndSalaryCalculator.js';
import { PYQ_WEIGHTAGE_STATS } from '../src/data/pyqWeightageStatsData.js';
import {
  CUTOFF_CATEGORIES,
  getCutoffBenchmark,
  RRB_ZONES,
  SHIFT_DIFFICULTY_LEVELS,
} from '../src/utils/cutoffCalculator.js';
import { MONETIZATION_CONFIG } from '../src/config/monetizationConfig.js';


import { EXAM_LANDING_STATIC, HI_LABELS, EN_LABELS, CUTOFF_STATIC_PAGES } from './seoStaticData.mjs';

export function buildZoneStaticFaqs(zone, alpUr, groupDUr) {
  return [
    [`What is the official website of ${zone.name} (${zone.code})?`,
     `The official website of ${zone.name} is ${zone.officialUrl}, serving ${zone.railwayZone} (${zone.states}). Check it for the latest notification, admit card, result and document verification updates for this zone.`],
    [`Which railway exams are recruited through ${zone.name}?`,
     `Railway Recruitment Boards such as ${zone.name} recruit for exams including RRB NTPC, RRB ALP (Assistant Loco Pilot), RRB Group D Level-1 and RRB Technician. Always confirm the posts, eligibility and dates in the latest official notification on the zone website above.`],
    [`Where can I practise for ${zone.name} exams?`,
     'On RailwayPrep you can attempt bilingual (Hindi + English) NTPC, ALP and Group D mock tests, topic-wise previous-year questions and the free daily quiz linked on this page.'],
    [`What is the expected safe cutoff for ${zone.name} in RRB ALP and Group D?`,
     `${zone.name} falls in the ${zone.competition} competition tier. The expected UR safe-score benchmark on this page is about ${alpUr}/75 for ALP CBT-1 and about ${groupDUr}/100 for Group D Level-1. These are estimates for setting a preparation target, not official cutoffs; the official cutoff is published by ${zone.name} along with the result.`],
  ];
}

export function cleanReadableText(raw = '') {
  return cleanMathMarkupToReadable(String(raw || ''))
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .trim();
}

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---- Answer-key checker SEO content, per board/exam (no RRB template leakage) ----
const CHECKER_BOARD_BY_PREFIX = [
  ['tools/rrb-', 'rrb'],
  ['tools/ssc-', 'ssc'],
];
export function checkerBoardOf(routeKey = '') {
  for (const [prefix, board] of CHECKER_BOARD_BY_PREFIX) {
    if (routeKey.startsWith(prefix)) return board;
  }
  const more = Object.values(MORE_EXAMS).find((e) => e.route === `/${routeKey}`);
  return more ? more.board : 'other';
}
export function fmtMark(n) {
  return Number.isInteger(n) ? String(n) : String(+Number(n).toFixed(2));
}
export function sscStageList(exam) {
  if (exam.stages) return Object.values(exam.stages);
  return [{ stageLabel: exam.stageLabel || 'Computer Based Examination (CBE)', totalQuestions: exam.totalQuestions, meritMaxMarks: exam.meritMaxMarks, sections: exam.sections || [] }];
}
export function sscMarkingRows(exam) {
  return sscStageList(exam).map((stage) => {
    const parts = (stage.sections || []).map((s) =>
      `${s.name}: ${s.questions} questions, +${fmtMark(s.positive)} / ${s.negative ? `-${fmtMark(s.negative)}` : 'no negative marking'}${s.merit === false ? ' (qualifying only)' : ''}`);
    return [stage.stageLabel, `${stage.totalQuestions} questions`, parts.join('; ') || 'See the official SSC notice for the section pattern.'];
  });
}
const SSC_FIELD_LABELS = {
  state: 'State/UT of domicile', area: 'area (General / Border / Naxal-affected)', gender: 'gender',
  category: 'category', ncc: 'NCC certificate (if any)', ageGroup: 'age group',
  postGroup: 'post list / post group',
};
export function checkerSeoContent(route) {
  const routeKey = route.routeKey;
  const board = checkerBoardOf(routeKey);
  if (board === 'ssc') {
    const exam = Object.values(SSC_EXAMS).find((e) => e.route === route.path);
    if (!exam) return null;
    const fields = (exam.fields || ['category']).map((f) => SSC_FIELD_LABELS[f] || f).join(', ');
    const extraNotes = [];
    if (exam.id === 'ssc-gd') {
      extraNotes.push('NCC bonus marks are added to the normalised score: NCC "C" certificate 8 marks (5% of 160), "B" certificate 4.8 marks (3%) and "A" certificate 3.2 marks (2%). Select your NCC certificate in the checker so the bonus is included.');
      extraNotes.push('The SSC GD cutoff is decided State/UT-wise, separately for area (General / Border / Naxal-affected), gender and category. There is no All-India cutoff, except for SSF posts, which are filled on an All-India basis.');
    }
    if (exam.id === 'ssc-mts') {
      extraNotes.push('Only Session-II marks (General Awareness and English, out of 150) count for merit. Session-I (Numerical Ability and Reasoning, +3 with no negative marking) is qualifying only, and both sessions must be qualified separately.');
      extraNotes.push('The SSC MTS cutoff is decided State/UT-wise, category-wise and age-group-wise on Session-II marks. For Havaldar posts the cutoff is CCA-wise and category-wise. There is no All-India cutoff.');
    }
    const howto = [
      `Log in to your SSC account at ssc.gov.in during the answer-key / response-sheet window and open the ${exam.label} response sheet. SSC does not publish a public response-sheet link, so there is no link to paste here.`,
      'Save the response-sheet page from your browser (Chrome menu → Download / Save page) as an .HTML file, or copy the full page content.',
      `Upload the saved .HTML file in the checker above, or paste the copied response-sheet content. Select the exam and stage first, then your ${fields} — the response sheet itself does not contain these details.`,
      'View your raw score with the exact marking below, section-wise marks, qualifying status, live rank among students who have checked here, and the expected cutoff estimate for your slice.',
    ];
    const normalisation = 'SSC normalises multi-shift scores by the equipercentile method (in use since June 2025): your percentile within your own shift is mapped across shifts. The exact normalised score can only be calculated by SSC across all candidates, so any normalised figure shown here is a clearly labelled estimate based on students who have checked on RailwayPrep, never the official SSC score.';
    const objection = `Objections to the tentative answer key are accepted online only, through your SSC login at ssc.gov.in, during the notified challenge window, at a fee of ₹50 per question. Keep your question ID and supporting evidence ready before the window closes.`;
    return {
      board, examLabel: exam.label, howto,
      markingRows: sscMarkingRows(exam),
      cutoffBasis: exam.cutoffBasis, cutoffNote: exam.cutoffNote, extraNotes,
      normalisation, objection,
      faqs: [
        [`How do I check my ${exam.label} answer key score?`, `Log in at ssc.gov.in during the response-sheet window, save your ${exam.label} response-sheet page as an .HTML file (or copy its content), then upload or paste it in the checker above and select the exam, stage and your ${fields}. Your score, qualifying status and live rank are calculated instantly. There is no public response-sheet link for SSC exams.`],
        [`What is the marking scheme for ${exam.label}?`, sscMarkingRows(exam).map((r) => `${r[0]} — ${r[2]}.`).join(' ')],
        [`How is the ${exam.label} cutoff decided?`, `${exam.cutoffNote} Cutoff basis: ${exam.cutoffBasis}.`],
        [`Is the normalised score shown here official?`, normalisation],
        [`How do I raise an objection to the ${exam.label} answer key?`, objection],
      ],
    };
  }
  if (board !== 'rrb') {
    const exam = Object.values(MORE_EXAMS).find((e) => e.route === route.path);
    if (!exam) return null;
    const markingRows = exam.stages.map((stage) => [
      stage.label,
      `${stage.sections.reduce((a, s) => a + s.questions, 0)} questions`,
      stage.sections.map((s) => `${s.name}: ${s.questions} questions, +${fmtMark(s.marksPerQ)} / ${s.negativePerWrong ? `-${fmtMark(s.negativePerWrong)}` : 'no negative marking'}${s.merit === false ? ' (qualifying only)' : ''}`).join('; '),
    ]);
    const howto = exam.estimator
      ? [
          `${exam.label} does not publish an answer key before the result, so there is no response sheet to upload. This is an unofficial attempts-based estimator.`,
          'Select the exam and stage above, then enter your attempts and expected accuracy section by section.',
          'View your estimated score, sectional qualifying status and live rank among students who have estimated here. Treat the figure as an estimate only; the official score is published with the result.',
        ]
      : [
          `Download the official ${exam.label} provisional answer key / response sheet from the conducting body website and match it with your question booklet set or saved responses.`,
          'Select the exam and stage above, then enter your correct and wrong answer counts section by section from the official key.',
          'View your score with the exact marking below, qualifying status, live rank among students who have checked here, and the expected cutoff estimate for your category slice.',
        ];
    return {
      board, examLabel: exam.label, howto, markingRows,
      cutoffBasis: exam.stages.map((s) => `${s.label}: ${s.cutoffBasis}`).join('; '),
      cutoffNote: exam.cutoffNote, extraNotes: exam.stages.map((s) => s.note).filter(Boolean),
      normalisation: exam.estimator
        ? 'Official scores are normalised by the conducting body across shifts; the exact normalised score cannot be calculated from one candidate\u2019s attempts. Any figure shown here is a clearly labelled unofficial estimate.'
        : 'Where the conducting body normalises scores across shifts, the exact normalised score can only be calculated by that body across all candidates. Any normalised or cutoff figure shown here is a clearly labelled estimate based on students who have checked on RailwayPrep.',
      objection: exam.objection,
      faqs: [
        [`How do I check my ${exam.label} score?`, howto.join(' ')],
        [`What is the marking scheme for ${exam.label}?`, markingRows.map((r) => `${r[0]} — ${r[2]}.`).join(' ')],
        [`How is the ${exam.label} cutoff decided?`, exam.cutoffNote],
        [`How do I raise an objection for ${exam.label}?`, exam.objection],
      ],
    };
  }
  return null;
}
export const CHECKER_BOARD_LABELS = {
  rrb: 'Railway (RRB) Answer Key Checkers',
  ssc: 'SSC Answer Key Checkers',
  'up-police': 'UP Police Answer Key Checkers',
  ctet: 'CTET Answer Key Checkers',
  banking: 'Banking Score Estimators',
  upsc: 'UPSC Answer Key Checkers',
  state: 'State Exams Answer Key Checkers',
  other: 'More Answer Key Checkers',
};
const CHECKER_BOARD_ORDER = ['rrb', 'ssc', 'up-police', 'ctet', 'banking', 'upsc', 'state', 'other'];
export function relatedCheckerLinksHtml(route) {
  const board = checkerBoardOf(route.routeKey);
  const seen = new Set([route.path]);
  const dedupe = (list) => list.filter((t) => {
    if (seen.has(t.path)) return false;
    seen.add(t.path);
    return true;
  });
  const answerKeyTools = dedupe(TOOL_SUBROUTES.filter((t) => t.subTab === 'answer-key'));
  const otherTools = dedupe(TOOL_SUBROUTES.filter((t) => t.subTab !== 'answer-key'));
  const item = (t) => `<li><a href="${escapeHtml(t.path)}" style="color:#5eead4;">${escapeHtml(t.title.replace(' | RailwayPrep PRO', '').replace(' | RailwayPrep', ''))}</a> — ${escapeHtml(t.description)}</li>`;
  // Current board first, then every other board under its own label —
  // boards are never mixed into one unlabelled list.
  const orderedBoards = [board, ...CHECKER_BOARD_ORDER.filter((b) => b !== board)];
  const groups = orderedBoards
    .map((b) => ({ label: CHECKER_BOARD_LABELS[b] || CHECKER_BOARD_LABELS.other, tools: answerKeyTools.filter((t) => checkerBoardOf(t.routeKey) === b) }))
    .filter((g) => g.tools.length);
  if (otherTools.length) groups.push({ label: 'More Free Tools', tools: otherTools });
  return `
      <section style="margin-top:24px;">
        <h2>Related Answer Key Checkers &amp; Free Tools</h2>
        ${groups.map((g) => `<h3 style="margin-top:18px;">${escapeHtml(g.label)}</h3>
        <ul>
          ${g.tools.map(item).join('\n')}
        </ul>`).join('\n')}
      </section>`;
}

export function buildStructuredData(route, meta, extra = {}) {
  const fullUrl = route.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${route.path}`;
  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'EducationalOrganization',
      name: meta.brandName,
      alternateName: ['RailwayPrep', 'railwayprep.com', 'Railway Prep', 'RailwayPrep PRO'],
      url: SITE_ORIGIN,
      logo: `${SITE_ORIGIN}/logo.jpg`,
      email: meta.supportEmail,
      sameAs: [
        meta.telegramChannelUrl,
        meta.telegramGroupUrl,
        'https://www.youtube.com/@RailwayPrepOfficial',
        'https://www.facebook.com/1506011492597369',
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'RailwayPrep',
      alternateName: ['RailwayPrep PRO', 'railwayprep.com', 'Railway Prep'],
      url: SITE_ORIGIN,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${SITE_ORIGIN}/pyq-explorer?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: route.title,
      description: route.description,
      url: fullUrl,
      inLanguage: route.lang === 'hi' ? 'hi-IN' : 'en-IN',
    },
  ];

  if (route.routeKey === 'pricing' || route.routeKey === 'home') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'RailwayPrep PRO CBT Simulator & Pass Pro',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web, Android, iOS',
      url: SITE_ORIGIN,
      description:
        'Unlimited access to 8,300+ bilingual RRB ALP, NTPC, Group D, Technician, ITI Trade & SSC GD, MTS, CGL, CHSL, Delhi Police Constable & Selection Post CBT mock tests, 21,483+ solved PYQs, 26 NCERT interactive science labs, and solved PDF exports.',
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: '49',
        url: `${SITE_ORIGIN}/pricing`,
      },
    });
  }

  if (route.routeKey === 'home') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Are Shift-1 CBT mock tests and NCERT science notes free on RailwayPrep PRO?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Shift-1 of every RRB exam series (ALP, NTPC Grad/UG, Group D, Technician Grade III), the free SSC GD and SSC MTS shifts, and all NCERT Class 9 and 10 bilingual text notes remain completely free without login.',
          },
        },
        {
          '@type': 'Question',
          name: 'How are Shifts 2 and 3 and all 8,300+ RRB + SSC GD, MTS, CGL, CHSL, Delhi Police Constable & Selection Post mock tests unlocked?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: `Signing into a free student account immediately unlocks RRB Shifts 2 and 3. Full access to all 8,300+ RRB + SSC GD, MTS, CGL, CHSL, Delhi Police Constable & Selection Post mocks, 15 ITI trade papers, and offline PDF sheets is available via Pass Pro (Pay ₹49 / 18 Months, base ₹${meta.passProPrice}) or by inviting 4 verified friends for 90 days free.`,
          },
        },
        {
          '@type': 'Question',
          name: 'Are mock tests and 21,483+ PYQ solutions bilingual in Hindi and English?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Both the CBT exam simulator and the topic-wise PYQ Bank provide full Hindi and English toggle support with step-by-step explanations.',
          },
        },
      ],
    });
  }

  if (route.routeKey === 'live-tests') {
    schemas.push(buildFaqPageSchema(LIVE_TEST_FAQS));
    schemas.push(buildBreadcrumbListSchema([
      { name: 'Home', path: '/' },
      { name: 'Live Tests', path: '/live-tests' },
    ]));
  }

  if (route.routeKey === 'tools/rrb-ntpc-post-preference-generator') {
    schemas.push(buildFaqPageSchema([
      {
        q: 'What is the best RRB NTPC post preference order?',
        a: 'There is no single best order for everyone. It depends on your priorities: higher pay level, growth, work-life balance, selection chance from vacancies, desk or field work, and your medical standard. This free generator ranks Graduate (CEN 06/2026) and Undergraduate (CEN 07/2026) posts from the priorities you choose and explains every position.',
      },
      {
        q: 'Which NTPC Graduate post has the highest salary and which has the most vacancies?',
        a: 'Chief Commercial cum Ticket Supervisor is Pay Level 6 with initial pay of ₹35,400 and 127 vacancies. Goods Train Manager is Pay Level 5 with initial pay of ₹29,200 and 2,750 vacancies, the largest share of the 3,548 Graduate posts under CEN 06/2026.',
      },
      {
        q: 'Is Station Master included in the NTPC Graduate preference list?',
        a: 'No. In this cycle Station Master is a separate recruitment under CEN 08/2026 with its own CBT and CBAT aptitude test, so it is not part of the NTPC Graduate CEN 06/2026 post list.',
      },
      {
        q: 'Does medical standard affect NTPC post preference?',
        a: 'Yes. Goods Train Manager needs the A2 standard (6/9 vision without glasses) and Trains Clerk needs A3; Lasik or refractive surgery makes a candidate ineligible for A2/A3 posts. Always confirm medical and typing eligibility in the official CEN notification before locking preferences.',
      },
    ]));
    schemas.push(buildBreadcrumbListSchema([
      { name: 'Home', path: '/' },
      { name: 'Free Tools', path: '/tools' },
      { name: 'NTPC Post Preference Generator', path: '/tools/rrb-ntpc-post-preference-generator' },
    ]));
  }

  if (route.routeKey === 'pricing') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is the price and validity of RailwayPrep Pass Pro?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: `Pass Pro: Pay ₹49 / 18 Months (base ₹${meta.passProPrice} INR, ${meta.passProValidityDays} days) one-time, with your ₹40 Study Wallet + ₹10 auto gift applied and zero auto-recurring charges.`,
          },
        },
        {
          '@type': 'Question',
          name: 'How is digital access delivered after payment?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'All products are 100% digital. Pass Pro unlocks on your registered portal account immediately upon payment confirmation (within seconds to 15 minutes).',
          },
        },
        {
          '@type': 'Question',
          name: 'What is the refund timeline for failed or duplicate transactions?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Verified duplicate or unactivated failed debits receive a 100% refund within 5 to 7 business days.',
          },
        },
      ],
    });
  }

  const examInfoPage = getExamInfoPage(route.routeKey);
  if (examInfoPage) {
    const { exam, label } = examInfoPage;
    const update = getOfficialUpdate(route.routeKey);
    // FAQ schema mirrors the FAQs visible on the page exactly: the
    // official update's own FAQs where an update exists, otherwise the
    // generic pair rendered by ExamInfoPageView.
    schemas.push(buildFaqPageSchema(update?.faqs?.length ? update.faqs : [
      {
        q: `Where is the official ${exam.name} ${label.toLowerCase()} update published?`,
        a: `Official ${exam.name} ${label.toLowerCase()} updates are published on the Railway Recruitment Board websites. This page summarises the information from official notifications and links to the official RRB portals; always verify dates and eligibility there before applying.`,
      },
      {
        q: `Can I practise for ${exam.name} for free?`,
        a: `Yes. RailwayPrep offers free bilingual (Hindi + English) ${exam.name} practice through mock tests, previous-year questions and a daily quiz. A free mock test can be started without login.`,
      },
    ]));
    if (update) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: update.headline,
        description: route.description,
        inLanguage: route.lang === 'hi' ? 'hi-IN' : 'en-IN',
        datePublished: update.noticeDate,
        dateModified: update.updatedAt,
        author: { '@type': 'Organization', name: 'RailwayPrep PRO', url: SITE_ORIGIN },
        publisher: { '@type': 'Organization', name: 'RailwayPrep PRO', url: SITE_ORIGIN },
        mainEntityOfPage: fullUrl,
        citation: update.officialPdfUrl || update.officialUrl,
      });
      const webPage = schemas.find((x) => x['@type'] === 'WebPage');
      if (webPage) webPage.dateModified = update.updatedAt;
    }
    schemas.push(buildBreadcrumbListSchema([
      { name: 'Home', path: '/' },
      { name: exam.name, path: `/${exam.landingRoute}` },
      { name: label, path: route.path },
    ]));
  }

  if (route.routeKey === 'railway-updates' || route.routeKey === 'hi/railway-updates') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: route.title,
      itemListElement: LATEST_OFFICIAL_UPDATES.map((u, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: u.headline,
        url: `${SITE_ORIGIN}/${u.route}`,
      })),
    });
    const webPage = schemas.find((x) => x['@type'] === 'WebPage');
    if (webPage && route.lastmod) webPage.dateModified = route.lastmod;
  }

  if (route.routeKey === 'ssc-updates' || route.routeKey === 'hi/ssc-updates') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: route.title,
      itemListElement: LATEST_SSC_UPDATES.map((u, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: u.headline,
        url: `${SITE_ORIGIN}/${u.detail ? u.route : 'ssc-updates'}`,
      })),
    });
    const webPage = schemas.find((x) => x['@type'] === 'WebPage');
    if (webPage && route.lastmod) webPage.dateModified = route.lastmod;
  }

  const sscUpdate = getSscUpdate(route.routeKey);
  if (sscUpdate) {
    if (sscUpdate.faqs?.length) schemas.push(buildFaqPageSchema(sscUpdate.faqs));
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: sscUpdate.headline,
      description: route.description,
      inLanguage: route.lang === 'hi' ? 'hi-IN' : 'en-IN',
      datePublished: sscUpdate.noticeDate,
      dateModified: sscUpdate.updatedAt,
      author: { '@type': 'Organization', name: 'RailwayPrep PRO', url: SITE_ORIGIN },
      publisher: { '@type': 'Organization', name: 'RailwayPrep PRO', url: SITE_ORIGIN },
      mainEntityOfPage: fullUrl,
      citation: sscUpdate.officialPdfUrl || sscUpdate.officialUrl,
    });
    const webPage = schemas.find((x) => x['@type'] === 'WebPage');
    if (webPage) webPage.dateModified = sscUpdate.updatedAt;
    schemas.push(buildBreadcrumbListSchema([
      { name: 'Home', path: '/' },
      { name: 'SSC Updates', path: '/ssc-updates' },
      { name: sscUpdate.statusLabel, path: route.path },
    ]));
  }

  const pyqPaper = getPyqPaper(route.routeKey);
  if (pyqPaper) {
    schemas.push(buildFaqPageSchema([
      {
        q: `How many questions are in the ${pyqPaper.title}?`,
        a: `This paper has ${pyqPaper.totalQuestions} questions to be attempted in ${pyqPaper.durationMinutes} minutes (${pyqPaper.sectionSummary}).`,
      },
      {
        q: 'Can I attempt this previous-year paper as a timed test?',
        a: 'Yes. After reading the free preview with answers on this page, you can attempt the full paper as a timed bilingual mock test on RailwayPrep.',
      },
    ]));
    schemas.push(buildBreadcrumbListSchema([
      { name: 'Home', path: '/' },
      { name: 'PYQ Explorer', path: '/pyq-explorer' },
      { name: pyqPaper.title, path: route.path },
    ]));
  }

  const ntpcPost = getNtpcPost(route.routeKey);
  if (ntpcPost) {
    schemas.push(buildFaqPageSchema(ntpcPost.faqs));
    schemas.push(buildBreadcrumbListSchema([
      { name: 'Home', path: '/' },
      { name: 'RRB NTPC', path: '/rrb-ntpc' },
      { name: ntpcPost.name, path: route.path },
    ]));
  }

  if (isExamLandingRoute(route.routeKey)) {
    const landing = EXAM_LANDING_STATIC[route.routeKey];
    const L = landing.lang === 'hi' ? HI_LABELS : EN_LABELS;
    schemas.push(buildFaqPageSchema(landing.faqs));
    schemas.push(
      buildBreadcrumbListSchema([
        { name: L.home, path: landing.lang === 'hi' ? '/hi' : '/' },
        landing.board === 'ssc'
          ? { name: L.sscExams, path: '/mock-tests' }
          : { name: L.exams, path: '/syllabus' },
        { name: landing.crumb, path: route.path },
      ])
    );
  }

  if (isCutoffRoute(route.routeKey)) {
    const cp = CUTOFF_STATIC_PAGES[route.routeKey];
    if (cp) {
      schemas.push(buildFaqPageSchema(cp.faqs));
      schemas.push(
        buildBreadcrumbListSchema([
          { name: 'Home', path: '/' },
          { name: cp.crumb, path: cp.examHref },
          { name: 'Expected Cutoff', path: route.path },
        ])
      );
    }
  }

  if (isPyqTopicRoute(route.routeKey)) {
    const topic = getPyqTopicBySlug(extractPyqTopicSlug(route.routeKey));
    if (topic) {
      schemas.push(buildFaqPageSchema([
        {
          q: `How many ${topic.name} questions came in recent RRB papers?`,
          a: `In our analysis of ${PYQ_ANALYSED_SHIFTS} official RRB shift papers, ${topic.count.toLocaleString('en-IN')} questions were from ${topic.name} — an average of about ${topic.avgPerShift} questions per shift.`,
        },
        {
          q: `Which RRB exams ask ${topic.name} questions?`,
          a: `${topic.subject} is part of the CBT syllabus for RRB NTPC, ALP, Group D, Technician and RPF, so this topic is relevant across railway exams. Check your exam's pattern page for the exact subject weightage.`,
        },
        {
          q: 'Are the solutions available in Hindi and English?',
          a: 'Yes. Previous-year questions in the PYQ Explorer have Hindi and English toggle support with step-by-step solutions.',
        },
      ]));
      schemas.push(buildBreadcrumbListSchema([
        { name: 'Home', path: '/' },
        { name: 'PYQ Explorer', path: '/pyq-explorer' },
        { name: topic.name, path: topic.path },
      ]));
    }
  }

  if (route.routeKey === 'rrb') {
    schemas.push(
      buildBreadcrumbListSchema([
        { name: 'Home', path: '/' },
        { name: 'RRB Zones', path: '/rrb' },
      ])
    );
  }

  if (route.routeKey.startsWith('guides/')) {
    const g = getStudyGuideBySlug(extractGuideSlug(route.routeKey));
    if (g) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: g.title,
        description: g.description,
        mainEntityOfPage: fullUrl,
        author: { '@type': 'Organization', name: meta.brandName },
        publisher: {
          '@type': 'Organization',
          name: meta.brandName,
          logo: { '@type': 'ImageObject', url: `${SITE_ORIGIN}/logo.jpg` },
        },
      });
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Study Guides', item: `${SITE_ORIGIN}/guides` },
          { '@type': 'ListItem', position: 3, name: g.title, item: fullUrl },
        ],
      });
    }
  }

  if (isStudyPlanRoute(route.routeKey)) {
    const plan = getStudyPlanBySlug(extractStudyPlanSlug(route.routeKey));
    if (plan) {
      const hi = route.routeKey.startsWith('hi/');
      schemas.push(buildFaqPageSchema(studyPlanFaqs(plan, hi ? 'hi' : 'en')));
      schemas.push(buildBreadcrumbListSchema([
        { name: hi ? 'होम' : 'Home', path: hi ? '/hi' : '/' },
        { name: plan.nameEn, path: hi ? `/hi/${plan.examRoute}` : plan.examHref },
        { name: hi ? '30-दिन अध्ययन योजना' : '30-Day Study Plan', path: route.path },
      ]));
    }
  }

  if (isNotesCategoryRoute(route.routeKey)) {
    const cat = getNotesCategoryBySlug(extractNotesCategorySlug(route.routeKey));
    if (cat) {
      schemas.push(buildFaqPageSchema(notesCategoryFaqs(cat)));
      schemas.push(buildBreadcrumbListSchema([
        { name: 'Home', path: '/' },
        { name: 'Notes', path: '/notes' },
        { name: `${cat.name} Notes`, path: cat.path },
      ]));
    }
  }

  if (route.routeKey.startsWith('notes/') && !isNotesCategoryRoute(route.routeKey)) {
    const noteMeta = getNcertSeoBySlug(extractNcertNoteSlug(route.routeKey));
    const chapterData = noteMeta ? extra.ncertDataMap?.get(noteMeta.chapterId) : null;
    if (noteMeta) {
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'LearningResource',
        name: noteMeta.title,
        description: noteMeta.description,
        educationalLevel: noteMeta.classLabel,
        learningResourceType: 'Revision Notes & Practice PYQs',
        inLanguage: ['en', 'hi'],
        url: fullUrl,
        provider: { '@type': 'Organization', name: meta.brandName, url: SITE_ORIGIN },
      });
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'NCERT Science Notes', item: `${SITE_ORIGIN}/notes` },
          { '@type': 'ListItem', position: 3, name: `${noteMeta.classLabel}: ${noteMeta.titleEn}`, item: fullUrl },
        ],
      });
      const samplePyqs = (chapterData?.pyqBank || chapterData?.pyqs || []).slice(0, 3);
      if (samplePyqs.length > 0) {
        schemas.push({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: samplePyqs.map((q) => {
            const opts = pickLocalized(q.options, 'en');
            const correctOpt = Array.isArray(q.options?.en) ? q.options.en[q.correctIndex] : opts;
            const sol = cleanReadableText(pickLocalized(q.solution || q.explanation, 'en'));
            return {
              '@type': 'Question',
              name: cleanReadableText(pickLocalized(q.question, 'en')),
              acceptedAnswer: {
                '@type': 'Answer',
                text: `${correctOpt ? `Answer: ${cleanReadableText(correctOpt)}. ` : ''}${sol}`,
              },
            };
          }),
        });
      }
    }
  }

  if (route.routeKey.startsWith('rrb/')) {
    const zone = getRrbZoneSeoBySlug(extractRrbZoneSlug(route.routeKey));
    if (zone) {
      const alpBm = getCutoffBenchmark({ title: 'RRB ALP CBT-1', maxMarks: 75 }, zone.code);
      const groupDBm = getCutoffBenchmark({ title: 'RRB Group D Level-1', exam: 'Group D', maxMarks: 100 }, zone.code);
      schemas.push(
        buildBreadcrumbListSchema([
          { name: 'Home', path: '/' },
          { name: 'RRB Zones', path: '/rrb' },
          { name: `${zone.name} (${zone.code})`, path: route.path },
        ])
      );
      schemas.push(buildFaqPageSchema(buildZoneStaticFaqs(zone, alpBm.cutoffs.UR, groupDBm.cutoffs.UR)));
    }
  }

  if (route.routeKey === 'tools' || isToolRoute(route.routeKey)) {
    const subTab = extractToolSubTab(route.routeKey);
    const cleanTitle = route.title.replace(' | RailwayPrep PRO', '');
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Aspirant Tools', item: `${SITE_ORIGIN}/tools` },
        { '@type': 'ListItem', position: 3, name: cleanTitle, item: fullUrl },
      ],
    });
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: cleanTitle,
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Web, Android, iOS',
      url: fullUrl,
      description: route.description,
      inLanguage: ['en', 'hi'],
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
    });

    if (subTab === 'answer-key') {
      const checkerContent = checkerSeoContent(route);
      if (checkerContent) {
        schemas.push(buildFaqPageSchema(checkerContent.faqs));
      } else schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'How to check RRB Answer Key marks directly via Digialm URL?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Copy your official response sheet link from Chrome (rrb.digialm.com or cdn.digialm.com), paste it into RailwayPrep PRO Answer Key Checker, select Category, Horizontal Quota & RRB Zone, and click Calculate to view instant raw score, live shift rank, percentile and 21-zone expected cutoff.',
            },
          },
          {
            '@type': 'Question',
            name: 'What is the negative marking rule for RRB NTPC, ALP, Technician & Group D?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Each correct answer awards +1.00 mark, 1/3rd (-0.333) mark is deducted for each wrong answer, unattempted questions carry 0 penalty, and official dropped/bonus questions credit +1 mark.',
            },
          },
          {
            '@type': 'Question',
            name: 'Does RailwayPrep keep Roll Number and Candidate Name private?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. Candidate Name, Roll Number, and Test Centre remain strictly inside your browser memory/localStorage and are never uploaded. Only anonymous aggregate shift scores are used for Live Shift Rank calculation.',
            },
          },
          {
            '@type': 'Question',
            name: 'Can I also inspect wrong Question IDs to raise RRB Objections?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Yes. After parsing your Answer Key, scroll to the Question Audit & Objection ID Tracker, filter by Wrong Only or Bonus, and copy exact Question IDs with one click.',
            },
          },
        ],
      });
    }
  }

  return schemas
    .map((obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`)
    .join('\n    ');
}

