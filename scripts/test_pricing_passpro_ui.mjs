import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('PricingPageView, PassProModal & PriceComparisonSection remove ServiceHub click-walls and follow Paper Light + Cool Midnight Dark Mode', () => {
  const files = [
    'src/components/PricingPageView.jsx',
    'src/components/PassProModal.jsx',
    'src/components/PriceComparisonSection.jsx',
  ];

  const forbiddenTokens = [
    'ServiceHub',
    'ServiceBackBar',
    '#FFF3EC',
    '#FFE3D3',
    '#FFF7EF',
    '#102A43',
    '#F7F9FB',
    '#F5F8FC',
    '#FFF9F4',
  ];

  for (const rel of files) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    for (const legacy of forbiddenTokens) {
      assert.ok(!src.includes(legacy), `${rel} must not contain legacy token ${legacy}`);
    }
    assert.ok(src.includes('dark:bg-[#141822]'), `${rel} missing dark:bg-[#141822]`);
    assert.ok(src.includes('dark:border-[#252B3B]'), `${rel} missing dark:border-[#252B3B]`);
  }

  const pricingSrc = fs.readFileSync(path.join(rootDir, 'src/components/PricingPageView.jsx'), 'utf8');
  const modalSrc = fs.readFileSync(path.join(rootDir, 'src/components/PassProModal.jsx'), 'utf8');

  for (const token of ['rp-keep-dark', 'dark:bg-[#0B0E14]']) {
    assert.ok(pricingSrc.includes(token), `PricingPageView missing ${token}`);
    assert.ok(modalSrc.includes(token), `PassProModal missing ${token}`);
  }
});

test('PricingPageView integrates Hero Live Savings Calculator, Direct Tabs, Feature Matrix, and App.jsx passes live profile/sitePricing', () => {
  const pricingSrc = fs.readFileSync(path.join(rootDir, 'src/components/PricingPageView.jsx'), 'utf8');
  const appSrc = fs.readFileSync(path.join(rootDir, 'src/App.jsx'), 'utf8');

  for (const feature of [
    'PRICING_TABS',
    'FEATURE_MATRIX',
    'computeWalletCheckoutQuote',
    'getEffectiveWalletBalance',
    'PassProValueSection',
    'PassDaysRemaining',
    'PassTypeBadge',
    'DailyCrossPromoStrip',
    'sitePricing',
    'RAIL10',
  ]) {
    assert.ok(pricingSrc.includes(feature), `PricingPageView missing feature: ${feature}`);
  }

  assert.match(
    appSrc,
    /<PricingPageView[\s\S]*?profile=\{profile\}[\s\S]*?user=\{session\?\.user \|\| null\}[\s\S]*?sitePricing=\{siteOverrides\?\.pricingConfig\}/,
    'App.jsx must pass profile, user, and sitePricing to PricingPageView'
  );
});

test('PassProModal enforces Razorpay-only Checkout (zero Personal UPI/PayZapp QR), Study Wallet, Coupons, Receipts, Referrals, and quality button classes', () => {
  const modalSrc = fs.readFileSync(path.join(rootDir, 'src/components/PassProModal.jsx'), 'utf8');

  for (const symbol of [
    'sitePricing',
    'computeWalletCheckoutQuote',
    'create-razorpay-order',
    'verify-razorpay-payment',
    'loadRazorpayCheckout',
    'preview_discount_coupon',
    'pass_pro_payments',
    'downloadPaymentReceiptPng',
    'printPaymentReceiptPdf',
    'RAIL10',
    'bg-[#C24E0A] hover:bg-[#B34A08] text-white rp-keep-white',
    'bg-[#1D6FB8] hover:bg-[#185C99] text-white rp-keep-white',
  ]) {
    assert.ok(modalSrc.includes(symbol), `PassProModal missing preserved symbol: ${symbol}`);
  }

  for (const removed of ['railwayprep@pz', 'PayZapp', 'handleVerifyUTR', 'upi-payzapp-qr']) {
    assert.equal(modalSrc.includes(removed), false, `PassProModal must remove personal UPI artifact "${removed}"`);
  }
});
