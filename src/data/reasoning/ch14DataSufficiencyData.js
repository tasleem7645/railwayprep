/**
 * RailwayPrep PRO — Reasoning Mastery Notes
 * Chapter 14: Data Sufficiency (आंकड़े पर्याप्तता)
 * Track: Syllogism, Venn & Critical Reasoning
 */

export const CH14_DATA_SUFFICIENCY_DATA = {
  id: 'reasoning-ch14-data-sufficiency',
  chapterNumber: 14,
  trackId: 'track_syllogism_critical',
  labKey: 'syllogism_venn_critical',
  pyqHits: 162,
  hero: {
    imageUrl: '/reasoning-notes/track-syllogism-critical.webp',
    caption: {
      en: 'Ch 14 Master Playbook: 4-Step Golden Sequence, 5-Option Matrix, Target-Gender Lock & Multiple-Value Elimination.',
      hi: 'अध्याय 14 मास्टर नोट्स: 4-चरणीय परीक्षण क्रम, 5-विकल्प मैट्रिक्स, लिंग जांच व एकाधिक-उत्तर जाल से बचाव।',
    },
  },
  title: {
    en: 'Ch 14: Data Sufficiency (4-Step Sequence & Ambiguity Elimination)',
    hi: 'अध्याय 14: आंकड़े पर्याप्तता (4-चरणीय परीक्षण व संदिग्धता नियम)',
  },
  subtitle: {
    en: 'Check I alone → Check II alone (erase I!) → Combine ONLY if both fail. Determine uniqueness, not unnecessary calculation.',
    hi: 'केवल I जांचें → केवल II जांचें (I को भूलकर!) → दोनों असफल हों तभी जोड़ें। सटीक एकल उत्तर की निश्चितता पहचानें।',
  },
  weightageBars: [
    {
      label: { en: '4-Step Golden Workflow, 5-Option Matrix & Core Traps', hi: '4-चरणीय परीक्षण नियम, 5-विकल्प मैट्रिक्स व मुख्य जाल' },
      pct: 25,
      targetSectionId: 'mod-1-ds-workflow-traps',
      targetPyqTypeId: 'all',
    },
    {
      label: { en: 'Type 1: Blood Relations DS (Target Gender & Either-Or)', hi: 'टाइप 1: रक्त संबंध DS (लक्ष्य व्यक्ति का लिंग व या तो-या)' },
      pct: 25,
      targetSectionId: 'mod-2-ds-blood-relations',
      targetPyqTypeId: 'type-1-ds-blood-relations',
    },
    {
      label: { en: 'Type 2: Coding-Decoding DS (Word Cancellation Rule)', hi: 'टाइप 2: कूट लेखन DS (शब्द-कटाव व शेष जोड़ी नियम)' },
      pct: 25,
      targetSectionId: 'mod-3-ds-coding-decoding',
      targetPyqTypeId: 'type-2-ds-coding-decoding',
    },
    {
      label: { en: 'Type 3: Number, Arithmetic & Rank-Comparison DS', hi: 'टाइप 3: संख्या, अंकगणित व क्रम-तुलना DS (RRB ALP ट्रेंड)' },
      pct: 25,
      targetSectionId: 'mod-4-ds-number-comparison',
      targetPyqTypeId: 'type-3-ds-number-comparison',
    },
  ],
  quickRevision60Sec: [
    {
      title: { en: '1. 4-Step Golden Testing Sequence', hi: '1. 4-चरणीय गोल्डन परीक्षण क्रम' },
      targetSectionId: 'mod-1-ds-workflow-traps',
      points: {
        en: '• **Step 1**: Test **Statement I alone** (completely ignore II).\n• **Step 2**: Test **Statement II alone** (erase everything from I!).\n• **Step 3**: Both work alone → **Either I or II**; only one works → **Only I / Only II**.\n• **Step 4**: Combine **I + II ONLY** if neither works alone.',
        hi: '• **चरण 1**: **केवल कथन I** जांचें (II को बिल्कुल न देखें)।\n• **चरण 2**: **केवल कथन II** जांचें (I की जानकारी दिमाग से मिटा दें!)।\n• **चरण 3**: दोनों अलग-अलग सफल → **या तो I या II**; एक सफल → **केवल I / केवल II**।\n• **चरण 4**: दोनों अकेले असफल हों **तभी I + II मिलाकर** देखें।',
      },
    },
    {
      title: { en: '2. Unique Answer vs Ambiguity Rule', hi: '2. एकल निश्चित उत्तर बनाम संदिग्धता नियम' },
      targetSectionId: 'mod-1-ds-workflow-traps',
      points: {
        en: '• Sufficient = **Exactly ONE** definite, unambiguous answer.\n• `2+ possibilities` (e.g. `{15, 24, 33, 42, 51, 60}`, Brother OR Sister, `lo` OR `pe`) = **NOT Sufficient (✗)**.\n• In **Either I or II**, I giving *Brother* and II giving *Nephew* is **100% valid**!',
        hi: '• पर्याप्त = **केवल एक** निश्चित, असंदिग्ध उत्तर।\n• `2+ संभावनाएँ` (जैसे `{15,24,33,42,51,60}`, भाई या बहन, `lo` या `pe`) = **अपर्याप्त (✗)**।\n• **या तो I या II** में I से *भाई* और II से *भतीजा* आए तो भी दोनों स्वतंत्र रूप से पर्याप्त हैं!',
      },
    },
    {
      title: { en: '3. Blood Relations & Coding DS Shortcuts', hi: '3. रक्त संबंध व कोडिंग DS शॉर्टकट' },
      targetSectionId: 'mod-2-ds-blood-relations',
      points: {
        en: '• **Blood DS (`How is A related to B?`)**: Check **target person `A`’s gender** first! Missing gender of `A` → instant `✗`.\n• **Coding DS**: Single 2+ word equation (`How are = nee tin`) is ALWAYS `✗`. For a 3-word line, at least **2 words** must cancel out!',
        hi: '• **रक्त संबंध (`A, B से कैसे संबंधित?`)**: पहले **लक्ष्य व्यक्ति `A` का लिंग** जांचें! `A` का लिंग अज्ञात → सीधा `✗`।\n• **कोडिंग DS**: 2+ शब्दों वाला अकेला समीकरण (`How are = nee tin`) हमेशा `✗`। 3 शब्दों में कम से कम **2 शब्द** कटना अनिवार्य!',
      },
    },
    {
      title: { en: '4. Option Numbering & RRB CBT Alert', hi: '4. विकल्प क्रमांक व RRB CBT चेतावनी' },
      targetSectionId: 'mod-4-ds-number-comparison',
      points: {
        en: '• Standard 5 options vary: some exams swap **Option 4 (`Both`)** and **Option 5 (`Neither`)**, or **Option 3** and **Option 4**.\n• RRB ALP CBT-1/2 often gives **4 shuffled options** (no Either-Or): always read the exact option text before clicking!',
        hi: '• मानक 5 विकल्प बदल सकते हैं: कई परीक्षाएँ **विकल्प 4 (`दोनों`)** व **विकल्प 5 (`कोई नहीं`)** आपस में बदल देती हैं।\n• RRB ALP CBT-1/2 में अक्सर **4 शफ़ल्ड विकल्प** आते हैं — हमेशा विकल्प का पूरा वाक्य पढ़कर टिक करें!',
      },
    },
  ],
  flowchart: {
    title: { en: 'Data Sufficiency 4-Step Elimination Flowchart', hi: 'आंकड़े पर्याप्तता: 4-चरणीय निर्णय फ़्लोचार्ट' },
    subtitle: { en: 'Never combine I & II prematurely — follow the exact isolation pipeline', hi: 'I और II को समय से पहले न जोड़ें — क्रमबद्ध पृथक्करण प्रक्रिया अपनाएँ' },
    rootLabel: { en: 'START: Read Question Target (Exact Value / Relation / Code / Rank Needed)', hi: 'प्रारंभ: प्रश्न का लक्ष्य पहचानें (क्या निश्चित मान/संबंध/कोड/क्रम चाहिए?)' },
    nodes: [
      {
        id: 'ds-f1',
        step: 'STEP 1 & 2',
        trigger: { en: 'Test I alone (✓/✗), then erase I and test II alone (✓/✗)', hi: 'पहले केवल I (✓/✗), फिर I को मिटाकर केवल II (✓/✗) जांचें' },
        action: { en: 'If I=✓ & II=✗ → Only I; if I=✗ & II=✓ → Only II; if BOTH ✓ → Either I or II', hi: 'I=✓, II=✗ → केवल I; I=✗, II=✓ → केवल II; दोनों ✓ → या तो I या II' },
        formulaChip: { en: 'Stop here if either ✓!', hi: 'कोई भी एक ✓ हो तो यहीं रुकें!' },
        targetSectionId: 'mod-1-ds-workflow-traps',
        targetPyqTypeId: 'all',
        tone: 'saffron',
      },
      {
        id: 'ds-f2',
        step: 'TYPE 1 (BLOOD)',
        trigger: { en: 'Asks "How is X related to Y?" in Blood Relations DS', hi: 'रक्त संबंध में "X, Y से कैसे संबंधित है?" पूछे' },
        action: { en: 'Verify X’s gender is fixed (unless gender-neutral) + exact path to Y', hi: 'X का लिंग निश्चित होना (सिवाय लिंग-तटस्थ संबंध के) और Y से सीधा लिंक जांचें' },
        formulaChip: { en: 'Unknown Gender = ✗ (2 options)', hi: 'अज्ञात लिंग = ✗ (2 विकल्प)' },
        targetSectionId: 'mod-2-ds-blood-relations',
        targetPyqTypeId: 'type-1-ds-blood-relations',
        tone: 'emerald',
      },
      {
        id: 'ds-f3',
        step: 'TYPE 2 (CODING)',
        trigger: { en: 'Asks code for 1 word from coded phrase equations', hi: 'वाक्य कूट समीकरणों से किसी 1 शब्द का कोड पूछे' },
        action: { en: 'Cancel common words across equations; 2 uncancelled words = ambiguous (✗)', hi: 'समीकरणों में उभयनिष्ठ शब्द काटें; 2 बचे शब्द = अस्पष्ट (✗)' },
        formulaChip: { en: '1 equation (≥2 words) = Always ✗', hi: '1 समीकरण (≥2 शब्द) = सदैव ✗' },
        targetSectionId: 'mod-3-ds-coding-decoding',
        targetPyqTypeId: 'type-2-ds-coding-decoding',
        tone: 'sky',
      },
      {
        id: 'ds-f4',
        step: 'STEP 4 (I + II)',
        trigger: { en: 'Both I=✗ and II=✗ alone (Numbers / Height / Age / Queue)', hi: 'जब I और II दोनों अकेले ✗ हों (संख्या / ऊँचाई / आयु / पंक्ति)' },
        action: { en: 'Combine I + II: Single intersection value → Both sufficient; 2+ remain → Neither', hi: 'I + II जोड़ें: एक उभयनिष्ठ मान → दोनों पर्याप्त; 2+ बचें → दोनों अपर्याप्त' },
        formulaChip: { en: 'Set(I) ∩ Set(II) = {1 item}?', hi: 'Set(I) ∩ Set(II) = {1 उत्तर}?' },
        targetSectionId: 'mod-4-ds-number-comparison',
        targetPyqTypeId: 'type-3-ds-number-comparison',
        tone: 'violet',
      },
    ],
  },
  decisionMatrix: {
    title: { en: 'Data Sufficiency Exam-Hall Decision Matrix', hi: 'आंकड़े पर्याप्तता — परीक्षा हॉल निर्णय मैट्रिक्स' },
    rows: [
      {
        trigger: { en: 'Testing Statement II right after Statement I', hi: 'कथन I के तुरंत बाद कथन II की जांच करते समय' },
        firstCheck: { en: 'Mentally erase every fact from Statement I before reading II.', hi: 'कथन II पढ़ने से पहले कथन I का हर तथ्य दिमाग से पूरी तरह मिटा दें।' },
        avoid: { en: 'Data Contamination: carrying I’s relation/equation into standalone II check.', hi: 'डेटा मिश्रण: अकेले II को जांचते समय I की जानकारी साथ जोड़ लेना।' },
      },
      {
        trigger: { en: 'Statement I gives Answer X; Statement II gives Answer Y (X ≠ Y)', hi: 'कथन I से उत्तर X मिले और कथन II से उत्तर Y (X ≠ Y)' },
        firstCheck: { en: 'Check if each statement independently yields ONE definite answer.', hi: 'जांचें कि क्या प्रत्येक कथन अपने-आप में एक निश्चित उत्तर दे रहा है।' },
        avoid: { en: 'Rejecting "Either I or II" merely because I gives Brother and II gives Nephew.', hi: 'I से भाई व II से भतीजा मिलने पर "या तो I या II" को गलत समझ बैठना।' },
      },
      {
        trigger: { en: '2+ candidate values, 2 uncancelled code words, or unknown gender', hi: '2+ संभावित मान, 2 शेष कोड शब्द, या लक्ष्य व्यक्ति का अज्ञात लिंग' },
        firstCheck: { en: 'Mark statement INSUFFICIENT (✗) immediately — do not guess.', hi: 'कथन को तुरंत अपर्याप्त (✗) मानें — कोई अनुमान न लगाएँ।' },
        avoid: { en: 'Assuming first listed value or guessing gender from Indian/English names.', hi: 'सूची की पहली संख्या मान लेना या नाम से व्यक्ति का लिंग मान लेना।' },
      },
      {
        trigger: { en: 'Neither Statement I nor Statement II works alone', hi: 'जब न तो I अकेले पर्याप्त हो और न ही II अकेले पर्याप्त हो' },
        firstCheck: { en: 'Combine I + II and check if intersection narrows down to exactly 1 answer.', hi: 'I + II को मिलाएं और देखें कि क्या उभयनिष्ठ उत्तर ठीक 1 बचता है।' },
        avoid: { en: 'Skipping Step 4 or forgetting that missing elements (`I, L` unmentioned) still fail.', hi: 'चरण 4 छोड़ना या यह भूलना कि अज्ञात तत्व (जैसे `I, L`) बचने पर भी दोनों अपर्याप्त रहते हैं।' },
      },
      {
        trigger: { en: 'Marking the final OMR / CBT option button', hi: 'अंतिम OMR / CBT विकल्प पर क्लिक करने से पहले' },
        firstCheck: { en: 'Read exact option wording — check if Both vs Neither or 3 vs 4 are swapped.', hi: 'विकल्पों की सटीक भाषा पढ़ें — देखें कि "दोनों" और "कोई नहीं" का क्रम बदला तो नहीं है।' },
        avoid: { en: 'Blindly clicking Option D/E from memory without verifying numbering.', hi: 'विकल्पों का क्रम पढ़े बिना याददाश्त से सीधे D या E टिक कर देना।' },
      },
    ],
  },
  trapAlerts: [
    {
      title: { en: 'Trap 1: Multiple Possibilities Trap (सबसे बड़ा जाल)', hi: 'जाल 1: एकाधिक संभावनाएँ (एक से अधिक उत्तर)' },
      detail: {
        en: 'A statement is **NOT sufficient** if 2+ answers remain possible: e.g. `Sum of digits = 6` (`{15,24,33,42,51,60}`), `A` could be Brother **OR** Sister, or `human` could be `lo` **OR** `pe`.',
        hi: 'यदि 2 या अधिक उत्तर संभव हों तो कथन **अपर्याप्त** होता है: जैसे `अंकों का योग = 6` (`{15,24,33,42,51,60}`), `A` भाई **या** बहन हो सकता है, या `human` = `lo` **या** `pe`।',
      },
    },
    {
      title: { en: 'Trap 2: "Either I or II" Independent Truth Trap', hi: 'जाल 2: "या तो I या II" में अलग-अलग उत्तर वैध' },
      detail: {
        en: 'In **Either I or II**, Statement I alone may yield **Brother** while Statement II alone yields **Nephew**. Both are independently sufficient because each produces 1 definite answer on its own!',
        hi: '**या तो I या II** विकल्प में कथन I अकेले **भाई** दे सकता है और कथन II अकेले **भतीजा** — दोनों ही स्वतंत्र रूप से पर्याप्त हैं क्योंकि दोनों से 1 निश्चित उत्तर मिला!',
      },
    },
    {
      title: { en: 'Trap 3: Data Contamination Across Statements', hi: 'जाल 3: कथन I का डेटा कथन II में मिला देना' },
      detail: {
        en: 'When testing Statement II alone, mentally delete Statement I. Carrying over `A = male` or `are = hee` from I into II creates false sufficiency!',
        hi: 'केवल कथन II जांचते समय कथन I को पूरी तरह भूल जाएं। I से मिला `A = पुरुष` या `are = hee` दिमाग में II के साथ जोड़ने से उत्तर गलत हो जाता है!',
      },
    },
    {
      title: { en: 'Trap 4: Option Numbering & 4-Option CBT Shift', hi: 'जाल 4: विकल्प क्रमांक अदला-बदली व 4-विकल्प CBT' },
      detail: {
        en: 'Some papers put **"Both together needed"** at Option 4 and **"Neither sufficient"** at Option 5 (or vice versa), while RRB ALP CBT uses 4 shuffled options. Always read option text!',
        hi: 'कुछ परीक्षाओं में **"दोनों आवश्यक"** विकल्प 4 और **"दोनों अपर्याप्त"** विकल्प 5 पर होता है (या उल्टा), वहीं RRB ALP CBT में 4 शफ़ल्ड विकल्प आते हैं। हमेशा विकल्प पढ़ें!',
      },
    },
  ],
  sections: [
    {
      id: 'mod-1-ds-workflow-traps',
      number: '14.1',
      shortLabel: '14.1 4-Step Filter',
      pyqTypeId: 'all',
      title: {
        en: 'Module 1: 4-Step Golden Sequence, 5-Option Matrix & Core Traps',
        hi: 'मॉड्यूल 1: 4-चरणीय गोल्डन परीक्षण, 5-विकल्प मैट्रिक्स व मुख्य जाल',
      },
      summaryTag: {
        en: 'Sufficiency = Single Definite Answer • I Alone → II Alone → Combine Only if Both Fail',
        hi: 'पर्याप्तता = केवल 1 निश्चित उत्तर • केवल I → केवल II → दोनों असफल तभी जोड़ें',
      },
      boardCards: [
        {
          id: 'c14-1-1',
          title: {
            en: '1. What "Sufficient" Actually Means & 4-Step Golden Sequence',
            hi: '1. "पर्याप्त" का वास्तविक अर्थ और 4-चरणीय गोल्डन परीक्षण क्रम',
          },
          formula: 'Step 1: I alone → Step 2: II alone (Ignore I!) → Step 3: Only I / Only II / Either → Step 4: I + II ONLY if both fail',
          points: [
            {
              en: 'In Data Sufficiency, you do **not** always need to compute a final number just for calculation’s sake — you only decide **which statement(s) yield ONE definite, unambiguous answer**.',
              hi: 'आंकड़े पर्याप्तता में केवल गणना करना उद्देश्य नहीं है; आपको तय करना है कि **कौन-सा/कौन-से कथन एक अकेला, निश्चित और असंदिग्ध उत्तर देते हैं**।',
            },
            {
              en: '**Step 1 (I alone)**: Completely hide Statement II. Does I produce exactly 1 answer? (✓ / ✗)',
              hi: '**चरण 1 (केवल I)**: कथन II को पूरी तरह छुपाएं। क्या I से ठीक 1 निश्चित उत्तर मिलता है? (✓ / ✗)',
            },
            {
              en: '**Step 2 (II alone)**: Erase all data learned from I! Test II alone. Does II produce exactly 1 answer? (✓ / ✗)',
              hi: '**चरण 2 (केवल II)**: I से मिली हर बात मिटा दें! अकेले II को जांचें — क्या II से ठीक 1 निश्चित उत्तर मिलता है? (✓ / ✗)',
            },
            {
              en: '**Step 3 & 4 (Outcome vs Combine)**: `I✓, II✗` → **Only I**; `I✗, II✓` → **Only II**; `I✓, II✓` → **Either I or II**. Combine **I + II ONLY when both are ✗**: unique result → **Both together**; 2+ results → **Neither sufficient**.',
              hi: '**चरण 3 व 4**: `I✓, II✗` → **केवल I**; `I✗, II✓` → **केवल II**; `I✓, II✓` → **या तो I या II**। **दोनों ✗ होने पर ही I + II जोड़ें**: 1 उत्तर → **दोनों एक साथ**; 2+ संभावनाएँ → **दोनों अपर्याप्त**।',
            },
          ],
          trap: {
            en: 'Never jump straight to `I + II` before testing II alone — you will miss **Only II** and **Either I or II** answers!',
            hi: 'अकेले II की जांच किए बिना कभी सीधे `I + II` पर न जाएं — वरना **केवल II** या **या तो I या II** वाले प्रश्न गलत हो जाएंगे!',
          },
        },
        {
          id: 'c14-1-2',
          title: {
            en: '2. Option Numbering Warning & Uniqueness Filter',
            hi: '2. विकल्प क्रमांक चेतावनी और एकल-उत्तर नियम',
          },
          formula: '1 Possible Answer = Sufficient (✓)   |   ≥ 2 Possible Answers = Insufficient (✗)',
          points: [
            {
              en: 'Even a **Yes/No** question (e.g., *"Is x > 10?"*) is sufficient if a statement gives a definite **"NO"** (e.g., `x = 4`), because **"No"** is one definite answer. It fails ONLY if it allows *"Yes sometimes, No sometimes"*!',
              hi: '**हाँ/नहीं** वाले प्रश्न में यदि कथन से निश्चित **"नहीं"** उत्तर मिले, तो वह भी **पर्याप्त (✓)** है! कथन तभी असफल होता है जब वह *"कभी हाँ, कभी नहीं"* छोड़े।',
            },
            {
              en: 'Always inspect the exam’s instruction block: some exams place **Both together** as Option 4 and **Neither sufficient** as Option 5 (or swap 3 and 4), while RRB ALP CBT uses 4 shuffled options.',
              hi: 'हमेशा निर्देश ध्यान से पढ़ें: कई परीक्षाएँ **दोनों आवश्यक** को विकल्प 4 व **दोनों अपर्याप्त** को विकल्प 5 रखती हैं (या उल्टा), जबकि RRB ALP CBT में 4 शफ़ल्ड विकल्प आते हैं।',
            },
          ],
          example: {
            title: { en: 'Mini-Check: Why "Sum of 2 digits = 6" fails alone while "x+y=6, x−y=0" succeeds together', hi: 'मिनी-उदाहरण: क्यों "अंकों का योग = 6" अकेले असफल पर "x+y=6, x−y=0" साथ में सफल' },
            basic: {
              en: 'I alone: `x + y = 6` allows `15, 24, 33, 42, 51, 60` (6 answers → **✗**).\nII alone: `x − y = 0` allows `11, 22, 33, ..., 99` (9 answers → **✗**).\nTogether: Only `33` satisfies both → **Both I & II sufficient**!',
              hi: 'केवल I: `15, 24, 33, 42, 51, 60` (6 उत्तर → **✗**)।\nकेवल II: `11, 22, 33, ..., 99` (9 उत्तर → **✗**)।\nदोनों मिलाकर: केवल `33` बचता है → **दोनों एक साथ पर्याप्त**!',
            },
            smart: {
              en: 'Count degrees of freedom: **2 unknowns (`x, y`)** need **2 independent equations** → `1` eqn = `✗`, `2` independent eqns = **Both ✓** in 2 seconds!',
              hi: '2 अज्ञात अंक (`x, y`) के लिए **2 स्वतंत्र समीकरण** चाहिए → `1` समीकरण = `✗`, `2` स्वतंत्र समीकरण = **दोनों आवश्यक ✓**!',
            },
          },
        },
      ],
    },
    {
      id: 'mod-2-ds-blood-relations',
      number: '14.2',
      shortLabel: '14.2 Blood DS',
      pyqTypeId: 'type-1-ds-blood-relations',
      title: {
        en: 'Module 2: Blood Relations DS — Target-Gender Lock & Either-Or Truth',
        hi: 'मॉड्यूल 2: रक्त संबंध DS — लक्ष्य व्यक्ति का लिंग व "या तो I या II" नियम',
      },
      summaryTag: {
        en: 'Target Person Gender Mandatory • Non-Target Gender May Be Unknown • Either-Or Can Differ',
        hi: 'जिसका संबंध पूछा उसका लिंग अनिवार्य • दूसरे व्यक्ति का लिंग अज्ञात चल सकता है',
      },
      boardCards: [
        {
          id: 'c14-2-1',
          title: {
            en: '1. Target-Person Gender Rule (`How is A related to B?`)',
            hi: '1. लक्ष्य व्यक्ति के लिंग की पहचान (`A, B से कैसे संबंधित है?`)',
          },
          formula: 'Ask: "How is A related to B?" ⇒ A’s Gender MUST be Known! (B’s gender optional)',
          points: [
            {
              en: 'If the question asks **"How is A related to B?"**, `A` is the subject whose relation name (`Son/Daughter`, `Brother/Sister`, `Nephew/Niece`) depends on **`A`’s gender**!',
              hi: 'जब प्रश्न पूछे **"A, B से कैसे संबंधित है?"**, तो `A` का संबंध (`पुत्र/पुत्री`, `भाई/बहन`, `भतीजा/भतीजी`) तय करने हेतु **`A` का लिंग** ज्ञात होना अनिवार्य है!',
            },
            {
              en: 'You do **NOT** necessarily need `B`’s gender: if `A` is son of `C` (`B`’s sister), then whether `B` is male or female, `A` is definitively **Nephew** (`भांजा`) of `B`!',
              hi: 'यहाँ `B` का लिंग जानना जरूरी **नहीं** है: यदि `A`, `B` की बहन `C` का पुत्र है, तो `B` पुरुष हो या महिला — `A` निश्चित रूप से **भांजा (Nephew)** ही रहेगा!',
            },
            {
              en: 'In **Either I or II**, I and II do NOT need to give the same relation word: I giving *Brother* and II giving *Nephew* still makes **Either I or II** correct!',
              hi: '**या तो I या II** में दोनों कथनों से एक ही शब्द आना जरूरी नहीं: I से *भाई* और II से *भतीजा* आए तो भी **या तो I या II** बिल्कुल सही है!',
            },
          ],
          trap: {
            en: 'Never assume gender from letters (`A, B, M, R`) or names unless explicitly stated as `son/brother/father/sister`!',
            hi: 'जब तक `पुत्र/भाई/पिता/बहन` स्पष्ट न लिखा हो, अक्षरों (`A, B, M, R`) या नाम से कभी लिंग न मानें!',
          },
          example: {
            title: { en: 'Mini-Check: "How is A related to B?" — I: A is son of B’s sister C | II: B is son of A’s father C', hi: 'मिनी-उदाहरण: I में A = बहन C का पुत्र | II में B = A के पिता C का पुत्र' },
            basic: {
              en: 'In I: `A` is male (`son`) and C is `B`’s sister → `A` is **Nephew** of `B` (✓).\nIn II: `C` is father of `A`, `B` is son of `C`, so `A` can be **Brother OR Sister** of `B` (2 options → ✗).',
              hi: 'I में: `A` पुरुष (`पुत्र`) व `C`, `B` की बहन → `A`, `B` का **भांजा** है (✓)।\nII में: `A` का लिंग अज्ञात होने से `A` **भाई या बहन** कुछ भी हो सकता है (2 संभावनाएँ → ✗)।',
            },
            smart: {
              en: 'Check `A`’s gender tag first: I has `A = son (+)` **✓**; II only tags `B = son (+)` leaving `A = ?` **✗** → instant **Only I**!',
              hi: 'सीधे `A` का लिंग देखें: I में `A = पुत्र (+)` **✓**; II में केवल `B = पुत्र` है पर `A = ?` **✗** → सीधे **केवल I**!',
            },
          },
        },
      ],
    },
    {
      id: 'mod-3-ds-coding-decoding',
      number: '14.3',
      shortLabel: '14.3 Coding DS',
      pyqTypeId: 'type-2-ds-coding-decoding',
      title: {
        en: 'Module 3: Coding-Decoding DS — Word Cancellation & Uncancelled Pair Trap',
        hi: 'मॉड्यूल 3: कूट लेखन DS — उभयनिष्ठ कटाव व शेष जोड़ी जाल',
      },
      summaryTag: {
        en: '1 Equation ≥ 2 Words = Never Sufficient • N-Word Sentence Needs (N−1) Cancellations',
        hi: '2+ शब्दों का 1 समीकरण सदैव अपर्याप्त • 3-शब्द वाक्य में ≥ 2 कटाव अनिवार्य',
      },
      boardCards: [
        {
          id: 'c14-3-1',
          title: {
            en: '1. Word-Cancellation Rule in Fictitious Language Coding DS',
            hi: '1. काल्पनिक भाषा कोडिंग DS में उभयनिष्ठ शब्द-कटाव नियम',
          },
          formula: '3-Word Sentence: Needs ≥ 2 words eliminated/shared | 2 Remaining Words = Ambiguous (✗)',
          points: [
            {
              en: '**Rule 1 (Single Equation Rule)**: A single equation with 2+ words (e.g. `How are = nee tin`) can NEVER isolate 1 word because order is NOT positional unless stated.',
              hi: '**नियम 1 (एकल समीकरण)**: 2 या अधिक शब्दों वाला अकेला समीकरण (जैसे `How are = nee tin`) कभी 1 शब्द का पक्का कोड नहीं बता सकता।',
            },
            {
              en: '**Rule 2 (Exact Overlap Check)**: When two equations share **ONLY the target word** (e.g. `How they = po ki` & `how go = po le`), the common code (`po`) uniquely locks `how = po`!',
              hi: '**नियम 2 (सीधा मिलान)**: यदि दो समीकरणों में **केवल लक्ष्य शब्द** उभयनिष्ठ हो (`How they = po ki` व `how go = po le`), तो साझा कोड `po` तुरंत पक्का हो जाता है!',
            },
            {
              en: '**Rule 3 (Remaining-Pair Trap)**: In `human are birds = hee lo pe` + `are you mad = hee pa ta`, only `are = hee` cancels out, leaving `human birds` ↔ `lo pe` (2 choices for `human` → **Neither sufficient**!).',
              hi: '**नियम 3 (शेष जोड़ी जाल)**: `human are birds = hee lo pe` व `are you mad = hee pa ta` में सिर्फ `are = hee` कटता है; `human birds` के लिए `lo pe` दो विकल्प बचते हैं → **दोनों अपर्याप्त**!',
            },
          ],
          example: {
            title: { en: 'Mini-Check: Find code for "human" from I (`human are birds = hee lo pe`) & II (`are you mad = hee pa ta`)', hi: 'मिनी-उदाहरण: I (`human are birds = hee lo pe`) व II (`are you mad = hee pa ta`) से "human" का कूट' },
            basic: {
              en: 'I alone: 3 codes possible (`hee/lo/pe`) → **✗**.\nII alone: `human` missing → **✗**.\nI + II: Only `are = hee` cancels; `human` = `lo` OR `pe` → **Neither sufficient (✗)**.',
              hi: 'केवल I: 3 विकल्प (`hee/lo/pe`) → **✗**।\nकेवल II: `human` है ही नहीं → **✗**।\nI + II: सिर्फ `are = hee` कटा; `human` = `lo` या `pe` → **दोनों अपर्याप्त (✗)**।',
            },
            smart: {
              en: 'Target is in a **3-word** line; other line shares only **1** non-target word (`are`). Since `3 − 1 = 2` remain, instant **Neither sufficient** in 2 seconds!',
              hi: '**3-शब्द** की पंक्ति से केवल **1** शब्द (`are`) कटा → `3 − 1 = 2` शब्द शेष ⇒ बिना पेन चलाए **दोनों अपर्याप्त**!',
            },
          },
        },
      ],
    },
    {
      id: 'mod-4-ds-number-comparison',
      number: '14.4',
      shortLabel: '14.4 Number/Rank DS',
      pyqTypeId: 'type-3-ds-number-comparison',
      title: {
        en: 'Module 4: Number, Arithmetic & Rank-Comparison DS (RRB ALP Pattern)',
        hi: 'मॉड्यूल 4: संख्या, अंकगणित व क्रम-तुलना DS (RRB ALP नवीनतम पैटर्न)',
      },
      summaryTag: {
        en: 'Set Intersection {33} • Exact-Count Clues ("Taller than ONLY 2") • Missing Elements Trap',
        hi: 'समुच्चय प्रतिच्छेदन {33} • "केवल 2 से बड़ा" सटीक क्रम नियम • अज्ञात तत्व जाल',
      },
      boardCards: [
        {
          id: 'c14-4-1',
          title: {
            en: '1. Number Set-Intersection & Exact-Count Ranking Logic',
            hi: '1. संख्या समुच्चय-प्रतिच्छेदन और सटीक-संख्या क्रम तर्क',
          },
          formula: 'Number DS: Set(I) ∩ Set(II) = {Unique}   |   Rank DS: "Taller than ONLY k" ⇒ Fixed Position (k+1 from bottom)',
          points: [
            {
              en: '**Two-Digit Number DS**: Treat each digit condition as a candidate set. `Sum = 6` gives `{15,24,33,42,51,60}`; `Diff = 0` gives `{11,22,33,...,99}`. Only their intersection `{33}` gives a single number!',
              hi: '**दो-अंकीय संख्या DS**: हर कथन के संभावित मान लिखें — `योग = 6` (`{15,24,33,42,51,60}`) व `अंतर = 0` (`{11,22,33,...,99}`) दोनों मिलकर केवल `{33}` देते हैं!',
            },
            {
              en: '**RRB ALP Exact-Count Clue (`taller than only 2`)**: If among 5 poles, `K` is taller than **only two** poles, and `O < W < K`, those two lower slots are **100% locked** by `O` (shortest) and `W` — you don’t even need the remaining two poles!',
              hi: '**RRB ALP सटीक-संख्या संकेत (`केवल 2 से लंबा`)**: यदि 5 खंभों में `K` **केवल दो** से लंबा है और `O < W < K`, तो वे नीचे के दोनों स्थान पक्के `O` (सबसे छोटा) व `W` से भर जाते हैं — बाकी 2 की जरूरत ही नहीं!',
            },
            {
              en: '**Missing-Element Trap**: If a question asks for the **tallest/oldest among 5 items**, and combined statements leave 1 item completely disconnected (e.g., `Dhiraj > Bhavesh > Amit` without `Chandan`, or `N > I > C` and `H > L` with no link between `{N}` and `{H}`), then **Both together are NOT sufficient**!',
              hi: '**अज्ञात-तत्व जाल**: यदि 5 व्यक्तियों/खंभों में सबसे लंबा पूछे और दो अलग श्रृंखलाएँ आपस में न जुड़ें (जैसे `N > I > C` और `H > L`), तो `N` व `H` में कौन बड़ा है यह तय नहीं हो सकता → **दोनों अपर्याप्त**!',
            },
          ],
          example: {
            title: { en: 'RRB ALP CBT-1 Pattern: 5 poles W,O,K,G,Y — Shortest? I: K taller than ONLY 2; O < W < K | II: G > Y', hi: 'RRB ALP पैटर्न: 5 पोल W,O,K,G,Y में सबसे छोटा? I: K केवल 2 से लंबा, O < W < K | II: G > Y' },
            basic: {
              en: 'From I alone: `_ < _ < K < _ < _` and `O < W < K` ⇒ positions 1 & 2 MUST be `O` and `W` ⇒ **`O` is shortest** (✓).\nFrom II alone: `G > Y` tells nothing about `W, O, K` (✗).',
              hi: 'केवल I से: `_ < _ < K < _ < _` और `O < W < K` ⇒ नीचे के दोनों स्थान `O` व `W` होंगे ⇒ **`O` सबसे छोटा** (✓)।\nकेवल II से: `G > Y` से कुछ स्पष्ट नहीं (✗)।',
            },
            smart: {
              en: '"Taller than ONLY 2" puts a hard ceiling of 2 slots below `K`. Finding 2 poles `< K` (`O < W < K`) instantly seals `O` as #1 shortest → **Only I**!',
              hi: '"केवल 2 से लंबा" का अर्थ `K` के नीचे ठीक 2 स्थान हैं; `O < W < K` मिलते ही `O` सबसे छोटा पक्का → **केवल I पर्याप्त**!',
            },
          },
        },
      ],
    },
  ],
  typeWiseGroups: [
    {
      typeId: 'type-1-ds-blood-relations',
      typeNumber: 1,
      title: { en: 'Type 1A: Blood Relations Data Sufficiency', hi: 'टाइप 1A: रक्त संबंध — आंकड़े पर्याप्तता' },
      conceptHint: {
        en: 'Check target person’s gender first; remember "Either I or II" allows different definite relations!',
        hi: 'लक्ष्य व्यक्ति का लिंग पहले देखें; "या तो I या II" में I व II अलग-अलग पक्के रिश्ते दे सकते हैं!',
      },
      questionIds: ['ch14-q1', 'ch14-q2'],
    },
    {
      typeId: 'type-2-ds-coding-decoding',
      typeNumber: 2,
      title: { en: 'Type 1B: Coding-Decoding Data Sufficiency', hi: 'टाइप 1B: कूट लेखन — आंकड़े पर्याप्तता' },
      conceptHint: {
        en: 'A single multi-word line never suffices; for N words, at least (N − 1) words must cancel out.',
        hi: 'अकेला बहु-शब्द समीकरण अपर्याप्त होता है; N-शब्द वाक्य से कम से कम (N−1) शब्द कटना आवश्यक है।',
      },
      questionIds: ['ch14-q3', 'ch14-q4'],
    },
    {
      typeId: 'type-3-ds-number-comparison',
      typeNumber: 3,
      title: { en: 'Type 1C: Number, Arithmetic & Rank-Comparison DS', hi: 'टाइप 1C: संख्या, अंकगणित व क्रम-तुलना — आंकड़े पर्याप्तता' },
      conceptHint: {
        en: 'Verify unique intersection (`{33}`) for numbers and full-chain closure or "ONLY k" slots for rank DS.',
        hi: 'संख्या में एकल प्रतिच्छेदन (`{33}`) और क्रम-तुलना में पूर्ण श्रृंखला या "केवल k" लॉक देखें।',
      },
      questionIds: ['ch14-q5', 'ch14-q6', 'ch14-q7'],
    },
  ],
  pyqBank: [
    {
      id: 'ch14-q1',
      examTag: 'Concept Mastery • Type 1A (Blood DS)',
      level: 'level1_basic',
      question: {
        en: 'How is A related to B?\nStatements:\nI. A is son of C, who is sister of B.\nII. B is a son of C, who is the father of A.',
        hi: "'A', 'B' से कैसे संबंधित है?\nकथन:\nI. A, C का पुत्र है, जो कि B की बहन है।\nII. B, C का पुत्र है, जो कि A का पिता है।",
      },
      options: {
        en: [
          'Data in Statement I alone is sufficient, while Statement II alone is not sufficient.',
          'Data in Statement II alone is sufficient, while Statement I alone is not sufficient.',
          'Data either in Statement I alone OR in Statement II alone is sufficient.',
          'Data in both Statements I and II together are necessary to answer.',
          'Data in both Statements I and II together are NOT sufficient to answer.',
        ],
        hi: [
          'केवल कथन I में दिया गया डेटा प्रश्न का उत्तर देने के लिए पर्याप्त है जबकि कथन II पर्याप्त नहीं है।',
          'केवल कथन II में दिया गया डेटा प्रश्न का उत्तर देने के लिए पर्याप्त है जबकि कथन I पर्याप्त नहीं है।',
          'अकेले कथन I या अकेले कथन II दोनों में से कोई एक प्रश्न का उत्तर देने के लिए पर्याप्त है।',
          'प्रश्न का उत्तर देने के लिए दोनों कथनों I और II की एक साथ आवश्यकता है।',
          'दोनों कथनों I और II को मिलाकर भी प्रश्न का उत्तर नहीं दिया जा सकता।',
        ],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Blood Relations DS • Missing Gender Trap', hi: 'रक्त संबंध DS • अज्ञात लिंग जाल' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Check I alone**: `C` is female (`sister of B`), and `A` is male (`son of C`). Even though `B`’s gender is unknown, `A` is the son of `B`’s sister ⇒ **`A` is definitively Nephew (भांजा) of `B`** → **Sufficient (✓)**.\n• **Check II alone**: `C` is father of `A`, and `B` is son of `C`. Both `A` and `B` are children of `C`, but **`A`’s gender is unknown** ⇒ `A` can be either **Brother OR Sister** of `B` (2 possibilities) → **Not sufficient (✗)**.',
              hi: '• **केवल I जांचें**: `C` महिला है (`B की बहन`), और `A` पुरुष है (`C का पुत्र`)। भले ही `B` का लिंग न पता हो, `A`, `B` की बहन का पुत्र है ⇒ **`A` निश्चित रूप से `B` का भांजा है** → **पर्याप्त (✓)**।\n• **केवल II जांचें**: `C`, `A` का पिता है और `B`, `C` का पुत्र है, परंतु **`A` का लिंग अज्ञात** है ⇒ `A`, `B` का **भाई या बहन** कुछ भी हो सकता है → **अपर्याप्त (✗)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Question asks `"How is A related..."` ⇒ Check **`A`’s gender** first! Statement I gives `A = son (+)` **✓**; Statement II leaves `A`’s gender blank **✗** ⇒ straight **Only I sufficient**!',
              hi: 'लक्ष्य व्यक्ति **`A` का लिंग** पहले देखें! कथन I में `A = पुत्र (+)` पक्का है **✓**; कथन II में `A` का लिंग अज्ञात है **✗** ⇒ सीधे **केवल I पर्याप्त**!',
            },
          },
        ],
        trap: {
          en: 'Do NOT mark I insufficient just because `B`’s gender is unknown — "Nephew" depends on `A`’s gender, not `B`’s!',
          hi: '`B` का लिंग अज्ञात देखकर I को गलत न मानें — "भांजा" केवल `A` के लिंग पर निर्भर करता है!',
        },
        takeaway: {
          en: 'In "How is X related to Y?", X’s gender is mandatory while Y’s gender rarely changes X’s relationship label (except spouse/siblings in Hindi terms).',
          hi: '"X, Y से कैसे संबंधित?" में X का लिंग ज्ञात होना अनिवार्य है; लिंग अज्ञात हो तो 2 उत्तर बनते हैं।',
        },
      },
    },
    {
      id: 'ch14-q2',
      examTag: 'Concept Mastery • Type 1A (Blood DS)',
      level: 'level2_mod',
      question: {
        en: 'How is M related to R?\nStatements:\nI. M is son of P and brother of R.\nII. M is son of P, who is brother of R.',
        hi: 'M का R से कैसे संबंध है?\nकथन:\nI. M, P का बेटा है और R का भाई है।\nII. M, P का बेटा है जो कि R का भाई है।',
      },
      options: {
        en: [
          'Data in Statement I alone is sufficient, while Statement II alone is not sufficient.',
          'Data in Statement II alone is sufficient, while Statement I alone is not sufficient.',
          'Data either in Statement I alone OR in Statement II alone is sufficient.',
          'Data in both Statements I and II together are necessary to answer.',
          'Data in both Statements I and II together are NOT sufficient to answer.',
        ],
        hi: [
          'केवल कथन I में दिया गया डेटा प्रश्न का उत्तर देने के लिए पर्याप्त है जबकि कथन II पर्याप्त नहीं है।',
          'केवल कथन II में दिया गया डेटा प्रश्न का उत्तर देने के लिए पर्याप्त है जबकि कथन I पर्याप्त नहीं है।',
          'अकेले कथन I या अकेले कथन II दोनों में से कोई एक प्रश्न का उत्तर देने के लिए पर्याप्त है।',
          'प्रश्न का उत्तर देने के लिए दोनों कथनों I और II की एक साथ आवश्यकता है।',
          'दोनों कथनों I और II को मिलाकर भी प्रश्न का उत्तर नहीं दिया जा सकता।',
        ],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Blood Relations DS • Independent Either-Or', hi: 'रक्त संबंध DS • स्वतंत्र या तो-या' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Check I alone**: `M` is male (`son of P`) and explicitly stated as `brother of R` ⇒ Definite relation: **`M` is Brother of `R`** → **Sufficient (✓)**.\n• **Check II alone** (erase I!): Here `"who"` refers to `P`. So `P` is male (`brother of R`) and `M` is `son of P` ⇒ `M` is the son of `R`’s brother ⇒ Definite relation: **`M` is Nephew (भतीजा) of `R`** → **Sufficient (✓)**.',
              hi: '• **केवल I जांचें**: `M` पुरुष (`P का बेटा`) और सीधे `R का भाई` है ⇒ पक्का उत्तर: **`M, R का भाई है`** → **पर्याप्त (✓)**।\n• **केवल II जांचें** (I को भूलकर!): `"जो कि"` `P` के लिए है, अतः `P`, `R` का भाई है और `M`, `P` का बेटा है ⇒ पक्का उत्तर: **`M, R का भतीजा है`** → **पर्याप्त (✓)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Check independence: I gives 1 definite answer (**Brother** `✓`); II independently gives 1 definite answer (**Nephew** `✓`). Different answers do NOT disqualify **Either I or II**!',
              hi: 'दोनों स्वतंत्र जांच: I से 1 पक्का उत्तर (**भाई** `✓`) और II से 1 पक्का उत्तर (**भतीजा** `✓`)। उत्तर अलग होने पर भी **या तो I या II** ही सही होता है!',
            },
          },
        ],
        trap: {
          en: 'Biggest trap: thinking I and II "contradict" each other because one yields Brother and the other yields Nephew — in DS, each statement is tested in its own isolated universe!',
          hi: 'यह गलती न करें कि I से भाई व II से भतीजा मिलने पर कथन विरोधाभासी हैं — DS में दोनों कथन अलग-अलग दुनिया में जांचे जाते हैं!',
        },
        takeaway: {
          en: 'Notice "and" (`और` → connects to `M`) vs "who" (`जो कि` → connects to nearest preceding person `P`).',
          hi: '`"और"` (`M` से जुड़ता है) बनाम `"जो कि"` (`P` से जुड़ता है) का अंतर ध्यान रखें।',
        },
      },
    },
    {
      id: 'ch14-q3',
      examTag: 'Concept Mastery • Type 1B (Coding DS)',
      level: 'level1_basic',
      question: {
        en: "What is the code for 'How'?\nStatements:\nI. 'How are' is coded as 'nee tin'.\nII. 'How they' is coded as 'po ki' and 'how go' is coded as 'po le'.",
        hi: "'How' के लिए कूट क्या है?\nकथन:\nI. 'How are' को 'nee tin' लिखा जाता है।\nII. 'How they' को 'po ki' तथा 'how go' को 'po le' लिखा जाता है।",
      },
      options: {
        en: [
          'Data in Statement I alone is sufficient, while Statement II alone is not sufficient.',
          'Data in Statement II alone is sufficient, while Statement I alone is not sufficient.',
          'Data either in Statement I alone OR in Statement II alone is sufficient.',
          'Data in both Statements I and II together are necessary to answer.',
          'Data in both Statements I and II together are NOT sufficient to answer.',
        ],
        hi: [
          'केवल कथन I में दिया गया डेटा प्रश्न का उत्तर देने के लिए पर्याप्त है जबकि कथन II पर्याप्त नहीं है।',
          'केवल कथन II में दिया गया डेटा प्रश्न का उत्तर देने के लिए पर्याप्त है जबकि कथन I पर्याप्त नहीं है।',
          'अकेले कथन I या अकेले कथन II दोनों में से कोई एक प्रश्न का उत्तर देने के लिए पर्याप्त है।',
          'प्रश्न का उत्तर देने के लिए दोनों कथनों I और II की एक साथ आवश्यकता है।',
          'दोनों कथनों I और II को मिलाकर भी प्रश्न का उत्तर नहीं दिया जा सकता।',
        ],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Coding-Decoding DS • Single vs Dual Equation', hi: 'कूट लेखन DS • एकल बनाम दोहरा समीकरण' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: "• **Check I alone**: Two words (`How`, `are`) and two codes (`nee`, `tin`) in one equation — cannot determine whether `How = nee` or `How = tin` → **Not sufficient (✗)**.\n• **Check II alone**: Comparing `'How they = po ki'` and `'how go = po le'`, the ONLY common word on the left is `'how'` and the ONLY common code on the right is `'po'` ⇒ **`How = po`** uniquely → **Sufficient (✓)**.",
              hi: "• **केवल I जांचें**: एक ही समीकरण में 2 शब्द (`How, are`) व 2 कोड (`nee, tin`) हैं — तय नहीं कि `How` क्या है → **अपर्याप्त (✗)**।\n• **केवल II जांचें**: `'How they = po ki'` व `'how go = po le'` में बाईं ओर एकमात्र उभयनिष्ठ शब्द `'how'` और दाईं ओर एकमात्र उभयनिष्ठ कोड `'po'` है ⇒ **`How = po`** पक्का → **पर्याप्त (✓)**।",
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: "A single 2-word code line (`I`) is ALWAYS **✗**. Statement II provides 2 sub-equations sharing **only** `'how'` and `'po'` → **Only II sufficient** in 2 seconds!",
              hi: "2 शब्दों वाला अकेला समीकरण (`I`) हमेशा **✗** होता है। कथन II में दो समीकरणों का एकमात्र साझा शब्द `'how'` (`= po`) है → **केवल II पर्याप्त**!",
            },
          },
        ],
        trap: {
          en: 'Never assume first word = first code (`How = nee`) in mixed-word substitution coding unless positional order is explicitly stated.',
          hi: 'जब तक क्रमवार कोडिंग न लिखी हो, कभी `पहला शब्द = पहला कोड` मानने की गलती न करें!',
        },
        takeaway: {
          en: 'To isolate 1 word, you need either 2 equations inside one statement or a second statement that cancels all other words.',
          hi: '1 शब्द का पक्का कूट निकालने के लिए कम से कम 2 समीकरणों का आपसी कटाव जरूरी है।',
        },
      },
    },
    {
      id: 'ch14-q4',
      examTag: 'Concept Mastery • Type 1B (Coding DS)',
      level: 'level2_mod',
      question: {
        en: "What is the code for 'human'?\nStatements:\nI. 'human are birds' is coded as 'hee lo pe'.\nII. 'are you mad' is coded as 'hee pa ta'.",
        hi: "'human' के लिए कूट क्या है?\nकथन:\nI. 'human are birds' का कूट 'hee lo pe' है।\nII. 'are you mad' का कूट 'hee pa ta' है।",
      },
      options: {
        en: [
          'Data in Statement I alone is sufficient, while Statement II alone is not sufficient.',
          'Data in Statement II alone is sufficient, while Statement I alone is not sufficient.',
          'Data either in Statement I alone OR in Statement II alone is sufficient.',
          'Data in both Statements I and II together are necessary to answer.',
          'Data in both Statements I and II together are NOT sufficient to answer.',
        ],
        hi: [
          'केवल कथन I में दिया गया डेटा प्रश्न का उत्तर देने के लिए पर्याप्त है जबकि कथन II पर्याप्त नहीं है।',
          'केवल कथन II में दिया गया डेटा प्रश्न का उत्तर देने के लिए पर्याप्त है जबकि कथन I पर्याप्त नहीं है।',
          'अकेले कथन I या अकेले कथन II दोनों में से कोई एक प्रश्न का उत्तर देने के लिए पर्याप्त है।',
          'प्रश्न का उत्तर देने के लिए दोनों कथनों I और II की एक साथ आवश्यकता है।',
          'दोनों कथनों I और II को मिलाकर भी प्रश्न का उत्तर नहीं दिया जा सकता।',
        ],
      },
      correctIndex: 4,
      solution: {
        pyqType: { en: 'Coding-Decoding DS • Uncancelled Pair Trap', hi: 'कूट लेखन DS • शेष जोड़ी जाल' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Check I alone**: 3 words (`human, are, birds`), 3 codes (`hee, lo, pe`) → 3 choices (**✗**).\n• **Check II alone**: `human` does not even appear in II (**✗**).\n• **Combine I + II**: Only `are` matches on the left and `hee` on the right ⇒ `are = hee`. Remaining `human birds` map ambiguously to `lo pe`. Thus `human` could be `lo` OR `pe` (**2 possibilities → ✗**).',
              hi: '• **केवल I जांचें**: 3 शब्द (`human, are, birds`) और 3 कोड (`hee, lo, pe`) → 3 संभावनाएँ (**✗**)।\n• **केवल II जांचें**: II में `human` शब्द ही नहीं है (**✗**)।\n• **I + II मिलाएं**: दोनों में केवल `are = hee` कटता है। शेष `human birds` के लिए `lo pe` बचते हैं — यानी `human` = `lo` या `pe` (**2 संभावनाएँ → ✗**)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'In a **3-word** sentence, isolating `human` needs **at least 2 of the 3 words** to cancel out. Here only **1** word (`are`) cancels (`3 − 1 = 2` left) ⇒ instant **Neither sufficient**!',
              hi: '**3-शब्द** के वाक्य में से 1 शब्द अलग करने हेतु कम से कम **2 शब्द** कटने चाहिए। यहाँ केवल **1** शब्द (`are`) कटा (`3 − 1 = 2` बचे) ⇒ सीधे **दोनों अपर्याप्त**!',
            },
          },
        ],
        trap: {
          en: 'Finding `are = hee` gives a false sense of progress — always verify whether the remaining target word is reduced to 1 code or still stuck in a pair!',
          hi: '`are = hee` मिल जाने से यह न समझ लें कि उत्तर आ गया — हमेशा देखें कि लक्ष्य शब्द अकेला बचा है या जोड़ी में!',
        },
        takeaway: {
          en: 'Count rule: `Words − Cancelled Words = 1` is required for unique coding sufficiency.',
          hi: 'नियम: `कुल शब्द − कटे शब्द = 1` होने पर ही कोड निश्चित होता है।',
        },
      },
    },
    {
      id: 'ch14-q5',
      examTag: 'Concept Mastery • Type 1C (Number DS)',
      level: 'level1_basic',
      question: {
        en: 'What is the two-digit number?\nStatements:\nI. Sum of the two digits = 6.\nII. Difference of the two digits = 0.',
        hi: 'दो अंकों की संख्या क्या है?\nकथन:\nI. दोनों अंकों का योग = 6 है।\nII. दोनों अंकों का अंतर = 0 है।',
      },
      options: {
        en: [
          'Data in Statement I alone is sufficient, while Statement II alone is not sufficient.',
          'Data in Statement II alone is sufficient, while Statement I alone is not sufficient.',
          'Data either in Statement I alone OR in Statement II alone is sufficient.',
          'Data in both Statements I and II together are necessary to answer.',
          'Data in both Statements I and II together are NOT sufficient to answer.',
        ],
        hi: [
          'केवल कथन I में दिया गया डेटा प्रश्न का उत्तर देने के लिए पर्याप्त है जबकि कथन II पर्याप्त नहीं है।',
          'केवल कथन II में दिया गया डेटा प्रश्न का उत्तर देने के लिए पर्याप्त है जबकि कथन I पर्याप्त नहीं है।',
          'अकेले कथन I या अकेले कथन II दोनों में से कोई एक प्रश्न का उत्तर देने के लिए पर्याप्त है।',
          'प्रश्न का उत्तर देने के लिए दोनों कथनों I और II की एक साथ आवश्यकता है।',
          'दोनों कथनों I और II को मिलाकर भी प्रश्न का उत्तर नहीं दिया जा सकता।',
        ],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Number DS • Set Intersection', hi: 'संख्या DS • समुच्चय प्रतिच्छेदन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Check I alone**: Two-digit numbers with digit sum 6 = `{15, 24, 33, 42, 51, 60}` (6 possibilities → **✗**).\n• **Check II alone**: Two-digit numbers with digit difference 0 = `{11, 22, 33, 44, 55, 66, 77, 88, 99}` (9 possibilities → **✗**).\n• **Combine I + II**: Intersection of both sets = **`{33}`** (unique single number! → **✓**).',
              hi: '• **केवल I जांचें**: अंकों का योग 6 वाली दो-अंकीय संख्याएँ = `{15, 24, 33, 42, 51, 60}` (6 विकल्प → **✗**)।\n• **केवल II जांचें**: अंकों का अंतर 0 वाली संख्याएँ = `{11, 22, 33, 44, 55, 66, 77, 88, 99}` (9 विकल्प → **✗**)।\n• **I + II मिलाएं**: दोनों समुच्चयों का एकमात्र उभयनिष्ठ मान = **`{33}`** (निश्चित एकल संख्या! → **✓**)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Linear equation pair: `x + y = 6` and `x − y = 0` ⇒ `2x = 6` ⇒ `x = y = 3` ⇒ **`33`** uniquely! Two independent linear equations for 2 digits = **Both I & II together sufficient**.',
              hi: 'रैखिक समीकरण युग्म: `x + y = 6` व `x − y = 0` ⇒ `2x = 6` ⇒ `x = y = 3` ⇒ **`33`** निश्चित! 2 अज्ञात अंकों के लिए 2 स्वतंत्र समीकरण = **दोनों एक साथ पर्याप्त**।',
            },
          },
        ],
        trap: {
          en: 'Careful when difference is NON-ZERO (e.g. `diff = 2` with `sum = 6` gives BOTH `24` and `42` → insufficient unless order of digits is specified!). Here `diff = 0` avoids reversal ambiguity (`33` reverses to `33`)!',
          hi: 'सावधान: यदि अंतर शून्य न हो (जैसे `अंतर = 2, योग = 6`), तो `24` और `42` दो संख्याएँ बनती हैं (अपर्याप्त!)। यहाँ `अंतर = 0` होने से केवल `33` ही संभव है!',
        },
        takeaway: {
          en: 'Always test whether reversing the two digits creates a second valid candidate (`24` vs `42`).',
          hi: 'दो-अंकीय संख्या वाले प्रश्नों में हमेशा जांचें कि अंक पलटने पर दूसरी वैध संख्या तो नहीं बन रही!',
        },
      },
    },
    {
      id: 'ch14-q6',
      examTag: 'RRB ALP PYQ • Type 1C (Comparison DS)',
      level: 'level2_mod',
      question: {
        en: 'Among 5 poles W, O, K, G and Y, each having a different height, which pole is the shortest?\nStatements:\n(I) K is taller than only two poles. W is shorter than K and O is shorter than W.\n(II) G is taller than Y.',
        hi: '5 पोल W, O, K, G और Y में से प्रत्येक की लंबाई अलग-अलग है, तो कौन-सा पोल सबसे छोटा है?\nकथन:\n(I) K केवल दो पोल से लंबा है। W, K से छोटा है और O, W से छोटा है।\n(II) G, Y से लंबा है।',
      },
      options: {
        en: [
          'Data in Statement I alone is sufficient to answer the question while data in Statement II is not',
          'Data in Statement II alone is sufficient to answer the question while data in Statement I is not',
          'Both statements I and II together are NOT sufficient to answer the question',
          'Both statements I and II together (and not statement I alone or statement II alone) are sufficient to answer the question',
        ],
        hi: [
          'अकेले कथन I में दी गई जानकारी प्रश्न का उत्तर देने के लिए पर्याप्त है जबकि कथन II में दी गई जानकारी पर्याप्त नहीं है।',
          'अकेले कथन II में दी गई जानकारी प्रश्न का उत्तर देने के लिए पर्याप्त है जबकि कथन I में दी गई जानकारी पर्याप्त नहीं है।',
          'कथन I और II दोनों संयुक्त रूप से प्रश्न का उत्तर देने के लिए पर्याप्त नहीं हैं।',
          'कथन I और II दोनों संयुक्त रूप से (अकेले कथन I या अकेले कथन II नहीं) प्रश्न का उत्तर देने के लिए पर्याप्त हैं।',
        ],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Comparison DS • Exact-Count Position Lock', hi: 'क्रम-तुलना DS • सटीक स्थान लॉक' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Check I alone**: Since `K` is taller than **only two** poles, exactly 2 poles lie below `K`: `(1) < (2) < K < (4) < (5)`. Also `W < K` and `O < W`, which forces `O < W < K` into those exact 2 lower slots ⇒ **`O` is definitively the shortest pole** → **Sufficient (✓)**.\n• **Check II alone**: `G > Y` leaves `W, O, K` unknown → **Not sufficient (✗)**.',
              hi: '• **केवल I जांचें**: `K` **केवल दो** पोल से लंबा है, अर्थात नीचे ठीक 2 स्थान हैं: `(1) < (2) < K < (4) < (5)`। चूँकि `O < W < K` है, ये दोनों निचले स्थान `O` और `W` ही हैं ⇒ **`O` निश्चित रूप से सबसे छोटा पोल है** → **पर्याप्त (✓)**।\n• **केवल II जांचें**: `G > Y` से बाकी तीन का पता नहीं चलता → **अपर्याप्त (✗)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Keyword `"ONLY two"` locks `K` at rank 3 from bottom; `O < W < K` fills both lower spots ⇒ **`O` = #1 shortest** without needing `G` or `Y` at all → **Only Statement I sufficient**!',
              hi: '`"केवल दो"` शब्द `K` के नीचे ठीक 2 स्थान फिक्स करता है; `O < W < K` से दोनों स्थान भर गए ⇒ `G, Y` की जरूरत ही नहीं → **केवल I पर्याप्त**!',
            },
          },
        ],
        trap: {
          en: 'Don’t reject Statement I just because `G` and `Y` are missing — when `K` is taller than **only 2**, `G` and `Y` must both be taller than `K`!',
          hi: '`G` और `Y` न दिखने पर कथन I को अपर्याप्त न समझें — `K` केवल 2 से लंबा है तो `G, Y` स्वतः `K` से ऊपर चले जाते हैं!',
        },
        takeaway: {
          en: 'Phrases like "taller than ONLY k items" or "shorter than ONLY k items" are powerful sufficiency triggers.',
          hi: '"केवल k वस्तुओं से लंबा/छोटा" जैसे वाक्यांश अक्सर अकेले ही निश्चित क्रम तय कर देते हैं।',
        },
      },
    },
    {
      id: 'ch14-q7',
      examTag: 'RRB ALP PYQ • Type 1C (Comparison DS)',
      level: 'level3_hard',
      question: {
        en: 'Four people – Amit, Bhavesh, Chandan, and Dhiraj – are of different ages. Who is the oldest?\nStatements:\n(I) Bhavesh is older than Amit but younger than Dhiraj.\n(II) Chandan is younger than Dhiraj but older than Amit.',
        hi: 'चार व्यक्ति – अमित, भावेश, चंदन और धीरज – भिन्न-भिन्न आयु के हैं। इनमें सबसे बड़ा कौन है?\nकथन:\n(I) भावेश अमित से बड़ा है लेकिन धीरज से छोटा है।\n(II) चंदन धीरज से छोटा है लेकिन अमित से बड़ा है।',
      },
      options: {
        en: [
          'Data in both statements I and II together are NOT sufficient to answer the question',
          'Data in Statement II alone is sufficient to answer the question while data in Statement I is not',
          'Data in both statements I and II together (and not statement I alone or statement II alone) are sufficient to answer the question',
          'Data in Statement I alone is sufficient to answer the question while data in Statement II is not',
        ],
        hi: [
          'कथन I और II दोनों में मिलाकर दी गई जानकारी भी प्रश्न का उत्तर देने के लिए पर्याप्त नहीं है।',
          'केवल कथन II में दी गई जानकारी प्रश्न का उत्तर देने के लिए पर्याप्त है जबकि कथन I में दी गई जानकारी पर्याप्त नहीं है।',
          'कथन I और II दोनों में दी गई जानकारी (केवल कथन I या केवल कथन II में नहीं) प्रश्न का उत्तर देने के लिए पर्याप्त है।',
          'केवल कथन I में दी गई जानकारी प्रश्न का उत्तर देने के लिए पर्याप्त है जबकि कथन II में दी गई जानकारी पर्याप्त नहीं है।',
        ],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Comparison DS • Common Extremum Closure', hi: 'क्रम-तुलना DS • उभयनिष्ठ शीर्ष व्यक्ति' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Check I alone**: `Dhiraj > Bhavesh > Amit`. `Chandan` is missing (could be oldest!) → **Not sufficient (✗)**.\n• **Check II alone**: `Dhiraj > Chandan > Amit`. `Bhavesh` is missing (could be oldest!) → **Not sufficient (✗)**.\n• **Combine I + II**: Dhiraj is older than Bhavesh, Chandan, AND Amit (`Dhiraj > {Bhavesh, Chandan} > Amit`) ⇒ **Dhiraj is definitively the oldest** (even though Bhavesh vs Chandan order is unknown!) → **Both I & II together sufficient (✓)**.',
              hi: '• **केवल I जांचें**: `धीरज > भावेश > अमित` (चंदन अज्ञात, सबसे बड़ा हो सकता है!) → **अपर्याप्त (✗)**।\n• **केवल II जांचें**: `धीरज > चंदन > अमित` (भावेश अज्ञात!) → **अपर्याप्त (✗)**।\n• **I + II मिलाएं**: धीरज, भावेश, चंदन और अमित तीनों से बड़ा है ⇒ **धीरज निश्चित रूप से सबसे बड़ा है** (भले ही भावेश-चंदन का आपसी क्रम पता न हो!) → **दोनों एक साथ पर्याप्त (✓)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Question ONLY asks **"Who is the oldest?"** — NOT full rank! Together, Dhiraj beats all other 3 people (`> Bhavesh`, `> Chandan`, `> Amit`) ⇒ **Both I & II together sufficient**!',
              hi: 'प्रश्न सिर्फ **"सबसे बड़ा कौन?"** पूछ रहा है (पूरा क्रम नहीं!)। मिलाकर धीरज बाकी तीनों से बड़ा सिद्ध होता है ⇒ **दोनों एक साथ पर्याप्त**!',
            },
          },
        ],
        trap: {
          en: 'Huge trap: rejecting I + II because Bhavesh vs Chandan’s exact middle order (`2nd` vs `3rd`) is unknown — you only needed the **1st (oldest)** person!',
          hi: 'सबसे बड़ा जाल: भावेश और चंदन का बीच वाला क्रम न मिलने पर "दोनों अपर्याप्त" मान लेना — यहाँ सिर्फ **सबसे बड़ा (शीर्ष)** व्यक्ति पूछा गया था!',
        },
        takeaway: {
          en: 'Always match sufficiency strictly to what is asked: finding the max/min does NOT require ordering the middle elements.',
          hi: 'प्रश्नानुसार आवश्यकता जांचें — सबसे बड़ा या सबसे छोटा बताने हेतु मध्य के क्रम की जरूरत नहीं होती।',
        },
      },
    },
  ],
  tables: [
    {
      id: 't1',
      title: { en: 'Table 14.1: Standard 5-Option Data Sufficiency Decision Matrix', hi: 'तालिका 14.1: मानक 5-विकल्प आंकड़े पर्याप्तता निर्णय मैट्रिक्स' },
      headers: {
        en: ['Option Code', 'I Alone', 'II Alone', 'Combined (I+II)', 'Standard Meaning (Verify Exam Numbering!)'],
        hi: ['विकल्प कोड', 'केवल I', 'केवल II', 'मिलाकर (I+II)', 'मानक अर्थ (परीक्षा निर्देश अवश्य पढ़ें!)'],
      },
      rows: [
        [
          { en: 'Option 1', hi: 'विकल्प 1' },
          { en: '✓', hi: '✓' },
          { en: '✗', hi: '✗' },
          { en: '—', hi: '—' },
          { en: 'Data in Statement I alone is sufficient, while Statement II alone is not sufficient.', hi: 'केवल कथन I प्रश्न का उत्तर देने के लिए पर्याप्त है जबकि कथन II पर्याप्त नहीं है।' },
        ],
        [
          { en: 'Option 2', hi: 'विकल्प 2' },
          { en: '✗', hi: '✗' },
          { en: '✓', hi: '✓' },
          { en: '—', hi: '—' },
          { en: 'Data in Statement II alone is sufficient, while Statement I alone is not sufficient.', hi: 'केवल कथन II प्रश्न का उत्तर देने के लिए पर्याप्त है जबकि कथन I पर्याप्त नहीं है।' },
        ],
        [
          { en: 'Option 3', hi: 'विकल्प 3' },
          { en: '✓', hi: '✓' },
          { en: '✓', hi: '✓' },
          { en: '—', hi: '—' },
          { en: 'Data either in Statement I alone OR in Statement II alone is sufficient.', hi: 'अकेले-अकेले दोनों (I या II) प्रश्न का उत्तर देने के लिए पर्याप्त हैं।' },
        ],
        [
          { en: 'Option 4', hi: 'विकल्प 4' },
          { en: '✗', hi: '✗' },
          { en: '✗', hi: '✗' },
          { en: '✓', hi: '✓' },
          { en: 'Data in both Statements I and II together are necessary/sufficient to answer.', hi: 'प्रश्न का उत्तर देने के लिए दोनों कथनों की एक साथ आवश्यकता होती है।' },
        ],
        [
          { en: 'Option 5', hi: 'विकल्प 5' },
          { en: '✗', hi: '✗' },
          { en: '✗', hi: '✗' },
          { en: '✗', hi: '✗' },
          { en: 'Data in both Statements I and II together are NOT sufficient to answer.', hi: 'दोनों कथनों को एक साथ मिला देने पर भी प्रश्न का उत्तर नहीं दे सकते।' },
        ],
      ],
    },
    {
      id: 't2',
      title: { en: 'Table 14.2: Topic-Wise Sufficiency vs Insufficiency Quick Audit', hi: 'तालिका 14.2: विषय-वार पर्याप्तता बनाम अपर्याप्तता त्वरित जांच' },
      headers: {
        en: ['Sub-Type', 'Sufficient (✓)', 'Insufficient Trap (✗)'],
        hi: ['उप-प्रकार', 'पर्याप्त (✓)', 'अपर्याप्त जाल (✗)'],
      },
      rows: [
        [
          { en: 'Blood Relations', hi: 'रक्त संबंध' },
          { en: 'Target person’s gender known + unbroken path (e.g. `A` = sister’s son = Nephew)', hi: 'लक्ष्य व्यक्ति का लिंग ज्ञात व सीधा संबंध पथ (`A` = बहन का पुत्र = भांजा)' },
          { en: 'Target person’s gender missing (`Brother OR Sister` = 2 choices)', hi: 'लक्ष्य व्यक्ति का लिंग अज्ञात (`भाई या बहन` = 2 संभावनाएँ)' },
        ],
        [
          { en: 'Coding-Decoding', hi: 'कूट लेखन' },
          { en: 'Target word uniquely isolated by comparing 2+ equations (`how = po`)', hi: '2+ समीकरणों के मिलान से लक्ष्य शब्द का 1 कोड अलग होना (`how = po`)' },
          { en: 'Single multi-word line (`How are = nee tin`), or 2 uncancelled words (`lo` or `pe`)', hi: 'अकेली बहु-शब्द पंक्ति या 2 बचे शब्द (`lo` या `pe`)' },
        ],
        [
          { en: 'Numbers & Algebra', hi: 'संख्या व बीजगणित' },
          { en: '2 independent equations for 2 digits giving `{33}` uniquely', hi: '2 अंकों हेतु 2 स्वतंत्र समीकरण जिनसे `{33}` एकल मान मिले' },
          { en: 'Single clue allowing multiple candidates (`{15, 24, 33, 42, 51, 60}`)', hi: 'एकल शर्त जिससे कई संख्याएँ बनें (`{15, 24, 33, 42, 51, 60}`)' },
        ],
        [
          { en: 'Height / Age Ranking', hi: 'ऊँचाई / आयु क्रम' },
          { en: '`"Taller than ONLY k"` lock or target item dominates/trails all others', hi: '`"केवल k से लंबा"` लॉक या लक्ष्य वस्तु सबसे ऊपर/नीचे पक्की हो' },
          { en: 'Disconnected chains or missing person who could beat the leader', hi: 'असंबंधित श्रृंखलाएँ या कोई अज्ञात व्यक्ति जो शीर्ष को पछाड़ सके' },
        ],
      ],
    },
  ],
  flashcards: [
    {
      front: { en: 'What is the exact 4-step testing order in Data Sufficiency?', hi: 'आंकड़े पर्याप्तता में 4-चरणीय परीक्षण क्रम क्या है?' },
      back: { en: '1. Test I alone → 2. Test II alone (erase I!) → 3. Check Only I / Only II / Either → 4. Combine I+II ONLY if both failed alone.', hi: '1. केवल I → 2. केवल II (I को भूलकर!) → 3. Only I / Only II / Either → 4. दोनों अकेले असफल तभी I+II जोड़ें।' },
    },
    {
      front: { en: 'If Statement I gives "Brother" and Statement II gives "Nephew", what is the answer?', hi: 'यदि कथन I से "भाई" और कथन II से "भतीजा" उत्तर आए तो सही विकल्प क्या होगा?' },
      back: { en: 'Either I or II alone is sufficient! Both yield a unique single answer independently.', hi: 'अकेले-अकेले दोनों (या तो I या II) पर्याप्त हैं! दोनों ने स्वतंत्र रूप से 1 निश्चित उत्तर दिया है।' },
    },
    {
      front: { en: 'When is a Blood Relations statement INSUFFICIENT for "How is A related to B?"', hi: '"A, B से कैसे संबंधित है?" में कथन कब अपर्याप्त होता है?' },
      back: { en: 'When A’s gender is unknown (allowing Brother OR Sister) or no path links A and B.', hi: 'जब A का लिंग अज्ञात हो (भाई या बहन दोनों संभव) या A और B के बीच संबंध न जुड़े।' },
    },
    {
      front: { en: 'Can a single line "How are = nee tin" ever tell the code for "How"?', hi: 'क्या अकेला समीकरण "How are = nee tin" कभी "How" का कूट बता सकता है?' },
      back: { en: 'NO! A single multi-word code equation without positional rules always leaves 2+ choices.', hi: 'नहीं! बिना क्रम नियम के 2+ शब्दों का अकेला समीकरण हमेशा 2 या अधिक विकल्प छोड़ता है।' },
    },
    {
      front: { en: 'In "Among 5 poles, K is taller than ONLY 2; O < W < K", is Statement I alone sufficient for shortest?', hi: '"5 पोल में K केवल 2 से लंबा है और O < W < K" — क्या सबसे छोटे के लिए केवल I पर्याप्त है?' },
      back: { en: 'YES! Only 2 slots exist below K, and O < W < K locks both ⇒ O is definitively shortest!', hi: 'हाँ! K के नीचे ठीक 2 स्थान हैं जिन्हें O < W < K भर देता है ⇒ O निश्चित रूप से सबसे छोटा है!' },
    },
    {
      front: { en: 'Why must you read the DS option block carefully in every exam?', hi: 'हर परीक्षा में DS के विकल्प ध्यान से पढ़ना क्यों अनिवार्य है?' },
      back: { en: 'Option 4 ("Both together") and Option 5 ("Neither sufficient") are frequently swapped, and RRB ALP CBT uses 4 shuffled options!', hi: 'अक्सर विकल्प 4 ("दोनों आवश्यक") और विकल्प 5 ("दोनों अपर्याप्त") आपस में बदल दिए जाते हैं, और RRB ALP CBT में 4 शफ़ल्ड विकल्प आते हैं!' },
    },
  ],
};
