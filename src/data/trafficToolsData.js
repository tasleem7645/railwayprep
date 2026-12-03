// Curated datasets for Traffic-Magnet Tools (Syllabus Weightage, Form Rejection Audit, 21 RRB Directory, Daily Affairs)

export const SYLLABUS_TRACKER_EXAMS = [
  {
    id: 'alp',
    name: 'RRB ALP (CEN CBT-1 & CBT-2)',
    subTitle: 'CBT-1: 75 Qs (60 Min) • CBT-2 Part A: 100 Qs (90 Min)',
    sections: [
      {
        subject: 'Mathematics',
        weightPct: 27,
        topics: [
          'Number System, BODMAS & Simplification',
          'Percentage, Profit & Loss, SI / CI',
          'Ratio, Proportion, Time-Work & Pipes',
          'Time, Speed, Distance & Trains',
          'Algebra, Geometry, Mensuration & Trigonometry',
        ],
      },
      {
        subject: 'General Intelligence & Reasoning',
        weightPct: 33,
        topics: [
          'Coding-Decoding & Analogy / Classification',
          'Number & Alphabet Series, Missing Number',
          'Syllogism, Venn Diagram & Statement-Conclusion',
          'Direction Sense, Blood Relations & Sitting Arrangement',
          'Mirror/Water Image, Counting Figures & Non-Verbal',
        ],
      },
      {
        subject: 'General Science / Basic Science & Engg',
        weightPct: 27,
        topics: [
          'Physics: Motion, Force, Work-Energy & Gravitation',
          'Physics: Light (Mirror/Lens), Electricity & Magnetism',
          'Chemistry: Reactions, Acids-Bases-Salts, Metals & Carbon',
          'Biology: Cell, Tissues, Life Processes & Human Diseases',
          'Engg Drawing, Levers, Heat, Units & Measurements (CBT-2)',
        ],
      },
      {
        subject: 'General Awareness & Current Affairs',
        weightPct: 13,
        topics: [
          'Indian Railways Static GK, Zones & Appointments',
          'Important Constitutional Articles & Amendments',
          'Science & Tech, ISRO/DRDO, Books & Sports Awards',
        ],
      },
    ],
  },
  {
    id: 'ntpc',
    name: 'RRB NTPC (UG & Graduate CBT-1)',
    subTitle: '100 Questions • 90 Minutes • 40% GA Weightage!',
    sections: [
      {
        subject: 'General Awareness (Highest Weightage!)',
        weightPct: 40,
        topics: [
          'History: Modern Freedom Struggle & Ancient Monuments',
          'Indian Polity: Fundamental Rights, Parliament & Articles',
          'Geography: Rivers, Mountain Passes, Soils & National Parks',
          'Economy, Five-Year Plans & Static GK',
          'National/International Current Affairs, Awards & Space',
        ],
      },
      {
        subject: 'Mathematics',
        weightPct: 30,
        topics: [
          'Number System, HCF-LCM & Decimals',
          'Percentage, Profit-Loss, Discount & SI/CI',
          'Time-Work, Distance, Average & Data Interpretation (DI)',
          'Trigonometry, Geometry & Mensuration (2D/3D)',
        ],
      },
      {
        subject: 'General Intelligence & Reasoning',
        weightPct: 30,
        topics: [
          'Series, Analogy, Coding & Mathematical Operations',
          'Syllogism, Data Sufficiency & Assertion-Reason',
          'Puzzles, Ranking, Venn Diagrams & Clock-Calendar',
        ],
      },
    ],
  },
  {
    id: 'groupd',
    name: 'RRB Group D (Level-1 Trackman / Pointsman)',
    subTitle: '100 Questions • 90 Minutes • NCERT Class 9–10 Heavy!',
    sections: [
      {
        subject: 'General Science (NCERT Class 9 & 10)',
        weightPct: 25,
        topics: [
          'Chemical Reactions, Equations & Periodic Table Trends',
          'Metals-Nonmetals, Carbon Compounds & Acids-Bases pH',
          'Optics (Concave/Convex Numericals) & Ohm Law Circuits',
          'Cell Biology, Reproduction, Heredity & Ecology',
        ],
      },
      {
        subject: 'General Intelligence & Reasoning',
        weightPct: 30,
        topics: [
          'Puzzles, Sitting Arrangement & Statement-Assumptions',
          'Alphabet Series, Coding & Direction Sense',
          'Syllogism, Venn Diagram & Non-Verbal Paper Folding',
        ],
      },
      {
        subject: 'Mathematics',
        weightPct: 25,
        topics: [
          'BODMAS, Fractions, Square-Cube Roots & LCM/HCF',
          'Ratio, Percentage, Mensuration & Trigonometry Basics',
          'Pipe-Cistern, Age Problems & Elementary Statistics',
        ],
      },
      {
        subject: 'General Awareness & Current Affairs',
        weightPct: 20,
        topics: [
          'Indian Constitution, Sports, Schemes & Awards',
          'Railway News, Appointments & Culture GK',
        ],
      },
    ],
  },
];

export const FORM_REJECTION_CHECKS = [
  {
    id: 'plain_bg_photo',
    question: 'क्या आपकी पासपोर्ट फ़ोटो सादे सफ़ेद/हल्के बैकग्राउंड (Plain Light Background) में बिना चश्मे (No Goggles/Dark Glasses) व बिना टोपी के स्पष्ट चेहरा दिखाती है?',
    fixTip: 'चश्मे, सेल्फ़ी या रंगीन/अँधेरे बैकग्राउंड वाली फ़ोटो RRB स्क्रीनिंग में सीधे रिजेक्ट कर दी जाती है।',
  },
  {
    id: 'photo_kb_size',
    question: 'क्या आपकी फ़ोटो JPEG/JPG फ़ॉर्मेट में आधिकारिक साइज़ सीमा (20 KB – 50 KB या विज्ञापन अनुसार 30–70 KB) के भीतर है?',
    fixTip: 'गलत फ़ाइल फॉर्मेट या साइज सीमा से बाहर होने पर अपलोड फ़ेल या अमान्य रेंडर हो सकता है। ऊपर Photo Resizer से सही KB बनाएँ।',
  },
  {
    id: 'running_signature',
    question: 'क्या आपका सिग्नेचर सादे सफ़ेद कागज़ पर काले पेन से रनिंग हैंड में है (सभी अक्षर CAPITAL BLOCK LETTERS में तो नहीं हैं)?',
    fixTip: 'RRB नियमों के अनुसार ALL CAPITAL LETTERS में लिखा गया सिग्नेचर अमान्य (Invalid) माना जाता है।',
  },
  {
    id: 'signature_kb_size',
    question: 'क्या सिग्नेचर की इमेज क्रॉप होकर बिल्कुल साफ़ है और 10 KB – 40 KB JPEG रेंज में है?',
    fixTip: 'धुँधले, कटे हुए या छाया वाले सिग्नेचर से Admit Card/DV पर वेरिफ़िकेशन रुक सकता है।',
  },
  {
    id: 'single_rrb_zone',
    question: 'क्या आपने एक CEN विज्ञापन के तहत केवल 1 ही RRB ज़ोन में एक ही आवेदन जमा किया है?',
    fixTip: 'एक ही व्यक्ति द्वारा एक से अधिक RRB ज़ोन में फॉर्म भरने पर सभी आवेदन रद्द (Debar/Reject) किए जा सकते हैं।',
  },
  {
    id: 'name_dob_match',
    question: 'क्या आवेदन में भरा नाम, पिता का नाम और जन्म-तिथि बिल्कुल आपकी 10वीं (Matriculation) मार्कशीट से अक्षरशः मेल खाती है?',
    fixTip: 'स्पेलिंग या जन्म-तिथि में मामूली अंतर भी आगे Document Verification में भारी समस्या लाता है।',
  },
  {
    id: 'central_category_cert',
    question: 'यदि आपने OBC-NCL, EWS या SC/ST आरक्षण चुना है, तो क्या आपके पास निर्धारित कट-ऑफ़ से पहले का Central Govt (भारत सरकार) प्रारूप प्रमाणपत्र है?',
    fixTip: 'केवल राज्य सरकार वाला OBC प्रमाणपत्र रेलवे की केंद्रीय भर्ती (DV) में स्वीकार नहीं होता।',
  },
  {
    id: 'qualification_complete',
    question: 'क्या फॉर्म की अंतिम तिथि (Closing Date) तक आपकी आवश्यक डिग्री / ITI / डिप्लोमा का अंतिम परिणाम घोषित हो चुका था?',
    fixTip: 'Appearing छात्र आमतौर पर पात्र नहीं होते — अंतिम तिथि तक उत्तीर्ण मार्कशीट आवश्यक होती है।',
  },
];

export const OFFICIAL_21_RRB_ZONES_LINKS = [
  { code: 'ADI', name: 'RRB Ahmedabad', url: 'https://www.rrbahmedabad.gov.in' },
  { code: 'AII', name: 'RRB Ajmer', url: 'https://www.rrbajmer.gov.in' },
  { code: 'PRYJ', name: 'RRB Prayagraj (Allahabad)', url: 'https://www.rrbald.gov.in' },
  { code: 'SBC', name: 'RRB Bengaluru', url: 'https://www.rrbbnc.gov.in' },
  { code: 'BPL', name: 'RRB Bhopal', url: 'https://rrbbhopal.gov.in' },
  { code: 'BBS', name: 'RRB Bhubaneswar', url: 'https://rrbbbs.gov.in' },
  { code: 'BSP', name: 'RRB Bilaspur', url: 'https://rrbbilaspur.gov.in' },
  { code: 'CDG', name: 'RRB Chandigarh', url: 'https://www.rrbcdg.gov.in' },
  { code: 'MAS', name: 'RRB Chennai', url: 'https://www.rrbchennai.gov.in' },
  { code: 'GKP', name: 'RRB Gorakhpur', url: 'https://www.rrbgkp.gov.in' },
  { code: 'GHY', name: 'RRB Guwahati', url: 'https://www.rrbguwahati.gov.in' },
  { code: 'SXR', name: 'RRB Jammu-Srinagar', url: 'https://www.rrbjammu.nic.in' },
  { code: 'KOAA', name: 'RRB Kolkata', url: 'https://www.rrbkolkata.gov.in' },
  { code: 'MLDT', name: 'RRB Malda', url: 'https://www.rrbmalda.gov.in' },
  { code: 'BB', name: 'RRB Mumbai', url: 'https://www.rrbmumbai.gov.in' },
  { code: 'MFP', name: 'RRB Muzaffarpur', url: 'https://www.rrbmuzaffarpur.gov.in' },
  { code: 'PNBE', name: 'RRB Patna', url: 'https://www.rrbpatna.gov.in' },
  { code: 'RNC', name: 'RRB Ranchi', url: 'https://www.rrbranchi.gov.in' },
  { code: 'SC', name: 'RRB Secunderabad', url: 'https://rrbsecunderabad.gov.in' },
  { code: 'SGUJ', name: 'RRB Siliguri', url: 'https://www.rrbsiliguri.gov.in' },
  { code: 'TVC', name: 'RRB Thiruvananthapuram', url: 'https://www.rrbthiruvananthapuram.gov.in' },
];

export const CURRENT_AFFAIRS_CAPSULES = [
  {
    id: 'ca-railway-infra',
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
  },
  {
    id: 'ca-science-space',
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
  },
  {
    id: 'ca-polity-economy',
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
  },
  {
    id: 'ca-units-geography',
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
  },
];
