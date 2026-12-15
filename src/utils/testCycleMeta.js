/**
 * CEN + held-in metadata for every test series.
 * Rule: the year in examYear / test ID / hierarchy tile is always the CEN
 * year. The month/year the exam was actually held in is mentioned
 * separately as "Held in <Mon YYYY>" and is never used as the year.
 */
export const TEST_CYCLE_META = {
  'ntpc-grad-2024': { cen: 'CEN 05/2024', heldIn: 'Jun 2025' },
  'ntpc-grad-2025': { cen: 'CEN 06/2025', heldIn: 'Mar 2026' },
  'ntpc-ug-2024': { cen: 'CEN 06/2024', heldIn: 'Aug–Sep 2025' },
  'ntpc-grad-2024-cbt2': { cen: 'CEN 05/2024', heldIn: 'Oct 2025' },
  'ntpc-grad-2025-cbt2': { cen: 'CEN 06/2025', heldIn: 'Jul 2026' },
  'ntpc-ug-2024-cbt2': { cen: 'CEN 06/2024', heldIn: 'Dec 2025' },
  'ntpc-ug-2025-cbt2': { cen: 'CEN 07/2025', heldIn: 'Sep 2026' },
  'ntpc-grad-cbt2-pool': { cen: 'CEN 05/2024 & CEN 06/2025', heldIn: 'Oct 2025 & Jul 2026' },
  'ntpc-ug-cbt2-pool': { cen: 'CEN 06/2024 & CEN 07/2025', heldIn: 'Dec 2025 & Sep 2026' },
  'ntpc-ug-2025': { cen: 'CEN 07/2025', heldIn: 'May–Jun 2026' },
  'alp-2024-cbt1': { cen: 'CEN 01/2024', heldIn: 'Nov 2024' },
  'alp-2024-cbt2': { cen: 'CEN 01/2024', heldIn: 'May 2025' },
  'alp-2024-cbt2-part-b': { cen: 'CEN 01/2024', heldIn: 'May 2025' },
  'alp-2025-cbt1': { cen: 'CEN 01/2025', heldIn: 'Feb 2026' },
  'alp-2025-cbt2': { cen: 'CEN 01/2025', heldIn: 'Jul 2026' },
  'alp-2025-cbt2-part-b': { cen: 'CEN 01/2025', heldIn: 'Jul 2026' },
  'alp-2026-cbt1': { cen: 'CEN 01/2026', heldIn: 'Nov 2026' },
  'je-2024-cbt1': { cen: 'CEN 03/2024', heldIn: 'Dec 2024' },
  'je-2024-cbt2': { cen: 'CEN 03/2024', heldIn: 'Apr–Jun 2025' },
  'je-2025-cbt1': { cen: 'CEN 05/2025', heldIn: 'Feb 2026' },
  'groupd-2024': { cen: 'CEN 08/2024', heldIn: 'Nov 2025–Feb 2026' },
  'groupd-2025': { cen: 'CEN 09/2025', heldIn: 'Aug 2026' },
  'tech3-2024': { cen: 'CEN 02/2024', heldIn: 'Dec 2024' },
  'tech1-2024': { cen: 'CEN 02/2024', heldIn: 'Dec 2024' },
  'rpf-2024-si': { cen: 'CEN RPF 01/2024', heldIn: 'Dec 2024' },
  'rpf-2024-constable': { cen: 'CEN RPF 02/2024', heldIn: 'Mar 2025' },
};

export function getTestCycleMeta(test) {
  if (!test) return null;
  if (test.cen && test.heldIn) return { cen: test.cen, heldIn: test.heldIn };
  return TEST_CYCLE_META[String(test.examYear || '')] || null;
}

export function cycleLabel(test) {
  const meta = getTestCycleMeta(test);
  return meta ? `${meta.cen} • Held in ${meta.heldIn}` : '';
}

/** Add cen + heldIn (+ cycleLabel, and CEN/Held-in in the subtitle) to tests. */
export function enrichTestsWithCycleMeta(tests = []) {
  return tests.map((test) => {
    const meta = getTestCycleMeta(test);
    if (!meta) return test;
    const label = `${meta.cen} • Held in ${meta.heldIn}`;
    const subTitle = String(test.subTitle || '');
    return {
      ...test,
      cen: test.cen || meta.cen,
      heldIn: test.heldIn || meta.heldIn,
      cycleLabel: label,
      subTitle: subTitle.includes(meta.cen) ? subTitle : (subTitle ? `${subTitle} • ${label}` : label),
    };
  });
}
