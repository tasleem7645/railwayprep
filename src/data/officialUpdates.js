// Single source of truth for OFFICIAL RAILWAY UPDATES (21 Dec 2026).
//
// One entry here drives: the status block on the corresponding exam page,
// SEO title/meta, static crawlable HTML, FAQ + Article schema
// (dateModified), sitemap lastmod, llms.txt entries, the central
// /railway-updates page, the homepage Notice Board slide and the
// Telegram post draft link mapping.
//
// Honesty rules (user standing rule, 18 Dec 2026):
// - Only official RRB / RRC sources. Third-party sites are leads only.
// - A number/count/date that was not verified from an official notice
//   is NOT written here. "Expected" stays labelled expected, never "out".
// - Expired windows are labelled Closed, never shown as live.
// - Circulating exception (user order, 18 Dec 2026): an item may carry
//   status 'circulating' ONLY with a clear "circulating notice, official
//   confirmation awaited" label everywhere it renders. It must never read
//   as an official notification, and no apply dates/cutoffs are invented.
//   circulatingNoticeUrl points to the circulating copy/source page and
//   is labelled as such — it is never called an official PDF.
// - officialPdfUrl is set only for PDFs taken from the official RRB
//   website (rrb.indianrailways.gov.in, via the official notice radar
//   cache). Where the PDF was not directly verified, officialUrl points
//   to the official RRB portal instead — never a third-party PDF.

export const OFFICIAL_UPDATES_VERIFIED_ON = '23 December 2026';
export const OFFICIAL_UPDATES_VERIFIED_ISO = '2026-12-23';

const RRB_HOME = 'https://rrb.indianrailways.gov.in/';

// Cycle label per exam — titles use this instead of a hardcoded year, so
// January 2027 does not make every title stale. RPF is the 2024 cycle.
export const EXAM_CYCLE = {
  ntpc: { cen: '06/2026 & 07/2026', year: '2026', applyClosed: true, applyClosedLabel: 'Applications closed (Graduate 6 Nov 2026, Undergraduate 13 Nov 2026)' },
  alp: { cen: '01/2026', year: '2026', applyClosed: true, applyClosedLabel: 'Applications closed (14 June 2026)' },
  'group-d': { cen: '09/2025', year: '2025', applyClosed: true, applyClosedLabel: 'Applications closed (2 March 2026)' },
  rpf: { cen: '01/2024 & 02/2024', year: '2024', applyClosed: true, applyClosedLabel: 'No new RPF notification is open. The last cycle was CEN 01/2024 (SI) & CEN 02/2024 (Constable).' },
  technician: { cen: '02/2026', year: '2026', applyClosed: true, applyClosedLabel: 'Applications closed (29 July 2026)' },
  je: { cen: '04/2026', year: '2026', applyClosed: true, applyClosedLabel: 'Applications closed (13 September 2026)' },
  paramedical: { cen: '05/2026', year: '2026', applyClosed: true, applyClosedLabel: 'Applications closed for CEN 05/2026' },
  'station-master': { cen: '08/2026', year: '2026', applyClosed: true, applyClosedLabel: 'Applications closed (25 November 2026); correction window closed 7 December 2026' },
  ministerial: { cen: '09/2026', year: '2026', applyClosed: true, applyClosedLabel: 'Applications closed (4 December 2026); correction window closed 16 December 2026' },
  'section-controller': { cen: '03/2026', year: '2026', applyClosed: true, applyClosedLabel: 'Applications closed for CEN 03/2026' },
};

export const OFFICIAL_UPDATES = [
  {
    id: 'group-d-level1-35600-circulating-2026',
    examKey: 'group-d', kind: 'vacancy', route: 'rrb-group-d-vacancy',
    group: 'Vacancies & Apply', cen: 'Awaited', status: 'circulating', statusLabel: 'Vacancies Approved — CEN Awaited',
    headline: 'RRB Group D 35,600 Vacancies Approved by Railway Board, Official CEN Awaited',
    title: 'RRB Group D 35,600 Vacancies 2026: Approved, CEN & Apply Dates Awaited, CCAA Rule Changed',
    description: 'A circulating Railway Board letter (No. E(MPP)/2026/20/8, dated 18 Dec 2026) approves 35,600 Level-1 (Group D) vacancies in 15 categories — Track Maintainer 14,000, Pointsman-B 12,000, Assistant S&T 3,000. This is not the official notification: the CEN and apply dates are awaited on the official RRB website.',
    noticeDate: '2026-12-18', updatedAt: '2026-12-19', vacancy: '35,600 posts (approved, CEN awaited)',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    circulatingNoticeUrl: 'https://www.sarkariexam.com/wp-content/uploads/2026/12/Approved-vacancies-of-Level-1-for-2026.pdf',
    circulatingNoticeLabel: 'Circulating notice PDF (official CEN awaited)',
    sourceNote: 'Circulating notice: Railway Board letter No. E(MPP)/2026/20/8 dated 18 December 2026, approving 35,600 Level-1 vacancies, is circulating online. This is an internal vacancy-approval letter, NOT the official recruitment notification — no CEN number or apply dates have been published on the official RRB website (rrb.indianrailways.gov.in) yet. RailwayPrep will update this page the moment the official CEN appears. Do not pay any website or person for this form.',
    quickAnswerEn: 'A Railway Board letter (No. E(MPP)/2026/20/8, dated 18 December 2026) approving 35,600 Level-1 (Group D) vacancies in 15 categories is circulating online — the biggest categories are Track Maintainer Grade-IV (14,000), Pointsman-B (12,000) and Assistant S&T (3,000). This is a circulating vacancy-approval letter, not the official notification: the CEN number, eligibility and apply dates are still awaited on the official RRB website, and applications are not open yet.',
    quickAnswerHi: '35,600 Level-1 (Group D) रिक्तियों को मंज़ूरी देने वाला Railway Board पत्र (No. E(MPP)/2026/20/8, दिनांक 18 दिसंबर 2026) ऑनलाइन circulate हो रहा है — सबसे बड़ी categories हैं Track Maintainer Grade-IV (14,000), Pointsman-B (12,000) और Assistant S&T (3,000)। यह एक circulating vacancy-approval पत्र है, आधिकारिक notification नहीं: CEN नंबर, eligibility और आवेदन तिथियाँ अभी आधिकारिक RRB वेबसाइट पर awaited हैं और आवेदन अभी शुरू नहीं हुए हैं।',
    keyDates: [
      { label: 'Circulating letter', value: 'Railway Board letter No. E(MPP)/2026/20/8, dated 18 December 2026 (circulating copy — official CEN awaited)', status: 'expected' },
      { label: 'Total vacancies (circulating)', value: '35,600 Level-1 posts in 15 categories', status: 'expected' },
      { label: 'Official CEN / notification', value: 'Awaited — not published on the official RRB website yet', status: 'expected' },
      { label: 'Apply online dates', value: 'Not announced. Applications are not open yet — do not pay anyone for this form', status: 'expected' },
      { label: 'CCAA rule change (RBE 111/2026)', value: 'Railway Board letter RBE No. 111/2026 dated 18 Dec 2026: 20% horizontal reservation merit for Course Completed Act Apprentices will be based only on CBT marks; NAC certificate must be in hand by the CEN closing date; unfilled CCAA slots will not be carried forward. Applies from CEN 2026 onwards', status: 'live' },
      { label: 'Where it will be official', value: 'rrb.indianrailways.gov.in and your zone RRB website', status: 'live' },
    ],
    detailTable: {
      title: 'Post-wise vacancies as per the circulating letter (official CEN awaited)',
      columns: ['Post / category', 'Vacancies'],
      rows: [
        ['Track Maintainer Grade-IV', '14,000'],
        ['Pointsman-B', '12,000'],
        ['Assistant (S&T)', '3,000'],
        ['Assistant (C&W)', '1,300'],
        ['Assistant Workshop', '1,300'],
        ['Assistant Loco Shed (Electrical)', '1,000'],
        ['Assistant P-Way', '500'],
        ['Assistant TRD', '500'],
        ['Assistant TL & AC', '500'],
        ['Assistant (Bridge)', '400'],
        ['Assistant Operations (Electrical)', '400'],
        ['Assistant (Track Machine)', '300'],
        ['General Assistant', '300'],
        ['Office Assistant', '100'],
        ['Total (as per circulating letter)', '35,600'],
      ],
      note: 'Category-wise numbers are taken from the circulating letter copies reported on 18 December 2026. The final post-wise and zone-wise breakup will be confirmed only in the official CEN on the RRB website.',
    },
    faqs: [
      { q: 'Is the RRB Group D 35,600 vacancy notification officially out?', a: 'No. What is circulating is a Railway Board vacancy-approval letter (No. E(MPP)/2026/20/8, dated 18 December 2026) for 35,600 Level-1 posts. The official recruitment notification (CEN) with eligibility, fees and apply dates has not been published on the official RRB website yet. Treat any site claiming the apply link is live as unverified.' },
      { q: 'How many Group D vacancies are there in the circulating letter?', a: 'The circulating letter approves 35,600 Level-1 vacancies in 15 categories. The largest are Track Maintainer Grade-IV (14,000), Pointsman-B (12,000) and Assistant S&T (3,000). The final numbers will be confirmed in the official CEN.' },
      { q: 'When will RRB Group D apply online start?', a: 'Apply dates have not been announced. Applications open only after the official CEN is published on rrb.indianrailways.gov.in and the zone RRB websites. RailwayPrep will update this page with the exact dates once the official notification is out — do not pay any third-party website for this form.' },
      { q: 'What is the new CCAA rule for Group D (RBE 111/2026)?', a: 'As per Railway Board letter RBE No. 111/2026 dated 18 December 2026, from CEN 2026 onwards the 20% horizontal reservation for Course Completed Act Apprentices (CCAA) trained in Railway establishments will be decided only on CBT marks. Your NAC certificate must be in hand by the CEN closing date to claim this benefit, and unfilled CCAA slots will not be carried forward — they will be filled from the combined merit list.' },
      { q: 'What should I do now for Group D preparation?', a: 'Start preparing with the previous cycle pattern (CBT: General Science, Mathematics, General Intelligence & Reasoning, General Awareness) using free Group D mock tests and notes on RailwayPrep. Final eligibility and exam pattern will be confirmed in the official CEN.' },
    ],
    related: ['rrb-group-d-notification', 'rrb-group-d-result', 'rrb-group-d-cutoff', 'railway-updates'],
  },
  {
    id: 'ntpc-grad-result-cen-06-2025',
    examKey: 'ntpc', kind: 'result', route: 'rrb-ntpc-result',
    group: 'Results & Scorecards', cen: '06/2025', status: 'out', statusLabel: 'DV Shortlist Out — Bilaspur 864, Kolkata 685, Ranchi 651, Mumbai 596, Ajmer 345, Bengaluru 241, Chandigarh 199, Chennai 186, Gorakhpur 111, Prayagraj 110, Ahmedabad 79, Thiruvananthapuram 58, Guwahati 56, Jammu-Srinagar 32, Siliguri 21',
    headline: 'RRB NTPC Graduate Result 2026 (CEN 06/2025) — DV Shortlist Out: Bilaspur 864, Kolkata 685, Ranchi 651, Mumbai 596, Ajmer 345, Bengaluru 241, Chandigarh 199, Chennai 186, Gorakhpur 111, Prayagraj 110, Ahmedabad 79, Thiruvananthapuram 58, Guwahati 56, Jammu 32, Siliguri 21, Cutoff & Scorecard',
    title: 'RRB NTPC Graduate Result 2026 (CEN 06/2025): DV Shortlist, Zone-Wise Cutoff, Kolkata 685, Bilaspur 864, Ranchi 651 & Guwahati 56',
    description: 'RRB NTPC Graduate final DV shortlist for CEN 06/2025 is releasing zone-wise: RRB Bilaspur shortlisted 864, RRB Kolkata 685, RRB Ranchi 651, RRB Mumbai 596, RRB Ajmer 345, RRB Bengaluru 241, RRB Chandigarh 199, RRB Chennai 186, RRB Gorakhpur 111, RRB Prayagraj 110, RRB Ahmedabad 79, RRB Thiruvananthapuram 58, RRB Guwahati 56, RRB Jammu-Srinagar 32 and RRB Siliguri 21 candidates (4,234 in 15 zones) for Document Verification and Medical Examination (notices dated 18, 21 and 22 Dec 2026). Bengaluru DV Round-1 is scheduled 18, 20, 21 and 22 Jan 2027 (block date 2 Feb 2027); Mumbai DV 27 Jan to 11 Feb 2027. CBAT+CBTST scorecard from 22 Dec 2026, 7 PM for 15 days (Siliguri CBAT scorecard 26 Dec as per its notice).',
    noticeDate: '2026-12-18', updatedAt: '2026-12-23', vacancy: 'CEN 06/2025 Graduate posts',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    sourceNote: 'Source: Official RRB zone result notices for CEN 06/2025 (NTPC Graduate), signed Chairman/RRB — Bilaspur 864, Ranchi 651, Mumbai 596, Ajmer 345, Prayagraj 110 and Guwahati 56 (notices dated 21 December 2026; printed totals match the roll lists), Kolkata 685, Bengaluru 241, Gorakhpur 111, Ahmedabad 79 and Thiruvananthapuram 58 (notices dated 22 December 2026; printed totals match the roll lists), Chandigarh 199, Chennai 186, Jammu-Srinagar 32 and Siliguri 21 (notices dated 18 December 2026); 4,234 candidates in 15 zones. The Kolkata, Bengaluru, Ahmedabad and Guwahati notices print no cutoff table, so no Kolkata, Bengaluru, Ahmedabad or Guwahati cutoff is shown; Thiruvananthapuram and Gorakhpur revised category-wise cutoff is given below. Ajmer revised category-wise cutoff is given below. Bengaluru DV Round-1 schedule notice dated 23 December 2026 (Chairman/RRB Bengaluru) lists DV on 18, 20, 21 and 22 January 2027 for all 241 candidates (40+20, 40+20, 40+20 and 40+21) at RRB Bengaluru, No. 18, Millers Road, Bengaluru - 560046, reporting 8:00 AM (forenoon) / 1:00 PM (afternoon), block date 2 February 2027, medical next day (fee Rs 24, stay more than 4 days), document upload on oirms-ir.gov.in/rrbdv from 10 days before DV. Mumbai DV schedule notice dated 22 December 2026 lists DV on 27, 28, 29 January and 2, 3, 5, 8, 9, 10, 11 February 2027 at RRB Mumbai, Mumbai Central (reporting 8:30 AM) shortlisted for DV + Medical, with category-wise cutoff where the zone notice prints it. Chandigarh notice dated 18 December 2026 verified 21 December 2026 (199 roll numbers listed, matching the printed total; the Chandigarh notice prints no cutoff table, so no Chandigarh cutoff is shown). Jammu-Srinagar notice verified 20 December 2026 (32 roll numbers listed; CBAT and CBTST scorecards from 22 December 2026, 7:00 PM for 15 days). This is the CEN 06/2025 cycle result; do not confuse it with the CEN 06/2026 city slip and CBT (23-31 Dec 2026). Confirm your own status from your zone official result PDF on rrb.indianrailways.gov.in.',
    quickAnswerEn: 'The RRB NTPC Graduate (CEN 06/2025) final shortlist for Document Verification (DV) and Medical Examination is releasing zone-wise. RRB Bilaspur has shortlisted 864 candidates, RRB Kolkata 685, RRB Ranchi 651, RRB Mumbai 596, RRB Ajmer 345, RRB Bengaluru 241, RRB Chandigarh 199, RRB Chennai 186, RRB Gorakhpur 111, RRB Prayagraj 110, RRB Ahmedabad 79, RRB Thiruvananthapuram 58, RRB Guwahati 56, RRB Jammu-Srinagar 32 and RRB Siliguri 21 (4,234 candidates in 15 zones; official notices dated 18, 21 and 22 December 2026), with category-wise cutoff given below where the zone notice prints it. Bengaluru DV Round-1 for its 241 candidates is scheduled on 18, 20, 21 and 22 January 2027 at RRB Bengaluru, No. 18, Millers Road, Bengaluru - 560046 (forenoon reporting 8:00 AM, afternoon 1:00 PM; block date 2 February 2027, as per the schedule notice dated 23 December 2026). Mumbai DV is scheduled from 27 January to 11 February 2027 at RRB Mumbai, Mumbai Central (reporting 8:30 AM, as per the 22 December schedule notice). Bilaspur, Kolkata, Ranchi, Mumbai, Ajmer, Bengaluru, Gorakhpur, Prayagraj, Ahmedabad, Thiruvananthapuram, Guwahati, Chandigarh, Chennai and Jammu-Srinagar candidates can view CBAT and CBTST scorecards from 22 December 2026 at 7:00 PM for 15 days; as per the Siliguri notice, its CBTST scorecard starts 22 December and CBAT scorecard 26 December 2026 at 7:00 PM. DV e-call letters will be sent by email/SMS and published on the zone RRB website; medical examination is generally the next day after DV (fee Rs 24), so keep documents ready for a 3-4 day stay. This is the CEN 06/2025 result — separate from the CEN 06/2026 exam whose city slip is live for the 23-31 December CBT.',
    quickAnswerHi: 'RRB NTPC Graduate (CEN 06/2025) की Document Verification (DV) और Medical Examination के लिए अंतिम शॉर्टलिस्ट zone-वार जारी हो रही है। RRB Bilaspur ने 864, RRB Kolkata ने 685, RRB Ranchi ने 651, RRB Mumbai ने 596, RRB Ajmer ने 345, RRB Bengaluru ने 241, RRB Chandigarh ने 199, RRB Chennai ने 186, RRB Gorakhpur ने 111, RRB Prayagraj ने 110, RRB Ahmedabad ने 79, RRB Thiruvananthapuram ने 58, RRB Guwahati ने 56, RRB Jammu-Srinagar ने 32 और RRB Siliguri ने 21 अभ्यर्थियों को शॉर्टलिस्ट किया है (15 zones में कुल 4,234; आधिकारिक नोटिस दिनांक 18, 21 और 22 दिसंबर 2026), category-वार cutoff नीचे दिया है जहाँ zone नोटिस में छपा है। Bengaluru के 241 अभ्यर्थियों का DV Round-1 18, 20, 21 और 22 जनवरी 2027 को RRB Bengaluru, No. 18, Millers Road, Bengaluru - 560046 में निर्धारित है (forenoon reporting सुबह 8:00, afternoon दोपहर 1:00; block date 2 फरवरी 2027, 23 दिसंबर 2026 के schedule नोटिस के अनुसार)। Mumbai DV 27 जनवरी से 11 फरवरी 2027 तक RRB Mumbai, Mumbai Central में निर्धारित है (reporting सुबह 8:30, 22 दिसंबर के schedule नोटिस के अनुसार)। Bilaspur, Kolkata, Ranchi, Mumbai, Ajmer, Bengaluru, Gorakhpur, Prayagraj, Ahmedabad, Thiruvananthapuram, Guwahati, Chandigarh, Chennai और Jammu-Srinagar अभ्यर्थी CBAT और CBTST स्कोरकार्ड 22 दिसंबर 2026 शाम 7 बजे से 15 दिन तक देख सकते हैं; Siliguri नोटिस के अनुसार वहाँ CBTST स्कोरकार्ड 22 दिसंबर और CBAT स्कोरकार्ड 26 दिसंबर 2026 शाम 7 बजे से शुरू होगा। DV e-call letter email/SMS से आएगा और zone RRB वेबसाइट पर भी मिलेगा; medical आमतौर पर DV के अगले दिन होता है (शुल्क ₹24), इसलिए 3-4 दिन की तैयारी के साथ दस्तावेज़ तैयार रखें। यह CEN 06/2025 का परिणाम है — CEN 06/2026 परीक्षा (23-31 दिसंबर CBT, सिटी स्लिप लाइव) से अलग है।',
    keyDates: [
      { label: 'DV shortlist (zone-wise)', value: 'Releasing RRB-wise — Bilaspur 864, Kolkata 685, Ranchi 651, Mumbai 596, Ajmer 345, Bengaluru 241, Chandigarh 199, Chennai 186, Gorakhpur 111, Prayagraj 110, Ahmedabad 79, Thiruvananthapuram 58, Guwahati 56, Jammu-Srinagar 32 and Siliguri 21 shortlisted, 4,234 in 15 zones (notices dated 18, 21 and 22 December 2026); other zones awaited', status: 'out' },
      { label: 'Bengaluru DV Round-1 schedule', value: '18, 20, 21 and 22 January 2027 at RRB Bengaluru, No. 18, Millers Road (behind Cantonment Railway Station), Bengaluru - 560046 — 18 Jan: 40 forenoon + 20 afternoon, 20 Jan: 40 + 20, 21 Jan: 40 + 20, 22 Jan: 40 + 21 (241 total); reporting 8:00 AM forenoon / 1:00 PM afternoon; block date 2 February 2027; upload documents on the DV portal from 10 days before your DV date (schedule notice dated 23 December 2026 — confirm on the RRB Bengaluru official page)', status: 'out' },
      { label: 'Mumbai DV schedule', value: '27, 28, 29 January and 2, 3, 5, 8, 9, 10, 11 February 2027 at RRB Mumbai, Mumbai Central; reporting 8:30 AM (schedule notice dated 22 December 2026)', status: 'out' },
      { label: 'Bilaspur, Kolkata, Ranchi, Mumbai, Ajmer, Bengaluru, Gorakhpur, Prayagraj, Ahmedabad, Thiruvananthapuram, Guwahati, Chandigarh, Chennai & Jammu-Srinagar scorecard (CBAT + CBTST)', value: '22 December 2026, 7:00 PM onwards for 15 days', status: 'expected' },
      { label: 'Siliguri scorecard', value: 'CBTST from 22 December 2026, 7:00 PM; CBAT from 26 December 2026, 7:00 PM (as per Siliguri notice), each for 15 days', status: 'expected' },
      { label: 'DV e-call letter', value: 'Sent by email/SMS and published on your zone RRB website — keep checking both', status: 'expected' },
      { label: 'Medical examination', value: 'Generally the next day after DV; fee Rs 24; keep 3-4 days ready', status: 'live' },
    ],
    detailTable: {
      title: 'Zone-wise DV shortlist + category cutoff (CEN 06/2025, notices dated 18, 21 & 22 Dec 2026; 15 zones, 4,234 shortlisted)',
      columns: ['RRB zone / category', 'Shortlisted + cutoff'],
      rows: [
        ['RRB Chandigarh (total)', '199 shortlisted for DV + Medical (notice dated 18 Dec 2026; no cutoff table in the notice)'],
        ['RRB Chennai (total)', '186 shortlisted for DV + Medical'],
        ['Chennai Cat 1 (SR)', 'SC 84.90028 · ST 81.03448 · OBC 83.76068 · ESM 66.66667'],
        ['Chennai Cat 2 (SR)', 'SC 67.26212'],
        ['Chennai Cat 3 (SR)', 'UR 87.46438 · OBC 72.70115'],
        ['Chennai Cat 4 (ICF)', 'UR 84.04558 · SC 76.63818 · ST 67.23647 · OBC 83.19088 · EWS 80.62678 · ESM 48.71795'],
        ['Chennai Cat 4 (SR)', 'UR 81.48148 · SC 74.07408 · ST 65.81197 · OBC 80.62678 · EWS 77.01149 · ESM 44.72934'],
        ['Chennai Cat 5 (ICF)', 'UR 84.33048'],
        ['Chennai Cat 5 (SR)', 'UR 80.62678 · SC 73.78918 · ST 66.38177 · OBC 80.62678 · EWS 77.58621 · ESM 45.86895'],
        ['RRB Siliguri (total)', '21 shortlisted for DV + Medical'],
        ['Siliguri Cat 3 (NFR)', 'UR 80.1724 · SC 77.4929 · OBC 79.2023'],
        ['Siliguri Cat 4 (NFR)', 'UR 80.6268 · SC 77.4929 · ST 70.9402 · OBC 76.6382 · EWS 79.023 · ESM 47.1264'],
        ['RRB Jammu-Srinagar (total)', '32 shortlisted for DV + Medical'],
        ['Jammu Cat 3 (nr)', 'UR 86.60968 · SC 76.92308 · ST 74.92878 · OBC 78.34758'],
        ['Jammu Cat 4 (dmw)', 'UR 83.76068 · SC 75.78348 · ST 71.55173 · OBC 75.49858 · EWS 80.62678 · ESM 48.14814 · R-VI 58.97436'],
        ['Jammu Cat 5 (dmw)', 'UR 82.05128 · SC 75.49858'],
        ['Jammu Cat 5 (nr)', 'UR 80.91168 · ST 67.80627 · OBC 76.63818 · ESM 52.70656 · R-LD 64.10257'],
        ['RRB Bilaspur (total)', '864 shortlisted for DV + Medical (notice dated 21 Dec 2026)'],
        ['Bilaspur Cat 2cr', 'UR 81.9845 · ST 74.20115 · OBC 81.59483 · EWS 77.85989 · ESM 59.41989'],
        ['Bilaspur Cat 2secr', 'UR 77.53704 · SC 72.74425 · ST 72.05129 · OBC 76.86932 · EWS 77.52761 · ESM 57.91775'],
        ['Bilaspur Cat 3cr', 'UR 86.2069 · ST 79.88506 · OBC 85.47008 · EWS 85.91954 · ESM 67.80627'],
        ['Bilaspur Cat 3secr', 'UR 79.5977 · SC 70.97701 · ST 67.52873 · OBC 77.49288 · EWS 77.58621 · ESM 53.16093'],
        ['Bilaspur Cat 4secr', 'UR 83.04598 · SC 77.58621 · ESM 58.68946 · R-VI 62.64368'],
        ['Bilaspur Cat 5cr', 'SC 70.37037 · OBC 82.47127 · EWS 82.33618 · ESM 52.70656 · R-LD 65.80459'],
        ['Bilaspur Cat 5secr', 'UR 83.76068 · OBC 82.18391 · EWS 81.76638'],
        ['RRB Prayagraj (total)', '110 shortlisted for DV + Medical (notice dated 21 Dec 2026)'],
        ['Prayagraj Cat 1nr', 'UR 86.03989 · SC 79.20228 · ST 78.63248 · OBC 85.05748 · EWS 86.03989 · ESM 69.80058'],
        ['Prayagraj Cat 4blw', 'UR 88.31908 · SC 77.58621 · ST 78.44828 · EWS 88.60399 · ESM 66.66667'],
        ['Prayagraj Cat 4ncr', 'UR 85.63218 · SC 78.73563 · ST 78.06268 · OBC 84.77011 · EWS 84.33048 · ESM 62.96297'],
        ['Prayagraj Cat 5blw', 'UR 87.17948 · SC 77.49288 · ST 75.86207'],
        ['Prayagraj Cat 5ncr', 'UR 84.48276 · SC 78.63248 · ST 76.92308 · OBC 84.04558 · EWS 84.33048 · ESM 63.7931'],
        ['Prayagraj Cat 5nr', 'UR 85.34483 · ST 76.35328 · EWS 85.47008 · ESM 62.64368'],
        ['RRB Ranchi (total)', '651 shortlisted for DV + Medical (notice dated 21 Dec 2026; DV e-call letter awaited)'],
        ['RRB Mumbai (total)', '596 shortlisted for DV + Medical (notice dated 21 Dec 2026; DV 27 Jan-11 Feb 2027 at RRB Mumbai, Mumbai Central)'],
        ['Mumbai Cat 1scr', 'UR 88.50575 · SC 86.03989 · OBC 85.91954 · ESM 68.96552 · R-HI 71.26437'],
        ['Mumbai Cat 1wr', 'UR 84.90028 · SC 86.03989 · ST 86.78161 · OBC 84.61538 · EWS 85.18519 · ESM 70.08547 · R-MD 50.28735'],
        ['Mumbai Cat 2cr', 'UR 79.4959 · SC 72.66471 · ST 70.43391 · OBC 78.89103 · EWS 77.8159 · ESM 53.9863'],
        ['Mumbai Cat 2scr', 'UR 77.67932 · SC 71.91736 · ST 69.44642 · EWS 77.24875 · ESM 53.81143'],
        ['Mumbai Cat 2wr', 'UR 78.38818 · SC 71.75926 · ST 77.82219 · OBC 77.75069 · ESM 54.88428'],
        ['Mumbai Cat 3cr', 'UR 85.47008 · SC 77.49288 · ST 73.78918 · OBC 82.05128 · EWS 83.19088 · ESM 59.25926'],
        ['Mumbai Cat 3scr', 'UR 83.62069 · SC 76.72414 · ST 79.31034 · OBC 83.47578 · EWS 82.47127 · ESM 58.68946'],
        ['Mumbai Cat 3wr', 'UR 81.48148 · SC 74.71265 · ST 71.83908 · OBC 80.17242 · EWS 80.74713 · ESM 56.41026'],
        ['Mumbai Cat 4cr', 'UR 83.04598 · SC 76.63818 · ST 72.70115 · OBC 81.32183 · EWS 80.62678 · ESM 50.86207 · R-VI 75.49858 · R-HI 54.02299 · R-LD 65.52707 · R-MD 57.18391'],
        ['Mumbai Cat 4wr', 'UR 83.19088 · SC 76.14943 · ST 74.64388 · OBC 80.91168 · EWS 80.62678 · ESM 58.11966 · R-VI 68.94588'],
        ['Mumbai Cat 5cr', 'UR 82.90598 · SC 76.63818 · ST 72.98851 · OBC 81.19658 · EWS 80.74713 · ESM 51.56695 · R-VI 76.35328 · R-HI 52.70656 · R-LD 63.7931'],
        ['Mumbai Cat 5wr', 'UR 82.33618 · SC 77.49288 · ST 72.70115 · OBC 80.91168 · EWS 80.62678 · ESM 50.42735 · R-VI 72.41379'],
        ['RRB Kolkata (total)', '685 shortlisted for DV + Medical (notice dated 22 Dec 2026; no cutoff table in the notice; CBAT + CBTST scorecard from 22 Dec 2026, 7:00 PM for 15 days)'],
        ['RRB Bengaluru (total)', '241 shortlisted for DV + Medical (notice dated 22 Dec 2026; no cutoff table in the notice; DV Round-1 on 18, 20, 21 & 22 Jan 2027 at RRB Bengaluru, Millers Road, block date 2 Feb 2027 — schedule notice dated 23 Dec 2026)'],
        ['RRB Ajmer (total)', '345 shortlisted for DV + Medical (notice dated 21 Dec 2026; revised cutoff below)'],
        ['Ajmer Cat 1nwr', 'UR 87.74929 · OBC 86.03989 · EWS 89.08046 · ESM 74.07408'],
        ['Ajmer Cat 1wcr', 'UR 86.32478'],
        ['Ajmer Cat 2wcr', 'UR 80.88828 · SC 76.46265 · OBC 79.24103 · EWS 79.49305 · ESM 60.32219'],
        ['Ajmer Cat 3nwr', 'UR 86.32478 · SC 79.02299 · ST 79.48718 · OBC 84.61538 · EWS 83.90804 · ESM 62.67806'],
        ['Ajmer Cat 3wcr', 'UR 84.48276 · SC 78.73563 · OBC 83.62069 · EWS 83.76068 · ESM 61.82336'],
        ['Ajmer Cat 4nwr', 'UR 84.48276 · SC 78.73563 · ST 77.58621 · OBC 83.19088 · EWS 83.19088 · ESM 55.55556 · R-VI 71.22507 · R-HI 55.17242 · R-LD 72.98851'],
        ['Ajmer Cat 5nwr', 'UR 84.19541 · SC 80.74713 · ST 79.88506 · OBC 83.90804 · EWS 83.04598 · ESM 58.11966 · R-LD 75.86207'],
        ['Ajmer Cat 5wcr', 'UR 87.74929 · SC 80.45977 · R-LD 53.73563'],
        ['RRB Ahmedabad (total)', '79 shortlisted for DV + Medical (notice dated 22 Dec 2026; no cutoff table in the notice)'],
        ['RRB Thiruvananthapuram (total)', '58 shortlisted for DV + Medical (notice dated 22 Dec 2026; revised cutoff below)'],
        ['Thiruvananthapuram Cat 1 (SR)', 'UR 84.90028 · SC 81.76638 · ST 68.96552 · OBC 82.05128'],
        ['Thiruvananthapuram Cat 2 (SR)', 'UR 78.5716 · SC 67.00356 · ST 65.1875 · OBC 76.9416 · EWS 71.63541'],
        ['Thiruvananthapuram Cat 3 (SR)', 'UR 84.33048 · SC 78.91738 · ST 66.66667 · OBC 82.05128 · EWS 78.06268 · ESM 59.54416'],
        ['Thiruvananthapuram Cat 5 (SR)', 'UR 80.91168 · SC 68.94588 · ST 63.50575 · OBC 82.62108 · EWS 76.63818 · ESM 62.10827 · R-VI 63.24787'],
        ['RRB Gorakhpur (total)', '111 shortlisted for DV + Medical (notice dated 22 Dec 2026; revised cutoff below; CBAT + CBTST scorecard from 22 Dec 2026, 7:00 PM for 15 days)'],
        ['Gorakhpur Cat 3ner', 'UR 85.05748 · SC 74.71265 · OBC 84.61538 · EWS 84.61538 · ESM 65.52707'],
        ['Gorakhpur Cat 4ner', 'UR 84.33048 · SC 72.98851 · ST 67.52873 · OBC 81.76638 · EWS 83.19088 · ESM 51.85186 · R-VI 76.06838 · R-HI 56.03448 · R-LD 66.38177'],
        ['Gorakhpur Cat 4rdso', 'UR 87.46438 · OBC 86.89459'],
        ['Gorakhpur Cat 5ner', 'UR 83.76068 · SC 75.28735 · ST 67.52137 · OBC 81.76638 · EWS 82.75862 · ESM 51.14943 · R-LD 67.24138'],
        ['Gorakhpur Cat 5rdso', 'UR 87.74929 · ST 80.34188 · R-VI 82.33618'],
        ['RRB Guwahati (total)', '56 shortlisted for DV + Medical (notice dated 21 Dec 2026; no cutoff table in the notice; CBAT + CBTST scorecard from 22 Dec 2026, 7:00 PM for 15 days)'],
        ['Other RRB zones', 'Awaited — zone notice not verified yet; check your RRB official website'],
      ],
      note: 'Cutoff is zone-wise, category-wise and post-category-wise; there is no All-India cutoff. A category missing in a row means the zone notice prints no separate cutoff for it. Your own qualifying status is confirmed only by your zone result PDF roll list and the official scorecard.',
    },
    faqs: [
      { q: 'Is the RRB NTPC Graduate result for CEN 06/2025 out?', a: 'The final DV shortlist is releasing zone-wise. RRB Bilaspur (864 shortlisted), RRB Ranchi (651), RRB Mumbai (596), RRB Ajmer (345), RRB Prayagraj (110) and RRB Guwahati (56) published notices dated 21 December 2026; RRB Kolkata (685), RRB Bengaluru (241), RRB Gorakhpur (111), RRB Ahmedabad (79) and RRB Thiruvananthapuram (58) notices dated 22 December 2026; RRB Chandigarh (199), RRB Chennai (186), RRB Jammu-Srinagar (32) and RRB Siliguri (21) published notices dated 18 December 2026 — 4,234 candidates in 15 zones so far. Bengaluru DV Round-1 is scheduled 18, 20, 21 and 22 January 2027 (block date 2 February 2027); Mumbai DV 27 January to 11 February 2027. Other zones are awaited — check your own RRB official website. This is the CEN 06/2025 cycle, separate from the CEN 06/2026 exam in December 2026.' },
      { q: 'When can NTPC CEN 06/2025 candidates see their scorecard?', a: 'Bilaspur, Kolkata, Ranchi, Mumbai, Ajmer, Bengaluru, Gorakhpur, Prayagraj, Ahmedabad, Thiruvananthapuram, Guwahati, Chandigarh, Chennai and Jammu-Srinagar CBAT and CBTST scorecards are available from 22 December 2026 at 7:00 PM for 15 days. As per the Siliguri notice, its CBTST scorecard starts 22 December and CBAT scorecard 26 December 2026 at 7:00 PM, each for 15 days. Log in on the official scorecard link with your registration number and date of birth.' },
      { q: 'When is RRB Bengaluru NTPC DV Round-1 (CEN 06/2025)?', a: 'As per the RRB Bengaluru schedule notice dated 23 December 2026, DV Round-1 for the 241 shortlisted candidates is on 18, 20, 21 and 22 January 2027 at RRB Bengaluru, No. 18, Millers Road (behind Cantonment Railway Station), Bengaluru - 560046 — forenoon reporting 8:00 AM and afternoon reporting 1:00 PM as per your e-call letter (SMS/email alerts are being sent). The block date for absentees is 2 February 2027; missing both the regular and block date means rejection. Upload clear scanned documents, photo and signature on the DV portal (oirms-ir.gov.in/rrbdv) from 10 days before your DV date; medical is the next day (fee Rs 24), so come prepared to stay more than 4 days. Confirm your session from your e-call letter on the official RRB website.' },
      { q: 'What happens after the NTPC DV shortlist?', a: 'Shortlisted candidates receive the DV e-call letter by email/SMS and on the zone RRB website. Carry original documents for Document Verification; the medical examination is generally held the next day (fee Rs 24), so plan a 3-4 day stay at the DV venue.' },
      { q: 'What is the NTPC Graduate cutoff for Bilaspur, Mumbai, Ajmer, Gorakhpur, Prayagraj, Chennai, Jammu-Srinagar and Siliguri?', a: 'Cutoff is zone and category-wise. Mumbai examples: Cat 1scr UR 88.50575, Cat 3cr UR 85.47008, Cat 4cr UR 83.04598, Cat 5cr UR 82.90598. The RRB Kolkata (685 shortlisted), RRB Chandigarh (199 shortlisted), RRB Bengaluru (241 shortlisted), RRB Ahmedabad (79 shortlisted) and RRB Guwahati (56 shortlisted) notices print no cutoff table, so no Kolkata, Chandigarh, Bengaluru, Ahmedabad or Guwahati cutoff is published here. Thiruvananthapuram examples: Cat 1 (SR) UR 84.90028, Cat 3 (SR) UR 84.33048, Cat 5 (SR) UR 80.91168. Ajmer examples: Cat 1nwr UR 87.74929, Cat 3nwr UR 86.32478, Cat 5wcr UR 87.74929. Bilaspur examples: Cat 3cr UR 86.2069, Cat 2cr UR 81.9845, Cat 5secr UR 83.76068. Prayagraj: Cat 4blw UR 88.31908, Cat 1nr UR 86.03989, Cat 5ncr UR 84.48276. Chennai: Cat 3 UR 87.46438, Cat 4 (ICF) UR 84.04558, Cat 5 (SR) UR 80.62678. Jammu-Srinagar: Cat 3 (nr) UR 86.60968, Cat 4 (dmw) UR 83.76068, Cat 5 (nr) UR 80.91168. Siliguri: Cat 3 UR 80.1724 and Cat 4 UR 80.6268. Gorakhpur: Cat 3ner UR 85.05748, Cat 4ner UR 84.33048, Cat 4rdso UR 87.46438, Cat 5ner UR 83.76068, Cat 5rdso UR 87.74929. The full category-wise table is given above.' },
    ],
    related: ['rrb-ntpc-city-intimation-slip', 'rrb-ntpc-admit-card', 'rrb-ntpc-cutoff', 'railway-updates'],
  },
  {
    id: 'ntpc-grad-city-slip-cen-06-2026',
    examKey: 'ntpc', kind: 'city-intimation-slip', route: 'rrb-ntpc-city-intimation-slip',
    group: 'City Slip & Admit Card', cen: '06/2026', status: 'live', statusLabel: 'City Slip Out for All Exam Dates — 23, 24, 28, 29, 30 & 31 Dec',
    headline: 'RRB NTPC Graduate City Slip Out for 31 Dec Exam (CEN 06/2026) — All Dates 23, 24, 28, 29, 30 & 31 Dec Live',
    title: 'RRB NTPC City Intimation Slip 2026 Out for All Dates incl. 31 Dec Exam (CEN 06/2026): Check Exam City',
    description: 'RRB NTPC Graduate CEN 06/2026 city intimation slip is now out for all CBT-1 exam dates — 23, 24, 28, 29, 30 and 31 Dec 2026 (3,548 posts). The 31 Dec slip was reported live on 21 Dec on the official DigiALM login. E-call letter out for 23 and 24 Dec exams; later dates about 4 days before each exam (31 Dec e-call expected around 27 Dec).',
    noticeDate: '2026-12-12', updatedAt: '2026-12-21', vacancy: '3,548 posts',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    sourceNote: 'Source: Official RRB city intimation notices dated 11–12 December 2026 (rrb.indianrailways.gov.in). City slip for the 31 December exam reported live on 21 December 2026 on the official DigiALM candidate login (notice lead with the official login link; cross-checked with Testbook, which confirms the 31 December slip was released on 21 December, completing all six exam dates). The 30 December slip was reported live on 20 December 2026. The 29 December slip was reported live on 19 December 2026. E-call release for the 23 December exam on 19 December 2026 is reported by multiple sources (Testbook, Jagran Josh, Karmasandhan) pointing to the official RRB/DigiALM candidate login; the official RRB site was unreachable from our check on 19 December, so download only from your official RRB login and treat that login as final confirmation.',
    quickAnswerEn: 'The RRB NTPC Graduate (CEN 06/2026, 3,548 posts) exam city intimation slip is now out for candidates with CBT-1 on all six exam dates — 23, 24, 28, 29, 30 and 31 December 2026. The 31 December slip was reported live on 21 December 2026 on the official DigiALM candidate login (registration number + date of birth). The e-call letter is out for the 23 and 24 December exams; later dates get it about 4 days before each exam (31 December e-call expected around 27 December, tentative).',
    quickAnswerHi: 'RRB NTPC Graduate CBT-1 (CEN 06/2026, 3,548 पद) की परीक्षा शहर सूचना (city intimation slip) अब सभी छह परीक्षा तिथियों — 23, 24, 28, 29, 30 और 31 दिसंबर 2026 — वालों के लिए जारी हो चुकी है। 31 दिसंबर वालों की slip 21 दिसंबर 2026 को आधिकारिक DigiALM candidate login (registration number + जन्म तिथि) पर लाइव होने की रिपोर्ट है। ई-कॉल लेटर 23 और 24 दिसंबर परीक्षा वालों के लिए जारी है; बाद की तिथियों के लिए हर तिथि से लगभग 4 दिन पहले आएगा (31 दिसंबर का ई-कॉल लगभग 27 दिसंबर को अपेक्षित, tentative)।',
    keyDates: [
      { label: 'CBT-1 exam dates (Graduate)', value: '23, 24, 28, 29, 30, 31 December 2026 (tentative schedule)', status: 'live' },
      { label: 'City slip — all exam dates', value: 'Out for 23, 24, 28, 29, 30 and 31 December exams — 31 December slip reported live on 21 December 2026; check on the official DigiALM candidate login', status: 'live' },
      { label: 'E-call letter (admit card)', value: 'Out for 23 December (19 Dec) and 24 December (20 Dec) candidates — download from the official RRB candidate login. Later exam dates: about 4 days before your date (31 Dec expected around 27 December, tentative)', status: 'live' },
      { label: 'Official mock test link', value: 'Released 12 December 2026 on the official RRB website', status: 'live' },
    ],
    faqs: [
      { q: 'Is the RRB NTPC Graduate city slip out for CEN 06/2026?', a: 'Yes — for all six exam dates: 23, 24, 28, 29, 30 and 31 December 2026. The 31 December slip was reported live on 21 December 2026 on the official DigiALM candidate login (registration number + date of birth).' },
      { q: 'My NTPC exam is on 31 December — can I check my city now?', a: 'Yes. The city intimation slip for the 31 December 2026 exam is reported live from 21 December 2026, completing all six exam dates. Log in on the official RRB/DigiALM candidate portal with your registration number and date of birth to see your exam city and date. Your e-call letter is expected around 27 December (about 4 days before, tentative).' },
      { q: 'When will the RRB NTPC admit card (e-call letter) come?', a: 'The e-call letter is out for the 23 December exam (19 December 2026) and the 24 December exam (20 December 2026) — log in on the official RRB/DigiALM candidate portal with your registration number and date of birth to download it. For later exam dates (28, 29, 30, 31 December), it is expected about 4 days before each date, phase-wise (31 December expected around 27 December).' },
      { q: 'Can I enter the exam centre with the city intimation slip?', a: 'No. City intimation only tells you your exam city and date in advance for travel planning. Entry needs the e-call letter (admit card) printout and a valid original photo ID.' },
      { q: 'How do I check my NTPC exam city?', a: 'Open your zone RRB website from the official links hub, open the CEN 06/2026 city intimation link and log in with your registration number and date of birth as given in the official notice. RailwayPrep never asks for these details.' },
    ],
    related: ['rrb-ntpc-admit-card', 'rrb-ntpc-exam-date', 'rrb-ntpc-answer-key', 'tools/rrb-admit-card-links'],
  },
  {
    id: 'ntpc-grad-admit-card-cen-06-2026',
    examKey: 'ntpc', kind: 'admit-card', route: 'rrb-ntpc-admit-card',
    group: 'City Slip & Admit Card', cen: '06/2026', status: 'live', statusLabel: 'E-Call Out for 23 & 24 Dec Exams (Reported 19-20 Dec)',
    headline: 'RRB NTPC Admit Card 2026 Out for 23 & 24 Dec Exams (CEN 06/2026) — Download E-Call Letter',
    title: 'RRB NTPC Admit Card 2026 Out for 23 & 24 Dec Exams (CEN 06/2026): Download E-Call Letter',
    description: 'RRB NTPC Graduate CEN 06/2026 e-call letter reported released for 23 Dec (19 Dec) and 24 Dec (20 Dec) CBT-1 candidates — download from the official RRB login. Later dates (28-31 Dec) about 4 days before each exam. City slip out for all exam dates including 31 Dec (31 Dec slip live 21 Dec).',
    noticeDate: '2026-12-12', updatedAt: '2026-12-21', vacancy: '3,548 posts',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    sourceNote: 'Source: Official RRB notices dated 11–12 December 2026 (rrb.indianrailways.gov.in) for exam dates and city intimation. E-call release for the 23 December exam on 19 December 2026 and the 24 December exam on 20 December 2026 is reported consistently by Testbook and other exam portals, all pointing to the official RRB/DigiALM candidate login (same login as the city slip); official RRB zone pages list the CEN 06/2026 E-Call Letters notice dated 19-12-2026. Download only from your official RRB login, never from a third-party site.',
    quickAnswerEn: 'RRB NTPC Graduate CBT-1 under CEN 06/2026 (3,548 posts) is scheduled on 23, 24, 28, 29, 30 and 31 December 2026. The city intimation slip is out for all six exam dates — 23, 24, 28, 29, 30 and 31 December (31 December slip reported live on 21 December). The e-call letter (admit card) is reported released for the 23 December exam on 19 December 2026 and for the 24 December exam on 20 December 2026 — download it from the official RRB candidate login (registration number + date of birth). For later exam dates (28, 29, 30, 31 December), the e-call letter is expected about 4 days before each date, phase-wise (28 Dec expected around 24 December).',
    quickAnswerHi: 'RRB NTPC Graduate CBT-1 (CEN 06/2026, 3,548 पद) परीक्षा 23, 24, 28, 29, 30 और 31 दिसंबर 2026 को निर्धारित है। परीक्षा शहर सूचना (city slip) सभी छह परीक्षा तिथियों — 23, 24, 28, 29, 30 और 31 दिसंबर — वालों के लिए जारी हो चुकी है (31 दिसंबर slip 21 दिसंबर को लाइव)। 23 दिसंबर परीक्षा वालों का ई-कॉल लेटर 19 दिसंबर और 24 दिसंबर परीक्षा वालों का 20 दिसंबर 2026 को जारी होने की रिपोर्ट है — आधिकारिक RRB candidate login (registration number + जन्म तिथि) से डाउनलोड करें। बाद की तिथियों (28, 29, 30, 31 दिसंबर) के लिए ई-कॉल लेटर हर तिथि से लगभग 4 दिन पहले चरणवार अपेक्षित है।',
    keyDates: [
      { label: 'CBT-1 exam dates (Graduate)', value: '23, 24, 28, 29, 30, 31 December 2026 (tentative schedule)', status: 'live' },
      { label: 'City slip — all exam dates', value: 'Out for 23, 24, 28, 29, 30 and 31 December exams — 31 December slip reported live on 21 December 2026 on the official DigiALM login', status: 'live' },
      { label: 'E-call letter (admit card)', value: 'Reported released for 23 December candidates on 19 December 2026 and 24 December candidates on 20 December 2026 — download from the official RRB candidate login. Later dates: about 4 days before each exam date (tentative, phase-wise)', status: 'live' },
      { label: 'NTPC Undergraduate CBT-1 (CEN 07/2026)', value: '2, 4, 5, 6, 7, 8, 9, 11 January 2027; city slip expected from around 23 December 2026', status: 'expected' },
    ],
    faqs: [
      { q: 'Is the RRB NTPC admit card 2026 out?', a: 'For the 23 and 24 December 2026 exams, yes — the e-call letter is reported released on 19 December (23 Dec) and 20 December 2026 (24 Dec) on the official RRB/DigiALM candidate login; log in with your registration number and date of birth to download it. Candidates with later exam dates (28, 29, 30, 31 December) should expect their e-call letter about 4 days before their own date, phase-wise. The city slip is out for all six exam dates including 31 December.' },
      { q: 'What is the difference between city slip and admit card?', a: 'The city intimation slip tells you your exam city and date in advance so you can plan travel. The e-call letter (admit card) is the actual entry document with your centre, shift and reporting time. You need the e-call printout plus a valid original photo ID at the centre.' },
      { q: 'Where do I download the NTPC e-call letter?', a: 'Only from the official RRB candidate login (the same DigiALM login used for the city slip) via your zone RRB official website, using your registration number and date of birth. All 21 official RRB links are on the RailwayPrep admit card links hub. RailwayPrep does not issue admit cards and never asks for your login details.' },
    ],
    related: ['rrb-ntpc-city-intimation-slip', 'rrb-ntpc-exam-date', 'rrb-ntpc-answer-key', 'tools/rrb-admit-card-links'],
  },
  {
    id: 'ntpc-exam-date-cen-06-07-2026',
    examKey: 'ntpc', kind: 'exam-date', route: 'rrb-ntpc-exam-date',
    group: 'Exam Dates', cen: '06/2026 & 07/2026', status: 'live', statusLabel: 'Graduate CBT Live — Patna Centre 38755 Shift-3 Re-Exam Announced (23 Dec)',
    headline: 'RRB NTPC Exam Date 2026–27: Graduate CBT 23–31 Dec, Patna Centre 38755 Shift-3 Rescheduled, Undergraduate CBT 2–11 Jan',
    title: 'RRB NTPC Exam Date 2026–27 (CEN 06/2026 & 07/2026): Graduate 23–31 Dec, UG 2–11 Jan',
    description: 'RRB NTPC Graduate CBT-1 (CEN 06/2026, 3,548 posts) on 23, 24, 28, 29, 30, 31 Dec 2026. The 23 Dec Shift-3 exam at venue code 38755 (Om Sri Sai Buddhi Siddhi, Patna) is rescheduled for all candidates who appeared — new date/time awaited (notice dated 23 Dec 2026). NTPC Undergraduate CBT-1 (CEN 07/2026, 1,688 posts) on 2, 4, 5, 6, 7, 8, 9, 11 Jan 2027. City slip and e-call expected timings from official notices.',
    noticeDate: '2026-12-08', updatedAt: '2026-12-23', vacancy: 'Graduate 3,548 + Undergraduate 1,688 posts',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    sourceNote: 'Source: Official RRB exam schedule notices dated 8 December 2026 (CEN 07/2026) and 11–12 December 2026 (CEN 06/2026). Patna rescheduling: RRB notice dated 23 December 2026 (Chairpersons, Railway Recruitment Boards) for CEN 06/2026 CBT-1 Shift-3 at venue code 38755, Om Sri Sai Buddhi Siddhi, Patna — re-exam date/time to be notified; confirm on the official RRB website.',
    quickAnswerEn: 'RRB NTPC Graduate CBT-1 under CEN 06/2026 (3,548 posts) is tentatively scheduled on 23, 24, 28, 29, 30 and 31 December 2026, with the city intimation link live since 13 December. Important: the 23 December Shift-3 exam at venue code 38755 (Om Sri Sai Buddhi Siddhi, Patna) has been rescheduled for all candidates who appeared in that shift, as per the RRB notice dated 23 December 2026; the new date and time will be notified in due course and the exam city/e-call letter/travel authority link will be made available on the official RRB website. Other dates, shifts and centres are unchanged as per this notice. NTPC Undergraduate CBT-1 under CEN 07/2026 (1,688 posts) is tentatively scheduled on 2, 4, 5, 6, 7, 8, 9 and 11 January 2027, as per the RRB notice dated 8 December 2026; its city slip is expected from around 23 December 2026.',
    quickAnswerHi: 'RRB NTPC Graduate CBT-1 (CEN 06/2026, 3,548 पद) परीक्षा 23, 24, 28, 29, 30 और 31 दिसंबर 2026 को संभावित है और शहर सूचना लिंक 13 दिसंबर से लाइव है। महत्वपूर्ण: venue code 38755 (Om Sri Sai Buddhi Siddhi, Patna) पर 23 दिसंबर Shift-3 की परीक्षा उस shift में उपस्थित सभी अभ्यर्थियों के लिए reschedule कर दी गई है (RRB नोटिस दिनांक 23 दिसंबर 2026); नई तिथि और समय बाद में सूचित किया जाएगा और exam city/e-call letter/travel authority लिंक आधिकारिक RRB वेबसाइट पर उपलब्ध होगा। NTPC Undergraduate CBT-1 (CEN 07/2026, 1,688 पद) परीक्षा 8 दिसंबर 2026 के RRB नोटिस के अनुसार 2, 4, 5, 6, 7, 8, 9 और 11 जनवरी 2027 को संभावित है; इसकी सिटी स्लिप लगभग 23 दिसंबर 2026 से अपेक्षित है।',
    keyDates: [
      { label: 'NTPC Graduate CBT-1 (CEN 06/2026)', value: '23, 24, 28, 29, 30, 31 December 2026', status: 'live' },
      { label: 'Patna centre 38755 re-exam (23 Dec Shift-3)', value: 'CBT-1 held 23 December 2026 Shift-3 at venue code 38755 (Om Sri Sai Buddhi Siddhi, Patna) rescheduled for all candidates who appeared — new date/time awaited, to be notified on the official RRB website (notice dated 23 December 2026)', status: 'out' },
      { label: 'NTPC Undergraduate CBT-1 (CEN 07/2026)', value: '2, 4, 5, 6, 7, 8, 9, 11 January 2027 (no exam on 3 and 10 January)', status: 'live' },
      { label: 'UG city intimation', value: 'Expected from around 23 December 2026 (about 10 days before each date)', status: 'expected' },
      { label: 'UG e-call letter', value: 'Expected about 4 days before each exam date', status: 'expected' },
    ],
    faqs: [
      { q: 'Is the NTPC Patna centre 38755 exam rescheduled?', a: 'Yes. As per the RRB notice dated 23 December 2026, the CEN 06/2026 CBT-1 scheduled on 23 December 2026 (Shift-3) at venue code 38755, Om Sri Sai Buddhi Siddhi, Patna, has been rescheduled for all candidates who appeared in that shift. The re-exam date and time will be notified in due course; the exam city/e-call letter and SC/ST travel authority link will be made available on the official RRB website. No new date is announced yet — do not trust any date circulating elsewhere.' },
      { q: 'What are the exact RRB NTPC Undergraduate exam dates?', a: 'As per the RRB notice dated 8 December 2026, NTPC Undergraduate CBT-1 (CEN 07/2026) is tentatively scheduled on 2, 4, 5, 6, 7, 8, 9 and 11 January 2027. There is no exam on 3 and 10 January 2027 in this schedule.' },
      { q: 'When will the NTPC UG city slip come?', a: 'The exam city intimation link opens about 10 days before each exam date, so it is expected from around 23 December 2026 for the 2 January exam. This is expected timing; the link is live only when it appears on the official RRB website.' },
    ],
    related: ['rrb-ntpc-admit-card', 'rrb-ntpc-city-intimation-slip', 'rrb-ntpc-answer-key'],
  },
  {
    id: 'je-cbt1-result-cen-04-2026',
    examKey: 'je', kind: 'result', route: 'rrb-je-result',
    group: 'Results & Scorecards', cen: '04/2026', status: 'out', statusLabel: 'CBT-1 Result Out — 13 RRBs, 42,211 Shortlisted for CBT-2',
    headline: 'RRB JE CBT-1 Result 2026 (CEN 04/2026) — 13 RRBs Out, 42,211 Shortlisted for CBT-2, Scorecard Live, CBT-2 on 19 Jan 2027 (Tentative)',
    title: 'RRB JE Result 2026 CBT-1 (CEN 04/2026): 13 RRBs Out, 42,211 Shortlisted for CBT-2, Cutoff & Scorecard',
    description: 'RRB JE / DMS / CMA CBT-1 result for CEN 04/2026 is releasing RRB-wise: 13 RRBs verified so far with 42,211 candidates shortlisted for CBT-2 (Ahmedabad 2,122 · Bhopal 2,064 · Prayagraj 5,217 · Bhubaneswar 1,404 · Kolkata 7,278 · Bengaluru 4,511 · Gorakhpur 2,997 · Patna 1,638 · Siliguri 1,441 · Chennai 5,745 · Bilaspur 2,300 · Muzaffarpur 376 · Guwahati 5,118). Scorecard login live from 21 Dec 2026, 5 PM till 5 Jan 2027. CBT-2 tentatively on 19 Jan 2027. Remaining RRB zones awaited.',
    noticeDate: '2026-12-21', updatedAt: '2026-12-21', vacancy: 'CEN 04/2026 JE / DMS / CMA posts',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    sourceNote: 'Source: Official RRB zone result notices for CEN 04/2026 (JE/DMS/CMA) dated 21 December 2026, signed Chairman/RRB of each zone — 13 RRBs verified so far: Ahmedabad 2,122 · Bhopal 2,064 · Prayagraj 5,217 · Bhubaneswar 1,404 · Kolkata 7,278 · Bengaluru 4,511 · Gorakhpur 2,997 · Patna 1,638 · Siliguri 1,441 · Chennai 5,745 · Bilaspur 2,300 · Muzaffarpur 376 · Guwahati 5,118; total 42,211 provisionally shortlisted for CBT-II (printed total in each notice). CBT-I was held on 27 and 28 October and 2 November 2026. Remaining RRB zones are awaited — this is not an all-zone result yet. Confirm your own status from your zone official result PDF on rrb.indianrailways.gov.in and the official scorecard login.',
    quickAnswerEn: 'The RRB JE / DMS / CMA CBT-1 result for CEN 04/2026 has started releasing RRB-wise. 13 RRBs are verified so far (official notices dated 21 December 2026) with 42,211 candidates provisionally shortlisted for CBT-2: Ahmedabad 2,122 · Bhopal 2,064 · Prayagraj 5,217 · Bhubaneswar 1,404 · Kolkata 7,278 · Bengaluru 4,511 · Gorakhpur 2,997 · Patna 1,638 · Siliguri 1,441 · Chennai 5,745 · Bilaspur 2,300 · Muzaffarpur 376 · Guwahati 5,118. Ahmedabad category-wise cutoff is given below — the highest UR cutoff there is 76.7984 in CAT 37; Guwahati (5,118 shortlisted) CAT 37 UR cutoff is 80.61224. Remaining RRB zones are awaited; do not treat this as an all-zone result yet. The scorecard / qualifying-status login is live from 21 December 2026 at 5:00 PM till 5 January 2027 (registration number + date of birth). CBT-2 is tentatively scheduled on 19 January 2027; city intimation comes about 10 days before and the e-call letter about 4 days before. DV shortlisting will be based on CBT-2 performance.',
    quickAnswerHi: 'RRB JE / DMS / CMA CBT-1 परिणाम (CEN 04/2026) RRB-वार जारी होना शुरू हो गया है। अब तक 13 RRB सत्यापित हैं (आधिकारिक नोटिस दिनांक 21 दिसंबर 2026) और कुल 42,211 अभ्यर्थी CBT-2 के लिए provisionally शॉर्टलिस्ट हुए हैं: Ahmedabad 2,122 · Bhopal 2,064 · Prayagraj 5,217 · Bhubaneswar 1,404 · Kolkata 7,278 · Bengaluru 4,511 · Gorakhpur 2,997 · Patna 1,638 · Siliguri 1,441 · Chennai 5,745 · Bilaspur 2,300 · Muzaffarpur 376 · Guwahati 5,118। Ahmedabad का category-वार cutoff नीचे दिया है — वहाँ सबसे अधिक UR cutoff CAT 37 में 76.7984 है; Guwahati (5,118 शॉर्टलिस्ट) CAT 37 UR cutoff 80.61224 है। शेष RRB zones awaited हैं; इसे अभी all-zone परिणाम न समझें। स्कोरकार्ड / qualifying-status login 21 दिसंबर 2026 शाम 5 बजे से 5 जनवरी 2027 तक लाइव है (registration number + जन्म तिथि)। CBT-2 संभावित रूप से 19 जनवरी 2027 को है; शहर सूचना लगभग 10 दिन पहले और ई-कॉल लेटर लगभग 4 दिन पहले आएगा। DV शॉर्टलिस्टिंग CBT-2 प्रदर्शन के आधार पर होगी।',
    keyDates: [
      { label: 'CBT-1 result (zone-wise)', value: 'Releasing RRB-wise — 13 RRBs out on 21 December 2026, 42,211 shortlisted for CBT-2 (Ahmedabad 2,122 · Bhopal 2,064 · Prayagraj 5,217 · Bhubaneswar 1,404 · Kolkata 7,278 · Bengaluru 4,511 · Gorakhpur 2,997 · Patna 1,638 · Siliguri 1,441 · Chennai 5,745 · Bilaspur 2,300 · Muzaffarpur 376 · Guwahati 5,118); remaining zones awaited', status: 'out' },
      { label: 'CBT-I exam dates', value: '27 and 28 October and 2 November 2026', status: 'closed' },
      { label: 'Scorecard / qualifying status login', value: 'Live from 21 December 2026, 5:00 PM till 5 January 2027 — registration number + date of birth on the official RRB login', status: 'live' },
      { label: 'CBT-2 (tentative)', value: '19 January 2027; city intimation about 10 days before, e-call letter about 4 days before', status: 'expected' },
      { label: 'DV shortlisting', value: 'Based on CBT-2 performance', status: 'expected' },
    ],
    detailTable: {
      title: 'RRB Ahmedabad CBT-1 cutoff (out of 100, CAT-wise) — official notice dated 21 Dec 2026',
      columns: ['CAT', 'Category cutoff (UR · SC · ST · OBC · EWS · ESM)'],
      rows: [
        ['CAT 37', 'UR 76.7984 · SC 56.93954 · ST 54.06254 · OBC 65.98136 · EWS 58.84354 · ESM 37.5952'],
        ['CAT 21', 'UR 66.01153 · SC 53.7415 · OBC 53.33014'],
        ['CAT 13', 'ST 53.98183 · OBC 66.29981'],
        ['CAT 7', 'UR 62.76936 · SC 52.30912 · OBC 52.38095 · EWS 42.51701 · ESM 40.13605'],
        ['CAT 27', 'UR 62.57662 · SC 55.24678 · ST 47.07779 · OBC 55.96162 · EWS 42.17687 · ESM 32.65141'],
        ['CAT 8', 'UR 62.19218 · SC 51.02041 · ST 45.65316 · OBC 51.54639 · EWS 40.18241 · ESM 46.81386'],
        ['CAT 35', 'UR 57.76247 · SC 51.52274 · ST 42.51701 · OBC 51.27959 · EWS 40.30812 · ESM 49.51793'],
        ['CAT 18', 'UR 56.91341 · SC 47.19868 · ST 50.84527 · OBC 47.80939 · EWS 40.03331'],
        ['CAT 17', 'UR 48.27187 · SC 35.37746 · ST 42.15821 · OBC 30.94843 · EWS 41.95035'],
        ['CAT 6', 'ST 48.65654 · EWS 42.41493'],
        ['CAT 36', 'SC 53.96244 · ST 46.21322'],
        ['Shortlisted for CBT-2 (13 RRBs)', '42,211 total — Ahmedabad 2,122 · Bhopal 2,064 · Prayagraj 5,217 · Bhubaneswar 1,404 · Kolkata 7,278 · Bengaluru 4,511 · Gorakhpur 2,997 · Patna 1,638 · Siliguri 1,441 · Chennai 5,745 · Bilaspur 2,300 · Muzaffarpur 376 · Guwahati 5,118'],
        ['Guwahati CAT 37', 'UR 80.61224 · SC 69.88353 · ST 59.25342 · OBC 77.8033 · EWS 73.87134 · ESM 26.95957'],
        ['Guwahati CAT 13', 'UR 78.2313 · SC 63.91416 · ST 50.36934 · OBC 74.14966 · EWS 69.89502 · ESM 45.91837'],
        ['Guwahati CAT 7', 'UR 76.83045 · SC 65.71438 · ST 55.44217 · OBC 74.14966 · EWS 69.8871 · ESM 40.47619'],
        ['Other RRB zones', 'Awaited — zone result not verified yet; check your RRB official website'],
      ],
      note: 'Cutoff is zone-wise and category-wise; there is no All-India cutoff. A category missing in a row means the zone notice prints no separate cutoff for it. Your own qualifying status is confirmed only by your zone result PDF roll list and the official scorecard login.',
    },
    faqs: [
      { q: 'Is the RRB JE CBT-1 result 2026 out for CEN 04/2026?', a: 'The result is releasing RRB-wise. 13 RRBs declared results on 21 December 2026, shortlisting 42,211 candidates for CBT-2: Ahmedabad 2,122 · Bhopal 2,064 · Prayagraj 5,217 · Bhubaneswar 1,404 · Kolkata 7,278 · Bengaluru 4,511 · Gorakhpur 2,997 · Patna 1,638 · Siliguri 1,441 · Chennai 5,745 · Bilaspur 2,300 · Muzaffarpur 376 · Guwahati 5,118. Remaining RRB zones are awaited — check your own RRB official website. This is not an all-zone result yet.' },
      { q: 'When is RRB JE CBT-2 for CEN 04/2026?', a: 'CBT-2 is tentatively scheduled on 19 January 2027. City intimation is expected about 10 days before and the e-call letter about 4 days before the exam, on the official RRB website.' },
      { q: 'How do I check my RRB JE scorecard and qualifying status?', a: 'The scorecard login is live from 21 December 2026 at 5:00 PM till 5 January 2027. Log in on the official RRB candidate login with your registration number and date of birth to see your score and qualifying status. RailwayPrep never asks for these details.' },
      { q: 'What is the RRB JE Ahmedabad CBT-1 cutoff?', a: 'Category-wise cutoff (out of 100) for RRB Ahmedabad includes CAT 37 UR 76.7984 (highest), CAT 21 UR 66.01153, CAT 7 UR 62.76936, CAT 27 UR 62.57662 and CAT 8 UR 62.19218. The full CAT-wise table is given above. Cutoff differs by zone and category; there is no All-India cutoff.' },
    ],
    related: ['rrb-je-answer-key', 'rrb-je-cutoff', 'railway-updates'],
  },
  {
    id: 'group-d-chennai-part-panel-cen-08-2024',
    examKey: 'group-d', kind: 'result', route: 'rrb-group-d-result',
    group: 'Results & Scorecards', cen: '08/2024', status: 'out', statusLabel: 'Part Panel-I Out — RRC Chennai 1,867, RRC Jaipur (Ajmer) 903 (CEN 08/2024)',
    headline: 'Group D Result 2026 (CEN 08/2024) — Provisional Part Panel-I: RRC Chennai 1,867, RRC Jaipur 903 Candidates Empanelled',
    title: 'RRB Group D Result 2026 (CEN 08/2024): Part Panel-I List — Chennai 1,867, Jaipur 903 Candidates',
    description: 'Group D Level-1 Provisional Part Panel-I under CEN 08/2024: RRC Chennai empanelled 1,867 candidates on 21 Dec 2026 (Southern Railway and ICF) and RRC Jaipur (North Western Railway) empanelled 903 candidates on 22 Dec 2026. Remaining vacancies will be filled after medical fitness reports and additional DV against absentees/rejections. Panels are subject to Telangana High Court WP No. 7985/2026 final judgment.',
    noticeDate: '2026-12-22', updatedAt: '2026-12-22', vacancy: 'CEN 09/2025: 22,195 posts · CEN 08/2024 panels: Southern Railway + ICF, North Western Railway',
    officialUrl: 'https://rrcmas.in/',
    officialPdfUrl: 'https://rrcmas.in/downloads/Part-Panel-1.pdf',
    sourceNote: 'Source: Official RRC Chennai (Railway Recruitment Cell, Southern Railway) Provisional Part Panel-I notice for CEN 08/2024 dated 21 December 2026, published on the official website rrcmas.in (official PDF linked above) — 1,867 candidates provisionally empanelled for Southern Railway and ICF. This is a provisional part panel, not the final complete panel, and it is subject to the final judgment in Telangana High Court WP No. 7985/2026. RRC Jaipur (North Western Railway) Provisional Part Panel-I notice for CEN 08/2024 dated 22 December 2026 (signed Chairman, RRC Jaipur; official website rrcjaipur.in) lists 903 candidates — PwBD 74, Ex-SM 69, CCAA 189, UR 311, SC 108, ST 48 and EWS 104 — with 2 visually-handicapped posts kept vacant as per Supreme Court SLP No. 27470/2025 and the panel subject to Telangana High Court WP No. 7985/2026. This is the CEN 08/2024 cycle — separate from the upcoming Group D vacancies whose CEN is awaited.',
    quickAnswerEn: 'For the current Group D cycle (CEN 09/2025, 22,195 posts), the CBT result and PET shortlist were released RRB-wise from 12 November 2026; the scorecard window (16 November – 1 December 2026) is closed and the PET schedule is awaited RRC-wise. Separately, Railway Recruitment Cell (RRC) Chennai has published the Provisional Part Panel-I for Group D (Level-1) recruitment under CEN 08/2024 on 21 December 2026. A total of 1,867 candidates are provisionally empanelled for Southern Railway and ICF (including 170 for ICF; Track Maintainer Grade-IV is the largest group with 836). This is a provisional part panel, not the final panel: remaining vacancies will be filled after medical fitness reports and additional Document Verification against absentees and rejections. The panel is subject to the final judgment in Telangana High Court WP No. 7985/2026. Check your roll number only in the official PDF on rrcmas.in. Separately, RRC Jaipur (North Western Railway) published its Provisional Part Panel-I on 22 December 2026 with 903 candidates (PwBD 74, Ex-SM 69, CCAA 189, UR 311, SC 108, ST 48, EWS 104); if vacancies remain after unfit/absent/rejected candidates, more provisionally eligible candidates will be called for the next DV round in merit order. Check your roll number only in the official notice on rrcjaipur.in.',
    quickAnswerHi: 'वर्तमान Group D चक्र (CEN 09/2025, 22,195 पद) का CBT परिणाम और PET शॉर्टलिस्ट 12 नवंबर 2026 से RRB-वार जारी हुआ था; स्कोरकार्ड विंडो (16 नवंबर – 1 दिसंबर 2026) बंद है और PET कार्यक्रम की RRC-वार प्रतीक्षा है। अलग से, Railway Recruitment Cell (RRC) Chennai ने CEN 08/2024 के अंतर्गत Group D (Level-1) भर्ती का Provisional Part Panel-I 21 दिसंबर 2026 को प्रकाशित किया है। कुल 1,867 अभ्यर्थी Southern Railway और ICF के लिए provisionally empanelled हैं (ICF के लिए 170 सहित; Track Maintainer Grade-IV सबसे बड़ा समूह है — 836)। यह provisional part panel है, final panel नहीं: शेष रिक्तियाँ medical fitness reports और absentees/rejections के विरुद्ध additional Document Verification के बाद भरी जाएँगी। यह panel Telangana High Court WP No. 7985/2026 के अंतिम निर्णय के अधीन है। अपना roll number केवल rrcmas.in पर उपलब्ध आधिकारिक PDF में जांचें। अलग से, RRC Jaipur (North Western Railway) ने 22 दिसंबर 2026 को अपना Provisional Part Panel-I प्रकाशित किया है, जिसमें 903 अभ्यर्थी हैं (PwBD 74, Ex-SM 69, CCAA 189, UR 311, SC 108, ST 48, EWS 104); यदि unfit/absent/rejected अभ्यर्थियों के कारण रिक्तियाँ शेष रहती हैं तो merit क्रम में और provisionally eligible अभ्यर्थियों को अगले DV चरण के लिए बुलाया जाएगा। अपना roll number केवल rrcjaipur.in पर उपलब्ध आधिकारिक नोटिस में जांचें।',
    keyDates: [
      { label: 'CEN 09/2025 CBT result & PET shortlist', value: 'Out RRB-wise from 12 November 2026 (22,195 posts); scorecard window closed 1 December 2026; PET schedule awaited RRC-wise', status: 'out' },
      { label: 'Provisional Part Panel-I — RRC Chennai (CEN 08/2024)', value: 'Published 21 December 2026 on rrcmas.in — 1,867 candidates provisionally empanelled (Southern Railway + ICF)', status: 'out' },
      { label: 'Provisional Part Panel-I — RRC Jaipur / Ajmer (CEN 08/2024)', value: 'Published 22 December 2026 (rrcjaipur.in) — 903 candidates provisionally empanelled: UR 311, CCAA 189, SC 108, EWS 104, PwBD 74, Ex-SM 69, ST 48', status: 'out' },
      { label: 'Remaining vacancies', value: 'To be filled after medical fitness reports and additional DV against absentees/rejections', status: 'expected' },
      { label: 'Court condition', value: 'Panel is subject to the final judgment in Telangana High Court WP No. 7985/2026', status: 'live' },
      { label: 'Next Group D cycle', value: '35,600 Level-1 vacancies approved in a circulating Railway Board letter; official CEN awaited — applications not open', status: 'expected' },
    ],
    detailTable: {
      title: 'Group D Provisional Part Panel-I (CEN 08/2024) — Chennai 21 Dec, Jaipur 22 Dec 2026',
      columns: ['Detail', 'Information'],
      rows: [
        ['RRC Chennai — total provisionally empanelled', '1,867 candidates (21 Dec 2026)'],
        ['RRC Jaipur (NWR) — total provisionally empanelled', '903 candidates (22 Dec 2026) — UR 311, CCAA 189, SC 108, EWS 104, PwBD 74, Ex-SM 69, ST 48'],
        ['Railway / unit', 'Southern Railway and ICF (ICF: 170 candidates)'],
        ['Largest post group', 'Track Maintainer Grade-IV — 836 candidates'],
        ['Panel type', 'Provisional Part Panel-I (not the final complete panel)'],
        ['Remaining vacancies', 'After medical fitness reports + additional DV against absentees/rejections'],
        ['Court condition', 'Subject to Telangana High Court WP No. 7985/2026 final judgment'],
      ],
      note: 'Confirm your roll number only in the official Part Panel-I PDF on rrcmas.in (Chennai) or the official notice on rrcjaipur.in (Jaipur). Provisional empanelment is subject to medical fitness and document verification as per the official notice.',
    },
    faqs: [
      { q: 'Is the RRB Group D result for CEN 09/2025 out?', a: 'Yes. The CEN 09/2025 (22,195 posts) CBT result and PET shortlist were released RRB-wise from 12 November 2026. The scorecard window was open from 16 November to 1 December 2026 and is now closed; the PET schedule is awaited RRC-wise. This is separate from the RRC Chennai Part Panel-I below, which belongs to the older CEN 08/2024 cycle.' },
      { q: 'Is the RRC Chennai Group D result for CEN 08/2024 out?', a: 'RRC Chennai published the Provisional Part Panel-I on 21 December 2026 on its official website rrcmas.in, provisionally empanelling 1,867 candidates for Southern Railway and ICF. It is a part panel, not the final complete panel — remaining vacancies will be filled after medical fitness reports and additional DV against absentees and rejections.' },
      { q: 'Is the RRC Jaipur (Ajmer) Group D Part Panel-I for CEN 08/2024 out?', a: 'Yes. RRC Jaipur (North Western Railway) published the Provisional Part Panel-I on 22 December 2026 with 903 candidates — UR 311, CCAA 189, SC 108, EWS 104, PwBD 74, Ex-SM 69 and ST 48. It is a provisional part panel, not the final panel; remaining vacancies will be filled through additional DV in merit order, and the panel is subject to Telangana High Court WP No. 7985/2026. Check your roll number only in the official notice on rrcjaipur.in.' },
      { q: 'How do I check my name in the RRC Chennai Part Panel-I?', a: 'Open the official Part Panel-I PDF from rrcmas.in (linked above) and search your roll number. Do not trust roll-number lists on unofficial websites.' },
      { q: 'Is this the new Group D 35,600 vacancy result?', a: 'No. This panel belongs to the CEN 08/2024 recruitment cycle. The 35,600 Level-1 vacancies are from a circulating Railway Board approval letter for the next cycle; its official CEN and apply dates are still awaited and applications are not open.' },
    ],
    related: ['rrb-group-d-vacancy', 'rrb-group-d-cutoff', 'railway-updates'],
  },
  {
    id: 'section-controller-result-cen-03-2026',
    examKey: 'section-controller', kind: 'result', route: 'rrb-section-controller-result',
    group: 'Results & Scorecards', cen: '03/2026', status: 'out', statusLabel: 'Result Out — 626 Verified (13 RRBs) + 187 Circulating (4 RRBs)',
    headline: 'RRB Section Controller Result 2026 (CEN 03/2026) — 626 Shortlisted in 13 Verified RRBs, 813 Reported, Zone-Wise Cutoff',
    title: 'RRB Section Controller Result 2026 (CEN 03/2026): Zone-Wise Cutoff, 813 Shortlisted Reported for CBAT, Scorecard & CBAT Date',
    description: 'RRB Section Controller CBT result for CEN 03/2026 (119 posts) is out RRB-wise from 18 Dec 2026: 626 candidates shortlisted for CBAT across 13 RRBs (Ranchi 117, Ahmedabad 89, Patna 51, Bhubaneswar 51, Mumbai 48) with zone-wise category cutoff. Scorecard link is live from 19 Dec 2026 (available till 3 Jan 2027) — log in on the official RRB/DigiALM login to check percentile and normalised marks. CBAT tentatively 27 Jan 2027 as per the schedule notice dated 23 Dec 2026 — city link 10 days before, e-call about 4 days before.',
    noticeDate: '2026-12-18', updatedAt: '2026-12-23', vacancy: '119 posts',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    sourceNote: 'Source: Official RRB zone result + cutoff notices dated 18 December 2026 (Chairman/RRB signature, CEN 03/2026) for 13 RRBs — Mumbai, Ahmedabad, Ranchi, Patna, Bhubaneswar, Malda, Gorakhpur, Siliguri, Prayagraj, Thiruvananthapuram, Bilaspur, Muzaffarpur and Ajmer. Blank cutoff cells mean that category has no separate cutoff in the zone notice. Confirm your own status from your zone official result PDF on rrb.indianrailways.gov.in and the official scorecard link. The scorecard link was scheduled for 19 December 2026, 5:00 PM as per the zone notices and was reported activated on 19 December evening, pointing to the official RRB/DigiALM candidate login; the RRB websites were unreachable from our check that evening, so log in only through your zone RRB official website. CBAT tentative schedule notice dated 23 December 2026 (Chairperson, Railway Recruitment Board): CBAT on 27 January 2027, exam city/date + SC/ST travel authority link live 10 days before the final exam date on all RRB official websites, e-call letters about 4 days before; original photo ID (same as application) + original vision certificate Annexure VI (VI-A for Ex-Servicemen) issued within 3 months before CBAT compulsory, Aadhaar to be kept unlocked in UIDAI.',
    quickAnswerEn: 'The Railway Recruitment Boards declared the RRB Section Controller CBT result for CEN 03/2026 (119 posts) RRB-wise from 18 December 2026, shortlisting candidates for the Computer Based Aptitude Test (CBAT). In the 13 RRB notices verified so far, 626 candidates are shortlisted: Ranchi 117, Ahmedabad 89, Patna 51, Bhubaneswar 51, Mumbai 48, Gorakhpur 42, Siliguri 40, Prayagraj 33, Thiruvananthapuram 33, Bilaspur 32, Malda 58, Muzaffarpur 24 and Ajmer 8, with zone-wise category cutoff given below (UR cutoff highest at Patna 98.66667 and Ahmedabad 98.2938). The scorecard link is now live — it was scheduled for 19 December 2026 at 5:00 PM as per the zone notices and was reported activated on 19 December evening (available till 3 January 2027, 11:55 PM) — log in on the official RRB/DigiALM candidate login with your registration number and date of birth to check your percentile and normalised marks. As per the CBAT tentative schedule notice dated 23 December 2026, the CBAT is tentatively scheduled on 27 January 2027; the exam city/date and SC/ST travel authority link will go live 10 days before the final exam date and e-call letters about 4 days before. Bring the same original photo ID as in your application and the original vision certificate (Annexure VI, VI-A for Ex-Servicemen) issued within three months before CBAT, and keep your Aadhaar unlocked in the UIDAI system.',
    quickAnswerHi: 'रेलवे भर्ती बोर्डों ने CEN 03/2026 (119 पद) के लिए RRB Section Controller CBT परिणाम 18 दिसंबर 2026 से RRB-वार घोषित किया है, जिसमें अभ्यर्थियों को Computer Based Aptitude Test (CBAT) के लिए शॉर्टलिस्ट किया गया है। अब तक सत्यापित 13 RRB नोटिसों में कुल 626 अभ्यर्थी शॉर्टलिस्ट हुए हैं: Ranchi 117, Ahmedabad 89, Patna 51, Bhubaneswar 51, Mumbai 48, Malda 58, Gorakhpur 42, Siliguri 40, Prayagraj 33, Thiruvananthapuram 33, Bilaspur 32, Muzaffarpur 24 और Ajmer 8 — zone-वार category cutoff नीचे दिया है (UR cutoff सबसे अधिक Patna 98.66667 और Ahmedabad 98.2938)। स्कोरकार्ड लिंक अब लाइव है — zone नोटिसों के अनुसार यह 19 दिसंबर 2026 शाम 5 बजे लाइव होना निर्धारित था और 19 दिसंबर शाम को इसके सक्रिय होने की रिपोर्ट है (3 जनवरी 2027 रात 11:55 बजे तक उपलब्ध) — अपना percentile और normalised marks देखने के लिए आधिकारिक RRB/DigiALM candidate login पर registration number और date of birth से login करके जांचें। 23 दिसंबर 2026 के CBAT tentative schedule नोटिस के अनुसार CBAT संभावित रूप से 27 जनवरी 2027 को है; exam city/date और SC/ST travel authority लिंक अंतिम परीक्षा तिथि से 10 दिन पहले और e-call letter लगभग 4 दिन पहले आएगा। आवेदन वाला ही मूल photo ID और CBAT से तीन महीने के भीतर जारी मूल vision certificate (Annexure VI, Ex-Servicemen के लिए VI-A) साथ लाना अनिवार्य है, और Aadhaar UIDAI में unlocked रखें।',
    keyDates: [
      { label: 'CBT result (zone-wise)', value: 'Releasing RRB-wise from 18 December 2026 — check your zone official PDF', status: 'out' },
      { label: 'Shortlisted for CBAT (13 RRBs verified)', value: '626 total — Ranchi 117 · Ahmedabad 89 · Malda 58 · Patna 51 · Bhubaneswar 51 · Mumbai 48 · Gorakhpur 42 · Siliguri 40 · Prayagraj 33 · Thiruvananthapuram 33 · Bilaspur 32 · Muzaffarpur 24 · Ajmer 8', status: 'out' },
      { label: 'Circulating counts (official PDF awaited)', value: 'Chennai 73 · Bengaluru 65 · Secunderabad 41 · Guwahati 8 — reported 19 Dec 2026, cutoff awaited; reported total 813 across 17 RRBs. Remaining zones awaited', status: 'expected' },
      { label: 'Scorecard link', value: 'Live from 19 December 2026 (reported activated 19 Dec evening); available till 3 January 2027, 11:55 PM — log in on the official RRB/DigiALM candidate login with registration number + date of birth (DDMMYYYY)', status: 'live' },
      { label: 'Vision certificate for CBAT', value: 'Original Annexure VI certificate (VI-A for Ex-Servicemen) issued within 3 months before CBAT is compulsory — without it you will not be allowed in CBAT', status: 'live' },
      { label: 'CBAT (tentative)', value: '27 January 2027 (tentative schedule notice dated 23 December 2026)', status: 'expected' },
      { label: 'CBAT city slip & e-call letter', value: 'Exam city/date + SC/ST travel authority link live 10 days before the final exam date on all RRB official websites; e-call letters about 4 days before the exam date in the city intimation link', status: 'expected' },
      { label: 'CBAT exam-day documents', value: 'Same original photo ID as mentioned in the application + original vision certificate Annexure VI (VI-A for Ex-Servicemen) issued within 3 months before CBAT, with eye specialist seal showing ophthalmology qualification/position — without it CBAT entry is not allowed; keep Aadhaar unlocked in UIDAI', status: 'live' },
      { label: 'Final merit', value: '70% CBT + 30% CBAT; minimum T-score 42 in each CBAT battery', status: 'live' },
    ],
    detailTable: {
      title: 'Zone-wise CBAT shortlist count + cutoff marks (out of 100) — official RRB notices dated 18 Dec 2026',
      columns: ['RRB zone', 'Shortlisted for CBAT + category cutoff'],
      rows: [
        ['RRB Ranchi', '117 shortlisted · UR 93.6027 · SC 87.54209 · ST 84.17508 · OBC 91.91919 · EWS 92.85626 · ESM 78.11447'],
        ['RRB Ahmedabad', '89 shortlisted · UR 98.2938 · SC 92.94431 · ST 90.81258 · OBC 96.94186 · EWS 97.32139 · ESM 84.05919'],
        ['RRB Malda', '58 shortlisted · UR 96.11453 · SC 91.33333 · OBC 94.60849'],
        ['RRB Patna', '51 shortlisted · UR 98.66667 · SC 94.10168 · ST 84.29919 · OBC 97.37956 · EWS 97.33333'],
        ['RRB Bhubaneswar', '51 shortlisted · UR 95.23135 · SC 86.23953 · OBC 89.35877 · EWS 90.57239'],
        ['RRB Mumbai', '48 shortlisted · UR 92.82576 · OBC 89.8581'],
        ['RRB Gorakhpur', '42 shortlisted · UR 97.33333 · OBC 96.73782'],
        ['RRB Siliguri', '40 shortlisted · UR 96.05686 · SC 93.54153 · OBC 93.66667 · EWS 94.98692 · ESM 75.89439'],
        ['RRB Prayagraj', '33 shortlisted · UR 96.71075 · ST 88.66667'],
        ['RRB Thiruvananthapuram', '33 shortlisted · UR 93.4093 · OBC 91.58249 · EWS 89.08052'],
        ['RRB Bilaspur', '32 shortlisted · UR 91.01054 · OBC 86.86869'],
        ['RRB Muzaffarpur', '24 shortlisted · SC 84.17205 · ST 85.83618 · OBC 93.58425'],
        ['RRB Ajmer', '8 shortlisted · SC 90.52648'],
        ['RRB Chennai', '73 shortlisted — circulating count, official PDF confirmation awaited (cutoff awaited)'],
        ['RRB Bengaluru', '65 shortlisted — circulating count, official PDF confirmation awaited (cutoff awaited)'],
        ['RRB Secunderabad', '41 shortlisted — circulating count, official PDF confirmation awaited (cutoff awaited)'],
        ['RRB Guwahati', '8 shortlisted — circulating count, official PDF confirmation awaited (cutoff awaited)'],
        ['Other RRB zones', 'Awaited — zone notice not verified yet; check your RRB official website'],
      ],
      note: 'Cutoff is zone-wise and category-wise (CAT_NO 1, out of 100 normalised marks) — there is no All-India cutoff. A category missing in a zone row means the zone notice prints no separate cutoff for that category. Total of the 13 verified zones: 626 candidates. Chennai 73, Bengaluru 65, Secunderabad 41 and Guwahati 8 are circulating counts reported on 19 December 2026 (official PDF confirmation awaited, cutoff not published yet), taking the reported total to 813 across 17 RRBs. Your own qualifying status is confirmed only by your zone result PDF and the official scorecard.',
    },
    faqs: [
      { q: 'How many candidates are shortlisted for Section Controller CBAT zone-wise?', a: 'In the 13 official RRB zone notices dated 18 December 2026 verified so far, 626 candidates are shortlisted for CBAT under CEN 03/2026: Ranchi 117, Ahmedabad 89, Malda 58, Patna 51, Bhubaneswar 51, Mumbai 48, Gorakhpur 42, Siliguri 40, Prayagraj 33, Thiruvananthapuram 33, Bilaspur 32, Muzaffarpur 24 and Ajmer 8. Remaining zones are awaited. Confirm your status from your zone official result PDF and the scorecard link.' },
      { q: 'What is the RRB Section Controller cutoff 2026 zone-wise?', a: 'Cutoff is zone-wise and category-wise out of 100. UR cutoff examples: Patna 98.66667, Ahmedabad 98.2938, Gorakhpur 97.33333, Prayagraj 96.71075, Malda 96.11453, Siliguri 96.05686, Bhubaneswar 95.23135, Ranchi 93.6027, Thiruvananthapuram 93.4093, Mumbai 92.82576 and Bilaspur 91.01054. Full category-wise cutoff for all 13 verified zones is in the table above.' },
      { q: 'Is the RRB Section Controller result 2026 out?', a: 'The CEN 03/2026 CBT result started releasing RRB-wise from 18 December 2026, shortlisting candidates for CBAT. Zones publish progressively, so check your own RRB official website for your zone result PDF and cutoff — there is no single All-India cutoff list.' },
      { q: 'Is the Section Controller scorecard link live?', a: 'Yes — the scorecard link was scheduled for 19 December 2026 at 5:00 PM as per the zone notices and was reported activated on 19 December evening. It remains available till 3 January 2027, 11:55 PM. Log in on the official RRB/DigiALM candidate login with your registration number and date of birth to see your percentile and normalised marks.' },
      { q: 'What is the Section Controller CBAT date?', a: 'As per the RRB tentative schedule notice dated 23 December 2026, the Computer Based Aptitude Test (CBAT) is tentatively scheduled on 27 January 2027. The exam city/date and SC/ST travel authority link will go live 10 days before the final exam date, and e-call letters about 4 days before. Carry the same original photo ID as in your application and the original vision certificate (Annexure VI, VI-A for Ex-Servicemen) issued within 3 months before CBAT — without it you will not be allowed to appear — and keep your Aadhaar unlocked. Final merit is 70% CBT plus 30% CBAT, and you need a minimum T-score of 42 in each CBAT battery to qualify.' },
    ],
    related: ['rrb-section-controller-vacancy', 'rrb-section-controller-answer-key', 'railway-updates'],
  },
  {
    id: 'station-master-exam-date-cen-08-2026',
    examKey: 'station-master', kind: 'exam-date', route: 'rrb-station-master-exam-date',
    group: 'Exam Dates', cen: '08/2026', status: 'live', statusLabel: 'Schedule Announced',
    headline: 'RRB Station Master Exam Date 2027 (CEN 08/2026) — CBT in First Week of February, 1,265 Posts',
    title: 'RRB Station Master Exam Date 2027 (CEN 08/2026): CBT in First Week of February, 1,265 Posts',
    description: 'As per the RRB notice dated 16 Dec 2026, Station Master CBT under CEN 08/2026 (1,265 posts) is tentatively scheduled in the first week of February 2027. Exact date awaited. City slip about 10 days before, e-call about 4 days before the exam.',
    noticeDate: '2026-12-16', updatedAt: '2026-12-18', vacancy: '1,265 posts',
    officialUrl: RRB_HOME,
    officialPdfUrl: 'https://rrb.indianrailways.gov.in/-/image/1797427557397Indicative_Notice_Regarding_Tentative_Schedule_of_CBT_for_the_Post_of_Station_Master.-1-2_organized.pdf/examsDocuments',
    sourceNote: 'Source: Official RRB notice dated 16 December 2026 (rrb.indianrailways.gov.in).',
    quickAnswerEn: 'As per the RRB notice dated 16 December 2026, the Computer Based Test for Station Master posts under CEN 08/2026 (1,265 vacancies) is tentatively scheduled in the first week of February 2027. The exact exam date and shift will be notified separately. Candidates will see their exam city about 10 days before the exam and download the e-call letter about 4 days before.',
    quickAnswerHi: '16 दिसंबर 2026 के RRB नोटिस के अनुसार, CEN 08/2026 (1,265 पद) के अंतर्गत Station Master पदों की Computer Based Test फरवरी 2027 के पहले सप्ताह में संभावित है। सटीक परीक्षा तिथि और शिफ्ट अलग से सूचित की जाएगी। अभ्यर्थियों को परीक्षा से लगभग 10 दिन पहले परीक्षा शहर दिखेगा और ई-कॉल लेटर लगभग 4 दिन पहले मिलेगा।',
    keyDates: [
      { label: 'CBT (tentative)', value: 'First week of February 2027 — exact date not announced yet', status: 'expected' },
      { label: 'Applications', value: 'Closed 25 November 2026; correction window closed 7 December 2026', status: 'closed' },
      { label: 'City intimation', value: 'About 10 days before the exam (expected)', status: 'expected' },
      { label: 'E-call letter', value: 'About 4 days before the exam (expected)', status: 'expected' },
    ],
    faqs: [
      { q: 'When is the RRB Station Master exam 2027?', a: 'The CBT for Station Master under CEN 08/2026 is tentatively scheduled in the first week of February 2027, as per the RRB notice dated 16 December 2026. The exact date has not been announced yet — any exact February date you see elsewhere is a guess.' },
      { q: 'How many Station Master vacancies are there in CEN 08/2026?', a: 'There are 1,265 Station Master vacancies (Level 6) under CEN 08/2026. An earlier indicative figure of 1,215 was corrected to 1,265 by corrigendum, so use 1,265.' },
      { q: 'Is Station Master part of NTPC this year?', a: 'No. In this cycle Station Master is a separate recruitment under CEN 08/2026 with its own CBT and CBAT aptitude test, not part of NTPC Graduate CEN 06/2026.' },
    ],
    related: ['rrb-station-master-vacancy', 'rrb-station-master-admit-card', 'rrb-ntpc-station-master'],
  },
  {
    id: 'ministerial-exam-date-cen-09-2026',
    examKey: 'ministerial', kind: 'exam-date', route: 'rrb-ministerial-exam-date',
    group: 'Exam Dates', cen: '09/2026', status: 'live', statusLabel: 'Schedule Announced',
    headline: 'RRB Ministerial & Isolated Categories Exam Date 2027 (CEN 09/2026) — CBT on 11 & 12 January, 191 Posts',
    title: 'RRB Isolated Categories Exam Date 2027 (CEN 09/2026): CBT on 11 & 12 January, 191 Posts',
    description: 'RRB Ministerial and Isolated Categories CBT under CEN 09/2026 (191 posts) is tentatively scheduled on 11 and 12 January 2027, per the notice dated 16 Dec 2026. Correction window closed 16 Dec. City slip expected about 10 days before, e-call about 4 days before.',
    noticeDate: '2026-12-16', updatedAt: '2026-12-18', vacancy: '191 posts',
    officialUrl: RRB_HOME,
    officialPdfUrl: 'https://rrb.indianrailways.gov.in/-/image/1797426658044RRB_Guwahati_CEN_09-2026_CBT_Notice_English.pdf/examsDocuments',
    sourceNote: 'Source: Official RRB notice dated 16 December 2026 (rrb.indianrailways.gov.in).',
    quickAnswerEn: 'The Railway Recruitment Boards have tentatively scheduled the Computer Based Test for Ministerial and Isolated Categories under CEN 09/2026 (191 posts) on 11 and 12 January 2027, as per the notice dated 16 December 2026. The exam city and date link will go live about 10 days before the exam, and the e-call letter about 4 days before, on the official RRB website.',
    quickAnswerHi: 'रेलवे भर्ती बोर्डों ने 16 दिसंबर 2026 के नोटिस के अनुसार CEN 09/2026 (191 पद) के अंतर्गत Ministerial और Isolated Categories की Computer Based Test 11 और 12 जनवरी 2027 को संभावित रूप से निर्धारित की है। परीक्षा शहर और तिथि का लिंक परीक्षा से लगभग 10 दिन पहले और ई-कॉल लेटर लगभग 4 दिन पहले आधिकारिक RRB वेबसाइट पर लाइव होगा।',
    keyDates: [
      { label: 'CBT (tentative)', value: '11 and 12 January 2027', status: 'live' },
      { label: 'Applications', value: 'Closed 4 December 2026', status: 'closed' },
      { label: 'Correction window', value: 'Closed 16 December 2026', status: 'closed' },
      { label: 'City intimation', value: 'Expected about 10 days before the exam (around 1–2 January 2027)', status: 'expected' },
      { label: 'E-call letter', value: 'Expected about 4 days before the exam (around 7–8 January 2027)', status: 'expected' },
    ],
    faqs: [
      { q: 'What is the RRB Isolated Categories exam date 2027?', a: 'The CBT for Ministerial and Isolated Categories under CEN 09/2026 is tentatively scheduled on 11 and 12 January 2027, as per the RRB notice dated 16 December 2026.' },
      { q: 'How many vacancies are there in CEN 09/2026?', a: 'There are 191 posts across 7 categories, including Junior Translator (Hindi) 79, Lab Assistant Grade III 36, Staff and Welfare Inspector 27, Public Prosecutor 21, Chief Law Assistant 17, Senior Publicity Inspector 8 and Scientific Assistant (Training) 3. The earlier indicative figure of about 195 is outdated.' },
      { q: 'Is the CEN 09/2026 correction window still open?', a: 'No. The correction window closed on 16 December 2026. Applications had closed on 4 December 2026.' },
    ],
    related: ['rrb-ministerial-vacancy', 'rrb-ministerial-admit-card', 'railway-updates'],
  },
  {
    id: 'alp-cbat-result-cen-01-2025',
    examKey: 'alp', kind: 'result', route: 'rrb-alp-result',
    group: 'Results & Scorecards', cen: '01/2025', status: 'out', statusLabel: 'Result Out — All Zones; Kolkata DV 4–19 Jan, Secunderabad DV 4 Jan–9 Feb 2027',
    headline: 'RRB ALP CBAT Result 2026 Out (CEN 01/2025) — All 20 Zones DV Shortlist, Kolkata DV 4–19 Jan, Secunderabad DV 4 Jan–9 Feb 2027, Scorecard Live',
    title: 'RRB ALP CBAT Result 2026 Out: Scorecard Link, Zone-wise DV List & Cutoff (CEN 01/2025)',
    description: 'RRB ALP CEN 01/2025 CBAT result and DV shortlist out zone-wise from 16 Dec 2026 (all 20 RRB regions published, 10,968 shortlisted in total; Chandigarh out with 433 shortlisted, notice dated 18 Dec 2026). RRB Kolkata DV for its 720 shortlisted candidates is scheduled 4, 5, 6, 11, 12, 13, 18 and 19 Jan 2027 at RRB Kolkata, Chitpur (notice dated 22 Dec 2026). RRB Secunderabad DV for its 1,573 shortlisted candidates is scheduled 4 Jan to 9 Feb 2027 at RRB Secunderabad, South Lallaguda (notice dated 18 Dec 2026). Scorecard live 17 Dec 2026, 2 PM IST for 15 days on the official Digialm login.',
    noticeDate: '2026-12-16', updatedAt: '2026-12-23', vacancy: '10,970 posts',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    sourceNote: 'Source: Official RRB zone result notices dated 16–18 December 2026 (rrb.indianrailways.gov.in); zone-wise official PDFs are linked in the table on this page. RRB Kolkata DV schedule notice dated 22 December 2026 (signed Chairman/RRB Kolkata) lists all 720 Kolkata shortlisted candidates for DV on 4, 5, 6, 11, 12, 13, 18 and 19 January 2027 (FN reporting 8:00 AM, AN reporting 12:00 PM) at Railway Recruitment Board Kolkata, Metro Railway A.V. Complex, Chitpur, Opp. R. G. Kar Medical College & Hospital, R. G. Kar Road, Kolkata-700037; block dates 20 January 2027 (for 4–6 and 11 Jan FN sessions) and 1 February 2027 (remaining sessions), reporting 9:00 AM. E-call letter download alerts are being sent by SMS/email; document upload portal oirms-ir.gov.in/rrbdv is active from 10 days before your DV date till your DV date. RRB Secunderabad DV schedule notice dated 18 December 2026 (signed Chairman/RRB Secunderabad) lists its 1,573 shortlisted candidates for DV from 4 January to 9 February 2027 (reporting 9:00 AM and 2:00 PM sessions) at Railway Recruitment Board, South Lallaguda, behind IRISET Complex, Secunderabad-500017 (Telangana), with block dates given in the notice for absentees. Document upload on oirms-ir.gov.in/rrbdv is active from 24 December 2026 till the DV/block date; DV e-call letter download is through the Digialm login link given in the notice, with intimation by registered email/SMS about a week before the DV date.',
    quickAnswerEn: 'The RRB ALP CBAT result for CEN 01/2025 (10,970 posts) has been released RRB-wise from 16 December 2026, shortlisting candidates for Document Verification and Medical Examination. All 20 RRB regions have published their lists, with 10,968 candidates shortlisted in total; Chandigarh is out with 433 shortlisted (notice dated 18 December 2026). RRB Kolkata has published its DV schedule: its 720 shortlisted candidates report for Document Verification on 4, 5, 6, 11, 12, 13, 18 or 19 January 2027 (FN 8:00 AM / AN 12:00 PM) at RRB Kolkata, Metro Railway A.V. Complex, Chitpur, Kolkata-700037, with block dates 20 January and 1 February 2027 (notice dated 22 December 2026). RRB Secunderabad has also published its DV schedule: its 1,573 shortlisted candidates report for Document Verification between 4 January and 9 February 2027 (reporting 9:00 AM / 2:00 PM) at RRB Secunderabad, South Lallaguda, behind IRISET Complex, Secunderabad-500017 (notice dated 18 December 2026); document upload on oirms-ir.gov.in/rrbdv opens 24 December 2026. The CBAT scorecard is live from 17 December 2026 (2 PM) for 15 days on the official RRB websites.',
    quickAnswerHi: 'CEN 01/2025 (10,970 पद) का RRB ALP CBAT परिणाम 16 दिसंबर 2026 से RRB-वार जारी हो गया है, जिसमें अभ्यर्थियों को Document Verification और Medical Examination के लिए शॉर्टलिस्ट किया गया है। सभी 20 RRB क्षेत्रों की सूची प्रकाशित हो चुकी है, कुल 10,968 अभ्यर्थी शॉर्टलिस्ट हुए हैं; चंडीगढ़ का परिणाम 433 शॉर्टलिस्ट अभ्यर्थियों के साथ आ गया है (नोटिस दिनांक 18 दिसंबर 2026)। RRB Kolkata ने अपना DV schedule जारी किया है: उसके 720 शॉर्टलिस्ट अभ्यर्थी 4, 5, 6, 11, 12, 13, 18 या 19 जनवरी 2027 को (FN सुबह 8 बजे / AN दोपहर 12 बजे) RRB Kolkata, Metro Railway A.V. Complex, Chitpur, Kolkata-700037 में Document Verification के लिए रिपोर्ट करेंगे; block dates 20 जनवरी और 1 फरवरी 2027 हैं (नोटिस दिनांक 22 दिसंबर 2026)। RRB Secunderabad ने भी अपना DV schedule जारी किया है: उसके 1,573 शॉर्टलिस्ट अभ्यर्थी 4 जनवरी से 9 फरवरी 2027 के बीच (reporting सुबह 9 बजे / दोपहर 2 बजे) RRB Secunderabad, South Lallaguda, IRISET Complex के पीछे, Secunderabad-500017 में Document Verification के लिए रिपोर्ट करेंगे (नोटिस दिनांक 18 दिसंबर 2026); oirms-ir.gov.in/rrbdv पर दस्तावेज़ अपलोड 24 दिसंबर 2026 से शुरू होगा। CBAT स्कोरकार्ड 17 दिसंबर 2026 (दोपहर 2 बजे) से 15 दिनों के लिए आधिकारिक RRB वेबसाइटों पर लाइव है।',
    keyDates: [
      { label: 'CBAT result (zone-wise)', value: 'Out from 16 December 2026 — all 20 regions published (10,968 shortlisted; Chandigarh 433, notice dated 18 December 2026)', status: 'out' },
      { label: 'Scorecard', value: 'Live from 17 December 2026, 2:00 PM IST, for 15 days', status: 'live' },
      { label: 'Kolkata DV schedule (720 candidates)', value: '4, 5, 6, 11, 12, 13, 18 and 19 January 2027 at RRB Kolkata, Metro Railway A.V. Complex, Chitpur, Kolkata-700037 — FN reporting 8:00 AM, AN reporting 12:00 PM; block dates 20 January 2027 and 1 February 2027 (9:00 AM). Notice dated 22 December 2026; e-call letter alerts by SMS/email', status: 'out' },
      { label: 'Secunderabad DV schedule (1,573 candidates)', value: '4 January to 9 February 2027 at RRB Secunderabad, South Lallaguda, behind IRISET Complex, Secunderabad-500017 — reporting 9:00 AM and 2:00 PM sessions; block dates for absentees are given in the notice. Notice dated 18 December 2026; document upload on oirms-ir.gov.in/rrbdv from 24 December 2026, e-call letter via the Digialm login link in the notice', status: 'out' },
      { label: 'DV schedule (other zones)', value: 'Zone-wise DV and medical schedules are being published by RRBs (e.g. Ahmedabad, Mumbai notices dated 17 December 2026) — check your zone notice and e-call letter', status: 'live' },
    ],
    faqs: [
      { q: 'Is the RRB ALP CBAT result out for all zones?', a: 'The CEN 01/2025 CBAT result started coming zone-wise on 16 December 2026. All 20 RRB regions have published their DV shortlists, with 10,968 candidates shortlisted in total; Chandigarh published its list of 433 shortlisted candidates in its notice dated 18 December 2026. Always confirm on your zone official RRB website.' },
      { q: 'When is RRB Kolkata ALP Document Verification (CEN 01/2025)?', a: 'RRB Kolkata DV for its 720 shortlisted candidates is scheduled on 4, 5, 6, 11, 12, 13, 18 and 19 January 2027 at Railway Recruitment Board Kolkata, Metro Railway A.V. Complex, Chitpur, Opp. R. G. Kar Medical College & Hospital, R. G. Kar Road, Kolkata-700037 (FN session reporting 8:00 AM, AN session 12:00 PM), as per the notice dated 22 December 2026. Block dates are 20 January 2027 and 1 February 2027 (9:00 AM) depending on your session. Download your e-call letter from the RRB website (SMS/email alerts are being sent), upload documents on oirms-ir.gov.in/rrbdv from 10 days before your DV date, and carry originals with one set of self-attested A4 photocopies and at least 6 passport-size photographs. Medical examination is generally the next day after DV (fee Rs 24), so stay prepared for more than four days.' },
      { q: 'When is RRB Secunderabad ALP Document Verification (CEN 01/2025)?', a: 'RRB Secunderabad DV for its 1,573 shortlisted candidates is scheduled from 4 January to 9 February 2027 at Railway Recruitment Board, South Lallaguda, behind IRISET Complex, Secunderabad-500017 (Telangana), with reporting at 9:00 AM and 2:00 PM depending on your session, as per the notice dated 18 December 2026. Check your exact date in the notice roll-number list and your DV e-call letter (download through the Digialm login link given in the notice; intimation by registered email/SMS about a week before your DV date). Upload documents, photograph and signature on oirms-ir.gov.in/rrbdv from 24 December 2026, and carry originals with two sets of self-attested A4 photocopies, 3 passport-size and 3 stamp-size photographs. Medical examination follows DV at a nominated railway hospital (fee Rs 24), so stay prepared for 4-5 days. Absentees get only the block date given in the notice; missing both cancels candidature.' },
      { q: 'How long is the ALP CBAT scorecard link open?', a: 'The individual scorecard is live from 17 December 2026, 2:00 PM IST, for 15 days on the official Digialm login (registration number + date of birth). Download it before the link closes.' },
    ],
    related: ['rrb-alp-answer-key', 'rrb-alp-cutoff', 'railway-updates'],
  },
  {
    id: 'sports-quota-rrc-nr-er-2026',
    examKey: 'sports-quota', kind: 'vacancy', route: 'railway-updates',
    group: 'Vacancies & Apply', cen: 'RRC/NR-04/2026-27 & RRC ER 2026-27', status: 'live', statusLabel: 'Apply Open',
    headline: 'Railway Sports Quota Vacancy 2026 — RRC Northern Railway 21 Posts (Last Date 30 Dec), RRC Eastern Railway 60 Posts (Last Date 8 Jan 2027)',
    title: 'Railway Sports Quota Vacancy 2026: RRC NR 21 Posts, RRC ER 60 Posts — Apply Online',
    description: 'Railway Sports Quota recruitment 2026-27: RRC Northern Railway 21 posts, apply by 30 Dec 2026 on rrcnr.org. RRC Eastern Railway 60 posts, apply by 8 Jan 2027 on rrcer.org. Official links only.',
    noticeDate: '2026-12-09', updatedAt: '2026-12-18', vacancy: '21 + 60 posts',
    officialUrl: 'https://rrcnr.org/', officialPdfUrl: null,
    sourceNote: 'Source: Official RRC Northern Railway (rrcnr.org) and RRC Eastern Railway (rrcer.org) sports quota notices. Confirm eligibility and sports achievements in the official notice before applying.',
    quickAnswerEn: 'Two Railway Sports Quota recruitments are open. RRC Northern Railway (RRC/NR-04/2026-27) has 21 sports quota posts with applications open till 30 December 2026 on rrcnr.org. RRC Eastern Railway has 60 sports quota posts (Level 4/5: 5, Level 2/3: 16, Level 1: 39) with applications open till 8 January 2027, 6 PM, on rrcer.org. Apply only on the official RRC websites.',
    quickAnswerHi: 'दो रेलवे स्पोर्ट्स कोटा भर्तियाँ खुली हैं। RRC Northern Railway (RRC/NR-04/2026-27) में 21 स्पोर्ट्स कोटा पद हैं और आवेदन rrcnr.org पर 30 दिसंबर 2026 तक खुले हैं। RRC Eastern Railway में 60 स्पोर्ट्स कोटा पद हैं (Level 4/5: 5, Level 2/3: 16, Level 1: 39) और आवेदन rrcer.org पर 8 जनवरी 2027 शाम 6 बजे तक खुले हैं। आवेदन केवल आधिकारिक RRC वेबसाइटों पर करें।',
    keyDates: [
      { label: 'RRC Northern Railway — 21 posts', value: 'Apply 1–30 December 2026 on rrcnr.org', status: 'live' },
      { label: 'RRC Eastern Railway — 60 posts', value: 'Apply 9 December 2026 – 8 January 2027 (6 PM) on rrcer.org', status: 'live' },
    ],
    faqs: [
      { q: 'What is the last date for Railway Sports Quota 2026?', a: 'RRC Northern Railway sports quota (21 posts) applications close on 30 December 2026. RRC Eastern Railway sports quota (60 posts) applications close on 8 January 2027 at 6 PM. Apply only on the official rrcnr.org and rrcer.org websites.' },
    ],
    related: ['railway-updates'],
  },
  // ---- Answer-key status entries (per-exam answer-key pages) ----
  {
    id: 'ntpc-answer-key-status', examKey: 'ntpc', kind: 'answer-key', route: 'rrb-ntpc-answer-key',
    group: 'Answer Keys', cen: '06/2026 & 07/2026', status: 'expected', statusLabel: 'Answer Key Awaited (Exam Upcoming)',
    headline: 'RRB NTPC Answer Key 2026 (CEN 06/2026 & 07/2026) — CBT From 23 Dec, Key After Exam',
    title: 'RRB NTPC Answer Key 2026 (CEN 06/2026 & 07/2026): CBT From 23 Dec, Objection Link After Exam',
    description: 'RRB NTPC Graduate CBT-1 (CEN 06/2026) is on 23–31 Dec 2026 and Undergraduate CBT-1 (CEN 07/2026) on 2–11 Jan 2027. The official answer key and objection link come after the exam on the RRB website; check your score free with the Answer Key Checker.',
    noticeDate: '2026-12-12', updatedAt: '2026-12-18', vacancy: '3,548 + 1,688 posts',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    sourceNote: 'Source: Official RRB exam schedule notices (December 2026). Answer key is published only on the official RRB / Digialm login after the CBT.',
    quickAnswerEn: 'The RRB NTPC answer key for CEN 06/2026 (Graduate) and CEN 07/2026 (Undergraduate) is not out yet because the CBT-1 exams are still upcoming — Graduate on 23, 24, 28, 29, 30 and 31 December 2026 and Undergraduate on 2, 4, 5, 6, 7, 8, 9 and 11 January 2027. The official answer key, response sheet and objection link are published on the RRB website after the exam; then check your score, rank and expected cutoff free here.',
    quickAnswerHi: 'CEN 06/2026 (Graduate) और CEN 07/2026 (Undergraduate) की RRB NTPC उत्तर कुंजी अभी जारी नहीं हुई है क्योंकि CBT-1 परीक्षाएँ अभी होने वाली हैं — Graduate 23, 24, 28, 29, 30 और 31 दिसंबर 2026 को और Undergraduate 2, 4, 5, 6, 7, 8, 9 और 11 जनवरी 2027 को। आधिकारिक उत्तर कुंजी, रिस्पॉन्स शीट और आपत्ति लिंक परीक्षा के बाद RRB वेबसाइट पर प्रकाशित होते हैं; फिर यहाँ मुफ़्त में अपना स्कोर, रैंक और अपेक्षित कटऑफ जाँचें।',
    keyDates: [
      { label: 'Graduate CBT-1', value: '23, 24, 28, 29, 30, 31 December 2026', status: 'live' },
      { label: 'Undergraduate CBT-1', value: '2, 4, 5, 6, 7, 8, 9, 11 January 2027', status: 'live' },
      { label: 'Answer key & objection link', value: 'After the CBT, on the official RRB website (date not announced yet)', status: 'expected' },
    ],
    faqs: [
      { q: 'When will the RRB NTPC answer key 2026 come?', a: 'After the CBT-1 exams — Graduate CBT-1 runs 23–31 December 2026 and Undergraduate CBT-1 runs 2–11 January 2027. RRB publishes the answer key, response sheet and objection link on the official website after the exam; no official answer-key date has been announced yet.' },
      { q: 'How do I check my NTPC score from the answer key?', a: 'Download your response sheet from the official RRB login, then use the free RailwayPrep NTPC Answer Key Checker to get your raw score (+1 / −1/3), All-India and zone rank, and expected cutoff range.' },
    ],
    related: ['tools/rrb-ntpc-answer-key-calculator', 'rrb-ntpc-result', 'rrb-ntpc-cutoff'],
  },
  {
    id: 'alp-answer-key-status', examKey: 'alp', kind: 'answer-key', route: 'rrb-alp-answer-key',
    group: 'Answer Keys', cen: '01/2026', status: 'closed', statusLabel: 'Objection Window Closed',
    headline: 'RRB ALP Answer Key 2026 (CEN 01/2026) — CBT-1 Key Out, Objections Closed, Result Awaited',
    title: 'RRB ALP Answer Key 2026 (CEN 01/2026): CBT-1 Key, Objection Closed, Result Awaited',
    description: 'RRB ALP CEN 01/2026 (14,627 posts) CBT-1 was held 3–5 Nov 2026; the answer key came on 12 Nov 2026 and objections closed on 19 Nov 2026. CBT-1 result is awaited — no official date announced. Check your score with the free Answer Key Checker.',
    noticeDate: '2026-11-12', updatedAt: '2026-12-18', vacancy: '14,627 posts',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    sourceNote: 'Source: Official RRB answer key / objection tracker notices (November 2026).',
    quickAnswerEn: 'RRB ALP CBT-1 under CEN 01/2026 (14,627 posts) was held from 3 to 5 November 2026. The official answer key and response sheet were released on 12 November 2026 and the objection window closed on 19 November 2026. The CBT-1 result is awaited and no official result date has been announced yet. You can still estimate your score and rank with the free Answer Key Checker.',
    quickAnswerHi: 'CEN 01/2026 (14,627 पद) की RRB ALP CBT-1 परीक्षा 3 से 5 नवंबर 2026 को हुई थी। आधिकारिक उत्तर कुंजी और रिस्पॉन्स शीट 12 नवंबर 2026 को जारी हुई और आपत्ति विंडो 19 नवंबर 2026 को बंद हो गई। CBT-1 परिणाम की प्रतीक्षा है और अभी कोई आधिकारिक परिणाम तिथि घोषित नहीं हुई है। आप मुफ़्त Answer Key Checker से अपना स्कोर और रैंक अनुमानित कर सकते हैं।',
    keyDates: [
      { label: 'CBT-1 exam', value: '3–5 November 2026', status: 'closed' },
      { label: 'Answer key released', value: '12 November 2026', status: 'closed' },
      { label: 'Objection window', value: 'Closed 19 November 2026', status: 'closed' },
      { label: 'CBT-1 result', value: 'Awaited — no official date announced', status: 'expected' },
    ],
    faqs: [
      { q: 'Is the RRB ALP answer key 2026 objection window open?', a: 'No. For CEN 01/2026 the answer key was released on 12 November 2026 and objections closed on 19 November 2026. The CBT-1 result is awaited with no official date announced yet.' },
    ],
    related: ['tools/rrb-alp-answer-key-calculator', 'rrb-alp-result', 'rrb-alp-cutoff'],
  },
  {
    id: 'je-answer-key-status', examKey: 'je', kind: 'answer-key', route: 'rrb-je-answer-key',
    group: 'Answer Keys', cen: '04/2026', status: 'out', statusLabel: 'CBT-1 Result Out — 13 RRBs, 42,211 Shortlisted',
    headline: 'RRB JE Answer Key 2026 (CEN 04/2026) — CBT-1 Key Out, Objections Closed, Result Out',
    title: 'RRB JE Answer Key 2026 (CEN 04/2026): CBT-1 Key, Objection Closed, Result Out',
    description: 'RRB JE CEN 04/2026 (4,487 posts) CBT-1 was held 27–28 Oct and 2 Nov 2026; answer key objections closed on 20 Nov 2026. CBT-1 result is out RRB-wise — 13 RRBs, 42,211 shortlisted for CBT-2; scorecard live till 5 Jan 2027, CBT-2 tentative 19 Jan 2027. Check your score free with the Answer Key Checker.',
    noticeDate: '2026-11-10', updatedAt: '2026-12-22', vacancy: '4,487 posts',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    sourceNote: 'Source: Official RRB answer key / objection tracker notices (November 2026) and official RRB zone CBT-1 result notices dated 21 December 2026 — 13 RRBs verified, 42,211 candidates shortlisted for CBT-2; remaining RRB zones awaited. Vacancies revised to 4,487 by Corrigendum-2 dated 4 November 2026.',
    quickAnswerEn: 'RRB JE CBT-1 under CEN 04/2026 (4,487 posts) was held on 27–28 October and 2 November 2026. The official answer key was released in November 2026 and the objection window closed on 20 November 2026. The CBT-1 result is now out RRB-wise: 13 RRBs declared results on 21 December 2026 with 42,211 candidates shortlisted for CBT-2 (remaining zones awaited). The scorecard login is live till 5 January 2027 and CBT-2 is tentatively scheduled on 19 January 2027. Estimate your score and expected cutoff with the free Answer Key Checker.',
    quickAnswerHi: 'CEN 04/2026 (4,487 पद) की RRB JE CBT-1 परीक्षा 27–28 अक्टूबर और 2 नवंबर 2026 को हुई थी। आधिकारिक उत्तर कुंजी नवंबर 2026 में जारी हुई और आपत्ति विंडो 20 नवंबर 2026 को बंद हो गई। CBT-1 परिणाम अब RRB-वार जारी हो गया है: 21 दिसंबर 2026 को 13 RRB ने परिणाम घोषित किया और 42,211 अभ्यर्थी CBT-2 के लिए शॉर्टलिस्ट हुए (शेष zones awaited)। स्कोरकार्ड login 5 जनवरी 2027 तक लाइव है और CBT-2 संभावित रूप से 19 जनवरी 2027 को है। मुफ़्त Answer Key Checker से अपना स्कोर और अपेक्षित कटऑफ अनुमानित करें।',
    keyDates: [
      { label: 'CBT-1 exam', value: '27–28 October and 2 November 2026', status: 'closed' },
      { label: 'Objection window', value: 'Closed 20 November 2026', status: 'closed' },
      { label: 'CBT-1 result', value: 'Out RRB-wise from 21 December 2026 — 13 RRBs, 42,211 shortlisted for CBT-2; remaining zones awaited', status: 'out' },
      { label: 'Scorecard login', value: 'Live till 5 January 2027 (registration number + date of birth)', status: 'live' },
      { label: 'CBT-2 exam', value: 'Tentatively 19 January 2027', status: 'expected' },
    ],
    faqs: [
      { q: 'Is the RRB JE CBT-1 result 2026 out?', a: 'Yes, RRB-wise. 13 RRBs declared the CEN 04/2026 CBT-1 result on 21 December 2026, shortlisting 42,211 candidates for CBT-2; remaining zones are awaited. The scorecard login is live till 5 January 2027 and CBT-2 is tentatively scheduled on 19 January 2027. Answer key objections had closed on 20 November 2026.' },
    ],
    related: ['tools/rrb-technician-je-answer-key-calculator', 'rrb-je-result', 'rrb-je-cutoff'],
  },
  {
    id: 'technician-answer-key-status', examKey: 'technician', kind: 'answer-key', route: 'rrb-technician-answer-key',
    group: 'Answer Keys', cen: '02/2026', status: 'closed', statusLabel: 'Objection Window Closed',
    headline: 'RRB Technician Answer Key 2026 (CEN 02/2026) — Key Out, Objections Closed, Result Awaited',
    title: 'RRB Technician Answer Key 2026 (CEN 02/2026): Key Out, Objection Closed, Result Awaited',
    description: 'RRB Technician CEN 02/2026 (7,325 posts) CBT was held 6–9 Oct 2026; answer key came on 15 Oct 2026 and objections closed on 22 Oct 2026. Result is awaited — no official date announced.',
    noticeDate: '2026-10-15', updatedAt: '2026-12-18', vacancy: '7,325 posts',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    sourceNote: 'Source: Official RRB answer key / objection tracker notices (October 2026).',
    quickAnswerEn: 'RRB Technician CBT under CEN 02/2026 (7,325 posts — Grade I Signal 323 and Grade III 7,002) was held from 6 to 9 October 2026. The official answer key was released on 15 October 2026 and the objection window closed on 22 October 2026. The result is awaited and no official result date has been announced yet.',
    quickAnswerHi: 'CEN 02/2026 (7,325 पद — Grade I Signal 323 और Grade III 7,002) की RRB Technician CBT परीक्षा 6 से 9 अक्टूबर 2026 को हुई थी। आधिकारिक उत्तर कुंजी 15 अक्टूबर 2026 को जारी हुई और आपत्ति विंडो 22 अक्टूबर 2026 को बंद हो गई। परिणाम की प्रतीक्षा है और अभी कोई आधिकारिक परिणाम तिथि घोषित नहीं हुई है।',
    keyDates: [
      { label: 'CBT exam', value: '6–9 October 2026', status: 'closed' },
      { label: 'Answer key released', value: '15 October 2026', status: 'closed' },
      { label: 'Objection window', value: 'Closed 22 October 2026', status: 'closed' },
      { label: 'Result', value: 'Awaited — no official date announced', status: 'expected' },
    ],
    faqs: [
      { q: 'When will the RRB Technician result 2026 come?', a: 'The CEN 02/2026 result is awaited. The answer key came on 15 October 2026 and objections closed on 22 October 2026; RRB has not announced an official result date yet.' },
    ],
    related: ['tools/rrb-technician-je-answer-key-calculator', 'rrb-technician-result', 'rrb-technician-cutoff'],
  },
  {
    id: 'group-d-answer-key-status', examKey: 'group-d', kind: 'answer-key', route: 'rrb-group-d-answer-key',
    group: 'Answer Keys', cen: '09/2025', status: 'closed', statusLabel: 'Result Out, Scorecard Window Closed',
    headline: 'RRB Group D Answer Key & Result (CEN 09/2025) — CBT Result Out, PET Schedule Awaited',
    title: 'RRB Group D Answer Key & Result (CEN 09/2025): CBT Result Out, PET Schedule Awaited',
    description: 'RRB Group D Level-1 CEN 09/2025 (22,195 posts) CBT result and PET shortlist came RRB-wise from 12 Nov 2026. The scorecard window (16 Nov–1 Dec 2026) is closed. PET schedule is awaited RRC-wise.',
    noticeDate: '2026-11-12', updatedAt: '2026-12-18', vacancy: '22,195 posts',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    sourceNote: 'Source: Official RRB result notices (November 2026).',
    quickAnswerEn: 'The RRB Group D Level-1 CBT result for CEN 09/2025 (22,195 posts) and the PET shortlist were released RRB-wise from 12 November 2026. The individual scorecard window was open from 16 November to 1 December 2026 and is now closed. The Physical Efficiency Test (PET) schedule is awaited RRC-wise; no official PET date has been announced yet.',
    quickAnswerHi: 'CEN 09/2025 (22,195 पद) का RRB Group D Level-1 CBT परिणाम और PET शॉर्टलिस्ट 12 नवंबर 2026 से RRB-वार जारी हुआ था। व्यक्तिगत स्कोरकार्ड विंडो 16 नवंबर से 1 दिसंबर 2026 तक खुली थी और अब बंद है। Physical Efficiency Test (PET) कार्यक्रम की RRC-वार प्रतीक्षा है; अभी कोई आधिकारिक PET तिथि घोषित नहीं हुई है।',
    keyDates: [
      { label: 'CBT result & PET shortlist', value: 'Out RRB-wise from 12 November 2026', status: 'out' },
      { label: 'Scorecard window', value: 'Closed (was 16 November – 1 December 2026)', status: 'closed' },
      { label: 'PET schedule', value: 'Awaited RRC-wise — no official date announced', status: 'expected' },
    ],
    faqs: [
      { q: 'Is the RRB Group D scorecard link still open?', a: 'No. For CEN 09/2025 the scorecard window was 16 November to 1 December 2026 and is closed. The CBT result and PET shortlist are out RRB-wise; the PET schedule is awaited.' },
    ],
    related: ['tools/rrb-group-d-answer-key-calculator', 'rrb-group-d-result', 'rrb-group-d-cutoff'],
  },
  {
    id: 'rpf-answer-key-status', examKey: 'rpf', kind: 'answer-key', route: 'rrb-rpf-answer-key',
    group: 'Answer Keys', cen: '01/2024 & 02/2024', status: 'awaited', statusLabel: 'No New Notification',
    headline: 'RPF Answer Key — Last Cycle CEN 01/2024 & 02/2024; No New RPF Notification Yet',
    title: 'RPF Answer Key (CEN 01/2024 & 02/2024): No New RPF Notification Yet — Official Update',
    description: 'There is no new RPF SI/Constable notification or answer key for 2026. The last RPF cycle was CEN 01/2024 (SI) and CEN 02/2024 (Constable), 4,660 posts. The next RPF recruitment is expected through the SSC CAPF procedure; wait for the official notice.',
    noticeDate: '2026-12-18', updatedAt: '2026-12-18', vacancy: '4,660 posts (2024 cycle)',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    sourceNote: 'Source: Official RRB websites — no new RPF CEN notification found as of 18 December 2026.',
    quickAnswerEn: 'There is no new RPF Sub-Inspector or Constable notification, exam or answer key for 2026. The last RPF recruitment cycle was CEN 01/2024 (SI) and CEN 02/2024 (Constable) with 4,660 posts. The next RPF recruitment is expected to be conducted through the SSC CAPF procedure under the amended RPF rules, but no official notice has been published yet — do not apply on any unofficial RPF vacancy page.',
    quickAnswerHi: '2026 के लिए कोई नई RPF Sub-Inspector या Constable अधिसूचना, परीक्षा या उत्तर कुंजी नहीं है। पिछला RPF भर्ती चक्र CEN 01/2024 (SI) और CEN 02/2024 (Constable) था जिसमें 4,660 पद थे। अगली RPF भर्ती संशोधित RPF नियमों के तहत SSC CAPF प्रक्रिया से होने की अपेक्षा है, लेकिन अभी कोई आधिकारिक नोटिस प्रकाशित नहीं हुआ है — किसी अनाधिकारिक RPF रिक्ति पृष्ठ पर आवेदन न करें।',
    keyDates: [
      { label: 'Last RPF cycle', value: 'CEN 01/2024 (SI) & CEN 02/2024 (Constable) — 4,660 posts', status: 'closed' },
      { label: 'New RPF notification', value: 'Not published yet (checked 19 December 2026)', status: 'expected' },
    ],
    faqs: [
      { q: 'Is there an RPF vacancy or answer key in 2026?', a: 'No. No new RPF notification has been published for 2026. The last cycle was CEN 01/2024 and CEN 02/2024. The next recruitment is expected through the SSC CAPF procedure; wait for the official notice on the RRB / SSC websites.' },
    ],
    related: ['rrb-rpf-vacancy', 'rrb-rpf-result', 'rrb-rpf-cutoff'],
  },
  {
    id: 'paramedical-answer-key-status', examKey: 'paramedical', kind: 'answer-key', route: 'rrb-paramedical-answer-key',
    group: 'Answer Keys', cen: '05/2026', status: 'closed', statusLabel: 'Objection Window Closed',
    headline: 'RRB Paramedical Answer Key 2026 (CEN 05/2026) — Key Out 8 Dec, Objections Closed, Result Awaited',
    title: 'RRB Paramedical Answer Key 2026 (CEN 05/2026): Key Out, Objection Closed, Result Awaited',
    description: 'RRB Paramedical CEN 05/2026 (590 posts) CBT was held 23 and 25 Nov 2026; the answer key came on 8 Dec 2026 and objections closed on 14 Dec 2026. Result is awaited — no official date announced.',
    noticeDate: '2026-12-08', updatedAt: '2026-12-18', vacancy: '590 posts',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    sourceNote: 'Source: Official RRB answer key / objection tracker notice dated 8 December 2026.',
    quickAnswerEn: 'RRB Paramedical CBT under CEN 05/2026 (590 posts) was held on 23 and 25 November 2026. The official answer key and response sheet were released on 8 December 2026 and the objection window closed on 14 December 2026. The result is awaited and no official result date has been announced yet. Check your score with the free Paramedical Answer Key Checker.',
    quickAnswerHi: 'CEN 05/2026 (590 पद) की RRB Paramedical CBT परीक्षा 23 और 25 नवंबर 2026 को हुई थी। आधिकारिक उत्तर कुंजी और रिस्पॉन्स शीट 8 दिसंबर 2026 को जारी हुई और आपत्ति विंडो 14 दिसंबर 2026 को बंद हो गई। परिणाम की प्रतीक्षा है और अभी कोई आधिकारिक परिणाम तिथि घोषित नहीं हुई है। मुफ़्त Paramedical Answer Key Checker से अपना स्कोर जाँचें।',
    keyDates: [
      { label: 'CBT exam', value: '23 and 25 November 2026', status: 'closed' },
      { label: 'Answer key released', value: '8 December 2026', status: 'closed' },
      { label: 'Objection window', value: 'Closed 14 December 2026', status: 'closed' },
      { label: 'Result', value: 'Awaited — no official date announced', status: 'expected' },
    ],
    faqs: [
      { q: 'Is the RRB Paramedical objection window still open?', a: 'No. For CEN 05/2026 the answer key came on 8 December 2026 and objections closed on 14 December 2026. The result is awaited with no official date announced yet.' },
    ],
    related: ['tools/rrb-paramedical-answer-key-calculator', 'rrb-paramedical-result', 'railway-updates'],
  },
  {
    id: 'station-master-answer-key-status', examKey: 'station-master', kind: 'answer-key', route: 'rrb-station-master-answer-key',
    group: 'Answer Keys', cen: '08/2026', status: 'expected', statusLabel: 'Answer Key Awaited (Exam Upcoming)',
    headline: 'RRB Station Master Answer Key 2027 (CEN 08/2026) — CBT in February First Week, Key After Exam',
    title: 'RRB Station Master Answer Key 2027 (CEN 08/2026): CBT in February, Key After Exam',
    description: 'RRB Station Master CBT (CEN 08/2026, 1,265 posts) is tentatively in the first week of February 2027. The official answer key and objection link come after the CBT; CBAT follows for shortlisted candidates.',
    noticeDate: '2026-12-16', updatedAt: '2026-12-18', vacancy: '1,265 posts',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    sourceNote: 'Source: Official RRB notice dated 16 December 2026.',
    quickAnswerEn: 'The RRB Station Master answer key for CEN 08/2026 (1,265 posts) is not out yet because the CBT is tentatively scheduled in the first week of February 2027, as per the RRB notice dated 16 December 2026. The official answer key, response sheet and objection link are published on the RRB website after the CBT, followed by CBAT for shortlisted candidates.',
    quickAnswerHi: 'CEN 08/2026 (1,265 पद) की RRB Station Master उत्तर कुंजी अभी जारी नहीं हुई है क्योंकि 16 दिसंबर 2026 के RRB नोटिस के अनुसार CBT फरवरी 2027 के पहले सप्ताह में संभावित है। आधिकारिक उत्तर कुंजी, रिस्पॉन्स शीट और आपत्ति लिंक CBT के बाद RRB वेबसाइट पर प्रकाशित होते हैं, इसके बाद शॉर्टलिस्ट अभ्यर्थियों के लिए CBAT होता है।',
    keyDates: [
      { label: 'CBT (tentative)', value: 'First week of February 2027', status: 'expected' },
      { label: 'Answer key & objection link', value: 'After the CBT, on the official RRB website', status: 'expected' },
    ],
    faqs: [
      { q: 'When will the RRB Station Master answer key come?', a: 'After the CBT, which is tentatively scheduled in the first week of February 2027 for CEN 08/2026. RRB publishes the answer key and objection link on the official website after the exam.' },
    ],
    related: ['rrb-station-master-exam-date', 'tools/rrb-answer-key-calculator', 'railway-updates'],
  },
  {
    id: 'ministerial-answer-key-status', examKey: 'ministerial', kind: 'answer-key', route: 'rrb-ministerial-answer-key',
    group: 'Answer Keys', cen: '09/2026', status: 'expected', statusLabel: 'Answer Key Awaited (Exam Upcoming)',
    headline: 'RRB Ministerial & Isolated Categories Answer Key 2027 (CEN 09/2026) — CBT 11–12 Jan, Key After Exam',
    title: 'RRB Isolated Categories Answer Key 2027 (CEN 09/2026): CBT 11–12 Jan, Key After Exam',
    description: 'RRB Ministerial and Isolated Categories CBT (CEN 09/2026, 191 posts) is tentatively on 11 and 12 January 2027. The official answer key and objection link come after the CBT on the RRB website.',
    noticeDate: '2026-12-16', updatedAt: '2026-12-18', vacancy: '191 posts',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    sourceNote: 'Source: Official RRB notice dated 16 December 2026.',
    quickAnswerEn: 'The RRB Ministerial and Isolated Categories answer key for CEN 09/2026 (191 posts) is not out yet because the CBT is tentatively scheduled on 11 and 12 January 2027, as per the RRB notice dated 16 December 2026. The official answer key, response sheet and objection link are published on the RRB website after the CBT.',
    quickAnswerHi: 'CEN 09/2026 (191 पद) की RRB Ministerial और Isolated Categories उत्तर कुंजी अभी जारी नहीं हुई है क्योंकि 16 दिसंबर 2026 के RRB नोटिस के अनुसार CBT 11 और 12 जनवरी 2027 को संभावित है। आधिकारिक उत्तर कुंजी, रिस्पॉन्स शीट और आपत्ति लिंक CBT के बाद RRB वेबसाइट पर प्रकाशित होते हैं।',
    keyDates: [
      { label: 'CBT (tentative)', value: '11 and 12 January 2027', status: 'live' },
      { label: 'Answer key & objection link', value: 'After the CBT, on the official RRB website', status: 'expected' },
    ],
    faqs: [
      { q: 'When will the RRB Isolated Categories answer key come?', a: 'After the CBT on 11 and 12 January 2027 (tentative) for CEN 09/2026. RRB publishes the answer key and objection link on the official website after the exam.' },
    ],
    related: ['rrb-ministerial-exam-date', 'tools/rrb-answer-key-calculator', 'railway-updates'],
  },
  {
    id: 'section-controller-answer-key-status', examKey: 'section-controller', kind: 'answer-key', route: 'rrb-section-controller-answer-key',
    group: 'Answer Keys', cen: '03/2026', status: 'closed', statusLabel: 'Objection Window Closed, Result Out',
    headline: 'RRB Section Controller Answer Key 2026 (CEN 03/2026) — Objections Closed, Result Releasing',
    title: 'RRB Section Controller Answer Key 2026 (CEN 03/2026): Objections Closed, Result Out',
    description: 'RRB Section Controller CBT (CEN 03/2026, 119 posts) was held 12–13 Oct 2026; answer key objections ran 26 Oct–3 Nov 2026 and are closed. The result started releasing RRB-wise from 18 Dec 2026; CBAT tentatively on 27 Jan 2027.',
    noticeDate: '2026-12-18', updatedAt: '2026-12-18', vacancy: '119 posts',
    officialUrl: RRB_HOME, officialPdfUrl: null,
    sourceNote: 'Source: Official RRB websites (CEN 03/2026 notices).',
    quickAnswerEn: 'RRB Section Controller CBT under CEN 03/2026 (119 posts) was held on 12–13 October 2026. The answer key objection window ran from 26 October to 3 November 2026 and is closed. The CBT result started releasing RRB-wise from 18 December 2026, shortlisting candidates for CBAT, which is tentatively scheduled on 27 January 2027.',
    quickAnswerHi: 'CEN 03/2026 (119 पद) की RRB Section Controller CBT परीक्षा 12–13 अक्टूबर 2026 को हुई थी। उत्तर कुंजी आपत्ति विंडो 26 अक्टूबर से 3 नवंबर 2026 तक चली और बंद है। CBT परिणाम 18 दिसंबर 2026 से RRB-वार जारी होना शुरू हो गया है, जिसमें अभ्यर्थियों को CBAT के लिए शॉर्टलिस्ट किया जा रहा है, जो संभावित रूप से 27 जनवरी 2027 को है।',
    keyDates: [
      { label: 'CBT exam', value: '12–13 October 2026', status: 'closed' },
      { label: 'Objection window', value: 'Closed (26 October – 3 November 2026)', status: 'closed' },
      { label: 'Result', value: 'Releasing RRB-wise from 18 December 2026', status: 'out' },
      { label: 'CBAT (tentative)', value: '27 January 2027', status: 'expected' },
    ],
    faqs: [
      { q: 'Is the RRB Section Controller answer key objection window open?', a: 'No. Objections for CEN 03/2026 ran from 26 October to 3 November 2026 and are closed. The result started releasing RRB-wise from 18 December 2026.' },
    ],
    related: ['rrb-section-controller-result', 'tools/rrb-answer-key-calculator', 'railway-updates'],
  },
];

const byRoute = new Map(OFFICIAL_UPDATES.map((u) => [u.route, u]));

export function getOfficialUpdate(routeKey = '') {
  const k = String(routeKey || '').toLowerCase().replace(/^hi\//, '');
  return byRoute.get(k) || null;
}

export function getOfficialUpdateForExamKind(examKey, kind) {
  return OFFICIAL_UPDATES.find((u) => u.examKey === examKey && u.kind === kind) || null;
}

// Latest first, for the central page / notice board / llms.txt.
export const LATEST_OFFICIAL_UPDATES = [...OFFICIAL_UPDATES].sort((a, b) =>
  String(b.noticeDate).localeCompare(String(a.noticeDate)) || String(b.updatedAt).localeCompare(String(a.updatedAt))
);

export const OFFICIAL_UPDATE_GROUPS = [
  'Results & Scorecards',
  'City Slip & Admit Card',
  'Exam Dates',
  'Answer Keys',
  'Vacancies & Apply',
];

// Homepage Notice Board slide — derived from the newest verified update so
// the board can never show a stale manual headline. CMS slides still show
// in the same rotation; this never replaces the Pass Pro banner.
export function noticeBoardOfficialSlide(isHindi = false) {
  const u = OFFICIAL_UPDATES.find((x) => x.id === 'ntpc-grad-admit-card-cen-06-2026') || LATEST_OFFICIAL_UPDATES[0];
  return {
    id: `official-${u.id}`,
    category: isHindi ? 'आधिकारिक रेलवे अपडेट' : 'Official Railway Update',
    live: u.status === 'live' || u.status === 'out',
    timeLabel: isHindi ? '23 दिसंबर 2026' : '23 Dec 2026',
    headline: isHindi
      ? 'NTPC Patna centre 38755 Shift-3 परीक्षा reschedule (CEN 06/2026) — नई तिथि बाद में सूचित होगी, Bengaluru DV 18–22 जनवरी'
      : 'NTPC Patna Centre 38755 Shift-3 Exam Rescheduled (CEN 06/2026) — New Date Awaited, Bengaluru DV 18–22 Jan',
    subline: isHindi
      ? 'Bengaluru NTPC DV Round-1 (CEN 06/2025, 241 अभ्यर्थी): 18, 20, 21, 22 जनवरी 2027, block date 2 फरवरी · Section Controller CBAT (CEN 03/2026) संभावित 27 जनवरी 2027, city slip 10 दिन पहले'
      : 'Bengaluru NTPC DV Round-1 (CEN 06/2025, 241 candidates): 18, 20, 21, 22 Jan 2027, block date 2 Feb · Section Controller CBAT (CEN 03/2026) tentatively 27 Jan 2027, city slip 10 days before',
    cta: isHindi ? 'सभी अपडेट देखें' : 'View All Updates',
    action: 'cms',
    target: isHindi ? 'hi/railway-updates' : 'railway-updates',
  };
}

// llms.txt lines — generated at build time from this same data.
export function officialUpdatesLlmsLines() {
  const lines = [
    '## Latest Railway updates (checked 23 December 2026; official RRB/RRC sources, circulating items clearly labelled with official confirmation awaited)',
    '- [Latest Railway Updates](https://railwayprep.com/railway-updates): All current official RRB updates in one place — results, city slips, admit cards, exam dates, answer keys and open vacancies, each with CEN number, status, key dates and official source link. Hindi version: https://railwayprep.com/hi/railway-updates',
  ];
  for (const u of LATEST_OFFICIAL_UPDATES) {
    const src = u.status === 'circulating' || u.circulatingNoticeUrl
      ? `Circulating notice, official confirmation awaited. Official website to confirm: ${u.officialUrl}`
      : `Official source: ${u.officialUrl}`;
    lines.push(`- [${u.headline}](https://railwayprep.com/${u.route}): ${u.quickAnswerEn} Last checked ${OFFICIAL_UPDATES_VERIFIED_ON}. ${src}`);
  }
  return lines;
}

// CEN -> corresponding RailwayPrep page, for Telegram radar post drafts.
// The radar appends this page link to its post draft; nothing posts live
// from here.
export const CEN_PAGE_MAP = {
  '06/2025': 'https://railwayprep.com/rrb-ntpc-result',
  '06/2026': 'https://railwayprep.com/rrb-ntpc-admit-card',
  '07/2026': 'https://railwayprep.com/rrb-ntpc-exam-date',
  '01/2026': 'https://railwayprep.com/rrb-alp-answer-key',
  '01/2025': 'https://railwayprep.com/rrb-alp-result',
  '02/2026': 'https://railwayprep.com/rrb-technician-answer-key',
  '03/2026': 'https://railwayprep.com/rrb-section-controller-result',
  '04/2026': 'https://railwayprep.com/rrb-je-result',
  '08/2024': 'https://railwayprep.com/rrb-group-d-result',
  '05/2026': 'https://railwayprep.com/rrb-paramedical-answer-key',
  '08/2026': 'https://railwayprep.com/rrb-station-master-exam-date',
  '09/2026': 'https://railwayprep.com/rrb-ministerial-exam-date',
  '09/2025': 'https://railwayprep.com/rrb-group-d-result',
};

export function pageLinkForCen(cen = '') {
  return CEN_PAGE_MAP[String(cen || '').trim()] || 'https://railwayprep.com/railway-updates';
}
