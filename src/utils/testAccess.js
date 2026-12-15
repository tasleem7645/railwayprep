/**
 * Test access tiers (pure predicates, extracted from App.jsx so they can be
 * unit-checked in node — see scripts/test_groupd2024_wiring.mjs).
 *
 * Tier 1 (guest, no login): Shift 1 full paper + its sectionals of every
 * exam/cycle, plus explicit isFreeDemo / accessTier:'free' tests.
 * Tier 2 (login-free): Shifts 2 & 3 of every exam/cycle.
 * Tier 3: everything else is Pass Pro (decided in App.jsx getTestAccess).
 *
 * Group D (both 2025 CEN 09/2025 and 2024 CEN 08/2024 cycles) is decided
 * ONLY by the exact numeric groupDShiftNo / chapterPartNo + category:
 *  - Group D 2024 chapter Part 1 (chapterPartNo === 1) is guest-free;
 *    chapter Parts 2+ and Continue Practice smart sets are Pass Pro;
 *  - other chapter-wise sets are always Pass Pro;
 *  - id substring checks like includes('shift1') must never be used here —
 *    'rrb-groupd-2024-shift10'..'shift19'/'shift100'/'shift101' all contain
 *    'shift1' and would silently become guest-free.
 * Do not add JE-style accessTier to Group D metadata: accessTier:'pass'
 * short-circuits the login-free tier for Shifts 2-3.
 */

function isGroupDTest(test) {
  return (
    test.examYear === 'groupd-2024' ||
    test.examYear === 'groupd-2025' ||
    String(test.id || '').startsWith('rrb-groupd-') ||
    test.exam?.includes('Group D')
  );
}

export function isGuestDemoTest(test) {
  if (!test) return false;
  if (test.accessTier === 'free') return true;
  if (test.accessTier === 'pass' || test.accessTier === 'login') return false;
  if (isGroupDTest(test)) {
    // Exact numbers only; chapter-wise sets are Pass Pro even if a future
    // id/title happens to contain a Shift-1-looking pattern — except Group
    // D 2024 Chapter Mastery Part 1, guest-free by exact chapterPartNo.
    if (test.category === 'chapter-wise') {
      return test.examYear === 'groupd-2024' && test.chapterPartNo === 1 && !test.isContinuePractice;
    }
    return test.groupDShiftNo === 1;
  }
  if (test.isFreeDemo) return true;
  if (test.examYear === 'tech1-2024' || String(test.id || '').startsWith('rrb-tech1-')) {
    // Grade-I Signal: explicit accessTier decides (handled above); exact
    // numeric fallback only — never id substrings ('shift1' leak).
    return test.tech1ShiftNo === 1 && test.category !== 'chapter-wise';
  }
  if (test.examYear === 'tech3-2024' || test.exam?.includes('Technician')) {
    // Exact numeric only: id.includes('shift1') made Grade-III shifts
    // 10-19 guest-free; intended guest tier is Shift 1 only.
    return test.tech3ShiftNo === 1;
  }
  if (test.examYear === 'ntpc-grad-2025' || test.examYear === 'ntpc-grad-2024' || test.exam?.includes('Graduate')) {
    return test.ntpcGradShiftNo === 1;
  }
  if (test.examYear === 'ntpc-ug-2024' || test.exam?.includes('NTPC')) {
    return test.ntpcUgShiftNo === 1 || test.id?.includes('shift1') || test.id?.includes('s1-');
  }
  if (test.category === 'cbt2-part-b' || test.stage === 'CBT-2 Part B') {
    return test.shiftName?.includes('Shift 1') || test.title?.includes('Shift 1');
  }
  return (
    test.shiftName === '03 Nov Shift 1' ||
    test.shiftName === '13 Feb Shift 1' ||
    test.shiftName === '28 Jul Shift 1' ||
    test.id === 'rrb-alp-2025-cbt2-mock-01' ||
    test.id?.includes('shift-1') ||
    test.id?.includes('shift1') ||
    test.id?.includes('-s1')
  );
}

export function isLoginFreeTest(test) {
  if (test?.accessTier === 'login') return true;
  if (!test || test.accessTier) return false;
  if (isGroupDTest(test)) {
    if (test.category === 'chapter-wise') return false;
    return test.groupDShiftNo === 2 || test.groupDShiftNo === 3;
  }
  if (test.examYear === 'tech1-2024' || String(test.id || '').startsWith('rrb-tech1-')) {
    return test.tech1ShiftNo === 2 && test.category !== 'chapter-wise';
  }
  if (test.examYear === 'tech3-2024' || test.exam?.includes('Technician')) {
    return test.tech3ShiftNo === 2 || test.tech3ShiftNo === 3;
  }
  if (test.examYear === 'ntpc-grad-2025' || test.examYear === 'ntpc-grad-2024' || test.exam?.includes('Graduate')) {
    return test.ntpcGradShiftNo === 2 || test.ntpcGradShiftNo === 3;
  }
  if (test.examYear === 'ntpc-ug-2024' || test.exam?.includes('NTPC')) {
    return test.ntpcUgShiftNo === 2 || test.ntpcUgShiftNo === 3;
  }
  return (
    test.shiftName?.includes('Shift 2') ||
    test.shiftName?.includes('Shift 3') ||
    test.id?.includes('shift2') ||
    test.id?.includes('shift-2') ||
    test.id?.includes('shift3') ||
    test.id?.includes('shift-3')
  );
}
