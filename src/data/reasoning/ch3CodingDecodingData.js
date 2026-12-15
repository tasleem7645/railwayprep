/**
 * RailwayPrep PRO — Reasoning Mastery • Chapter 3
 * Coding & Decoding (Letter, Number, Mixed/Chinese, Substitution, New Bank Pattern & Binary)
 * Complete bilingual Smart Board notes + 2–3 curated worked PYQs per type.
 */

export const CH3_CODING_DECODING_DATA = {
  id: 'reasoning-ch3-coding-decoding',
  chapterNumber: 3,
  trackId: 'track_alphabet_coding',
  labKey: 'alphabet_coding',
  pyqHits: 1670,
  hero: {
    imageUrl: '/reasoning-notes/track-alphabet-coding.webp',
    caption: {
      en: 'Master Letter Coding (7 Patterns), Number & Alphametic Coding, Chinese/New Bank Mixed Coding, Means vs Is Called & Binary Coding.',
      hi: 'अक्षर कोडिंग (7 प्रकार), संख्या व अक्षरांक जोड़, चाइनीज़/नया बैंक पैटर्न, Means बनाम Is Called और बाइनरी कोडिंग का संपूर्ण निचोड़।',
    },
  },
  title: {
    en: 'Coding-Decoding (Letter, Opposite, Cross, Number, Mixed & Binary)',
    hi: 'कोडिंग एवं डिकोडिंग (अक्षर, विपरीत-27, क्रॉस, संख्या, मिश्रित व बाइनरी)',
  },
  subtitle: {
    en: '7 Concept Modules • 13 Opposite Pair Mnemonics • 6-Step Priority Ladder • 23 Curated Dual-Method Questions',
    hi: '7 स्मार्ट बोर्ड मॉड्यूल • 13 विपरीत जोड़ी ट्रिक्स • 6-चरणीय प्राथमिकता क्रम • 23 चयनित प्रश्न (बेसिक + शॉर्टकट ट्रिक)',
  },
  weightageBars: [
    {
      label: { en: 'Letter Coding (Position, Opposite-27, Forward, Reverse, Cross, Illogical)', hi: 'अक्षर कोडिंग (स्थान, विपरीत-27, सीधा, उल्टा, क्रॉस, कॉमन व अतार्किक)' },
      pct: 40,
      targetSectionId: 'mod-2-letter-part1',
      targetPyqTypeId: 'type-1-forward-reverse-cross',
    },
    {
      label: { en: 'Number Coding (Sum/Mul/Div/Opp Matrix, Vowel-Consonant, CV & Alphametic)', hi: 'संख्या कोडिंग (योग/गुणा/भाग/विपरीत, स्वर-व्यंजन व अक्षरांक जोड़)' },
      pct: 25,
      targetSectionId: 'mod-4-number-coding',
      targetPyqTypeId: 'type-4-number-coding',
    },
    {
      label: { en: 'Mixed Coding (Chinese Old Pattern & New Bank Letter+Num+Symbol)', hi: 'मिश्रित कोडिंग (चाइनीज़ पैटर्न व नया बैंक पैटर्न)' },
      pct: 22,
      targetSectionId: 'mod-5-mixed-coding',
      targetPyqTypeId: 'type-7-new-bank-pattern',
    },
    {
      label: { en: 'Substitution ("Means" vs "Is Called") & Binary Coding (0/1 & Symbols)', hi: 'प्रतिस्थापन ("का अर्थ" बनाम "कहा जाए") व बाइनरी कोडिंग' },
      pct: 13,
      targetSectionId: 'mod-6-substitution',
      targetPyqTypeId: 'type-8-binary-coding',
    },
  ],
  quickRevision60Sec: [
    {
      title: { en: '6-Step Letter Coding Priority & Opposite-27', hi: 'अक्षर कोडिंग जाँच प्राथमिकता व विपरीत-27 नियम' },
      targetSectionId: 'mod-1-foundation-priority',
      points: {
        en: '• **Check Order**: `1. Position (same letters)` → `2. Opposite (Sum=27)` → `3. Common` → `4. Forward` → `5. Reverse` → `6. Cross`.\n• **Opposite Rule**: `Rank(L) + Rank(Opp) = 27` | **Vowel Code**: `A=1, E=2, I=3, O=4, U=5`.\n• **Wrap Rule**: `> 26` ⇒ subtract `26` (`30 → 4 = D`) | `≤ 0` ⇒ add `26` (`1 − 3 = −2 → 24 = X`).',
        hi: '• **जाँच क्रम**: `1. स्थान` → `2. विपरीत (योग=27)` → `3. कॉमन` → `4. सीधा` → `5. उल्टा` → `6. क्रॉस`।\n• **विपरीत नियम**: `अक्षर मान + विपरीत मान = 27` | **स्वर कोड**: `A=1, E=2, I=3, O=4, U=5`।\n• **चक्रीय नियम**: `> 26` ⇒ `26 घटाएँ` | `≤ 0` ⇒ `26 जोड़ें`।',
      },
    },
    {
      title: { en: 'Number Coding Matrix & Cryptarithmetic', hi: 'संख्या कोडिंग मैट्रिक्स व अक्षरांक जोड़' },
      targetSectionId: 'mod-4-number-coding',
      points: {
        en: '• **6 Core Patterns**: `ΣRanks`, `Sum × n`, `Sum ÷ n`, `ΣOppRanks`, `(ΣOpp) × n ± c`, `(ΣOpp) ÷ n` (where `n` = constant, letters, vowels, or consonants).\n• **Mixed Digit/Letter**: Check `Vowel = 1..5` + `Consonant ± k`, or CV template (`Consonant = 5`).\n• **Alphametic (`WHOM+AMOD=AMEND`)**: Lock `Max Carry = 1` (`A=1`), units `M+D=D` (`M=0`), `W+1=10` (`W=9`).',
        hi: '• **6 मुख्य पैटर्न**: `योग`, `योग × n`, `योग ÷ n`, `विपरीत योग`, `विपरीत × n ± c`, `विपरीत ÷ n` (`n` = स्थिरांक या अक्षर/स्वर/व्यंजन संख्या)।\n• **मिश्रित कूट**: `स्वर = 1..5` व `व्यंजन ± k` या CV-खाँचा (`व्यंजन = 5`) जाँचें।\n• **अक्षरांक जोड़**: 2-संख्या जोड़ में अधिकतम हासिल = `1` मानकर शून्य/इकाई अंक लॉक करें।',
      },
    },
    {
      title: { en: 'Chinese, New Bank Pattern & Substitution Trap', hi: 'चाइनीज़, नया बैंक पैटर्न व प्रतिस्थापन जाल' },
      targetSectionId: 'mod-5-mixed-coding',
      points: {
        en: '• **Chinese Coding**: Cancel common words across lines — NEVER assume 1st word = 1st code; a **new word** MUST take an **unused code**!\n• **New Bank Pattern**: Match unique word lengths first to decode `[1st/Last letter ± 1]`, `[Total letters ± k]`, `[Length symbol]`.\n• **Substitution Trap**: **`"means"` (`अर्थ`)** = **Just Before** real answer | **`"is called"` (`कहा जाए`)** = **Just After** real answer!',
        hi: '• **चाइनीज़ कोडिंग**: कॉमन शब्द काटें (पहला शब्द = पहला कोड न मानें); **नए शब्द** के लिए **अप्रयुक्त कोड** चुनें!\n• **नया बैंक पैटर्न**: अद्वितीय शब्द-लंबाई से पहला/अंतिम अक्षर, अक्षर संख्या व प्रतीक नियम तुरंत पकड़ें।\n• **प्रतिस्थापन जाल**: **`"अर्थ/मतलब है (means)"`** = वास्तविक उत्तर के **ठीक पहले वाला** | **`"कहा जाए (is called)"`** = **ठीक बाद वाला**!',
      },
    },
    {
      title: { en: 'Binary Coding Powers (Base-2 & Symbols)', hi: 'बाइनरी कोडिंग (2 की घातें एवं प्रतीक)' },
      targetSectionId: 'mod-7-binary',
      points: {
        en: '• Write powers right-to-left above bits: **`... 64  32  16  8  4  2  1`** (`0` and `1` only).\n• Sum weights wherever bit = `1` (e.g., `11101 = 16+8+4+1 = 29`; `111011 = 32+16+8+2+1 = 59`).\n• **Symbol Binary**: Replace `* = 1, . = 0`, perform arithmetic (`7 × 3 = 21`), convert back (`10101 = *.*.*`).',
        hi: '• दाएँ से बाएँ 2 की घातें लिखें: **`... 64  32  16  8  4  2  1`** (`0` और `1`)।\n• केवल `1` के ऊपर के मान जोड़ें (जैसे `11101 = 16+8+4+1 = 29`; `111011 = 59`)।\n• **प्रतीक बाइनरी**: `* = 1, . = 0` बदलकर संक्रिया करें (`7 × 3 = 21`), फिर पुनः प्रतीक में लिखें (`*.*.*`)।',
      },
    },
  ],
  flowchart: {
    title: {
      en: 'Coding & Decoding Master Decision Flowchart',
      hi: 'कोडिंग एवं डिकोडिंग निर्णय फ़्लोचार्ट',
    },
    subtitle: {
      en: 'Check code format (Letters / Numbers / Sentences / Binary) → apply priority order → tap any branch',
      hi: 'कोड का प्रकार (अक्षर / संख्या / वाक्य / बाइनरी) पहचानें → प्राथमिकता क्रम लगाएँ → मॉड्यूल पर जाएँ',
    },
    rootLabel: {
      en: 'STEP 1: Inspect What Code Format Is Given',
      hi: 'चरण 1: प्रश्न में दिए गए कोड का स्वरूप पहचानें',
    },
    nodes: [
      {
        id: 'f1',
        step: 'LETTER 1.1–1.3',
        trigger: { en: 'Word → Different Letters (`HAND → IBOE / EOBI / BIEO`)', hi: 'शब्द → भिन्न अक्षर (`HAND → IBOE / EOBI / BIEO`)' },
        action: { en: 'After checking Position/Opposite, test **Forward**, **Reverse**, or **Cross** (`2-2`, `3-1`, `2-3-2`).', hi: 'स्थान/विपरीत जाँच के बाद **सीधा (Forward)**, **उल्टा (Reverse)** या **क्रॉस (`2-2`, `2-3-2`)** देखें।' },
        formulaChip: { en: 'Wrap: >26 (−26) | ≤0 (+26)', hi: 'चक्र: >26 (−26) | ≤0 (+26)' },
        targetSectionId: 'mod-2-letter-part1',
        targetPyqTypeId: 'type-1-forward-reverse-cross',
        tone: 'saffron',
      },
      {
        id: 'f2',
        step: 'LETTER 1.4–1.5',
        trigger: { en: 'Same Letters Rearranged OR Opposite Pairs (`Sum = 27`)', hi: 'समान अक्षर पुनर्व्यवस्थित या विपरीत जोड़े (`योग = 27`)' },
        action: { en: 'Check **Half-Reverse (`6-6`) / Block Flip (`2-3-4-2`) / A–Z Sort** OR **Direct/Reverse Opposites**.', hi: '**आधा-उल्टा (`6-6`) / ब्लॉक (`2-3-4-2`) / वर्णमाला क्रम** या **सीधे/उल्टे विपरीत अक्षर** लगाएँ।' },
        formulaChip: { en: 'Pos + Opp = 27 | PHYSICS → CHIPSSY', hi: 'मान + विपरीत = 27 | PHYSICS → CHIPSSY' },
        targetSectionId: 'mod-3-letter-part2',
        targetPyqTypeId: 'type-2-position-opposite',
        tone: 'emerald',
      },
      {
        id: 'f3',
        step: 'LETTER 1.6–1.7',
        trigger: { en: '2 Example Words (`TENT`) OR Random Letters / Days / Roman', hi: 'दो उदाहरण शब्द (`TENT`) या अतार्किक / दिन / रोमन अंक' },
        action: { en: 'Verify shared letters align for **Common Substitution**, OR unscramble **hidden words / sequences**.', hi: 'साझा अक्षरों से **कॉमन कोड** निकालें, या उलझे शब्दों/रोमन अंक/सप्ताह के दिन पहचानें।' },
        formulaChip: { en: 'YLEAR:TELA (EARLY:LATE) | I,V,X,L,C,D,M', hi: 'YLEAR:TELA (EARLY:LATE) | I,V,X,L,C,D,M' },
        targetSectionId: 'mod-3-letter-part2',
        targetPyqTypeId: 'type-3-common-illogical',
        tone: 'sky',
      },
      {
        id: 'f4',
        step: 'NUMBER 2.1–2.3',
        trigger: { en: 'Word → Number (`CAT=24`), Vowel Digits (`1D3E`), or `WHOM+AMOD`', hi: 'शब्द → संख्या (`CAT=24`), स्वर कोड (`1D3E`), या `WHOM+AMOD`' },
        action: { en: 'Test `ΣRank`, `×n`, `÷n`, `ΣOpp`, Vowel `1..5`, CV template (`C=5`), or Carry `= 1` Alphametic.', hi: '`योग`, `×n`, `÷n`, `विपरीत योग`, स्वर `1..5`, CV-खाँचा (`C=5`) या हासिल `1` नियम लगाएँ।' },
        formulaChip: { en: 'Vowels: A=1 E=2 I=3 O=4 U=5 | Opp = 27−R', hi: 'स्वर: A=1 E=2 I=3 O=4 U=5 | Opp = 27−R' },
        targetSectionId: 'mod-4-number-coding',
        targetPyqTypeId: 'type-4-number-coding',
        tone: 'violet',
      },
      {
        id: 'f5',
        step: 'MIXED 3.1–3.3',
        trigger: { en: 'Sentence Codes (Chinese, `means`/`is called`, or `C6F` / `12#U`)', hi: 'वाक्य कोडिंग (चाइनीज़, `अर्थ`/`कहा जाए`, या नया `C6F` / `12#U`)' },
        action: { en: 'Cancel common words (`Chinese`), check `Before/After` (`Substitution`), or isolate unique word lengths.', hi: 'कॉमन शब्द काटें (`चाइनीज़`), `पहले/बाद` नियम (`प्रतिस्थापन`) या अद्वितीय शब्द-लंबाई जाँचें।' },
        formulaChip: { en: 'Means → Before | Is Called → After', hi: 'Means → ठीक पहले | Is Called → ठीक बाद' },
        targetSectionId: 'mod-5-mixed-coding',
        targetPyqTypeId: 'type-6-chinese-substitution',
        tone: 'saffron',
      },
      {
        id: 'f6',
        step: 'BINARY 4',
        trigger: { en: 'Only `0/1` Strings OR Two Symbols (`*` and `.`)', hi: 'केवल `0/1` या दो प्रतीक (`*` और `.`)' },
        action: { en: 'Map `* = 1, . = 0` and sum right-to-left powers of 2 (`... 32 16 8 4 2 1`).', hi: '`* = 1, . = 0` रखकर दाएँ से बाएँ `... 32 16 8 4 2 1` में `1` के मान जोड़ें।' },
        formulaChip: { en: '... 32  16  8  4  2  1', hi: '... 32  16  8  4  2  1' },
        targetSectionId: 'mod-7-binary',
        targetPyqTypeId: 'type-8-binary-coding',
        tone: 'emerald',
      },
    ],
  },
  decisionMatrix: {
    title: {
      en: 'Exam-Hall Fast Logic Selection Matrix',
      hi: 'परीक्षा-हॉल त्वरित लॉजिक चयन तालिका',
    },
    rows: [
      {
        trigger: { en: 'Code uses the **EXACT SAME** letters as the word (`PHYSICS → CHIPSSY`)', hi: 'कोड में मूल शब्द के **ठीक वही अक्षर** हों (`PHYSICS → CHIPSSY`)' },
        firstCheck: { en: 'Check **Position Coding** (halves reversed, `2-3-4-2` blocks, or alphabetical sort) in 2 seconds.', hi: 'बिना `+/−` किए **स्थान परिवर्तन** (आधा उल्टा, ब्लॉक पलटना, या A–Z क्रम) जाँचें।' },
        avoid: { en: 'Don’t waste time calculating numerical `+/−` shifts when letters are merely shuffled!', hi: 'अक्षर वही होने पर `+k/−k` अंतर निकालने में समय बर्बाद न करें!' },
      },
      {
        trigger: { en: 'Target phrase in Chinese Coding contains a **BRAND NEW WORD** (`are he go`)', hi: 'चाइनीज़ कोडिंग के प्रश्न में कोई **बिल्कुल नया शब्द** हो (`are he go`)' },
        firstCheck: { en: 'Verify the answer option contains a **brand new unused code** not mapped to any old word!', hi: 'विकल्प में ऐसा **नया कोड** देखें जो ऊपर किसी भी पुराने शब्द में प्रयुक्त न हुआ हो!' },
        avoid: { en: 'Immediately reject options reusing a known code (e.g., `2` for `good` or `ka` for `economics`).', hi: 'ऐसा विकल्प तुरंत काटें जो किसी ज्ञात पुराने शब्द का कोड दोहरा रहा हो!' },
      },
      {
        trigger: { en: 'Substitution Chain: `"Red means Yellow..."` vs `"Red is called Yellow..."`', hi: 'प्रतिस्थापन श्रृंखला: `"लाल का अर्थ पीला..."` बनाम `"लाल को पीला कहा जाए..."`' },
        firstCheck: { en: '`means` (`का अर्थ`) → pick word **Just Before** real answer; `is called` (`कहा जाए`) → pick **Just After**.', hi: '`अर्थ/मतलब (means)` → **ठीक पहले वाला**; `कहा जाए (is called)` → **ठीक बाद वाला**।' },
        avoid: { en: 'Never read `"Yellow means Blue"` backwards blindly — fix the exact rule (`Before` vs `After`)!', hi: '`"अर्थ"` और `"कहा जाए"` का नियम आपस में न मिलाएँ — एक छोटी चूक उत्तर उलट देती है!' },
      },
      {
        trigger: { en: 'New Pattern Mixed Coding (`C6F O4F V3I` or `12#U 20@F 9*O`)', hi: 'नया बैंक मिश्रित पैटर्न (`C6F O4F V3I` या `12#U 20@F 9*O`)' },
        firstCheck: { en: 'Pick a word with a **unique length** in its sentence (`place` = 5 letters → `O4F`, `in` = 2 → `9*O`) to crack all 3 parts at once.', hi: 'वाक्य में **अद्वितीय लंबाई** वाला शब्द चुनकर कोड के तीनों भाग एक साथ डिकोड करें।' },
        avoid: { en: 'Never assume the 1st code in the line belongs to the 1st word in the sentence!', hi: 'लाइन के पहले शब्द का कोड हमेशा पहला कोड ही होगा, ऐसा कभी न मानें!' },
      },
    ],
  },
  trapAlerts: [
    {
      title: { en: 'Substitution Polarity Trap: "Means" vs "Is Called"', hi: 'प्रतिस्थापन जाल: "का अर्थ (Means)" बनाम "कहा जाए (Is Called)"' },
      detail: { en: 'If `"Yellow means Blue"`, the answer for `Clear Sky (Blue)` is **`Yellow` (Just Before)**! Only when `"Blue is called Orange"` is used do you pick **`Orange` (Just After)**.', hi: 'यदि `"पीला का अर्थ नीला (means)"` हो, तो `नीले आसमान` का उत्तर **`पीला` (ठीक पहले वाला)** होगा! जबकि `"नीले को नारंगी कहा जाए (is called)"` में उत्तर **`नारंगी` (ठीक बाद वाला)** होता है।' },
    },
    {
      title: { en: 'Chinese Coding Positional Illusion & New-Word Code Trap', hi: 'चाइनीज़ कोडिंग में क्रम का भ्रम व नए शब्द का कोड' },
      detail: { en: '`She is good = 1 2 5` does **NOT** mean `She = 1, is = 2, good = 5`! Always cancel common words across equations, and ensure any **new word** receives a **completely unused code**.', hi: '`She is good = 1 2 5` का अर्थ यह नहीं कि पहला शब्द = पहला अंक! हमेशा कॉमन शब्दों से कॉमन कोड काटें, और **नए शब्द** के लिए बिल्कुल **नया अप्रयुक्त कोड** चुनें।' },
    },
    {
      title: { en: 'Wrap-Around Overflow (> 26) & Negative Underflow (≤ 0)', hi: 'अक्षर मान > 26 और ≤ 0 (चक्रीय मान) की गलती' },
      detail: { en: '`T(20) + 10 = 30` wraps via `30 − 26 = 4 (D)`. Similarly `A(1) − 3 = −2` wraps via `26 + (−2) = 24 (X)` (or `27 − 3 = 24`)!', hi: '`T(20) + 10 = 30` ⇒ `30 − 26 = 4 (D)` तथा `A(1) − 3 = −2` ⇒ `26 − 2 = 24 (X)` होता है!' },
    },
    {
      title: { en: 'Vowel-Index (`1..5`) vs Standard Rank (`1,5,9,15,21`) Confusion', hi: 'स्वर कोड (`1..5`) बनाम सामान्य अक्षर मान (`1,5,9,15,21`) भ्रम' },
      detail: { en: 'When numbers appear inside coded words only at vowel spots (like `S2R52TU` for `REQUEST`), check **`A=1, E=2, I=3, O=4, U=5`** immediately instead of `1, 5, 9, 15, 21`!', hi: 'जब कोडेड शब्द में केवल स्वर स्थानों पर अंक दिखें (जैसे `S2R52TU`), तो तुरंत **`A=1, E=2, I=3, O=4, U=5`** जाँचें!' },
    },
  ],
  sections: [
    {
      id: 'mod-1-foundation-priority',
      number: '3.1',
      shortLabel: '3.1 Base & Priority',
      title: {
        en: 'Module 1: Alphabet Values, Opposite-27 Tricks & 6-Step Priority Order',
        hi: 'मॉड्यूल 1: अक्षर मान, 27-विपरीत ट्रिक्स और 6-चरणीय जाँच क्रम',
      },
      summaryTag: {
        en: 'Place values 1–26, Vowel codes 1–5, all 13 Opposite-27 mnemonics & the 6-level exam solving order',
        hi: 'स्थानीय मान 1–26, स्वर कोड 1–5, सभी 13 विपरीत जोड़ी ट्रिक्स और परीक्षा में जाँच की प्राथमिकता',
      },
      boardCards: [
        {
          id: 'c1-1',
          title: { en: 'Place Values, Vowel Code (`1..5`), Opposite-27 & Cyclic Wrap', hi: 'स्थानीय मान, स्वर कोड (`1..5`), विपरीत-27 व चक्रीय मान नियम' },
          formula: 'Position(L) + Position(Opp) = 27  |  Vowels: A=1, E=2, I=3, O=4, U=5',
          points: [
            { en: '**Forward & Reverse Ranks**: `A(1)..M(13)` pair directly below with `Z(26)..N(14)` so every column sums to **`27`**.', hi: '**सीधा व विपरीत मान**: `A(1)..M(13)` के ठीक नीचे `Z(26)..N(14)` रखने पर प्रत्येक स्तंभ का योग **`27`** आता है।' },
            { en: '**Vowel Positional Code**: `A = 1`, `E = 2`, `I = 3`, `O = 4`, `U = 5` (frequent in mixed letter-number codes!).', hi: '**स्वर क्रम कोड**: `A = 1, E = 2, I = 3, O = 4, U = 5`।' },
            { en: '**Wrap-Around Rule**: If shift `> 26`, subtract `26` (`30 → 4 = D`); if `≤ 0`, add `26` (`1 − 3 = −2 → 24 = X`).', hi: '**चक्रीय मान**: योग `> 26` हो तो `26` घटाएँ (`30 → 4 = D`); अंतर `≤ 0` हो तो `26` जोड़ें (`1 − 3 → 24 = X`)।' },
          ],
        },
        {
          id: 'c1-2',
          title: { en: 'Exam Solving Priority Order (Crack Letter Coding in Seconds)', hi: 'अक्षर कोडिंग में लॉजिक पहचानने की परीक्षा प्राथमिकता' },
          formula: '1. Position -> 2. Opposite -> 3. Common -> 4. Forward -> 5. Reverse -> 6. Cross',
          points: [
            { en: '**1. Position (`1–2 sec`)**: Same letters rearranged without `+/−`?', hi: '**1. स्थान (`1–2 sec`)**: क्या वही अक्षर केवल स्थान बदल रहे हैं?' },
            { en: '**2. Opposite (`1–2 sec`)**: Opposite pairs (`Sum = 27`) straight, reversed, or crossed?', hi: '**2. विपरीत (`1–2 sec`)**: क्या सीधे, उल्टे या क्रॉस विपरीत जोड़े (`योग=27`) हैं?' },
            { en: '**3. Common (`1–2 sec`)**: Two given example words supply all letters of target word?', hi: '**3. कॉमन (`1–2 sec`)**: दो उदाहरण शब्दों के साझा अक्षर सीधे कोड दे रहे हैं?' },
            { en: '**4–6. Shift Checks**: Test **4. Forward** (index-to-index), **5. Reverse** (first-to-last), and **6. Cross** (`2-2`, `3-1`, `2-3-2`).', hi: '**4–6. अंतर नियम**: क्रमशः **4. सीधा (Forward)**, **5. उल्टा (Reverse)** और **6. क्रॉस (`2-2`, `2-3-2`)** जाँचें।' },
          ],
        },
      ],
    },
    {
      id: 'mod-2-letter-part1',
      number: '3.2',
      shortLabel: '3.2 Fwd/Rev/Cross',
      pyqTypeId: 'type-1-forward-reverse-cross',
      title: {
        en: 'Module 2: Letter Coding — Forward, Reverse & Cross Patterns (`1.1–1.3`)',
        hi: 'मॉड्यूल 2: अक्षर कोडिंग — सीधा, विपरीत क्रम व क्रॉस पैटर्न (`1.1–1.3`)',
      },
      summaryTag: {
        en: 'Constant, alternating (+2/−3), decreasing shifts (+10..+5), reverse mapping & paired/block cross patterns',
        hi: 'नियत/एकांतर/घटते क्रम शिफ्ट, अंतिम-से-प्रथम विपरीत पैटर्न और 2-2 / 3-1 / 2-3-2 क्रॉस पैटर्न',
      },
      boardCards: [
        {
          id: 'c2-1',
          title: { en: '1.1 Forward Pattern & 1.2 Reverse Pattern', hi: '1.1 सीधा पैटर्न (Forward) एवं 1.2 विपरीत क्रम पैटर्न (Reverse)' },
          formula: 'Forward: Letter[i] -> Code[i]  |  Reverse: Word[last -> first] -> Code[first -> last]',
          points: [
            { en: '**Forward Patterns**: Uniform (`+1`: `HAND → IBOE`), alternating (`+2, −3, +2, −3`: `MOTHERS → OLVEGOU`), or decreasing (`+10, +9, ..., +5` with wrap-around).', hi: '**सीधा पैटर्न**: समान अंतर (`+1`), एकांतर (`+2, −3...`), या घटता अंतर (`+10, +9... +5`, `>26` पर `−26`)।' },
            { en: '**Reverse Pattern**: Mentally reverse the word (`SILK → KLIS`), then apply the shift (`+1` → `LMJT`, or `−3` with wrap-around).', hi: '**विपरीत क्रम पैटर्न**: शब्द को मन में उलटें (`SILK → KLIS`), फिर समान रूप से `+k` या `−k` लगाएँ।' },
          ],
          example: {
            title: { en: 'Alternating Forward: `MOTHERS → OLVEGOU`, Find `BROUGHT`', hi: 'एकांतर उदाहरण: `MOTHERS → OLVEGOU`, तो `BROUGHT = ?`' },
            basic: { en: 'Ranks `13,15,20,8,5,18,19` → `15,12,22,5,7,15,21` (`+2, −3, +2, −3, +2, −3, +2`). Apply to `BROUGHT` (`2,18,15,21,7,8,20`) → `4(D),15(O),17(Q),18(R),9(I),5(E),22(V)` = **`DOQRIEV`**.', hi: '`+2, −3, +2, −3, +2, −3, +2` नियम `BROUGHT` पर लगाने पर **`DOQRIEV`** प्राप्त होता है।' },
            smart: { en: 'Lock first two (`B+2=D, R−3=O`) & last (`T+2=V`) → pick `DO...V` = **`DOQRIEV`** immediately!', hi: 'पहले दो (`B+2=D, R−3=O`) व अंतिम (`T+2=V`) से `DO...V` = **`DOQRIEV`**!' },
          },
        },
        {
          id: 'c2-2',
          title: { en: '1.3 Cross Patterns (`2-2`, `3-1` & `2-3-2` Symmetric Blocks)', hi: '1.3 क्रॉस पैटर्न (`2-2`, `3-1` और `2-3-2` ब्लॉक क्रॉस)' },
          formula: 'Pair Cross: (AB)(CD) -> (BA)(DC) +/- k  |  7-Letter Split: (2) | (3) | (2)',
          points: [
            { en: '**2-2 Pair Cross**: Swap adjacent pairs (`HAND → AH DN`), then shift (`+1` → `BIEO`).', hi: '**2-2 जोड़ी क्रॉस**: हर 2 अक्षर पलटें (`HAND → AH DN`), फिर शिफ्ट लगाएँ (`BIEO`)।' },
            { en: '**3-1 Cross**: Reverse first 3 letters (`RAIL → IAR | L`) and apply `+2` (`KCTN`).', hi: '**3-1 क्रॉस**: पहले 3 अक्षर उलटें और 4था सीधा रखें (`RAIL → IAR|L` `+2` → `KCTN`)।' },
            { en: '**2-3-2 Block Cross**: Split 7 letters as `2 | 3 | 2` (`VE | NTU | RE`), cross-reverse inside each block (`−2,−1 | +5,+4,+3 | −2,−1` → `CUZXQCQ`).', hi: '**2-3-2 ब्लॉक क्रॉस**: 7 अक्षरों को `2 | 3 | 2` में बाँटकर प्रत्येक खंड के भीतर क्रॉस नियम लगाएँ।' },
          ],
        },
      ],
    },
    {
      id: 'mod-3-letter-part2',
      number: '3.3',
      shortLabel: '3.3 Pos/Opp/Com',
      pyqTypeId: 'type-2-position-opposite',
      title: {
        en: 'Module 3: Position, Opposite-27, Common & Illogical Coding (`1.4–1.7`)',
        hi: 'मॉड्यूल 3: स्थान, विपरीत-27, कॉमन व अतार्किक कोडिंग (`1.4–1.7`)',
      },
      summaryTag: {
        en: 'Half/block shuffling, alphabetical sorting, direct/reverse opposites, shared-letter substitution & hidden words',
        hi: 'आधा/ब्लॉक उलटना, वर्णमाला क्रम, सीधे/उल्टे विपरीत अक्षर, कॉमन कोड और अर्थपूर्ण/अतार्किक पैटर्न',
      },
      boardCards: [
        {
          id: 'c3-1',
          title: { en: '1.4 Position-Based & 1.5 Opposite Letter Coding', hi: '1.4 स्थान-आधारित एवं 1.5 विपरीत अक्षर कोडिंग' },
          formula: 'Same Letters = Half/Block Reverse or A-Z Sort  |  Opposite = Direct or Reverse (Sum 27)',
          points: [
            { en: '**Position Variants**: (i) Reverse `6 + 6` halves (`DISTRIBUTION → IRTSIDNOITUB`), (ii) Variable blocks `2 | 3 | 4 | 2` keeping last 2 fixed (`MANUFACTURE`), (iii) **Alphabetical A–Z Sort** (`PHYSICS → CHIPSSY`).', hi: '**स्थान प्रकार**: `6+6` आधा उल्टा, `2|3|4|2` ब्लॉक पलटना, या **अक्षरों का A–Z क्रम** (`PHYSICS → CHIPSSY`)।' },
            { en: '**Opposite Variants**: Direct (`KING → PRMT`), Reverse Opposite (`HAND → WMZS`, opposite from right to left), and Odd-Pair check (`HS, KP, GT` sum `27` vs `KC = 14`).', hi: '**विपरीत प्रकार**: सीधा (`KING → PRMT`), उल्टा विपरीत (`HAND → WMZS`), तथा विषम जोड़ी (`KC ≠ 27`)।' },
          ],
          example: {
            title: { en: 'Half-Reverse Demo: `DISTRIBUTION → IRTSIDNOITUB`', hi: 'उदाहरण: `DISTRIBUTION → IRTSIDNOITUB`' },
            basic: { en: '12 letters split `6 | 6`: `DISTRI` reversed = `IRTSID`, `BUTION` reversed = `NOITUB`. So `SUBSTITUTION` → `ITSBUS | NOITUT` = **`ITSBUSNOITUT`**.', hi: '12 अक्षर `6 | 6` में बाँटकर दोनों आधे उलटें: `SUBSTI | TUTION` → **`ITSBUSNOITUT`**।' },
            smart: { en: 'Exact same 12 letters with zero `+/−`! Flip first 6 (`ITSBUS...`) to lock the answer.', hi: 'समान अक्षर देखते ही `6+6` उलटकर **`ITSBUS...`** चुनें।' },
          },
        },
        {
          id: 'c3-2',
          title: { en: '1.6 Common Substitution & 1.7 Illogical / Sequence Coding', hi: '1.6 कॉमन कोडिंग एवं 1.7 अतार्किक / अर्थपूर्ण क्रम कोडिंग' },
          formula: 'Match Shared Letters Across Examples  |  Test Scrambled Words, Days & Roman Numerals',
          points: [
            { en: '**Common Coding**: Match shared letters across two given word-code pairs (`KITE=UVWX, NEXT=ZXYW` ⇒ `T=W, E=X`). If target has a **new letter** (like `L` in `APPLE`), it MUST take an **unused code letter**!', hi: '**कॉमन कोडिंग**: दो शब्दों में समान अक्षर मिलाकर कोड पक्का करें। यदि लक्ष्य शब्द में कोई **नया अक्षर** हो, तो विकल्प में नया अप्रयुक्त कोड चुनें!' },
            { en: '**Illogical Coding**: Unscramble jumbled words (`YLEAR:TELA` = `EARLY:LATE`, antonyms; `TSAE:TSEW` = `EAST:WEST`), Day initials (`S, M, T, W, T, F, S`), or Roman numerals (`I, V, X, L, C, D, M`).', hi: '**अतार्किक कोडिंग**: उलझे विलोम शब्द (`YLEAR=EARLY`), सप्ताह के दिन (`S,M,T,W,T,F,S`) या रोमन अंक (`I,V,X,L,C,D,M`) पहचानें।' },
          ],
        },
      ],
    },
    {
      id: 'mod-4-number-coding',
      number: '3.4',
      shortLabel: '3.4 Number Code',
      pyqTypeId: 'type-4-number-coding',
      title: {
        en: 'Module 4: Number Coding Matrix, Vowel/CV Templates & Alphametic Addition',
        hi: 'मॉड्यूल 4: संख्या कोडिंग मैट्रिक्स, स्वर/CV पैटर्न व अक्षरांक जोड़',
      },
      summaryTag: {
        en: 'All 6 Add/Multiply/Divide/Opposite patterns, Vowel=1..5, Bank Mains CV-skeletons & cryptarithmetic puzzles',
        hi: '6 मुख्य योग-गुणा-भाग-विपरीत सूत्र, स्वर 1..5, बैंक मेन्स CV-खाँचा और अक्षरांक जोड़ पहेलियाँ',
      },
      boardCards: [
        {
          id: 'c4-1',
          title: { en: 'Number Coding First Pattern Matrix (`Add / Opp / ×n / ÷n`)', hi: 'संख्या कोडिंग मुख्य पैटर्न मैट्रिक्स (`योग / विपरीत / ×n / ÷n`)' },
          formula: '1. Sum  |  2. Sum * n  |  3. Sum / n  |  4. Opp Sum  |  5. Opp * n +/- c  |  6. Opp / n',
          points: [
            { en: '**6 Core Operations**: Test `ΣRanks` first, then `Sum × n` or `Sum ÷ n` (where `n` can be a **constant**, **number of letters**, **vowels**, or **consonants**).', hi: '**6 मुख्य सूत्र**: पहले `अक्षर योग`, फिर `योग × n` या `योग ÷ n` (`n` = स्थिरांक, अक्षर, स्वर या व्यंजन संख्या)।' },
            { en: '**Opposite-Sum Branch**: If forward sum fails, test `Σ(27 − Rank)` and `(ΣOpp) × n ± c` or `(ΣOpp) ÷ n`.', hi: '**विपरीत योग शाखा**: सीधे योग से मान न मिले तो `Σ(27 − मान)` व उस पर `× n ± c` या `÷ n` लगाएँ।' },
          ],
        },
        {
          id: 'c4-2',
          title: { en: '2.2 Vowel-Consonant, Mains CV Template & 2.3 Alphametic Addition', hi: '2.2 स्वर-व्यंजन, मेन्स CV-खाँचा व 2.3 अक्षरांक जोड़ (Alphametic)' },
          formula: 'Consonant = 5 & Vowel = +5 per CV Template  |  Two-Number Add Max Carry = 1',
          points: [
            { en: '**Mixed Vowel-Consonant**: Numbers at vowel positions only (`REQUEST → S2R52TU`) use **`A=1..U=5`** + consonant shift (`+1`).', hi: '**स्वर-व्यंजन मिश्रित**: स्वर पर `1..5` और व्यंजन पर `+1/−1` (जैसे `REQUEST → S2R52TU`)।' },
            { en: '**Mains CV Skeleton (`DATA`, `AGED`)**: Consonant (`C`) = `5` always; Vowel (`V`) scales by `+5`: `V-C-V = 0`, `C-V-C = 10`, `C-V₁-V₂-C = 15`, `C-V-V-C (same) = 20`, `C-V-C-V = 25`, `V-C-V-C = 30`.', hi: '**मेन्स CV-खाँचा**: हर व्यंजन = `5`; स्वर क्रमशः `V-C-V=0`, `C-V-C=10`, `C-V₁-V₂-C=15`, `C-V-V-C=20`, `C-V-C-V=25`, `V-C-V-C=30`।' },
            { en: '**Alphametic Addition**: In any 2-row addition (`WHOM + AMOD = AMEND`), maximum carry out of the leftmost sum is **`1`**, forcing `A = 1`, `M + D = D ⇒ M = 0`, and `W + 1 = 10 ⇒ W = 9`!', hi: '**अक्षरांक जोड़**: दो संख्याओं के जोड़ में अंतिम हासिल हमेशा **`1`** होता है — इससे `A = 1`, `M = 0`, `W = 9` तुरंत तय हो जाते हैं!' },
          ],
        },
      ],
    },
    {
      id: 'mod-5-mixed-coding',
      number: '3.5',
      shortLabel: '3.5 Mixed & Bank',
      pyqTypeId: 'type-7-new-bank-pattern',
      title: {
        en: 'Module 5: Mixed Coding — Chinese Old Pattern & New Bank Pattern',
        hi: 'मॉड्यूल 5: मिश्रित कोडिंग — पुराना चाइनीज़ पैटर्न व नया बैंक पैटर्न',
      },
      summaryTag: {
        en: 'Common word elimination, either/or ambiguity, unused new-word codes, and Letter-Number-Symbol cracking',
        hi: 'कॉमन शब्द काटना, या-तो अनिश्चितता, नए शब्द हेतु अप्रयुक्त कोड और नया बैंक (Letter+Num+Symbol) पैटर्न',
      },
      boardCards: [
        {
          id: 'c5-1',
          title: { en: '3.1 Chinese / Old Pattern Mixed Coding', hi: '3.1 पुराना / चाइनीज़ पैटर्न मिश्रित कोडिंग' },
          formula: 'Cancel Common Words Across Lines  |  New Word -> Unused Code ONLY',
          points: [
            { en: 'Match common words across two lines and cancel their shared code (`economics` in 3 lines = `ka`).', hi: 'दो वाक्यों में समान शब्द ढूँढकर समान कोड काटें — कभी पहले शब्द को पहला कोड न मानें!' },
            { en: 'Words appearing together in the same pair of lines without separating (`demand/supply = mo/ta`) form an **Either/Or (`mo/ta`)** pair.', hi: 'यदि दो शब्द हमेशा साथ आएँ (जैसे `demand / supply`), तो उनका उत्तर **`mo / ta` (Either/Or)** होगा।' },
            { en: 'For a **new word** (`more` or `go`) not present in the clue lines, pick an option using a **completely unused code**!', hi: 'यदि प्रश्न में कोई **नया शब्द** (`more`, `go`) आए, तो उत्तर में उसके लिए एक **नया अप्रयुक्त कोड** होना अनिवार्य है!' },
          ],
          example: {
            title: { en: 'Chinese Demo: `demand only more = ?` (`economics=ka, demand/supply=mo/ta, only/part=ne/ki`)', hi: 'उदाहरण: `demand only more = ?` (`economics=ka, demand/supply=mo/ta, only/part=ne/ki`)' },
            basic: { en: '`demand` ∈ `{mo, ta}`, `only` ∈ `{ne, ki}`, `more` (new) = unused `xi` → **`xi ne mo`**.', hi: '`demand` = `mo/ta`, `only` = `ne/ki`, `more` (नया) = `xi` → **`xi ne mo`**।' },
            smart: { en: 'Only `(A) xi ne mo` & `(E) xi ka ta` use new code `xi`; `ka` is `economics` (invalid) ⇒ **`xi ne mo`** in 2 sec!', hi: 'नया कोड `xi` देखते ही अन्य विकल्प कटते हैं; `ka` (`economics`) हटते ही **`xi ne mo`** तय!' },
          },
        },
        {
          id: 'c5-2',
          title: { en: '3.3 New Bank Pattern (`Letter + Number + Letter` / `Num + Sym + Letter` / `Vowel-Opp`)', hi: '3.3 नया बैंक पैटर्न (`अक्षर+अंक+अक्षर`, `अंक+प्रतीक+अक्षर`, `स्वर-विपरीत`)' },
          formula: 'Isolate Unique-Length Word First -> Crack 1st Char + Middle Length + Last Char',
          points: [
            { en: '**Pattern A (`C6F O4F V3I`)**: `[First Letter − 1] [Total Letters − 1] [Last Letter + 1]` (spot 5-letter `place → O4F`).', hi: '**पैटर्न A (`C6F`)**: `[पहला अक्षर − 1] [कुल अक्षर − 1] [अंतिम अक्षर + 1]`।' },
            { en: '**Pattern B (`12#U 20@F 9*O`)**: `[1st Letter Rank] [Symbol per Word Length: 2=*,3=@,4=#,5=$,6=%...] [Last Letter + 1]`.', hi: '**पैटर्न B (`12#U`)**: `[पहला मान] [शब्द-लंबाई प्रतीक: 2=*,3=@,4=#,5=$,6=%...] [अंतिम + 1]`।' },
            { en: '**Pattern C (`VVL8`, `ZVRL13`)**: Extract **all vowels**, sort **A→Z**, replace each vowel with its **27-Opposite letter** (`A↔Z, E↔V, I↔R, O↔L, U↔F`), then append **`Length + 2`**!', hi: '**पैटर्न C (`VVL8`)**: सभी **स्वर** निकालकर A→Z क्रम में लगाएँ, उनका **विपरीत अक्षर** लिखें, और अंत में **`लंबाई + 2`** जोड़ें!' },
          ],
        },
      ],
    },
    {
      id: 'mod-6-substitution',
      number: '3.6',
      shortLabel: '3.6 Substitution',
      pyqTypeId: 'type-6-chinese-substitution',
      title: {
        en: 'Module 6: Substitution Coding — `"Means"` vs `"Is Called"` Rule',
        hi: 'मॉड्यूल 6: प्रतिस्थापन कोडिंग — `"का अर्थ (Means)"` बनाम `"कहा जाए (Is Called)"`',
      },
      summaryTag: {
        en: 'One-word direction rule separating "X means Y" (Before) from "X is called Y" (After)',
        hi: '"का अर्थ है (Means)" में ठीक पहले वाला और "कहा जाए (Is Called)" में ठीक बाद वाला चुनने का अचूक नियम',
      },
      boardCards: [
        {
          id: 'c6-1',
          title: { en: 'Exact `"Means"` vs `"Is Called"` Decision Rule', hi: 'सटीक प्रतिस्थापन नियम (`Means` बनाम `Is Called`)' },
          formula: '"means" (का अर्थ/मतलब) => Just BEFORE real answer  |  "is called" (कहा जाए) => Just AFTER real answer',
          points: [
            { en: '**Step 1**: Find the **real-world fact** first (e.g., Clear Sky = `Blue`; Blood = `Red`).', hi: '**चरण 1**: पहले प्रश्न का **वास्तविक तथ्य** जानें (जैसे खुला आसमान = `नीला`; खून = `लाल`)।' },
            { en: '**Step 2 — If `"means"` (`का अर्थ / मतलब`)**: Pick the word **JUST BEFORE** the real answer in the chain (`"Yellow means Blue"` ⇒ `Yellow`).', hi: '**चरण 2 — यदि `"अर्थ/मतलब (means)"` हो**: श्रृंखला में वास्तविक उत्तर के **ठीक पहले वाला** शब्द चुनें (`"पीले का अर्थ नीला"` ⇒ `पीला`)।' },
            { en: '**Step 3 — If `"is called"` (`कहा जाए`) or any other phrasing**: Pick the word **JUST AFTER** the real answer (`"Blue is called Orange"` ⇒ `Orange`).', hi: '**चरण 3 — यदि `"कहा जाए (is called)"` हो**: वास्तविक उत्तर के **ठीक बाद वाला** शब्द चुनें (`"नीले को नारंगी कहा जाए"` ⇒ `नारंगी`)।' },
          ],
        },
      ],
    },
    {
      id: 'mod-7-binary',
      number: '3.7',
      shortLabel: '3.7 Binary Code',
      pyqTypeId: 'type-8-binary-coding',
      title: {
        en: 'Module 7: Binary Coding (`0/1` & Symbol Substitution `* / .`)',
        hi: 'मॉड्यूल 7: बाइनरी कोडिंग (`0/1` और प्रतीक `* / .` आधारित)',
      },
      summaryTag: {
        en: 'Fast Base-2 powers conversion (64 32 16 8 4 2 1) and symbol-coded binary arithmetic',
        hi: '2 की घातों (64 32 16 8 4 2 1) से दशमलव रूपांतरण व प्रतीक बाइनरी गुणा-भाग',
      },
      boardCards: [
        {
          id: 'c7-1',
          title: { en: 'Base-2 Place Weights & Symbol Binary (`* = 1, . = 0`)', hi: 'बाइनरी स्थानीय मान और प्रतीक बाइनरी (`* = 1, . = 0`)' },
          formula: '... 64  32  16  8  4  2  1   |   Decimal -> Sum of powers of 2 where bit = 1',
          points: [
            { en: '**Binary → Decimal**: Write `... 32 16 8 4 2 1` right-to-left above bits and add only the powers above **`1`** (`11101` = `16+8+4+1 = 29`).', hi: '**बाइनरी → दशमलव**: दाएँ से बाएँ `... 32 16 8 4 2 1` लिखें और केवल **`1`** वाली घातें जोड़ें (`11101 = 29`)।' },
            { en: '**Decimal → Binary**: Decompose into powers of `2` (`21 = 16 + 4 + 1` → `10101₂`).', hi: '**दशमलव → बाइनरी**: संख्या को `2` की घातों में तोड़ें (`21 = 16 + 4 + 1` → `10101₂`)।' },
            { en: '**Symbol Binary**: Convert `* → 1`, `. → 0`, compute arithmetic in decimal, then convert back to symbols!', hi: '**प्रतीक बाइनरी**: `* → 1, . → 0` बदलें, दशमलव में गुणा/जोड़ करें, और उत्तर को पुनः `* / .` में लिखें!' },
          ],
        },
      ],
    },
  ],
  typeWiseGroups: [
    {
      typeId: 'type-1-forward-reverse-cross',
      typeNumber: 1,
      title: { en: 'Letter Coding: Forward, Reverse & Block Cross (`1.1–1.3`)', hi: 'अक्षर कोडिंग: सीधा, विपरीत क्रम व क्रॉस पैटर्न (`1.1–1.3`)' },
      conceptHint: { en: 'Write numerical ranks; handle `>26` (`−26`) & `≤0` (`+26`); test `2 | 3 | 2` blocks on 7-letter words.', hi: 'अंक लिखें; `>26` व `≤0` समायोजित करें; 7-अक्षर शब्दों में `2|3|2` क्रॉस ब्लॉक जाँचें।' },
      questionIds: ['q1', 'q2', 'q3'],
    },
    {
      typeId: 'type-2-position-opposite',
      typeNumber: 2,
      title: { en: 'Letter Coding: Position-Based & Opposite-27 (`1.4–1.5`)', hi: 'अक्षर कोडिंग: स्थान-आधारित व विपरीत-27 (`1.4–1.5`)' },
      conceptHint: { en: 'Same letters = check block flips or A–Z sort. Opposites always sum to `27` (direct or reversed).', hi: 'समान अक्षर हों तो ब्लॉक पलटना या A–Z क्रम देखें; विपरीत जोड़े का योग हमेशा `27` होता है।' },
      questionIds: ['q4', 'q5', 'q6'],
    },
    {
      typeId: 'type-3-common-illogical',
      typeNumber: 3,
      title: { en: 'Letter Coding: Common Substitution & Illogical Sequence (`1.6–1.7`)', hi: 'अक्षर कोडिंग: कॉमन कोडिंग व अतार्किक क्रम (`1.6–1.7`)' },
      conceptHint: { en: 'Match repeated letters across clue words, or spot scrambled antonyms / Roman numerals / week days.', hi: 'उदाहरण शब्दों में समान अक्षर मिलाएँ, या उलझे विलोम शब्द / रोमन अंक पहचानें।' },
      questionIds: ['q7', 'q8', 'q9'],
    },
    {
      typeId: 'type-4-number-coding',
      typeNumber: 4,
      title: { en: 'Number Coding Matrix (`Sum`, `Sum ÷ n`, `Opp × n ± c`)', hi: 'संख्या कोडिंग मैट्रिक्स (`योग`, `योग ÷ n`, `विपरीत × n ± c`)' },
      conceptHint: { en: 'Test `ΣRank`, `Sum ÷ len`, then `ΣOpposite × n ± c`.', hi: 'पहले `योग`, फिर `योग ÷ लंबाई`, फिर `विपरीत योग × n ± c` जाँचें।' },
      questionIds: ['q10', 'q11', 'q12'],
    },
    {
      typeId: 'type-5-vowel-cv-alphametic',
      typeNumber: 5,
      title: { en: 'Vowel-Consonant, Mains CV Template & Alphametic Addition', hi: 'स्वर-व्यंजन, मेन्स CV-खाँचा व अक्षरांक जोड़ पहेली' },
      conceptHint: { en: 'Check `A=1..U=5`, CV skeleton (`C=5`), and `Max Carry = 1` in cryptarithmetic addition.', hi: '`A=1..U=5`, CV-खाँचा (`व्यंजन=5`) और जोड़ पहेली में `अधिकतम हासिल = 1` लगाएँ।' },
      questionIds: ['q13', 'q14', 'q15'],
    },
    {
      typeId: 'type-6-chinese-substitution',
      typeNumber: 6,
      title: { en: 'Chinese Coding & `"Means"` vs `"Is Called"` Substitution', hi: 'चाइनीज़ कोडिंग व `"का अर्थ"` बनाम `"कहा जाए"` प्रतिस्थापन' },
      conceptHint: { en: 'Cancel common words (`new word → unused code`); `means = Before`, `is called = After`.', hi: 'कॉमन शब्द काटें (`नया शब्द = नया कोड`); `अर्थ = ठीक पहले`, `कहा जाए = ठीक बाद`।' },
      questionIds: ['q16', 'q17', 'q18'],
    },
    {
      typeId: 'type-7-new-bank-pattern',
      typeNumber: 7,
      title: { en: 'New Bank Mixed Coding (`Letter+Num+Letter`, `Num+Sym+Letter`, `Vowel-Opp`)', hi: 'नया बैंक मिश्रित पैटर्न (अक्षर, अंक व प्रतीक सूत्र)' },
      conceptHint: { en: 'Match unique-length words first to decode prefix, length/symbol & vowel-opposite rules.', hi: 'अद्वितीय लंबाई वाला शब्द चुनकर अक्षर, लंबाई/प्रतीक व स्वर-विपरीत नियम डिकोड करें।' },
      questionIds: ['q19', 'q20', 'q21'],
    },
    {
      typeId: 'type-8-binary-coding',
      typeNumber: 8,
      title: { en: 'Binary Coding (`0/1` Weights & Symbol `* / .`)', hi: 'बाइनरी कोडिंग (`0/1` स्थानीय मान व प्रतीक `* / .`)' },
      conceptHint: { en: 'Map `* = 1, . = 0`, apply `... 32 16 8 4 2 1`, evaluate arithmetic, convert back.', hi: '`* = 1, . = 0` बदलें, `... 32 16 8 4 2 1` जोड़ें, हल करें व पुनः प्रतीक में लिखें।' },
      questionIds: ['q22', 'q23'],
    },
  ],
  pyqBank: [
    // Type 1
    {
      id: 'q1',
      examTag: 'Master Concept • Forward 1.1',
      level: 'level2_mod',
      question: {
        en: 'If `INDIAN` is coded as `SWLPGS`, how is `TEMPLE` coded in that language?',
        hi: 'यदि एक कूट भाषा में `INDIAN` को `SWLPGS` लिखा जाता है, तो उसी भाषा में `TEMPLE` को क्या लिखा जाएगा?',
      },
      options: { en: ['DNUWRJ', 'CNVWRJ', 'DNUXSJ', 'DNVWRK'], hi: ['DNUWRJ', 'CNVWRJ', 'DNUXSJ', 'DNVWRK'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Letter Coding — Decreasing Forward + Wrap', hi: 'अक्षर कोडिंग — घटता सीधा पैटर्न + चक्रीय मान' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. `INDIAN` (`9,14,4,9,1,14`) → `SWLPGS` (`19,23,12,16,7,19`): shifts are `+10, +9, +8, +7, +6, +5`.\n2. Apply to `TEMPLE` (`20,5,13,16,12,5`):\n   • `20 + 10 = 30` ⇒ `30 − 26 = 4 (D)`\n   • `5 + 9 = 14 (N)`, `13 + 8 = 21 (U)`, `16 + 7 = 23 (W)`, `12 + 6 = 18 (R)`, `5 + 5 = 10 (J)`\n3. Code = **DNUWRJ**.',
              hi: '1. `INDIAN` (`9,14,4,9,1,14`) → `SWLPGS` (`19,23,12,16,7,19`): अंतर `+10, +9, +8, +7, +6, +5`।\n2. `TEMPLE` (`20,5,13,16,12,5`): `20+10=30` ⇒ `30−26=4 (D)`, `5+9=14 (N)`, `13+8=21 (U)`, `16+7=23 (W)`, `12+6=18 (R)`, `5+5=10 (J)` → **DNUWRJ**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Check 1st wrap (`T(20)+10 = 30 → 4 = D`) and last (`E(5)+5 = 10 = J`) + 2nd (`E+9=N`) → **DNUWRJ**.',
              hi: 'पहला (`20+10−26=4=D`), दूसरा (`5+9=N`) व अंतिम (`5+5=J`) मिलाते ही **DNUWRJ** पक्का!',
            },
          },
        ],
      },
    },
    {
      id: 'q2',
      examTag: 'Master Concept • Reverse 1.2',
      level: 'level2_mod',
      question: {
        en: 'If `CHAIR` is coded as `OFXEZ`, then how is `TABLE` coded?',
        hi: 'यदि `CHAIR` को `OFXEZ` लिखा जाता है, तो `TABLE` को कैसे लिखा जाएगा?',
      },
      options: { en: ['BIYXQ', 'QXYIB', 'BIXYQ', 'AJXWP'], hi: ['BIYXQ', 'QXYIB', 'BIXYQ', 'AJXWP'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Letter Coding — Reverse −3 + Underflow', hi: 'अक्षर कोडिंग — विपरीत क्रम −3 नियम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Reverse `CHAIR` → `RIAHC` (`18,9,1,8,3`) and subtract `3` (`A=27, C=29`):\n   `18−3=15(O), 9−3=6(F), 27−3=24(X), 8−3=5(E), 29−3=26(Z)` → `OFXEZ`.\n2. Reverse `TABLE` → `ELBAT` (`5,12,2,1,20`) and subtract `3`:\n   `5−3=2(B), 12−3=9(I), 28−3=25(Y), 27−3=24(X), 20−3=17(Q)` → **BIYXQ**.',
              hi: '1. `CHAIR` को उल्टा (`RIAHC`) कर हर अक्षर से `3` घटाने पर (`A=27, C=29`) `OFXEZ` मिलता है।\n2. `TABLE` को उल्टा (`ELBAT`) कर `−3` करें: `E−3=B, L−3=I, B−3=Y, A−3=X, T−3=Q` → **BIYXQ**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Reverse `TABLE` (`ELBAT`), shift outer letters `−3` (`E−3=B`, `T−3=Q`) & `B−3 = 28−3 = Y` → **BIYXQ**.',
              hi: '`ELBAT` के पहले-अंतिम में `−3` (`B...Q`) व `B−3=Y` से **BIYXQ**।',
            },
          },
        ],
      },
    },
    {
      id: 'q3',
      examTag: 'Master Concept • Cross 1.3',
      level: 'level3_hard',
      question: {
        en: 'In a certain code language, `VENTURE` is coded as `CUZXQCQ`. How is `PAINTER` coded?',
        hi: 'एक निश्चित कूट भाषा में `VENTURE` को `CUZXQCQ` लिखा जाता है। उसी भाषा में `PAINTER` को कैसे लिखा जाएगा?',
      },
      options: { en: ['YOYRLPD', 'YOXRLPD', 'ZOYRLQD', 'YOYSLPD'], hi: ['YOYRLPD', 'YOXRLPD', 'ZOYRLQD', 'YOYSLPD'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Letter Coding — Symmetric `2 | 3 | 2` Cross Pattern', hi: 'अक्षर कोडिंग — सममित `2 | 3 | 2` क्रॉस पैटर्न' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Split 7 letters into `2 | 3 | 2` blocks and cross-reverse each block:\n• `VE`: `E(5)−2=C(3), V(22)−1=U(21)` | `NTU`: `U+5=Z, T+4=X, N+3=Q` | `RE`: `E−2=C, R−1=Q`.\nApply to `PA | INT | ER`:\n• `PA`: `A(27)−2=25(Y), P(16)−1=15(O)` → `YO`\n• `INT`: `T+5=25(Y), N+4=18(R), I+3=12(L)` → `YRL`\n• `ER`: `R−2=16(P), E−1=4(D)` → `PD`\nCode = **YOYRLPD**.',
              hi: '7 अक्षरों को `2 | 3 | 2` खंडों में बाँटकर प्रत्येक में क्रॉस नियम (`−2,−1 | +5,+4,+3 | −2,−1`) लगाएँ:\n• `PA`: `A−2=Y, P−1=O`\n• `INT`: `T+5=Y, N+4=R, I+3=L`\n• `ER`: `R−2=P, E−1=D`\nउत्तर = **YOYRLPD**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Check outer pairs (`YO...PD`) and middle letter (`N+4=R`) → **YOYRLPD**.',
              hi: 'बाहरी जोड़ियाँ (`YO...PD`) व मध्य (`N+4=R`) मिलाते ही **YOYRLPD** तय!',
            },
          },
        ],
      },
    },

    // Type 2
    {
      id: 'q4',
      examTag: 'Master Concept • Position 1.4',
      level: 'level2_mod',
      question: {
        en: 'If `MANUFACTURE` is coded as `AMFUNUTCARE`, how is `ELECTRONICS` coded?',
        hi: 'यदि `MANUFACTURE` को `AMFUNUTCARE` लिखा जाता है, तो `ELECTRONICS` को कैसे लिखा जाएगा?',
      },
      options: { en: ['LETCEINORCS', 'LTECINORECS', 'LETCEIRONCS', 'ELCTEINORCS'], hi: ['LETCEINORCS', 'LTECINORECS', 'LETCEIRONCS', 'ELCTEINORCS'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Position Coding — Variable Block Reverse (2-3-4-2)', hi: 'स्थान कोडिंग — `2-3-4-2` ब्लॉक पलटना' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Partition 11 letters as `2 | 3 | 4 | 2`; reverse the first 3 blocks and keep the last 2 letters fixed:\n`MA | NUF | ACTU | RE` → `AM | FUN | UTCA | RE`.\nApply to `EL | ECT | RONI | CS` → `LE | TCE | INOR | CS` = **LETCEINORCS**.',
              hi: '11 अक्षरों को `2 | 3 | 4 | 2` में बाँटकर पहले 3 ब्लॉक उलटें व अंतिम 2 स्थिर रखें:\n`EL | ECT | RONI | CS` → `LE | TCE | INOR | CS` = **LETCEINORCS**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Check `LE` at start + `CS` unchanged at end + 4-block `RONI → INOR` → **LETCEINORCS**.',
              hi: 'शुरू में `LE`, अंत में `CS` और `RONI → INOR` मिलाते ही **LETCEINORCS**!',
            },
          },
        ],
      },
    },
    {
      id: 'q5',
      examTag: 'Master Concept • Position 1.4',
      level: 'level1_basic',
      question: {
        en: 'If `PHYSICS` is written as `CHIPSSY`, how will `HISTORY` be written?',
        hi: 'यदि `PHYSICS` को `CHIPSSY` लिखा जाता है, तो `HISTORY` को कैसे लिखा जाएगा?',
      },
      options: { en: ['HIORSTY', 'HIRSOYT', 'HIOSTYR', 'IHORSTY'], hi: ['HIORSTY', 'HIRSOYT', 'HIOSTYR', 'IHORSTY'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Position Coding — Alphabetical A–Z Sort', hi: 'स्थान कोडिंग — अंग्रेजी वर्णमाला क्रम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Letters of `PHYSICS` are simply sorted in ascending **alphabetical order** (`C < H < I < P < S = S < Y`).\nSort `HISTORY` (`8, 9, 19, 20, 15, 18, 25`) → `8, 9, 15, 18, 19, 20, 25` = **HIORSTY**.',
              hi: '`PHYSICS` के अक्षरों को **वर्णमाला क्रम (`A→Z`)** में सजाया गया है (`C,H,I,P,S,S,Y`)।\n`HISTORY` को A→Z सजाने पर: **HIORSTY**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Spot alphabetical order `CHIPSSY`; sort `HISTORY` directly (`H-I-O-R-S-T-Y`) → **HIORSTY**.',
              hi: '`HISTORY` के अक्षर सीधे A→Z क्रम में लगाएँ: **HIORSTY**।',
            },
          },
        ],
      },
    },
    {
      id: 'q6',
      examTag: 'Master Concept • Opposite 1.5',
      level: 'level1_basic',
      question: {
        en: 'If `HAND` is coded as `WMZS`, how is `SILK` coded in that language?',
        hi: 'यदि किसी कूट भाषा में `HAND` को `WMZS` लिखा जाता है, तो `SILK` को कैसे लिखा जाएगा?',
      },
      options: { en: ['HROP', 'PORH', 'PRHO', 'QORH'], hi: ['HROP', 'PORH', 'PRHO', 'QORH'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Opposite Letter Coding — Reverse Order', hi: 'विपरीत अक्षर कोडिंग — उल्टे क्रम में' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Take 27-Opposites from **right to left**: `D↔W, N↔M, A↔Z, H↔S` → `WMZS`.\nApply reverse opposite to `SILK`: `K↔P, L↔O, I↔R, S↔H` → **PORH**.',
              hi: 'अक्षरों के विपरीत (`योग = 27`) **दाएँ से बाएँ** लिखें: `D↔W, N↔M, A↔Z, H↔S` (`WMZS`)।\n`SILK` पर: `K↔P, L↔O, I↔R, S↔H` → **PORH**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Reverse `SILK` → `KLIS`, then read opposites (`Kanpur: K-P`, `Love: L-O`, `Indian Railway: I-R`, `High School: S-H`) → **PORH**.',
              hi: '`SILK` उलटें (`KLIS`) व ट्रिक लगाएँ (`K-P`, `L-O`, `I-R`, `S-H`) → **PORH**।',
            },
          },
        ],
      },
    },

    // Type 3
    {
      id: 'q7',
      examTag: 'Master Concept • Common 1.6',
      level: 'level1_basic',
      question: {
        en: 'If `KITE` is coded as `UVWX` and `NEXT` is coded as `ZXYW`, how is `TENT` coded?',
        hi: 'यदि `KITE` को `UVWX` और `NEXT` को `ZXYW` लिखा जाता है, तो `TENT` को कैसे लिखा जाएगा?',
      },
      options: { en: ['WXZW', 'WZXW', 'XWZW', 'WXWZ'], hi: ['WXZW', 'WZXW', 'XWZW', 'WXWZ'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Common / Direct Substitution Coding', hi: 'कॉमन / प्रत्यक्ष प्रतिस्थापन कोडिंग' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Verify positional correspondence on shared letters: `T` is 3rd in `KITE` (`W`) and 4th in `NEXT` (`W`) ⇒ `T = W`; `E` is 4th in `KITE` (`X`) and 2nd in `NEXT` (`X`) ⇒ `E = X`.\n2. From `NEXT = ZXYW`, `N = Z`.\n3. Therefore `TENT` → `T(W) E(X) N(Z) T(W)` = **WXZW**.',
              hi: '1. उभयनिष्ठ अक्षर मिलाएँ: `T = W` (दोनों में `W`) व `E = X` (दोनों में `X`)। अतः सीधा प्रतिस्थापन है।\n2. `NEXT = ZXYW` से `N = Z`।\n3. `TENT` → **WXZW**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Confirm `T=W`, `E=X`, `N=Z` directly and substitute → **WXZW**.',
              hi: 'सीधे `T=W, E=X, N=Z` रखकर **WXZW** चुनें।',
            },
          },
        ],
      },
    },
    {
      id: 'q8',
      examTag: 'Master Concept • Illogical 1.7',
      level: 'level2_mod',
      question: {
        en: 'Solve the coding analogy:\n`YLEAR : TELA :: DLCO : ?`',
        hi: 'दी गई कूट सादृश्यता हल कीजिए:\n`YLEAR : TELA :: DLCO : ?`',
      },
      options: { en: ['HOT', 'TOH', 'WARM', 'COOL'], hi: ['HOT', 'TOH', 'WARM', 'COOL'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Illogical Coding — Jumbled Antonym Words', hi: 'अतार्किक कोडिंग — अव्यवस्थित विलोम शब्द' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Unscramble the letters:\n• `YLEAR` → **EARLY**\n• `TELA` → **LATE** (Antonym)\n• `DLCO` → **COLD** → Opposite meaning = **HOT**.',
              hi: 'अव्यवस्थित अक्षरों को अर्थपूर्ण बनाएँ:\n• `YLEAR` = **EARLY** व `TELA` = **LATE** (विलोम जोड़ी)\n• `DLCO` = **COLD** ⇒ इसका विलोम = **HOT**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Whenever letter rank shifts fail completely, look for hidden English words (`EARLY : LATE :: COLD : HOT`) → **HOT**.',
              hi: 'जब कोई अक्षर-शिफ्ट न बने, तुरंत छिपे हुए अंग्रेजी शब्द खोजें → **HOT**।',
            },
          },
        ],
      },
    },
    {
      id: 'q9',
      examTag: 'Master Concept • Illogical 1.7',
      level: 'level1_basic',
      question: {
        en: 'Find the missing letter in the logical sequence:\n`I, V, X, ?, C, D, M`',
        hi: 'दी गई तार्किक श्रृंखला में लुप्त अक्षर ज्ञात कीजिए:\n`I, V, X, ?, C, D, M`',
      },
      options: { en: ['L', 'K', 'N', 'P'], hi: ['L', 'K', 'N', 'P'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Illogical / Knowledge Sequence — Roman Numerals', hi: 'तार्किक ज्ञान क्रम — रोमन संख्याएँ' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Ascending Roman numerals: `I(1), V(5), X(10), L(50), C(100), D(500), M(1000)`.\nMissing symbol for `50` = **L**.',
              hi: 'आरोही क्रम में रोमन संख्याएँ: `I(1), V(5), X(10), L(50), C(100), D(500), M(1000)`।\n`50` का प्रतीक = **L**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Recognize standard Roman numeral symbols (`I, V, X, L, C, D, M`) immediately → **L**.',
              hi: 'सीधे रोमन अंक `I, V, X, L, C, D, M` पहचानें → **L**।',
            },
          },
        ],
      },
    },

    // Type 4
    {
      id: 'q10',
      examTag: 'Master Concept • Number 2.1',
      level: 'level1_basic',
      question: {
        en: 'If `CAT = 24` and `SAD = 24`, then `SHE = ?`',
        hi: 'यदि `CAT = 24` और `SAD = 24` है, तो `SHE = ?`',
      },
      options: { en: ['30', '32', '34', '28'], hi: ['30', '32', '34', '28'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Number Coding — Direct Place Value Sum', hi: 'संख्या कोडिंग — प्रत्यक्ष स्थानीय मान योग' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '`CAT = 3 + 1 + 20 = 24`; `SAD = 19 + 1 + 4 = 24`.\n`SHE = 19 + 8 + 5` = **32**.',
              hi: '`CAT = 3+1+20 = 24`; `SAD = 19+1+4 = 24`।\n`SHE = 19+8+5` = **32**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Always test `Add` first: `19 + 8 + 5` = **32**.',
              hi: 'पहली जाँच हमेशा `योग` से करें: `19+8+5` = **32**।',
            },
          },
        ],
      },
    },
    {
      id: 'q11',
      examTag: 'Master Concept • Number 2.1',
      level: 'level1_basic',
      question: {
        en: 'If `E = 5` and `HOTEL = 12`, then `LAMB = ?`',
        hi: 'यदि `E = 5` और `HOTEL = 12` है, तो `LAMB = ?`',
      },
      options: { en: ['7', '8', '9', '10'], hi: ['7', '8', '9', '10'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Number Coding — Sum ÷ Number of Letters', hi: 'संख्या कोडिंग — योग ÷ अक्षरों की संख्या' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Pattern = `ΣRanks ÷ Number of Letters`:\n• `E = 5 ÷ 1 = 5`\n• `HOTEL = (8 + 15 + 20 + 5 + 12) ÷ 5 = 60 ÷ 5 = 12`\n• `LAMB = (12 + 1 + 13 + 2) ÷ 4 = 28 ÷ 4` = **7**.',
              hi: 'सूत्र = `अक्षर मानों का योग ÷ कुल अक्षर`:\n• `HOTEL = (8+15+20+5+12) ÷ 5 = 60 ÷ 5 = 12`\n• `LAMB = (12+1+13+2) ÷ 4 = 28 ÷ 4` = **7**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Total sum `28` divided by `4` letters = **7**.',
              hi: 'योग `28` को `4` अक्षरों से भाग देने पर **7**।',
            },
          },
        ],
      },
    },
    {
      id: 'q12',
      examTag: 'Master Concept • Number 2.1',
      level: 'level3_hard',
      question: {
        en: 'If `ZIP = 198` and `ZAP = 246`, then `MAP = ?`',
        hi: 'यदि `ZIP = 198` और `ZAP = 246` है, तो `MAP = ?`',
      },
      options: { en: ['306', '318', '324', '294'], hi: ['306', '318', '324', '294'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Number Coding — Opposite Sum × n + c', hi: 'संख्या कोडिंग — विपरीत योग × n + c' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Take 27-Opposite ranks (`ΣOpp × 6 + 18`):\n• `ZIP` → Opp `ARK` (`1+18+11 = 30`) ⇒ `30 × 6 + 18 = 198`\n• `ZAP` → Opp `AZK` (`1+26+11 = 38`) ⇒ `38 × 6 + 18 = 246`\n• `MAP` → Opp `NZK` (`14+26+11 = 51`) ⇒ `51 × 6 + 18 = 306 + 18` = **324**.',
              hi: 'विपरीत अक्षर मानों का योग `× 6 + 18`:\n• `ZIP` (`1+18+11=30`) ⇒ `30×6+18 = 198`\n• `ZAP` (`1+26+11=38`) ⇒ `38×6+18 = 246`\n• `MAP` (`14+26+11=51`) ⇒ `51×6+18` = **324**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Compare `ZAP − ZIP`: `A(1)` vs `I(9)` opposite diff = `+8`, code diff = `246 − 198 = +48` (`8 × 6`)! Thus multiplier is `×6`, offset `198 − 30×6 = +18` ⇒ `51×6 + 18` = **324**.',
              hi: '`ZAP − ZIP` अंतर `+48` और विपरीत मान अंतर `+8` है (`48 ÷ 8 = 6`), यानी नियम `× 6 + 18` है ⇒ **324**।',
            },
          },
        ],
      },
    },

    // Type 5
    {
      id: 'q13',
      examTag: 'Master Concept • Vowel Code 2.2',
      level: 'level1_basic',
      question: {
        en: 'If `REQUEST` is coded as `S2R52TU`, how will `ACID` be coded?',
        hi: 'यदि `REQUEST` को `S2R52TU` लिखा जाता है, तो `ACID` को कैसे लिखा जाएगा?',
      },
      options: { en: ['1D3E', 'B3D4', '1C3E', '2D4E'], hi: ['1D3E', 'B3D4', '1C3E', '2D4E'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Vowel-Consonant Mixed Rule (A=1..U=5)', hi: 'स्वर-व्यंजन मिश्रित नियम (A=1..U=5)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Rule: **Vowels → `A=1, E=2, I=3, O=4, U=5`**; **Consonants → `+1` letter**.\n• `REQUEST`: `R+1=S, E=2, Q+1=R, U=5, E=2, S+1=T, T+1=U` → `S2R52TU`.\n• `ACID`: `A=1, C+1=D, I=3, D+1=E` → **1D3E**.',
              hi: 'नियम: **स्वर → `A=1, E=2, I=3, O=4, U=5`** तथा **व्यंजन → `+1`**।\n`ACID`: `A=1, C+1=D, I=3, D+1=E` → **1D3E**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Digits appear ONLY at vowel slots (`2, 5, 2`) ⇒ immediately apply `A=1, I=3` & `C+1=D, D+1=E` → **1D3E**.',
              hi: 'केवल स्वर स्थानों पर अंक दिखते ही `A=1, I=3` व व्यंजन `+1` लगाएँ → **1D3E**।',
            },
          },
        ],
      },
    },
    {
      id: 'q14',
      examTag: 'Mains Special • CV Template 2.2',
      level: 'level3_hard',
      question: {
        en: 'Study the codes:\n`ONE → (0)(5)(0)` | `CUT → (5)(10)(5)` | `SEAT → (5)(15)(15)(5)` | `DEEP → (5)(20)(20)(5)` | `NONE → (5)(25)(5)(25)` | `OPEN → (30)(5)(30)(5)`\nFind the codes for **(i) DATA** and **(ii) AGED**:',
        hi: 'कूट पैटर्न समझें:\n`ONE → (0)(5)(0)` | `CUT → (5)(10)(5)` | `SEAT → (5)(15)(15)(5)` | `DEEP → (5)(20)(20)(5)` | `NONE → (5)(25)(5)(25)` | `OPEN → (30)(5)(30)(5)`\n**(i) DATA** और **(ii) AGED** के कूट क्रमशः क्या होंगे?',
      },
      options: {
        en: ['(5)(25)(5)(25) and (30)(5)(30)(5)', '(5)(20)(5)(20) and (30)(5)(30)(5)', '(5)(15)(5)(15) and (25)(5)(25)(5)', '(30)(5)(30)(5) and (5)(25)(5)(25)'],
        hi: ['(5)(25)(5)(25) और (30)(5)(30)(5)', '(5)(20)(5)(20) और (30)(5)(30)(5)', '(5)(15)(5)(15) और (25)(5)(25)(5)', '(30)(5)(30)(5) और (5)(25)(5)(25)'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Mains Special — Consonant/Vowel Skeleton Template', hi: 'मेन्स विशेष — व्यंजन-स्वर खाँचा पैटर्न' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Every **Consonant (`C`) = `5`**. **Vowel (`V`)** scales by `+5` per CV structure:\n• `V-C-V` (`ONE`) → `V = 0`\n• `C-V-C` (`CUT`) → `V = 10`\n• `C-V₁-V₂-C` (`SEAT`) → `V = 15`\n• `C-V-V-C` identical (`DEEP`) → `V = 20`\n• `C-V-C-V` (`NONE`) → `V = 25`\n• `V-C-V-C` (`OPEN`) → `V = 30`.\nThus `DATA` (`C-V-C-V`) = **(5)(25)(5)(25)** and `AGED` (`V-C-V-C`) = **(30)(5)(30)(5)**.',
              hi: 'प्रत्येक **व्यंजन (`C`) = `5`** तथा **स्वर (`V`)** शब्द के CV-खाँचे के अनुसार `5` के गुणज में बढ़ता है:\n• `DATA` (`C-V-C-V`, `NONE` जैसा) = **(5)(25)(5)(25)**\n• `AGED` (`V-C-V-C`, `OPEN` जैसा) = **(30)(5)(30)(5)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Match the `C/V` skeleton directly: `DATA` matches `NONE` (`C-V-C-V`); `AGED` matches `OPEN` (`V-C-V-C`)!',
              hi: 'सीधे `C/V` संरचना मिलाएँ: `DATA = NONE` व `AGED = OPEN`!',
            },
          },
        ],
      },
    },
    {
      id: 'q15',
      examTag: 'Alphametic • Cryptarithmetic 2.3',
      level: 'level3_hard',
      question: {
        en: 'In the addition below, each letter stands for a unique digit (`0–9`), and **no letter represents `3` or `4`**:\n`WHOM + AMOD = AMEND`\nWhat 5-digit number does **AMEND** represent?',
        hi: 'नीचे दिए गए जोड़ में प्रत्येक अक्षर एक अद्वितीय अंक (`0–9`) का परिचालक है, लेकिन **कोई भी अक्षर `3` या `4` नहीं है**:\n`WHOM + AMOD = AMEND`\n**AMEND** का 5-अंकीय मान क्या होगा?',
      },
      options: { en: ['10725', '10825', '10925', '10835'], hi: ['10725', '10825', '10925', '10835'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Alphametic / Cryptarithmetic Addition', hi: 'अक्षरांक जोड़ पहेली (Cryptarithmetic)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Max carry in 2-number addition = `1` ⇒ **`A = 1`**.\n2. Units: `M + D = D` ⇒ **`M = 0`**.\n3. Thousands: `W + A(1) + carry = 10 + M(0)` ⇒ **`W = 9`** (carry from `H+0` = 0).\n4. Tens: `O + O = 10 + N` (needs carry 1 so `O ≥ 5`); remaining digits `{2, 5, 6, 7, 8}` give **`O = 6`** (`6+6=12` ⇒ **`N = 2`**).\n5. Hundreds: `H + 0 + 1 = E` ⇒ **`H = 7, E = 8`**, leaving **`D = 5`**.\n6. Check: `9760 + 1065` = **10825** (`AMEND`).',
              hi: '1. दो संख्याओं के जोड़ में अधिकतम हासिल = `1` ⇒ **`A = 1`**।\n2. इकाई में `M + D = D` ⇒ **`M = 0`**; अतः बाईं ओर `W + 1 = 10` ⇒ **`W = 9`**।\n3. शेष अंक `{2, 5, 6, 7, 8}` (`3, 4` वर्जित): `O + O = 10 + N` में `O = 6` (`6+6 = 12` ⇒ `N = 2`), फिर `H + 1 = E` (`H = 7, E = 8`) और `D = 5`।\n4. सत्यापन: `9760 + 1065` = **10825** (`AMEND`)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Lock `A=1, M=0, W=9` in 5 seconds, reject `10835` (uses forbidden `3`), then test `O=6 ⇒ N=2, H=7, E=8, D=5` → **10825**.',
              hi: '`A=1, M=0` से शुरुआत `10...` तय; `3` वर्जित होने से `10835` कटा; `H+1=E` (`7,8`) से **10825**।',
            },
          },
        ],
      },
    },

    // Type 6
    {
      id: 'q16',
      examTag: 'Master Concept • Chinese 3.1',
      level: 'level2_mod',
      question: {
        en: 'In a code language:\n`She is good = 1 2 5` | `is he bad = 5 7 9` | `are we good = 2 8 4`\nWhat is the code for **`are he go`**?',
        hi: 'एक कूट भाषा में:\n`She is good = 1 2 5` | `is he bad = 5 7 9` | `are we good = 2 8 4`\nतो **`are he go`** का संभावित कोड क्या होगा?',
      },
      options: { en: ['369', '872', '378', '136'], hi: ['369', '872', '378', '136'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Chinese Coding — Ambiguity & New Word Rule', hi: 'चाइनीज़ कोडिंग — नए शब्द का कोड नियम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• `is` (Lines 1,2) = `5`; `good` (Lines 1,3) = `2`; `She` = `1`.\n• `he / bad` = `7 / 9`; `are / we` = `8 / 4`.\n• For `are he go`: need one from `{4, 8}`, one from `{7, 9}`, and one **unused digit** for new word `go`.\n• `369` lacks `4/8`; `872` reuses `2` (`good`); `136` lacks `4/8` & `7/9`; **`378`** has `8(are) + 7(he) + 3(new)` ✓.',
              hi: '• `is = 5`, `good = 2`, `She = 1`, `he/bad = 7/9`, `are/we = 8/4`।\n• `are he go` में एक `{4,8}`, एक `{7,9}` और `go` के लिए एक **नया अंक** होना चाहिए।\n• केवल **378** (`8 + 7 + नया 3`) तीनों शर्तें पूरी करता है!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Eliminate `872` (reuses `2 = good`), `136` (reuses `1 = She`), `369` (no `4/8`) → **378**.',
              hi: 'ज्ञात कोड (`1, 2`) दोहराने वाले व `{4,8}` रहित विकल्प काटें → **378**।',
            },
          },
        ],
      },
    },
    {
      id: 'q17',
      examTag: 'Master Concept • Substitution 3.2',
      level: 'level1_basic',
      question: {
        en: 'If `Red` **means** `Yellow`, `Yellow` **means** `Blue`, `Blue` **means** `Orange`, `Orange` **means** `Green`, and `Green` **means** `Red`, what is the colour of **Clear Sky** and **Blood** respectively?',
        hi: 'यदि `लाल` **का अर्थ** `पीला`, `पीला` **का मतलब** `नीला`, `नीला` **का मतलब** `नारंगी`, `नारंगी` **का मतलब** `हरा` और `हरा` **का मतलब** `लाल` है, तो **खुले आसमान** और **खून** का रंग क्रमशः क्या होगा?',
      },
      options: { en: ['Yellow, Green', 'Orange, Yellow', 'Blue, Red', 'Green, Yellow'], hi: ['पीला, हरा', 'नारंगी, पीला', 'नीला, लाल', 'हरा, पीला'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Substitution Coding — "Means" Rule', hi: 'प्रतिस्थापन कोडिंग — "का अर्थ (Means)" नियम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Real Clear Sky = `Blue`. Chain says `"Yellow means Blue"`, so `Blue` is meant by **Yellow**.\nReal Blood = `Red`. `"Green means Red"`, so `Red` is meant by **Green**.',
              hi: 'खुला आसमान = `नीला` (`पीला का अर्थ नीला` ⇒ **पीला**)। खून = `लाल` (`हरा का मतलब लाल` ⇒ **हरा**)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Keyword **"means"** ⇒ pick the word **Just Before** the real answer (`Yellow` before `Blue`; `Green` before `Red`) → **Yellow, Green**.',
              hi: 'शब्द **"का अर्थ (means)"** ⇒ वास्तविक उत्तर के **ठीक पहले वाला** चुनें (`पीला, हरा`)!',
            },
          },
        ],
      },
    },
    {
      id: 'q18',
      examTag: 'Master Concept • Substitution 3.2',
      level: 'level1_basic',
      question: {
        en: 'If `Red` **is called** `Yellow`, `Yellow` **is called** `Blue`, `Blue` **is called** `Orange`, `Orange` **is called** `Green`, and `Green` **is called** `Red`, what is the colour of **Clear Sky** and **Blood** respectively?',
        hi: 'यदि `लाल` **को** `पीला` **कहा जाए**, `पीले` **को** `नीला`, `नीले` **को** `नारंगी`, `नारंगी` **को** `हरा` और `हरे` **को** `लाल` कहा जाए, तो **खुले आसमान** और **खून** का रंग क्रमशः क्या होगा?',
      },
      options: { en: ['Yellow, Green', 'Orange, Yellow', 'Orange, Green', 'Blue, Red'], hi: ['पीला, हरा', 'नारंगी, पीला', 'नारंगी, हरा', 'नीला, लाल'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Substitution Coding — "Is Called" Rule', hi: 'प्रतिस्थापन कोडिंग — "कहा जाए (Is Called)" नियम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Real Clear Sky = `Blue`, and `Blue` is called **Orange**.\nReal Blood = `Red`, and `Red` is called **Yellow**.',
              hi: 'वास्तविक आसमान = `नीला` (नीले को **नारंगी** कहा जाए)। वास्तविक खून = `लाल` (लाल को **पीला** कहा जाए)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Keyword **"is called"** ⇒ pick the word **Just After** the real answer (`Orange` after `Blue`; `Yellow` after `Red`) → **Orange, Yellow**.',
              hi: 'शब्द **"कहा जाए (is called)"** ⇒ वास्तविक उत्तर के **ठीक बाद वाला** चुनें (**नारंगी, पीला**)!',
            },
          },
        ],
      },
    },

    // Type 7
    {
      id: 'q19',
      examTag: 'Bank New Pattern • 3.3A',
      level: 'level2_mod',
      question: {
        en: 'Study the New-Pattern codes:\n`Diverse place with beliefs = C6F O4F V3I A6T`\n`Then Forming an Alliance = S3O E6H Z1O Z7I`\n`Light Years Would they = K4U X4T V4E S3Z`\nFind the codes for **(i) Version** and **(ii) Bad**:',
        hi: 'नए बैंक पैटर्न के कूट देखें:\n`Diverse place with beliefs = C6F O4F V3I A6T`\n`Then Forming an Alliance = S3O E6H Z1O Z7I`\n`Light Years Would they = K4U X4T V4E S3Z`\n**(i) Version** और **(ii) Bad** के कूट क्रमशः क्या होंगे?',
      },
      options: { en: ['U6O and A2E', 'U7O and A3E', 'W6O and C2E', 'U6N and A2C'], hi: ['U6O और A2E', 'U7O और A3E', 'W6O और C2E', 'U6N और A2C'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'New Bank Pattern — Letter + Number + Letter', hi: 'नया बैंक पैटर्न — अक्षर + अंक + अक्षर' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Pattern = `[First Letter − 1] [Total Letters − 1] [Last Letter + 1]`:\nVerify `place` (5): `p−1=O, 5−1=4, e+1=F` → `O4F`; `Then` (4): `T−1=S, 4−1=3, n+1=O` → `S3O`.\n• `Version` (7): `V−1=U`, `7−1=6`, `n+1=O` → **U6O**\n• `Bad` (3): `B−1=A`, `3−1=2`, `d+1=E` → **A2E**.',
              hi: 'सूत्र = `[पहला अक्षर − 1] [कुल अक्षर − 1] [अंतिम अक्षर + 1]`:\n• `Version` (7 अक्षर): `V−1=U`, `7−1=6`, `n+1=O` → **U6O**\n• `Bad` (3 अक्षर): `B−1=A`, `3−1=2`, `d+1=E` → **A2E**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Match unique 5-letter `place → O4F` & `an → Z1O` (`n+1=O`) to crack all 3 slots in one glance → **U6O and A2E**.',
              hi: '`place → O4F` और `an → Z1O` (`n+1=O`) से तुरंत **U6O और A2E** पक्का!',
            },
          },
        ],
      },
    },
    {
      id: 'q20',
      examTag: 'Bank New Pattern • 3.3B',
      level: 'level3_hard',
      question: {
        en: 'Study the codes:\n`earlier in the last = 12#U 20@F 9*O 5^S`\n`Money should not be = 13$Z 2*F 14@U 19%E`\n`top decision making body = 20@Q 2#Z 13%H 4&O`\nFind the codes for **(i) Brief** and **(ii) Reason**:',
        hi: 'दिए गए कूट देखें:\n`earlier in the last = 12#U 20@F 9*O 5^S`\n`Money should not be = 13$Z 2*F 14@U 19%E`\n`top decision making body = 20@Q 2#Z 13%H 4&O`\n**(i) Brief** और **(ii) Reason** के कूट क्रमशः क्या होंगे?',
      },
      options: { en: ['2$G and 18%O', '2#G and 18$O', '2$E and 18%M', '3$G and 18@O'], hi: ['2$G और 18%O', '2#G और 18$O', '2$E और 18%M', '3$G और 18@O'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'New Bank Pattern — Number + Symbol + Letter', hi: 'नया बैंक पैटर्न — अंक + प्रतीक + अक्षर' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. **First Number** = 1st letter rank (`B=2`, `R=18`).\n2. **Symbol** = Word length (`2=*, 3=@, 4=#, 5=$, 6=%, 7=^, 8=&`).\n3. **Last Letter** = Last letter `+ 1` (`f+1=G`, `n+1=O`).\nThus `Brief` (5) = **2$G**, `Reason` (6) = **18%O**.',
              hi: '1. **पहला अंक** = पहले अक्षर का मान (`B=2, R=18`)।\n2. **प्रतीक** = अक्षर संख्या (`2=*, 3=@, 4=#, 5=$, 6=%, 7=^, 8=&`)।\n3. **अंतिम अक्षर** = अंतिम अक्षर `+ 1` (`f+1=G, n+1=O`)।\nअतः `Brief` = **2$G**, `Reason` = **18%O**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Spot shortest words `in` (`9*O`) and `Money` (`13$Z` ⇒ 5=`$`) + `should` (`19%E` ⇒ 6=`%`) → **2$G and 18%O**.',
              hi: '`Money` (5=`$`) और `should` (6=`%`) से लंबाई-प्रतीक तुरंत मिल गए → **2$G और 18%O**।',
            },
          },
        ],
      },
    },
    {
      id: 'q21',
      examTag: 'Bank New Pattern • 3.3C',
      level: 'level3_hard',
      question: {
        en: 'Study the codes:\n`Actors Copying idiots = ZL8 RL9 RRL8`\n`People Split Personality = VVL8 R7 ZVRL13`\nWhat is the code for **`notification`**?',
        hi: 'दिए गए कूट देखें:\n`Actors Copying idiots = ZL8 RL9 RRL8`\n`People Split Personality = VVL8 R7 ZVRL13`\nशब्द **`notification`** का कूट क्या होगा?',
      },
      options: { en: ['ZRRRLL14', 'LRRRLZ14', 'ZRRRLL12', 'ZRRRLO14'], hi: ['ZRRRLL14', 'LRRRLZ14', 'ZRRRLL12', 'ZRRRLO14'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'New Bank Pattern — Sorted Vowel-Opposite + Length+2', hi: 'नया बैंक पैटर्न — क्रमबद्ध स्वर-विपरीत + लंबाई+2' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. **Letters**: Extract all vowels, sort them **A→Z**, then replace with **27-Opposite** (`A↔Z, E↔V, I↔R, O↔L, U↔F`).\n2. **Number**: `Total letters + 2`.\n3. Check `People` (6, vowels `e,o,e` → `e,e,o` → `VVL`, `6+2=8` → `VVL8`).\n4. For `notification` (12 letters; vowels `o,i,i,a,i,o` → sorted `a,i,i,i,o,o` → opposites `Z,R,R,R,L,L`; `12+2=14`) → **ZRRRLL14**.',
              hi: '1. **अक्षर**: शब्द के सभी स्वर A→Z क्रम में लगाएँ व उनके **27-विपरीत** लिखें (`A↔Z, E↔V, I↔R, O↔L, U↔F`)।\n2. **संख्या**: `कुल अक्षर + 2`।\n3. `notification` (12 अक्षर; स्वर `a,i,i,i,o,o` → विपरीत `Z,R,R,R,L,L`; `12+2=14`) → **ZRRRLL14**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Length `12 + 2 = 14` eliminates `12`; sorted vowels start with `a ↔ Z` (`Z...`) and use `I↔R, O↔L` only → **ZRRRLL14**.',
              hi: 'अंक `12 + 2 = 14` व पहला स्वर `a ↔ Z` (`Z...14`) देखते ही **ZRRRLL14** तय!',
            },
          },
        ],
      },
    },

    // Type 8
    {
      id: 'q22',
      examTag: 'Master Concept • Binary 4',
      level: 'level1_basic',
      question: {
        en: 'Convert the binary code `111011` into its equivalent decimal number:',
        hi: 'बाइनरी कूट `111011` को दशमलव संख्या में बदलें:',
      },
      options: { en: ['57', '59', '61', '55'], hi: ['57', '59', '61', '55'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Binary Coding — Base-2 to Decimal', hi: 'बाइनरी कोडिंग — बाइनरी से दशमलव रूपांतरण' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Write powers of 2 right-to-left (`32, 16, 8, 4, 2, 1`) above `1 1 1 0 1 1` and add values where bit = `1`:\n`32 + 16 + 8 + 0 + 2 + 1` = **59**.',
              hi: 'दाएँ से बाएँ 2 की घातें (`32, 16, 8, 4, 2, 1`) लिखकर केवल `1` वाले मान जोड़ें:\n`32 + 16 + 8 + 0 + 2 + 1` = **59**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '6 ones (`111111`) = `63`; subtract the missing `4` bit (`0`) ⇒ `63 − 4` = **59**!',
              hi: 'सभी 6 अंक `1` होते तो `63` होता; `4` वाला अंक `0` है, अतः `63 − 4` = **59**!',
            },
          },
        ],
      },
    },
    {
      id: 'q23',
      examTag: 'Master Concept • Symbol Binary 4',
      level: 'level2_mod',
      question: {
        en: 'In a binary code, `0` is written as `.` and `1` is written as `*` (`0→.`, `1→*`, `2→*.`, `3→**`, `4→*..`). What will `(***) (**)` represent?',
        hi: 'एक बाइनरी कूट में `0` को `.` और `1` को `*` लिखा जाता है (`0→.`, `1→*`, `2→*.`, `3→**`, `4→*..`), तो `(***) (**)` किसे दर्शाएगा?',
      },
      options: { en: ['*****', '*.*.*', '*...**', '**..*'], hi: ['*****', '*.*.*', '*...**', '**..*'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Binary Coding — Symbol Multiplication', hi: 'बाइनरी कोडिंग — प्रतीक गुणा संक्रिया' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Convert `* = 1, . = 0`: `(***)` = `111₂ = 4+2+1 = 7`; `(**)` = `11₂ = 2+1 = 3`.\n2. Multiply: `7 × 3 = 21`.\n3. Express `21` in powers of 2: `16 + 4 + 1 = 10101₂` → **`*.*.*`**.',
              hi: '1. `* = 1, . = 0` रखने पर: `(***) = 111₂ = 7` तथा `(**) = 11₂ = 3`।\n2. गुणनफल = `7 × 3 = 21`।\n3. `21 = 16 + 4 + 1 = 10101₂` → **`*.*.*`**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`7 × 3 = 21 = 16 + 4 + 1` (alternating powers `1,0,1,0,1`) → **`*.*.*`**.',
              hi: '`7 × 3 = 21` (`16+4+1` = वैकल्पिक `1,0,1,0,1`) → **`*.*.*`**।',
            },
          },
        ],
      },
    },
  ],
  tables: [
    {
      id: 't1',
      title: { en: 'All 13 Opposite Alphabet Pairs (Sum = 27) & Memory Mnemonics', hi: 'सभी 13 विपरीत अक्षर जोड़े (योग = 27) एवं याद करने की ट्रिक' },
      headers: {
        en: ['Pair (Left ↔ Right)', 'Memory Trick', 'Sum Check', 'Pair (Left ↔ Right)', 'Memory Trick'],
        hi: ['विपरीत जोड़ा', 'याद रखने की ट्रिक', 'योग सत्यापन', 'विपरीत जोड़ा', 'याद रखने की ट्रिक'],
      },
      rows: [
        [
          { en: '**A ↔ Z**', hi: '**A ↔ Z**' },
          { en: 'A to Z', hi: 'A to Z' },
          { en: '`1 + 26 = 27`', hi: '`1 + 26 = 27`' },
          { en: '**H ↔ S**', hi: '**H ↔ S**' },
          { en: '**H**igh **S**chool (`8 + 19 = 27`)', hi: '**H**igh **S**chool (`8 + 19 = 27`)' },
        ],
        [
          { en: '**B ↔ Y**', hi: '**B ↔ Y**' },
          { en: '**BY**e', hi: '**BY**e' },
          { en: '`2 + 25 = 27`', hi: '`2 + 25 = 27`' },
          { en: '**I ↔ R**', hi: '**I ↔ R**' },
          { en: '**I**ndian **R**ailway (`9 + 18 = 27`)', hi: '**I**ndian **R**ailway (`9 + 18 = 27`)' },
        ],
        [
          { en: '**C ↔ X**', hi: '**C ↔ X**' },
          { en: 'si**X** (`C-X`)', hi: 'si**X** (`C-X`)' },
          { en: '`3 + 24 = 27`', hi: '`3 + 24 = 27`' },
          { en: '**J ↔ Q**', hi: '**J ↔ Q**' },
          { en: '**J**ungle **Q**ueen (`10 + 17 = 27`)', hi: '**J**ungle **Q**ueen (`10 + 17 = 27`)' },
        ],
        [
          { en: '**D ↔ W**', hi: '**D ↔ W**' },
          { en: '**D**e**w**', hi: '**D**e**w**' },
          { en: '`4 + 23 = 27`', hi: '`4 + 23 = 27`' },
          { en: '**K ↔ P**', hi: '**K ↔ P**' },
          { en: '**K**an**p**ur (`11 + 16 = 27`)', hi: '**K**an**p**ur (`11 + 16 = 27`)' },
        ],
        [
          { en: '**E ↔ V**', hi: '**E ↔ V**' },
          { en: '**E**vening (`E-V`)', hi: '**E**vening (`E-V`)' },
          { en: '`5 + 22 = 27`', hi: '`5 + 22 = 27`' },
          { en: '**L ↔ O**', hi: '**L ↔ O**' },
          { en: '**L**o**v**e (`L-O`, `V-E`: `12 + 15 = 27`)', hi: '**L**o**v**e (`L-O`, `V-E`: `12 + 15 = 27`)' },
        ],
        [
          { en: '**F ↔ U**', hi: '**F ↔ U**' },
          { en: '**F**o**u**r', hi: '**F**o**u**r' },
          { en: '`6 + 21 = 27`', hi: '`6 + 21 = 27`' },
          { en: '**M ↔ N**', hi: '**M ↔ N**' },
          { en: '**Ma**n (`13 + 14 = 27`)', hi: '**Ma**n (`13 + 14 = 27`)' },
        ],
        [
          { en: '**G ↔ T**', hi: '**G ↔ T**' },
          { en: '**G.T.** Road', hi: '**G.T.** Road' },
          { en: '`7 + 20 = 27`', hi: '`7 + 20 = 27`' },
          { en: '—', hi: '—' },
          { en: 'Vowels: `A=1, E=2, I=3, O=4, U=5`', hi: 'स्वर कोड: `A=1, E=2, I=3, O=4, U=5`' },
        ],
      ],
    },
    {
      id: 't2',
      title: { en: 'Number Coding Pattern Matrix, Substitution Rule & Binary Powers', hi: 'संख्या कोडिंग मैट्रिक्स, प्रतिस्थापन नियम व बाइनरी घात तालिका' },
      headers: {
        en: ['Category', 'Exact Formulas / Rules', 'Example / Verification'],
        hi: ['श्रेणी', 'सटीक सूत्र / नियम', 'उदाहरण / सत्यापन'],
      },
      rows: [
        [
          { en: '**Number Matrix (6 Forms)**', hi: '**संख्या मैट्रिक्स (6 रूप)**' },
          { en: '`ΣRanks`, `Sum × n`, `Sum ÷ n`, `ΣOpp`, `(ΣOpp) × n ± c`, `(ΣOpp) ÷ n`', hi: '`योग`, `योग × n`, `योग ÷ n`, `विपरीत योग`, `विपरीत × n ± c`, `÷ n`' },
          { en: '`LAMB = 28÷4 = 7`; `MAP = 51×6+18 = 324`', hi: '`LAMB = 28÷4 = 7`; `MAP = 324`' },
        ],
        [
          { en: '**Substitution Coding**', hi: '**प्रतिस्थापन कोडिंग**' },
          { en: '`means` (`अर्थ`) = **Just Before** | `is called` (`कहा जाए`) = **Just After**', hi: '`means` = **ठीक पहले** | `is called` = **ठीक बाद**' },
          { en: '`Yellow means Blue` → **Yellow**; `Blue is called Orange` → **Orange**', hi: '`पीले का अर्थ नीला` → **पीला**; `नीले को नारंगी कहें` → **नारंगी**' },
        ],
        [
          { en: '**Binary Place Weights**', hi: '**बाइनरी स्थानीय मान**' },
          { en: '`64  32  16  8  4  2  1` (Add values above `1` bits)', hi: '`64  32  16  8  4  2  1` (केवल `1` के मान जोड़ें)' },
          { en: '`11101 = 29`, `111011 = 59`, `21 = 10101 = *.*.*`', hi: '`11101 = 29`, `111011 = 59`, `21 = *.*.*`' },
        ],
      ],
    },
  ],
  flashcards: [
    {
      front: { en: 'What is the 6-Step Priority Order for Letter Coding?', hi: 'अक्षर कोडिंग जाँचने का 6-चरणीय प्राथमिकता क्रम क्या है?' },
      back: { en: '`1. Position (same letters)` → `2. Opposite (Sum=27)` → `3. Common` → `4. Forward` → `5. Reverse` → `6. Cross`.', hi: '`1. स्थान` → `2. विपरीत (योग=27)` → `3. कॉमन` → `4. सीधा` → `5. उल्टा` → `6. क्रॉस`।' },
    },
    {
      front: { en: 'Substitution Coding: "Means" vs "Is Called"?', hi: 'प्रतिस्थापन कोडिंग में "का अर्थ (Means)" बनाम "कहा जाए (Is Called)" अंतर?' },
      back: { en: '**"means"** = **Just Before** the real answer | **"is called"** = **Just After** the real answer!', hi: '**"का अर्थ (means)"** = वास्तविक उत्तर के **ठीक पहले वाला** | **"कहा जाए (is called)"** = **ठीक बाद वाला**!' },
    },
    {
      front: { en: 'What are the Vowel Positional Codes & Wrap-Around rules?', hi: 'स्वर क्रम कोड व चक्रीय मान नियम क्या हैं?' },
      back: { en: 'Vowels: `A=1, E=2, I=3, O=4, U=5`. Wrap: `> 26` subtract `26`; `≤ 0` add `26`.', hi: 'स्वर: `A=1, E=2, I=3, O=4, U=5`। चक्र: `> 26` पर `−26`; `≤ 0` पर `+26`।' },
    },
    {
      front: { en: 'In Alphametic 2-number addition (`WHOM + AMOD = AMEND`), what locks immediately?', hi: 'दो संख्याओं वाले अक्षरांक जोड़ (`WHOM + AMOD = AMEND`) में तुरंत क्या तय होता है?' },
      back: { en: 'Max carry = `1` ⇒ leftmost letter **`A = 1`**; if `M + D = D`, **`M = 0`**; leading `W + 1 = 10` ⇒ **`W = 9`**!', hi: 'अधिकतम हासिल = `1` ⇒ **`A = 1`**; `M + D = D` से **`M = 0`** और `W + 1 = 10` से **`W = 9`**!' },
    },
    {
      front: { en: 'In Chinese Coding, what must a BRAND NEW word map to?', hi: 'चाइनीज़ कोडिंग में किसी बिल्कुल नए शब्द का कोड कैसा होना चाहिए?' },
      back: { en: 'It MUST use a **completely unused code** (reject any option reusing a known word’s code!).', hi: 'उसके लिए विकल्प में एक **नया अप्रयुक्त कोड** होना अनिवार्य है!' },
    },
    {
      front: { en: 'How do you convert `11101₂` and `21` in Binary Coding?', hi: 'बाइनरी `11101₂` व दशमलव `21` को कैसे बदलें?' },
      back: { en: 'Powers `16 8 4 2 1`: `11101 = 16+8+4+1 = 29`; `21 = 16+4+1 = 10101₂`.', hi: 'घात `16 8 4 2 1`: `11101 = 29`; `21 = 16+4+1 = 10101₂`।' },
    },
  ],
};
