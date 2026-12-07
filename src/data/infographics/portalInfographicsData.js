/**
 * Structured Bilingual Infographic Specifications (Hub Wheel, Petal Mind-Map,
 * Layered Stack Tree, Alternating Numbered Spine) for Notes, Guides & Syllabus.
 */

export const FORMULA_VAULT_INFOGRAPHICS = {
  'science-physics-optics': {
    type: 'layered_stack',
    title: {
      hi: 'प्रकाशिकी (Optics): दर्पण, लेंस एवं नेत्र दोष मास्टर चार्ट',
      en: 'Light & Optics: Mirrors, Lenses & Eye Defects Architecture',
    },
    subtitle: {
      hi: 'RRB ALP & Technician में हर शिफ्ट 2–3 निश्चित प्रश्न',
      en: 'Highest-Yield Physics Architecture for RRB CBT',
    },
    topCards: [
      {
        title: { hi: 'दर्पण सूत्र (Mirror)', en: 'Mirror Formula' },
        sub: { hi: '1/f = 1/v + 1/u | m = -v/u', en: '1/f = 1/v + 1/u | m = -v/u' },
        color: 'teal',
      },
      {
        title: { hi: 'लेंस सूत्र (Lens)', en: 'Lens Formula' },
        sub: { hi: '1/f = 1/v - 1/u | P = 1/f(m)', en: '1/f = 1/v - 1/u | P = 1/f(m)' },
        color: 'sky',
      },
      {
        title: { hi: 'स्नेल नियम (Snell)', en: 'Snell Law & n' },
        sub: { hi: 'n = c/v = sin i / sin r', en: 'n = c/v | Diamond n = 2.42' },
        color: 'amber',
      },
    ],
    hubLabel: { hi: 'चिह्न व उपयोग नियम', en: 'SIGN & USE RULES' },
    columns: [
      {
        header: { hi: 'अवतल दर्पण', en: 'Concave Mirror' },
        color: 'teal',
        items: [
          { title: { hi: 'फोकस दूरी (f)', en: 'Focal Length (f)' }, sub: { hi: 'सदैव ऋणात्मक (-ve)', en: 'Always Negative (-ve)' }, badge: 'f < 0' },
          { title: { hi: 'P व F के बीच', en: 'Between P & F' }, sub: { hi: 'सीधा + बड़ा + आभासी', en: 'Virtual, Erect & Large' }, badge: 'TRAP' },
          { title: { hi: 'उपयोग (Uses)', en: 'Exam Uses' }, sub: { hi: 'शेविंग, डेंटिस्ट, हेडलाइट', en: 'Dentist, Shaving, Torch' }, badge: 'PYQ' },
        ],
      },
      {
        header: { hi: 'उत्तल दर्पण', en: 'Convex Mirror' },
        color: 'sky',
        items: [
          { title: { hi: 'फोकस दूरी (f)', en: 'Focal Length (f)' }, sub: { hi: 'सदैव धनात्मक (+ve)', en: 'Always Positive (+ve)' }, badge: 'f > 0' },
          { title: { hi: 'प्रतिबिंब प्रकृति', en: 'Image Nature' }, sub: { hi: 'सदैव छोटा + सीधा + आभासी', en: 'Always Diminished & Erect' }, badge: 'RULE' },
          { title: { hi: 'उपयोग (Uses)', en: 'Exam Uses' }, sub: { hi: 'साइड मिरर (Rear-View)', en: 'Vehicle Rear-View Mirror' }, badge: 'PYQ' },
        ],
      },
      {
        header: { hi: 'उत्तल लेंस', en: 'Convex Lens' },
        color: 'emerald',
        items: [
          { title: { hi: 'क्षमता (Power)', en: 'Lens Power' }, sub: { hi: 'अभिसारी (+D Dioptre)', en: 'Converging (+ve Dioptre)' }, badge: '+D' },
          { title: { hi: '2F पर वस्तु', en: 'Object at 2F' }, sub: { hi: '2F पर समान व उल्टा', en: 'Same Size, Real at 2F' }, badge: 'm=-1' },
          { title: { hi: 'नेत्र निवारण', en: 'Eye Correction' }, sub: { hi: 'दूर दृष्टि (Hypermetropia)', en: 'Fixes Hypermetropia' }, badge: 'EYE' },
        ],
      },
      {
        header: { hi: 'अवतल लेंस', en: 'Concave Lens' },
        color: 'amber',
        items: [
          { title: { hi: 'क्षमता (Power)', en: 'Lens Power' }, sub: { hi: 'अपसारी (-D Dioptre)', en: 'Diverging (-ve Dioptre)' }, badge: '-D' },
          { title: { hi: 'प्रतिबिंब प्रकृति', en: 'Image Nature' }, sub: { hi: 'सदैव आभासी, सीधा व छोटा', en: 'Always Virtual & Small' }, badge: 'RULE' },
          { title: { hi: 'नेत्र निवारण', en: 'Eye Correction' }, sub: { hi: 'निकट दृष्टि (Myopia)', en: 'Fixes Myopia (Short)' }, badge: 'EYE' },
        ],
      },
    ],
  },

  'science-electricity-circuits': {
    type: 'petal_mindmap',
    title: {
      hi: 'विद्युत व परिपथ (Electricity): 6 मुख्य सूत्र चक्र',
      en: 'Electricity & Circuits: 6 Core Exam Pillars',
    },
    subtitle: {
      hi: 'Group D, ALP & Technician के न्यूमेरिकल का 100% सार',
      en: 'All Numericals Covered in 1 Visual Mind-Map',
    },
    center: {
      title: { hi: 'विद्युत परिपथ', en: 'ELECTRICITY' },
      subtitle: { hi: 'V = I × R (Ohm)', en: 'V = I × R (Ohm)' },
    },
    nodes: [
      { title: { hi: 'आवेश व धारा', en: 'Charge & Current' }, sub: { hi: 'Q=ne | I=Q/t (Ampere)', en: 'Q=ne | I=Q/t (Ampere)' }, badge: 'I=Q/t', color: 'teal' },
      { title: { hi: 'ओम व प्रतिरोध', en: 'Ohm & Resistance' }, sub: { hi: 'R = ρl/A (तार 2x ⇒ R 4x)', en: 'R = ρl/A (Stretch 2x→4R)' }, badge: '4×R', color: 'sky' },
      { title: { hi: 'श्रेणीक्रम (Series)', en: 'Series Circuit' }, sub: { hi: 'I समान | Req = R1+R2', en: 'Same I | Req = R1+R2' }, badge: 'R+', color: 'amber' },
      { title: { hi: 'समानांतर (Parallel)', en: 'Parallel (Home)' }, sub: { hi: 'V समान (220V) | 1/R योग', en: 'Same 220V | Low Req' }, badge: '220V', color: 'emerald' },
      { title: { hi: 'जूल तापन (Heat)', en: 'Joule Heating' }, sub: { hi: 'H = I²Rt | फ्यूज Sn+Pb', en: 'H = I²Rt | Tungsten 3380C' }, badge: 'I²Rt', color: 'rose' },
      { title: { hi: 'शक्ति व यूनिट', en: 'Power & 1 kWh' }, sub: { hi: 'P=VI | 1 Unit = 3.6×10⁶J', en: 'P=VI | 1 kWh = 3.6 MJ' }, badge: '3.6MJ', color: 'violet' },
    ],
  },

  'maths-rocket-tricks': {
    type: 'spine_timeline',
    title: {
      hi: 'प्रतिशत व ब्याज (SI/CI) — 8 रॉकेट शॉर्टकट सीढ़ी',
      en: 'Percentage & SI/CI — 8 Rocket Shortcut Ladder',
    },
    subtitle: {
      hi: 'बिना लंबी गणना के 2–5 सेकंड में ऑप्शन क्रैक करें',
      en: 'Crack RRB Arithmetic Questions in 2–5 Seconds',
    },
    hubBadge: '2-SEC',
    items: [
      { title: { hi: 'मूल भिन्न (1/6 – 1/12)', en: 'Base Fractions' }, sub: { hi: '1/6=16.66% | 1/7=14.28% | 1/8=12.5%', en: '1/6=16.66% | 1/7=14.28% | 1/8=12.5%' }, badge: '%→p/q', color: 'teal' },
      { title: { hi: 'AB नियत गुणन नियम', en: 'AB Constant Rule' }, sub: { hi: 'मूल्य +25% (1/4) ⇒ खपत -20% (1/5)', en: 'Price +1/n ⇒ Consumption -1/(n+1)' }, badge: 'A×B', color: 'sky' },
      { title: { hi: 'क्रमागत (Successive)', en: 'Successive % Formula' }, sub: { hi: 'Net = x + y + (xy / 100)%', en: 'Net = x + y + (xy / 100)%' }, badge: 'x+y', color: 'emerald' },
      { title: { hi: 'जनसंख्या व मूल्यह्रास', en: 'Population Scaling' }, sub: { hi: 'P_after = P × (1 ± R/100)^n', en: 'Future = P × (1 ± R/100)^n' }, badge: '(1±r)ⁿ', color: 'amber' },
      { title: { hi: 'साधारण ब्याज (SI)', en: 'Simple Interest' }, sub: { hi: 'SI% = R × T% (प्रति वर्ष बराबर)', en: 'SI% = R × T% (Uniform/Yr)' }, badge: 'R×T', color: 'violet' },
      { title: { hi: '2 वर्ष CI − SI अंतर', en: '2-Yr CI − SI Diff' }, sub: { hi: 'D₂ = P × (R / 100)² (डायरेक्ट)', en: 'D₂ = P × (R / 100)² Direct' }, badge: '2 YR', color: 'rose' },
      { title: { hi: '3 वर्ष CI − SI अंतर', en: '3-Yr CI − SI Diff' }, sub: { hi: 'D₃ = P(R/100)² × (300+R)/100', en: 'D₃ = P(R/100)² × (300+R)/100' }, badge: '3 YR', color: 'orange' },
      { title: { hi: 'गुना (Times) व अर्धवार्षिक', en: 'Half-Yearly & Times' }, sub: { hi: '6-माही: Rate÷2, Time×2 | CI वर्ग/घन', en: 'Half-Yr: R/2, 2T | Money doubles' }, badge: '×2', color: 'indigo' },
    ],
  },

  'reasoning-clock-calendar': {
    type: 'layered_stack',
    title: {
      hi: 'रीजनिंग 100% सटीक नियम (Reasoning Mind-Map)',
      en: 'Reasoning CBT Mastery: 4 High-Scoring Chapters',
    },
    subtitle: {
      hi: 'घड़ी, कैलेंडर, न्याय निगमन (Syllogism) व श्रृंखला शॉर्टकट्स',
      en: 'Zero-Error Formula Stack for 25–30 Marks in RRB CBT',
    },
    hubLabel: { hi: '4 मुख्य स्कोरर नियम', en: '4 CORE PILLARS' },
    columns: [
      {
        header: { hi: 'घड़ी (Clock)', en: 'Clock Tricks' },
        color: 'teal',
        items: [
          { title: { hi: 'कोण (Angle θ)', en: 'Angle Formula' }, sub: { hi: '|30H − 5.5M| डिग्री', en: '|30H − (11/2)M| deg' }, badge: 'θ' },
          { title: { hi: '0° / 180° मिलन', en: '0° & 180° Count' }, sub: { hi: '12 घं में 11 बार, 24 घं में 22', en: '11 times/12h, 22/24h' }, badge: '11/22' },
          { title: { hi: '90° समकोण', en: '90° Right Angle' }, sub: { hi: '12 घं में 22 बार, 24 घं में 44', en: '22 times/12h, 44/24h' }, badge: '44/d' },
        ],
      },
      {
        header: { hi: 'कैलेंडर (Calendar)', en: 'Calendar' },
        color: 'sky',
        items: [
          { title: { hi: 'विषम दिन (Odd Days)', en: 'Odd Days Base' }, sub: { hi: 'साधारण=1 | लीप=2 दिन', en: 'Normal=1 | Leap=2' }, badge: '÷7' },
          { title: { hi: 'शताब्दी कोड', en: 'Century Odd Days' }, sub: { hi: '100=5 | 200=3 | 300=1 | 400=0', en: '100→5, 200→3, 300→1, 400→0' }, badge: '5310' },
          { title: { hi: 'लीप शताब्दी जाल', en: 'Leap Year Trap' }, sub: { hi: '1900 लीप नहीं (400 से भाग)', en: '1900 NOT leap (÷400)' }, badge: 'TRAP' },
        ],
      },
      {
        header: { hi: 'न्याय निगमन', en: 'Syllogism' },
        color: 'amber',
        items: [
          { title: { hi: '100–50 नियम', en: '100–50 Rule' }, sub: { hi: 'All(100,50) | Some(50,50)', en: 'All(100,50) | Some(50,50)' }, badge: '100-50' },
          { title: { hi: 'Either–Or शर्त', en: 'Either-Or Pair' }, sub: { hi: 'दोनों गलत + समान पद + +-', en: 'Both False + Same Terms' }, badge: 'OR' },
          { title: { hi: 'संभावना (Possibility)', en: 'Possibility Check' }, sub: { hi: 'No Direct Relation ⇒ सही', en: 'No Conflict ⇒ True' }, badge: 'CASE' },
        ],
      },
      {
        header: { hi: 'दर्पण व घन', en: 'Mirror & Dice' },
        color: 'violet',
        items: [
          { title: { hi: 'दर्पण समय (Mirror)', en: 'Mirror Time' }, sub: { hi: '11:60 या 23:60 से घटाएँ', en: 'Subtract from 11:60' }, badge: '11:60' },
          { title: { hi: 'जल समय (Water)', en: 'Water Image' }, sub: { hi: '18:30 या 17:90 से घटाएँ', en: 'Subtract from 18:30' }, badge: '18:30' },
          { title: { hi: 'पासा (Dice Rule)', en: 'Standard Dice' }, sub: { hi: '1-Common से Clockwise घूमें', en: '1-Common Clockwise' }, badge: 'DICE' },
        ],
      },
    ],
  },

  'gk-rrb-21-zones': {
    type: 'hub_wheel',
    title: {
      hi: 'भारतीय रेलवे ज़ोन व मुख्यालय — 8-दिशा चक्र (Static GK)',
      en: 'Indian Railway Zones & Headquarters — 8-Cluster Wheel',
    },
    subtitle: {
      hi: 'NTPC व Group D में सर्वाधिक पूछा जाने वाला Static GK चार्ट',
      en: 'High-Frequency RRB Headquarters Map for CBT',
    },
    center: {
      title: { hi: 'भारतीय रेलवे', en: 'INDIAN RAILWAYS' },
      subtitle: { hi: '18/19 ज़ोन + मेट्रो', en: 'Zones & HQs Hub' },
      badge: '100% PYQ',
    },
    nodes: [
      { title: { hi: 'उत्तर (NR / NCR)', en: 'North (NR / NCR)' }, sub: { hi: 'NR: दिल्ली | NCR: प्रयागराज', en: 'NR: Delhi | NCR: Prayagraj' }, badge: 'N', color: 'teal' },
      { title: { hi: 'पूर्वोत्तर (NER/NWR)', en: 'NE & NW (NER/NWR)' }, sub: { hi: 'NER: गोरखपुर | NWR: जयपुर', en: 'NER: Gorakhpur | NWR: Jaipur' }, badge: 'NE/W', color: 'sky' },
      { title: { hi: 'पूर्व (ER / ECR / ECoR)', en: 'East Hubs' }, sub: { hi: 'कोलकाता | हाजीपुर | भुवनेश्वर', en: 'Kolkata | Hajipur | BBS' }, badge: 'E', color: 'emerald' },
      { title: { hi: 'दक्षिण (SR / SCR)', en: 'South (SR / SCR)' }, sub: { hi: 'SR: चेन्नई | SCR: सिकंदराबाद', en: 'SR: Chennai | SCR: Secunderabad' }, badge: 'S', color: 'amber' },
      { title: { hi: 'द.प. व विशाखापत्तनम', en: 'SWR & SCoR' }, sub: { hi: 'SWR: हुबली | SCoR: विशाखापत्तनम', en: 'SWR: Hubballi | SCoR: Vizag' }, badge: 'NEW', color: 'rose' },
      { title: { hi: 'पश्चिम (WR / WCR)', en: 'West (WR / WCR)' }, sub: { hi: 'WR: मुंबई (चर्चगेट) | WCR: जबलपुर', en: 'WR: Mumbai | WCR: Jabalpur' }, badge: 'W', color: 'violet' },
      { title: { hi: 'मध्य व बिलासपुर', en: 'CR & SECR' }, sub: { hi: 'CR: मुंबई CSMT | SECR: बिलासपुर', en: 'CR: Mumbai CSMT | Bilaspur' }, badge: 'C', color: 'orange' },
      { title: { hi: 'पूर्वोत्तर सीमांत / मेट्रो', en: 'NFR & Metro' }, sub: { hi: 'NFR: मालीगांव | मेट्रो: कोलकाता', en: 'NFR: Guwahati | Metro: Kolkata' }, badge: 'NFR', color: 'indigo' },
    ],
  },

  'gk-railway-modern-history': {
    type: 'spine_timeline',
    title: {
      hi: 'भारतीय रेलवे का इतिहास व आधुनिक तकनीक (1853 → 2026)',
      en: 'Indian Railways Timeline: 1853 First Train to Kavach & Vande Bharat',
    },
    subtitle: {
      hi: 'रेलवे भर्ती परीक्षा में हर वर्ष पूछे जाने वाले प्रमुख मील के पत्थर',
      en: 'Essential Railway Static GK & Current Affairs Chronology',
    },
    hubBadge: '1853→26',
    items: [
      { title: { hi: '16 अप्रैल 1853 (प्रथम रेल)', en: '1853 First Passenger Train' }, sub: { hi: 'बोरी बंदर (मुंबई) से ठाणे (34 km)', en: 'Bori Bunder to Thane (34 km)' }, badge: '1853', color: 'teal' },
      { title: { hi: '1925 प्रथम विद्युत रेल', en: '1925 First Electric Train' }, sub: { hi: 'बॉम्बे VT से कुर्ला (1500V DC)', en: 'Bombay VT to Kurla Harbour' }, badge: '1925', color: 'sky' },
      { title: { hi: '1951–52 भारतीय रेल राष्ट्रीयकरण', en: '1951 Railway Nationalisation' }, sub: { hi: 'जोनल व्यवस्था की शुरुआत', en: 'Unified Zonal Railway Structure' }, badge: '1951', color: 'emerald' },
      { title: { hi: '1984 प्रथम मेट्रो (कोलकाता)', en: '1984 First Metro Rail' }, sub: { hi: 'एस्प्लेनेड से भवानीपुर (कोलकाता)', en: 'Kolkata Metro First Underground' }, badge: '1984', color: 'amber' },
      { title: { hi: '1986 कम्प्यूटरीकृत आरक्षण', en: '1986 Computerised Ticketing' }, sub: { hi: 'नई दिल्ली से PRS प्रणाली प्रारंभ', en: 'CONCERT / PRS Launch in Delhi' }, badge: '1986', color: 'violet' },
      { title: { hi: '2017 रेल बजट विलय', en: '2017 Budget Merger' }, sub: { hi: 'विवेक देबरॉय समिति → आम बजट संग', en: 'Merged with Union General Budget' }, badge: '2017', color: 'rose' },
      { title: { hi: '2019 वंदे भारत (Train 18)', en: '2019 Vande Bharat Express' }, sub: { hi: 'ICF चेन्नई में निर्मित 1st सेमी-हाई स्पीड', en: 'Indigenous Semi-High-Speed Train' }, badge: '2019', color: 'orange' },
      { title: { hi: 'Kavach 4.0 & 100% BG विद्युतीकरण', en: 'Kavach ATP & Green Net-Zero' }, sub: { hi: 'स्वदेशी टक्कर-रोधी प्रणाली + 2030 Net-Zero', en: 'Anti-Collision ATP & 2030 Net-Zero' }, badge: '2026', color: 'indigo' },
    ],
  },
};

export const STUDY_GUIDE_INFOGRAPHICS = {
  'rrb-alp-syllabus-medical-cbat': 'pipeline',
  'rrb-ntpc-ug-graduate-exam-guide': 'pipeline',
  'rrb-group-d-level1-rpf-guide': 'pipeline',
  'rrb-technician-je-exam-guide': 'pipeline',
  'rrb-alp-cbt1-cbt2-complete-guide': 'pipeline',
  'rrb-ntpc-2026-syllabus-strategy-guide': 'pipeline',
  'rrb-group-d-level-1-complete-guide': 'pipeline',
  'rrb-technician-je-complete-guide': 'pipeline',
  '21-rrb-zones-expected-cutoff-guide': {
    type: 'petal_mindmap',
    title: {
      hi: 'TCS RRB नॉर्मलाइज़ेशन व 21 ज़ोन कटऑफ 6 कारक',
      en: '21 RRB Zones Cutoff & TCS Normalization Blueprint',
    },
    subtitle: {
      hi: 'कठिन शिफ्ट में +4 से +10 अंक तक बढ़ोतरी व ज़ोन चयन रणनीति',
      en: '6 Official Factors Governing Final Normalized Score & Cutoffs',
    },
    center: {
      title: { hi: 'TCS स्कोर', en: 'NORMALIZED' },
      subtitle: { hi: '1/3rd नेगेटिव के बाद', en: 'After -0.33 Penalty' },
    },
    nodes: [
      { title: { hi: 'शिफ्ट कठिनाई (Mti)', en: 'Shift Mean (Mti)' }, sub: { hi: 'टॉप 0.1% व औसत अंक अंतर', en: 'Top 0.1% vs All Shift Avg' }, badge: 'Mti', color: 'teal' },
      { title: { hi: 'सटीकता (Accuracy)', en: 'Accuracy Edge' }, sub: { hi: 'कम गलत ⇒ शुद्ध लाभ ज़्यादा', en: 'Fewer -0.33 = Higher Rank' }, badge: '90%+', color: 'emerald' },
      { title: { hi: 'कच्चे अंक (Raw)', en: 'Raw Marks Base' }, sub: { hi: 'Correct − (Wrong ÷ 3)', en: 'Correct − (Wrong ÷ 3)' }, badge: 'RAW', color: 'sky' },
      { title: { hi: 'ज़ोन कटऑफ (21 RRB)', en: '21 RRB Cutoffs' }, sub: { hi: 'पटना/इलाहाबाद vs चेन्नई अंतर', en: 'Zone Vacancy-to-Form Ratio' }, badge: 'ZONE', color: 'amber' },
      { title: { hi: 'CBAT / PET गुणांक', en: 'Merit Weightage' }, sub: { hi: 'ALP में 70% Part A + 30% CBAT', en: '70% CBT-2 + 30% CBAT (ALP)' }, badge: '70:30', color: 'violet' },
      { title: { hi: 'क्वालिफाइंग न्यूनतम', en: 'Minimum Qualifying' }, sub: { hi: 'UR 40%, OBC/SC 30%, ST 25%', en: 'UR 40% | OBC/SC 30% | ST 25%' }, badge: 'MIN', color: 'rose' },
    ],
  },
  'tcs-rrb-normalization-formula-guide': {
    type: 'petal_mindmap',
    title: {
      hi: 'TCS RRB नॉर्मलाइज़ेशन व सेफ स्कोर 6 कारक',
      en: 'How TCS Normalization & Percentile Works in RRB CBTs',
    },
    subtitle: {
      hi: 'कठिन शिफ्ट में +4 से +10 अंक तक बढ़ोतरी का वैज्ञानिक आधार',
      en: '6 Official Factors Governing Final Normalized Score',
    },
    center: {
      title: { hi: 'TCS स्कोर', en: 'NORMALIZED' },
      subtitle: { hi: '1/3rd नेगेटिव के बाद', en: 'After -0.33 Penalty' },
    },
    nodes: [
      { title: { hi: 'शिफ्ट कठिनाई (Mti)', en: 'Shift Mean (Mti)' }, sub: { hi: 'टॉप 0.1% व औसत अंक अंतर', en: 'Top 0.1% vs All Shift Avg' }, badge: 'Mti', color: 'teal' },
      { title: { hi: 'सटीकता (Accuracy)', en: 'Accuracy Edge' }, sub: { hi: 'कम गलत ⇒ शुद्ध लाभ ज़्यादा', en: 'Fewer -0.33 = Higher Rank' }, badge: '90%+', color: 'emerald' },
      { title: { hi: 'कच्चे अंक (Raw)', en: 'Raw Marks Base' }, sub: { hi: 'Correct − (Wrong ÷ 3)', en: 'Correct − (Wrong ÷ 3)' }, badge: 'RAW', color: 'sky' },
      { title: { hi: 'ज़ोन कटऑफ (21 RRB)', en: '21 RRB Cutoffs' }, sub: { hi: 'पटना/इलाहाबाद vs चेन्नई अंतर', en: 'Zone Vacancy-to-Form Ratio' }, badge: 'ZONE', color: 'amber' },
      { title: { hi: 'CBAT / PET गुणांक', en: 'Merit Weightage' }, sub: { hi: 'ALP में 70% Part A + 30% CBAT', en: '70% CBT-2 + 30% CBAT (ALP)' }, badge: '70:30', color: 'violet' },
      { title: { hi: 'क्वालिफाइंग न्यूनतम', en: 'Minimum Qualifying' }, sub: { hi: 'UR 40%, OBC/SC 30%, ST 25%', en: 'UR 40% | OBC/SC 30% | ST 25%' }, badge: 'MIN', color: 'rose' },
    ],
  },
  'static-gk-railway-100-facts': FORMULA_VAULT_INFOGRAPHICS['gk-rrb-21-zones'],
  'biology-human-body-vitamins-railway-guide': {
    type: 'hub_wheel',
    title: {
      hi: 'मानव शरीर, विटामिन व रोग — 8 उच्च-भार स्तंभ',
      en: 'Human Biology & Vitamins — 8 High-Yield RRB Pillars',
    },
    subtitle: {
      hi: 'NTPC, ALP और Group D के 65% जीवविज्ञान प्रश्न इन्हीं से',
      en: 'Covers 65%+ of Railway Biology CBT Questions',
    },
    center: {
      title: { hi: 'मानव जीवविज्ञान', en: 'HUMAN BIO' },
      subtitle: { hi: 'विटामिन • अंग • रोग', en: 'Vitamins & Systems' },
      badge: '65% BIO',
    },
    nodes: [
      { title: { hi: 'रक्त (Blood & pH 7.4)', en: 'Blood & pH 7.4' }, sub: { hi: 'RBC (प्लीहा कब्र) | WBC | O- / AB+', en: 'RBC 120d | O- Donor | AB+ Rec' }, badge: 'RBC', color: 'rose' },
      { title: { hi: 'हृदय (4 कक्ष)', en: '4-Chamber Heart' }, sub: { hi: 'दोहरा परिसंचरण | SA Node पेसमेकर', en: 'Double Circ | BP 120/80' }, badge: 'HRT', color: 'amber' },
      { title: { hi: 'पाचन व एंजाइम', en: 'Digestion & Enzymes' }, sub: { hi: 'टायलिन (लार) | पेप्सिन | पित्त (Liver)', en: 'Ptyalin | HCl | Bile (Emulsify)' }, badge: 'DIG', color: 'emerald' },
      { title: { hi: 'मस्तिष्क व नेफ्रॉन', en: 'Brain & Nephron' }, sub: { hi: 'अनुमस्तिष्क संतुलन | नेफ्रॉन किडनी', en: 'Cerebellum Balance | 180L Filt' }, badge: 'CNS', color: 'sky' },
      { title: { hi: 'वसा विटामिन (ADEK)', en: 'Fat Vit (A,D,E,K)' }, sub: { hi: 'A रतौंधी | D रिकेट्स | K थक्का', en: 'A Nightblind | D Rickets | K Clot' }, badge: 'ADEK', color: 'teal' },
      { title: { hi: 'जल विटामिन (B & C)', en: 'Water Vit (B, C)' }, sub: { hi: 'B1 बेरी-बेरी | B12 कोबाल्ट | C स्कर्वी', en: 'B1 Beri | B12 Co | C Scurvy' }, badge: 'B/C', color: 'violet' },
      { title: { hi: 'प्रमुख ग्रंथियाँ', en: 'Endocrine Glands' }, sub: { hi: 'पीयूष (मास्टर) | इंसुलिन (अग्नाशय)', en: 'Pituitary Master | Pancreas' }, badge: 'GLD', color: 'orange' },
      { title: { hi: 'रोग व टीके', en: 'Diseases & Vaccines' }, sub: { hi: 'TB (BCG) | मलेरिया (प्लाज्मोडियम)', en: 'BCG (TB) | Malaria Protozoa' }, badge: 'DIS', color: 'indigo' },
    ],
  },
  'reasoning-tricks-syllogism-coding-series-guide': FORMULA_VAULT_INFOGRAPHICS['reasoning-clock-calendar'],
  'physics-chemistry-railway-formulas': FORMULA_VAULT_INFOGRAPHICS['science-physics-optics'],
  'maths-reasoning-railway-formulas': FORMULA_VAULT_INFOGRAPHICS['maths-rocket-tricks'],
  'maths-mastery-ch1-ch4-shortcuts': FORMULA_VAULT_INFOGRAPHICS['maths-rocket-tricks'],
  'ncert-class-9-10-science-blueprint': {
    type: 'layered_stack',
    title: {
      hi: 'NCERT कक्षा 9 व 10 विज्ञान — संपूर्ण RRB ब्लूप्रिंट (22 अध्याय)',
      en: 'NCERT Class 9 & 10 Science — Complete 22-Chapter RRB Blueprint',
    },
    subtitle: {
      hi: 'ALP, Group D व NTPC सामान्य विज्ञान के 90%+ प्रश्न यहीं से पूछे जाते हैं',
      en: 'Source of 90%+ General Science Questions in TCS Railway CBTs',
    },
    topCards: [
      { title: { hi: 'भौतिक विज्ञान', en: 'Physics (10 Ch)' }, sub: { hi: 'प्रकाशिकी • विद्युत • गति • ध्वनि', en: 'Optics • Circuits • Motion' }, color: 'sky' },
      { title: { hi: 'रसायन विज्ञान', en: 'Chemistry (6 Ch)' }, sub: { hi: 'अम्ल-क्षार • धातु • कार्बन यौगिक', en: 'Acids-Bases • Metals • Carbon' }, color: 'amber' },
      { title: { hi: 'जीवविज्ञान', en: 'Biology (6 Ch)' }, sub: { hi: 'कोशिका • ऊतक • जैव प्रक्रम • आनुवंशिकी', en: 'Cell • Tissue • Life Proc • DNA' }, color: 'emerald' },
    ],
    hubLabel: { hi: 'हाई-यील्ड अध्याय वेटेज', en: 'HIGH-YIELD NCERT MATRIX' },
    columns: [
      {
        header: { hi: 'Class 9 आधार', en: 'Class 9 Core' },
        color: 'teal',
        items: [
          { title: { hi: 'कोशिका व ऊतक', en: 'Cell & Tissues' }, sub: { hi: 'ATP माइटोकॉन्ड्रिया • जाइलम/फ्लोएम', en: 'Organelles + Plant/Animal Tissue' }, badge: 'BIO' },
          { title: { hi: 'बल, कार्य व ध्वनि', en: 'Force, Work, Sound' }, sub: { hi: 'v=fλ • गूंज 17.2m • KE=½mv²', en: 'Laws of Motion + Acoustics' }, badge: 'PHY' },
        ],
      },
      {
        header: { hi: 'Class 10 अनुप्रयोग', en: 'Class 10 Applied' },
        color: 'sky',
        items: [
          { title: { hi: 'विद्युत व दर्पण', en: 'Circuits & Optics' }, sub: { hi: 'V=IR • 1/f=1/v±1/u • Fleming Rules', en: 'Ohm Law • Mirror/Lens • Magnetism' }, badge: 'NUM' },
          { title: { hi: 'अभिक्रिया व pH', en: 'Reactions & pH' }, sub: { hi: 'pH स्केल • CaOCl2 • CnH2n+2', en: 'pH + Bleaching + Hydrocarbons' }, badge: 'CHM' },
        ],
      },
      {
        header: { hi: 'जीव प्रक्रम व रोग', en: 'Systems & Genetics' },
        color: 'violet',
        items: [
          { title: { hi: 'रक्त, हृदय व नेफ्रॉन', en: 'Heart, Blood, Kidney' }, sub: { hi: 'दोहरा परिसंचरण • एंजाइम चार्ट', en: 'Enzymes • Double Circulation' }, badge: 'IMP' },
          { title: { hi: 'मेंडल व तंत्रिका', en: 'Mendel & Neuron' }, sub: { hi: '9:3:3:1 • प्रतिवर्ती चाप • हार्मोन', en: 'Genetics 9:3:3:1 + Reflex Arc' }, badge: '9:3:3:1' },
        ],
      },
    ],
  },
  'complete-railway-maths-formula-mastery': FORMULA_VAULT_INFOGRAPHICS['maths-rocket-tricks'],
  'ncert-physics-chemistry-formula-vault': FORMULA_VAULT_INFOGRAPHICS['science-physics-optics'],
};

export const RRB_PIPELINE_INFOGRAPHIC = {
  type: 'layered_stack',
  title: {
    hi: 'RRB भर्ती चयन प्रक्रिया (Selection Pipeline Blueprint)',
    en: 'RRB Complete Recruitment Pipeline (CBT-1 to Joining)',
  },
  subtitle: {
    hi: 'प्रत्येक चरण के नियम, नकारात्मक अंकन और क्वालिफाइंग शर्तें',
    en: 'End-to-End Official Stage Map Across Railway Exams',
  },
  topCards: [
    { title: { hi: 'चरण 1: CBT-1', en: 'Stage 1: CBT-1' }, sub: { hi: 'स्क्रीनिंग • -1/3rd नेगेटिव', en: 'Screening • -0.33 Negative' }, color: 'teal' },
    { title: { hi: 'चरण 2: CBT-2 / Skill', en: 'Stage 2: CBT-2' }, sub: { hi: 'मुख्य मेरिट + ट्रेड पार्ट B (35%)', en: 'Merit Decider + 35% Trade' }, color: 'sky' },
    { title: { hi: 'चरण 3: CBAT / PET', en: 'Stage 3: CBAT/PET' }, sub: { hi: 'ALP T-42 साइको / Group D दौड़', en: 'T-Score >= 42 / Physical Test' }, color: 'amber' },
    { title: { hi: 'चरण 4: DV + मेडिकल', en: 'Stage 4: DV & Med' }, sub: { hi: 'OBC/EWS क्रुशियल डेट + A1 विज़न', en: 'Cert Verification + A1/B1 Eye' }, color: 'emerald' },
  ],
  hubLabel: { hi: 'अंतिम मेरिट नियम', en: 'FINAL SELECTION RULES' },
  columns: [
    {
      header: { hi: 'ALP & Technician', en: 'ALP & Tech' },
      color: 'teal',
      items: [
        { title: { hi: 'ALP मेरिट', en: 'ALP Final Merit' }, sub: { hi: '70% CBT-2 Part A + 30% CBAT', en: '70% Part A + 30% CBAT' }, badge: 'A-1' },
        { title: { hi: 'ट्रेड पार्ट B', en: 'Trade Part B' }, sub: { hi: '35% क्वालिफाइंग (अनिवार्य)', en: '35% Qualifying Mandatory' }, badge: '75 Q' },
      ],
    },
    {
      header: { hi: 'NTPC Grad & UG', en: 'NTPC Grad/UG' },
      color: 'sky',
      items: [
        { title: { hi: 'CBT-2 मेरिट', en: '120-Q CBT-2' }, sub: { hi: '90 मिनट • GA 50, M 35, R 35', en: 'GA 50 + Maths 35 + Reas 35' }, badge: '120 Q' },
        { title: { hi: 'CBAT / Typing', en: 'SM CBAT / Typing' }, sub: { hi: 'SM: 30% CBAT | Clerk: 30 WPM', en: 'SM Psycho / 30 WPM Typing' }, badge: 'A-2' },
      ],
    },
    {
      header: { hi: 'Group D Level-1', en: 'Group D L-1' },
      color: 'amber',
      items: [
        { title: { hi: 'सिंगल CBT', en: 'Single 100-Q CBT' }, sub: { hi: 'Sci 25, Math 25, Reas 30, GA 20', en: '100 Qs in 90 Mins (-1/3)' }, badge: '100 Q' },
        { title: { hi: 'PET फिजिकल', en: 'PET Standard' }, sub: { hi: '35kg 100m + 1000m दौड़ (M)', en: '35kg 100m + 1000m Run' }, badge: 'PET' },
      ],
    },
    {
      header: { hi: 'DV व मेडिकल सुरक्षा', en: 'DV & Medical' },
      color: 'emerald',
      items: [
        { title: { hi: 'A-1 नेत्र मानक', en: 'A-1 Eye Vision' }, sub: { hi: '6/6 बिना चश्मे + कलर विज़न', en: '6/6 Naked Eye + Ishihara' }, badge: '6/6' },
        { title: { hi: 'OBC/EWS प्रमाणपत्र', en: 'Caste Validity' }, sub: { hi: 'सेंट्रल फॉर्मेट + फाइनेंशियल ईयर', en: 'Central Format + FY Date' }, badge: 'DV' },
      ],
    },
  ],
};

export function buildSyllabusPipelineInfographic(exam) {
  if (!exam) return RRB_PIPELINE_INFOGRAPHIC;
  const stages = (exam.stages || []).slice(0, 4);
  if (!stages.length) return RRB_PIPELINE_INFOGRAPHIC;

  const colors = ['teal', 'sky', 'amber', 'emerald'];
  const items = stages.map((st, idx) => ({
    title: st.stageName || `Stage ${idx + 1}`,
    sub: `${st.totalQuestions || '-'} Qs • ${st.duration || st.passPercentage || 'Qualifying'}`,
    badge: st.totalMarks ? `${st.totalMarks}M` : `S${idx + 1}`,
    color: colors[idx % colors.length],
  }));

  if (exam.medicalStandard) {
    items.push({
      title: `Medical Standard: ${exam.medicalStandard}`,
      sub: exam.meritFormula ? exam.meritFormula.slice(0, 42) : 'Official DV & Medical Verification',
      badge: 'MED',
      color: 'violet',
    });
  }

  return {
    type: 'spine_timeline',
    title: {
      hi: `${exam.shortName || exam.name} — आधिकारिक चयन रोडमैप`,
      en: `${exam.shortName || exam.name} — Selection Pipeline Flowchart`,
    },
    subtitle: {
      hi: `${exam.notificationNo || 'RRB CEN'} • कुल पद: ${exam.totalVacancies || 'Verified'}`,
      en: `${exam.notificationNo || 'RRB CEN'} • Total Vacancies: ${exam.totalVacancies || 'Verified'}`,
    },
    hubBadge: (exam.shortName || 'RRB').slice(0, 7).toUpperCase(),
    items,
  };
}
