// RRB ALP CEN 01/2025 CBAT result + scorecard update (17 Dec 2026).
//
// Sources / honesty:
// - Zone-wise DV shortlist status, counts and official PDF links:
//   verified 17 Dec 2026 from each zone's official notice on
//   rrb.indianrailways.gov.in (19 RRB regions out, 1 awaited;
//   Kolkata, Malda, Muzaffarpur, Ranchi, Ajmer, Bhopal, Bilaspur and
//   Mumbai added 17 Dec 2026 from their official notice PDFs dated
//   16-17 Dec 2026; Jammu-Srinagar added 18 Dec 2026 from its official
//   notice PDF dated 17 Dec 2026 (8 shortlisted); Chandigarh added
//   22 Dec 2026 from its official notice PDF dated 18 Dec 2026
//   (433 shortlisted) — all 20 regions out, 10,968 shortlisted in total). Shortlisted roll numbers extracted from those PDFs
//   live in src/data/alpCbatShortlist.js; every extracted count matched
//   the total printed in its PDF exactly. No cutoff numbers are
//   reproduced here; category cutoffs are in each zone's official PDF.
// - Scorecard login is the official Digialm link shared in the RRB
//   notice. CBAT has no answer key: the scorecard shows marks only.

export const ALP_CBAT_LAST_UPDATED = '22 December 2026';

export const ALP_CBAT_SCORECARD = {
  cen: 'CEN 01/2025',
  resultDate: '16 December 2026',
  scorecardFrom: '17 December 2026, 2:00 PM IST',
  scorecardDays: 15,
  loginUrl: 'https://rrb.digialm.com/EForms/configuredHtml/33128/97789/login.html',
  loginNeeds: 'Registration number + date of birth',
  shows: ['Test battery-wise T-score', 'Composite T-score', 'CBAT score out of 30', 'CBAT qualifying status'],
  minTScore: 42,
  formula: 'CEN 01/2025 final score (out of 100) = 70% of CBT-2 Part A marks + CBAT score out of 30 (the newer CEN 01/2026 cycle uses 50% Part A + 50% CBAT)',
  totalVacancies: '10,970',
};

const zone = (name, shortlisted, status, url, linkLabel) => {
  // Hosted copy of the official result PDF (same file, unaltered) for
  // fast download from RailwayPrep; `url` stays the official source.
  const slug = name.replace(/^RRB /, '').toLowerCase().replace(/\s+/g, '-');
  const pdf = status === 'out' ? `/pdfs/alp-cbat-cen-01-2025/rrb-${slug}-alp-cbat-result-cen-01-2025.pdf` : null;
  return { name, shortlisted, status, url, linkLabel, pdf, pdfSize: PDF_SIZES[slug] || null };
};

// Hosted PDF sizes (official files, unaltered; total ~15 MB).
const PDF_SIZES = {
  ahmedabad: '816 KB',
  prayagraj: '1.24 MB',
  chennai: '820 KB',
  gorakhpur: '643 KB',
  guwahati: '326 KB',
  patna: '883 KB',
  secunderabad: '597 KB',
  siliguri: '886 KB',
  thiruvananthapuram: '860 KB',
  bhubaneswar: '514 KB',
  kolkata: '1.01 MB',
  malda: '1.00 MB',
  muzaffarpur: '880 KB',
  ranchi: '623 KB',
  ajmer: '663 KB',
  bhopal: '1007 KB',
  bilaspur: '916 KB',
  mumbai: '1.24 MB',
  'jammu-srinagar': '294 KB',
  chandigarh: '554 KB',
};

// 20 participating RRBs for CEN 01/2025 (RRB Bengaluru has no ALP posts
// in this cycle). Order: result-out zones first, then awaited zones.
export const ALP_CBAT_ZONES = [
  zone('RRB Ahmedabad', 497, 'out', 'https://rrb.indianrailways.gov.in/-/image/1797429230758CBAT_result_CEN.pdf/examsDocuments', 'Official PDF'),
  zone('RRB Prayagraj', 588, 'out', 'https://rrb.indianrailways.gov.in/-/image/1797438930159Result_and_cut_off_ALP_under_CEN_01_2025.pdf/examsDocuments', 'Official PDF'),
  zone('RRB Chennai', 362, 'out', 'https://rrb.indianrailways.gov.in/-/image/1797431435214publish_report_01-2025_shortlist_for_dv.pdf/examsDocuments', 'Official PDF'),
  zone('RRB Gorakhpur', 100, 'out', 'https://rrb.indianrailways.gov.in/-/image/1797433042755CEN_01_2025_RESULT.pdf/examsDocuments', 'Official PDF'),
  zone('RRB Guwahati', 30, 'out', 'https://rrb.indianrailways.gov.in/-/image/179743212044520-GUWAHATI-RRB_ALP_CBAT_CEN_01_2025_Publishing_report-v1.0.pdf/examsDocuments', 'Official PDF'),
  zone('RRB Patna', 31, 'out', 'https://rrb.indianrailways.gov.in/-/image/1797427493702cbat_result_01_2025.pdf/examsDocuments', 'Official PDF'),
  zone('RRB Secunderabad', 1573, 'out', 'https://rrb.indianrailways.gov.in/-/image/179742452523728-SECUNDERABAD-RRB_ALP_CBAT_CEN_01_2025_Publishing_report-v1.0.pdf/examsDocuments', 'Official PDF'),
  zone('RRB Siliguri', 95, 'out', 'https://rrb.indianrailways.gov.in/-/image/1797428866748Publishing_Report_RRB_Siliguri_01_2025_DV.pdf/examsDocuments', 'Official PDF'),
  zone('RRB Thiruvananthapuram', 148, 'out', 'https://rrb.indianrailways.gov.in/-/image/1797437322558CEN_01_2025_ALP_CBAT_result_notice.pdf/examsDocuments', 'Official PDF'),
  zone('RRB Bhubaneswar', 1355, 'out', 'https://rrb.indianrailways.gov.in/-/image/1797477665044final_Result_and_Cutoff_Marks__ALP_CEN_No_01-2025.pdf/examsDocuments', 'Official PDF'),
  zone('RRB Kolkata', 720, 'out', 'https://www.rrbkolkata.gov.in', 'Official website'),
  zone('RRB Malda', 434, 'out', 'https://www.rrbmalda.gov.in', 'Official website'),
  zone('RRB Muzaffarpur', 89, 'out', 'https://www.rrbmuzaffarpur.gov.in', 'Official website'),
  zone('RRB Ranchi', 1213, 'out', 'https://www.rrbranchi.gov.in', 'Official website'),
  zone('RRB Ajmer', 820, 'out', 'https://www.rrbajmer.gov.in', 'Official website'),
  zone('RRB Bhopal', 664, 'out', 'https://rrbbhopal.gov.in', 'Official website'),
  zone('RRB Bilaspur', 1068, 'out', 'https://rrbbilaspur.gov.in', 'Official website'),
  zone('RRB Mumbai', 740, 'out', 'https://www.rrbmumbai.gov.in', 'Official website'),
  zone('RRB Jammu-Srinagar', 8, 'out', 'https://rrb.indianrailways.gov.in/jammu', 'Official website'),
  zone('RRB Chandigarh', 433, 'out', 'https://www.rrbcdg.gov.in', 'Official website'),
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
    a: 'Yes. The CBAT result and Document Verification shortlist for CEN 01/2025 started coming zone-wise on 16 December 2026. All 20 RRB regions have published their lists, with 10,968 candidates shortlisted in total; Chandigarh published its list of 433 shortlisted candidates in its notice dated 18 December 2026. Use the roll-number check above, or open the official result PDF for your zone from the table.',
  },
  {
    q: 'How do I check if my roll number is shortlisted for DV?',
    a: 'Select your RRB zone in the roll-number check above and enter your 16-digit roll number. The lists shown here are taken from each zone official CEN 01/2025 CBAT result PDF; the official PDF is final, so confirm there before planning travel.',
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
