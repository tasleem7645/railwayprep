// Shared SEO metadata & route definitions (used by BOTH App.jsx runtime and scripts/generate-seo-pages.mjs)

import { EXPANSION_SEO_ROUTES } from '../data/seoExpansionData.js';
import { EXAM_INFO_EXAMS, EXAM_INFO_KINDS, PYQ_PAPERS, examInfoRouteKey, pyqPaperRouteKey } from '../data/examInfoData.js';
import { NTPC_POSTS, ntpcPostSeoDescription, ntpcPostSeoTitle } from '../data/ntpcPostData.js';
import { PYQ_COUNT_LABEL } from '../constants.js';
import { PYQ_TOPICS, PYQ_ANALYSED_SHIFTS } from '../data/pyqTopicsData.js';
import { NOTES_CATEGORIES } from '../data/notesCategoriesData.js';
import { STUDY_PLANS } from '../data/studyPlansData.js';
import {
  EXAM_CYCLE,
  OFFICIAL_UPDATES,
  OFFICIAL_UPDATES_VERIFIED_ISO,
  getOfficialUpdate,
} from '../data/officialUpdates.js';
import { SSC_UPDATES, SSC_UPDATES_VERIFIED_ISO } from '../data/sscUpdates.js';
import { INFO_PAGES, INFO_PAGES_LASTMOD, getInfoPage, infoPagesForHub } from '../data/infoPagesData.js';

export const SITE_ORIGIN = 'https://railwayprep.com';

export const TOOL_SUBROUTES = [
  {
    subTab: 'answer-key',
    routeKey: 'tools/rrb-answer-key-calculator',
    path: '/tools/rrb-answer-key-calculator',
    title: 'RRB Answer Key Score & Shift Rank Calculator 2026 (URL/HTML)',
    description:
      'Paste Digialm URL or upload .HTML to check RRB NTPC, ALP, Group D & Tech marks (-1/3 rule), live shift rank, 21-zone cutoffs & HD scorecard PNG.',
    keywords:
      'RRB answer key score calculator, Digialm URL rank predictor, RRB shift percentile calculator, NTPC Group D ALP Technician answer key checker',
    changefreq: 'daily',
    priority: '0.95',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/rrb-paramedical-answer-key-calculator',
    path: '/tools/rrb-paramedical-answer-key-calculator',
    title: 'RRB Paramedical Categories 2026 Answer Key Out — Check Marks, Rank & Cutoff | RailwayPrep PRO',
    description:
      'RRB Paramedical Categories Exam 2026 (CEN 05/2026) Answer Key Out! Check Nursing Superintendent, Pharmacist, Health Inspector, Lab Assistant & Radiographer marks via Digialm URL or .HTML, view 21-RRB cutoffs & claim ₹10 Study Wallet Gift.',
    keywords:
      'RRB Paramedical answer key 2026, CEN 05/2026 answer key link, RRB Nursing Superintendent rank predictor, Pharmacist Lab Assistant cutoff marks checker, rrb digialm 103377 answer key',
    changefreq: 'daily',
    priority: '0.98',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/rrb-ntpc-answer-key-calculator',
    path: '/tools/rrb-ntpc-answer-key-calculator',
    title: 'RRB NTPC Answer Key Calculator 2026 (CEN 06/2026) | Rank & Cut-off Predictor',
    description:
      'NTPC Graduate CBT-1 (CEN 06/2026, 23–31 Dec 2026) answer key is expected in the first half of January 2027 — save your response sheet. Check NTPC Graduate and UG CBT-1/CBT-2 marks via the official Digialm URL for normalized estimate, live shift rank and 21 RRB zone cutoff.',
    keywords:
      'RRB NTPC answer key calculator 2026, NTPC CBT 1 rank predictor, NTPC shift average percentile, rrb digialm url score checker',
    changefreq: 'daily',
    priority: '0.94',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/rrb-alp-answer-key-calculator',
    path: '/tools/rrb-alp-answer-key-calculator',
    title: 'RRB ALP CBT-1 & CBT-2 Answer Key Score Calculator 2026 | Rank & Trade Cutoff',
    description:
      'Paste RRB ALP Answer Key URL or upload response sheet HTML to calculate 75-mark CBT-1 or 100-mark CBT-2 Part A + 35% Trade Part B score, live shift rank and 21-zone expected cutoff.',
    keywords:
      'RRB ALP answer key calculator 2026, ALP CBT 1 rank predictor, ALP CBT 2 Part A score calculator, ALP CEN 01/2026 response sheet checker',
    changefreq: 'weekly',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/rrb-group-d-answer-key-calculator',
    path: '/tools/rrb-group-d-answer-key-calculator',
    title: 'RRB Group D Level-1 Answer Key Marks & PET Rank Predictor 2026 | RailwayPrep PRO',
    description:
      'Check RRB Group D Level-1 (CEN 09/2025) response sheet marks via direct Digialm URL or HTML file. Get +1 / -0.33 score, bonus marks, normalized estimate & PET shortlisting prediction across all 21 RRBs.',
    keywords:
      'RRB Group D answer key calculator, Group D Level 1 rank predictor, Railway Group D normalized marks checker',
    changefreq: 'weekly',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/rrb-technician-je-answer-key-calculator',
    path: '/tools/rrb-technician-je-answer-key-calculator',
    title: 'RRB Technician Grade I/III & RRB JE Answer Key Rank Predictor 2026 | RailwayPrep PRO',
    description:
      'Instantly compute RRB Technician Grade-III, Grade-I Signal and RRB JE CBT marks using official Digialm Answer Key URL, view Objection Question IDs, live shift rank and zone cutoffs.',
    keywords:
      'RRB Technician answer key calculator, RRB JE CBT 1 rank predictor, Technician Grade 3 response sheet checker',
    changefreq: 'weekly',
    priority: '0.9',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/ssc-gd-answer-key-calculator',
    path: '/tools/ssc-gd-answer-key-calculator',
    title: 'SSC GD Answer Key Checker 2026 — Score, State-wise Rank & Cutoff | RailwayPrep',
    description:
      'Upload SSC GD Constable response sheet to check marks (+2 / -0.25), state x area x gender x category rank, expected state-wise cutoff, toppers and shift analysis. Free, no login.',
    keywords:
      'SSC GD answer key checker, SSC GD score calculator, SSC GD state wise cutoff, SSC GD rank predictor, SSC GD response sheet',
    changefreq: 'daily',
    priority: '0.94',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/ssc-mts-answer-key-calculator',
    path: '/tools/ssc-mts-answer-key-calculator',
    title: 'SSC MTS Answer Key Checker 2026 — Session-II Score, State-wise Rank & Cutoff | RailwayPrep',
    description:
      'Upload SSC MTS & Havaldar response sheet to check Session-II merit marks (/150, +3 / -1), Session-I qualifying status, state-wise rank and expected cutoff. Free, no login.',
    keywords:
      'SSC MTS answer key checker, SSC MTS score calculator, SSC MTS state wise cutoff, SSC MTS rank predictor, SSC Havaldar answer key',
    changefreq: 'daily',
    priority: '0.94',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/ssc-cgl-answer-key-calculator',
    path: '/tools/ssc-cgl-answer-key-calculator',
    title: 'SSC CGL Answer Key Checker 2026 — Tier-I & Tier-II Score, Rank & Cutoff | RailwayPrep',
    description:
      'Upload SSC CGL response sheet to check Tier-I score (+2 / -0.50, qualifying) and Tier-II merit marks out of 390 (JSO/SI and AAO 590), sectional qualifying status, category and post-list-wise expected cutoff. Free, no login.',
    keywords:
      'SSC CGL answer key checker, SSC CGL score calculator, SSC CGL Tier 2 marks 390, SSC CGL rank predictor, SSC CGL cutoff',
    changefreq: 'daily',
    priority: '0.94',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/ssc-chsl-answer-key-calculator',
    path: '/tools/ssc-chsl-answer-key-calculator',
    title: 'SSC CHSL Answer Key Checker 2026 — Tier-I & Tier-II Score, Rank & Cutoff | RailwayPrep',
    description:
      'Upload SSC CHSL response sheet to check Tier-I score (+2 / -0.50, qualifying) and Tier-II merit marks out of 360, computer and typing qualifying status, category and post-group-wise expected cutoff. Free, no login.',
    keywords:
      'SSC CHSL answer key checker, SSC CHSL score calculator, SSC CHSL Tier 2 marks 360, SSC CHSL rank predictor, SSC CHSL cutoff',
    changefreq: 'daily',
    priority: '0.94',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/ssc-stenographer-answer-key-calculator',
    path: '/tools/ssc-stenographer-answer-key-calculator',
    title: 'SSC Stenographer Answer Key Checker 2026 — Score, Rank & Cutoff | RailwayPrep',
    description:
      'Upload SSC Stenographer response sheet to check Grade C & D CBE score (+1 / -0.25), grade and category-wise expected cutoff, skill test qualifying guidance. Free, no login.',
    keywords:
      'SSC Stenographer answer key checker, SSC Stenographer score calculator, SSC Stenographer rank predictor, SSC Stenographer cutoff, SSC Stenographer response sheet',
    changefreq: 'daily',
    priority: '0.94',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/ssc-je-answer-key-calculator',
    path: '/tools/ssc-je-answer-key-calculator',
    title: 'SSC JE Answer Key Checker 2026 — Score, Rank & Cutoff | RailwayPrep',
    description:
      'Upload SSC JE response sheet to check Paper-I qualifying score and Paper-II merit marks out of 300, branch and category-wise expected cutoff. Free, no login.',
    keywords:
      'SSC JE answer key checker, SSC JE score calculator, SSC JE rank predictor, SSC JE cutoff, SSC JE response sheet',
    changefreq: 'daily',
    priority: '0.94',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/ssc-selection-post-answer-key-calculator',
    path: '/tools/ssc-selection-post-answer-key-calculator',
    title: 'SSC Selection Post Answer Key Checker 2026 — Score, Rank & Cutoff | RailwayPrep',
    description:
      'Upload SSC Selection Post response sheet to check Matriculation, Higher Secondary and Graduation level CBE score (+2 / -0.50), post-wise expected cutoff. Free, no login.',
    keywords:
      'SSC Selection Post answer key checker, SSC Selection Post score calculator, SSC Selection Post rank predictor, SSC Selection Post cutoff, SSC Selection Post response sheet',
    changefreq: 'daily',
    priority: '0.94',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/ssc-delhi-police-constable-answer-key-calculator',
    path: '/tools/ssc-delhi-police-constable-answer-key-calculator',
    title: 'SSC Delhi Police Constable Answer Key Checker 2026 — Score, Rank & Cutoff | RailwayPrep',
    description:
      'Upload SSC Delhi Police Constable response sheet to check CBE score (+1 / -0.25), category and gender-wise expected cutoff. Free, no login.',
    keywords:
      'SSC Delhi Police Constable answer key checker, SSC Delhi Police Constable score calculator, SSC Delhi Police Constable rank predictor, SSC Delhi Police Constable cutoff, SSC Delhi Police Constable response sheet',
    changefreq: 'daily',
    priority: '0.94',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/ssc-delhi-police-head-constable-answer-key-calculator',
    path: '/tools/ssc-delhi-police-head-constable-answer-key-calculator',
    title: 'SSC Delhi Police Head Constable Answer Key Checker 2026 — Score, Rank & Cutoff | RailwayPrep',
    description:
      'Upload SSC Delhi Police Head Constable response sheet to check Ministerial and AWO/TPO CBE score (+1 / -0.25), category and gender-wise expected cutoff, typing test guidance. Free, no login.',
    keywords:
      'SSC Delhi Police Head Constable answer key checker, SSC Delhi Police Head Constable score calculator, SSC Delhi Police Head Constable rank predictor, SSC Delhi Police Head Constable cutoff, SSC Delhi Police Head Constable response sheet',
    changefreq: 'daily',
    priority: '0.94',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/ssc-cpo-si-answer-key-calculator',
    path: '/tools/ssc-cpo-si-answer-key-calculator',
    title: 'SSC SI Delhi Police & CAPF (CPO) Answer Key Checker 2026 — Score, Rank & Cutoff | RailwayPrep',
    description:
      'Upload SSC SI Delhi Police & CAPF (CPO) response sheet to check Paper-I shortlisting score and Paper-II merit marks out of 320, force, category and gender-wise expected cutoff. Free, no login.',
    keywords:
      'SSC SI Delhi Police & CAPF (CPO) answer key checker, SSC SI Delhi Police & CAPF (CPO) score calculator, SSC SI Delhi Police & CAPF (CPO) rank predictor, SSC SI Delhi Police & CAPF (CPO) cutoff, SSC SI Delhi Police & CAPF (CPO) response sheet',
    changefreq: 'daily',
    priority: '0.94',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/ssc-jht-answer-key-calculator',
    path: '/tools/ssc-jht-answer-key-calculator',
    title: 'SSC JHT Hindi Translator Answer Key Checker 2026 — Score, Rank & Cutoff | RailwayPrep',
    description:
      'Upload SSC JHT Hindi Translator response sheet to check Paper-I score (+1 / -0.25), post and category-wise expected cutoff, Paper-II descriptive guidance. Free, no login.',
    keywords:
      'SSC JHT Hindi Translator answer key checker, SSC JHT Hindi Translator score calculator, SSC JHT Hindi Translator rank predictor, SSC JHT Hindi Translator cutoff, SSC JHT Hindi Translator response sheet',
    changefreq: 'daily',
    priority: '0.94',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/ssc-scientific-assistant-imd-answer-key-calculator',
    path: '/tools/ssc-scientific-assistant-imd-answer-key-calculator',
    title: 'SSC Scientific Assistant IMD Answer Key Checker 2026 — Score, Rank & Cutoff | RailwayPrep',
    description:
      'Upload SSC Scientific Assistant IMD response sheet to check Paper-I qualifying score and Paper-II merit marks out of 300, subject stream and category-wise expected cutoff. Free, no login.',
    keywords:
      'SSC Scientific Assistant IMD answer key checker, SSC Scientific Assistant IMD score calculator, SSC Scientific Assistant IMD rank predictor, SSC Scientific Assistant IMD cutoff, SSC Scientific Assistant IMD response sheet',
    changefreq: 'daily',
    priority: '0.94',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/ssc-delhi-police-driver-answer-key-calculator',
    path: '/tools/ssc-delhi-police-driver-answer-key-calculator',
    title: 'SSC Delhi Police Constable (Driver) Answer Key Checker 2026 — Score, Rank & Cutoff | RailwayPrep',
    description:
      'Upload Delhi Police Constable (Driver) response sheet to check CBE score (+1 / -0.25), category and list-wise expected cutoff. Free, no login.',
    keywords:
      'SSC Delhi Police Driver answer key checker, Delhi Police Constable Driver score calculator, rank predictor, cutoff',
    changefreq: 'daily',
    priority: '0.94',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/up-police-constable-answer-key-checker',
    path: '/tools/up-police-constable-answer-key-checker',
    title: 'UP Police Constable Answer Key Checker 2026 — Score, Rank & Cutoff | RailwayPrep',
    description:
      'Enter correct/wrong counts from the official UP Police Constable key to check raw marks out of 300 (no negative marking in the 2025 cycle), category-wise live rank and expected cutoff. Free, no login.',
    keywords:
      'UP Police Constable Answer Key Checker 2026, score calculator, rank predictor, expected cutoff, answer key',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/up-police-si-answer-key-checker',
    path: '/tools/up-police-si-answer-key-checker',
    title: 'UP Police SI Answer Key Checker 2026 — Score, Sectional Gate & Cutoff | RailwayPrep',
    description:
      'Check UP Police Sub-Inspector written marks out of 400 (+2.5, no negative), 35% sectional qualifying gate, 50% aggregate rule and category-wise rank. Free, no login.',
    keywords:
      'UP Police SI Answer Key Checker 2026, score calculator, rank predictor, expected cutoff, answer key',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/ctet-answer-key-checker',
    path: '/tools/ctet-answer-key-checker',
    title: 'CTET Answer Key Checker 2026 — Paper I & II Score and Pass Marks | RailwayPrep',
    description:
      'Enter correct answers to check CTET Paper I and Paper II score out of 150, 90/150 pass verdict and section-wise marks. No negative marking. Free, no login.',
    keywords:
      'CTET Answer Key Checker 2026, score calculator, rank predictor, expected cutoff, answer key',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/ibps-po-score-estimator',
    path: '/tools/ibps-po-score-estimator',
    title: 'IBPS PO Score Estimator 2026 — Prelims & Mains Attempts Calculator | RailwayPrep',
    description:
      'Estimate IBPS PO Prelims and Mains score from attempts and accuracy with sectional cutoff rules and category-wise rank. Unofficial estimate — IBPS publishes no answer key before the result.',
    keywords:
      'IBPS PO Score Estimator 2026, score calculator, rank predictor, expected cutoff, answer key',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/ibps-clerk-score-estimator',
    path: '/tools/ibps-clerk-score-estimator',
    title: 'IBPS Clerk Score Estimator 2026 — State-wise Prelims & Mains Calculator | RailwayPrep',
    description:
      'Estimate IBPS Clerk (CSA) Prelims and Mains score from attempts with sectional cutoff and state-wise category rank. Unofficial estimate, free, no login.',
    keywords:
      'IBPS Clerk Score Estimator 2026, score calculator, rank predictor, expected cutoff, answer key',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/sbi-po-score-estimator',
    path: '/tools/sbi-po-score-estimator',
    title: 'SBI PO Score Estimator 2026 — Prelims & Mains Attempts Calculator | RailwayPrep',
    description:
      'Estimate SBI PO Prelims and Mains objective score from attempts and accuracy with sectional rules and category-wise rank. Unofficial estimate, free, no login.',
    keywords:
      'SBI PO Score Estimator 2026, score calculator, rank predictor, expected cutoff, answer key',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/sbi-clerk-score-estimator',
    path: '/tools/sbi-clerk-score-estimator',
    title: 'SBI Clerk Score Estimator 2026 — State-wise Prelims & Mains Calculator | RailwayPrep',
    description:
      'Estimate SBI Clerk (Junior Associates) Prelims and Mains score from attempts with state-wise category rank. Unofficial estimate, free, no login.',
    keywords:
      'SBI Clerk Score Estimator 2026, score calculator, rank predictor, expected cutoff, answer key',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/rbi-assistant-score-estimator',
    path: '/tools/rbi-assistant-score-estimator',
    title: 'RBI Assistant Score Estimator 2026 — Prelims & Mains Calculator | RailwayPrep',
    description:
      'Estimate RBI Assistant Prelims and Mains score from attempts and accuracy with sectional cutoff and office-wise category rank. Unofficial estimate, free, no login.',
    keywords:
      'RBI Assistant Score Estimator 2026, score calculator, rank predictor, expected cutoff, answer key',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/upsc-prelims-answer-key-checker',
    path: '/tools/upsc-prelims-answer-key-checker',
    title: 'UPSC Prelims Answer Key Checker 2026 — GS-I Score & CSAT Qualifying | RailwayPrep',
    description:
      'Check UPSC Civil Services Prelims GS Paper I marks out of 200 (+2 / -0.67) and CSAT qualifying verdict at 33% (66/200), category-wise rank. Free, no login.',
    keywords:
      'UPSC Prelims Answer Key Checker 2026, score calculator, rank predictor, expected cutoff, answer key',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/bihar-police-constable-answer-key-checker',
    path: '/tools/bihar-police-constable-answer-key-checker',
    title: 'Bihar Police Constable Answer Key Checker 2026 — Written Score & PET Guidance | RailwayPrep',
    description:
      'Check Bihar Police Constable written marks out of 100 and 30% qualifying verdict. Written is qualifying only; final merit is PET. Free, no login.',
    keywords:
      'Bihar Police Constable Answer Key Checker 2026, score calculator, rank predictor, expected cutoff, answer key',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/mp-police-constable-answer-key-checker',
    path: '/tools/mp-police-constable-answer-key-checker',
    title: 'MP Police Constable Answer Key Checker 2026 — CBT Score & Rank | RailwayPrep',
    description:
      'Check MP Police Constable CBT marks out of 100 (no negative marking), category-wise live rank and normalised shortlist guidance. Free, no login.',
    keywords:
      'MP Police Constable Answer Key Checker 2026, score calculator, rank predictor, expected cutoff, answer key',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/rajasthan-police-constable-answer-key-checker',
    path: '/tools/rajasthan-police-constable-answer-key-checker',
    title: 'Rajasthan Police Constable Answer Key Checker 2026 — Score & District Cutoff | RailwayPrep',
    description:
      'Check Rajasthan Police Constable written marks out of 150 (+1 / -0.25), qualifying verdict and district/category/gender-wise rank. Free, no login.',
    keywords:
      'Rajasthan Police Constable Answer Key Checker 2026, score calculator, rank predictor, expected cutoff, answer key',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/upsssc-pet-answer-key-checker',
    path: '/tools/upsssc-pet-answer-key-checker',
    title: 'UPSSSC PET Answer Key Checker 2026 — Raw Score Calculator | RailwayPrep',
    description:
      'Check UPSSSC PET raw marks out of 100 (+1 / -0.25) and screening score guidance. Official score is normalised and valid for 3 years. Free, no login.',
    keywords:
      'UPSSSC PET Answer Key Checker 2026, score calculator, rank predictor, expected cutoff, answer key',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/upsssc-lekhpal-answer-key-checker',
    path: '/tools/upsssc-lekhpal-answer-key-checker',
    title: 'UPSSSC Lekhpal Answer Key Checker 2026 — Score, Rank & Cutoff | RailwayPrep',
    description:
      'Check UPSSSC Lekhpal main exam marks out of 100 (+1 / -0.25), section-wise marks and category-wise live rank. Free, no login.',
    keywords:
      'UPSSSC Lekhpal Answer Key Checker 2026, score calculator, rank predictor, expected cutoff, answer key',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/bssc-answer-key-checker',
    path: '/tools/bssc-answer-key-checker',
    title: 'BSSC Inter Level & CGL Answer Key Checker 2026 — Score out of 600 | RailwayPrep',
    description:
      'Check Bihar SSC Inter Level and CGL Prelims and Mains Paper-2 marks out of 600 (+4 / -1) with category-wise rank. Free, no login.',
    keywords:
      'BSSC Inter Level & CGL Answer Key Checker 2026, score calculator, rank predictor, expected cutoff, answer key',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'answer-key',
    routeKey: 'tools/dsssb-answer-key-checker',
    path: '/tools/dsssb-answer-key-checker',
    title: 'DSSSB Answer Key Checker 2026 — PRT, TGT & PGT Score and Cutoff | RailwayPrep',
    description:
      'Check DSSSB PRT/TGT marks out of 200 and PGT marks out of 300 (+1 / -0.25), subject-section qualifying gate and post-code category rank. Free, no login.',
    keywords:
      'DSSSB Answer Key Checker 2026, score calculator, rank predictor, expected cutoff, answer key',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'calculator',
    routeKey: 'tools/rrb-score-calculator',
    path: '/tools/rrb-score-calculator',
    title: 'RRB CBT Raw Score & -0.33 Negative Marking Calculator | RailwayPrep PRO',
    description:
      'Compute net CBT-1 & CBT-2 marks under Railway +1 / -0.333 negative marking for RRB ALP, Technician, NTPC and Group D with safe score verdict.',
    keywords: 'RRB score calculator, Railway negative marking calculator, ALP CBT score checker',
    changefreq: 'weekly',
    priority: '0.88',
    ogType: 'website',
  },
  {
    subTab: 'normalization',
    routeKey: 'tools/rrb-normalization-calculator',
    path: '/tools/rrb-normalization-calculator',
    title: 'RRB Normalization Marks & Zone Cutoff Calculator 2026',
    description:
      'Calculate TCS shift difficulty normalization marks & compare expected UR/OBC/EWS/SC/ST cutoffs across all 21 RRB zones for ALP, NTPC, JE & Group D.',
    keywords: 'RRB normalization calculator 2026, Railway shift marks normalization formula, RRB zone cutoff predictor',
    changefreq: 'weekly',
    priority: '0.88',
    ogType: 'website',
  },
  {
    subTab: 'psycho',
    routeKey: 'tools/alp-cbat-psycho-test',
    path: '/tools/alp-cbat-psycho-test',
    title: 'Free RRB ALP CBAT Psycho Test Simulator Online (5 Batteries, T-Score 42+) | RailwayPrep PRO',
    description:
      'Practice all 5 official RRB ALP Stage-3 CBAT psychometric test batteries online with RDSO timing, Memory, Bricks, Directions, Concentration & Similarity tests.',
    keywords: 'ALP CBAT psycho test simulator free, RRB ALP aptitude test online, T score 42 ALP psycho practice',
    changefreq: 'weekly',
    priority: '0.9',
    ogType: 'website',
  },
  {
    subTab: 'eligibility',
    routeKey: 'tools/rrb-eligibility-age-checker',
    path: '/tools/rrb-eligibility-age-checker',
    title: 'RRB ALP, Technician, NTPC & Group D Eligibility Checker 2026 | RailwayPrep PRO',
    description:
      'Verify official qualification, ITI / Diploma / B.Tech / 10+2 PCM post eligibility, Part-B trade mapping, and medical vision criteria across Railway CEN exams.',
    keywords: 'RRB ALP eligibility checker, Railway technician trade eligibility ITI diploma, RRB qualification guide',
    changefreq: 'monthly',
    priority: '0.82',
    ogType: 'website',
  },
  {
    subTab: 'cheatsheets',
    routeKey: 'tools/rrb-formula-cheatsheets',
    path: '/tools/rrb-formula-cheatsheets',
    title: 'Railway Maths, Physics & Chemistry Formula Cheatsheets | RailwayPrep PRO',
    description:
      'One-click copy formula sheets for Railway CBT Physics, Chemistry reactions, Trigonometry, Mensuration, Time & Work, and Profit & Loss shortcuts.',
    keywords: 'Railway science formula sheet, RRB ALP maths shortcuts, Railway quick revision formulas',
    changefreq: 'weekly',
    priority: '0.86',
    ogType: 'article',
  },
  {
    subTab: 'calendar',
    routeKey: 'tools/rrb-exam-calendar',
    path: '/tools/rrb-exam-calendar',
    title: 'RRB Exam Calendar 2026: ALP, Technician, NTPC & Group D Dates | RailwayPrep PRO',
    description:
      'Track Railway Recruitment Board 2026 CBT exam dates, tentative schedules, CEN vacancies, and selection stages for ALP, Technician, NTPC and Group D.',
    keywords: 'RRB exam calendar 2026, Railway upcoming exam dates CEN 2026, NTPC Group D ALP exam schedule',
    changefreq: 'weekly',
    priority: '0.85',
    ogType: 'article',
  },
  {
    subTab: 'photo-resizer',
    routeKey: 'tools/rrb-photo-signature-resizer',
    path: '/tools/rrb-photo-signature-resizer',
    title: 'RRB Photo & Signature KB Resizer (20-50 KB Photo, 10-40 KB Sign) | RailwayPrep PRO',
    description:
      'Free offline-safe browser tool to resize Railway exam passport photo (20-50 KB JPEG) and white-paper signature (10-40 KB) to exact RRB CEN upload guidelines.',
    keywords: 'RRB photo resize 20 to 50 kb, Railway signature resizer 10 to 40 kb, RRB form photo compressor online',
    changefreq: 'weekly',
    priority: '0.9',
    ogType: 'website',
  },
  {
    subTab: 'age-salary',
    routeKey: 'tools/rrb-age-salary-calculator',
    path: '/tools/rrb-age-salary-calculator',
    title: 'RRB Age Eligibility Checker (DOB) & 7th CPC In-Hand Salary Calculator | RailwayPrep PRO',
    description:
      'Check exact Date of Birth age eligibility with OBC/SC/ST/PwBD relaxations across ALP, NTPC, Group D, Tech & RPF and calculate 7th CPC Railway In-Hand Salary & ALP Running Allowance.',
    keywords: 'RRB age limit calculator DOB 2026, RRB ALP in hand salary running allowance, Group D NTPC salary calculator',
    changefreq: 'weekly',
    priority: '0.88',
    ogType: 'website',
  },
  {
    subTab: 'flashcards',
    routeKey: 'tools/railway-flashcards',
    path: '/tools/railway-flashcards',
    title: 'Railway Rapid Flashcards: 18 Zones HQ, SI Units, Chemistry, Vitamins & Polity | RailwayPrep PRO',
    description:
      'Memorize high-yield bilingual Railway GK & Science facts fast using interactive flip flashcards: 18 Railway Zones HQ, SI Units, Alloys, Vitamins, and Constitutional Articles.',
    keywords: 'Railway zone headquarters flashcards, RRB GK science quick revision cards, Railway alloys chemistry formulas',
    changefreq: 'weekly',
    priority: '0.86',
    ogType: 'website',
  },
  {
    subTab: 'cutoff-explorer',
    routeKey: 'tools/rrb-cutoff-competition-archive',
    path: '/tools/rrb-cutoff-competition-archive',
    title: 'RRB Zone-Wise Competition & Expected Cutoff Explorer (All 15+ Zones) | RailwayPrep PRO',
    description:
      'Compare calibrated category-wise safe score benchmarks (UR/OBC/EWS/SC/ST) across Prayagraj, Patna, Chandigarh, Mumbai, Bilaspur, Secunderabad, Kolkata & Guwahati for ALP, NTPC & Group D.',
    keywords: 'RRB zone wise cutoff explorer, Railway safe score comparison UR OBC SC ST, RRB competition tier list',
    changefreq: 'weekly',
    priority: '0.88',
    ogType: 'website',
  },
  {
    subTab: 'syllabus-tracker',
    routeKey: 'tools/syllabus-tracker',
    path: '/tools/syllabus-tracker',
    title: 'Interactive RRB Syllabus Progress Tracker & Chapter Weightage | RailwayPrep PRO',
    description:
      'Track chapter-wise Railway CBT preparation progress with subject weightage percentages (Maths, Reasoning, Science, GA) and priority NCERT science chapters saved in browser.',
    keywords: 'RRB ALP syllabus weightage tracker, Railway NTPC chapter wise marks distribution, RRB Group D checklist',
    changefreq: 'weekly',
    priority: '0.87',
    ogType: 'website',
  },
  {
    subTab: 'rejection-checker',
    routeKey: 'tools/rrb-form-rejection-checker',
    path: '/tools/rrb-form-rejection-checker',
    title: 'RRB Form Rejection Pre-Check Quiz (Photo, Signature & Document Rules) | RailwayPrep PRO',
    description:
      'Audit 8 official RRB CEN application rules before submitting: plain background photo, 20-50 KB JPEG size, running-hand signature, single-zone rule & Central OBC-NCL certificate validity.',
    keywords: 'RRB photo signature rejection reasons, Railway form invalid signature capital letters, RRB CEN check',
    changefreq: 'monthly',
    priority: '0.84',
    ogType: 'website',
  },
  {
    subTab: 'admit-links',
    routeKey: 'tools/rrb-admit-card-links',
    path: '/tools/rrb-admit-card-links',
    title: 'RRB NTPC Admit Card 2026 Out for 23 Dec Exam — E-Call Letter Direct Link',
    description:
      'NTPC Graduate CBT-1 (23–31 Dec 2026): e-call letter reported out on 19 Dec for 23 Dec candidates, city slip out for 23, 24, 28, 29 & 30 Dec exams. Official RRB link, login steps, SC/ST travel authority and free NTPC mock test.',
    keywords: 'RRB NTPC city intimation slip 2026, CEN 06/2026 exam city, RRB admit card direct link, 21 RRB official website list',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    subTab: 'ncert-quiz',
    routeKey: 'tools/ncert-chapter-quiz',
    path: '/tools/ncert-chapter-quiz',
    title: 'NCERT Class 9 & 10 Science Chapter-Wise Railway PYQ Quizzer (26 Chapters) | RailwayPrep PRO',
    description:
      'Attempt 624+ verified Railway previous year questions sorted across all 26 Class 9 and Class 10 NCERT Physics, Chemistry & Biology chapters with bilingual solutions.',
    keywords: 'NCERT class 9 10 science MCQ railway, RRB Group D science chapter quiz Hindi English, NCERT PYQ practice',
    changefreq: 'weekly',
    priority: '0.9',
    ogType: 'website',
  },
  {
    subTab: 'pyq-weightage',
    routeKey: 'tools/railway-pyq-weightage-repeated',
    path: '/tools/railway-pyq-weightage-repeated',
    title: `RRB Exam Weightage Matrix, Trend Radar & Top Repeated PYQs (${PYQ_COUNT_LABEL} Qs) | RailwayPrep PRO`,
    description:
      `Analyze chapter-wise weightage across ${PYQ_COUNT_LABEL} official Railway CBT questions (220 shifts), compare NTPC Graduate 2025 vs 2026 shift trends, and practice 120 top repeated PYQs in a live TCS mini CBT.`,
    keywords:
      'RRB NTPC chapter wise weightage, railway most repeated PYQs, RRB Group D science weightage, NTPC graduate 2025 vs 2026 trend, TCS railway repeated questions',
    changefreq: 'weekly',
    priority: '0.95',
    ogType: 'website',
  },
  {
    subTab: 'medical-eye',
    routeKey: 'tools/rrb-medical-eye-test-simulator',
    path: '/tools/rrb-medical-eye-test-simulator',
    title: 'RRB A-1 / A-2 Medical Eye Test Simulator (Ishihara + 6/6 Acuity) | RailwayPrep PRO',
    description:
      'Free online Ishihara Colour Blindness plate test & Landolt-C 6/6 distant vision acuity simulator for RRB ALP, Technician, and NTPC Station Master medical screening.',
    keywords: 'RRB ALP A1 medical eye test online, Ishihara color blindness test railway, station master A2 vision 6/6 test',
    changefreq: 'weekly',
    priority: '0.9',
    ogType: 'website',
  },
  {
    subTab: 'dv-checker',
    routeKey: 'tools/rrb-document-verification-checker',
    path: '/tools/rrb-document-verification-checker',
    title: 'RRB Document Verification (DV) & OBC-NCL / EWS Crucial Date Checker | RailwayPrep PRO',
    description:
      'Validate OBC-NCL & EWS Financial Year crucial dates, Central Govt Railway Annexure formats, and complete Document Verification checklist for ALP, NTPC & Group D.',
    keywords: 'RRB OBC NCL crucial date check, Railway EWS certificate format DV, RRB document verification checklist',
    changefreq: 'weekly',
    priority: '0.9',
    ogType: 'website',
  },
  {
    subTab: 'photo-doubt',
    routeKey: 'tools/ai-photo-doubt-solver',
    path: '/tools/ai-photo-doubt-solver',
    title: 'AI Photo & Screenshot Question Doubt Solver for RRB Exams | RailwayPrep PRO',
    description:
      'Upload or snap any Railway Maths, Science, or Reasoning question photo to get an instant bilingual step-by-step solution and 5-second CBT shortcut trick.',
    keywords: 'AI photo doubt solver railway maths, snap and solve RRB PYQ screenshot, RailwayPrep AI tutor',
    changefreq: 'weekly',
    priority: '0.9',
    ogType: 'website',
  },
  {
    subTab: 'ntpc-preference',
    routeKey: 'tools/rrb-ntpc-post-preference-generator',
    path: '/tools/rrb-ntpc-post-preference-generator',
    title: 'RRB NTPC Post Preference Order Generator 2026 | RailwayPrep PRO',
    description:
      'Free RRB NTPC post preference order generator for Graduate (CEN 06/2026) and Undergraduate (CEN 07/2026): rank posts by salary, growth, work-life, vacancies, work style and medical standard.',
    keywords: 'RRB NTPC post preference order, NTPC preference order 2026, Goods Train Manager vs Senior Clerk preference, NTPC Graduate post preference, NTPC UG post preference',
    changefreq: 'weekly',
    priority: '0.9',
    ogType: 'website',
  },
];


// Topic-wise PYQ landing routes, generated from real chapter counts.
export const PYQ_TOPIC_SEO_ROUTES = PYQ_TOPICS.map((t) => ({
  routeKey: t.routeKey,
  path: t.path,
  title: `${t.name} Railway PYQs — ${t.count.toLocaleString('en-IN')} Questions, Weightage & Practice | RailwayPrep PRO`,
  description: `${t.count.toLocaleString('en-IN')} ${t.name} previous-year questions found across ${PYQ_ANALYSED_SHIFTS} analysed official RRB shift papers (about ${t.avgPerShift} per shift). See most-repeated subtopics and practise with Hindi/English solutions.`,
  keywords: `${t.name} PYQ, railway ${t.name.toLowerCase()} previous year questions, RRB ${t.subject.toLowerCase()} chapter weightage`,
  changefreq: 'weekly',
  priority: '0.82',
  ogType: 'website',
}));

// Subject notes landing routes (/notes/<slug>), counts from real content.
export const NOTES_CATEGORY_SEO_ROUTES = NOTES_CATEGORIES.map((c) => ({
  routeKey: c.routeKey,
  path: c.path,
  title: `${c.name} Notes for Railway Exams — ${c.count} Study Items, Hindi + English | RailwayPrep PRO`,
  description: `${c.blurb} ${c.count} ${c.name} study items listed with bilingual notes, formula sheets and PYQ practice for RRB NTPC, ALP, Group D, Technician and RPF.`,
  keywords: `railway ${c.name.toLowerCase()} notes, RRB ${c.slug} notes hindi english, ${c.nameHi} नोट्स रेलवे परीक्षा`,
  changefreq: 'weekly',
  priority: '0.84',
  ogType: 'website',
}));


// 30-day suggested study plan routes (EN + Hindi), days from studyPlansData.
export const STUDY_PLAN_SEO_ROUTES = STUDY_PLANS.flatMap((plan) => [
  {
    routeKey: plan.routeKey,
    path: plan.path,
    title: `${plan.nameEn} 30-Day Study Plan — Day-by-Day Syllabus, Notes & PYQ Revision | RailwayPrep PRO`,
    description: `Suggested 30-day ${plan.nameEn} revision plan ordered by previous-year chapter weightage: daily topics with linked notes, topic PYQs, mock tests and daily quiz. Checklist progress is saved in your browser.`,
    keywords: `${plan.nameEn.toLowerCase()} 30 day study plan, ${plan.nameEn.toLowerCase()} preparation plan, railway exam 30 days revision timetable`,
    changefreq: 'weekly',
    priority: '0.85',
    ogType: 'website',
  },
  {
    routeKey: plan.hiRouteKey,
    path: plan.hiPath,
    lang: 'hi',
    title: `${plan.nameHi} 30-दिन अध्ययन योजना — दिन-वार सिलेबस, नोट्स व PYQ दोहराव | RailwayPrep PRO`,
    description: `${plan.nameHi} के लिए सुझाई गई 30-दिन दोहराव योजना: पिछले वर्षों के अध्याय-भार के क्रम में रोज़ के विषय, जुड़े नोट्स, टॉपिक PYQ, मॉक टेस्ट और डेली क्विज़। प्रगति ब्राउज़र में सेव होती है।`,
    keywords: `${plan.nameEn.toLowerCase()} study plan hindi, 30 din railway taiyari plan, ${plan.nameHi} अध्ययन योजना`,
    changefreq: 'weekly',
    priority: '0.85',
    ogType: 'website',
  },
]);


// Exam info pages (vacancy / notification / admit card / result) and
// individual PYQ paper pages. These existed as views but were missing from
// SEO_ROUTES, so they had no static HTML and were absent from the sitemap.
const EXAM_INFO_KIND_COPY = {
  vacancy: {
    title: (e) => `${e.name} Vacancy ${EXAM_CYCLE[e.key]?.year || '2026'} (CEN ${EXAM_CYCLE[e.key]?.cen || ''}): Posts, Pay & Eligibility`,
    description: (e) => `${e.fullName} vacancy ${EXAM_CYCLE[e.key]?.year || '2026'} details (CEN ${EXAM_CYCLE[e.key]?.cen || ''}): post-wise seats, eligibility, pay level, official notification & free mock tests.`,
  },
  notification: {
    title: (e) => `${e.name} Notification ${EXAM_CYCLE[e.key]?.year || '2026'}: CEN ${EXAM_CYCLE[e.key]?.cen || ''}, Dates & Status`,
    description: (e) => `${e.fullName} notification ${EXAM_CYCLE[e.key]?.year || '2026'}: CEN number, important dates, eligibility, official website apply link & free mocks.`,
  },
  'admit-card': {
    title: (e) => `${e.name} Admit Card ${EXAM_CYCLE[e.key]?.year || '2026'} (CEN ${EXAM_CYCLE[e.key]?.cen || ''}): E-Call Letter & City Slip`,
    description: (e) => `${e.fullName} admit card ${EXAM_CYCLE[e.key]?.year || '2026'} & city intimation updates with all 21 official RRB download links and free revision mocks.`,
  },
  'apply-online': {
    title: (e) => EXAM_CYCLE[e.key]?.applyClosed ? `${e.name} Apply Online — Closed (CEN ${EXAM_CYCLE[e.key].cen}): Status & Next Stage` : `${e.name} Apply Online ${EXAM_CYCLE[e.key]?.year || '2026'}: Direct Link & Dates`,
    description: (e) => EXAM_CYCLE[e.key]?.applyClosed ? `${e.fullName} applications are closed (${EXAM_CYCLE[e.key].applyClosedLabel}). Check the current stage — exam date, city slip, admit card, answer key or result — and practise free mock tests.` : `${e.fullName} apply online process on the official RRB portal: registration, documents, fee & dates, plus free mock tests.`,
  },
  'application-status': {
    title: (e) => `${e.name} Application Status ${EXAM_CYCLE[e.key]?.year || '2026'} (CEN ${EXAM_CYCLE[e.key]?.cen || ''}): Direct Check Link`,
    description: (e) => `Check ${e.fullName} application status on the official RRB website, accepted/rejected form rules & exam city updates.`,
  },
  'exam-date': {
    title: (e) => `${e.name} Exam Date ${EXAM_CYCLE[e.key]?.year || '2026'} (CEN ${EXAM_CYCLE[e.key]?.cen || ''}): Schedule & City Slip`,
    description: (e) => `${e.fullName} exam date ${EXAM_CYCLE[e.key]?.year || '2026'}, shift schedule, city intimation & e-call letter updates from official RRB notices.`,
  },
  'city-intimation-slip': {
    title: (e) =>
      e.key === 'ntpc'
        ? 'RRB NTPC City Intimation Slip 2026 (UG/Grad): Check City & Date'
        : `${e.name} City Intimation Slip ${EXAM_CYCLE[e.key]?.year || '2026'} (CEN ${EXAM_CYCLE[e.key]?.cen || ''}): Check Exam City Link`,
    description: (e) => `Check ${e.fullName} exam city intimation slip, shift date & 21 RRB official login links directly. Practice free bilingual shift mocks without signup.`,
  },
  'answer-key': {
    title: (e) => `${e.name} Answer Key ${EXAM_CYCLE[e.key]?.year || '2026'} (CEN ${EXAM_CYCLE[e.key]?.cen || ''}): Response Sheet & Objection Link`,
    description: (e) => `${e.fullName} official answer key and response sheet status, objection window dates, and free Answer Key Checker for score, rank and expected cutoff.`,
  },
  result: {
    title: (e) => `${e.name} Result ${EXAM_CYCLE[e.key]?.year || '2026'} (CEN ${EXAM_CYCLE[e.key]?.cen || ''}): Scorecard, Zone Cutoff & Merit List`,
    description: (e) => `${e.fullName} result ${EXAM_CYCLE[e.key]?.year || '2026'}, official scorecard link, zone-wise cutoff marks, Digialm answer key rank checker & free CBT mocks.`,
  },
};

const HINDI_UPDATE_ROUTES = new Set(OFFICIAL_UPDATES.map((u) => u.route));

export const EXAM_INFO_SEO_ROUTES = EXAM_INFO_EXAMS.flatMap((exam) =>
  EXAM_INFO_KINDS.flatMap(({ kind }) => {
    const routeKey = examInfoRouteKey(exam, kind);
    const update = getOfficialUpdate(routeKey);
    const base = {
      routeKey,
      path: `/${routeKey}`,
      title: update ? update.title : EXAM_INFO_KIND_COPY[kind].title(exam),
      description: update ? update.description : EXAM_INFO_KIND_COPY[kind].description(exam),
      keywords: `${exam.name} ${kind.replaceAll('-', ' ')}, ${exam.name} notification, ${exam.name} admit card, ${exam.name} result, ${exam.name} vacancy`,
      changefreq: 'daily',
      priority: '0.9',
      ogType: 'website',
      ogImage: exam.ogImage,
      // Real last-modified: pages with a verified official update (or a
      // closed-apply / cycle correction in this batch) carry the
      // verification date; sitemap omits lastmod where unknown.
      lastmod: update ? update.updatedAt : OFFICIAL_UPDATES_VERIFIED_ISO,
    };
    if (!HINDI_UPDATE_ROUTES.has(routeKey)) return [base];
    return [
      base,
      {
        ...base,
        routeKey: `hi/${routeKey}`,
        path: `/hi/${routeKey}`,
        lang: 'hi',
        title: `${update.headline} | RailwayPrep PRO`,
        description: update.quickAnswerHi,
      },
    ];
  })
);

export const OFFICIAL_UPDATES_SEO_ROUTES = [
  {
    routeKey: 'railway-updates',
    path: '/railway-updates',
    title: 'Latest Railway Updates 2026: RRB Result, Admit Card, Exam Date & Answer Key | RailwayPrep PRO',
    description:
      'All current official RRB updates in one place, verified 23 Dec 2026: RRB JE CBT-1 result CEN 04/2026 (13 RRBs out, 42,211 shortlisted for CBT-2), NTPC Graduate DV result CEN 06/2025 (Bilaspur 864, Kolkata 685, Ranchi 651, Mumbai 596, Ajmer 345, Bengaluru 241, Chandigarh 199, Chennai 186, Gorakhpur 111, Prayagraj 110, Ahmedabad 79, Thiruvananthapuram 58, Guwahati 56, Jammu-Srinagar 32, Siliguri 21; 4,234 in 15 zones), NTPC city slip out for all exam dates including 31 Dec, RRC Chennai Group D Part Panel-I 1,867, RRC Jaipur 903, Section Controller result 813 reported, Station Master CBT first week of Feb 2027, Isolated Categories CBT 11–12 Jan 2027, ALP CBAT scorecard live, answer key status and open Sports Quota vacancies.',
    keywords: 'latest railway updates, RRB result today, RRB admit card, railway exam date, RRB answer key, NTPC city slip',
    changefreq: 'daily',
    priority: '0.95',
    ogType: 'website',
    lastmod: OFFICIAL_UPDATES_VERIFIED_ISO,
  },
  {
    routeKey: 'hi/railway-updates',
    path: '/hi/railway-updates',
    lang: 'hi',
    title: 'नवीनतम रेलवे अपडेट 2026: RRB परिणाम, एडमिट कार्ड, परीक्षा तिथि व उत्तर कुंजी | RailwayPrep PRO',
    description:
      'सभी वर्तमान आधिकारिक RRB अपडेट एक जगह, 23 दिसंबर 2026 को सत्यापित: RRB JE CBT-1 परिणाम CEN 04/2026 (13 RRB आउट, 42,211 CBT-2 के लिए शॉर्टलिस्ट), NTPC Graduate DV परिणाम CEN 06/2025 (Bilaspur 864, Kolkata 685, Ranchi 651, Mumbai 596, Ajmer 345, Bengaluru 241, Chandigarh 199, Chennai 186, Gorakhpur 111, Prayagraj 110, Ahmedabad 79, Thiruvananthapuram 58, Guwahati 56, Jammu-Srinagar 32, Siliguri 21; 15 zones में 4,234), NTPC सिटी स्लिप सभी परीक्षा तिथियों के लिए लाइव, RRC Chennai Group D Part Panel-I 1,867, RRC Jaipur 903, Section Controller परिणाम 813 reported, Station Master CBT फरवरी 2027 के पहले सप्ताह में, Isolated Categories CBT 11–12 जनवरी 2027, ALP CBAT स्कोरकार्ड लाइव।',
    keywords: 'नवीनतम रेलवे अपडेट, RRB परिणाम, एडमिट कार्ड, परीक्षा तिथि, उत्तर कुंजी',
    changefreq: 'daily',
    priority: '0.95',
    ogType: 'website',
    lastmod: OFFICIAL_UPDATES_VERIFIED_ISO,
  },
];

// SSC updates — separate section from Railway updates (never mixed).
export const SSC_UPDATES_SEO_ROUTES = [
  {
    routeKey: 'ssc-updates',
    path: '/ssc-updates',
    title: 'Latest SSC Updates 2026: Stenographer Result, Delhi Police Final Result, MTS FRTA Result | RailwayPrep PRO',
    description:
      'All current official SSC updates in one place, checked 23 Dec 2026: Stenographer Grade C&D 2026 CBE result out (Grade C 5,744, Grade D 18,666 qualified for Skill Test), Delhi Police Constable (Exe) 2025 final result out (6,907 provisionally selected, SSC clarification 23 Dec), MTS & Havaldar 2025 FRTA result out (8,553 shortlisted), JHT Paper-I result (2,488 shortlisted), SI answer key challenge closed, CHSL Tier-I running, CGL Tier-I result and GD/MTS notifications awaited.',
    keywords: 'latest SSC updates, SSC Stenographer result, SSC MTS result, SSC result today, Delhi Police Constable result, SSC JHT result',
    changefreq: 'daily',
    priority: '0.95',
    ogType: 'website',
    lastmod: SSC_UPDATES_VERIFIED_ISO,
  },
  {
    routeKey: 'hi/ssc-updates',
    path: '/hi/ssc-updates',
    lang: 'hi',
    title: 'नवीनतम SSC अपडेट 2026: MTS FRTA परिणाम, Delhi Police DV Advisory, JHT परिणाम | RailwayPrep PRO',
    description:
      'सभी वर्तमान आधिकारिक SSC अपडेट एक जगह, 23 दिसंबर 2026 को जाँचे गए: Stenographer Grade C&D 2026 CBE परिणाम जारी (Grade C 5,744, Grade D 18,666 Skill Test के लिए qualified), Delhi Police Constable (Exe) 2025 final result जारी (6,907 provisionally selected), MTS & Havaldar 2025 FRTA परिणाम जारी (8,553 शॉर्टलिस्ट), JHT Paper-I परिणाम (2,488 शॉर्टलिस्ट), CHSL Tier-I चल रहा है, CGL Tier-I परिणाम व GD/MTS notification awaited।',
    keywords: 'नवीनतम SSC अपडेट, SSC MTS परिणाम, SSC परिणाम, Delhi Police Constable परिणाम',
    changefreq: 'daily',
    priority: '0.95',
    ogType: 'website',
    lastmod: SSC_UPDATES_VERIFIED_ISO,
  },
  ...SSC_UPDATES.filter((u) => u.detail).flatMap((u) => [
    {
      routeKey: u.route,
      path: `/${u.route}`,
      title: `${u.title} | RailwayPrep PRO`,
      description: u.description,
      keywords: `${u.headline.split(':')[0]}, SSC result, SSC updates`,
      changefreq: 'daily',
      priority: '0.92',
      ogType: 'website',
      lastmod: u.updatedAt,
    },
    {
      routeKey: `hi/${u.route}`,
      path: `/hi/${u.route}`,
      lang: 'hi',
      title: `${u.headline} | RailwayPrep PRO`,
      description: u.quickAnswerHi,
      keywords: 'SSC परिणाम, SSC अपडेट',
      changefreq: 'daily',
      priority: '0.92',
      ogType: 'website',
      lastmod: u.updatedAt,
    },
  ]),
];

export const PYQ_PAPER_SEO_ROUTES = PYQ_PAPERS.map((paper) => ({
  routeKey: pyqPaperRouteKey(paper),
  path: `/${pyqPaperRouteKey(paper)}`,
  title: `${paper.title} — ${paper.totalQuestions} Questions with Answers | RailwayPrep PRO`,
  description: `${paper.title} (${paper.cen}): ${paper.totalQuestions} questions in ${paper.durationMinutes} minutes (${paper.sectionSummary}). Read the free preview with answers, then attempt the full paper as a timed bilingual mock test.`,
  keywords: `${paper.examLabel} previous year paper, ${paper.examLabel} PYQ ${paper.shiftLabel}, railway previous year question paper with answers`,
  changefreq: 'monthly',
  priority: '0.85',
  ogType: 'article',
  ogImage: paper.ogImage,
}));


// Free tools / contribution / reach pages (English + Hindi). These views
// existed but were missing from SEO_ROUTES and App routing, so the generated
// sitemap dropped them and the URLs fell back to the home page.
const FREE_PAGE_COPY = [
  ['tools/free-railway-tools', 'Free Railway Exam Tools', 'मुफ़्त रेलवे परीक्षा टूल', 'Free tools for railway exam aspirants: age and eligibility checker, salary calculator, marks and normalisation calculator, RRB zone finder and typing test. No login required.', 'रेलवे परीक्षा अभ्यर्थियों के लिए मुफ़्त टूल: आयु और पात्रता जाँच, वेतन कैलकुलेटर, अंक और नॉर्मलाइज़ेशन कैलकुलेटर, RRB ज़ोन खोज और टाइपिंग टेस्ट। लॉगिन आवश्यक नहीं है।'],
  ['tools/railway-eligibility-checker', 'Railway Age & Eligibility Checker', 'रेलवे आयु और पात्रता जाँच', 'Check which railway posts you are eligible for based on your date of birth, education and category.', 'जन्म तिथि, शिक्षा और श्रेणी के आधार पर जानें कि आप किन रेलवे पदों के लिए पात्र हैं।'],
  ['tools/railway-salary-calculator', 'Railway Salary Calculator', 'रेलवे वेतन कैलकुलेटर', 'Estimate your in-hand railway salary based on the post and pay level.', 'पद और वेतन स्तर के आधार पर अपने अनुमानित इन-हैंड वेतन की गणना करें।'],
  ['tools/railway-marks-normalisation-calculator', 'Railway Marks & Normalisation Calculator', 'रेलवे अंक और नॉर्मलाइज़ेशन कैलकुलेटर', 'Calculate your raw score from correct and incorrect answers, with an honest normalisation estimate.', 'सही और गलत उत्तरों से अपना रॉ स्कोर निकालें, नॉर्मलाइज़ेशन के ईमानदार अनुमान के साथ।'],
  ['tools/rrb-zone-finder', 'RRB Zone Finder — Find Your Railway Recruitment Board', 'RRB ज़ोन खोज — अपना रेलवे भर्ती बोर्ड खोजें', 'Select your state to find your nearest RRB zone among all 21 Railway Recruitment Boards and open its official website, vacancy, admit card and result page.', 'अपना राज्य चुनें और सभी 21 रेलवे भर्ती बोर्डों में से निकटतम RRB ज़ोन तथा उसका आधिकारिक वेबसाइट, रिक्ति, एडमिट कार्ड और परिणाम पृष्ठ देखें।'],
  ['tools/ssc-cgl-dest-typing-test', 'SSC CGL DEST Typing Practice — 2,000 Key Depressions in 15 Minutes', 'SSC CGL DEST टाइपिंग अभ्यास — 15 मिनट में 2,000 की-डिप्रेशन', 'Free SSC CGL Tier-II DEST practice: about 2,000 key depressions in 15 minutes, key-depression count and error percentage against UR 20%, OBC/EWS 25% and other-category 30% caps. Qualifying test, no login required.', 'मुफ़्त SSC CGL Tier-II DEST अभ्यास: 15 मिनट में लगभग 2,000 की-डिप्रेशन, की-डिप्रेशन गिनती और UR 20%, OBC/EWS 25% व अन्य श्रेणी 30% सीमा के अनुसार त्रुटि प्रतिशत। अर्हक परीक्षा, लॉगिन आवश्यक नहीं है।'],
  ['tools/ssc-chsl-typing-test', 'SSC CHSL Typing / Skill Practice — LDC/JSA 35/30 wpm, DEO 8,000/15,000', 'SSC CHSL टाइपिंग / स्किल अभ्यास — LDC/JSA 35/30 wpm, DEO 8,000/15,000', 'Free SSC CHSL Tier-II typing practice: LDC/JSA English 35 wpm and Hindi 30 wpm in Mangal font (10 minutes), DEO skill 8,000 and 15,000 key depressions per hour (15 minutes), with speed and error percentage. Qualifying test, no login required.', 'मुफ़्त SSC CHSL Tier-II टाइपिंग अभ्यास: LDC/JSA English 35 wpm और हिंदी 30 wpm Mangal फ़ॉन्ट में (10 मिनट), DEO स्किल 8,000 और 15,000 की-डिप्रेशन प्रति घंटा (15 मिनट), गति और त्रुटि प्रतिशत सहित। अर्हक परीक्षा, लॉगिन आवश्यक नहीं है।'],
  ['tools/ssc-stenographer-skill-test', 'SSC Stenographer Dictation Skill Tool — Grade C 100 wpm, Grade D 80 wpm', 'SSC Stenographer डिक्टेशन स्किल टूल — Grade C 100 wpm, Grade D 80 wpm', 'Free SSC Stenographer Grade C & D dictation skill practice: 10-minute dictation at 100 wpm (Grade C) and 80 wpm (Grade D) in English and Hindi, then transcription typing with official time presets (C 40/55 min, D 50/65 min, Hindi Mangal) and error percentage. Qualifying test, no login required.', 'मुफ़्त SSC Stenographer Grade C व D डिक्टेशन स्किल अभ्यास: English व हिंदी में 100 wpm (Grade C) और 80 wpm (Grade D) पर 10 मिनट डिक्टेशन, फिर आधिकारिक समय (C 40/55 मिनट, D 50/65 मिनट, हिंदी Mangal) में ट्रांसक्रिप्शन टाइपिंग, त्रुटि प्रतिशत सहित। अर्हक परीक्षा, लॉगिन आवश्यक नहीं है।'],
  ['tools/ssc-jht-descriptive-practice', 'SSC JHT Paper-II Descriptive Practice — Translation + Essays, 10 Sets', 'SSC JHT Paper-II Descriptive अभ्यास — अनुवाद + निबंध, 10 सेट', 'Free SSC JHT Paper-II descriptive practice: Hindi to English and English to Hindi translation plus Hindi and English essays in the 200-marks, 2-hour pattern, 10 original RailwayPrep sets with model translations, key terms, essay outlines, rubric and a 120-minute timer. Practice sets, not previous-year papers. No login required.', 'मुफ़्त SSC JHT Paper-II descriptive अभ्यास: 200 अंक, 2 घंटे पैटर्न में हिंदी से English और English से हिंदी अनुवाद, हिंदी व English निबंध, मॉडल अनुवाद, मुख्य शब्द, निबंध रूपरेखा, rubric और 120 मिनट टाइमर सहित 10 मौलिक RailwayPrep सेट। अभ्यास सेट हैं, पिछले वर्ष के पेपर नहीं। लॉगिन आवश्यक नहीं है।'],
  ['tools/ssc-dp-head-constable-skill-test', 'SSC Delhi Police Head Constable Skill Practice — Typing + Dictation', 'SSC Delhi Police Head Constable स्किल अभ्यास — टाइपिंग + डिक्टेशन', 'Free Ministerial English/Hindi typing and AWO/TPO dictation practice with timer, live WPM and accuracy. Original RailwayPrep passages, not previous-year or official passages. No login required.', 'मुफ़्त Ministerial English/हिंदी टाइपिंग और AWO/TPO डिक्टेशन अभ्यास, टाइमर, लाइव WPM व सटीकता सहित। मौलिक RailwayPrep गद्यांश, पिछले वर्ष या आधिकारिक गद्यांश नहीं। लॉगिन आवश्यक नहीं है।'],
  ['tools/railway-typing-test', 'Railway Typing Test', 'रेलवे टाइपिंग टेस्ट', 'Check your 60-second typing speed and accuracy for railway typing tests. No login required.', 'रेलवे टाइपिंग टेस्ट के लिए 60 सेकंड में अपनी टाइपिंग गति और सटीकता जाँचें। लॉगिन आवश्यक नहीं है।'],
  ['contribute', 'Fix Questions, Earn Points — Student Contribution', 'प्रश्न सुधारें, पॉइंट अर्जित करें — छात्र योगदान', 'Correct an error, or submit a new question or notes, and earn points after review. 100 points give 7 days of Pass Pro.', 'कोई त्रुटि सुधारें, या नया प्रश्न अथवा नोट्स भेजें, और समीक्षा के बाद पॉइंट अर्जित करें। 100 पॉइंट पर 7 दिन का Pass Pro मिलता है।'],
  ['open-question-bank', 'Open Question Bank for Teachers and Blogs', 'शिक्षकों और ब्लॉग के लिए खुला प्रश्न बैंक', 'Teachers, blogs and channels may use RailwayPrep open previous-year question pages with credit and a link.', 'शिक्षक, ब्लॉग और चैनल RailwayPrep के खुले पिछले वर्ष प्रश्न पृष्ठों का उपयोग श्रेय और लिंक के साथ कर सकते हैं।'],
  ['daily-quiz-widget', 'Free Daily Quiz Widget for Your Website', 'अपनी वेबसाइट के लिए मुफ़्त दैनिक प्रश्नोत्तरी विजेट', 'Add the RailwayPrep daily railway quiz to your website or blog with one line of embed code. Free, with attribution.', 'एक पंक्ति के एम्बेड कोड से RailwayPrep की दैनिक रेलवे प्रश्नोत्तरी अपनी वेबसाइट या ब्लॉग पर लगाएँ। निःशुल्क, श्रेय सहित।'],
  ['telegram-daily-question', 'Daily Railway Question on Telegram', 'Telegram पर प्रतिदिन रेलवे प्रश्न', 'Free bilingual previous-year question quiz polls on Telegram every day at 10 AM and 6 PM IST, with instant answers.', 'प्रतिदिन प्रातः 10 बजे व सायं 6 बजे Telegram पर द्विभाषी पिछले वर्ष प्रश्न क्विज़ पोल, तत्काल उत्तर सहित।'],
];

const WIDGET_UTILITY_KEYS = new Set(['daily-quiz-widget', 'telegram-daily-question']);

export const FREE_PAGE_SEO_ROUTES = FREE_PAGE_COPY.flatMap(([key, enTitle, hiTitle, enDesc, hiDesc]) => {
  const isWidgetOnly = WIDGET_UTILITY_KEYS.has(key);
  const widgetMeta = isWidgetOnly ? { noindex: true, excludeFromSitemap: true, priority: '0.1' } : {};
  return [
    {
      routeKey: key,
      path: `/${key}`,
      title: `${enTitle} | RailwayPrep PRO`,
      description: enDesc,
      keywords: `${enTitle.toLowerCase()}, railway exam free tool, RRB NTPC ALP Group D`,
      changefreq: 'weekly',
      priority: '0.85',
      ogType: 'website',
      ...widgetMeta,
    },
    {
      routeKey: `hi/${key}`,
      path: `/hi/${key}`,
      lang: 'hi',
      title: `${hiTitle} | RailwayPrep PRO`,
      description: hiDesc,
      keywords: `${hiTitle}, रेलवे परीक्षा मुफ़्त टूल, RRB NTPC ALP Group D हिंदी`,
      changefreq: 'weekly',
      priority: '0.85',
      ogType: 'website',
      ...widgetMeta,
    },
  ];
});

// RRB NTPC post-wise pages (REA batch 1): one page per post with verified
// vacancy, salary, eligibility, medical standard and job profile.
export const NTPC_POST_SEO_ROUTES = NTPC_POSTS.map((post) => ({
  routeKey: post.slug,
  path: `/${post.slug}`,
  title: ntpcPostSeoTitle(post),
  description: ntpcPostSeoDescription(post),
  keywords: `RRB NTPC ${post.name.toLowerCase()}, ${post.name.toLowerCase()} salary, ${post.name.toLowerCase()} vacancy 2026, ${post.name.toLowerCase()} job profile, NTPC post preference`,
  changefreq: 'weekly',
  priority: '0.88',
  ogType: 'article',
  ogImage: '/og/rrb-ntpc.jpg',
}));


// Live Tests page FAQs — shared verbatim by the SPA view, the static body
// and the FAQPage JSON-LD so all three show identical content.
export const LIVE_TEST_FAQS = [
  {
    q: 'What is the RailwayPrep Daily All-India Live Test?',
    a: 'Every day one full-length railway CBT paper is selected as the All-India Live Test, rotating across RRB NTPC, ALP, Group D and Technician. The live window is 9:00 AM to 9:00 PM IST. Students who submit during the window appear on that day\u2019s live leaderboard with their rank and percentile.',
  },
  {
    q: 'Is the daily live test free? Do I need to log in?',
    a: 'Yes, the daily live test is completely free and can be started without login, in Hindi and English. Logging in with a free account additionally saves your attempt to your profile so your live rank is recorded against your name.',
  },
  {
    q: 'What happens if I miss the live window?',
    a: 'After 9:00 PM IST the live leaderboard for that day is closed, but the same paper remains available as a practice test with full solutions. Practice attempts do not change the closed live leaderboard.',
  },
  {
    q: 'How do I get a reminder for the next live test?',
    a: 'Tap Register / Remind Me on the live test card. If you are logged in, your registration is saved to your account and is available on any device; as a guest it is saved on this device. Join the RailwayPrep Telegram channel for a daily reminder before the window opens. Registration is free.',
  },
  {
    q: 'How is my live rank calculated?',
    a: 'Your score uses the official pattern with negative marking (-0.33 per wrong answer). Rank and percentile are calculated only from real recorded attempts on that day\u2019s live test; percentile is shown once at least 10 students have attempted.',
  },
];

// Batch 7 info pages (syllabus / salary / SSC cutoff / hubs / archives).
export const INFO_PAGE_SEO_ROUTES = INFO_PAGES.map((page) => ({
  routeKey: page.routeKey,
  path: `/${page.routeKey}`,
  title: page.title,
  description: page.description,
  keywords: page.keywords,
  changefreq: page.kind === 'hub' || page.kind === 'archive' ? 'daily' : 'weekly',
  priority: '0.85',
  ogType: 'website',
  lastmod: INFO_PAGES_LASTMOD,
}));

export const SEO_ROUTES = [
  {
    routeKey: 'home',
    path: '/',
    title: 'RailwayPrep PRO | Railway Exam CBT Mock Test Simulator & Revision Portal',
    // Meta uses the rounded 8,000+ milestone (see SEO_TEST_COUNT_MILESTONE in
    // src/constants.js) so it stays stable while new series are added.
    description:
      'Practice 8,000+ bilingual RRB and SSC CBT mock tests with negative marking analytics, 21,483+ solved PYQs, topic drills and NCERT Class 9-10 Science visual notes.',
    keywords:
      'RRB ALP mock test, RRB Group D CBT test, Railway CBT simulator, RRB NTPC test series, ALP CBT 2 Part B trade mock test, NCERT science notes railway, SSC GD mock test, SSC MTS mock test, SSC answer key checker',
    changefreq: 'daily',
    priority: '1.0',
    ogType: 'website',
  },
  {
    routeKey: 'mock-tests',
    path: '/mock-tests',
    // Count-free stable title (SEO/CTR fix 2026-12-19): the exact count
    // lives in the page body/H1; meta carries the rounded 8,000+ milestone.
    title: 'Railway & SSC Mock Tests 2026 — Shift 1 Free | RailwayPrep',
    description:
      '8,000+ bilingual CBT mock tests for RRB NTPC, ALP, Group D and SSC GD, MTS, CGL, CHSL. Shift 1 free without login, Hindi + English, instant result.',
    keywords: 'RRB ALP test series, RRB Group D mock test online, RRB Technician mock test, ALP CBT 2 trades, SSC GD test series, SSC MTS mock test online',
    changefreq: 'daily',
    priority: '0.95',
    ogType: 'website',
  },
  {
    routeKey: 'pyq-explorer',
    path: '/pyq-explorer',
    title: 'Railway Topic-Wise PYQ Bank & Custom CBT Drill | RailwayPrep PRO',
    description:
      'Explore 21,483+ bilingual Railway previous year questions sorted by Exam, Year, Subject, Chapter & Topic with instant custom 10/15/25-question CBT practice drills.',
    keywords: 'Railway PYQ topic wise, RRB ALP previous year questions, Group D science PYQ bank',
    changefreq: 'daily',
    priority: '0.9',
    ogType: 'website',
  },
  {
    routeKey: 'super-coaching',
    path: '/super-coaching',
    title: 'NCERT Class 9 & 10 Science Visual Pro Notes & Formula Hub | RailwayPrep PRO',
    description:
      'Master Physics, Chemistry & Biology with 26 bilingual NCERT Class 9 & 10 science chapters, interactive animated SVG labs, railway hotspot PYQs, and maths shortcuts.',
    keywords: 'NCERT class 9 10 science notes Hindi English, Railway science visual notes, RRB ALP science',
    changefreq: 'weekly',
    priority: '0.9',
    ogType: 'website',
  },
  {
    routeKey: 'syllabus',
    path: '/syllabus',
    title: 'Railway Exams Syllabus, Selection Stages & CEN Notifications | RailwayPrep PRO',
    description:
      'Complete updated syllabus, negative marking pattern, medical vision standards (A1/A2/B1), and selection pipeline for RRB ALP, Technician, NTPC, Group D, JE & RPF.',
    keywords: 'RRB ALP syllabus 2026, RRB Group D syllabus, RRB Technician exam pattern, Railway medical standard A1',
    changefreq: 'weekly',
    priority: '0.85',
    ogType: 'article',
  },
  {
    routeKey: 'rrb-ntpc',
    path: '/rrb-ntpc',
    title: 'RRB NTPC CBT-1 & CBT-2: Exam Pattern, Syllabus & Mock Tests | RailwayPrep PRO',
    description:
      'NTPC Graduate CBT-1 (CEN 06/2026) on 23, 24, 28–31 Dec 2026: city slip out for 23, 24, 28, 29 & 30 Dec exams, admit card out for 23 Dec exam. CBT-1/CBT-2 pattern, syllabus, free bilingual mock tests and previous-year questions.',
    keywords:
      'RRB NTPC CBT 1 pattern, RRB NTPC syllabus, NTPC Graduate mock test, NTPC UG mock test, RRB NTPC previous year questions',
    changefreq: 'weekly',
    priority: '0.92',
    ogType: 'website',
  },
  {
    routeKey: 'rrb-alp',
    path: '/rrb-alp',
    title: 'RRB ALP CBT-1 & CBT-2: Exam Pattern, Syllabus & Mock Tests | RailwayPrep PRO',
    description:
      'RRB ALP (Assistant Loco Pilot) CBT-1 pattern (75 questions in 60 minutes), CBT-2 Part A & Part B trade pattern, syllabus summary, CBAT overview, bilingual mock tests and previous-year questions.',
    keywords:
      'RRB ALP CBT 1 pattern, RRB ALP syllabus, ALP mock test, ALP CBT 2 Part B trade, RRB ALP previous year questions',
    changefreq: 'weekly',
    priority: '0.92',
    ogType: 'website',
  },
  {
    routeKey: 'rrb-group-d',
    path: '/rrb-group-d',
    title: 'RRB Group D (Level-1): CBT Pattern, Syllabus & Mock Tests | RailwayPrep PRO',
    description:
      'RRB Group D Level-1 CBT pattern (100 questions in 90 minutes: Reasoning 30, Maths 25, General Science 25, GA 20), syllabus summary, PET stage, bilingual mock tests and previous-year questions.',
    keywords: 'RRB Group D CBT pattern, RRB Group D syllabus, Group D mock test, Level-1 previous year questions, Group D PET',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'rrb-rpf',
    path: '/rrb-rpf',
    title: 'RPF SI & Constable: CBT Pattern, Syllabus & Practice | RailwayPrep PRO',
    description:
      'RPF Sub-Inspector and Constable CBT pattern (120 questions in 90 minutes), syllabus summary, PMT/PET stages, bilingual practice sets and previous-year questions.',
    keywords: 'RPF SI CBT pattern, RPF Constable syllabus, RPF mock test, RPF previous year questions',
    changefreq: 'weekly', priority: '0.9', ogType: 'website',
  },
  {
    routeKey: 'rrb-technician',
    path: '/rrb-technician',
    title: 'RRB Technician Grade I & III: CBT Pattern, Syllabus & Mock Tests | RailwayPrep PRO',
    description:
      'RRB Technician Grade-III and Grade-I Signal CBT pattern (100 questions in 90 minutes), syllabus summary, bilingual mock tests and previous-year questions.',
    keywords: 'RRB Technician CBT pattern, Technician Grade 3 syllabus, Technician mock test, Grade I Signal syllabus',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'rrb-je',
    path: '/rrb-je',
    title: 'RRB JE: CBT-1 & CBT-2 Pattern, Syllabus & Practice | RailwayPrep PRO',
    description:
      'RRB Junior Engineer CBT-1 pattern (100 questions in 90 minutes) and CBT-2 pattern (150 questions in 120 minutes), syllabus summary and bilingual previous-year questions.',
    keywords: 'RRB JE CBT 1 pattern, RRB JE CBT 2 syllabus, Junior Engineer previous year questions',
    changefreq: 'weekly', priority: '0.9', ogType: 'website',
  },
  {
    routeKey: 'rrb-paramedical',
    path: '/rrb-paramedical',
    title: 'RRB Paramedical 2026 (CEN 05/2026): Result Status, CBT Pattern & Practice | RailwayPrep PRO',
    description:
      'RRB Paramedical Categories CEN 05/2026 (590 posts): single-stage CBT held 23 and 25 November 2026, answer key out 8 December, objections closed 14 December, result awaited. CBT pattern, vacancy, answer key checker and bilingual practice.',
    keywords: 'RRB Paramedical, RRB Paramedical result 2026, CEN 05/2026, Nursing Superintendent, Pharmacist vacancy',
    changefreq: 'daily', priority: '0.9', ogType: 'website',
  },
  {
    routeKey: 'rrb-station-master',
    path: '/rrb-station-master',
    title: 'RRB Station Master 2026 (CEN 08/2026): CBT Schedule, Vacancy & Practice | RailwayPrep PRO',
    description:
      'RRB Station Master CEN 08/2026 (1,265 Level-6 posts, separate from NTPC Graduate): applications closed 25 November 2026, CBT tentative in the first week of February 2027. Exam schedule, city slip and e-call letter status, vacancy and NTPC-pattern practice.',
    keywords: 'RRB Station Master, Station Master CEN 08/2026, Station Master exam date, Station Master vacancy 2026',
    changefreq: 'daily', priority: '0.9', ogType: 'website',
  },
  {
    routeKey: 'rrb-ministerial',
    path: '/rrb-ministerial',
    title: 'RRB Ministerial & Isolated 2026 (CEN 09/2026): CBT Schedule, Vacancy & Practice | RailwayPrep PRO',
    description:
      'RRB Ministerial & Isolated Categories CEN 09/2026 (191 posts): applications closed 4 December 2026, CBT tentative on 11 and 12 January 2027. Exam schedule, city intimation and e-call letter status, vacancy and bilingual practice.',
    keywords: 'RRB Ministerial, RRB Isolated Categories, CEN 09/2026, Ministerial exam date 2027',
    changefreq: 'daily', priority: '0.9', ogType: 'website',
  },
  {
    routeKey: 'rrb-section-controller',
    path: '/rrb-section-controller',
    title: 'RRB Section Controller 2026 (CEN 03/2026): Result, CBAT & Scorecard | RailwayPrep PRO',
    description:
      'RRB Section Controller CEN 03/2026 (119 posts): CBT result releasing zone-wise, 626 verified shortlisted for CBAT across 13 RRBs plus 187 circulating, scorecard live till 3 January 2027, CBAT tentative 27 January 2027. Result status, vacancy and practice.',
    keywords: 'RRB Section Controller, Section Controller result 2026, CEN 03/2026, Section Controller CBAT',
    changefreq: 'daily', priority: '0.9', ogType: 'website',
  },
  {
    routeKey: 'ssc-gd',
    path: '/ssc-gd',
    title: 'SSC GD Constable Mock Tests 2026: 60 Shifts, Pattern & Syllabus | RailwayPrep PRO',
    description:
      'SSC GD Constable previous-year papers: 102 shifts (2026: 60, 2025: 42) as 965 bilingual full, sectional and chapter-wise tests (121 free). Pattern 80 questions, 160 marks, 60 minutes, +2 / −0.25, Part-D English or Hindi.',
    keywords:
      'SSC GD mock test, SSC GD previous year paper, SSC GD Constable test series, SSC GD shift wise paper 2026, SSC GD exam pattern',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'ssc-mts',
    path: '/ssc-mts',
    title: 'SSC MTS Mock Tests 2025: 36 Shifts, Pattern & Syllabus | RailwayPrep PRO',
    description:
      'SSC MTS previous-year papers: all 36 shifts of the 2025 cycle (held Feb 2026) as 409 full, session, sectional and chapter-wise tests (72 free). Pattern 90 questions, 270 marks, Session-I qualifying no negative, Session-II merit +3 / −1, English section English only.',
    keywords:
      'SSC MTS mock test, SSC MTS previous year paper, SSC MTS test series, SSC MTS shift wise paper 2025, SSC MTS exam pattern, SSC MTS Havaldar',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'ssc-cgl-tier-1',
    path: '/ssc-cgl-tier-1',
    title: 'SSC CGL Tier-I Mock Tests 2026: 53 Shifts, Pattern & Syllabus | RailwayPrep PRO',
    description:
      'SSC CGL Tier-I previous-year papers: 53 shifts of the 2026 cycle (held 30 Sep–28 Oct 2026; 30 Sep Shift 1 not included) as 498 full, sectional and chapter-wise tests (77 free). Pattern 100 questions, 200 marks, 15+15+15+15 sectional timer, +2 / −0.50, English section English only, shortlisting only; Tier-II merit 390 / 590.',
    keywords:
      'SSC CGL Tier 1 mock test, SSC CGL Tier-I previous year paper, SSC CGL test series, SSC CGL shift wise paper 2026, SSC CGL exam pattern',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'ssc-cgl-tier-2',
    path: '/ssc-cgl-tier-2',
    title: 'SSC CGL Tier-II Mock Tests: Paper-I, JSO, AAO & DEST Pattern | RailwayPrep PRO',
    description:
      'SSC CGL Tier-II previous-year papers: 8 Paper-I papers (2022–2025 cycles), 3 JSO Statistics and 2 AAO Paper-III papers as 160 full, sectional and chapter-wise tests (86 free) plus free DEST typing practice. Paper-I merit 390, sectional timer 30/30/40/20/15, Computer qualifying, English section English only; JSO/AAO merit 590.',
    keywords:
      'SSC CGL Tier 2 mock test, SSC CGL Tier-II previous year paper, SSC CGL Paper-I test series, SSC CGL JSO Statistics paper, SSC CGL AAO Paper-III, SSC CGL DEST typing practice, SSC CGL exam pattern',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'ssc-chsl',
    path: '/ssc-chsl',
    title: 'SSC CHSL Mock Tests: Tier-I 50 Shifts + Tier-II PYQ Papers & Typing | RailwayPrep PRO',
    description:
      'SSC CHSL (10+2) mock tests: Tier-I 126 shifts (2025 cycle 50 + 2024 cycle 36 + 2023 cycle 40) as 1,183 tests plus Tier-II previous-year papers 2025, 2024, 2023 and 2022 as 78 full, sectional and chapter-wise tests — 1,261 tests, 205 free, with free typing practice. Tier-I 100 questions / 200 marks, 15+15+15+15 timer, +2 / −0.50, shortlisting only; Tier-II 135 questions, merit 360, +3 / −1, Computer and Typing qualifying, English section English only.',
    keywords:
      'SSC CHSL mock test, SSC CHSL Tier 1 previous year paper, SSC CHSL Tier 2 previous year paper, SSC CHSL test series, SSC CHSL typing test, SSC CHSL exam pattern, SSC CHSL 10+2',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'ssc-delhi-police-constable',
    path: '/ssc-delhi-police-constable',
    title: 'SSC Delhi Police Constable Mock Tests 2025: 39 Shifts, Pattern & Syllabus | RailwayPrep PRO',
    description:
      'SSC Delhi Police Constable (Executive) previous-year papers: 39 shifts of the 2025 cycle (held 18 Dec 2025–6 Jan 2026; some shifts not available) as 383 full, sectional and chapter-wise tests (60 free). Pattern 100 questions, 100 marks, 90 minutes, GK & Current Affairs 50 + Reasoning 25 + Numerical 15 + Computer 10, +1 / −0.25, no sectional timer, no language lock. 7,201 vacancies in 2025; next notice not announced.',
    keywords:
      'SSC Delhi Police Constable mock test, Delhi Police Constable previous year paper, SSC Delhi Police test series, Delhi Police Constable shift wise paper 2025, SSC Delhi Police exam pattern',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'ssc-selection-post',
    path: '/ssc-selection-post',
    title: 'SSC Selection Post Mock Tests: Phase-13 Papers, Matriculation, Higher Secondary & Graduation | RailwayPrep PRO',
    description:
      'SSC Selection Post Phase-13 previous-year papers: 20 papers held 24–31 Jul 2025 (Matriculation 7, Higher Secondary 7, Graduation 6; 30 Jul Graduation paper not available) as 201 full, sectional and chapter-wise tests (61 free), levels kept separate. Pattern 100 questions, 200 marks, 60 minutes, General Intelligence 25 + General Awareness 25 + Quantitative Aptitude 25 + English Language 25, +2 / −0.50, Part-D English only, 15+15+15+15 sectional timer (current pattern; Phase-13 had a single timer). 2,423 tentative vacancies in Phase-13; Phase-15 not announced.',
    keywords:
      'SSC Selection Post mock test, SSC Selection Post Phase 13 previous year paper, Selection Post Matriculation paper, Selection Post Higher Secondary paper, Selection Post Graduation paper, SSC Selection Post test series, SSC Selection Post exam pattern',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'ssc-stenographer',
    path: '/ssc-stenographer',
    title: 'SSC Stenographer Grade C & D Mock Tests: 15 Papers + Free Dictation Skill Tool | RailwayPrep PRO',
    description:
      'SSC Stenographer Grade C & D previous-year papers: 9 shifts of 2025 (6–8 Aug 2025; 11 Aug shifts not available) + 6 shifts of 2024 (10–11 Dec 2024) as 187 full, sectional and chapter-wise tests (37 free) with a free dictation skill tool (Grade C 100 wpm / Grade D 80 wpm). Pattern 200 questions, 200 marks, 120 minutes, Reasoning 50 + General Awareness 50 + English 100, +1 / −0.25, Part-C English only, 30+30+60 sectional timer. 1,275 vacancies in 2026; result awaited.',
    keywords:
      'SSC Stenographer mock test, SSC Stenographer previous year paper, Stenographer Grade C D test series, SSC Stenographer dictation practice, stenographer skill test, SSC Stenographer exam pattern',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'ssc-je',
    path: '/ssc-je',
    title: 'SSC JE Civil, Electrical & Mechanical Mock Tests: Paper-I + Paper-II Previous-Year Papers | RailwayPrep PRO',
    description:
      'SSC JE (Junior Engineer) Civil, Electrical and Mechanical previous-year papers: Civil Paper-I 12 shifts + Electrical Paper-I 7 shifts + Mechanical Paper-I 6 shifts (2024, 2023, 2022) + Paper-II 2024 and 2023 for all three branches as 411 full, sectional and chapter-wise tests (83 free), bilingual Hindi + English. Paper-I 200 questions, 200 marks, 120 minutes, Reasoning 50 + General Awareness 50 + Branch Technical 100, +1 / −0.25, qualifying only; Paper-II 100 branch technical questions, 300 marks, +3 / −1, alone decides merit. All three branches live; separate from RRB JE.',
    keywords:
      'SSC JE mock test, SSC JE Civil previous year paper, SSC JE Electrical previous year paper, SSC JE Mechanical previous year paper, SSC JE Paper 1, SSC JE Paper 2, Junior Engineer Civil Electrical Mechanical test series, SSC JE exam pattern',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'ssc-si-delhi-police-capf',
    path: '/ssc-si-delhi-police-capf',
    title: 'SSC SI Delhi Police & CAPF Mock Tests: Paper-I 20 Shifts + Paper-II | RailwayPrep PRO',
    description:
      'SSC Sub-Inspector (Delhi Police & CAPF) previous-year papers: Paper-I 20 shifts (2025: 2 genuine 9 Dec shifts, 2024: 9, 2023: 9; 2025 Similar Papers rejected) + Paper-II English 2023 and 2024 cycle papers as 294 full, sectional and chapter-wise tests (38 free), bilingual Hindi + English. Papers held on Paper-I 200 questions, 200 marks, 120 minutes, Reasoning 50 + General Awareness 50 + Quantitative Aptitude 50 + English 50 (English only), +1 / −0.25; Paper-II English 200 questions. 2026 pattern changed: Paper-I 100 questions with 15+15+15+15 sectional timer (shortlisting), Paper-II 160 questions / 320 marks decides merit. 1,871 vacancies in 2026; Paper-I held 23–28 Nov 2026, result awaited.',
    keywords:
      'SSC SI Delhi Police mock test, SSC CPO previous year paper, SSC CAPF SI test series, Delhi Police Sub Inspector paper, SSC SI Paper 1, SSC SI Paper 2 English, SSC CPO exam pattern',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'ssc-jht',
    path: '/ssc-jht',
    title: 'SSC JHT Mock Tests: Paper-I 8 Papers + Descriptive Practice Tool | RailwayPrep PRO',
    description:
      'SSC Combined Hindi Translators (JHT) Paper-I previous-year papers 2025, 2024, 2023, 2022, 2020, 2019, 2018 cycle and 2017 as 106 full, sectional and chapter-wise tests (44 free). Paper-I 200 questions, 200 marks, 60+60 sectional timer, Part-I General Hindi 100 (Hindi only) + Part-II General English 100 (English only), +1 / −0.25. Free Paper-II descriptive practice tool: translation both ways + Hindi and English essays, 10 original sets with model answers. Final merit 50% Paper-I + 100% Paper-II. 2026: 303 vacancies, Paper-I result 17 Dec 2026, 2,488 shortlisted for Paper-II.',
    keywords:
      'SSC JHT mock test, SSC Junior Hindi Translator previous year paper, SSC JHT Paper 1, SSC JHT Paper 2 descriptive, Hindi translator test series, SSC JHT exam pattern',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'ssc-delhi-police-head-constable',
    path: '/ssc-delhi-police-head-constable',
    title: 'SSC Delhi Police Head Constable Mock Tests: Ministerial 23 + AWO/TPO 6 Shifts | RailwayPrep PRO',
    description:
      'SSC Delhi Police Head Constable previous-year papers: Ministerial 23 shifts and AWO/TPO 6 shifts (2022 cycle) as 303 full, sectional and chapter-wise tests (70 free), bilingual Hindi + English. Both CBTs 100 questions, 100 marks, 90 minutes, +1 / −0.25. Ministerial: GA 20 + Quant 20 + GI 25 + English 25 (English only) + Computer 10, typing follows. AWO/TPO: GA 20 + Science 25 + Maths 25 + Reasoning 20 + Computer 10, dictation/trade follows. Free typing + dictation practice tool included.',
    keywords: 'SSC Delhi Police Head Constable mock test, HC Ministerial previous year paper, AWO TPO paper, Delhi Police Head Constable test series, HC typing test',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'ssc-delhi-police-driver',
    path: '/ssc-delhi-police-driver',
    title: 'SSC Delhi Police Driver Mock Tests: 3 Shifts, Road Sense & Traffic 50 Marks | RailwayPrep PRO',
    description:
      'SSC Delhi Police Constable (Driver) previous-year papers: 3 shifts held 21 Oct 2022 as 29 full, sectional and chapter-wise tests (9 free), bilingual Hindi + English. CBT 100 questions, 100 marks, 90 minutes, +1 / −0.25: GA 20 + GI 20 + Numerical 10 + Road Sense, Vehicle Maintenance, Traffic Rules/Signals and Pollution 50. Driving/trade test follows.',
    keywords: 'SSC Delhi Police Driver mock test, Delhi Police Constable Driver previous year paper, traffic signs questions, road sense test series',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'rrb-ntpc-cutoff',
    path: '/rrb-ntpc-cutoff',
    title: 'RRB NTPC Expected Cutoff Benchmarks (Zone & Category Wise) | RailwayPrep PRO',
    description:
      'Category-wise (UR/OBC/EWS/SC/ST) and zone-wise expected safe-score benchmarks for RRB NTPC Graduate and UG CBT-1 shortlisting. Estimates for preparation targets, not official cutoffs.',
    keywords: 'RRB NTPC expected cutoff, NTPC CBT 1 safe score, NTPC zone wise cutoff benchmark',
    changefreq: 'weekly', priority: '0.88', ogType: 'website',
  },
  {
    routeKey: 'rrb-alp-cutoff',
    path: '/rrb-alp-cutoff',
    title: 'RRB ALP Expected Cutoff Benchmarks (Zone & Category Wise) | RailwayPrep PRO',
    description:
      'Category-wise and zone-wise expected safe-score benchmarks for RRB ALP CBT-1 shortlisting and CBT-2 Part A merit, plus the official 35% Part B qualifying rule. Estimates, not official cutoffs.',
    keywords: 'RRB ALP expected cutoff, ALP CBT 1 safe score, ALP CBT 2 Part A cutoff benchmark',
    changefreq: 'weekly', priority: '0.88', ogType: 'website',
  },
  {
    routeKey: 'rrb-group-d-cutoff',
    path: '/rrb-group-d-cutoff',
    title: 'RRB Group D Expected Cutoff Benchmarks (Zone & Category Wise) | RailwayPrep PRO',
    description:
      'Category-wise (UR/OBC/EWS/SC/ST) and zone-wise expected safe-score benchmarks for RRB Group D Level-1 CBT PET shortlisting. Estimates for preparation targets, not official cutoffs.',
    keywords: 'RRB Group D expected cutoff, Group D safe score, Level-1 zone wise cutoff benchmark',
    changefreq: 'weekly', priority: '0.88', ogType: 'website',
  },
  {
    routeKey: 'rrb-technician-cutoff',
    path: '/rrb-technician-cutoff',
    title: 'RRB Technician Expected Cutoff Benchmarks (Zone & Category Wise) | RailwayPrep PRO',
    description:
      'Category-wise and zone-wise expected safe-score benchmarks for RRB Technician Grade-III CBT merit. Estimates for preparation targets, not official cutoffs.',
    keywords: 'RRB Technician expected cutoff, Technician Grade 3 safe score, zone wise cutoff benchmark',
    changefreq: 'weekly', priority: '0.86', ogType: 'website',
  },
  {
    routeKey: 'rrb-je-cutoff',
    path: '/rrb-je-cutoff',
    title: 'RRB JE Cutoff 2026 (CEN 04/2026): Zone & Category Wise Official Cutoff With Result | RailwayPrep PRO',
    description:
      'RRB JE CEN 04/2026 (4,487 posts) CBT-1 result is out RRB-wise — 13 RRBs, 42,211 shortlisted for CBT-2; official category-wise cutoff is published zone-wise with each result. Scorecard till 5 Jan 2027, CBT-2 tentative 19 Jan 2027.',
    keywords: 'RRB JE cutoff 2026, JE CBT 1 cutoff zone wise, CEN 04/2026 cutoff',
    changefreq: 'weekly', priority: '0.86', ogType: 'website', lastmod: OFFICIAL_UPDATES_VERIFIED_ISO,
  },
  {
    routeKey: 'rrb-rpf-cutoff',
    path: '/rrb-rpf-cutoff',
    title: 'RPF Cutoff (CEN 01/2024 & 02/2024): SI & Constable Category Wise Cutoff | RailwayPrep PRO',
    description:
      'RPF SI and Constable cutoff for the last cycle CEN 01/2024 and CEN 02/2024 (4,660 posts), published category-wise with the result. No new RPF notification is open yet — official update and next recruitment status.',
    keywords: 'RPF cutoff, RPF SI cutoff, RPF constable cutoff category wise, CEN 01/2024 cutoff',
    changefreq: 'weekly', priority: '0.84', ogType: 'website', lastmod: OFFICIAL_UPDATES_VERIFIED_ISO,
  },
  {
    routeKey: 'daily-quiz',
    path: '/daily-quiz',
    title: 'Daily Railway Quiz — 10 Bilingual Questions, Free | RailwayPrep PRO',
    description:
      'Attempt today’s free daily railway quiz: 10 bilingual (Hindi + English) Science, Maths, Reasoning and GK questions in 10 minutes, with solutions and a study streak.',
    keywords: 'Daily railway quiz Hindi English, RRB ALP daily rapid quiz',
    changefreq: 'daily',
    priority: '0.8',
    ogType: 'website',
  },
  {
    routeKey: 'live-tests',
    path: '/live-tests',
    title: 'Daily All-India Live Test — Free RRB NTPC, ALP, Group D Mock with Live Rank | RailwayPrep PRO',
    description:
      'Attempt today\u2019s free All-India Live Test (9 AM–9 PM IST), rotating daily across RRB NTPC, ALP, Group D and Technician papers. Bilingual Hindi + English, live leaderboard, rank and percentile. No login needed to start.',
    keywords: 'RRB live test today, daily live mock test railway, NTPC live test, ALP live test, Group D live mock test, all India live test rank',
    changefreq: 'daily',
    priority: '0.9',
    ogType: 'website',
  },
  {
    routeKey: 'group-test',
    path: '/group-test',
    title: 'Friends Group Test — Attempt Mock Tests & PYQs Together, Compare Scores | RailwayPrep PRO',
    description:
      'Create a private group room, invite friends on WhatsApp or Telegram, attempt any RRB ALP, NTPC, Group D mock test or PYQ paper together live or anytime, and compare score, accuracy, All India rank, subject-wise and question-wise performance. Free, guests can join with just a name.',
    keywords: 'group mock test friends, RRB group test, challenge friends mock test, NTPC ALP group test compare score',
    changefreq: 'weekly',
    priority: '0.8',
    ogType: 'website',
  },
  {
    routeKey: 'shift-questions',
    path: '/shift-questions',
    title: 'Exam Day Shift Questions & Expected Test — Send Remembered Questions, Earn Rewards | RailwayPrep PRO',
    description:
      'Gave your RRB, SSC or other government exam today? Send the questions you remember from your shift, earn points, name credit and contributor badges, and attempt the memory-based Expected Test built by students for the next shift. Not an official paper.',
    keywords: 'exam day shift questions, expected test, memory based questions, RRB shift questions today, SSC shift questions, send exam questions earn points',
    changefreq: 'daily',
    priority: '0.9',
    ogType: 'website',
  },
  {
    // Friend-challenge landing: generated so shared links open directly on
    // static hosting, but kept out of the sitemap and marked noindex —
    // challenge URLs carry a personal score and are not search content.
    routeKey: 'challenge',
    path: '/challenge',
    title: 'Friend Challenge — Beat My Score | RailwayPrep PRO',
    description:
      'A friend has challenged you to attempt the same railway CBT mock test on RailwayPrep and beat their score. Free, bilingual Hindi + English, no login needed to start.',
    keywords: 'railway mock test challenge, beat my score RRB',
    changefreq: 'monthly',
    priority: '0.1',
    ogType: 'website',
    noindex: true,
    excludeFromSitemap: true,
  },
  {
    routeKey: 'login',
    path: '/login',
    title: 'Sign In | RailwayPrep PRO',
    description: 'Sign in to RailwayPrep PRO to attempt All-India Live Tests, track ranks, and sync progress across devices.',
    keywords: 'RailwayPrep login, RRB mock test sign in',
    changefreq: 'monthly',
    priority: '0.1',
    ogType: 'website',
    noindex: true,
    excludeFromSitemap: true,
  },
  {
    routeKey: 'pass-pro',
    path: '/pass-pro',
    title: 'Pass Pro Checkout | RailwayPrep PRO',
    description: 'Pass Pro: Pay ₹49 / 18 Months (base ₹99) with ₹40 wallet + ₹10 gift applied.',
    keywords: 'RailwayPrep Pass Pro checkout',
    changefreq: 'monthly',
    priority: '0.8',
    ogType: 'website',
    noindex: true,
    excludeFromSitemap: true,
  },
  {
    routeKey: 'signup',
    path: '/signup',
    title: 'Create Free Account | RailwayPrep PRO',
    description: 'Create your free RailwayPrep PRO student account for CBT mock tests, live contests, PYQs, and smart revision tools.',
    keywords: 'RailwayPrep signup, create free RRB mock test account',
    changefreq: 'monthly',
    priority: '0.1',
    ogType: 'website',
    noindex: true,
    excludeFromSitemap: true,
  },
  {
    // Leaderboard landing: generated as a static app shell (like challenge)
    // so Cloudflare serves /leaderboard directly instead of redirecting to
    // home via a _redirects rewrite to /index.html. Kept out of the sitemap
    // and marked noindex — ranks are live app data, not search content.
    routeKey: 'leaderboard',
    path: '/leaderboard',
    title: 'Leaderboard — All India Rank Based on Test Scores | RailwayPrep PRO',
    description:
      'All India leaderboard ranked by best mock test score on RailwayPrep. Every student who attempts a test is included automatically.',
    keywords: 'RRB mock test leaderboard, all India rank railway test',
    changefreq: 'daily',
    priority: '0.1',
    ogType: 'website',
    noindex: true,
    excludeFromSitemap: true,
  },
  {
    routeKey: 'login',
    path: '/login',
    title: 'Sign In | RailwayPrep PRO',
    description: 'Sign in to RailwayPrep PRO to attempt All-India Live Tests, track ranks, and sync progress across devices.',
    keywords: 'RailwayPrep login, RRB mock test sign in',
    changefreq: 'monthly',
    priority: '0.1',
    ogType: 'website',
    noindex: true,
    excludeFromSitemap: true,
  },
  {
    routeKey: 'signup',
    path: '/signup',
    title: 'Create Free Account | RailwayPrep PRO',
    description: 'Create your free RailwayPrep PRO student account for CBT mock tests, live contests, PYQs, and smart revision tools.',
    keywords: 'RailwayPrep signup, create free RRB mock test account',
    changefreq: 'monthly',
    priority: '0.1',
    ogType: 'website',
    noindex: true,
    excludeFromSitemap: true,
  },
  {
    routeKey: 'ai-personal-mock',
    path: '/ai-personal-mock',
    title: 'AI Personal Mock Test — Built From Your Weak Topics, Free | RailwayPrep PRO',
    description:
      'Free personalised RRB mock test built from your weak topics: 10, 25 or 50 bilingual Hindi + English questions selected from your performance, with weak-topic improvement tracking. No login needed.',
    keywords: 'AI personal mock test railway, weak topic mock test RRB, personalised mock test NTPC ALP Group D',
    changefreq: 'weekly',
    priority: '0.9',
    ogType: 'website',
  },
  {
    routeKey: 'cutoff-predictor',
    path: '/cutoff-predictor',
    title: 'RRB Cutoff Predictor — Zone & Category Wise Estimated Cutoff | RailwayPrep PRO',
    description:
      'Estimate your RRB NTPC, ALP, Group D and Technician cutoff by zone and category from real answer-key scores submitted by students, with marks distribution, top 10 and a downloadable marks analysis PDF. Free, no login needed.',
    keywords: 'RRB cutoff predictor, NTPC expected cutoff, ALP cutoff zone wise, Group D cutoff category wise, marks analysis',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    routeKey: 'shift-wise-marks-analysis',
    path: '/shift-wise-marks-analysis',
    title: 'RRB Shift-wise Marks Analysis — Easy, Tough Shift & Normalisation Estimate | RailwayPrep PRO',
    description:
      'See shift-wise average marks for RRB NTPC, ALP, Group D and Technician from real answer-key scores submitted by students: which shift was easy, moderate or tough, and how many marks may increase after normalisation. Free, no login, sample size always shown.',
    keywords: 'RRB shift wise marks analysis, shift average marks, easy tough shift, normalisation marks increase, NTPC ALP shift analysis',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    routeKey: 'toughest-questions',
    path: '/toughest-questions',
    title: 'RRB Toughest Questions from Every Shift — Chapter-wise PDF & Mock | RailwayPrep PRO',
    description:
      'Toughest 100, 150 and 200 questions from every RRB NTPC, ALP, Group D and Technician shift, chapter-wise and topic-wise, with the % of students who got each question correct. Free PDF download with answers and shift mentioned, plus a timed toughest mock.',
    keywords: 'RRB toughest questions, toughest questions every shift, NTPC ALP Group D tough questions PDF, chapter wise toughest PYQ, shift wise mock',
    changefreq: 'daily',
    priority: '0.92',
    ogType: 'website',
  },
  {
    routeKey: 'hi',
    path: '/hi',
    lang: 'hi',
    title: 'RailwayPrep PRO हिंदी | रेलवे परीक्षा मॉक टेस्ट, PYQ और डेली क्विज़',
    description:
      'हिंदी में RRB NTPC, ALP, Group D, RPF, Technician और JE की तैयारी: परीक्षा पैटर्न, सिलेबस, द्विभाषी (हिंदी + English) मॉक टेस्ट, पिछले वर्षों के प्रश्न और रोज़ का डेली क्विज़।',
    keywords: 'रेलवे परीक्षा तैयारी हिंदी, RRB NTPC मॉक टेस्ट हिंदी, RRB ALP सिलेबस हिंदी, Group D मॉक टेस्ट हिंदी, RPF सिलेबस हिंदी, Technician JE सिलेबस हिंदी',
    changefreq: 'daily', priority: '0.95', ogType: 'website',
  },
  {
    routeKey: 'hi/rrb-ntpc',
    path: '/hi/rrb-ntpc',
    lang: 'hi',
    title: 'RRB NTPC CBT-1 और CBT-2: परीक्षा पैटर्न, सिलेबस और मॉक टेस्ट हिंदी में | RailwayPrep PRO',
    description:
      'NTPC Graduate CBT-1 (CEN 06/2026) परीक्षा 23, 24, 28–31 दिसंबर 2026: सिटी स्लिप लाइव, एडमिट कार्ड लगभग 19 दिसंबर को अपेक्षित। CBT-1/CBT-2 पैटर्न, सिलेबस, मुफ़्त हिंदी + English मॉक टेस्ट और पिछले वर्षों के प्रश्न।',
    keywords: 'RRB NTPC सिलेबस हिंदी, NTPC CBT 1 पैटर्न हिंदी, NTPC मॉक टेस्ट हिंदी, NTPC पिछले वर्ष प्रश्न',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'hi/ssc-gd',
    path: '/hi/ssc-gd',
    lang: 'hi',
    title: 'SSC GD कांस्टेबल मॉक टेस्ट 2026: 60 शिफ्ट, पैटर्न और सिलेबस हिंदी में | RailwayPrep PRO',
    description:
      'SSC GD कांस्टेबल पिछले वर्ष के पेपर: 102 शिफ्ट, 965 द्विभाषी फुल, सेक्शनल और अध्यायवार टेस्ट (121 मुफ़्त)। पैटर्न 80 प्रश्न, 160 अंक, 60 मिनट, +2 / −0.25, Part-D English या हिंदी।',
    keywords: 'SSC GD मॉक टेस्ट हिंदी, SSC GD पिछले वर्ष पेपर, SSC GD कांस्टेबल टेस्ट सीरीज़, SSC GD परीक्षा पैटर्न हिंदी',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'hi/ssc-mts',
    path: '/hi/ssc-mts',
    lang: 'hi',
    title: 'SSC MTS मॉक टेस्ट 2025: 36 शिफ्ट, पैटर्न और सिलेबस हिंदी में | RailwayPrep PRO',
    description:
      'SSC MTS पिछले वर्ष के पेपर: 2025 चक्र (फरवरी 2026 में आयोजित) की सभी 36 शिफ्ट, 409 फुल, सत्र, सेक्शनल और अध्यायवार टेस्ट (72 मुफ़्त)। पैटर्न 90 प्रश्न, 270 अंक, Session-I अर्हक कोई नेगेटिव नहीं, Session-II मेरिट +3 / −1, English अनुभाग केवल English।',
    keywords: 'SSC MTS मॉक टेस्ट हिंदी, SSC MTS पिछले वर्ष पेपर, SSC MTS टेस्ट सीरीज़, SSC MTS परीक्षा पैटर्न हिंदी',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'hi/ssc-cgl-tier-1',
    path: '/hi/ssc-cgl-tier-1',
    lang: 'hi',
    title: 'SSC CGL Tier-I मॉक टेस्ट 2026: 53 शिफ्ट, पैटर्न और सिलेबस हिंदी में | RailwayPrep PRO',
    description:
      'SSC CGL Tier-I पिछले वर्ष के पेपर: 2026 चक्र (30 सितंबर–28 अक्टूबर 2026 में आयोजित; 30 सितंबर Shift 1 शामिल नहीं) की 53 शिफ्ट, 498 फुल, सेक्शनल और अध्यायवार टेस्ट (77 मुफ़्त)। पैटर्न 100 प्रश्न, 200 अंक, 15+15+15+15 सेक्शनल टाइमर, +2 / −0.50, English अनुभाग केवल English, केवल शॉर्टलिस्टिंग; Tier-II मेरिट 390 / 590।',
    keywords: 'SSC CGL Tier 1 मॉक टेस्ट हिंदी, SSC CGL पिछले वर्ष पेपर, SSC CGL टेस्ट सीरीज़, SSC CGL परीक्षा पैटर्न हिंदी',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'hi/ssc-cgl-tier-2',
    path: '/hi/ssc-cgl-tier-2',
    lang: 'hi',
    title: 'SSC CGL Tier-II मॉक टेस्ट: Paper-I, JSO, AAO और DEST पैटर्न हिंदी में | RailwayPrep PRO',
    description:
      'SSC CGL Tier-II पिछले वर्ष के पेपर: 8 Paper-I पेपर (2022–2025 चक्र), 3 JSO Statistics और 2 AAO Paper-III पेपर, 160 फुल, सेक्शनल और अध्यायवार टेस्ट (86 मुफ़्त) तथा मुफ़्त DEST टाइपिंग अभ्यास। Paper-I मेरिट 390, सेक्शनल टाइमर 30/30/40/20/15, Computer अर्हक, English अनुभाग केवल English; JSO/AAO मेरिट 590।',
    keywords: 'SSC CGL Tier 2 मॉक टेस्ट हिंदी, SSC CGL पिछले वर्ष पेपर, SSC CGL JSO Statistics पेपर, SSC CGL AAO Paper-III, SSC CGL DEST टाइपिंग अभ्यास, SSC CGL परीक्षा पैटर्न हिंदी',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'hi/ssc-chsl',
    path: '/hi/ssc-chsl',
    lang: 'hi',
    title: 'SSC CHSL मॉक टेस्ट: Tier-I 50 शिफ्ट + Tier-II PYQ पेपर व टाइपिंग हिंदी में | RailwayPrep PRO',
    description:
      'SSC CHSL (10+2) मॉक टेस्ट: Tier-I 86 शिफ्ट के 808 टेस्ट तथा Tier-II पिछले वर्ष के पेपरों के 78 टेस्ट — कुल 886 टेस्ट, 151 मुफ़्त, मुफ़्त टाइपिंग अभ्यास सहित। Tier-I 100 प्रश्न / 200 अंक, 15+15+15+15 टाइमर, +2 / −0.50, केवल शॉर्टलिस्टिंग; Tier-II 135 प्रश्न, मेरिट 360, +3 / −1, Computer व टाइपिंग अर्हक, English अनुभाग केवल English।',
    keywords: 'SSC CHSL मॉक टेस्ट हिंदी, SSC CHSL Tier 1 पिछले वर्ष पेपर, SSC CHSL Tier 2 पिछले वर्ष पेपर, SSC CHSL टाइपिंग टेस्ट, SSC CHSL टेस्ट सीरीज़, SSC CHSL परीक्षा पैटर्न हिंदी',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'hi/ssc-delhi-police-constable',
    path: '/hi/ssc-delhi-police-constable',
    lang: 'hi',
    title: 'SSC Delhi Police Constable मॉक टेस्ट 2025: 39 शिफ्ट, पैटर्न और सिलेबस हिंदी में | RailwayPrep PRO',
    description:
      'SSC Delhi Police Constable (Executive) पिछले वर्ष के पेपर: 2025 चक्र (18 दिसंबर 2025–6 जनवरी 2026 में आयोजित) की 39 शिफ्ट (कुछ शिफ्ट उपलब्ध नहीं), 383 फुल, सेक्शनल और अध्यायवार टेस्ट (60 मुफ़्त)। पैटर्न 100 प्रश्न, 100 अंक, 90 मिनट, GK व समसामयिक 50 + तर्कशक्ति 25 + संख्यात्मक 15 + कंप्यूटर 10, +1 / −0.25, कोई सेक्शनल टाइमर नहीं, कोई भाषा लॉक नहीं। 2025 में 7,201 रिक्तियाँ; अगला नोटिस घोषित नहीं।',
    keywords: 'SSC Delhi Police Constable मॉक टेस्ट हिंदी, Delhi Police पिछले वर्ष पेपर, SSC Delhi Police टेस्ट सीरीज़, Delhi Police परीक्षा पैटर्न हिंदी',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'hi/ssc-selection-post',
    path: '/hi/ssc-selection-post',
    lang: 'hi',
    title: 'SSC Selection Post मॉक टेस्ट: Phase-13 पेपर, मैट्रिकुलेशन, हायर सेकेंडरी व ग्रेजुएशन हिंदी में | RailwayPrep PRO',
    description:
      'SSC Selection Post Phase-13 पिछले वर्ष के पेपर: 24–31 जुलाई 2025 में आयोजित 20 पेपर (मैट्रिकुलेशन 7, हायर सेकेंडरी 7, ग्रेजुएशन 6; 30 जुलाई का ग्रेजुएशन पेपर उपलब्ध नहीं), 201 फुल, सेक्शनल और अध्यायवार टेस्ट (61 मुफ़्त), स्तर अलग-अलग। पैटर्न 100 प्रश्न, 200 अंक, 60 मिनट, सामान्य बुद्धिमत्ता 25 + सामान्य जागरूकता 25 + मात्रात्मक योग्यता 25 + English Language 25, +2 / −0.50, Part-D केवल English, 15+15+15+15 सेक्शनल टाइमर (वर्तमान पैटर्न; Phase-13 में एक ही टाइमर था)। Phase-13 में 2,423 संभावित रिक्तियाँ; Phase-15 घोषित नहीं।',
    keywords: 'SSC Selection Post मॉक टेस्ट हिंदी, Selection Post Phase 13 पिछले वर्ष पेपर, Selection Post मैट्रिकुलेशन पेपर, Selection Post ग्रेजुएशन पेपर, SSC Selection Post टेस्ट सीरीज़, SSC Selection Post परीक्षा पैटर्न हिंदी',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'hi/ssc-stenographer',
    path: '/hi/ssc-stenographer',
    lang: 'hi',
    title: 'SSC Stenographer Grade C व D मॉक टेस्ट: 15 पेपर + मुफ़्त डिक्टेशन स्किल टूल हिंदी में | RailwayPrep PRO',
    description:
      'SSC Stenographer Grade C व D पिछले वर्ष के पेपर: 2025 की 9 शिफ्ट (6–8 अगस्त 2025; 11 अगस्त शिफ्ट उपलब्ध नहीं) + 2024 की 6 शिफ्ट (10–11 दिसंबर 2024), 187 फुल, सेक्शनल और अध्यायवार टेस्ट (37 मुफ़्त), मुफ़्त डिक्टेशन स्किल टूल (Grade C 100 wpm / Grade D 80 wpm) के साथ। पैटर्न 200 प्रश्न, 200 अंक, 120 मिनट, तर्कशक्ति 50 + सामान्य जागरूकता 50 + English 100, +1 / −0.25, Part-C केवल English, 30+30+60 सेक्शनल टाइमर। 2026 में 1,275 रिक्तियाँ; परिणाम प्रतीक्षित।',
    keywords: 'SSC Stenographer मॉक टेस्ट हिंदी, Stenographer पिछले वर्ष पेपर, SSC Stenographer टेस्ट सीरीज़, Stenographer डिक्टेशन अभ्यास, SSC Stenographer परीक्षा पैटर्न हिंदी',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'hi/ssc-je',
    path: '/hi/ssc-je',
    title: 'SSC JE Civil, Electrical व Mechanical मॉक टेस्ट: Paper-I + Paper-II पिछले वर्ष के पेपर हिंदी में | RailwayPrep PRO',
    description:
      'SSC JE (Junior Engineer) Civil, Electrical व Mechanical पिछले वर्ष के पेपर: Civil Paper-I 12 शिफ्ट + Electrical Paper-I 7 शिफ्ट + Mechanical Paper-I 6 शिफ्ट (2024, 2023, 2022) + तीनों शाखाओं के Paper-II 2024 व 2023, कुल 411 फुल, सेक्शनल और अध्यायवार टेस्ट (83 मुफ़्त), हिंदी + English द्विभाषी। Paper-I 200 प्रश्न, 200 अंक, 120 मिनट, तर्कशक्ति 50 + सामान्य जागरूकता 50 + शाखा Technical 100, +1 / −0.25, केवल अर्हक; Paper-II 100 शाखा तकनीकी प्रश्न, 300 अंक, +3 / −1, यही मेरिट तय करता है। तीनों शाखाएँ लाइव; RRB JE से अलग।',
    keywords: 'SSC JE मॉक टेस्ट हिंदी, SSC JE Civil पिछले वर्ष पेपर, SSC JE Electrical पिछले वर्ष पेपर, SSC JE Mechanical पिछले वर्ष पेपर, SSC JE Paper 1 हिंदी, SSC JE Paper 2, Junior Engineer Civil Electrical Mechanical टेस्ट सीरीज़',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'hi/ssc-si-delhi-police-capf',
    path: '/hi/ssc-si-delhi-police-capf',
    lang: 'hi',
    title: 'SSC SI Delhi Police व CAPF मॉक टेस्ट: Paper-I 20 शिफ्ट + Paper-II हिंदी में | RailwayPrep PRO',
    description:
      'SSC Sub-Inspector (Delhi Police व CAPF) पिछले वर्ष के पेपर: Paper-I 20 शिफ्ट (2025: 9 दिसंबर की 2 असली शिफ्ट, 2024: 9, 2023: 9; 2025 Similar Paper अस्वीकार) + Paper-II English 2023 व 2024 चक्र पेपर, कुल 294 फुल, सेक्शनल और अध्यायवार टेस्ट (38 मुफ़्त), हिंदी + English द्विभाषी। पेपर आयोजित पैटर्न पर: Paper-I 200 प्रश्न, 200 अंक, 120 मिनट, तर्कशक्ति 50 + सामान्य जागरूकता 50 + मात्रात्मक योग्यता 50 + English 50 (केवल English), +1 / −0.25; Paper-II English 200 प्रश्न। 2026 पैटर्न बदला: Paper-I 100 प्रश्न 15+15+15+15 सेक्शनल टाइमर (शॉर्टलिस्टिंग), Paper-II 160 प्रश्न / 320 अंक मेरिट तय करता है। 2026 में 1,871 रिक्तियाँ; Paper-I 23–28 नवंबर 2026 को हुआ, परिणाम प्रतीक्षित।',
    keywords: 'SSC SI Delhi Police मॉक टेस्ट हिंदी, SSC CPO पिछले वर्ष पेपर, SSC CAPF SI टेस्ट सीरीज़, Delhi Police Sub Inspector पेपर हिंदी, SSC SI Paper 1 हिंदी, SSC CPO परीक्षा पैटर्न हिंदी',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'hi/ssc-jht',
    path: '/hi/ssc-jht',
    lang: 'hi',
    title: 'SSC JHT मॉक टेस्ट: Paper-I 8 पेपर + Descriptive अभ्यास टूल हिंदी में | RailwayPrep PRO',
    description:
      'SSC Combined Hindi Translators (JHT) Paper-I पिछले वर्ष के पेपर 2025, 2024, 2023, 2022, 2020, 2019, 2018 चक्र व 2017, कुल 106 फुल, सेक्शनल और अध्यायवार टेस्ट (44 मुफ़्त)। Paper-I 200 प्रश्न, 200 अंक, 60+60 सेक्शनल टाइमर, Part-I General Hindi 100 (केवल हिंदी) + Part-II General English 100 (केवल English), +1 / −0.25। मुफ़्त Paper-II descriptive अभ्यास टूल: दोनों ओर अनुवाद + हिंदी व English निबंध, मॉडल उत्तरों सहित 10 मौलिक सेट। अंतिम मेरिट Paper-I का 50% + Paper-II का 100%। 2026: 303 रिक्तियाँ, Paper-I परिणाम 17 दिसंबर 2026, 2,488 शॉर्टलिस्ट।',
    keywords: 'SSC JHT मॉक टेस्ट हिंदी, SSC Junior Hindi Translator पिछले वर्ष पेपर, SSC JHT Paper 1 हिंदी, SSC JHT Paper 2 descriptive, हिंदी अनुवादक टेस्ट सीरीज़',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'hi/ssc-delhi-police-head-constable',
    path: '/hi/ssc-delhi-police-head-constable',
    lang: 'hi',
    title: 'SSC Delhi Police Head Constable मॉक टेस्ट: Ministerial 23 + AWO/TPO 6 शिफ्ट हिंदी में | RailwayPrep PRO',
    description:
      'SSC Delhi Police Head Constable पिछले वर्ष के पेपर: Ministerial 23 शिफ्ट व AWO/TPO 6 शिफ्ट (2022 चक्र), कुल 303 फुल, सेक्शनल और अध्यायवार टेस्ट (70 मुफ़्त), हिंदी + English द्विभाषी। दोनों CBT 100 प्रश्न, 100 अंक, 90 मिनट, +1 / −0.25। Ministerial: GA 20 + Quant 20 + GI 25 + English 25 (केवल English) + Computer 10, फिर टाइपिंग। AWO/TPO: GA 20 + Science 25 + Maths 25 + Reasoning 20 + Computer 10, फिर डिक्टेशन/ट्रेड। मुफ़्त टाइपिंग + डिक्टेशन अभ्यास टूल सहित।',
    keywords: 'SSC Delhi Police Head Constable मॉक टेस्ट हिंदी, HC Ministerial पिछले वर्ष पेपर, AWO TPO पेपर हिंदी, HC टाइपिंग टेस्ट',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'hi/ssc-delhi-police-driver',
    path: '/hi/ssc-delhi-police-driver',
    lang: 'hi',
    title: 'SSC Delhi Police Driver मॉक टेस्ट: 3 शिफ्ट, Road Sense व Traffic 50 अंक हिंदी में | RailwayPrep PRO',
    description:
      'SSC Delhi Police Constable (Driver) पिछले वर्ष के पेपर: 21 अक्टूबर 2022 की 3 शिफ्ट, कुल 29 फुल, सेक्शनल और अध्यायवार टेस्ट (9 मुफ़्त), हिंदी + English द्विभाषी। CBT 100 प्रश्न, 100 अंक, 90 मिनट, +1 / −0.25: GA 20 + GI 20 + Numerical 10 + Road Sense, Vehicle Maintenance, Traffic Rules/Signals व Pollution 50। इसके बाद ड्राइविंग/ट्रेड टेस्ट।',
    keywords: 'SSC Delhi Police Driver मॉक टेस्ट हिंदी, Delhi Police Driver पिछले वर्ष पेपर, ट्रैफिक साइन प्रश्न हिंदी',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'hi/rrb-alp',
    path: '/hi/rrb-alp',
    lang: 'hi',
    title: 'RRB ALP CBT-1 और CBT-2: परीक्षा पैटर्न, सिलेबस और मॉक टेस्ट हिंदी में | RailwayPrep PRO',
    description:
      'RRB ALP (Assistant Loco Pilot) CBT-1 पैटर्न (75 प्रश्न, 60 मिनट), CBT-2 Part A और Part B ट्रेड पैटर्न, सिलेबस सारांश, CBAT जानकारी, हिंदी + English मॉक टेस्ट और पिछले वर्षों के प्रश्न।',
    keywords: 'RRB ALP सिलेबस हिंदी, ALP CBT 1 पैटर्न हिंदी, ALP मॉक टेस्ट हिंदी, ALP CBT 2 Part B ट्रेड',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'hi/rrb-group-d',
    path: '/hi/rrb-group-d',
    lang: 'hi',
    title: 'RRB Group D (Level-1): CBT पैटर्न, सिलेबस और मॉक टेस्ट हिंदी में | RailwayPrep PRO',
    description:
      'RRB Group D Level-1 CBT पैटर्न (100 प्रश्न, 90 मिनट: रीज़निंग 30, गणित 25, सामान्य विज्ञान 25, सामान्य जागरूकता 20), सिलेबस सारांश, PET चरण, हिंदी + English मॉक टेस्ट और पिछले वर्षों के प्रश्न।',
    keywords: 'RRB Group D सिलेबस हिंदी, Group D CBT पैटर्न हिंदी, Group D मॉक टेस्ट हिंदी, Group D PET',
    changefreq: 'weekly', priority: '0.92', ogType: 'website',
  },
  {
    routeKey: 'hi/rrb-rpf',
    path: '/hi/rrb-rpf',
    lang: 'hi',
    title: 'RPF SI और Constable: CBT पैटर्न, सिलेबस और अभ्यास हिंदी में | RailwayPrep PRO',
    description:
      'RPF Sub-Inspector और Constable CBT पैटर्न (120 प्रश्न, 90 मिनट: सामान्य जागरूकता 50, अंकगणित 35, रीज़निंग 35), सिलेबस सारांश, PMT/PET चरण, हिंदी + English प्रैक्टिस सेट और पिछले वर्षों के प्रश्न।',
    keywords: 'RPF SI सिलेबस हिंदी, RPF Constable CBT पैटर्न हिंदी, RPF प्रैक्टिस सेट, RPF पिछले वर्ष प्रश्न',
    changefreq: 'weekly', priority: '0.9', ogType: 'website',
  },
  {
    routeKey: 'hi/rrb-technician',
    path: '/hi/rrb-technician',
    lang: 'hi',
    title: 'RRB Technician Grade I और III: CBT पैटर्न, सिलेबस और मॉक टेस्ट हिंदी में | RailwayPrep PRO',
    description:
      'RRB Technician Grade-III और Grade-I Signal CBT पैटर्न (100 प्रश्न, 90 मिनट), सिलेबस सारांश, हिंदी + English मॉक टेस्ट और पिछले वर्षों के प्रश्न।',
    keywords: 'RRB Technician सिलेबस हिंदी, Technician Grade 3 CBT पैटर्न हिंदी, Technician मॉक टेस्ट हिंदी, Grade I Signal सिलेबस',
    changefreq: 'weekly', priority: '0.9', ogType: 'website',
  },
  {
    routeKey: 'hi/rrb-je',
    path: '/hi/rrb-je',
    lang: 'hi',
    title: 'RRB JE: CBT-1 और CBT-2 पैटर्न, सिलेबस और अभ्यास हिंदी में | RailwayPrep PRO',
    description:
      'RRB Junior Engineer CBT-1 पैटर्न (100 प्रश्न, 90 मिनट) और CBT-2 पैटर्न (150 प्रश्न, 120 मिनट), सिलेबस सारांश, हिंदी + English प्रैक्टिस सेट और पिछले वर्षों के प्रश्न।',
    keywords: 'RRB JE सिलेबस हिंदी, JE CBT 1 पैटर्न हिंदी, JE CBT 2 सिलेबस, Junior Engineer पिछले वर्ष प्रश्न',
    changefreq: 'weekly', priority: '0.9', ogType: 'website',
  },
  {
    routeKey: 'hi/daily-quiz',
    path: '/hi/daily-quiz',
    lang: 'hi',
    title: 'रोज़ का रेलवे डेली क्विज़ — 10 प्रश्न हिंदी + English, मुफ़्त | RailwayPrep PRO',
    description:
      'आज का मुफ़्त रेलवे डेली क्विज़ दें: विज्ञान, गणित, रीज़निंग और GK के 10 द्विभाषी (हिंदी + English) प्रश्न 10 मिनट में, हल और स्टडी स्ट्रीक के साथ।',
    keywords: 'रेलवे डेली क्विज़ हिंदी, RRB डेली क्विज़, रोज़ का क्विज़ रेलवे परीक्षा',
    changefreq: 'daily', priority: '0.8', ogType: 'website',
  },
  {
    routeKey: 'hi/current-affairs',
    path: '/hi/current-affairs',
    lang: 'hi',
    title: 'रेलवे करंट अफेयर्स और GK कैप्सूल हिंदी में — वंदे भारत, कवच, ISRO | RailwayPrep PRO',
    description:
      'RRB NTPC, ALP और Group D के लिए हिंदी में रेलवे करंट अफेयर्स व हाई-यील्ड GK कैप्सूल: कवच ATP, फ्रेट कॉरिडोर, ISRO मिशन, संवैधानिक अनुच्छेद, साथ में 5 MCQ अभ्यास।',
    keywords: 'रेलवे करंट अफेयर्स हिंदी, RRB GK कैप्सूल हिंदी, NTPC करंट अफेयर्स, कवच वंदे भारत GK',
    changefreq: 'daily', priority: '0.88', ogType: 'article',
  },
  {
    routeKey: 'tools',
    path: '/tools',
    title: 'RRB & SSC Score Calculator, Answer Key Checker & ALP CBAT Psycho Tools | RailwayPrep PRO',
    description:
      'Calculate negative-marked raw CBT score and check answer keys board-wise: RRB Digialm sheets with zone cutoffs, SSC GD/MTS/CGL/CHSL/Delhi Police response sheets with state/category cutoffs, plus UP Police, CTET, Banking, UPSC and State checkers — and practice Stage-3 ALP CBAT psychometric batteries.',
    keywords: 'RRB ALP score calculator, RRB answer key marks checker, Railway normalized cutoff predictor, ALP CBAT psycho test practice, SSC GD answer key checker, SSC MTS score calculator, SSC CGL CHSL answer key checker',
    changefreq: 'weekly',
    priority: '0.85',
    ogType: 'website',
  },
  ...TOOL_SUBROUTES,
  {
    routeKey: 'books',
    path: '/books',
    title: 'Recommended RRB ALP, Group D & NTPC Preparation Books | RailwayPrep PRO',
    description:
      'Curated bestseller chapterwise Railway Mathematics, NCERT Science, Reasoning & previous year practice sets for RRB aspirants.',
    keywords: 'Best books for RRB ALP, Railway science book Hindi English',
    changefreq: 'monthly',
    priority: '0.7',
    ogType: 'website',
  },
  {
    routeKey: 'free-pdfs',
    path: '/free-pdfs',
    title: 'Free Railway Formula PDFs, NCERT Revision Sheets & Zone Cram Packs | RailwayPrep PRO',
    description:
      'Print or download 100% free A4 formula sheets for Railway Physics, Chemistry, Maths shortcuts, 18 Railway Zones HQ, Biology Vitamins, and 26 NCERT science chapter notes.',
    keywords: 'Railway science notes PDF free download Hindi, RRB maths formula PDF, NCERT Class 9 10 railway notes PDF',
    changefreq: 'weekly',
    priority: '0.92',
    ogType: 'website',
  },
  {
    routeKey: 'current-affairs',
    path: '/current-affairs',
    title: 'Daily Railway GK, Vande Bharat, Kavach & National Current Affairs Digest | RailwayPrep PRO',
    description:
      'Read high-yield Railway Exam Current Affairs capsules (Kavach ATP, Freight Corridors, ISRO missions, Constitutional Articles) paired with instant bilingual MCQs.',
    keywords: 'Railway current affairs Hindi English, RRB NTPC GK capsule 2026, Kavach EDFC WDFC ISRO MCQ',
    changefreq: 'daily',
    priority: '0.9',
    ogType: 'article',
  },
  {
    routeKey: 'pricing',
    path: '/pricing',
    title: 'RailwayPrep Pass Pro Pricing — Pay ₹49 for 18 Months',
    description:
      'Pass Pro: Pay ₹49 / 18 Months (base ₹99) with ₹40 wallet + ₹10 gift applied. Unlock 8,300+ RRB + SSC GD, MTS, CGL, CHSL, Delhi Police Constable & Selection Post CBT mocks, 21,483+ PYQs, 26 NCERT labs & PDFs.',
    keywords: 'RailwayPrep Pass Pro price, affordable RRB test series 99 offer, railway prep 18 months pass',
    changefreq: 'weekly',
    priority: '0.9',
    ogType: 'website',
  },
  {
    routeKey: 'about-us',
    path: '/about-us',
    title: 'About Us | RailwayPrep PRO Independent Exam Practice Portal',
    description:
      'Learn about RailwayPrep PRO, our independent bilingual CBT simulation technology, NCERT science labs, and commitment to affordable Railway exam preparation.',
    keywords: 'About RailwayPrep PRO, RailwayPrep educational portal',
    changefreq: 'monthly',
    priority: '0.6',
    ogType: 'website',
  },
  {
    routeKey: 'contact-us',
    path: '/contact-us',
    title: 'Contact Us & Grievance Redressal | RailwayPrep PRO',
    description:
      'Reach RailwayPrep PRO Student Support & Grievance Cell at support@railwayprep.com for Pass Pro activation help, refund queries, or content feedback.',
    keywords: 'RailwayPrep contact email, RailwayPrep grievance redressal',
    changefreq: 'monthly',
    priority: '0.6',
    ogType: 'website',
  },
  {
    routeKey: 'privacy-policy',
    path: '/privacy-policy',
    title: 'Privacy Policy | RailwayPrep PRO',
    description:
      'Privacy Policy detailing how RailwayPrep PRO protects student data, Supabase account syncing, browser cookies, and secure payment processing.',
    keywords: 'RailwayPrep privacy policy',
    changefreq: 'monthly',
    priority: '0.5',
    ogType: 'article',
  },
  {
    routeKey: 'terms-and-conditions',
    path: '/terms-and-conditions',
    title: 'Terms & Conditions | RailwayPrep PRO',
    description:
      'Terms of service governing mock test usage, INR Pass Pro subscriptions, educational fair use, and intellectual property on RailwayPrep PRO.',
    keywords: 'RailwayPrep terms and conditions',
    changefreq: 'monthly',
    priority: '0.5',
    ogType: 'article',
  },
  {
    routeKey: 'refund-policy',
    path: '/refund-policy',
    title: 'Refund & Cancellation Policy | RailwayPrep PRO',
    description:
      'Transparent digital subscription cancellation rules, 100% failed/duplicate transaction refund eligibility, and 5-7 business day refund timelines.',
    keywords: 'RailwayPrep refund cancellation policy',
    changefreq: 'monthly',
    priority: '0.5',
    ogType: 'article',
  },
  {
    routeKey: 'dmca-policy',
    path: '/dmca-policy',
    title: 'DMCA & Copyright Policy | RailwayPrep PRO',
    description:
      'Copyright and DMCA takedown policy for RailwayPrep PRO: how to report infringing content, what a takedown notice must contain, counter-notice process and repeat-infringer policy. Contact support@railwayprep.com.',
    keywords: 'RailwayPrep DMCA policy, copyright takedown, content removal request',
    changefreq: 'monthly',
    priority: '0.5',
    ogType: 'article',
  },
  {
    routeKey: 'shipping-policy',
    path: '/shipping-policy',
    title: 'Shipping & Digital Delivery Policy | RailwayPrep PRO',
    description:
      'Digital access delivery policy for RailwayPrep PRO: 100% online mock tests & printable PDFs, activated on your account after payment verification, with zero physical courier fees.',
    keywords: 'RailwayPrep shipping digital delivery policy',
    changefreq: 'monthly',
    priority: '0.5',
    ogType: 'article',
  },
  {
    routeKey: 'disclaimer',
    path: '/disclaimer',
    title: 'Government & Trademark Disclaimer | RailwayPrep PRO',
    description:
      'Important non-affiliation notice confirming RailwayPrep PRO is an independent private educational portal unrelated to Indian Railways, RRBs, or TCS iON.',
    keywords: 'RailwayPrep disclaimer non affiliation',
    changefreq: 'monthly',
    priority: '0.5',
    ogType: 'article',
  },
  {
    routeKey: 'guides',
    path: '/guides',
    title: 'Railway Exam Guides, Syllabi & Formula Handbooks | RailwayPrep PRO',
    description:
      'Complete bilingual RRB exam blueprints, CEN 01/2026 ALP Medical & CBAT guide, Physics/Chemistry/Maths formulas, NCERT 26-chapter science roadmap & zone cutoffs.',
    keywords: 'Railway exam study guides, RRB ALP medical CBAT guide, Railway science maths formulas, RRB cutoff zone guide',
    changefreq: 'weekly',
    priority: '0.9',
    ogType: 'website',
  },
  {
    routeKey: 'guides/rrb-alp-syllabus-medical-cbat',
    path: '/guides/rrb-alp-syllabus-medical-cbat',
    title: 'RRB ALP 2026 Syllabus, 14,627 Vacancies, A-1 Medical & CBAT Psycho Guide | RailwayPrep PRO',
    description:
      'Complete official breakdown of RRB ALP CEN 01/2026: 14,627 vacancies (revised by corrigendum dated 10 November 2026), CBT-1 & CBT-2 Part A/B pattern, 35% trade passing rule, A-1 eye medical standards, and 5 CBAT psycho batteries.',
    keywords: 'RRB ALP 2026 syllabus, CEN 01/2026 vacancies, ALP A1 medical standard Annexure VIII, ALP CBAT 5 batteries',
    changefreq: 'weekly',
    priority: '0.85',
    ogType: 'article',
  },
  {
    routeKey: 'guides/rrb-ntpc-ug-graduate-exam-guide',
    path: '/guides/rrb-ntpc-ug-graduate-exam-guide',
    title: 'RRB NTPC UG, Graduate Level & Station Master 2026 Exam Guide | RailwayPrep PRO',
    description:
      'Detailed syllabus, CBT-1 & CBT-2 question distribution, medical standards, and post-wise vacancies for RRB NTPC UG CEN 07/2026, NTPC Graduate CEN 06/2026 & Station Master CEN 08/2026.',
    keywords: 'RRB NTPC UG 2026 syllabus, NTPC Graduate CEN 06/2026, Station Master CEN 08/2026 pattern',
    changefreq: 'weekly',
    priority: '0.85',
    ogType: 'article',
  },
  {
    routeKey: 'guides/rrb-group-d-level1-rpf-guide',
    path: '/guides/rrb-group-d-level1-rpf-guide',
    title: 'RRB Group D Level-1 (22,195 Posts) & RPF SI/Constable Syllabus Guide | RailwayPrep PRO',
    description:
      'Complete CBT pattern, negative marking rules, Science 25 / Maths 25 / Reasoning 30 / GA 20 weightage, medical standards & syllabus for RRB Group D CEN 09/2025 & RPF recruitment.',
    keywords: 'RRB Group D 22195 vacancy syllabus, CEN 09/2025 exam pattern, RPF SI constable syllabus',
    changefreq: 'weekly',
    priority: '0.85',
    ogType: 'article',
  },
  {
    routeKey: 'guides/rrb-technician-je-exam-guide',
    path: '/guides/rrb-technician-je-exam-guide',
    title: 'RRB Technician Grade I/III (6,557 Posts) & RRB JE Complete Guide | RailwayPrep PRO',
    description:
      'Updated exam pattern, CBT marks distribution, Basic Science/Engineering & technical trade syllabus for RRB Technician CEN 02/2026 and Junior Engineer CEN 04/2026.',
    keywords: 'RRB Technician Grade 3 syllabus, CEN 02/2026 6557 posts, RRB JE CEN 04/2026 pattern',
    changefreq: 'weekly',
    priority: '0.85',
    ogType: 'article',
  },
  {
    routeKey: 'guides/physics-chemistry-railway-formulas',
    path: '/guides/physics-chemistry-railway-formulas',
    title: 'Railway Physics & Chemistry Formula Sheet (Hindi + English)',
    description:
      'Complete last-minute revision formulas for Railway Physics (Motion, Work-Energy, Electricity, Mirror/Lens Optics) and Chemistry (Common Salts, pH Scale & Reactivity Series).',
    keywords: 'Railway Physics formulas Hindi English, Ohm law resistivity numericals RRB, Chemistry pH values washing soda POP',
    changefreq: 'weekly',
    priority: '0.85',
    ogType: 'article',
  },
  {
    routeKey: 'guides/maths-reasoning-railway-formulas',
    path: '/guides/maths-reasoning-railway-formulas',
    title: 'Railway Maths & Reasoning Rapid Formula Sheet (Trains, CI-SI, Trig & Clock) | RailwayPrep PRO',
    description:
      'High-speed Railway CBT shortcuts for Trains & Relative Speed, 2-Yr/3-Yr CI-SI Difference, Trigonometry Value Table, 2D/3D Mensuration, Clock Angle & Dice Rules.',
    keywords: 'Railway maths formulas online, CI SI difference formula RRB, Trigonometry table tricks, Clock mirror reasoning',
    changefreq: 'weekly',
    priority: '0.85',
    ogType: 'article',
  },
  {
    routeKey: 'guides/maths-mastery-ch1-ch4-shortcuts',
    path: '/guides/maths-mastery-ch1-ch4-shortcuts',
    title: 'Railway Maths Mastery (Chapters 1–4): Number System, Percentage, Profit-Loss & SI/CI | RailwayPrep PRO',
    description:
      '60-second revision rules and RRB CBT trap alerts covering Co-Prime Divisibility (72/88/99), C9 Check, Fraction Bridge, AB Rule, Profit-Loss Multipliers & Compound Interest Shortcuts.',
    keywords: 'Number system divisibility 72 88 C9 trick, Percentage AB rule fraction bridge, Profit loss RRB shortcuts',
    changefreq: 'weekly',
    priority: '0.85',
    ogType: 'article',
  },
  {
    routeKey: 'guides/ncert-class-9-10-science-blueprint',
    path: '/guides/ncert-class-9-10-science-blueprint',
    title: 'NCERT Class 9 & 10 Complete 26-Chapter Railway Science Blueprint | RailwayPrep PRO',
    description:
      'Full chapter-by-chapter study roadmap across all 26 Class 9 & Class 10 NCERT Physics, Chemistry, and Biology chapters mapped to verified RRB ALP, Group D & Technician PYQ hotspots.',
    keywords: 'NCERT class 9 10 science railway syllabus, 26 science chapters RRB Group D, NCERT bilingual notes',
    changefreq: 'weekly',
    priority: '0.85',
    ogType: 'article',
  },
  {
    routeKey: 'guides/21-rrb-zones-expected-cutoff-guide',
    path: '/guides/21-rrb-zones-expected-cutoff-guide',
    title: 'RRB Zone-Wise Expected Cutoff Benchmarks & Shift Normalization Guide | RailwayPrep PRO',
    description:
      'Compare competition tiers across major RRBs (Prayagraj, Chandigarh, Patna, Ajmer, Kolkata, Secunderabad, Mumbai, Bilaspur, Guwahati), shift normalization impact & Part-B 35% qualifying rules.',
    keywords: 'RRB zone wise expected cutoff 2026, Prayagraj Chandigarh Patna safe score, Railway shift normalization',
    changefreq: 'weekly',
    priority: '0.85',
    ogType: 'article',
  },
  {
    routeKey: 'guides/static-gk-railway-100-facts',
    path: '/guides/static-gk-railway-100-facts',
    title: '100+ Most Repeated Railway Static GK Facts (18 Zones, Polity & Dances) | RailwayPrep PRO',
    description:
      'High-yield RRB NTPC, Group D & RPF Static GK revision guide covering all 18 Indian Railway Zone Headquarters, key Constitutional Articles, Classical Dances & UNESCO Sites.',
    keywords: 'Railway static GK 100 facts, 18 railway zone HQ list, RRB NTPC static GK repeated questions',
    changefreq: 'weekly',
    priority: '0.88',
    ogType: 'article',
  },
  {
    routeKey: 'guides/biology-human-body-vitamins-railway-guide',
    path: '/guides/biology-human-body-vitamins-railway-guide',
    title: 'Railway Biology Master Guide: Vitamins, Blood Groups & Disease Hotspots | RailwayPrep PRO',
    description:
      'Targeted RRB Group D, ALP & NTPC Biology revision covering Vitamin chemical names & deficiency diseases, Blood groups, Cell Organelles & causative agents.',
    keywords: 'Railway biology vitamins scientific names, RRB Group D science biology important questions, Human blood organelles NCERT',
    changefreq: 'weekly',
    priority: '0.88',
    ogType: 'article',
  },
  {
    routeKey: 'guides/reasoning-tricks-syllogism-coding-series-guide',
    path: '/guides/reasoning-tricks-syllogism-coding-series-guide',
    title: 'RRB Reasoning 25/25 Tricks: Syllogism, Series, Clock, Dice & Coding Guide | RailwayPrep PRO',
    description:
      'Master high-scoring Railway CBT Reasoning shortcuts: Syllogism either-or traps, EJOTY coding, Clock mirror/water angle formula, Dice & Number Series patterns.',
    keywords: 'RRB reasoning tricks Hindi English, Syllogism either or rule railway, Clock angle formula 30H 11M/2',
    changefreq: 'weekly',
    priority: '0.88',
    ogType: 'article',
  },
  ...PYQ_TOPIC_SEO_ROUTES,
  ...NOTES_CATEGORY_SEO_ROUTES,
  ...STUDY_PLAN_SEO_ROUTES,
  ...EXPANSION_SEO_ROUTES,
  ...EXAM_INFO_SEO_ROUTES,
  ...OFFICIAL_UPDATES_SEO_ROUTES,
  ...SSC_UPDATES_SEO_ROUTES,
  ...PYQ_PAPER_SEO_ROUTES,
  ...FREE_PAGE_SEO_ROUTES,
  {
    // Help & Support hub: generated as a static app shell (like leaderboard)
    // so Cloudflare serves /support directly instead of clean-URL
    // redirecting a _redirects rewrite to the home page. Included in the
    // sitemap (deep-audit 2026-12-17) so students searching for help,
    // payment or Pass Pro support can find it.
    routeKey: 'support',
    path: '/support',
    title: 'Help & Support | RailwayPrep PRO',
    description:
      'Get help with payment, Pass Pro, tests, account and notes on RailwayPrep. Raise a support ticket and track its status.',
    keywords: 'RailwayPrep support, help, payment issue, Pass Pro help',
    changefreq: 'monthly',
    priority: '0.6',
    ogType: 'website',
  },
  ...NTPC_POST_SEO_ROUTES,
  ...INFO_PAGE_SEO_ROUTES,
];

export const VALID_ROUTE_KEYS = SEO_ROUTES.map((r) => r.routeKey);

// App-only routes: real SPA screens that are deliberately NOT in SEO_ROUTES,
// so the static generator emits no page for them and they stay out of the
// sitemap. They resolve in the SPA and are noindex. Direct loads reach the
// SPA via public/404.html, which forwards these to '/#<route>'.
// (Leaderboard used to live here; it now has a generated static shell in
// SEO_ROUTES above because the _redirects rewrite to /index.html made
// Cloudflare clean-URL redirect /leaderboard to the home page.)
export const APP_ONLY_ROUTES = {
  admin: { routeKey: 'admin', path: '/admin', title: 'Admin Panel | RailwayPrep PRO', description: 'RailwayPrep admin panel and CMS.', keywords: '', noindex: true },
  dashboard: { routeKey: 'dashboard', path: '/dashboard', title: 'My Dashboard | RailwayPrep PRO', description: 'Your RailwayPrep dashboard, tests, wallet and settings.', keywords: '', noindex: true },
};

// Canonical exam landing routes. Legacy / guessed URLs for these exams used to
// 404 (no static page was generated and the SPA resolver fell back to home);
// they now alias to the canonical landing. Keep in sync with public/_redirects,
// which issues the matching 301s on the static host.
export const EXAM_LANDING_ROUTE_KEYS = [
  'rrb-ntpc', 'rrb-alp', 'rrb-group-d', 'rrb-rpf', 'rrb-technician', 'rrb-je', 'rrb-paramedical', 'rrb-station-master', 'rrb-ministerial', 'rrb-section-controller', 'ssc-gd', 'ssc-mts', 'ssc-cgl-tier-1', 'ssc-cgl-tier-2', 'ssc-chsl', 'ssc-delhi-police-constable', 'ssc-selection-post', 'ssc-stenographer', 'ssc-je', 'ssc-si-delhi-police-capf', 'ssc-jht', 'ssc-delhi-police-head-constable', 'ssc-delhi-police-driver',
  'hi/rrb-ntpc', 'hi/rrb-alp', 'hi/rrb-group-d', 'hi/rrb-rpf', 'hi/rrb-technician', 'hi/rrb-je', 'hi/ssc-gd', 'hi/ssc-mts', 'hi/ssc-cgl-tier-1', 'hi/ssc-cgl-tier-2', 'hi/ssc-chsl', 'hi/ssc-delhi-police-constable', 'hi/ssc-selection-post', 'hi/ssc-stenographer', 'hi/ssc-je', 'hi/ssc-si-delhi-police-capf', 'hi/ssc-jht', 'hi/ssc-delhi-police-head-constable', 'hi/ssc-delhi-police-driver',
];

// English <-> Hindi counterpart pairs for hreflang. x-default points at English.
export const HREFLANG_PAIRS = {
  home: { en: '/', hi: '/hi' },
  hi: { en: '/', hi: '/hi' },
  'rrb-ntpc': { en: '/rrb-ntpc', hi: '/hi/rrb-ntpc' },
  'hi/rrb-ntpc': { en: '/rrb-ntpc', hi: '/hi/rrb-ntpc' },
  'rrb-alp': { en: '/rrb-alp', hi: '/hi/rrb-alp' },
  'hi/rrb-alp': { en: '/rrb-alp', hi: '/hi/rrb-alp' },
  'rrb-group-d': { en: '/rrb-group-d', hi: '/hi/rrb-group-d' },
  'hi/rrb-group-d': { en: '/rrb-group-d', hi: '/hi/rrb-group-d' },
  'rrb-rpf': { en: '/rrb-rpf', hi: '/hi/rrb-rpf' },
  'hi/rrb-rpf': { en: '/rrb-rpf', hi: '/hi/rrb-rpf' },
  'rrb-technician': { en: '/rrb-technician', hi: '/hi/rrb-technician' },
  'hi/rrb-technician': { en: '/rrb-technician', hi: '/hi/rrb-technician' },
  'rrb-je': { en: '/rrb-je', hi: '/hi/rrb-je' },
  'hi/rrb-je': { en: '/rrb-je', hi: '/hi/rrb-je' },
  'ssc-gd': { en: '/ssc-gd', hi: '/hi/ssc-gd' },
  'hi/ssc-gd': { en: '/ssc-gd', hi: '/hi/ssc-gd' },
  'ssc-mts': { en: '/ssc-mts', hi: '/hi/ssc-mts' },
  'hi/ssc-mts': { en: '/ssc-mts', hi: '/hi/ssc-mts' },
  'ssc-cgl-tier-1': { en: '/ssc-cgl-tier-1', hi: '/hi/ssc-cgl-tier-1' },
  'hi/ssc-cgl-tier-1': { en: '/ssc-cgl-tier-1', hi: '/hi/ssc-cgl-tier-1' },
  'ssc-cgl-tier-2': { en: '/ssc-cgl-tier-2', hi: '/hi/ssc-cgl-tier-2' },
  'hi/ssc-cgl-tier-2': { en: '/ssc-cgl-tier-2', hi: '/hi/ssc-cgl-tier-2' },
  'ssc-chsl': { en: '/ssc-chsl', hi: '/hi/ssc-chsl' },
  'hi/ssc-chsl': { en: '/ssc-chsl', hi: '/hi/ssc-chsl' },
  'ssc-delhi-police-constable': { en: '/ssc-delhi-police-constable', hi: '/hi/ssc-delhi-police-constable' },
  'hi/ssc-delhi-police-constable': { en: '/ssc-delhi-police-constable', hi: '/hi/ssc-delhi-police-constable' },
  'ssc-selection-post': { en: '/ssc-selection-post', hi: '/hi/ssc-selection-post' },
  'hi/ssc-selection-post': { en: '/ssc-selection-post', hi: '/hi/ssc-selection-post' },
  'ssc-stenographer': { en: '/ssc-stenographer', hi: '/hi/ssc-stenographer' },
  'hi/ssc-stenographer': { en: '/ssc-stenographer', hi: '/hi/ssc-stenographer' },
  'ssc-je': { en: '/ssc-je', hi: '/hi/ssc-je' },
  'hi/ssc-je': { en: '/ssc-je', hi: '/hi/ssc-je' },
  'ssc-si-delhi-police-capf': { en: '/ssc-si-delhi-police-capf', hi: '/hi/ssc-si-delhi-police-capf' },
  'hi/ssc-si-delhi-police-capf': { en: '/ssc-si-delhi-police-capf', hi: '/hi/ssc-si-delhi-police-capf' },
  'ssc-jht': { en: '/ssc-jht', hi: '/hi/ssc-jht' },
  'hi/ssc-jht': { en: '/ssc-jht', hi: '/hi/ssc-jht' },
  'ssc-delhi-police-head-constable': { en: '/ssc-delhi-police-head-constable', hi: '/hi/ssc-delhi-police-head-constable' },
  'hi/ssc-delhi-police-head-constable': { en: '/ssc-delhi-police-head-constable', hi: '/hi/ssc-delhi-police-head-constable' },
  'ssc-delhi-police-driver': { en: '/ssc-delhi-police-driver', hi: '/hi/ssc-delhi-police-driver' },
  'hi/ssc-delhi-police-driver': { en: '/ssc-delhi-police-driver', hi: '/hi/ssc-delhi-police-driver' },
  'daily-quiz': { en: '/daily-quiz', hi: '/hi/daily-quiz' },
  'hi/daily-quiz': { en: '/daily-quiz', hi: '/hi/daily-quiz' },
  'current-affairs': { en: '/current-affairs', hi: '/hi/current-affairs' },
  'hi/current-affairs': { en: '/current-affairs', hi: '/hi/current-affairs' },
  'study-plan/rrb-ntpc': { en: '/study-plan/rrb-ntpc', hi: '/hi/study-plan/rrb-ntpc' },
  'hi/study-plan/rrb-ntpc': { en: '/study-plan/rrb-ntpc', hi: '/hi/study-plan/rrb-ntpc' },
  'study-plan/rrb-alp': { en: '/study-plan/rrb-alp', hi: '/hi/study-plan/rrb-alp' },
  'hi/study-plan/rrb-alp': { en: '/study-plan/rrb-alp', hi: '/hi/study-plan/rrb-alp' },
};

export function getHreflangAlternates(routeKey = '') {
  const key = String(routeKey || '').toLowerCase();
  const baseKey = key.replace(/^hi\//, '');
  const pair = HREFLANG_PAIRS[key]
    || (baseKey === 'railway-updates' || baseKey === 'ssc-updates' || HINDI_UPDATE_ROUTES.has(baseKey)
      || SSC_UPDATES.some((u) => u.detail && u.route === baseKey)
      ? { en: `/${baseKey}`, hi: `/hi/${baseKey}` }
      : null);
  if (!pair) return [];
  return [
    { hreflang: 'en', href: `${SITE_ORIGIN}${pair.en === '/' ? '/' : pair.en}` },
    { hreflang: 'hi', href: `${SITE_ORIGIN}${pair.hi}` },
    { hreflang: 'x-default', href: `${SITE_ORIGIN}${pair.en === '/' ? '/' : pair.en}` },
  ];
}

export function isHindiRoute(routeKey = '') {
  const k = String(routeKey || '').toLowerCase();
  return k === 'hi' || k.startsWith('hi/');
}


// --- Internal linking (SEO Batch 2, 22 Dec 2026) ---
// Single source of truth for contextual internal links, shared by the SPA
// (RelatedLinksSection) and the static generator so crawlers/AI assistants
// and students see the same link graph. Railway and SSC links are always in
// separate labelled groups; a page never links into the other board's
// section (homepage/nav-level general links aside).
const ROUTE_BY_KEY = new Map(SEO_ROUTES.map((r) => [r.routeKey, r]));

const LINK_LABELS = {
  home: ['Home', 'होम'],
  hi: ['हिंदी होम', 'हिंदी होम'],
  'mock-tests': ['Free Mock Tests', 'मुफ़्त मॉक टेस्ट'],
  'pyq-explorer': ['Railway PYQ Bank', 'रेलवे PYQ बैंक'],
  notes: ['NCERT Science Notes', 'NCERT विज्ञान नोट्स'],
  guides: ['Study Guides', 'स्टडी गाइड'],
  syllabus: ['Railway Syllabus', 'रेलवे सिलेबस'],
  'daily-quiz': ['Daily Quiz', 'डेली क्विज़'],
  'hi/daily-quiz': ['डेली क्विज़', 'डेली क्विज़'],
  'current-affairs': ['Current Affairs', 'करंट अफेयर्स'],
  'hi/current-affairs': ['करंट अफेयर्स', 'करंट अफेयर्स'],
  'railway-updates': ['Latest Railway Updates', 'नवीनतम रेलवे अपडेट'],
  'hi/railway-updates': ['नवीनतम रेलवे अपडेट', 'नवीनतम रेलवे अपडेट'],
  'ssc-updates': ['Latest SSC Updates', 'नवीनतम SSC अपडेट'],
  'hi/ssc-updates': ['नवीनतम SSC अपडेट', 'नवीनतम SSC अपडेट'],
  tools: ['All Free Tools', 'सभी मुफ़्त टूल'],
  'tools/free-railway-tools': ['Free Railway Tools', 'मुफ़्त रेलवे टूल'],
  'hi/tools/free-railway-tools': ['मुफ़्त रेलवे टूल', 'मुफ़्त रेलवे टूल'],
  'cutoff-predictor': ['Cutoff Predictor', 'कटऑफ प्रेडिक्टर'],
  'ai-personal-mock': ['AI Personal Mock', 'AI पर्सनल मॉक'],
  'group-test': ['Friends Group Test', 'फ्रेंड्स ग्रुप टेस्ट'],
  'live-tests': ['Daily Live Test', 'डेली लाइव टेस्ट'],
  'shift-wise-marks-analysis': ['Shift-Wise Marks Analysis', 'शिफ्ट-वार अंक विश्लेषण'],
  'toughest-questions': ['Toughest Questions', 'सबसे कठिन प्रश्न'],
  'shift-questions': ['Shift Questions', 'शिफ्ट प्रश्न'],
  contribute: ['Contribute & Earn Points', 'योगदान करें, पॉइंट पाएँ'],
  'hi/contribute': ['योगदान करें, पॉइंट पाएँ', 'योगदान करें, पॉइंट पाएँ'],
  'open-question-bank': ['Open Question Bank', 'खुला प्रश्न बैंक'],
  'hi/open-question-bank': ['खुला प्रश्न बैंक', 'खुला प्रश्न बैंक'],
  'dmca-policy': ['DMCA & Copyright', 'DMCA व कॉपीराइट'],
  'about-us': ['About Us', 'हमारे बारे में'],
  support: ['Help & Support', 'सहायता व सपोर्ट'],
  'contact-us': ['Contact Us', 'संपर्क करें'],
  pricing: ['Pass Pro Pricing', 'Pass Pro मूल्य'],
  rrb: ['All 21 RRB Zones', 'सभी 21 RRB ज़ोन'],
  'rrb-ntpc-cutoff': ['NTPC Expected Cutoff', 'NTPC अपेक्षित कटऑफ'],
  'rrb-alp-cutoff': ['ALP Expected Cutoff', 'ALP अपेक्षित कटऑफ'],
  'rrb-group-d-cutoff': ['Group D Expected Cutoff', 'Group D अपेक्षित कटऑफ'],
  'rrb-technician-cutoff': ['Technician Expected Cutoff', 'Technician अपेक्षित कटऑफ'],
  'rrb-je-cutoff': ['JE Expected Cutoff', 'JE अपेक्षित कटऑफ'],
  'rrb-rpf-cutoff': ['RPF Expected Cutoff', 'RPF अपेक्षित कटऑफ'],
  'study-plan/rrb-ntpc': ['NTPC Study Plan', 'NTPC स्टडी प्लान'],
  'hi/study-plan/rrb-ntpc': ['NTPC स्टडी प्लान', 'NTPC स्टडी प्लान'],
  'study-plan/rrb-alp': ['ALP Study Plan', 'ALP स्टडी प्लान'],
  'hi/study-plan/rrb-alp': ['ALP स्टडी प्लान', 'ALP स्टडी प्लान'],
};

const INFO_KIND_LABELS = {
  syllabus: 'Syllabus & Pattern', salary: 'Salary', cutoff: 'Cutoff',
  hub: '', archive: 'Archive',
};

function linkLabelFor(routeKey, hi) {
  const info = getInfoPage(routeKey);
  if (info) return info.kind === 'hub' ? info.examName : `${info.examName} ${INFO_KIND_LABELS[info.kind] || ''}`.trim();
  const curated = LINK_LABELS[routeKey];
  if (curated) return hi ? curated[1] : curated[0];
  const route = ROUTE_BY_KEY.get(routeKey);
  if (!route) return routeKey;
  return route.title.replace(/\s*\|\s*RailwayPrep.*$/i, '').trim();
}

export function getInternalLinkGroups(routeKey = '') {
  const key = String(routeKey || '').toLowerCase() || 'home';
  const hi = isHindiRoute(key);
  const base = key.replace(/^hi\//, '');
  const selfPath = ROUTE_BY_KEY.get(key)?.path || `/${key}`;
  const groups = [];
  const seenHrefs = new Set([selfPath]);

  const hrefFor = (k) => {
    if (k === 'home') return '/';
    return ROUTE_BY_KEY.get(k)?.path || null;
  };
  // Prefer the Hindi variant of a page on Hindi pages when it exists.
  const localKey = (k) => (hi && ROUTE_BY_KEY.has(`hi/${k}`) ? `hi/${k}` : k);
  const addGroup = (label, items) => {
    const links = [];
    for (const item of items) {
      if (!item) continue;
      const { href, label: text } = typeof item === 'string'
        ? { href: hrefFor(item), label: linkLabelFor(item, hi) }
        : item;
      if (!href || seenHrefs.has(href)) continue;
      seenHrefs.add(href);
      links.push({ href, label: text });
    }
    if (links.length) groups.push({ label, links });
  };
  const L = {
    language: hi ? 'भाषा' : 'Language',
    updates: hi ? 'परीक्षा अपडेट' : 'Exam updates',
    practice: hi ? 'अभ्यास करें' : 'Practice',
    railwayPractice: hi ? 'रेलवे अभ्यास' : 'Railway practice',
    sscUpdates: hi ? 'SSC अपडेट व परिणाम' : 'SSC updates & results',
    tools: hi ? 'मुफ़्त टूल' : 'Free tools',
    railwayTools: hi ? 'रेलवे टूल' : 'Railway tools',
    sscTools: hi ? 'SSC टूल' : 'SSC tools',
    otherTools: hi ? 'अन्य परीक्षा चेकर' : 'Other exam checkers',
    hindiTools: hi ? 'हिंदी टूल' : 'Hindi tools',
    zones: hi ? 'RRB ज़ोन व कटऑफ' : 'RRB zones & cutoff',
    posts: hi ? 'NTPC पद-वार जानकारी' : 'NTPC post-wise pages',
    papers: hi ? 'शिफ्ट-वार पिछले वर्ष के पेपर' : 'Shift-wise previous year papers',
    explore: hi ? 'और देखें' : 'Explore more',
    community: hi ? 'समुदाय व योगदान' : 'Community & contribution',
  };

  // 1) Visible language counterpart (not just head hreflang).
  const counterpart = hi
    ? (base === '' ? 'home' : base)
    : (key === 'home' ? 'hi' : `hi/${key}`);
  if (ROUTE_BY_KEY.has(counterpart)) {
    addGroup(L.language, [{
      href: hrefFor(counterpart),
      label: hi ? 'Read in English' : 'हिंदी में पढ़ें',
    }]);
  }

  const railwayHubs = ['rrb-ntpc', 'rrb-alp', 'rrb-group-d', 'rrb-technician', 'rrb-je', 'rrb-rpf', 'rrb-paramedical', 'rrb-station-master', 'rrb-ministerial', 'rrb-section-controller'];
  const sscHubs = EXAM_LANDING_ROUTE_KEYS.filter((k) => k.startsWith('ssc-'));
  const convertPages = ['ai-personal-mock', 'group-test', 'live-tests', 'shift-wise-marks-analysis', 'toughest-questions', 'shift-questions'];
  const railwayTools = [
    'tools/rrb-answer-key-calculator', 'tools/railway-salary-calculator',
    'tools/railway-marks-normalisation-calculator', 'tools/rrb-zone-finder',
    'tools/railway-eligibility-checker', 'tools/railway-typing-test',
    'tools/rrb-admit-card-links', 'tools/free-railway-tools',
  ];
  const sscSkillTools = [
    'tools/ssc-cgl-dest-typing-test', 'tools/ssc-chsl-typing-test',
    'tools/ssc-stenographer-skill-test', 'tools/ssc-jht-descriptive-practice',
    'tools/ssc-dp-head-constable-skill-test',
  ];
  const KIND_LABELS = {
    vacancy: ['Vacancy', 'रिक्ति'], notification: ['Notification', 'अधिसूचना'],
    'apply-online': ['Apply Online', 'ऑनलाइन आवेदन'],
    'application-status': ['Application Status', 'आवेदन स्थिति'],
    'exam-date': ['Exam Date', 'परीक्षा तिथि'],
    'city-intimation-slip': ['City Intimation Slip', 'सिटी स्लिप'],
    'admit-card': ['Admit Card', 'एडमिट कार्ड'], result: ['Result', 'परिणाम'],
    'answer-key': ['Answer Key', 'उत्तर कुंजी'],
  };
  const statusLinks = (e) => EXAM_INFO_KINDS.map((k) => {
    const rk = localKey(`${e.slugBase}-${k.kind}`);
    return { href: hrefFor(rk), label: `${e.name} ${KIND_LABELS[k.kind][hi ? 1 : 0]}` };
  });
  const exam = EXAM_INFO_EXAMS.find((e) => e.landingRoute === base);
  const infoPage = EXAM_INFO_EXAMS.flatMap((e) => EXAM_INFO_KINDS.map((k) => ({ exam: e, ...k })))
    .find((p) => `${p.exam.slugBase}-${p.kind}` === base);
  const isSsc = base.startsWith('ssc-') || base.startsWith('tools/ssc-');
  const sscResultRoutes = ['ssc-stenographer-result', 'ssc-mts-result', 'ssc-delhi-police-constable-result', 'ssc-jht-result'];

  if (key === 'home' || key === 'hi' || base === 'mock-tests') {
    addGroup(L.railwayPractice, [
      ...convertPages, localKey('daily-quiz'), localKey('current-affairs'),
      localKey('railway-updates'), 'pyq-explorer', 'notes',
      localKey('study-plan/rrb-ntpc'), localKey('study-plan/rrb-alp'),
    ]);
    addGroup(L.sscUpdates, [localKey('ssc-updates'), ...sscResultRoutes.map(localKey)]);
    addGroup(L.tools, ['tools', ...railwayTools.slice(0, 4)]);
    addGroup(L.community, [localKey('contribute'), localKey('open-question-bank'), 'dmca-policy']);
  } else if (exam) {
    // Railway exam hub -> its status pages, practice, tools.
    addGroup(`${exam.name} ${hi ? 'अपडेट' : 'updates'}`, statusLinks(exam));
    addGroup(hi ? 'सिलेबस व वेतन' : 'Syllabus & salary', infoPagesForHub(base).map((p) => p.routeKey));
    addGroup(L.practice, [
      { href: exam.mockHref, label: hi ? `${exam.name} मॉक टेस्ट` : exam.mockLabel },
      'pyq-explorer',
      ...(exam.key === 'ntpc' || exam.key === 'alp' ? [localKey(`study-plan/rrb-${exam.key}`)] : []),
      localKey('daily-quiz'), localKey('current-affairs'),
    ]);
    addGroup(L.tools, [exam.cutoffRoute, 'cutoff-predictor', exam.answerKeyRoute, 'tools'].filter(Boolean));
    if (exam.key === 'ntpc') {
      addGroup(L.posts, NTPC_POSTS.map((p) => p.slug));
    }
    addGroup(L.updates, [localKey('railway-updates'), 'rrb']);
  } else if (infoPage) {
    const e = infoPage.exam;
    addGroup(`${e.name} ${hi ? 'अपडेट' : 'updates'}`, [
      localKey(e.landingRoute),
      ...statusLinks(e),
    ]);
    addGroup(L.practice, [
      { href: e.mockHref, label: hi ? `${e.name} मॉक टेस्ट` : e.mockLabel },
      'pyq-explorer', localKey('daily-quiz'),
    ]);
    addGroup(L.tools, [e.cutoffRoute, 'cutoff-predictor', e.answerKeyRoute, 'rrb'].filter(Boolean));
    addGroup(L.updates, [localKey('railway-updates')]);
  } else if (isCutoffRoute(base)) {
    const cutoffExam = EXAM_INFO_EXAMS.find((e) => e.cutoffRoute === base);
    addGroup(L.zones, ['cutoff-predictor', 'rrb', 'tools/rrb-zone-finder',
      ...CUTOFF_ROUTE_KEYS]);
    if (cutoffExam) {
      addGroup(L.practice, [
        localKey(cutoffExam.landingRoute),
        { href: cutoffExam.mockHref, label: hi ? `${cutoffExam.name} मॉक टेस्ट` : cutoffExam.mockLabel },
        cutoffExam.answerKeyRoute,
        localKey(`${cutoffExam.slugBase}-result`),
      ]);
    }
  } else if (base === 'rrb' || base.startsWith('rrb/')) {
    addGroup(L.zones, ['rrb', 'cutoff-predictor', 'tools/rrb-zone-finder', ...CUTOFF_ROUTE_KEYS]);
    addGroup(L.updates, [...railwayHubs.map(localKey), localKey('railway-updates')]);
    addGroup(L.tools, ['tools/rrb-answer-key-calculator', 'tools/rrb-admit-card-links', 'tools']);
  } else if (base === 'tools') {
    const allTools = SEO_ROUTES.map((r) => r.routeKey).filter((k) => k.startsWith('tools/'));
    addGroup(L.railwayTools, allTools.filter((k) => /^tools\/(rrb|railway|alp)-/.test(k) || k === 'tools/free-railway-tools'));
    addGroup(L.sscTools, allTools.filter((k) => k.startsWith('tools/ssc-')));
    addGroup(L.otherTools, allTools.filter((k) => !/^tools\/(rrb|railway|alp|ssc)-/.test(k) && k !== 'tools/free-railway-tools'));
    addGroup(L.hindiTools, SEO_ROUTES.map((r) => r.routeKey).filter((k) => k.startsWith('hi/tools/')));
  } else if (base.startsWith('tools/')) {
    if (base.startsWith('tools/ssc-')) {
      addGroup(L.sscTools, ['tools', ...sscSkillTools.map(localKey),
        'tools/ssc-gd-answer-key-calculator', 'tools/ssc-mts-answer-key-calculator',
        'tools/ssc-cgl-answer-key-calculator', 'tools/ssc-chsl-answer-key-calculator']);
      addGroup(L.sscUpdates, [localKey('ssc-updates'), ...sscResultRoutes.map(localKey)]);
    } else if (/^tools\/(rrb|railway|alp)-/.test(base)) {
      addGroup(L.railwayTools, ['tools', ...railwayTools.map(localKey)]);
      addGroup(L.practice, [...railwayHubs.slice(0, 3).map(localKey), 'mock-tests', 'pyq-explorer']);
    } else {
      addGroup(L.otherTools, ['tools',
        ...SEO_ROUTES.map((r) => r.routeKey).filter((k) => k.startsWith('tools/')
          && !/^tools\/(rrb|railway|alp|ssc)-/.test(k) && k !== 'tools/free-railway-tools')]);
    }
  } else if (base === 'pyq-explorer') {
    addGroup(`${L.papers} — RRB NTPC`, PYQ_PAPERS.filter((p) => p.examKey === 'ntpc').map((p) => pyqPaperRouteKey(p)));
    addGroup(`${L.papers} — RRB Group D`, PYQ_PAPERS.filter((p) => p.examKey !== 'ntpc').map((p) => pyqPaperRouteKey(p)));
    addGroup(L.practice, ['mock-tests', ...railwayHubs.slice(0, 3).map(localKey), localKey('daily-quiz')]);
  } else if (base.startsWith('pyq/')) {
    const paper = PYQ_PAPERS.find((p) => pyqPaperRouteKey(p) === base);
    if (paper) {
      addGroup(L.papers, PYQ_PAPERS.filter((p) => p.examKey === paper.examKey).map((p) => pyqPaperRouteKey(p)));
    }
    addGroup(L.practice, ['pyq-explorer', 'mock-tests', ...railwayHubs.slice(0, 3).map(localKey), 'notes']);
  } else if (base === 'railway-updates') {
    addGroup(hi ? 'परिणाम पृष्ठ' : 'Result pages',
      EXAM_INFO_EXAMS.map((e) => localKey(`${e.slugBase}-result`)));
    addGroup(L.updates, [...railwayHubs.map(localKey), 'rrb-admit-card', 'rrb-result', localKey('current-affairs'), localKey('daily-quiz')]);
  } else if (base === 'ssc-updates') {
    addGroup(hi ? 'परिणाम पृष्ठ' : 'Result pages', sscResultRoutes.map(localKey));
    addGroup(hi ? 'SSC परीक्षा' : 'SSC exams', [...sscHubs.map(localKey), 'ssc-admit-card', 'ssc-result', 'ssc-exam-calendar']);
  } else if (sscResultRoutes.includes(base)) {
    const hub = base.replace(/-result$/, '');
    addGroup(L.sscUpdates, [localKey('ssc-updates'), ...sscResultRoutes.map(localKey)]);
    addGroup(L.practice, [localKey(hub), 'mock-tests']);
  } else if (sscHubs.includes(base)) {
    const resultRoute = `${base}-result`;
    addGroup(L.sscUpdates, [
      localKey('ssc-updates'),
      ...(ROUTE_BY_KEY.has(resultRoute) ? [localKey(resultRoute)] : []),
      ...sscResultRoutes.map(localKey),
    ]);
    addGroup(L.sscTools, ['tools', ...sscSkillTools.map(localKey),
      ...SEO_ROUTES.map((r) => r.routeKey).filter((k) => k.startsWith('tools/ssc-') && k.includes('answer-key')).slice(0, 6)]);
    addGroup(hi ? 'सिलेबस, वेतन व कटऑफ' : 'Syllabus, salary & cutoff', infoPagesForHub(base).map((p) => p.routeKey));
    addGroup(L.practice, ['mock-tests', ...sscHubs.filter((k) => k !== base).slice(0, 6).map(localKey)]);
  } else if (base === 'daily-quiz' || base === 'current-affairs') {
    addGroup(L.practice, [
      localKey('daily-quiz'), localKey('current-affairs'), 'daily-quiz-archive', 'current-affairs-archive', 'mock-tests',
      ...railwayHubs.slice(0, 3).map(localKey), localKey('railway-updates'), 'notes',
    ]);
  } else if (base.startsWith('notes') || base.startsWith('guides') || base.startsWith('study-plan/') || base === 'syllabus' || base === 'super-coaching') {
    addGroup(L.practice, [
      'notes', 'guides', 'pyq-explorer', 'mock-tests',
      localKey('study-plan/rrb-ntpc'), localKey('study-plan/rrb-alp'),
      ...railwayHubs.slice(0, 3).map(localKey),
    ]);
  } else if (convertPages.includes(base) || base === 'cutoff-predictor' || base === 'leaderboard' || base === 'challenge') {
    addGroup(L.railwayPractice, [...convertPages, 'mock-tests', 'pyq-explorer', localKey('daily-quiz')]);
    if (base === 'cutoff-predictor') {
      addGroup(L.zones, ['rrb', ...CUTOFF_ROUTE_KEYS]);
    }
  } else if (LEGAL_PAGE_KEYS.includes(base) || ['about-us', 'contact-us', 'pricing', 'support', 'contribute', 'open-question-bank', 'books', 'free-pdfs'].includes(base)) {
    addGroup(L.community, [
      localKey('contribute'), localKey('open-question-bank'),
      'dmca-policy', 'about-us', 'support', 'contact-us', 'pricing',
    ]);
    addGroup(L.explore, ['mock-tests', 'pyq-explorer', 'notes', 'tools', localKey('daily-quiz')]);
  } else if (getInfoPage(base)) {
    const info = getInfoPage(base);
    if (info.board === 'ssc') {
      addGroup(L.sscUpdates, [localKey('ssc-updates'), 'ssc-admit-card', 'ssc-result', 'ssc-exam-calendar']);
      addGroup(hi ? 'सिलेबस, वेतन व कटऑफ' : 'Syllabus, salary & cutoff',
        infoPagesForHub(info.hubRoute).map((p) => p.routeKey));
      addGroup(L.practice, [localKey(info.hubRoute), 'mock-tests', ...sscHubs.slice(0, 4).map(localKey)]);
    } else if (info.kind === 'archive') {
      addGroup(L.practice, [localKey('daily-quiz'), localKey('current-affairs'), 'daily-quiz-archive', 'current-affairs-archive', 'mock-tests', 'notes']);
    } else {
      addGroup(L.updates, [localKey('railway-updates'), 'rrb-admit-card', 'rrb-result']);
      addGroup(hi ? 'सिलेबस व वेतन' : 'Syllabus & salary',
        infoPagesForHub(info.hubRoute).map((p) => p.routeKey));
      addGroup(L.practice, [localKey(info.hubRoute), 'mock-tests', 'pyq-explorer', localKey('daily-quiz')]);
    }
  } else if (NTPC_POSTS.some((p) => p.slug === base)) {
    addGroup(L.posts, NTPC_POSTS.map((p) => p.slug));
    addGroup(L.practice, [localKey('rrb-ntpc'), 'mock-tests', localKey('rrb-ntpc-result'), localKey('railway-updates')]);
  }

  if (!groups.length || (groups.length === 1 && groups[0].label === L.language)) {
    if (isSsc) {
      addGroup(L.sscUpdates, [localKey('ssc-updates'), ...sscHubs.slice(0, 6).map(localKey), 'mock-tests']);
    } else {
      addGroup(L.explore, [...railwayHubs.map(localKey), 'mock-tests', 'pyq-explorer', 'tools', localKey('daily-quiz')]);
    }
  }
  return groups;
}

export const CUTOFF_ROUTE_KEYS = [
  'rrb-ntpc-cutoff', 'rrb-alp-cutoff', 'rrb-group-d-cutoff', 'rrb-technician-cutoff', 'rrb-je-cutoff', 'rrb-rpf-cutoff',
];

export function isCutoffRoute(routeKey = '') {
  return CUTOFF_ROUTE_KEYS.includes(String(routeKey || '').toLowerCase());
}


export function isPyqTopicRoute(routeKey = '') {
  return String(routeKey || '').toLowerCase().startsWith('pyq/');
}

export function extractPyqTopicSlug(routeKey = '') {
  const k = String(routeKey || '').toLowerCase();
  if (!k.startsWith('pyq/')) return null;
  return k.slice('pyq/'.length) || null;
}

export const ROUTE_ALIASES = {
  'cutoffs': 'tools/rrb-cutoff-competition-archive',
  'tools/rrb-cutoff-predictor': 'tools/rrb-normalization-calculator',
  'ntpc-cbt-1': 'rrb-ntpc',
  'ntpc-cbt1': 'rrb-ntpc',
  'ntpc': 'rrb-ntpc',
  'syllabus/ntpc-cbt-1': 'rrb-ntpc',
  'syllabus/rrb-ntpc': 'rrb-ntpc',
  'tools/rrb-ntpc': 'rrb-ntpc',
  'alp-cbt-1': 'rrb-alp',
  'alp-cbt1': 'rrb-alp',
  'alp': 'rrb-alp',
  'syllabus/rrb-alp': 'rrb-alp',
  'syllabus/alp-cbt-1': 'rrb-alp',
  'tools/rrb-alp': 'rrb-alp',
  'group-d': 'rrb-group-d',
  'rrb-groupd': 'rrb-group-d',
  'groupd': 'rrb-group-d',
  'syllabus/rrb-group-d': 'rrb-group-d',
  'tools/rrb-group-d': 'rrb-group-d',
  'rpf': 'rrb-rpf',
  'rpf-si': 'rrb-rpf',
  'rpf-constable': 'rrb-rpf',
  'syllabus/rrb-rpf': 'rrb-rpf',
  'technician': 'rrb-technician',
  'rrb-tech': 'rrb-technician',
  'syllabus/rrb-technician': 'rrb-technician',
  'tools/rrb-technician': 'rrb-technician',
  'je': 'rrb-je',
  'rrb-junior-engineer': 'rrb-je',
  'syllabus/rrb-je': 'rrb-je',
  'tools/rrb-je': 'rrb-je',
  'ntpc-cutoff': 'rrb-ntpc-cutoff',
  'alp-cutoff': 'rrb-alp-cutoff',
  'group-d-cutoff': 'rrb-group-d-cutoff',
  'technician-cutoff': 'rrb-technician-cutoff',
  'je-cutoff': 'rrb-je-cutoff',
  'rpf-cutoff': 'rrb-rpf-cutoff',
  'latest-railway-updates': 'railway-updates',
  'railway-updates-hindi': 'hi/railway-updates',
  'hi/ntpc': 'hi/rrb-ntpc',
  'hi/ntpc-cbt-1': 'hi/rrb-ntpc',
  'hi/alp': 'hi/rrb-alp',
  'hi/alp-cbt-1': 'hi/rrb-alp',
  'hi/group-d': 'hi/rrb-group-d',
  'hi/groupd': 'hi/rrb-group-d',
  'hi/rpf': 'hi/rrb-rpf',
  'hi/rpf-si': 'hi/rrb-rpf',
  'hi/rpf-constable': 'hi/rrb-rpf',
  'hi/technician': 'hi/rrb-technician',
  'hi/rrb-tech': 'hi/rrb-technician',
  'hi/je': 'hi/rrb-je',
  'hi/rrb-junior-engineer': 'hi/rrb-je',
  'hindi': 'hi',
  'ntpc-study-plan': 'study-plan/rrb-ntpc',
  'rrb-ntpc-study-plan': 'study-plan/rrb-ntpc',
  'alp-study-plan': 'study-plan/rrb-alp',
  'rrb-alp-study-plan': 'study-plan/rrb-alp',
  'hi/ntpc-study-plan': 'hi/study-plan/rrb-ntpc',
  'hi/alp-study-plan': 'hi/study-plan/rrb-alp',
  // Guessed short URL for the checker; canonical stays the tools route
  // (alias is excluded from the sitemap, canonical tag points there).
  'answer-key-checker': 'tools/rrb-answer-key-calculator',
};

export function isExamLandingRoute(routeKey = '') {
  return EXAM_LANDING_ROUTE_KEYS.includes(String(routeKey || '').toLowerCase());
}

export const NOTES_CATEGORY_ROUTE_KEYS = NOTES_CATEGORIES.map((c) => c.routeKey);

export function isNotesCategoryRoute(routeKey = '') {
  return NOTES_CATEGORY_ROUTE_KEYS.includes(String(routeKey || '').toLowerCase());
}

export function extractNotesCategorySlug(routeKey = '') {
  const k = String(routeKey || '').toLowerCase();
  if (!isNotesCategoryRoute(k)) return null;
  return k.slice('notes/'.length) || null;
}

export const STUDY_PLAN_ROUTE_KEYS = STUDY_PLANS.flatMap((p) => [p.routeKey, p.hiRouteKey]);

export function isStudyPlanRoute(routeKey = '') {
  return STUDY_PLAN_ROUTE_KEYS.includes(String(routeKey || '').toLowerCase());
}

export function extractStudyPlanSlug(routeKey = '') {
  const k = String(routeKey || '').toLowerCase();
  if (!isStudyPlanRoute(k)) return null;
  return k.replace(/^hi\//, '').replace(/^study-plan\//, '') || null;
}

export function isNcertNotesRoute(routeKey = '') {
  const k = String(routeKey || '').toLowerCase();
  return k === 'notes' || k.startsWith('notes/');
}

export function extractNcertNoteSlug(routeKey = '') {
  const k = String(routeKey || '').toLowerCase();
  if (!k.startsWith('notes/')) return null;
  return k.slice('notes/'.length) || null;
}

export function isRrbZoneRoute(routeKey = '') {
  const k = String(routeKey || '').toLowerCase();
  return k === 'rrb' || k.startsWith('rrb/');
}

export function extractRrbZoneSlug(routeKey = '') {
  const k = String(routeKey || '').toLowerCase();
  if (!k.startsWith('rrb/')) return null;
  return k.slice('rrb/'.length) || null;
}

export function isStudyGuideRoute(routeKey = '') {
  const k = String(routeKey || '').toLowerCase();
  return k === 'guides' || k.startsWith('guides/');
}

export function extractGuideSlug(routeKey = '') {
  const k = String(routeKey || '').toLowerCase();
  if (!k.startsWith('guides/')) return null;
  return k.slice('guides/'.length) || null;
}

export function isToolRoute(routeKey = '') {
  const k = String(routeKey || '').toLowerCase();
  return k === 'tools' || k.startsWith('tools/');
}

export function extractToolSubTab(routeKey = '') {
  const k = String(routeKey || '').toLowerCase();
  const hit = TOOL_SUBROUTES.find((t) => t.routeKey === k);
  return hit ? hit.subTab : 'calculator';
}

export function toolSubTabToRouteKey(subTab = '') {
  const hit = TOOL_SUBROUTES.find((t) => t.subTab === subTab);
  return hit ? hit.routeKey : 'tools';
}

export const LEGAL_PAGE_KEYS = [
  'about-us',
  'contact-us',
  'privacy-policy',
  'terms-and-conditions',
  'refund-policy',
  'shipping-policy',
  'disclaimer',
  'dmca-policy',
];

export function routeKeyToLegalTab(routeKey) {
  const map = {
    'about-us': 'about',
    'contact-us': 'contact',
    'privacy-policy': 'privacy',
    'terms-and-conditions': 'terms',
    'refund-policy': 'refund',
    'shipping-policy': 'shipping',
    disclaimer: 'disclaimer',
    'dmca-policy': 'dmca',
  };
  return map[routeKey] || null;
}

export function legalTabToRouteKey(tabKey) {
  const map = {
    about: 'about-us',
    contact: 'contact-us',
    privacy: 'privacy-policy',
    terms: 'terms-and-conditions',
    refund: 'refund-policy',
    shipping: 'shipping-policy',
    disclaimer: 'disclaimer',
    dmca: 'dmca-policy',
  };
  return map[tabKey] || 'privacy-policy';
}

export function resolveRouteFromLocation(pathname = '/', hash = '') {
  const cleanPath = String(pathname || '/')
    .replace(/\.html$/i, '')
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase();

  if (cleanPath && VALID_ROUTE_KEYS.includes(cleanPath)) {
    return cleanPath;
  }
  if (cleanPath && APP_ONLY_ROUTES[cleanPath]) {
    return cleanPath;
  }
  if (cleanPath && ROUTE_ALIASES[cleanPath]) {
    return ROUTE_ALIASES[cleanPath];
  }

  const cleanHash = String(hash || '')
    .replace(/^#\/?/, '')
    .trim()
    .toLowerCase();

  if (cleanHash && VALID_ROUTE_KEYS.includes(cleanHash)) {
    return cleanHash;
  }
  if (cleanHash && APP_ONLY_ROUTES[cleanHash]) {
    return cleanHash;
  }
  if (cleanHash && ROUTE_ALIASES[cleanHash]) {
    return ROUTE_ALIASES[cleanHash];
  }

  return 'home';
}

export function getSeoMetaForRoute(routeKey) {
  return (
    SEO_ROUTES.find((r) => r.routeKey === routeKey) ||
    APP_ONLY_ROUTES[routeKey] ||
    SEO_ROUTES[0]
  );
}

export function applyDocumentSeo(routeKey) {
  if (typeof document === 'undefined') return;
  const meta = getSeoMetaForRoute(routeKey);
  const fullUrl = meta.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${meta.path}`;

  document.title = meta.title;

  const setMeta = (selector, attr, val) => {
    let el = document.head.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      if (selector.includes('name="')) {
        el.setAttribute('name', selector.match(/name="([^"]+)"/)?.[1] || '');
      } else if (selector.includes('property="')) {
        el.setAttribute('property', selector.match(/property="([^"]+)"/)?.[1] || '');
      }
      document.head.appendChild(el);
    }
    el.setAttribute(attr, val);
  };

  setMeta('meta[name="robots"]', 'content', meta.noindex ? 'noindex, follow' : 'index, follow');
  setMeta('meta[name="description"]', 'content', meta.description);
  setMeta('meta[name="keywords"]', 'content', meta.keywords);
  setMeta('meta[property="og:title"]', 'content', meta.title);
  setMeta('meta[property="og:description"]', 'content', meta.description);
  setMeta('meta[property="og:url"]', 'content', fullUrl);
  setMeta('meta[property="og:type"]', 'content', meta.ogType || 'website');
  setMeta('meta[property="og:site_name"]', 'content', 'RailwayPrep PRO');
  setMeta('meta[property="og:locale"]', 'content', meta.lang === 'hi' ? 'hi_IN' : 'en_IN');
  setMeta('meta[property="og:image"]', 'content', `${SITE_ORIGIN}/hero-cbt-visual.jpg`);
  setMeta('meta[name="twitter:card"]', 'content', 'summary_large_image');
  setMeta('meta[name="twitter:title"]', 'content', meta.title);
  setMeta('meta[name="twitter:description"]', 'content', meta.description);
  setMeta('meta[name="twitter:image"]', 'content', `${SITE_ORIGIN}/hero-cbt-visual.jpg`);

  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', fullUrl);

  document.documentElement.lang = meta.lang === 'hi' ? 'hi' : 'en';
  document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
  getHreflangAlternates(meta.routeKey).forEach((alt) => {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', alt.hreflang);
    link.setAttribute('href', alt.href);
    document.head.appendChild(link);
  });
}

// --- Structured data (JSON-LD) builders, shared by SPA views and the static
// generator (scripts/generate-seo-pages.mjs) so both emit identical schema
// for the same visible content. ---

// faqs: [{ q, a }] (SPA shape) or [[q, a]] (static generator shape).
export function buildFaqPageSchema(faqs = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => {
      const [q, a] = Array.isArray(faq) ? faq : [faq.q, faq.a];
      return {
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      };
    }),
  };
}

// items: [{ name, path }] with site-relative paths ('/' for home), or
// [{ name, url }] with absolute URLs. Order = breadcrumb order.
export function buildBreadcrumbListSchema(items = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url || (item.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${item.path}`),
    })),
  };
}

// Inject JSON-LD <script> tags into <head> for the current SPA view and
// return a cleanup function that removes exactly what was added. A schema
// that is already present verbatim (e.g. baked into the static HTML for a
// direct page load) is not duplicated.
export function injectPageJsonLd(schemas = []) {
  if (typeof document === 'undefined') return () => {};
  const existing = new Set();
  document.head.querySelectorAll('script[type="application/ld+json"]').forEach((el) => {
    try {
      existing.add(JSON.stringify(JSON.parse(el.textContent || '')));
    } catch {
      // Ignore malformed third-party JSON-LD; it is not ours to manage.
    }
  });
  const added = [];
  schemas.filter(Boolean).forEach((schema) => {
    const json = JSON.stringify(schema);
    if (existing.has(json)) return;
    const el = document.createElement('script');
    el.setAttribute('type', 'application/ld+json');
    el.setAttribute('data-rp-jsonld', schema['@type'] || 'schema');
    el.textContent = json;
    document.head.appendChild(el);
    added.push(el);
  });
  return () => added.forEach((el) => el.remove());
}
