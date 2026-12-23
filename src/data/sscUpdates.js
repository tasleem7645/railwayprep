// Single source of truth for SSC OFFICIAL UPDATES (23 Dec 2026).
// SSC stays fully separate from Railway updates — this file feeds only
// the SSC section (/ssc-updates and SSC result pages), never the
// Railway Latest Updates page.
//
// Honesty rules: only official SSC / Delhi Police sources. Tentative
// allocation is never called final selection, an awaited result is
// never shown as out, and old-cycle vacancy numbers are never shown
// as a new notification.

export const SSC_UPDATES_VERIFIED_ON = '23 December 2026';
export const SSC_UPDATES_VERIFIED_ISO = '2026-12-23';

const SSC_HOME = 'https://ssc.gov.in/home/notice-board';

export const SSC_UPDATES = [
  {
    id: 'ssc-mts-havaldar-frta-result-2025',
    route: 'ssc-mts-result', detail: true,
    status: 'out', statusLabel: 'FRTA Result Out — Tentative Allocation',
    headline: 'SSC MTS & Havaldar Result 2025 (FRTA): 8,553 Shortlisted for Identity Verification',
    title: 'SSC MTS & Havaldar Result 2025 FRTA: 8,553 Shortlisted, Tentative Allocation Lists & Next Stage',
    description: 'SSC declared the MTS & Havaldar 2025 First Round of Tentative Allocation (FRTA) result on 18 Dec 2026: 8,553 candidates provisionally shortlisted for Identity Verification (MTS 7,565 + Havaldar 988) against 8,583 vacancies. This is tentative allocation, not final selection. Sliding + Identity Verification schedule awaited.',
    noticeDate: '2026-12-18', updatedAt: '2026-12-18', vacancy: '8,583 vacancies',
    officialUrl: SSC_HOME,
    officialPdfUrl: 'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/result_writeup_18122026.pdf',
    officialPdfLabel: 'Official FRTA result write-up PDF (ssc.gov.in)',
    extraLinks: [
      { label: 'List-VI department allocation PDF (ssc.gov.in)', url: 'https://ssc.gov.in/api/attachment/uploads/masterData/Results/MTS2025_LIST_6_18122026.pdf' },
    ],
    sourceNote: 'Source: SSC official FRTA result write-up File No. E/20/2024-C-2 dated 18 December 2026 (ssc.gov.in) — numbers verified from the official PDF text: MTS 7,565 + Havaldar 988 = 8,553 shortlisted, vacancies 8,583, List-III withheld 491, List-IV cancelled 33, List-V court 19. This is the First Round of Tentative Allocation — provisional, not final selection. Check your roll number only in the official List-I / List-II PDFs on ssc.gov.in.',
    quickAnswerEn: 'SSC declared the MTS & Havaldar 2025 FRTA (First Round of Tentative Allocation) result on 18 December 2026. A total of 8,553 candidates — MTS 7,565 and Havaldar 988 — are provisionally shortlisted for Identity Verification against 8,583 vacancies (MTS 7,565 + Havaldar 1,018, updated final vacancy dated 14 December 2026). This is tentative allocation, not final selection: the next stage is the Sliding Mechanism plus Identity Verification at SSC Regional Offices, where physical attendance is compulsory. The schedule is awaited.',
    quickAnswerHi: 'SSC ने 18 दिसंबर 2026 को MTS & Havaldar 2025 FRTA (First Round of Tentative Allocation) परिणाम घोषित किया। कुल 8,553 अभ्यर्थी — MTS 7,565 और Havaldar 988 — 8,583 रिक्तियों (MTS 7,565 + Havaldar 1,018, 14 दिसंबर 2026 की updated final vacancy) के लिए Identity Verification हेतु provisionally शॉर्टलिस्ट हुए हैं। यह tentative allocation है, final selection नहीं: अगला चरण Sliding Mechanism और SSC Regional Offices में Identity Verification है, जहाँ physical attendance अनिवार्य है। Schedule awaited है।',
    keyDates: [
      { label: 'FRTA result declared', value: '18 December 2026 (SSC official write-up)', status: 'out' },
      { label: 'Shortlisted for Identity Verification', value: '8,553 total — MTS 7,565 + Havaldar 988', status: 'out' },
      { label: 'Total vacancies', value: '8,583 — MTS 7,565 + Havaldar 1,018 (updated final vacancy, 14 December 2026)', status: 'live' },
      { label: 'Next stage', value: 'Sliding Mechanism + Identity Verification at SSC Regional Offices — physical attendance compulsory; absent candidates are out of the final result', status: 'expected' },
      { label: 'Identity Verification schedule', value: 'Awaited — SSC will announce separately', status: 'expected' },
      { label: 'Final result', value: 'After sliding + Identity Verification. Marks and final answer key after the final result.', status: 'expected' },
    ],
    detailTable: {
      title: 'FRTA lists — what each list means (SSC write-up, 18 Dec 2026)',
      columns: ['List', 'Detail'],
      rows: [
        ['List-I', 'MTS candidates provisionally shortlisted for Identity Verification (7,565)'],
        ['List-II', 'Havaldar candidates provisionally shortlisted for Identity Verification (988)'],
        ['List-III', 'Withheld candidates — 491'],
        ['List-IV', 'Cancelled / debarred candidates — 33'],
        ['List-V', 'Court / sealed-cover cases — 19'],
        ['List-VI', 'MTS department allocation (15 candidates pending after final result)'],
        ['Cutoff annexures', 'Annexure-I: MTS state/UT + age-group + category-wise · Annexure-II: Havaldar CCA + category-wise'],
      ],
      note: 'MTS age-group split in the shortlist: 18–25 years = 6,588 and 18–27 years = 977. Havaldar PET/PST: 6,534 appeared, 6,374 qualified. Always confirm your roll number in the official PDFs on ssc.gov.in.',
    },
    faqs: [
      { q: 'Is the SSC MTS & Havaldar 2025 result final selection?', a: 'No. The 18 December 2026 result is FRTA — First Round of Tentative Allocation. The 8,553 shortlisted candidates (MTS 7,565 + Havaldar 988) must still complete the Sliding Mechanism and Identity Verification at SSC Regional Offices. The final result comes after that.' },
      { q: 'How many candidates are shortlisted in SSC MTS FRTA result?', a: 'A total of 8,553 candidates are provisionally shortlisted for Identity Verification: 7,565 for MTS and 988 for Havaldar, against 8,583 vacancies (MTS 7,565 + Havaldar 1,018).' },
      { q: 'What happens after the MTS FRTA result?', a: 'SSC will run the Sliding Mechanism and then Identity Verification at its Regional Offices. Physical attendance is compulsory — absent candidates are excluded from the final result. The schedule is awaited and will be announced by SSC separately.' },
      { q: 'Where do I check my MTS roll number?', a: 'Check List-I (MTS) and List-II (Havaldar) PDFs in the Results section of the official SSC website, ssc.gov.in. RailwayPrep links the official write-up PDF above; never trust roll-number lists on unofficial sites.' },
    ],
    funnel: { mockHref: '/ssc-mts', mockLabel: 'SSC MTS mock tests — 409 tests (72 free)', checkerRoute: 'tools/ssc-mts-answer-key-calculator' },
  },
  {
    id: 'delhi-police-constable-dv-advisory-2025',
    route: 'ssc-delhi-police-constable-result', detail: true,
    status: 'out', statusLabel: 'Final Result Out — 6,907 Selected, DV/Medical Schedule 23–27 Dec',
    headline: 'Delhi Police Constable (Exe) 2025 Final Result: 6,907 Selected, DV & Medical Venue Schedule 23–27 Dec 2026',
    title: 'Delhi Police Constable (Exe) 2025 Final Result: 6,907 Selected, UR Cutoff Male 87.61788, Female 71.41803',
    description: 'SSC declared the Delhi Police Constable (Executive) 2025 final result on 21 Dec 2026: 6,907 candidates provisionally selected against 7,201 vacancies (Male 4,189 + Male ESM 223 + Male ESM-Commando 139 + Female 2,356). UR cutoff: Male 87.61788, Female 71.41803. Codal formalities, DV and medical venue allocation: 23–27 Dec 2026, 7 AM, Sports Ground, New Police Lines, Kingsway Camp, Delhi (6,657 candidates called as per schedule annexures).',
    noticeDate: '2026-12-21', updatedAt: '2026-12-23', vacancy: '7,201 posts',
    officialUrl: 'https://delhipolice.gov.in/recruitments',
    officialPdfUrl: null,
    sourceNote: 'Source: SSC final result write-up No. HQ-C-3020/1/2026-C-3 dated 21 December 2026 — 6,907 provisionally selected against 7,201 vacancies, with category-wise cutoff of the last selected candidate; cross-checked with same-day result reports. The earlier Delhi Police advisory dated 17 December 2026 (delhipolice.gov.in/recruitments) asked selected candidates to stay ready for short-notice reporting at Recruitment Cell, New Police Lines, Kingsway Camp, Delhi. Confirm your roll number only in the official SSC result lists on ssc.gov.in and Delhi Police schedule notice dated 21 December 2026 (listed on delhipolice.gov.in/recruitments) calls candidates for codal formalities, DV and medical venue allocation on 23–27 December 2026 at 7:00 AM at Sports Ground, New Police Lines, Kingsway Camp, New Delhi-110009 — Annexure A (23 Dec) to E (27 Dec), 1,500 candidates each on 23–26 Dec and 657 on 27 Dec, total 6,657 called. Confirm your roll number only in the official SSC result lists on ssc.gov.in and your annexure/date in the official Delhi Police schedule.',
    quickAnswerEn: 'SSC declared the Delhi Police Constable (Executive) 2025 final result on 21 December 2026. Against 7,201 vacancies, 6,907 candidates are provisionally selected — Male 4,189, Male ESM 223, Male ESM-Commando 139 and Female 2,356 (20 female vacancies remain unfilled due to temporary-unfit cases). UR cutoff of the last selected candidate: Male 87.61788 and Female 71.41803; full category cutoff is given below. Results of 231 candidates are withheld and 45 are in sealed cover; a 15% reserve panel is kept with Delhi Police. Delhi Police has issued the schedule for codal formalities, Document Verification and allocation of medical examination venue: 23–27 December 2026, reporting 7:00 AM sharp at Sports Ground, New Police Lines, Kingsway Camp, New Delhi-110009. Annexure A candidates report on 23 Dec, B on 24 Dec, C on 25 Dec, D on 26 Dec (1,500 each: 1,000 male + 500 female) and E on 27 Dec (657: 341 male + 316 female) — 6,657 candidates called in the schedule. Bring original documents (educational, category, LMV licence for male candidates, etc.) and the prescribed forms as per the official notice. Marks will be uploaded later. SSC clarification dated 23 December 2026: the 18 pairs (36 candidates) with similar details are 1 pair of twins and 17 pairs of siblings; the top-3 candidates appeared at different centres (the roll-number prefix does not indicate the centre); the higher cutoff is due to Equipercentile normalisation; candidates with a grievance may represent within 30 days of the result. The selected total remains 6,907.',
    quickAnswerHi: 'SSC ने 21 दिसंबर 2026 को Delhi Police Constable (Executive) 2025 का final result घोषित किया। 7,201 रिक्तियों के विरुद्ध 6,907 अभ्यर्थी provisionally selected हैं — Male 4,189, Male ESM 223, Male ESM-Commando 139 और Female 2,356 (temporary-unfit मामलों के कारण 20 female रिक्तियाँ unfilled हैं)। अंतिम चयनित अभ्यर्थी का UR cutoff: Male 87.61788 और Female 71.41803; पूरा category cutoff नीचे दिया है। 231 अभ्यर्थियों का परिणाम withheld है और 45 sealed cover में हैं; 15% reserve panel Delhi Police के पास है। Delhi Police ने codal formalities, Document Verification और medical examination venue allocation का schedule जारी किया है: 23–27 दिसंबर 2026, सुबह 7:00 बजे reporting, Sports Ground, New Police Lines, Kingsway Camp, New Delhi-110009। Annexure A के अभ्यर्थी 23 Dec, B 24 Dec, C 25 Dec, D 26 Dec (प्रत्येक 1,500: 1,000 male + 500 female) और E 27 Dec (657: 341 male + 316 female) को report करेंगे — schedule में कुल 6,657 अभ्यर्थी बुलाए गए हैं। Original documents और निर्धारित forms साथ लाएँ। Marks बाद में upload होंगे। SSC का 23 दिसंबर 2026 का clarification: समान विवरण वाले 18 pairs (36 अभ्यर्थी) में 1 pair twins और 17 pairs siblings हैं; top-3 अभ्यर्थी अलग-अलग centres पर बैठे थे (roll-number prefix से centre पता नहीं चलता); cutoff अधिक होने की वजह Equipercentile normalisation है; grievance वाले अभ्यर्थी परिणाम से 30 दिनों के भीतर representation दे सकते हैं। Selected total 6,907 ही रहेगा।',
    keyDates: [
      { label: 'Final result declared', value: '21 December 2026 (SSC write-up No. HQ-C-3020/1/2026-C-3) — 6,907 provisionally selected against 7,201 vacancies', status: 'out' },
      { label: 'Selected breakup', value: 'Male 4,189 + Male ESM 223 + Male ESM-Commando 139 + Female 2,356 = 6,907; 20 female vacancies unfilled (temporary-unfit)', status: 'out' },
      { label: 'Withheld / sealed cover', value: '231 withheld, 45 sealed cover; 15% reserve panel with Delhi Police', status: 'live' },
      { label: 'DV / codal / medical venue schedule', value: '23–27 December 2026 — Annexure A: 23 Dec, B: 24 Dec, C: 25 Dec, D: 26 Dec (1,500 each), E: 27 Dec (657); total 6,657 called', status: 'out' },
      { label: 'Reporting place & time', value: 'Sports Ground, New Police Lines, Kingsway Camp, New Delhi-110009 — 7:00 AM sharp on your annexure date, with original documents and prescribed forms', status: 'out' },
      { label: 'SSC clarification', value: '23 December 2026 — 18 pairs/36 candidates (1 twins + 17 siblings), top-3 at different centres, Equipercentile normalisation behind the cutoff; grievance representation within 30 days of the result. Selected total remains 6,907', status: 'out' },
      { label: 'Marks', value: 'To be uploaded later on ssc.gov.in', status: 'expected' },
    ],
    detailTable: {
      title: 'Final result cutoff — last selected candidate (SSC write-up, 21 Dec 2026)',
      columns: ['Category', 'Male cutoff · Female cutoff'],
      rows: [
        ['UR', 'Male 87.61788 · Female 71.41803'],
        ['OBC', 'Male 79.60194 · Female 68.45926'],
        ['EWS', 'Male 78.63303 · Female 68.78350'],
        ['SC', 'Male 70.65167 · Female 63.24835'],
        ['ST', 'Male 68.85587 · Female 60.11983'],
        ['Selected total', '6,907 provisionally selected against 7,201 vacancies (Male 4,189 + Male ESM 223 + Male ESM-Commando 139 + Female 2,356)'],
      ],
      note: 'Cutoff is of the last selected candidate in each category as per the SSC final result write-up dated 21 December 2026. Confirm your roll number only in the official SSC result lists on ssc.gov.in. Keep originals ready for DME/reporting: photo ID + admit card, Class 12 marksheet/certificate, category certificate, valid LMV driving licence where required, NCC/sports originals if bonus marks were claimed, and recent photographs — follow the exact document list in the official advisory on delhipolice.gov.in/recruitments.',
    },
    faqs: [
      { q: 'What did SSC clarify on 23 December 2026 about the Delhi Police Constable result?', a: 'SSC clarified that the 18 pairs (36 candidates) with similar details are 1 pair of twins and 17 pairs of siblings, the top-3 candidates appeared at different centres (the roll-number prefix does not indicate the centre), and the higher cutoff is due to Equipercentile normalisation. Candidates with a grievance may represent within 30 days of the result. The selected total remains 6,907 against 7,201 vacancies.' },
      { q: 'Is the Delhi Police Constable (Exe) 2025 final result out?', a: 'Yes. SSC declared the final result on 21 December 2026: 6,907 candidates are provisionally selected against 7,201 vacancies (Male 4,189, Male ESM 223, Male ESM-Commando 139, Female 2,356). UR cutoff is Male 87.61788 and Female 71.41803. The next stage is the Detailed Medical Examination (DME) by Delhi Police.' },
      { q: 'What is the Delhi Police Constable 2025 final cutoff?', a: 'Last-selected cutoff: Male — UR 87.61788, OBC 79.60194, EWS 78.63303, SC 70.65167, ST 68.85587. Female — UR 71.41803, EWS 68.78350, OBC 68.45926, SC 63.24835, ST 60.11983. The full table is given above.' },
      { q: 'When and where is Delhi Police Constable DV / medical reporting?', a: 'Delhi Police schedule notice dated 21 December 2026: codal formalities, Document Verification and medical venue allocation on 23–27 December 2026, reporting 7:00 AM sharp at Sports Ground, New Police Lines, Kingsway Camp, New Delhi-110009. Annexure A reports 23 Dec, B 24 Dec, C 25 Dec, D 26 Dec (1,500 each) and E 27 Dec (657) — 6,657 candidates called. Check your annexure/date in the official schedule on delhipolice.gov.in/recruitments and bring original documents and prescribed forms.' },
    ],
    funnel: { mockHref: '/ssc-delhi-police-constable', mockLabel: 'Delhi Police Constable mock tests — 383 tests (60 free)', checkerRoute: 'tools/ssc-delhi-police-constable-answer-key-calculator' },
  },
  {
    id: 'ssc-stenographer-cbe-result-2026',
    route: 'ssc-stenographer-result', detail: true,
    status: 'out', statusLabel: 'CBE Result Out — Skill Test Jan 2027 (Tentative)',
    headline: 'SSC Stenographer Grade C & D 2026 Result: Grade C 5,744 and Grade D 18,666 Qualified for Skill Test',
    title: 'SSC Stenographer Result 2026: Grade C 5,744, Grade D 18,666 Qualified, Category Cutoff',
    description: 'SSC declared the Stenographer Grade C & D 2026 Computer Based Examination result on 23 Dec 2026: 5,744 candidates provisionally qualified for the Grade C Skill Test and 18,666 for the Grade D Skill Test. Grade C UR cutoff 153.35840, Grade D UR cutoff 141.94729. Skill Test tentatively in the last week of January 2027.',
    noticeDate: '2026-12-23', updatedAt: '2026-12-23', vacancy: null,
    officialUrl: SSC_HOME,
    officialPdfUrl: null,
    sourceNote: 'Source: SSC Stenographer Grade C & D 2026 CBE result write-up File No. E/13/2026-C-2 dated 23 December 2026 (ssc.gov.in) — Grade C 5,744 and Grade D 18,666 provisionally qualified for the Skill Test; 5 candidates withheld, 1 cancelled and 27 debarred candidates not processed. Final answer key and marks will be uploaded in due course. Confirm your roll number only in the official result lists on ssc.gov.in.',
    quickAnswerEn: 'SSC declared the Stenographer Grade C & D 2026 Computer Based Examination (CBE) result on 23 December 2026. A total of 5,744 candidates are provisionally qualified for the Grade C Skill Test and 18,666 for the Grade D Skill Test. Grade C cutoff: UR/OBC/EWS 153.35840, SC 144.48840, ST 140.86314. Grade D cutoff: UR 141.94729, OBC 139.82898, EWS 133.67596, SC 126.18490, ST 105.24694. The Skill Test is tentatively scheduled in the last week of January 2027. Final answer key and marks will be uploaded in due course on ssc.gov.in.',
    quickAnswerHi: 'SSC ने 23 दिसंबर 2026 को Stenographer Grade C & D 2026 Computer Based Examination (CBE) परिणाम घोषित किया। कुल 5,744 अभ्यर्थी Grade C Skill Test और 18,666 अभ्यर्थी Grade D Skill Test के लिए provisionally qualified हैं। Grade C cutoff: UR/OBC/EWS 153.35840, SC 144.48840, ST 140.86314। Grade D cutoff: UR 141.94729, OBC 139.82898, EWS 133.67596, SC 126.18490, ST 105.24694। Skill Test tentatively जनवरी 2027 के अंतिम सप्ताह में होगा। Final answer key और marks ssc.gov.in पर due course में upload होंगे।',
    keyDates: [
      { label: 'CBE result declared', value: '23 December 2026 (SSC write-up File No. E/13/2026-C-2)', status: 'out' },
      { label: 'Qualified for Skill Test', value: 'Grade C: 5,744 · Grade D: 18,666 (provisionally qualified)', status: 'out' },
      { label: 'Skill Test', value: 'Tentatively last week of January 2027', status: 'expected' },
      { label: 'Final answer key & marks', value: 'To be uploaded in due course on ssc.gov.in', status: 'expected' },
    ],
    detailTable: {
      title: 'Stenographer Grade C & D 2026 CBE cutoff (SSC write-up, 23 Dec 2026)',
      columns: ['Category', 'Grade C cutoff · Grade D cutoff'],
      rows: [
        ['UR', 'Grade C 153.35840 · Grade D 141.94729'],
        ['OBC', 'Grade C 153.35840 · Grade D 139.82898'],
        ['EWS', 'Grade C 153.35840 · Grade D 133.67596'],
        ['SC', 'Grade C 144.48840 · Grade D 126.18490'],
        ['ST', 'Grade C 140.86314 · Grade D 105.24694'],
        ['Qualified total', 'Grade C 5,744 · Grade D 18,666 provisionally qualified for Skill Test'],
      ],
      note: 'Cutoff is as per the SSC result write-up dated 23 December 2026. 5 candidates are withheld, 1 is cancelled and 27 debarred candidates were not processed. Confirm your roll number only in the official result lists on ssc.gov.in.',
    },
    faqs: [
      { q: 'How many candidates qualified in SSC Stenographer 2026 CBE result?', a: 'SSC declared the result on 23 December 2026: 5,744 candidates are provisionally qualified for the Grade C Skill Test and 18,666 for the Grade D Skill Test.' },
      { q: 'What is the SSC Stenographer 2026 cutoff?', a: 'Grade C: UR/OBC/EWS 153.35840, SC 144.48840, ST 140.86314. Grade D: UR 141.94729, OBC 139.82898, EWS 133.67596, SC 126.18490, ST 105.24694. The full table is given above.' },
      { q: 'When is the SSC Stenographer Skill Test?', a: 'The Skill Test is tentatively scheduled in the last week of January 2027. SSC will announce the exact schedule separately on ssc.gov.in.' },
    ],
    funnel: { mockHref: '/ssc-stenographer', mockLabel: 'SSC Stenographer mock tests', checkerRoute: 'tools/ssc-stenographer-answer-key-calculator' },
  },
  {
    id: 'ssc-jht-paper1-result-2026',
    route: 'ssc-jht-result', detail: true,
    status: 'out', statusLabel: 'Paper-I Result Out',
    headline: 'SSC JHT / CHTE 2026 Paper-I Result: 2,488 Shortlisted for Paper-II, UR Cutoff 129.058',
    title: 'SSC JHT Result 2026 Paper-I: 2,488 Shortlisted for Paper-II, Category Cutoff',
    description: 'SSC declared the Junior Hindi Translator / CHTE 2026 Paper-I result on 17 Dec 2026: 2,488 candidates shortlisted for Paper-II (descriptive) out of 6,021 who appeared. UR cutoff 129.058, OBC 123.196, EWS 116.622, SC 105.763, ST 95.515. Paper-II date awaited.',
    noticeDate: '2026-12-17', updatedAt: '2026-12-18', vacancy: null,
    officialUrl: SSC_HOME,
    officialPdfUrl: null,
    sourceNote: 'Source: SSC notice HQ-C11017/3/2026-C-1 (E-15759) dated 17 December 2026 (ssc.gov.in, Results → CHT tab). Paper-II date has not been announced yet.',
    quickAnswerEn: 'SSC declared the Junior Hindi Translator (JHT) / CHTE 2026 Paper-I result on 17 December 2026. Of 6,021 candidates who appeared, 2,488 are shortlisted for Paper-II (descriptive). Category cutoffs: UR 129.058, OBC 123.196, EWS 116.622, SC 105.763 and ST 95.515. The Paper-II exam date is awaited.',
    quickAnswerHi: 'SSC ने 17 दिसंबर 2026 को Junior Hindi Translator (JHT) / CHTE 2026 Paper-I परिणाम घोषित किया। 6,021 अभ्यर्थियों में से 2,488 Paper-II (descriptive) के लिए शॉर्टलिस्ट हुए हैं। Category cutoff: UR 129.058, OBC 123.196, EWS 116.622, SC 105.763 और ST 95.515। Paper-II परीक्षा तिथि awaited है।',
    keyDates: [
      { label: 'Paper-I result', value: 'Declared 17 December 2026 — 2,488 shortlisted for Paper-II', status: 'out' },
      { label: 'Paper-II (descriptive) date', value: 'Awaited — not announced yet', status: 'expected' },
    ],
    detailTable: {
      title: 'JHT / CHTE 2026 Paper-I cutoff (SSC notice, 17 Dec 2026)',
      columns: ['Category', 'Cutoff marks'],
      rows: [
        ['UR', '129.058'],
        ['OBC', '123.196'],
        ['EWS', '116.622'],
        ['SC', '105.763'],
        ['ST', '95.515'],
      ],
      note: 'Confirm your roll number in the official result PDF on ssc.gov.in (Results → CHT tab).',
    },
    faqs: [
      { q: 'How many candidates are shortlisted in SSC JHT Paper-I result 2026?', a: 'SSC shortlisted 2,488 candidates for Paper-II (descriptive) out of 6,021 who appeared in Paper-I. The UR cutoff is 129.058.' },
      { q: 'When is SSC JHT Paper-II?', a: 'The Paper-II date is awaited. SSC has not announced it yet; check the official notice board on ssc.gov.in for the schedule.' },
    ],
    funnel: { mockHref: '/ssc-updates', mockLabel: 'Latest SSC Updates', checkerRoute: null },
  },
  {
    id: 'ssc-si-answer-key-closed-2026',
    route: 'ssc-updates', detail: false,
    status: 'closed', statusLabel: 'Challenge Window Closed — Result Awaited',
    headline: 'SSC SI Delhi Police & CAPFs 2026: Answer Key Challenge Window Closed, Result Awaited',
    title: 'SSC SI Delhi Police & CAPFs 2026 Answer Key Challenge Closed, Result Awaited',
    description: 'SSC SI in Delhi Police & CAPFs 2026 Paper-I tentative answer key challenge window closed on 18 Dec 2026 at 6 PM. Result awaited; no official date announced.',
    noticeDate: '2026-12-18', updatedAt: '2026-12-18', vacancy: '1,871 vacancies',
    officialUrl: SSC_HOME, officialPdfUrl: null,
    sourceNote: 'Source: SSC notice E/37/2026-C-2 dated 15 December 2026 (ssc.gov.in).',
    quickAnswerEn: 'The tentative answer key challenge window for SSC Sub-Inspector in Delhi Police & CAPFs 2026 Paper-I (1,871 vacancies) closed on 18 December 2026 at 6:00 PM; the response sheet is also no longer available. The Paper-I result is awaited and SSC has not announced an official date yet.',
    quickAnswerHi: 'SSC Sub-Inspector Delhi Police & CAPFs 2026 Paper-I (1,871 रिक्तियाँ) की tentative answer key challenge window 18 दिसंबर 2026 शाम 6 बजे बंद हो गई; response sheet भी अब उपलब्ध नहीं है। Paper-I परिणाम awaited है और SSC ने अभी कोई आधिकारिक तिथि घोषित नहीं की है।',
    keyDates: [
      { label: 'Answer key challenge window', value: 'Closed 18 December 2026, 6:00 PM', status: 'closed' },
      { label: 'Paper-I result', value: 'Awaited — no official date announced', status: 'expected' },
    ],
    faqs: [],
    funnel: { mockHref: '/ssc-updates', mockLabel: 'Latest SSC Updates', checkerRoute: null },
  },
  {
    id: 'ssc-chsl-tier1-running-2026',
    route: 'ssc-chsl', detail: false,
    status: 'live', statusLabel: 'Tier-I Exam Running',
    headline: 'SSC CHSL 2026 Tier-I Exam Running (3–31 Dec) — Answer Key & Result After Exam Ends',
    title: 'SSC CHSL 2026 Tier-I Exam Running 3–31 December, Result After Exam',
    description: 'SSC CHSL 2026 Tier-I exam is running from 3 to 31 December 2026. Answer key and result will come after the exam ends; no new notice as of 18 Dec 2026.',
    noticeDate: '2026-12-03', updatedAt: '2026-12-18', vacancy: null,
    officialUrl: SSC_HOME, officialPdfUrl: null,
    sourceNote: 'Source: SSC official exam schedule (ssc.gov.in), checked 18 December 2026.',
    quickAnswerEn: 'The SSC CHSL 2026 Tier-I exam is running from 3 to 31 December 2026. The tentative answer key and Tier-I result will be released only after the exam ends; there is no new SSC notice on this as of 18 December 2026.',
    quickAnswerHi: 'SSC CHSL 2026 Tier-I परीक्षा 3 से 31 दिसंबर 2026 तक चल रही है। Tentative answer key और Tier-I परिणाम परीक्षा समाप्त होने के बाद ही आएँगे; 18 दिसंबर 2026 तक इस पर कोई नया SSC notice नहीं है।',
    keyDates: [
      { label: 'Tier-I exam', value: '3–31 December 2026 (running)', status: 'live' },
      { label: 'Answer key & result', value: 'After the exam ends — no official date yet', status: 'expected' },
    ],
    faqs: [],
    funnel: { mockHref: '/ssc-chsl', mockLabel: 'SSC CHSL mock tests — 1,261 tests (205 free)', checkerRoute: 'tools/ssc-chsl-answer-key-calculator' },
  },
  {
    id: 'ssc-cgl-tier1-result-awaited-2026',
    route: 'ssc-cgl-tier-1', detail: false,
    status: 'awaited', statusLabel: 'Result Awaited',
    headline: 'SSC CGL 2026 Tier-I Result Awaited — No Official Date Announced',
    title: 'SSC CGL 2026 Tier-I Result Awaited, No Official Date',
    description: 'SSC CGL 2026 Tier-I result is awaited. Exam held 30 Sep–28 Oct 2026, answer key released 4 Nov, challenge window closed 7 Nov. SSC has not announced an official result date.',
    noticeDate: '2026-11-04', updatedAt: '2026-12-18', vacancy: null,
    officialUrl: SSC_HOME, officialPdfUrl: null,
    sourceNote: 'Source: SSC official notice board (ssc.gov.in), checked 18 December 2026 — no result notice yet.',
    quickAnswerEn: 'The SSC CGL 2026 Tier-I result is awaited. The exam was held from 30 September to 28 October 2026, the tentative answer key came on 4 November and the challenge window closed on 7 November 2026. SSC has not announced an official result date — any expected date elsewhere is a guess.',
    quickAnswerHi: 'SSC CGL 2026 Tier-I परिणाम awaited है। परीक्षा 30 सितंबर से 28 अक्टूबर 2026 तक हुई, tentative answer key 4 नवंबर को आई और challenge window 7 नवंबर 2026 को बंद हुई। SSC ने कोई आधिकारिक परिणाम तिथि घोषित नहीं की है — कहीं और बताई गई expected date केवल अनुमान है।',
    keyDates: [
      { label: 'Tier-I result', value: 'Awaited — no official date announced', status: 'expected' },
      { label: 'Answer key challenge', value: 'Closed 7 November 2026', status: 'closed' },
    ],
    faqs: [],
    funnel: { mockHref: '/ssc-cgl-tier-1', mockLabel: 'SSC CGL Tier-I mock tests — 498 tests (77 free)', checkerRoute: 'tools/ssc-cgl-answer-key-calculator' },
  },
  {
    id: 'ssc-gd-2027-notification-awaited',
    route: 'ssc-gd', detail: false,
    status: 'awaited', statusLabel: 'Notification Awaited',
    headline: 'SSC GD Constable 2027 Notification Awaited — Not Released Yet',
    title: 'SSC GD Constable 2027 Notification Awaited, Not Out Yet',
    description: 'SSC GD Constable 2027 notification has not been released as of 18 Dec 2026. The 25,487 vacancies belong to the previous 2026 cycle, not 2027. Applications are not open.',
    noticeDate: '2026-12-18', updatedAt: '2026-12-18', vacancy: null,
    officialUrl: SSC_HOME, officialPdfUrl: null,
    sourceNote: 'Source: SSC official notice board (ssc.gov.in), checked 18 December 2026 — no GD 2027 notification yet.',
    quickAnswerEn: 'The SSC GD Constable 2027 notification has not been released yet (checked 18 December 2026) and applications are not open. The 25,487 vacancy figure circulating online belongs to the previous 2026 cycle — it is not the 2027 vacancy. RailwayPrep will update this page when SSC publishes the official notification.',
    quickAnswerHi: 'SSC GD Constable 2027 notification अभी जारी नहीं हुआ है (18 दिसंबर 2026 को जाँच) और आवेदन शुरू नहीं हुए हैं। ऑनलाइन चल रहा 25,487 रिक्तियों का आंकड़ा पिछले 2026 cycle का है — यह 2027 की रिक्ति नहीं है। SSC के आधिकारिक notification आते ही यह पृष्ठ अपडेट होगा।',
    keyDates: [
      { label: 'GD 2027 notification', value: 'Awaited — not released yet', status: 'expected' },
      { label: 'Apply online', value: 'Not open', status: 'expected' },
    ],
    faqs: [],
    funnel: { mockHref: '/ssc-gd', mockLabel: 'SSC GD mock tests — 965 tests (121 free)', checkerRoute: 'tools/ssc-gd-answer-key-calculator' },
  },
  {
    id: 'ssc-mts-2026-notification-awaited',
    route: 'ssc-mts', detail: false,
    status: 'awaited', statusLabel: 'Notification Awaited',
    headline: 'SSC MTS & Havaldar 2026 Notification Awaited — Not Released Yet',
    title: 'SSC MTS & Havaldar 2026 Notification Awaited, Not Out Yet',
    description: 'SSC MTS & Havaldar 2026 notification has not been released as of 18 Dec 2026; the calendar date was postponed and no new date is announced. Applications are not open.',
    noticeDate: '2026-12-18', updatedAt: '2026-12-18', vacancy: null,
    officialUrl: SSC_HOME, officialPdfUrl: null,
    sourceNote: 'Source: SSC official notice board (ssc.gov.in), checked 18 December 2026 — no MTS 2026 notification yet.',
    quickAnswerEn: 'The SSC MTS & Havaldar 2026 notification has not been released yet (checked 18 December 2026). The earlier calendar date was postponed and SSC has not announced a new date; applications are not open. Meanwhile, the MTS & Havaldar 2025 FRTA result is out — see the SSC MTS result page.',
    quickAnswerHi: 'SSC MTS & Havaldar 2026 notification अभी जारी नहीं हुआ है (18 दिसंबर 2026 को जाँच)। पहले की calendar तिथि postponed हुई थी और SSC ने नई तिथि घोषित नहीं की है; आवेदन शुरू नहीं हुए हैं। इस बीच MTS & Havaldar 2025 FRTA परिणाम जारी हो चुका है — SSC MTS result पृष्ठ देखें।',
    keyDates: [
      { label: 'MTS 2026 notification', value: 'Awaited — not released yet', status: 'expected' },
      { label: 'Apply online', value: 'Not open', status: 'expected' },
    ],
    faqs: [],
    funnel: { mockHref: '/ssc-mts', mockLabel: 'SSC MTS mock tests — 409 tests (72 free)', checkerRoute: 'tools/ssc-mts-answer-key-calculator' },
  },
  {
    id: 'ssc-je-result-awaited-2026',
    route: 'ssc-updates', detail: false,
    status: 'awaited', statusLabel: 'Results Awaited',
    headline: 'SSC JE 2026 Paper-I Result Awaited',
    title: 'SSC JE 2026 Paper-I Result Awaited',
    description: 'SSC JE 2026 Paper-I result is awaited as of 23 Dec 2026. No official result date announced. SSC Stenographer Grade C&D 2026 CBE result was declared on 23 Dec 2026.',
    noticeDate: '2026-12-23', updatedAt: '2026-12-23', vacancy: null,
    officialUrl: SSC_HOME, officialPdfUrl: null,
    sourceNote: 'Source: SSC official notice board (ssc.gov.in), checked 23 December 2026.',
    quickAnswerEn: 'The SSC JE 2026 Paper-I result is awaited as of 23 December 2026 and SSC has not announced an official result date. The SSC Stenographer Grade C&D 2026 CBE result was declared on 23 December 2026 — see the SSC Stenographer result page.',
    quickAnswerHi: 'SSC JE 2026 Paper-I परिणाम 23 दिसंबर 2026 तक awaited है और SSC ने कोई आधिकारिक परिणाम तिथि घोषित नहीं की है। SSC Stenographer Grade C&D 2026 CBE परिणाम 23 दिसंबर 2026 को घोषित हो गया है — SSC Stenographer result पृष्ठ देखें।',
    keyDates: [
      { label: 'JE 2026 Paper-I result', value: 'Awaited', status: 'expected' },
    ],
    faqs: [],
    funnel: { mockHref: '/ssc-updates', mockLabel: 'Latest SSC Updates', checkerRoute: null },
  },
];

export const LATEST_SSC_UPDATES = [...SSC_UPDATES].sort((a, b) =>
  String(b.noticeDate).localeCompare(String(a.noticeDate)) || String(b.updatedAt).localeCompare(String(a.updatedAt))
);

export function getSscUpdate(routeKey = '') {
  const k = String(routeKey || '').toLowerCase().replace(/^hi\//, '');
  return SSC_UPDATES.find((u) => u.detail && u.route === k) || null;
}

export function isSscUpdateRoute(routeKey = '') {
  const k = String(routeKey || '').toLowerCase().replace(/^hi\//, '');
  return k === 'ssc-updates' || Boolean(getSscUpdate(k));
}

// llms.txt lines — SSC section only, kept separate from Railway updates.
export function sscUpdatesLlmsLines() {
  const lines = [
    '## Latest SSC updates (checked 23 December 2026, official SSC / Delhi Police sources only; SSC is a separate section from Railway updates)',
    '- [Latest SSC Updates](https://railwayprep.com/ssc-updates): All current official SSC updates in one place — Stenographer Grade C&D CBE result (Grade C 5,744, Grade D 18,666 qualified), Delhi Police Constable final result (6,907 selected, SSC clarification 23 Dec), MTS & Havaldar FRTA result, JHT Paper-I result and awaited-result status. Hindi version: https://railwayprep.com/hi/ssc-updates',
  ];
  for (const u of LATEST_SSC_UPDATES) {
    const url = u.detail ? `https://railwayprep.com/${u.route}` : 'https://railwayprep.com/ssc-updates';
    lines.push(`- [${u.headline}](${url}): ${u.quickAnswerEn} Last checked ${SSC_UPDATES_VERIFIED_ON}. Official source: ${u.officialUrl}`);
  }
  return lines;
}
