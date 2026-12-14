// RPF SI (CEN RPF 01/2024, held Dec 2024) + Constable (CEN RPF 02/2024, held Mar 2025)
// 51 shifts, 6120 bilingual questions, Hindi options aligned to English A-D, mismatch 0.
// Split into sub-modules to stay under the push connector file-size limit.
import { RPF2024_SI_TESTS } from './rpf2024TestsDataSI';
import { RPF2024_CONSTABLE_TESTS } from './rpf2024TestsDataConstable';
import { RPF2024_CONSTABLE_CHAPTER_TESTS } from './rpf2024TestsDataConstableChapters';

export const RPF2024_TESTS = [
  ...RPF2024_SI_TESTS,
  ...RPF2024_CONSTABLE_TESTS,
  ...RPF2024_CONSTABLE_CHAPTER_TESTS,
];
