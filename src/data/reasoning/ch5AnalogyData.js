/**
 * RailwayPrep PRO — Chapter 5: Analogy & Similarity (समानता / सादृश्यता)
 * Strictly aligned to CHAPTER_SCHEMA.md and extracted master notes (Chapter 3: Analogy).
 * Bilingual { en, hi } • Zero third-party branding • Verified options & correctIndex.
 */

export const CH5_ANALOGY_DATA = {
  id: 'reasoning-ch5-analogy',
  chapterNumber: 5,
  trackId: 'track_logic_number',
  labKey: 'blood_age_compare',
  pyqHits: 1403,
  hero: {
    imageUrl: '/reasoning-notes/track-logic-number.webp',
    caption: {
      en: 'Ch 5 Analogy Mastery: Word/GK Links, Letter Coding Analogy & Strict 5-Level Number Priority Ladder.',
      hi: 'अध्याय 5 सादृश्यता: शब्द/GK संबंध, अक्षर सादृश्यता व संख्या सादृश्यता का कठोर 5-स्तरीय प्राथमिकता नियम।',
    },
  },
  title: {
    en: 'Analogy & Number Sets (Priority Order & GK/Letter/Number Links)',
    hi: 'समानता / सादृश्यता (Analogy: प्राथमिकता क्रम व शब्द/अक्षर/संख्या नियम)',
  },
  subtitle: {
    en: 'Word/GK, Letter Coding & Number Analogy • Why Options Are Mandatory + Strict RRB Priority Rules',
    hi: 'शब्द/GK, अक्षर व संख्या सादृश्यता • बहु-उत्तर जाल, विकल्प अनिवार्यता व कठोर प्राथमिकता क्रम',
  },
  weightageBars: [
    {
      label: { en: 'Cube & Square Priority (n³, n³±n, n²)', hi: 'घन व वर्ग प्राथमिकता (n³, n³±n, n²)' },
      pct: 35,
      targetSectionId: 'mod-2-cube-square-priority',
      targetPyqTypeId: 'type-2-cube-square-analogy',
    },
    {
      label: { en: 'Multiply, Divide & Option-Fallback Rules', hi: 'गुणा, भाग व विकल्प-अनुपलब्धता नियम' },
      pct: 30,
      targetSectionId: 'mod-3-mult-div-ops',
      targetPyqTypeId: 'type-3-mult-div-analogy',
    },
    {
      label: { en: 'Letter & Word / GK Analogy Links', hi: 'अक्षर व शब्द / सामान्य ज्ञान सादृश्यता' },
      pct: 20,
      targetSectionId: 'mod-1-letter-gk-analogy',
      targetPyqTypeId: 'type-1-letter-word-analogy',
    },
    {
      label: { en: 'Illogical / Digit-Based Patterns', hi: 'अतार्किक / अंक-आधारित पैटर्न' },
      pct: 15,
      targetSectionId: 'mod-4-illogical-digit-analogy',
      targetPyqTypeId: 'type-4-illogical-analogy',
    },
  ],
  quickRevision60Sec: [
    {
      title: { en: 'Strict 5-Level Number Priority', hi: 'कठोर 5-स्तरीय संख्या प्राथमिकता क्रम' },
      targetSectionId: 'mod-2-cube-square-priority',
      points: {
        en: '• 1. **Prime** (Direct) → 2. **Cube** (Direct) → **Square** (Direct).\n• 3. **Multiply / Divide** (Direct ×k beats ×k ± c).\n• 4. **Add / Subtract** → 5. **Illogical** (Digit Sum/Product/Squares).\n• **Cube ALWAYS outranks Square** when both fit options!',
        hi: '• 1. **अभाज्य (Direct)** → 2. **घन (Direct)** → **वर्ग (Direct)**।\n• 3. **गुणा / भाग** (सीधा गुणा ×k, मिश्रित ×k ± c से ऊपर)।\n• 4. **जोड़ / घटाव** → 5. **अतार्किक** (अंक योग/गुणनफल/वर्ग योग)।\n• विकल्पों में दोनों होने पर **घन की प्राथमिकता वर्ग से अधिक** होती है!',
      },
    },
    {
      title: { en: 'Multi-Answer & Option Fallback', hi: 'बहु-उत्तर नियम व विकल्प अनुपलब्धता' },
      targetSectionId: 'mod-2-cube-square-priority',
      points: {
        en: '• Same question (`4 : 9 :: 25 : ?`) yields `49, 126, 36, 51, 30`!\n• Never lock an answer before scanning all 4 options.\n• If top-priority answer is **absent from options**, drop to next priority rule.',
        hi: '• एक ही प्रश्न (`4 : 9 :: 25 : ?`) से `49, 126, 36, 51, 30` उत्तर आते हैं!\n• चारों विकल्प देखे बिना कभी उत्तर लॉक न करें।\n• यदि शीर्ष प्राथमिकता वाला उत्तर **विकल्प में न हो**, तो नीचे वाले नियम पर जाएँ।',
      },
    },
    {
      title: { en: 'Word/GK & Letter Analogy', hi: 'शब्द/GK व अक्षर सादृश्यता' },
      targetSectionId: 'mod-1-letter-gk-analogy',
      points: {
        en: '• **Word / GK:** State–Capital, Units, Tools, Synonyms/Antonyms.\n• **Letter:** Apply Coding rules (Rank shift, Opposite Sum=27, Reverse).\n• **Jumbled Words:** If shifts fail, unscramble letters (e.g., `YLEAR` = `EARLY`).',
        hi: '• **शब्द / GK:** राज्य–राजधानी, मात्रक, यंत्र, विलोम/पर्यायवाची।\n• **अक्षर:** कोडिंग नियम लगाएँ (अक्षर मान, विपरीत योग=27, रिवर्स)।\n• **अतार्किक अक्षर:** यदि शिफ्ट काम न करे तो शब्द सुलझाएँ (`YLEAR` = `EARLY`)।',
      },
    },
    {
      title: { en: 'Illogical Digit Triggers', hi: 'अतार्किक अंक पैटर्न संकेत' },
      targetSectionId: 'mod-4-illogical-digit-analogy',
      points: {
        en: '• Use **ONLY** if all logical rules fail or are missing from options.\n• Big 3-digit → small 2-digit (`365 : 90`): test **digit product** (`3×6×5`).\n• Check **digit sum** (`63 : 9`) and **sum of squares** (`47 : 65 = 4²+7²`).',
        hi: '• **केवल तभी** लगाएँ जब तार्किक नियम असफल हों या विकल्प में न मिलें।\n• बड़ी 3-अंकीय → छोटी 2-अंकीय (`365 : 90`): **अंकों का गुणनफल** (`3×6×5`) जाँचें।\n• **अंकों का योग** (`63 : 9`) व **वर्गों का योग** (`47 : 65 = 4²+7²`) जाँचें।',
      },
    },
  ],
  flowchart: {
    title: {
      en: 'Analogy Exam-Hall Decision Flowchart (Tap to Jump)',
      hi: 'सादृश्यता एग्ज़ाम-हॉल डिसीजन फ़्लोचार्ट (क्लिक करके खोलें)',
    },
    subtitle: {
      en: 'Identify format first → apply Coding/GK or Strict Number Priority Ladder → verify options',
      hi: 'पहले प्रश्न का रूप पहचानें → अक्षर/GK या संख्या प्राथमिकता क्रम लगाएँ → विकल्प जाँचें',
    },
    rootLabel: {
      en: 'STEP 1: Check Format of A : B :: C : ? (Word / Letter / Number)',
      hi: 'STEP 1: A : B :: C : ? का प्रकार पहचानें (शब्द / अक्षर / संख्या)',
    },
    nodes: [
      {
        id: 'f1',
        step: 'TYPE 1',
        trigger: {
          en: 'Words (GK facts) or Letter Groups (KP : LO :: IR : ?)',
          hi: 'शब्द (GK तथ्य) या अक्षर समूह (KP : LO :: IR : ?)',
        },
        action: {
          en: 'Word → check GK category (Capital, Unit, Antonym); Letter → apply Coding rules (Opp=27, ±k, Jumbled)',
          hi: 'शब्द → GK संबंध (राजधानी, मात्रक, विलोम); अक्षर → कोडिंग नियम (विपरीत=27, ±k, जम्बल्ड)',
        },
        formulaChip: { en: 'Pos + Opp = 27 | GK Facts', hi: 'अक्षर + विपरीत = 27 | GK तथ्य' },
        targetSectionId: 'mod-1-letter-gk-analogy',
        targetPyqTypeId: 'type-1-letter-word-analogy',
        tone: 'saffron',
      },
      {
        id: 'f2',
        step: 'TYPE 2',
        trigger: {
          en: 'Numbers near Primes, Cubes, or Squares (25 : 125 :: 36 : ?)',
          hi: 'अभाज्य, घन या वर्ग के पास की संख्याएँ (25 : 125 :: 36 : ?)',
        },
        action: {
          en: 'Test #1 Prime (Direct) → #2 Cube (n³, n³±n) → Square (n²). Cube ALWAYS beats Square!',
          hi: 'जाँचें: #1 अभाज्य (Direct) → #2 घन (n³, n³±n) → वर्ग (n²)। घन हमेशा वर्ग से ऊपर!',
        },
        formulaChip: { en: 'Prime > Cube > Square', hi: 'अभाज्य > घन > वर्ग' },
        targetSectionId: 'mod-2-cube-square-priority',
        targetPyqTypeId: 'type-2-cube-square-analogy',
        tone: 'emerald',
      },
      {
        id: 'f3',
        step: 'TYPE 3',
        trigger: {
          en: 'Clean Ratio / Multiples or Mixed Scale (8 : 12 :: 6 : ?)',
          hi: 'सीधा अनुपात / गुणज या मिश्रित बदलाव (8 : 12 :: 6 : ?)',
        },
        action: {
          en: 'Prefer Pure Multiply/Divide (×k, ÷k) BEFORE ×k ± c or Add/Sub; fall back if missing in options',
          hi: 'मिश्रित ×k ± c या जोड़ से पहले शुद्ध ×k / ÷k चुनें; विकल्प न हो तो नीचे आएँ',
        },
        formulaChip: { en: 'Direct × / ÷ > ×k±c > ±', hi: 'सीधा × / ÷ > ×k±c > ±' },
        targetSectionId: 'mod-3-mult-div-ops',
        targetPyqTypeId: 'type-3-mult-div-analogy',
        tone: 'sky',
      },
      {
        id: 'f4',
        step: 'TYPE 4',
        trigger: {
          en: 'All Logical Rules Fail OR Logical Answer Absent From Options',
          hi: 'सभी तार्किक नियम असफल हों या उत्तर विकल्प में न हो',
        },
        action: {
          en: 'Drop to Illogical Digit Operations: Sum of digits, Product of digits, or Sum of squares of digits',
          hi: 'अतार्किक अंक नियम लगाएँ: अंकों का योग, अंकों का गुणनफल, या अंकों के वर्गों का योग',
        },
        formulaChip: { en: 'Σd | Πd | Σd² (Last Resort)', hi: 'अंक योग | गुणा | वर्ग योग (अंतिम)' },
        targetSectionId: 'mod-4-illogical-digit-analogy',
        targetPyqTypeId: 'type-4-illogical-analogy',
        tone: 'violet',
      },
    ],
  },
  decisionMatrix: {
    title: {
      en: 'Exam-Hall Priority & Conflict Resolver',
      hi: 'परीक्षा हॉल प्राथमिकता व विवाद समाधान मैट्रिक्स',
    },
    rows: [
      {
        trigger: {
          en: 'Multiple options match different logics (`4 : 9 :: 25 : ?` → 49, 126, 36, 51, 30)',
          hi: 'एक से अधिक विकल्प अलग लॉजिक से बनें (`4 : 9 :: 25 : ?` → 49, 126, 36, 51, 30)',
        },
        firstCheck: {
          en: 'Follow strict order: Prime (`49`) > Cube (`126`) > Square (`36`) > × (`51`) > + (`30`)',
          hi: 'कठोर क्रम मानें: अभाज्य (`49`) > घन (`126`) > वर्ग (`36`) > गुणा (`51`) > जोड़ (`30`)',
        },
        avoid: {
          en: 'Avoid picking `+5` or `×2+1` when consecutive primes/powers exist in options',
          hi: 'विकल्प में अभाज्य या घन/वर्ग मौजूद होने पर जोड़ या गुणा न चुनें',
        },
      },
      {
        trigger: {
          en: 'Both Cube and Square answers appear (`1 : 1 :: 25 : ?` → 125 & 625)',
          hi: 'विकल्पों में घन और वर्ग दोनों उत्तर हों (`1 : 1 :: 25 : ?` → 125 व 625)',
        },
        firstCheck: {
          en: 'Choose **Cube** (`5² : 5³ = 125`) — Cube has higher priority than Square (`25² = 625`)',
          hi: '**घन** (`5² : 5³ = 125`) चुनें — घन की प्राथमिकता वर्ग (`25² = 625`) से अधिक है',
        },
        avoid: {
          en: 'Avoid squaring `25` blindly without testing $n^2 : n^3$ first',
          hi: 'पहले $n^2 : n^3$ जाँचे बिना सीधे `25²` को सही न मानें',
        },
      },
      {
        trigger: {
          en: 'Pure `×k` vs Mixed `×k ± c` both appear (`8 : 12 :: 6 : ?` → 9 & 8)',
          hi: 'शुद्ध `×k` व मिश्रित `×k ± c` दोनों विकल्प में हों (`8 : 12 :: 6 : ?` → 9 व 8)',
        },
        firstCheck: {
          en: 'Pick **Direct Multiplication** (`8 × 1.5 = 12` ⇒ `6 × 1.5 = 9`) over `×2 − 4 = 8`',
          hi: '`×2 − 4 = 8` की बजाय **सीधा गुणा** (`8 × 1.5 = 12` ⇒ `6 × 1.5 = 9`) चुनें',
        },
        avoid: {
          en: 'Avoid multi-operation `×2 − 4` when pure `×1.5` gives an exact option',
          hi: 'जब शुद्ध `×1.5` से सटीक विकल्प मिल रहा हो तो दो-चरणीय `×2 − 4` न चुनें',
        },
      },
      {
        trigger: {
          en: 'Top-priority logical answer is missing from the 4 given options (`63 : 9 :: ? : 14`)',
          hi: 'शीर्ष प्राथमिकता वाला उत्तर चारों विकल्पों में अनुपस्थित हो (`63 : 9 :: ? : 14`)',
        },
        firstCheck: {
          en: 'Drop down priority ladder (`14 × 7 = 98` absent ⇒ check digit sum `6 + 3 = 9` → `6 + 8 = 14`)',
          hi: 'नीचे वाले नियम पर आएँ (`14 × 7 = 98` नहीं है ⇒ अंक योग `6 + 3 = 9` → `6 + 8 = 14`)',
        },
        avoid: {
          en: 'Avoid wasting time re-checking `98` — immediately scan digit sum/product/squares',
          hi: '`98` न मिलने पर समय बर्बाद न करें — तुरंत अंक योग/गुणनफल जाँचें',
        },
      },
    ],
  },
  trapAlerts: [
    {
      title: {
        en: 'Trap 1: Solving Without Checking Options (Multi-Answer Trap)',
        hi: 'ट्रैप 1: विकल्प देखे बिना उत्तर तय करना (बहु-उत्तर जाल)',
      },
      detail: {
        en: 'In `5 : 25 :: 4 : ?`, both `16` ($n^2$) and `20` ($\\times 5$) are mathematically valid; in `4 : 9 :: 25 : ?`, **five** different answers exist (`49, 126, 36, 51, 30`). Options + Priority Rule decide the single official answer.',
        hi: '`5 : 25 :: 4 : ?` में `16` ($n^2$) और `20` ($\\times 5$) दोनों सही हैं; `4 : 9 :: 25 : ?` में **पाँच** अलग उत्तर (`49, 126, 36, 51, 30`) संभव हैं। हमेशा विकल्प + प्राथमिकता क्रम से ही अंतिम उत्तर चुनें।',
      },
    },
    {
      title: {
        en: 'Trap 2: Choosing Square Over Cube',
        hi: 'ट्रैप 2: घन के स्थान पर वर्ग चुन लेना',
      },
      detail: {
        en: 'When `125` ($5^3$) and `625` ($25^2$) both appear in `1 : 1 :: 25 : ?`, or `180` (`36×5`) and `216` (`6³`) appear in `25 : 125 :: 36 : ?`, **Cube (`#2`) strictly overrides Square & Multiplication**.',
        hi: '`1 : 1 :: 25 : ?` में `125` ($5^3$) व `625` ($25^2$) दोनों होने पर, या `25 : 125 :: 36 : ?` में `180` व `216` होने पर **घन की प्राथमिकता** हमेशा वर्ग और गुणा से अधिक होती है।',
      },
    },
    {
      title: {
        en: 'Trap 3: Option-Fallback Rule (`16 : 4 :: 9 : ?`)',
        hi: 'ट्रैप 3: विकल्प अनुपलब्धता नियम (`16 : 4 :: 9 : ?`)',
      },
      detail: {
        en: 'If options for `16 : 4 :: 9 : ?` are `(A) 4 (B) 25 (C) 1 (D) 2`, notice `3` ($4^2:4 :: 3^2:3$) is **absent**! Switch immediately to $(\\sqrt{n}-2)^2$: $(4-2)^2=4$ and $(3-2)^2=1$ (`4²:2² :: 3²:1²`).',
        hi: 'यदि `16 : 4 :: 9 : ?` के विकल्प `(A) 4 (B) 25 (C) 1 (D) 2` हों, तो `3` ($4^2:4 :: 3^2:3$) **गायब** है! तुरंत $(\\sqrt{n}-2)^2$ पर जाएँ: $4^2:2^2 :: 3^2:1^2 \\Rightarrow$ **1**।',
      },
    },
    {
      title: {
        en: 'Trap 4: Jumping to Illogical Digit Operations Too Early',
        hi: 'ट्रैप 4: शुरुआत में ही अतार्किक अंक नियम लगा देना',
      },
      detail: {
        en: 'Digit sum, digit product, and digit squares (`Σd`, `Πd`, `Σd²`) sit at **Priority #5 (last)**. Never apply digit breaking when Prime, Cube, Square, Multiply, or Add/Sub already matches an option.',
        hi: 'अंकों का योग, गुणा और वर्ग योग **अंतिम प्राथमिकता (#5)** पर आते हैं। जब तक अभाज्य, घन, वर्ग, गुणा या जोड़-घटाव से कोई विकल्प न मिले, तब तक अंक न तोड़ें।',
      },
    },
  ],
  sections: [
    {
      id: 'mod-1-letter-gk-analogy',
      number: '5.1',
      shortLabel: '5.1 Word & Letter',
      pyqTypeId: 'type-1-letter-word-analogy',
      title: {
        en: 'Word / GK Analogy & Letter Coding Analogy',
        hi: 'शब्द / सामान्य ज्ञान (GK) एवं अक्षर सादृश्यता',
      },
      summaryTag: {
        en: 'GK Categories (State–Capital, Units, Antonyms) • Letter Analogy = Coding-Decoding Rules',
        hi: 'GK श्रेणियाँ (राज्य–राजधानी, मात्रक, विलोम) • अक्षर सादृश्यता = कोडिंग-डिकोडिंग नियम',
      },
      boardCards: [
        {
          id: 'c5-1-1',
          title: {
            en: '1. Word / GK Analogy (General Knowledge Based)',
            hi: '1. शब्द / सामान्य ज्ञान आधारित सादृश्यता (Word / GK Analogy)',
          },
          formula: 'Relation(Word 1 → Word 2) = Relation(Word 3 → Word 4)',
          points: [
            {
              en: 'Word Analogy depends directly on **General Knowledge** and vocabulary: States & Capitals, Countries & Currencies, Physical Quantities & Units, Instruments, Studies, Synonyms & Antonyms.',
              hi: 'शब्द सादृश्यता सीधे **सामान्य ज्ञान (GK)** व शब्द-ज्ञान पर आधारित होती है: राज्य–राजधानी, देश–मुद्रा, मात्रक, यंत्र, अध्ययन व विलोम/पर्यायवाची।',
            },
            {
              en: 'Identify the **exact directional link** between the 1st and 2nd word (`State → Capital`, NOT `Capital → State`), then apply the identical direction to the 3rd word.',
              hi: 'पहले और दूसरे शब्द के बीच **सही दिशा संबंध** पहचानें (`राज्य → राजधानी`), और ठीक वही दिशा तीसरे शब्द पर लागू करें।',
            },
          ],
          trap: {
            en: 'Do NOT pick a famous city of the state (e.g., Jodhpur/Udaipur for Rajasthan) when the first pair specifically maps State → Capital (`UP → Lucknow`).',
            hi: 'जब पहला जोड़ा `राज्य → राजधानी` (`UP → लखनऊ`) हो, तो राजस्थान के अन्य प्रसिद्ध शहर (जोधपुर/उदयपुर) चुनने की गलती न करें — केवल राजधानी (`जयपुर`) चुनें।',
          },
          example: {
            title: { en: 'UP : Lucknow :: Rajasthan : ?', hi: 'UP : लखनऊ :: राजस्थान : ?' },
            basic: {
              en: '`Lucknow` is the capital city of `UP`.\nTherefore, find the capital of `Rajasthan` ⇒ **Jaipur**.',
              hi: '`लखनऊ`, `UP` की राजधानी है।\nअतः `राजस्थान` की राजधानी ⇒ **जयपुर**।',
            },
            smart: {
              en: 'Spot State → Capital GK mapping in 1 second ⇒ **Jaipur**.',
              hi: '1 सेकंड में `राज्य → राजधानी` नियम पहचानें ⇒ **जयपुर**।',
            },
          },
        },
        {
          id: 'c5-1-2',
          title: {
            en: '2. Letter Analogy (Solved by Coding-Decoding & Jumbled Rules)',
            hi: '2. अक्षर सादृश्यता (कोडिंग-डिकोडिंग एवं जम्बल्ड शब्द नियम)',
          },
          formula: 'Position(Letter) + Position(Opposite) = 27',
          points: [
            {
              en: 'Every **Letter Analogy** (`A : B :: C : ?`) works identically to **Letter Coding** (`A` is coded as `B`, find code for `C`).',
              hi: 'प्रत्येक **अक्षर सादृश्यता** (`A : B :: C : ?`) ठीक **अक्षर कोडिंग** की तरह हल होती है (`A` का कोड `B` है, तो `C` का कोड खोजें)।',
            },
            {
              en: 'Check in Coding Priority Order: **1. Position Swap** → **2. Opposite Pairs (Sum = 27)** → **3. Forward / Reverse / Cross ±k shifts**.',
              hi: 'कोडिंग प्राथमिकता से जाँचें: **1. स्थान बदलाव** → **2. विपरीत जोड़े (योग = 27)** → **3. सीधा / रिवर्स / क्रॉस ±k बदलाव**।',
            },
            {
              en: '**Illogical Jumbled Word Check:** If shifts fail completely, unscramble jumbled letters (e.g., `YLEAR : TELA :: DLCO : ?` = `EARLY : LATE :: COLD : HOT`, and `TSAE : TSEW :: HTRON : SOUTH`).',
              hi: '**अतार्किक जम्बल्ड शब्द:** यदि अक्षर शिफ्ट काम न करे, तो छुपे शब्द सुलझाएँ (जैसे `YLEAR : TELA :: DLCO : ?` = `EARLY : LATE :: COLD : HOT` और `TSAE : TSEW :: HTRON : SOUTH`)।',
            },
          ],
          example: {
            title: { en: 'KP : LO :: IR : ?', hi: 'KP : LO :: IR : ?' },
            basic: {
              en: '`K(11) → L(12)` (`+1`) and `P(16) → O(15)` (`−1`). Both `KP` and `LO` are opposite pairs (`11+16=27`, `12+15=27`).\nApply to `IR`: `I(9)+1 = J(10)`, `R(18)−1 = Q(17)` ⇒ **JQ**.',
              hi: '`K(11) → L(12)` (`+1`) तथा `P(16) → O(15)` (`−1`)। `KP` व `LO` दोनों विपरीत जोड़े हैं (`11+16=27`, `12+15=27`)।\n`IR` पर लगाएँ: `I(9)+1 = J(10)`, `R(18)−1 = Q(17)` ⇒ **JQ**।',
            },
            smart: {
              en: '1st letter `+1` (`I → J`) and pair with opposite of `J` (`Jungle Queen`) ⇒ **JQ**.',
              hi: 'पहला अक्षर `+1` (`I → J`) और `J` का विपरीत अक्षर (`Jungle Queen`) ⇒ **JQ**।',
            },
          },
        },
      ],
    },
    {
      id: 'mod-2-cube-square-priority',
      number: '5.2',
      shortLabel: '5.2 Priority & Powers',
      pyqTypeId: 'type-2-cube-square-analogy',
      title: {
        en: 'Multi-Answer Rule & Strict Number Priority Order',
        hi: 'बहु-उत्तर नियम व संख्या सादृश्यता की कठोर प्राथमिकता',
      },
      summaryTag: {
        en: 'Why Options Are Mandatory • 1. Prime > 2. Cube > Square > 3. ×/÷ > 4. +/- > 5. Illogical',
        hi: 'विकल्पों की अनिवार्यता • 1. अभाज्य > 2. घन > वर्ग > 3. गुणा/भाग > 4. जोड़/घटाव > 5. अतार्किक',
      },
      boardCards: [
        {
          id: 'c5-2-1',
          title: {
            en: '1. Why Options Are Mandatory (Multi-Answer Trap Demo)',
            hi: '1. विकल्प क्यों अनिवार्य हैं (बहु-उत्तर नियम प्रदर्शन)',
          },
          formula: 'Priority: 1. Prime → 2. Cube → Square → 3. ×/÷ → 4. +/- → 5. Illogical',
          points: [
            {
              en: 'In Number Analogy, **multiple valid answers exist simultaneously** for the same question! Example: `5 : 25 :: 4 : ?` yields both `16` ($n^2$) and `20` ($\\times 5$).',
              hi: 'संख्या सादृश्यता में एक ही प्रश्न के **एक साथ कई सही तार्किक उत्तर** बन सकते हैं! जैसे `5 : 25 :: 4 : ?` से `16` ($n^2$) और `20` ($\\times 5$) दोनों आते हैं।',
            },
            {
              en: 'Master Case `4 : 9 :: 25 : ?` produces **5 valid answers**: `49` (consecutive Primes²: $2^2:3^2 :: 5^2:7^2$), `126` ($2^2:2^3+1 :: 5^2:5^3+1$), `36` (consecutive numbers²: $5^2:6^2$), `51` (`×2 + 1`), and `30` (`+5`).',
              hi: 'मास्टर उदाहरण `4 : 9 :: 25 : ?` के **5 सही उत्तर** बनते हैं: `49` (क्रमागत अभाज्य²: $2^2:3^2 :: 5^2:7^2$), `126` ($5^3+1$), `36` ($6^2$), `51` (`×2+1`), और `30` (`+5`)।',
            },
            {
              en: 'When multiple logics give answers present in the options, select ONLY the one highest in the **Strict Priority Order**.',
              hi: 'जब कई नियमों के उत्तर विकल्पों में मौजूद हों, तो हमेशा **कठोर प्राथमिकता क्रम** में सबसे ऊपर वाला नियम चुनें।',
            },
          ],
          example: {
            title: { en: 'Resolve conflict in 4 : 9 :: 25 : ?', hi: '4 : 9 :: 25 : ? में प्राथमिकता विवाद सुलझाएँ' },
            basic: {
              en: 'Check options against all 5 levels:\n• #1 Prime² ($2^2:3^2 :: 5^2:7^2$) ⇒ `49`\n• #2 Cube ($5^3+1$) ⇒ `126` | Square ($6^2$) ⇒ `36`\n• #3 Multiply (`×2+1`) ⇒ `51` | #4 Add (`+5`) ⇒ `30`.',
              hi: 'सभी 5 स्तरों से उत्तर जाँचें:\n• #1 अभाज्य² ($2^2:3^2 :: 5^2:7^2$) ⇒ `49`\n• #2 घन ($5^3+1$) ⇒ `126` | वर्ग ($6^2$) ⇒ `36`\n• #3 गुणा (`×2+1`) ⇒ `51` | #4 जोड़ (`+5`) ⇒ `30`।',
            },
            smart: {
              en: 'Pick highest-ranked logic **present in options**: `49` (if given) beats `126`, which beats `36`, which beats `51`, which beats `30`!',
              hi: 'विकल्पों में मौजूद **सर्वोच्च प्राथमिकता** चुनें: `49` > `126` > `36` > `51` > `30`!',
            },
          },
        },
        {
          id: 'c5-2-2',
          title: {
            en: '2. Direct Prime, Cube & Square Rules (Cube > Square)',
            hi: '2. अभाज्य, घन व वर्ग नियम (घन > वर्ग प्राथमिकता)',
          },
          formula: 'Prime (Direct)  >  Cube (n³, n³ ± n)  >  Square (n², n² ± n)',
          points: [
            {
              en: '**Rule #1 — Direct Prime:** Check direct prime progression or prime squares ($2, 3, 5, 7, 11, 13...$) first.',
              hi: '**नियम #1 — अभाज्य (Direct):** पहले प्रत्यक्ष अभाज्य संख्याएँ या अभाज्य वर्ग जाँचें।',
            },
            {
              en: '**Rule #2 — Cube ALWAYS beats Square:** In `1 : 1 :: 25 : ?`, both `125` ($5^3$) and `625` ($25^2$) exist in options — Cube ($1^2:1^3 :: 5^2:5^3 = 125$) wins!',
              hi: '**नियम #2 — घन हमेशा वर्ग से ऊपर:** `1 : 1 :: 25 : ?` में `125` ($5^3$) और `625` ($25^2$) दोनों हों तो घन ($1^2:1^3 :: 5^2:5^3 = 125$) जीतता है!',
            },
            {
              en: '**Derived Cube Patterns:** Watch $n : n^3 + n$ (e.g., `6 : 222` = $6^3+6$) and $n : n^3 - n$ alongside $n^2 : n^3$ (`25 : 125 :: 36 : 216`).',
              hi: '**व्युत्पन्न घन पैटर्न:** $n : n^3 + n$ (जैसे `6 : 222` = $6^3+6$), $n^3 - n$ तथा $n^2 : n^3$ (`25 : 125 :: 36 : 216`) को पहचानें।',
            },
          ],
          trap: {
            en: 'In `25 : 125 :: 36 : ?`, both `180` (`36 × 5`) and `216` (`6³`) appear — Cube/Square (`#2`) overrides Multiplication (`#3`), so `216` is right!',
            hi: '`25 : 125 :: 36 : ?` में `180` (`36 × 5`) और `216` (`6³`) दोनों विकल्प होते हैं — घन/वर्ग (`#2`) हमेशा गुणा (`#3`) से ऊपर है, इसलिए `216` सही है!',
          },
          example: {
            title: { en: '1 : 1 :: 25 : ?  (Options: 26, 125, 240, 625)', hi: '1 : 1 :: 25 : ?  (विकल्प: 26, 125, 240, 625)' },
            basic: {
              en: '• Cube logic: $1^2 : 1^3 :: 5^2 : 5^3 \\Rightarrow 5^3 = 125$.\n• Square logic: $1 : 1^2 :: 25 : 25^2 \\Rightarrow 625$.\nBy Priority Rule, Cube (`#2a`) outranks Square (`#2b`) ⇒ **125**.',
              hi: '• घन नियम: $1^2 : 1^3 :: 5^2 : 5^3 \\Rightarrow 5^3 = 125$।\n• वर्ग नियम: $1 : 1^2 :: 25 : 25^2 \\Rightarrow 625$।\nप्राथमिकता नियम से घन, वर्ग से ऊपर है ⇒ **125**।',
            },
            smart: {
              en: 'Whenever `125` and `625` collide here, Cube (`5³ = 125`) wins automatically.',
              hi: 'जब `125` और `625` दोनों दिखें, तो सीधे घन (`5³ = 125`) चुनें।',
            },
          },
        },
      ],
    },
    {
      id: 'mod-3-mult-div-ops',
      number: '5.3',
      shortLabel: '5.3 Mult & Fallback',
      pyqTypeId: 'type-3-mult-div-analogy',
      title: {
        en: 'Multiplication, Division, Add/Sub & Option-Fallback Trap',
        hi: 'गुणा, भाग, जोड़-घटाव एवं विकल्प-अनुपलब्धता नियम',
      },
      summaryTag: {
        en: 'Direct × / ÷ Priority Over ×k±c • Pure Arithmetic • Option-Absent Fallback Rule',
        hi: 'मिश्रित ×k±c से पहले सीधा ×/÷ • जोड़-घटाव • विकल्प अनुपस्थिति पर निचले नियम पर जाना',
      },
      boardCards: [
        {
          id: 'c5-3-1',
          title: {
            en: '1. Direct Multiplication / Division vs Mixed Operations',
            hi: '1. सीधा गुणा / भाग बनाम मिश्रित संक्रिया (×k ± c)',
          },
          formula: 'Direct (×k or ÷k)  >  Mixed (×k ± c)  >  Add / Subtract (±c)',
          points: [
            {
              en: '**Direct Multiply (`×k`) or Direct Divide (`÷k`)** always takes priority over two-step `×k ± c` when both answers are in options.',
              hi: 'जब दोनों के उत्तर विकल्प में हों, तो **सीधा गुणा (`×k`) या भाग (`÷k`)** हमेशा दो-चरणीय `×k ± c` से ऊपर माना जाता है।',
            },
            {
              en: 'Check **fractional multipliers** like `×1.5`, `×2.5`, `×0.5` when numbers grow moderately (e.g., `8 × 1.5 = 12`).',
              hi: 'जब संख्या मध्यम गति से बढ़े, तो `×1.5`, `×2.5` जैसे दशमलव गुणक भी अवश्य जाँचें (जैसे `8 × 1.5 = 12`)।',
            },
            {
              en: 'If direct `×/÷` gives no option match, test `×k ± c` (e.g., `9 × 3 + 1 = 28`) and then simple Addition / Subtraction (`#4`).',
              hi: 'यदि सीधा `×/÷` न लगे, तब `×k ± c` (जैसे `9 × 3 + 1 = 28`) और उसके बाद सीधा जोड़/घटाव (`#4`) जाँचें।',
            },
          ],
          example: {
            title: { en: '8 : 12 :: 6 : ?  (Options: 8, 11, 5, 9)', hi: '8 : 12 :: 6 : ?  (विकल्प: 8, 11, 5, 9)' },
            basic: {
              en: '• Direct multiplication: `8 × 1.5 = 12` ⇒ `6 × 1.5 = 9`.\n• Mixed rule: `8 × 2 − 4 = 12` ⇒ `6 × 2 − 4 = 8`.\nDirect `×1.5` outranks `×2 − 4` ⇒ **9**.',
              hi: '• सीधा गुणा: `8 × 1.5 = 12` ⇒ `6 × 1.5 = 9`।\n• मिश्रित नियम: `8 × 2 − 4 = 12` ⇒ `6 × 2 − 4 = 8`।\nसीधा गुणा (`×1.5`) प्राथमिकता में ऊपर है ⇒ **9**।',
            },
            smart: {
              en: 'Pure `×k` beats `×k ± c` whenever both `9` and `8` appear ⇒ **9**.',
              hi: '`9` व `8` दोनों होने पर शुद्ध `×1.5` चुनें ⇒ **9**।',
            },
          },
        },
        {
          id: 'c5-3-2',
          title: {
            en: '2. Option-Fallback Rule (When Priority Answer Is Absent)',
            hi: '2. विकल्प अनुपलब्धता नियम (शीर्ष उत्तर विकल्प में न हो तो)',
          },
          formula: 'Top-Priority Answer ∉ Options ⇒ Step Down One Level',
          points: [
            {
              en: 'If the highest-priority rule gives a valid number that is **missing from the 4 options**, do NOT force it—immediately test the next rule or alternate square/cube/illogical relation.',
              hi: 'यदि सर्वोच्च प्राथमिकता से निकलने वाला उत्तर **दिए गए विकल्पों में नहीं है**, तो तुरंत अगले नियम या वैकल्पिक पैटर्न पर उतर आएँ।',
            },
            {
              en: 'Classic Exam Case (`16 : 4 :: 9 : ?` with options `4, 25, 1, 2`): $4^2 : 4 :: 3^2 : 3$ gives `3` (absent!), so step to $4^2 : 2^2 :: 3^2 : 1^2$ ⇒ **1**.',
              hi: 'क्लासिक प्रश्न (`16 : 4 :: 9 : ?`, विकल्प `4, 25, 1, 2`): $4^2 : 4 :: 3^2 : 3$ से `3` आता है जो **विकल्प में नहीं**! तब $4^2 : 2^2 :: 3^2 : 1^2$ ⇒ **1** चुनें।',
            },
          ],
          example: {
            title: { en: '16 : 4 :: 9 : ?  (Options: 4, 25, 1, 2)', hi: '16 : 4 :: 9 : ?  (विकल्प: 4, 25, 1, 2)' },
            basic: {
              en: 'First check: $\\sqrt{16} = 4 \\implies \\sqrt{9} = 3$, but `3` is **not** in options.\nFallback: $16 = 4^2 \\to (4-2)^2 = 4$; $9 = 3^2 \\to (3-2)^2 = 1^2 = \\mathbf{1}$.',
              hi: 'पहली जाँच: $\\sqrt{16} = 4 \\implies \\sqrt{9} = 3$, परंतु `3` विकल्प में **नहीं** है।\nवैकल्पिक नियम: $4^2 : (4-2)^2 :: 3^2 : (3-2)^2 = 1^2 = \\mathbf{1}$।',
            },
            smart: {
              en: 'Option `3` missing? Check $4^2:2^2 :: 3^2:1^2$ ⇒ **1**.',
              hi: '`3` विकल्प में नहीं? तुरंत $4^2:2^2 :: 3^2:1^2$ देखें ⇒ **1**।',
            },
          },
        },
      ],
    },
    {
      id: 'mod-4-illogical-digit-analogy',
      number: '5.4',
      shortLabel: '5.4 Illogical Digit',
      pyqTypeId: 'type-4-illogical-analogy',
      title: {
        en: 'Illogical / Digit-Based Analogy (Priority #5)',
        hi: 'अतार्किक / अंक-आधारित सादृश्यता (प्राथमिकता #5)',
      },
      summaryTag: {
        en: 'Last-Resort Rules: Digit Sum • Digit Product • Sum of Squares of Digits',
        hi: 'अंतिम विकल्प नियम: अंकों का योग • अंकों का गुणनफल • अंकों के वर्गों का योग',
      },
      boardCards: [
        {
          id: 'c5-4-1',
          title: {
            en: '1. Three Key Illogical Digit Patterns (Use Only as Last Resort)',
            hi: '1. तीन प्रमुख अतार्किक अंक पैटर्न (केवल अंत में प्रयोग करें)',
          },
          formula: 'Digit Sum (Σd)  |  Digit Product (Πd)  |  Digit Squares Sum (Σd²)',
          points: [
            {
              en: '**Digit Sum (`Σd`):** When `÷k` or `×k` gives a value missing from options (e.g., `63 : 9 :: ? : 14` where `98` is absent), check sum of digits: `6 + 3 = 9` ⇒ `6 + 8 = 14` (**68**).',
              hi: '**अंकों का योग (`Σd`):** जब `÷k` या `×k` का उत्तर विकल्प में न हो (`63 : 9 :: ? : 14` में `98` नहीं है), तो अंक जोड़ें: `6 + 3 = 9` ⇒ `6 + 8 = 14` (**68**)।',
            },
            {
              en: '**Digit Product (`Πd`):** When a large 3-digit number drops sharply to a 2-digit number (`365 : 90`), multiply digits: `3 × 6 × 5 = 90`.',
              hi: '**अंकों का गुणनफल (`Πd`):** जब बड़ी 3-अंकीय संख्या अचानक छोटी 2-अंकीय बन जाए (`365 : 90`), तो अंक गुणा करें: `3 × 6 × 5 = 90`।',
            },
            {
              en: '**Sum of Digit Squares (`Σd²`):** When a 2-digit number jumps near square sums (`47 : 65`), check $4^2 + 7^2 = 16 + 49 = 65$.',
              hi: '**अंकों के वर्गों का योग (`Σd²`):** जैसे `47 : 65` में $4^2 + 7^2 = 16 + 49 = 65$।',
            },
          ],
          trap: {
            en: 'NEVER start with digit-breaking! Check logical rules (#1 Prime to #4 Add/Sub) first; move to Illogical ONLY when no logical option exists.',
            hi: 'कभी शुरुआत में ही अंक न तोड़ें! पहले #1 अभाज्य से #4 जोड़-घटाव तक जाँचें; कोई तार्किक विकल्प न मिले तभी अतार्किक नियम लगाएँ।',
          },
          example: {
            title: { en: '63 : 9 :: ? : 14  (Options: 68, 42, 96, 56)', hi: '63 : 9 :: ? : 14  (विकल्प: 68, 42, 96, 56)' },
            basic: {
              en: 'Logical `÷7`: `63 ÷ 7 = 9` ⇒ `? = 14 × 7 = 98`.\nSince `98` is NOT in options, switch to Illogical Digit Sum: `6 + 3 = 9` ⇒ find option with digit sum `14`: `6 + 8 = 14` ⇒ **68**.',
              hi: 'तार्किक `÷7`: `63 ÷ 7 = 9` ⇒ `? = 14 × 7 = 98`।\nचूँकि `98` विकल्पों में नहीं है, अतार्किक अंक योग लगाएँ: `6 + 3 = 9` ⇒ `6 + 8 = 14` ⇒ **68**।',
            },
            smart: {
              en: '`98` missing from options? Sum digits of options immediately (`6 + 8 = 14`) ⇒ **68**.',
              hi: '`98` विकल्प में न दिखे तो सीधे विकल्पों के अंक जोड़ें (`6 + 8 = 14`) ⇒ **68**।',
            },
          },
        },
      ],
    },
  ],
  typeWiseGroups: [
    {
      typeId: 'type-1-letter-word-analogy',
      typeNumber: 1,
      title: {
        en: 'Letter & Word / GK Analogy',
        hi: 'अक्षर एवं शब्द / सामान्य ज्ञान सादृश्यता',
      },
      conceptHint: {
        en: 'Use Coding rules (Pos+Opp=27, ±k) for letters and exact directional GK facts for words',
        hi: 'अक्षरों में कोडिंग नियम (विपरीत=27, ±k) और शब्दों में सटीक GK संबंध लगाएँ',
      },
      questionIds: ['q1', 'q2'],
    },
    {
      typeId: 'type-2-cube-square-analogy',
      typeNumber: 2,
      title: {
        en: 'Number Analogy — Cube & Square Priority',
        hi: 'संख्या सादृश्यता — घन एवं वर्ग प्राथमिकता',
      },
      conceptHint: {
        en: 'Always apply Priority #1 Prime → #2 Cube → Square (Cube outranks Square & Multiply!)',
        hi: 'हमेशा प्राथमिकता #1 अभाज्य → #2 घन → वर्ग चुनें (घन, वर्ग व गुणा दोनों से ऊपर!)',
      },
      questionIds: ['q3', 'q4', 'q5'],
    },
    {
      typeId: 'type-3-mult-div-analogy',
      typeNumber: 3,
      title: {
        en: 'Number Analogy — Multiplication, Division & Mixed Ops',
        hi: 'संख्या सादृश्यता — गुणा, भाग एवं मिश्रित संक्रियाएँ',
      },
      conceptHint: {
        en: 'Direct ×k or ÷k always beats two-step ×k ± c when both appear in options',
        hi: 'दोनों उत्तर विकल्प में होने पर सीधा ×k या ÷k हमेशा ×k ± c से ऊपर रहता है',
      },
      questionIds: ['q6', 'q7', 'q8'],
    },
    {
      typeId: 'type-4-illogical-analogy',
      typeNumber: 4,
      title: {
        en: 'Number Analogy — Illogical / Digit-Based Patterns',
        hi: 'संख्या सादृश्यता — अतार्किक / अंक-आधारित पैटर्न',
      },
      conceptHint: {
        en: 'Apply digit sum, digit product, or sum of squares ONLY when logical answers are absent',
        hi: 'तार्किक उत्तर न मिलने या विकल्प में न होने पर ही अंक योग, गुणनफल या वर्ग योग लगाएँ',
      },
      questionIds: ['q9', 'q10', 'q11'],
    },
  ],
  pyqBank: [
    {
      id: 'q1',
      examTag: 'Analogy • Type 1 (Letter)',
      level: 'level1_basic',
      question: {
        en: 'Select the related letters from the given alternatives:\n`KP : LO :: IR : ?`',
        hi: 'दिए गए विकल्पों में से संबंधित अक्षर चुनिए:\n`KP : LO :: IR : ?`',
      },
      options: {
        en: ['JQ', 'HS', 'KQ', 'JP'],
        hi: ['JQ', 'HS', 'KQ', 'JP'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Letter Analogy (Opposite + Shift)', hi: 'अक्षर सादृश्यता (विपरीत + शिफ्ट)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Check place values of `KP` → `LO`:\n• `K(11) + 1 = L(12)` and `P(16) − 1 = O(15)` (both are opposite pairs: `11+16=27`, `12+15=27`).\nApply same to `IR`: `I(9) + 1 = J(10)` and `R(18) − 1 = Q(17)` ⇒ **JQ**.',
              hi: '`KP` → `LO` के स्थानीय मान देखें:\n• `K(11) + 1 = L(12)` और `P(16) − 1 = O(15)` (दोनों विपरीत जोड़े: `11+16=27`, `12+15=27`)।\n`IR` पर लागू करें: `I(9) + 1 = J(10)` और `R(18) − 1 = Q(17)` ⇒ **JQ**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Shift 1st letter `+1` (`I → J`) and pair with opposite of `J` (`Jungle Queen`) ⇒ **JQ** in 2 seconds.',
              hi: 'पहला अक्षर `+1` (`I → J`) करें और `J` का विपरीत (`Jungle Queen`) जोड़ें ⇒ **JQ**।',
            },
          },
        ],
        takeaway: {
          en: 'Write place values or check opposite-pair mnemonics (`KP`, `LO`, `IR`, `JQ`) immediately.',
          hi: 'अक्षर सादृश्यता में तुरंत अक्षर मान लिखें या विपरीत जोड़े (`KP`, `LO`, `IR`, `JQ`) जाँचें।',
        },
      },
    },
    {
      id: 'q2',
      examTag: 'Analogy • Type 1 (Word / GK)',
      level: 'level1_basic',
      question: {
        en: 'Select the related word from the given alternatives:\n`UP : Lucknow :: Rajasthan : ?`',
        hi: 'दिए गए विकल्पों में से संबंधित शब्द चुनिए:\n`UP : लखनऊ :: राजस्थान : ?`',
      },
      options: {
        en: ['Jodhpur', 'Udaipur', 'Jaipur', 'Ajmer'],
        hi: ['जोधपुर', 'उदयपुर', 'जयपुर', 'अजमेर'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Word / GK Analogy (State–Capital)', hi: 'शब्द / GK सादृश्यता (राज्य–राजधानी)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Identify the GK relationship in the first pair:\n`Lucknow` is the official capital of `Uttar Pradesh (UP)`.\nSimilarly, the capital of `Rajasthan` is **Jaipur**.',
              hi: 'पहले जोड़े का GK संबंध पहचानें:\n`लखनऊ`, `उत्तर प्रदेश (UP)` की राजधानी है।\nइसी प्रकार, `राजस्थान` की राजधानी **जयपुर** है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Direct State → Capital GK match ⇒ **Jaipur**.',
              hi: 'सीधा `राज्य → राजधानी` GK मिलान ⇒ **जयपुर**।',
            },
          },
        ],
        trap: {
          en: 'All 4 options are cities in Rajasthan, so do not pick Jodhpur or Udaipur by mistake — only the State Capital fits.',
          hi: 'सभी विकल्प राजस्थान के शहर हैं, लेकिन `UP → लखनऊ` के कारण केवल राजधानी (**जयपुर**) ही सही होगी।',
        },
      },
    },
    {
      id: 'q3',
      examTag: 'Analogy • Type 2 (Cube Priority)',
      level: 'level2_mod',
      question: {
        en: 'Select the related number from the given alternatives:\n`25 : 125 :: 36 : ?`',
        hi: 'दिए गए विकल्पों में से संबंधित संख्या चुनिए:\n`25 : 125 :: 36 : ?`',
      },
      options: {
        en: ['180', '206', '216', '318'],
        hi: ['180', '206', '216', '318'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Cube vs Multiplication Priority', hi: 'घन बनाम गुणा प्राथमिकता' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Notice two valid options exist:\n1. Multiplication (`×5`): `25 × 5 = 125` ⇒ `36 × 5 = 180`.\n2. Square-Cube Power: $5^2 : 5^3 :: 6^2 : 6^3 \\Rightarrow 6^3 = \\mathbf{216}$.\nBy the **Strict Priority Rule**, **Cube/Square (`#2`)** outranks **Multiplication (`#3`)** ⇒ **216**.',
              hi: 'ध्यान दें, दो विकल्प अलग नियमों से बन रहे हैं:\n1. गुणा (`×5`): `25 × 5 = 125` ⇒ `36 × 5 = 180`।\n2. वर्ग-घन नियम: $5^2 : 5^3 :: 6^2 : 6^3 \\Rightarrow 6^3 = \\mathbf{216}$।\n**प्राथमिकता नियम** से **घन/वर्ग (`#2`)**, **गुणा (`#3`)** से ऊपर है ⇒ **216**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Both `180` and `216` are in options — direct power $5^2:5^3 :: 6^2:6^3$ overrides `×5` immediately ⇒ **216**.',
              hi: '`180` और `216` दोनों विकल्प में हों, तो $5^2:5^3 :: 6^2:6^3$ नियम `×5` को हरा देता है ⇒ **216**।',
            },
          },
        ],
        trap: {
          en: '`180` (`36 × 5`) is the classic Priority Trap! Always prefer powers ($n^2 : n^3$) over multiplication.',
          hi: '`180` (`36 × 5`) क्लासिक प्राथमिकता ट्रैप है! गुणा से पहले हमेशा वर्ग/घन ($n^2 : n^3$) चुनें।',
        },
      },
    },
    {
      id: 'q4',
      examTag: 'Analogy • Type 2 (Cube > Square)',
      level: 'level2_mod',
      question: {
        en: 'Select the related number from the given alternatives:\n`1 : 1 :: 25 : ?`',
        hi: 'दिए गए विकल्पों में से संबंधित संख्या चुनिए:\n`1 : 1 :: 25 : ?`',
      },
      options: {
        en: ['26', '125', '240', '625'],
        hi: ['26', '125', '240', '625'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Cube Beats Square Priority', hi: 'घन > वर्ग प्राथमिकता नियम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Two power logics fit the options:\n• **Cube link:** $1^2 : 1^3 :: 5^2 : 5^3 \\Rightarrow 5^3 = \\mathbf{125}$.\n• **Square link:** $1 : 1^2 :: 25 : 25^2 \\Rightarrow 625$.\nBecause **Cube takes higher priority than Square**, **125** is the correct answer.',
              hi: 'यहाँ दो घात नियम विकल्पों में हैं:\n• **घन नियम:** $1^2 : 1^3 :: 5^2 : 5^3 \\Rightarrow 5^3 = \\mathbf{125}$।\n• **वर्ग नियम:** $1 : 1^2 :: 25 : 25^2 \\Rightarrow 625$।\nचूँकि **घन की प्राथमिकता वर्ग से अधिक होती है**, इसलिए **125** सही उत्तर है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Cube (`5³ = 125`) ALWAYS beats Square (`25² = 625`) when both appear in options ⇒ **125**.',
              hi: '`125` और `625` दोनों विकल्प में हों तो हमेशा घन (`5³ = 125`) ही जीतता है ⇒ **125**।',
            },
          },
        ],
        takeaway: {
          en: 'Priority #2 sub-order: Cube (`n³`) strictly precedes Square (`n²`).',
          hi: 'प्राथमिकता #2 का उप-क्रम: घन (`n³`) हमेशा वर्ग (`n²`) से पहले आता है।',
        },
      },
    },
    {
      id: 'q5',
      examTag: 'Analogy • Type 2 (n³ + n)',
      level: 'level2_mod',
      question: {
        en: 'Select the related number from the given alternatives:\n`6 : 222 :: 7 : ?`',
        hi: 'दिए गए विकल्पों में से संबंधित संख्या चुनिए:\n`6 : 222 :: 7 : ?`',
      },
      options: {
        en: ['210', '336', '343', '350'],
        hi: ['210', '336', '343', '350'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Derived Cube Pattern (n³ + n)', hi: 'व्युत्पन्न घन पैटर्न (n³ + n)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Check proximity of `222` to $6^3 = 216$:\n$6 : 6^3 + 6 = 216 + 6 = 222$.\nApply the exact $n : n^3 + n$ rule to `7`:\n$7^3 + 7 = 343 + 7 = \\mathbf{350}$.',
              hi: '`222` को $6^3 = 216$ के पास देखें:\n$6 : 6^3 + 6 = 216 + 6 = 222$।\nयही $n : n^3 + n$ नियम `7` पर लगाएँ:\n$7^3 + 7 = 343 + 7 = \\mathbf{350}$।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Spot $6^3 + 6 = 222$ instantly ⇒ $7^3 + 7 = 343 + 7 = \\mathbf{350}$.',
              hi: 'तुरंत पहचानें $6^3 + 6 = 222$ ⇒ $7^3 + 7 = 343 + 7 = \\mathbf{350}$।',
            },
          },
        ],
        trap: {
          en: 'Do not stop at pure cube `343` (Option C) — notice `+6` was added to `216`, so add `+7` to `343`.',
          hi: 'सीधे घन `343` (विकल्प C) पर न रुकें — `216` में `+6` जुड़ा था, इसलिए `343` में `+7` जोड़ें।',
        },
      },
    },
    {
      id: 'q6',
      examTag: 'Analogy • Type 3 (Direct Multiply)',
      level: 'level2_mod',
      question: {
        en: 'Select the related number from the given alternatives:\n`8 : 12 :: 6 : ?`',
        hi: 'दिए गए विकल्पों में से संबंधित संख्या चुनिए:\n`8 : 12 :: 6 : ?`',
      },
      options: {
        en: ['8', '11', '5', '9'],
        hi: ['8', '11', '5', '9'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Direct ×k vs Mixed ×k ± c', hi: 'सीधा ×k बनाम मिश्रित ×k ± c' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Compare two valid rules in the options:\n• **Direct Multiplication (`×1.5`):** `8 × 1.5 = 12` ⇒ `6 × 1.5 = 9`.\n• **Mixed (`×2 − 4`):** `8 × 2 − 4 = 12` ⇒ `6 × 2 − 4 = 8`.\nBy Priority Rule, **direct multiplication** beats `×2 − 4` ⇒ **9**.',
              hi: 'विकल्पों में दो वैध नियमों की तुलना करें:\n• **सीधा गुणा (`×1.5`):** `8 × 1.5 = 12` ⇒ `6 × 1.5 = 9`।\n• **मिश्रित (`×2 − 4`):** `8 × 2 − 4 = 12` ⇒ `6 × 2 − 4 = 8`।\nप्राथमिकता नियम से **सीधा गुणा**, `×2 − 4` से ऊपर है ⇒ **9**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Always prefer pure `×k` (`×1.5` ⇒ **9**) over `×k ± c` (`8`) when both answers appear in options.',
              hi: 'जब दोनों विकल्प में हों, तो हमेशा `×k ± c` (`8`) की जगह शुद्ध `×k` (`×1.5` ⇒ **9**) चुनें।',
            },
          },
        ],
        takeaway: {
          en: 'Pure ratio `8 : 12 = 2 : 3` gives `6 : 9` directly too!',
          hi: 'शुद्ध अनुपात `8 : 12 = 2 : 3` से भी सीधे `6 : 9` मिलता है!',
        },
      },
    },
    {
      id: 'q7',
      examTag: 'Analogy • Type 3 (Direct Division)',
      level: 'level1_basic',
      question: {
        en: 'Select the related number from the given alternatives:\n`21 : 3 :: 574 : ?`',
        hi: 'दिए गए विकल्पों में से संबंधित संख्या चुनिए:\n`21 : 3 :: 574 : ?`',
      },
      options: {
        en: ['23', '82', '97', '113'],
        hi: ['23', '82', '97', '113'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Direct Division (÷k)', hi: 'सीधा भाग नियम (÷k)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Check ratio between `21` and `3`: `21 ÷ 7 = 3` (or `3 × 7 = 21`).\nApply `÷ 7` to `574`: `574 ÷ 7 = 82` (since `7 × 8 = 56`, remainder `14`, `7 × 2 = 14`).',
              hi: '`21` और `3` का संबंध जाँचें: `21 ÷ 7 = 3` (`3 × 7 = 21`)।\n`574` पर `÷ 7` लगाएँ: `574 ÷ 7 = 82` (`7 × 8 = 56`, शेष `14`, `7 × 2 = 14`)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`21 / 3 = 7` → divide `574` by `7` (`560/7 + 14/7 = 80 + 2`) ⇒ **82**.',
              hi: '`21 / 3 = 7` → `574` को `7` से भाग दें (`560/7 + 14/7 = 80 + 2`) ⇒ **82**।',
            },
          },
        ],
      },
    },
    {
      id: 'q8',
      examTag: 'Analogy • Type 3 (Mixed ×k + c)',
      level: 'level2_mod',
      question: {
        en: 'Select the related number from the given alternatives:\n`9 : 28 :: 56 : ?`',
        hi: 'दिए गए विकल्पों में से संबंधित संख्या चुनिए:\n`9 : 28 :: 56 : ?`',
      },
      options: {
        en: ['3', '18', '112', '169'],
        hi: ['3', '18', '112', '169'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Mixed Multiplication (×3 + 1)', hi: 'मिश्रित गुणा नियम (×3 + 1)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'No direct cube/square or clean integer multiplier links `9` to `28` (`28` is not divisible by `9`).\nCheck `×3 + 1`: `9 × 3 + 1 = 27 + 1 = 28`.\nApply to `56`: `56 × 3 + 1 = 168 + 1 = 169`.',
              hi: '`9` और `28` में कोई सीधा घन/वर्ग या पूर्णांक गुणज नहीं है (`28`, `9` से विभाज्य नहीं)।\n`×3 + 1` जाँचें: `9 × 3 + 1 = 27 + 1 = 28`।\n`56` पर लगाएँ: `56 × 3 + 1 = 168 + 1 = 169`।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Spot `9×3+1 = 28` → unit digit of `56×3+1` is `8+1 = 9` ⇒ **169**.',
              hi: 'तुरंत पहचानें `9×3+1 = 28` → `56×3+1` का इकाई अंक `8+1 = 9` ⇒ **169**।',
            },
          },
        ],
      },
    },
    {
      id: 'q9',
      examTag: 'Analogy • Type 4 (Digit Sum Fallback)',
      level: 'level3_hard',
      question: {
        en: 'Select the related number from the given alternatives:\n`63 : 9 :: ? : 14`',
        hi: 'दिए गए विकल्पों में से संबंधित संख्या चुनिए:\n`63 : 9 :: ? : 14`',
      },
      options: {
        en: ['68', '42', '96', '56'],
        hi: ['68', '42', '96', '56'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Option-Absent → Digit Sum', hi: 'विकल्प अनुपलब्धता → अंक योग' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Logical check (`×7`): `9 × 7 = 63` ⇒ `14 × 7 = 98`.\n2. Notice `98` is **absent from options**, so drop down to Illogical Digit Sum:\n`6 + 3 = 9` ⇒ find the option whose digits sum to `14`:\n• `6 + 8 = 14` (`✓`), `4+2=6`, `9+6=15`, `5+6=11` ⇒ **68**.',
              hi: '1. तार्किक जाँच (`×7`): `9 × 7 = 63` ⇒ `14 × 7 = 98`।\n2. चूँकि `98` **विकल्पों में नहीं है**, अतः अतार्किक अंक योग लगाएँ:\n`6 + 3 = 9` ⇒ वह विकल्प चुनें जिसके अंकों का योग `14` हो:\n• `6 + 8 = 14` (`✓`), `4+2=6`, `9+6=15`, `5+6=11` ⇒ **68**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`98` missing? Sum digits of options immediately (`6 + 8 = 14`) ⇒ **68**.',
              hi: '`98` विकल्प में नहीं? तुरंत विकल्पों के अंक जोड़ें (`6 + 8 = 14`) ⇒ **68**।',
            },
          },
        ],
        takeaway: {
          en: 'Never assume a question is wrong if `98` is missing — check Illogical Digit Sum/Product right away!',
          hi: '`98` न दिखने पर प्रश्न को गलत न समझें — तुरंत अतार्किक अंक योग/गुणनफल जाँचें!',
        },
      },
    },
    {
      id: 'q10',
      examTag: 'Analogy • Type 4 (Digit Product)',
      level: 'level2_mod',
      question: {
        en: 'Select the related number from the given alternatives:\n`365 : 90 :: 623 : ?`',
        hi: 'दिए गए विकल्पों में से संबंधित संख्या चुनिए:\n`365 : 90 :: 623 : ?`',
      },
      options: {
        en: ['36', '45', '123', '63'],
        hi: ['36', '45', '123', '63'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Illogical Digit Product (Πd)', hi: 'अतार्किक अंक गुणनफल (Πd)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'No simple division/cube/subtraction maps `365 → 90` and `623 → option` (`365 - 275 = 90`, `623 - 275 = 348` absent).\nMultiply individual digits: `3 × 6 × 5 = 90`.\nApply to `623`: `6 × 2 × 3 = 36`.',
              hi: 'कोई साधारण भाग/घन/घटाव `365 → 90` और `623` में समान विकल्प नहीं देता (`623 - 275 = 348` अनुपस्थित)।\nअंकों का गुणनफल लें: `3 × 6 × 5 = 90`।\n`623` पर लगाएँ: `6 × 2 × 3 = 36`।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Large 3-digit to compact 2-digit (`365 → 90`) → test digit product `6×2×3` immediately ⇒ **36**.',
              hi: 'बड़ी 3-अंकीय से छोटी 2-अंकीय संख्या (`365 → 90`) दिखते ही अंक गुणा `6×2×3` जाँचें ⇒ **36**।',
            },
          },
        ],
      },
    },
    {
      id: 'q11',
      examTag: 'Analogy • Type 4 (Digit Squares Sum)',
      level: 'level3_hard',
      question: {
        en: 'Select the related number from the given alternatives:\n`47 : 65 :: 59 : ?`',
        hi: 'दिए गए विकल्पों में से संबंधित संख्या चुनिए:\n`47 : 65 :: 59 : ?`',
      },
      options: {
        en: ['95', '110', '106', '118'],
        hi: ['95', '110', '106', '118'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Sum of Squares of Digits (Σd²)', hi: 'अंकों के वर्गों का योग (Σd²)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Logical `+18` gives `59 + 18 = 77` (absent from options).\nCompute sum of squares of digits of `47`:\n$4^2 + 7^2 = 16 + 49 = 65$.\nApply to `59`: $5^2 + 9^2 = 25 + 81 = \\mathbf{106}$.',
              hi: 'तार्किक `+18` से `59 + 18 = 77` विकल्प में नहीं है।\n`47` के अंकों के वर्गों का योग निकालें:\n$4^2 + 7^2 = 16 + 49 = 65$।\n`59` पर लगाएँ: $5^2 + 9^2 = 25 + 81 = \\mathbf{106}$।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Compute $5^2 + 9^2 = 25 + 81 = \\mathbf{106}$ directly.',
              hi: 'सीधे जोड़ें $5^2 + 9^2 = 25 + 81 = \\mathbf{106}$।',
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
        en: 'Strict Priority Order for Number Analogy',
        hi: 'संख्या सादृश्यता का कठोर प्राथमिकता क्रम',
      },
      headers: {
        en: ['Priority Rank', 'Rule / Pattern', 'Sub-Order & Example'],
        hi: ['प्राथमिकता क्रम', 'नियम / पैटर्न', 'उप-क्रम व उदाहरण'],
      },
      rows: [
        [
          { en: '**1st (Highest)**', hi: '**पहला (सर्वोच्च)**' },
          { en: 'Prime Number (Direct)', hi: 'अभाज्य संख्या (Direct)' },
          { en: 'Consecutive primes or prime squares (`2² : 3² :: 5² : 7² = 49`)', hi: 'क्रमागत अभाज्य या अभाज्य वर्ग (`2² : 3² :: 5² : 7² = 49`)' },
        ],
        [
          { en: '**2nd (a)**', hi: '**दूसरा (a)**' },
          { en: 'Cube (Direct > Derived)', hi: 'घन (Direct > व्युत्पन्न)' },
          { en: '**Cube beats Square!** (`25:125 :: 36:216`, `1:1 :: 25:125`, `6:222`)', hi: '**घन हमेशा वर्ग से ऊपर!** (`25:125 :: 36:216`, `1:1 :: 25:125`, `6:222`)' },
        ],
        [
          { en: '**2nd (b)**', hi: '**दूसरा (b)**' },
          { en: 'Square (Direct > Derived)', hi: 'वर्ग (Direct > व्युत्पन्न)' },
          { en: 'Consecutive / direct squares (`4:9 :: 25:36` when 49 & 126 absent)', hi: 'सीधे वर्ग (`4:9 :: 25:36` जब 49 व 126 विकल्प में न हों)' },
        ],
        [
          { en: '**3rd**', hi: '**तीसरा**' },
          { en: 'Multiplication / Division', hi: 'गुणा / भाग' },
          { en: '**Direct `×k` / `÷k` beats `×k ± c`** (`8:12 :: 6:9` over `8`, `21:3 :: 574:82`)', hi: '**सीधा `×k` / `÷k`, `×k ± c` से ऊपर** (`8:12 :: 6:9`, `21:3 :: 574:82`)' },
        ],
        [
          { en: '**4th**', hi: '**चौथा**' },
          { en: 'Addition / Subtraction', hi: 'जोड़ / घटाव' },
          { en: 'Constant difference (`+c` or `−c`) when 1st–3rd give no option', hi: 'समान अंतर (`+c` या `−c`) जब ऊपर वाले विकल्प में न हों' },
        ],
        [
          { en: '**5th (Last)**', hi: '**पाँचवाँ (अंतिम)**' },
          { en: 'Illogical (Digit Operations)', hi: 'अतार्किक (अंक संक्रियाएँ)' },
          { en: 'Digit Sum (`63:9`), Digit Product (`365:90`), Digit Squares (`47:65`)', hi: 'अंक योग (`63:9`), अंक गुणा (`365:90`), वर्ग योग (`47:65`)' },
        ],
      ],
    },
    {
      id: 't2',
      title: {
        en: 'Multi-Answer Master Breakdown: 4 : 9 :: 25 : ?',
        hi: 'बहु-उत्तर मास्टर तालिका: 4 : 9 :: 25 : ?',
      },
      headers: {
        en: ['Priority', 'Logic Applied', 'Resulting Answer'],
        hi: ['प्राथमिकता', 'लागू लॉजिक', 'प्राप्त उत्तर'],
      },
      rows: [
        [
          { en: '**#1 Prime**', hi: '**#1 अभाज्य**' },
          { en: 'Consecutive Primes squared: $2^2 : 3^2 :: 5^2 : 7^2$', hi: 'क्रमागत अभाज्य वर्ग: $2^2 : 3^2 :: 5^2 : 7^2$' },
          { en: '==49==', hi: '==49==' },
        ],
        [
          { en: '**#2a Cube**', hi: '**#2a घन**' },
          { en: 'Square-to-Cube+1: $2^2 : 2^3+1 :: 5^2 : 5^3+1$', hi: 'वर्ग से घन+1: $2^2 : 2^3+1 :: 5^2 : 5^3+1$' },
          { en: '**126**', hi: '**126**' },
        ],
        [
          { en: '**#2b Square**', hi: '**#2b वर्ग**' },
          { en: 'Consecutive integers squared: $2^2 : 3^2 :: 5^2 : 6^2$', hi: 'क्रमागत संख्याओं के वर्ग: $2^2 : 3^2 :: 5^2 : 6^2$' },
          { en: '**36**', hi: '**36**' },
        ],
        [
          { en: '**#3 Multiply**', hi: '**#3 गुणा**' },
          { en: '`×2 + 1`: `4×2 + 1 = 9` ⇒ `25×2 + 1`', hi: '`×2 + 1`: `4×2 + 1 = 9` ⇒ `25×2 + 1`' },
          { en: '**51**', hi: '**51**' },
        ],
        [
          { en: '**#4 Add**', hi: '**#4 जोड़**' },
          { en: '`+5`: `4 + 5 = 9` ⇒ `25 + 5`', hi: '`+5`: `4 + 5 = 9` ⇒ `25 + 5`' },
          { en: '**30**', hi: '**30**' },
        ],
      ],
    },
    {
      id: 't3',
      title: {
        en: 'Three Branches of Analogy — Quick Check Guide',
        hi: 'सादृश्यता के तीन प्रकार — त्वरित जाँच मार्गदर्शिका',
      },
      headers: {
        en: ['Analogy Type', 'Core Rule', 'Classic Examples'],
        hi: ['सादृश्यता प्रकार', 'मुख्य नियम', 'प्रमुख उदाहरण'],
      },
      rows: [
        [
          { en: '**Word / GK**', hi: '**शब्द / GK**' },
          { en: 'General Knowledge & Vocabulary direction', hi: 'सामान्य ज्ञान व शब्द-संपदा की सही दिशा' },
          { en: '`UP : Lucknow :: Rajasthan : Jaipur`', hi: '`UP : लखनऊ :: राजस्थान : जयपुर`' },
        ],
        [
          { en: '**Letter**', hi: '**अक्षर**' },
          { en: 'Coding-Decoding rules (+/−, Opposite=27, Jumbled)', hi: 'कोडिंग-डिकोडिंग नियम (+/−, विपरीत=27, जम्बल्ड)' },
          { en: '`KP : LO :: IR : JQ` | `YLEAR : TELA :: DLCO : HOT`', hi: '`KP : LO :: IR : JQ` | `YLEAR : TELA :: DLCO : HOT`' },
        ],
        [
          { en: '**Number**', hi: '**संख्या**' },
          { en: 'Options mandatory + Strict 5-Level Priority Ladder', hi: 'विकल्प अनिवार्य + कठोर 5-स्तरीय प्राथमिकता क्रम' },
          { en: '`25:125 :: 36:216` | `1:1 :: 25:125` | `63:9 :: 68:14`', hi: '`25:125 :: 36:216` | `1:1 :: 25:125` | `63:9 :: 68:14`' },
        ],
      ],
    },
  ],
  flashcards: [
    {
      front: {
        en: 'What is the Strict 5-Level Priority Order for Number Analogy?',
        hi: 'संख्या सादृश्यता का कठोर 5-स्तरीय प्राथमिकता क्रम क्या है?',
      },
      back: {
        en: '1. Prime (Direct) → 2. Cube → Square → 3. Multiply / Divide → 4. Add / Subtract → 5. Illogical (Digit Ops).',
        hi: '1. अभाज्य (Direct) → 2. घन → वर्ग → 3. गुणा / भाग → 4. जोड़ / घटाव → 5. अतार्किक (अंक संक्रिया)।',
      },
    },
    {
      front: {
        en: 'Between Cube and Square (e.g., `1 : 1 :: 25 : ?` → `125` vs `625`), which wins?',
        hi: 'घन और वर्ग दोनों विकल्प में हों (जैसे `1 : 1 :: 25 : ?` → `125` बनाम `625`), तो कौन जीतता है?',
      },
      back: {
        en: '**Cube (`125` = $5^3$)** ALWAYS outranks Square (`625` = $25^2$).',
        hi: '**घन (`125` = $5^3$)** हमेशा वर्ग (`625` = $25^2$) से अधिक प्राथमिकता रखता है।',
      },
    },
    {
      front: {
        en: 'Between Direct `×k` and `×k ± c` (e.g., `8 : 12 :: 6 : ?` → `9` vs `8`), which wins?',
        hi: 'सीधे `×k` और मिश्रित `×k ± c` में (`8 : 12 :: 6 : ?` → `9` बनाम `8`) कौन जीतता है?',
      },
      back: {
        en: '**Direct Multiplication (`8 × 1.5 = 12 ⇒ 6 × 1.5 = 9`)** beats `×2 − 4 = 8`.',
        hi: '**सीधा गुणा (`8 × 1.5 = 12 ⇒ 6 × 1.5 = 9`)**, `×2 − 4 = 8` से हमेशा ऊपर रहता है।',
      },
    },
    {
      front: {
        en: 'Why are options mandatory in `4 : 9 :: 25 : ?`?',
        hi: '`4 : 9 :: 25 : ?` जैसे प्रश्नों में विकल्प क्यों अनिवार्य हैं?',
      },
      back: {
        en: 'Because 5 valid answers exist (`49` Prime², `126` Cube+1, `36` Square, `51` ×2+1, `30` +5) — pick the highest-priority answer present in options.',
        hi: 'क्योंकि इससे 5 सही उत्तर निकलते हैं (`49` अभाज्य², `126` घन+1, `36` वर्ग, `51` ×2+1, `30` +5) — विकल्प में मौजूद सर्वोच्च प्राथमिकता चुनें।',
      },
    },
    {
      front: {
        en: 'What is the Option-Fallback Rule (`16 : 4 :: 9 : ?` with options `4, 25, 1, 2`)?',
        hi: 'विकल्प अनुपलब्धता नियम (`16 : 4 :: 9 : ?`, विकल्प `4, 25, 1, 2`) क्या है?',
      },
      back: {
        en: 'Since `3` ($4^2:4 :: 3^2:3$) is absent from options, drop to $4^2:2^2 :: 3^2:1^2 \\Rightarrow \\mathbf{1}$.',
        hi: 'चूँकि `3` ($4^2:4 :: 3^2:3$) विकल्प में नहीं है, इसलिए $4^2:2^2 :: 3^2:1^2 \\Rightarrow \\mathbf{1}$ चुनें।',
      },
    },
    {
      front: {
        en: 'When should Illogical Digit Rules (`63 : 9`, `365 : 90`, `47 : 65`) be applied?',
        hi: 'अतार्किक अंक नियम (`63 : 9`, `365 : 90`, `47 : 65`) कब लगाने चाहिए?',
      },
      back: {
        en: 'ONLY as the **last resort (#5)** when all logical rules (#1–#4) fail or yield answers absent from options.',
        hi: '**केवल अंतिम विकल्प (#5)** के रूप में — जब #1 से #4 तक के सभी तार्किक नियम असफल हों या विकल्प में न हों।',
      },
    },
  ],
};
