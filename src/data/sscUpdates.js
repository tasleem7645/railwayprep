// Single source of truth for SSC OFFICIAL UPDATES (18 Dec 2026).
// SSC stays fully separate from Railway updates — this file feeds only
// the SSC section (/ssc-updates and SSC result pages), never the
// Railway Latest Updates page.
//
// Honesty rules: only official SSC / Delhi Police sources. Tentative
// allocation is never called final selection, an awaited result is
// never shown as out, and old-cycle vacancy numbers are never shown
// as a new notification.

export const SSC_UPDATES_VERIFIED_ON = '18 December 2026';
export const SSC_UPDATES_VERIFIED_ISO = '2026-12-18';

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
    status: 'expected', statusLabel: 'Final Result Awaited — DV Advisory Out',
    headline: 'Delhi Police Constable (Exe) 2025: Final Result Awaited, DV Reporting Advisory — Keep Documents Ready',
    title: 'Delhi Police Constable (Exe) 2025 Result & DV Advisory: 7,201 Posts, Kingsway Camp Reporting',
    description: 'Delhi Police Constable (Executive) 2025 final result (7,201 posts) is awaited — not out yet. As per the Delhi Police advisory dated 17 Dec 2026, provisionally selected candidates will report at Recruitment Cell, New Police Lines, Kingsway Camp, Delhi at short notice, with 3–4 days stay and original documents ready.',
    noticeDate: '2026-12-17', updatedAt: '2026-12-18', vacancy: '7,201 posts',
    officialUrl: 'https://delhipolice.gov.in/recruitments',
    officialPdfUrl: null,
    sourceNote: 'Source: Delhi Police recruitment advisory dated 17 December 2026 (delhipolice.gov.in/recruitments). The final result is awaited from SSC — it is not out yet. Follow only the official Delhi Police and SSC websites for the result and reporting schedule.',
    quickAnswerEn: 'The Delhi Police Constable (Executive) 2025 final result for 7,201 posts is awaited — it is not out yet. As per the Delhi Police advisory dated 17 December 2026, provisionally selected candidates will have to report to the Recruitment Cell, New Police Lines, Kingsway Camp, Delhi at short notice for document verification, with a possible 3–4 day stay. Keep all original documents ready now so short-notice reporting does not catch you unprepared.',
    quickAnswerHi: 'Delhi Police Constable (Executive) 2025 का final result (7,201 पद) awaited है — अभी जारी नहीं हुआ है। 17 दिसंबर 2026 की Delhi Police advisory के अनुसार, provisionally selected अभ्यर्थियों को document verification के लिए Recruitment Cell, New Police Lines, Kingsway Camp, Delhi में short notice पर report करना होगा, जहाँ 3–4 दिन रुकना पड़ सकता है। सभी original documents अभी से तैयार रखें।',
    keyDates: [
      { label: 'Final result', value: 'Awaited from SSC — not out yet (7,201 posts)', status: 'expected' },
      { label: 'DV advisory', value: 'Delhi Police advisory dated 17 December 2026', status: 'out' },
      { label: 'Reporting place (after selection)', value: 'Recruitment Cell, New Police Lines, Kingsway Camp, Delhi — at short notice', status: 'expected' },
      { label: 'Stay preparation', value: 'Be ready for a 3–4 day stay in Delhi', status: 'expected' },
    ],
    detailTable: {
      title: 'DV document checklist — keep originals ready',
      columns: ['Document', 'What to keep ready'],
      rows: [
        ['Photo ID + admit card', 'Original government photo ID and exam admit card'],
        ['Education certificates', 'Class 12 marksheet and certificate (originals + photocopies)'],
        ['Category certificate', 'SC/ST/OBC/EWS certificate in the prescribed format, if applicable'],
        ['Driving licence', 'Valid LMV driving licence where required for the post'],
        ['NCC / sports certificates', 'Originals if you claimed bonus marks'],
        ['Photographs', 'Recent passport-size photographs'],
        ['Character / domicile', 'As specified in the official advisory list on delhipolice.gov.in'],
      ],
      note: 'This is a preparation checklist. The exact 18-item document list is in the official advisory on delhipolice.gov.in/recruitments — follow that list for reporting.',
    },
    faqs: [
      { q: 'Is the Delhi Police Constable (Exe) 2025 final result out?', a: 'No. The final result for 7,201 posts is awaited from SSC. The 17 December 2026 Delhi Police advisory only asks candidates to stay ready for short-notice document verification reporting at Kingsway Camp, Delhi.' },
      { q: 'Where will Delhi Police Constable DV reporting happen?', a: 'Provisionally selected candidates will report to the Recruitment Cell, New Police Lines, Kingsway Camp, Delhi, at short notice, and should be prepared for a 3–4 day stay with all original documents.' },
    ],
    funnel: { mockHref: '/ssc-delhi-police-constable', mockLabel: 'Delhi Police Constable mock tests — 383 tests (60 free)', checkerRoute: 'tools/ssc-delhi-police-constable-answer-key-calculator' },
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
    id: 'ssc-stenographer-je-result-awaited-2026',
    route: 'ssc-updates', detail: false,
    status: 'awaited', statusLabel: 'Results Awaited',
    headline: 'SSC Stenographer C&D 2026 & SSC JE 2026 Paper-I Results Awaited',
    title: 'SSC Stenographer & JE 2026 Results Awaited',
    description: 'SSC Stenographer Grade C&D 2026 result and SSC JE 2026 Paper-I result are awaited as of 18 Dec 2026. No official result dates announced.',
    noticeDate: '2026-12-18', updatedAt: '2026-12-18', vacancy: null,
    officialUrl: SSC_HOME, officialPdfUrl: null,
    sourceNote: 'Source: SSC official notice board (ssc.gov.in), checked 18 December 2026.',
    quickAnswerEn: 'The SSC Stenographer Grade C&D 2026 result (CBE held 9–15 September 2026, answer key 23 September; skill test after the result) and the SSC JE 2026 Paper-I result are both awaited as of 18 December 2026. SSC has not announced official result dates for either.',
    quickAnswerHi: 'SSC Stenographer Grade C&D 2026 परिणाम (CBE 9–15 सितंबर 2026, answer key 23 सितंबर; skill test परिणाम के बाद) और SSC JE 2026 Paper-I परिणाम दोनों 18 दिसंबर 2026 तक awaited हैं। SSC ने दोनों के लिए कोई आधिकारिक परिणाम तिथि घोषित नहीं की है।',
    keyDates: [
      { label: 'Stenographer C&D 2026 result', value: 'Awaited', status: 'expected' },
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
    '## Latest SSC updates (checked 18 December 2026, official SSC / Delhi Police sources only; SSC is a separate section from Railway updates)',
    '- [Latest SSC Updates](https://railwayprep.com/ssc-updates): All current official SSC updates in one place — MTS & Havaldar FRTA result, Delhi Police Constable DV advisory, JHT Paper-I result and awaited-result status. Hindi version: https://railwayprep.com/hi/ssc-updates',
  ];
  for (const u of LATEST_SSC_UPDATES) {
    const url = u.detail ? `https://railwayprep.com/${u.route}` : 'https://railwayprep.com/ssc-updates';
    lines.push(`- [${u.headline}](${url}): ${u.quickAnswerEn} Last checked ${SSC_UPDATES_VERIFIED_ON}. Official source: ${u.officialUrl}`);
  }
  return lines;
}
