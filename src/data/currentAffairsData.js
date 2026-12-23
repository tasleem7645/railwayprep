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
    id: 'ca-2026-12-12',
    date: '2026-12-12',
    tag: 'Daily Current Affairs',
    titleEn: '12 December 2026: IRFC Maharatna Status, Rail Seva Puraskar, PNG Conclave & Trade Talks',
    titleHi: '12 दिसंबर 2026: IRFC को महरत्न दर्जा, रेल सेवा पुरस्कार, PNG कॉन्क्लेव और व्यापार वार्ता',
    points: [
      'Railways: Indian Railway Finance Corporation (IRFC) became the first Railway PSU to receive Maharatna status and India’s 15th Maharatna; the approval was given on 10 December and disclosed on 11 December 2026.',
      'Railways (12 Dec): The 71st Ati Vishisht Rail Seva Puraskar ceremony was held at the Rajasthan International Centre, Jaipur, where Railway Minister Ashwini Vaishnaw presented the awards (PIB).',
      'Railways (11 Dec): At the Indian Railways PNG Transition Conclave, nearly 3 lakh domestic PNG connections were identified, backed by about ₹200 crore in deposits (PIB).',
      'Railways: 1.75 lakh tonnes of essential commodities have been transported to Mizoram through the Bairabi–Sairang rail link.',
      'India and the World (11 Dec): India and the Czech Republic elevated their relationship to a Strategic Partnership in Prague, including a Letter of Intent on railway industry cooperation.',
      'Trade: The third round of India–Israel Free Trade Agreement negotiations concluded in Jerusalem (6–9 December).',
      'Economy: India and the Asian Development Bank signed loan agreements totalling $366.1 million for projects in Karnataka, Nagaland and Sikkim.',
      'Inland Waterways: Under the Jalvahak scheme, a 35% incentive is offered for cargo movement on National Waterways NW-1 (Ganga), NW-2 (Brahmaputra) and NW-16 (Barak).',
      'Awards: Dholavira in Gujarat was recognised as the Best Tourism Village 2026 by UN Tourism.',
      'Important Day: National Energy Conservation Day is observed on 14 December.',
    ],
    pointsHi: [
      'रेलवे: इंडियन रेलवे फाइनेंस कॉरपोरेशन (IRFC) महरत्न दर्जा पाने वाला पहला रेलवे PSU और भारत का 15वाँ महरत्न बना; मंज़ूरी 10 दिसंबर को मिली और 11 दिसंबर 2026 को घोषित हुई।',
      'रेलवे (12 दिसंबर): 71वाँ अति विशिष्ट रेल सेवा पुरस्कार समारोह राजस्थान इंटरनेशनल सेंटर, जयपुर में हुआ, जहाँ रेल मंत्री अश्विनी वैष्णव ने पुरस्कार प्रदान किए (PIB)।',
      'रेलवे (11 दिसंबर): भारतीय रेल PNG ट्रांज़िशन कॉन्क्लेव में लगभग 3 लाख घरेलू PNG कनेक्शन चिन्हित किए गए, जिनके लिए लगभग ₹200 करोड़ की जमा राशि है (PIB)।',
      'रेलवे: बैराबी–सैरांग रेल लिंक से मिज़ोरम तक 1.75 लाख टन आवश्यक वस्तुएँ पहुँचाई गई हैं।',
      'भारत और विश्व (11 दिसंबर): भारत और चेक गणराज्य ने प्राग में अपने संबंधों को रणनीतिक साझेदारी तक बढ़ाया, जिसमें रेलवे उद्योग सहयोग पर आशय पत्र भी शामिल है।',
      'व्यापार: भारत–इज़राइल मुक्त व्यापार समझौता वार्ता का तीसरा दौर यरूशलेम में संपन्न हुआ (6–9 दिसंबर)।',
      'अर्थव्यवस्था: भारत और एशियाई विकास बैंक ने कर्नाटक, नागालैंड और सिक्किम की परियोजनाओं के लिए कुल 366.1 मिलियन डॉलर के ऋण समझौतों पर हस्ताक्षर किए।',
      'अंतर्देशीय जलमार्ग: जलवाहक योजना के तहत राष्ट्रीय जलमार्ग NW-1 (गंगा), NW-2 (ब्रह्मपुत्र) और NW-16 (बराक) पर माल ढुलाई के लिए 35% प्रोत्साहन दिया जाता है।',
      'पुरस्कार: गुजरात के धोलावीरा को UN टूरिज़्म द्वारा बेस्ट टूरिज़्म विलेज 2026 के रूप में मान्यता मिली।',
      'महत्वपूर्ण दिवस: राष्ट्रीय ऊर्जा संरक्षण दिवस 14 दिसंबर को मनाया जाता है।',
    ],
  },
  {
    id: 'ca-2026-12-11',
    date: '2026-12-11',
    tag: 'Daily Current Affairs',
    titleEn: '11 December 2026: Railway Projects, Cabinet Decisions, Awards & Sports',
    titleHi: '11 दिसंबर 2026: रेल परियोजनाएँ, कैबिनेट फैसले, पुरस्कार और खेल',
    points: [
      'Railways (9 Dec): CCEA approved the Gumani–Malda Town 3rd and 4th line multitracking project (₹5,451 crore, 59 km across West Bengal and Jharkhand, with a new four-line bridge over the Ganga) under PM Gati Shakti, targeted by 2029–30.',
      'Railways (10 Dec): Indian Railways approved a ₹468-crore development plan for Lokmanya Tilak Terminus (Kurla, Mumbai) to handle 47 additional pairs of non-suburban trains daily and improve passenger amenities.',
      'Railways (10 Dec): Under PNG Drive 3.0, piped natural gas is planned for 1.52 lakh homes in 1,320 railway colonies across 29 divisions in phase one; ₹200 crore is earmarked across two phases.',
      'Cabinet (9 Dec): Sagarmala 2.0 approved with an outlay of ₹8,872.85 crore over ten years (FY 2026–27 to 2035–36); its five pillars are port-led development, island development, coastal community development and coastal shipping, port modernisation, and port connectivity.',
      'Cabinet (9 Dec): National Policy for Heritage PPP approved to develop visitor facilities at centrally protected monuments, targeting ₹10,000 crore private investment in three years and about 80,000 direct jobs.',
      'Economy (9 Dec): CCEA raised copra MSP for the 2027 season to ₹12,428/quintal (milling copra, +₹401) and ₹12,917/quintal (ball copra, +₹417); NAFED and NCCF remain nodal agencies.',
      'Awards: The Nobel Peace Prize was presented in Oslo on 10 December to South African jurist Navi Pillay, former UN High Commissioner for Human Rights; the other five Nobel Prizes were presented in Stockholm.',
      'Sports: Indian shooter Esha Singh won the 2026 ISSF Pistol Women Athlete of the Year and People’s Choice Women awards in Rome (7 Dec); in badminton, Lakshya Sen beat world No. 1 Kunlavut Vitidsarn 21–10, 21–12 at the BWF World Tour Finals in Hangzhou (9 Dec).',
    ],
    pointsHi: [
      'रेलवे (9 दिसंबर): CCEA ने गुमानी–मालदा टाउन तीसरी और चौथी लाइन मल्टीट्रैकिंग परियोजना (₹5,451 करोड़, पश्चिम बंगाल और झारखंड में 59 किमी, गंगा पर नया चार-लाइन पुल) को PM गति शक्ति के तहत मंज़ूरी दी, लक्ष्य 2029–30।',
      'रेलवे (10 दिसंबर): भारतीय रेल ने लोकमान्य तिलक टर्मिनस (कुर्ला, मुंबई) के विकास के लिए ₹468 करोड़ की योजना मंज़ूर की, जिससे रोज़ 47 अतिरिक्त जोड़ी गैर-उपनगरीय ट्रेनें चल सकेंगी और यात्री सुविधाएँ बढ़ेंगी।',
      'रेलवे (10 दिसंबर): PNG Drive 3.0 के तहत पहले चरण में 29 मंडलों की 1,320 रेलवे कॉलोनियों के 1.52 लाख घरों तक पाइप्ड प्राकृतिक गैस पहुँचाने की योजना है; दोनों चरणों के लिए ₹200 करोड़ रखे गए हैं।',
      'कैबिनेट (9 दिसंबर): सागरमाला 2.0 को दस वर्षों (वित्त वर्ष 2026–27 से 2035–36) के लिए ₹8,872.85 करोड़ के परिव्यय के साथ मंज़ूरी मिली; इसके पाँच स्तंभ हैं — बंदरगाह-आधारित विकास, द्वीप विकास, तटीय समुदाय विकास व तटीय नौवहन, बंदरगाह आधुनिकीकरण और बंदरगाह कनेक्टिविटी।',
      'कैबिनेट (9 दिसंबर): केंद्रीय संरक्षित स्मारकों पर आगंतुक सुविधाओं के लिए राष्ट्रीय विरासत PPP नीति मंज़ूर हुई — तीन वर्षों में ₹10,000 करोड़ निजी निवेश और लगभग 80,000 प्रत्यक्ष नौकरियों का लक्ष्य।',
      'अर्थव्यवस्था (9 दिसंबर): CCEA ने 2027 सीज़न के लिए खोपरा MSP बढ़ाकर ₹12,428/क्विंटल (मिलिंग खोपरा, +₹401) और ₹12,917/क्विंटल (बॉल खोपरा, +₹417) किया; NAFED और NCCF नोडल एजेंसियाँ रहेंगी।',
      'पुरस्कार: 10 दिसंबर को ओस्लो में नोबेल शांति पुरस्कार दक्षिण अफ्रीकी न्यायविद और पूर्व संयुक्त राष्ट्र मानवाधिकार उच्चायुक्त नवी पिल्लै को दिया गया; बाकी पाँच नोबेल पुरस्कार स्टॉकहोम में दिए गए।',
      'खेल: भारतीय निशानेबाज़ ईशा सिंह ने रोम में (7 दिसंबर) 2026 ISSF पिस्टल महिला एथलीट ऑफ द ईयर और पीपुल्स चॉइस महिला पुरस्कार जीते; बैडमिंटन में लक्ष्य सेन ने हांगझोऊ में BWF वर्ल्ड टूर फाइनल्स (9 दिसंबर) में विश्व नंबर 1 कुनलावुत वितिदसार्न को 21–10, 21–12 से हराया।',
    ],
  },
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

// Freshness helpers: the page must always show how old the latest dated
// capsule actually is (never imply it is today's when it is not).
export function istTodayIso(now = new Date()) {
  return now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

export function latestDatedEntry(entries = CURRENT_AFFAIRS_ENTRIES) {
  return entries
    .filter((e) => e?.date)
    .slice()
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))[0] || null;
}

// Whole IST calendar days between an entry date and today (0 = today).
export function entryAgeDays(entry, todayIso = istTodayIso()) {
  if (!entry?.date) return null;
  const ms = Date.parse(`${todayIso}T00:00:00Z`) - Date.parse(`${entry.date}T00:00:00Z`);
  return Number.isNaN(ms) ? null : Math.round(ms / 86400000);
}

export function entryAgeLabel(entry, lang = 'en', todayIso = istTodayIso()) {
  const days = entryAgeDays(entry, todayIso);
  if (days === null) return '';
  if (days <= 0) return lang === 'hi' ? 'आज' : 'today';
  if (days === 1) return lang === 'hi' ? '1 दिन पहले' : '1 day ago';
  return lang === 'hi' ? `${days} दिन पहले` : `${days} days ago`;
}

// Back-compat alias (older imports used this name).
export const CURRENT_AFFAIRS_CAPSULES = CURRENT_AFFAIRS_ENTRIES;
