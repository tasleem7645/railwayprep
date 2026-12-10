// Current affairs / GK capsule data for /current-affairs and /hi/current-affairs.
//
// HOW TO ADD A DAILY UPDATE (owner or automation):
// Append a new object to CURRENT_AFFAIRS_ENTRIES with a real `date`
// ('YYYY-MM-DD', IST) and the same fields as the capsules below:
//   { id, date: '2026-12-12', tag, titleEn, titleHi, points: [...], pointsHi: [...] }
// Dated entries automatically sort newest-first and show their date on the
// page; the page heading always shows today's date and honestly says when
// no entry exists for today yet. Never back-date or invent an entry.
//
// Entries with `date: null` are evergreen high-yield revision capsules
// (static GK that repeats in RRB papers), labelled as such on the page.

export const CURRENT_AFFAIRS_ENTRIES = [
  {
    id: 'ca-railway-infra',
    date: null,
    tag: 'Indian Railways GK',
    dateLabel: 'High-Yield Capsule #1',
    titleEn: 'Vande Bharat, Kavach ATP & Dedicated Freight Corridors (EDFC / WDFC)',
    titleHi: 'वंदे भारत, कवच (Kavach) सुरक्षा प्रणाली एवं डेडिकेटेड फ्रेट कॉरिडोर',
    points: [
      'Kavach is India\'s indigenously developed Automatic Train Protection (ATP) system designed by RDSO (Lucknow) to prevent SPAD and train collisions.',
      'Eastern Dedicated Freight Corridor (EDFC) stretches ~1,337 km from Sahnewal (Ludhiana) to Sonnagar (Bihar); WDFC runs ~1,506 km from Dadri (UP) to JNPT (Navi Mumbai).',
      'Indian Railways targets 100% Broad Gauge network electrification and Net Zero Carbon Emissions by 2030.',
      'First Vande Bharat Express (Train-18) started commercial service on 15 Feb 2019 between New Delhi and Varanasi.',
    ],
    pointsHi: [
      'कवच (Kavach) भारत की स्वदेशी ऑटोमैटिक ट्रेन प्रोटेक्शन (ATP) प्रणाली है, जिसे RDSO (लखनऊ) ने SPAD और ट्रेन टक्कर रोकने के लिए बनाया है।',
      'पूर्वी डेडिकेटेड फ्रेट कॉरिडोर (EDFC) साहनेवाल (लुधियाना) से सोननगर (बिहार) तक लगभग 1,337 किमी है; WDFC दादरी (यूपी) से JNPT (नवी मुंबई) तक लगभग 1,506 किमी है।',
      'भारतीय रेल का लक्ष्य 2030 तक 100% ब्रॉड गेज नेटवर्क का विद्युतीकरण और नेट ज़ीरो कार्बन उत्सर्जन है।',
      'पहली वंदे भारत एक्सप्रेस (ट्रेन-18) 15 फरवरी 2019 को नई दिल्ली और वाराणसी के बीच वाणिज्यिक सेवा में शुरू हुई।',
    ],
  },
  {
    id: 'ca-science-space',
    date: null,
    tag: 'Space, Defence & Science',
    dateLabel: 'High-Yield Capsule #2',
    titleEn: 'ISRO Missions (Chandrayaan-3, Aditya-L1, Gaganyaan) & Nuclear Basics',
    titleHi: 'ISRO प्रमुख मिशन (चंद्रयान-3, आदित्य-L1, गगनयान) एवं विज्ञान तथ्य',
    points: [
      'Chandrayaan-3 Vikram lander touched down near the lunar South Pole on 23 August 2023 (celebrated as National Space Day in India; landing site named Shiv Shakti Point).',
      'Aditya-L1 is India\'s first solar observatory placed in a halo orbit around Sun-Earth Lagrange Point L1 (~1.5 million km from Earth).',
      'Heavy Water (D₂O) is used as both moderator and coolant in pressurized heavy water nuclear reactors; Cadmium/Boron rods act as control rods to absorb excess neutrons.',
      'Vitamin D (Calciferol) synthesizes in human skin using UV-B sunlight; Vitamin K aids blood clotting (Prothrombin synthesis).',
    ],
    pointsHi: [
      'चंद्रयान-3 का विक्रम लैंडर 23 अगस्त 2023 को चंद्रमा के दक्षिणी ध्रुव के पास उतरा (भारत में यह दिन राष्ट्रीय अंतरिक्ष दिवस के रूप में मनाया जाता है; लैंडिंग स्थल का नाम शिव शक्ति पॉइंट है)।',
      'आदित्य-L1 भारत की पहली सौर वेधशाला है, जो सूर्य-पृथ्वी लैग्रेंज पॉइंट L1 (पृथ्वी से लगभग 15 लाख किमी) के चारों ओर हेलो कक्षा में है।',
      'भारी जल (D₂O) दबावयुक्त भारी जल परमाणु रिएक्टरों में मंदक और शीतलक दोनों का काम करता है; कैडमियम/बोरॉन छड़ें अतिरिक्त न्यूट्रॉन सोखकर नियंत्रण छड़ का काम करती हैं।',
      'विटामिन D (कैल्सिफेरॉल) UV-B धूप से मानव त्वचा में बनता है; विटामिन K रक्त का थक्का जमने (प्रोथ्रोम्बिन संश्लेषण) में मदद करता है।',
    ],
  },
  {
    id: 'ca-polity-economy',
    date: null,
    tag: 'Polity & Constitution',
    dateLabel: 'High-Yield Capsule #3',
    titleEn: 'Railway-Favorite Constitutional Articles, Schedules & Finance Commissions',
    titleHi: 'रेलवे परीक्षा के पसंदीदा संवैधानिक अनुच्छेद, अनुसूचियाँ और संशोधन',
    points: [
      'Article 110 defines Money Bill (Speaker of Lok Sabha certifies whether a bill is a Money Bill); Article 112 covers the Annual Financial Statement (Union Budget).',
      'Railway Budget (separated in 1924 on Acworth Committee recommendation) was merged back into the Union General Budget from FY 2017–18 (Bibek Debroy Committee).',
      'Article 280 provides for the Finance Commission; 16th Finance Commission was constituted under Dr. Arvind Panagariya.',
      'Article 324 establishes the Election Commission of India; 61st Amendment Act (1988) reduced voting age from 21 to 18 years.',
    ],
    pointsHi: [
      'अनुच्छेद 110 धन विधेयक को परिभाषित करता है (लोकसभा अध्यक्ष प्रमाणित करता है कि कोई विधेयक धन विधेयक है या नहीं); अनुच्छेद 112 वार्षिक वित्तीय विवरण (केंद्रीय बजट) से संबंधित है।',
      'रेल बजट (1924 में एकवर्थ समिति की सिफ़ारिश पर अलग हुआ था) वित्त वर्ष 2017–18 से केंद्रीय आम बजट में फिर मिला दिया गया (बिबेक देबरॉय समिति)।',
      'अनुच्छेद 280 वित्त आयोग का प्रावधान करता है; 16वाँ वित्त आयोग डॉ. अरविंद पनगढ़िया की अध्यक्षता में गठित हुआ।',
      'अनुच्छेद 324 भारत निर्वाचन आयोग की स्थापना करता है; 61वें संशोधन अधिनियम (1988) से मतदान आयु 21 से घटाकर 18 वर्ष हुई।',
    ],
  },
  {
    id: 'ca-units-geography',
    date: null,
    tag: 'Geography & Railway History',
    dateLabel: 'High-Yield Capsule #4',
    titleEn: 'UNESCO Mountain Railways of India, Production Units & Rivers',
    titleHi: 'भारत की UNESCO पर्वतीय रेलें, उत्पादन इकाइयाँ एवं भूगोल',
    points: [
      'UNESCO Mountain Railways of India: Darjeeling Himalayan Railway (1999), Nilgiri Mountain Railway (2005), and Kalka–Shimla Railway (2008).',
      'Major Locomotive/Coach Units: CLW Chittaranjan (Electric Locos), BLW Varanasi (Locomotives), ICF Chennai (Vande Bharat / Coaches), RCF Kapurthala, RWF Yelahanka (Bengaluru).',
      'Chenab Rail Bridge (Jammu & Kashmir, Udhampur–Srinagar–Baramulla link) is the world\'s highest railway arch bridge standing 359 metres above the Chenab river.',
      '18th Railway Zone announced: South Coast Railway (SCoR) with headquarters at Visakhapatnam (Andhra Pradesh).',
    ],
    pointsHi: [
      'भारत की UNESCO पर्वतीय रेलें: दार्जिलिंग हिमालयन रेलवे (1999), नीलगिरि माउंटेन रेलवे (2005) और कालका–शिमला रेलवे (2008)।',
      'प्रमुख लोको/कोच इकाइयाँ: CLW चितरंजन (इलेक्ट्रिक लोको), BLW वाराणसी (लोकोमोटिव), ICF चेन्नई (वंदे भारत/कोच), RCF कपूरथला, RWF येलहंका (बेंगलुरु)।',
      'चिनाब रेल पुल (जम्मू-कश्मीर, उधमपुर–श्रीनगर–बारामूला लिंक) दुनिया का सबसे ऊँचा रेलवे आर्च पुल है, चिनाब नदी से 359 मीटर ऊपर।',
      '18वाँ रेलवे ज़ोन घोषित: दक्षिण तट रेलवे (SCoR), मुख्यालय विशाखापत्तनम (आंध्र प्रदेश)।',
    ],
  },
];

// Newest dated entries first, then evergreen capsules in authored order.
export function getCurrentAffairsEntries() {
  const dated = CURRENT_AFFAIRS_ENTRIES.filter((e) => e.date)
    .slice()
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const evergreen = CURRENT_AFFAIRS_ENTRIES.filter((e) => !e.date);
  return [...dated, ...evergreen];
}

export function formatEntryDate(entry, lang = 'en') {
  if (!entry?.date) return entry?.dateLabel || '';
  const d = new Date(`${entry.date}T00:00:00+05:30`);
  if (Number.isNaN(d.getTime())) return entry.date;
  return d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata',
  });
}

// Back-compat alias (older imports used this name).
export const CURRENT_AFFAIRS_CAPSULES = CURRENT_AFFAIRS_ENTRIES;
