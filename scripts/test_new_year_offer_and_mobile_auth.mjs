import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MONETIZATION_CONFIG } from '../src/config/monetizationConfig.js';
import {
  WALLET_WELCOME_GIFT_INR,
  WALLET_REFERRAL_BONUS_INR,
  WALLET_REFERRAL_COUNT_CAP,
  WALLET_REFERRAL_CAP_INR,
  PASS_PRO_OFFER_VALIDITY_DAYS,
  computeWalletCheckoutQuote,
} from '../src/utils/studyWallet.js';
import { buildReferralShareMessage } from '../src/utils/referralPosterGenerator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('New Year 18-Month offer config & silent checkout tiers resolve 0->₹49, 1->₹39, 2+->₹29', () => {
  assert.equal(MONETIZATION_CONFIG.payments.passProPrice, 99);
  assert.equal(MONETIZATION_CONFIG.payments.passProRegularPrice, 350);
  assert.equal(MONETIZATION_CONFIG.payments.passProValidityDays, 547);
  assert.equal(PASS_PRO_OFFER_VALIDITY_DAYS, 547);
  assert.equal(WALLET_WELCOME_GIFT_INR, 40);
  assert.equal(WALLET_REFERRAL_BONUS_INR, 40);
  assert.equal(WALLET_REFERRAL_COUNT_CAP, 5);
  assert.equal(WALLET_REFERRAL_CAP_INR, 200);

  // 0 referrals + ₹40 signup bonus -> ₹40 wallet + ₹10 auto NY49 -> ₹49 payable
  const q0 = computeWalletCheckoutQuote({
    planKey: 'pass_pro_annual',
    basePrice: 99,
    walletBalance: 40,
    useWallet: true,
    referralCount: 0,
    autoCheckoutOffer: true,
  });
  assert.equal(q0.finalPayable, 49);
  assert.equal(q0.walletApplied, 40);
  assert.equal(q0.autoCouponApplied, 10);
  assert.equal(q0.autoCouponCode, 'NY49');
  assert.equal(q0.remainingWallet, 0);

  // Legacy 0-referral user with ₹10 old balance still lands cleanly at ₹49
  const qLegacy = computeWalletCheckoutQuote({
    planKey: 'pass_pro_annual',
    basePrice: 99,
    walletBalance: 10,
    useWallet: true,
    referralCount: 0,
    autoCheckoutOffer: true,
  });
  assert.equal(qLegacy.finalPayable, 49);
  assert.equal(qLegacy.walletApplied, 10);
  assert.equal(qLegacy.autoCouponApplied, 40);

  // 1 referral + ₹80 wallet -> ₹60 wallet redeemed -> ₹39 payable, ₹20 remaining
  const q1 = computeWalletCheckoutQuote({
    planKey: 'pass_pro_annual',
    basePrice: 99,
    walletBalance: 80,
    useWallet: true,
    referralCount: 1,
    autoCheckoutOffer: true,
  });
  assert.equal(q1.finalPayable, 39);
  assert.equal(q1.walletApplied, 60);
  assert.equal(q1.remainingWallet, 20);

  // 2 referrals + ₹120 wallet -> ₹70 wallet redeemed -> ₹29 payable, ₹50 remaining
  const q2 = computeWalletCheckoutQuote({
    planKey: 'pass_pro_annual',
    basePrice: 99,
    walletBalance: 120,
    useWallet: true,
    referralCount: 2,
    autoCheckoutOffer: true,
  });
  assert.equal(q2.finalPayable, 29);
  assert.equal(q2.walletApplied, 70);
  assert.equal(q2.remainingWallet, 50);

  // 5 referrals + ₹240 wallet -> capped at ₹29 payable, ₹170 remains in wallet
  const q5 = computeWalletCheckoutQuote({
    planKey: 'pass_pro_annual',
    basePrice: 99,
    walletBalance: 240,
    useWallet: true,
    referralCount: 5,
    autoCheckoutOffer: true,
  });
  assert.equal(q5.finalPayable, 29);
  assert.equal(q5.walletApplied, 70);
  assert.equal(q5.remainingWallet, 170);
});

test('Public marketing surfaces & share posters advertise ONLY ₹350->₹99 (18M) & ₹40+₹40/refer with ZERO checkout tier leak', () => {
  const publicFiles = [
    'src/components/GlobalNewYearPromoBar.jsx',
    'src/components/ReferralWelcomeBanner.jsx',
    'src/utils/referralPosterGenerator.js',
    'src/components/PricingPageView.jsx',
    'src/components/PriceComparisonSection.jsx',
    'src/components/HomeBannerPro.jsx',
    'src/components/HomeExactA.jsx',
    'src/components/PassProBanner.jsx',
    'src/components/HomeBannerImages.jsx',
    'src/components/PaidPdfBundleModal.jsx',
    'src/components/TestCard.jsx',
    'src/components/SidePanel.jsx',
    'src/components/navigation/ExploreSheet.jsx',
    'src/components/navigation/navData.js',
    'src/components/AdminAddons.jsx',
  ];

  const leakedPatterns = ['₹49', '₹39', '₹29', 'min payable', 'min ₹', 'No refer'];

  for (const rel of publicFiles) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    for (const pat of leakedPatterns) {
      assert.equal(src.includes(pat), false, `${rel} must NOT publicly leak "${pat}"`);
    }
  }

  for (const ch of ['whatsapp', 'telegram', 'youtube']) {
    const msg = buildReferralShareMessage({ refCode: 'TEST40', channel: ch });
    assert.ok(msg.includes('₹99'), `${ch} share text must highlight ₹99`);
    assert.ok(msg.includes('₹40'), `${ch} share text must highlight ₹40 bonus`);
    for (const pat of ['₹49', '₹39', '₹29', 'min payable']) {
      assert.equal(msg.includes(pat), false, `${ch} share text must NOT leak "${pat}"`);
    }
  }
});

test('Email or Mobile + Password Auth, Server Order Function & Verification Edge Functions match 547d & silent checkout', () => {
  const authSrc = fs.readFileSync(path.join(rootDir, 'src/components/AuthModal.jsx'), 'utf8');
  assert.ok(authSrc.includes('Email ID or Mobile Number'), 'Login must allow Email ID or Mobile Number');
  assert.ok(authSrc.includes('mobile-password-auth'), 'AuthModal must invoke mobile-password-auth edge function');
  assert.ok(authSrc.includes('id="auth-mobile"'), 'Signup must provide clean mobile number input');
  assert.ok(authSrc.includes('supabase.auth.setSession'), 'AuthModal must hydrate returned session');

  const mobileFn = fs.readFileSync(path.join(rootDir, 'supabase/functions/mobile-password-auth/index.ts'), 'utf8');
  assert.ok(mobileFn.includes('getCorsHeaders'), 'mobile-password-auth must use strict CORS allowlist');
  assert.ok(mobileFn.includes('auth.admin.getUserById'), 'mobile-password-auth must resolve email server-side via admin API');
  assert.ok(mobileFn.includes('signInWithPassword'), 'mobile-password-auth must verify password via Supabase Auth');

  const orderFn = fs.readFileSync(path.join(rootDir, 'supabase/functions/create-razorpay-order/index.ts'), 'utf8');
  assert.ok(orderFn.includes('amountInr: 99'), 'create-razorpay-order must set pass_pro_annual amountInr: 99');
  assert.ok(orderFn.includes('referral_count'), 'create-razorpay-order must evaluate server referral_count');
  assert.ok(orderFn.includes('NY49'), 'create-razorpay-order must record silent New Year NY49 discount');
  assert.ok(orderFn.includes("req.method === 'GET'"), 'create-razorpay-order must expose GET readiness endpoint for Razorpay key_id');

  // Personal UPI & PayZapp QR strictly removed
  assert.equal(MONETIZATION_CONFIG.payments.enableManualUpiFallback, false);
  assert.equal(MONETIZATION_CONFIG.payments.upiId, '');
  assert.equal(MONETIZATION_CONFIG.payments.upiQrImage, '');
  assert.equal(fs.existsSync(path.join(rootDir, 'public/upi-payzapp-qr.jpg')), false, 'Personal PayZapp QR image must be deleted');

  for (const fnRel of [
    'supabase/functions/verify-razorpay-payment/index.ts',
    'supabase/functions/razorpay-webhook/index.ts',
    'supabase/functions/telegram-notify/index.ts',
    'supabase/migrations/20261216_new_year_18m_offer_and_mobile_auth.sql',
  ]) {
    const fnSrc = fs.readFileSync(path.join(rootDir, fnRel), 'utf8');
    assert.ok(fnSrc.includes('547'), `${fnRel} must grant 547 days (18 months) validity`);
  }
});
