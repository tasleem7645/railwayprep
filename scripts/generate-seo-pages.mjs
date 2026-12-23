import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TEST_COUNT_LABEL } from '../src/constants.js';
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
  getInternalLinkGroups,
  isHindiRoute,
  SEO_ROUTES,
  SITE_ORIGIN,
  LEGAL_PAGE_KEYS,
  routeKeyToLegalTab,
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
import { getExamInfoPage, getPyqPaper, isExamInfoRoute, isPyqPaperRoute, EXAM_INFO_EXAMS, EXAM_INFO_KINDS, examInfoRouteKey } from '../src/data/examInfoData.js';
import {
  EXAM_CYCLE,
  LATEST_OFFICIAL_UPDATES,
  OFFICIAL_UPDATES_VERIFIED_ON,
  OFFICIAL_UPDATE_GROUPS,
  getOfficialUpdate,
  officialUpdatesLlmsLines,
} from '../src/data/officialUpdates.js';
import {
  ALP_CBAT_DV_CHECKLIST,
  ALP_CBAT_FAQS,
  ALP_CBAT_LAST_UPDATED,
  ALP_CBAT_SCORECARD,
  ALP_CBAT_ZONES,
} from '../src/data/alpCbatResultData.js';
import { getNtpcPost, isNtpcPostRoute, NTPC_POSTS, MEDICAL_VISION_NOTES, ntpcPostTitle } from '../src/data/ntpcPostData.js';
import {
  LATEST_SSC_UPDATES,
  SSC_UPDATES_VERIFIED_ON,
  getSscUpdate,
  sscUpdatesLlmsLines,
} from '../src/data/sscUpdates.js';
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

import { cleanReadableText, escapeHtml, buildZoneStaticFaqs, checkerSeoContent, relatedCheckerLinksHtml, buildStructuredData } from './seoCheckerContent.mjs';
import { ZONE_SEO_CUTOFF_TRACKS, EXAM_LANDING_STATIC, HI_LABELS, EN_LABELS, SUBJECT_HI_STATIC, CUTOFF_STATIC_PAGES } from './seoStaticData.mjs';
import { getToolSeoContent } from '../src/data/toolSeoContent.js';
import { getInfoPage, INFO_PAGES_LAST_VERIFIED } from '../src/data/infoPagesData.js';
import { withArchiveSections } from '../src/data/infoArchiveData.js';
import {
  getHubAeo,
  MOCK_TESTS_FAQS,
  statusPageQuickAnswer,
  statusGenericFaqs,
  HOME_FAQS,
  pricingFaqs,
  RRB_CHECKER_FAQS,
  pyqPaperFaqs,
} from '../src/data/aeoAnswerData.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

function renderHtmlTable(headers = [], rows = []) {
  if (!rows.length) return '';
  return `<div style="overflow-x:auto;margin:14px 0;"><table style="width:100%;border-collapse:collapse;border:1px solid #1e293b;font-size:13px;"><thead><tr style="background:#0f172a;color:#5eead4;">${headers
    .map((h) => `<th style="padding:8px 10px;border:1px solid #1e293b;text-align:left;">${escapeHtml(h)}</th>`)
    .join('')}</tr></thead><tbody>${rows
    .map(
      (r) =>
        `<tr>${r
          .map((c) => `<td style="padding:8px 10px;border:1px solid #1e293b;vertical-align:top;">${escapeHtml(String(c ?? ''))}</td>`)
          .join('')}</tr>`
    )
    .join('')}</tbody></table></div>`;
}

// Table with full-width group header rows (e.g. Railway (RRB) / SSC Exams
// groups in the mock-tests table) so boards are never one mixed list.
function renderGroupedHtmlTable(headers = [], groups = []) {
  const body = groups
    .map((g) => `<tr style="background:#1e293b;color:#5eead4;"><th colspan="${headers.length}" style="padding:8px 10px;border:1px solid #1e293b;text-align:left;">${escapeHtml(g.label)}</th></tr>`
      + g.rows.map((r) => `<tr>${r.map((c) => `<td style="padding:8px 10px;border:1px solid #1e293b;vertical-align:top;">${escapeHtml(String(c ?? ''))}</td>`).join('')}</tr>`).join(''))
    .join('');
  return `<div style="overflow-x:auto;margin:14px 0;"><table style="width:100%;border-collapse:collapse;border:1px solid #1e293b;font-size:13px;"><thead><tr style="background:#0f172a;color:#5eead4;">${headers
    .map((h) => `<th style="padding:8px 10px;border:1px solid #1e293b;text-align:left;">${escapeHtml(h)}</th>`)
    .join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function renderGuideSectionsHtml(sections = []) {
  return sections
    .map(
      (sec) => `<section style="margin-top:22px;">
        <h2>${escapeHtml(sec.heading)}</h2>
        ${(sec.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join('\n')}
        ${sec.bullets?.length ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('\n')}</ul>` : ''}
        ${sec.table ? renderHtmlTable(sec.table.headers, sec.table.rows) : ''}
        ${sec.callout ? `<p style="padding:10px 14px;background:#1e293b;border-left:4px solid #f59e0b;"><strong>Note:</strong> ${escapeHtml(sec.callout)}</p>` : ''}
      </section>`
    )
    .join('\n');
}

function buildStaticNavAndFooterHtml(meta, route = {}) {
  const hi = String(route.routeKey || '').startsWith('hi/') || route.routeKey === 'hi';
  let navLinks = [
    { href: '/', label: 'Home' },
    { href: '/mock-tests', label: 'Test Series' },
    { href: '/pyq-explorer', label: 'Railway PYQ Bank' },
    { href: '/notes', label: 'NCERT Science Notes' },
    { href: '/guides', label: 'Study Guides' },
    { href: '/daily-quiz', label: 'Daily Quiz' },
    { href: '/pricing', label: 'Pricing (Pay ₹49)' },
    { href: '/tools', label: 'Tools' },
    { href: '/books', label: 'Books' },
  ];
  // Railway and SSC are separate boards: separate labelled nav groups,
  // never one mixed exam list.
  let navGroups = [
    {
      label: 'Railway Exams',
      links: [
        { href: '/rrb', label: '21 RRB Zones' },
        { href: '/rrb-ntpc', label: 'RRB NTPC' },
        { href: '/rrb-alp', label: 'RRB ALP' },
        { href: '/rrb-group-d', label: 'RRB Group D' },
        { href: '/rrb-technician', label: 'RRB Technician' },
        { href: '/rrb-je', label: 'RRB JE' },
        { href: '/rrb-rpf', label: 'RPF SI & Constable' },
        { href: '/syllabus', label: 'Railway Syllabus' },
        { href: '/tools/rrb-answer-key-calculator', label: 'RRB Answer Key Checker' },
      ],
    },
    {
      label: 'SSC Exams',
      links: [
        { href: '/ssc-gd', label: 'SSC GD Constable' },
        { href: '/ssc-mts', label: 'SSC MTS & Havaldar' },
        { href: '/ssc-cgl-tier-1', label: 'SSC CGL Tier-I' },
        { href: '/ssc-cgl-tier-2', label: 'SSC CGL Tier-II' },
        { href: '/ssc-chsl', label: 'SSC CHSL (Tier-I + Tier-II)' },
        { href: '/ssc-delhi-police-constable', label: 'SSC Delhi Police Constable' },
        { href: '/ssc-selection-post', label: 'SSC Selection Post' },
        { href: '/ssc-stenographer', label: 'SSC Stenographer Grade C & D' },
        { href: '/ssc-je', label: 'SSC JE (Civil + Electrical + Mechanical Paper-I + Paper-II)' },
        { href: '/ssc-si-delhi-police-capf', label: 'SSC SI Delhi Police & CAPF (Paper-I + Paper-II)' },
        { href: '/ssc-jht', label: 'SSC JHT Hindi Translators (Paper-I + Descriptive Tool)' },
        { href: '/ssc-delhi-police-head-constable', label: 'SSC Delhi Police Head Constable (Ministerial + AWO/TPO)' },
        { href: '/ssc-delhi-police-driver', label: 'SSC Delhi Police Driver' },
        { href: '/tools/ssc-stenographer-skill-test', label: 'SSC Stenographer Dictation Skill Tool' },
        { href: '/tools/ssc-gd-answer-key-calculator', label: 'SSC GD Answer Key Checker' },
        { href: '/tools/ssc-mts-answer-key-calculator', label: 'SSC MTS Answer Key Checker' },
        { href: '/tools/ssc-cgl-answer-key-calculator', label: 'SSC CGL Answer Key Checker' },
        { href: '/tools/ssc-cgl-dest-typing-test', label: 'SSC CGL DEST Typing Practice' },
        { href: '/tools/ssc-chsl-answer-key-calculator', label: 'SSC CHSL Answer Key Checker' },
        { href: '/tools/ssc-delhi-police-constable-answer-key-calculator', label: 'SSC Delhi Police Constable Answer Key Checker' },
        { href: '/tools/ssc-selection-post-answer-key-calculator', label: 'SSC Selection Post Answer Key Checker' },
        { href: '/tools/ssc-stenographer-answer-key-calculator', label: 'SSC Stenographer Answer Key Checker' },
      ],
    },
  ];

  let footerLinks = [
    { href: '/about-us', label: 'About Us' },
    { href: '/pricing', label: 'Pricing' },
    { href: '/privacy-policy', label: 'Privacy Policy' },
    { href: '/terms-and-conditions', label: 'Terms & Conditions' },
    { href: '/refund-policy', label: 'Refund Policy' },
    { href: '/shipping-policy', label: 'Digital Delivery Policy' },
    { href: '/disclaimer', label: 'Disclaimer' },
    { href: '/contact-us', label: 'Contact Us' },
    { href: '/dmca-policy', label: 'DMCA & Copyright' },
    { href: '/contribute', label: 'Contribute & Earn Points' },
    { href: '/open-question-bank', label: 'Open Question Bank' },
    { href: '/current-affairs', label: 'Current Affairs' },
  ];

  if (hi) {
    // Hindi pages get Hindi nav/footer pointing at Hindi pages (Batch 2).
    navLinks = [
      { href: '/hi', label: 'होम' },
      { href: '/mock-tests', label: 'टेस्ट सीरीज़' },
      { href: '/pyq-explorer', label: 'रेलवे PYQ बैंक' },
      { href: '/notes', label: 'NCERT विज्ञान नोट्स' },
      { href: '/hi/daily-quiz', label: 'डेली क्विज़' },
      { href: '/hi/current-affairs', label: 'करंट अफेयर्स' },
      { href: '/hi/railway-updates', label: 'रेलवे अपडेट' },
      { href: '/hi/ssc-updates', label: 'SSC अपडेट' },
      { href: '/tools', label: 'टूल' },
      { href: '/', label: 'Read in English' },
    ];
    navGroups = [
      {
        label: 'रेलवे परीक्षा',
        links: [
          { href: '/rrb', label: '21 RRB ज़ोन' },
          { href: '/hi/rrb-ntpc', label: 'RRB NTPC' },
          { href: '/hi/rrb-alp', label: 'RRB ALP' },
          { href: '/hi/rrb-group-d', label: 'RRB Group D' },
          { href: '/hi/rrb-technician', label: 'RRB Technician' },
          { href: '/hi/rrb-je', label: 'RRB JE' },
          { href: '/hi/rrb-rpf', label: 'RPF SI व कांस्टेबल' },
          { href: '/hi/study-plan/rrb-ntpc', label: 'NTPC स्टडी प्लान' },
          { href: '/hi/study-plan/rrb-alp', label: 'ALP स्टडी प्लान' },
        ],
      },
      {
        label: 'SSC परीक्षा (अलग बोर्ड)',
        links: [
          { href: '/hi/ssc-gd', label: 'SSC GD कांस्टेबल' },
          { href: '/hi/ssc-mts', label: 'SSC MTS व हवलदार' },
          { href: '/hi/ssc-cgl-tier-1', label: 'SSC CGL Tier-I' },
          { href: '/hi/ssc-cgl-tier-2', label: 'SSC CGL Tier-II' },
          { href: '/hi/ssc-chsl', label: 'SSC CHSL' },
          { href: '/hi/ssc-delhi-police-constable', label: 'SSC Delhi Police कांस्टेबल' },
          { href: '/hi/ssc-selection-post', label: 'SSC Selection Post' },
          { href: '/hi/ssc-stenographer', label: 'SSC Stenographer' },
          { href: '/hi/ssc-je', label: 'SSC JE' },
          { href: '/hi/ssc-jht', label: 'SSC JHT' },
          { href: '/hi/ssc-mts-result', label: 'SSC MTS परिणाम' },
          { href: '/hi/ssc-delhi-police-constable-result', label: 'Delhi Police परिणाम' },
          { href: '/hi/ssc-jht-result', label: 'SSC JHT परिणाम' },
          { href: '/hi/ssc-stenographer-result', label: 'SSC Stenographer परिणाम' },
        ],
      },
    ];
    footerLinks = [
      { href: '/hi', label: 'हिंदी होम' },
      { href: '/hi/railway-updates', label: 'नवीनतम रेलवे अपडेट' },
      { href: '/hi/ssc-updates', label: 'नवीनतम SSC अपडेट' },
      { href: '/hi/daily-quiz', label: 'डेली क्विज़' },
      { href: '/hi/current-affairs', label: 'करंट अफेयर्स' },
      { href: '/hi/contribute', label: 'योगदान करें' },
      { href: '/hi/open-question-bank', label: 'खुला प्रश्न बैंक' },
      { href: '/about-us', label: 'हमारे बारे में' },
      { href: '/pricing', label: 'Pass Pro मूल्य' },
      { href: '/privacy-policy', label: 'गोपनीयता नीति' },
      { href: '/terms-and-conditions', label: 'नियम व शर्तें' },
      { href: '/dmca-policy', label: 'DMCA व कॉपीराइट' },
      { href: '/contact-us', label: 'संपर्क करें' },
      { href: '/', label: 'Read in English' },
    ];
  }

  // Static first-screen free-test CTA (SEO Batch 8): crawlers, AI
  // assistants and no-JS visitors see a real free-test link at the very
  // top instead of after ~40 nav links. Board stays separate: SSC pages
  // link to SSC free tests, Railway pages to the Railway catalog.
  const routeKeyLower = String(route.routeKey || '').toLowerCase();
  const isSscStaticRoute = /^(ssc-|hi\/ssc-|tools\/ssc-)/.test(routeKeyLower);
  const staticCta = isSscStaticRoute
    ? { href: '/mock-tests?exam=ssc-gd', label: hi ? 'मुफ़्त SSC मॉक टेस्ट शुरू करें' : 'Start a Free SSC Mock Test' }
    : { href: '/mock-tests', label: hi ? 'मुफ़्त मॉक टेस्ट शुरू करें' : 'Start a Free Mock Test' };

  return {
    header: `<header style="padding:16px 20px;border-bottom:1px solid #1e293b;background:#102A43;">
      <a href="/" style="color:#fff;font-weight:800;text-decoration:none;font-size:18px;">${escapeHtml(meta.brandName)}</a>
      <p style="margin:12px 0 2px;"><a href="${staticCta.href}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#C24E0A;color:#ffffff;font-weight:800;font-size:15px;text-decoration:none;">${escapeHtml(staticCta.label)} →</a>${isSscStaticRoute ? '' : `<span style="color:#C3CCD4;font-size:13px;margin-left:10px;">${hi ? 'Shift 1 मुफ़्त — लॉगिन ज़रूरी नहीं' : 'Shift 1 free — no login needed'}</span>`}</p>
      <nav aria-label="Main navigation" style="margin-top:10px;display:flex;flex-wrap:wrap;gap:12px;">
        ${navLinks.map((l) => `<a href="${l.href}" style="color:#5eead4;font-size:13px;text-decoration:none;">${escapeHtml(l.label)}</a>`).join('')}
      </nav>
      ${navGroups.map((g) => `<nav aria-label="${escapeHtml(g.label)}" style="margin-top:8px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;">
        <span style="color:#94a3b8;font-size:11px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;">${escapeHtml(g.label)}</span>
        ${g.links.map((l) => `<a href="${l.href}" style="color:#5eead4;font-size:13px;text-decoration:none;">${escapeHtml(l.label)}</a>`).join('')}
      </nav>`).join('')}
    </header>`,
    footer: `<footer style="padding:24px 20px;border-top:1px solid #1e293b;background:#102A43;color:#C3CCD4;font-size:12px;">
      <p>${escapeHtml(meta.brandName)} is an independent educational portal not affiliated with the Ministry of Railways, the Railway Recruitment Boards (RRBs), the Staff Selection Commission (SSC), RDSO, or TCS iON. Always verify notifications, dates and eligibility on the official RRB zone websites (Railway exams) or ssc.gov.in (SSC exams).</p>
      <p>Support: <a href="mailto:${escapeHtml(meta.supportEmail)}" style="color:#5eead4;">${escapeHtml(meta.supportEmail)}</a></p>
      <nav aria-label="Legal &amp; Support Links" style="margin-top:10px;display:flex;flex-wrap:wrap;gap:12px;">
        ${footerLinks.map((l) => `<a href="${l.href}" style="color:#cbd5e1;">${escapeHtml(l.label)}</a>`).join('')}
      </nav>
    </footer>`,
  };
}

function buildFreePageDetailsHtml(baseKey, hi) {
  if (baseKey === 'tools/railway-salary-calculator') {
    const payRows = [
      ['Level 1 (Group D / Level-1)', '₹18,000', '₹31,000 – ₹35,500', 'Track Maintainer, Pointsman, Assistant'],
      ['Level 2 (NTPC 12th UG)', '₹19,900', '₹34,000 – ₹39,500', 'Junior Clerk, Trains Clerk, Accounts Clerk'],
      ['Level 2 (ALP / Technician Gr-III)', '₹19,900', '₹42,000 – ₹58,000', 'Assistant Loco Pilot (+ Kilometre Mileage Allowance)'],
      ['Level 3 (NTPC Commercial Clerk)', '₹21,700', '₹37,000 – ₹43,000', 'Commercial cum Ticket Clerk'],
      ['Level 5 (NTPC Graduate)', '₹29,200', '₹49,000 – ₹56,000', 'Goods Train Manager, Senior Clerk, Station Master Track'],
      ['Level 6 (NTPC / RRB JE / SM)', '₹35,400', '₹58,000 – ₹68,000', 'Station Master, Junior Engineer (JE), Commercial Supervisor'],
    ];
    return `
      <section style="margin-top:20px;">
        <h2>${hi ? '7वाँ वेतन आयोग (7th CPC) रेलवे पे लेवल और अनुमानित सैलरी' : '7th CPC Railway Pay Levels & In-Hand Salary Overview'}</h2>
        <p>${hi ? 'भारतीय रेलवे में मासिक सैलरी मूल वेतन (Basic Pay), महंगाई भत्ता (DA), मकान किराया भत्ता (HRA — X/Y/Z शहर के अनुसार 27%/18%/9%), और परिवहन भत्ता (TA) को मिलाकर बनती है। रनिंग स्टाफ (ALP और ट्रेन मैनेजर) को अतिरिक्त रनिंग/किलोमीटर भत्ता भी मिलता है। NPS (मूल वेतन + DA का 10%) और आयकर कटौती के बाद इन-हैंड वेतन मिलता है।' : 'Indian Railway monthly salary combines Basic Pay, Dearness Allowance (DA), House Rent Allowance (HRA based on X/Y/Z city tier), and Transport Allowance (TA), plus Running/Kilometre Allowance for ALP & Train Managers.'}</p>
        ${renderHtmlTable(
          [hi ? 'पे लेवल व पद' : 'Pay Level & Post', hi ? 'मूल वेतन' : 'Basic Pay', hi ? 'अनुमानित ग्रॉस सैलरी' : 'Est. Gross Pay', hi ? 'प्रमुख पद' : 'Key Posts'],
          payRows
        )}
        <p>${hi ? 'ध्यान दें: वास्तविक सैलरी केंद्र सरकार द्वारा घोषित नवीनतम DA दर और आपकी पोस्टिंग के शहर (X, Y, या Z श्रेणी) पर निर्भर करती है।' : 'Note: Actual net pay depends on current Central Government DA revision and posting city tier.'}</p>
      </section>`;
  }

  if (baseKey === 'tools/railway-marks-normalisation-calculator') {
    return `
      <section style="margin-top:20px;">
        <h2>${hi ? 'RRB CBT नेगेटिव मार्किंग और रॉ स्कोर फॉर्मूला' : 'RRB CBT Negative Marking & Raw Score Formula'}</h2>
        <p>${hi ? 'RRB NTPC, ALP, Technician, JE और Group D जैसी सभी CBT परीक्षाओं में प्रत्येक सही उत्तर के लिए +1 अंक मिलता है और प्रत्येक गलत उत्तर पर 1/3 (-0.333) अंक काटा जाता है। छोड़े गए प्रश्नों का कोई अंक नहीं कटता।' : 'All major RRB CBT exams award +1 mark per correct answer and deduct 1/3 (-0.333) per wrong attempt.'}</p>
        <ul>
          <li><strong>${hi ? 'रॉ स्कोर सूत्र' : 'Raw Score Formula'}:</strong> ${hi ? 'सही प्रश्न − (गलत प्रश्न ÷ 3)। यदि कोई प्रश्न रेलवे बोर्ड द्वारा रद्द (Drop) किया जाता है, तो कुल वैध प्रश्नों के आधार पर प्रो-राटा (Pro-rata) स्केलिंग लागू होती है।' : 'Correct − (Wrong ÷ 3), with pro-rata scaling for dropped questions.'}</li>
          <li><strong>${hi ? 'नॉर्मलाइज़ेशन (Normalisation)' : 'Multi-Shift Normalization'}:</strong> ${hi ? 'अलग-अलग शिफ्ट के कठिनाई स्तर को बराबर करने के लिए आधिकारिक मीन और टॉप 0.1% औसत पर आधारित मल्टी-शिफ्ट नॉर्मलाइज़ेशन फॉर्मूला उपयोग किया जाता है। कठिन शिफ्ट वाले अभ्यर्थियों के अंक सामान्यतः बढ़ते हैं।' : 'Balances difficulty variations across multiple CBT shifts using shift mean and top-0.1% benchmark.'}</li>
          <li><strong>${hi ? 'न्यूनतम पास प्रतिशत' : 'Qualifying Marks'}:</strong> ${hi ? 'सामान्यतः UR/EWS के लिए 40%, OBC/SC के लिए 30% और ST के लिए 25% न्यूनतम अर्हक अंक आवश्यक होते हैं (अंतिम मेरिट कटऑफ श्रेणी व ज़ोन के अनुसार अधिक रहती है)।' : 'Standard minimum qualifying benchmarks before zone merit comparison.'}</li>
        </ul>
        ${renderHtmlTable(
          [hi ? 'परीक्षा' : 'Exam', hi ? 'कुल प्रश्न / समय' : 'Questions / Duration', hi ? 'अंकन नियम' : 'Marking Rule'],
          [
            ['RRB NTPC CBT-1', '100 प्रश्न • 90 मिनट', '+1 सही, -1/3 गलत'],
            ['RRB ALP CBT-1', '75 प्रश्न • 60 मिनट', '+1 सही, -1/3 गलत'],
            ['RRB Group D Level-1', '100 प्रश्न • 90 मिनट', '+1 सही, -1/3 गलत'],
            ['RRB Technician / JE', '100 प्रश्न • 90 मिनट', '+1 सही, -1/3 गलत'],
          ]
        )}
      </section>`;
  }

  if (baseKey === 'tools/railway-eligibility-checker') {
    const eligRows = RAILWAY_SYLLABUS.slice(0, 6).map((ex) => [
      ex.shortName || ex.name,
      ex.ageLimit || 'CEN Age Rules (OBC +3, SC/ST +5 Yrs)',
      ex.qualification || ex.eligibilitySummary || '10th / ITI / 12th / Graduate / Engineering',
      ex.medicalStandard || 'A1 / A2 / B1 / B2 / C1',
    ]);
    return `
      <section style="margin-top:20px;">
        <h2>${hi ? 'RRB परीक्षा अनुसार आयु सीमा, शैक्षणिक योग्यता और मेडिकल मानक' : 'Post-Wise Age Limit, Education & Medical Standards'}</h2>
        <p>${hi ? 'रेलवे भर्ती बोर्ड (RRB) में आवेदन करने से पहले अपनी जन्म तिथि (सामान्यतः 1 जुलाई या 1 जनवरी की कट-ऑफ तिथि के अनुसार), श्रेणी छूट (OBC 3 वर्ष, SC/ST 5 वर्ष) और आँखों के मेडिकल मानक (A1 बिना चश्मे के 6/6, B1/B2/C1 मानक) ज़रूर जाँचें।' : 'Verify age cutoffs, category relaxations, education degrees/ITI trades, and railway visual acuity standards before applying.'}</p>
        ${renderHtmlTable(
          [hi ? 'भर्ती परीक्षा' : 'Exam', hi ? 'आयु सीमा' : 'Age Limit', hi ? 'न्यूनतम योग्यता' : 'Qualification', hi ? 'मेडिकल' : 'Medical'],
          eligRows
        )}
      </section>`;
  }

  if (baseKey === 'tools/railway-typing-test') {
    return `
      <section style="margin-top:20px;">
        <h2>${hi ? 'RRB NTPC टाइपिंग स्किल टेस्ट (TST) के आधिकारिक नियम' : 'Official RRB NTPC Typing Skill Test (TST) Rules'}</h2>
        <p>${hi ? 'जूनियर क्लर्क कम टाइपिस्ट, अकाउंट्स क्लर्क कम टाइपिस्ट और सीनियर क्लर्क जैसे पदों के लिए टाइपिंग टेस्ट केवल क्वालिफाइंग प्रकृति का होता है। बैकस्पेस, एडिटिंग टूल्स और स्पेल-चेक परीक्षा स्क्रीन में बंद रहते हैं। नीचे आधिकारिक गति और सटीकता मानक दिए गए हैं:' : 'RRB NTPC Typing Skill Test is qualifying in nature with editing keys disabled.'}</p>
        <ul>
          <li><strong>${hi ? 'न्यूनतम गति' : 'Speed'}:</strong> ${hi ? 'अंग्रेजी में कम से कम 30 शब्द प्रति मिनट (30 WPM / 1500 की-स्ट्रोक) या हिंदी में 25 शब्द प्रति मिनट (25 WPM / 1250 की-स्ट्रोक) 10 मिनट में पूरी करनी होती है।' : '30 WPM English or 25 WPM Hindi within 10 minutes.'}</li>
          <li><strong>${hi ? 'त्रुटि छूट (Mistake Rule)' : 'Mistake Allowance'}:</strong> ${hi ? 'कुल टाइप किए गए शब्दों की 5% तक त्रुटियाँ माफ़ होती हैं। 5% से अधिक गलतियों पर नेट स्पीड सूत्र से पेनल्टी लगती है।' : 'Up to 5% mistakes are ignored; excess errors reduce net WPM.'}</li>
          <li><strong>${hi ? 'हिंदी फ़ॉन्ट व कीबोर्ड' : 'Hindi Font'}:</strong> ${hi ? 'आधिकारिक RRB परीक्षा में Kruti Dev या Mangal Inscript लेआउट का विकल्प दिया जाता है, और 1 मिनट का डेमो वॉर्म-अप मिलता है।' : 'Kruti Dev or Mangal keyboard layout options in official RRB exams.'}</li>
          <li><strong>${hi ? 'पूर्ण बनाम आधी त्रुटि' : 'Full vs Half Mistake'}:</strong> ${hi ? 'शब्द छोड़ना, गलत शब्द या अतिरिक्त शब्द जोड़ना पूर्ण त्रुटि (1 Error) माना जाता है; स्पेसिंग या कैपिटलाइज़ेशन त्रुटि आधी त्रुटि (0.5 Error) मानी जाती है।' : 'Omissions/substitutions count as full errors; spacing/case mismatches count as half errors.'}</li>
        </ul>
      </section>`;
  }

  if (baseKey === 'tools/rrb-zone-finder') {
    return `
      <section style="margin-top:20px;">
        <h2>${hi ? 'सभी 21 क्षेत्रीय रेलवे भर्ती बोर्ड (RRB Zones) सूची' : 'All 21 Regional Railway Recruitment Boards Directory'}</h2>
        <p>${hi ? 'अभ्यर्थी किसी भी RRB ज़ोन से आवेदन कर सकते हैं, लेकिन प्रत्येक CEN भर्ती में एक उम्मीदवार केवल एक ही ज़ोन में आवेदन कर सकता है। ज़ोन चुनते समय कुल रिक्तियाँ, ऐतिहासिक कटऑफ और स्थानीय भाषा/पोस्टिंग प्राथमिकता ध्यान में रखनी चाहिए। नीचे सभी 21 ज़ोन, उनके कोड और प्रतिस्पर्धा स्तर दिए गए हैं:' : 'Compare regional RRB codes, cities, and historical competition tiers before choosing your application zone.'}</p>
        ${renderHtmlTable(
          [hi ? 'ज़ोन कोड' : 'Code', hi ? 'RRB ज़ोन' : 'Zone Name', hi ? 'प्रतिस्पर्धा स्तर' : 'Competition Tier', hi ? 'अनुमानित मानक' : 'Reference Range'],
          RRB_ZONES.filter((z) => z.code !== 'ALL').map((z) => [z.code, z.name, z.competition, `${z.expectedCutoff}+ अंक`])
        )}
      </section>`;
  }

  if (baseKey === 'tools/free-railway-tools') {
    return `
      <section style="margin-top:20px;">
        <h2>${hi ? 'छात्रों के लिए सभी मुफ़्त रेलवे परीक्षा टूल्स' : 'Complete Free Railway Exam Utilities'}</h2>
        <p>${hi ? 'RailwayPrep PRO पर बिना किसी लॉगिन या शुल्क के आप परीक्षा तैयारी से जुड़े सभी ज़रूरी कैलकुलेटर, ज़ोन खोजक और टाइपिंग टेस्ट उपयोग कर सकते हैं। प्रत्येक टूल आधिकारिक RRB CEN नियमों के अनुरूप तैयार किया गया है ताकि छात्र अपनी पात्रता, संभावित सैलरी और शिफ्ट रैंक की सही गणना कर सकें।' : 'Use free, no-login calculators calibrated for Railway Recruitment Board CEN exams.'}</p>
        <ul>
          <li><a href="/hi/tools/railway-eligibility-checker" style="color:#1D6FB8;">रेलवे आयु और पात्रता चेकर (Age &amp; Qualification)</a> — पद और श्रेणी के अनुसार अपनी पात्रता जाँचें</li>
          <li><a href="/hi/tools/railway-salary-calculator" style="color:#1D6FB8;">7th CPC रेलवे सैलरी कैलकुलेटर (Pay Level 1–6)</a> — बेसिक पे, DA, HRA और नेट इन-हैंड वेतन निकालें</li>
          <li><a href="/hi/tools/railway-marks-normalisation-calculator" style="color:#1D6FB8;">नेगेटिव मार्किंग (-1/3) व नॉर्मलाइज़ेशन कैलकुलेटर</a> — सही व गलत प्रश्नों से शुद्ध रॉ स्कोर निकालें</li>
          <li><a href="/hi/tools/rrb-zone-finder" style="color:#1D6FB8;">सभी 21 RRB ज़ोन खोज व आधिकारिक पोर्टल डायरेक्टरी</a> — राज्य के अनुसार नज़दीकी भर्ती बोर्ड चुनें</li>
          <li><a href="/hi/tools/railway-typing-test" style="color:#1D6FB8;">60 सेकंड व 10 मिनट रेलवे टाइपिंग स्पीड टेस्ट</a> — NTPC स्किल टेस्ट के लिए WPM व सटीकता जाँचें</li>
          <li><a href="/tools/rrb-answer-key-calculator" style="color:#1D6FB8;">Digialm आधिकारिक आंसर की URL स्कोर व रैंक चेकर</a> — अपनी आधिकारिक रिस्पॉन्स शीट का विश्लेषण करें</li>
        </ul>
        <h3>${hi ? 'SSC टूल (अलग बोर्ड)' : 'SSC Tools (Separate Board)'}</h3>
        <ul>
          <li><a href="/tools/ssc-gd-answer-key-calculator" style="color:#1D6FB8;">${hi ? 'SSC GD आंसर की स्कोर चेकर (+2 / -0.25)' : 'SSC GD Answer Key Checker (+2 / -0.25)'}</a></li>
          <li><a href="/tools/ssc-mts-answer-key-calculator" style="color:#1D6FB8;">${hi ? 'SSC MTS आंसर की स्कोर चेकर (Session-II +3 / -1)' : 'SSC MTS Answer Key Checker (Session-II +3 / -1)'}</a></li>
          <li><a href="/ssc-gd" style="color:#1D6FB8;">${hi ? 'SSC GD कांस्टेबल मॉक टेस्ट' : 'SSC GD Constable Mock Tests'}</a> · <a href="/ssc-mts" style="color:#1D6FB8;">${hi ? 'SSC MTS मॉक टेस्ट' : 'SSC MTS Mock Tests'}</a> · <a href="/ssc-cgl-tier-1" style="color:#1D6FB8;">${hi ? 'SSC CGL Tier-I मॉक टेस्ट' : 'SSC CGL Tier-I Mock Tests'}</a> · <a href="/ssc-cgl-tier-2" style="color:#1D6FB8;">${hi ? 'SSC CGL Tier-II मॉक टेस्ट' : 'SSC CGL Tier-II Mock Tests'}</a> · <a href="/ssc-chsl" style="color:#1D6FB8;">${hi ? 'SSC CHSL (Tier-I + Tier-II) मॉक टेस्ट' : 'SSC CHSL (Tier-I + Tier-II) Mock Tests'}</a> · <a href="/ssc-delhi-police-constable" style="color:#1D6FB8;">${hi ? 'SSC Delhi Police Constable मॉक टेस्ट' : 'SSC Delhi Police Constable Mock Tests'}</a> · <a href="/ssc-selection-post" style="color:#1D6FB8;">${hi ? 'SSC Selection Post मॉक टेस्ट' : 'SSC Selection Post Mock Tests'}</a> · <a href="/ssc-stenographer" style="color:#1D6FB8;">${hi ? 'SSC Stenographer मॉक टेस्ट' : 'SSC Stenographer Mock Tests'}</a> · <a href="/ssc-je" style="color:#1D6FB8;">${hi ? 'SSC JE Civil, Electrical व Mechanical मॉक टेस्ट' : 'SSC JE Civil, Electrical & Mechanical Mock Tests'}</a> · <a href="/ssc-si-delhi-police-capf" style="color:#1D6FB8;">${hi ? 'SSC SI Delhi Police व CAPF मॉक टेस्ट' : 'SSC SI Delhi Police & CAPF Mock Tests'}</a> · <a href="/ssc-jht" style="color:#1D6FB8;">${hi ? 'SSC JHT मॉक टेस्ट' : 'SSC JHT Mock Tests'}</a> · <a href="/ssc-delhi-police-head-constable" style="color:#1D6FB8;">${hi ? 'SSC Delhi Police Head Constable मॉक टेस्ट' : 'SSC Delhi Police Head Constable Mock Tests'}</a> · <a href="/ssc-delhi-police-driver" style="color:#1D6FB8;">${hi ? 'SSC Delhi Police Driver मॉक टेस्ट' : 'SSC Delhi Police Driver Mock Tests'}</a> · <a href="/tools/ssc-cgl-dest-typing-test" style="color:#1D6FB8;">${hi ? 'SSC CGL DEST टाइपिंग अभ्यास' : 'SSC CGL DEST Typing Practice'}</a></li>
        </ul>
      </section>`;
  }

  if (baseKey === 'contribute') {
    return `
      <section style="margin-top:20px;">
        <h2>${hi ? 'प्रश्न सुधार व योगदान दिशानिर्देश (Editorial Verification)' : 'Error Reporting & Editorial Verification Guidelines'}</h2>
        <p>${hi ? 'RailwayPrep PRO पर सभी मॉक टेस्ट प्रश्न और NCERT विज्ञान नोट्स आधिकारिक RRB उत्तर कुंजी और NCERT पाठ्यपुस्तकों से मिलाए जाते हैं। यदि आपको किसी प्रश्न में टाइपो, विकल्प त्रुटि या हिंदी-अंग्रेजी अनुवाद सुधार दिखे, तो आप क्वेश्चन रिपोर्ट या योगदान फॉर्म भेज सकते हैं। इससे अन्य लाखों अभ्यर्थियों को सटीक अध्ययन सामग्री मिलती है।' : `Every correction submitted by students on RailwayPrep PRO goes through structured editorial verification against official RRB Digialm candidate response sheets and NCERT Class 9–10 textbooks before updating the live question bank. Accurate student feedback helps keep all ${TEST_COUNT_LABEL} RRB + SSC GD, MTS, CGL, CHSL, Delhi Police Constable, Selection Post, Stenographer, JE Civil, Electrical & Mechanical, SI Delhi Police & CAPF, JHT, Delhi Police Head Constable & Driver CBT mock tests and 21,483+ PYQs error-free.`}</p>
        <ul>
          <li><strong>${hi ? 'समीक्षा के लिए क्या भेजें' : 'What to include in a submission'}:</strong> ${hi ? 'सटीक परीक्षा नाम/शिफ्ट, प्रश्न संख्या या UID, सही उत्तर का आधिकारिक संदर्भ (NCERT अध्याय/पृष्ठ संख्या या RRB आधिकारिक प्रश्न ID), और संक्षिप्त स्पष्टीकरण।' : 'Exact exam and shift title, Question ID or number, official reference citation (official RRB objection ID or NCERT chapter/section), and a clear explanation of the correction.'}</li>
          <li><strong>${hi ? 'सत्यापन प्रक्रिया व पॉइंट्स पुरस्कार' : 'Verification workflow & contributor rewards'}:</strong> ${hi ? 'हमारी एडिटोरियल टीम प्राप्त सुधारों की आधिकारिक स्रोतों से पुष्टि करती है। स्वीकृत सुधार पर छात्र को योगदान पॉइंट्स मिलते हैं (100 पॉइंट्स एकत्र होने पर 7 दिन का Pass Pro अनलॉक होता है)। स्पैम या बिना संदर्भ वाले सबमिशन अस्वीकृत कर दिए जाते हैं।' : 'Our editorial review desk checks submitted proofs against published CEN notices and textbooks. Verified fixes award contributor points (100 points unlock 7 days of Pass Pro access); unverified or duplicate submissions are filtered out.'}</li>
        </ul>
        ${renderHtmlTable(
          [hi ? 'योगदान प्रकार' : 'Submission Type', hi ? 'सत्यापन मानक' : 'Review Standard', hi ? 'अनुमानित समय' : 'Turnaround'],
          [
            [hi ? 'उत्तर कुंजी / विकल्प सुधार' : 'Answer Key / Option Correction', hi ? 'आधिकारिक RRB या NCERT प्रमाण आवश्यक' : 'Verified against RRB key or NCERT chapter', '24–48 hrs'],
            [hi ? 'नया शिफ्ट प्रश्न / व्याख्या' : 'Memory Shift Question / Solution', hi ? 'संपादकीय टीम द्वारा भाषा व तथ्य जाँच' : 'Reviewed by bilingual content editors', '48–72 hrs'],
          ]
        )}
        <p>${hi ? 'किसी भी त्वरित कॉपीराइट या त्रुटि सूचना के लिए आप सीधे support@railwayprep.com पर भी ईमेल कर सकते हैं।' : 'For urgent factual corrections or source citations, you may also write directly to support@railwayprep.com with the exact URL and Question ID.'}</p>
      </section>`;
  }

  if (baseKey === 'open-question-bank') {
    return `
      <section style="margin-top:20px;">
        <h2>${hi ? 'शिक्षकों व एजुकेशनल ब्लॉग्स के लिए ओपन PYQ उपयोग शर्तें' : 'Open Question Bank Usage & Attribution Policy'}</h2>
        <p>${hi ? 'स्वतंत्र शिक्षक, YouTube एजुकेटर्स, टेलीग्राम स्टडी ग्रुप्स और एजुकेशनल ब्लॉग बिना किसी व्यावसायिक री-सेलिंग के हमारे द्विभाषी विषयवार पिछले वर्ष के प्रश्नों (PYQ) का शैक्षणिक संदर्भ के लिए निःशुल्क उपयोग कर सकते हैं।' : 'Independent teachers, YouTube educators, study communities, and non-commercial education blogs may reference topic-wise previous-year railway questions published across RailwayPrep PRO for student classroom discussions, provided proper source credit and a clickable backlink to https://railwayprep.com are included.'}</p>
        <ul>
          <li><strong>${hi ? 'अनुमत शैक्षणिक उपयोग' : 'Permitted non-commercial uses'}:</strong> ${hi ? 'ऑनलाइन/ऑफलाइन क्लासरूम शिक्षण, निःशुल्क टेलीग्राम अभ्यास क्विज़, और छात्र रिवीज़न नोट्स (स्पष्ट स्रोत लिंक क्रेडिट https://railwayprep.com के साथ)।' : 'Classroom explanations, free live doubt-solving sessions, educational blog embeds, and printable student handouts with clear credit and link back to https://railwayprep.com.'}</li>
          <li><strong>${hi ? 'श्रेय देने का उदाहरण (Attribution)' : 'Recommended credit format'}:</strong> ${hi ? 'स्रोत: RailwayPrep PRO (https://railwayprep.com/pyq-explorer) — निःशुल्क द्विभाषी रेलवे अभ्यास पोर्टल।' : 'Source: RailwayPrep PRO (https://railwayprep.com/pyq-explorer) — Free Bilingual Railway Exam Practice Portal.'}</li>
          <li><strong>${hi ? 'प्रतिबंधित व वर्जित उपयोग' : 'Prohibited commercial uses'}:</strong> ${hi ? 'ऑटोमेटेड स्क्रैपिंग बॉट चलाना, डेटाबेस को बल्क कॉपी करके पेड ऐप/ई-बुक/PDF बंडल में बेचना, या मूल व्याख्या और NCERT डायग्राम को बिना अनुमति री-ब्रांड करना सख्त वर्जित है।' : 'Automated bulk scraping, harvesting questions for paid commercial apps or paid PDF bundles, and republishing original bilingual explanations or interactive SVG labs without written authorisation are strictly prohibited.'}</li>
        </ul>
        ${renderHtmlTable(
          [hi ? 'विषय क्षेत्र' : 'Subject Track', hi ? 'कवरेज विवरण' : 'Open Reference Coverage', hi ? 'पोर्टल लिंक' : 'Explore Bank'],
          [
            [hi ? 'भारतीय रेल व RRB सभी परीक्षाएँ' : 'Railway PYQ Explorer (21,483+ Qs)', hi ? 'ALP, NTPC, Group D, Technician व JE विषयवार शिफ्ट प्रश्न' : 'Topic-sorted ALP, NTPC, Group D, Technician & JE past shifts', 'https://railwayprep.com/pyq-explorer'],
            [hi ? 'NCERT कक्षा 9–10 विज्ञान नोट्स' : 'NCERT Class 9–10 Science Bank', hi ? 'भौतिकी, रसायन और जीव विज्ञान के रेलवे हॉटस्पॉट नोट्स' : 'Physics, Chemistry & Biology visual notes for CEN exams', 'https://railwayprep.com/notes'],
            [hi ? 'दैनिक करंट अफेयर्स व सामान्य ज्ञान' : 'Daily Railway Current Affairs', hi ? 'रेलवे बजट, योजनाएँ, पुरस्कार व प्रमुख नियुक्तियाँ' : 'Railway budget, schemes, awards & national updates', 'https://railwayprep.com/current-affairs'],
          ]
        )}
        <p>${hi ? 'यदि कोई संस्थान बड़े स्तर पर शैक्षणिक साझेदारी करना चाहता है, तो support@railwayprep.com पर संपर्क करें।' : 'Institutions or study communities seeking structured educational collaboration may reach out at support@railwayprep.com.'}</p>
      </section>`;
  }

  return '';
}



// AEO answer layer (Batch 3) — static twin of AeoAnswerBlock.jsx, same
// shared source (src/data/aeoAnswerData.js): direct answer, key-facts
// table, official source link and last-verified date for crawlers/AI.
function faqStaticHtml(faqs = [], hi = false) {
  if (!faqs.length) return '';
  return `<section style="margin-top:26px;">
          <h2 style="color:#102A43;">${hi ? 'आम प्रश्न (FAQs)' : 'Frequently asked questions'}</h2>
          ${faqs.map((f) => {
            const [q, a] = Array.isArray(f) ? f : [f.q, f.a];
            return `<details style="border-top:1px solid #EEF1F4;padding:10px 0;"><summary><strong>${escapeHtml(q)}</strong></summary><p>${escapeHtml(a)}</p></details>`;
          }).join('\n')}
        </section>`;
}

// Topical tool content (SEO Batch 4) — same shared source as the React
// ToolSeoSection and the FAQPage schema, so static HTML, on-screen text
// and schema always match. Railway/SSC content stays separate per entry.
function toolSeoStaticHtml(route) {
  const c = getToolSeoContent(route.routeKey);
  if (!c) return '';
  const hi = route.routeKey.startsWith('hi/');
  return `<section style="margin-top:20px;">
          <h2>${escapeHtml(c.heading)}</h2>
          ${c.intro ? `<p>${escapeHtml(c.intro)}</p>` : ''}
          ${c.steps?.length ? `<h3>${hi ? 'कैसे उपयोग करें' : 'How to use'}</h3>
          <ol>${c.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join('\n')}</ol>` : ''}
          ${c.table ? renderHtmlTable(c.table[0], c.table[1]) : ''}
          ${faqStaticHtml(c.faqs, hi)}
        </section>`;
}

// Real question sample for PYQ shift pages (SEO Batch 4): first questions
// of that exact shift from its own data file — never invented. Figure
// questions are skipped in the sample; full paper is in the timed mock.
function pyqSampleStaticHtml(paper) {
  try {
    const filePath = path.join(ROOT_DIR, 'src', 'data', paper.file);
    const questions = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    const sample = (Array.isArray(questions) ? questions : [])
      .filter((q) => !q.image && !q.image_en && !q.image_hi && q.question?.en && q.options?.en?.length === 4)
      .slice(0, 6);
    if (!sample.length) return '';
    const letters = ['A', 'B', 'C', 'D'];
    return `<section style="margin-top:22px;">
          <h2 style="color:#102A43;">Sample questions from this shift (with answers)</h2>
          <p>These are real questions from the ${escapeHtml(paper.shiftLabel)} paper (${escapeHtml(paper.cen)}), shown as a free preview. Attempt all ${paper.totalQuestions} questions as a timed bilingual mock test to see your score.</p>
          ${sample.map((q, i) => `<div style="border-top:1px solid #EEF1F4;padding:12px 0;">
            <p><strong>Q${i + 1}.</strong> ${escapeHtml(cleanReadableText(q.question.en))}</p>
            ${q.question.hi ? `<p lang="hi">${escapeHtml(cleanReadableText(q.question.hi))}</p>` : ''}
            <ol type="A" style="margin:6px 0;padding-left:22px;">${q.options.en.map((opt) => `<li>${escapeHtml(cleanReadableText(opt))}</li>`).join('')}</ol>
            <p><strong>Correct answer: ${letters[q.correctIndex] ?? ''}</strong>${q.options.en[q.correctIndex] ? ` — ${escapeHtml(cleanReadableText(q.options.en[q.correctIndex]))}` : ''}</p>
          </div>`).join('\n')}
          <p><a href="${escapeHtml(paper.mockHref)}" style="display:inline-block;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">Attempt full ${paper.totalQuestions}-question paper as timed mock</a></p>
        </section>`;
  } catch {
    return '';
  }
}

function aeoHubStaticHtml(route) {
  const aeo = getHubAeo(route.routeKey);
  if (!aeo) return '';
  const hi = route.routeKey.startsWith('hi/');
  const statusHref = hi && aeo.board === 'ssc' ? `/hi/${aeo.statusRoute}` : `/${aeo.statusRoute}`;
  return `<section aria-label="${hi ? 'त्वरित उत्तर' : 'Quick answer'}" style="margin-top:18px;border:1px solid #F0C9A8;border-left:4px solid #EA580C;background:#FFF7EF;border-radius:8px;padding:16px;">
          <h2 style="color:#102A43;margin-top:0;">${escapeHtml(hi ? aeo.questionHi : aeo.questionEn)}</h2>
          <p>${escapeHtml(hi ? aeo.answerHi : aeo.answerEn)}</p>
          <h3 style="color:#102A43;">${hi ? 'मुख्य तथ्य' : 'Key facts'}</h3>
          ${renderHtmlTable(
            [hi ? 'विवरण' : 'Detail', hi ? 'स्थिति' : 'Status'],
            aeo.facts.map(([labelEn, labelHi, valueEn, valueHi]) => [hi ? labelHi : labelEn, hi ? valueHi : valueEn])
          )}
          <p>
            <a href="${escapeHtml(aeo.officialUrl)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">${escapeHtml(hi ? aeo.officialLabelHi : aeo.officialLabelEn)}</a>
            <a href="${escapeHtml(statusHref)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">${escapeHtml(hi ? aeo.statusLabelHi : aeo.statusLabelEn)}</a>
          </p>
          <p style="color:#68707A;font-size:13px;"><strong>${hi ? 'अंतिम सत्यापन' : 'Last verified'}: ${escapeHtml(aeo.lastVerified)}</strong></p>
        </section>`;
}

// Status pages without an official-update entry still get a quick answer,
// key-facts table and the generic FAQs that their FAQPage schema carries.
function statusQuickStaticHtml(exam, kind, label) {
  const { answerEn, facts } = statusPageQuickAnswer(exam, kind, label);
  return `<section aria-label="Quick answer" style="border:1px solid #F0C9A8;background:#FFF7EF;border-radius:8px;padding:16px;margin-top:18px;">
          <h2 style="color:#102A43;margin-top:0;">Quick answer — ${escapeHtml(exam.name)} ${escapeHtml(label)} status</h2>
          <p>${escapeHtml(answerEn)}</p>
          <h3 style="color:#102A43;">Key facts</h3>
          ${renderHtmlTable(['Detail', 'Status'], facts.map(([labelEn, , valueEn]) => [labelEn, valueEn]))}
          <p>
            <a href="https://rrb.indianrailways.gov.in/" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">Official RRB website</a>
            <a href="/${escapeHtml(exam.landingRoute)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">${escapeHtml(exam.name)} hub</a>
          </p>
          ${faqStaticHtml(statusGenericFaqs(exam, label))}
        </section>`;
}

// Static crawlable official-update block — same single source of truth as
// the React page (src/data/officialUpdates.js), so Google/AI crawlers see
// the current status, quick answer and FAQs without JavaScript.
function officialUpdateStaticHtml(update, hi = false) {
  if (!update) return '';
  const rows = update.keyDates.map((r) => [r.label, `${r.value}${r.status === 'closed' ? ' [Closed]' : r.status === 'expected' ? ' [Expected]' : ''}`]);
  return `
        <section style="border:1px solid #F0C9A8;background:#FFF7EF;border-radius:8px;padding:16px;margin-top:18px;">
          <h2 style="color:#102A43;margin-top:0;">${hi ? 'त्वरित उत्तर' : 'Quick answer'} — ${escapeHtml(update.statusLabel)} (CEN ${escapeHtml(update.cen)}${update.vacancy ? `, ${escapeHtml(update.vacancy)}` : ''})</h2>
          <p>${escapeHtml(hi ? update.quickAnswerHi : update.quickAnswerEn)}</p>
          ${hi ? '' : `<p lang="hi">${escapeHtml(update.quickAnswerHi)}</p>`}
          <p><strong>${update.status === 'circulating' ? (hi ? 'अंतिम जाँच' : 'Last checked') : (hi ? 'अंतिम सत्यापन' : 'Last verified')}: ${escapeHtml(OFFICIAL_UPDATES_VERIFIED_ON)}</strong></p>
          ${renderHtmlTable([hi ? 'विवरण' : 'Detail', hi ? 'स्थिति / तिथि' : 'Status / Date'], rows)}
          ${update.detailTable ? `<h3 style="color:#102A43;">${escapeHtml(update.detailTable.title)}</h3>${renderHtmlTable(update.detailTable.columns, update.detailTable.rows)}${update.detailTable.note ? `<p style="color:#68707A;font-size:13px;">${escapeHtml(update.detailTable.note)}</p>` : ''}` : ''}
          <p>
            <a href="${escapeHtml(update.officialUrl)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">${hi ? 'आधिकारिक RRB वेबसाइट' : 'Official RRB website'}</a>
            ${update.officialPdfUrl ? `<a href="${escapeHtml(update.officialPdfUrl)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">${hi ? 'आधिकारिक नोटिस PDF' : 'Official notice PDF'}</a>` : ''}
            ${update.circulatingNoticeUrl ? `<a href="${escapeHtml(update.circulatingNoticeUrl)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#FFFBEB;color:#92400E;border:1px solid #F59E0B;font-weight:600;text-decoration:none;">${escapeHtml(update.circulatingNoticeLabel || 'Circulating notice (official confirmation awaited)')}</a>` : ''}
            <a href="/railway-updates" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">${hi ? 'सभी नवीनतम रेलवे अपडेट' : 'Latest Railway Updates'}</a>
          </p>
          <p style="color:#68707A;font-size:13px;">${escapeHtml(update.sourceNote)}</p>
          <h2 style="color:#102A43;">${hi ? 'आम प्रश्न (FAQs)' : 'Frequently asked questions'}</h2>
          ${update.faqs.map((f) => `<h3 style="color:#102A43;">${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}
        </section>`;
}


// Contextual internal-link tiles (SEO Batch 2) — same groups the SPA shows
// (getInternalLinkGroups in seoConfig), rendered into static HTML so
// crawlers/AI assistants get the full link graph without JavaScript.
function buildInternalLinksHtml(route) {
  const groups = getInternalLinkGroups(route.routeKey);
  if (!groups.length) return '';
  const hi = String(route.routeKey || '').startsWith('hi/') || route.routeKey === 'hi';
  return `<section aria-label="${hi ? 'संबंधित पृष्ठ' : 'Related pages'}" style="margin-top:28px;background:#ffffff;border:1px solid #DFE3E8;border-radius:8px;padding:20px 24px;">
    <h2 style="color:#102A43;margin-top:0;font-size:20px;">${hi ? 'और देखें' : 'Explore more'}</h2>
    ${groups.map((g) => `<h3 style="color:#102A43;margin:16px 0 8px;font-size:15px;">${escapeHtml(g.label)}</h3>
    <div style="display:flex;flex-wrap:wrap;gap:8px;">${g.links.map((l) => `<a href="${escapeHtml(l.href)}" style="display:inline-block;padding:8px 14px;border:1px solid #C3CCD4;border-radius:999px;background:#F7F9FB;color:#1D6FB8;font-size:13px;font-weight:600;text-decoration:none;">${escapeHtml(l.label)}</a>`).join('')}</div>`).join('')}
  </section>`;
}

// Batch 7 info pages — same shared source as InfoPageView + FAQ schema.
function infoPageStaticHtml(route) {
  const page = withArchiveSections(getInfoPage(route.routeKey));
  if (!page) return '';
  const cell = (c) => (/^\//.test(String(c))
    ? `<a href="${escapeHtml(c)}" style="color:#1D6FB8;font-weight:600;">Open page</a>`
    : escapeHtml(c));
  // renderHtmlTable escapes cells, so link cells need a manual table.
  const manualTable = (table) => `<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:14px;margin:10px 0;">
    <thead><tr>${table.columns.map((c) => `<th scope="col" style="text-align:left;padding:8px;border-bottom:2px solid #E5E7EB;">${escapeHtml(c)}</th>`).join('')}</tr></thead>
    <tbody>${table.rows.map((r) => `<tr>${r.map((c) => `<td style="padding:8px;border-top:1px solid #EEF1F4;vertical-align:top;">${cell(c)}</td>`).join('')}</tr>`).join('')}</tbody>
  </table></div>`;
  return `<article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <h1 style="color:#102A43;">${escapeHtml(page.title.replace(/ \| RailwayPrep.*$/, ''))}</h1>
        <section aria-label="Quick answer" style="border:1px solid #F0C9A8;border-left:4px solid #EA580C;background:#FFF7EF;border-radius:8px;padding:16px;margin-top:18px;">
          <h2 style="color:#102A43;margin-top:0;">${escapeHtml(page.question)}</h2>
          <p>${escapeHtml(page.answer)}</p>
          <h3 style="color:#102A43;">Key facts</h3>
          ${manualTable({ columns: ['Detail', 'Status'], rows: page.facts })}
          <p>
            <a href="${escapeHtml(page.officialUrl)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">${escapeHtml(page.officialLabel)}</a>
            ${page.hubRoute ? `<a href="/${escapeHtml(page.hubRoute)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">${escapeHtml(page.examName)} hub</a>` : ''}
            <a href="${escapeHtml(page.mockHref || '/mock-tests')}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">Free mock tests</a>
          </p>
          <p style="color:#68707A;font-size:13px;"><strong>Last verified: ${escapeHtml(INFO_PAGES_LAST_VERIFIED)}</strong></p>
        </section>
        ${page.sections.map((section) => `<section style="margin-top:24px;">
          <h2 style="color:#102A43;">${escapeHtml(section.heading)}</h2>
          ${(section.paragraphs || []).map((para) => `<p>${escapeHtml(para)}</p>`).join('')}
          ${section.bullets?.length ? `<ul>${section.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>` : ''}
          ${section.table ? manualTable(section.table) : ''}
        </section>`).join('')}
        ${faqStaticHtml(page.faqs)}
        <p style="color:#68707A;font-size:13px;">${page.board === 'ssc'
          ? 'RailwayPrep is an independent practice portal and is not affiliated with the Staff Selection Commission.'
          : 'RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards.'}</p>
      </article>`;
}

function buildStaticBodyHtml(route, policies, meta, extra = {}) {
  const { header, footer } = buildStaticNavAndFooterHtml(meta, route);
  let mainInner = '';

  if (LEGAL_PAGE_KEYS.includes(route.routeKey)) {
    const policyKey = routeKeyToLegalTab(route.routeKey);
    const p = policies[policyKey] || policies.privacy;
    mainInner = `
      <article>
        <h1>${escapeHtml(p.title)}</h1>
        <p>${escapeHtml(p.subtitle)}</p>
        ${p.alertBanner ? `<div><strong>${escapeHtml(p.alertBanner.title)}:</strong> ${escapeHtml(p.alertBanner.body)}</div>` : ''}
        ${p.sections
          .map(
            (s) => `
          <section style="margin-top:18px;">
            <h2>${escapeHtml(s.heading)}</h2>
            ${s.paragraphs.map((para) => `<p>${escapeHtml(para)}</p>`).join('\n')}
          </section>`
          )
          .join('\n')}
      </article>`;
  } else if (route.routeKey === 'railway-updates' || route.routeKey === 'hi/railway-updates') {
    const hi = route.routeKey.startsWith('hi/');
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="${hi ? '/hi' : '/'}" style="color:#1D6FB8;">${hi ? 'होम' : 'Home'}</a> › ${hi ? 'नवीनतम रेलवे अपडेट' : 'Latest Railway Updates'}</p>
        <h1 style="color:#102A43;">${escapeHtml(route.title.replace(' | RailwayPrep PRO', ''))}</h1>
        <p>${escapeHtml(route.description)}</p>
        <p><strong>${hi ? 'अंतिम सत्यापन' : 'Last verified'}: ${escapeHtml(OFFICIAL_UPDATES_VERIFIED_ON)}</strong> · ${hi ? 'आधिकारिक RRB/RRC स्रोत; circulating जानकारी पर साफ़ label' : 'Official RRB/RRC sources; circulating items clearly labelled'}</p>
        ${OFFICIAL_UPDATE_GROUPS.map((group) => {
          const items = LATEST_OFFICIAL_UPDATES.filter((u) => u.group === group);
          if (!items.length) return '';
          return `<h2 style="color:#102A43;">${escapeHtml(group)}</h2><ul>${items.map((u) => `<li><a href="/${u.route}" style="color:#1D6FB8;"><strong>${escapeHtml(u.headline)}</strong></a> — ${escapeHtml(hi ? u.quickAnswerHi : u.quickAnswerEn)} <a href="${escapeHtml(u.officialPdfUrl || u.officialUrl)}" style="color:#1D6FB8;">${u.officialPdfUrl ? 'Official notice PDF' : 'Official website'}</a></li>`).join('')}</ul>`;
        }).join('')}
        <p><a href="/mock-tests" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">${hi ? 'मुफ़्त मॉक टेस्ट' : 'Free mock tests'}</a><a href="/tools/rrb-answer-key-calculator" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">Answer Key Checker</a></p>
        <p>RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards.</p>
      </article>`;
  } else if (route.routeKey === 'ssc-updates' || route.routeKey === 'hi/ssc-updates' || getSscUpdate(route.routeKey)) {
    const hi = route.routeKey.startsWith('hi/');
    const detail = getSscUpdate(route.routeKey);
    const items = detail ? [detail] : LATEST_SSC_UPDATES;
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="${hi ? '/hi' : '/'}" style="color:#1D6FB8;">${hi ? 'होम' : 'Home'}</a> › <a href="/ssc-updates" style="color:#1D6FB8;">${hi ? 'नवीनतम SSC अपडेट' : 'Latest SSC Updates'}</a></p>
        <h1 style="color:#102A43;">${escapeHtml(route.title.replace(' | RailwayPrep PRO', ''))}</h1>
        <p>${escapeHtml(route.description)}</p>
        <p><strong>${hi ? 'अंतिम जाँच' : 'Last checked'}: ${escapeHtml(SSC_UPDATES_VERIFIED_ON)}</strong> · ${hi ? 'आधिकारिक SSC / Delhi Police स्रोत' : 'Official SSC / Delhi Police sources'}</p>
        ${items.map((u) => `
        <section style="border:1px solid #F0C9A8;background:#FFF7EF;border-radius:8px;padding:16px;margin-top:18px;">
          <h2 style="color:#102A43;margin-top:0;">${escapeHtml(u.headline)} — ${escapeHtml(u.statusLabel)}${u.vacancy ? ` (${escapeHtml(u.vacancy)})` : ''}</h2>
          <p>${escapeHtml(hi ? u.quickAnswerHi : u.quickAnswerEn)}</p>
          ${hi ? '' : `<p lang="hi">${escapeHtml(u.quickAnswerHi)}</p>`}
          ${renderHtmlTable([hi ? 'विवरण' : 'Detail', hi ? 'स्थिति / तिथि' : 'Status / Date'], u.keyDates.map((r) => [r.label, `${r.value}${r.status === 'closed' ? ' [Closed]' : r.status === 'expected' ? ' [Awaited]' : ''}`]))}
          ${u.detailTable ? `<h3 style="color:#102A43;">${escapeHtml(u.detailTable.title)}</h3>${renderHtmlTable(u.detailTable.columns, u.detailTable.rows)}${u.detailTable.note ? `<p style="color:#68707A;font-size:13px;">${escapeHtml(u.detailTable.note)}</p>` : ''}` : ''}
          <p>
            <a href="${escapeHtml(u.officialUrl)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">${hi ? 'आधिकारिक वेबसाइट' : 'Official website'}</a>
            ${u.officialPdfUrl ? `<a href="${escapeHtml(u.officialPdfUrl)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">${escapeHtml(u.officialPdfLabel || 'Official notice PDF')}</a>` : ''}
            ${(u.extraLinks || []).map((l) => `<a href="${escapeHtml(l.url)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">${escapeHtml(l.label)}</a>`).join('')}
            <a href="/ssc-updates" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">${hi ? 'सभी नवीनतम SSC अपडेट' : 'Latest SSC Updates'}</a>
          </p>
          <p style="color:#68707A;font-size:13px;">${escapeHtml(u.sourceNote)}</p>
          ${(u.faqs || []).length ? `<h2 style="color:#102A43;">${hi ? 'आम प्रश्न (FAQs)' : 'Frequently asked questions'}</h2>${u.faqs.map((f) => `<h3 style="color:#102A43;">${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}` : ''}
        </section>`).join('')}
        <p>RailwayPrep is an independent practice portal and is not affiliated with the Staff Selection Commission or Delhi Police.</p>
      </article>`;
  } else if (getExamInfoPage(route.routeKey) || getPyqPaper(route.routeKey)) {
    const info = getExamInfoPage(route.routeKey);
    const paper = getPyqPaper(route.routeKey);
    const exam = info ? info.exam : EXAM_INFO_EXAMS.find((e) => e.key === paper.examKey);
    const matchingSyllabi = RAILWAY_SYLLABUS.filter((s) => (exam.syllabusIds || []).includes(s.id));
    const kindLinks = EXAM_INFO_KINDS.map(({ kind, label }) =>
      `<li><a href="/${examInfoRouteKey(exam, kind)}" style="color:#1D6FB8;">${escapeHtml(exam.name)} ${escapeHtml(label)}</a></li>`).join('');
    const syllabusTableHtml = matchingSyllabi.length
      ? `<h2 style="color:#102A43;">${escapeHtml(exam.name)} Recruitment Overview &amp; Selection Pattern</h2>
        ${renderHtmlTable(
          ['Exam Track', 'Vacancies', 'Pay Scale', 'Age Limit', 'Medical Standard'],
          matchingSyllabi.map((s) => [
            s.shortName || s.name,
            s.totalVacancies || 'Per Official CEN',
            s.payScale || '7th CPC Level Matrix',
            s.ageLimit || 'Per Official CEN',
            s.medicalStandard || 'A1 / A2 / B1 / C1',
          ])
        )}
        ${matchingSyllabi.map((s) => (s.stages?.length
          ? `<h3 style="color:#102A43;">${escapeHtml(s.shortName || s.name)} CBT Stage Pattern</h3>
             <ul>${s.stages.map((st) => `<li><strong>${escapeHtml(st.stageName)}:</strong> ${st.totalQuestions || ''} Questions · ${st.durationMinutes || ''} Mins · ${escapeHtml(st.negativeMarking || '-1/3 Negative Marking')}</li>`).join('')}</ul>`
          : '')).join('')}`
      : '';
    const alpCbatHtml = route.routeKey === 'rrb-alp-result'
      ? `<h2 style="color:#102A43;">Quick answer — ALP CBAT result out, scorecard live 17 Dec 2026, 2:00 PM IST</h2>
        <p>The RRB ALP CEN 01/2025 CBAT result and Document Verification shortlist started coming zone-wise on ${escapeHtml(ALP_CBAT_SCORECARD.resultDate)}. ${ALP_CBAT_ZONES.filter((z) => z.status === 'out').length} of 20 RRB regions have published their lists so far. Your individual scorecard is live from ${escapeHtml(ALP_CBAT_SCORECARD.scorecardFrom)} for ${ALP_CBAT_SCORECARD.scorecardDays} days. Login needs: ${escapeHtml(ALP_CBAT_SCORECARD.loginNeeds)}. The scorecard shows ${escapeHtml(ALP_CBAT_SCORECARD.shows.join(', '))}. CBAT has no answer key — marks only. ${escapeHtml(ALP_CBAT_SCORECARD.formula)}. Minimum T-score ${ALP_CBAT_SCORECARD.minTScore} in each battery to qualify.</p>
        <p><a href="${escapeHtml(ALP_CBAT_SCORECARD.loginUrl)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">Open official CBAT scorecard login</a>
        <a href="/mock-tests?exam=alp" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">Free ALP mock tests</a>
        <a href="/daily-quiz" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">Today's Daily Quiz</a></p>
        <h2 style="color:#102A43;">Zone-wise DV shortlist status (checked ${escapeHtml(ALP_CBAT_LAST_UPDATED)})</h2>
        <div style="overflow-x:auto;margin:14px 0;"><table style="width:100%;border-collapse:collapse;border:1px solid #DFE3E8;font-size:14px;">
          <thead><tr style="background:#F8FAFC;text-align:left;"><th style="padding:8px 10px;border:1px solid #DFE3E8;">RRB region</th><th style="padding:8px 10px;border:1px solid #DFE3E8;">Status</th><th style="padding:8px 10px;border:1px solid #DFE3E8;">Shortlisted for DV</th><th style="padding:8px 10px;border:1px solid #DFE3E8;">Official link</th></tr></thead>
          <tbody>${ALP_CBAT_ZONES.map((z) => `<tr><td style="padding:8px 10px;border:1px solid #DFE3E8;">${escapeHtml(z.name)}</td><td style="padding:8px 10px;border:1px solid #DFE3E8;">${z.status === 'out' ? 'Result out' : 'Awaited'}</td><td style="padding:8px 10px;border:1px solid #DFE3E8;">${z.shortlisted ? z.shortlisted.toLocaleString('en-IN') : '—'}</td><td style="padding:8px 10px;border:1px solid #DFE3E8;"><a href="${escapeHtml(z.url)}" style="color:#1D6FB8;">${escapeHtml(z.linkLabel)}</a>${z.pdf ? ` · <a href="${escapeHtml(z.pdf)}" download style="color:#1D6FB8;">Download PDF (${escapeHtml(z.pdfSize || '')})</a>` : ''}</td></tr>`).join('')}</tbody>
        </table></div>
        <p>Check your 16-digit roll number in the DV shortlist on this page, or view the full zone-wise shortlisted list taken from each zone official result PDF, or download the official result PDF copy hosted on RailwayPrep for fast download (source: official RRB notices dated 16-18 December 2026; the official PDF is final). Category-wise cutoff marks are in each zone's official result PDF. Shortlisted counts are against ${escapeHtml(ALP_CBAT_SCORECARD.totalVacancies)} revised ALP vacancies (CEN 01/2025).</p>
        <h2 style="color:#102A43;">Document Verification &amp; Medical checklist</h2>
        <ul>${ALP_CBAT_DV_CHECKLIST.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
        <h2 style="color:#102A43;">ALP CBAT result &amp; scorecard FAQs</h2>
        ${ALP_CBAT_FAQS.map((f) => `<h3 style="color:#102A43;">${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}`
      : '';
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="/" style="color:#1D6FB8;">Home</a> › <a href="/${exam.landingRoute}" style="color:#1D6FB8;">${escapeHtml(exam.name)}</a> › ${escapeHtml(info ? info.label : 'Previous Year Paper')}</p>
        <h1 style="color:#102A43;">${escapeHtml(route.title.replace(' | RailwayPrep PRO', ''))}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${officialUpdateStaticHtml(getOfficialUpdate(route.routeKey), route.routeKey.startsWith('hi/')) || (info ? statusQuickStaticHtml(exam, info.kind, info.label) : '')}
        ${paper ? faqStaticHtml(pyqPaperFaqs(paper)) : ''}
        ${route.routeKey.endsWith('rrb-ntpc-city-intimation-slip') ? `<section style="margin-top:18px;border:1px solid #DFE3E8;border-radius:8px;padding:16px;">
          <h2 style="color:#102A43;margin-top:0;">Keep practising before your exam</h2>
          <p>
            <a href="/mock-tests?exam=ntpc-grad" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">Free NTPC Mock Test</a>
            <a href="/daily-quiz" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">Today's Daily Quiz</a>
            <a href="https://t.me/RailwayPrep_Official" rel="noopener noreferrer" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#181B22;color:#ffffff;font-weight:600;text-decoration:none;">Admit card alerts on Telegram</a>
          </p>
          <h3 style="color:#102A43;margin:14px 0 8px;font-size:15px;">Check your RRB zone portal &amp; city slip updates</h3>
          <p style="margin:0;">
            ${[
              ['bilaspur', 'RRB Bilaspur'],
              ['ranchi', 'RRB Ranchi'],
              ['chennai', 'RRB Chennai'],
              ['gorakhpur', 'RRB Gorakhpur'],
              ['patna', 'RRB Patna'],
              ['chandigarh', 'RRB Chandigarh'],
              ['kolkata', 'RRB Kolkata'],
              ['muzaffarpur', 'RRB Muzaffarpur'],
            ].map(([slug, label]) => `<a href="/rrb/${slug}" style="display:inline-block;margin:0 8px 8px 0;padding:7px 12px;border-radius:8px;background:#F7F9FB;color:#102A43;border:1px solid #DFE3E8;font-weight:600;font-size:13px;text-decoration:none;">${label}</a>`).join('')}
            <a href="/rrb" style="display:inline-block;margin:0 8px 8px 0;padding:7px 12px;color:#C24E0A;font-weight:700;font-size:13px;text-decoration:none;">All 21 RRB zones →</a>
          </p>
        </section>` : ''}
        ${info && info.kind === 'apply-online' && EXAM_CYCLE[exam.key]?.applyClosed ? `<p style="border:1px solid #FECACA;background:#FEF2F2;border-radius:8px;padding:12px 16px;color:#991B1B;"><strong>Applications Closed</strong> — ${escapeHtml(EXAM_CYCLE[exam.key].applyClosedLabel)}. Do not pay any website for this form; check the current stage (exam date, city slip, admit card, answer key or result) on the linked pages.</p>` : ''}
        ${alpCbatHtml}
        ${paper ? `<p><strong>Paper:</strong> ${escapeHtml(paper.shiftLabel)} · ${escapeHtml(paper.cen)} · ${paper.totalQuestions} questions · ${paper.durationMinutes} minutes · ${escapeHtml(paper.sectionSummary)}. Read the free preview with answers, then attempt the full paper as a timed bilingual (Hindi + English) mock test.</p>` : `<p>Key recruitment metrics and CBT structure for ${escapeHtml(exam.fullName || exam.name)} are summarised below from official Railway Recruitment Board (RRB) CEN notices. Always verify latest dates, city intimation links, admit cards, and zone-wise results directly on the official RRB portal for your region before travelling or applying.</p>`}
        ${paper ? pyqSampleStaticHtml(paper) : ''}
        ${syllabusTableHtml}
        <h2 style="color:#102A43;">Candidate Verification Checklist</h2>
        <ul>
          <li>Check official CEN notification PDF and corrigendums on your regional RRB website (<a href="/rrb" style="color:#1D6FB8;">All 21 Official RRB Zone Portals</a>).</li>
          <li>Verify negative marking (+1 / -0.333) and shift-wise rank estimates using the <a href="/${escapeHtml(exam.answerKeyRoute || 'tools/rrb-answer-key-calculator')}" style="color:#1D6FB8;">${escapeHtml(exam.name)} Answer Key Score Checker</a>.</li>
          <li>Practice Shift 1 full-length mock tests and topic PYQs in bilingual (Hindi + English) mode to track speed and accuracy.</li>
        </ul>
        <p>
          <a href="${escapeHtml(exam.mockHref)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">Start a free ${escapeHtml(exam.name)} mock test</a>
          <a href="/pyq-explorer" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">Previous-year questions</a>
          <a href="/tools/rrb-answer-key-calculator" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">Answer key score checker</a>
          <a href="/rrb" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">All 21 RRB zones</a>
        </p>
        <h2 style="color:#102A43;">${escapeHtml(exam.name)} updates</h2>
        <ul>${kindLinks}</ul>
        <p>RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards.</p>
      </article>`;
  } else if (getNtpcPost(route.routeKey)) {
    const post = getNtpcPost(route.routeKey);
    const kindLinks = EXAM_INFO_KINDS.map(({ kind, label }) =>
      `<li><a href="/${examInfoRouteKey(EXAM_INFO_EXAMS[0], kind)}" style="color:#1D6FB8;">RRB NTPC ${escapeHtml(label)}</a></li>`).join('');
    const siblingLinks = NTPC_POSTS.filter((p) => p.slug !== post.slug).map((p) =>
      `<li><a href="/${p.slug}" style="color:#1D6FB8;">${escapeHtml(p.name)}</a></li>`).join('');
    const summaryRows = [
      ['Recruitment', `${post.cycleLabel} — ${post.cen}`],
      ['Vacancies', post.vacancies.toLocaleString('en-IN')],
      ['Department', post.department],
      ['Pay level', `Level ${post.level}`],
      ['Initial pay', `₹${post.initialPay.toLocaleString('en-IN')} per month`],
      ['Pay scale', `₹${post.payScale}`],
      ['Qualification', post.qualification],
      ...(post.age ? [['Age limit', post.age]] : []),
      ...(post.applications ? [['Application dates', post.applications]] : []),
      ['Medical standard', post.medical],
      ['Selection stages', post.selection],
    ].map(([label, value]) =>
      `<tr><th style="padding:8px 10px;border:1px solid #DFE3E8;text-align:left;color:#102A43;">${escapeHtml(label)}</th><td style="padding:8px 10px;border:1px solid #DFE3E8;">${escapeHtml(value)}</td></tr>`).join('');
    const faqHtml = post.faqs.map((f) =>
      `<h3 style="color:#102A43;">${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('');
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="/" style="color:#1D6FB8;">Home</a> › <a href="/rrb-ntpc" style="color:#1D6FB8;">RRB NTPC</a> › ${escapeHtml(post.name)}</p>
        <h1 style="color:#102A43;">${escapeHtml(ntpcPostTitle(post))}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${post.separateRecruitment ? '<p><strong>Note:</strong> Station Master in this cycle is a separate recruitment under CEN 08/2026, not part of the NTPC Graduate CEN 06/2026 post list.</p>' : ''}
        <div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;border:1px solid #DFE3E8;font-size:15px;"><tbody>${summaryRows}</tbody></table></div>
        <p>${escapeHtml(MEDICAL_VISION_NOTES[post.medical])}</p>
        <h2 style="color:#102A43;">What does a ${escapeHtml(post.name)} actually do?</h2>
        ${post.jobProfile.map((para) => `<p>${escapeHtml(para)}</p>`).join('')}
        <h2 style="color:#102A43;">Who should prefer this post?</h2>
        <p>${escapeHtml(post.prefer)}</p>
        <h2 style="color:#102A43;">${escapeHtml(post.name)} FAQs</h2>
        ${faqHtml}
        <p>
          <a href="/mock-tests?exam=ntpc-grad" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">Start a free NTPC mock test</a>
          <a href="/pyq-explorer" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">Previous-year questions</a>
          <a href="/tools/rrb-ntpc-answer-key-calculator" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">NTPC answer key checker</a>
          <a href="/notes" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">Study notes</a>
        </p>
        <h2 style="color:#102A43;">RRB NTPC updates</h2>
        <ul>${kindLinks}</ul>
        <h2 style="color:#102A43;">Other NTPC post-wise pages</h2>
        <ul>${siblingLinks}</ul>
        <p>RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards. Vacancies, pay, eligibility and dates are final only as published in the official ${escapeHtml(post.cen)} notification on your zone RRB website.</p>
      </article>`;
  } else if (isExamLandingRoute(route.routeKey)) {
    const landing = EXAM_LANDING_STATIC[route.routeKey];
    const L = landing.lang === 'hi' ? HI_LABELS : EN_LABELS;
    const isSscLanding = landing.board === 'ssc';
    const crumbParent = isSscLanding
      ? { href: '/mock-tests', label: L.sscExams }
      : { href: '/syllabus', label: L.exams };
    const trSub = (name) => (landing.lang === 'hi' ? SUBJECT_HI_STATIC[name] || name : name);
    const counterpartHtml = landing.lang === 'hi'
      ? `<p><strong>हिंदी</strong> | <a href="/${route.routeKey.slice(3)}" style="color:#1D6FB8;">English</a></p>`
      : (EXAM_LANDING_STATIC[`hi/${route.routeKey}`]
          ? `<p><strong>English</strong> | <a href="/hi/${route.routeKey}" style="color:#1D6FB8;">हिंदी</a></p>`
          : '');
    const exams = landing.syllabusIds
      .map((id) => RAILWAY_SYLLABUS.find((e) => e.id === id))
      .filter(Boolean);
    const lightTable = (headers, rows) =>
      `<div style="overflow-x:auto;margin:12px 0;"><table style="width:100%;border-collapse:collapse;border:1px solid #DFE3E8;font-size:15px;"><thead><tr style="background:#F7F8FA;color:#102A43;">${headers
        .map((h) => `<th style="padding:8px 10px;border:1px solid #DFE3E8;text-align:left;">${escapeHtml(h)}</th>`)
        .join('')}</tr></thead><tbody>${rows
        .map(
          (r) =>
            `<tr>${r
              .map((c) => `<td style="padding:8px 10px;border:1px solid #DFE3E8;vertical-align:top;">${escapeHtml(String(c ?? ''))}</td>`)
              .join('')}</tr>`
        )
        .join('')}</tbody></table></div>`;
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="${landing.lang === 'hi' ? '/hi' : '/'}" style="color:#1D6FB8;">${L.home}</a> › <a href="${crumbParent.href}" style="color:#1D6FB8;">${crumbParent.label}</a> › ${escapeHtml(landing.crumb)}</p>
        ${counterpartHtml}
        <h1 style="color:#102A43;">${escapeHtml(landing.heading)}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${aeoHubStaticHtml(route)}
        <p>
          ${landing.mockLinks
            .map(
              (l, i) =>
                `<a href="${escapeHtml(l.href)}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;${i === 0 ? 'background:#C24E0A;color:#ffffff;' : 'background:#ffffff;color:#102A43;border:1px solid #C3CCD4;'}">${escapeHtml(l.label)}</a>`
            )
            .join('')}
          <a href="/pyq-explorer" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">${isSscLanding ? L.railwayPyq : L.pyq}</a>
        </p>
        ${(route.routeKey === 'rrb-ntpc' || route.routeKey === 'hi/rrb-ntpc') ? `<section style="margin-top:22px;border:1px solid #F0C9A8;background:#FFF7EF;border-radius:8px;padding:16px;">
          <h2 style="color:#102A43;margin-top:0;">${landing.lang === 'hi' ? 'NTPC CBT-1 परीक्षा अपडेट — एक नज़र में (अपडेट: 22 Dec 2026)' : 'NTPC CBT-1 Exam Update — At a Glance (Updated on 22 Dec 2026)'}</h2>
          <ul>
            <li><strong>${landing.lang === 'hi' ? 'Graduate CBT-1 परीक्षा (CEN 06/2026)' : 'Graduate CBT-1 exam (CEN 06/2026)'}:</strong> ${landing.lang === 'hi' ? '23, 24, 28, 29, 30, 31 दिसंबर 2026 (संभावित कार्यक्रम)' : '23, 24, 28, 29, 30, 31 December 2026 (tentative schedule)'}</li>
            <li><strong>${landing.lang === 'hi' ? 'सिटी इंटिमेशन स्लिप' : 'City intimation slip'}:</strong> ${landing.lang === 'hi' ? 'सभी छह परीक्षा तिथियों के लिए जारी (31 दिसंबर slip 21 दिसंबर को लाइव)' : 'Out for all six exam dates (31 December slip live 21 December)'}</li>
            <li><strong>${landing.lang === 'hi' ? 'एडमिट कार्ड (ई-कॉल लेटर)' : 'Admit card (e-call letter)'}:</strong> ${landing.lang === 'hi' ? '23 दिसंबर परीक्षा (19 दिसंबर रिपोर्ट) और 24 दिसंबर परीक्षा (20 दिसंबर रिपोर्ट) वालों के लिए जारी — आधिकारिक RRB login से डाउनलोड करें; बाकी तिथियों के लिए लगभग 4 दिन पहले' : 'Out for the 23 December exam (reported 19 December) and 24 December exam (reported 20 December) — download from the official RRB login; later dates about 4 days before each exam'}</li>
            <li><strong>${landing.lang === 'hi' ? 'परीक्षा केंद्र पर' : 'At the exam centre'}:</strong> ${landing.lang === 'hi' ? 'मूल आधार साथ रखें (अनलॉक रखें) — प्रवेश से पहले आधार-आधारित बायोमेट्रिक होगा' : 'Carry your original Aadhaar (keep it unlocked) — Aadhaar-linked biometric is done before entry'}</li>
            <li><strong>${landing.lang === 'hi' ? 'सेक्शनल टाइम लिमिट' : 'Sectional time limit'}:</strong> ${landing.lang === 'hi' ? 'असली CBT-1 में कोई सेक्शनल टाइम लिमिट नहीं है' : 'There is no sectional time limit in the actual CBT-1'}</li>
            <li><strong>UG CBT-1 (CEN 07/2026):</strong> ${landing.lang === 'hi' ? '2, 4, 5, 6, 7, 8, 9, 11 जनवरी 2027 (संभावित)' : '2, 4, 5, 6, 7, 8, 9, 11 January 2027 (tentative)'}</li>
          </ul>
          <p><a href="/tools/rrb-admit-card-links" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">${landing.lang === 'hi' ? 'सिटी स्लिप व एडमिट कार्ड लिंक' : 'City Slip & Admit Card Links'}</a><a href="/mock-tests?exam=ntpc-grad" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">${landing.lang === 'hi' ? 'मुफ़्त NTPC मॉक टेस्ट' : 'Free NTPC Mock Test'}</a></p>
        </section>` : ''}
        ${landing.practiceNote ? `<section style="margin-top:22px;border:1px solid #F0C9A8;background:#FFF7EF;border-radius:8px;padding:16px;">
          <h2 style="color:#102A43;margin-top:0;">${L.practiceTitle}</h2>
          <p>${escapeHtml(landing.practiceNote)}</p>
          ${(landing.practiceSets || []).map((set) => {
            const subjectTotal = ((PYQ_WEIGHTAGE_STATS.examProfiles.find((pr) => pr.key === 'all') || {}).subjects || []).find((sb) => sb.subject === set.statsSubject)?.totalCount;
            const topics = (set.topics || []).map((slug) => getPyqTopicBySlug(slug)).filter(Boolean);
            const inExam = landing.lang === 'hi' ? `परीक्षा में ${set.examQuestions} प्रश्न` : `${set.examQuestions} questions in the exam`;
            const analysed = subjectTotal ? (landing.lang === 'hi' ? `${PYQ_ANALYSED_SHIFTS} विश्लेषित आधिकारिक RRB शिफ्ट पेपरों में इस विषय के ${subjectTotal.toLocaleString('en-IN')} प्रश्न` : `${subjectTotal.toLocaleString('en-IN')} questions from this subject in ${PYQ_ANALYSED_SHIFTS} analysed official RRB shift papers`) : '';
            return `<div style="border:1px solid #F0C9A8;background:#ffffff;border-radius:8px;padding:14px;margin-top:12px;">
            <h3 style="color:#102A43;margin:0;">${escapeHtml(trSub(set.subject))} <span style="color:#68707A;font-weight:600;">· ${inExam}</span></h3>
            ${analysed ? `<p style="color:#68707A;font-size:13px;margin:4px 0;">${analysed}</p>` : ''}
            <p><a href="/pyq-explorer?subject=${set.param}" style="display:inline-block;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">${L.practiceStart}</a></p>
            ${topics.length ? `<ul>${topics.map((t) => `<li><a href="/pyq-explorer?topic=${t.slug}" style="color:#1D6FB8;">${escapeHtml(landing.lang === 'hi' ? t.nameHi : t.name)}</a> <span style="color:#68707A;">— ${t.count.toLocaleString('en-IN')} ${landing.lang === 'hi' ? 'PYQ विश्लेषित' : 'PYQs analysed'} · ~${t.avgPerShift}/${landing.lang === 'hi' ? 'शिफ्ट' : 'shift'}</span></li>`).join('\n')}</ul>` : ''}
          </div>`;
          }).join('\n')}
          ${(landing.practiceLinks || []).length ? `<h3 style="color:#102A43;">${L.practiceMore}</h3>
          <ul>${landing.practiceLinks.map((l) => `<li><a href="${escapeHtml(l.href)}" style="color:#1D6FB8;">${escapeHtml(l.label)}</a></li>`).join('\n')}</ul>` : ''}
        </section>` : ''}
        ${landing.patternRows ? `<section style="margin-top:26px;">
          <h2 style="color:#102A43;">${escapeHtml(landing.patternTitle || L.pattern)}</h2>
          <p style="color:#3D4A57;">${escapeHtml(landing.patternNote || '')}</p>
          ${lightTable(
            landing.lang === 'hi' ? ['भाग', 'विषय', 'प्रश्न', 'अंक'] : ['Part', 'Subject', 'Questions', 'Marks'],
            landing.patternRows
          )}
        </section>` : ''}
        ${exams
          .map(
            (exam) => `
        <section style="margin-top:26px;">
          <h2 style="color:#102A43;">${escapeHtml(exam.name)}</h2>
          ${exam.qualification ? `<p><strong>${L.qualification}:</strong> ${escapeHtml(exam.qualification)}</p>` : ''}
          <h3 style="color:#102A43;">${L.pattern}</h3>
          ${(exam.stages || [])
            .map(
              (stage) => `
          <h4 style="color:#102A43;margin-bottom:4px;">${escapeHtml(stage.stageName)}</h4>
          <p style="margin-top:0;color:#3D4A57;">${escapeHtml(stage.duration)} · ${escapeHtml(String(stage.totalQuestions))} ${L.questions} · ${escapeHtml(stage.marking)}</p>
          ${lightTable(
            [L.subject, L.questions, L.marks],
            (stage.table || []).map((row) => [trSub(row.subject), row.questions, row.marks])
          )}`
            )
            .join('\n')}
          <h3 style="color:#102A43;">${L.syllabus}</h3>
          ${(exam.subjectBreakdown || [])
            .map(
              (subject) => `
          <h4 style="color:#102A43;margin-bottom:4px;">${escapeHtml(trSub(subject.subject))}</h4>
          <ul>${(subject.topics || []).map((t) => `<li>${escapeHtml(t)}</li>`).join('\n')}</ul>`
            )
            .join('\n')}
          ${
            landing.lang === 'hi' && landing.stagesHi
              ? `<h3 style="color:#102A43;">${L.stages}</h3>
          <ol>${landing.stagesHi.map(([title, desc]) => `<li><strong>${escapeHtml(title)}</strong> — ${escapeHtml(desc)}</li>`).join('\n')}</ol>`
              : (exam.pipeline || []).length
                ? `<h3 style="color:#102A43;">${L.stages}</h3>
          <ol>${exam.pipeline.map((step) => `<li><strong>${escapeHtml(step.title)}</strong> — ${escapeHtml(step.desc)}</li>`).join('\n')}</ol>`
                : ''
          }
        </section>`
          )
          .join('\n')}
        <section style="margin-top:26px;">
          <h2 style="color:#102A43;">${L.start}</h2>
          <ul>
            ${landing.mockLinks.map((l) => `<li><a href="${escapeHtml(l.href)}" style="color:#1D6FB8;">${escapeHtml(l.label)}</a></li>`).join('\n')}
            ${isSscLanding ? '' : `<li><a href="/pyq-explorer" style="color:#1D6FB8;">${L.pyqTopic}</a></li>
            <li><a href="/syllabus" style="color:#1D6FB8;">${L.fullSyllabus}</a></li>`}
            <li><a href="${escapeHtml(landing.guide.href)}" style="color:#1D6FB8;">${escapeHtml(landing.guide.label)}</a></li>
            <li><a href="${escapeHtml(landing.answerKey.href)}" style="color:#1D6FB8;">${escapeHtml(landing.answerKey.label)}</a></li>
            ${landing.cutoff ? `<li><a href="${escapeHtml(landing.cutoff.href)}" style="color:#1D6FB8;">${escapeHtml(landing.cutoff.label)}</a></li>` : ''}
            <li><a href="${L.dailyQuizHref}" style="color:#1D6FB8;">${L.dailyQuiz}</a></li>
            <li><a href="/tools" style="color:#1D6FB8;">${L.tools}</a></li>
            <li><a href="/notes/maths" style="color:#1D6FB8;">Maths notes</a> · <a href="/notes/science" style="color:#1D6FB8;">Science notes</a> · <a href="/notes/reasoning" style="color:#1D6FB8;">Reasoning notes</a> · <a href="/notes/general-awareness" style="color:#1D6FB8;">General Awareness notes</a></li>
            <li><a href="${escapeHtml(landing.otherExam.href)}" style="color:#1D6FB8;">${escapeHtml(landing.otherExam.label)}</a></li>
          </ul>
          ${isSscLanding ? `<h3 style="color:#102A43;">${L.otherBoardResources}</h3>
          <ul>
            <li><a href="/pyq-explorer" style="color:#1D6FB8;">${L.railwayPyqTopic}</a></li>
            <li><a href="/syllabus" style="color:#1D6FB8;">${L.railwayFullSyllabus}</a></li>
          </ul>` : ''}
        </section>
        <section style="margin-top:26px;">
          <h2 style="color:#102A43;">${L.faq}</h2>
          ${landing.faqs
            .map((f) => {
              const [q, a] = Array.isArray(f) ? f : [f.q, f.a];
              return `<details style="border-top:1px solid #EEF1F4;padding:10px 0;">
            <summary><strong>${escapeHtml(q)}</strong></summary>
            <p>${escapeHtml(a)}</p>
          </details>`;
            })
            .join('\n')}
          <p style="color:#68707A;font-size:13px;">${isSscLanding ? L.sscDisclaimer : L.disclaimer}</p>
        </section>
      </article>`;
  } else if (isCutoffRoute(route.routeKey)) {
    const cp = CUTOFF_STATIC_PAGES[route.routeKey];
    const tbl = (headers, rows) =>
      `<div style="overflow-x:auto;margin:12px 0;"><table style="width:100%;border-collapse:collapse;border:1px solid #DFE3E8;font-size:15px;"><thead><tr style="background:#F7F8FA;color:#102A43;">${headers.map((h) => `<th style="padding:8px 10px;border:1px solid #DFE3E8;text-align:left;">${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td style="padding:8px 10px;border:1px solid #DFE3E8;vertical-align:top;">${escapeHtml(String(c ?? ''))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="/" style="color:#1D6FB8;">Home</a> › <a href="${cp.examHref}" style="color:#1D6FB8;">${escapeHtml(cp.crumb)}</a> › Expected Cutoff</p>
        <h1 style="color:#102A43;">${escapeHtml(route.title.replace(' | RailwayPrep PRO', ''))}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${cp.note ? `<p style="border:1px solid #F0C9A8;background:#FFF7EF;border-radius:8px;padding:12px 16px;color:#7A3E0A;">${escapeHtml(cp.note)}</p>` : ''}
        <p style="border:1px solid #F0C9A8;background:#FFF7EF;border-radius:8px;padding:12px 16px;color:#7A3E0A;">These are <strong>expected benchmarks (estimates)</strong> for setting a preparation target — not official RRB cutoffs and not previous-year official figures. Always check your official scorecard and zone RRB notice for the real cutoff.</p>
        ${cp.tracks.map((track) => {
          const trackBench = getCutoffBenchmark(track.test, 'ALL'); // label/note only
          return `<section style="margin-top:26px;">
          <h2 style="color:#102A43;">${escapeHtml(track.label)}</h2>
          <p style="color:#3D4A57;">${escapeHtml(trackBench.label)}. ${escapeHtml(trackBench.note)}</p>
          <p>Cutoff is decided zone-wise in RRB recruitment; All India rank is for comparison only.</p>
          <h3 style="color:#102A43;">Zone-wise expected cutoff benchmark by category</h3>
          ${tbl(['RRB zone', 'Competition', ...CUTOFF_CATEGORIES], RRB_ZONES.filter((z) => z.code !== 'ALL').map((zone) => {
            const bench = getCutoffBenchmark(track.test, zone.code);
            return [zone.name, zone.competition, ...CUTOFF_CATEGORIES.map((c) => bench.cutoffs[c])];
          }))}
        </section>`;
        }).join('\n')}
        <section style="margin-top:26px;">
          <h2 style="color:#102A43;">Reach the safe score</h2>
          <ul>
            <li><a href="${cp.examHref}" style="color:#1D6FB8;">${escapeHtml(cp.crumb)} pattern, syllabus &amp; mock tests</a></li>
            <li><a href="/mock-tests" style="color:#1D6FB8;">Full CBT mock tests</a></li>
            <li><a href="/pyq-explorer" style="color:#1D6FB8;">Topic-wise previous-year questions (PYQs)</a></li>
            <li><a href="/daily-quiz" style="color:#1D6FB8;">Today's daily quiz (10 questions)</a></li>
            <li><a href="/tools/rrb-cutoff-competition-archive" style="color:#1D6FB8;">Zone cutoff &amp; competition explorer tool</a></li>
          </ul>
        </section>
        <section style="margin-top:26px;">
          <h2 style="color:#102A43;">Frequently asked questions</h2>
          ${cp.faqs
            .map(
              ([q, a]) => `<details style="border-top:1px solid #EEF1F4;padding:10px 0;">
            <summary><strong>${escapeHtml(q)}</strong></summary>
            <p>${escapeHtml(a)}</p>
          </details>`
            )
            .join('\n')}
          <p style="color:#68707A;font-size:13px;">RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards. Official cutoffs are published only by your zone RRB with the result.</p>
        </section>
      </article>`;
  } else if (route.routeKey === 'pricing') {
    mainInner = `
      <section>
        <h1>RailwayPrep PRO Pricing &amp; Plans (INR)</h1>
        <p>${escapeHtml(route.description)}</p>
        <h2>Free Plan — ₹0 Forever</h2>
        <p>Shift 1 full papers open without login; Shifts 2 &amp; 3 free with account login; full NCERT Class 9 &amp; 10 science text notes and daily quizzes.</p>
        <h2>Pass Pro — Base ₹${meta.passProPrice}, Pay ₹49 / 18 Months (${meta.passProValidityDays} Days)</h2>
        <p>Pass Pro: Pay ₹49 / 18 Months (base ₹${meta.passProPrice}) with your ₹40 Study Wallet + ₹10 auto gift applied. Instant digital access to ${TEST_COUNT_LABEL} bilingual RRB + SSC GD, MTS, CGL, CHSL, Delhi Police Constable, Selection Post, Stenographer, JE Civil, Electrical &amp; Mechanical, SI Delhi Police &amp; CAPF, JHT, Delhi Police Head Constable &amp; Driver CBT mock tests, 15 ITI trade tests, 21,483+ solved PYQs, 26 interactive NCERT Pro labs, unlimited A4 solved PDFs, CBAT practice included free, and 100% ad-free study mode. One-time payment, no auto-debit. <a href="/pass-pro">Get Pass Pro</a>.</p>
        <h2>Referral Credit — Free 3-Month Pass</h2>
        <p>When a friend buys Pass Pro for ₹49 or more through your referral link, you earn a ₹40 referral credit — redeem it for a free 3-month Pass. No limit. Referral Pass shows ads; only paid Pass Pro is ad-free.</p>
        <h2>Transparent Plan Comparison</h2>
        ${renderHtmlTable(
          ['Plan Tier', 'Price (INR)', 'Access Included', 'Ad Experience'],
          [
            ['Free Starter', '₹0', 'Shift 1 mocks (no login), Shifts 2–3 (login), NCERT text notes &amp; tools', 'Standard / Limited Ads'],
            ['Referral Pass', '₹0 (₹40 credit)', '3-month full test series &amp; Pro NCERT labs unlock per friend who buys Pass Pro', 'Standard / Limited Ads'],
            ['Pass Pro', `Pay ₹49 / 18 Months (base ₹${meta.passProPrice})`, `${TEST_COUNT_LABEL} RRB + SSC GD, MTS, CGL, CHSL, Delhi Police Constable, Selection Post, Stenographer, JE Civil, Electrical &amp; Mechanical, SI Delhi Police &amp; CAPF, JHT, Delhi Police Head Constable &amp; Driver mocks, 21,483+ PYQs, 15 ITI trades, CBAT practice &amp; A4 PDFs`, '100% Ad-Free'],
            ['Maha Pack VIP', '₹149 / 18 Months', 'Separate VIP pack (not included in Pass Pro): unlimited AI Trick Tutor + crash PDFs', '100% Ad-Free'],
          ]
        )}
        ${faqStaticHtml(pricingFaqs(meta.passProPrice, meta.passProValidityDays))}
        <p>Digital delivery activated immediately online with zero shipping fees. See <a href="/shipping-policy">Digital Delivery Policy</a>, <a href="/refund-policy">Refund Policy</a>, and <a href="/contact-us">Student Support</a> for UPI or Razorpay billing assistance.</p>
      </section>`;
  } else if (route.routeKey === 'guides') {
    const guides = getAllStudyGuides();
    mainInner = `
      <article>
        <h1>Railway Exam Syllabi, Formula Handbooks &amp; Study Guides</h1>
        <p>${escapeHtml(route.description)}</p>
        ${guides
          .map(
            (g) => `<section style="margin-top:18px;padding-bottom:14px;border-bottom:1px solid #1e293b;">
              <h2><a href="${escapeHtml(g.path)}" style="color:#5eead4;text-decoration:none;">${escapeHtml(g.title)}</a></h2>
              <p><strong>${escapeHtml(g.category)}</strong> • ${escapeHtml(g.readTime)} • Updated ${escapeHtml(g.updatedAt)}</p>
              <p>${escapeHtml(g.description)}</p>
            </section>`
          )
          .join('\n')}
      </article>`;
  } else if (isStudyGuideRoute(route.routeKey)) {
    const g = getStudyGuideBySlug(extractGuideSlug(route.routeKey));
    const allGuides = getAllStudyGuides();
    if (g) {
      mainInner = `
        <article>
          <p><a href="/guides" style="color:#5eead4;">← All Railway Study Guides</a></p>
          <h1>${escapeHtml(g.title)}</h1>
          <p><strong>${escapeHtml(g.category)}</strong> • ${escapeHtml(g.readTime)} • Updated ${escapeHtml(g.updatedAt)}</p>
          <p>${escapeHtml(g.description)}</p>
          ${renderGuideSectionsHtml(g.sections)}
          <section style="margin-top:24px;padding:16px;border:1px solid #1e293b;border-radius:14px;background:#0f172a;">
            <h2>Verify Official RRB Answer Key &amp; Expected Shift Cutoff</h2>
            <p>Already appeared for this Railway CBT exam? Paste your Digialm Response Sheet URL or saved .HTML file for instant negative-marking calculation, multi-shift normalization rank, and 21-zone safety verdict:</p>
            <ul>
              <li><a href="/tools/rrb-answer-key-calculator" style="color:#5eead4;">RRB Unified Digialm Answer Key &amp; Live Shift Rank Checker</a></li>
              <li><a href="/tools/rrb-alp-answer-key-calculator" style="color:#5eead4;">RRB ALP CBT-1 &amp; CBT-2 (+ Trade Part B) Score Calculator</a></li>
              <li><a href="/tools/rrb-ntpc-answer-key-calculator" style="color:#5eead4;">RRB NTPC Graduate &amp; UG CBT-1 Answer Key Rank Predictor</a></li>
              <li><a href="/tools/rrb-group-d-answer-key-calculator" style="color:#5eead4;">RRB Group D Level-1 Score &amp; PET Shortlist Checker</a></li>
              <li><a href="/tools/rrb-technician-je-answer-key-calculator" style="color:#5eead4;">RRB Technician Grade I/III &amp; JE Answer Key Calculator</a></li>
              <li><a href="/rrb" style="color:#5eead4;">All 21 Official RRB Regional Portals &amp; Zone Cutoffs</a></li>
            </ul>
          </section>
          <section style="margin-top:26px;">
            <h2>More Railway Preparation Guides</h2>
            <ul>
              ${allGuides
                .filter((x) => x.slug !== g.slug)
                .map((x) => `<li><a href="${escapeHtml(x.path)}" style="color:#5eead4;">${escapeHtml(x.title)}</a></li>`)
                .join('\n')}
            </ul>
          </section>
        </article>`;
    }
  } else if (route.routeKey === 'syllabus') {
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:20px;">
          <h2>All 8 Railway Recruitment Pipelines (2025–2026 CEN Notifications)</h2>
          ${renderHtmlTable(
            ['Exam Name', 'Total Vacancies', 'Pay Scale', 'Age Limit', 'Stages / Pattern'],
            RAILWAY_SYLLABUS.map((ex) => [
              ex.name,
              ex.totalVacancies,
              ex.payScale,
              ex.ageLimit,
              (ex.stages || []).map((s) => s.stageName).join(' → '),
            ])
          )}
        </section>
        <section style="margin-top:20px;">
          <h2>Detailed Exam Blueprints &amp; Medical Rules</h2>
          <ul>
            <li><a href="/rrb-ntpc" style="color:#5eead4;">RRB NTPC CBT-1 &amp; CBT-2 Pattern, Syllabus &amp; Mock Tests</a></li>
            <li><a href="/rrb-alp" style="color:#5eead4;">RRB ALP CBT-1 &amp; CBT-2 Pattern, Syllabus &amp; Mock Tests</a></li>
            <li><a href="/guides/rrb-alp-syllabus-medical-cbat" style="color:#5eead4;">RRB ALP CEN 01/2026 Complete Guide: 14,627 Vacancies, A-1 Vision &amp; 5 CBAT Batteries</a></li>
            <li><a href="/guides/rrb-ntpc-ug-graduate-exam-guide" style="color:#5eead4;">RRB NTPC UG &amp; Graduate Level Complete Pattern &amp; Post-Wise Breakup</a></li>
            <li><a href="/guides/rrb-group-d-level1-rpf-guide" style="color:#5eead4;">RRB Group D (22,195 Vacancies) &amp; RPF Syllabus Guide</a></li>
            <li><a href="/guides/rrb-technician-je-exam-guide" style="color:#5eead4;">RRB Technician Grade I/III &amp; RRB JE CBT Syllabus Guide</a></li>
          </ul>
        </section>
      </article>`;
  } else if (route.routeKey === 'super-coaching') {
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:20px;">
          <h2>NCERT Class 9 &amp; 10 Complete 26-Chapter Bilingual Science Index</h2>
          <ul>
            ${NCERT_SEO_CHAPTERS.map(
              (c) => `<li><a href="${escapeHtml(c.path)}" style="color:#5eead4;">${escapeHtml(c.classLabel)} ${escapeHtml(c.subjectLabel)} Ch ${c.chapterNumber}: ${escapeHtml(c.titleEn)} (${escapeHtml(c.titleHi)})</a> — ${c.pyqHits}+ RRB PYQs</li>`
            ).join('\n')}
          </ul>
        </section>
        <section style="margin-top:20px;">
          <h2>Railway Mathematics Mastery Curriculum (Active Masterclasses &amp; Track Roadmap)</h2>
          ${renderHtmlTable(
            ['Ch #', 'Chapter Name', 'Track', 'Status'],
            MATHS_CHAPTER_CATALOG.map((m) => [
              `Ch ${m.chapterNumber}`,
              m.taxonomyChapterName || m.id,
              m.trackId,
              m.status === 'live' ? 'LIVE Multi-Method Solved PYQs + SVG Labs' : 'Included Upcoming Release',
            ])
          )}
        </section>
        <p>Read downloadable formula reference guides: <a href="/guides/physics-chemistry-railway-formulas" style="color:#5eead4;">Physics &amp; Chemistry Formulas</a> and <a href="/guides/maths-reasoning-railway-formulas" style="color:#5eead4;">Maths &amp; Reasoning Formulas</a>.</p>
      </article>`;
  } else if (route.routeKey === 'notes') {
    const groups = [
      { title: 'Class 9 NCERT Science Chapters (New 2026–27 Edition)', list: NCERT_SEO_CHAPTERS.filter((c) => c.classId === 'class9') },
      { title: 'Class 10 NCERT Science Chapters (Board + Railway Core)', list: NCERT_SEO_CHAPTERS.filter((c) => c.classId === 'class10') },
    ];
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${groups
          .map(
            (grp) => `<section style="margin-top:22px;">
              <h2>${escapeHtml(grp.title)}</h2>
              <ul>
                ${grp.list
                  .map(
                    (c) => `<li style="margin-bottom:10px;"><a href="${escapeHtml(c.path)}" style="color:#5eead4;font-weight:700;">${escapeHtml(c.subjectLabel)} Ch ${c.chapterNumber}: ${escapeHtml(c.titleEn)} (${escapeHtml(c.titleHi)})</a> — ${c.pyqHits}+ RRB PYQs • ${escapeHtml(c.taglineEn)}</li>`
                  )
                  .join('\n')}
              </ul>
            </section>`
          )
          .join('\n')}
        <p style="margin-top:20px;">Also explore <a href="/tools/ncert-chapter-quiz" style="color:#5eead4;">NCERT 26-Chapter PYQ Quizzer</a> and <a href="/free-pdfs" style="color:#5eead4;">Free Printable Science PDFs</a>.</p>
      </article>`;
  } else if (isStudyPlanRoute(route.routeKey)) {
    const plan = getStudyPlanBySlug(extractStudyPlanSlug(route.routeKey));
    const hi = route.routeKey.startsWith('hi/');
    const faqs = studyPlanFaqs(plan, hi ? 'hi' : 'en');
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="${hi ? '/hi' : '/'}" style="color:#1D6FB8;">${hi ? 'होम' : 'Home'}</a> › <a href="${hi ? `/hi/${plan.examRoute}` : plan.examHref}" style="color:#1D6FB8;">${escapeHtml(plan.nameEn)}</a> › ${hi ? '30-दिन अध्ययन योजना' : '30-Day Study Plan'}</p>
        <h1 style="color:#102A43;">${hi ? `${escapeHtml(plan.nameHi)} 30-दिन अध्ययन योजना` : `${escapeHtml(plan.nameEn)} 30-Day Study Plan`}</h1>
        <p>${hi ? 'यह सुझाई गई दोहराव योजना सिलेबस और पिछले वर्षों के प्रश्नों के अध्याय-भार पर आधारित है — सबसे ज़्यादा पूछे जाने वाले अध्याय पहले। यह आधिकारिक कार्यक्रम नहीं है; परीक्षा तारीख़ के लिए RRB नोटिफिकेशन देखें।' : 'A suggested day-by-day revision plan built from the syllabus and previous-year chapter weightage — highest-volume chapters first. This is not an official schedule; check the RRB notification for exam dates.'}</p>
        <p>${escapeHtml(hi ? plan.patternHi : plan.patternEn)}</p>
        ${plan.days.map((d) => `
        <section style="margin-top:18px;border-top:1px solid #EEF1F4;padding-top:12px;">
          <h2 style="color:#102A43;font-size:17px;">${hi ? `दिन ${d.day}` : `Day ${d.day}`}: ${escapeHtml(hi ? d.focusHi : d.focusEn)}</h2>
          <ul>${(hi ? d.tasksHi : d.tasksEn).map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
          <p>${d.links.map((l) => `<a href="${escapeHtml(l.href)}" style="color:#1D6FB8;font-weight:600;margin-right:14px;">${escapeHtml(hi ? l.labelHi || l.label : l.label)}</a>`).join('')}</p>
        </section>`).join('\n')}
        <section style="margin-top:24px;">
          <h2 style="color:#102A43;">${hi ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently asked questions'}</h2>
          ${faqs.map((f) => `<details style="border-top:1px solid #EEF1F4;padding:10px 0;"><summary><strong>${escapeHtml(f.q)}</strong></summary><p>${escapeHtml(f.a)}</p></details>`).join('\n')}
        </section>
      </article>`;
  } else if (isNotesCategoryRoute(route.routeKey)) {
    const cat = getNotesCategoryBySlug(extractNotesCategorySlug(route.routeKey));
    const others = NOTES_CATEGORIES.filter((c) => c.slug !== cat.slug);
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="/" style="color:#1D6FB8;">Home</a> › <a href="/notes" style="color:#1D6FB8;">Notes</a> › ${escapeHtml(cat.name)} Notes</p>
        <h1 style="color:#102A43;">${escapeHtml(cat.name)} Notes for Railway Exams</h1>
        <p>${escapeHtml(cat.nameHi)} · ${cat.count} study items</p>
        <p>${escapeHtml(cat.blurb)}</p>
        <p>
          <a href="/mock-tests" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#C24E0A;color:#ffffff;">Free mock tests</a>
          <a href="/pyq-explorer" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">21,483+ PYQ bank</a>
          <a href="/tools/rrb-answer-key-calculator" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">Answer key checker</a>
          <a href="/free-pdfs" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">Free formula PDF sheets</a>
          <a href="/daily-quiz" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">Daily quiz</a>
        </p>
        <section style="margin-top:24px;">
          <h2 style="color:#102A43;">All ${escapeHtml(cat.name)} notes &amp; guides (${cat.count})</h2>
          <ul>
            ${cat.items.map((item) => `<li style="margin-bottom:8px;"><a href="${escapeHtml(item.href)}" style="color:#1D6FB8;font-weight:600;">${escapeHtml(item.title)}</a> — ${escapeHtml(item.subtitle)}</li>`).join('\n')}
          </ul>
        </section>
        <section style="margin-top:24px;">
          <h2 style="color:#102A43;">Practise ${escapeHtml(cat.name)} PYQs</h2>
          <ul>
            ${cat.pyqLinks.map((l) => `<li><a href="${escapeHtml(l.href)}" style="color:#1D6FB8;">${escapeHtml(l.label)}</a></li>`).join('\n')}
          </ul>
          <h3 style="color:#102A43;">Other subject notes</h3>
          <ul>
            ${others.map((c) => `<li><a href="${c.path}" style="color:#1D6FB8;">${escapeHtml(c.name)} notes (${c.count})</a></li>`).join('\n')}
          </ul>
        </section>
        <section style="margin-top:24px;">
          <h2 style="color:#102A43;">Frequently asked questions</h2>
          ${notesCategoryFaqs(cat).map((f) => `<details style="border-top:1px solid #EEF1F4;padding:10px 0;"><summary><strong>${escapeHtml(f.q)}</strong></summary><p>${escapeHtml(f.a)}</p></details>`).join('\n')}
        </section>
      </article>`;
  } else if (isNcertNotesRoute(route.routeKey)) {
    const noteMeta = getNcertSeoBySlug(extractNcertNoteSlug(route.routeKey));
    const chapterData = noteMeta ? extra.ncertDataMap?.get(noteMeta.chapterId) : null;
    if (noteMeta) {
      const quickBullets = (chapterData?.quickRevision60Sec || []).map((item) =>
        cleanReadableText(pickLocalized(item, 'en'))
      );
      const quickBulletsHi = (chapterData?.quickRevision60Sec || []).map((item) =>
        cleanReadableText(pickLocalized(item, 'hi'))
      );
      const secTitles = (chapterData?.sections || []).map((s) => ({
        en: cleanReadableText(pickLocalized(s.title, 'en')),
        hi: cleanReadableText(pickLocalized(s.title, 'hi')),
        tag: cleanReadableText(pickLocalized(s.summaryTag, 'en')),
      }));
      const traps = (chapterData?.confusionBreakers || []).map((cb) => {
        const norm = normalizeConfusionBreaker(cb);
        return [
          cleanReadableText(pickLocalized(norm.heading, 'en')),
          cleanReadableText(pickLocalized(norm.leftCard, 'en')),
          cleanReadableText(pickLocalized(norm.rightCard, 'en')),
        ];
      });
      const samplePyqs = (chapterData?.pyqBank || chapterData?.pyqs || []).slice(0, 6);
      const siblingNotes = NCERT_SEO_CHAPTERS.filter(
        (n) => n.chapterId !== noteMeta.chapterId && (n.classId === noteMeta.classId || n.subjectId === noteMeta.subjectId)
      ).slice(0, 8);

      mainInner = `
        <article>
          <p><a href="/notes" style="color:#5eead4;">← All 26 NCERT Class 9 &amp; 10 Science Chapters</a> | <a href="/super-coaching" style="color:#5eead4;">Open Interactive Visual Labs</a></p>
          <h1>NCERT ${escapeHtml(noteMeta.classLabel)} ${escapeHtml(noteMeta.subjectLabel)} Chapter ${noteMeta.chapterNumber}: ${escapeHtml(noteMeta.titleEn)} (${escapeHtml(noteMeta.titleHi)})</h1>
          <p>${escapeHtml(noteMeta.taglineEn)}</p>
          <p>${escapeHtml(noteMeta.taglineHi)}</p>
          ${chapterData?.weightageBars?.length ? `<section style="margin-top:20px;">
            <h2>Railway CBT Exam Weightage Breakdown (${noteMeta.pyqHits}+ PYQ Hits)</h2>
            ${renderHtmlTable(
              ['Topic Area', 'Estimated Chapter Weightage'],
              chapterData.weightageBars.map((w) => [cleanReadableText(pickLocalized(w.label, 'en')), `${w.pct}%`])
            )}
          </section>` : ''}
          ${quickBullets.length ? `<section style="margin-top:20px;">
            <h2>60-Second Rapid Revision Highlights (English &amp; Hindi)</h2>
            <ul>${quickBullets.map((b, idx) => `<li>${escapeHtml(b)}${quickBulletsHi[idx] ? `<br/><span style="color:#94a3b8;">${escapeHtml(quickBulletsHi[idx])}</span>` : ''}</li>`).join('\n')}</ul>
          </section>` : ''}
          ${secTitles.length ? `<section style="margin-top:20px;">
            <h2>Complete Chapter Sections Covered</h2>
            <ol>${secTitles.map((s) => `<li><strong>${escapeHtml(s.en)}</strong> (${escapeHtml(s.hi)})${s.tag ? ` — ${escapeHtml(s.tag)}` : ''}</li>`).join('\n')}</ol>
          </section>` : ''}
          ${traps.length ? `<section style="margin-top:20px;">
            <h2>Common RRB Exam Traps &amp; Confusion Breakers</h2>
            ${renderHtmlTable(['Concept Pair / Trap', 'Key Fact / Truth', 'Common Exam Trap / Contrast'], traps)}
          </section>` : ''}
          ${samplePyqs.length ? `<section style="margin-top:20px;">
            <h2>Verified Railway Previous Year Questions (RRB ALP / Group D / NTPC / Technician)</h2>
            ${samplePyqs
              .map((q, idx) => {
                const qEn = cleanReadableText(pickLocalized(q.question, 'en'));
                const qHi = cleanReadableText(pickLocalized(q.question, 'hi'));
                const ans = Array.isArray(q.options?.en) ? cleanReadableText(q.options.en[q.correctIndex]) : '';
                const sol = cleanReadableText(pickLocalized(q.solution || q.explanation, 'en'));
                return `<div style="margin:12px 0;padding:12px;border:1px solid #1e293b;border-radius:8px;">
                  <p><strong>Q${idx + 1} (${escapeHtml(q.examTag || 'RRB PYQ')}):</strong> ${escapeHtml(qEn)}</p>
                  ${qHi ? `<p style="color:#cbd5e1;">${escapeHtml(qHi)}</p>` : ''}
                  <p style="color:#5eead4;"><strong>Answer:</strong> ${escapeHtml(ans)}${sol ? ` — ${escapeHtml(sol)}` : ''}</p>
                </div>`;
              })
              .join('\n')}
          </section>` : ''}
          <section style="margin-top:22px;">
            <h2>Related NCERT Class 9 &amp; 10 Science Chapter Notes</h2>
            <ul>
              ${siblingNotes.map((s) => `<li><a href="${escapeHtml(s.path)}" style="color:#5eead4;">${escapeHtml(s.classLabel)} ${escapeHtml(s.subjectLabel)} Ch ${s.chapterNumber}: ${escapeHtml(s.titleEn)}</a></li>`).join('\n')}
            </ul>
          </section>
        </article>`;
    }
  } else if (route.routeKey === 'rrb') {
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="/" style="color:#1D6FB8;">Home</a> › RRB Zones</p>
        <h1 style="color:#102A43;">All 21 RRB Zones — Official Websites, Cutoffs &amp; Notices</h1>
        <p>Choose your Railway Recruitment Board to open its official website link, see its competition level, and check expected safe-score benchmarks for ALP, NTPC and Group D.</p>
        <section style="margin-top:20px;">
          <h2 style="color:#102A43;">All 21 Railway Recruitment Boards — Official Links, Regions &amp; Safe Cutoff Hubs</h2>
          <ul>
            ${RRB_ZONE_SEO_ENTRIES.map(
              (z) => `<li style="margin-bottom:10px;"><a href="${escapeHtml(z.path)}" style="color:#1D6FB8;font-weight:700;">${escapeHtml(z.name)} (${escapeHtml(z.code)})</a> — ${escapeHtml(z.railwayZone)} (${escapeHtml(z.states)}) • Competition: ${escapeHtml(z.competition)} • Official: <a href="${escapeHtml(z.officialUrl)}" rel="noopener noreferrer" style="color:#1D6FB8;">${escapeHtml(z.officialUrl)}</a></li>`
            ).join('\n')}
          </ul>
        </section>
      </article>`;
  } else if (isRrbZoneRoute(route.routeKey)) {
    const zone = getRrbZoneSeoBySlug(extractRrbZoneSlug(route.routeKey));
    if (zone) {
      const cutoffRows = ZONE_SEO_CUTOFF_TRACKS.map((tr) => {
        const bm = getCutoffBenchmark(tr.test, zone.code);
        return [
          tr.label,
          tr.test.maxMarks,
          ...CUTOFF_CATEGORIES.map((cat) => bm.cutoffs?.[cat] ?? '-'),
        ];
      });
      const directNotices = matchNoticesForZone(extra.liveNotices || [], zone);
      // Only this zone's own notices — never other zones' (Ranchi bug fix).
      const displayNotices = directNotices.slice(0, 8);
      const zoneFaqs = buildZoneStaticFaqs(zone, cutoffRows[0]?.[2] ?? zone.expectedCutoff, cutoffRows[5]?.[2] ?? 62);
      const lightTable = (headers, rows) =>
        `<div style="overflow-x:auto;margin:12px 0;"><table style="width:100%;border-collapse:collapse;border:1px solid #DFE3E8;font-size:15px;"><thead><tr style="background:#F7F8FA;color:#102A43;">${headers.map((h) => `<th style="padding:8px 10px;border:1px solid #DFE3E8;text-align:left;">${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td style="padding:8px 10px;border:1px solid #DFE3E8;vertical-align:top;">${escapeHtml(String(c ?? ''))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

      mainInner = `
        <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
          <p style="margin-top:0;"><a href="/" style="color:#1D6FB8;">Home</a> › <a href="/rrb" style="color:#1D6FB8;">RRB Zones</a> › ${escapeHtml(zone.name)} (${escapeHtml(zone.code)})</p>
          <h1 style="color:#102A43;">${zone.code === 'MAS' ? 'RRB Chennai NTPC Admit Card &amp; City Slip 2026 — Exam Dates, Result, Cutoff, Free Mock' : `${escapeHtml(zone.name)} (${escapeHtml(zone.code)}) — Official Website, Notice Today 2026: Vacancy, Admit Card, Result &amp; Cutoff`}</h1>
          <p>${escapeHtml(zone.name)} is the Railway Recruitment Board for ${escapeHtml(zone.railwayZone)} covering ${escapeHtml(zone.states)}. Get instant zone notice alerts, verified official portal links, category-wise safe-score benchmarks for ALP, NTPC, Technician and Group D, plus free bilingual CBT mocks and PYQs without login.</p>
          <p>
            <a href="https://t.me/RRB_Alerts_Official" rel="noopener noreferrer" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#C24E0A;color:#ffffff;">Get Free ${escapeHtml(zone.code)} Notice Alerts</a>
            <a href="/mock-tests" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#102A43;color:#ffffff;">Attempt a Free CBT Mock</a>
            <a href="${escapeHtml(zone.officialUrl)}" rel="noopener noreferrer" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">Official ${escapeHtml(zone.code)} Portal</a>
            <a href="/daily-quiz" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">Today's Daily Quiz</a>
          </p>
          <section style="margin-top:18px;border:1px solid #F0C9A8;background:#FFF7EF;border-radius:8px;padding:16px;">
            <h2 style="color:#102A43;margin-top:0;">NTPC CBT-1 Exam Update — At a Glance (Updated on 22 Dec 2026)</h2>
            <ul>
              <li><strong>Graduate CBT-1 exam (CEN 06/2026):</strong> 23, 24, 28, 29, 30, 31 December 2026 (tentative schedule)</li>
              <li><strong>City intimation slip:</strong> Out for all six exam dates (31 December slip live 21 December)</li>
              <li><strong>Admit card (e-call letter):</strong> Out for the 23 December exam (reported 19 December) and 24 December exam (reported 20 December) — download from the official RRB login; later dates about 4 days before each exam</li>
              <li><strong>At the exam centre:</strong> Carry your original Aadhaar (keep it unlocked) — Aadhaar-linked biometric is done before entry</li>
              <li><strong>Sectional time limit:</strong> There is no sectional time limit in the actual CBT-1</li>
              <li><strong>UG CBT-1 (CEN 07/2026):</strong> 2, 4, 5, 6, 7, 8, 9, 11 January 2027 (tentative)</li>
            </ul>
            <p><a href="/tools/rrb-admit-card-links" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">City Slip &amp; Admit Card Links</a><a href="/mock-tests?exam=ntpc-grad" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">Free NTPC Mock Test</a></p>
            <p>Cutoff figures on this page are <strong>expected safe-score benchmarks</strong> for preparation targets, while the Answer Key Checker shows a <strong>live estimate from actual response-sheet scores</strong> — that is why the two numbers can differ. Neither is the official cutoff; ${escapeHtml(zone.name)} publishes the official cutoff with the result.</p>
          </section>
          <ul>
            <li><strong>Official Website:</strong> <a href="${escapeHtml(zone.officialUrl)}" rel="noopener noreferrer" style="color:#1D6FB8;">${escapeHtml(zone.officialUrl)}</a></li>
            <li><strong>Railway Zone:</strong> ${escapeHtml(zone.railwayZone)}</li>
            <li><strong>States / Coverage:</strong> ${escapeHtml(zone.states)}</li>
            <li><strong>Competition Tier:</strong> ${escapeHtml(zone.competition)}</li>
          </ul>
          <section style="margin-top:22px;">
            <h2 style="color:#102A43;">Prepare for exams recruited through ${escapeHtml(zone.name)}</h2>
            <ul>
              <li><a href="/rrb-ntpc" style="color:#1D6FB8;">NTPC pattern &amp; syllabus</a> · <a href="/mock-tests?exam=ntpc-grad" style="color:#1D6FB8;">NTPC Graduate mock tests</a> · <a href="/mock-tests?exam=ntpc-ug" style="color:#1D6FB8;">NTPC UG (12th) mock tests</a> · <a href="/rrb-ntpc-cutoff" style="color:#1D6FB8;">NTPC expected cutoff</a></li>
              <li><a href="/rrb-alp" style="color:#1D6FB8;">ALP pattern &amp; syllabus</a> · <a href="/mock-tests?exam=alp" style="color:#1D6FB8;">ALP mock tests</a> · <a href="/rrb-alp-cutoff" style="color:#1D6FB8;">ALP expected cutoff</a></li>
              <li><a href="/rrb-group-d" style="color:#1D6FB8;">Group D pattern &amp; syllabus</a> · <a href="/mock-tests?exam=groupd" style="color:#1D6FB8;">Group D mock tests</a> · <a href="/rrb-group-d-cutoff" style="color:#1D6FB8;">Group D expected cutoff</a></li>
              <li><a href="/pyq-explorer" style="color:#1D6FB8;">Topic-wise previous-year questions (PYQs)</a> · <a href="/daily-quiz" style="color:#1D6FB8;">Today's daily quiz (10 questions)</a></li>
              <li><a href="/tools/rrb-admit-card-links" style="color:#1D6FB8;">Admit card download links for all 21 zones</a> · <a href="/cutoff-predictor" style="color:#1D6FB8;">Cutoff predictor from real answer-key scores</a></li>
            </ul>
          </section>
          <section style="margin-top:22px;">
            <h2 style="color:#102A43;">${escapeHtml(zone.name)} Expected Safe Cutoff Benchmarks</h2>
            <p>Category-wise (UR / OBC / EWS / SC / ST) safe-score targets at this zone's ${escapeHtml(zone.competition)} competition level. These are <strong>expected benchmarks (estimates)</strong> for preparation, not official RRB cutoffs.</p>
            ${lightTable(['Exam Stage', 'Max Marks', ...CUTOFF_CATEGORIES], cutoffRows)}
            <p style="color:#68707A;font-size:13px;">ALP CBT-2 Part B (ITI trade test) has a fixed official qualifying rule of 35% for all zones and categories.</p>
          </section>
          ${displayNotices.length ? `<section style="margin-top:22px;">
            <h2 style="color:#102A43;">${escapeHtml(zone.name)} Latest Notices</h2>
            <ul>
              ${displayNotices.map((n) => `<li><strong>[${escapeHtml(n.source || 'RRB')}${n.cen ? ` • CEN ${escapeHtml(n.cen)}` : ''}]</strong> ${escapeHtml(n.headline)} (${escapeHtml(n.published || '')})</li>`).join('\n')}
            </ul>
          </section>` : ''}
          <section style="margin-top:22px;">
            <h2 style="color:#102A43;">Check your ${escapeHtml(zone.name)} answer key score</h2>
            <p>After your exam, paste your Digialm answer key URL to check your score and zone rank for ${escapeHtml(zone.code)}:</p>
            <ul>
              <li><a href="/tools/rrb-alp-answer-key-calculator" style="color:#1D6FB8;">ALP CBT-1/2 (${escapeHtml(zone.code)})</a></li>
              <li><a href="/tools/rrb-ntpc-answer-key-calculator" style="color:#1D6FB8;">NTPC Grad/UG (${escapeHtml(zone.code)})</a></li>
              <li><a href="/tools/rrb-group-d-answer-key-calculator" style="color:#1D6FB8;">Group D Level-1 (${escapeHtml(zone.code)})</a></li>
              <li><a href="/tools/rrb-technician-je-answer-key-calculator" style="color:#1D6FB8;">Technician / JE (${escapeHtml(zone.code)})</a></li>
              <li><a href="/tools/rrb-answer-key-calculator" style="color:#1D6FB8;">All-in-one answer key checker</a></li>
              <li><a href="/tools/rrb-cutoff-competition-archive" style="color:#1D6FB8;">Compare all zones' cutoffs</a></li>
            </ul>
          </section>
          <section style="margin-top:22px;">
            <h2 style="color:#102A43;">${escapeHtml(zone.name)} (${escapeHtml(zone.code)}) Frequently Asked Questions</h2>
            ${zoneFaqs
              .map(
                ([q, a], i) => `<details${i === 0 ? ' open' : ''} style="border-top:1px solid #EEF1F4;padding:10px 0;">
              <summary><strong>${escapeHtml(q)}</strong></summary>
              <p>${escapeHtml(a)}</p>
            </details>`
              )
              .join('\n')}
            <p style="color:#68707A;font-size:13px;">RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards. Always verify notifications, dates and eligibility on the official ${escapeHtml(zone.name)} website linked above.</p>
          </section>
          <section style="margin-top:22px;">
            <h2 style="color:#102A43;">Explore other RRB zones</h2>
            <ul>
              ${RRB_ZONE_SEO_ENTRIES.filter((z) => z.code !== zone.code)
                .map((z) => `<li><a href="${escapeHtml(z.path)}" style="color:#1D6FB8;">${escapeHtml(z.name)} (${escapeHtml(z.code)})</a> — ${escapeHtml(z.competition)} Competition</li>`)
                .join('\n')}
            </ul>
          </section>
        </article>`;
    }
  } else if (route.routeKey === 'mock-tests') {
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:20px;">
          <h2>Official Bilingual CBT Test Series Architecture (${TEST_COUNT_LABEL} RRB + SSC GD, MTS, CGL, CHSL, Delhi Police Constable, Selection Post, Stenographer, JE Civil, Electrical &amp; Mechanical, SI Delhi Police &amp; CAPF, JHT, Delhi Police Head Constable &amp; Driver Tests)</h2>
          ${renderGroupedHtmlTable(
            ['Test Series Track', 'Paper Structure', 'Access Tier', 'Marking Pattern'],
            [
              {
                label: 'Railway Exams (RRB)',
                rows: [
                  ['RRB ALP 2026 CBT-1 (CEN 01/2026)', '9 Full Shifts (75 Qs / 60 Mins) + Subject Sectionals', 'Shift 1 Free (No Login) • Shifts 2–3 Free Login', '+1 Correct, -0.33 Negative'],
                  ['RRB ALP 2025 CBT-1 Solved Papers', '10 Official Shift Papers + Topic Sectionals', 'Shift 1 Free • Full Series via Pass Pro / Referral', '+1 Correct, -0.33 Negative'],
                  ['RRB ALP CBT-2 Part A & 15 ITI Trades', '2 Part-A Shifts (100 Qs) + 30 Technical Trade Tests', 'Part-A & Trade Shift 1 Free • 35% Trade Gauge', '+1 Correct, -0.33 Negative'],
                  ['RRB NTPC Graduate CBT-1 (CEN 06/2025 & CEN 05/2024)', '71 Official Shifts (24 Mar 2026 + 47 Jun 2025 • 355 Sectionals)', 'Shift 1 + 5 Sectionals Free per Cycle', '+1 Correct, -0.33 Negative'],
                  ['RRB NTPC UG CBT-1 (CEN 06/2024)', '57 Official Shifts (GA 40, Maths 30, Reasoning 30)', 'Shift 1 + 3 Sectionals Free', '+1 Correct, -0.33 Negative'],
                  ['RRB Group D Level-1 (CEN 09/2025)', '48 Official 100-Q Bilingual Shifts + Sectionals', 'Shift 1 + 4 Sectionals Free', '+1 Correct, -0.33 Negative'],
                  ['RRB Technician Grade III (CEN 02/2024)', '23 Full 100-Q Shifts + 92 Subject Sectionals', 'Shift 1 + 4 Sectionals Free', '+1 Correct, -0.33 Negative'],
                ],
              },
              {
                label: 'SSC Exams',
                rows: [
                  ['SSC GD Constable 2026', '60 Shifts (80 Qs / 60 Mins) + 240 Sectionals + 267 Chapter-wise', '3 Shifts + Chapter Part 1 Free', '+2 Correct, -0.25 Negative'],
                  ['SSC MTS 2025 (Held Feb 2026)', '36 Shifts (90 Qs / 90 Mins) + 72 Session + 144 Sectionals + 157 Chapter-wise', '3 Shifts + Chapter Part 1 Free', 'Session-I +3 / No Negative • Session-II +3 / -1'],
                  ['SSC CGL Tier-I 2026', '53 Shifts (100 Qs / 200 Marks) + 212 Sectionals + 233 Chapter-wise = 498 Tests', '77 Free Tests (8 Shifts Full + Sectional, Chapter Part 1)', '+2 Correct, -0.50 Negative • 15+15+15+15 Sectional Timer • Shortlisting Only'],
                  ['SSC CGL Tier-II (2022–2025 Cycles)', '13 Papers: Paper-I 8 (150 Qs) + JSO 3 + AAO 2 (100 Qs) + 44 Sectionals + 103 Chapter-wise', 'Paper-I 2025 + JSO 2024 + AAO 2023 + Chapter Part 1 + DEST Free', 'Paper-I +3 / -1 Merit 390 • JSO/AAO +2 / -0.50 Merit 590 • Computer + DEST Qualifying'],
                  ['SSC CHSL Tier-I + Tier-II', 'Tier-I 50 Shifts (469 Tests) + Tier-II PYQ Papers 2024/2023/2022 (63 Tests) + Typing Practice', '81 Free Tests + Free Typing Tool', 'Tier-I +2 / -0.50 Shortlisting • Tier-II Merit 360, +3 / -1, Computer + Typing Qualifying'],
                  ['SSC Delhi Police Constable 2025', '39 Shifts (100 Qs / 100 Marks / 90 Mins) + 165 Sectionals + 179 Chapter-wise = 383 Tests', '60 Free Tests', '+1 Correct, -0.25 Negative • GK 50 + Reasoning 25 + Numerical 15 + Computer 10 • No Sectional Timer'],
                  ['SSC Selection Post Phase-13 (2025)', '20 Papers (Matriculation 7 + Higher Secondary 7 + Graduation 6; 100 Qs / 200 Marks / 60 Mins) + 80 Sectionals + 101 Chapter-wise = 201 Tests', '61 Free Tests', '+2 Correct, -0.50 Negative • GI 25 + GA 25 + Quant 25 + English 25 (Part-D English Only) • 15+15+15+15 Sectional Timer (Current Pattern)'],
                  ['SSC Stenographer Grade C & D (2025 + 2024)', '15 Papers (2025: 9 Shifts + 2024: 6 Shifts; 200 Qs / 200 Marks / 120 Mins) + 45 Sectionals + 127 Chapter-wise = 187 Tests + Free Dictation Skill Tool', '37 Free Tests + Free Skill Tool', '+1 Correct, -0.25 Negative • Reasoning 50 + GA 50 + English 100 (Part-C English Only) • 30+30+60 Sectional Timer • Skill Test Qualifying (Grade C 100 wpm / Grade D 80 wpm)'],
                  ['SSC JE Civil + Electrical + Mechanical (Paper-I + Paper-II)', 'Civil Paper-I 12 Shifts + Electrical Paper-I 7 Shifts + Mechanical Paper-I 6 Shifts (2024/2023/2022) + Paper-II 2024 & 2023 all branches = 31 Papers + 75 Sectionals + 305 Chapter-wise = 411 Tests', '83 Free Tests', 'Paper-I +1 / -0.25 Qualifying (Reasoning 50 + GA 50 + Branch Technical 100, Single Timer) • Paper-II +3 / -1 Merit /300 (Branch Technical 100)'],
                  ['SSC SI Delhi Police & CAPF (Paper-I + Paper-II)', 'Paper-I 20 Shifts (2025: 2 genuine + 2024: 9 + 2023: 9) + Paper-II English 2023 & 2024 Cycles = 22 Papers + 88 Sectionals + 184 Chapter-wise = 294 Tests', '38 Free Tests', 'Paper-I +1 / -0.25 (Reasoning 50 + GA 50 + Quant 50 + English 50, Part-D English only) • Paper-II English 200 • 2026: Paper-I 100 sectional shortlisting, Paper-II 160/320 merit'],
                  ['SSC JHT (Combined Hindi Translators)', 'Paper-I 8 Papers (2025, 2024, 2023, 2022, 2020, 2019, 2018 Cycle, 2017) + 16 Sectionals + 82 Chapter-wise = 106 Tests + Descriptive Tool', '44 Free Tests', 'Paper-I +1 / -0.25 (General Hindi 100 Hindi only + General English 100 English only, 60+60 sectional timer) • Paper-II Descriptive 200 • Merit 50% Paper-I + 100% Paper-II'],
                  ['SSC Delhi Police Head Constable (Ministerial + AWO/TPO)', 'Ministerial 23 Shifts + AWO/TPO 6 Shifts (2022) + 145 Sectionals + 129 Chapter-wise = 303 Tests + Typing/Dictation Tool', '70 Free Tests', 'CBT +1 / -0.25 (100 Qs, 90 Mins) • Ministerial English only part • Typing/Dictation stage follows'],
                  ['SSC Delhi Police Constable (Driver)', '3 Shifts (2022) + 12 Sectionals + 14 Chapter-wise = 29 Tests', '9 Free Tests', 'CBT +1 / -0.25 (100 Qs, 90 Mins) • Road Sense & Traffic 50 Marks'],
                ],
              },
            ]
          )}
          <p>Marking is board-wise and never mixed: Railway (RRB) CBTs use +1 / -0.33; SSC GD uses +2 / -0.25; SSC MTS Session-I is qualifying with no negative marking and Session-II merit uses +3 / -1; SSC CGL Tier-I uses +2 / -0.50 with a 15+15+15+15 sectional timer and is shortlisting only; SSC CGL Tier-II Paper-I uses +3 / -1 with merit 390 and Computer + DEST qualifying, JSO/AAO use +2 / -0.50 with combined merit 590; SSC CHSL Tier-I uses +2 / -0.50 with a 15+15+15+15 sectional timer and is shortlisting only; Tier-II uses +3 / -1 with merit 360 and Computer + Typing qualifying; SSC Delhi Police Constable uses +1 / -0.25 with no sectional timer (GK &amp; Current Affairs 50, Reasoning 25, Numerical Ability 15, Computer Fundamentals 10); SSC Selection Post uses +2 / -0.50 with a 15+15+15+15 sectional timer (current pattern; Phase-13 had a single timer) and Part-D English only, separately for Matriculation, Higher Secondary and Graduation levels; SSC Stenographer Grade C &amp; D uses +1 / -0.25 with a 30+30+60 sectional timer (Reasoning 50, General Awareness 50, English 100 with Part-C English only) and a qualifying dictation skill test; SSC JE Civil, Electrical and Mechanical Paper-I uses +1 / -0.25 and is qualifying only (Reasoning 50, General Awareness 50, Branch Technical 100, single timer), Paper-II uses +3 / -1 with merit 300 (Branch Technical 100); SSC SI Delhi Police &amp; CAPF papers here use +1 / -0.25 (Paper-I Reasoning 50, General Awareness 50, Quantitative Aptitude 50, English 50 with Part-D English only; Paper-II English 200), while the 2026 pattern is Paper-I 100 questions sectional shortlisting and Paper-II 160 questions / 320 marks merit.</p>
        </section>
        <section style="margin-top:20px;">
          <h2>Official Railway Recruitment Exam Stages &amp; Passing Rules</h2>
          <p>SSC exams follow their own stages, separately from Railway: SSC GD Constable — CBT (80 questions, 160 marks), then PET/PST, medical examination and document verification. SSC MTS &amp; Havaldar — two-session CBT (Session-I qualifying, Session-II merit out of 150), then document verification; Havaldar posts also have a Physical Efficiency Test. SSC CGL — Tier-I qualifying, then Tier-II Paper-I (merit 390, Computer + DEST qualifying) and JSO Paper-II / AAO Paper-III for those posts (combined merit 590). SSC CHSL — Tier-I shortlisting (100 questions, 200 marks), then Tier-II merit out of 360 with Computer Knowledge and Typing/Skill qualifying. SSC Delhi Police Constable — one CBE (100 questions, 100 marks, 90 minutes; merit is the normalised CBE score), then PE&amp;MT and medical qualifying. SSC Selection Post — one CBE per level (Matriculation, Higher Secondary, Graduation; 100 questions, 200 marks, 60 minutes), merit is the normalised CBE score post-wise, skill test qualifying only for posts that require it. SSC Stenographer Grade C &amp; D — one CBE (200 questions, 200 marks, 120 minutes), merit is the CBE score grade-wise, then a qualifying dictation skill test (Grade C 100 wpm, Grade D 80 wpm) and document verification. SSC JE — Paper-I qualifying (200 questions, 200 marks), then Paper-II branch technical merit out of 300; Civil, Electrical and Mechanical branches live here, separate from RRB JE. SSC SI Delhi Police &amp; CAPF — Paper-I 20 shifts + Paper-II English papers here (earlier 200-question pattern); from 2026 Paper-I 100 questions sectional shortlisting, then PET/PST qualifying, then Paper-II 160 questions / 320 marks merit and medical qualifying.</p>
          ${renderHtmlTable(
            ['Exam Track', 'Official Notification', 'Total Vacancies', 'Selection Stages'],
            RAILWAY_SYLLABUS.slice(0, 6).map((ex) => [
              ex.name,
              ex.notificationNo || 'Official CEN',
              ex.totalVacancies,
              (ex.stages || []).map((s) => `${s.stageName} (${s.passPercentage || ''})`).join(' | '),
            ])
          )}
        </section>
        <section style="margin-top:18px;">
          <h2>Post-Test Analytics, Mistake Notebook &amp; Offline PDFs</h2>
          <ul>
            <li>Instant raw score with board-wise negative marking deduction analysis (RRB +1 / -0.33, SSC GD +2 / -0.25, SSC MTS Session-II +3 / -1, SSC CGL Tier-I +2 / -0.50, Tier-II Paper-I +3 / -1, SSC CHSL Tier-I +2 / -0.50, Tier-II +3 / -1, SSC Delhi Police Constable +1 / -0.25, SSC Selection Post +2 / -0.50, SSC Stenographer +1 / -0.25, SSC JE Paper-I +1 / -0.25 qualifying and Paper-II +3 / -1 merit 300, SSC SI Delhi Police &amp; CAPF +1 / -0.25 papers with 2026 Paper-II 160/320 merit), accuracy percentage, and per-question speed radar.</li>
            <li>Mistake Notebook automatic capture with SM-2 Spaced Repetition (Day 1 → Day 3 → Day 7 → Day 21) CBT re-tests.</li>
            <li>Printable bilingual A4 Shift PDF exports and <a href="/guides/21-rrb-zones-expected-cutoff-guide" style="color:#5eead4;">Zone-Wise Expected Cutoff Benchmarks</a>.</li>
          </ul>
        </section>
        ${faqStaticHtml(MOCK_TESTS_FAQS)}
      </article>`;
  } else if (route.routeKey === 'pyq-explorer') {
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:20px;">
          <h2>5-Level Structured PYQ Filtering &amp; Custom Mini-CBT Generator</h2>
          <p>Browse 21,483+ official bilingual Railway previous year questions sorted step-by-step across Exam → Recruitment Cycle → Subject (Mathematics, General Science, Reasoning, General Awareness, Basic Science &amp; Engg) → Chapter → Topic.</p>
          <ul>
            <li>Launch custom 10, 15, or 25-question timed Mini CBT drills on any weak chapter.</li>
            <li>Star doubtful PYQs for instant cloud-synced bookmark revision across desktop and mobile.</li>
            <li>Sync wrong answers automatically into your Mistake Notebook for targeted Day 1 / Day 3 / Day 7 / Day 21 recall drills.</li>
          </ul>
        </section>
        <section style="margin-top:20px;">
          <h2>Quick Maths &amp; Science Formula Highlights</h2>
          ${renderHtmlTable(
            ['Subject', 'High-Yield Topic', 'Sample Golden Tip'],
            [
              ...CHEATSHEETS_DATA.physics.map((p) => ['Physics', p.topic, p.examTip]),
              ...CHEATSHEETS_DATA.chemistry.map((c) => ['Chemistry', c.topic, c.examTip]),
              ...CHEATSHEETS_DATA.maths.map((m) => ['Mathematics', m.topic, m.examTip]),
            ]
          )}
        </section>
      </article>`;
  } else if (route.routeKey === 'hi') {
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><strong>हिंदी</strong> | <a href="/" style="color:#1D6FB8;">English</a></p>
        <h1 style="color:#102A43;">रेलवे परीक्षा की तैयारी हिंदी में — मॉक टेस्ट, PYQ और डेली क्विज़</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:22px;">
          <h2 style="color:#102A43;">परीक्षा चुनें</h2>
          <ul>
            <li><a href="/hi/rrb-ntpc" style="color:#1D6FB8;">RRB NTPC — CBT-1 और CBT-2 पैटर्न, सिलेबस और मॉक टेस्ट</a></li>
            <li><a href="/hi/rrb-alp" style="color:#1D6FB8;">RRB ALP — CBT-1 और CBT-2 पैटर्न, सिलेबस और मॉक टेस्ट</a></li>
            <li><a href="/hi/rrb-group-d" style="color:#1D6FB8;">RRB Group D (Level-1) — CBT पैटर्न, सिलेबस और मॉक टेस्ट</a></li>
            <li><a href="/hi/rrb-rpf" style="color:#1D6FB8;">RPF SI और Constable — CBT पैटर्न, सिलेबस और प्रैक्टिस सेट</a></li>
            <li><a href="/hi/rrb-technician" style="color:#1D6FB8;">RRB Technician Grade I और III — CBT पैटर्न, सिलेबस और मॉक टेस्ट</a></li>
            <li><a href="/hi/rrb-je" style="color:#1D6FB8;">RRB JE (Junior Engineer) — CBT-1 और CBT-2 पैटर्न, सिलेबस और प्रैक्टिस सेट</a></li>
            <li><a href="/hi/daily-quiz" style="color:#1D6FB8;">रोज़ का डेली क्विज़ (10 प्रश्न)</a></li>
          </ul>
          <h3 style="color:#102A43;">SSC परीक्षाएँ (अलग बोर्ड)</h3>
          <ul>
            <li><a href="/hi/ssc-gd" style="color:#1D6FB8;">SSC GD कांस्टेबल — पैटर्न, सिलेबस और पिछले वर्ष के मॉक टेस्ट</a></li>
            <li><a href="/hi/ssc-mts" style="color:#1D6FB8;">SSC MTS — पैटर्न, सिलेबस और पिछले वर्ष के मॉक टेस्ट</a></li>
            <li><a href="/hi/ssc-cgl-tier-1" style="color:#1D6FB8;">SSC CGL Tier-I — 53 शिफ्ट मॉक टेस्ट</a></li>
            <li><a href="/hi/ssc-cgl-tier-2" style="color:#1D6FB8;">SSC CGL Tier-II — Paper-I, JSO, AAO और DEST मॉक टेस्ट</a></li>
            <li><a href="/hi/ssc-chsl" style="color:#1D6FB8;">SSC CHSL (Tier-I + Tier-II) — 886 मॉक टेस्ट व टाइपिंग अभ्यास</a></li>
            <li><a href="/hi/ssc-delhi-police-constable" style="color:#1D6FB8;">SSC Delhi Police Constable — 39 शिफ्ट, 383 मॉक टेस्ट</a></li>
            <li><a href="/hi/ssc-selection-post" style="color:#1D6FB8;">SSC Selection Post — Phase-13 के 20 पेपर, 201 मॉक टेस्ट</a></li>
            <li><a href="/hi/ssc-stenographer" style="color:#1D6FB8;">SSC Stenographer Grade C व D — 2025 + 2024 के 15 पेपर, 187 मॉक टेस्ट + मुफ़्त डिक्टेशन स्किल टूल</a></li>
            <li><a href="/hi/ssc-je" style="color:#1D6FB8;">SSC JE Civil, Electrical व Mechanical — Paper-I 25 शिफ्ट + Paper-II 2024 व 2023, 411 मॉक टेस्ट</a></li>
            <li><a href="/hi/ssc-si-delhi-police-capf" style="color:#1D6FB8;">SSC SI Delhi Police व CAPF — Paper-I 20 शिफ्ट + Paper-II, 294 मॉक टेस्ट</a></li>
            <li><a href="/tools/ssc-gd-answer-key-calculator" style="color:#1D6FB8;">SSC GD आंसर की स्कोर चेकर</a> · <a href="/tools/ssc-mts-answer-key-calculator" style="color:#1D6FB8;">SSC MTS आंसर की स्कोर चेकर</a> · <a href="/tools/ssc-cgl-answer-key-calculator" style="color:#1D6FB8;">SSC CGL आंसर की स्कोर चेकर</a> · <a href="/tools/ssc-chsl-answer-key-calculator" style="color:#1D6FB8;">SSC CHSL आंसर की स्कोर चेकर</a> · <a href="/tools/ssc-delhi-police-constable-answer-key-calculator" style="color:#1D6FB8;">SSC Delhi Police Constable आंसर की स्कोर चेकर</a> · <a href="/tools/ssc-cgl-dest-typing-test" style="color:#1D6FB8;">SSC CGL DEST टाइपिंग अभ्यास</a></li>
          </ul>
        </section>
        <section style="margin-top:22px;">
          <h2 style="color:#102A43;">अभ्यास शुरू करें और सरकारी भर्ती विवरण देखें</h2>
          <ul>
            <li><a href="/mock-tests" style="color:#1D6FB8;">सभी ${TEST_COUNT_LABEL} द्विभाषी RRB + SSC GD, MTS, CGL, CHSL, Delhi Police Constable, Selection Post, Stenographer, JE Civil व Electrical मॉक टेस्ट</a></li>
            <li><a href="/pyq-explorer" style="color:#1D6FB8;">21,483+ विषयवार पिछले वर्षों के प्रश्न (PYQ)</a></li>
            <li><a href="/syllabus" style="color:#1D6FB8;">पूरा सिलेबस और चयन चरण</a></li>
            <li><a href="/hi/tools/free-railway-tools" style="color:#1D6FB8;">मुफ़्त सैलरी, पात्रता, टाइपिंग व नॉर्मलाइज़ेशन टूल्स</a></li>
          </ul>
          ${renderHtmlTable(
            ['भर्ती परीक्षा', 'रिक्तियाँ / अधिसूचना', 'प्रमुख चयन चरण'],
            RAILWAY_SYLLABUS.slice(0, 6).map((ex) => [
              ex.shortName || ex.name,
              `${ex.totalVacancies} (${ex.notificationNo || 'CEN'})`,
              (ex.stages || []).map((s) => s.stageName).join(' → '),
            ])
          )}
          <p style="color:#68707A;font-size:13px;">RailwayPrep एक स्वतंत्र अभ्यास पोर्टल है और भारतीय रेल, रेलवे भर्ती बोर्डों या कर्मचारी चयन आयोग (SSC) से संबद्ध नहीं है। नवीनतम अधिसूचना, तिथियाँ और योग्यता रेलवे परीक्षाओं के लिए अपने ज़ोन की आधिकारिक RRB वेबसाइट पर और SSC परीक्षाओं के लिए ssc.gov.in पर ज़रूर जाँचें।</p>
        </section>
      </article>`;
  } else if (route.routeKey === 'hi/daily-quiz') {
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><strong>हिंदी</strong> | <a href="/daily-quiz" style="color:#1D6FB8;">English</a></p>
        <h1 style="color:#102A43;">रोज़ का रेलवे डेली क्विज़ — ${new Date().toLocaleDateString('hi-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</h1>
        <p>${escapeHtml(route.description)}</p>
        <p>
          <a href="/mock-tests" style="color:#1D6FB8;">पूरे CBT मॉक टेस्ट</a> ·
          <a href="/pyq-explorer" style="color:#1D6FB8;">विषयवार PYQ</a> ·
          <a href="/hi/rrb-alp" style="color:#1D6FB8;">RRB ALP</a> ·
          <a href="/hi/rrb-ntpc" style="color:#1D6FB8;">RRB NTPC</a> ·
          <a href="/hi/rrb-group-d" style="color:#1D6FB8;">RRB Group D</a> ·
          <a href="https://t.me/RailwayPrep_Official" style="color:#1D6FB8;">Telegram पर डेली क्विज़ (@RailwayPrep_Official)</a>
        </p>
        <section style="margin-top:20px;">
          <h2 style="color:#102A43;">रोज़ 10 मिनट का अभ्यास क्यों ज़रूरी है?</h2>
          <p>रोज़ का छोटा अभ्यास गणना की गति बढ़ाता है और नेगेटिव मार्किंग (-1/3) की छोटी गलतियाँ घटाता है। डेली क्विज़ या मॉक टेस्ट पूरा करने से आपकी स्टडी स्ट्रीक बनी रहती है। प्रश्न हिंदी और English दोनों में उपलब्ध हैं और हल तुरंत मिलता है।</p>
          ${renderHtmlTable(
            ['स्ट्रीक लक्ष्य', 'शर्त', 'फायदा'],
            [
              ['पहला कदम', 'पहला CBT टेस्ट या डेली क्विज़ पूरा करें', 'गति और सटीकता का बेसलाइन ट्रैकिंग'],
              ['3-दिन स्पार्क', 'लगातार 3 दिन अभ्यास करें', 'गणित व विज्ञान सूत्रों का नियमित रिवीज़न'],
              ['7-दिन फोकस', 'लगातार 7 दिन अभ्यास जारी रखें', 'Mistake Notebook से कमज़ोर टॉपिक सुधार'],
              ['रेल वॉरियर', '10+ पूरे प्रैक्टिस सेट पूरा करें', '90 मिनट की CBT परीक्षा सहनशक्ति निर्माण'],
              ['80%+ स्नाइपर', 'किसी टेस्ट में 80%+ शुद्ध सटीकता पाएँ', 'नेगेटिव मार्किंग के अनावश्यक नुकसान से बचाव'],
            ]
          )}
          <h2 style="color:#102A43;">डेली क्विज़ में शामिल प्रमुख विषय</h2>
          <ul>
            ${[...CHEATSHEETS_DATA.physics, ...CHEATSHEETS_DATA.chemistry, ...CHEATSHEETS_DATA.maths]
              .map((item) => `<li><strong>${escapeHtml(item.topic)}:</strong> ${escapeHtml(item.examTip)}</li>`)
              .join('\n')}
          </ul>
          <p><a href="/hi/tools/railway-marks-normalisation-calculator" style="color:#1D6FB8;">नॉर्मलाइज़ेशन कैलकुलेटर</a> · <a href="/hi/tools/rrb-zone-finder" style="color:#1D6FB8;">सभी 21 RRB ज़ोन पोर्टल</a> · <a href="/notes" style="color:#1D6FB8;">NCERT विज्ञान नोट्स</a></p>
        </section>
      </article>`;
  } else if (route.routeKey === 'login' || route.routeKey === 'signup' || route.routeKey === 'pass-pro') {
    const isSignup = route.routeKey === 'signup';
    mainInner = `
      <article style="background:#ffffff;color:#111827;border:1px solid #E2E8F0;border-radius:12px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="/" style="color:#1D6FB8;">Home</a> › ${route.routeKey === 'pass-pro' ? 'Pass Pro Checkout' : isSignup ? 'Sign Up' : 'Sign In'}</p>
        <h1 style="color:#111827;">${route.routeKey === 'pass-pro' ? 'RailwayPrep Pass Pro — pay ₹49 for 18 months' : isSignup ? 'Create your free RailwayPrep account' : 'Sign in to RailwayPrep'}</h1>
        <p>${escapeHtml(route.description)}</p>
        <p><a href="/" style="color:#EA580C;font-weight:700;">Continue to RailwayPrep PRO</a></p>
      </article>`;
  } else if (route.routeKey === 'live-tests' || route.routeKey === 'challenge' || route.routeKey === 'leaderboard' || route.routeKey === 'ai-personal-mock' || route.routeKey === 'cutoff-predictor' || route.routeKey === 'shift-wise-marks-analysis') {
    const isChallenge = route.routeKey === 'challenge';
    const isLeaderboard = route.routeKey === 'leaderboard';
    const isPersonalMock = route.routeKey === 'ai-personal-mock';
    const isCutoffPredictor = route.routeKey === 'cutoff-predictor';
    const isShiftAnalysis = route.routeKey === 'shift-wise-marks-analysis';
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="/" style="color:#1D6FB8;">Home</a> › ${isChallenge ? 'Friend Challenge' : isLeaderboard ? 'Leaderboard' : isPersonalMock ? 'AI Personal Mock' : isCutoffPredictor ? 'Cutoff Predictor' : isShiftAnalysis ? 'Shift-wise Marks Analysis' : 'Live Tests'}</p>
        <h1 style="color:#102A43;">${isChallenge ? 'Friend Challenge — Beat My Score' : isLeaderboard ? 'Leaderboard — All India Rank Based on Test Scores' : isPersonalMock ? 'AI Personal Mock Test — Built From Your Weak Topics' : isCutoffPredictor ? 'RRB Cutoff Predictor — Zone & Category Wise Estimated Cutoff' : isShiftAnalysis ? 'RRB Shift-wise Marks Analysis — Easy, Tough Shift & Normalisation Estimate' : 'Daily All-India Live Test — Free Railway Mock with Live Rank'}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${isChallenge
          ? '<p>Open the challenge link your friend shared to see their score and attempt the same paper. The score in a challenge link is shared by your friend for a friendly comparison; it is not an official rank.</p>'
          : isLeaderboard
          ? '<p>Every student who attempts a mock test on RailwayPrep is included on the All India leaderboard automatically — there is no separate opt-in. Ranks are based on recorded test scores, and the board updates as new attempts are submitted. Attempt a free mock test to see where you stand.</p>'
          : isShiftAnalysis
          ? '<p>Select your exam to compare average marks across every shift, from answer-key scores students have actually submitted on RailwayPrep. Each shift shows the number of students in the sample, average, median and top marks, the share scoring above 60% marks, and an Easy, Moderate or Tough difficulty label based on how its average compares with the overall average. The estimated normalised average and expected marks change after normalisation use the crowd TCS formula and appear only when the sample is large enough; small samples are marked Early data. Download the full shift table as PDF or CSV for cutoff and merit-list analysis. This is an estimate based on RailwayPrep student data, not the official RRB normalisation, which is calculated by the Railway Recruitment Boards across all candidates and published with the result.</p>'
          : isCutoffPredictor
          ? `<p>Select your exam, RRB zone and category and enter your answer-key marks to see the estimated cutoff range from scores students have actually submitted on RailwayPrep, blended with the historical safe-score benchmark. The sample size is always shown, and small samples are labelled early estimates. You also get the marks distribution (All India, zone and category), the top 10 scores, and a downloadable marks analysis PDF for teachers, bloggers and cutoff analysis. This is an estimate based on RailwayPrep student data, not the official RRB cutoff, which is published only by your zone RRB with the result.</p>
          <h2 style="color:#102A43;">Factors That Decide Final Zone-Wise RRB Cutoffs</h2>
          <ul>
            <li><strong>Vacancy-to-Applicant Ratio:</strong> High-vacancy zones often balance higher competition; check <a href="/rrb" style="color:#1D6FB8;">All 21 Official RRB Zones</a>.</li>
            <li><strong>Shift Difficulty &amp; TCS Normalization:</strong> Tougher CBT shifts receive upward normalised adjustments relative to easier shifts.</li>
            <li><strong>Stage Shortlist Multiplier:</strong> CBT-1 typically shortlists 15×–20× vacancies for CBT-2, while Group D PET shortlists 3× vacancies.</li>
          </ul>
          ${renderHtmlTable(
            ['RRB Zone', 'Competition Tier', 'Historical Safe Score Ref.'],
            RRB_ZONES.filter((z) => z.code !== 'ALL').slice(0, 8).map((z) => [z.name, z.competition, `${z.expectedCutoff}+ Marks`])
          )}`
          : isPersonalMock
          ? `<p>Your AI Personal Mock is built from your own performance: topics where your accuracy is low get more questions, mixed with revision questions from the RailwayPrep question bank. Choose 10, 25 or 50 bilingual Hindi + English questions with +1 / -1/3 marking. It is free for everyone and needs no login; a free account syncs your progress across devices. New here? Your first test is a balanced Diagnostic Mock, and the next one targets your weak topics.</p>
          <h2 style="color:#102A43;">How Adaptive Weak-Topic Weighting Works</h2>
          ${renderHtmlTable(
            ['Practice Mode', 'Question Mix', 'Best Use Case'],
            [
              ['Quick 10-Q Sprint', 'Maths, Reasoning, General Science &amp; GA focus', 'Daily 8-minute weak-topic warm-up before sleep or commute'],
              ['Targeted 25-Q Set', 'High-error chapters weighted from your test history', 'Eliminating repeated -0.33 negative marking mistakes'],
              ['Balanced 50-Q Mini CBT', 'Mixed difficulty matching official RRB CEN ratios', 'Checking before/after accuracy growth across chapters'],
            ]
          )}
          <p>Pair your AI Personal Mock scores with <a href="/pyq-explorer" style="color:#1D6FB8;">21,483+ Topic-Wise PYQs</a>, <a href="/notes" style="color:#1D6FB8;">26 NCERT Science Visual Chapters</a>, and full timed <a href="/mock-tests" style="color:#1D6FB8;">${TEST_COUNT_LABEL} RRB + SSC GD, MTS, CGL, CHSL, Delhi Police Constable, Selection Post, Stenographer, JE Civil, Electrical &amp; Mechanical CBT Mock Tests</a>.</p>`
          : `<p>Every day one full-length paper from the RailwayPrep test bank becomes the All-India Live Test, rotating across RRB NTPC, RRB ALP, RRB Group D and RRB Technician. The live window is <strong>9:00 AM to 9:00 PM IST</strong>. Submit during the window to appear on that day\u2019s live leaderboard with your rank and percentile; after the window closes, the same paper stays available as a practice test with full solutions. A subject live test runs alongside the full mock. Registration for a reminder is free, and the test can be started without login in Hindi and English.</p>
        <h2 style="color:#102A43;">Live Tests FAQs</h2>
        ${LIVE_TEST_FAQS.map((f) => `<h3 style="color:#102A43;">${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}`}
        <p>
          <a href="/live-tests" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">Today\u2019s live test</a>
          <a href="/mock-tests" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">All mock tests</a>
          <a href="/daily-quiz" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">Daily quiz</a>
        </p>
        <p>RailwayPrep is an independent practice portal and is not affiliated with Indian Railways or the Railway Recruitment Boards.</p>
      </article>`;
  } else if (route.routeKey === 'daily-quiz') {
    mainInner = `
      <article>
        <p><strong>English</strong> | <a href="/hi/daily-quiz" style="color:#1D6FB8;">हिंदी</a></p>
        <h1>Daily Railway Quiz — ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</h1>
        <p>${escapeHtml(route.description)}</p>
        <p>
          <a href="/mock-tests" style="color:#1D6FB8;">Full CBT mock tests</a> ·
          <a href="/pyq-explorer" style="color:#1D6FB8;">Topic-wise PYQs</a> ·
          <a href="/rrb-alp" style="color:#1D6FB8;">RRB ALP</a> ·
          <a href="/rrb-ntpc" style="color:#1D6FB8;">RRB NTPC</a> ·
          <a href="/rrb-group-d" style="color:#1D6FB8;">RRB Group D</a> ·
          <a href="https://t.me/RailwayPrep_Official" style="color:#1D6FB8;">Daily quiz on Telegram (@RailwayPrep_Official)</a>
        </p>
        <section style="margin-top:20px;">
          <h2>Daily Bilingual Speed Quiz &amp; Consistency Streak System</h2>
          <p>Consistent 10-minute daily revision builds calculation speed and reduces silly negative-marking errors across RRB ALP, Technician, NTPC, and Group D examinations. Completing even one daily rapid quiz or mock paper preserves your active daily streak across guest browsers and cloud-synced student accounts.</p>
          ${renderHtmlTable(
            ['Streak Milestone', 'Requirement', 'Purpose'],
            [
              ['First Step', 'Complete 1st CBT Test or Daily Quiz', 'Build baseline speed & accuracy tracking'],
              ['3-Day Spark', 'Maintain 3 consecutive study days', 'Develop daily revision discipline across Science & Maths'],
              ['7-Day Focus', 'Maintain 7 consecutive study days', 'Reinforce formulas using Mistake Notebook reviews'],
              ['Rail Warrior', 'Complete 10+ full practice sets', 'Master 90-minute CBT endurance without fatigue'],
              ['80%+ Sniper', 'Achieve 80%+ net accuracy in a test', 'Eliminate -0.33 negative-mark guesswork'],
            ]
          )}
        </section>
        <section style="margin-top:20px;">
          <h2>Core Topic Drills Covered in Daily Quizzes &amp; Telegram Rapid-3</h2>
          <ul>
            ${[...CHEATSHEETS_DATA.physics, ...CHEATSHEETS_DATA.chemistry, ...CHEATSHEETS_DATA.maths]
              .map((item) => `<li><strong>${escapeHtml(item.topic)}:</strong> ${escapeHtml(item.examTip)}</li>`)
              .join('\n')}
          </ul>
          <p>Also join the daily bilingual quiz on Telegram via <a href="https://t.me/RailwayPrep_Official" style="color:#1D6FB8;">@RailwayPrep_Official</a>.</p>
        </section>
      </article>`;
  } else if (route.routeKey === 'tools' || isToolRoute(route.routeKey)) {
    const subTab = extractToolSubTab(route.routeKey);
    const alpExam = RAILWAY_SYLLABUS.find((e) => e.id === 'rrb-alp');
    const siblingLinksHtml = relatedCheckerLinksHtml(route);

    let specificHtml = '';
    const checkerContent = subTab === 'answer-key' ? checkerSeoContent(route) : null;
    const toolSeo = getToolSeoContent(route.routeKey);
    if (toolSeo?.mode === 'full') {
      // SEO Batch 4: topical content replaces generic RRB boilerplate
      // (SSC skill pages must never carry Railway content and vice versa).
      specificHtml = toolSeoStaticHtml(route);
    } else if (checkerContent) {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>How to Check ${escapeHtml(checkerContent.examLabel)} Answer Key Score</h2>
          <ol>
            ${checkerContent.howto.map((step) => `<li>${escapeHtml(step)}</li>`).join('\n')}
          </ol>
          <h2 style="margin-top:22px;">${escapeHtml(checkerContent.examLabel)} Marking Scheme</h2>
          ${renderHtmlTable(['Stage', 'Questions', 'Marking & Merit Rule'], checkerContent.markingRows)}
          <h2 style="margin-top:22px;">${escapeHtml(checkerContent.examLabel)} Cutoff — How It Is Decided</h2>
          <p><strong>Cutoff basis:</strong> ${escapeHtml(checkerContent.cutoffBasis)}</p>
          <p>${escapeHtml(checkerContent.cutoffNote)}</p>
          ${checkerContent.extraNotes.map((note) => `<p>${escapeHtml(note)}</p>`).join('\n')}
          <h2 style="margin-top:22px;">Normalisation — Estimate Only</h2>
          <p>${escapeHtml(checkerContent.normalisation)}</p>
          <h2 style="margin-top:22px;">Answer Key Objection</h2>
          <p>${escapeHtml(checkerContent.objection)}</p>
          <h2 style="margin-top:22px;">Frequently Asked Questions</h2>
          ${checkerContent.faqs.map(([q, a]) => `<h3>${escapeHtml(q)}</h3><p>${escapeHtml(a)}</p>`).join('\n')}
        </section>`;
    } else if (subTab === 'answer-key') {
      const EXAM_FOCUS_COPY = {
        'tools/rrb-paramedical-answer-key-calculator': {
          heading: 'RRB Paramedical Categories 2026 (CEN 05/2026) Answer Key, Post-Wise Cutoff & DV Guide',
          summary:
            'Official single-stage CBT (100 Qs / 90 Mins: Professional Ability 70, General Awareness 10, Arithmetic & Reasoning 10, General Science 10) with +1 / -0.333 negative marking across Nursing Superintendent (365), Pharmacist (118), Health & Malaria Inspector (43), Lab Assistant (31), Radiographer (25), ECG, Optometrist, Dialysis & Audiologist posts. Minimum qualifying marks: UR/EWS 40%, OBC/SC 30%, ST 25%.',
          guideHref: '/tools/rrb-document-verification-checker',
          guideTitle: 'RRB Paramedical DV & OBC-NCL / EWS Crucial Date Checklist',
        },
        'tools/rrb-alp-answer-key-calculator': {
          heading: 'RRB ALP CBT-1 & CBT-2 (Part A + 35% Trade Part B) Evaluation Guide',
          summary:
            'Because Digialm ALP CBT-1 response sheets often group all 75 questions under one generic label ("RRB ALP"), RailwayPrep PRO automatically classifies questions into Mathematics, Reasoning, General Science, and Current Affairs so you can spot weak areas instantly. For CBT-2, Part A (100 marks) and Part B Qualifying Trade (75 marks, strict 35% threshold) are separated cleanly.',
          guideHref: '/guides/rrb-alp-syllabus-medical-cbat',
          guideTitle: 'RRB ALP Syllabus, Medical A1 & CBAT Psycho Guide',
        },
        'tools/rrb-ntpc-answer-key-calculator': {
          heading: 'RRB NTPC Graduate & Undergraduate CBT-1 / CBT-2 Normalization & Merit Guide',
          summary:
            'Compare General Awareness (40 Qs), Mathematics (30 Qs), and General Intelligence & Reasoning (30 Qs) accuracy under official +1 / -0.333 Railway marking. Calibrated separately for Graduate (15× shortlisting) and 12th UG (20× shortlisting) cutoffs across all 21 RRBs.',
          guideHref: '/guides/rrb-ntpc-ug-graduate-exam-guide',
          guideTitle: 'RRB NTPC Graduate & 12th Level Complete Exam Guide',
        },
        'tools/rrb-group-d-answer-key-calculator': {
          heading: 'RRB Group D Level-1 (CEN 09/2025) Score, Percentile & PET Shortlist Guide',
          summary:
            'Check section accuracy across General Science (25 Qs), Mathematics (25 Qs), Reasoning (30 Qs), and General Awareness (20 Qs). Includes percentile estimate required for 3× PET Physical Efficiency Test qualification.',
          guideHref: '/guides/rrb-group-d-level1-rpf-guide',
          guideTitle: 'RRB Group D Level-1 PET, Document Verification & Medical Guide',
        },
        'tools/rrb-technician-je-answer-key-calculator': {
          heading: 'RRB Technician Grade I Signal, Grade III & RRB JE Answer Key Guide',
          summary:
            'Audit subject-wise net score, bonus dropped questions, Question IDs for official objections, and zone-wise UR/OBC/EWS/SC/ST safe marks for ITI Technician and Diploma/Engineering Junior Engineer tracks.',
          guideHref: '/guides/rrb-technician-je-exam-guide',
          guideTitle: 'RRB Technician Grade I/III & RRB JE Detailed Pattern Guide',
        },
      };
      const focused = EXAM_FOCUS_COPY[route.routeKey] || {
        heading: 'RRB Official TCS Normalization Formula & Multi-Dimensional Rank Engine',
        summary:
          'RailwayPrep PRO computes both Raw Ranks and Normalized Ranks across 8 distinct cohorts — Overall Exam, Shift, Category, Zone, Shift+Category, Shift+Zone, Shift+Category+Zone, and Category+Zone — without intrusive ads or forced login walls.',
        guideHref: '/guides/21-rrb-zones-expected-cutoff-guide',
        guideTitle: 'All 21 RRB Zones Expected Cutoff & Difficulty Guide',
      };

      specificHtml = `
        <section style="margin-top:20px;">
          <h2>How to Check RRB Answer Key via Direct URL or Offline .HTML</h2>
          <ol>
            <li>Open your official RRB NTPC, ALP, Group D, Technician or JE response sheet on Chrome / Mobile Browser.</li>
            <li><strong>Option A (1-Click URL):</strong> Copy the address-bar URL (<code>https://rrb.digialm.com/...</code> or <code>cdn.digialm.com</code>) and click <strong>Paste URL</strong> inside our checker — <code>rrb.digialm.com</code> links are automatically upgraded to fast <code>cdn.digialm.com</code>.</li>
            <li><strong>Option B (Saved .HTML):</strong> Save the page via Chrome <strong>⋮ → Download</strong> and upload it anytime — works even after official RRB links expire after 7 days.</li>
            <li>View section-wise marks, auto subject breakdown, dropped bonus questions, HD 1080×1350 Scorecard PNG with QR code, live crowdsourced Raw + Normalized ranks, 21 RRB cutoffs &amp; Question ID Objection Tracker.</li>
          </ol>
          <h2 style="margin-top:22px;">${escapeHtml(focused.heading)}</h2>
          <p>${escapeHtml(focused.summary)}</p>
          <p><strong>Official RRB Normalization Concept:</strong> Across multi-shift Railway CBT exams, candidate scores are normalized using the TCS/RRB shift mean and top-0.1% average adjustment so aspirants in tougher shifts do not lose rank against easier shifts. While your <em>within-shift</em> rank remains unchanged, your <em>all-shifts Overall, Category, and Zone rank</em> updates dynamically after normalization.</p>
          <h2 style="margin-top:22px;">All 21 RRB Zone Expected Safe Benchmarks &amp; Competition Tiers</h2>
          ${renderHtmlTable(
            ['Zone Code', 'RRB Region', 'Competition Tier', 'Historical Reference Cutoff'],
            RRB_ZONES.filter((z) => z.code !== 'ALL').map((z) => [z.code, z.name, z.competition, `${z.expectedCutoff}+ Marks`])
          )}
          <h2 style="margin-top:22px;">Railway CBT Official Marking Rules</h2>
          ${renderHtmlTable(
            ['Exam Track', 'Total Questions / Duration', 'Marking &amp; Shortlist Formula'],
            [
              ['RRB NTPC Graduate &amp; UG CBT-1', '100 Qs • 90 Mins (GA 40, Maths 30, Reasoning 30)', '+1 Correct, -1/3 Wrong, Bonus +1 on Dropped Qs'],
              ['RRB ALP CBT-1 / CBT-2 Pt-A', '75 Qs (60m) CBT-1 • 100 Qs (90m) Pt-A', '+1 Correct, -1/3 Wrong + 35% Trade Qualifying'],
              ['RRB Group D Level-1 (CEN 09/2025)', '100 Qs • 90 Mins (Sci 25, Maths 25, Reas 30, GA 20)', '+1 Correct, -1/3 Wrong • PET 3x Shortlist'],
              ['RRB Technician Grade-III &amp; JE', '100 Qs • 90 Mins (+1 / -0.333)', 'Zone + Category + PwBD/Ex-SM Merit Normalization'],
              ['RRB Paramedical Categories (CEN 05/2026)', '100 Qs • 90 Mins (Prof Ability 70, GA 10, Math/Reas 10, Sci 10)', '+1 Correct, -1/3 Wrong • 1:1 DV &amp; Medical Shortlist'],
            ]
          )}
          <h2 style="margin-top:22px;">Railway Guides &amp; Zone Portals</h2>
          <ul>
            <li><a href="${escapeHtml(focused.guideHref)}" style="color:#5eead4;">${escapeHtml(focused.guideTitle)}</a></li>
            <li><a href="/guides/21-rrb-zones-expected-cutoff-guide" style="color:#5eead4;">21 RRB Zones Expected Cutoff &amp; Vacancy Strategy Guide</a></li>
            <li><a href="/rrb" style="color:#5eead4;">Explore All 21 Official RRB Regional Websites &amp; Cutoffs</a></li>
          </ul>
        </section>`;
    } else if (subTab === 'cheatsheets') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>Railway Maths, Physics &amp; Chemistry Quick Formula Revision</h2>
          ${['physics', 'chemistry', 'maths']
            .map(
              (subj) => `<h3>${escapeHtml(subj.toUpperCase())} Formulas</h3><ul>${(CHEATSHEETS_DATA[subj] || [])
                .map(
                  (item) =>
                    `<li><strong>${escapeHtml(item.topic)}:</strong> ${(item.formulas || [])
                      .map((f) => `${escapeHtml(f.name)} (<code>${escapeHtml(f.formula)}</code>)`)
                      .join('; ')}</li>`
                )
                .join('\n')}</ul>`
            )
            .join('\n')}
        </section>`;
    } else if (subTab === 'eligibility') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>RRB Recruitment Post Eligibility &amp; Medical Vision Benchmarks</h2>
          ${renderHtmlTable(
            ['Exam Track', 'Qualification / Age Note', 'Medical Standard'],
            RAILWAY_SYLLABUS.map((ex) => [
              ex.shortName || ex.name,
              ex.qualification || ex.eligibilitySummary || '10th / ITI / Diploma / Degree (CEN specific)',
              ex.medicalStandard || 'A1 / A2 / B1 / B2 / C1 per post',
            ])
          )}
        </section>`;
    } else if (subTab === 'photo-resizer') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>Official RRB Photo &amp; Signature Dimension &amp; Size Presets</h2>
          ${renderHtmlTable(
            ['Upload Document Type', 'Dimensions', 'Allowed KB Size', 'Notes'],
            [
              ['RRB Passport Photo', '320 × 400 px (3.5×4.5 cm)', '20 KB – 50 KB', 'White/light background JPEG'],
              ['Extended Exam Photo', '350 × 450 px', '30 KB – 70 KB', 'Optional portal preset'],
              ['RRB Signature', '350 × 150 px (5×2 cm)', '10 KB – 40 KB', 'Black ink on plain white paper'],
            ]
          )}
        </section>`;
    } else if (subTab === 'age-salary') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>1. RRB Exam Age Limits (Before OBC +3 / SC-ST +5 / PwBD Relaxation)</h2>
          ${renderHtmlTable(
            ['Exam', 'Sample Post', 'UR Age Window'],
            RAILWAY_AGE_BENCHMARKS.map((a) => [a.exam, a.post, `${a.minAge} – ${a.maxAgeUr} Years`])
          )}
        </section>
        <section style="margin-top:20px;">
          <h2>2. 7th CPC Indian Railways Entry Basic Pay Levels</h2>
          ${renderHtmlTable(
            ['Post & Pay Level', 'Entry Basic Pay', 'Running Allowance'],
            RAILWAY_PAY_LEVELS.map((p) => [p.label, `₹${p.basicPay.toLocaleString('en-IN')}`, p.supportsRunning ? 'Applicable (ALP / Guard)' : 'Non-Running'])
          )}
        </section>`;
    } else if (subTab === 'flashcards') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>High-Yield Railway GK, Zones HQ &amp; Science Memory Deck (${RAILWAY_FLASHCARDS.length} Cards)</h2>
          <ul>
            ${RAILWAY_FLASHCARDS.slice(0, 20)
              .map((c) => `<li><strong>${escapeHtml(c.frontEn)}:</strong> ${escapeHtml(c.back)}</li>`)
              .join('\n')}
          </ul>
        </section>`;
    } else if (subTab === 'cutoff-explorer') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>Regional RRB Competition Tiers &amp; Expected Safe Cutoff Comparison</h2>
          ${renderHtmlTable(
            ['Code', 'RRB Regional Zone', 'Competition Tier', 'Baseline Safe Benchmark'],
            RRB_ZONES.map((z) => [z.code, z.name, z.competition, `${z.expectedCutoff}+`])
          )}
        </section>`;
    } else if (subTab === 'syllabus-tracker') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>Exam-Wise CBT Subject Weightage &amp; Syllabus Breakdown</h2>
          ${SYLLABUS_TRACKER_EXAMS.map(
            (ex) => `<h3>${escapeHtml(ex.name)}</h3><p>${escapeHtml(ex.subTitle)}</p><ul>${ex.sections
              .map((s) => `<li><strong>${escapeHtml(s.subject)} (~${s.weightPct}%):</strong> ${escapeHtml(s.topics.join('; '))}</li>`)
              .join('\n')}</ul>`
          ).join('\n')}
        </section>`;
    } else if (subTab === 'rejection-checker') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>8 Critical RRB Application Checks to Prevent Photo / Signature Rejection</h2>
          <ul>
            ${FORM_REJECTION_CHECKS.map((c) => `<li><strong>${escapeHtml(c.question)}</strong> — ${escapeHtml(c.fixTip)}</li>`).join('\n')}
          </ul>
        </section>`;
    } else if (subTab === 'admit-links') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>RRB NTPC Graduate City Intimation Slip 2026 Out (CEN 06/2026)</h2>
          <p>CBT-1 for 3,548 Graduate posts is scheduled on 23, 24, 28, 29, 30 and 31 December 2026. The exam city and date link is live on the official RRB website — candidates check their city about 10 days before their own exam date, so 23 December candidates can check now and later dates open phase-wise (around 14, 18, 19, 20 and 21 December respectively). The e-call letter for the 23 December exam is reported released on 19 December 2026 (download from the official RRB login); for later dates it is issued about 4 days before each exam date.</p>
          <p><a href="https://rrb.indianrailways.gov.in/" style="color:#1D6FB8;">Check your exam city on the official RRB website</a> — open the CEN 06/2026 city and date link and log in with your registration number and date of birth / password, as asked on the official portal. SC/ST candidates can download the travel authority from the same official link. The city intimation slip is not the admit card; the exact exam centre address comes with the e-call letter.</p>
        </section>
        <section style="margin-top:20px;">
          <h2>All 21 Official RRB Regional Websites Directory</h2>
          ${renderHtmlTable(
            ['Code', 'Railway Recruitment Board', 'Official Portal URL'],
            OFFICIAL_21_RRB_ZONES_LINKS.map((z) => [z.code, z.name, z.url])
          )}
        </section>`;
    } else if (subTab === 'ncert-quiz') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>NCERT Class 9 &amp; Class 10 Science Chapter-Wise Railway PYQ Drills (26 Chapters)</h2>
          ${renderHtmlTable(
            ['Class', 'Subject', 'Chapter Title', 'Verified PYQ Hits'],
            NCERT_CHAPTER_CATALOG.map((c) => [c.classId, c.subjectId, c.title.en, `${c.pyqHits} Hits`])
          )}
        </section>`;
    } else if (subTab === 'pyq-weightage') {
      const combinedProfile = PYQ_WEIGHTAGE_STATS.examProfiles?.[0];
      const topChapters = (combinedProfile?.subjects || [])
        .flatMap((s) =>
          (s.chapters || [])
            .filter((c) => !String(c.chapter || '').startsWith('Miscellaneous'))
            .map((c) => [s.subject, c.chapter, `${c.count} Qs`, `${c.avgPerShift} Q/Shift`, `${c.pctInSubject}%`])
        )
        .slice(0, 28);
      const trendRows = (PYQ_WEIGHTAGE_STATS.ntpcGradTrends || [])
        .slice(0, 15)
        .map((t) => [t.subject, t.chapter, `${t.prevAvg} Q/sh`, `${t.currAvg} Q/sh`, `${t.delta > 0 ? '+' : ''}${t.delta}`]);
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>Official Railway CBT Chapter-Wise Weightage Matrix (21,483+ PYQs Across ${PYQ_WEIGHTAGE_STATS.summary?.totalShifts || 220} Shifts)</h2>
          ${renderHtmlTable(
            ['Subject', 'Chapter', 'Total Official PYQs', 'Avg Qs / Shift', 'Subject Share'],
            topChapters
          )}
          <h2 style="margin-top:24px;">RRB NTPC Graduate Pattern Shift: Jun 2025 (47 Shifts) vs Mar 2026 (24 Shifts)</h2>
          ${renderHtmlTable(
            ['Subject', 'Chapter', 'Jun 2025 Avg', 'Mar 2026 Avg', 'Shift Delta'],
            trendRows
          )}
        </section>`;
    } else if (subTab === 'ntpc-preference') {
      const gradPosts = NTPC_POSTS.filter((post) => post.cen === 'CEN 06/2026');
      const ugPosts = NTPC_POSTS.filter((post) => post.cen === 'CEN 07/2026');
      const postRows = (posts) => posts.map((post) => [
        post.name,
        `Level ${post.level}`,
        `₹${post.initialPay.toLocaleString('en-IN')}`,
        post.vacancies.toLocaleString('en-IN'),
        post.medical,
        post.department,
      ]);
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>How the RRB NTPC Post Preference Order Generator Works</h2>
          <p>Choose Graduate (CEN 06/2026) or Undergraduate (CEN 07/2026), pick up to two priorities — higher salary, growth and promotion, work-life balance or selection chance from vacancies — then select desk or field work and your vision/medical option. The tool ranks every post from those choices and explains each position with pay level, initial pay, vacancies and medical standard. You can copy or share the final order. Station Master is a separate recruitment under CEN 08/2026 and is not in the NTPC Graduate list.</p>
          <h2 style="margin-top:22px;">RRB NTPC Graduate Posts 2026 (CEN 06/2026, 3,548 Vacancies)</h2>
          ${renderHtmlTable(['Post', 'Pay Level', 'Initial Pay', 'Vacancies', 'Medical', 'Department'], postRows(gradPosts))}
          <h2 style="margin-top:22px;">RRB NTPC Undergraduate Posts 2026 (CEN 07/2026, 1,688 Vacancies)</h2>
          ${renderHtmlTable(['Post', 'Pay Level', 'Initial Pay', 'Vacancies', 'Medical', 'Department'], postRows(ugPosts))}
          <h2 style="margin-top:22px;">Frequently Asked Questions</h2>
          <h3>What is the best RRB NTPC post preference order?</h3>
          <p>There is no single best order for everyone. It depends on your priorities: higher pay level, growth, work-life balance, selection chance from vacancies, desk or field work, and your medical standard. This free generator ranks Graduate (CEN 06/2026) and Undergraduate (CEN 07/2026) posts from the priorities you choose and explains every position.</p>
          <h3>Which NTPC Graduate post has the highest salary and which has the most vacancies?</h3>
          <p>Chief Commercial cum Ticket Supervisor is Pay Level 6 with initial pay of ₹35,400 and 127 vacancies. Goods Train Manager is Pay Level 5 with initial pay of ₹29,200 and 2,750 vacancies, the largest share of the 3,548 Graduate posts under CEN 06/2026.</p>
          <h3>Is Station Master included in the NTPC Graduate preference list?</h3>
          <p>No. In this cycle Station Master is a separate recruitment under CEN 08/2026 with its own CBT and CBAT aptitude test, so it is not part of the NTPC Graduate CEN 06/2026 post list.</p>
          <h3>Does medical standard affect NTPC post preference?</h3>
          <p>Yes. Goods Train Manager needs the A2 standard (6/9 vision without glasses) and Trains Clerk needs A3; Lasik or refractive surgery makes a candidate ineligible for A2/A3 posts. Always confirm medical and typing eligibility in the official CEN notification before locking preferences.</p>
          <p style="margin-top:16px;">Practise with <a href="/mock-tests?exam=ntpc-grad" style="color:#1D6FB8;">free NTPC Graduate mock tests</a>, check pay with the <a href="/tools/rrb-age-salary-calculator" style="color:#1D6FB8;">salary calculator</a>, or confirm posts with the <a href="/tools/railway-eligibility-checker" style="color:#1D6FB8;">eligibility checker</a>.</p>
        </section>`;
    } else if (subTab === 'calendar') {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>RRB Recruitment Pipeline &amp; Exam Calendar Overview</h2>
          ${renderHtmlTable(
            ['Exam Track', 'Notification / Vacancies', 'Selection Stages'],
            RAILWAY_SYLLABUS.map((ex) => [
              ex.shortName || ex.name,
              `${ex.totalVacancies} (${ex.notificationNo || 'CEN Update'})`,
              (ex.stages || []).map((s) => s.stageName).join(' → '),
            ])
          )}
        </section>`;
    } else if (toolSeo) {
      // Free railway tools: topical detail section (previously only the
      // Hindi route reached it) + steps/FAQ from shared tool content.
      specificHtml = `${buildFreePageDetailsHtml(route.routeKey, false)}${toolSeoStaticHtml(route)}`;
    } else {
      specificHtml = `
        <section style="margin-top:20px;">
          <h2>1. RRB Negative Marking Score Formula &amp; Shift Normalization</h2>
          <p>All major Railway Recruitment Board CBT stages (ALP CBT-1/CBT-2, NTPC CBT-1/CBT-2, Technician Gr-I/III, Group D) award +1.00 mark per correct option and deduct 1/3rd (-0.333) mark for every wrong attempt. Shift normalization estimates: ${SHIFT_DIFFICULTY_LEVELS.map((s) => `${s.label} (${s.badge})`).join(', ')}.</p>
        </section>
        <section style="margin-top:20px;">
          <h2>2. Regional RRB Competition Tiers &amp; Expected Safe Benchmarks</h2>
          ${renderHtmlTable(
            ['Code', 'RRB Regional Zone', 'Competition Tier', 'Historical Safe Mark Estimate'],
            RRB_ZONES.map((z) => [z.code, z.name, z.competition, `${z.expectedCutoff}+`])
          )}
        </section>
        ${alpExam?.cbatDetails?.batteries?.length ? `<section style="margin-top:20px;">
          <h2>3. Stage-3 RRB ALP CBAT Psychometric Trainer (5 Mandatory Batteries)</h2>
          <p>${escapeHtml(alpExam.cbatDetails.qualifyingCriteria)} (${escapeHtml(alpExam.cbatDetails.meritContribution)}).</p>
          <ul>
            ${alpExam.cbatDetails.batteries.map((b) => `<li><strong>${escapeHtml(b.name)}:</strong> ${escapeHtml(b.desc)}</li>`).join('\n')}
          </ul>
        </section>` : ''}`;
    }

    if (toolSeo?.mode === 'append' && !specificHtml.includes(escapeHtml(toolSeo.heading))) {
      specificHtml += toolSeoStaticHtml(route);
    }
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${specificHtml}
        ${subTab === 'answer-key' && !checkerContent ? faqStaticHtml(RRB_CHECKER_FAQS) : ''}
        ${siblingLinksHtml}
      </article>`;
  } else if (route.routeKey === 'free-pdfs') {
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:20px;">
          <h2>Free A4 Formula &amp; Cram PDF Packs</h2>
          <ul>
            ${FREE_PDF_PACKS.map(
              (p) => `<li><strong>${escapeHtml(p.title)} (${escapeHtml(p.titleHi)}):</strong> ${escapeHtml(p.description)}</li>`
            ).join('\n')}
          </ul>
        </section>
        <section style="margin-top:20px;">
          <h2>26 NCERT Class 9 &amp; 10 Visual Science Booklets</h2>
          <ul>
            ${NCERT_CHAPTER_CATALOG.map(
              (c) => `<li><strong>${escapeHtml(c.title.en)}</strong> (${escapeHtml(c.classId)} ${escapeHtml(c.subjectId)} — ${c.pyqHits} PYQs mapped)</li>`
            ).join('\n')}
          </ul>
        </section>
      </article>`;
  } else if (route.routeKey === 'current-affairs' || route.routeKey === 'hi/current-affairs') {
    const hi = route.routeKey.startsWith('hi/');
    const entries = getCurrentAffairsEntries();
    const todayIso = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const hasToday = entries.some((e) => e.date === todayIso);
    const latestDated = entries.find((e) => e.date) || null;
    const todayLabel = latestDated
      ? formatEntryDate(latestDated, hi ? 'hi' : 'en')
      : new Date().toLocaleDateString(hi ? 'hi-IN' : 'en-IN', {
          day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata',
        });
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;">${hi
          ? `<strong>हिंदी</strong> | <a href="/current-affairs" style="color:#1D6FB8;">English</a>`
          : `<strong>English</strong> | <a href="/hi/current-affairs" style="color:#1D6FB8;">हिंदी</a>`}</p>
        <h1 style="color:#102A43;">${hi ? `रेलवे करंट अफेयर्स — ${escapeHtml(todayLabel)}` : `Railway Current Affairs — ${escapeHtml(todayLabel)}`}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${hasToday ? '' : `<p style="border:1px solid #F0C9A8;background:#FFF7EF;border-radius:8px;padding:12px 16px;color:#7A3E0A;">${hi
          ? 'आज का नया कैप्सूल अभी जोड़ा नहीं गया है — नीचे हाई-यील्ड रिवीज़न कैप्सूल हैं जो RRB पेपरों में बार-बार आते हैं। रोज़ के अपडेट Telegram चैनल पर मिलते हैं।'
          : "Today's new capsule has not been added yet — below are the high-yield revision capsules that repeat in RRB papers. Daily updates are posted on our Telegram channel."}</p>`}
        <p>
          <a href="/daily-quiz" style="color:#1D6FB8;font-weight:600;">${hi ? 'डेली क्विज़' : 'Daily quiz'}</a> ·
          <a href="/mock-tests" style="color:#1D6FB8;font-weight:600;">${hi ? 'मुफ़्त मॉक टेस्ट' : 'Free mock tests'}</a> ·
          <a href="/pyq/indian-polity" style="color:#1D6FB8;font-weight:600;">${hi ? 'राजव्यवस्था PYQ' : 'Indian Polity PYQs'}</a> ·
          <a href="/pyq/awards-sports-books" style="color:#1D6FB8;font-weight:600;">${hi ? 'पुरस्कार-खेल PYQ' : 'Awards &amp; Sports PYQs'}</a>
        </p>
        ${entries.map(
          (cap) => `<section style="margin-top:24px;">
            <h2 style="color:#102A43;">${escapeHtml(hi ? cap.titleHi : cap.titleEn)}</h2>
            <p style="color:#68707A;font-size:13px;margin-top:0;">${escapeHtml(cap.tag)} · ${escapeHtml(cap.date ? formatEntryDate(cap, hi ? 'hi' : 'en') : (hi ? `रिवीज़न कैप्सूल · ${cap.dateLabel}` : `Revision capsule · ${cap.dateLabel}`))}</p>
            <ul>${(hi && cap.pointsHi?.length ? cap.pointsHi : cap.points).map((pt) => `<li>${escapeHtml(pt)}</li>`).join('\n')}</ul>
          </section>`
        ).join('\n')}
      </article>`;
  } else if (isPyqTopicRoute(route.routeKey)) {
    const topic = getPyqTopicBySlug(extractPyqTopicSlug(route.routeKey));
    const related = getRelatedPyqTopics(topic);
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="/" style="color:#1D6FB8;">Home</a> › <a href="/pyq-explorer" style="color:#1D6FB8;">PYQ Explorer</a> › ${escapeHtml(topic.name)}</p>
        <h1 style="color:#102A43;">${escapeHtml(topic.name)} — Railway PYQs</h1>
        <p style="color:#68707A;margin-top:0;">${escapeHtml(topic.nameHi)} · ${escapeHtml(topic.subject)}</p>
        <p>${escapeHtml(topic.blurb)}</p>
        <p>
          <a href="/pyq-explorer?topic=${topic.slug}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#C24E0A;color:#ffffff;">Practice PYQs</a>
          <a href="/mock-tests" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">Free mock tests</a>
          <a href="/daily-quiz" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;font-weight:600;text-decoration:none;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;">Daily quiz</a>
        </p>
        <section style="margin-top:24px;">
          <h2 style="color:#102A43;">Topic weightage in RRB papers</h2>
          <ul>
            <li><strong>${topic.count.toLocaleString('en-IN')}</strong> questions from this topic in ${PYQ_ANALYSED_SHIFTS} analysed official RRB shift papers</li>
            <li>About <strong>${topic.avgPerShift}</strong> questions per shift on average</li>
            <li><strong>${topic.pctInSubject}%</strong> share of all ${escapeHtml(topic.subject)} questions in the analysed papers</li>
          </ul>
        </section>
        ${topic.subtopics.length ? `<section style="margin-top:24px;">
          <h2 style="color:#102A43;">Most repeated subtopics</h2>
          <ul>${topic.subtopics.map((st) => `<li>${escapeHtml(st)}</li>`).join('\n')}</ul>
        </section>` : ''}
        <section style="margin-top:24px;">
          <h2 style="color:#102A43;">Exam relevance</h2>
          <p>${escapeHtml(topic.subject)} is asked in RRB NTPC, ALP, Group D, Technician and RPF CBT papers.</p>
          <ul>
            <li><a href="/rrb-ntpc" style="color:#1D6FB8;">RRB NTPC pattern, syllabus &amp; mocks</a></li>
            <li><a href="/rrb-alp" style="color:#1D6FB8;">RRB ALP pattern, syllabus &amp; mocks</a></li>
            <li><a href="/rrb-group-d" style="color:#1D6FB8;">RRB Group D pattern, syllabus &amp; mocks</a></li>
            <li><a href="/current-affairs" style="color:#1D6FB8;">Current affairs &amp; GK capsules</a></li>
          </ul>
        </section>
        <section style="margin-top:24px;">
          <h2 style="color:#102A43;">Related PYQ topics</h2>
          <ul>
            ${related.map((t) => `<li><a href="${t.path}" style="color:#1D6FB8;">${escapeHtml(t.name)}</a> — ${t.count.toLocaleString('en-IN')} PYQs, about ${t.avgPerShift} per shift</li>`).join('\n')}
          </ul>
        </section>
        <section style="margin-top:24px;">
          <h2 style="color:#102A43;">Frequently asked questions</h2>
          <details style="border-top:1px solid #EEF1F4;padding:10px 0;">
            <summary><strong>How many ${escapeHtml(topic.name)} questions came in recent RRB papers?</strong></summary>
            <p>In our analysis of ${PYQ_ANALYSED_SHIFTS} official RRB shift papers, ${topic.count.toLocaleString('en-IN')} questions were from ${escapeHtml(topic.name)} — an average of about ${topic.avgPerShift} questions per shift.</p>
          </details>
          <details style="border-top:1px solid #EEF1F4;padding:10px 0;">
            <summary><strong>Which RRB exams ask ${escapeHtml(topic.name)} questions?</strong></summary>
            <p>${escapeHtml(topic.subject)} is part of the CBT syllabus for RRB NTPC, ALP, Group D, Technician and RPF, so this topic is relevant across railway exams. Check your exam's pattern page for the exact subject weightage.</p>
          </details>
          <details style="border-top:1px solid #EEF1F4;padding:10px 0;">
            <summary><strong>Are the solutions available in Hindi and English?</strong></summary>
            <p>Yes. Previous-year questions in the PYQ Explorer have Hindi and English toggle support with step-by-step solutions.</p>
          </details>
        </section>
      </article>`;
  } else if (['tools/free-railway-tools','tools/railway-eligibility-checker','tools/railway-salary-calculator','tools/railway-marks-normalisation-calculator','tools/rrb-zone-finder','tools/railway-typing-test','tools/ssc-cgl-dest-typing-test','tools/ssc-chsl-typing-test','tools/ssc-stenographer-skill-test','tools/ssc-jht-descriptive-practice','tools/ssc-dp-head-constable-skill-test','contribute','open-question-bank','daily-quiz-widget','telegram-daily-question'].includes(route.routeKey.replace(/^hi\//, ''))) {
    const hi = route.lang === 'hi';
    const baseKey = route.routeKey.replace(/^hi\//, '');
    const detailsHtml = buildFreePageDetailsHtml(baseKey, hi);
    mainInner = `
      <article style="background:#ffffff;color:#1C2733;border:1px solid #DFE3E8;border-radius:8px;padding:24px;font-size:15px;line-height:1.65;">
        <p style="margin-top:0;"><a href="${hi ? '/hi' : '/'}" style="color:#1D6FB8;">${hi ? 'होम' : 'Home'}</a> › ${escapeHtml(route.title.replace(' | RailwayPrep PRO', ''))}</p>
        <h1 style="color:#102A43;">${escapeHtml(route.title.replace(' | RailwayPrep PRO', ''))}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${detailsHtml}
        ${toolSeoStaticHtml(route)}
        <p style="margin-top:16px;">
          <a href="/mock-tests" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">${hi ? 'मुफ़्त मॉक टेस्ट शुरू करें' : 'Start a free mock test'}</a>
          ${baseKey.startsWith('tools/ssc-')
            ? `<a href="/tools" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">${hi ? 'सभी मुफ़्त टूल' : 'All free tools'}</a>
          <a href="/ssc-updates" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">${hi ? 'SSC अपडेट' : 'SSC updates'}</a>`
            : `<a href="${hi ? '/hi/tools/free-railway-tools' : '/tools/free-railway-tools'}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">${hi ? 'सभी मुफ़्त टूल' : 'All free tools'}</a>
          <a href="${hi ? '/hi/tools/rrb-zone-finder' : '/rrb'}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#ffffff;color:#102A43;border:1px solid #C3CCD4;font-weight:600;text-decoration:none;">${hi ? 'सभी 21 RRB ज़ोन' : 'All 21 RRB zones'}</a>`}
        </p>
      </article>`;
  } else if (route.routeKey === 'books') {
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:20px;">
          <h2>Syllabus-Matched Reference Books for RRB ALP, Technician, NTPC &amp; Group D</h2>
          ${renderHtmlTable(
            ['Recommended Book Title', 'Publisher', 'Preparation Focus'],
            (MONETIZATION_CONFIG.affiliate?.recommendedBooks || []).map((b) => [
              b.title,
              b.publisher,
              b.badge,
            ])
          )}
          <h2 style="margin-top:20px;">How to Combine Printed Books with Online CBT Mocks</h2>
          ${renderHtmlTable(
            ['Subject Area', 'Recommended Study Workflow', 'Target Accuracy'],
            [
              ['General Science (Physics, Chemistry, Biology)', 'Read NCERT Class 9–10 visual chapters on /notes first, then solve chapterwise PYQ MCQs', '85%+ in CBT-1'],
              ['Mathematics &amp; Arithmetic', 'Learn short formulas from Maths Mastery Studio, then practice 30–50 timed questions daily', '80%+ under 25 mins'],
              ['General Intelligence &amp; Reasoning', 'Practice coding-decoding, syllogism &amp; puzzles chapterwise before attempting full 90-min shifts', '85%+ accuracy'],
              ['Current Affairs &amp; General Awareness', 'Follow daily capsules on /current-affairs and revise Mistake Notebook questions weekly', 'Avoid -0.33 guesswork'],
            ]
          )}
          <p>Disclosure: RailwayPrep PRO participates in the Amazon Associates program. Always check latest edition and pricing on Amazon.in before ordering. Pair printed chapterwise PYQ books with our <a href="/guides" style="color:#5eead4;">free online Study Guides</a> and <a href="/mock-tests" style="color:#5eead4;">${TEST_COUNT_LABEL} Bilingual RRB + SSC GD, MTS, CGL, CHSL, Delhi Police Constable, Selection Post, Stenographer, JE Civil, Electrical &amp; Mechanical, SI Delhi Police &amp; CAPF, JHT, Delhi Police Head Constable &amp; Driver CBT Mocks</a>.</p>
        </section>
      </article>`;
  } else if (getInfoPage(route.routeKey)) {
    mainInner = infoPageStaticHtml(route);
  } else if (route.routeKey === 'support') {
    mainInner = `
      <article>
        <h1>Help &amp; Support — RailwayPrep PRO</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:20px;">
          <h2>Support categories</h2>
          <ul>
            <li><strong>Payment &amp; Pass</strong> — paid but Pass not active, payment failed, duplicate debit</li>
            <li><strong>Refund</strong> — refund request or wrong plan purchased</li>
            <li><strong>Test / Course</strong> — test not opening, wrong answer, result issue</li>
            <li><strong>Account / Login</strong> — OTP, password, email change, delete account</li>
            <li><strong>Notes / Content</strong> — notes not loading, chapter missing</li>
            <li><strong>Other</strong> — anything else</li>
          </ul>
        </section>
        <section style="margin-top:22px;">
          <h2>Response time &amp; contact</h2>
          <p>Instant answers are available 24×7 on this page. Our team replies within 24–48 business hours (Mon–Sat, 10 AM–6 PM IST). Payment tickets are checked first.</p>
          <p>Email: <a href="mailto:support@railwayprep.com" style="color:#1D6FB8;">support@railwayprep.com</a> · Telegram community: <a href="https://t.me/RailwayPrepDiscuss" style="color:#1D6FB8;">t.me/RailwayPrepDiscuss</a> (general doubts only — never share your Payment ID, password or OTP in a public group).</p>
          <p><a href="/support" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:8px;background:#C24E0A;color:#ffffff;font-weight:600;text-decoration:none;">Raise a support ticket</a></p>
        </section>
      </article>`;
  } else {
    // Rich Home Page (routeKey === 'home')
    const guides = getAllStudyGuides();
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:20px;">
          <h2>All-India Railway Recruitment Syllabus &amp; Mock Coverage</h2>
          <p><strong>RailwayPrep.com</strong> (${escapeHtml(meta.brandName)}) helps candidates prepare for RRB ALP, NTPC, Group D, Technician, JE and RPF, and — in a separate SSC section — SSC GD Constable, SSC MTS &amp; Havaldar, SSC CGL Tier-I, SSC CGL Tier-II, SSC CHSL (Tier-I + Tier-II), SSC Delhi Police Constable, SSC Selection Post, SSC Stenographer Grade C &amp; D, SSC JE Civil, Electrical & Mechanical and SSC SI Delhi Police &amp; CAPF, using ${TEST_COUNT_LABEL} bilingual RRB + SSC GD, MTS, CGL, CHSL, Delhi Police Constable, Selection Post, Stenographer, JE Civil, Electrical &amp; Mechanical, SI Delhi Police &amp; CAPF mock papers (marking is board-wise: RRB +1 / -0.33, SSC GD +2 / -0.25, SSC MTS Session-II +3 / -1, SSC CGL Tier-I +2 / -0.50 shortlisting, Tier-II Paper-I +3 / -1 merit 390, SSC CHSL Tier-I +2 / -0.50 shortlisting, Tier-II +3 / -1 merit 360, SSC Delhi Police Constable +1 / -0.25 no sectional timer), 21,483+ solved PYQs, live Answer Key &amp; Shift Rank calculators, 26 NCERT Class 9–10 visual science labs, and interactive Maths Mastery Pro modules (weekly releases included free).</p>
          ${renderHtmlTable(
            ['Exam Track', 'Vacancies / Notification', 'Merit & Selection Pipeline'],
            RAILWAY_SYLLABUS.map((ex) => [
              ex.shortName || ex.name,
              `${ex.totalVacancies} (${ex.notificationNo || 'Official Notice'})`,
              ex.meritFormula || (ex.stages || []).map((s) => s.stageName).join(' → '),
            ])
          )}
        </section>
        <section style="margin-top:22px;">
          <h2>Essential Railway Study Guides &amp; Formula Handbooks</h2>
          <ul>
            ${guides
              .map((g) => `<li><a href="${escapeHtml(g.path)}" style="color:#5eead4;">${escapeHtml(g.title)}</a> — ${escapeHtml(g.description)}</li>`)
              .join('\n')}
          </ul>
        </section>
        <section style="margin-top:22px;">
          <h2>Core Portal Modules</h2>
          <ul>
            <li><a href="/tools/rrb-answer-key-calculator" style="color:#5eead4;">RRB Digialm Answer Key URL Checker &amp; Live Shift Rank Predictor</a> (<a href="/tools/rrb-alp-answer-key-calculator" style="color:#5eead4;">ALP</a>, <a href="/tools/rrb-ntpc-answer-key-calculator" style="color:#5eead4;">NTPC</a>, <a href="/tools/rrb-group-d-answer-key-calculator" style="color:#5eead4;">Group D</a>, <a href="/tools/rrb-technician-je-answer-key-calculator" style="color:#5eead4;">Tech/JE</a>)</li>
            <li><a href="/mock-tests" style="color:#5eead4;">${TEST_COUNT_LABEL} Bilingual RRB + SSC GD, MTS, CGL, CHSL, Delhi Police Constable, Selection Post, Stenographer, JE Civil, Electrical &amp; Mechanical CBT Mock Tests</a> (RRB Shift 1 free without login, Shifts 2–3 free after signup; SSC GD, MTS, CGL, CHSL, Delhi Police Constable, Selection Post, Stenographer, JE Civil, Electrical &amp; Mechanical free tests included)</li>
            <li>SSC Exams (separate board): <a href="/ssc-gd" style="color:#5eead4;">SSC GD Constable mocks</a> · <a href="/ssc-mts" style="color:#5eead4;">SSC MTS &amp; Havaldar mocks</a> · <a href="/ssc-cgl-tier-1" style="color:#5eead4;">SSC CGL Tier-I mocks</a> · <a href="/ssc-cgl-tier-2" style="color:#5eead4;">SSC CGL Tier-II mocks</a> · <a href="/ssc-chsl" style="color:#5eead4;">SSC CHSL (Tier-I + Tier-II) mocks</a> · <a href="/ssc-delhi-police-constable" style="color:#5eead4;">SSC Delhi Police Constable mocks</a> · <a href="/ssc-selection-post" style="color:#5eead4;">SSC Selection Post mocks</a> · <a href="/ssc-stenographer" style="color:#5eead4;">SSC Stenographer Grade C &amp; D mocks</a> · <a href="/ssc-je" style="color:#5eead4;">SSC JE Civil, Electrical & Mechanical mocks</a> · <a href="/ssc-si-delhi-police-capf" style="color:#5eead4;">SSC SI Delhi Police &amp; CAPF mocks</a> · <a href="/ssc-jht" style="color:#5eead4;">SSC JHT mocks</a> · <a href="/ssc-delhi-police-head-constable" style="color:#5eead4;">SSC Delhi Police Head Constable mocks</a> · <a href="/ssc-delhi-police-driver" style="color:#5eead4;">SSC Delhi Police Driver mocks</a> · <a href="/tools/ssc-dp-head-constable-skill-test" style="color:#5eead4;">SSC DP Head Constable typing/dictation tool</a> · <a href="/tools/ssc-jht-descriptive-practice" style="color:#5eead4;">SSC JHT descriptive practice tool</a> · <a href="/tools/ssc-stenographer-skill-test" style="color:#5eead4;">SSC Stenographer dictation skill tool</a> · <a href="/tools/ssc-cgl-dest-typing-test" style="color:#5eead4;">SSC CGL DEST typing practice</a> · <a href="/tools/ssc-chsl-typing-test" style="color:#5eead4;">SSC CHSL typing practice</a> · <a href="/tools/ssc-gd-answer-key-calculator" style="color:#5eead4;">SSC GD Answer Key Checker</a> · <a href="/tools/ssc-mts-answer-key-calculator" style="color:#5eead4;">SSC MTS Answer Key Checker</a> · <a href="/tools/ssc-cgl-answer-key-calculator" style="color:#5eead4;">SSC CGL Answer Key Checker</a> · <a href="/tools/ssc-chsl-answer-key-calculator" style="color:#5eead4;">SSC CHSL Answer Key Checker</a> · <a href="/tools/ssc-delhi-police-constable-answer-key-calculator" style="color:#5eead4;">SSC Delhi Police Constable Answer Key Checker</a> · <a href="/tools/ssc-selection-post-answer-key-calculator" style="color:#5eead4;">SSC Selection Post Answer Key Checker</a> · <a href="/tools/ssc-stenographer-answer-key-calculator" style="color:#5eead4;">SSC Stenographer Answer Key Checker</a></li>
            <li><a href="/pyq-explorer" style="color:#5eead4;">21,483+ Topic-Wise Railway PYQ Bank</a> with Star Bookmarks &amp; Mistake Notebook SRS</li>
            <li><a href="/notes" style="color:#5eead4;">26 NCERT Class 9–10 Visual Science Chapter Notes</a> &amp; <a href="/super-coaching" style="color:#5eead4;">Maths Mastery Studio</a></li>
            <li><a href="/tools" style="color:#5eead4;">Free RRB &amp; SSC Answer Key Checkers, Calculators &amp; Tools (grouped board-wise)</a></li>
            <li><a href="/rrb" style="color:#5eead4;">All 21 Official RRB Zone Portals, Live Notices &amp; Safe Cutoffs</a></li>
            <li><a href="/pass-pro" style="color:#5eead4;">Pass Pro Plan (Pay ₹49 / 18 Months, base ₹${meta.passProPrice})</a> or earn a free 3-month Pass when a friend buys Pass Pro</li>
            <li><a href="https://t.me/RailwayPrep_Official" rel="noopener noreferrer" style="color:#5eead4;">Daily quiz, GK capsule &amp; exam alerts on Telegram (@RailwayPrep_Official)</a> · <a href="/daily-quiz" style="color:#5eead4;">Today's Daily Quiz</a></li>
          </ul>
        </section>
        ${faqStaticHtml(HOME_FAQS, true)}
      </article>`;
  }

  // Visible breadcrumb (SEO Batch 6) mirroring the BreadcrumbList schema:
  // added only where the template does not already render one.
  const hiRoute = route.lang === 'hi';
  const cleanTitle = route.title.replace(' | RailwayPrep PRO', '').replace(' | RailwayPrep', '');
  const breadcrumbHtml =
    route.path !== '/' && route.path !== '/hi' && !mainInner.includes('›')
      ? `<nav aria-label="Breadcrumb" style="font-size:13px;margin-bottom:14px;"><a href="${hiRoute ? '/hi' : '/'}" style="color:#1D6FB8;">${hiRoute ? 'होम' : 'Home'}</a> › <span aria-current="page">${escapeHtml(cleanTitle)}</span></nav>`
      : '';

  return `${header}
  <main style="max-width:960px;margin:0 auto;padding:32px 20px;color:#1C2733;line-height:1.6;">
    ${breadcrumbHtml}
    ${mainInner}
    ${buildInternalLinksHtml(route)}
  </main>
  ${footer}`;
}

function buildGoogleVerificationTags() {
  const tags = [];
  const pubId = String(process.env.VITE_ADSENSE_PUB_ID || '').trim();
  const gscToken = String(process.env.VITE_GSC_VERIFICATION || '').trim();

  if (/^ca-pub-\d{10,20}$/.test(pubId) && !pubId.includes('XXXX')) {
    tags.push(`<meta name="google-adsense-account" content="${escapeHtml(pubId)}" />`);
  }
  if (gscToken && !gscToken.includes('XXXX')) {
    tags.push(`<meta name="google-site-verification" content="${escapeHtml(gscToken)}" />`);
  }
  return tags.join('\n    ');
}

function buildRouteModulePreloads(route, assetFiles = [], baseHtml = '') {
  if (!route || !Array.isArray(assetFiles) || !assetFiles.length) return '';
  const rk = String(route.routeKey || '');
  const prefixes = [];

  if (route.path === '/') {
    prefixes.push('HomePageView-');
  } else if (rk === 'mock-tests') {
    prefixes.push('TestSeriesExplorer-');
  } else if (rk === 'tools' || rk.startsWith('tools/')) {
    prefixes.push('AspirantToolsHub-');
    if (rk.includes('answer-key')) prefixes.push('AnswerKeyCheckerPanel-');
  } else if (rk === 'pricing') {
    prefixes.push('PricingPageView-');
  } else if (rk === 'pyq-explorer') {
    prefixes.push('PYQExplorerView-');
  } else if (rk === 'super-coaching' || rk.startsWith('notes')) {
    prefixes.push('SuperCoachingView-');
  } else if (rk.startsWith('guides')) {
    prefixes.push('StudyGuidesView-');
  } else if (rk === 'rrb' || rk.startsWith('rrb/')) {
    prefixes.push('RrbZonePageView-');
  } else if (isExamLandingRoute(rk)) {
    prefixes.push('ExamLandingView-');
  } else if (isExamInfoRoute(rk)) {
    prefixes.push('ExamInfoPageView-');
  } else if (isPyqPaperRoute(rk)) {
    prefixes.push('PyqPaperPageView-');
  } else if (isNtpcPostRoute(rk)) {
    prefixes.push('NtpcPostPageView-');
  } else if (isCutoffRoute(rk)) {
    prefixes.push('CutoffPageView-');
  } else if (rk === 'railway-updates') {
    prefixes.push('LatestRailwayUpdatesView-');
  } else if (rk === 'ssc-updates') {
    prefixes.push('SscUpdatesView-');
  } else if (rk === 'live-tests') {
    prefixes.push('LiveTestsView-');
  } else if (rk === 'leaderboard') {
    prefixes.push('LeaderboardView-');
  } else if (rk === 'syllabus') {
    prefixes.push('SyllabusView-');
  } else if (rk === 'daily-quiz' || rk === 'hi/daily-quiz') {
    prefixes.push('DailyQuizView-');
  } else if (rk === 'hi') {
    prefixes.push('HindiHomeView-');
  } else if (rk === 'free-pdfs') {
    prefixes.push('FreePdfHubView-');
  } else if (rk === 'current-affairs' || rk === 'hi/current-affairs') {
    prefixes.push('DailyAffairsView-');
  } else if (rk.startsWith('pyq/')) {
    prefixes.push('PyqTopicView-');
  } else if (rk.includes('study-plan/')) {
    prefixes.push('StudyPlanView-');
  }

  if (!prefixes.length) return '';
  const matched = assetFiles.filter(
    (f) =>
      f.endsWith('.js') &&
      prefixes.some((p) => f.startsWith(p)) &&
      !baseHtml.includes(f)
  );
  const preloads = matched.map(
    (f) => `<link rel="modulepreload" crossorigin href="/assets/${escapeHtml(f)}" />`
  );
  if (rk === 'pricing') {
    preloads.push('<link rel="preload" as="image" href="/images/promo-pass-pro.webp" fetchpriority="high" />');
  }
  return preloads.join('\n    ');
}

function replaceOrInsertHeadMeta(
  html,
  route,
  structuredDataHtml,
  googleHeadTagsHtml = '',
  routeModulePreloadHtml = ''
) {
  const canonicalUrl = route.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${route.path}`;
  let out = html;

  if (route.path !== '/') {
    out = out.replace(
      /\s*<link\s+rel="preload"\s+as="image"\s+href="\/images\/slide-cbt-simulator\.webp"[^>]*\/?>/i,
      ''
    );
  }

  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(route.title)}</title>`);

  // Upsert: replace the tag when the base template has it, insert it before
  // </head> when it does not.
  const upsertMeta = (attr, key, value) => {
    const tag = `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`;
    const re = new RegExp(`<meta\\b[^>]*\\b${attr}="${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>`, 'i');
    out = re.test(out) ? out.replace(re, tag) : out.replace(/<\/head>/i, `    ${tag}\n  </head>`);
  };

  upsertMeta('name', 'description', route.description);
  upsertMeta('name', 'keywords', route.keywords);
  upsertMeta('name', 'robots', route.noindex ? 'noindex, follow' : 'index, follow');
  upsertMeta('property', 'og:title', route.title);
  upsertMeta('property', 'og:description', route.description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:type', route.ogType || 'website');
  upsertMeta('property', 'og:site_name', 'RailwayPrep PRO');
  upsertMeta('property', 'og:locale', route.lang === 'hi' ? 'hi_IN' : 'en_IN');
  upsertMeta('property', 'og:image', route.ogImage ? `${SITE_ORIGIN}${route.ogImage}` : `${SITE_ORIGIN}/hero-cbt-visual.jpg`);
  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', route.title);
  upsertMeta('name', 'twitter:description', route.description);
  upsertMeta('name', 'twitter:image', `${SITE_ORIGIN}/hero-cbt-visual.jpg`);

  const canonicalTag = `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`;
  const canonicalRe = /<link\b[^>]*\brel="canonical"[^>]*>/i;
  out = canonicalRe.test(out)
    ? out.replace(canonicalRe, canonicalTag)
    : out.replace(/<\/head>/i, `    ${canonicalTag}\n  </head>`);

  out = out.replace(/<html\b[^>]*\blang="[^"]*"/i, `<html lang="${route.lang === 'hi' ? 'hi' : 'en'}"`);
  const hreflangTags = getHreflangAlternates(route.routeKey)
    .map((alt) => `<link rel="alternate" hreflang="${alt.hreflang}" href="${escapeHtml(alt.href)}" />`)
    .join('\n    ');
  const headInject = [routeModulePreloadHtml, hreflangTags, structuredDataHtml, googleHeadTagsHtml]
    .filter(Boolean)
    .join('\n    ');
  out = out.replace(/<\/head>/i, `    ${headInject}\n  </head>`);
  return out;
}

// Sitemap tiers (SEO Batch 6): priority by page role, not per-route
// inflation (220 pages were >=0.9). lastmod is the real content date:
// official/ssc update date where one exists, else the last site-wide
// content batch that changed every page's static HTML (internal linking
// + AEO/tools batches, 22 Dec 2026). Bump SITE_CONTENT_LASTMOD only when
// a batch actually changes page content — never to the build date.
const SITE_CONTENT_LASTMOD = '2026-12-22';
function sitemapPriority(r) {
  const rk = r.routeKey;
  if (rk === 'home') return '1.0';
  if (LEGAL_PAGE_KEYS.includes(rk)) return '0.3';
  if (isExamLandingRoute(rk)) return '0.9';
  if (['mock-tests', 'tools', 'pyq-explorer', 'railway-updates', 'ssc-updates', 'rrb', 'notes', 'guides', 'syllabus', 'pricing', 'daily-quiz', 'current-affairs', 'live-tests', 'hi'].includes(rk)) return '0.8';
  if (rk.startsWith('hi/')) return '0.6';
  return '0.7';
}
function generateSitemapXml() {
  const items = SEO_ROUTES.filter(
    (r) => !r.excludeFromSitemap && !['404', 'not-found', 'embed/daily-quiz'].includes(r.routeKey)
  ).map((r) => {
    const loc = r.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${r.path}`;
    const alternates = getHreflangAlternates(r.routeKey)
      .map((alt) => `\n    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}"/>`)
      .join('');
    const update = getOfficialUpdate(r.routeKey) || getSscUpdate(r.routeKey);
    const lastmod = r.lastmod || update?.updatedAt || SITE_CONTENT_LASTMOD;
    return `  <url>
    <loc>${loc}</loc>${alternates}
    <lastmod>${lastmod}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${sitemapPriority(r)}</priority>
  </url>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${items}
</urlset>
`;
}

async function loadNcertDataMap() {
  const map = new Map();
  for (const ch of NCERT_CHAPTER_CATALOG) {
    if (typeof ch.loader !== 'function') continue;
    try {
      const mod = await ch.loader();
      const loaded =
        (mod && mod.sections ? mod : null) ||
        mod?.CH2_CELL_DATA ||
        mod?.default ||
        Object.values(mod || {}).find((v) => v && typeof v === 'object' && Array.isArray(v.sections)) ||
        Object.values(mod || {})[0];
      if (loaded) map.set(ch.id, loaded);
    } catch (err) {
      console.warn(`⚠️ SEO Generator: Failed loading ${ch.id}:`, err?.message || err);
    }
  }
  return map;
}

function loadLiveNoticesCache() {
  try {
    const raw = fs.readFileSync(path.join(PUBLIC_DIR, 'live_notices_cache.json'), 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.notices) ? parsed.notices : [];
  } catch {
    return [];
  }
}

async function main() {
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  const policies = getLegalPolicySections();
  const meta = getPublicBusinessMeta();
  const googleHeadTagsHtml = buildGoogleVerificationTags();
  const ncertDataMap = await loadNcertDataMap();
  const liveNotices = loadLiveNoticesCache();
  const extra = { ncertDataMap, liveNotices };
  const assetsDir = path.join(DIST_DIR, 'assets');
  const assetFiles = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir) : [];

  const pubId = String(process.env.VITE_ADSENSE_PUB_ID || '').trim();
  if (/^ca-pub-\d{10,20}$/.test(pubId) && !pubId.includes('XXXX')) {
    const sellerId = pubId.replace(/^ca-/, '');
    fs.writeFileSync(
      path.join(DIST_DIR, 'ads.txt'),
      `google.com, ${sellerId}, DIRECT, f08c47fec0942fa0\n`,
      'utf8'
    );
  }

  let generatedCount = 0;
  for (const route of SEO_ROUTES) {
    const schemaHtml = buildStructuredData(route, meta, extra);
    const bodyFallback = buildStaticBodyHtml(route, policies, meta, extra);
    const routeModulePreloadHtml = buildRouteModulePreloads(route, assetFiles, baseHtml);
    let pageHtml = replaceOrInsertHeadMeta(
      baseHtml,
      route,
      schemaHtml,
      googleHeadTagsHtml,
      routeModulePreloadHtml
    );
    // Keep the styled boot shell (critical CSS in index.html) covering the
    // crawlable fallback until React mounts and replaces #root. The fallback
    // stays in the HTML for crawlers / no-JS (noscript hides the shell) and
    // matches the app content; it is never shown pale during refresh.
    const bootShell =
      '<div class="rp-boot" role="status" aria-label="Loading RailwayPrep">' +
      '<div class="rp-boot-bar"><img src="/logo.webp" alt="" width="38" height="38" />' +
      '<div class="rp-boot-brand">Railway<span>Prep</span></div></div>' +
      '<div class="rp-boot-wrap"><div class="rp-boot-hero"><b>Your preparation, loading\u2026</b>' +
      '<small>Mock tests, PYQs, notes and answer key tools</small></div>' +
      '<div class="rp-boot-grid">' +
      '<div class="rp-skel" style="height:96px"></div>'.repeat(4) +
      '</div><div class="rp-spin"></div><div class="rp-boot-note">Loading RailwayPrep\u2026</div></div></div>';
    pageHtml = pageHtml.replace(
      /<!--RP_ROOT_START-->[\s\S]*?<!--RP_ROOT_END-->/i,
      `${bootShell}<div class="rp-seo-fallback">${bodyFallback}</div>`
    );

    const outPath =
      route.path === '/'
        ? indexHtmlPath
        : path.join(DIST_DIR, `${route.routeKey}.html`);

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, pageHtml, 'utf8');
    if (
      route.routeKey === 'guides' ||
      route.routeKey === 'tools' ||
      route.routeKey === 'notes' ||
      route.routeKey === 'rrb'
    ) {
      const subIdx = path.join(DIST_DIR, route.routeKey, 'index.html');
      fs.mkdirSync(path.dirname(subIdx), { recursive: true });
      fs.writeFileSync(subIdx, pageHtml, 'utf8');
    }
    generatedCount++;
  }

  // 404 handling: the static host serves dist/404.html for unknown URLs.
  // Vite copies public/404.html into dist; re-assert it here so the page
  // always exists, always carries noindex, and is never added to the
  // sitemap (see generateSitemapXml). Unknown URLs are handed to the SPA,
  // which renders the Option A NotFoundView instead of the home page.
  const notFoundPath = path.join(DIST_DIR, '404.html');
  const publicNotFoundPath = path.join(PUBLIC_DIR, '404.html');
  if (fs.existsSync(publicNotFoundPath)) {
    let notFoundHtml = fs.readFileSync(publicNotFoundPath, 'utf8');
    if (!/name="robots"[^>]*noindex/i.test(notFoundHtml)) {
      notFoundHtml = notFoundHtml.replace(
        /<\/head>/i,
        '    <meta name="robots" content="noindex, follow" />\n  </head>'
      );
    }
    fs.writeFileSync(notFoundPath, notFoundHtml, 'utf8');
  }

  // llms.txt — replace the marked official-updates section with lines
  // generated from src/data/officialUpdates.js (single source of truth).
  try {
    const llmsSrc = fs.readFileSync(path.join(PUBLIC_DIR, 'llms.txt'), 'utf8');
    const section = [...officialUpdatesLlmsLines(), '', ...sscUpdatesLlmsLines()].join('\n');
    const marked = /<!-- OFFICIAL-UPDATES-START -->[\s\S]*?<!-- OFFICIAL-UPDATES-END -->/;
    const llmsOut = marked.test(llmsSrc)
      ? llmsSrc.replace(marked, `<!-- OFFICIAL-UPDATES-START -->\n${section}\n<!-- OFFICIAL-UPDATES-END -->`)
      : `${llmsSrc.trimEnd()}\n\n<!-- OFFICIAL-UPDATES-START -->\n${section}\n<!-- OFFICIAL-UPDATES-END -->\n`;
    fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsOut, 'utf8');
  } catch (err) {
    console.warn('⚠️ SEO Generator: llms.txt update skipped:', err?.message || err);
  }

  const sitemapXml = generateSitemapXml();
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  console.log(`✅ SEO Generator: Wrote ${generatedCount} static crawlable route HTML files + sitemap.xml`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
