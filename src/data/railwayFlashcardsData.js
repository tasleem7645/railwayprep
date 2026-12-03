// Curated High-Yield Bilingual Railway Rapid Memory Flashcards

export const FLASHCARD_CATEGORIES = [
  { id: 'all', label: 'All Decks' },
  { id: 'zones', label: 'Railway Zones & HQ' },
  { id: 'units', label: 'SI Units & Instruments' },
  { id: 'chemistry', label: 'Chemical Names & Alloys' },
  { id: 'biology', label: 'Vitamins & Human Biology' },
  { id: 'polity', label: 'Constitution & Static GK' },
];

export const RAILWAY_FLASHCARDS = [
  // 1. Railway Zones & HQ
  { id: 'z1', category: 'zones', frontEn: 'Northern Railway (NR) Headquarters', frontHi: 'उत्तर रेलवे (NR) मुख्यालय', back: 'New Delhi (नई दिल्ली)', tip: 'Largest zone by route kilometres.' },
  { id: 'z2', category: 'zones', frontEn: 'Central Railway (CR) Headquarters', frontHi: 'मध्य रेलवे (CR) मुख्यालय', back: 'Mumbai CSMT (मुंबई CSMT)', tip: 'First passenger train (1853 Bombay-Thane) ran on CR.' },
  { id: 'z3', category: 'zones', frontEn: 'Western Railway (WR) Headquarters', frontHi: 'पश्चिम रेलवे (WR) मुख्यालय', back: 'Mumbai Churchgate (मुंबई चर्चगेट)', tip: 'Note: CR is CSMT while WR is Churchgate!' },
  { id: 'z4', category: 'zones', frontEn: 'Eastern Railway (ER) Headquarters', frontHi: 'पूर्व रेलवे (ER) मुख्यालय', back: 'Kolkata — Fairlie Place (कोलकाता)', tip: 'Kolkata hosts 3 HQs: ER, SER & Metro Railway!' },
  { id: 'z5', category: 'zones', frontEn: 'Southern Railway (SR) Headquarters', frontHi: 'दक्षिण रेलवे (SR) मुख्यालय', back: 'Chennai (चेन्नई)', tip: 'First zone formed in independent India (14 April 1951).' },
  { id: 'z6', category: 'zones', frontEn: 'North Central Railway (NCR) HQ', frontHi: 'उत्तर मध्य रेलवे (NCR) मुख्यालय', back: 'Prayagraj (प्रयागराज)', tip: 'Key exam question: Prayagraj (Allahabad).' },
  { id: 'z7', category: 'zones', frontEn: 'North Eastern Railway (NER) HQ', frontHi: 'पूर्वोत्तर रेलवे (NER) मुख्यालय', back: 'Gorakhpur (गोरखपुर)', tip: 'Famous for long platform history.' },
  { id: 'z8', category: 'zones', frontEn: 'East Central Railway (ECR) HQ', frontHi: 'पूर्व मध्य रेलवे (ECR) मुख्यालय', back: 'Hajipur (हाजीपुर, बिहार)', tip: 'Frequently confused with Patna — HQ is Hajipur.' },
  { id: 'z9', category: 'zones', frontEn: 'North Western Railway (NWR) HQ', frontHi: 'उत्तर पश्चिम रेलवे (NWR) मुख्यालय', back: 'Jaipur (जयपुर)', tip: 'Serves Rajasthan divisions.' },
  { id: 'z10', category: 'zones', frontEn: 'South Central Railway (SCR) HQ', frontHi: 'दक्षिण मध्य रेलवे (SCR) मुख्यालय', back: 'Secunderabad (सिकंदराबाद)', tip: 'High electrification & freight corridor zone.' },
  { id: 'z11', category: 'zones', frontEn: 'South Eastern Railway (SER) HQ', frontHi: 'दक्षिण पूर्व रेलवे (SER) मुख्यालय', back: 'Garden Reach, Kolkata (कोलकाता)', tip: 'Known as "Blue Chip" zone for heavy mineral freight.' },
  { id: 'z12', category: 'zones', frontEn: 'South East Central Railway (SECR) HQ', frontHi: 'दक्षिण पूर्व मध्य रेलवे (SECR) HQ', back: 'Bilaspur (बिलासपुर, छत्तीसगढ़)', tip: 'Highest freight loading zone in India.' },
  { id: 'z13', category: 'zones', frontEn: 'South Western Railway (SWR) HQ', frontHi: 'दक्षिण पश्चिम रेलवे (SWR) HQ', back: 'Hubballi / Hubli (हुबली, कर्नाटक)', tip: 'Siddharoodha Swamiji Hubballi Jn holds world longest platform.' },
  { id: 'z14', category: 'zones', frontEn: 'West Central Railway (WCR) HQ', frontHi: 'पश्चिम मध्य रेलवे (WCR) मुख्यालय', back: 'Jabalpur (जबलपुर, मध्य प्रदेश)', tip: 'First 100% electrified railway zone.' },
  { id: 'z15', category: 'zones', frontEn: 'East Coast Railway (ECoR) HQ', frontHi: 'पूर्व तटीय रेलवे (ECoR) HQ', back: 'Bhubaneswar (भुवनेश्वर, ओडिशा)', tip: 'Major coastal port connectivity zone.' },
  { id: 'z16', category: 'zones', frontEn: 'Northeast Frontier Railway (NFR) HQ', frontHi: 'पूर्वोत्तर सीमांत रेलवे (NFR) HQ', back: 'Maligaon, Guwahati (मालीगाँव, गुवाहाटी)', tip: 'Operates Darjeeling Himalayan Railway (UNESCO).' },
  { id: 'z17', category: 'zones', frontEn: 'South Coast Railway (SCoR) — Newest Zone', frontHi: 'दक्षिण तटीय रेलवे (SCoR) मुख्यालय', back: 'Visakhapatnam (विशाखापत्तनम)', tip: '18th Railway Zone HQ announced for Andhra Pradesh.' },

  // 2. SI Units & Measuring Instruments
  { id: 'u1', category: 'units', frontEn: 'SI Unit of Electrical Resistance & Conductance', frontHi: 'विद्युत प्रतिरोध एवं चालकता का SI मात्रक', back: 'Resistance: Ohm (Ω) | Conductance: Siemens / Mho (S)', tip: 'R = ρL/A; 1 S = 1 Ω⁻¹.' },
  { id: 'u2', category: 'units', frontEn: 'SI Unit of Power of a Lens', frontHi: 'लेंस की क्षमता का SI मात्रक', back: 'Dioptre (D) = 1 / focal length (m)', tip: 'Convex = +D, Concave = -D.' },
  { id: 'u3', category: 'units', frontEn: 'Instrument to measure Blood Pressure', frontHi: 'रक्तचाप (BP) मापने का यंत्र', back: 'Sphygmomanometer (स्फिग्मोमैनोमीटर)', tip: 'Normal BP = 120 / 80 mmHg.' },
  { id: 'u4', category: 'units', frontEn: 'Instrument to measure Relative Density of Liquids & Milk Purity', frontHi: 'द्रवों का आपेक्षिक घनत्व व दूध की शुद्धता का यंत्र', back: 'Hydrometer (Density) | Lactometer (Milk)', tip: 'Both work on Archimedes Buoyancy principle.' },
  { id: 'u5', category: 'units', frontEn: '1 Kilowatt-Hour (1 kWh / Commercial Unit)', frontHi: '1 किलोवाट-घंटा (1 यूनिट ऊर्जा) = कितने जूल?', back: '3.6 × 10⁶ Joules (36,00,000 J)', tip: '1 HP (Horsepower) = 746 Watts.' },
  { id: 'u6', category: 'units', frontEn: 'SI Unit of Magnetic Flux & Magnetic Field', frontHi: 'चुंबकीय फ्लक्स व चुंबकीय क्षेत्र का SI मात्रक', back: 'Flux: Weber (Wb) | Field (Density): Tesla (T)', tip: '1 Tesla = 10⁴ Gauss.' },
  { id: 'u7', category: 'units', frontEn: 'Anemometer & Hygrometer measure what?', frontHi: 'एनीमोमीटर और हाइग्रोमीटर क्या मापते हैं?', back: 'Anemometer: Wind Speed | Hygrometer: Humidity (नमी)', tip: 'Barometer measures Atmospheric Pressure.' },
  { id: 'u8', category: 'units', frontEn: '1 Parsec & 1 Light Year represent what quantity?', frontHi: 'पारसेक व प्रकाश वर्ष किसकी इकाई हैं?', back: 'Astronomical Distance (दूरी) — 1 Parsec ≈ 3.26 Light Years', tip: 'Not time! Distance traveled by light in 1 year ≈ 9.46 × 10¹⁵ m.' },

  // 3. Chemistry & Alloys
  { id: 'c1', category: 'chemistry', frontEn: 'Plaster of Paris (POP) vs Gypsum', frontHi: 'प्लास्टर ऑफ़ पेरिस व जिप्सम का रासायनिक सूत्र', back: 'POP: CaSO₄·½H₂O | Gypsum: CaSO₄·2H₂O', tip: 'Heating Gypsum at 373K gives POP.' },
  { id: 'c2', category: 'chemistry', frontEn: 'Baking Soda vs Washing Soda', frontHi: 'बेकिंग सोडा व धोने का सोडा', back: 'Baking: NaHCO₃ | Washing: Na₂CO₃·10H₂O', tip: 'Baking soda = Sodium Hydrogen Carbonate.' },
  { id: 'c3', category: 'chemistry', frontEn: 'Bleaching Powder Chemical Formula & Name', frontHi: 'विरंजक चूर्ण (Bleaching Powder) का सूत्र', back: 'CaOCl₂ (Calcium Oxychloride)', tip: 'Prepared by reacting dry slaked lime Ca(OH)₂ with Cl₂.' },
  { id: 'c4', category: 'chemistry', frontEn: 'Brass (पीतल) vs Bronze (काँसा) Composition', frontHi: 'पीतल (Brass) व काँसा (Bronze) किससे बनते हैं?', back: 'Brass: Copper + Zinc (Cu + Zn) | Bronze: Copper + Tin (Cu + Sn)', tip: 'Shortcut: "पीता-जी" (Cu+Zn), "काँ-टी" (Cu+Sn).' },
  { id: 'c5', category: 'chemistry', frontEn: 'Solder Alloy (टांका धातु) Metals', frontHi: 'सोल्डर (टांका) मिश्रधातु के तत्व', back: 'Lead (Pb) + Tin (Sn)', tip: 'Used for electrical welding due to low melting point.' },
  { id: 'c6', category: 'chemistry', frontEn: 'pH Values: Pure Water, Blood, Lemon Juice, Milk of Magnesia', frontHi: 'शुद्ध जल, रक्त, नींबू और मिल्क ऑफ़ मैग्नीशिया का pH', back: 'Water: 7.0 | Blood: 7.4 | Lemon: ~2.2 | Mg(OH)₂: ~10', tip: 'Tooth decay starts below pH 5.5.' },
  { id: 'c7', category: 'chemistry', frontEn: 'Laughing Gas & Dry Ice Chemical Names', frontHi: 'हँसाने वाली गैस व शुष्क बर्फ (Dry Ice)', back: 'Laughing Gas: N₂O (Nitrous Oxide) | Dry Ice: Solid CO₂', tip: 'Sublimation turns solid CO₂ directly into gas.' },
  { id: 'c8', category: 'chemistry', frontEn: 'Aqua Regia (अम्लराज) Ratio', frontHi: 'एक्वा रेजिया में HCl व HNO₃ का अनुपात', back: '3 parts Conc. HCl : 1 part Conc. HNO₃', tip: 'Dissolves Gold (Au) & Platinum (Pt).' },

  // 4. Biology & Vitamins
  { id: 'b1', category: 'biology', frontEn: 'Fat-Soluble vs Water-Soluble Vitamins', frontHi: 'वसा में घुलनशील बनाम जल में घुलनशील विटामिन', back: 'Fat: A, D, E, K ("KEDA") | Water: B-Complex & C', tip: 'Vitamin C (Ascorbic Acid) cannot be stored long in body.' },
  { id: 'b2', category: 'biology', frontEn: 'Vitamin A, B1, C, D Deficiency Diseases', frontHi: 'विटामिन A, B1, C और D की कमी से रोग', back: 'A: Night Blindness | B1: Beri-Beri | C: Scurvy | D: Rickets', tip: 'B1 = Thiamine, C = Ascorbic Acid, D = Calciferol.' },
  { id: 'b3', category: 'biology', frontEn: 'Universal Donor vs Universal Recipient Blood Group', frontHi: 'सर्वदाता व सर्वग्राही रक्त समूह', back: 'Universal Donor: O⁻ (O Negative) | Recipient: AB⁺ (AB Positive)', tip: 'Discovered by Karl Landsteiner.' },
  { id: 'b4', category: 'biology', frontEn: 'Mitochondria & Ribosome Nicknames', frontHi: 'माइटोकॉन्ड्रिया व राइबोसोम के उपनाम', back: 'Mitochondria: Powerhouse (ATP) | Ribosome: Protein Factory', tip: 'Lysosome = Suicide Bag of Cell.' },
  { id: 'b5', category: 'biology', frontEn: 'Largest Gland vs Longest Bone vs Smallest Bone', frontHi: 'सबसे बड़ी ग्रंथि, सबसे लंबी व सबसे छोटी हड्डी', back: 'Gland: Liver | Longest: Femur | Smallest: Stapes (Ear)', tip: 'Master Gland = Pituitary Gland (पीयूष ग्रंथि).' },
  { id: 'b6', category: 'biology', frontEn: 'Plant Tissues: Xylem vs Phloem Function', frontHi: 'ज़ाइलम (Xylem) व फ्लोएम (Phloem) का कार्य', back: 'Xylem: Water & Minerals (Unidirectional) | Phloem: Food (Bidirectional)', tip: '"ज" से ज़ाइलम = जल, "फ" से फ्लोएम = फूड।' },

  // 5. Constitution & Static GK
  { id: 'p1', category: 'polity', frontEn: 'Article 17 vs Article 21 vs Article 32', frontHi: 'अनुच्छेद 17, 21 व 32 का विषय', back: 'Art 17: Untouchability End | Art 21: Right to Life | Art 32: Constitutional Remedies', tip: 'Dr. Ambedkar called Art 32 the "Heart & Soul" of Constitution.' },
  { id: 'p2', category: 'polity', frontEn: 'Article 40 (Panchayat) & Article 44 (UCC) & Art 51A', frontHi: 'अनुच्छेद 40, 44 और 51A किससे संबंधित हैं?', back: 'Art 40: Gram Panchayat | Art 44: Uniform Civil Code | Art 51A: Fundamental Duties', tip: 'Fundamental Duties added by 42nd Amendment (1976, Swaran Singh Committee).' },
  { id: 'p3', category: 'polity', frontEn: '61st vs 73rd vs 86th Constitutional Amendments', frontHi: '61वाँ, 73वाँ और 86वाँ संविधान संशोधन', back: '61st: Voting Age 21→18 | 73rd: Panchayati Raj | 86th: Free Education Art 21A', tip: '42nd Amendment (1976) = Mini Constitution.' },
  { id: 'p4', category: 'polity', frontEn: 'First Indian Passenger Train & Railway Board Year', frontHi: 'भारत की पहली यात्री ट्रेन व रेलवे बोर्ड गठन वर्ष', back: 'Train: 16 April 1853 (Bombay–Thane, 34 km) | Railway Board: 1905', tip: 'First Electric Train: Deccan Queen (1925).' },
  { id: 'p5', category: 'polity', frontEn: 'Minimum Age for Lok Sabha, Rajya Sabha, President & Panchayat', frontHi: 'लोकसभा, राज्यसभा, राष्ट्रपति व पंचायत की न्यूनतम आयु', back: 'Panchayat: 21 | Lok Sabha: 25 | Rajya Sabha: 30 | President/Governor: 35', tip: 'Ordered ladder: 21 → 25 → 30 → 35!' },
];
