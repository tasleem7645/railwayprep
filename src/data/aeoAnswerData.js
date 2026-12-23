// AEO answer layer (SEO Batch 3, 22 Dec 2026).
//
// Single shared source for the direct-answer block, key-facts table,
// official source link and last-verified date shown at the top of exam
// hubs, plus the FAQ sets whose visible text must exactly match the
// FAQPage JSON-LD. The React views and the static generator
// (scripts/generate-seo-pages.mjs) both read from here so crawlers, AI
// assistants and students see identical content.
//
// Honesty rules: every status/number below comes from
// src/data/officialUpdates.js / src/data/sscUpdates.js (official-source
// verified) or the exam pattern data already on the site. Nothing is
// invented; circulating items keep their circulating label, expected
// dates stay labelled tentative/expected, and cutoffs are always
// estimates, never official. When an official status changes, update
// officialUpdates.js first and then the matching answer here.

import { EXAM_CYCLE, OFFICIAL_UPDATES_VERIFIED_ON, getOfficialUpdate } from './officialUpdates.js';
import { SSC_UPDATES_VERIFIED_ON } from './sscUpdates.js';
import { EXAM_INFO_LAST_UPDATED, OFFICIAL_RRB_HOME } from './examInfoData.js';

export const OFFICIAL_SSC_HOME = 'https://ssc.gov.in/';

// ---------------------------------------------------------------------------
// Railway exam hubs — direct answer (40–60 words) + key facts.
// Keyed by EXAM_INFO_EXAMS key. Facts rows: [labelEn, labelHi, valueEn, valueHi]
// ---------------------------------------------------------------------------
export const RAILWAY_HUB_AEO = {
  ntpc: {
    questionEn: 'What is the current status of RRB NTPC?',
    questionHi: 'RRB NTPC की वर्तमान स्थिति क्या है?',
    answerEn:
      'RRB NTPC Graduate CBT-1 (CEN 06/2026, 3,548 posts) is scheduled on 23, 24, 28, 29, 30 and 31 December 2026, and the city intimation slip is out for all six exam dates. The e-call letter is out for the 23 and 24 December exams (reported 19–20 December). Undergraduate CBT-1 (CEN 07/2026) follows in January 2027.',
    answerHi:
      'RRB NTPC Graduate CBT-1 (CEN 06/2026, 3,548 पद) 23, 24, 28, 29, 30 और 31 दिसंबर 2026 को निर्धारित है और सभी छह परीक्षा तिथियों की सिटी इंटिमेशन स्लिप जारी है। 23 और 24 दिसंबर परीक्षा का ई-कॉल लेटर जारी है (19–20 दिसंबर को रिपोर्ट)। Undergraduate CBT-1 (CEN 07/2026) जनवरी 2027 में होगा।',
    facts: [
      ['Current cycle', 'वर्तमान चक्र', 'Graduate CEN 06/2026 · Undergraduate CEN 07/2026', 'Graduate CEN 06/2026 · Undergraduate CEN 07/2026'],
      ['Vacancies', 'रिक्तियाँ', 'Graduate 3,548 posts · Undergraduate 1,688 posts', 'Graduate 3,548 पद · Undergraduate 1,688 पद'],
      ['Exam dates', 'परीक्षा तिथियाँ', 'Graduate CBT-1: 23, 24, 28–31 December 2026 (tentative schedule)', 'Graduate CBT-1: 23, 24, 28–31 दिसंबर 2026 (संभावित कार्यक्रम)'],
      ['Current stage', 'वर्तमान चरण', 'City slip out for all six dates; e-call letter out for 23 & 24 December exams (reported)', 'सभी छह तिथियों की सिटी स्लिप जारी; 23 व 24 दिसंबर परीक्षा का ई-कॉल लेटर जारी (रिपोर्ट)'],
      ['Previous cycle', 'पिछला चक्र', 'CEN 06/2025 Graduate DV shortlist releasing zone-wise (10 zones, 3,245 candidates)', 'CEN 06/2025 Graduate DV शॉर्टलिस्ट zone-वार जारी (10 zones, 3,245 अभ्यर्थी)'],
    ],
    officialUrl: OFFICIAL_RRB_HOME,
    officialLabelEn: 'Official RRB website',
    officialLabelHi: 'आधिकारिक RRB वेबसाइट',
    lastVerified: OFFICIAL_UPDATES_VERIFIED_ON,
    statusRoute: 'rrb-ntpc-admit-card',
    statusLabelEn: 'NTPC admit card & city slip status',
    statusLabelHi: 'NTPC एडमिट कार्ड व सिटी स्लिप स्थिति',
  },
  alp: {
    questionEn: 'What is the current status of RRB ALP?',
    questionHi: 'RRB ALP की वर्तमान स्थिति क्या है?',
    answerEn:
      'Two ALP cycles are running together. For CEN 01/2025, the CBAT result and Document Verification shortlist are out in all 20 RRB regions (10,968 shortlisted) and the scorecard is live. For the newer CEN 01/2026 (14,627 posts), CBT-1 was held on 3–5 November 2026, the objection window is closed and the CBT-1 result is awaited.',
    answerHi:
      'ALP के दो चक्र साथ चल रहे हैं। CEN 01/2025 के लिए CBAT परिणाम और Document Verification शॉर्टलिस्ट सभी 20 RRB क्षेत्रों में जारी है (10,968 शॉर्टलिस्ट) और स्कोरकार्ड लाइव है। नए CEN 01/2026 (14,627 पद) की CBT-1 परीक्षा 3–5 नवंबर 2026 को हुई, आपत्ति विंडो बंद है और CBT-1 परिणाम awaited है।',
    facts: [
      ['Current cycles', 'वर्तमान चक्र', 'CEN 01/2025 (CBAT/DV stage) · CEN 01/2026 (CBT-1 done)', 'CEN 01/2025 (CBAT/DV चरण) · CEN 01/2026 (CBT-1 संपन्न)'],
      ['Vacancies', 'रिक्तियाँ', 'CEN 01/2026: 14,627 posts (revised by corrigendum dated 10 November 2026)', 'CEN 01/2026: 14,627 पद (10 नवंबर 2026 के corrigendum से संशोधित)'],
      ['Exam dates', 'परीक्षा तिथियाँ', 'CEN 01/2026 CBT-1 held 3–5 November 2026', 'CEN 01/2026 CBT-1 परीक्षा 3–5 नवंबर 2026 को हुई'],
      ['Current stage', 'वर्तमान चरण', 'CEN 01/2025 CBAT result out (all 20 regions, 10,968 shortlisted); CEN 01/2026 CBT-1 result awaited', 'CEN 01/2025 CBAT परिणाम जारी (सभी 20 क्षेत्र, 10,968 शॉर्टलिस्ट); CEN 01/2026 CBT-1 परिणाम awaited'],
    ],
    officialUrl: OFFICIAL_RRB_HOME,
    officialLabelEn: 'Official RRB website',
    officialLabelHi: 'आधिकारिक RRB वेबसाइट',
    lastVerified: OFFICIAL_UPDATES_VERIFIED_ON,
    statusRoute: 'rrb-alp-result',
    statusLabelEn: 'ALP CBAT result & scorecard status',
    statusLabelHi: 'ALP CBAT परिणाम व स्कोरकार्ड स्थिति',
  },
  'group-d': {
    questionEn: 'What is the current status of RRB Group D?',
    questionHi: 'RRB Group D की वर्तमान स्थिति क्या है?',
    answerEn:
      'For RRB Group D CEN 09/2025 (22,195 Level-1 posts), the CBT result and PET shortlist are out and the scorecard window is closed; the PET schedule is awaited. Separately, a circulating Railway Board letter approving 35,600 new Level-1 vacancies is doing the rounds — that is not the official notification, and the CEN is still awaited.',
    answerHi:
      'RRB Group D CEN 09/2025 (22,195 Level-1 पद) के लिए CBT परिणाम और PET शॉर्टलिस्ट जारी है और स्कोरकार्ड विंडो बंद हो चुकी है; PET कार्यक्रम awaited है। अलग से, 35,600 नई Level-1 रिक्तियों को मंज़ूरी देने वाला Railway Board पत्र circulate हो रहा है — वह आधिकारिक notification नहीं है और CEN अभी awaited है।',
    facts: [
      ['Current cycle', 'वर्तमान चक्र', 'CEN 09/2025 (Level-1)', 'CEN 09/2025 (Level-1)'],
      ['Vacancies', 'रिक्तियाँ', '22,195 posts (CEN 09/2025). 35,600 more approved in a circulating letter — official CEN awaited', '22,195 पद (CEN 09/2025)। circulating पत्र में 35,600 और मंज़ूर — आधिकारिक CEN awaited'],
      ['Current stage', 'वर्तमान चरण', 'CBT result + PET shortlist out; scorecard window closed; PET schedule awaited', 'CBT परिणाम + PET शॉर्टलिस्ट जारी; स्कोरकार्ड विंडो बंद; PET कार्यक्रम awaited'],
      ['Previous cycle', 'पिछला चक्र', 'CEN 08/2024: RRC Chennai Part Panel-I of 1,867 candidates published', 'CEN 08/2024: RRC Chennai Part Panel-I में 1,867 अभ्यर्थी प्रकाशित'],
    ],
    officialUrl: OFFICIAL_RRB_HOME,
    officialLabelEn: 'Official RRB website',
    officialLabelHi: 'आधिकारिक RRB वेबसाइट',
    lastVerified: OFFICIAL_UPDATES_VERIFIED_ON,
    statusRoute: 'rrb-group-d-result',
    statusLabelEn: 'Group D result status',
    statusLabelHi: 'Group D परिणाम स्थिति',
  },
  rpf: {
    questionEn: 'What is the current status of RPF SI & Constable?',
    questionHi: 'RPF SI और Constable की वर्तमान स्थिति क्या है?',
    answerEn:
      'No new RPF notification is open right now. The last RPF cycle was CEN 01/2024 for Sub-Inspector and CEN 02/2024 for Constable, with 4,660 posts in total, and a fresh notification had not been published on the official RRB website when last checked. Until it appears, practise the CBT subjects — General Awareness, Arithmetic and Reasoning.',
    answerHi:
      'अभी कोई नई RPF अधिसूचना खुली नहीं है। पिछला RPF चक्र Sub-Inspector के लिए CEN 01/2024 और Constable के लिए CEN 02/2024 था, कुल 4,660 पद, और अंतिम जाँच तक आधिकारिक RRB वेबसाइट पर नई अधिसूचना प्रकाशित नहीं हुई थी। तब तक CBT विषयों — सामान्य जागरूकता, अंकगणित और तर्कशक्ति — का अभ्यास करें।',
    facts: [
      ['Last cycle', 'पिछला चक्र', 'CEN 01/2024 (SI) & CEN 02/2024 (Constable)', 'CEN 01/2024 (SI) व CEN 02/2024 (Constable)'],
      ['Vacancies (last cycle)', 'रिक्तियाँ (पिछला चक्र)', '4,660 posts (SI 452 + Constable 4,208)', '4,660 पद (SI 452 + Constable 4,208)'],
      ['Current stage', 'वर्तमान चरण', 'No new notification published yet — checked on the official RRB website', 'अभी नई अधिसूचना प्रकाशित नहीं — आधिकारिक RRB वेबसाइट पर जाँच की गई'],
      ['CBT pattern', 'CBT पैटर्न', '120 questions in 90 minutes: General Awareness 50, Arithmetic 35, Reasoning 35; +1 / −0.33', '90 मिनट में 120 प्रश्न: सामान्य जागरूकता 50, अंकगणित 35, तर्कशक्ति 35; +1 / −0.33'],
    ],
    officialUrl: OFFICIAL_RRB_HOME,
    officialLabelEn: 'Official RRB website',
    officialLabelHi: 'आधिकारिक RRB वेबसाइट',
    lastVerified: OFFICIAL_UPDATES_VERIFIED_ON,
    statusRoute: 'rrb-rpf-notification',
    statusLabelEn: 'RPF notification status',
    statusLabelHi: 'RPF अधिसूचना स्थिति',
  },
  technician: {
    questionEn: 'What is the current status of RRB Technician?',
    questionHi: 'RRB Technician की वर्तमान स्थिति क्या है?',
    answerEn:
      'RRB Technician CEN 02/2026 covers 7,325 posts — Grade-I Signal 323 and Grade-III 7,002. The CBT was held on 6–9 October 2026, the answer key was released on 15 October and the objection window closed on 22 October 2026. The CBT result is awaited and no official result date has been announced yet.',
    answerHi:
      'RRB Technician CEN 02/2026 में 7,325 पद हैं — Grade-I Signal 323 और Grade-III 7,002। CBT परीक्षा 6–9 अक्टूबर 2026 को हुई, उत्तर कुंजी 15 अक्टूबर को जारी हुई और आपत्ति विंडो 22 अक्टूबर 2026 को बंद हुई। CBT परिणाम awaited है और अभी कोई आधिकारिक परिणाम तिथि घोषित नहीं हुई है।',
    facts: [
      ['Current cycle', 'वर्तमान चक्र', 'CEN 02/2026 (Grade-I Signal & Grade-III)', 'CEN 02/2026 (Grade-I Signal व Grade-III)'],
      ['Vacancies', 'रिक्तियाँ', '7,325 posts (Grade-I Signal 323 · Grade-III 7,002)', '7,325 पद (Grade-I Signal 323 · Grade-III 7,002)'],
      ['Exam dates', 'परीक्षा तिथियाँ', 'CBT held 6–9 October 2026', 'CBT परीक्षा 6–9 अक्टूबर 2026 को हुई'],
      ['Current stage', 'वर्तमान चरण', 'Answer key released 15 October 2026; objection window closed 22 October 2026; result awaited', 'उत्तर कुंजी 15 अक्टूबर 2026 को जारी; आपत्ति विंडो 22 अक्टूबर 2026 को बंद; परिणाम awaited'],
    ],
    officialUrl: OFFICIAL_RRB_HOME,
    officialLabelEn: 'Official RRB website',
    officialLabelHi: 'आधिकारिक RRB वेबसाइट',
    lastVerified: OFFICIAL_UPDATES_VERIFIED_ON,
    statusRoute: 'rrb-technician-result',
    statusLabelEn: 'Technician result status',
    statusLabelHi: 'Technician परिणाम स्थिति',
  },
  je: {
    questionEn: 'What is the current status of RRB JE?',
    questionHi: 'RRB JE की वर्तमान स्थिति क्या है?',
    answerEn:
      'The RRB JE CBT-1 result for CEN 04/2026 (4,487 posts) is out zone-wise: 13 RRBs have published their lists and 42,211 candidates are shortlisted for CBT-2, while the remaining zones are awaited. The scorecard login is live till 5 January 2027, and CBT-2 is tentatively scheduled on 19 January 2027.',
    answerHi:
      'CEN 04/2026 (4,487 पद) का RRB JE CBT-1 परिणाम zone-वार जारी है: 13 RRB अपनी सूचियाँ प्रकाशित कर चुके हैं और 42,211 अभ्यर्थी CBT-2 के लिए शॉर्टलिस्ट हैं, शेष zones awaited हैं। स्कोरकार्ड लॉगिन 5 जनवरी 2027 तक लाइव है और CBT-2 संभावित रूप से 19 जनवरी 2027 को निर्धारित है।',
    facts: [
      ['Current cycle', 'वर्तमान चक्र', 'CEN 04/2026 (JE / DMS / CMA)', 'CEN 04/2026 (JE / DMS / CMA)'],
      ['Vacancies', 'रिक्तियाँ', '4,487 posts (revised by Corrigendum-2 dated 4 November 2026)', '4,487 पद (4 नवंबर 2026 के Corrigendum-2 से संशोधित)'],
      ['Exam dates', 'परीक्षा तिथियाँ', 'CBT-1 held 27–28 October and 2 November 2026; CBT-2 tentative 19 January 2027', 'CBT-1 परीक्षा 27–28 अक्टूबर व 2 नवंबर 2026 को हुई; CBT-2 संभावित 19 जनवरी 2027'],
      ['Current stage', 'वर्तमान चरण', 'CBT-1 result out in 13 RRBs — 42,211 shortlisted for CBT-2; remaining zones awaited; scorecard live till 5 January 2027', '13 RRB में CBT-1 परिणाम जारी — 42,211 CBT-2 के लिए शॉर्टलिस्ट; शेष zones awaited; स्कोरकार्ड 5 जनवरी 2027 तक लाइव'],
    ],
    officialUrl: OFFICIAL_RRB_HOME,
    officialLabelEn: 'Official RRB website',
    officialLabelHi: 'आधिकारिक RRB वेबसाइट',
    lastVerified: OFFICIAL_UPDATES_VERIFIED_ON,
    statusRoute: 'rrb-je-result',
    statusLabelEn: 'JE CBT-1 result status',
    statusLabelHi: 'JE CBT-1 परिणाम स्थिति',
  },
  paramedical: {
    questionEn: 'What is the current status of RRB Paramedical?',
    questionHi: 'RRB Paramedical की वर्तमान स्थिति क्या है?',
    answerEn:
      'RRB Paramedical Categories CEN 05/2026 covers 590 posts across Nursing Superintendent, Pharmacist, Health & Malaria Inspector, Lab Assistant, Radiographer and other categories. The single-stage CBT was held on 23 and 25 November 2026, the answer key came on 8 December and objections closed on 14 December 2026. The result is awaited.',
    answerHi:
      'RRB Paramedical Categories CEN 05/2026 में Nursing Superintendent, Pharmacist, Health & Malaria Inspector, Lab Assistant, Radiographer व अन्य categories के 590 पद हैं। एकल-चरण CBT 23 और 25 नवंबर 2026 को हुई, उत्तर कुंजी 8 दिसंबर को आई और आपत्तियाँ 14 दिसंबर 2026 को बंद हुईं। परिणाम awaited है।',
    facts: [
      ['Current cycle', 'वर्तमान चक्र', 'CEN 05/2026 (Paramedical Categories)', 'CEN 05/2026 (Paramedical Categories)'],
      ['Vacancies', 'रिक्तियाँ', '590 posts', '590 पद'],
      ['Exam dates', 'परीक्षा तिथियाँ', 'Single-stage CBT held 23 and 25 November 2026', 'एकल-चरण CBT 23 व 25 नवंबर 2026 को हुई'],
      ['Current stage', 'वर्तमान चरण', 'Answer key released 8 December 2026; objection window closed 14 December 2026; result awaited', 'उत्तर कुंजी 8 दिसंबर 2026 को जारी; आपत्ति विंडो 14 दिसंबर 2026 को बंद; परिणाम awaited'],
      ['CBT pattern', 'CBT पैटर्न', '100 questions in 90 minutes: Professional Ability 70, General Awareness 10, Arithmetic & Reasoning 10, General Science 10; +1 / −0.33', '90 मिनट में 100 प्रश्न: Professional Ability 70, सामान्य जागरूकता 10, अंकगणित व तर्कशक्ति 10, सामान्य विज्ञान 10; +1 / −0.33'],
    ],
    officialUrl: OFFICIAL_RRB_HOME,
    officialLabelEn: 'Official RRB website',
    officialLabelHi: 'आधिकारिक RRB वेबसाइट',
    lastVerified: OFFICIAL_UPDATES_VERIFIED_ON,
    statusRoute: 'rrb-paramedical-result',
    statusLabelEn: 'Paramedical result status',
    statusLabelHi: 'Paramedical परिणाम स्थिति',
  },
  'station-master': {
    questionEn: 'What is the current status of RRB Station Master?',
    questionHi: 'RRB Station Master की वर्तमान स्थिति क्या है?',
    answerEn:
      'RRB Station Master is a separate recruitment under CEN 08/2026 with 1,265 Level-6 posts — it is not part of the NTPC Graduate post list in this cycle. Applications closed on 25 November 2026 and the correction window on 7 December 2026. The CBT is tentatively scheduled in the first week of February 2027; the exact date is awaited.',
    answerHi:
      'RRB Station Master CEN 08/2026 के तहत एक अलग भर्ती है, जिसमें 1,265 Level-6 पद हैं — इस चक्र में यह NTPC Graduate पद सूची का हिस्सा नहीं है। आवेदन 25 नवंबर 2026 को बंद हुए और सुधार विंडो 7 दिसंबर 2026 को। CBT संभावित रूप से फरवरी 2027 के पहले सप्ताह में निर्धारित है; सटीक तिथि awaited है।',
    facts: [
      ['Current cycle', 'वर्तमान चक्र', 'CEN 08/2026 (separate recruitment, not part of NTPC Graduate)', 'CEN 08/2026 (अलग भर्ती, NTPC Graduate का हिस्सा नहीं)'],
      ['Vacancies', 'रिक्तियाँ', '1,265 posts (Level-6)', '1,265 पद (Level-6)'],
      ['Exam dates', 'परीक्षा तिथियाँ', 'CBT tentative in the first week of February 2027 — exact date not announced yet', 'CBT संभावित फरवरी 2027 के पहले सप्ताह में — सटीक तिथि अभी घोषित नहीं'],
      ['Current stage', 'वर्तमान चरण', 'Applications closed 25 November 2026; correction window closed 7 December 2026; city slip expected about 10 days before the exam', 'आवेदन 25 नवंबर 2026 को बंद; सुधार विंडो 7 दिसंबर 2026 को बंद; सिटी स्लिप परीक्षा से लगभग 10 दिन पहले अपेक्षित'],
    ],
    officialUrl: OFFICIAL_RRB_HOME,
    officialLabelEn: 'Official RRB website',
    officialLabelHi: 'आधिकारिक RRB वेबसाइट',
    lastVerified: OFFICIAL_UPDATES_VERIFIED_ON,
    statusRoute: 'rrb-station-master-exam-date',
    statusLabelEn: 'Station Master exam date status',
    statusLabelHi: 'Station Master परीक्षा तिथि स्थिति',
  },
  ministerial: {
    questionEn: 'What is the current status of RRB Ministerial & Isolated Categories?',
    questionHi: 'RRB Ministerial और Isolated Categories की वर्तमान स्थिति क्या है?',
    answerEn:
      'RRB Ministerial & Isolated Categories CEN 09/2026 covers 191 posts. Applications closed on 4 December 2026 and the correction window on 16 December 2026. The CBT is tentatively scheduled on 11 and 12 January 2027, with the city intimation expected about ten days before the exam and the e-call letter about four days before.',
    answerHi:
      'RRB Ministerial और Isolated Categories CEN 09/2026 में 191 पद हैं। आवेदन 4 दिसंबर 2026 को बंद हुए और सुधार विंडो 16 दिसंबर 2026 को। CBT संभावित रूप से 11 और 12 जनवरी 2027 को निर्धारित है, सिटी इंटिमेशन परीक्षा से लगभग दस दिन पहले और ई-कॉल लेटर लगभग चार दिन पहले अपेक्षित है।',
    facts: [
      ['Current cycle', 'वर्तमान चक्र', 'CEN 09/2026 (Ministerial & Isolated Categories)', 'CEN 09/2026 (Ministerial व Isolated Categories)'],
      ['Vacancies', 'रिक्तियाँ', '191 posts', '191 पद'],
      ['Exam dates', 'परीक्षा तिथियाँ', 'CBT tentative on 11 and 12 January 2027', 'CBT संभावित 11 व 12 जनवरी 2027 को'],
      ['Current stage', 'वर्तमान चरण', 'Applications closed 4 December 2026; correction window closed 16 December 2026; city slip and e-call letter awaited', 'आवेदन 4 दिसंबर 2026 को बंद; सुधार विंडो 16 दिसंबर 2026 को बंद; सिटी स्लिप व ई-कॉल लेटर awaited'],
    ],
    officialUrl: OFFICIAL_RRB_HOME,
    officialLabelEn: 'Official RRB website',
    officialLabelHi: 'आधिकारिक RRB वेबसाइट',
    lastVerified: OFFICIAL_UPDATES_VERIFIED_ON,
    statusRoute: 'rrb-ministerial-exam-date',
    statusLabelEn: 'Ministerial exam date status',
    statusLabelHi: 'Ministerial परीक्षा तिथि स्थिति',
  },
  'section-controller': {
    questionEn: 'What is the current status of RRB Section Controller?',
    questionHi: 'RRB Section Controller की वर्तमान स्थिति क्या है?',
    answerEn:
      'The RRB Section Controller CEN 03/2026 CBT result (119 posts) is releasing zone-wise from 18 December 2026: 626 candidates are verified shortlisted for CBAT across 13 RRBs, with 187 more in circulating counts whose official PDFs are awaited. The scorecard is live till 3 January 2027 and CBAT is tentatively on 27 January 2027.',
    answerHi:
      'RRB Section Controller CEN 03/2026 CBT परिणाम (119 पद) 18 दिसंबर 2026 से zone-वार जारी हो रहा है: 13 RRB में 626 अभ्यर्थी CBAT के लिए सत्यापित शॉर्टलिस्ट हैं, और circulating counts में 187 और हैं जिनके आधिकारिक PDF awaited हैं। स्कोरकार्ड 3 जनवरी 2027 तक लाइव है और CBAT संभावित रूप से 27 जनवरी 2027 को है।',
    facts: [
      ['Current cycle', 'वर्तमान चक्र', 'CEN 03/2026 (Section Controller, Level-6)', 'CEN 03/2026 (Section Controller, Level-6)'],
      ['Vacancies', 'रिक्तियाँ', '119 posts', '119 पद'],
      ['Exam dates', 'परीक्षा तिथियाँ', 'CBT held 12–13 October 2026; CBAT tentative 27 January 2027', 'CBT परीक्षा 12–13 अक्टूबर 2026 को हुई; CBAT संभावित 27 जनवरी 2027'],
      ['Current stage', 'वर्तमान चरण', 'Result releasing zone-wise — 626 verified shortlisted for CBAT (13 RRBs) + 187 circulating (official PDF awaited); scorecard live till 3 January 2027', 'परिणाम zone-वार जारी — 626 सत्यापित CBAT शॉर्टलिस्ट (13 RRB) + 187 circulating (आधिकारिक PDF awaited); स्कोरकार्ड 3 जनवरी 2027 तक लाइव'],
      ['Final merit', 'अंतिम मेरिट', '70% CBT + 30% CBAT; minimum T-score 42 in each CBAT battery', '70% CBT + 30% CBAT; हर CBAT बैटरी में न्यूनतम T-score 42'],
    ],
    officialUrl: OFFICIAL_RRB_HOME,
    officialLabelEn: 'Official RRB website',
    officialLabelHi: 'आधिकारिक RRB वेबसाइट',
    lastVerified: OFFICIAL_UPDATES_VERIFIED_ON,
    statusRoute: 'rrb-section-controller-result',
    statusLabelEn: 'Section Controller result status',
    statusLabelHi: 'Section Controller परिणाम स्थिति',
  },
};

// ---------------------------------------------------------------------------
// SSC exam hubs — official link, last-updated, cutoff basis, result links.
// Keyed by hub routeKey. SSC stays fully separate from Railway.
// ---------------------------------------------------------------------------
const sscHub = ({ name, nameHi, answerEn, answerHi, cutoffBasis, cutoffBasisHi, resultRoute, resultLabelEn, resultLabelHi, checkerRoute }) => ({
  questionEn: `What is the current status of ${name}?`,
  questionHi: `${nameHi} की वर्तमान स्थिति क्या है?`,
  answerEn,
  answerHi,
  facts: [
    ['Official source', 'आधिकारिक स्रोत', 'Staff Selection Commission — ssc.gov.in', 'Staff Selection Commission — ssc.gov.in'],
    ['Cutoff basis', 'कटऑफ आधार', cutoffBasis, cutoffBasisHi],
    ['Last checked', 'अंतिम जाँच', SSC_UPDATES_VERIFIED_ON, SSC_UPDATES_VERIFIED_ON],
  ],
  officialUrl: OFFICIAL_SSC_HOME,
  officialLabelEn: 'Official SSC website (ssc.gov.in)',
  officialLabelHi: 'आधिकारिक SSC वेबसाइट (ssc.gov.in)',
  lastVerified: SSC_UPDATES_VERIFIED_ON,
  statusRoute: resultRoute || 'ssc-updates',
  statusLabelEn: resultLabelEn || 'Latest SSC updates & results',
  statusLabelHi: resultLabelHi || 'नवीनतम SSC अपडेट व परिणाम',
  checkerRoute: checkerRoute || null,
});

export const SSC_HUB_AEO = {
  'ssc-gd': sscHub({
    name: 'SSC GD Constable', nameHi: 'SSC GD कांस्टेबल',
    answerEn: 'SSC GD Constable previous-year papers on RailwayPrep cover 102 shifts (2026 cycle 60 + 2025 cycle 42) as 965 bilingual tests, 121 free. The CBT has 80 questions for 160 marks in 60 minutes with +2 / −0.25 marking. A fresh GD notification was awaited when last checked on the official SSC website.',
    answerHi: 'RailwayPrep पर SSC GD कांस्टेबल के पिछले वर्ष पेपर 102 शिफ्ट (2026 चक्र 60 + 2025 चक्र 42) के 965 द्विभाषी टेस्ट के रूप में हैं, 121 मुफ़्त। CBT में 60 मिनट में 160 अंक के 80 प्रश्न होते हैं, अंकन +2 / −0.25। अंतिम जाँच पर आधिकारिक SSC वेबसाइट पर नई GD अधिसूचना awaited थी।',
    cutoffBasis: 'State/UT × Area (General / Border / Naxal-affected) × Gender × Category — there is no All-India GD cutoff (except SSF posts). Any cutoff figure here is an estimate, never official.',
    cutoffBasisHi: 'राज्य/UT × क्षेत्र (General / Border / Naxal-प्रभावित) × लिंग × श्रेणी — All-India GD कटऑफ नहीं होता (SSF पदों को छोड़कर)। यहाँ का कोई भी कटऑफ आंकड़ा अनुमान है, आधिकारिक नहीं।',
    checkerRoute: 'tools/ssc-gd-answer-key-calculator',
  }),
  'ssc-mts': sscHub({
    name: 'SSC MTS & Havaldar', nameHi: 'SSC MTS व Havaldar',
    answerEn: 'The SSC MTS & Havaldar 2025 FRTA (final result / tentative allocation) is out with 8,553 candidates shortlisted, while a fresh MTS notification is awaited. On RailwayPrep, all 36 shifts of the 2025 cycle are available as 409 bilingual tests, 72 free, in the real two-session pattern.',
    answerHi: 'SSC MTS व Havaldar 2025 का FRTA (अंतिम परिणाम / tentative allocation) जारी है, 8,553 अभ्यर्थी शॉर्टलिस्ट हैं, जबकि नई MTS अधिसूचना awaited है। RailwayPrep पर 2025 चक्र की सभी 36 शिफ्ट वास्तविक दो-सत्र पैटर्न में 409 द्विभाषी टेस्ट के रूप में उपलब्ध हैं, 72 मुफ़्त।',
    cutoffBasis: 'State/UT × Category × Age Group on Session-II marks (Havaldar: CCA × Category) — there is no All-India MTS cutoff. Any cutoff figure here is an estimate, never official.',
    cutoffBasisHi: 'Session-II अंकों पर राज्य/UT × श्रेणी × आयु समूह (Havaldar: CCA × श्रेणी) — All-India MTS कटऑफ नहीं होता। यहाँ का कोई भी कटऑफ आंकड़ा अनुमान है, आधिकारिक नहीं।',
    resultRoute: 'ssc-mts-result', resultLabelEn: 'SSC MTS FRTA result status', resultLabelHi: 'SSC MTS FRTA परिणाम स्थिति',
    checkerRoute: 'tools/ssc-mts-answer-key-calculator',
  }),
  'ssc-cgl-tier-1': sscHub({
    name: 'SSC CGL Tier-I', nameHi: 'SSC CGL Tier-I',
    answerEn: 'SSC CGL Tier-I previous-year papers on RailwayPrep cover 53 shifts of the 2026 cycle as 498 bilingual tests, 77 free, with the real 15+15+15+15 sectional timer. Tier-I is shortlisting only — final merit is decided in Tier-II. The Tier-I result was awaited when last checked on ssc.gov.in.',
    answerHi: 'RailwayPrep पर SSC CGL Tier-I के पिछले वर्ष पेपर 2026 चक्र की 53 शिफ्ट के 498 द्विभाषी टेस्ट के रूप में हैं, 77 मुफ़्त, वास्तविक 15+15+15+15 सेक्शनल टाइमर सहित। Tier-I केवल शॉर्टलिस्टिंग है — अंतिम मेरिट Tier-II में तय होती है। अंतिम जाँच पर ssc.gov.in पर Tier-I परिणाम awaited था।',
    cutoffBasis: 'Category × Post List (All India; no region/state cutoff). Any cutoff figure here is an estimate, never official.',
    cutoffBasisHi: 'श्रेणी × पद सूची (All India; क्षेत्र/राज्य कटऑफ नहीं)। यहाँ का कोई भी कटऑफ आंकड़ा अनुमान है, आधिकारिक नहीं।',
    checkerRoute: 'tools/ssc-cgl-answer-key-calculator',
  }),
  'ssc-cgl-tier-2': sscHub({
    name: 'SSC CGL Tier-II', nameHi: 'SSC CGL Tier-II',
    answerEn: 'SSC CGL Tier-II on RailwayPrep covers 8 Paper-I papers, 3 JSO Statistics and 2 AAO Paper-III papers as 160 bilingual tests, 86 free, plus free DEST typing practice. Paper-I merit is 390 marks with a sectional timer, and the Computer section is qualifying only.',
    answerHi: 'RailwayPrep पर SSC CGL Tier-II में 8 Paper-I पेपर, 3 JSO Statistics और 2 AAO Paper-III पेपर 160 द्विभाषी टेस्ट के रूप में हैं, 86 मुफ़्त, साथ में मुफ़्त DEST टाइपिंग अभ्यास। Paper-I मेरिट 390 अंक की है, सेक्शनल टाइमर सहित, और Computer खंड केवल अर्हक है।',
    cutoffBasis: 'Category × Post List (All India; no region/state cutoff). Any cutoff figure here is an estimate, never official.',
    cutoffBasisHi: 'श्रेणी × पद सूची (All India; क्षेत्र/राज्य कटऑफ नहीं)। यहाँ का कोई भी कटऑफ आंकड़ा अनुमान है, आधिकारिक नहीं।',
    checkerRoute: 'tools/ssc-cgl-answer-key-calculator',
  }),
  'ssc-chsl': sscHub({
    name: 'SSC CHSL', nameHi: 'SSC CHSL',
    answerEn: 'SSC CHSL on RailwayPrep covers Tier-I 126 shifts plus Tier-II previous-year papers — 1,261 bilingual tests, 205 free, with free typing practice. Tier-I (100 questions, 200 marks) is shortlisting only; Tier-II decides merit. The CHSL Tier-I exam was running when last checked on ssc.gov.in.',
    answerHi: 'RailwayPrep पर SSC CHSL में Tier-I की 126 शिफ्ट और Tier-II पिछले वर्ष पेपर हैं — 1,261 द्विभाषी टेस्ट, 205 मुफ़्त, मुफ़्त टाइपिंग अभ्यास सहित। Tier-I (100 प्रश्न, 200 अंक) केवल शॉर्टलिस्टिंग है; मेरिट Tier-II तय करता है। अंतिम जाँच पर ssc.gov.in के अनुसार CHSL Tier-I परीक्षा चल रही थी।',
    cutoffBasis: 'Category × Post Group / Department (All India; no state cutoff). Any cutoff figure here is an estimate, never official.',
    cutoffBasisHi: 'श्रेणी × पद समूह / विभाग (All India; राज्य कटऑफ नहीं)। यहाँ का कोई भी कटऑफ आंकड़ा अनुमान है, आधिकारिक नहीं।',
    checkerRoute: 'tools/ssc-chsl-answer-key-calculator',
  }),
  'ssc-delhi-police-constable': sscHub({
    name: 'SSC Delhi Police Constable', nameHi: 'SSC Delhi Police कांस्टेबल',
    answerEn: 'The SSC Delhi Police Constable (Executive) 2025 final result is out with 6,907 candidates provisionally selected, and the DV/medical schedule runs 23–27 December 2026. On RailwayPrep, 39 shifts of the 2025 cycle are available as 383 bilingual tests, 60 free.',
    answerHi: 'SSC Delhi Police कांस्टेबल (Executive) 2025 का अंतिम परिणाम जारी है, 6,907 अभ्यर्थी provisionally चयनित हैं, और DV/मेडिकल कार्यक्रम 23–27 दिसंबर 2026 है। RailwayPrep पर 2025 चक्र की 39 शिफ्ट 383 द्विभाषी टेस्ट के रूप में उपलब्ध हैं, 60 मुफ़्त।',
    cutoffBasis: 'Category × Gender (Delhi Police; no state cutoff). Any cutoff figure here is an estimate, never official.',
    cutoffBasisHi: 'श्रेणी × लिंग (Delhi Police; राज्य कटऑफ नहीं)। यहाँ का कोई भी कटऑफ आंकड़ा अनुमान है, आधिकारिक नहीं।',
    resultRoute: 'ssc-delhi-police-constable-result', resultLabelEn: 'Delhi Police Constable final result status', resultLabelHi: 'Delhi Police कांस्टेबल अंतिम परिणाम स्थिति',
    checkerRoute: 'tools/ssc-delhi-police-constable-answer-key-calculator',
  }),
  'ssc-selection-post': sscHub({
    name: 'SSC Selection Post', nameHi: 'SSC Selection Post',
    answerEn: 'SSC Selection Post Phase-13 previous-year papers on RailwayPrep cover 20 papers across Matriculation, Higher Secondary and Graduation levels as 201 bilingual tests, 61 free, with levels kept separate. The CBT has 100 questions for 200 marks in 60 minutes with +2 / −0.50 marking.',
    answerHi: 'RailwayPrep पर SSC Selection Post Phase-13 के पिछले वर्ष पेपर Matriculation, Higher Secondary और Graduation स्तरों के 20 पेपर 201 द्विभाषी टेस्ट के रूप में हैं, 61 मुफ़्त, स्तर अलग-अलग रखे गए हैं। CBT में 60 मिनट में 200 अंक के 100 प्रश्न होते हैं, अंकन +2 / −0.50।',
    cutoffBasis: 'Post-wise × Category (All India; every post has its own cutoff). Any cutoff figure here is an estimate, never official.',
    cutoffBasisHi: 'पद-वार × श्रेणी (All India; हर पद का अपना कटऑफ)। यहाँ का कोई भी कटऑफ आंकड़ा अनुमान है, आधिकारिक नहीं।',
    checkerRoute: 'tools/ssc-selection-post-answer-key-calculator',
  }),
  'ssc-stenographer': sscHub({
    name: 'SSC Stenographer Grade C & D', nameHi: 'SSC Stenographer Grade C व D',
    answerEn: 'SSC Stenographer Grade C & D previous-year papers on RailwayPrep cover 15 papers (2025: 9 shifts, 2024: 6 shifts) as 187 bilingual tests, 37 free, with a free dictation skill tool at Grade C 100 wpm and Grade D 80 wpm. The CBT has 200 questions for 200 marks.',
    answerHi: 'RailwayPrep पर SSC Stenographer Grade C व D के पिछले वर्ष पेपर 15 पेपर (2025: 9 शिफ्ट, 2024: 6 शिफ्ट) 187 द्विभाषी टेस्ट के रूप में हैं, 37 मुफ़्त, Grade C 100 wpm और Grade D 80 wpm के मुफ़्त डिक्टेशन स्किल टूल सहित। CBT में 200 अंक के 200 प्रश्न होते हैं।',
    cutoffBasis: 'Grade (C / D) × Category (All India; final selection department post-code-wise). Any cutoff figure here is an estimate, never official.',
    cutoffBasisHi: 'Grade (C / D) × श्रेणी (All India; अंतिम चयन विभाग post-code-वार)। यहाँ का कोई भी कटऑफ आंकड़ा अनुमान है, आधिकारिक नहीं।',
    checkerRoute: 'tools/ssc-stenographer-answer-key-calculator',
  }),
  'ssc-je': sscHub({
    name: 'SSC JE', nameHi: 'SSC JE',
    answerEn: 'SSC JE Civil, Electrical and Mechanical previous-year papers on RailwayPrep cover Paper-I shifts plus Paper-II 2024 and 2023 for all three branches — 411 bilingual tests, 83 free. Paper-I is qualifying only; Paper-II alone decides merit. This is SSC JE, separate from RRB JE.',
    answerHi: 'RailwayPrep पर SSC JE Civil, Electrical और Mechanical के पिछले वर्ष पेपर Paper-I शिफ्ट और तीनों branches के Paper-II 2024 व 2023 सहित हैं — 411 द्विभाषी टेस्ट, 83 मुफ़्त। Paper-I केवल अर्हक है; मेरिट केवल Paper-II तय करता है। यह SSC JE है, RRB JE से अलग।',
    cutoffBasis: 'Branch / Part × Category (All India; final selection department post-code-wise). Any cutoff figure here is an estimate, never official.',
    cutoffBasisHi: 'Branch / Part × श्रेणी (All India; अंतिम चयन विभाग post-code-वार)। यहाँ का कोई भी कटऑफ आंकड़ा अनुमान है, आधिकारिक नहीं।',
    checkerRoute: 'tools/ssc-je-answer-key-calculator',
  }),
  'ssc-si-delhi-police-capf': sscHub({
    name: 'SSC SI Delhi Police & CAPF', nameHi: 'SSC SI Delhi Police व CAPF',
    answerEn: 'SSC Sub-Inspector (Delhi Police & CAPF) previous-year papers on RailwayPrep cover Paper-I 20 shifts plus Paper-II English papers — 294 bilingual tests, 38 free. Paper-I for the 2026 cycle (1,871 vacancies) was held on 23–28 November 2026 and its result is awaited; the answer-key challenge window is closed.',
    answerHi: 'RailwayPrep पर SSC Sub-Inspector (Delhi Police व CAPF) के पिछले वर्ष पेपर Paper-I की 20 शिफ्ट और Paper-II English पेपर सहित हैं — 294 द्विभाषी टेस्ट, 38 मुफ़्त। 2026 चक्र (1,871 रिक्तियाँ) की Paper-I परीक्षा 23–28 नवंबर 2026 को हुई और परिणाम awaited है; उत्तर कुंजी चुनौती विंडो बंद है।',
    cutoffBasis: 'Force / Post × Category × Gender (All India). Any cutoff figure here is an estimate, never official.',
    cutoffBasisHi: 'Force / पद × श्रेणी × लिंग (All India)। यहाँ का कोई भी कटऑफ आंकड़ा अनुमान है, आधिकारिक नहीं।',
    checkerRoute: 'tools/ssc-cpo-si-answer-key-calculator',
  }),
  'ssc-jht': sscHub({
    name: 'SSC JHT', nameHi: 'SSC JHT',
    answerEn: 'The SSC Combined Hindi Translators (JHT) Paper-I result is out with 2,488 candidates shortlisted for Paper-II. On RailwayPrep, Paper-I previous-year papers from 2017 to 2025 are available as 106 tests, 44 free, plus a free Paper-II descriptive practice tool with translation and essay sets.',
    answerHi: 'SSC Combined Hindi Translators (JHT) Paper-I परिणाम जारी है, 2,488 अभ्यर्थी Paper-II के लिए शॉर्टलिस्ट हैं। RailwayPrep पर 2017 से 2025 तक के Paper-I पिछले वर्ष पेपर 106 टेस्ट के रूप में उपलब्ध हैं, 44 मुफ़्त, साथ में अनुवाद व निबंध सेट सहित मुफ़्त Paper-II descriptive अभ्यास टूल।',
    cutoffBasis: 'Post × Category (All India). Any cutoff figure here is an estimate, never official.',
    cutoffBasisHi: 'पद × श्रेणी (All India)। यहाँ का कोई भी कटऑफ आंकड़ा अनुमान है, आधिकारिक नहीं।',
    resultRoute: 'ssc-jht-result', resultLabelEn: 'SSC JHT Paper-I result status', resultLabelHi: 'SSC JHT Paper-I परिणाम स्थिति',
  }),
  'ssc-delhi-police-head-constable': sscHub({
    name: 'SSC Delhi Police Head Constable', nameHi: 'SSC Delhi Police Head कांस्टेबल',
    answerEn: 'SSC Delhi Police Head Constable previous-year papers on RailwayPrep cover Ministerial 23 shifts and AWO/TPO 6 shifts as 303 bilingual tests, 70 free, with a free typing and dictation practice tool. Both CBTs have 100 questions for 100 marks in 90 minutes with +1 / −0.25 marking.',
    answerHi: 'RailwayPrep पर SSC Delhi Police Head कांस्टेबल के पिछले वर्ष पेपर Ministerial 23 शिफ्ट और AWO/TPO 6 शिफ्ट के 303 द्विभाषी टेस्ट के रूप में हैं, 70 मुफ़्त, मुफ़्त टाइपिंग व डिक्टेशन अभ्यास टूल सहित। दोनों CBT में 90 मिनट में 100 अंक के 100 प्रश्न होते हैं, अंकन +1 / −0.25।',
    cutoffBasis: 'Post (Ministerial / AWO-TPO) × Category × Gender. Any cutoff figure here is an estimate, never official.',
    cutoffBasisHi: 'पद (Ministerial / AWO-TPO) × श्रेणी × लिंग। यहाँ का कोई भी कटऑफ आंकड़ा अनुमान है, आधिकारिक नहीं।',
  }),
  'ssc-delhi-police-driver': sscHub({
    name: 'SSC Delhi Police Driver', nameHi: 'SSC Delhi Police Driver',
    answerEn: 'SSC Delhi Police Constable (Driver) previous-year papers on RailwayPrep cover 3 shifts held on 21 October 2022 as 29 bilingual tests, 9 free. The CBT has 100 questions for 100 marks in 90 minutes, with Road Sense, Vehicle Maintenance and Traffic Rules carrying 50 of the 100 marks.',
    answerHi: 'RailwayPrep पर SSC Delhi Police कांस्टेबल (Driver) के पिछले वर्ष पेपर 21 अक्टूबर 2022 की 3 शिफ्ट के 29 द्विभाषी टेस्ट के रूप में हैं, 9 मुफ़्त। CBT में 90 मिनट में 100 अंक के 100 प्रश्न होते हैं, जिनमें Road Sense, Vehicle Maintenance और Traffic Rules के 50 अंक हैं।',
    cutoffBasis: 'Category × List (Open / ESM / Departmental). Any cutoff figure here is an estimate, never official.',
    cutoffBasisHi: 'श्रेणी × सूची (Open / ESM / Departmental)। यहाँ का कोई भी कटऑफ आंकड़ा अनुमान है, आधिकारिक नहीं।',
  }),
};

export function getHubAeo(routeKey = '') {
  const key = String(routeKey || '').toLowerCase();
  const base = key.replace(/^hi\//, '');
  if (SSC_HUB_AEO[base]) return { ...SSC_HUB_AEO[base], board: 'ssc', baseKey: base };
  const examKey = base.replace(/^rrb-/, '');
  if (RAILWAY_HUB_AEO[examKey]) return { ...RAILWAY_HUB_AEO[examKey], board: 'railway', baseKey: base, examKey };
  return null;
}

// ---------------------------------------------------------------------------
// The 4 Railway exam hubs that did not exist before Batch 3. FAQs reuse the
// exam's official-update FAQs so visible text and schema stay identical and
// status-true. Pattern facts only where the site already verifies them.
// ---------------------------------------------------------------------------
export const NEW_RAILWAY_HUBS = {
  'rrb-paramedical': {
    examKey: 'paramedical',
    crumb: 'RRB Paramedical',
    heading: 'RRB Paramedical Categories — CBT Pattern, Vacancy, Result & Practice',
    intro:
      'RRB Paramedical Categories (CEN 05/2026) recruits Nursing Superintendent, Pharmacist, Health & Malaria Inspector, Lab Assistant, Radiographer and other paramedical posts through a single-stage CBT. Track the result status, check your answer-key score and practise bilingual questions here.',
    syllabusIds: [],
    mockLinks: [{ label: 'All railway mock tests', href: '/mock-tests' }],
    guide: { href: '/guides', route: 'guides', label: 'Railway exam study guides' },
    answerKey: {
      href: '/tools/rrb-paramedical-answer-key-calculator',
      route: 'tools/rrb-paramedical-answer-key-calculator',
      label: 'Paramedical answer key score checker',
    },
    otherExam: { href: '/rrb-technician', route: 'rrb-technician', label: 'RRB Technician Grade I & III' },
    patternTitle: 'What is the RRB Paramedical CBT pattern?',
    patternNote:
      'Single-stage CBT of 100 questions in 90 minutes with +1 / −0.33 marking. Minimum qualifying marks: UR/EWS 40%, OBC/SC 30%, ST 25%. Shortlisting for Document Verification and medical is post-wise as per the official CEN.',
    patternRows: [
      ['Professional Ability', '70', '70'],
      ['General Awareness', '10', '10'],
      ['Arithmetic & Reasoning', '10', '10'],
      ['General Science', '10', '10'],
      ['Total', '100 questions · 90 minutes', '100'],
    ],
    faqs: [
      {
        q: 'What is the RRB Paramedical CBT pattern?',
        a: 'The single-stage CBT has 100 questions in 90 minutes: Professional Ability 70, General Awareness 10, Arithmetic & Reasoning 10 and General Science 10. Each correct answer carries +1 mark and each wrong answer deducts 0.33 marks. Minimum qualifying marks are UR/EWS 40%, OBC/SC 30% and ST 25%.',
      },
      {
        q: 'Which posts are included in RRB Paramedical CEN 05/2026?',
        a: 'CEN 05/2026 covers 590 paramedical posts including Nursing Superintendent, Pharmacist, Health & Malaria Inspector, Lab Assistant and Radiographer. Post-wise eligibility and vacancies are final only as published in the official CEN on the RRB website.',
      },
      ...(getOfficialUpdate('rrb-paramedical-answer-key')?.faqs || []),
    ],
  },
  'rrb-station-master': {
    examKey: 'station-master',
    crumb: 'RRB Station Master',
    heading: 'RRB Station Master — CBT Schedule, Vacancy, Pattern & Practice',
    intro:
      'RRB Station Master (CEN 08/2026) is a separate Level-6 recruitment with 1,265 posts in this cycle — not part of the NTPC Graduate post list. Track the CBT schedule, city slip and e-call letter status, and practise NTPC-pattern bilingual mock tests here.',
    syllabusIds: ['rrb-station-master'],
    mockLinks: [{ label: 'NTPC-pattern mock tests', href: '/mock-tests?exam=ntpc-grad' }],
    guide: { href: '/guides/rrb-ntpc-ug-graduate-exam-guide', route: 'guides/rrb-ntpc-ug-graduate-exam-guide', label: 'NTPC UG & Graduate exam guide' },
    answerKey: {
      href: '/tools/rrb-answer-key-calculator',
      route: 'tools/rrb-answer-key-calculator',
      label: 'Answer key score checker',
    },
    otherExam: { href: '/rrb-ntpc', route: 'rrb-ntpc', label: 'RRB NTPC (Graduate & UG)' },
    faqs: getOfficialUpdate('rrb-station-master-exam-date')?.faqs || [],
  },
  'rrb-ministerial': {
    examKey: 'ministerial',
    crumb: 'RRB Ministerial & Isolated',
    heading: 'RRB Ministerial & Isolated Categories — CBT Schedule, Vacancy & Practice',
    intro:
      'RRB Ministerial & Isolated Categories (CEN 09/2026) covers 191 posts across ministerial and isolated category posts in Indian Railways. Track the CBT schedule, city intimation and e-call letter status, and practise bilingual railway mock tests here.',
    syllabusIds: [],
    mockLinks: [{ label: 'All railway mock tests', href: '/mock-tests' }],
    guide: { href: '/guides', route: 'guides', label: 'Railway exam study guides' },
    answerKey: {
      href: '/tools/rrb-answer-key-calculator',
      route: 'tools/rrb-answer-key-calculator',
      label: 'Answer key score checker',
    },
    otherExam: { href: '/rrb-ntpc', route: 'rrb-ntpc', label: 'RRB NTPC (Graduate & UG)' },
    faqs: getOfficialUpdate('rrb-ministerial-exam-date')?.faqs || [],
  },
  'rrb-section-controller': {
    examKey: 'section-controller',
    crumb: 'RRB Section Controller',
    heading: 'RRB Section Controller — Result, CBAT, Vacancy & Practice',
    intro:
      'RRB Section Controller (CEN 03/2026) is a Level-6 post with 119 vacancies in this cycle. The CBT result is releasing zone-wise and shortlisted candidates move to the CBAT aptitude test; final merit is 70% CBT + 30% CBAT. Track your zone result and scorecard status here.',
    syllabusIds: [],
    mockLinks: [{ label: 'All railway mock tests', href: '/mock-tests' }],
    guide: { href: '/guides', route: 'guides', label: 'Railway exam study guides' },
    answerKey: {
      href: '/tools/rrb-answer-key-calculator',
      route: 'tools/rrb-answer-key-calculator',
      label: 'Answer key score checker',
    },
    otherExam: { href: '/rrb-station-master', route: 'rrb-station-master', label: 'RRB Station Master' },
    faqs: getOfficialUpdate('rrb-section-controller-result')?.faqs || [],
  },
};

// ---------------------------------------------------------------------------
// Status pages without an official-update entry: honest quick answer +
// key-facts table + generic FAQs, shared by React, static HTML and schema.
// ---------------------------------------------------------------------------
export function statusPageQuickAnswer(exam, kind, label) {
  const cycle = EXAM_CYCLE[exam.key];
  const cen = cycle ? `CEN ${cycle.cen}` : 'the current cycle';
  const closed = cycle?.applyClosed ? ` ${cycle.applyClosedLabel}.` : '';
  return {
    answerEn:
      `As of ${EXAM_INFO_LAST_UPDATED}, no new official ${exam.name} ${label.toLowerCase()} update for ${cen} is recorded on RailwayPrep.${closed} Official ${label.toLowerCase()} notices are published only on the Railway Recruitment Board websites — check your zone RRB website for the final word, and this page will be updated when an official notice appears.`,
    facts: [
      ['Exam', 'परीक्षा', exam.fullName || exam.name, exam.fullName || exam.name],
      ['Current cycle', 'वर्तमान चक्र', cen, cen],
      ['Page', 'पृष्ठ', `${exam.name} ${label}`, `${exam.name} ${label}`],
      ['Official source', 'आधिकारिक स्रोत', 'Railway Recruitment Boards — rrb.indianrailways.gov.in and your zone RRB website', 'Railway Recruitment Boards — rrb.indianrailways.gov.in व आपके zone की RRB वेबसाइट'],
      ['Last verified', 'अंतिम सत्यापन', EXAM_INFO_LAST_UPDATED, EXAM_INFO_LAST_UPDATED],
    ],
  };
}

export function statusGenericFaqs(exam, label) {
  return [
    {
      q: `Where is the official ${exam.name} ${label.toLowerCase()} update published?`,
      a: `Official ${exam.name} ${label.toLowerCase()} updates are published on the Railway Recruitment Board websites. This page summarises the information from official notifications and links to the official RRB portals; always verify dates and eligibility there before applying.`,
    },
    {
      q: `Can I practise for ${exam.name} for free?`,
      a: `Yes. RailwayPrep offers free bilingual (Hindi + English) ${exam.name} practice through mock tests, previous-year questions and a daily quiz. A free mock test can be started without login.`,
    },
  ];
}

// ---------------------------------------------------------------------------
// FAQ sets that were schema-only before Batch 3. Visible text and FAQPage
// JSON-LD now read from these exact strings everywhere.
// ---------------------------------------------------------------------------
export const HOME_FAQS = [
  {
    q: 'क्या RailwayPrep PRO पर Shift-1 मॉक टेस्ट और NCERT नोट्स बिना लॉग-इन के फ्री हैं?',
    a: 'हाँ। प्रत्येक रेलवे परीक्षा (RRB ALP, NTPC Graduate, NTPC UG, Group D व Technician Grade III) का Shift-1 पेपर बिना लॉग-इन के बिल्कुल फ्री है। साथ ही NCERT Class 9 व 10 विज्ञान के सभी टेक्स्ट नोट्स व Daily Rapid Quiz हमेशा 100% फ्री हैं।',
  },
  {
    q: 'Shifts 2 & 3 और बाकी 8,300+ (RRB + SSC GD, MTS, CGL, CHSL, Delhi Police Constable, Selection Post, Stenographer, JE Civil, Electrical & Mechanical, SI Delhi Police & CAPF) CBT मॉक टेस्ट कैसे अनलॉक होते हैं?',
    a: 'मुफ़्त Student Account (Google या Email/Mobile Login) बनाते ही आपको ₹40 Welcome Wallet व सभी परीक्षाओं की Shifts 2 व 3 तुरंत अनलॉक मिलती हैं। सभी 8,300+ टेस्ट (RRB + SSC GD, MTS, CGL, CHSL, Delhi Police Constable, Selection Post, Stenographer, JE Civil, Electrical & Mechanical, SI Delhi Police & CAPF), 15 ITI ट्रेड टेस्ट व ऑफ़लाइन सॉल्व्ड PDFs आप सीमित ऑफर में Pay ₹49 / 18 Months (base ₹99) में ले सकते हैं और मित्र आपके लिंक से ₹49 या अधिक का Pass Pro खरीदे तो आपको ₹40 रेफ़रल क्रेडिट मिलेगा, जिसे 3 महीने के मुफ़्त Pass में बदला जा सकता है — कोई सीमा नहीं।',
  },
  {
    q: 'क्या सभी प्रश्न हिंदी और English (Bilingual) दोनों भाषाओं में उपलब्ध हैं?',
    a: 'जी हाँ। हमारा TCS iON पैटर्न CBT सिम्युलेटर व 21,483+ PYQ बैंक पूरी तरह द्विभाषी (हिंदी + English) है — आप परीक्षा के दौरान किसी भी प्रश्न पर एक क्लिक में भाषा बदल सकते हैं।',
  },
  {
    q: 'गलती डायरी (Mistake Notebook) और Spaced Repetition परीक्षा में कैसे मदद करता है?',
    a: 'मॉक टेस्ट में आपसे जो भी प्रश्न गलत होते हैं, वे स्वतः विषय-वार गलती डायरी में सेव हो जाते हैं। Spaced Repetition (Day 1 -> Day 3 -> Day 7 -> Day 21) के आधार पर आप उन कमजोर टॉपिक्स का मिनी CBT Re-Test देकर अपनी नेगेटिव मार्किंग कम कर सकते हैं।',
  },
  {
    q: 'नए RRB नोटिस, Admit Card और Free Revision PDFs Telegram पर कैसे पाएँ?',
    a: 'सभी 21 क्षेत्रीय RRBs के आधिकारिक PDF नोटिस (Page-1 प्रीव्यू सहित) @RRB_Alerts_Official पर और रोज़ाना फ्री क्विज़, फॉर्मूला कार्ड्स व Lead-Magnet PDF पैक्स @RailwayPrep_Official / @RailwayPrepOfficialBot (/notes) पर उपलब्ध हैं।',
  },
];

export function pricingFaqs(passProPrice = 99, passProValidityDays = 547, referralRequiredCount = 4, referralMaxSeats = 500) {
  return [
    {
      q: 'What is the total cost and validity of RailwayPrep Pass Pro?',
      a: `Pass Pro: Pay ₹49 / 18 Months (base ₹${passProPrice}, ${passProValidityDays} days = 1 Year + 6 Months FREE full access) with your ₹40 Study Wallet + ₹10 auto gift applied. Zero hidden charges or auto-recurring mandates.`,
    },
    {
      q: 'How is Pass Pro delivered after payment?',
      a: 'All RailwayPrep products are 100% digital. Pay via Razorpay Secure Checkout (UPI, GPay, PhonePe, Paytm, Debit/Credit Cards & NetBanking) — upon payment verification, Pass Pro unlocks instantly on your logged-in portal account.',
    },
    {
      q: 'Can I unlock Pass Pro without paying?',
      a: `Yes! Railway Shift 1 papers, complete NCERT Science chapter text notes, 121 SSC GD free tests and 72 SSC MTS free tests (4 Feb Shift 3, 5 Feb Shift 1 & 2, plus every chapter Part 1) are permanently free. When a friend buys Pass Pro for ₹49 or more through your referral link, you earn a ₹40 referral credit that redeems for a free 3-month Pass (no limit; ads shown on Referral Pass), and 100 contribution points redeem 7 days of PRO once a month. Referral and points PRO unlock all tests but keep ads; only paid Pass Pro is ad-free.`,
    },
    {
      q: 'What happens if money is deducted and Pass Pro is not activated?',
      a: 'If a duplicate or failed transaction occurs without account activation within 24 hours of reporting, email support@railwayprep.com with your Payment ID (pay_…) for a 100% refund processed within 5–7 business days.',
    },
  ];
}

// Generic RRB answer-key checker FAQs (tools without exam-specific checker
// content). SSC/other-board checkers use checkerSeoContent FAQs instead.
export const RRB_CHECKER_FAQS = [
  {
    q: 'How to check RRB Answer Key marks directly via Digialm URL?',
    a: 'Copy your official response sheet link from Chrome (rrb.digialm.com or cdn.digialm.com), paste it into RailwayPrep PRO Answer Key Checker, select Category, Horizontal Quota & RRB Zone, and click Calculate to view instant raw score, live shift rank, percentile and 21-zone expected cutoff.',
  },
  {
    q: 'What is the negative marking rule for RRB NTPC, ALP, Technician & Group D?',
    a: 'Each correct answer awards +1.00 mark, 1/3rd (-0.333) mark is deducted for each wrong answer, unattempted questions carry 0 penalty, and official dropped/bonus questions credit +1 mark.',
  },
  {
    q: 'Does RailwayPrep keep Roll Number and Candidate Name private?',
    a: 'Yes. Candidate Name, Roll Number, and Test Centre remain strictly inside your browser memory/localStorage and are never uploaded. Only anonymous aggregate shift scores are used for Live Shift Rank calculation.',
  },
  {
    q: 'Can I also inspect wrong Question IDs to raise RRB Objections?',
    a: 'Yes. After parsing your Answer Key, scroll to the Question Audit & Objection ID Tracker, filter by Wrong Only or Bonus, and copy exact Question IDs with one click.',
  },
];

export const MOCK_TESTS_FAQS = [
  {
    q: 'How many mock tests are available on RailwayPrep?',
    a: 'RailwayPrep has 8,300+ bilingual CBT mock tests across Railway (RRB) and SSC exams, kept in separate board sections so marking patterns never mix.',
  },
  {
    q: 'Is the first mock test free without login?',
    a: 'Yes. Shift 1 full papers open free without login, and Shifts 2 and 3 unlock free with a student account. The full series is included in Pass Pro (pay ₹49 for 18 months).',
  },
  {
    q: 'Are mock tests available in Hindi and English?',
    a: 'Yes. Tests are bilingual (Hindi + English) and you can switch language during the test, like the real CBT screen.',
  },
  {
    q: 'What negative marking do the mock tests use?',
    a: 'Marking is board-wise and never mixed: Railway (RRB) CBTs use +1 / -1/3, while SSC exams use their own marking, for example SSC GD +2 / -0.25 and SSC CGL Tier-I +2 / -0.50.',
  },
];

export function pyqPaperFaqs(paper) {
  return [
    {
      q: `How many questions are in the ${paper.title}?`,
      a: `This paper has ${paper.totalQuestions} questions to be attempted in ${paper.durationMinutes} minutes (${paper.sectionSummary}).`,
    },
    {
      q: 'Can I attempt this previous-year paper as a timed test?',
      a: 'Yes. After reading the free preview with answers on this page, you can attempt the full paper as a timed bilingual mock test on RailwayPrep.',
    },
  ];
}
