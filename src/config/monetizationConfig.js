// ==========================================
// RAILWAYPREP PORTAL - CENTRAL MONETIZATION, KYC & BRAND CONFIG
// Fill business.legalEntityName, business.registeredAddress, business.supportPhone,
// and set VITE_RAZORPAY_KEY_ID (+ Supabase RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET).
// ==========================================

const envRazorpayKey =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_RAZORPAY_KEY_ID
    ? import.meta.env.VITE_RAZORPAY_KEY_ID
    : '';

const envAdSensePubId =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADSENSE_PUB_ID
    ? import.meta.env.VITE_ADSENSE_PUB_ID
    : '';

const envAdSenseSlotHeader =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADSENSE_SLOT_HEADER
    ? import.meta.env.VITE_ADSENSE_SLOT_HEADER
    : '';

const envAdSenseSlotResult =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADSENSE_SLOT_RESULT
    ? import.meta.env.VITE_ADSENSE_SLOT_RESULT
    : '';

const envAdSenseSlotInFeed =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_ADSENSE_SLOT_INFEED
    ? import.meta.env.VITE_ADSENSE_SLOT_INFEED
    : '';

const envGaMeasurementId =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_GA_MEASUREMENT_ID
    ? import.meta.env.VITE_GA_MEASUREMENT_ID
    : 'G-QZ0E3GB70N'; // RailwayPrep GA4 measurement ID (public); env var overrides.

const envGscVerification =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_GSC_VERIFICATION
    ? import.meta.env.VITE_GSC_VERIFICATION
    : '';

const envClarityProjectId =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_CLARITY_PROJECT_ID
    ? import.meta.env.VITE_CLARITY_PROJECT_ID
    : '';

const envTurnstileSiteKey =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_TURNSTILE_SITE_KEY
    ? import.meta.env.VITE_TURNSTILE_SITE_KEY
    : '';

const envVapidPublicKey =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_VAPID_PUBLIC_KEY
    ? import.meta.env.VITE_VAPID_PUBLIC_KEY
    : '';

const envSentryDsn =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_SENTRY_DSN
    ? import.meta.env.VITE_SENTRY_DSN
    : '';

export const RAILWAY_EXAM_GOALS = [
  'RRB ALP (Loco Pilot 2025–26)',
  'RRB NTPC Graduate & UG (CEN 06/2024)',
  'RRB Technician Grade III (CEN 02/2024)',
  'RRB Group D (Level-1)',
  'RRB JE & DMS (CEN 04/2026)',
  'RRB Station Master (CEN 08/2026)',
  'RPF SI & Constable',
];

export const MONETIZATION_CONFIG = {
  // 0. BRAND & COMPLIANCE PROFILE (Privacy-safe defaults until ready for KYC filing)
  business: {
    brandName: 'RailwayPrep PRO',
    websiteUrl: 'https://railwayprep.com',
    legalEntityName: '', // Optional until KYC filing: e.g., PAN / Proprietor / Firm Name
    registeredAddress: '', // Optional until KYC filing: Operating Indian address + PIN code
    supportPhone: '', // Optional until KYC filing: Verified working support number
    supportEmail: 'support@railwayprep.com',
    grievanceOfficerName: 'Compliance & Grievance Redressal Cell, RailwayPrep PRO',
    supportHours: 'Monday – Saturday, 10:00 AM – 6:00 PM IST',
    responseSla: 'Within 24–48 business hours',
    jurisdiction: 'India',
  },

  // 1. PAYMENTS & PASS PRO SUBSCRIPTION (INR)
  payments: {
    upiId: '', // Personal UPI disabled — Razorpay-only checkout
    payeeName: 'RailwayPrep PRO',
    upiQrImage: '', // Personal static QR removed
    enableManualUpiFallback: false, // Manual UPI/QR disabled; Razorpay handles UPI, Cards, Wallets & NetBanking
    passProPrice: 99, // Base price in INR — student pays passProPayablePrice after ₹40 wallet + ₹10 auto gift
    passProPayablePrice: 49, // Actual payable for Pass Pro (base ₹99 − ₹40 wallet − ₹10 auto gift)
    mahaPayablePrice: 109, // Actual payable for Maha Pack with ₹40 wallet (base ₹149 − ₹40)
    passProRegularPrice: 350, // Strikethrough comparison price in INR
    passProValidityDays: 547, // 1 Year + 6 Months FREE (18 Months)
    plans: {
      pass_pro_annual: {
        key: 'pass_pro_annual',
        name: 'RailwayPrep Pass Pro (18M)',
        badge: 'New Year Offer',
        price: 99,
        regularPrice: 350,
        validityDays: 547,
        tagNote: '[NEW YEAR 18M]',
        tagline: '1 Year + 6 Months FREE (547 Days) · 8,300+ Mocks, 21,483+ PYQs, NCERT Labs & PDFs',
      },
      maha_pack_vip: {
        key: 'maha_pack_vip',
        name: 'Railway Maha Pack VIP',
        badge: 'All-In-One VIP',
        price: 149,
        regularPrice: 999,
        validityDays: 547,
        tagNote: '[MAHA VIP 18M]',
        tagline: '18 Months All-India VIP + CBAT Pro + Unlimited AI Trick Tutor + Crash PDFs',
      },
    },
    coupons: [
      { code: 'RAIL10', discountInr: 10, label: 'Launch Offer — Flat ₹10 OFF', active: true },
      { code: 'PARA10', discountInr: 10, label: 'Paramedical Key Special — ₹10 OFF', active: true },
      { code: 'GIFT10', discountInr: 10, label: 'Welcome Gift — ₹10 OFF', active: true },
      { code: 'ALP20', discountInr: 10, label: 'ALP Special — ₹10 OFF', active: true },
      { code: 'EXAM10', discountInr: 10, label: 'Exam Season — ₹10 OFF', active: true },
      { code: 'MAHA20', discountInr: 20, label: 'Maha Pack — Flat ₹20 OFF', active: true, planKey: 'maha_pack_vip' },
    ],
    wallet: {
      welcomeGiftInr: 40,
      referralBonusInr: 40,
      maxReferralsForWallet: 5,
      maxReferralWalletCapInr: 200,
      planCaps: {
        pass_pro_annual: { maxDiscountInr: 70, minPayableInr: 29 },
        maha_pack_vip: { maxDiscountInr: 100, minPayableInr: 49 },
      },
    },
    whatsappSupportNumber: '', // Optional verified support WhatsApp number (digits with country code)
    enablePaywall: true, // Shift 1 Open; Shifts 2-3 Free w/ Login; Shifts 4+ Pass Pro OR 4 Referrals
    requireLoginForRemaining: true,
    razorpayKeyId: envRazorpayKey, // Set via VITE_RAZORPAY_KEY_ID or replace with 'rzp_live_XXXX'
  },

  // 1B. VIRAL REFERRAL ENGINE (First-Come-First-Serve 500 Winners)
  referral: {
    enabled: true,
    requiredCount: 4,
    maxSeats: 500,
    rewardMonths: 3,
    mode: 'first_come_free_pro', // Later switch to 'paid_commission' when 500 seats fill
    commissionPerPaidInvite: 10,
  },

  // 2. GOOGLE ADSENSE & HOUSE RESOURCE SLOTS
  adsense: {
    enabled: true,
    publisherId: envAdSensePubId, // Set via VITE_ADSENSE_PUB_ID once AdSense approves railwayprep.com
    // Slot placement rule: high-dwell pages only (notes reader, result,
    // daily quiz/current affairs, vacancy/cutoff SEO, homepage below fold,
    // mock-test list, leaderboard). Never test interface, payment or login.
    // Shown to everyone except PAID Pass Pro (points/referral PRO sees ads).
    slots: {
      header: envAdSenseSlotHeader,
      headerBanner: envAdSenseSlotHeader,
      result: envAdSenseSlotResult,
      resultPageBanner: envAdSenseSlotResult,
      inFeedNative: envAdSenseSlotInFeed,
      notes: envAdSenseSlotInFeed,
      dailyQuiz: envAdSenseSlotInFeed,
      seoInfo: envAdSenseSlotInFeed,
    },
    fallbackPromo: {
      showFallback: true,
      sponsorContactEmail: 'support@railwayprep.com',
    },
  },

  // 2B. GOOGLE ANALYTICS 4, CLARITY HEATMAPS, PUSH, SENTRY & SEARCH CONSOLE VERIFICATION
  analytics: {
    gaMeasurementId: envGaMeasurementId, // Set via VITE_GA_MEASUREMENT_ID (G-XXXXXXXXXX)
    gscVerification: envGscVerification, // Set via VITE_GSC_VERIFICATION
    clarityProjectId: envClarityProjectId, // Set via VITE_CLARITY_PROJECT_ID for Microsoft Clarity heatmaps
    vapidPublicKey: envVapidPublicKey, // Optional Web Push VAPID public key
    sentryDsn: envSentryDsn, // Set via VITE_SENTRY_DSN for Sentry browser error tracking
  },

  // 3. AFFILIATE MARKETING (Amazon Associates — Disclosed in AffiliateBooksSection)
  affiliate: {
    amazonTag: 'railwayprep-21',
    recommendedBooks: [
      {
        id: 'yct-alp-maths',
        title: 'YCT RRB ALP / Technician Chapterwise Maths (Bilingual)',
        publisher: 'Youth Competition Times',
        rating: 4.8,
        reviewsCount: 3420,
        regularPrice: 495,
        offerPrice: 295,
        discount: '40% OFF',
        badge: 'Bestseller for Maths',
        coverUrl: '/images/book-maths.webp',
        buyUrl: 'https://www.amazon.in/s?k=YCT+RRB+ALP+Maths&tag=railwayprep-21',
      },
      {
        id: 'yct-alp-science',
        title: 'YCT NCERT General Science Chapterwise 14,000+ Solved MCQs',
        publisher: 'Youth Competition Times',
        rating: 4.9,
        reviewsCount: 5210,
        regularPrice: 550,
        offerPrice: 349,
        discount: '36% OFF',
        badge: 'Essential for Science',
        coverUrl: '/images/book-science.webp',
        buyUrl: 'https://www.amazon.in/s?k=YCT+General+Science+Railway&tag=railwayprep-21',
      },
      {
        id: 'rukmini-alp-cbt1',
        title: 'Platform Rukmini RRB ALP CBT-1 30 Practice Sets + PYQ',
        publisher: 'Rukmini Prakashan (Platform)',
        rating: 4.7,
        reviewsCount: 2890,
        regularPrice: 320,
        offerPrice: 199,
        discount: '38% OFF',
        badge: 'Top Practice Sets',
        coverUrl: '/images/book-practice.webp',
        buyUrl: 'https://www.amazon.in/s?k=Platform+Rukmini+ALP+CBT1&tag=railwayprep-21',
      },
      {
        id: 'kiran-railway-reasoning',
        title: 'Kiran Railway Reasoning Chapterwise 8700+ Previous Year Questions',
        publisher: 'Kiran Institute of Career Excellence',
        rating: 4.8,
        reviewsCount: 4180,
        regularPrice: 460,
        offerPrice: 285,
        discount: '38% OFF',
        badge: 'Master Reasoning',
        coverUrl: '/images/book-reasoning.webp',
        buyUrl: 'https://www.amazon.in/s?k=Kiran+Railway+Reasoning&tag=railwayprep-21',
      },
    ],
  },

  // 4. COMMUNITY & SUPPORT CHANNELS
  community: {
    telegramChannelUrl: 'https://t.me/RailwayPrep_Official',
    telegramChannelName: '@RailwayPrep_Official',
    telegramAlertsChannelUrl: 'https://t.me/RRB_Alerts_Official',
    telegramAlertsChannelName: '@RRB_Alerts_Official',
    telegramGroupUrl: 'https://t.me/RailwayPrepDiscuss',
    telegramGroupName: '@RailwayPrepDiscuss',
    telegramBotUrl: 'https://t.me/RailwayPrepOfficialBot',
    telegramBotName: '@RailwayPrepOfficialBot',
    youtubeChannelUrl: 'https://www.youtube.com/@RailwayPrepOfficial',
    youtubeChannelName: '@RailwayPrepOfficial',
    facebookPageUrl: 'https://www.facebook.com/1506011492597369',
    facebookPageName: 'RailwayPrep',
    membersCount: 'RailwayPrep Community',
    emailContact: 'support@railwayprep.com',
  },

  // 5. BOT PROTECTION & SECURITY
  security: {
    turnstileSiteKey: envTurnstileSiteKey,
  },
};

export const resolvePassProCoupon = (rawCode = '', basePrice = MONETIZATION_CONFIG.payments.passProPrice, planKey = 'pass_pro_annual') => {
  const cleanCode = String(rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  const base = Number(basePrice || 99);
  if (!cleanCode) {
    return { valid: false, code: '', discountInr: 0, finalPrice: base, message: '' };
  }
  const list = MONETIZATION_CONFIG.payments.coupons || [];
  const hit = list.find((c) => c.active !== false && String(c.code || '').toUpperCase() === cleanCode);
  if (!hit) {
    return { valid: false, code: cleanCode, discountInr: 0, finalPrice: base, message: 'Invalid or expired promo code.' };
  }
  if (hit.planKey && hit.planKey !== planKey) {
    return { valid: false, code: cleanCode, discountInr: 0, finalPrice: base, message: 'This coupon is valid only on the Maha Pack VIP plan.' };
  }
  const discountInr = Math.max(0, Math.min(Number(hit.discountInr || 0), Math.max(0, base - 29)));
  const finalPrice = Math.max(29, base - discountInr);
  return {
    valid: true,
    code: hit.code,
    discountInr,
    finalPrice,
    message: hit.label || `${hit.code} applied (₹${discountInr} OFF)`,
  };
};

export const isPlaceholderValue = (val = '') => {
  const clean = String(val || '').trim();
  if (!clean) return true;
  const upper = clean.toUpperCase();
  return (
    upper.includes('XXXX') ||
    clean === 'railwayprep@upi' ||
    clean.includes('9876543210')
  );
};
