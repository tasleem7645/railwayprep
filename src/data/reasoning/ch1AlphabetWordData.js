/**
 * RailwayPrep PRO — Reasoning Mastery • Chapter 1
 * Alphabetical Series, Dictionary, Jumbling, Pair Formation & Word Formation
 * Complete bilingual Smart Board notes (merged Ch 1–5) + 2–3 curated worked PYQs per type.
 */

export const CH1_ALPHABET_WORD_DATA = {
  id: 'reasoning-ch1-alphabet-word',
  chapterNumber: 1,
  trackId: 'track_alphabet_coding',
  labKey: 'alphabet_coding',
  pyqHits: 4018,
  hero: {
    imageUrl: '/reasoning-notes/track-alphabet-coding.webp',
    caption: {
      en: 'Master Alphabetical Series (Usual, Reverse, Even, Odd, Half-Reverses, Alphanumeric), Dictionary, Jumbling, Pairs & Word Formation.',
      hi: 'अंग्रेजी वर्णमाला (सामान्य, विपरीत, सम-विषम, अर्धांश, अक्षरांकीय), शब्दकोश, जम्बलिंग, युग्म गठन और शब्द निर्माण का संपूर्ण नोट्स।',
    },
  },
  title: {
    en: 'Alphabetical Series, Pair Formation, Dictionary, Jumbling & Word Ops',
    hi: 'अंग्रेजी वर्णमाला श्रृंखला, युग्म गठन, शब्दकोश, अक्षर क्रम व शब्द निर्माण',
  },
  subtitle: {
    en: '9 Crisp Concept Modules • EJOTY & 27-Opposite Engine • All 7 Series Transformations • 26 Curated Dual-Method Questions',
    hi: '9 स्मार्ट बोर्ड मॉड्यूल • EJOTY व 27-विपरीत नियम • सभी 7 श्रृंखला रूपांतरण • 26 चयनित प्रश्न (बेसिक + शॉर्टकट ट्रिक)',
  },
  weightageBars: [
    {
      label: { en: 'Alphabetical Series (Usual, Midway, Even/Odd & Half-Reverses)', hi: 'अंग्रेजी वर्णमाला (सामान्य, मध्य, सम-विषम व अर्धांश उलटना)' },
      pct: 40,
      targetSectionId: 'mod-1-base-usual',
      targetPyqTypeId: 'type-1-usual-chain-cyclic',
    },
    {
      label: { en: 'Alphanumeric Series (Positional, Odd Triplets & Symbol Count)', hi: 'अक्षरांकीय श्रृंखला (तत्व स्थान, विषम त्रिक व प्रतीक गिनती)' },
      pct: 20,
      targetSectionId: 'mod-5-alphanumeric',
      targetPyqTypeId: 'type-5-alphanumeric',
    },
    {
      label: { en: 'Pair Formation (Series vs Order, Digits, Less=+ & More=−)', hi: 'युग्म गठन (Series बनाम Order, संख्या युग्म, Less=+ / More=−)' },
      pct: 20,
      targetSectionId: 'mod-8-pair-formation',
      targetPyqTypeId: 'type-8-pair-formation',
    },
    {
      label: { en: 'Dictionary Order, Jumbling & Word Formation (CAN / CANNOT)', hi: 'शब्दकोश क्रम, जम्बलिंग और शब्द निर्माण (बनाया/नहीं बनाया)' },
      pct: 20,
      targetSectionId: 'mod-6-dictionary',
      targetPyqTypeId: 'type-6-dictionary',
    },
  ],
  quickRevision60Sec: [
    {
      title: { en: 'EJOTY, L/R Anchor & 27-Opposite Rule', hi: 'EJOTY, L/R आधार और 27-विपरीत नियम' },
      targetSectionId: 'mod-1-base-usual',
      points: {
        en: '• **EJOTY**: `E=5, J=10, O=15, T=20, Y=25` | **27-Opposite**: `L = 27 − R`.\n• **Anchor Rule**: Pick **LAST** direction in **English**; **FIRST** direction in **Hindi**.\n• **Same Direction** (`L-L`, `R-R`) = **Subtract (`−`)** | **Opposite** (`L-R`, `R-L`) = **Add (`+`)**.\n• **Wrap Rule**: `L ≤ 0` ⇒ **add `26`** (`Z=0, Y=−1`) | `L > 26` ⇒ **subtract `26`**.',
        hi: '• **EJOTY**: `E=5, J=10, O=15, T=20, Y=25` | **27-विपरीत नियम**: `L = 27 − R`।\n• **आधार दिशा**: **English** में **अंतिम** दिशा और **Hindi** में **पहली** दिशा को आधार मानें।\n• **समान दिशा** (`बायाँ-बायाँ` / `दायाँ-दायाँ`) = **घटाएँ (`−`)** | **विपरीत दिशा** = **जोड़ें (`+`)**।\n• **चक्र नियम**: `L ≤ 0` ⇒ **`26` जोड़ें** (`Z=0, Y=−1`) | `L > 26` ⇒ **`26` घटाएँ**।',
      },
    },
    {
      title: { en: 'Midway, Even/Odd & Half-Reverse Rules', hi: 'मध्य अक्षर, सम-विषम व अर्धांश सूत्र' },
      targetSectionId: 'mod-3-even-odd',
      points: {
        en: '• **Midway**: Convert both to **same end** first (`27 − R`), then `(Pos₁ + Pos₂) ÷ 2`.\n• **Reverse (`Z–A`)**: Swap `L ↔ R` first (`L_orig → 27 − L`, `R_orig → R`).\n• **Even (`BDF...`)**: `L × 2` | **Odd (`ACE...`)**: `L × 2 − 1` | For **13-letter R→L**, use **`14 − R`**!\n• **Half-Reverse (`13`-split)**: `14 − L` (1st rev), `40 − L` (2nd rev from L), `13 + R` (2nd rev from R).',
        hi: '• **मध्य अक्षर**: पहले दोनों को **एक ही छोर** में बदलें (`27 − R`), फिर `(मान₁ + मान₂) ÷ 2`।\n• **विपरीत (`Z–A`)**: केवल `L ↔ R` आपस में बदलें, फिर सामान्य तरीके से हल करें।\n• **सम (`BDF...`)**: `L × 2` | **विषम (`ACE...`)**: `L × 2 − 1` | **13 अक्षर के R→L** हेतु **`14 − R`** लगाएँ!\n• **अर्धांश (`13`-विभाजन)**: `14 − L` (पहला उल्टा), `40 − L` (दूसरा बाएँ से), `13 + R` (दूसरा दाएँ से)।',
      },
    },
    {
      title: { en: 'Alphanumeric, Dictionary & Jumbling', hi: 'अक्षरांकीय, शब्दकोश व जम्बलिंग' },
      targetSectionId: 'mod-5-alphanumeric',
      points: {
        en: '• **Alphanumeric**: Count total elements `N` (`≠ 26`), convert `R → L` via `(N + 1) − R`.\n• `Preceded by X` = left neighbor | `Followed by Y` = right neighbor.\n• **Dictionary**: Cancel common prefix; shorter word (`cut`) precedes longer (`cutter`); check 1st/last in options.\n• **Jumbling**: Spot stems (`EN-`, `-TION`); if stuck, decode options directly.',
        hi: '• **अक्षरांकीय**: कुल तत्व `N` गिनें (`26` नहीं!), फिर `L = (N + 1) − R` लगाएँ।\n• `ठीक पहले X` = बायाँ पड़ोसी | `ठीक बाद Y` = दायाँ पड़ोसी।\n• **शब्दकोश**: समान अक्षर काटें; छोटा शब्द (`cut`) पहले आता है; विकल्प के पहले/अंतिम अंक मिलाएँ।\n• **जम्बलिंग**: शब्द न बने तो सीधे विकल्पों को अक्षरों में डिकोड करके देखें।',
      },
    },
    {
      title: { en: 'Pair Formation & Word Formation Traps', hi: 'युग्म गठन व शब्द निर्माण के मुख्य जाल' },
      targetSectionId: 'mod-8-pair-formation',
      points: {
        en: '• **Pair — Series (`वर्णमाला`)**: Count **BOTH** `L → R` & `R → L` | **Order (`वर्णमाला क्रम`)**: **ONLY** `L → R`.\n• **Smaller-to-Larger**: Always count from smaller value to larger (`15 → 14` is **invalid**).\n• **`Less = +` / `More = −`**: Add/subtract `k` **ONLY on the starting letter**, never on target letters!\n• **Word Formation**: Check absent letters AND repeated-letter frequency (`PP` vs single `P`).',
        hi: '• **युग्म — Series (`वर्णमाला`)**: **दोनों ओर** (`L→R` व `R→L`) गिनें | **Order (`वर्णमाला क्रम`)**: **केवल** `L→R`।\n• **छोटे से बड़ा नियम**: जोड़ा हमेशा छोटे मान से बड़े मान की ओर बनता है (`15→14` **अवैध**)।\n• **`कम = +` / `ज्यादा = −`**: केवल **प्रारंभिक अक्षर** में `+k` या `−k` करके गिनती शुरू करें!\n• **शब्द निर्माण**: अनुपस्थित अक्षर के साथ-साथ दोहराए गए अक्षरों की गिनती भी जाँचें।',
      },
    },
  ],
  flowchart: {
    title: {
      en: 'Alphabet, Pair & Word Operations Decision Flowchart',
      hi: 'वर्णमाला, युग्म व शब्द निर्माण निर्णय फ़्लोचार्ट',
    },
    subtitle: {
      en: 'Identify series transform or word task → apply exact rule → tap any node to jump',
      hi: 'श्रृंखला प्रकार या शब्द कार्य पहचानें → सटीक नियम चुनें → सीधे मॉड्यूल पर जाने के लिए टैप करें',
    },
    rootLabel: {
      en: 'STEP 1: Identify Question Category & Series Structure',
      hi: 'चरण 1: प्रश्न की श्रेणी व श्रृंखला का स्वरूप पहचानें',
    },
    nodes: [
      {
        id: 'f1',
        step: 'TYPE 1–2',
        trigger: { en: 'Usual (`A–Z`), Reverse (`Z–A`), Chain or Midway', hi: 'सामान्य (`A–Z`), विपरीत (`Z–A`), बहु-दिशा या मध्य अक्षर' },
        action: { en: 'Combine `L/R` (`Same −`, `Opp +`), adjust `≤0 / >26`, convert `27 − R`, or average same end.', hi: '`L/R` जोड़ें-घटाएँ, `≤0 / >26` समायोजित करें, `27 − R` लगाएँ या समान छोर का औसत लें।' },
        formulaChip: { en: 'L = 27 − R | Mid = (L₁ + L₂) ÷ 2', hi: 'L = 27 − R | मध्य = (L₁ + L₂) ÷ 2' },
        targetSectionId: 'mod-1-base-usual',
        targetPyqTypeId: 'type-1-usual-chain-cyclic',
        tone: 'saffron',
      },
      {
        id: 'f2',
        step: 'TYPE 3–4',
        trigger: { en: 'Alternate Deleted (`Even BDF` / `Odd ACE`, 13 letters)', hi: 'एकांतर अक्षर हटना (`सम BDF` / `विषम ACE`, 13 अक्षर)' },
        action: { en: 'Convert `R → L` using **`14 − R`** (never `27 − R`!), then apply `× 2` (Even) or `× 2 − 1` (Odd).', hi: 'पहले **`14 − R`** से `L` निकालें (`27 − R` नहीं!), फिर `× 2` (सम) या `× 2 − 1` (विषम) लगाएँ।' },
        formulaChip: { en: 'Even: L×2 | Odd: L×2−1 | R→L: 14−R', hi: 'सम: L×2 | विषम: L×2−1 | R→L: 14−R' },
        targetSectionId: 'mod-3-even-odd',
        targetPyqTypeId: 'type-3-even-odd-series',
        tone: 'emerald',
      },
      {
        id: 'f3',
        step: 'TYPE 5–7',
        trigger: { en: 'Half-Reversed Series (`M..A` and/or `Z..N`)', hi: 'अर्धांश उलटना (`M..A` और/या `Z..N`)' },
        action: { en: 'Check if reduced position is `≤ 13` or `> 13`, then pick exact half formula (`14−L`, `40−L`, `13+R`, `R−13`).', hi: 'जाँचें कि अंतिम मान `≤ 13` है या `> 13`, फिर सही अर्धांश सूत्र लगाएँ।' },
        formulaChip: { en: '1st Rev: 14−L | 2nd Rev: 40−L / 13+R', hi: 'प्रथम: 14−L | द्वितीय: 40−L / 13+R' },
        targetSectionId: 'mod-4-half-reverses',
        targetPyqTypeId: 'type-4-half-reverses',
        tone: 'sky',
      },
      {
        id: 'f4',
        step: 'TYPE 8',
        trigger: { en: 'Alphanumeric String (Letters + Digits + Symbols)', hi: 'अक्षरांकीय श्रृंखला (अक्षर + अंक + प्रतीक)' },
        action: { en: 'Count total elements `N`, convert `R` via `(N + 1) − R`, check `Preceded` (left) & `Followed` (right).', hi: 'कुल तत्व `N` गिनें, `L = (N+1)−R` लगाएँ, `ठीक पहले` (बाएँ) व `ठीक बाद` (दाएँ) देखें।' },
        formulaChip: { en: 'L = (N + 1) − R | Preceded ← [X] → Followed', hi: 'L = (N + 1) − R | पहले ← [X] → बाद' },
        targetSectionId: 'mod-5-alphanumeric',
        targetPyqTypeId: 'type-5-alphanumeric',
        tone: 'violet',
      },
      {
        id: 'f5',
        step: 'DICT / JUMB',
        trigger: { en: 'Dictionary Sequence OR Numbered Jumbled Word', hi: 'शब्दकोश व्यवस्था या अव्यवस्थित अक्षर (Jumbling)' },
        action: { en: 'Dictionary: cancel prefix, check 1st/last in options (`Reverse` flips order). Jumbling: spot stems or test options.', hi: 'शब्दकोश: समान उपसर्ग काटें, पहला/अंतिम मिलाएँ। जम्बलिंग: प्रत्यय खोजें या विकल्प आज़माएँ।' },
        formulaChip: { en: 'Shorter Word First | Reverse Z→A', hi: 'छोटा शब्द पहले | विपरीत Z→A' },
        targetSectionId: 'mod-6-dictionary',
        targetPyqTypeId: 'type-6-dictionary',
        tone: 'saffron',
      },
      {
        id: 'f6',
        step: 'PAIR / WORD',
        trigger: { en: 'Letter/Digit Pairs OR Word Can/Cannot Be Formed', hi: 'अक्षर/संख्या युग्म या शब्द निर्माण (बनेगा/नहीं)' },
        action: { en: 'Pairs: `Series=Both`, `Order=L→R`, `Less=+`, `More=−` (start only). Words: check missing & duplicate counts.', hi: 'युग्म: `Series=दोनों`, `Order=L→R`, `कम=+`, `ज्यादा=−`। शब्द: अनुपस्थित व दोहरे अक्षर गिनें।' },
        formulaChip: { en: 'Series: L↔R | Order: L→R | Less=+, More=−', hi: 'Series: L↔R | Order: L→R | कम=+, ज्यादा=−' },
        targetSectionId: 'mod-8-pair-formation',
        targetPyqTypeId: 'type-8-pair-formation',
        tone: 'emerald',
      },
    ],
  },
  decisionMatrix: {
    title: {
      en: 'Exam-Hall Rapid Decision Matrix',
      hi: 'परीक्षा-हॉल त्वरित निर्णय तालिका',
    },
    rows: [
      {
        trigger: { en: 'Direction Question: `"5th to L of 10th from R"` vs `"दाएँ से 10 के बाएँ 5"`', hi: 'दिशा प्रश्न: English `"from R/L end"` बनाम Hindi `"दाएँ/बाएँ से ..."`' },
        firstCheck: { en: 'English anchor = **LAST** position (`R=10`); Hindi anchor = **FIRST** position (`दाएँ=10`).', hi: 'English में **अंतिम** छोर और Hindi में **पहला** छोर आधार लें।' },
        avoid: { en: 'Never mix English & Hindi anchor order — picking the wrong end flips `+` and `−`!', hi: 'English में पहला या Hindi में अंतिम छोर आधार न मानें — दिशा उलट जाएगी!' },
      },
      {
        trigger: { en: '13-Letter Series (`Even BDF...` or `Odd ACE...`) from Right End', hi: '13 अक्षरों वाली सम (`BDF...`) या विषम (`ACE...`) श्रृंखला दाएँ छोर से' },
        firstCheck: { en: 'Convert Right to Left via **`L = 14 − R`**, then apply `× 2` (Even) or `× 2 − 1` (Odd).', hi: 'पहले **`L = 14 − R`** से बायाँ मान निकालें, फिर `× 2` या `× 2 − 1` लगाएँ।' },
        avoid: { en: 'NEVER use `27 − R` on a 13-letter Even/Odd series!', hi: '13-अक्षर वाली सम/विषम श्रृंखला में कभी `27 − R` न लगाएँ!' },
      },
      {
        trigger: { en: 'Midway Letter Between Two Positions (`L` & `R`, or odd sum)', hi: 'दो स्थितियों के ठीक बीच का अक्षर (`L` व `R`, या विषम योग)' },
        firstCheck: { en: 'Convert `R → L` (`27 − R`) so **both share the same end**, then divide sum by `2`.', hi: 'पहले दोनों को **समान छोर** में लाएँ (`27 − R`), फिर योग ÷ `2` करें।' },
        avoid: { en: 'Never average `L` directly with `R`; when sum is odd (`.5`), report **both** `(Sum±1)/2` letters!', hi: '`L` और `R` का सीधा औसत कभी न निकालें; `.5` आने पर **दोनों** मध्य अक्षर उत्तर होंगे!' },
      },
      {
        trigger: { en: 'Pair Formation: `"Alphabetical Series"` vs `"Alphabetical Order"`', hi: 'युग्म गठन: `"अंग्रेजी वर्णमाला (Series)"` बनाम `"अंग्रेजी वर्णमाला क्रम (Order)"`' },
        firstCheck: { en: '`Series` = count **both** `L→R` and `R→L`; `Order` = count **ONLY `L→R`** (`Smaller → Larger`).', hi: '`Series` = **दोनों तरफ** (`L→R` और `R→L`) गिनें; `Order` = **केवल `L→R`** (छोटे से बड़े)।' },
        avoid: { en: 'In `Less=+` / `More=−`, never shift every letter in the word — shift ONLY the starting letter!', hi: '`कम=+` / `ज्यादा=−` में पूरे शब्द के मान न बदलें — केवल गिनती शुरू करने वाला मान बदलें!' },
      },
      {
        trigger: { en: 'Word Formation (`CAN` vs `CANNOT`) or Dictionary (`Reverse Order`)', hi: 'शब्द निर्माण (`बनाया जा सकता` / `नहीं`) या शब्दकोश (`विपरीत क्रम`)' },
        firstCheck: { en: 'Verify question polarity (`CAN` vs `CANNOT`, `Forward` vs `Reverse`) and count letter frequencies.', hi: 'प्रश्न की शर्त (`है/नहीं`, `सीधा/विपरीत`) व दोहराए गए अक्षरों की आवृत्ति पहले जाँचें।' },
        avoid: { en: 'Don’t form `APPLICATION` (`PP`) from `MULTIPLICATION` (only 1 `P`); don’t sort `Z→A` when `A→Z` is asked.', hi: '`MULTIPLICATION` (एक `P`) से `APPLICATION` (`PP`) नहीं बन सकता — अक्षर गिनती न चूकें!' },
      },
    ],
  },
  trapAlerts: [
    {
      title: { en: '13-Letter Even/Odd Series R→L Trap (14 − R vs 27 − R)', hi: 'सम/विषम श्रृंखला में दाएँ से बाएँ जाल (14 − R बनाम 27 − R)' },
      detail: { en: 'Even (`B D F ... Z`) and Odd (`A C E ... Y`) series have **13 letters**, not 26! Always convert `R` to `L` using **`L = 14 − R`** before applying `× 2` or `× 2 − 1`.', hi: 'सम व विषम श्रृंखला में केवल **13 अक्षर** होते हैं। दाएँ से मान को बाएँ में बदलने के लिए हमेशा **`14 − R`** का उपयोग करें, `27 − R` का नहीं!' },
    },
    {
      title: { en: 'Midway Odd-Sum (.5) & Mixed-End Trap', hi: 'मध्य अक्षर में .5 (दो उत्तर) व असमान छोर जाल' },
      detail: { en: 'Never compute `(L + R) ÷ 2` directly! Convert `R` to `L` (`27 − R`) first. If the sum is **odd** (e.g., `21 ÷ 2 = 10.5`), **two letters** (`10 = J` and `11 = K`) lie midway.', hi: 'कभी सीधे `(L + R) ÷ 2` न करें! पहले दोनों को एक ही छोर में लाएँ। यदि योग **विषम** हो (`21 ÷ 2`), तो **दो मध्य अक्षर** (`J` व `K`) निकलते हैं।' },
    },
    {
      title: { en: 'Pair Formation: Series vs Order & Smaller-to-Larger Trap', hi: 'युग्म गठन: Series बनाम Order व छोटे-से-बड़े अक्षर का नियम' },
      detail: { en: '`Order` (`वर्णमाला क्रम`) counts **ONLY `L → R`**. Even in `R → L` (`Series`), pairs are ALWAYS **smaller rank → larger rank** (`15 → 14` is invalid!). Also, `Less = +` / `More = −` shifts **only the starting letter**.', hi: '`Order` में केवल **`L → R`** गिनते हैं। `R → L` में भी युग्म **छोटे से बड़े अंक** की ओर ही बनता है (`O(15)` से `N(14)` अमान्य है)। `कम=+` / `ज्यादा=−` सिर्फ शुरुआती अक्षर पर लगता है।' },
    },
    {
      title: { en: 'Alphanumeric Total Count & Word Letter Repetition Trap', hi: 'अक्षरांकीय कुल तत्व N व शब्द निर्माण में अक्षर आवृत्ति जाल' },
      detail: { en: 'In Alphanumeric strings, `27 − R` fails because total elements `N ≠ 26` — use **`L = (N + 1) − R`**. In Word Formation, a letter appearing **once** in the base word cannot be used **twice** in the target word.', hi: 'अक्षरांकीय श्रृंखला में कुल तत्व `N ≠ 26` होते हैं, इसलिए **`L = (N + 1) − R`** लगाएँ। शब्द निर्माण में मूल शब्द में 1 बार आया अक्षर विकल्प में 2 बार प्रयोग नहीं हो सकता!' },
    },
  ],
  sections: [
    {
      id: 'mod-1-base-usual',
      number: '1.1',
      shortLabel: '1.1 Usual & EJOTY',
      pyqTypeId: 'type-1-usual-chain-cyclic',
      title: {
        en: 'Module 1: EJOTY, L/R Anchor, Chains & Overflow/Underflow (Type 1)',
        hi: 'मॉड्यूल 1: EJOTY, L/R आधार नियम, बहु-दिशा व चक्र समायोजन (Type 1)',
      },
      summaryTag: {
        en: 'Master the core 26-letter coordinate system, English vs Hindi anchors, multi-step chains & cyclic wrap-around',
        hi: '26 अक्षरों की स्थानीय मान प्रणाली, English व Hindi आधार नियम, लंबी श्रृंखला और ≤0 / >26 चक्र समायोजन',
      },
      boardCards: [
        {
          id: 'c1-1',
          title: { en: 'EJOTY Anchor, Ends Definition & 27-Opposite Rule', hi: 'EJOTY आधार, छोर परिभाषा और 27-विपरीत नियम' },
          formula: 'EJOTY: E=5, J=10, O=15, T=20, Y=25  |  L = 27 - R',
          points: [
            { en: '**Left End (`L`)**: Starts from `A(1), B(2), C(3)...` toward `Z(26)`.', hi: '**बायाँ छोर (`L`)**: `A(1), B(2), C(3)...` से `Z(26)` की ओर।' },
            { en: '**Right End (`R`)**: Starts from `Z(1), Y(2), X(3)...` back toward `A(26)`.', hi: '**दायाँ छोर (`R`)**: `Z(1), Y(2), X(3)...` से `A(26)` की ओर।' },
            { en: '**27-Opposite Conversion**: Whenever final reduced position is from the Right end (`R`), convert to Left rank via **`L = 27 − R`**.', hi: '**27-विपरीत रूपांतरण**: यदि अंतिम स्थिति दाएँ (`R`) से प्राप्त हो, तो बाएँ से मान निकालने के लिए **`27 − R`** करें।' },
          ],
        },
        {
          id: 'c1-2',
          title: { en: 'Direction Combination & Multi-Position Chain Rule', hi: 'दिशा संयोजन व बहु-दिशा (Chain) नियम' },
          formula: 'Same Direction (L-L, R-R) = Subtract (-)  |  Opposite (L-R, R-L) = Add (+)',
          points: [
            { en: '**English Anchor**: Start from the **LAST** position in the sentence (`...from the Left/Right end`). `R(R)=−R`, `L(L)=−L`, `R(L)=+L`, `L(R)=+R`.', hi: '**English आधार**: वाक्य की **अंतिम** स्थिति (`...from Left/Right end`) को आधार मानें।' },
            { en: '**Hindi Anchor**: Start from the **FIRST** position (`बाँये से...` / `दाँये से...`). पहले `बायाँ` हो तो हर `बायाँ` घटेगा और हर `दायाँ` जुड़ेगा!', hi: '**Hindi आधार**: वाक्य की **पहली** स्थिति (`बाँये से...` / `दाँये से...`) आधार होती है — समान दिशा घटेगी (`−`), विपरीत जुड़ेगी (`+`)।' },
            { en: '**Multi-Position Chain**: Write the anchor value first; **subtract** every subsequent step matching the anchor side, and **add** every opposite step.', hi: '**बहु-दिशा नियम**: आधार मान पहले लिखें; आधार के समान सभी दिशाएँ **घटाएँ (`−`)** और विपरीत सभी दिशाएँ **जोड़ें (`+`)**।' },
          ],
          example: {
            title: { en: 'Chain Demo: 4th to L of 5th to L of 6th to R of 10th from R end', hi: 'उदाहरण: दाएँ से 10 के दाएँ 6 के बाएँ 5 के बाएँ 4 ?' },
            basic: { en: '10th from R = `Q` → 6 right = `4th R (W)` → 5 left = `9th R (R)` → 4 left = `13th R` → **`N`** (`27 − 13 = 14`).', hi: 'दाएँ से 10 (`Q`) → दाएँ 6 (`4th R = W`) → बाएँ 5 (`9th R = R`) → बाएँ 4 (`13th R`) → `27 − 13 = 14` = **`N`**।' },
            smart: { en: 'Anchor = `R(10)`. Subtract `R(6)`, add `L(5)` & `L(4)`: `R = 10 − 6 + 5 + 4 = 13` ⇒ `L = 27 − 13 = 14` → **`N`**.', hi: 'आधार `दाएँ = 10`। समान `दाएँ 6` घटाएँ, विपरीत `बाएँ 5 व 4` जोड़ें: `R = 10 − 6 + 5 + 4 = 13` ⇒ `27 − 13 = 14` (**`N`**)।' },
          },
        },
        {
          id: 'c1-3',
          title: { en: 'Overflow (> 26) & Underflow (≤ 0) Cyclic Wrap Rules', hi: 'चक्र समायोजन: 26 से अधिक (> 26) व 0 या ऋणात्मक (≤ 0)' },
          formula: 'L <= 0 => L + 26 (Z=0, Y=-1)  |  L > 26 => L - 26',
          points: [
            { en: '**If `L ≤ 0`**: Add `26` (`L_final = 26 + L`). Proof: `A(1) → Z(0) → Y(−1) → X(−2) → W(−3)` (`26 − 3 = 23 = W`).', hi: '**यदि `L ≤ 0`**: `26` जोड़ें (`26 + L`)। प्रमाण: `Z = 0, Y = −1, X = −2, W = −3` (`26 − 3 = 23 = W`)।' },
            { en: '**If `L > 26`**: Subtract `26` (`L_final = L − 26`, i.e., extra count beyond `Z`).', hi: '**यदि `L > 26`**: `26` घटाएँ (`L − 26`, अर्थात् 26 से जितना अधिक हो)।' },
            { en: '**If `R ≤ 0` or `R > 26`**: **FIRST** apply `L = 27 − R`, **THEN** wrap by `− 26` (if `> 26`) or `+ 26` (if `≤ 0`)!', hi: '**यदि `R ≤ 0` या `R > 26`**: **पहले** `L = 27 − R` में बदलें, **फिर** `−26` या `+26` से 1–26 के भीतर लाएँ!' },
          ],
          trap: { en: 'Trap (`R = −6`): Do NOT add 26 directly before converting `R → L`! First `L = 27 − (−6) = 33`, then `33 − 26 = 7` (**`G`**).', hi: 'जाल (`R = −6`): पहले `27 − (−6) = 33` बनाएँ, फिर `33 − 26 = 7` (**`G`**) निकालें!' },
        },
      ],
    },
    {
      id: 'mod-2-midway-reverse',
      number: '1.2',
      shortLabel: '1.2 Midway & Rev',
      pyqTypeId: 'type-2-midway-reverse',
      title: {
        en: 'Module 2: Midway Letter Rule & Reverse Series (Type 1D & Type 2)',
        hi: 'मॉड्यूल 2: मध्य अक्षर नियम (Midway) और विपरीत वर्णमाला (Z–A)',
      },
      summaryTag: {
        en: 'Same-end average rule, odd-sum two-answer trap, and instant L ↔ R swap for Reverse Series',
        hi: 'समान-छोर औसत नियम, विषम योग पर दो उत्तर वाला जाल और विपरीत क्रम (Z–A) हेतु L ↔ R अदला-बदली ट्रिक',
      },
      boardCards: [
        {
          id: 'c2-1',
          title: { en: 'Exactly Midway / Middle Letter Rule (`मध्य अक्षर नियम`)', hi: 'ठीक बीच का अक्षर नियम (Midway Average Rule)' },
          formula: 'Same End Mandatory: L = 27 - R  |  Mid = (Pos1 + Pos2) / 2',
          points: [
            { en: '**Same-End Condition**: Average works **ONLY** when both positions are from the **same end** (`both L` or `both R`). If one is `R`, convert `L = 27 − R` first!', hi: '**समान छोर शर्त**: औसत तभी निकालें जब दोनों मान **एक ही दिशा** (`दोनों L` या `दोनों R`) में हों; भिन्न होने पर पहले `27 − R` करें!' },
            { en: '**Odd-Sum Two-Answer Rule**: When `Pos₁ + Pos₂` is **odd** (average ends in `.5`), **TWO** letters share the exact middle: `(Sum − 1) ÷ 2` and `(Sum + 1) ÷ 2`.', hi: '**दशमलव (.5) पर दो उत्तर**: जब `Pos₁ + Pos₂` **विषम** हो (औसत पूरा न कटे), तो **दो** मध्य अक्षर बनते हैं: `(योग − 1) ÷ 2` और `(योग + 1) ÷ 2`।' },
          ],
          example: {
            title: { en: 'Odd-Sum Case: Midway between L = 3 and L = 18', hi: 'विषम योग: बाएँ से 3 और बाएँ से 18 के ठीक बीच?' },
            basic: { en: 'Between `C(3)` and `R(18)` lie 14 letters (`D` to `Q`); positions 7 & 8 inward are **`J(10)` and `K(11)`**.', hi: '`C(3)` और `R(18)` के बीच 14 अक्षर (`D` से `Q`) हैं — ठीक बीच में 10वाँ व 11वाँ अक्षर **`J` और `K`** हैं।' },
            smart: { en: '`Sum = 3 + 18 = 21` (odd) → split evenly as `(21−1)÷2 = 10 (J)` & `(21+1)÷2 = 11 (K)` → **`J and K`**.', hi: '`योग = 3 + 18 = 21` (विषम) ⇒ `20÷2 = 10 (J)` व `22÷2 = 11 (K)` → **`J व K`**।' },
          },
        },
        {
          id: 'c2-2',
          title: { en: 'Type 2: Reverse Alphabetical Series (`Z Y X ... C B A`)', hi: 'प्रकार 2: विपरीत वर्णमाला श्रृंखला (`Z Y X ... C B A`)' },
          formula: 'Reverse Swap: L -> R  &  R -> L  =>  L_orig -> 27 - L  |  R_orig -> R',
          points: [
            { en: '**1-Second Swap Rule**: Whenever the alphabet is reversed (`Z–A`), simply swap **`L → R`** and **`R → L`** in the question, then solve just like Type 1!', hi: '**1-सेकंड अदला-बदली ट्रिक**: जब श्रृंखला विपरीत (`Z–A`) हो, तो प्रश्न में **`बाएँ ↔ दाएँ`** बदल दें और फिर सामान्य श्रृंखला की तरह हल करें!' },
            { en: '**Direct Outcome**: Original `L = n` becomes `R = n` (`Ans = 27 − n` from `A`); Original `R = n` becomes `L = n` directly (`Ans = n` from `A`).', hi: '**सीधा परिणाम**: मूल `L = n` बन जाता है `27 − n`; मूल `R = n` सीधे `n`वाँ अक्षर (`A` से) बनता है।' },
          ],
        },
      ],
    },
    {
      id: 'mod-3-even-odd',
      number: '1.3',
      shortLabel: '1.3 Even & Odd',
      pyqTypeId: 'type-3-even-odd-series',
      title: {
        en: 'Module 3: Even (`BDF...`) & Odd (`ACE...`) 13-Letter Series (Types 3 & 4)',
        hi: 'मॉड्यूल 3: सम (`BDF...`) व विषम (`ACE...`) 13-अक्षर श्रृंखला (Types 3 & 4)',
      },
      summaryTag: {
        en: 'Alternate letter deletion series: exact multipliers and the critical 14 − R right-to-left formula',
        hi: 'एकांतर अक्षर हटाने वाली 13-अक्षर श्रृंखलाएं और R को L में बदलने का अनिवार्य 14 − R सूत्र',
      },
      boardCards: [
        {
          id: 'c3-1',
          title: { en: 'Type 3: Even Series (`B D F H ... Z`, A-Starting Alternate Deleted)', hi: 'प्रकार 3: सम श्रृंखला (`B D F H ... Z`, A से प्रत्येक दूसरा अक्षर हटाने पर)' },
          formula: 'Even (13 Letters): Ans = L * 2  |  If Right given: L = 14 - R, then L * 2',
          points: [
            { en: 'Deleting `A, C, E...` leaves **13 even-ranked letters**: `B(2), D(4), F(6)... Z(26)`.', hi: '`A, C, E...` हटाने पर **13 सम स्थान वाले अक्षर** बचते हैं: `B(2), D(4)... Z(26)`।' },
            { en: 'Combine `L/R` as usual. If final position is `L`, answer = **`L × 2`**. If `R`, first do **`L = 14 − R`**, then **`× 2`**.', hi: 'पहले `L/R` जोड़ें-घटाएँ। यदि अंतिम मान `L` है तो **`L × 2`** करें; यदि `R` है तो पहले **`L = 14 − R`** करें, फिर **`× 2`**।' },
          ],
          trap: { en: 'NEVER use `27 − R` here! Only **13 letters** remain, so `R → L` uses **`14 − R`** (`13 + 1 − R`).', hi: 'यहाँ कभी `27 − R` न लगाएँ! कुल **13 अक्षर** बचे हैं, इसलिए `R` को `L` बनाने हेतु हमेशा **`14 − R`** करें।' },
        },
        {
          id: 'c3-2',
          title: { en: 'Type 4: Odd Series (`A C E G ... Y`, B-Starting Alternate Deleted)', hi: 'प्रकार 4: विषम श्रृंखला (`A C E G ... Y`, B से प्रत्येक दूसरा अक्षर हटाने पर)' },
          formula: 'Odd (13 Letters): Ans = L * 2 - 1  |  If Right given: L = 14 - R, then L * 2 - 1',
          points: [
            { en: 'Deleting `B, D, F...` leaves **13 odd-ranked letters**: `A(1), C(3), E(5)... Y(25)`.', hi: '`B, D, F...` हटाने पर **13 विषम अक्षर** बचते हैं: `A(1), C(3)... Y(25)`।' },
            { en: 'If final reduced position is `L`, answer = **`L × 2 − 1`**. If `R`, first convert **`L = 14 − R`**, then **`× 2 − 1`**.', hi: 'अंतिम मान `L` हो तो **`L × 2 − 1`** लगाएँ; `R` हो तो पहले **`L = 14 − R`** करके फिर **`× 2 − 1`** करें।' },
          ],
          example: {
            title: { en: 'Odd Right Demo: 6th to R of 12th from R (Odd Series)', hi: 'उदाहरण: विषम श्रृंखला में दाएँ से 12 के दाएँ 6 ?' },
            basic: { en: 'Series `A,C,E,G,I,K,M,O,Q,S,U,W,Y`: 12th from `Y` is `C`; 6 back right lands on 6th from `Y` = **`O`**.', hi: 'श्रृंखला `A,C...Y` में दाएँ से 12 (`C`) के दाएँ 6 = दाएँ से 6वाँ अक्षर **`O`**।' },
            smart: { en: '`R = 12 − 6 = 6` ⇒ `L = 14 − 6 = 8` ⇒ Odd formula: `8 × 2 − 1 = 15` → **`O`**.', hi: '`R = 12 − 6 = 6` ⇒ `L = 14 − 6 = 8` ⇒ विषम सूत्र: `8 × 2 − 1 = 15` (**`O`**)।' },
          },
        },
      ],
    },
    {
      id: 'mod-4-half-reverses',
      number: '1.4',
      shortLabel: '1.4 Half Reverses',
      pyqTypeId: 'type-4-half-reverses',
      title: {
        en: 'Module 4: Half-Reversed Alphabet Series (`M..A` / `Z..N`, Types 5–7)',
        hi: 'मॉड्यूल 4: अर्धांश उलटना — प्रथम/द्वितीय/दोनों अर्धांश विपरीत (Types 5–7)',
      },
      summaryTag: {
        en: 'Compare final position against 13 before choosing the exact first-half or second-half branch formula',
        hi: 'अंतिम मान ≤ 13 या > 13 के आधार पर दोनों, प्रथम या द्वितीय अर्धांश के सटीक सूत्र का चयन',
      },
      boardCards: [
        {
          id: 'c4-1',
          title: { en: 'Type 5: Both Halves Reversed (`M ... A | Z ... N`)', hi: 'प्रकार 5: दोनों अर्धांश विपरीत क्रम में (`M ... A | Z ... N`)' },
          formula: 'L <= 13: 14 - L  |  L > 13: 40 - L   ||   R <= 13: 13 + R  |  R > 13: R - 13',
          points: [
            { en: '**From Left (`L`)**: If `L ≤ 13` (in `M..A`), subtract from `14` (**`14 − L`**). If `L > 13` (in `Z..N`), subtract extra `(L − 13)` from `27` ⇒ **`40 − L`**.', hi: '**बाएँ से (`L`)**: `L ≤ 13` हो तो **`14 − L`**; `L > 13` हो तो `27 − (L − 13)` = **`40 − L`**।' },
            { en: '**From Right (`R`)**: If `R ≤ 13` (in `N..Z`), add `13` (**`13 + R`**). If `R > 13` (in `A..M`), subtract `13` (**`R − 13`**).', hi: '**दाएँ से (`R`)**: `R ≤ 13` हो तो **`13 + R`**; `R > 13` हो तो **`R − 13`**।' },
          ],
        },
        {
          id: 'c4-2',
          title: { en: 'Type 6 (1st Half Rev: `M..A N..Z`) & Type 7 (2nd Half Rev: `A..M Z..N`)', hi: 'प्रकार 6 (केवल प्रथम उल्टा) एवं प्रकार 7 (केवल द्वितीय उल्टा)' },
          formula: 'T6: L<=13 -> 14-L, L>13 -> L  |  T7: L<=13 -> L, L>13 -> 40-L',
          points: [
            { en: '**Type 6 (`M..A | N..Z`)**: `L ≤ 13` → **`14 − L`**; `L > 13` → **`L`** (untouched!). From Right: `R ≤ 13` → **`27 − R`** (untouched!); `R > 13` → **`R − 13`**.', hi: '**प्रकार 6 (`M..A | N..Z`)**: `L ≤ 13` → **`14 − L`**, `L > 13` → **`L`** (ज्यों का त्यों); `R ≤ 13` → **`27 − R`**, `R > 13` → **`R − 13`**।' },
            { en: '**Type 7 (`A..M | Z..N`)**: `L ≤ 13` → **`L`** (untouched!); `L > 13` → **`40 − L`**. From Right: `R ≤ 13` → **`13 + R`**; `R > 13` → `14 − (R − 13)` = **`27 − R`**.', hi: '**प्रकार 7 (`A..M | Z..N`)**: `L ≤ 13` → **`L`** (ज्यों का त्यों), `L > 13` → **`40 − L`**; `R ≤ 13` → **`13 + R`**, `R > 13` → **`27 − R`**।' },
          ],
          trap: { en: 'ALWAYS reduce all `L/R` directions into a **single number first**, then test `≤ 13` vs `> 13`!', hi: 'हमेशा पहले सभी `L/R` जोड़-घटाकर **एक अंतिम संख्या** निकालें, उसके बाद ही `≤ 13` या `> 13` की जाँच करें!' },
        },
      ],
    },
    {
      id: 'mod-5-alphanumeric',
      number: '1.5',
      shortLabel: '1.5 Alphanumeric',
      pyqTypeId: 'type-5-alphanumeric',
      title: {
        en: 'Module 5: Alphanumeric Series — Elements, Triplets & Preceded/Followed (Type 8)',
        hi: 'मॉड्यूल 5: अक्षरांकीय श्रृंखला — तत्व गणना, त्रिक और ठीक पहले/बाद नियम (Type 8)',
      },
      summaryTag: {
        en: 'Letters + Numbers + Symbols where every character is 1 element and total count N replaces 26',
        hi: 'अक्षर + अंक + प्रतीक श्रृंखला जहाँ प्रत्येक चिह्न 1 तत्व होता है और 26 की जगह कुल संख्या N का प्रयोग होता है',
      },
      boardCards: [
        {
          id: 'c5-1',
          title: { en: 'Elements, Right-to-Left Conversion `(N + 1) − R` & Preceded/Followed', hi: 'तत्व, (N + 1) − R रूपांतरण व ठीक पहले/ठीक बाद नियम' },
          formula: '1 Element = 1 Letter OR 1 Digit OR 1 Symbol  |  L = (N + 1) - R',
          points: [
            { en: '**Total Elements (`N`)**: Every letter (`A–Z`), digit (`0–9`), and symbol (`@, ©, %, #, $, •`) counts as **1 Element** (`तत्व`).', hi: '**कुल तत्व (`N`)**: प्रत्येक अक्षर, संख्या और प्रतीक (`@, ©, %, #, $, •`) अलग **1 तत्व** गिना जाता है।' },
            { en: '**`R → L` & Midway**: Total length `N` is NOT `26`! Count `N` carefully and convert `R` via **`L = (N + 1) − R`**, then average for midway.', hi: '**`R → L` व मध्य तत्व**: यहाँ कुल तत्व `26` नहीं होते! कुल `N` गिनकर **`L = (N + 1) − R`** से बायाँ मान निकालें।' },
            { en: '**Preceded vs Followed**: `Preceded by X` (`के ठीक पहले X`) = immediately to the **left**; `Followed by Y` (`के ठीक बाद Y`) = immediately to the **right**.', hi: '**ठीक पहले बनाम ठीक बाद**: `ठीक पहले X` = ठीक **बाएँ**; `ठीक बाद Y` = ठीक **दाएँ**।' },
          ],
          example: {
            title: { en: 'Triplet Series Demo: `34D , 56E , FGJ , 7%• , ?` in `C34@D56©EFGIJ7%U•$Z#89TSV`', hi: 'त्रिक श्रृंखला उदाहरण: `34D , 56E , FGJ , 7%• , ?`' },
            basic: { en: 'Trace indices: `3(2)4(3)` skip `@` → `D(5)`; next starts at `5(6)6(7)` skip `©` → `E(9)`; next `F(10)G(11)` skip `I` → `J(13)`; next `7(14)%(15)` skip `U` → `•(17)`; next starts at `$(18)Z(19)` skip `#` → `8(21)` = **`$Z8`**.', hi: 'हर त्रिक में `[2 लगातार तत्व] + [1 छोड़ें] + [अगला तत्व]` और अगला त्रिक ठीक उसके अगले तत्व से शुरू: `•(17)` के बाद `$(18)Z(19)` (`#` छोड़ें) `8(21)` = **`$Z8`**।' },
            smart: { en: 'Start right after `•`: take adjacent pair `$Z`, skip `#`, pick `8` → **`$Z8`** in 3 seconds!', hi: '`•` के ठीक अगले तत्व `$` से जोड़कर `#` छोड़ें ⇒ **`$Z8`**!' },
          },
        },
      ],
    },
    {
      id: 'mod-6-dictionary',
      number: '1.6',
      shortLabel: '1.6 Dictionary',
      pyqTypeId: 'type-6-dictionary',
      title: {
        en: 'Module 6: Dictionary Order — Forward, Reverse & Positional Word',
        hi: 'मॉड्यूल 6: शब्दकोश व्यवस्था — सीधा, विपरीत क्रम व निश्चित स्थान',
      },
      summaryTag: {
        en: 'Prefix cancellation, shorter-word precedence, reverse-order trap, and option first-last elimination',
        hi: 'समान उपसर्ग काटना, छोटे शब्द को वरीयता, विपरीत क्रम जाल और विकल्प-आधारित तेज़ उन्मूलन',
      },
      boardCards: [
        {
          id: 'c6-1',
          title: { en: '4-Step Dictionary Method & Shorter-Word Precedence', hi: 'शब्दकोश के 4 नियम व छोटे शब्द की प्राथमिकता' },
          formula: 'Cancel Common Prefix -> Compare 1st Differing Letter (A=1..Z=26) -> Shorter Word First',
          points: [
            { en: '**Prefix Cancellation**: Strike out shared starting letters across all words, then compare the **first differing letter**.', hi: '**समान उपसर्ग काटें**: सभी शब्दों के शुरुआती समान अक्षर काट दें, फिर **पहले भिन्न अक्षर** की तुलना करें।' },
            { en: '**Shorter-Word Rule**: When one word ends inside another (e.g., `cut` vs `cutter`), the **shorter word (`cut`)** always precedes the longer word (`cow, crow, cut, cutter`).', hi: '**छोटा शब्द नियम**: यदि एक शब्द दूसरे का पूरा उपसर्ग हो (जैसे `cut` बनाम `cutter`), तो **छोटा शब्द** पहले आता है।' },
            { en: '**Option-Check Shortcut**: Identify only the **1st and/or last** word index (`e.g. 5...3`) to eliminate 2–3 options immediately.', hi: '**विकल्प शॉर्टकट**: पूरा क्रम निकालने के बजाय केवल **पहला व अंतिम** शब्द पहचानकर विकल्प काटें।' },
          ],
          trap: { en: '**Reverse Order Trap**: When asked for **reverse alphabetical order (`Z → A`)**, either sort `Z → A` directly or reverse the forward `A → Z` sequence!', hi: '**विपरीत क्रम जाल**: जब `"विपरीत क्रम (Z → A)"` पूछा जाए, तो सामान्य क्रम निकालकर अंकों को उलट दें!' },
          example: {
            title: { en: 'Positional Word Demo: 3rd word among `Great, Goa, Guava, Grapes, Gomti, Gears`', hi: 'उदाहरण: वर्णमालानुसार तीसरे स्थान पर कौन आएगा (`Great, Goa, Guava, Grapes, Gomti, Gears`)?' },
            basic: { en: '1st: `Gears` (`Ge...`), 2nd: `Goa` (`Goa...`), 3rd: `Gomti` (`Gom...`), followed by `Grapes`, `Great`, `Guava`. 3rd = **`Gomti`**.', hi: '1: `Gears` (`Ge`), 2: `Goa` (`Goa`), 3: `Gomti` (`Gom`)। आगे के शब्दों की जरूरत ही नहीं → **`Gomti`**।' },
            smart: { en: 'Count only the earliest 3 (`Ge` = 1, `Goa` = 2, `Gom` = **`Gomti`**); skip `Gr...` and `Gu...` completely!', hi: 'सिर्फ पहले 3 गिनें (`Gears`, `Goa`, **`Gomti`**) — `Gr...` व `Gu...` बिल्कुल न देखें!' },
          },
        },
      ],
    },
    {
      id: 'mod-7-jumbling',
      number: '1.7',
      shortLabel: '1.7 Jumbling',
      pyqTypeId: 'type-7-jumbling',
      title: {
        en: 'Module 7: Jumbling — Forming Meaningful Words from Numbered Letters',
        hi: 'मॉड्यूल 7: अक्षर क्रमविन्यास (Jumbling) — अर्थपूर्ण शब्द निर्माण',
      },
      summaryTag: {
        en: 'Prefix/suffix recognition, option-testing rescue rule & repeated-letter index permutation trap',
        hi: 'उपसर्ग/प्रत्यय पहचान, विकल्प द्वारा डिकोडिंग और दोहराए अक्षरों के क्रम वाला जाल',
      },
      boardCards: [
        {
          id: 'c7-1',
          title: { en: 'Stem Spotting, Option-Help Rule & Repeated-Letter Trap', hi: 'प्रत्यय पहचान, विकल्प सहायता नियम व दोहरे अक्षर जाल' },
          formula: 'Spot Prefix/Suffix (EN-, -TION, -EDIA)  OR  Decode Each Option Until Meaningful Word Appears',
          points: [
            { en: '**Method A (Stem Spotting)**: Look for common prefixes/suffixes (`EN-`, `ST-`, `-TION`, `-ER`, `-EDIA`) to lock the first or last 2–4 numbers.', hi: '**विधि A (प्रत्यय पहचान)**: `EN-`, `ST-`, `-TION`, `-EDIA` जैसे हिस्से पहचानकर विकल्प सीमित करें।' },
            { en: '**Method B (Option-Help Rule)**: If you cannot guess the word directly from jumbled letters, **decode the numbered options one by one** until a valid English word appears!', hi: '**विधि B (विकल्प सहायता नियम)**: यदि अर्थपूर्ण शब्द न सूझे, तो सीधे **विकल्पों के अंक अक्षरों में रखकर** सही शब्द खोजें!' },
          ],
          trap: { en: '**Repeated-Letter Permutation Trap**: When a letter appears twice (e.g., `R(2), R(3)` in `STRANGER`), two index orders are valid — match the exact order given in options!', hi: '**दोहरे अक्षर जाल**: जब कोई अक्षर दो बार आए (जैसे `STRANGER` में `R(2), R(3)`), तो विकल्प के अनुसार सही क्रम चुनें।' },
          example: {
            title: { en: 'Long Word Demo: `C(1),I(2),O(3),C(4),D(5),L(6),I(7),P(8),E(9),N(10),E(11),A(12)`', hi: 'उदाहरण: `C(1),I(2),O(3),C(4),D(5),L(6),I(7),P(8),E(9),N(10),E(11),A(12)`' },
            basic: { en: 'Letters form `ENCYCLOPEDIA` (with `7` standing for `I/Y`). Decoding `11,10,1,7,4,6,3,8,9,5,2,12` gives `E-N-C-I-C-L-O-P-E-D-I-A`.', hi: 'अक्षरों से `ENCYCLOPEDIA` बनता है। क्रम `11,10,1,7,4,6,3,8,9,5,2,12` सही अर्थपूर्ण क्रम देता है।' },
            smart: { en: 'Spot `EN-` (`11,10`) at start & `-EDIA` (`9,5,2,12`) at end to narrow to 2 options in 3 seconds!', hi: 'शुरू में `EN-` (`11,10`) व अंत में `-EDIA` (`9,5,2,12`) पकड़ते ही 2 विकल्प तुरंत कट जाते हैं!' },
          },
        },
      ],
    },
    {
      id: 'mod-8-pair-formation',
      number: '1.8',
      shortLabel: '1.8 Pair Ops',
      pyqTypeId: 'type-8-pair-formation',
      title: {
        en: 'Module 8: Pair Formation — Series vs Order, Digits, Less=+ & More=−',
        hi: 'मॉड्यूल 8: युग्म गठन — Series बनाम Order, संख्या युग्म, Less=+ व More=−',
      },
      summaryTag: {
        en: 'Direction distinction (Series vs Order), smaller-to-larger rule, number pairs & starting-only gap modifiers',
        hi: 'Series बनाम Order अंतर, छोटे-से-बड़े का नियम, अंकों के युग्म और Less=+ / More=− नियम',
      },
      boardCards: [
        {
          id: 'c8-1',
          title: { en: 'Series vs Order, Smaller-to-Larger Rule & Number Pairs', hi: 'Series बनाम Order, छोटे से बड़ा नियम व संख्याओं के युग्म' },
          formula: 'Series = L->R AND R->L  |  Order = ONLY L->R  |  Always Smaller -> Larger',
          points: [
            { en: '**Alphabetical Series (`अंग्रेजी वर्णमाला`)**: Count in **BOTH** directions (`L → R` AND `R → L`).', hi: '**Alphabetical Series (`अंग्रेजी वर्णमाला`)**: **दोनों दिशाओं** (`L → R` और `R → L`) में गिनें।' },
            { en: '**Alphabetical Order (`अंग्रेजी वर्णमाला क्रम`)**: Count **ONLY** forward (`L → R`).', hi: '**Alphabetical Order (`वर्णमाला क्रम`)**: **केवल एक दिशा** (`L → R`) में गिनें।' },
            { en: '**Smaller-to-Larger Rule**: Pairs ALWAYS go from a **smaller value to a larger value** (`B → C` ✓, `15 → 14` ✗ even in `R → L`)!', hi: '**छोटे-से-बड़े का नियम**: युग्म हमेशा **छोटे से बड़े अक्षर** का बनता है (`15` से `14` **अमान्य** होता है)!' },
            { en: '**Number Pairs**: Read digits directly (`n, n+1, n+2...`) in the direction stated (e.g., `Forward to Backward`).', hi: '**संख्या युग्म**: अंकों को बिना अक्षर बदले सीधे `n, n+1, n+2...` गिनें (दी गई दिशा के अनुसार)।' },
          ],
          example: {
            title: { en: 'Word `COMPUTER`: Series vs Order Breakdown', hi: 'शब्द `COMPUTER` में Series बनाम Order विश्लेषण' },
            basic: { en: '`C(3)O(15)M(13)P(16)U(21)T(20)E(5)R(18)`. **L→R (`Order`) = 1** (`M–R`). **R→L = 3** (`T–U`, `R–T`, `R–U`). Total **Series = 4**.', hi: '`C(3)O(15)M(13)P(16)U(21)T(20)E(5)R(18)`। **L→R (`Order`) = 1** (`M–R`) और **R→L = 3** (`T–U, R–T, R–U`) ⇒ कुल **Series = 4**।' },
            smart: { en: 'Notice `T(20)–U(21)` adjacent and `R(18)` climbing `19(E), 20(T), 21(U)` backwards (`+3` pairs) plus `M(13)→R(18)` forward (`+1`) = **4**.', hi: 'पीछे से `R(18)→T(20), U(21)` व `T→U` = `3` और आगे से `M→R` = `1` ⇒ कुल **4**।' },
          },
        },
        {
          id: 'c8-2',
          title: { en: 'Gap Modifiers: `Less = +` & `More = −` (Starting Letter Only!)', hi: 'अंतर नियम: `कम (Less) = +` और `ज्यादा (More) = −` (केवल शुरुआती अक्षर पर)' },
          formula: 'k Less Than -> Start at (N + k)  |  k More Than -> Start at (N - k)  [Shift Start ONLY!]',
          points: [
            { en: '**`Less = +` (`k कम`)**: Start counting from **`N + k`** instead of `N` (e.g., "one less" → start at `N + 1`).', hi: '**`कम = +` (`k कम`)**: गिनती `N` के बजाय **`N + k`** से शुरू करें (जैसे "एक कम" → `N + 1` से)।' },
            { en: '**`More = −` (`k ज्यादा`)**: Start counting from **`N − k`** instead of `N` (e.g., "two more" → start at `N − 2`).', hi: '**`ज्यादा = −` (`k ज्यादा`)**: गिनती `N` के बजाय **`N − k`** से शुरू करें (जैसे "दो ज्यादा" → `N − 2` से)।' },
          ],
          trap: { en: '**CRITICAL TRAP**: Apply `+k` or `−k` **ONLY to the starting letter**, NEVER to target letters! Also still verify `Target > Original Start` (`O(15)` cannot pair with `N(14)`!).', hi: '**महत्वपूर्ण जाल**: `+k`/`−k` केवल **प्रारंभिक अक्षर** पर लगाएँ, पूरे शब्द पर नहीं! और लक्ष्य हमेशा मूल शुरुआती अंक से बड़ा होना चाहिए (`O(15)` व `N(14)` अमान्य है)!' },
          example: {
            title: { en: 'Type 3 (`Two More`): Word `MEDITATION` (Alphabetical Order)', hi: 'उदाहरण (`दो ज्यादा`): शब्द `MEDITATION` (वर्णमाला क्रम में)' },
            basic: { en: '`M(13)E(5)D(4)I(9)T(20)A(1)T(20)I(9)O(15)N(14)`. Check `E(5)` to 2nd `I(9)`: alphabet gap (`F,G,H`) = `3`, word gap (`D,I,T,A,T`) = `5` (`3 + 2 = 5` ✓). Count = **1**.', hi: '`L→R` (`Order`) जाँचें: `E(5)` से दूसरे `I(9)` के बीच वर्णमाला अंतर = `3`, शब्द अंतर = `5` (`3+2=5` ✓) ⇒ कुल **1**।' },
            smart: { en: '`More = −`: from `E(5)` start at `5 − 2 = 3`: `3(E), 4(D—invalid as 4<5), 5(I), 6(T), 7(A), 8(T), 9(I✓)`. `O(15)→N(14)` is invalid (`14<15`) ⇒ **1**.', hi: '`More = −`: `E(5)` से `3` पर शुरू: `3(E), 4(D-अवैध), 5(I), 6(T), 7(A), 8(T), 9(I✓)`। `O(15)→N(14)` अवैध ⇒ **1**।' },
          },
        },
      ],
    },
    {
      id: 'mod-9-word-formation',
      number: '1.9',
      shortLabel: '1.9 Word Form',
      pyqTypeId: 'type-9-word-formation',
      title: {
        en: 'Module 9: Word Formation — CAN vs CANNOT Be Formed',
        hi: 'मॉड्यूल 9: शब्द निर्माण — बनाया जा सकता है बनाम नहीं बनाया जा सकता',
      },
      summaryTag: {
        en: 'Fast absent-letter scan, duplicate letter count trap, and CAN vs CANNOT polarity verification',
        hi: 'अनुपस्थित अक्षर की त्वरित पहचान, दोहरे अक्षर की गिनती का जाल व सकारात्मक/नकारात्मक शर्त की जाँच',
      },
      boardCards: [
        {
          id: 'c9-1',
          title: { en: 'Absent-Letter Check & Repeated-Letter Frequency Trap', hi: 'अनुपस्थित अक्षर व दोहरे अक्षर की आवृत्ति जाँच' },
          formula: 'Count(letter in option) <= Count(letter in source word)',
          points: [
            { en: '**Absent Letter Shortcut**: Spot any letter in an option that is completely missing from the base word (`R` in `CONTROL` vs `UNCONTAMINATED`).', hi: '**अनुपस्थित अक्षर ट्रिक**: ऐसा अक्षर खोजें जो मूल शब्द में है ही नहीं (जैसे `PUNCTUATION` में `D` नहीं है)।' },
            { en: '**Polarity Check**: Carefully confirm whether the prompt asks **CAN** (`बनाया जा सकता`) or **CANNOT** (`नहीं बनाया जा सकता`)!', hi: '**शर्त जाँच**: प्रश्न में **बनाया जा सकता (`CAN`)** या **नहीं बनाया जा सकता (`CANNOT`)** ध्यान से पढ़ें!' },
          ],
          trap: { en: '**Repeated-Letter Trap**: Each letter can be used **only as many times as it exists** in the source word (e.g., `APPLICATION` needs **two `P`s**, impossible from `MULTIPLICATION`!).', hi: '**दोहरे अक्षर जाल**: किसी अक्षर का प्रयोग उतनी ही बार हो सकता है जितनी बार वह मूल शब्द में हो (`MULTIPLICATION` में 1 `P` है, अतः `APPLICATION` नहीं बनेगा)!' },
        },
      ],
    },
  ],
  typeWiseGroups: [
    {
      typeId: 'type-1-usual-chain-cyclic',
      typeNumber: 1,
      title: { en: 'Usual Series (`A–Z`): Positions, Chains & Overflow/Underflow', hi: 'सामान्य श्रृंखला (`A–Z`): दो-दिशा, बहु-दिशा व चक्र (`>26 / ≤0`)' },
      conceptHint: { en: 'English anchor = LAST; Hindi anchor = FIRST. Same = `−`, Opposite = `+`, `L = 27 − R`.', hi: 'English में अंतिम और Hindi में पहला आधार लें; समान=`−`, विपरीत=`+`, `L = 27 − R`।' },
      questionIds: ['q1', 'q2', 'q3'],
    },
    {
      typeId: 'type-2-midway-reverse',
      typeNumber: 2,
      title: { en: 'Midway Letter Rule & Reverse Alphabet (`Z–A`)', hi: 'मध्य अक्षर नियम (Midway) और विपरीत वर्णमाला (`Z–A`)' },
      conceptHint: { en: 'Midway requires same end first; odd sum gives 2 letters. Reverse swaps `L ↔ R`.', hi: 'मध्य हेतु समान छोर अनिवार्य; विषम योग में 2 उत्तर। विपरीत में `L ↔ R` बदलें।' },
      questionIds: ['q4', 'q5', 'q6'],
    },
    {
      typeId: 'type-3-even-odd-series',
      typeNumber: 3,
      title: { en: 'Even (`BDF...`) & Odd (`ACE...`) 13-Letter Series', hi: 'सम (`BDF...`) व विषम (`ACE...`) 13-अक्षर श्रृंखला' },
      conceptHint: { en: 'Even = `L × 2`, Odd = `L × 2 − 1`. Convert Right via **`14 − R`** (never `27 − R`).', hi: 'सम = `L × 2`, विषम = `L × 2 − 1`; दाएँ से बाएँ हेतु **`14 − R`** लगाएँ!' },
      questionIds: ['q7', 'q8', 'q9'],
    },
    {
      typeId: 'type-4-half-reverses',
      typeNumber: 4,
      title: { en: 'Half-Reversed Series (`M..A` and/or `Z..N`)', hi: 'अर्धांश विपरीत श्रृंखला (`M..A` और/या `Z..N`)' },
      conceptHint: { en: 'Reduce direction first, then compare with `13` (`≤ 13` vs `> 13`).', hi: 'पहले अंतिम स्थिति निकालें, फिर `≤ 13` या `> 13` सूत्र चुनें।' },
      questionIds: ['q10', 'q11', 'q12'],
    },
    {
      typeId: 'type-5-alphanumeric',
      typeNumber: 5,
      title: { en: 'Alphanumeric Series (Midway, Odd Triplet & Preceded/Followed)', hi: 'अक्षरांकीय श्रृंखला (मध्य तत्व, विषम त्रिक व पहले/बाद गिनती)' },
      conceptHint: { en: 'Convert `R` via `(N + 1) − R`. `Preceded` = Left, `Followed` = Right.', hi: '`R → L` हेतु `(N + 1) − R` लगाएँ। `ठीक पहले` = बाएँ, `ठीक बाद` = दाएँ।' },
      questionIds: ['q13', 'q14', 'q15'],
    },
    {
      typeId: 'type-6-dictionary',
      typeNumber: 6,
      title: { en: 'Dictionary Order (Forward, Reverse & Specific Position)', hi: 'शब्दकोश क्रम (सीधा, विपरीत क्रम और निश्चित स्थान)' },
      conceptHint: { en: 'Cancel common prefix; check 1st/last option indices; reverse flips forward order.', hi: 'समान उपसर्ग काटें; विकल्प में पहला/अंतिम अंक मिलाएँ; विपरीत में क्रम उलटें।' },
      questionIds: ['q16', 'q17', 'q18'],
    },
    {
      typeId: 'type-7-jumbling',
      typeNumber: 7,
      title: { en: 'Jumbling (Logical Sequence of Numbered Letters)', hi: 'अक्षर क्रमविन्यास / जम्बलिंग (अर्थपूर्ण शब्द बनाना)' },
      conceptHint: { en: 'Spot `-TION` / prefix stems or decode options; watch repeated letter indices.', hi: '`-TION` या उपसर्ग पकड़ें या विकल्प डिकोड करें; दोहरे अक्षरों के अंक जाँचें।' },
      questionIds: ['q19', 'q20'],
    },
    {
      typeId: 'type-8-pair-formation',
      typeNumber: 8,
      title: { en: 'Pair Formation (Series vs Order, Digit Pairs & `Less = +`)', hi: 'युग्म गठन (Series बनाम Order, संख्या युग्म व `कम = +` नियम)' },
      conceptHint: { en: '`Series` = both sides, `Order` = `L→R` only; `Less = +` shifts starting letter only.', hi: '`Series` = दोनों तरफ, `Order` = सिर्फ `L→R`; `कम = +` केवल शुरुआती अक्षर पर।' },
      questionIds: ['q21', 'q22', 'q23'],
    },
    {
      typeId: 'type-9-word-formation',
      typeNumber: 9,
      title: { en: 'Word Formation (`CANNOT` vs `CAN` Be Formed)', hi: 'शब्द निर्माण (बनाया जा सकता / नहीं बनाया जा सकता)' },
      conceptHint: { en: 'Check absent letters AND maximum repetition count of every letter.', hi: 'अनुपस्थित अक्षर के साथ-साथ प्रत्येक अक्षर की अधिकतम गिनती जाँचें।' },
      questionIds: ['q24', 'q25', 'q26'],
    },
  ],
  pyqBank: [
    // Type 1
    {
      id: 'q1',
      examTag: 'Master Concept • Type 1A',
      level: 'level1_basic',
      question: {
        en: 'Which letter is 5th to the right of 11th from the right end in the English alphabetical series?',
        hi: 'अंग्रेजी वर्णमाला में कौन-सा अक्षर दाएँ से 11वें के दाएँ 5वाँ होगा?',
      },
      options: { en: ['P', 'T', 'U', 'V'], hi: ['P', 'T', 'U', 'V'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Usual Series — Same Direction (Right-Right)', hi: 'सामान्य श्रृंखला — समान दिशा (दाएँ-दाएँ)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. From Right end (`Z=1`), 11th letter is `P`.\n2. Move 5 steps back toward Right (`Z`): `Q(10), R(9), S(8), T(7), U(6)`.\n3. 6th from Right = 21st from Left = **U**.',
              hi: '1. दाएँ छोर (`Z=1`) से 11वाँ अक्षर `P` है।\n2. वापस दाएँ 5 कदम चलें: `Q(10), R(9), S(8), T(7), U(6)`।\n3. दाएँ से 6वाँ = बाएँ से 21वाँ = **U**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Same direction (`R(R) = −R`): `R = 11 − 5 = 6`.\nApply 27-Opposite rule: `L = 27 − 6 = 21` → **U**.',
              hi: 'समान दिशा (`दायाँ − दायाँ`): `R = 11 − 5 = 6`।\n27-विपरीत नियम से: `L = 27 − 6 = 21` → **U**।',
            },
          },
        ],
        takeaway: { en: 'Same end always subtracts (`R − R`), then convert `R` via `27 − R`.', hi: 'समान छोर हमेशा घटते हैं, फिर `27 − R` से बायाँ मान निकालें।' },
      },
    },
    {
      id: 'q2',
      examTag: 'Master Concept • Type 1B',
      level: 'level2_mod',
      question: {
        en: 'Which letter is 4th to the left of 5th to the left of 6th to the right of 10th from the right end?',
        hi: 'अंग्रेजी वर्णमाला में दाएँ से 10वें के दाएँ 6ठे के बाएँ 5वें के बाएँ 4था अक्षर कौन-सा होगा?',
      },
      options: { en: ['M', 'N', 'O', 'L'], hi: ['M', 'N', 'O', 'L'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Usual Series — Multi-Position Chain', hi: 'सामान्य श्रृंखला — बहु-दिशा श्रृंखला' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. 10th from Right = `Q(17)`.\n2. 6th right of `Q` = `10 − 6 = 4th from R` (`W`).\n3. 5th left of `W` = `4 + 5 = 9th from R` (`R`).\n4. 4th left of `R` = `9 + 4 = 13th from R` → **N** (`14`).',
              hi: '1. दाएँ से 10वाँ = `Q`।\n2. दाएँ 6 = `10 − 6 = 4th R` (`W`)।\n3. बाएँ 5 = `4 + 5 = 9th R` (`R`)।\n4. बाएँ 4 = `9 + 4 = 13th R` → `27 − 13 = 14` = **N**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Anchor = `Right 10`. Subtract `R`, add every `L`: `R = 10 − 6 + 5 + 4 = 13`.\nConvert: `L = 27 − 13 = 14` → **N**.',
              hi: 'आधार = `दाएँ 10`। हर `दायाँ` घटाएँ, हर `बायाँ` जोड़ें: `R = 10 − 6 + 5 + 4 = 13` ⇒ `27 − 13 = 14` (**N**)।',
            },
          },
        ],
      },
    },
    {
      id: 'q3',
      examTag: 'Master Concept • Type 1C',
      level: 'level2_mod',
      question: {
        en: 'Which letter is 10th to the right of 4th from the right end in the usual alphabetical series?',
        hi: 'अंग्रेजी वर्णमाला में कौन-सा अक्षर दाएँ से 4थे के दाएँ 10वाँ होगा?',
      },
      options: { en: ['F', 'G', 'H', 'T'], hi: ['F', 'G', 'H', 'T'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Usual Series — Negative Right Underflow', hi: 'सामान्य श्रृंखला — ऋणात्मक दायाँ चक्र' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. 4th from Right (`Z=1`) = `W`.\n2. Move 10 steps right past `Z`: `X(1), Y(2), Z(3)`, then 7 more from `A`: `A(4)... G(10)` → **G**.',
              hi: '1. दाएँ से 4था अक्षर `W` है।\n2. दाएँ 10 कदम: `X(1), Y(2), Z(3)`, फिर `A` से 7 कदम आगे = **G**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Same direction: `R = 4 − 10 = −6`.\nConvert `R → L` **first**: `L = 27 − (−6) = 33` (`> 26`).\nSubtract `26`: `33 − 26 = 7` → **G**.',
              hi: '`R = 4 − 10 = −6`।\n**पहले** 27-नियम लगाएँ: `L = 27 − (−6) = 33` (`> 26`)।\nअब `26` घटाएँ: `33 − 26 = 7` → **G**।',
            },
          },
        ],
        trap: { en: 'Always convert `R → L` via `27 − R` BEFORE subtracting `26`!', hi: 'हमेशा `26` घटाने से पहले `27 − R` लगाकर मान को `L` में बदलें!' },
      },
    },

    // Type 2
    {
      id: 'q4',
      examTag: 'Master Concept • Type 1D',
      level: 'level2_mod',
      question: {
        en: 'Which letter is exactly midway between 3rd from the left end and 4th from the right end?',
        hi: 'अंग्रेजी वर्णमाला में बाएँ से 3रे और दाएँ से 4थे अक्षर के ठीक बीच कौन-सा अक्षर होगा?',
      },
      options: { en: ['L', 'M', 'N', 'O'], hi: ['L', 'M', 'N', 'O'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Midway Letter — Mixed Ends', hi: 'मध्य अक्षर — असमान छोर रूपांतरण' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. 3rd from Left = `C(3)`. 4th from Right = `W(23)`.\n2. Total gap from `C(3)` to `W(23)` is `20` steps; halfway is `3 + 10 = 13` → **M**.',
              hi: '1. बाएँ से 3 = `C(3)`; दाएँ से 4 = `W(23)`।\n2. `3` और `23` के ठीक बीच `13`वाँ स्थान अर्थात् **M** आता है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Convert both to Left: `R = 4` ⇒ `L = 27 − 4 = 23`.\n`Mid = (3 + 23) ÷ 2 = 13` → **M**.',
              hi: 'पहले दोनों को बाएँ में बदलें: `R = 4` ⇒ `L = 27 − 4 = 23`।\n`औसत = (3 + 23) ÷ 2 = 13` → **M**।',
            },
          },
        ],
      },
    },
    {
      id: 'q5',
      examTag: 'Master Concept • Type 1D',
      level: 'level3_hard',
      question: {
        en: 'Which letter(s) lie exactly midway between 3rd from the left end and 18th from the left end?',
        hi: 'अंग्रेजी वर्णमाला में बाएँ से 3रे और बाएँ से 18वें अक्षर के ठीक बीच कौन-सा/से अक्षर होंगे?',
      },
      options: { en: ['I and J', 'J and K', 'K and L', 'Only J'], hi: ['I और J', 'J और K', 'K और L', 'केवल J'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Midway Letter — Odd Sum Two-Answer Rule', hi: 'मध्य अक्षर — विषम योग (दो उत्तर नियम)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. `L=3` is `C`; `L=18` is `R`.\n2. Letters strictly between `C` and `R`: `D, E, F, G, H, I, [J, K], L, M, N, O, P, Q` (14 letters).\n3. The middle two are **J and K**.',
              hi: '1. `L=3 = C` और `L=18 = R`।\n2. इनके बीच 14 अक्षर (`D` से `Q`) हैं — बीच की जोड़ी **J और K** है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`Avg = (3 + 18) ÷ 2 = 21 ÷ 2 = 10.5` (not an exact integer).\nTake `(21−1)÷2 = 10 (J)` and `(21+1)÷2 = 11 (K)` → **J and K**.',
              hi: '`औसत = (3 + 18) ÷ 2 = 21 ÷ 2` (दशमलव `.5`)।\nदो मान: `20 ÷ 2 = 10 (J)` व `22 ÷ 2 = 11 (K)` → **J और K**।',
            },
          },
        ],
      },
    },
    {
      id: 'q6',
      examTag: 'Master Concept • Type 2',
      level: 'level1_basic',
      question: {
        en: 'If the English alphabetical series is written in reverse order (`Z Y ... B A`), which letter is 6th to the right of 4th from the left end?',
        hi: 'यदि अंग्रेजी वर्णमाला को विपरीत क्रम (`Z Y ... B A`) में लिखा जाए, तो बाएँ से 4थे के दाएँ 6ठा अक्षर कौन-सा होगा?',
      },
      options: { en: ['J', 'P', 'Q', 'R'], hi: ['J', 'P', 'Q', 'R'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Reverse Alphabet Series (Z → A)', hi: 'विपरीत वर्णमाला श्रृंखला (Z → A)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. In `Z...A`, 4th from Left (`Z`) is `W`.\n2. 6th to the right of `W` is 10th from `Z` = **Q** (`27 − 10 = 17`).',
              hi: '1. `Z...A` में बाएँ से 4था अक्षर `W` है।\n2. `W` के दाएँ 6ठा = `Z` से 10वाँ (`27 − 10 = 17`) = **Q**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Swap `L ↔ R`: question becomes `"6th to the L of 4th from R end"`.\n`R = 4 + 6 = 10` ⇒ `L = 27 − 10 = 17` → **Q**.',
              hi: '`बायाँ ↔ दायाँ` बदलें: `"दाएँ से 4 के बाएँ 6"`।\n`R = 4 + 6 = 10` ⇒ `L = 27 − 10 = 17` → **Q**।',
            },
          },
        ],
      },
    },

    // Type 3
    {
      id: 'q7',
      examTag: 'Master Concept • Type 3',
      level: 'level2_mod',
      question: {
        en: 'If every alternate letter starting from A is deleted (`B, D, F ... Z`), which letter is 3rd to the left of 5th from the right end?',
        hi: 'यदि A से शुरू करते हुए प्रत्येक दूसरा अक्षर हटा दिया जाए (`B, D, F ... Z`), तो दाएँ से 5वें के बाएँ 3रा अक्षर कौन-सा होगा?',
      },
      options: { en: ['J', 'L', 'N', 'P'], hi: ['J', 'L', 'N', 'P'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Even Alphabet Series — From Right End', hi: 'सम वर्णमाला श्रृंखला — दाएँ छोर से' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Series has 13 letters: `B, D, F, H, J, L, N, P, R, T, V, X, Z`.\n2. 5th from Right + 3 left = 8th from Right (`Z, X, V, T, R, P, N, L`) = **L**.',
              hi: '1. श्रृंखला `B, D, F ... Z` में 13 अक्षर हैं।\n2. दाएँ से `5 + 3 = 8वाँ` अक्षर: `Z, X, V, T, R, P, N, L` = **L**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`R = 5 + 3 = 8`.\nConvert 13-letter `R → L` via **`14 − R`**: `L = 14 − 8 = 6`.\nApply Even rule (`× 2`): `6 × 2 = 12` → **L**.',
              hi: '`R = 5 + 3 = 8`।\n13 अक्षर होने से **`14 − R`** लगाएँ: `L = 14 − 8 = 6`।\nसम सूत्र (`× 2`): `6 × 2 = 12` → **L**।',
            },
          },
        ],
        trap: { en: 'Do NOT use `27 − 8` here — there are only 13 letters in the Even series!', hi: 'यहाँ `27 − 8` न लगाएँ — सम श्रृंखला में केवल 13 अक्षर होते हैं!' },
      },
    },
    {
      id: 'q8',
      examTag: 'Master Concept • Type 4',
      level: 'level1_basic',
      question: {
        en: 'If every alternate letter starting from B is deleted (`A, C, E ... Y`), which letter is 5th to the right of 4th from the left end?',
        hi: 'यदि B से शुरू करते हुए प्रत्येक दूसरा अक्षर हटा दिया जाए (`A, C, E ... Y`), तो बाएँ से 4थे के दाएँ 5वाँ अक्षर कौन-सा होगा?',
      },
      options: { en: ['O', 'P', 'Q', 'R'], hi: ['O', 'P', 'Q', 'R'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Odd Alphabet Series — From Left End', hi: 'विषम वर्णमाला श्रृंखला — बाएँ छोर से' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Remaining 13 letters: `A, C, E, G, I, K, M, O, Q, S, U, W, Y`.\n2. 4th from Left (`G`) + 5 right = 9th letter = **Q**.',
              hi: '1. शेष श्रृंखला: `A, C, E, G, I, K, M, O, Q, S, U, W, Y`।\n2. बाएँ से `4 + 5 = 9वाँ` अक्षर = **Q**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`L = 4 + 5 = 9`.\nOdd Series formula (`× 2 − 1`): `9 × 2 − 1 = 17` → **Q**.',
              hi: '`L = 4 + 5 = 9`।\nविषम सूत्र (`× 2 − 1`): `9 × 2 − 1 = 17` → **Q**।',
            },
          },
        ],
      },
    },
    {
      id: 'q9',
      examTag: 'Master Concept • Type 4',
      level: 'level2_mod',
      question: {
        en: 'In the Odd alphabetical series (`A, C, E ... Y`), which letter is 3rd to the left of 7th from the right end?',
        hi: 'विषम वर्णमाला श्रृंखला (`A, C, E ... Y`) में दाएँ से 7वें के बाएँ 3रा अक्षर कौन-सा होगा?',
      },
      options: { en: ['F', 'G', 'H', 'I'], hi: ['F', 'G', 'H', 'I'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Odd Alphabet Series — From Right End', hi: 'विषम वर्णमाला श्रृंखला — दाएँ छोर से' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '7th from Right + 3 left = 10th from Right in `A, C, E ... Y` = 4th from Left (`A, C, E, G`) = **G**.',
              hi: '`A, C, E ... Y` में दाएँ से `7 + 3 = 10वाँ` = बाएँ से 4था (`A, C, E, G`) = **G**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`R = 7 + 3 = 10` ⇒ `L = 14 − 10 = 4` ⇒ `4 × 2 − 1 = 7` → **G**.',
              hi: '`R = 7 + 3 = 10` ⇒ `L = 14 − 10 = 4` ⇒ `4 × 2 − 1 = 7` (**G**)।',
            },
          },
        ],
      },
    },

    // Type 4
    {
      id: 'q10',
      examTag: 'Master Concept • Type 5',
      level: 'level2_mod',
      question: {
        en: 'If both the first half and second half of the English alphabet are written in reverse order (`M...A Z...N`), which letter is 10th to the left of 9th from the right end?',
        hi: 'यदि प्रथम अर्धांश और द्वितीय अर्धांश दोनों विपरीत क्रम (`M...A Z...N`) में लिखे जाएँ, तो दाएँ से 9वें के बाएँ 10वाँ अक्षर कौन-सा होगा?',
      },
      options: { en: ['E', 'F', 'G', 'U'], hi: ['E', 'F', 'G', 'U'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Both Halves Reversed — From Right (> 13)', hi: 'दोनों अर्धांश विपरीत — दाएँ से (> 13)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Series: `M...A | Z...N`.\n2. 9th from Right + 10 left = 19th from Right.\n3. First 13 cover `N` to `Z`; remaining `19 − 13 = 6` steps into `A..M` reach **F**.',
              hi: '1. श्रृंखला: `M...A | Z...N`।\n2. दाएँ से `9 + 10 = 19वाँ`।\n3. पहले 13 में `N..Z` आ गए; शेष `19 − 13 = 6` कदम `A..M` में चलने पर **F** मिलता है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`R = 9 + 10 = 19` (`> 13`).\nFormula for `R > 13` in Type 5: `R − 13 = 19 − 13 = 6` → **F**.',
              hi: '`R = 19` (`> 13`)।\nसूत्र (`R − 13`): `19 − 13 = 6` → **F**।',
            },
          },
        ],
      },
    },
    {
      id: 'q11',
      examTag: 'Master Concept • Type 6',
      level: 'level1_basic',
      question: {
        en: 'If only the first half of the English alphabet is written in reverse order (`M...A N...Z`), which letter is 9th from the left end?',
        hi: 'यदि केवल प्रथम अर्धांश विपरीत क्रम (`M...A N...Z`) में लिखा जाए, तो बाएँ से 9वाँ अक्षर कौन-सा होगा?',
      },
      options: { en: ['D', 'E', 'I', 'R'], hi: ['D', 'E', 'I', 'R'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'First Half Reversed — From Left (≤ 13)', hi: 'प्रथम अर्धांश विपरीत — बाएँ से (≤ 13)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Count 9 letters from `M` toward `A`: `M(1), L(2), K(3), J(4), I(5), H(6), G(7), F(8), E(9)` → **E**.',
              hi: '`M` से `A` की ओर 9 गिनें: `M, L, K, J, I, H, G, F, E` → **E**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`L = 9` (`≤ 13`) ⇒ apply `14 − L = 14 − 9 = 5` → **E**.',
              hi: '`L = 9` (`≤ 13`) ⇒ सूत्र `14 − L`: `14 − 9 = 5` → **E**।',
            },
          },
        ],
      },
    },
    {
      id: 'q12',
      examTag: 'Master Concept • Type 7',
      level: 'level2_mod',
      question: {
        en: 'If only the second half of the English alphabet is written in reverse order (`A...M Z...N`), which letter is 15th from the left end?',
        hi: 'यदि केवल द्वितीय अर्धांश विपरीत क्रम (`A...M Z...N`) में लिखा जाए, तो बाएँ से 15वाँ अक्षर कौन-सा होगा?',
      },
      options: { en: ['O', 'X', 'Y', 'Z'], hi: ['O', 'X', 'Y', 'Z'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Second Half Reversed — From Left (> 13)', hi: 'द्वितीय अर्धांश विपरीत — बाएँ से (> 13)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'First 13 cover `A..M`; 14th is `Z`, 15th is **Y**.',
              hi: 'पहले 13 में `A..M` पूरे होते हैं; 14वाँ `Z` तथा 15वाँ अक्षर **Y** होगा।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`L = 15` (`> 13`) ⇒ apply `40 − L` (i.e., `27 − (15 − 13)`) = `40 − 15 = 25` → **Y**.',
              hi: '`L = 15` (`> 13`) ⇒ सूत्र `40 − L = 40 − 15 = 25` → **Y**।',
            },
          },
        ],
      },
    },

    // Type 5
    {
      id: 'q13',
      examTag: 'Master Concept • Type 8A',
      level: 'level2_mod',
      question: {
        en: 'Study the 25-element series: `C 3 4 @ D 5 6 © E F G I J 7 % U • $ Z # 8 9 T S V`\nWhich element is exactly midway between 3rd from the left end and 3rd from the right end?',
        hi: '25-तत्व श्रृंखला देखें: `C 3 4 @ D 5 6 © E F G I J 7 % U • $ Z # 8 9 T S V`\nबाएँ से 3रे और दाएँ से 3रे तत्व के ठीक बीच कौन-सा तत्व होगा?',
      },
      options: { en: ['I', 'J', '7', '%'], hi: ['I', 'J', '7', '%'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Alphanumeric — Midway Element', hi: 'अक्षरांकीय — ठीक मध्य तत्व' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. 3rd from Left = `4` (pos 3); 3rd from Right = `T` (pos 23).\n2. Cancel symmetrically from both ends inward to meet at position 13 = **J**.',
              hi: '1. बाएँ से 3 = `4` (स्थान 3); दाएँ से 3 = `T` (स्थान 23)।\n2. दोनों ओर से समान कदम अंदर गिनने पर ठीक मध्य (13वाँ स्थान) = **J**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Total elements `N = 25`.\nConvert `R → L`: `L = (25 + 1) − 3 = 23`.\n`Mid = (3 + 23) ÷ 2 = 13th` → **J**.',
              hi: 'कुल तत्व `N = 25` ⇒ `L = (25 + 1) − 3 = 23`।\n`औसत = (3 + 23) ÷ 2 = 13वाँ` → **J**।',
            },
          },
        ],
        trap: { en: 'Never use `27 − R` here — `N = 25`, so use `(25 + 1) − R = 26 − R`!', hi: 'यहाँ `27 − R` न लगाएँ — कुल `N = 25` तत्व हैं, अतः `26 − R` लगाएँ!' },
      },
    },
    {
      id: 'q14',
      examTag: 'Master Concept • Type 8B',
      level: 'level2_mod',
      question: {
        en: 'In the series `C 3 4 @ D 5 6 © E F G I J 7 % U • $ Z # 8 9 T S V`, four options are alike in a certain way. Find the odd one out:',
        hi: 'श्रृंखला `C 3 4 @ D 5 6 © E F G I J 7 % U • $ Z # 8 9 T S V` में चार में से तीन एक निश्चित प्रकार समान हैं। विषम छाँटिए:',
      },
      options: { en: ['34C', '56©', 'J7I', '$Z•'], hi: ['34C', '56©', 'J7I', '$Z•'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Alphanumeric — Odd One Out Triplet', hi: 'अक्षरांकीय — विषम त्रिक छाँटना' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Check relative index jumps inside the string:\n• `3 4 C`: pos `2, 3, 1` (`+1, −2`)\n• `5 6 ©`: pos `6, 7, 8` (`+1, +1` — **Different!**)\n• `J 7 I`: pos `13, 14, 12` (`+1, −2`)\n• `$ Z •`: pos `18, 19, 17` (`+1, −2`).',
              hi: 'श्रृंखला में प्रत्येक त्रिक का स्थान क्रम जाँचें:\n• `34C` (`+1, −2`), `J7I` (`+1, −2`), `$Z•` (`+1, −2`)\n• केवल **`56©`** (`6, 7, 8`) सीधे `+1, +1` आगे बढ़ता है!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Look only at the 3rd character: in `34C`, `J7I`, `$Z•`, it sits immediately **left** of the pair; only in **56©** it sits immediately **right**!',
              hi: 'तीसरा अक्षर देखें: तीन विकल्पों में वह जोड़े के **ठीक बाएँ** है; केवल **56©** में वह **ठीक दाएँ** है!',
            },
          },
        ],
      },
    },
    {
      id: 'q15',
      examTag: 'Master Concept • Type 8B',
      level: 'level1_basic',
      question: {
        en: 'In `C 3 4 @ D 5 6 © E F G I J 7 % U • $ Z # 8 9 T S V`, how many symbols are immediately preceded by a number and immediately followed by a letter?',
        hi: 'श्रृंखला `C 3 4 @ D 5 6 © E F G I J 7 % U • $ Z # 8 9 T S V` में ऐसे कितने प्रतीक हैं जिनके ठीक पहले एक संख्या और ठीक बाद एक अक्षर आता है?',
      },
      options: { en: ['1', '2', '3', '4'], hi: ['1', '2', '3', '4'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Alphanumeric — Preceded & Followed Counting', hi: 'अक्षरांकीय — ठीक पहले व ठीक बाद गिनती' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Target pattern: `Number → [Symbol] → Letter`.\n• `4 @ D` ✓ (`@`)\n• `6 © E` ✓ (`©`)\n• `7 % U` ✓ (`%`)\n• `U • $`, `• $ Z`, `Z # 8` ✗\nTotal valid symbols = **3**.',
              hi: 'वांछित पैटर्न: `अंक → [प्रतीक] → अक्षर`।\n• `4 @ D` ✓ (`@`), `6 © E` ✓ (`©`), `7 % U` ✓ (`%`)\n• अन्य तीन प्रतीक (`•, $, #`) शर्त पूरी नहीं करते।\nकुल सही प्रतीक = **3**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Scan ONLY symbols (`@`, `©`, `%`, `•`, `$`, `#`) and tick `Digit | Symbol | Letter` → **3** (`@, ©, %`).',
              hi: 'केवल प्रतीकों (`@, ©, %, •, $, #`) के दोनों ओर देखें → `4@D`, `6©E`, `7%U` = **3**।',
            },
          },
        ],
      },
    },

    // Type 6
    {
      id: 'q16',
      examTag: 'Master Concept • Dictionary T1',
      level: 'level1_basic',
      question: {
        en: 'Arrange the following words as per order in the English dictionary:\n1. Inhabit  2. Ingenious  3. Inherit  4. Influence  5. Infatuation',
        hi: 'अंग्रेजी शब्दकोश के क्रमानुसार निम्नलिखित शब्दों को व्यवस्थित करें:\n1. Inhabit  2. Ingenious  3. Inherit  4. Influence  5. Infatuation',
      },
      options: { en: ['45312', '54213', '45213', '54312'], hi: ['45312', '54213', '45213', '54312'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Dictionary — Standard Forward Order', hi: 'शब्दकोश — मानक सीधा क्रम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Cancel common `In`.\n2. Compare 3rd letter: `f` (`4, 5`) < `g` (`2`) < `h` (`1, 3`).\n3. `5. Infatuation` (`a`) < `4. Influence` (`l`); `1. Inhabit` (`a`) < `3. Inherit` (`e`).\n4. Order: **5 4 2 1 3**.',
              hi: '1. समान `In` हटाएँ।\n2. तीसरा अक्षर: `f` (`4,5`) < `g` (`2`) < `h` (`1,3`)।\n3. `5. Infa...` < `4. Infl...`; `1. Inha...` < `3. Inhe...`।\n4. सही क्रम: **5 4 2 1 3**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Earliest is `5` (`Infa...`), last is `3` (`Inhe...`). Only `54213` and `54312` start with `5` and end with `3`; `1` (`Inha`) precedes `3` (`Inhe`) → **54213**.',
              hi: 'पहला `5` (`Infa`) और अंतिम `3` (`Inhe`) है; `2` (`Ing`) के बाद `1` (`Inha`) आएगा → **54213**।',
            },
          },
        ],
      },
    },
    {
      id: 'q17',
      examTag: 'Master Concept • Dictionary T2',
      level: 'level2_mod',
      question: {
        en: 'Arrange the following words in **reverse** order according to the English alphabetical series:\n1. Democratic  2. Deficiency  3. Destroy  4. Demonetization  5. Decrease  6. Decorate',
        hi: 'दिए गए शब्दों को अंग्रेजी वर्णमालानुसार **विपरीत क्रम** में व्यवस्थित करें:\n1. Democratic  2. Deficiency  3. Destroy  4. Demonetization  5. Decrease  6. Decorate',
      },
      options: { en: ['341256', '314265', '432156', '423165'], hi: ['341256', '314265', '432156', '423165'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Dictionary — Reverse Alphabetical Order', hi: 'शब्दकोश — विपरीत वर्णमाला क्रम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Forward order: `6. Decorate` < `5. Decrease` < `2. Deficiency` < `1. Democratic` < `4. Demonetization` < `3. Destroy` (`6, 5, 2, 1, 4, 3`).\n2. Reverse this list for `Z → A` order: **341256**.',
              hi: '1. सीधा क्रम: `6. Decorate` < `5. Decrease` < `2. Deficiency` < `1. Democratic` < `4. Demonetization` < `3. Destroy` (`6,5,2,1,4,3`)।\n2. इसे उल्टा करने पर विपरीत क्रम: **341256**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'In reverse order, largest (`3. Des...`) comes **1st** and smallest (`6. Deco...`) comes **last**. Only **341256** starts with `3` and ends with `6`!',
              hi: 'विपरीत क्रम में सबसे बड़ा `3` (`Des...`) पहले व सबसे छोटा `6` (`Deco...`) अंत में होगा — केवल **341256** में `3...6` है!',
            },
          },
        ],
        trap: { en: 'Read carefully — `"reverse order"` flips the forward dictionary order!', hi: 'प्रश्न में `"विपरीत क्रम"` शब्द न चूकें — सीधा क्रम निकालकर उल्टा जरूर करें!' },
      },
    },
    {
      id: 'q18',
      examTag: 'Master Concept • Dictionary T3',
      level: 'level1_basic',
      question: {
        en: 'What should come at the **third place** when arranged in English alphabetical order?\nUranium, Urvashi, Usmaan, Usha, Utensils, United, Unique',
        hi: 'दिए गए शब्दों को अंग्रेजी वर्णमालानुसार व्यवस्थित करने पर **तीसरे स्थान** पर कौन आएगा?\nUranium, Urvashi, Usmaan, Usha, Utensils, United, Unique',
      },
      options: { en: ['Uranium', 'Urvashi', 'Usha', 'United'], hi: ['Uranium', 'Urvashi', 'Usha', 'United'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Dictionary — Specific Positional Word', hi: 'शब्दकोश — निश्चित स्थान वाला शब्द' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. `Un...`: `1. Unique`, `2. United`.\n2. `Ur...`: `3. Uranium`, `4. Urvashi`.\n3. `Us.../Ut...`: `5. Usha`, `6. Usmaan`, `7. Utensils`. 3rd = **Uranium**.',
              hi: '1. `Un...`: `1. Unique`, `2. United`।\n2. `Ur...`: `3. Uranium`, `4. Urvashi`। तीसरा शब्द = **Uranium**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Count only first 3 words (`Unique` = 1, `United` = 2, `Uranium` = **3**); skip `Us...` and `Ut...` completely!',
              hi: 'केवल पहले 3 शब्द गिनें (`Unique`, `United`, **Uranium**); `Us/Ut` वाले शब्द बिल्कुल न देखें!',
            },
          },
        ],
      },
    },

    // Type 7
    {
      id: 'q19',
      examTag: 'Master Concept • Jumbling',
      level: 'level1_basic',
      question: {
        en: 'Arrange the numbered letters to form a meaningful English word:\n`N(1), T(2), I(3), V(4), A(5), A(6), I(7), R(8), O(9)`',
        hi: 'दिए गए संख्यांकित अक्षरों को व्यवस्थित कर एक अर्थपूर्ण शब्द बनाइए:\n`N(1), T(2), I(3), V(4), A(5), A(6), I(7), R(8), O(9)`',
      },
      options: {
        en: ['5, 4, 3, 9, 1, 7, 6, 2, 8', '4, 8, 5, 6, 2, 7, 9, 3, 1', '4, 5, 8, 7, 6, 2, 3, 9, 1', '6, 4, 2, 8, 9, 3, 1, 4, 7'],
        hi: ['5, 4, 3, 9, 1, 7, 6, 2, 8', '4, 8, 5, 6, 2, 7, 9, 3, 1', '4, 5, 8, 7, 6, 2, 3, 9, 1', '6, 4, 2, 8, 9, 3, 1, 4, 7'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Jumbling — Suffix & Option Decoding', hi: 'जम्बलिंग — प्रत्यय व विकल्प डिकोडिंग' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Decode each option:\n• (A) `AVIONIATR` ✗\n• (B) `VRAATIOIN` ✗\n• (C) `4(V) 5(A) 8(R) 7(I) 6(A) 2(T) 3(I) 9(O) 1(N)` = **VARIATION** ✓.',
              hi: 'विकल्प डिकोड करें: (A) `AVIONIATR` ✗, (B) `VRAATIOIN` ✗, **(C)** = **VARIATION** ✓।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Spot common suffix `-TION` (`2, 3, 9, 1`) at the end; only **(C) `4, 5, 8, 7, 6, 2, 3, 9, 1`** ends with `2, 3, 9, 1` → **VARIATION**.',
              hi: 'अंत में `-TION` (`2, 3, 9, 1`) पहचानें — केवल **(C)** के अंत में `2, 3, 9, 1` है → **VARIATION**!',
            },
          },
        ],
      },
    },
    {
      id: 'q20',
      examTag: 'Master Concept • Jumbling',
      level: 'level2_mod',
      question: {
        en: 'Arrange the numbered letters to form a meaningful word:\n`E(1), R(2), R(3), A(4), T(5), N(6), S(7), G(8)`',
        hi: 'दिए गए संख्यांकित अक्षरों को अर्थपूर्ण शब्द बनाने हेतु सही क्रम में व्यवस्थित करें:\n`E(1), R(2), R(3), A(4), T(5), N(6), S(7), G(8)`',
      },
      options: {
        en: ['5, 7, 4, 3, 8, 6, 2, 1', '7, 3, 5, 4, 6, 8, 2, 1', '5, 3, 4, 7, 1, 6, 2, 8', '7, 5, 3, 4, 6, 8, 1, 2'],
        hi: ['5, 7, 4, 3, 8, 6, 2, 1', '7, 3, 5, 4, 6, 8, 2, 1', '5, 3, 4, 7, 1, 6, 2, 8', '7, 5, 3, 4, 6, 8, 1, 2'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Jumbling — Repeated-Letter Permutation Trap', hi: 'जम्बलिंग — दोहरे अक्षर क्रम जाल' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Word = **STRANGER** (`S(7)-T(5)-R(2/3)-A(4)-N(6)-G(8)-E(1)-R(2/3)`).\nOption (D) puts `3` in position 3 and `2` in position 8: `7, 5, 3, 4, 6, 8, 1, 2` ✓.',
              hi: 'शब्द = **STRANGER** (`S(7) T(5) R(3) A(4) N(6) G(8) E(1) R(2)`)।\nविकल्प **(D)** सही क्रम देता है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`R` repeats (`2` and `3`), so check opening `ST` (`7, 5`). Only **(D)** begins with `7, 5` → **STRANGER**.',
              hi: 'दोहरे `R(2,3)` की वजह से शुरुआत `ST` (`7, 5`) देखें — केवल **(D)** `7, 5` से शुरू होता है!',
            },
          },
        ],
      },
    },

    // Type 8
    {
      id: 'q21',
      examTag: 'Master Concept • Pair Formation',
      level: 'level2_mod',
      question: {
        en: 'How many pairs of letters are in the word **DIPLOMACY** as per (i) English alphabetical **series** and (ii) English alphabetical **order**, respectively?',
        hi: 'शब्द **DIPLOMACY** में ऐसे कितने अक्षर-युग्म हैं जिनके बीच उतने ही अक्षर आते हैं जितने कि क्रमशः (i) अंग्रेजी **वर्णमाला (Series)** और (ii) अंग्रेजी **वर्णमाला क्रम (Order)** में होते हैं?',
      },
      options: { en: ['3 and 1', '1 and 3', '2 and 1', '4 and 2'], hi: ['3 और 1', '1 और 3', '2 और 1', '4 और 2'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Pair Formation — Series vs Order Contrast', hi: 'युग्म गठन — Series बनाम Order अंतर' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Place values: `D(4) I(9) P(16) L(12) O(15) M(13) A(1) C(3) Y(25)`.\n• **L → R (Order)**: `I(9) → 10(P), 11(L), 12(O), 13(M)` ⇒ **`I–M`** (`1` pair).\n• **R → L**: `C(3) → 9(I)` (`C–I`) and `M(13) → 16(P)` (`M–P`) ⇒ `2` pairs.\n• **Series (Both)** = `1 + 2 = 3`; **Order (L→R only)** = `1` → **3 and 1**.',
              hi: 'मान: `D(4) I(9) P(16) L(12) O(15) M(13) A(1) C(3) Y(25)`।\n• **बाएँ से दाएँ (`Order`)**: केवल **`I–M`** (`1` युग्म)।\n• **दाएँ से बाएँ**: **`C–I`** व **`M–P`** (`2` युग्म)।\n• **वर्णमाला (`Series`)** = `3`; **वर्णमाला क्रम (`Order`)** = `1` → **3 और 1**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Remember: `Series` (`L→R & R→L`) ≥ `Order` (`L→R only`). Spot `I→M` forward (`1`) + `M→P, C→I` backward (`2`) → **3 and 1**.',
              hi: 'याद रखें: `Series` (दोनों ओर = `3`) और `Order` (केवल बाएँ से दाएँ = `1`) → **3 और 1**।',
            },
          },
        ],
      },
    },
    {
      id: 'q22',
      examTag: 'Master Concept • Number Pairs',
      level: 'level2_mod',
      question: {
        en: 'How many pairs of digits are in the number `21467589` (scanning **forward only**, i.e., left to right) that have as many digits between them as in the number sequence?',
        hi: 'संख्या `21467589` में आगे से पीछे (केवल बाएँ से दाएँ) गिनने पर अंकों के ऐसे कितने युग्म बनेंगे?',
      },
      options: { en: ['6', '7', '8', '9'], hi: ['6', '7', '8', '9'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Pair Formation — Pair of Numbers', hi: 'युग्म गठन — संख्याओं के युग्म' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Scan strictly Left → Right:\n• From `2`: **`2–4`**, **`2–8`**, **`2–9`** (3)\n• From `1`: **`1–5`** (1)\n• From `4`: **`4–8`**, **`4–9`** (2)\n• From `6`: **`6–7`** (1)\n• From `8`: **`8–9`** (1)\nTotal = `3 + 1 + 2 + 1 + 1` = **8**.',
              hi: 'केवल बाएँ → दाएँ गिनें:\n• `2` से: `2–4, 2–8, 2–9` (3)\n• `1` से: `1–5` (1)\n• `4` से: `4–8, 4–9` (2)\n• `6` से: `6–7` (1) व `8` से: `8–9` (1)\nकुल युग्म = **8**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Read digit + 1 per step (`n, n+1, n+2...`) forward only: `2(4,8,9)`, `1(5)`, `4(8,9)`, `6(7)`, `8(9)` → **8**.',
              hi: 'सीधे अंकों पर `n, n+1...` केवल आगे गिनें: `2(4,8,9)`, `1(5)`, `4(8,9)`, `6(7)`, `8(9)` = **8**।',
            },
          },
        ],
      },
    },
    {
      id: 'q23',
      examTag: 'Master Concept • Less = +',
      level: 'level3_hard',
      question: {
        en: 'How many pairs of letters are in the word **MEDITATION** that have **one less than** the number of letters between them as in English alphabetical **order**?',
        hi: 'शब्द **MEDITATION** में ऐसे कितने अक्षर-युग्म हैं जिनके बीच में अंग्रेजी **वर्णमाला क्रम** से **एक कम** अक्षर आते हैं?',
      },
      options: { en: ['1', '2', '3', '4'], hi: ['1', '2', '3', '4'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Pair Formation — One Less Gap (`Less = +`)', hi: 'युग्म गठन — एक कम अंतर नियम (`कम = +`)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Values (`L→R` only for Order): `M(13) E(5) D(4) I(9) T(20) A(1) T(20) I(9) O(15) N(14)`.\nCheck `(alphabet gap) − 1 = word gap`:\n1. `M(13)` to 2nd `T(20)`: alphabet gap `6`, word gap `5` ✓\n2. `E(5)` to `N(14)`: alphabet gap `8`, word gap `7` ✓\n3. `I(9)` to `O(15)`: alphabet gap `5`, word gap `4` ✓\nTotal = **3**.',
              hi: 'मान (`Order` हेतु केवल `L→R`): `M(13) E(5) D(4) I(9) T(20) A(1) T(20) I(9) O(15) N(14)`।\nशर्त: `(वर्णमाला अंतर) − 1 = शब्द अंतर`:\n1. `M(13)–T(20)` (`6−1=5` ✓)\n2. `E(5)–N(14)` (`8−1=7` ✓)\n3. `I(9)–O(15)` (`5−1=4` ✓)\nकुल = **3**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`Less = +`: Add `+1` **ONLY to the starting letter**:\n• From `M(13)` start at `14`: `14, 15, 16, 17, 18, 19, 20(T✓)`\n• From `E(5)` start at `6`: `6... 14(N✓)`\n• From `I(9)` start at `10`: `10... 15(O✓)`\nTotal = **3**.',
              hi: '`कम = +`: केवल शुरुआती अक्षर में `+1` जोड़ें:\n• `M(13) → 14` से गिनने पर `T(20)` ✓\n• `E(5) → 6` से `N(14)` ✓\n• `I(9) → 10` से `O(15)` ✓\nकुल = **3**।',
            },
          },
        ],
        trap: { en: 'Question says `order` (count ONLY `L → R`), and `+1` applies ONLY to the starting letter!', hi: '`क्रम (Order)` हेतु केवल `L → R` गिनें, तथा `+1` केवल शुरुआती अक्षर में लगाएँ!' },
      },
    },

    // Type 9
    {
      id: 'q24',
      examTag: 'Master Concept • Word Formation',
      level: 'level1_basic',
      question: {
        en: 'Select the word which **CANNOT** be formed using the letters of the word **MULTIPLICATION**:',
        hi: 'दिए गए शब्द **MULTIPLICATION** के अक्षरों का प्रयोग करके कौन-सा शब्द **नहीं बनाया जा सकता** है?',
      },
      options: { en: ['LIMITATION', 'ACTION', 'APPLICATION', 'TIPICAL'], hi: ['LIMITATION', 'ACTION', 'APPLICATION', 'TIPICAL'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Word Formation — Repeated-Letter Trap', hi: 'शब्द निर्माण — दोहरे अक्षर की गिनती जाल' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Available in `MULTIPLICATION`: `M, U, L, T, I(×3), P(×1), C, A, O, N`.\n`APPLICATION` needs **two `P`s**, whereas `MULTIPLICATION` has only **one `P`**.',
              hi: '`MULTIPLICATION` में केवल **एक `P`** है, जबकि `APPLICATION` बनाने के लिए **दो `P`** चाहिए।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Spot `PP` in **APPLICATION** vs single `P` in `MULTIPLICATION` → **APPLICATION** cannot be formed.',
              hi: 'सीधे `APPLICATION` में `PP` देखें जबकि मूल शब्द में केवल एक `P` है → **APPLICATION**।',
            },
          },
        ],
      },
    },
    {
      id: 'q25',
      examTag: 'Master Concept • Word Formation',
      level: 'level1_basic',
      question: {
        en: 'Select the word which **CANNOT** be formed using the letters of **UNCONTAMINATED**:',
        hi: 'दिए गए शब्द **UNCONTAMINATED** के अक्षरों से कौन-सा शब्द **नहीं बनाया जा सकता** है?',
      },
      options: { en: ['CONTAIN', 'NATION', 'MENTION', 'CONTROL'], hi: ['CONTAIN', 'NATION', 'MENTION', 'CONTROL'] },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Word Formation — Absent Letter + Count', hi: 'शब्द निर्माण — अनुपस्थित अक्षर जाँच' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '`UNCONTAMINATED` contains `U, N(×3), C, O(×1), T(×2), A(×2), M, I, E, D` — it has **no `R` or `L`** and only **one `O`**.\nThus **CONTROL** cannot be formed.',
              hi: '`UNCONTAMINATED` में `R` और `L` नहीं हैं (तथा केवल एक `O` है), अतः **CONTROL** नहीं बनाया जा सकता।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Spot `R` / `L` / `OO` in **CONTROL** (absent in base word) in 1 second → **CONTROL**.',
              hi: '**CONTROL** में `R`, `L` और दो `O` तुरंत अलग दिखते हैं → **CONTROL**।',
            },
          },
        ],
      },
    },
    {
      id: 'q26',
      examTag: 'Master Concept • Word Formation',
      level: 'level1_basic',
      question: {
        en: 'Select the word which **CAN** be formed using the letters of **APPLICATIONLE**:',
        hi: 'दिए गए शब्द **APPLICATIONLE** के अक्षरों का प्रयोग करके कौन-सा शब्द **बनाया जा सकता** है?',
      },
      options: { en: ['ORANGE', 'GRAPES', 'MANGOES', 'APPLE'], hi: ['ORANGE', 'GRAPES', 'MANGOES', 'APPLE'] },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Word Formation — CAN Be Formed Polarity', hi: 'शब्द निर्माण — बनाया जा सकने वाला शब्द' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '`ORANGE`, `GRAPES`, and `MANGOES` all require **`G`** (plus `R/M/S`), which is missing in `APPLICATIONLE`.\n`APPLE` uses `A, P(×2), L, E`, all present in `APPLICATIONLE` (`A, P×2, L×2, I, C, T, O, N, E`).',
              hi: '`ORANGE`, `GRAPES`, `MANGOES` तीनों में **`G`** है जो मूल शब्द में नहीं है। `APPLE` के सभी अक्षर (`A, P×2, L, E`) `APPLICATIONLE` में मौजूद हैं।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Missing letter `G` eliminates options (A), (B), (C) in one glance → **APPLE**.',
              hi: '`G` अक्षर देखते ही पहले तीनों विकल्प कट जाते हैं → **APPLE**।',
            },
          },
        ],
      },
    },
  ],
  tables: [
    {
      id: 't1',
      title: { en: 'All 7 Alphabetical Series Types — Complete Formulas & Benchmark (L=10th vs R=10th)', hi: 'सभी 7 वर्णमाला श्रृंखला प्रकार — संपूर्ण सूत्र व मानक तुलना (L=10 बनाम R=10)' },
      headers: {
        en: ['Type & Series', 'Left Position (L) Rule', 'Right Position (R) Rule', 'L=10th', 'R=10th'],
        hi: ['प्रकार व श्रृंखला', 'बायाँ मान (L) नियम', 'दायाँ मान (R) नियम', 'L=10वाँ', 'R=10वाँ'],
      },
      rows: [
        [
          { en: '**1. Usual** (`A B C ... Z`)', hi: '**1. सामान्य** (`A B C ... Z`)' },
          { en: '`Ans = L`', hi: '`Ans = L`' },
          { en: '`L = 27 − R`', hi: '`L = 27 − R`' },
          { en: '**J** (`10`)', hi: '**J** (`10`)' },
          { en: '**Q** (`27−10=17`)', hi: '**Q** (`27−10=17`)' },
        ],
        [
          { en: '**2. Reverse** (`Z Y X ... A`)', hi: '**2. विपरीत** (`Z Y X ... A`)' },
          { en: 'Swap `L→R`: `27 − L`', hi: 'बदलें `L→R`: `27 − L`' },
          { en: 'Swap `R→L`: `Ans = R`', hi: 'बदलें `R→L`: `Ans = R`' },
          { en: '**Q** (`27−10=17`)', hi: '**Q** (`27−10=17`)' },
          { en: '**J** (`10`)', hi: '**J** (`10`)' },
        ],
        [
          { en: '**3. Even** (`B D F ... Z`, 13)', hi: '**3. सम** (`B D F ... Z`, 13)' },
          { en: '`Ans = L × 2`', hi: '`Ans = L × 2`' },
          { en: '`L = 14 − R`, then `× 2`', hi: '`L = 14 − R`, फिर `× 2`' },
          { en: '**T** (`10×2=20`)', hi: '**T** (`10×2=20`)' },
          { en: '**H** (`(14−10)×2=8`)', hi: '**H** (`(14−10)×2=8`)' },
        ],
        [
          { en: '**4. Odd** (`A C E ... Y`, 13)', hi: '**4. विषम** (`A C E ... Y`, 13)' },
          { en: '`Ans = L × 2 − 1`', hi: '`Ans = L × 2 − 1`' },
          { en: '`L = 14 − R`, then `× 2 − 1`', hi: '`L = 14 − R`, फिर `× 2 − 1`' },
          { en: '**S** (`10×2−1=19`)', hi: '**S** (`10×2−1=19`)' },
          { en: '**G** (`4×2−1=7`)', hi: '**G** (`4×2−1=7`)' },
        ],
        [
          { en: '**5. Both Halves Rev** (`M..A Z..N`)', hi: '**5. दोनों अर्धांश** (`M..A Z..N`)' },
          { en: '`≤13`: `14−L` | `>13`: `40−L`', hi: '`≤13`: `14−L` | `>13`: `40−L`' },
          { en: '`≤13`: `13+R` | `>13`: `R−13`', hi: '`≤13`: `13+R` | `>13`: `R−13`' },
          { en: '**D** (`14−10=4`)', hi: '**D** (`14−10=4`)' },
          { en: '**W** (`13+10=23`)', hi: '**W** (`13+10=23`)' },
        ],
        [
          { en: '**6. 1st Half Rev** (`M..A N..Z`)', hi: '**6. प्रथम अर्धांश** (`M..A N..Z`)' },
          { en: '`≤13`: `14−L` | `>13`: `L`', hi: '`≤13`: `14−L` | `>13`: `L`' },
          { en: '`≤13`: `27−R` | `>13`: `R−13`', hi: '`≤13`: `27−R` | `>13`: `R−13`' },
          { en: '**D** (`14−10=4`)', hi: '**D** (`14−10=4`)' },
          { en: '**Q** (`27−10=17`)', hi: '**Q** (`27−10=17`)' },
        ],
        [
          { en: '**7. 2nd Half Rev** (`A..M Z..N`)', hi: '**7. द्वितीय अर्धांश** (`A..M Z..N`)' },
          { en: '`≤13`: `L` | `>13`: `40−L`', hi: '`≤13`: `L` | `>13`: `40−L`' },
          { en: '`≤13`: `13+R` | `>13`: `27−R`', hi: '`≤13`: `13+R` | `>13`: `27−R`' },
          { en: '**J** (`10`)', hi: '**J** (`10`)' },
          { en: '**W** (`13+10=23`)', hi: '**W** (`13+10=23`)' },
        ],
      ],
    },
    {
      id: 't2',
      title: { en: 'Direction Anchors, Wrap-Around & Midway Quick Rules', hi: 'दिशा आधार, चक्र समायोजन व मध्य अक्षर नियम तालिका' },
      headers: {
        en: ['Rule / Case', 'English Wording', 'Hindi Wording / Formula'],
        hi: ['नियम / स्थिति', 'अंग्रेजी नियम', 'हिन्दी नियम / सूत्र'],
      },
      rows: [
        [
          { en: '**Anchor Choice**', hi: '**आधार छोर**' },
          { en: '**LAST** position (`...from L/R end`)', hi: '**पहली** स्थिति (`बाएँ से...` / `दाएँ से...`)' },
          { en: '`Same = −` | `Opposite = +`', hi: '`समान = −` | `विपरीत = +`' },
        ],
        [
          { en: '**Underflow / Overflow**', hi: '**चक्र (`≤ 0` / `> 26`)**' },
          { en: '`L ≤ 0` ⇒ `26 + L` (`Z=0, Y=−1`)', hi: '`L > 26` ⇒ `L − 26`' },
          { en: 'If `R ≤ 0` or `> 26`: convert `27 − R` **first**!', hi: '`R` हो तो पहले `27 − R` करें!' },
        ],
        [
          { en: '**Midway Letter**', hi: '**मध्य अक्षर**' },
          { en: 'Convert both to **same end** (`27 − R`)', hi: '`(Pos₁ + Pos₂) ÷ 2` (समान छोर में)' },
          { en: 'If odd sum (`.5`), **two** answers: `(Sum ± 1) ÷ 2`', hi: 'विषम योग पर **दो** अक्षर: `(योग ± 1) ÷ 2`' },
        ],
        [
          { en: '**Alphanumeric R→L**', hi: '**अक्षरांकीय R→L**' },
          { en: 'Count total elements `N` (`≠ 26`)', hi: '`L = (N + 1) − R`' },
          { en: '`Preceded` = Left | `Followed` = Right', hi: '`ठीक पहले` = बायाँ | `ठीक बाद` = दायाँ' },
        ],
      ],
    },
    {
      id: 't3',
      title: { en: 'Dictionary, Jumbling, Pair Formation & Word Formation Summary', hi: 'शब्दकोश, जम्बलिंग, युग्म गठन और शब्द निर्माण सारांश' },
      headers: {
        en: ['Topic', 'Core Action Rule', 'Critical Exam Trap'],
        hi: ['अध्याय / विषय', 'मुख्य नियम', 'परीक्षा का प्रमुख जाल'],
      },
      rows: [
        [
          { en: '**Dictionary**', hi: '**शब्दकोश**' },
          { en: 'Cancel common prefix; shorter word (`cut`) beats longer (`cutter`)', hi: 'समान उपसर्ग काटें; छोटा शब्द पहले' },
          { en: 'Reverse order (`Z→A`) flips the forward sequence!', hi: 'विपरीत क्रम पूछने पर सीधा क्रम उलटना न भूलें!' },
        ],
        [
          { en: '**Jumbling**', hi: '**जम्बलिंग**' },
          { en: 'Spot `-TION`/`EN-` or decode options directly into words', hi: 'प्रत्यय खोजें या विकल्प डिकोड करें' },
          { en: 'Repeated letters have 2 valid indices — match options!', hi: 'दोहरे अक्षरों के दोनों क्रमांक विकल्प से मिलाएँ!' },
        ],
        [
          { en: '**Pair Formation**', hi: '**युग्म गठन**' },
          { en: '`Series = L→R & R→L` | `Order = L→R only` | `Smaller → Larger`', hi: '`Series = दोनों ओर` | `Order = केवल L→R`' },
          { en: '`Less = +`, `More = −` shifts **starting letter ONLY**; `15→14` is invalid!', hi: '`कम=+`/`ज्यादा=−` सिर्फ शुरुआती अक्षर पर; `15→14` अमान्य!' },
        ],
        [
          { en: '**Word Formation**', hi: '**शब्द निर्माण**' },
          { en: 'Check absent letters + repetition limit (`CAN` vs `CANNOT`)', hi: 'अनुपस्थित अक्षर व आवृत्ति सीमा जाँचें' },
          { en: '1 `P` in base word cannot supply `PP` in option!', hi: 'मूल शब्द में 1 बार आया अक्षर विकल्प में 2 बार न लें!' },
        ],
      ],
    },
  ],
  flashcards: [
    {
      front: { en: 'EJOTY values & 27-Opposite Rule?', hi: 'EJOTY के मान और 27-विपरीत नियम क्या है?' },
      back: { en: '`E=5, J=10, O=15, T=20, Y=25` | `L = 27 − R` (e.g., 10th from Right = `27 − 10 = 17` = **Q**).', hi: '`E=5, J=10, O=15, T=20, Y=25` | `L = 27 − R` (दाएँ से 10 = `27 − 10 = 17` = **Q**)।' },
    },
    {
      front: { en: 'How does Anchor Direction differ in English vs Hindi?', hi: 'English और Hindi प्रश्नों में आधार छोर (Anchor) कैसे बदलता है?' },
      back: { en: 'English uses **LAST** position (`...from L/R end`); Hindi uses **FIRST** position (`बाँये/दाँये से...`). Same = `−`, Opposite = `+`.', hi: 'English में **अंतिम** छोर व Hindi में **पहला** छोर आधार होता है। समान = `−`, विपरीत = `+`।' },
    },
    {
      front: { en: '13-letter Even (`BDF...`) & Odd (`ACE...`) R→L formula?', hi: '13-अक्षर वाली सम (`BDF...`) व विषम (`ACE...`) में दाएँ से बाएँ का सूत्र?' },
      back: { en: 'Use **`L = 14 − R`** (NOT `27 − R`!), then `L × 2` (Even) or `L × 2 − 1` (Odd).', hi: 'यहाँ **`L = 14 − R`** लगाएँ (`27 − R` नहीं!), फिर सम हेतु `× 2` या विषम हेतु `× 2 − 1`।' },
    },
    {
      front: { en: 'What happens if Midway Sum (`L₁ + L₂`) is odd?', hi: 'यदि मध्य अक्षर निकालते समय `(L₁ + L₂)` का योग विषम हो तो क्या करें?' },
      back: { en: 'First ensure both are same end (`27 − R`). An odd sum produces **TWO** middle letters: `(Sum − 1) ÷ 2` and `(Sum + 1) ÷ 2`.', hi: 'पहले समान छोर बनाएँ। विषम योग (`.5`) पर **दो** मध्य अक्षर निकलते हैं: `(योग−1)÷2` व `(योग+1)÷2`।' },
    },
    {
      front: { en: 'How to convert Right position in Alphanumeric Series?', hi: 'अक्षरांकीय श्रृंखला में दायाँ मान बाएँ में कैसे बदलें?' },
      back: { en: 'Count total elements `N` (`Letters + Digits + Symbols`), then **`L = (N + 1) − R`**.', hi: 'कुल तत्व `N` (अक्षर + अंक + प्रतीक) गिनें, फिर **`L = (N + 1) − R`** लगाएँ।' },
    },
    {
      front: { en: 'Pair Formation: Alphabetical Series vs Alphabetical Order?', hi: 'युग्म गठन में वर्णमाला (Series) बनाम वर्णमाला क्रम (Order) क्या है?' },
      back: { en: '`Series` = Both `L→R` & `R→L` | `Order` = **ONLY `L→R`**. Always count from **smaller → larger** (`15→14` invalid)!', hi: '`Series` = दोनों तरफ (`L→R` व `R→L`) | `Order` = **केवल `L→R`**। हमेशा छोटे से बड़े की ओर गिनें!' },
    },
    {
      front: { en: 'How do `"one less"` & `"two more"` work in Pair Formation?', hi: 'युग्म गठन में `"एक कम"` और `"दो ज्यादा"` नियम कैसे लगते हैं?' },
      back: { en: '**`Less = +`** (`N + 1`) and **`More = −`** (`N − 2`) applied **ONLY to the starting letter**, never to target letters!', hi: '**`कम = +`** (`N+1`) व **`ज्यादा = −`** (`N−2`) केवल **शुरुआती अक्षर** पर लगता है, पूरे शब्द पर नहीं!' },
    },
  ],
};
