/**
 * RailwayPrep PRO — Chapter 6: Odd One Out / Classification (वर्गीकरण / विषम छाँटिए)
 * Strictly aligned to CHAPTER_SCHEMA.md and extracted master notes (Chapter 4: Odd One Out / Classification).
 * Bilingual { en, hi } • Zero third-party branding • Verified options & correctIndex.
 */

export const CH6_ODD_ONE_OUT_DATA = {
  id: 'reasoning-ch6-odd-one-out',
  chapterNumber: 6,
  trackId: 'track_logic_number',
  labKey: 'blood_age_compare',
  pyqHits: 1280,
  hero: {
    imageUrl: '/reasoning-notes/track-logic-number.webp',
    caption: {
      en: 'Ch 6 Classification Mastery: Digit-Count Decision Rules (2, 3, 4, >4 Digits & Pairs) + Letter/GK Outliers.',
      hi: 'अध्याय 6 वर्गीकरण: अंक-संख्या के अनुसार सटीक नियम (2, 3, 4, >4 अंक व युग्म) एवं अक्षर/GK विषम पहचान।',
    },
  },
  title: {
    en: 'Odd One Out / Classification (Word, Letter & Number Outliers)',
    hi: 'वर्गीकरण / विषम छाँटिए (Odd One Out: शब्द, अक्षर व संख्या)',
  },
  subtitle: {
    en: '3-Same vs 1-Different Rule • Digit-Length Decision Ladder • Prime/Cube/Divisibility & Pair Shortcuts',
    hi: '3 समान बनाम 1 विषम नियम • अंक-संख्या आधारित लॉजिक तालिका • अभाज्य, घन, विभाज्यता व संख्या युग्म ट्रिक्स',
  },
  weightageBars: [
    {
      label: { en: 'Digit Relations, Divisibility & >4-Digit Sum', hi: 'अंक संबंध, विभाज्यता व >4-अंक योग नियम' },
      pct: 30,
      targetSectionId: 'mod-3-digit-divisibility',
      targetPyqTypeId: 'type-3-digit-divisibility',
    },
    {
      label: { en: 'Prime, Cube, Square & k²−(k−1) Rules', hi: 'अभाज्य, घन, वर्ग व k²−(k−1) नियम' },
      pct: 25,
      targetSectionId: 'mod-2-prime-square-cube',
      targetPyqTypeId: 'type-2-prime-square-cube',
    },
    {
      label: { en: 'Number Pair Classification (Diff, HCF, Mirror)', hi: 'संख्या युग्म (अंतर, अनुपात/HCF व दर्पण पलट)' },
      pct: 25,
      targetSectionId: 'mod-4-number-pairs',
      targetPyqTypeId: 'type-4-number-pairs',
    },
    {
      label: { en: 'Letter Gaps, Opposite-27 & Word / GK Groups', hi: 'अक्षर अंतर, विपरीत-27 व शब्द / GK समूह' },
      pct: 20,
      targetSectionId: 'mod-1-letter-gk-classification',
      targetPyqTypeId: 'type-1-letter-word-classification',
    },
  ],
  quickRevision60Sec: [
    {
      title: { en: 'Core Principle: Group 3, Spot 1', hi: 'मूल सिद्धांत: 3 में समान गुण खोजें' },
      targetSectionId: 'mod-1-letter-gk-classification',
      points: {
        en: '• Find the **single rule shared by 3 options** — the 4th option breaking that group is the odd one out.\n• **Letters:** Check Place-Value Gaps (`+k`) & Opposite Pairs (`Sum = 27`) BEFORE counting vowels!\n• **Words:** Group by exact GK class (e.g., 3 State Capitals vs 1 non-capital).',
        hi: '• हमेशा **3 विकल्पों में समान गुण** खोजें — जो 4था विकल्प उस समूह से बाहर हो वही उत्तर है।\n• **अक्षर:** स्वर गिनने से पहले अक्षर अंतर (`+k`) व विपरीत जोड़े (`योग = 27`) जाँचें!\n• **शब्द:** सटीक GK श्रेणी से अलग करें (जैसे 3 राज्य-राजधानियाँ बनाम 1 गैर-राजधानी)।',
      },
    },
    {
      title: { en: '2-Digit & 3-Digit Number Rules', hi: '2-अंकीय व 3-अंकीय संख्या नियम' },
      targetSectionId: 'mod-2-prime-square-cube',
      points: {
        en: '• **2 Digits:** Prime (`13,17,29` vs `87=3×29`) → Odd/Even → Square (`4,16,36`) → Reversal.\n• **3 Digits:** Square/Cube → Divisibility (`399, 448, 497 ÷ 7` vs `449`) → Digit relation (`853 → 5+3=8`, `428 → 4×2=8`).',
        hi: '• **2 अंक:** अभाज्य (`13,17,29` vs `87=3×29`) → सम/विषम → वर्ग → अंक पलटना।\n• **3 अंक:** वर्ग/घन → विभाज्यता (`399,448,497 ÷ 7` vs `449`) → अंक संबंध (`853 → 5+3=8`, `428 → 4×2=8`)।',
      },
    },
    {
      title: { en: '4-Digit & >4-Digit Rules', hi: '4-अंकीय व >4-अंकीय संख्या नियम' },
      targetSectionId: 'mod-3-digit-divisibility',
      points: {
        en: '• **4 Digits:** Cubes (`1331 = 11³`) → Factors → Alternate Digit Sum (`1st+3rd = 2nd+4th`, e.g. `7689`) or Concatenated Squares (`1625 = 4²|5²`) or Total Sum (`4025 → 11`).\n• **>4 Digits:** Always start with **Total Sum of Digits** (`256671 → 27` vs `265391 → 26`)!',
        hi: '• **4 अंक:** घन (`1331 = 11³`) → गुणनखंड → एकांतर योग (`1st+3rd = 2nd+4th`, जैसे `7689`) या युग्म-वर्ग (`1625 = 4²|5²`) या अंक योग (`4025 → 11`)।\n• **>4 अंक:** हमेशा सीधे **सभी अंकों का कुल योग** जाँचें (`256671 → 27` vs `265391 → 26`)!',
      },
    },
    {
      title: { en: 'Number Pair 4-Step Checklist', hi: 'संख्या युग्म 4-चरणीय जाँच क्रम' },
      targetSectionId: 'mod-4-number-pairs',
      points: {
        en: '• 1. **Difference** (`136 − 85 = 51`).\n• 2. **Common Factor / Ratio** (`14:16 = 56:64 = 77:88 = 7:8`).\n• 3. **Square / Cube Link** → 4. **Digit Reversal (`24 − 42`) / Digit Sum Equality**.',
        hi: '• 1. **दोनों का अंतर** (`136 − 85 = 51`)।\n• 2. **उभयनिष्ठ गुणनखंड / अनुपात** (`14:16 = 56:64 = 77:88 = 7:8`)।\n• 3. **वर्ग / घन संबंध** → 4. **अंक पलटना (`24 − 42`) / समान अंक योग**।',
      },
    },
  ],
  flowchart: {
    title: {
      en: 'Odd One Out Exam-Hall Decision Flowchart (Tap to Jump)',
      hi: 'वर्गीकरण एग्ज़ाम-हॉल डिसीजन फ़्लोचार्ट (क्लिक करके खोलें)',
    },
    subtitle: {
      en: 'Check input type (Letters / Words / Numbers / Pairs) → apply digit-count priority → isolate outlier',
      hi: 'प्रश्न का स्वरूप पहचानें (अक्षर / शब्द / संख्या / युग्म) → अंक-आधारित प्राथमिकता क्रम लगाएँ → विषम चुनें',
    },
    rootLabel: {
      en: 'STEP 1: Inspect the 4 Options (Letters / GK Words / Single Numbers / Number Pairs)',
      hi: 'STEP 1: चारों विकल्पों का प्रकार पहचानें (अक्षर / शब्द / एकल संख्या / संख्या युग्म)',
    },
    nodes: [
      {
        id: 'f1',
        step: 'TYPE 1',
        trigger: {
          en: 'Letters (CEG, DEG...) or GK Words (Lucknow, Patna, Jaipur, Aligarh)',
          hi: 'अक्षर (CEG, DEG...) या सामान्य ज्ञान शब्द (लखनऊ, पटना, जयपुर, अलीगढ़)',
        },
        action: {
          en: 'Letters → rank gaps (+k), opposite pairs (Sum=27), vowel count; Words → exact GK category match',
          hi: 'अक्षर → अक्षर अंतर (+k), विपरीत (योग=27), स्वर गिनती; शब्द → सटीक GK श्रेणी जाँचें',
        },
        formulaChip: { en: 'Gaps (+k) | Opp=27 | GK', hi: 'अंतर (+k) | विपरीत=27 | GK' },
        targetSectionId: 'mod-1-letter-gk-classification',
        targetPyqTypeId: 'type-1-letter-word-classification',
        tone: 'saffron',
      },
      {
        id: 'f2',
        step: 'TYPE 2',
        trigger: {
          en: 'Small/Medium Numbers near Primes, Cubes, or Squares (13, 17, 29, 87)',
          hi: 'अभाज्य, घन या वर्ग के निकट की संख्याएँ (13, 17, 29, 87)',
        },
        action: {
          en: 'Test Prime first (check ÷3/÷7), then Perfect Cube (1331=11³), then Square / k²−(k−1)',
          hi: 'पहले अभाज्य जाँचें (÷3/÷7 टेस्ट), फिर पूर्ण घन (1331=11³), फिर वर्ग / k²−(k−1)',
        },
        formulaChip: { en: 'Prime > Cube > Square', hi: 'अभाज्य > घन > वर्ग' },
        targetSectionId: 'mod-2-prime-square-cube',
        targetPyqTypeId: 'type-2-prime-square-cube',
        tone: 'emerald',
      },
      {
        id: 'f3',
        step: 'TYPE 3',
        trigger: {
          en: '3-Digit, 4-Digit, or >4-Digit Numbers (853, 6378, 256671)',
          hi: '3-अंकीय, 4-अंकीय या >4-अंकीय संख्याएँ (853, 6378, 256671)',
        },
        action: {
          en: '3-digit → Divisibility (÷7) or 1st=2nd+3rd; 4-digit → 1st+3rd=2nd+4th; >4-digit → Total Digit Sum',
          hi: '3-अंक → भाजकता (÷7) या 1st=2nd+3rd; 4-अंक → 1st+3rd=2nd+4th; >4-अंक → कुल अंक योग',
        },
        formulaChip: { en: 'Divisibility | Σd | Alt Sum', hi: 'भाजकता | अंक योग | एकांतर योग' },
        targetSectionId: 'mod-3-digit-divisibility',
        targetPyqTypeId: 'type-3-digit-divisibility',
        tone: 'sky',
      },
      {
        id: 'f4',
        step: 'TYPE 4',
        trigger: {
          en: 'Number Pairs (85, 136 | 14−16 | 24−42)',
          hi: 'संख्या युग्म (85, 136 | 14−16 | 24−42)',
        },
        action: {
          en: 'Check in order: (i) Pair Difference → (ii) Common Factor / Ratio → (iii) Powers → (iv) Mirror Reversal',
          hi: 'क्रम से जाँचें: (i) युग्म अंतर → (ii) उभयनिष्ठ अनुपात → (iii) वर्ग/घन → (iv) अंक पलटना',
        },
        formulaChip: { en: 'Diff → HCF Ratio → Mirror', hi: 'अंतर → HCF अनुपात → दर्पण' },
        targetSectionId: 'mod-4-number-pairs',
        targetPyqTypeId: 'type-4-number-pairs',
        tone: 'violet',
      },
    ],
  },
  decisionMatrix: {
    title: {
      en: 'Digit-Length Quick Decision Matrix',
      hi: 'अंकों की लंबाई के अनुसार त्वरित निर्णय मैट्रिक्स',
    },
    rows: [
      {
        trigger: {
          en: 'Two-Digit Numbers (`13, 17, 29, 87`)',
          hi: 'दो अंकों की संख्याएँ (`13, 17, 29, 87`)',
        },
        firstCheck: {
          en: 'Prime check (test ÷3, ÷7) → Odd/Even → Square (`4, 16, 36`) → Reversal',
          hi: 'अभाज्य जाँच (÷3, ÷7 टेस्ट) → सम/विषम → वर्ग (`4, 16, 36`) → अंक पलटना',
        },
        avoid: {
          en: 'Avoid guessing `87` is prime without checking `8 + 7 = 15` (`87 = 3 × 29`)',
          hi: '`8 + 7 = 15` (3 से विभाज्य) जाँचे बिना `87` को अभाज्य न मान लें',
        },
      },
      {
        trigger: {
          en: 'Three-Digit Numbers (`853, 734, 751` or `399, 448, 449, 497`)',
          hi: 'तीन अंकों की संख्याएँ (`853, 734, 751` या `399, 448, 449, 497`)',
        },
        firstCheck: {
          en: 'Square/Cube → Divisibility (`÷7`, `÷11`) → Internal digit rule (`5+3=8`, `4×2=8`)',
          hi: 'वर्ग/घन → विभाज्यता (`÷7`, `÷11`) → आंतरिक अंक संबंध (`5+3=8`, `4×2=8`)',
        },
        avoid: {
          en: 'Avoid jumping to digit sum before testing `÷7` or `1st = 2nd + 3rd`',
          hi: '`÷7` या `पहला = दूसरा + तीसरा` जाँचे बिना सीधे कुल अंक योग न लगाएँ',
        },
      },
      {
        trigger: {
          en: 'Four-Digit Numbers (`6378, 7689, 3245, 4367` or `1625, 3649, 6481, 5025`)',
          hi: 'चार अंकों की संख्याएँ (`6378, 7689, 3245, 4367` या `1625, 3649, 6481, 5025`)',
        },
        firstCheck: {
          en: 'Cubes (`1331`) → Factors → Alternate sum (`1st+3rd = 2nd+4th`) or Paired squares (`4²|5²`)',
          hi: 'घन (`1331`) → गुणनखंड → एकांतर योग (`1st+3rd = 2nd+4th`) या युग्म-वर्ग (`4²|5²`)',
        },
        avoid: {
          en: 'Avoid treating `1625` as random when left half (`16 = 4²`) and right half (`25 = 5²`) are squares',
          hi: '`1625` को सामान्य संख्या न समझें — बायाँ भाग (`16=4²`) व दायाँ भाग (`25=5²`) दोनों वर्ग हैं',
        },
      },
      {
        trigger: {
          en: 'Five or More Digits (`256671, 257931, 276471, 265391`)',
          hi: 'पाँच या अधिक अंक (`256671, 257931, 276471, 265391`)',
        },
        firstCheck: {
          en: 'Compute **Sum of all digits** first (`2+5+6+6+7+1 = 27` vs `26`)',
          hi: 'सीधे **सभी अंकों का कुल योग** निकालें (`2+5+6+6+7+1 = 27` बनाम `26`)',
        },
        avoid: {
          en: 'Avoid wasting time factoring huge 6-digit numbers before checking digit sum',
          hi: 'अंकों का योग जोड़े बिना 6-अंकीय संख्याओं के गुणनखंड निकालने में समय न गँवाएँ',
        },
      },
    ],
  },
  trapAlerts: [
    {
      title: {
        en: 'Trap 1: Checking Vowels or Odd/Even Before Gaps / Primes',
        hi: 'ट्रैप 1: अक्षर अंतर / अभाज्य से पहले ही स्वर या सम-विषम लगा देना',
      },
      detail: {
        en: 'In Letter Classification (`CEG, DEG, HJL, MOQ`), always inspect **place-value gaps** (`+2,+2` vs `+1,+2`) and **opposite pairs** (`Sum = 27`) BEFORE counting vowels; in Numbers, check **Prime (`87 = 3×29`) & Cube/Square** before Odd/Even.',
        hi: 'अक्षर वर्गीकरण (`CEG, DEG, HJL, MOQ`) में स्वर गिनने से पहले **अक्षर मान अंतर** (`+2,+2` बनाम `+1,+2`) और **विपरीत जोड़े** (`योग = 27`) जाँचें; संख्याओं में सम/विषम से पहले **अभाज्य (`87 = 3×29`) व घन/वर्ग** देखें।',
      },
    },
    {
      title: {
        en: 'Trap 2: Pseudo-Primes Like 87, 91, 57, 119',
        hi: 'ट्रैप 2: 87, 91, 57 जैसी दिखने वाली अभाज्य-भ्रम संख्याएँ',
      },
      detail: {
        en: '`87` looks prime next to `13, 17, 29`, yet `8 + 7 = 15` proves `87 = 3 × 29` (composite!). Always apply quick `÷3` (digit sum) and `÷7` tests on suspicious 2-digit/3-digit numbers.',
        hi: '`13, 17, 29` के साथ `87` अभाज्य जैसा दिखता है, पर `8 + 7 = 15` बताता है कि `87 = 3 × 29` भाज्य है! हमेशा `÷3` और `÷7` की त्वरित जाँच करें।',
      },
    },
    {
      title: {
        en: 'Trap 3: Ignoring Actual Alphabet Ranks in Letter Triplets',
        hi: 'ट्रैप 3: अक्षर समूहों को बिना रैंक लिखे अंदाज़े से जाँचना',
      },
      detail: {
        en: 'Do not read `DEG` carelessly as `+2, +1`! Actual ranks are `D(4), E(5), G(7)` (`+1, +2`), whereas `CEG (3,5,7)`, `HJL (8,10,12)`, and `MOQ (13,15,17)` all follow `+2, +2`.',
        hi: 'अक्षर मान लिखे बिना तुक्का न लगाएँ — `DEG` के वास्तविक मान `D(4), E(5), G(7)` (`+1, +2`) हैं, जबकि `CEG`, `HJL`, `MOQ` सभी `+2, +2` क्रम में हैं।',
      },
    },
    {
      title: {
        en: 'Trap 4: Confusing Pair Ratios With Pair Differences',
        hi: 'ट्रैप 4: युग्म अनुपात (HCF) और युग्म अंतर को आपस में मिलाना',
      },
      detail: {
        en: 'In `14−16`, `56−64`, `77−88`, `80−93`, differences (`2, 8, 11, 13`) all look unique, yet dividing each pair by its HCF exposes `7 : 8` in the first three vs `80 : 93`!',
        hi: '`14−16`, `56−64`, `77−88`, `80−93` में अंतर (`2, 8, 11, 13`) अलग दिखते हैं, पर HCF से भाग देते ही पहले तीन `7 : 8` अनुपात में निकलते हैं!',
      },
    },
  ],
  sections: [
    {
      id: 'mod-1-letter-gk-classification',
      number: '6.1',
      shortLabel: '6.1 Letter & GK',
      pyqTypeId: 'type-1-letter-word-classification',
      title: {
        en: 'Letter & Word / GK Classification',
        hi: 'अक्षर एवं शब्द / सामान्य ज्ञान (GK) वर्गीकरण',
      },
      summaryTag: {
        en: 'Place-Value Gaps • Opposite Pairs (Sum = 27) • Vowel Count • GK Categories',
        hi: 'अक्षर मान अंतर • विपरीत जोड़े (योग = 27) • स्वर संख्या • सामान्य ज्ञान समूह',
      },
      boardCards: [
        {
          id: 'c6-1-1',
          title: {
            en: '1. Letter Classification (Gaps, Opposite Pairs & Vowels)',
            hi: '1. अक्षर वर्गीकरण (अंतर, विपरीत जोड़े एवं स्वर नियम)',
          },
          formula: '1. Rank Gaps (R₂ − R₁)  →  2. Opposite Sum = 27  →  3. Vowels',
          points: [
            {
              en: 'Always write the **alphabetical rank (1–26)** under each letter first to expose constant shifts like `+2, +2`.',
              hi: 'समान शिफ्ट (`+2, +2`) तुरंत पकड़ने के लिए पहले प्रत्येक अक्षर के नीचे **स्थानीय मान (1–26)** लिखें।',
            },
            {
              en: 'For 2-letter pairs (`HS, KP, GT, KC`), check **Opposite Letter Sum = 27** (`8+19=27`, `11+16=27`, `7+20=27` vs `11+3=14`).',
              hi: '2-अक्षर जोड़ों (`HS, KP, GT, KC`) में **विपरीत अक्षर योग = 27** जाँचें (`HS`, `KP`, `GT` विपरीत जोड़े हैं, `KC` नहीं)।',
            },
            {
              en: 'Only if neither rank gaps nor opposite pairs separate the 4 options should you count **vowels (`A, E, I, O, U`)**.',
              hi: 'जब अक्षर अंतर और विपरीत जोड़े दोनों समान हों, तभी **स्वर (`A, E, I, O, U`)** की संख्या जाँचें।',
            },
          ],
          example: {
            title: { en: 'Find odd one: (A) CEG  (B) DEG  (C) HJL  (D) MOQ', hi: 'विषम चुनें: (A) CEG  (B) DEG  (C) HJL  (D) MOQ' },
            basic: {
              en: '`CEG` = `3, 5, 7` (`+2, +2`)\n`DEG` = `4, 5, 7` (`+1, +2`)\n`HJL` = `8, 10, 12` (`+2, +2`)\n`MOQ` = `13, 15, 17` (`+2, +2`) ⇒ **DEG** breaks the `+2, +2` pattern.',
              hi: '`CEG` = `3, 5, 7` (`+2, +2`)\n`DEG` = `4, 5, 7` (`+1, +2`)\n`HJL` = `8, 10, 12` (`+2, +2`)\n`MOQ` = `13, 15, 17` (`+2, +2`) ⇒ **DEG** `+2, +2` नियम तोड़ता है।',
            },
            smart: {
              en: 'Spot consecutive letters `D-E` (`+1`) in `DEG` immediately while others skip one letter (`+2`) ⇒ **DEG**.',
              hi: '`DEG` में लगातार अक्षर `D-E` (`+1`) तुरंत दिखते हैं, जबकि बाकी में एक अक्षर छूटा है ⇒ **DEG**।',
            },
          },
        },
        {
          id: 'c6-1-2',
          title: {
            en: '2. Word / GK Classification (Semantic & Capital Groups)',
            hi: '2. शब्द / सामान्य ज्ञान वर्गीकरण (GK समूह पहचान)',
          },
          formula: '3 Words ∈ Same GK Class  vs  1 Word ∉ Class',
          points: [
            {
              en: 'Word classification relies on **GK categories**: State Capitals, Countries/Continents, Organs, Scientific Instruments, Animals/Habitats, etc.',
              hi: 'शब्द वर्गीकरण **GK श्रेणियों** पर आधारित होता है: राज्य राजधानियाँ, देश/महाद्वीप, अंग, यंत्र, जीव-जंतु आदि।',
            },
            {
              en: 'Identify the **most specific shared category** of 3 words rather than superficial traits (e.g., all 4 are cities in North India, but 3 are **State Capitals**).',
              hi: 'ऊपरी समानता के बजाय 3 शब्दों की **सबसे सटीक साझा श्रेणी** पहचानें (जैसे चारों शहर हैं, पर 3 **राज्य राजधानियाँ** हैं)।',
            },
          ],
          example: {
            title: { en: 'Lucknow, Patna, Jaipur, Aligarh', hi: 'लखनऊ, पटना, जयपुर, अलीगढ़' },
            basic: {
              en: 'Lucknow (UP), Patna (Bihar), and Jaipur (Rajasthan) are **State Capitals**, whereas **Aligarh** is a city in UP, not a state capital.',
              hi: 'लखनऊ (UP), पटना (बिहार) और जयपुर (राजस्थान) **राज्य की राजधानियाँ** हैं, जबकि **अलीगढ़** राजधानी नहीं है।',
            },
            smart: {
              en: 'State Capitals group (`Lucknow, Patna, Jaipur`) isolates **Aligarh** in 1 second.',
              hi: 'राज्य-राजधानी समूह से **अलीगढ़** तुरंत अलग हो जाता है।',
            },
          },
        },
      ],
    },
    {
      id: 'mod-2-prime-square-cube',
      number: '6.2',
      shortLabel: '6.2 Prime & Power',
      pyqTypeId: 'type-2-prime-square-cube',
      title: {
        en: 'Number Classification: Prime, Cube, Square & Derived Powers',
        hi: 'संख्या वर्गीकरण: अभाज्य, घन, वर्ग एवं घात नियम',
      },
      summaryTag: {
        en: '2-Digit Prime Priority • Perfect Cubes (1331=11³) • Derived k² − (k−1) Pattern',
        hi: '2-अंक अभाज्य प्राथमिकता • पूर्ण घन (1331=11³) • व्युत्पन्न वर्ग k² − (k−1)',
      },
      boardCards: [
        {
          id: 'c6-2-1',
          title: {
            en: '1. Prime, Cube & Square Priority for Single Numbers',
            hi: '1. एकल संख्याओं के लिए अभाज्य, घन व वर्ग नियम',
          },
          formula: 'Prime Test (÷3, ÷7, √N)  →  Cubes (n³)  →  Squares (n²)  →  k² ± c',
          points: [
            {
              en: '**2-Digit Numbers:** Always check **Prime** first (`13, 17, 29` vs `87 = 3×29`), then Odd/Even, then Square (`4, 16, 36`), then Digit Reversal (`24–42`).',
              hi: '**2 अंकों की संख्या:** पहले **अभाज्य** (`13, 17, 29` बनाम `87 = 3×29`), फिर सम/विषम, फिर वर्ग (`4, 16, 36`), फिर अंक पलटना जाँचें।',
            },
            {
              en: '**Perfect Cubes:** Memorize cubes $1^3$ to $15^3$ (e.g., `1331 = 11³`) so 4-digit cubes jump out instantly (`191, 200, 808, 1331`).',
              hi: '**पूर्ण घन:** $1^3$ से $15^3$ तक घन याद रखें (जैसे `1331 = 11³`) ताकि `191, 200, 808, 1331` में विषम तुरंत दिखे।',
            },
            {
              en: '**Derived Square Rule $k^2 - (k - 1)$:** Numbers just below squares like `7, 15, 31, 57` test exact offset structure: `3²−2=7`, `6²−5=31`, `8²−7=57` vs `15 = 4²−1` (`≠ 4²−3`).',
              hi: '**व्युत्पन्न वर्ग $k^2 - (k - 1)$:** जैसे `7, 15, 31, 57` में `3²−2=7`, `6²−5=31`, `8²−7=57`, जबकि `15 = 4²−1` (`4²−3` नहीं)।',
            },
          ],
          trap: {
            en: 'In `7, 15, 31, 57`, do not stop at "both 15 and 57 are divisible by 3" — two numbers sharing a property cannot eliminate just one!',
            hi: '`7, 15, 31, 57` में `15` व `57` दोनों 3 से विभाज्य हैं — इसलिए `÷3` से 1 उत्तर नहीं निकलता; $k^2 - (k - 1)$ से ही `15` अलग होता है!',
          },
          example: {
            title: { en: 'Find odd one: (A) 13  (B) 17  (C) 29  (D) 87', hi: 'विषम चुनें: (A) 13  (B) 17  (C) 29  (D) 87' },
            basic: {
              en: '`13`, `17`, and `29` have no factors other than `1` and themselves (**Prime**).\nCheck `87`: digit sum `8 + 7 = 15` (divisible by `3` ⇒ `87 = 3 × 29`, composite) ⇒ **87**.',
              hi: '`13`, `17` और `29` **अभाज्य संख्याएँ** हैं।\n`87` के अंकों का योग `8 + 7 = 15` है जो `3` से विभाज्य है (`87 = 3 × 29`) ⇒ **87**।',
            },
            smart: {
              en: '2-digit check: test `÷3` (`8+7=15`) immediately ⇒ **87** is composite.',
              hi: '2-अंक जाँच में तुरंत `÷3` (`8+7=15`) लगाएँ ⇒ **87** भाज्य है।',
            },
          },
        },
      ],
    },
    {
      id: 'mod-3-digit-divisibility',
      number: '6.3',
      shortLabel: '6.3 Digits & Div',
      pyqTypeId: 'type-3-digit-divisibility',
      title: {
        en: '3-Digit, 4-Digit & >4-Digit Internal Rules + Divisibility',
        hi: '3-अंक, 4-अंक व >4-अंक आंतरिक नियम एवं विभाज्यता',
      },
      summaryTag: {
        en: 'Divisibility (÷7) • 853 (5+3=8) • 428 (4×2=8) • 1625 (4²|5²) • Alt Sum (1st+3rd=2nd+4th) • >4-Digit Sum',
        hi: 'विभाज्यता (÷7) • 853 (5+3=8) • 428 (4×2=8) • 1625 (4²|5²) • एकांतर योग • >4-अंक कुल योग',
      },
      boardCards: [
        {
          id: 'c6-3-1',
          title: {
            en: '1. Three-Digit Rules (Divisibility & Internal Digit Relations)',
            hi: '1. तीन अंकों के नियम (विभाज्यता व आंतरिक अंक संबंध)',
          },
          formula: '1st = 2nd + 3rd (853)  |  1st × 2nd = 3rd (428)  |  Common Divisor (÷7)',
          points: [
            {
              en: '**Common Divisibility:** Before breaking digits, check common factors like `÷7` (`399 = 7×57`, `448 = 7×64`, `497 = 7×71` vs `449` not divisible by `7`).',
              hi: '**उभयनिष्ठ विभाज्यता:** अंक तोड़ने से पहले भाजकता जाँचें — जैसे `399, 448, 497` सभी `7` से कटते हैं जबकि `449` नहीं कटता।',
            },
            {
              en: '**3-Digit Internal Addition (`853`):** Test if `1st digit = 2nd + 3rd` (`8 = 5 + 3`, `7 = 3 + 4`, `5 = 3 + 2` vs `751` where `7 ≠ 5 + 1`).',
              hi: '**3-अंक योग संबंध (`853`):** `पहला अंक = दूसरा + तीसरा` (`8 = 5 + 3`, `7 = 3 + 4`, `5 = 3 + 2` बनाम `751`)।',
            },
            {
              en: '**3-Digit Internal Multiplication (`428`):** Test if `1st digit × 2nd digit = 3rd digit` (`4 × 2 = 8`).',
              hi: '**3-अंक गुणा संबंध (`428`):** `पहला अंक × दूसरा अंक = तीसरा अंक` (`4 × 2 = 8`)।',
            },
          ],
          example: {
            title: { en: 'Find odd one: (A) 853  (B) 734  (C) 751  (D) 532', hi: 'विषम चुनें: (A) 853  (B) 734  (C) 751  (D) 532' },
            basic: {
              en: 'Check `1st digit = 2nd + 3rd`:\n• `853`: `5 + 3 = 8` (`✓`) | `734`: `3 + 4 = 7` (`✓`) | `532`: `3 + 2 = 5` (`✓`)\n• `751`: `5 + 1 = 6 ≠ 7` (`✕`) ⇒ **751**.',
              hi: 'जाँचें `पहला अंक = दूसरा + तीसरा`:\n• `853`: `5 + 3 = 8` (`✓`) | `734`: `3 + 4 = 7` (`✓`) | `532`: `3 + 2 = 5` (`✓`)\n• `751`: `5 + 1 = 6 ≠ 7` (`✕`) ⇒ **751**।',
            },
            smart: {
              en: 'Sum last two digits of 3-digit numbers (`5+3=8`, `3+4=7`, `3+2=5`, `5+1≠7`) ⇒ **751**.',
              hi: 'अंतिम दो अंक जोड़कर पहले अंक से मिलाएँ (`5+1 ≠ 7`) ⇒ **751**।',
            },
          },
        },
        {
          id: 'c6-3-2',
          title: {
            en: '2. Four-Digit & >4-Digit Rules (Symmetry, Concatenated Squares & Digit Sum)',
            hi: '2. चार-अंक व >4-अंक नियम (एकांतर योग, युग्म-वर्ग व कुल अंक योग)',
          },
          formula: '4-Digit: (1st+3rd = 2nd+4th) or (a²|b²)  |  >4-Digit: Total Digit Sum (Σd)',
          points: [
            {
              en: '**4-Digit Alternate Sum (`1st + 3rd = 2nd + 4th`):** Same as divisibility by `11` check when difference is `0` (`7689`: `7+8 = 6+9 = 15`).',
              hi: '**4-अंक एकांतर योग (`1st + 3rd = 2nd + 4th`):** जैसे `7689` में `7+8 = 6+9 = 15` (`11` से विभाज्यता जैसी जाँच)।',
            },
            {
              en: '**4-Digit Concatenated Squares & Symmetry:** Watch `first = last` digit, total sum equality (e.g., `4025 → sum 11`), and paired consecutive squares (`1625 = 4²|5²`, `3649 = 6²|7²`, `6481 = 8²|9²` vs `5025`).',
              hi: '**4-अंक युग्म-वर्ग व समरूपता:** `पहला = अंतिम` अंक, कुल योग (`4025 → 11`), या क्रमागत वर्ग जोड़ी (`1625 = 4²|5²`, `3649 = 6²|7²`, `6481 = 8²|9²` बनाम `5025`)।',
            },
            {
              en: '**More Than 4 Digits (`>4 Digits`):** Always test **Sum of All Digits (`Σd`)** first (`256671 → 27` vs `265391 → 26`).',
              hi: '**4 से अधिक अंक (`>4 Digits`):** हमेशा पहले **सभी अंकों का कुल योग (`Σd`)** जाँचें (`256671 → 27` बनाम `265391 → 26`)।',
            },
          ],
          example: {
            title: { en: '6378, 7689, 3245, 4367  (4-Digit Symmetry)', hi: '6378, 7689, 3245, 4367  (4-अंक समरूपता)' },
            basic: {
              en: 'Compare `(1st + 3rd)` vs `(2nd + 4th)`:\n• `7689`: `7+8 = 15` & `6+9 = 15` (`✓`)\n• `3245`: `3+4 = 7` & `2+5 = 7` (`✓`)\n• `4367`: `4+6 = 10` & `3+7 = 10` (`✓`)\n• `6378`: `6+7 = 13` vs `3+8 = 11` (`✕`) ⇒ **6378**.',
              hi: '`(1st + 3rd)` व `(2nd + 4th)` की तुलना करें:\n• `7689`: `7+8 = 15` व `6+9 = 15` (`✓`)\n• `3245`: `3+4 = 7` व `2+5 = 7` (`✓`)\n• `4367`: `4+6 = 10` व `3+7 = 10` (`✓`)\n• `6378`: `6+7 = 13` बनाम `3+8 = 11` (`✕`) ⇒ **6378**।',
            },
            smart: {
              en: 'Check `1st+3rd = 2nd+4th` (or `÷11` test) on 4-digit non-cubes ⇒ **6378**.',
              hi: 'बिना घन वाली 4-अंकीय संख्या में `1st+3rd = 2nd+4th` जाँचें ⇒ **6378**।',
            },
          },
        },
      ],
    },
    {
      id: 'mod-4-number-pairs',
      number: '6.4',
      shortLabel: '6.4 Number Pairs',
      pyqTypeId: 'type-4-number-pairs',
      title: {
        en: 'Number Pair Classification (Difference, Common Factor & Reversal)',
        hi: 'संख्या युग्म वर्गीकरण (अंतर, उभयनिष्ठ गुणनखंड व अंक पलटना)',
      },
      summaryTag: {
        en: '4-Step Pair Order: (i) Difference → (ii) Common Factor/Ratio → (iii) Powers → (iv) Mirror/Digit Sum',
        hi: 'युग्म 4-चरणीय क्रम: (i) अंतर → (ii) अनुपात/HCF → (iii) वर्ग/घन → (iv) दर्पण पलट / अंक योग',
      },
      boardCards: [
        {
          id: 'c6-4-1',
          title: {
            en: '1. Four-Step Priority Ladder for Number Pairs (a, b)',
            hi: '1. संख्या युग्म (a, b) जाँचने की 4-चरणीय प्राथमिकता विधि',
          },
          formula: '(i) |b − a|  →  (ii) HCF / Ratio a:b  →  (iii) Powers  →  (iv) Reversal / Σd',
          points: [
            {
              en: '**Step (i) — Constant Difference (`b − a`):** Subtract the smaller number from the larger number first (`136 − 85 = 51`, `85 − 34 = 51`, `153 − 102 = 51` vs `162 − 63 = 99`).',
              hi: '**चरण (i) — समान अंतर (`b − a`):** पहले बड़ी संख्या से छोटी संख्या घटाकर देखें (`136 − 85 = 51`, `85 − 34 = 51`, `153 − 102 = 51` बनाम `162 − 63 = 99`)।',
            },
            {
              en: '**Step (ii) — Common Factor / Ratio (`a : b`):** Cancel the HCF in each pair to reveal identical base ratios (`14:16 = 56:64 = 77:88 = 7:8` vs `80:93`).',
              hi: '**चरण (ii) — उभयनिष्ठ गुणनखंड / अनुपात:** प्रत्येक जोड़े को HCF से काटें (`14:16 = 56:64 = 77:88 = 7:8` बनाम `80:93`)।',
            },
            {
              en: '**Step (iii) & (iv) — Powers or Digit Reversal:** Test square/cube links (`n, n²±k`), then **digit reversal (`24 − 42`, `36 − 63`)** or **equal digit sums**.',
              hi: '**चरण (iii) व (iv) — घात व अंक पलटना:** वर्ग/घन संबंध जाँचें, फिर **अंकों का पलटना (`24 − 42`, `36 − 63`)** या **समान अंक योग** देखें।',
            },
          ],
          example: {
            title: { en: '14−16, 56−64, 77−88, 80−93', hi: '14−16, 56−64, 77−88, 80−93' },
            basic: {
              en: 'Reduce each pair by its HCF:\n• `14 : 16` (`÷2`) = `7 : 8`\n• `56 : 64` (`÷8`) = `7 : 8`\n• `77 : 88` (`÷11`) = `7 : 8`\n• `80 : 93` (coprime, cannot reduce to `7 : 8`) ⇒ **80 − 93**.',
              hi: 'प्रत्येक युग्म को HCF से सरल अनुपात में बदलें:\n• `14 : 16` (`÷2`) = `7 : 8`\n• `56 : 64` (`÷8`) = `7 : 8`\n• `77 : 88` (`÷11`) = `7 : 8`\n• `80 : 93` (`7 : 8` नहीं बनता) ⇒ **80 − 93**।',
            },
            smart: {
              en: 'Spot `7×k − 8×k` pattern (`2×`, `8×`, `11×`) — `80` is not `7×k` ⇒ **80 − 93**.',
              hi: '`7×k − 8×k` पैटर्न पहचानें (`2×`, `8×`, `11×`) — `80`, `7` का गुणज नहीं है ⇒ **80 − 93**।',
            },
          },
        },
      ],
    },
  ],
  typeWiseGroups: [
    {
      typeId: 'type-1-letter-word-classification',
      typeNumber: 1,
      title: {
        en: 'Letter & Word / GK Classification',
        hi: 'अक्षर एवं शब्द / सामान्य ज्ञान वर्गीकरण',
      },
      conceptHint: {
        en: 'Check rank gaps (+k) and opposite pairs (Sum=27) for letters; exact GK categories for words',
        hi: 'अक्षरों में अक्षर अंतर (+k) व विपरीत (योग=27) जाँचें; शब्दों में सटीक GK समूह देखें',
      },
      questionIds: ['q1', 'q2', 'q3'],
    },
    {
      typeId: 'type-2-prime-square-cube',
      typeNumber: 2,
      title: {
        en: 'Number Classification — Prime, Square, Cube & Power Rules',
        hi: 'संख्या वर्गीकरण — अभाज्य, वर्ग, घन एवं घात नियम',
      },
      conceptHint: {
        en: 'Check Prime first (test ÷3/÷7), then Cubes (1331=11³), then Squares & k²−(k−1)',
        hi: 'पहले अभाज्य जाँचें (÷3/÷7 टेस्ट), फिर घन (1331=11³), फिर वर्ग व k²−(k−1)',
      },
      questionIds: ['q4', 'q5', 'q6'],
    },
    {
      typeId: 'type-3-digit-divisibility',
      typeNumber: 3,
      title: {
        en: 'Number Classification — Digit Sum, Alternate Sum & Internal Rules',
        hi: 'संख्या वर्गीकरण — अंक योग, एकांतर योग व आंतरिक अंक नियम',
      },
      conceptHint: {
        en: '3-digit → 1st=2nd+3rd or ÷7; 4-digit → 1st+3rd=2nd+4th; >4-digit → Total Digit Sum',
        hi: '3-अंक → 1st=2nd+3rd या ÷7; 4-अंक → 1st+3rd=2nd+4th; >4-अंक → कुल अंक योग',
      },
      questionIds: ['q7', 'q8', 'q9'],
    },
    {
      typeId: 'type-4-number-pairs',
      typeNumber: 4,
      title: {
        en: 'Number Pair Classification — Difference, Common Factor & Reversal',
        hi: 'संख्या युग्म वर्गीकरण — अंतर, उभयनिष्ठ अनुपात व अंक पलटना',
      },
      conceptHint: {
        en: 'Follow strict pair order: (i) Difference → (ii) Common Factor/Ratio → (iii) Powers → (iv) Mirror Reversal',
        hi: 'युग्म क्रम मानें: (i) अंतर → (ii) उभयनिष्ठ अनुपात → (iii) वर्ग/घन → (iv) अंक पलटना',
      },
      questionIds: ['q10', 'q11', 'q12'],
    },
  ],
  pyqBank: [
    {
      id: 'q1',
      examTag: 'Odd One Out • Type 1 (Letter Gaps)',
      level: 'level1_basic',
      question: {
        en: 'Find the odd letter group from the given alternatives:',
        hi: 'दिए गए विकल्पों में से विषम अक्षर समूह चुनिए:',
      },
      options: {
        en: ['CEG', 'DEG', 'HJL', 'MOQ'],
        hi: ['CEG', 'DEG', 'HJL', 'MOQ'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Letter Gap Classification', hi: 'अक्षर अंतर वर्गीकरण' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Write alphabetical place values (1–26) for every option:\n• `CEG` = `3, 5, 7` → gaps `+2, +2`\n• `DEG` = `4, 5, 7` → gaps `+1, +2`\n• `HJL` = `8, 10, 12` → gaps `+2, +2`\n• `MOQ` = `13, 15, 17` → gaps `+2, +2`\nOnly `DEG` breaks the `+2, +2` rule ⇒ **DEG**.',
              hi: 'प्रत्येक विकल्प के अक्षर मान (1–26) लिखें:\n• `CEG` = `3, 5, 7` → अंतर `+2, +2`\n• `DEG` = `4, 5, 7` → अंतर `+1, +2`\n• `HJL` = `8, 10, 12` → अंतर `+2, +2`\n• `MOQ` = `13, 15, 17` → अंतर `+2, +2`\nकेवल `DEG` `+2, +2` नियम तोड़ता है ⇒ **DEG**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Notice `D` and `E` are adjacent (`+1`) in `DEG`, while all other triplets skip 1 letter between pairs ⇒ **DEG**.',
              hi: '`DEG` में `D` और `E` लगातार (`+1`) हैं जबकि बाकी तीनों में हर बार 1 अक्षर छूटा है ⇒ **DEG**।',
            },
          },
        ],
        trap: {
          en: 'Do not pick `CEG` for having vowel `E` — `DEG` also has `E`, so Vowel check fails here; always test rank gaps first!',
          hi: '`E` स्वर देखकर गलती न करें क्योंकि `CEG` और `DEG` दोनों में `E` है — हमेशा पहले अक्षर मान अंतर जाँचें!',
        },
      },
    },
    {
      id: 'q2',
      examTag: 'Odd One Out • Type 1 (Word / GK)',
      level: 'level1_basic',
      question: {
        en: 'Find the odd word from the given alternatives:',
        hi: 'दिए गए विकल्पों में से विषम शब्द चुनिए:',
      },
      options: {
        en: ['Lucknow', 'Patna', 'Jaipur', 'Aligarh'],
        hi: ['लखनऊ', 'पटना', 'जयपुर', 'अलीगढ़'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Word / GK Classification', hi: 'शब्द / GK वर्गीकरण' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Check administrative status:\n• **Lucknow** = Capital of Uttar Pradesh\n• **Patna** = Capital of Bihar\n• **Jaipur** = Capital of Rajasthan\n• **Aligarh** = Not a State Capital ⇒ **Aligarh**.',
              hi: 'प्रशासनिक पहचान जाँचें:\n• **लखनऊ** = उत्तर प्रदेश की राजधानी\n• **पटना** = बिहार की राजधानी\n• **जयपुर** = राजस्थान की राजधानी\n• **अलीगढ़** = किसी राज्य की राजधानी नहीं ⇒ **अलीगढ़**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '3 State Capitals vs 1 non-capital city ⇒ **Aligarh**.',
              hi: '3 राज्य राजधानियाँ बनाम 1 सामान्य शहर ⇒ **अलीगढ़**।',
            },
          },
        ],
      },
    },
    {
      id: 'q3',
      examTag: 'Odd One Out • Type 1 (Opposite Pairs)',
      level: 'level1_basic',
      question: {
        en: 'Find the odd letter pair from the given alternatives:',
        hi: 'दिए गए विकल्पों में से विषम अक्षर युग्म चुनिए:',
      },
      options: {
        en: ['HS', 'KP', 'GT', 'KC'],
        hi: ['HS', 'KP', 'GT', 'KC'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Opposite Pair Check (Sum = 27)', hi: 'विपरीत अक्षर युग्म (योग = 27)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Add the alphabetical positions of each pair:\n• `HS`: `8 + 19 = 27` (Opposite pair)\n• `KP`: `11 + 16 = 27` (Opposite pair)\n• `GT`: `7 + 20 = 27` (Opposite pair)\n• `KC`: `11 + 3 = 14 ≠ 27` ⇒ **KC**.',
              hi: 'प्रत्येक युग्म के स्थानीय मान जोड़ें:\n• `HS`: `8 + 19 = 27` (विपरीत जोड़ा)\n• `KP`: `11 + 16 = 27` (विपरीत जोड़ा)\n• `GT`: `7 + 20 = 27` (विपरीत जोड़ा)\n• `KC`: `11 + 3 = 14 ≠ 27` ⇒ **KC**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'High School (`HS`), Kanpur (`KP`), G.T. Road (`GT`) are opposite pairs; `KC` is not ⇒ **KC**.',
              hi: 'High School (`HS`), Kanpur (`KP`), G.T. Road (`GT`) विपरीत जोड़े हैं; `KC` नहीं है ⇒ **KC**।',
            },
          },
        ],
      },
    },
    {
      id: 'q4',
      examTag: 'Odd One Out • Type 2 (Prime)',
      level: 'level1_basic',
      question: {
        en: 'Find the odd number from the given alternatives:',
        hi: 'दिए गए विकल्पों में से विषम संख्या चुनिए:',
      },
      options: {
        en: ['13', '17', '29', '87'],
        hi: ['13', '17', '29', '87'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: '2-Digit Prime Classification', hi: '2-अंकीय अभाज्य वर्गीकरण' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '`13`, `17`, and `29` are **Prime numbers** (only divisible by `1` and themselves).\n`87` is composite because $8 + 7 = 15$ is divisible by `3`: $87 = 3 \\times 29$ ⇒ **87**.',
              hi: '`13`, `17` और `29` **अभाज्य (Prime)** संख्याएँ हैं।\n`87` भाज्य है क्योंकि $8 + 7 = 15$, `3` से कटता है ($87 = 3 \\times 29$) ⇒ **87**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '2-digit check: apply `÷3` digit-sum test on `87` (`8 + 7 = 15`) ⇒ **87**.',
              hi: '2-अंक जाँच में तुरंत `87` पर `÷3` नियम (`8 + 7 = 15`) लगाएँ ⇒ **87**।',
            },
          },
        ],
      },
    },
    {
      id: 'q5',
      examTag: 'Odd One Out • Type 2 (Perfect Cube)',
      level: 'level2_mod',
      question: {
        en: 'Find the odd number from the given alternatives:',
        hi: 'दिए गए विकल्पों में से विषम संख्या चुनिए:',
      },
      options: {
        en: ['191', '200', '808', '1331'],
        hi: ['191', '200', '808', '1331'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: '4-Digit Cube Classification', hi: '4-अंकीय घन वर्गीकरण' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Check Cubes/Squares first for 4-digit and 3-digit numbers:\n`1331` = $11^3$ (**perfect cube**), whereas `191`, `200`, and `808` are not perfect cubes ⇒ **1331**.',
              hi: '3-अंक व 4-अंक में पहले वर्ग/घन जाँचें:\n`1331` = $11^3$ (**पूर्ण घन**), जबकि `191`, `200` और `808` पूर्ण घन नहीं हैं ⇒ **1331**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Recognize $11^3 = 1331$ immediately! (Also note `200` breaks palindrome while `1331` is the sole cube & 4-digit power) ⇒ **1331**.',
              hi: 'तुरंत पहचानें $11^3 = 1331$ (अकेला पूर्ण घन व 4-अंकीय संख्या) ⇒ **1331**।',
            },
          },
        ],
      },
    },
    {
      id: 'q6',
      examTag: 'Odd One Out • Type 2 (Derived Square)',
      level: 'level3_hard',
      question: {
        en: 'Find the odd number from the given alternatives:',
        hi: 'दिए गए विकल्पों में से विषम संख्या चुनिए:',
      },
      options: {
        en: ['7', '15', '31', '57'],
        hi: ['7', '15', '31', '57'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Derived Square Pattern k² − (k − 1)', hi: 'व्युत्पन्न वर्ग पैटर्न k² − (k − 1)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Express each option relative to the nearest square using $k^2 - (k - 1)$:\n• `7` = $3^2 - 2 = 9 - 2$ (`✓`)\n• `31` = $6^2 - 5 = 36 - 5$ (`✓`)\n• `57` = $8^2 - 7 = 64 - 7$ (`✓`)\n• `15` = $4^2 - 1$ (subtracts `1`, NOT `4 − 1 = 3`, which would give `13`) ⇒ **15**.',
              hi: 'प्रत्येक संख्या को निकटतम वर्ग से $k^2 - (k - 1)$ रूप में लिखें:\n• `7` = $3^2 - 2$ (`✓`)\n• `31` = $6^2 - 5$ (`✓`)\n• `57` = $8^2 - 7$ (`✓`)\n• `15` = $4^2 - 1$ (यहाँ `4 − 1 = 3` की जगह `1` घटा है!) ⇒ **15**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Note `÷3` gives two numbers (`15, 57`) and Prime gives two (`7, 31`), so test $k^2 - (k - 1)$: `15` fails (`4²−3 = 13 ≠ 15`) ⇒ **15**.',
              hi: '`÷3` से 2 (`15, 57`) और अभाज्य से 2 (`7, 31`) आते हैं, अतः तुरंत $k^2 - (k - 1)$ जाँचें ⇒ **15**।',
            },
          },
        ],
      },
    },
    {
      id: 'q7',
      examTag: 'Odd One Out • Type 3 (3-Digit Rule)',
      level: 'level2_mod',
      question: {
        en: 'Find the odd number from the given alternatives:',
        hi: 'दिए गए विकल्पों में से विषम संख्या चुनिए:',
      },
      options: {
        en: ['853', '734', '751', '532'],
        hi: ['853', '734', '751', '532'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: '3-Digit Internal Digit Relation', hi: '3-अंकीय आंतरिक अंक नियम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Test `1st digit = 2nd digit + 3rd digit`:\n• `853`: `5 + 3 = 8` (`✓`)\n• `734`: `3 + 4 = 7` (`✓`)\n• `751`: `5 + 1 = 6 ≠ 7` (`✕`)\n• `532`: `3 + 2 = 5` (`✓`) ⇒ **751**.',
              hi: 'जाँचें `पहला अंक = दूसरा अंक + तीसरा अंक`:\n• `853`: `5 + 3 = 8` (`✓`)\n• `734`: `3 + 4 = 7` (`✓`)\n• `751`: `5 + 1 = 6 ≠ 7` (`✕`)\n• `532`: `3 + 2 = 5` (`✓`) ⇒ **751**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Add the last two digits of 3-digit non-squares: `5+1 = 6 ≠ 7` ⇒ **751**.',
              hi: 'अंतिम दो अंक जोड़ें: `5+1 = 6 ≠ 7` ⇒ **751**।',
            },
          },
        ],
      },
    },
    {
      id: 'q8',
      examTag: 'Odd One Out • Type 3 (4-Digit Rule)',
      level: 'level2_mod',
      question: {
        en: 'Find the odd number from the given alternatives:',
        hi: 'दिए गए विकल्पों में से विषम संख्या चुनिए:',
      },
      options: {
        en: ['6378', '7689', '3245', '4367'],
        hi: ['6378', '7689', '3245', '4367'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: '4-Digit Alternate Sum (÷11 Rule)', hi: '4-अंकीय एकांतर योग (÷11 नियम)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Compare `(1st + 3rd)` vs `(2nd + 4th)` digits:\n• `6378`: `6 + 7 = 13` vs `3 + 8 = 11` (**Unequal!**)\n• `7689`: `7 + 8 = 15` vs `6 + 9 = 15` (Equal)\n• `3245`: `3 + 4 = 7` vs `2 + 5 = 7` (Equal)\n• `4367`: `4 + 6 = 10` vs `3 + 7 = 10` (Equal) ⇒ **6378**.',
              hi: '`(1st + 3rd)` व `(2nd + 4th)` अंकों का योग मिलाएँ:\n• `6378`: `6 + 7 = 13` बनाम `3 + 8 = 11` (**असमान!**)\n• `7689`: `7 + 8 = 15` व `6 + 9 = 15` (समान)\n• `3245`: `3 + 4 = 7` व `2 + 5 = 7` (समान)\n• `4367`: `4 + 6 = 10` व `3 + 7 = 10` (समान) ⇒ **6378**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'For 4-digit non-cubes, test `1st+3rd = 2nd+4th` (also divisibility by `11`: `7689, 3245, 4367` all divide by `11`) ⇒ **6378**.',
              hi: '4-अंकीय संख्या में `1st+3rd = 2nd+4th` (या `11` से विभाज्यता) जाँचें ⇒ **6378**।',
            },
          },
        ],
      },
    },
    {
      id: 'q9',
      examTag: 'Odd One Out • Type 3 (>4-Digit Sum)',
      level: 'level1_basic',
      question: {
        en: 'Find the odd number from the given alternatives:',
        hi: 'दिए गए विकल्पों में से विषम संख्या चुनिए:',
      },
      options: {
        en: ['256671', '257931', '276471', '265391'],
        hi: ['256671', '257931', '276471', '265391'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: '>4-Digit Total Digit Sum', hi: '>4-अंकीय कुल अंक योग नियम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'For numbers with more than 4 digits, add all digits:\n• `256671`: `2+5+6+6+7+1 = 27`\n• `257931`: `2+5+7+9+3+1 = 27`\n• `276471`: `2+7+6+4+7+1 = 27`\n• `265391`: `2+6+5+3+9+1 = 26 ≠ 27` ⇒ **265391**.',
              hi: '4 से अधिक अंकों की संख्याओं में सभी अंकों का योग निकालें:\n• `256671`: `2+5+6+6+7+1 = 27`\n• `257931`: `2+5+7+9+3+1 = 27`\n• `276471`: `2+7+6+4+7+1 = 27`\n• `265391`: `2+6+5+3+9+1 = 26 ≠ 27` ⇒ **265391**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '>4 digits = always start with **Sum of Digits** (`27` vs `26`) ⇒ **265391**.',
              hi: '>4 अंक दिखते ही सीधे **अंक योग** निकालें (`27` बनाम `26`) ⇒ **265391**।',
            },
          },
        ],
      },
    },
    {
      id: 'q10',
      examTag: 'Odd One Out • Type 4 (Pair Difference)',
      level: 'level1_basic',
      question: {
        en: 'Find the odd number pair from the given alternatives:',
        hi: 'दिए गए विकल्पों में से विषम संख्या युग्म चुनिए:',
      },
      options: {
        en: ['85, 136', '34, 85', '102, 153', '63, 162'],
        hi: ['85, 136', '34, 85', '102, 153', '63, 162'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Number Pair Difference Rule', hi: 'संख्या युग्म अंतर नियम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Check Pair Rule #1 — take the difference of each pair:\n• `136 − 85 = 51`\n• `85 − 34 = 51`\n• `153 − 102 = 51`\n• `162 − 63 = 99 ≠ 51` ⇒ **63, 162**.',
              hi: 'युग्म नियम #1 — प्रत्येक जोड़े का अंतर निकालें:\n• `136 − 85 = 51`\n• `85 − 34 = 51`\n• `153 − 102 = 51`\n• `162 − 63 = 99 ≠ 51` ⇒ **63, 162**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Pair rule #1: subtract immediately (`51` vs `99`; first 3 pairs are multiples of `17`) ⇒ **63, 162**.',
              hi: 'तुरंत अंतर लें (`51` बनाम `99`; पहले 3 जोड़े `17` के गुणज हैं) ⇒ **63, 162**।',
            },
          },
        ],
      },
    },
    {
      id: 'q11',
      examTag: 'Odd One Out • Type 4 (Common Factor Ratio)',
      level: 'level2_mod',
      question: {
        en: 'Find the odd number pair from the given alternatives:',
        hi: 'दिए गए विकल्पों में से विषम संख्या युग्म चुनिए:',
      },
      options: {
        en: ['14 − 16', '56 − 64', '77 − 88', '80 − 93'],
        hi: ['14 − 16', '56 − 64', '77 − 88', '80 − 93'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Pair Common Factor / Ratio Rule', hi: 'युग्म उभयनिष्ठ गुणनखंड / अनुपात नियम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Difference (`2, 8, 11, 13`) is different for all 4, so apply Pair Rule #2 — **reduce each pair by its HCF**:\n• `14 : 16` (`÷2`) = `7 : 8`\n• `56 : 64` (`÷8`) = `7 : 8`\n• `77 : 88` (`÷11`) = `7 : 8`\n• `80 : 93` (cannot simplify to `7 : 8`) ⇒ **80 − 93**.',
              hi: 'अंतर (`2, 8, 11, 13`) सभी का अलग है, इसलिए नियम #2 — **HCF से अनुपात सरल करें**:\n• `14 : 16` (`÷2`) = `7 : 8`\n• `56 : 64` (`÷8`) = `7 : 8`\n• `77 : 88` (`÷11`) = `7 : 8`\n• `80 : 93` (`7 : 8` नहीं बनता) ⇒ **80 − 93**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Simplify by HCF → `7 : 8` in first three vs `80 : 93` ⇒ **80 − 93**.',
              hi: 'HCF से काटने पर पहले 3 जोड़े `7 : 8` बनते हैं ⇒ **80 − 93**।',
            },
          },
        ],
      },
    },
    {
      id: 'q12',
      examTag: 'Odd One Out • Type 4 (Digit Reversal)',
      level: 'level1_basic',
      question: {
        en: 'Find the odd number pair from the given alternatives:',
        hi: 'दिए गए विकल्पों में से विषम संख्या युग्म चुनिए:',
      },
      options: {
        en: ['24 − 42', '36 − 63', '37 − 73', '35 − 51'],
        hi: ['24 − 42', '36 − 63', '37 − 73', '35 − 51'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Digit Reversal Pair Rule', hi: 'अंक पलटना (दर्पण) युग्म नियम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Compare digits of both numbers in each pair (`AB − BA`):\n• `24` reversed → `42` (`✓`)\n• `36` reversed → `63` (`✓`)\n• `37` reversed → `73` (`✓`)\n• `35` reversed should be `53`, NOT `51` (`✕`) ⇒ **35 − 51**.',
              hi: 'प्रत्येक जोड़े में दोनों संख्याओं के अंक मिलाएँ (`AB − BA`):\n• `24` पलटकर → `42` (`✓`)\n• `36` पलटकर → `63` (`✓`)\n• `37` पलटकर → `73` (`✓`)\n• `35` पलटकर `53` होना चाहिए, `51` नहीं (`✕`) ⇒ **35 − 51**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Spot mirrored 2-digit numbers (`AB − BA`) immediately — `35 − 51` breaks mirror ⇒ **35 − 51**.',
              hi: 'दर्पण जैसे पलटे 2-अंकीय जोड़े तुरंत दिखते हैं — `35 − 51` अलग है ⇒ **35 − 51**।',
            },
          },
        ],
      },
    },
  ],
  tables: [
    {
      id: 't1',
      title: {
        en: 'Master Decision Rules by Number Structure (2, 3, 4, >4 Digits & Pairs)',
        hi: 'संख्या स्वरूप के अनुसार मास्टर निर्णय नियम (2, 3, 4, >4 अंक व युग्म)',
      },
      headers: {
        en: ['Number Type', 'Priority Checks (In Order)', 'Key Examples'],
        hi: ['संख्या प्रकार', 'प्राथमिकता जाँच (क्रमशः)', 'प्रमुख उदाहरण'],
      },
      rows: [
        [
          { en: '**Two Digits (2 अंक)**', hi: '**2 अंक (Two Digits)**' },
          { en: 'Prime → Odd/Even → Square → Digit Reversal', hi: 'अभाज्य → सम/विषम → वर्ग → अंक पलटना' },
          { en: '`13,17,29 vs 87` | `4, 16, 36` | `24−42`', hi: '`13,17,29 बनाम 87` | `4, 16, 36` | `24−42`' },
        ],
        [
          { en: '**Three Digits (3 अंक)**', hi: '**3 अंक (Three Digits)**' },
          { en: 'Square / Cube → Factors / Divisibility (`÷7`) → Digit Relations', hi: 'वर्ग / घन → गुणनखंड / विभाज्यता (`÷7`) → अंक संबंध' },
          { en: '`399,448,497 vs 449` | `853 (5+3=8)` | `428 (4×2=8)`', hi: '`399,448,497 बनाम 449` | `853 (5+3=8)` | `428 (4×2=8)`' },
        ],
        [
          { en: '**Four Digits (4 अंक)**', hi: '**4 अंक (Four Digits)**' },
          { en: 'Cubes (`1331`) → Factors → Digit Sum / Symmetry / Paired Squares', hi: 'घन (`1331`) → गुणनखंड → अंक योग / एकांतर समरूपता / युग्म वर्ग' },
          { en: '`1331=11³` | `7689 (7+8=6+9)` | `4025 (sum 11)` | `1625 (4²|5²)`', hi: '`1331=11³` | `7689 (7+8=6+9)` | `4025 (योग 11)` | `1625 (4²|5²)`' },
        ],
        [
          { en: '**> 4 Digits (>4 अंक)**', hi: '**> 4 अंक (More than 4)**' },
          { en: '**Total Sum of Digits (`Σd`)**', hi: '**सभी अंकों का कुल योग (`Σd`)**' },
          { en: '`256671 → 27`, `257931 → 27` vs `265391 → 26`', hi: '`256671 → 27`, `257931 → 27` बनाम `265391 → 26`' },
        ],
        [
          { en: '**Number Pair (संख्या युग्म)**', hi: '**संख्या युग्म (Pair)**' },
          { en: '(i) Difference → (ii) Common Factor / Ratio → (iii) Square/Cube → (iv) Reversal / Digit Sum', hi: '(i) अंतर → (ii) उभयनिष्ठ गुणनखंड / अनुपात → (iii) वर्ग/घन → (iv) अंक पलटना / योग' },
          { en: '`85,136 (Δ51)` | `14−16 (7:8)` | `24−42`', hi: '`85,136 (Δ51)` | `14−16 (7:8)` | `24−42`' },
        ],
      ],
    },
    {
      id: 't2',
      title: {
        en: 'Quick Cheat Sheet: Classic 3-Digit & 4-Digit Classification Patterns',
        hi: 'त्वरित चीट शीट: 3-अंकीय व 4-अंकीय प्रमुख वर्गीकरण पैटर्न',
      },
      headers: {
        en: ['Pattern Family', 'Rule Formula', '3 Same vs 1 Odd Example'],
        hi: ['पैटर्न परिवार', 'नियम सूत्र', '3 समान बनाम 1 विषम उदाहरण'],
      },
      rows: [
        [
          { en: 'Divisibility by 7', hi: '7 से विभाज्यता' },
          { en: '3 options divisible by `7`, 1 leaves remainder', hi: '3 संख्याएँ `7` से पूर्ण विभाज्य, 1 अविभाज्य' },
          { en: '`399, 448, 497` (`÷7`) vs ==449==', hi: '`399, 448, 497` (`÷7`) बनाम ==449==' },
        ],
        [
          { en: 'Concatenated Squares', hi: 'युग्म क्रमागत वर्ग' },
          { en: 'Split 4-digit into `2 | 2`: $k^2 \\mid (k+1)^2$', hi: '4 अंकों को `2 | 2` में बाँटें: $k^2 \\mid (k+1)^2$' },
          { en: '`1625 (4²|5²)`, `3649 (6²|7²)`, `6481 (8²|9²)` vs ==5025==', hi: '`1625 (4²|5²)`, `3649 (6²|7²)`, `6481 (8²|9²)` बनाम ==5025==' },
        ],
        [
          { en: 'Alternate Digit Sum (÷11)', hi: 'एकांतर अंक योग (÷11)' },
          { en: '`1st + 3rd = 2nd + 4th`', hi: '`पहला + तीसरा = दूसरा + चौथा`' },
          { en: '`7689, 3245, 4367` vs ==6378==', hi: '`7689, 3245, 4367` बनाम ==6378==' },
        ],
        [
          { en: 'Internal Digit Ops', hi: 'आंतरिक अंक संक्रिया' },
          { en: '`1st = 2nd + 3rd` or `1st × 2nd = 3rd`', hi: '`1st = 2nd + 3rd` या `1st × 2nd = 3rd`' },
          { en: '`853, 734, 532` vs ==751== (`428`: `4×2=8`)', hi: '`853, 734, 532` बनाम ==751== (`428`: `4×2=8`)' },
        ],
      ],
    },
  ],
  flashcards: [
    {
      front: {
        en: 'What is the Golden Rule for solving ANY Odd One Out question?',
        hi: 'किसी भी वर्गीकरण (Odd One Out) प्रश्न को हल करने का स्वर्णिम नियम क्या है?',
      },
      back: {
        en: 'Find the **single common property shared by 3 options** — the 4th option that breaks it is the answer (never guess from 1 option alone).',
        hi: 'वह **एक साझा गुण खोजें जो 3 विकल्पों में समान हो** — उससे बाहर रहने वाला 4था विकल्प ही सही उत्तर होता है।',
      },
    },
    {
      front: {
        en: 'In Letter Classification, what should you test BEFORE counting vowels?',
        hi: 'अक्षर वर्गीकरण में स्वर गिनने से पहले क्या जाँचना चाहिए?',
      },
      back: {
        en: '1. **Place-value gaps** (`+2,+2` vs `+1,+2` in `DEG`) and 2. **Opposite pairs** (`Sum = 27` like `HS, KP, GT`).',
        hi: '1. **अक्षर मान अंतर** (`CEG` बनाम `DEG`) और 2. **विपरीत अक्षर जोड़े** (`योग = 27`, जैसे `HS, KP, GT`)।',
      },
    },
    {
      front: {
        en: 'What is the very first check for numbers with MORE THAN 4 digits (>4 digits)?',
        hi: '4 से अधिक अंकों (>4 अंक) वाली संख्याओं में सबसे पहली जाँच क्या है?',
      },
      back: {
        en: '**Total Sum of Digits (`Σd`)** (e.g., `256671, 257931, 276471` all sum to `27`, while `265391` sums to `26`).',
        hi: '**सभी अंकों का कुल योग (`Σd`)** (जैसे `256671, 257931, 276471` का योग `27`, जबकि `265391` का `26`)।',
      },
    },
    {
      front: {
        en: 'Give the 4-step check order for Number Pair (`a, b`) Odd One Out questions.',
        hi: 'संख्या युग्म (`a, b`) वर्गीकरण का 4-चरणीय जाँच क्रम बताइए।',
      },
      back: {
        en: '(i) **Difference** (`b − a`) → (ii) **Common Factor / Simplified Ratio** (`7:8`) → (iii) **Square / Cube link** → (iv) **Digit Reversal (`24−42`) / Digit Sum**.',
        hi: '(i) **अंतर** (`b − a`) → (ii) **उभयनिष्ठ गुणनखंड / अनुपात** (`7:8`) → (iii) **वर्ग / घन** → (iv) **अंक पलटना (`24−42`) / अंक योग**।',
      },
    },
    {
      front: {
        en: 'What are the priority checks for 3-digit numbers like `853` or `399, 448, 449, 497`?',
        hi: '3-अंकीय संख्याओं (`853` या `399, 448, 449, 497`) में जाँच क्रम क्या होता है?',
      },
      back: {
        en: 'Square / Cube → Factors / Divisibility (`÷7`: `399, 448, 497` vs `449`) → Digit relations (`853 → 5+3=8`, `428 → 4×2=8`).',
        hi: 'वर्ग / घन → गुणनखंड / विभाज्यता (`÷7`: `399, 448, 497` बनाम `449`) → अंक संबंध (`853 → 5+3=8`, `428 → 4×2=8`)।',
      },
    },
    {
      front: {
        en: 'Why is `15` the odd one out in `(7, 15, 31, 57)`?',
        hi: '`(7, 15, 31, 57)` में `15` विषम क्यों है?',
      },
      back: {
        en: '`7 = 3²−2`, `31 = 6²−5`, `57 = 8²−7` all follow $k^2 - (k - 1)$, whereas `15 = 4² − 1` (`≠ 4² − 3`).',
        hi: '`7 = 3²−2`, `31 = 6²−5`, `57 = 8²−7` सभी $k^2 - (k - 1)$ पर हैं, जबकि `15 = 4² − 1` (`4² − 3` नहीं) है।',
      },
    },
  ],
};
