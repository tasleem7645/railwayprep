// RRB ALP CEN 01/2025 CBAT result + scorecard update (17 Dec 2026).
//
// Sources / honesty:
// - Zone-wise DV shortlist status + shortlisted counts: cross-checked
//   17 Dec 2026 morning against published result reporting (9 RRB regions
//   out, 11 awaited). Counts equal the revised vacancy count for each
//   region except Patna (31 shortlisted vs 33 vacancies).
// - Direct official PDF links only where verified in the site's own
//   official-notices cache (public/live_notices_cache.json, updated
//   17 Dec 2026 05:34 IST): RRB Chennai result PDF, RRB Guwahati result
//   PDF + cutoff PDF. Every other zone links to its official RRB website
//   (src/data/trafficToolsData.js OFFICIAL_21_RRB_ZONES_LINKS) — students
//   open the CEN 01/2025 result notice there. No cutoff numbers are
//   reproduced here; category cutoffs are in each zone's official PDF.
// - Scorecard login is the official Digialm link shared in the RRB
//   notice. CBAT has no answer key: the scorecard shows marks only.

export const ALP_CBAT_LAST_UPDATED = '17 December 2026';

export const ALP_CBAT_SCORECARD = {
  cen: 'CEN 01/2025',
  resultDate: '16 December 2026',
  scorecardFrom: '17 December 2026, 2:00 PM IST',
  scorecardDays: 15,
  loginUrl: 'https://rrb.digialm.com/EForms/configuredHtml/33128/97789/login.html',
  loginNeeds: 'Registration number + date of birth',
  shows: ['Test battery-wise T-score', 'Composite T-score', 'CBAT score out of 30', 'CBAT qualifying status'],
  minTScore: 42,
  formula: 'Final score (out of 100) = 70% of CBT-2 Part A marks + CBAT score out of 30',
  totalVacancies: '10,970',
};

const zone = (name, shortlisted, status, url, linkLabel) => ({
  name,
  shortlisted,
  status, // 'out' | 'awaited'
  url,
  linkLabel,
});

// 20 participating RRBs for CEN 01/2025 (RRB Bengaluru has no ALP posts
// in this cycle). Order: result-out zones first, then awaited zones.
export const ALP_CBAT_ZONES = [
  zone('RRB Ahmedabad', 497, 'out', 'https://www.rrbahmedabad.gov.in', 'Official website'),
  zone('RRB Prayagraj', 588, 'out', 'https://www.rrbald.gov.in', 'Official website'),
  zone(
    'RRB Chennai',
    362,
    'out',
    'https://rrb.indianrailways.gov.in/-/image/1797431435214publish_report_01-2025_shortlist_for_dv.pdf/examsDocuments',
    'Official PDF'
  ),
  zone('RRB Gorakhpur', 100, 'out', 'https://www.rrbgkp.gov.in', 'Official website'),
  zone(
    'RRB Guwahati',
    30,
    'out',
    'https://rrb.indianrailways.gov.in/-/image/179743212044520-GUWAHATI-RRB_ALP_CBAT_CEN_01_2025_Publishing_report-v1.0.pdf/examsDocuments',
    'Official PDF'
  ),
  zone('RRB Patna', 31, 'out', 'https://www.rrbpatna.gov.in', 'Official website'),
  zone('RRB Secunderabad', 1573, 'out', 'https://rrbsecunderabad.gov.in', 'Official website'),
  zone('RRB Siliguri', 95, 'out', 'https://www.rrbsiliguri.gov.in', 'Official website'),
  zone('RRB Thiruvananthapuram', 148, 'out', 'https://www.rrbthiruvananthapuram.gov.in', 'Official website'),
  zone('RRB Ajmer', null, 'awaited', 'https://www.rrbajmer.gov.in', 'Official website'),
  zone('RRB Bhopal', null, 'awaited', 'https://rrbbhopal.gov.in', 'Official website'),
  zone('RRB Bhubaneswar', null, 'awaited', 'https://rrbbbs.gov.in', 'Official website'),
  zone('RRB Bilaspur', null, 'awaited', 'https://rrbbilaspur.gov.in', 'Official website'),
  zone('RRB Chandigarh', null, 'awaited', 'https://www.rrbcdg.gov.in', 'Official website'),
  zone('RRB Jammu-Srinagar', null, 'awaited', 'https://www.rrbjammu.nic.in', 'Official website'),
  zone('RRB Kolkata', null, 'awaited', 'https://www.rrbkolkata.gov.in', 'Official website'),
  zone('RRB Malda', null, 'awaited', 'https://www.rrbmalda.gov.in', 'Official website'),
  zone('RRB Mumbai', null, 'awaited', 'https://www.rrbmumbai.gov.in', 'Official website'),
  zone('RRB Muzaffarpur', null, 'awaited', 'https://www.rrbmuzaffarpur.gov.in', 'Official website'),
  zone('RRB Ranchi', null, 'awaited', 'https://www.rrbranchi.gov.in', 'Official website'),
];

export const ALP_CBAT_DV_CHECKLIST = [
  'DV date, reporting time and venue will come in your DV e-call letter — information is sent by email/SMS and published on your zone RRB website. The DV schedule is announced separately.',
  'Carry all original documents named in the CEN 01/2025 notification and your DV call letter (educational, technical, identity and category certificates).',
  'Keep two sets of self-attested photocopies (A4 size) of every document ready.',
  'Upload scanned colour copies of documents, photograph and signature when the document-upload link opens with the DV notice.',
  'Category certificates must be in the prescribed Central Government format, in English or Hindi.',
  'Medical examination follows DV at the nominated Railway Hospital. ALP requires the A-1 medical standard — be prepared to stay away for a few days.',
  'Candidates absent in Document Verification or Medical Examination lose their candidature.',
];

export const ALP_CBAT_FAQS = [
  {
    q: 'When is the RRB ALP CBAT scorecard live?',
    a: 'The individual CBAT scorecard for CEN 01/2025 is live from 17 December 2026, 2:00 PM IST, for 15 days. Log in on the official Digialm link with your registration number and date of birth, and download your scorecard before the link closes.',
  },
  {
    q: 'Is the RRB ALP CBAT final result out?',
    a: 'Yes. The CBAT result and Document Verification shortlist for CEN 01/2025 started coming zone-wise on 16 December 2026. Nine RRB regions (Ahmedabad, Prayagraj, Chennai, Gorakhpur, Guwahati, Patna, Secunderabad, Siliguri and Thiruvananthapuram) have published their lists; the remaining regions are awaited. Check your roll number in your zone result PDF from the table above.',
  },
  {
    q: 'What does the CBAT scorecard show? Is there an answer key?',
    a: 'The scorecard shows your test battery-wise T-score, composite T-score, CBAT score out of 30 and qualifying status. CBAT has no answer key or response sheet — only marks are shown, so there is nothing to fill in an answer key checker for this stage.',
  },
  {
    q: 'How is the final ALP merit score calculated?',
    a: 'Final score out of 100 = 70% of CBT-2 Part A marks + CBAT score out of 30. You must also score a minimum T-score of 42 in each test battery to qualify in CBAT, for every category.',
  },
  {
    q: 'What happens after the CBAT result?',
    a: 'Shortlisted candidates are called for Document Verification and then Medical Examination (A-1 standard for ALP). Your DV date, reporting time and venue will be in the DV e-call letter, informed by email/SMS and your zone RRB website.',
  },
];
