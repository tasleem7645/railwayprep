// Exact Age Eligibility & 7th CPC Railway Salary Calculator Helpers

export const AGE_RELAXATION_CATEGORIES = [
  { id: 'UR', label: 'UR / General / EWS', years: 0 },
  { id: 'OBC', label: 'OBC (Non-Creamy Layer)', years: 3 },
  { id: 'SC', label: 'SC (Scheduled Caste)', years: 5 },
  { id: 'ST', label: 'ST (Scheduled Tribe)', years: 5 },
  { id: 'PWBD_UR', label: 'PwBD (UR / EWS)', years: 10 },
  { id: 'PWBD_OBC', label: 'PwBD (OBC-NCL)', years: 13 },
  { id: 'PWBD_SCST', label: 'PwBD (SC / ST)', years: 15 },
];

export const RAILWAY_AGE_BENCHMARKS = [
  { exam: 'RRB ALP (CEN 01/2026)', post: 'Assistant Loco Pilot (Level-2)', minAge: 18, maxAgeUr: 30 },
  { exam: 'RRB Technician Gr-III', post: 'Technician Grade-III (Level-2)', minAge: 18, maxAgeUr: 30 },
  { exam: 'RRB Technician Gr-I', post: 'Signal Grade-I (Level-5)', minAge: 18, maxAgeUr: 33 },
  { exam: 'RRB NTPC (UG 12th)', post: 'Jr Clerk / Accounts Clerk / Trains Clerk', minAge: 18, maxAgeUr: 30 },
  { exam: 'RRB NTPC (Graduate)', post: 'Station Master / Goods Train Mgr / Sr Clerk', minAge: 18, maxAgeUr: 33 },
  { exam: 'RRB Group D (Level-1)', post: 'Trackman / Pointsman / Helper', minAge: 18, maxAgeUr: 33 },
  { exam: 'RPF Constable', post: 'Constable (Executive)', minAge: 18, maxAgeUr: 25 },
  { exam: 'RPF Sub-Inspector', post: 'Sub-Inspector (SI)', minAge: 20, maxAgeUr: 25 },
];

export const RAILWAY_PAY_LEVELS = [
  {
    id: 'level1',
    label: 'Level-1 (Group D Trackman / Pointsman)',
    levelTag: 'Pay Level-1',
    basicPay: 18000,
    transportTier: 'low', // ₹900/₹1350 + DA
    supportsRunning: false,
    runningPayElementFactor: 0,
  },
  {
    id: 'level2_alp',
    label: 'Level-2 (RRB ALP — Loco Pilot with Running Allowance)',
    levelTag: 'Pay Level-2 (Running)',
    basicPay: 19900,
    transportTier: 'low',
    supportsRunning: true,
    defaultMonthlyKm: 4000,
    defaultRatePer100Km: 525,
  },
  {
    id: 'level2_non_running',
    label: 'Level-2 (Technician Gr-III / NTPC Jr Clerk)',
    levelTag: 'Pay Level-2',
    basicPay: 19900,
    transportTier: 'low',
    supportsRunning: false,
  },
  {
    id: 'level4',
    label: 'Level-4 (Accounts / Senior Clerk Grade)',
    levelTag: 'Pay Level-4',
    basicPay: 25500,
    transportTier: 'mid', // ₹1800/₹3600 + DA
    supportsRunning: false,
  },
  {
    id: 'level5_guard',
    label: 'Level-5 (Goods Train Manager — Guard Running)',
    levelTag: 'Pay Level-5 (Running)',
    basicPay: 29200,
    transportTier: 'mid',
    supportsRunning: true,
    defaultMonthlyKm: 3500,
    defaultRatePer100Km: 575,
  },
  {
    id: 'level5_non_running',
    label: 'Level-5 (Technician Gr-I / Sr Commercial Clerk)',
    levelTag: 'Pay Level-5',
    basicPay: 29200,
    transportTier: 'mid',
    supportsRunning: false,
  },
  {
    id: 'level6',
    label: 'Level-6 (Station Master / Junior Engineer)',
    levelTag: 'Pay Level-6',
    basicPay: 35400,
    transportTier: 'mid',
    supportsRunning: false,
  },
];

/**
 * Compute exact age in { years, months, days } on a reference cut-off date (YYYY-MM-DD).
 */
export function computeExactAge(dobIso, refIso = '2026-07-01') {
  const dobMatch = String(dobIso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const refMatch = String(refIso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!dobMatch || !refMatch) return null;

  const dy = Number(dobMatch[1]);
  const dm = Number(dobMatch[2]);
  const dd = Number(dobMatch[3]);
  const ry = Number(refMatch[1]);
  const rm = Number(refMatch[2]);
  const rd = Number(refMatch[3]);

  const dobDate = new Date(Date.UTC(dy, dm - 1, dd));
  const refDate = new Date(Date.UTC(ry, rm - 1, rd));
  if (Number.isNaN(dobDate.getTime()) || Number.isNaN(refDate.getTime()) || dobDate > refDate) {
    return null;
  }

  let years = ry - dy;
  let months = rm - dm;
  let days = rd - dd;

  if (days < 0) {
    months -= 1;
    const prevMonthDays = new Date(Date.UTC(ry, rm - 1, 0)).getUTCDate();
    days += prevMonthDays;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const decimalYears = years + months / 12 + days / 365.25;
  return { years, months, days, decimalYears };
}

/**
 * Evaluate candidate age against Railway recruitment exams with category relaxation.
 */
export function evaluateRailwayAgeEligibility(dobIso, refIso = '2026-07-01', categoryId = 'UR') {
  const age = computeExactAge(dobIso, refIso);
  if (!age) return null;

  const cat = AGE_RELAXATION_CATEGORIES.find((c) => c.id === categoryId) || AGE_RELAXATION_CATEGORIES[0];
  const rows = RAILWAY_AGE_BENCHMARKS.map((item) => {
    const allowedMax = item.maxAgeUr + cat.years;
    const isTooYoung = age.years < item.minAge;
    // Standard CEN rule: exact upper age crossed (any month/day above allowedMax) exceeds limit
    const isOver = age.years > allowedMax || (age.years === allowedMax && (age.months > 0 || age.days > 0));
    let status = 'eligible';
    if (isTooYoung) status = 'underage';
    else if (isOver) status = 'overage';

    return {
      ...item,
      allowedMax,
      status,
    };
  });

  return {
    age,
    category: cat,
    refIso,
    rows,
  };
}

/**
 * Compute estimated 7th CPC Indian Railways monthly gross, NPS deduction & net in-hand pay.
 */
export function calculateRailwaySalary({
  payLevelId = 'level2_alp',
  daPercent = 53,
  cityClass = 'Y', // 'X' | 'Y' | 'Z'
  monthlyKm = 4000,
  ratePer100Km = 525,
} = {}) {
  const preset = RAILWAY_PAY_LEVELS.find((p) => p.id === payLevelId) || RAILWAY_PAY_LEVELS[0];
  const basicPay = preset.basicPay;
  const daRate = Math.max(0, Number(daPercent) || 0) / 100;

  // Revised 7th CPC HRA when DA >= 50%: X=30%, Y=20%, Z=10%; below 50%: 27%/18%/9%
  const hraTable =
    Number(daPercent) >= 50
      ? { X: 0.3, Y: 0.2, Z: 0.1 }
      : { X: 0.27, Y: 0.18, Z: 0.09 };
  const hraRate = hraTable[cityClass] ?? 0.2;

  // For Railway running staff (ALP / Guard), 30% of Basic Pay counts as Pay Element for DA & NPS
  const payElement = preset.supportsRunning ? Math.round(basicPay * 0.3) : 0;
  const daBase = basicPay + payElement;
  const daAmount = Math.round(daBase * daRate);
  const hraAmount = Math.round(basicPay * hraRate);

  // Standard Transport Allowance base (TPTA cities like X get higher slab; Y/Z standard slab)
  const baseTa =
    preset.transportTier === 'mid'
      ? cityClass === 'X'
        ? 3600
        : 1800
      : cityClass === 'X'
      ? 1350
      : 900;
  const transportAllowance = Math.round(baseTa * (1 + daRate));

  const runningAllowance = preset.supportsRunning
    ? Math.round((Math.max(0, Number(monthlyKm) || 0) / 100) * Math.max(0, Number(ratePer100Km) || 0))
    : 0;

  const grossSalary = basicPay + daAmount + hraAmount + transportAllowance + runningAllowance;
  const npsDeduction = Math.round((basicPay + payElement + daAmount) * 0.1);
  const miscDeductions = 250; // Nominal CGHS / Union / CGEGIS estimate
  const estimatedInHand = Math.max(0, grossSalary - npsDeduction - miscDeductions);

  return {
    preset,
    basicPay,
    payElement,
    daAmount,
    hraAmount,
    hraPct: Math.round(hraRate * 100),
    transportAllowance,
    runningAllowance,
    grossSalary,
    npsDeduction,
    miscDeductions,
    estimatedInHand,
    annualEstimatedGross: grossSalary * 12,
  };
}
