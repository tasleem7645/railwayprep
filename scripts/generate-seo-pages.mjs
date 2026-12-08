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
  SEO_ROUTES,
  SITE_ORIGIN,
  LEGAL_PAGE_KEYS,
  routeKeyToLegalTab,
  TOOL_SUBROUTES,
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
import { MATHS_CHAPTER_CATALOG } from '../src/data/maths/mathsCatalog.js';
import { NCERT_CHAPTER_CATALOG } from '../src/data/ncert/ncertCatalog.js';
import {
  normalizeConfusionBreaker,
  pickLocalized,
} from '../src/utils/ncertDataHelper.js';
import { CHEATSHEETS_DATA } from '../src/data/cheatsheetsData.js';
import { RAILWAY_FLASHCARDS } from '../src/data/railwayFlashcardsData.js';
import {
  CURRENT_AFFAIRS_CAPSULES,
  FORM_REJECTION_CHECKS,
  OFFICIAL_21_RRB_ZONES_LINKS,
  SYLLABUS_TRACKER_EXAMS,
} from '../src/data/trafficToolsData.js';
import { FREE_PDF_PACKS } from '../src/utils/freePdfBuilder.js';
import { RAILWAY_AGE_BENCHMARKS, RAILWAY_PAY_LEVELS } from '../src/utils/ageAndSalaryCalculator.js';
import { PYQ_WEIGHTAGE_STATS } from '../src/data/pyqWeightageStatsData.js';
import {
  CUTOFF_CATEGORIES,
  getCutoffBenchmark,
  RRB_ZONES,
  SHIFT_DIFFICULTY_LEVELS,
} from '../src/utils/cutoffCalculator.js';
import { MONETIZATION_CONFIG } from '../src/config/monetizationConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

const ZONE_SEO_CUTOFF_TRACKS = [
  { id: 'alp_cbt1', label: 'RRB ALP CBT-1', test: { title: 'RRB ALP CBT-1', maxMarks: 75 } },
  { id: 'alp_cbt2_a', label: 'RRB ALP CBT-2 Part A', test: { title: 'RRB ALP CBT-2 Part A', maxMarks: 100 } },
  { id: 'ntpc_ug', label: 'RRB NTPC UG CBT-1', test: { title: 'RRB NTPC UG', exam: 'RRB NTPC', maxMarks: 100 } },
  { id: 'ntpc_grad', label: 'RRB NTPC Graduate CBT-1', test: { title: 'RRB NTPC Graduate', exam: 'RRB NTPC Graduate', maxMarks: 100 } },
  { id: 'tech3', label: 'RRB Technician Gr-III', test: { title: 'RRB Technician Grade III', exam: 'Technician', maxMarks: 100 } },
  { id: 'groupd', label: 'RRB Group D Level-1', test: { title: 'RRB Group D Level-1', exam: 'Group D', maxMarks: 100 } },
];

function cleanReadableText(raw = '') {
  return cleanMathMarkupToReadable(String(raw || ''))
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .trim();
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildStructuredData(route, meta, extra = {}) {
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
      sameAs: [meta.telegramChannelUrl, meta.telegramGroupUrl],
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
        'Unlimited access to 1,075+ bilingual RRB ALP, NTPC, Group D, Technician & ITI Trade CBT mock tests, 21,483+ solved PYQs, 26 NCERT interactive science labs, and solved PDF exports.',
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: String(meta.passProPrice),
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
            text: 'Yes. Shift-1 of every RRB exam series (ALP, NTPC Grad/UG, Group D, Technician Grade III) and all NCERT Class 9 and 10 bilingual text notes remain completely free without login.',
          },
        },
        {
          '@type': 'Question',
          name: 'How are Shifts 2 and 3 and all 1,075+ mock tests unlocked?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: `Signing into a free student account immediately unlocks Shifts 2 and 3 across exams. Full access to all 1,075+ mocks, 15 ITI trade papers, and offline PDF sheets is available via Pass Pro (₹${meta.passProPrice}/year) or by inviting 4 verified friends for 90 days free.`,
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
            text: `Pass Pro costs ₹${meta.passProPrice} INR one-time for ${meta.passProValidityDays} days (1 full year) with zero auto-recurring charges.`,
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

  if (route.routeKey.startsWith('notes/')) {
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
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'All 21 RRB Zones', item: `${SITE_ORIGIN}/rrb` },
          { '@type': 'ListItem', position: 3, name: `${zone.name} (${zone.code})`, item: fullUrl },
        ],
      });
      schemas.push({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: `What is the official website of ${zone.name} (${zone.code})?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `The verified official website of ${zone.name} is ${zone.officialUrl}, serving ${zone.railwayZone} (${zone.states}).`,
            },
          },
          {
            '@type': 'Question',
            name: `What is the expected safe cutoff for ${zone.name} in RRB ALP and Group D?`,
            acceptedAnswer: {
              '@type': 'Answer',
              text: `${zone.name} falls in the ${zone.competition} competition tier. Expected UR safe benchmark is ~${alpBm.cutoffs.UR}/75 for ALP CBT-1 and ~${groupDBm.cutoffs.UR}/100 for Group D Level-1 (plus 35% mandatory in ALP CBT-2 Part B Trade Test).`,
            },
          },
        ],
      });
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
      schemas.push({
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
    .map((obj) => `<script type="application/ld+json">${JSON.stringify(obj)}</script>`)
    .join('\n    ');
}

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

function buildStaticNavAndFooterHtml(meta) {
  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/mock-tests', label: 'Test Series' },
    { href: '/pyq-explorer', label: 'PYQ Bank' },
    { href: '/notes', label: 'NCERT Science Notes' },
    { href: '/guides', label: 'Study Guides' },
    { href: '/rrb', label: '21 RRB Zones' },
    { href: '/syllabus', label: 'Syllabus' },
    { href: '/daily-quiz', label: 'Daily Quiz' },
    { href: '/pricing', label: `Pricing (₹${meta.passProPrice})` },
    { href: '/tools', label: 'Tools' },
    { href: '/books', label: 'Books' },
  ];

  const footerLinks = [
    { href: '/about-us', label: 'About Us' },
    { href: '/pricing', label: 'Pricing' },
    { href: '/privacy-policy', label: 'Privacy Policy' },
    { href: '/terms-and-conditions', label: 'Terms & Conditions' },
    { href: '/refund-policy', label: 'Refund Policy' },
    { href: '/shipping-policy', label: 'Digital Delivery Policy' },
    { href: '/disclaimer', label: 'Disclaimer' },
    { href: '/contact-us', label: 'Contact Us' },
  ];

  return {
    header: `<header style="padding:16px 20px;border-bottom:1px solid #1e293b;background:#070B18;">
      <a href="/" style="color:#fff;font-weight:800;text-decoration:none;font-size:18px;">${escapeHtml(meta.brandName)}</a>
      <nav aria-label="Main navigation" style="margin-top:10px;display:flex;flex-wrap:wrap;gap:12px;">
        ${navLinks.map((l) => `<a href="${l.href}" style="color:#5eead4;font-size:13px;text-decoration:none;">${escapeHtml(l.label)}</a>`).join('')}
      </nav>
    </header>`,
    footer: `<footer style="padding:24px 20px;border-top:1px solid #1e293b;background:#050811;color:#94a3b8;font-size:12px;">
      <p>${escapeHtml(meta.brandName)} is an independent educational portal not affiliated with Ministry of Railways, RRBs, RDSO, or TCS iON.</p>
      <p>Support: <a href="mailto:${escapeHtml(meta.supportEmail)}" style="color:#5eead4;">${escapeHtml(meta.supportEmail)}</a></p>
      <nav aria-label="Legal &amp; Support Links" style="margin-top:10px;display:flex;flex-wrap:wrap;gap:12px;">
        ${footerLinks.map((l) => `<a href="${l.href}" style="color:#cbd5e1;">${escapeHtml(l.label)}</a>`).join('')}
      </nav>
    </footer>`,
  };
}

function buildStaticBodyHtml(route, policies, meta, extra = {}) {
  const { header, footer } = buildStaticNavAndFooterHtml(meta);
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
  } else if (route.routeKey === 'pricing') {
    mainInner = `
      <section>
        <h1>RailwayPrep PRO Pricing &amp; Plans (INR)</h1>
        <p>${escapeHtml(route.description)}</p>
        <h2>Free Plan — ₹0 Forever</h2>
        <p>Shift 1 full papers open without login; Shifts 2 &amp; 3 free with account login; full NCERT Class 9 &amp; 10 science text notes and daily quizzes.</p>
        <h2>Pass Pro Annual VIP — ₹${meta.passProPrice} INR / ${meta.passProValidityDays} Days (Regular ₹${meta.passProRegularPrice})</h2>
        <p>Instant digital access to 1,075+ bilingual CBT mock tests, 15 ITI trade tests, 21,483+ solved PYQs, 26 interactive NCERT Pro labs, unlimited A4 solved PDFs, and 100% ad-free study mode.</p>
        <h2>Free Referral Unlock — ₹0 (90 Days)</h2>
        <p>Invite 4 verified friends during launch campaign (first 500 aspirants) for a 90-day Pass Pro pass.</p>
        <p>Digital delivery activated immediately online with zero shipping fees. See <a href="/shipping-policy">Digital Delivery Policy</a> and <a href="/refund-policy">Refund Policy</a>.</p>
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
            <li><a href="/guides/rrb-alp-syllabus-medical-cbat" style="color:#5eead4;">RRB ALP CEN 01/2026 Complete Guide: 11,127 Vacancies, A-1 Vision &amp; 5 CBAT Batteries</a></li>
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
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        <section style="margin-top:20px;">
          <h2>All 21 Railway Recruitment Boards — Official Links, Regions &amp; Safe Cutoff Hubs</h2>
          <ul>
            ${RRB_ZONE_SEO_ENTRIES.map(
              (z) => `<li style="margin-bottom:10px;"><a href="${escapeHtml(z.path)}" style="color:#5eead4;font-weight:700;">${escapeHtml(z.name)} (${escapeHtml(z.code)})</a> — ${escapeHtml(z.railwayZone)} (${escapeHtml(z.states)}) • Competition: ${escapeHtml(z.competition)} • Official: ${escapeHtml(z.officialUrl)}</li>`
            ).join('\n')}
          </ul>
        </section>
        <section style="margin-top:20px;">
          <h2>Regional RRB Competition Tier Comparison Table</h2>
          ${renderHtmlTable(
            ['Code', 'RRB Board', 'Railway Zone', 'Competition', 'Baseline Safe Target'],
            RRB_ZONE_SEO_ENTRIES.map((z) => [z.code, z.name, z.railwayZone, z.competition, `${z.expectedCutoff}+`])
          )}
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
      const displayNotices = (directNotices.length > 0 ? directNotices : (extra.liveNotices || [])).slice(0, 8);

      mainInner = `
        <article>
          <p><a href="/rrb" style="color:#5eead4;">← All 21 Official RRB Zones Directory</a> | <a href="/tools/rrb-admit-card-links" style="color:#5eead4;">Live Admit Card Hub</a></p>
          <h1>${escapeHtml(zone.name)} (${escapeHtml(zone.code)}) — Official Website, Live Notices &amp; Safe Cutoff 2026</h1>
          <p>${escapeHtml(zone.description)}</p>
          <ul>
            <li><strong>Official Website:</strong> <a href="${escapeHtml(zone.officialUrl)}" rel="noopener noreferrer" style="color:#5eead4;">${escapeHtml(zone.officialUrl)}</a></li>
            <li><strong>Railway Zone:</strong> ${escapeHtml(zone.railwayZone)}</li>
            <li><strong>States / Coverage:</strong> ${escapeHtml(zone.states)}</li>
            <li><strong>Competition Tier:</strong> ${escapeHtml(zone.competition)}</li>
          </ul>
          <section style="margin-top:20px;">
            <h2>${escapeHtml(zone.name)} Category-Wise Expected Safe Cutoff Benchmarks</h2>
            ${renderHtmlTable(['Exam Stage', 'Max Marks', ...CUTOFF_CATEGORIES], cutoffRows)}
          </section>
          ${displayNotices.length ? `<section style="margin-top:20px;">
            <h2>${directNotices.length > 0 ? `${escapeHtml(zone.name)} Live Official Notices` : 'Latest Railway Recruitment Board Notices'}</h2>
            <ul>
              ${displayNotices.map((n) => `<li><strong>[${escapeHtml(n.source || 'RRB')}${n.cen ? ` • CEN ${escapeHtml(n.cen)}` : ''}]</strong> ${escapeHtml(n.headline)} (${escapeHtml(n.published || '')})</li>`).join('\n')}
            </ul>
          </section>` : ''}
          <section style="margin-top:22px;padding:16px;border:1px solid #1e293b;border-radius:14px;background:#0f172a;">
            <h2>Check Your ${escapeHtml(zone.name)} Answer Key Score &amp; Zone Rank</h2>
            <p>Appeared from ${escapeHtml(zone.name)} (${escapeHtml(zone.code)})? Select your exam calculator to check raw score, TCS normalized marks, ${escapeHtml(zone.name)} Zone Rank, and Category+Zone Rank in seconds:</p>
            <ul>
              <li><a href="/tools/rrb-answer-key-calculator" style="color:#5eead4;">All-in-One RRB Digialm URL Answer Key Checker (${escapeHtml(zone.code)})</a></li>
              <li><a href="/tools/rrb-alp-answer-key-calculator" style="color:#5eead4;">RRB ALP CBT-1 &amp; CBT-2 Answer Key Rank Checker</a></li>
              <li><a href="/tools/rrb-ntpc-answer-key-calculator" style="color:#5eead4;">RRB NTPC Grad / UG Answer Key Calculator</a></li>
              <li><a href="/tools/rrb-group-d-answer-key-calculator" style="color:#5eead4;">RRB Group D Level-1 Answer Key Rank Predictor</a></li>
              <li><a href="/tools/rrb-technician-je-answer-key-calculator" style="color:#5eead4;">RRB Technician Gr-I/III &amp; JE Answer Key Calculator</a></li>
              <li><a href="/tools/rrb-cutoff-competition-archive" style="color:#5eead4;">Compare All 21 RRB Zone Cutoffs &amp; Competition Archive</a></li>
            </ul>
          </section>
          <section style="margin-top:22px;">
            <h2>${escapeHtml(zone.name)} (${escapeHtml(zone.code)}) Frequently Asked Questions</h2>
            <details open>
              <summary><strong>What is the official website of ${escapeHtml(zone.name)} (${escapeHtml(zone.code)})?</strong></summary>
              <p>The verified official website of ${escapeHtml(zone.name)} is <a href="${escapeHtml(zone.officialUrl)}" rel="noopener noreferrer" style="color:#5eead4;">${escapeHtml(zone.officialUrl)}</a>, serving ${escapeHtml(zone.railwayZone)} (${escapeHtml(zone.states)}).</p>
            </details>
            <details>
              <summary><strong>What is the expected safe cutoff for ${escapeHtml(zone.name)} in RRB ALP and Group D?</strong></summary>
              <p>${escapeHtml(zone.name)} falls in the ${escapeHtml(zone.competition)} competition tier. Expected UR safe benchmark is ~${cutoffRows[0]?.[2] ?? zone.expectedCutoff}/75 for ALP CBT-1 and ~${cutoffRows[5]?.[2] ?? 62}/100 for Group D Level-1.</p>
            </details>
          </section>
          <section style="margin-top:22px;">
            <h2>All 21 RRB Regional Portals &amp; Cutoffs</h2>
            <ul>
              ${RRB_ZONE_SEO_ENTRIES.filter((z) => z.code !== zone.code)
                .map((z) => `<li><a href="${escapeHtml(z.path)}" style="color:#5eead4;">${escapeHtml(z.name)} (${escapeHtml(z.code)})</a> — ${escapeHtml(z.competition)} Competition</li>`)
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
          <h2>Official Bilingual CBT Test Series Architecture (1,075+ Tests)</h2>
          ${renderHtmlTable(
            ['Test Series Track', 'Paper Structure', 'Access Tier', 'Marking Pattern'],
            [
              ['RRB ALP 2026 CBT-1 (CEN 01/2026)', '9 Full Shifts (75 Qs / 60 Mins) + Subject Sectionals', 'Shift 1 Free (No Login) • Shifts 2–3 Free Login', '+1 Correct, -0.33 Negative'],
              ['RRB ALP 2025 CBT-1 Solved Papers', '10 Official Shift Papers + Topic Sectionals', 'Shift 1 Free • Full Series via Pass Pro / Referral', '+1 Correct, -0.33 Negative'],
              ['RRB ALP CBT-2 Part A & 15 ITI Trades', '2 Part-A Shifts (100 Qs) + 30 Technical Trade Tests', 'Part-A & Trade Shift 1 Free • 35% Trade Gauge', '+1 Correct, -0.33 Negative'],
              ['RRB NTPC Graduate CBT-1 (CEN 06/2025 & CEN 05/2024)', '71 Official Shifts (24 Mar 2026 + 47 Jun 2025 • 355 Sectionals)', 'Shift 1 + 5 Sectionals Free per Cycle', '+1 Correct, -0.33 Negative'],
              ['RRB NTPC UG CBT-1 (CEN 06/2024)', '57 Official Shifts (GA 40, Maths 30, Reasoning 30)', 'Shift 1 + 3 Sectionals Free', '+1 Correct, -0.33 Negative'],
              ['RRB Group D Level-1 (CEN 09/2025)', '48 Official 100-Q Bilingual Shifts + Sectionals', 'Shift 1 + 4 Sectionals Free', '+1 Correct, -0.33 Negative'],
              ['RRB Technician Grade III (CEN 02/2024)', '23 Full 100-Q Shifts + 92 Subject Sectionals', 'Shift 1 + 4 Sectionals Free', '+1 Correct, -0.33 Negative'],
            ]
          )}
        </section>
        <section style="margin-top:20px;">
          <h2>Official Railway Recruitment Exam Stages &amp; Passing Rules</h2>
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
            <li>Instant raw score, +1 / -0.33 negative marking deduction analysis, accuracy percentage, and per-question speed radar.</li>
            <li>Mistake Notebook automatic capture with SM-2 Spaced Repetition (Day 1 → Day 3 → Day 7 → Day 21) CBT re-tests.</li>
            <li>Printable bilingual A4 Shift PDF exports and <a href="/guides/21-rrb-zones-expected-cutoff-guide" style="color:#5eead4;">Zone-Wise Expected Cutoff Benchmarks</a>.</li>
          </ul>
        </section>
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
  } else if (route.routeKey === 'daily-quiz') {
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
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
          <p>Also join daily scheduled bilingual PYQ polls (10:00 AM, 06:00 PM &amp; 09:00 PM IST Super-3 Rapid Fire) on Telegram via <a href="https://t.me/RailwayPrep_Official" style="color:#5eead4;">@RailwayPrep_Official</a>.</p>
        </section>
      </article>`;
  } else if (route.routeKey === 'tools' || isToolRoute(route.routeKey)) {
    const subTab = extractToolSubTab(route.routeKey);
    const alpExam = RAILWAY_SYLLABUS.find((e) => e.id === 'rrb-alp');
    const siblingLinksHtml = `
      <section style="margin-top:24px;">
        <h2>All Free Railway Aspirant Tools on RailwayPrep PRO</h2>
        <ul>
          ${TOOL_SUBROUTES.map(
            (t) => `<li><a href="${escapeHtml(t.path)}" style="color:#5eead4;">${escapeHtml(t.title.replace(' | RailwayPrep PRO', ''))}</a> — ${escapeHtml(t.description)}</li>`
          ).join('\n')}
        </ul>
      </section>`;

    let specificHtml = '';
    if (subTab === 'answer-key') {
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
          <h2 style="margin-top:22px;">Related Exam Calculators, Zone Portals &amp; Syllabus Guides</h2>
          <ul>
            <li><a href="${escapeHtml(focused.guideHref)}" style="color:#5eead4;">${escapeHtml(focused.guideTitle)}</a></li>
            <li><a href="/guides/21-rrb-zones-expected-cutoff-guide" style="color:#5eead4;">21 RRB Zones Expected Cutoff &amp; Vacancy Strategy Guide</a></li>
            <li><a href="/rrb" style="color:#5eead4;">Explore All 21 Official RRB Regional Websites &amp; Cutoffs</a></li>
            <li><a href="/tools/rrb-paramedical-answer-key-calculator" style="color:#5eead4;">RRB Paramedical Categories 2026 Answer Key &amp; Rank Checker</a></li>
            <li><a href="/tools/rrb-alp-answer-key-calculator" style="color:#5eead4;">RRB ALP Answer Key Score &amp; Trade Cutoff Calculator</a></li>
            <li><a href="/tools/rrb-ntpc-answer-key-calculator" style="color:#5eead4;">RRB NTPC CBT-1 &amp; CBT-2 Answer Key Rank Predictor</a></li>
            <li><a href="/tools/rrb-group-d-answer-key-calculator" style="color:#5eead4;">RRB Group D Answer Key Marks &amp; PET Rank Calculator</a></li>
            <li><a href="/tools/rrb-technician-je-answer-key-calculator" style="color:#5eead4;">RRB Technician Gr I/III &amp; JE Answer Key Calculator</a></li>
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
          <h2>Official Railway CBT Chapter-Wise Weightage Matrix (${PYQ_WEIGHTAGE_STATS.summary?.totalUniqueQuestions?.toLocaleString('en-IN') || '21,525'} PYQs Across ${PYQ_WEIGHTAGE_STATS.summary?.totalShifts || 220} Shifts)</h2>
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

    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${specificHtml}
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
  } else if (route.routeKey === 'current-affairs') {
    mainInner = `
      <article>
        <h1>${escapeHtml(route.title)}</h1>
        <p>${escapeHtml(route.description)}</p>
        ${CURRENT_AFFAIRS_CAPSULES.map(
          (cap) => `<section style="margin-top:20px;">
            <h2>${escapeHtml(cap.titleEn)} (${escapeHtml(cap.tag)})</h2>
            <p>${escapeHtml(cap.titleHi)}</p>
            <ul>${cap.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('\n')}</ul>
          </section>`
        ).join('\n')}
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
          <p>Disclosure: RailwayPrep PRO participates in the Amazon Associates program. Always check latest edition and pricing on Amazon.in before ordering. Pair printed chapterwise PYQ books with our <a href="/guides" style="color:#5eead4;">free online Study Guides</a> and <a href="/mock-tests" style="color:#5eead4;">1,075+ Bilingual CBT Mocks</a>.</p>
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
          <p><strong>RailwayPrep.com</strong> (${escapeHtml(meta.brandName)}) helps Indian Railway candidates prepare for RRB ALP, NTPC, Group D, Technician, JE &amp; RPF using 1,075+ official bilingual mock papers (+1 / -0.33 negative marking), 21,483+ solved PYQs, live Answer Key &amp; Shift Rank calculators, 26 NCERT Class 9–10 visual science labs, and interactive Maths Mastery Pro modules (weekly releases included free).</p>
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
            <li><a href="/mock-tests" style="color:#5eead4;">1,075+ Bilingual Railway CBT Mock Tests</a> (Shift 1 free without login; Shifts 2–3 free after signup)</li>
            <li><a href="/pyq-explorer" style="color:#5eead4;">21,483+ Topic-Wise Railway PYQ Bank</a> with Star Bookmarks &amp; Mistake Notebook SRS</li>
            <li><a href="/notes" style="color:#5eead4;">26 NCERT Class 9–10 Visual Science Chapter Notes</a> &amp; <a href="/super-coaching" style="color:#5eead4;">Maths Mastery Studio</a></li>
            <li><a href="/tools" style="color:#5eead4;">All 17 Free Railway Exam Calculators, Normalization &amp; Tools</a></li>
            <li><a href="/rrb" style="color:#5eead4;">All 21 Official RRB Zone Portals, Live Notices &amp; Safe Cutoffs</a></li>
            <li><a href="/pricing" style="color:#5eead4;">Pass Pro Annual Plan (₹${meta.passProPrice}/Year INR)</a> or Free 4-Referral Unlock</li>
          </ul>
        </section>
      </article>`;
  }

  return `${header}
  <main style="max-width:960px;margin:0 auto;padding:32px 20px;color:#e2e8f0;line-height:1.6;">
    ${mainInner}
  </main>
  ${footer}`;
}

function buildGoogleVerificationTags() {
  const tags = [];
  const pubId = String(process.env.VITE_ADSENSE_PUB_ID || '').trim();
  const gaId = String(process.env.VITE_GA_MEASUREMENT_ID || 'G-QZ0E3GB70N').trim();
  const gscToken = String(process.env.VITE_GSC_VERIFICATION || '').trim();

  if (/^ca-pub-\d{10,20}$/.test(pubId) && !pubId.includes('XXXX')) {
    tags.push(`<meta name="google-adsense-account" content="${escapeHtml(pubId)}" />`);
    tags.push(
      `<script async data-rp-adsense="1" src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        pubId
      )}" crossorigin="anonymous"></script>`
    );
  }
  if (gscToken && !gscToken.includes('XXXX')) {
    tags.push(`<meta name="google-site-verification" content="${escapeHtml(gscToken)}" />`);
  }
  if (/^G-[A-Z0-9]{6,16}$/i.test(gaId) && !gaId.includes('XXXX')) {
    tags.push(
      `<script async data-rp-gtag="1" src="https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}"></script>`
    );
    tags.push(
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${escapeHtml(
        gaId
      )}',{anonymize_ip:true});</script>`
    );
  }
  return tags.join('\n    ');
}

function buildRouteModulePreloads(route, assetFiles = [], baseHtml = '') {
  if (!route || !Array.isArray(assetFiles) || !assetFiles.length) return '';
  const rk = String(route.routeKey || '');
  const prefixes = [];

  if (route.path === '/') {
    prefixes.push('HomePageView-', 'Footer-');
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
  } else if (rk === 'syllabus') {
    prefixes.push('SyllabusView-');
  } else if (rk === 'daily-quiz') {
    prefixes.push('DailyQuizView-');
  } else if (rk === 'free-pdfs') {
    prefixes.push('FreePdfHubView-');
  } else if (rk === 'current-affairs') {
    prefixes.push('DailyAffairsView-');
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
  if (rk === 'mock-tests') {
    preloads.push('<link rel="preload" as="image" href="/images/track-alp.webp" fetchpriority="high" />');
  } else if (rk === 'pricing') {
    preloads.push('<link rel="preload" as="image" href="/images/promo-pass-pro.webp" fetchpriority="high" />');
  } else if (rk.includes('answer-key')) {
    preloads.push('<link rel="preload" as="image" href="/images/slide-answer-key.webp" fetchpriority="high" />');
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
  out = out.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(route.description)}" />`
  );
  out = out.replace(
    /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="keywords" content="${escapeHtml(route.keywords)}" />`
  );
  out = out.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${escapeHtml(route.ogType || 'website')}" />`
  );
  out = out.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(route.title)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(route.description)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`
  );

  const headInject = [routeModulePreloadHtml, structuredDataHtml, googleHeadTagsHtml]
    .filter(Boolean)
    .join('\n    ');
  out = out.replace(/<\/head>/i, `    ${headInject}\n  </head>`);
  return out;
}

function generateSitemapXml() {
  const today = new Date().toISOString().slice(0, 10);
  const items = SEO_ROUTES.map((r) => {
    const loc = r.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${r.path}`;
    return `  <url>
    <loc>${loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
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
    pageHtml = pageHtml.replace(
      /<div id="root"><\/div>/i,
      `<div id="root">${bodyFallback}</div>`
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

  const sitemapXml = generateSitemapXml();
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  console.log(`✅ SEO Generator: Wrote ${generatedCount} static crawlable route HTML files + sitemap.xml`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
