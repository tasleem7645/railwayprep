import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  SAMPLE_PARAMEDICAL_RESPONSE_HTML,
  parseRrbAnswerKey,
  inferExamPreset,
  classifyBilingualQuestionSubject,
} from '../src/utils/answerKeyParser.js';
import {
  RRB_PARAMEDICAL_LOGIN_URL,
  isDigialmLoginPortalUrl,
  isLikelyAnswerKeyUrl,
  fetchAnswerKeyHtmlFromUrl,
} from '../src/utils/answerKeyUrlFetcher.js';
import {
  PARAMEDICAL_POSTS,
  getCutoffBenchmark,
  getParamedicalMinimumQualifying,
} from '../src/utils/cutoffCalculator.js';
import {
  computeWalletCheckoutQuote,
  WALLET_WELCOME_GIFT_INR,
} from '../src/utils/studyWallet.js';
import { TOOL_SUBROUTES, SEO_ROUTES, extractToolSubTab } from '../src/utils/seoConfig.js';
import { resolvePassProCoupon } from '../src/config/monetizationConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('parseRrbAnswerKey parses Paramedical CEN 05/2026 sample sheet and infers paramedical-2026 preset', () => {
  const parsed = parseRrbAnswerKey(SAMPLE_PARAMEDICAL_RESPONSE_HTML);
  assert.ok(parsed);
  assert.equal(parsed.examPreset, 'paramedical-2026');
  assert.equal(parsed.totalQuestions, 6);
  assert.equal(parsed.correct, 4);
  assert.equal(parsed.wrong, 1);
  assert.equal(parsed.unattempted, 1);
  assert.equal(parsed.rawScore, 3.67);
  assert.equal(parsed.sections.length, 4);
  assert.equal(parsed.sections[0].name, 'Professional Ability');
});

test('inferExamPreset and classifyBilingualQuestionSubject handle Paramedical categories accurately', () => {
  assert.equal(inferExamPreset('RRB Paramedical Categories CEN 05/2026'), 'paramedical-2026');
  assert.equal(inferExamPreset('Nursing Superintendent Shift 2'), 'paramedical-2026');
  assert.equal(inferExamPreset('Pharmacist Entry Grade 103377'), 'paramedical-2026');
  assert.equal(inferExamPreset('Health & Malaria Inspector Gr-II'), 'paramedical-2026');
  assert.equal(inferExamPreset('Laboratory Assistant Grade II'), 'paramedical-2026');
  assert.equal(inferExamPreset('Radiographer X-Ray Technician'), 'paramedical-2026');

  assert.equal(
    classifyBilingualQuestionSubject('Standard autoclave sterilization temperature for surgical instruments is:'),
    'Professional Ability'
  );
  assert.equal(
    classifyBilingualQuestionSubject('Which immunoglobulin crosses the placenta?'),
    'Professional Ability'
  );
});

test('Digialm login portal URL detector guards against login.html paste mistakes', async () => {
  assert.equal(isDigialmLoginPortalUrl(RRB_PARAMEDICAL_LOGIN_URL), true);
  assert.equal(
    isDigialmLoginPortalUrl(
      'https://cdn.digialm.com//per/g27/pub/33244/touchstone/AssessmentQPHTMLMode1//33244O26/33244O26.html'
    ),
    false
  );
  assert.equal(isLikelyAnswerKeyUrl(RRB_PARAMEDICAL_LOGIN_URL), true);

  await assert.rejects(
    () => fetchAnswerKeyHtmlFromUrl(RRB_PARAMEDICAL_LOGIN_URL),
    (err) => err && err.kind === 'login_portal'
  );
});

test('Paramedical post benchmarks and minimum qualifying marks compute cleanly', () => {
  assert.ok(PARAMEDICAL_POSTS.length >= 6);
  const nursingBm = getCutoffBenchmark({ examYear: 'paramedical-2026', maxMarks: 100 }, 'ALL', 'nursing');
  const pharmaBm = getCutoffBenchmark({ examYear: 'paramedical-2026', maxMarks: 100 }, 'ALL', 'pharmacist');
  assert.ok(pharmaBm.cutoffs.UR > nursingBm.cutoffs.UR);

  assert.deepEqual(getParamedicalMinimumQualifying('UR', 100), { category: 'UR', minPct: 40, minMarks: 40 });
  assert.deepEqual(getParamedicalMinimumQualifying('OBC', 100), { category: 'OBC', minPct: 30, minMarks: 30 });
  assert.deepEqual(getParamedicalMinimumQualifying('ST', 100), { category: 'ST', minPct: 25, minMarks: 25 });
});

test('Study Wallet strictly enforces partial redemption so 1-Year plans always require payment', () => {
  // Welcome gift ₹10 alone on ₹49 Pass Pro -> ₹39 payable
  const welcomeQuote = computeWalletCheckoutQuote({
    planKey: 'pass_pro_annual',
    basePrice: 49,
    walletBalance: WALLET_WELCOME_GIFT_INR,
    couponDiscountInr: 0,
    useWallet: true,
  });
  assert.equal(welcomeQuote.walletApplied, 10);
  assert.equal(welcomeQuote.finalPayable, 39);
  assert.equal(welcomeQuote.remainingWallet, 0);

  // Even with huge wallet (₹100) + PARA10 coupon (₹10), Pass Pro 1-Yr must stay >= ₹29
  const paraCoupon = resolvePassProCoupon('PARA10', 49);
  assert.equal(paraCoupon.valid, true);
  assert.equal(paraCoupon.discountInr, 10);

  const cappedAnnualQuote = computeWalletCheckoutQuote({
    planKey: 'pass_pro_annual',
    basePrice: 49,
    walletBalance: 100,
    couponDiscountInr: paraCoupon.discountInr,
    useWallet: true,
  });
  assert.equal(cappedAnnualQuote.totalDiscount, 20);
  assert.equal(cappedAnnualQuote.finalPayable, 29);
  assert.equal(cappedAnnualQuote.walletApplied, 10);
  assert.equal(cappedAnnualQuote.remainingWallet, 90);

  // Wallet-only ₹100 on Pass Pro 1-Yr -> max ₹20 wallet used, ₹29 real payment mandatory
  const walletOnlyCapped = computeWalletCheckoutQuote({
    planKey: 'pass_pro_annual',
    basePrice: 49,
    walletBalance: 100,
    couponDiscountInr: 0,
    useWallet: true,
  });
  assert.equal(walletOnlyCapped.walletApplied, 20);
  assert.equal(walletOnlyCapped.finalPayable, 29);

  // Maha Pack VIP ₹149 -> max ₹50 discount, min ₹99 real payment mandatory
  const mahaCapped = computeWalletCheckoutQuote({
    planKey: 'maha_pack_vip',
    basePrice: 149,
    walletBalance: 200,
    couponDiscountInr: 20,
    useWallet: true,
  });
  assert.equal(mahaCapped.totalDiscount, 50);
  assert.equal(mahaCapped.finalPayable, 99);

  // 15-Day Express ₹19 -> ₹0 wallet/coupon discount, full ₹19 payable
  const expressQuote = computeWalletCheckoutQuote({
    planKey: 'cbat_express_15d',
    basePrice: 19,
    walletBalance: 50,
    couponDiscountInr: 10,
    useWallet: true,
  });
  assert.equal(expressQuote.walletApplied, 0);
  assert.equal(expressQuote.finalPayable, 19);
});

test('Paramedical SEO route and Wallet SQL migration artifacts exist and match schema expectations', () => {
  const paramedicalRoute = TOOL_SUBROUTES.find(
    (r) => r.routeKey === 'tools/rrb-paramedical-answer-key-calculator'
  );
  assert.ok(paramedicalRoute);
  assert.equal(extractToolSubTab('tools/rrb-paramedical-answer-key-calculator'), 'answer-key');
  assert.ok(SEO_ROUTES.some((r) => r.routeKey === 'tools/rrb-paramedical-answer-key-calculator'));

  const sql = fs.readFileSync(path.join(rootDir, 'supabase_wallet_gift_migration.sql'), 'utf8');
  for (const token of [
    'wallet_balance_inr',
    'welcome_gift_claimed',
    'wallet_transactions',
    'claim_welcome_wallet_gift',
    '_deduct_wallet_for_payment',
    '20.00',
    '50.00',
  ]) {
    assert.ok(sql.includes(token), `SQL migration missing expected token: ${token}`);
  }
});
