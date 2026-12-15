/**
 * RailwayPrep PRO — Reasoning Mastery • Chapter 4
 * Number Series (Multiply/Divide, Step Form, Powers, Alternate/Fibonacci, Primes, Illogical, Wrong Term & Comparison)
 * Complete bilingual Smart Board notes + 2–3 curated worked PYQs per type.
 */

export const CH4_NUMBER_SERIES_DATA = {
  id: 'reasoning-ch4-number-series',
  chapterNumber: 4,
  trackId: 'track_alphabet_coding',
  labKey: 'alphabet_coding',
  pyqHits: 550,
  hero: {
    imageUrl: '/reasoning-notes/track-alphabet-coding.webp',
    caption: {
      en: 'Master the 5-Priority Number Series Ladder: Multiply/Divide, Step Form (Δ₁/Δ₂), Mixed/Alternate, Powers/Primes, Illogical & Wrong Term.',
      hi: 'संख्या श्रृंखला की 5-स्तरीय प्राथमिकता: गुणा/भाग, अंतर व द्वि-अंतर, मिश्रित/एकांतर, वर्ग-घन-अभाज्य, अतार्किक और गलत पद पहचान।',
    },
  },
  title: {
    en: 'Number Series (Step Difference, Cube/Square, Alternate & Wrong Term)',
    hi: 'संख्या श्रृंखला (अंतर, वर्ग-घन, एकांतर, अभाज्य, अतार्किक व गलत पद)',
  },
  subtitle: {
    en: '6 Smart Board Modules • 5-Level Priority Engine • Wrong-Term Junction Rule • 20 Curated Dual-Method Questions',
    hi: '6 स्मार्ट बोर्ड मॉड्यूल • 5-स्तरीय प्राथमिकता नियम • गलत पद जंक्शन ट्रिक • 20 चयनित प्रश्न (बेसिक + शॉर्टकट ट्रिक)',
  },
  weightageBars: [
    {
      label: { en: 'Multiplication / Division (`× ±` / `÷ ±`) & `×0.5` Dip-Then-Rise', hi: 'गुणा / भाग (`× ±` / `÷ ±`) व `×0.5` गिरावट-उछाल पैटर्न' },
      pct: 28,
      targetSectionId: 'mod-2-multiply-divide',
      targetPyqTypeId: 'type-1-multiply-divide',
    },
    {
      label: { en: 'Step Form (1st & 2nd Difference Pyramid) & Signed Alternating Steps', hi: 'स्टेप फॉर्म (प्रथम व द्वितीय अंतर) व चिह्न-परिवर्तन अंतर' },
      pct: 25,
      targetSectionId: 'mod-3-step-form',
      targetPyqTypeId: 'type-2-step-form',
    },
    {
      label: { en: 'Direct Squares, Cubes (`n² ± k`, `n³ ± n`), Primes & Mixed/Alternate', hi: 'वर्ग, घन (`n² ± k`, `n³ ± n`), अभाज्य, मिश्रित व एकांतर श्रृंखला' },
      pct: 27,
      targetSectionId: 'mod-4-powers-primes',
      targetPyqTypeId: 'type-3-square-cube',
    },
    {
      label: { en: 'Illogical Patterns (Digit Reversal, Split Square) & Wrong Number Series', hi: 'अतार्किक पैटर्न (अंक पलटना, कैलेंडर) व गलत पद / तुलनात्मक श्रृंखला' },
      pct: 20,
      targetSectionId: 'mod-6-wrong-comparison',
      targetPyqTypeId: 'type-7-wrong-comparison',
    },
  ],
  quickRevision60Sec: [
    {
      title: { en: '5-Priority Number Series Ladder & Exam Rule', hi: '5-स्तरीय प्राथमिकता क्रम व परीक्षा भेद नियम' },
      targetSectionId: 'mod-1-priority-clues',
      points: {
        en: '• **Master Order**: `1. × ± or ÷ ±` → `2. Step Form (Δ₁ / Δ₂)` → `3. Mixed / Alternate / Triplets / Fibonacci` → `4. Powers & Primes` → `5. Illogical`.\n• **Banking vs SSC/RRB**: Banking series almost always crack with **Logic 1 or 2**; SSC/Railway exams test **all 5 logics**!',
        hi: '• **मास्टर क्रम**: `1. गुणा/भाग ±` → `2. अंतर विधि (Δ₁/Δ₂)` → `3. मिश्रित/एकांतर/त्रिक/फिबोनाची` → `4. वर्ग/घन/अभाज्य` → `5. अतार्किक`।\n• **परीक्षा अंतर**: बैंकिंग परीक्षा में मुख्यतः लॉजिक 1–2 आते हैं; SSC/रेलवे में **सभी 5 लॉजिक** पूछे जाते हैं!',
      },
    },
    {
      title: { en: 'Growth-Rate & Dip Recognition Clues', hi: 'तेजी/धीमी बढ़त व गिरावट पहचान संकेत' },
      targetSectionId: 'mod-2-multiply-divide',
      points: {
        en: '• **Rapid Jump**: Check `×n ± c`, `×n ± n`, or `×n ± n²` (`5, 11, 24, 51, 106` ⇒ `×2 + 1..5`).\n• **Dip then Rise (`1, 1, 2, 4.5, 11`)**: Classic sign of **`×0.5, ×1, ×1.5, ×2...`** or **`÷2 + 2^k`**!\n• **Steady Rise**: Compute **1st Difference (`Δ₁`)**, then **2nd Difference (`Δ₂`)** if still unclear.',
        hi: '• **तेज़ उछाल**: `×n ± c`, `×n ± n` या `×n ± n²` जाँचें (`5, 11, 24, 51, 106` ⇒ `×2 + 1..5`)।\n• **थोड़ा गिरकर बढ़ना (`1, 1, 2, 4.5, 11`)**: पक्का **`×0.5, ×1, ×1.5...`** या **`÷2 + 2^k`** पैटर्न है!\n• **धीमी वृद्धि**: पहले **प्रथम अंतर (`Δ₁`)** और फिर **द्वितीय अंतर (`Δ₂`)** निकालें।',
      },
    },
    {
      title: { en: 'Squares, Cubes, Primes & Alternating', hi: 'वर्ग, घन, अभाज्य व एकांतर श्रृंखला' },
      targetSectionId: 'mod-4-powers-primes',
      points: {
        en: '• **Near-Power Numbers**: Check `n² ± k` (`2, 3, 10, 15, 26`) and `n³ ± n` (`4, 11, 30, 67, 128 = n³ + 3`).\n• **Primes (`2, 3, 5, 7, 11, 13, 17`)**: If gaps look odd, check `p` directly or `p ± 1` (`3, 4, 6, 8, 12 = p + 1`)!\n• **Zig-Zag / Up-Down**: Split into **odd vs even positions** (`2,5,11,23` vs `3,5,9,17`), **triplets**, or **Fibonacci** (`T₁+T₂=T₃`).',
        hi: '• **घात के पास के अंक**: `n² ± k` (`2, 3, 10, 15, 26`) व `n³ ± k` (`n³ + 3`) तुरंत पहचानें।\n• **अभाज्य (`2, 3, 5, 7, 11, 13, 17`)**: अंतर समझ न आए तो सीधे `p` या `p ± 1` (`3, 4, 6, 8, 12`) जाँचें!\n• **ऊपर-नीचे गति**: **एकांतर श्रृंखला** (विषम बनाम सम स्थान), **त्रिक समूह** या **फिबोनाची** (`T₁+T₂=T₃`) देखें।',
      },
    },
    {
      title: { en: 'Illogical Clues & Wrong-Number Junction Trap', hi: 'अतार्किक श्रृंखला व गलत पद का जंक्शन जाल' },
      targetSectionId: 'mod-6-wrong-comparison',
      points: {
        en: '• **Illogical Signs**: Sharp drops (`61, 52, 63, 94, 46` = reversed squares `16..81`), middle-digit squared (`2[5]5, 3[6]6`), or calendar months (`31, 28, 31, 30...`).\n• **Wrong Number Trap**: ONE wrong term corrupts **BOTH adjacent gaps** (before it AND after it)! Verify both sides of the junction.',
        hi: '• **अतार्किक संकेत**: उल्टे वर्ग (`61, 52, 63, 94, 46`), मध्य अंक का वर्ग (`2[5]5, 3[6]6`), या माह के दिन (`31, 28, 31, 30...`)।\n• **गलत पद जाल**: एक गलत संख्या अपने **पहले और बाद दोनों अंतरों** को बिगाड़ती है — हमेशा जंक्शन के दोनों तरफ से पुष्टि करें!',
      },
    },
  ],
  flowchart: {
    title: {
      en: 'Number Series Master Logic Flowchart',
      hi: 'संख्या श्रृंखला मास्टर निर्णय फ़्लोचार्ट',
    },
    subtitle: {
      en: 'Diagnose growth rate or special structure → test in priority order → tap any branch',
      hi: 'संख्याओं की गति या विशेष स्वरूप पहचानें → प्राथमिकता क्रम से जाँचें → मॉड्यूल खोलें',
    },
    rootLabel: {
      en: 'STEP 1: Observe Growth Rate & Term Behavior',
      hi: 'चरण 1: संख्याओं के बढ़ने/घटने की गति देखें',
    },
    nodes: [
      {
        id: 'f1',
        step: 'PRIORITY 1',
        trigger: { en: 'Rapid Jump OR Dip-Then-Rise (`b ≤ a < c` / `.5`)', hi: 'तेज़ उछाल या थोड़ा घटकर बढ़ना (`b ≤ a < c` / `.5`)' },
        action: { en: 'Test **`×n ± c`**, **`×0.5, ×1, ×1.5...`**, or **`÷2 + 2^k`**.', hi: '**`×n ± c`**, **`×0.5, ×1, ×1.5...`**, या **`÷2 + 2^k`** लगाएँ।' },
        formulaChip: { en: '×2+1..5 | ×n+n | ÷2 + 2^k', hi: '×2+1..5 | ×n+n | ÷2 + 2^k' },
        targetSectionId: 'mod-2-multiply-divide',
        targetPyqTypeId: 'type-1-multiply-divide',
        tone: 'saffron',
      },
      {
        id: 'f2',
        step: 'PRIORITY 2',
        trigger: { en: 'Gradual Rise (`Δ₁`) OR Alternating `+ / −` Steps', hi: 'धीमी क्रमिक बढ़त या बारी-बारी `+ / −` अंतर' },
        action: { en: 'Build **1st Difference (`Δ₁`)** and **2nd Difference (`Δ₂`)** pyramid.', hi: '**प्रथम अंतर (`Δ₁`)** व **द्वितीय अंतर (`Δ₂`)** पिरामिड बनाएँ।' },
        formulaChip: { en: 'Δ₁ → Δ₂ (or |Δ₁| + sign flip)', hi: 'Δ₁ → Δ₂ (या चिह्न-परिवर्तन)' },
        targetSectionId: 'mod-3-step-form',
        targetPyqTypeId: 'type-2-step-form',
        tone: 'emerald',
      },
      {
        id: 'f3',
        step: 'PRIORITY 3',
        trigger: { en: 'Near `n²` / `n³` OR Unclear Differences (`2, 3, 5, 7...`)', hi: '`n²` / `n³` के पास की संख्याएँ या विषम अंतर (`2, 3, 5, 7...`)' },
        action: { en: 'Check **`n² ± k`**, **`n³ ± k`**, **Primes `p`**, or **`p ± 1`**!', hi: '**`n² ± k`**, **`n³ ± k`**, **अभाज्य `p`** या **`p ± 1`** जाँचें!' },
        formulaChip: { en: 'n²×2 | n²±1 | p = 2,3,5,7,11,13', hi: 'n²×2 | n²±1 | अभाज्य: 2,3,5,7,11,13' },
        targetSectionId: 'mod-4-powers-primes',
        targetPyqTypeId: 'type-3-square-cube',
        tone: 'sky',
      },
      {
        id: 'f4',
        step: 'PRIORITY 4',
        trigger: { en: 'Up-Down Zigzag, 9 Terms, or Fast Additive Growth', hi: 'जिगज़ैग उतार-चढ़ाव, 9 पद या पिछली 2 संख्याओं का जोड़' },
        action: { en: 'Split **Odd/Even indices**, **3-term Triplets**, or **Fibonacci (`Tₙ₋₂ + Tₙ₋₁`)**.', hi: '**एकांतर (विषम/सम पद)**, **3-पद त्रिक**, या **फिबोनाची** जाँचें।' },
        formulaChip: { en: 'Odd/Even Split | Tₙ = Tₙ₋₁ + Tₙ₋₂', hi: 'विषम/सम विभाजन | Tₙ = Tₙ₋₁ + Tₙ₋₂' },
        targetSectionId: 'mod-5-mixed-illogical',
        targetPyqTypeId: 'type-4-mixed-alternate-fibo',
        tone: 'violet',
      },
      {
        id: 'f5',
        step: 'PRIORITY 5',
        trigger: { en: 'Bizarre Jumps (`61,52,63,94,46` / `255,366` / `31,28`)', hi: 'विचित्र क्रम (`61,52,63,94,46` / `255,366` / `31,28`)' },
        action: { en: 'Test **Digit Reversal of Squares**, **Middle-Digit Split**, or **Calendar Days**.', hi: '**उल्टे वर्ग**, **मध्य अंक का वर्ग किनारे**, या **माह के दिन** जाँचें।' },
        formulaChip: { en: '16→61 | 479 (7²=49) | Jan..Aug Days', hi: '16→61 | 479 (7²=49) | माह के दिन' },
        targetSectionId: 'mod-5-mixed-illogical',
        targetPyqTypeId: 'type-6-illogical-series',
        tone: 'saffron',
      },
      {
        id: 'f6',
        step: 'WRONG / CMP',
        trigger: { en: 'Find Wrong Number OR Compare `(a), (b), (c)`', hi: 'गलत पद छाँटना या `(a), (b), (c)` तुलना करना' },
        action: { en: 'Pinpoint the **junction breaking TWO consecutive gaps**; solve `(a),(b),(c)` independently.', hi: '**लगातार दो अंतरों को तोड़ने वाला जंक्शन** पकड़ें; तुलना में मान हल करें।' },
        formulaChip: { en: 'Wrong Term Breaks BOTH Left & Right Gaps', hi: 'गलत पद अपने बाएँ व दाएँ दोनों अंतर बिगाड़ता है' },
        targetSectionId: 'mod-6-wrong-comparison',
        targetPyqTypeId: 'type-7-wrong-comparison',
        tone: 'emerald',
      },
    ],
  },
  decisionMatrix: {
    title: {
      en: 'Exam-Hall Pattern Recognition Matrix',
      hi: 'परीक्षा-हॉल त्वरित पैटर्न पहचान तालिका',
    },
    rows: [
      {
        trigger: { en: '2nd term `≤` 1st term (`1, 1, 2, 4.5` or `20, 12, 10, 13`)', hi: 'दूसरा पद पहले से छोटा/बराबर होकर फिर बढ़े (`1, 1, 2, 4.5` या `20, 12, 10, 13`)' },
        firstCheck: { en: 'Immediately test **`×0.5 + c`** (step `+0.5`) or **`÷2 + 2^k`**!', hi: 'तुरंत **`×0.5 + c`** (`×1, ×1.5, ×2...`) या **`÷2 + 2^k`** जाँचें!' },
        avoid: { en: 'Don’t waste time taking `Δ₁, Δ₂` on fractional decimals like `4.5` or `43.25`!', hi: 'दशमलव (`.5`, `.25`) देखते ही अंतर निकालने के बजाय `×0.5`/`÷2` लगाएँ!' },
      },
      {
        trigger: { en: 'Gaps are `2, 3, 5, 7...` or `Term ± 1` equals `2, 3, 5, 7, 11...`', hi: 'अंतर/पद `2, 3, 5, 7...` हों या `पद ± 1` अभाज्य बने (`3, 4, 6, 8, 12`)' },
        firstCheck: { en: 'Check **Prime Series (`2, 3, 5, 7, 11, 13, 17`)** — remember `2` is prime and `9` is NOT!', hi: '**अभाज्य श्रृंखला (`2,3,5,7,11,13`)** या `p ± 1` जाँचें (`2` अभाज्य है, `9` नहीं)!' },
        avoid: { en: 'NEVER blindly put `9` after `2, 3, 5, 7` without checking whether `2` started a prime list!', hi: '`2, 3, 5, 7` के बाद बिना सोचे `9` न भरें — `2` विषम नहीं बल्कि अभाज्य संख्या है!' },
      },
      {
        trigger: { en: 'Wrong Number Series where one ratio/gap looks off at the end', hi: 'गलत पद श्रृंखला जहाँ कोई अंतर नियम टूटता दिखे' },
        firstCheck: { en: 'Verify **both** the gap entering and the gap leaving the suspect term (`152×5+10=770`, `770×6+12=4632`).', hi: 'संदिग्ध संख्या के **आगे और पीछे दोनों अंतर** जाँचकर सही मान से श्रृंखला आगे जोड़ें।' },
        avoid: { en: 'Never blame the neighbor next to the wrong number — ONLY the junction term ruins TWO gaps!', hi: 'पहली टूटी कड़ी का अगला नहीं, बल्कि दोनों टूटे अंतरों के **बीच का पद** गलत होता है!' },
      },
    ],
  },
  trapAlerts: [
    {
      title: { en: 'Wrong Number Series Junction Trap', hi: 'गलत संख्या श्रृंखला का दो-अंतर (Junction) जाल' },
      detail: { en: 'A single wrong number corrupts **TWO consecutive gaps** (the gap into it AND the gap out of it). E.g., in `33, 321, 465, 537, 573, 590, 600`, diffs `288, 144, 72, 36` require `+18` (`591`) and `+9` (`600`), so **`590`** (at the junction of broken diffs `17` & `10`) is wrong!', hi: 'एक गलत संख्या अपने **पहले व बाद के दोनों अंतरों** को गलत करती है। जैसे `573, 590, 600` में अंतर `17, 10` होने के बजाय `18, 9` (`573+18 = 591, 591+9 = 600`) होना चाहिए, अतः बीच का **`590`** गलत है!' },
    },
    {
      title: { en: 'Prime Trap: `2, 3, 5, 7` → `11` (NOT `9`!) & `p ± 1`', hi: 'अभाज्य संख्या जाल: `2, 3, 5, 7` के बाद `11` (`9` नहीं!) व `p ± 1`' },
      detail: { en: '`2` is the ONLY even prime, and `9` (`3×3`) is composite! Also watch shifted primes like `3, 4, 6, 8, 12` (`primes + 1`: `2+1, 3+1, 5+1, 7+1, 11+1 → 13+1 = 14`).', hi: '`2` एकमात्र सम अभाज्य है और `9` भाज्य है! इसके अलावा `p ± 1` (`3, 4, 6, 8, 12` → प्रत्येक अभाज्य `+ 1`) पर भी नजर रखें।' },
    },
    {
      title: { en: 'Dip-Then-Rise (`b ≤ a < c`) Fractional Multiplier Trap', hi: 'गिरावट-उछाल (`b ≤ a < c`) में दशमलव गुणा/भाग जाल' },
      detail: { en: 'When a series drops slightly or stays flat at step 2 (`20, 12, 10, 13` or `1, 1, 2, 4.5`), subtracting is a dead end — test **`×0.5`** or **`÷2`** right away!', hi: 'जब दूसरा पद पहले से कम या बराबर होकर बाद में तेजी से बढ़े (`20, 12, 10, 13` या `1, 1, 2, 4.5`), तो अंतर के बजाय तुरंत **`×0.5`** या **`÷2`** जाँचें!' },
    },
  ],
  sections: [
    {
      id: 'mod-1-priority-clues',
      number: '4.1',
      shortLabel: '4.1 Priority & Clues',
      title: {
        en: 'Module 1: 5-Priority Master Flowchart & Banking vs SSC/RRB Rules',
        hi: 'मॉड्यूल 1: 5-स्तरीय मास्टर प्राथमिकता व परीक्षा-भेद नियम',
      },
      summaryTag: {
        en: 'The 5 number-based reasoning chapters, strict logic priority order, and pattern recognition signals',
        hi: 'संख्या आधारित 5 अध्याय, श्रृंखला हल करने का सटीक क्रम और तेजी/गिरावट पहचान संकेत',
      },
      boardCards: [
        {
          id: 'c1-1',
          title: { en: '5-Priority Number Series Solving Order', hi: 'संख्या श्रृंखला हल करने का 5-स्तरीय प्राथमिकता क्रम' },
          formula: '1. × ± / ÷ ±  →  2. Step Form (Δ₁/Δ₂)  →  3. Mixed / Alt  →  4. Powers & Primes  →  5. Illogical',
          points: [
            { en: '**1. `× ±` or `÷ ±`**: Top priority for fast growth or sharp drops (`Banking Priority #1`).', hi: '**1. `× ±` या `÷ ±`**: तेज वृद्धि या गिरावट में पहली जाँच (`बैंकिंग प्राथमिकता #1`)।' },
            { en: '**2. Step Form (`Δ₁ / Δ₂`)**: Gradual growth — compute 1st & 2nd differences (`Banking Priority #2`).', hi: '**2. स्टेप फॉर्म (`Δ₁ / Δ₂`)**: धीमी वृद्धि में प्रथम व द्वितीय अंतर (`बैंकिंग प्राथमिकता #2`)।' },
            { en: '**3. Mixed Series**: Zig-zag alternate, grouped triplets, or Fibonacci (`SSC / RRB`).', hi: '**3. मिश्रित श्रृंखला**: एकांतर (विषम-सम स्थान), त्रिक समूह, या फिबोनाची (`SSC / RRB`)।' },
            { en: '**4. Direct Powers & Primes** (`n²`, `n³`, `p`, `p ± 1`) and **5. Illogical** (digit reversal, split square, calendar).', hi: '**4. वर्ग/घन/अभाज्य** (`n²`, `n³`, `p`, `p±1`) तथा **5. अतार्किक** (अंक पलटना, कैलेंडर आदि)।' },
          ],
          trap: { en: '**Banking vs SSC/Railway Rule**: Banking exams almost always solve via **#1 or #2**; SSC & Railway exams freely test **all 5 levels**!', hi: '**परीक्षा भेद नियम**: बैंकिंग परीक्षा लगभग हमेशा **#1 या #2** से हल हो जाती है; SSC और रेलवे में **सभी 5 प्रकार** आते हैं!' },
        },
      ],
    },
    {
      id: 'mod-2-multiply-divide',
      number: '4.2',
      shortLabel: '4.2 Mul / Div',
      pyqTypeId: 'type-1-multiply-divide',
      title: {
        en: 'Module 2: Multiplication & Division Patterns (`× ±` / `÷ ±`)',
        hi: 'मॉड्यूल 2: गुणा व भाग आधारित श्रृंखला (`× ±` / `÷ ±`, Type 2.1)',
      },
      summaryTag: {
        en: 'Constant multipliers (×2 + 1..5), half-step progression (×0.5, ×1, ×1.5), and division + 2^k shifts',
        hi: 'नियत गुणक (×2 + 1..5), अर्ध-चरण गुणक (×0.5, ×1, ×1.5) और भाग के साथ 2 की घात का जोड़',
      },
      boardCards: [
        {
          id: 'c2-1',
          title: { en: 'Core `× ±` and `÷ ±` Signatures', hi: 'प्रमुख गुणा व भाग पैटर्न संकेत' },
          formula: 'Term × k ± c   |   Term × n + n   |   Term ÷ 2 + 2^k',
          points: [
            { en: '**Doubling + Progressive Offset**: Check ratio near `×2`, `×3` from the larger right-side numbers (`51 → 106` ≈ `×2 + 4`).', hi: '**बड़े पदों से गुणक पकड़ें**: दाईं ओर की बड़ी संख्याओं (`51 → 106 ≈ ×2 + 4`) से गुणक तुरंत पता चलता है।' },
            { en: '**`×0.5` Progression**: Flat start or initial dip (`1, 1, 2, 4.5, 11`) signals **`×0.5 + 0.5, ×1 + 1, ×1.5 + 1.5...`**.', hi: '**`×0.5` वृद्धि**: शुरुआत बराबर या कम हो और बीच में `.5` दिखे (`1, 1, 2, 4.5, 11`) तो **`×0.5, ×1, ×1.5...`** लगाएँ।' },
            { en: '**Division + Powers**: Halving drops (`20, 12, 10, 13, ?, 43.25`) ending in `.25` point to **`÷2 + 2, +4, +8, +16, +32`**.', hi: '**भाग + घातें**: तेजी से घटते हुए अंत में `.25` आए (`20, 12, 10, 13, ?, 43.25`) तो **`÷2 + 2^k`** जाँचें।' },
          ],
        },
      ],
    },
    {
      id: 'mod-3-step-form',
      number: '4.3',
      shortLabel: '4.3 Step Form',
      pyqTypeId: 'type-2-step-form',
      title: {
        en: 'Module 3: Step Form — Difference, Double Difference & Signed Steps',
        hi: 'मॉड्यूल 3: स्टेप फॉर्म — अंतर, द्वि-अंतर व चिह्न-परिवर्तन अंतर (Type 2.2)',
      },
      summaryTag: {
        en: 'Extract 1st difference (Δ₁) and 2nd difference (Δ₂); decode alternating +/− step magnitudes cleanly',
        hi: 'प्रथम अंतर (Δ₁) व द्वितीय अंतर (Δ₂) पिरामिड बनाना तथा बारी-बारी +/− अंतरों के परिमाण को पकड़ना',
      },
      boardCards: [
        {
          id: 'c3-1',
          title: { en: 'Difference Pyramid (`Δ₁ → Δ₂`) & Alternating Sign Shortcut', hi: 'अंतर पिरामिड (`Δ₁ → Δ₂`) व एकांतर चिह्न ट्रिक' },
          formula: 'Δ₁[i] = T[i+1] - T[i]   |   Δ₂[i] = Δ₁[i+1] - Δ₁[i]',
          points: [
            { en: '**Double Difference (`Δ₂`)**: Any cubic sequence (`n³ + c`) simplifies to a constant **3rd difference** (`12, 18, 24, 30` in `Δ₂`).', hi: '**द्वि-अंतर (`Δ₂`)**: धीरे बढ़ती श्रृंखला में `Δ₁` के बाद `Δ₂` निकालने पर अक्सर एक सरल पहाड़ा (`14, 28, 42, 56` या `12, 18, 24`) मिलता है।' },
            { en: '**Signed Alternating Steps**: For `+3, −7, +13, −21`, **ignore signs temporarily** (`3, 7, 13, 21` → `+4,+6,+8,+10` = `31`), then restore alternating sign (`+31`)!', hi: '**चिह्न-परिवर्तन अंतर**: `+3, −7, +13, −21` में पहले चिह्न हटाकर `3, 7, 13, 21` का `Δ₂` (`+4, +6, +8, +10`) निकालें, फिर अगला चिह्न `+` लगाएँ!' },
          ],
        },
      ],
    },
    {
      id: 'mod-4-powers-primes',
      number: '4.4',
      shortLabel: '4.4 Powers & Primes',
      pyqTypeId: 'type-3-square-cube',
      title: {
        en: 'Module 4: Squares, Cubes, Power Combinations & Prime Series',
        hi: 'मॉड्यूल 4: वर्ग, घन, घात संक्रियाएँ एवं अभाज्य श्रृंखला (Types 2.3 & 2.5)',
      },
      summaryTag: {
        en: 'Spot n²×2, n²±1, descending n²±2, n³±c, and direct or shifted prime sequences (p, p±1)',
        hi: 'n²×2, n²±1, घटते वर्ग n²±2, घन n³±c तथा सीधी व खिसकी हुई अभाज्य श्रृंखला (p, p±1) की पहचान',
      },
      boardCards: [
        {
          id: 'c4-1',
          title: { en: 'Square/Cube Signatures (`n² ± k`, `n³ ± k`) & Prime Traps', hi: 'वर्ग/घन पैटर्न (`n² ± k`, `n³ ± k`) व अभाज्य संख्या नियम' },
          formula: 'n² × 2  |  n² ± 1  |  n³ ± c  |  Primes: 2, 3, 5, 7, 11, 13, 17, 19, 23...',
          points: [
            { en: '**Near-Square Clues**: Numbers close to `100, 121, 144, 169` (`167, 146, 119, 102`) instantly signal `13²−2, 12²+2, 11²−2, 10²+2`.', hi: '**वर्ग के निकट अंक**: `167, 146, 119, 102` देखते ही `13²−2, 12²+2, 11²−2, 10²+2` तुरंत पहचान में आते हैं।' },
            { en: '**Dual-Path Validation**: Series like `2, 8, 18, 32, 50` (`n² × 2`) and `4, 11, 30, 67, 128` (`n³ + 3`) also solve cleanly via Step Form!', hi: '**दोहरी पुष्टि**: `2, 8, 18, 32, 50` (`n²×2`) व `4, 11, 30, 67, 128` (`n³+3`) अंतर विधि और घात दोनों से हल होते हैं!' },
            { en: '**Prime Check (`p`, `p ± 1`)**: When differences (`1, 2, 2, 4`) look irregular, test `Term ± 1` for primes (`3, 4, 6, 8, 12` = `primes + 1`)!', hi: '**अभाज्य जाँच**: जब अंतर अजीब लगें (`3, 4, 6, 8, 12`), तो `पद ± 1` (`2, 3, 5, 7, 11 + 1`) जाँचें!' },
          ],
        },
      ],
    },
    {
      id: 'mod-5-mixed-illogical',
      number: '4.5',
      shortLabel: '4.5 Mixed & Illogical',
      pyqTypeId: 'type-4-mixed-alternate-fibo',
      title: {
        en: 'Module 5: Mixed, Alternate, Triplets, Fibonacci & Illogical Series',
        hi: 'मॉड्यूल 5: मिश्रित, एकांतर, त्रिक, फिबोनाची व अतार्किक श्रृंखला (Types 2.4 & 2.6)',
      },
      summaryTag: {
        en: 'Interleaved odd/even sequences, 3-term triplets, Fibonacci running sum & digit-manipulation illogical tricks',
        hi: 'एकांतर श्रृंखला, 3-पद त्रिक, फिबोनाची योग और अंक उलटने/मध्य वर्ग/कैलेंडर जैसे अतार्किक पैटर्न',
      },
      boardCards: [
        {
          id: 'c5-1',
          title: { en: 'Mixed Series: Alternate, Triplets & Fibonacci', hi: 'मिश्रित श्रृंखला: एकांतर, त्रिक व फिबोनाची' },
          formula: 'Fibonacci: T[n] = T[n-1] + T[n-2]  |  Alternate: Odd Pos (1,3,5...) vs Even Pos (2,4,6...)',
          points: [
            { en: '**Fibonacci**: `4, 7, 11, 18, 29, 47, ?` — its 1st differences (`3, 4, 7, 11, 18`) repeat the series itself!', hi: '**फिबोनाची**: पिछली दो संख्याओं का जोड़ अगली संख्या बनाता है — इसके पहले अंतर स्वयं श्रृंखला दोहराते हैं!' },
            { en: '**Alternate Series**: Repeated adjacent values (`5, 5`) or up-down zig-zags indicate **2 interleaved rules** (`Odd` vs `Even` index).', hi: '**एकांतर श्रृंखला**: पास-पास समान अंक (`5, 5`) या उतार-चढ़ाव दो अलग-अलग वैकल्पिक श्रृंखलाओं का संकेत है।' },
            { en: '**Triplets**: 9 terms with repeated middle numbers (`1, 2, 3 | 4, 4, 4 | 7, 6, ?`) follow parallel rules per slot (`+3, +2, +1`).', hi: '**त्रिक समूह**: 9 पदों में `(1,2,3) | (4,4,4) | (7,6,?)` में पहले, दूसरे व तीसरे स्थान अलग-अलग बढ़ते हैं (`+3, +2, +1`)।' },
          ],
        },
        {
          id: 'c5-2',
          title: { en: 'Illogical Series Archetypes (Digit & Real-World Patterns)', hi: 'अतार्किक श्रृंखला के प्रमुख प्रकार' },
          formula: 'Reversed Squares (16->61)  |  Middle Digit Squared Outside (2[5]5)  |  Calendar Month Days',
          points: [
            { en: '**Digit Reversal of Squares**: `61, 52, 63, 94, 46, ?` → reverse digits to read `16(4²), 25(5²), 36(6²), 49(7²), 64(8²), 81(9²) → 18`.', hi: '**उल्टे वर्ग**: `61, 52, 63, 94, 46` को उल्टा पढ़ने पर `16, 25, 36, 49, 64` (वर्ग) मिलते हैं → `81` का उल्टा `18`।' },
            { en: '**Split Middle-Digit Square**: `255, 366, 479, 684, ?` → middle digit (`5,6,7,8,9`) squared forms the outer 1st & 3rd digits (`9²=81 → 8[9]1 = 891`).', hi: '**मध्य अंक का वर्ग किनारे**: `255, 366, 479, 684` में बीच के अंक (`5..9`) का वर्ग पहले व तीसरे अंक में टूटता है (`9²=81 → 891`)।' },
            { en: '**Calendar / Real-World**: `31, 28, 31, 30, 31, 30, ?, ?` = days of calendar months Jan..Aug (**July = 31, August = 31**).', hi: '**कैलेंडर माह**: `31, 28, 31, 30, 31, 30...` = जनवरी से महीनों के दिन (जुलाई = `31`, अगस्त = `31`)।' },
          ],
        },
      ],
    },
    {
      id: 'mod-6-wrong-comparison',
      number: '4.6',
      shortLabel: '4.6 Wrong & Cmp',
      pyqTypeId: 'type-7-wrong-comparison',
      title: {
        en: 'Module 6: Wrong Number Series & Quantity Comparison (`a, b, c`)',
        hi: 'मॉड्यूल 6: गलत पद श्रृंखला व मात्रात्मक तुलना (`a, b, c`, Type 2.7)',
      },
      summaryTag: {
        en: 'Pinpoint the exact wrong term using the two-gap junction check and compare multi-series unknowns',
        hi: 'दो-अंतर जंक्शन नियम से गलत पद की अचूक पहचान और तीन श्रृंखलाओं की तुलनात्मक गणना',
      },
      boardCards: [
        {
          id: 'c6-1',
          title: { en: 'Wrong-Number Junction Check & Quantity Comparison Strategy', hi: 'गलत संख्या जंक्शन जाँच व तुलनात्मक रणनीति' },
          formula: 'Broken Gap 1  <-->  [WRONG TERM]  <-->  Broken Gap 2',
          points: [
            { en: '**Junction Rule**: Write ALL differences or multipliers across the entire sequence. A single wrong number sits directly **between TWO broken intervals**.', hi: '**जंक्शन नियम**: पूरी श्रृंखला के अंतर लिखें। गलत संख्या हमेशा **दो टूटे हुए अंतरों के ठीक बीच** बैठी होती है।' },
            { en: '**Re-Verify Forward**: Replace the suspect term with the predicted correct value and verify that the **next gap** also locks back onto the real series (`770×6 + 12 = 4632`).', hi: '**आगे सत्यापन**: संदिग्ध पद की जगह सही मान रखकर अगला पद जाँचें (`770×6 + 12 = 4632`, `591 + 9 = 600`)।' },
            { en: '**Quantity Comparison**: Solve `(a)`, `(b)`, `(c)` cleanly one by one — never round or guess inequalities.', hi: '**तुलनात्मक प्रश्न**: `(a), (b), (c)` तीनों मान क्रमशः निकालकर `<, >, =` संबंध पक्का करें।' },
          ],
        },
      ],
    },
  ],
  typeWiseGroups: [
    {
      typeId: 'type-1-multiply-divide',
      typeNumber: 1,
      title: { en: 'Multiplication & Division Series (`× ±` / `÷ ±`)', hi: 'गुणा एवं भाग श्रृंखला (`× ±` / `÷ ±`)' },
      conceptHint: { en: 'Spot `×2 + c`, `×0.5 + 0.5` dip-rise, and `÷2 + 2^k` from `.5 / .25` tails.', hi: '`×2 + c`, `×0.5 + 0.5` और `.5/.25` वाले पदों में `÷2 + 2^k` जाँचें।' },
      questionIds: ['q1', 'q2', 'q3'],
    },
    {
      typeId: 'type-2-step-form',
      typeNumber: 2,
      title: { en: 'Step Form: 1st & 2nd Difference & Signed Steps', hi: 'स्टेप फॉर्म: प्रथम/द्वितीय अंतर व चिह्न-परिवर्तन अंतर' },
      conceptHint: { en: 'Compute `Δ₁` then `Δ₂`; ignore `+/−` signs temporarily while tracking step magnitudes.', hi: '`Δ₁` और `Δ₂` निकालें; वैकल्पिक चिह्नों में पहले परिमाण का पैटर्न देखें।' },
      questionIds: ['q4', 'q5', 'q6'],
    },
    {
      typeId: 'type-3-square-cube',
      typeNumber: 3,
      title: { en: 'Direct Square, Cube & Power Series (`n² ± k`, `n³ ± k`)', hi: 'वर्ग, घन एवं घात श्रृंखला (`n² ± k`, `n³ ± k`)' },
      conceptHint: { en: 'Compare terms against squares `1²–20²` (`169, 144, 121, 100`) and `n²×2` / `n²±1`.', hi: 'संख्याओं की `1²–20²` (`169, 144, 121, 100`) और `n²×2 / n²±1` से तुलना करें।' },
      questionIds: ['q7', 'q8', 'q9'],
    },
    {
      typeId: 'type-4-mixed-alternate-fibo',
      typeNumber: 4,
      title: { en: 'Mixed, Alternate, Triplet & Fibonacci Series', hi: 'मिश्रित, एकांतर, त्रिक एवं फिबोनाची श्रृंखला' },
      conceptHint: { en: 'Test `Tₙ₋₂ + Tₙ₋₁`, separate odd vs even positions, or group 9 terms into 3 triplets.', hi: '`पिछले दो का योग`, विषम-सम एकांतर पद, या 3–3 के त्रिक समूह जाँचें।' },
      questionIds: ['q10', 'q11', 'q12'],
    },
    {
      typeId: 'type-5-prime-series',
      typeNumber: 5,
      title: { en: 'Prime Number & Shifted-Prime Series (`p`, `p + 1`)', hi: 'अभाज्य संख्या एवं `p + 1` श्रृंखला' },
      conceptHint: { en: 'Remember `2` is prime (`9` is NOT); test `Term ± 1` for primes when differences fail.', hi: '`2` अभाज्य है (`9` नहीं!); अंतर न मिले तो `पद ± 1` अभाज्य जाँचें।' },
      questionIds: ['q13', 'q14'],
    },
    {
      typeId: 'type-6-illogical-series',
      typeNumber: 6,
      title: { en: 'Illogical Series (Reversed Squares, Split Square, Calendar)', hi: 'अतार्किक श्रृंखला (उल्टे वर्ग, मध्य-वर्ग विभाजन, कैलेंडर)' },
      conceptHint: { en: 'Test digit reversal, outer-digit square of middle digit, or calendar month lengths.', hi: 'अंक उलटना, बीच के अंक का वर्ग किनारे, या कैलेंडर माह के दिन देखें।' },
      questionIds: ['q15', 'q16', 'q17'],
    },
    {
      typeId: 'type-7-wrong-comparison',
      typeNumber: 7,
      title: { en: 'Quantity Comparison & Wrong Number Series', hi: 'तुलनात्मक श्रृंखला व गलत संख्या पहचान' },
      conceptHint: { en: 'Wrong term breaks BOTH adjacent gaps; solve `(a), (b), (c)` independently.', hi: 'गलत पद अपने दोनों ओर के अंतर तोड़ता है; `(a), (b), (c)` अलग-अलग हल करें।' },
      questionIds: ['q18', 'q19', 'q20'],
    },
  ],
  pyqBank: [
    // Type 1
    {
      id: 'q1',
      examTag: 'Master Concept • Type 2.1',
      level: 'level1_basic',
      question: {
        en: 'Find the missing number in the series:\n`5, 11, 24, 51, 106, ?`',
        hi: 'दी गई श्रृंखला में लुप्त संख्या ज्ञात कीजिए:\n`5, 11, 24, 51, 106, ?`',
      },
      options: { en: ['215', '217', '212', '220'], hi: ['215', '217', '212', '220'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Multiplication + Progressive Integer (`×2 + n`)', hi: 'गुणा + क्रमिक जोड़ (`×2 + n`)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '`5×2 + 1 = 11`\n`11×2 + 2 = 24`\n`24×2 + 3 = 51`\n`51×2 + 4 = 106`\n`106×2 + 5` = `212 + 5` = **217**.',
              hi: '`5×2 + 1 = 11`, `11×2 + 2 = 24`, `24×2 + 3 = 51`, `51×2 + 4 = 106`।\nअगला पद: `106×2 + 5` = `212 + 5` = **217**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Ratio stays near `×2` with remainders `+1, +2, +3, +4` → `106×2 + 5` = **217**.',
              hi: 'हर पद दोगुने के पास है और शेष `+1, +2, +3, +4` बढ़ता है ⇒ `212 + 5` = **217**।',
            },
          },
        ],
      },
    },
    {
      id: 'q2',
      examTag: 'Master Concept • Type 2.1',
      level: 'level2_mod',
      question: {
        en: 'Find the missing number in the series:\n`1, 1, 2, 4.5, 11, ?`',
        hi: 'दी गई श्रृंखला में लुप्त संख्या ज्ञात कीजिए:\n`1, 1, 2, 4.5, 11, ?`',
      },
      options: { en: ['28', '29.5', '30', '32.5'], hi: ['28', '29.5', '30', '32.5'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Half-Step Multiplier & Offset (`×n + n`)', hi: 'अर्ध-चरण गुणक (`×0.5 + 0.5` से `×2.5 + 2.5`)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '`1 × 0.5 + 0.5 = 1`\n`1 × 1 + 1 = 2`\n`2 × 1.5 + 1.5 = 4.5`\n`4.5 × 2 + 2 = 11`\n`11 × 2.5 + 2.5` = `27.5 + 2.5` = **30**.',
              hi: '`1×0.5+0.5 = 1`, `1×1+1 = 2`, `2×1.5+1.5 = 4.5`, `4.5×2+2 = 11`।\nअगला: `11×2.5 + 2.5` = `27.5 + 2.5` = **30**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Flat start `1, 1` followed by `.5` (`4.5`) signals `×0.5 + 0.5` step `+0.5` → `11 × 2.5 + 2.5` = **30**.',
              hi: '`1, 1` और `.5` (`4.5`) देखते ही `×0.5 + 0.5` क्रम पकड़ें ⇒ `27.5 + 2.5` = **30**।',
            },
          },
        ],
      },
    },
    {
      id: 'q3',
      examTag: 'Master Concept • Type 2.1',
      level: 'level3_hard',
      question: {
        en: 'Find the missing number in the series:\n`20, 12, 10, 13, ?, 43.25`',
        hi: 'दी गई श्रृंखला में लुप्त संख्या ज्ञात कीजिए:\n`20, 12, 10, 13, ?, 43.25`',
      },
      options: { en: ['21.5', '22.5', '23', '24.5'], hi: ['21.5', '22.5', '23', '24.5'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Division by 2 + Powers of 2 (`÷2 + 2^k`)', hi: '2 से भाग + 2 की घातें (`÷2 + 2^k`)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '`20 ÷ 2 + 2 = 12`\n`12 ÷ 2 + 4 = 10`\n`10 ÷ 2 + 8 = 13`\n`13 ÷ 2 + 16` = `6.5 + 16` = **22.5**\nVerify next: `22.5 ÷ 2 + 32 = 11.25 + 32 = 43.25` ✓.',
              hi: '`20÷2 + 2 = 12`, `12÷2 + 4 = 10`, `10÷2 + 8 = 13`।\nअगला: `13÷2 + 16` = `6.5 + 16` = **22.5**।\nपुष्टि: `22.5÷2 + 32 = 43.25` ✓।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Initial dip (`20 → 12 → 10`) + `.25` tail confirms `÷2` with doubling offsets `+2, +4, +8, +16` → **22.5**.',
              hi: 'शुरुआती गिरावट व अंतिम `.25` से `÷2 + 2, 4, 8, 16` तुरंत पक्का होता है → **22.5**।',
            },
          },
        ],
      },
    },

    // Type 2
    {
      id: 'q4',
      examTag: 'Master Concept • Type 2.2',
      level: 'level2_mod',
      question: {
        en: 'Find the missing number in the series:\n`4, 11, 30, 67, 128, ?`',
        hi: 'दी गई श्रृंखला में लुप्त संख्या ज्ञात कीजिए:\n`4, 11, 30, 67, 128, ?`',
      },
      options: { en: ['215', '219', '221', '225'], hi: ['215', '219', '221', '225'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Double Difference (Step Form) / Cube + 3', hi: 'द्वि-अंतर (स्टेप फॉर्म) / घन + 3' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• 1st Diff (`Δ₁`): `7, 19, 37, 61`\n• 2nd Diff (`Δ₂`): `12, 18, 24` (`+6` each) → next `Δ₂ = 30`\n• Next `Δ₁ = 61 + 30 = 91` ⇒ `128 + 91` = **219**.',
              hi: '• प्रथम अंतर (`Δ₁`): `7, 19, 37, 61`\n• द्वितीय अंतर (`Δ₂`): `12, 18, 24` (`+6` बढ़त) → अगला `Δ₂ = 30`\n• अगला `Δ₁ = 61 + 30 = 91` ⇒ `128 + 91` = **219**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Direct Cube pattern `n³ + 3`: `1³+3=4, 2³+3=11, 3³+3=30, 4³+3=67, 5³+3=128` ⇒ `6³ + 3 = 216 + 3` = **219**.',
              hi: 'सीधा घन नियम `n³ + 3`: `1³+3, 2³+3... 5³+3` ⇒ `6³ + 3 = 216 + 3` = **219**।',
            },
          },
        ],
      },
    },
    {
      id: 'q5',
      examTag: 'Master Concept • Type 2.2',
      level: 'level2_mod',
      question: {
        en: 'Find the missing number in the series:\n`3, 10, 31, 80, 171, ?`',
        hi: 'दी गई श्रृंखला में लुप्त संख्या ज्ञात कीजिए:\n`3, 10, 31, 80, 171, ?`',
      },
      options: { en: ['310', '318', '324', '308'], hi: ['310', '318', '324', '308'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Step Form — Double Difference (+14 Table)', hi: 'स्टेप फॉर्म — द्वि-अंतर (+14 का पहाड़ा)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• 1st Diff (`Δ₁`): `7, 21, 49, 91`\n• 2nd Diff (`Δ₂`): `14, 28, 42` (`+14` table) → next `Δ₂ = 56`\n• Next `Δ₁ = 91 + 56 = 147` ⇒ `171 + 147` = **318**.',
              hi: '• प्रथम अंतर (`Δ₁`): `7, 21, 49, 91`\n• द्वितीय अंतर (`Δ₂`): `14, 28, 42` → अगला `Δ₂ = 56`\n• अगला `Δ₁ = 91 + 56 = 147` ⇒ `171 + 147` = **318**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Factor `7` in `Δ₁`: `7×1, 7×3, 7×7, 7×13` → next is `7 × 21 = 147` ⇒ `171 + 147` = **318**.',
              hi: '`Δ₁` में `7` के गुणज (`7×1, 7×3, 7×7, 7×13, 7×21=147`) ⇒ `171 + 147` = **318**।',
            },
          },
        ],
      },
    },
    {
      id: 'q6',
      examTag: 'Master Concept • Type 2.2',
      level: 'level2_mod',
      question: {
        en: 'Find the missing number in the series:\n`58, 61, 54, 67, 46, ?`',
        hi: 'दी गई श्रृंखला में लुप्त संख्या ज्ञात कीजिए:\n`58, 61, 54, 67, 46, ?`',
      },
      options: { en: ['75', '77', '79', '81'], hi: ['75', '77', '79', '81'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Alternating Signed Differences', hi: 'वैकल्पिक चिह्न (+ / −) अंतर श्रृंखला' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Signed 1st Differences: `+3, −7, +13, −21`.\nAbsolute magnitudes `3, 7, 13, 21` have 2nd diff `+4, +6, +8` → next `+10`, giving `31`.\nNext signed step = `+31` ⇒ `46 + 31` = **77**.',
              hi: 'प्रथम अंतर: `+3, −7, +13, −21`।\nअंकीय परिमाण `3, 7, 13, 21` में `+4, +6, +8` के बाद `+10` से `31` आएगा।\nअगला चिह्न `+` है ⇒ `46 + 31` = **77**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Ignore signs temporarily (`3, 7, 13, 21 → +10 = 31`), then alternate sign (`+`) ⇒ `46 + 31` = **77**.',
              hi: 'चिह्न छोड़कर `3, 7, 13, 21 → 31` निकालें, फिर `+31` जोड़ें ⇒ **77**।',
            },
          },
        ],
      },
    },

    // Type 3
    {
      id: 'q7',
      examTag: 'Master Concept • Type 2.3',
      level: 'level1_basic',
      question: {
        en: 'Find the missing number in the series:\n`2, 8, 18, 32, 50, ?`',
        hi: 'दी गई श्रृंखला में लुप्त संख्या ज्ञात कीजिए:\n`2, 8, 18, 32, 50, ?`',
      },
      options: { en: ['68', '70', '72', '74'], hi: ['68', '70', '72', '74'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Direct Square Pattern (`n² × 2`) / Constant Δ₂', hi: 'सीधा वर्ग पैटर्न (`n² × 2`) / नियत अंतर' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1st Differences: `6, 10, 14, 18` (`+4` each) → next diff = `22` ⇒ `50 + 22` = **72**.',
              hi: 'प्रथम अंतर: `6, 10, 14, 18` (`+4` बढ़त) → अगला अंतर `22` ⇒ `50 + 22` = **72**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Direct Power `n² × 2`: `1²×2=2, 2²×2=8, 3²×2=18, 4²×2=32, 5²×2=50` ⇒ `6² × 2 = 36 × 2` = **72**.',
              hi: 'सीधा सूत्र `n² × 2`: `1²×2, 2²×2... 5²×2` ⇒ `6² × 2` = **72**।',
            },
          },
        ],
      },
    },
    {
      id: 'q8',
      examTag: 'Master Concept • Type 2.3',
      level: 'level1_basic',
      question: {
        en: 'Find the missing number in the series:\n`2, 3, 10, 15, 26, ?`',
        hi: 'दी गई श्रृंखला में लुप्त संख्या ज्ञात कीजिए:\n`2, 3, 10, 15, 26, ?`',
      },
      options: { en: ['33', '35', '37', '39'], hi: ['33', '35', '37', '39'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Direct Square Pattern (`n² ± 1`)', hi: 'प्रत्यक्ष वर्ग पैटर्न (`n² ± 1`)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1st Diff: `+1, +7, +5, +11` (2nd diff `+6, −2, +6, −2` → next `+9`) ⇒ `26 + 9` = **35**.',
              hi: 'अंतर विधि से `Δ₁ = +1, +7, +5, +11` और `Δ₂ = +6, −2, +6, −2` ⇒ `26 + 9` = **35**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Alternating `n² ± 1`: `1²+1=2, 2²−1=3, 3²+1=10, 4²−1=15, 5²+1=26` ⇒ `6² − 1 = 36 − 1` = **35**.',
              hi: 'वैकल्पिक `n² ± 1`: `1²+1, 2²−1, 3²+1, 4²−1, 5²+1` ⇒ `6² − 1` = **35**।',
            },
          },
        ],
      },
    },
    {
      id: 'q9',
      examTag: 'Master Concept • Type 2.3',
      level: 'level2_mod',
      question: {
        en: 'Find the missing number in the series:\n`167, 146, 119, 102, ?`',
        hi: 'दी गई श्रृंखला में लुप्त संख्या ज्ञात कीजिए:\n`167, 146, 119, 102, ?`',
      },
      options: { en: ['79', '83', '81', '77'], hi: ['79', '83', '81', '77'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Descending Squares with Alternating `±2`', hi: 'घटते वर्ग + वैकल्पिक `±2`' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '`13² − 2 = 167`\n`12² + 2 = 146`\n`11² − 2 = 119`\n`10² + 2 = 102`\n`9² − 2 = 81 − 2` = **79**.',
              hi: '`13²−2=167`, `12²+2=146`, `11²−2=119`, `10²+2=102`।\nअगला: `9² − 2 = 81 − 2` = **79**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Spot proximity to `169, 144, 121, 100` (`−2, +2, −2, +2`) ⇒ `81 − 2` = **79**.',
              hi: '`169, 144, 121, 100` के ठीक पास (`−2, +2`) देखते ही `81 − 2` = **79**।',
            },
          },
        ],
      },
    },

    // Type 4
    {
      id: 'q10',
      examTag: 'Master Concept • Type 2.4',
      level: 'level1_basic',
      question: {
        en: 'Find the missing number in the series:\n`4, 7, 11, 18, 29, 47, ?, 123, 199`',
        hi: 'दी गई श्रृंखला में लुप्त संख्या ज्ञात कीजिए:\n`4, 7, 11, 18, 29, 47, ?, 123, 199`',
      },
      options: { en: ['74', '76', '78', '80'], hi: ['74', '76', '78', '80'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Fibonacci-Type Running Sum', hi: 'फिबोनाची पैटर्न (पिछले दो पदों का योग)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Each term equals the sum of the two preceding terms:\n`4+7=11`, `7+11=18`, `11+18=29`, `18+29=47`, `29 + 47` = **76**.\nVerify: `47 + 76 = 123`, `76 + 123 = 199` ✓.',
              hi: 'प्रत्येक पद पिछले दो पदों का योग है:\n`4+7=11`, `7+11=18`, `11+18=29`, `18+29=47`, `29 + 47` = **76**।\nपुष्टि: `47+76 = 123` ✓।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Notice 1st differences `3, 4, 7, 11, 18` repeat the series itself ⇒ add `29 + 47` = **76**.',
              hi: 'अंतर स्वयं श्रृंखला दोहराते हैं ⇒ सीधे `29 + 47` = **76**।',
            },
          },
        ],
      },
    },
    {
      id: 'q11',
      examTag: 'Master Concept • Type 2.4',
      level: 'level2_mod',
      question: {
        en: 'Find the missing number in the series:\n`2, 3, 5, 5, 11, 9, 23, ?`',
        hi: 'दी गई श्रृंखला में लुप्त संख्या ज्ञात कीजिए:\n`2, 3, 5, 5, 11, 9, 23, ?`',
      },
      options: { en: ['15', '17', '19', '21'], hi: ['15', '17', '19', '21'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Interleaved Alternate Series', hi: 'दोहरी एकांतर श्रृंखला (विषम व सम स्थान)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Split into two alternating streams:\n• Odd positions (`2, 5, 11, 23`): `×2 + 1` (`2×2+1=5`, `5×2+1=11`, `11×2+1=23`).\n• Even positions (`3, 5, 9, ?`): `×2 − 1` (`3×2−1=5`, `5×2−1=9`, `9×2−1` = **17**).',
              hi: 'दो एकांतर श्रृंखलाओं में बाँटें:\n• विषम स्थान (`2, 5, 11, 23`): `×2 + 1`\n• सम स्थान (`3, 5, 9, ?`): `×2 − 1` ⇒ `9×2 − 1` = **17**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Equal neighbors `5, 5` signal alternate split; apply `×2 − 1` on `9` → **17**.',
              hi: 'लगातार `5, 5` देखते ही एकांतर नियम पहचानें और `9×2 − 1` = **17** निकालें।',
            },
          },
        ],
      },
    },
    {
      id: 'q12',
      examTag: 'Master Concept • Type 2.4',
      level: 'level2_mod',
      question: {
        en: 'Find the missing number in the series:\n`1, 2, 3, 4, 4, 4, 7, 6, ?`',
        hi: 'दी गई श्रृंखला में लुप्त संख्या ज्ञात कीजिए:\n`1, 2, 3, 4, 4, 4, 7, 6, ?`',
      },
      options: { en: ['4', '5', '6', '8'], hi: ['4', '5', '6', '8'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Grouped Triplet Series (3 × 3)', hi: 'त्रिक-समूह श्रृंखला (3 × 3)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Partition 9 terms into triplets: `(1, 2, 3) | (4, 4, 4) | (7, 6, ?)`.\n• 1st slot: `+3` (`1 → 4 → 7`)\n• 2nd slot: `+2` (`2 → 4 → 6`)\n• 3rd slot: `+1` (`3 → 4` → **5**).',
              hi: '9 पदों को 3–3 में बाँटें: `(1, 2, 3) | (4, 4, 4) | (7, 6, ?)`।\n• 1st: `+3` (`1,4,7`) | 2nd: `+2` (`2,4,6`) | 3rd: `+1` (`3, 4` → **5**)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '9 terms + triple `4, 4, 4` reveals 3-element blocks where the 3rd slot steps `+1` → **5**.',
              hi: '`4, 4, 4` से 3-पद त्रिक पहचानें: तीसरे स्थान पर `+1` से **5**।',
            },
          },
        ],
      },
    },

    // Type 5
    {
      id: 'q13',
      examTag: 'Master Concept • Type 2.5',
      level: 'level1_basic',
      question: {
        en: 'Find the missing number in the series:\n`2, 3, 5, 7, ?, 13, 17`',
        hi: 'दी गई श्रृंखला में लुप्त संख्या ज्ञात कीजिए:\n`2, 3, 5, 7, ?, 13, 17`',
      },
      options: { en: ['9', '10', '11', '12'], hi: ['9', '10', '11', '12'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Consecutive Prime Number Series', hi: 'क्रमागत अभाज्य संख्या श्रृंखला' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Sequence lists consecutive prime numbers: `2, 3, 5, 7, 11, 13, 17`.\nThe missing prime after `7` is **11** (note `9 = 3×3` is composite!).',
              hi: 'यह क्रमागत अभाज्य संख्याएँ हैं: `2, 3, 5, 7, 11, 13, 17`।\n`7` के बाद अभाज्य संख्या **11** है (`9` भाज्य है!)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Seeing `2, 3, 5, 7` → test Prime list immediately (`2` is the only even prime) → **11**.',
              hi: '`2, 3, 5, 7` देखते ही अभाज्य संख्याएँ जाँचें → **11** (कदापि `9` न चुनें)।',
            },
          },
        ],
        trap: { en: 'Classic trap: picking `9` by mistaking `3, 5, 7` for odd numbers while forgetting `2` at the start!', hi: 'सबसे आम जाल: `2` को भूलकर `3, 5, 7` के बाद गलती से `9` टिक कर देना!' },
      },
    },
    {
      id: 'q14',
      examTag: 'Master Concept • Type 2.5',
      level: 'level2_mod',
      question: {
        en: 'Find the missing number in the series:\n`3, 4, 6, 8, 12, ?`',
        hi: 'दी गई श्रृंखला में लुप्त संख्या ज्ञात कीजिए:\n`3, 4, 6, 8, 12, ?`',
      },
      options: { en: ['13', '14', '19', '20'], hi: ['13', '14', '19', '20'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Shifted Prime Series (`Prime + 1`)', hi: 'खिसकी अभाज्य श्रृंखला (`अभाज्य + 1`)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Subtract `1` from each term: `2, 3, 5, 7, 11` (consecutive primes!).\nNext prime = `13` ⇒ `13 + 1` = **14**.',
              hi: 'प्रत्येक पद में से `1` घटाने पर `2, 3, 5, 7, 11` (अभाज्य संख्याएँ) मिलती हैं।\nअगली अभाज्य `13` ⇒ `13 + 1` = **14**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'When differences (`1, 2, 2, 4`) show no arithmetic rule, check `Term ± 1` for primes → `13 + 1` = **14**.',
              hi: 'अंतर असंगत होने पर तुरंत `पद ± 1` से अभाज्य जाँचें → `13 + 1` = **14**।',
            },
          },
        ],
      },
    },

    // Type 6
    {
      id: 'q15',
      examTag: 'Master Concept • Type 2.6',
      level: 'level2_mod',
      question: {
        en: 'Find the missing number in the series:\n`61, 52, 63, 94, 46, ?`',
        hi: 'दी गई श्रृंखला में लुप्त संख्या ज्ञात कीजिए:\n`61, 52, 63, 94, 46, ?`',
      },
      options: { en: ['18', '81', '16', '28'], hi: ['18', '81', '16', '28'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Illogical Series — Digit Reversal of Squares', hi: 'अतार्किक श्रृंखला — वर्गों के अंक उलटना' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Reverse the two digits of each term:\n`16(4²) → 61`, `25(5²) → 52`, `36(6²) → 63`, `49(7²) → 94`, `64(8²) → 46`.\nNext square `9² = 81` → reverse digits = **18**.',
              hi: 'प्रत्येक संख्या के अंक उलटने पर वर्ग मिलते हैं:\n`16(4²)→61`, `25(5²)→52`, `36(6²)→63`, `49(7²)→94`, `64(8²)→46`।\nअगला `9² = 81` का उल्टा = **18**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Sharp unexplained drops (`94 → 46`) signal digit reversal: read backwards as `16, 25, 36, 49, 64, 81` → **18**.',
              hi: '`94 → 46` जैसी अजीब गिरावट में अंक पलटें (`81` → **18**)।',
            },
          },
        ],
      },
    },
    {
      id: 'q16',
      examTag: 'Master Concept • Type 2.6',
      level: 'level3_hard',
      question: {
        en: 'Find the missing number in the series:\n`255, 366, 479, 684, ?`',
        hi: 'दी गई श्रृंखला में लुप्त संख्या ज्ञात कीजिए:\n`255, 366, 479, 684, ?`',
      },
      options: { en: ['891', '981', '819', '791'], hi: ['891', '981', '819', '791'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Illogical Series — Split Middle-Digit Square', hi: 'अतार्किक श्रृंखला — मध्य अंक के वर्ग का विभाजन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Square the middle digit and place its tens & units digits on the left & right:\n• `5² = 25` → `2 [5] 5` = `255`\n• `6² = 36` → `3 [6] 6` = `366`\n• `7² = 49` → `4 [7] 9` = `479`\n• `8² = 64` → `6 [8] 4` = `684`\n• `9² = 81` → `8 [9] 1` = **891**.',
              hi: 'बीच के अंक का वर्ग करके उसके दहाई व इकाई अंक को दोनों किनारों पर लिखें:\n`5²=25 → 255`, `6²=36 → 366`, `7²=49 → 479`, `8²=64 → 684`, `9²=81` → `8 [9] 1` = **891**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Read middle digits (`5, 6, 7, 8 → 9`) and outer pairs (`25, 36, 49, 64 → 81`) → **891**.',
              hi: 'मध्य अंक `9` और बाहरी अंक `81` मिलाकर **891** बनाएँ।',
            },
          },
        ],
      },
    },
    {
      id: 'q17',
      examTag: 'Master Concept • Type 2.6',
      level: 'level1_basic',
      question: {
        en: 'Find the two missing numbers in the series:\n`31, 28, 31, 30, 31, 30, ?, ?`',
        hi: 'दी गई श्रृंखला में दो लुप्त संख्याएँ ज्ञात कीजिए:\n`31, 28, 31, 30, 31, 30, ?, ?`',
      },
      options: { en: ['31, 30', '31, 31', '30, 31', '29, 31'], hi: ['31, 30', '31, 31', '30, 31', '29, 31'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Illogical Series — Calendar Month Days', hi: 'अतार्किक श्रृंखला — कैलेंडर महीनों के दिन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Days of calendar months starting January:\n`Jan(31), Feb(28), Mar(31), Apr(30), May(31), Jun(30), Jul(31), Aug(31)` → **31, 31**.',
              hi: 'जनवरी से महीनों के दिनों की संख्या: `जन(31), फर(28), मार(31), अप्र(30), मई(31), जून(30), जुला(31), अग(31)` → **31, 31**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Spot `31, 28, 31, 30...` = calendar months; July & August both have **31** days → **31, 31**.',
              hi: '`31, 28, 31, 30` देखते ही जुलाई व अगस्त के **31, 31** दिन पहचानें!',
            },
          },
        ],
      },
    },

    // Type 7
    {
      id: 'q18',
      examTag: 'Bank Mains • Quantity Comparison 2.7',
      level: 'level3_hard',
      question: {
        en: 'Find `(a)`, `(b)`, `(c)` from the three series and select the correct relation:\n(i) `1, 601, 721, 751, (a), 766`\n(ii) `753, 769, (b), 765, 763, 764`\n(iii) `23, 24, 50, 153, (c), 3085`',
        hi: 'तीनों श्रृंखलाओं से `(a), (b), (c)` का मान निकालकर सही संबंध चुनिए:\n(i) `1, 601, 721, 751, (a), 766`\n(ii) `753, 769, (b), 765, 763, 764`\n(iii) `23, 24, 50, 153, (c), 3085`',
      },
      options: { en: ['a > b = c', 'a = b < c', 'a = b > c', 'a > b < c'], hi: ['a > b = c', 'a = b < c', 'a = b > c', 'a > b < c'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Quantity Comparison Across 3 Number Series', hi: 'तीन संख्या श्रृंखलाओं का तुलनात्मक विश्लेषण' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• (i) Differences: `+600, +120, +30, +10, +5` (`÷5, ÷4, ÷3, ÷2`) ⇒ `a = 751 + 10` = **761**.\n• (ii) Alternating diffs: `+16, −8, +4, −2, +1` ⇒ `b = 769 − 8` = **761**.\n• (iii) Pattern `×n + n`: `23×1+1=24`, `24×2+2=50`, `50×3+3=153` ⇒ `c = 153×4 + 4` = **616** (`616×5+5=3085` ✓).\nThus `a = 761`, `b = 761`, `c = 616` ⇒ **a = b > c**.',
              hi: '• (i) अंतर: `600, 120, 30, 10, 5` (`÷5, ÷4, ÷3, ÷2`) ⇒ `a = 751 + 10` = **761**।\n• (ii) अंतर: `+16, −8, +4, −2, +1` ⇒ `b = 769 − 8` = **761**।\n• (iii) `×1+1, ×2+2, ×3+3, ×4+4` ⇒ `c = 153×4 + 4` = **616**।\nअतः `761 = 761 > 616` ⇒ **a = b > c**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Compute (iii) fast (`153×4+4 = 616`), then verify both `a` and `b` equal `761` → **a = b > c**.',
              hi: '(iii) से `c = 616` और `a = b = 761` तेजी से मिलान करें → **a = b > c**।',
            },
          },
        ],
      },
    },
    {
      id: 'q19',
      examTag: 'Master Concept • Wrong Term 2.7',
      level: 'level3_hard',
      question: {
        en: 'Find the **wrong number** in the series:\n`1, 3, 10, 36, 152, 760, 4632`',
        hi: 'दी गई श्रृंखला में **गलत संख्या** ज्ञात कीजिए:\n`1, 3, 10, 36, 152, 760, 4632`',
      },
      options: { en: ['36', '152', '760', '4632'], hi: ['36', '152', '760', '4632'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Wrong Number Series — `×n + 2n`', hi: 'गलत संख्या श्रृंखला — `×n + 2n`' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Check pattern `×n + 2n`:\n• `1×1 + 2 = 3`\n• `3×2 + 4 = 10`\n• `10×3 + 6 = 36`\n• `36×4 + 8 = 152`\n• `152×5 + 10` = **770** (NOT `760`!)\n• Verify next: `770×6 + 12 = 4620 + 12 = 4632` ✓.\nWrong number = **760**.',
              hi: 'नियम `×n + 2n` जाँचें:\n`1×1+2=3`, `3×2+4=10`, `10×3+6=36`, `36×4+8=152`।\nअगला पद `152×5 + 10 = 770` होना चाहिए (`760` गलत है!), और `770×6 + 12 = 4632` ✓।\nगलत पद = **760**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'From `760 → 4632`, `760 × 6 = 4560` leaves `+72` (breaking `+12`), whereas `770 × 6 + 12 = 4632` — so **760** is the faulty junction!',
              hi: '`760` के दोनों ओर नियम टूटता है जबकि `770×6 + 12 = 4632` बैठता है ⇒ **760** गलत है!',
            },
          },
        ],
      },
    },
    {
      id: 'q20',
      examTag: 'Master Concept • Wrong Term 2.7',
      level: 'level2_mod',
      question: {
        en: 'Find the **wrong number** in the series:\n`33, 321, 465, 537, 573, 590, 600`',
        hi: 'दी गई श्रृंखला में **गलत संख्या** ज्ञात कीजिए:\n`33, 321, 465, 537, 573, 590, 600`',
      },
      options: { en: ['321', '537', '573', '590'], hi: ['321', '537', '573', '590'] },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Wrong Number Series — Halving Differences', hi: 'गलत संख्या श्रृंखला — आधे होते अंतर' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Compute consecutive differences: `288, 144, 72, 36, 17, 10`.\nDifferences halve (`÷2`) at each step: `288 → 144 → 72 → 36 → 18 → 9`.\nSo `573 + 18` = **591** (not `590`), and `591 + 9 = 600` ✓.\nWrong number = **590**.',
              hi: 'क्रमिक अंतर: `288, 144, 72, 36, 17, 10`।\nहर अंतर आधा (`÷2`) हो रहा है: `36 ÷ 2 = 18` ⇒ `573 + 18 = 591`, तथा `591 + 9 = 600` ✓।\nअतः **590** गलत है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Last two gaps `17, 10` break the `÷2` chain `36 → 18 → 9` right around **590**!',
              hi: 'अंतिम दोनों अंतर `17, 10` नियम `18, 9` को **590** पर तोड़ते हैं — अतः **590** गलत है!',
            },
          },
        ],
      },
    },
  ],
  tables: [
    {
      id: 't1',
      title: { en: 'Number Series Visual Clues & Priority Selection Table', hi: 'संख्या श्रृंखला पहचान संकेत एवं प्राथमिकता चयन तालिका' },
      headers: {
        en: ['Visual Clue in Series', 'Priority Logic to Test First', 'Reference Example'],
        hi: ['श्रृंखला का दृश्य संकेत', 'सबसे पहले जाँचने वाला लॉजिक', 'मानक उदाहरण'],
      },
      rows: [
        [
          { en: '**Sharp exponential jump** (`×2`, `×3`, `×4`)', hi: '**तेज उछाल** (`×2`, `×3`, `×4`)' },
          { en: '`Term × n ± c`, `×n ± n`, `×n + 2n`', hi: '`पद × n ± c`, `×n ± n`, `×n + 2n`' },
          { en: '`5, 11, 24, 51, 106 → 217` (`×2 + 1..5`)', hi: '`5, 11, 24, 51, 106 → 217`' },
        ],
        [
          { en: '**Dip / Flat start then rise** (`b ≤ a < c`) + `.5 / .25`', hi: '**हल्की गिरावट/बराबर फिर उछाल** + `.5 / .25`' },
          { en: '`×0.5, ×1, ×1.5...` or `÷2 + 2^k`', hi: '`×0.5, ×1, ×1.5...` या `÷2 + 2^k`' },
          { en: '`1, 1, 2, 4.5, 11 → 30`; `20, 12, 10, 13 → 22.5`', hi: '`1, 1, 2, 4.5, 11 → 30`' },
        ],
        [
          { en: '**Smooth steady climb** or **`+/−` alternating**', hi: '**धीमी बढ़त** या **बारी-बारी `+ / −` चाल**' },
          { en: 'Step Form: `Δ₁ → Δ₂` (ignore signs for magnitudes)', hi: 'स्टेप फॉर्म: `Δ₁ → Δ₂` (अंतर पिरामिड)' },
          { en: '`58, 61, 54, 67, 46 → 77` (`+3,−7,+13,−21,+31`)', hi: '`58, 61, 54, 67, 46 → 77`' },
        ],
        [
          { en: '**Near `n²` / `n³` values** or **Primes**', hi: '**वर्ग/घन के निकट** या **अभाज्य संख्याएँ**' },
          { en: '`n² ± k`, `n³ ± k`, Primes `p`, `p ± 1`', hi: '`n² ± k`, `n³ ± k`, `p`, `p ± 1`' },
          { en: '`2,3,10,15,26 → 35`; `3,4,6,8,12 → 14` (`p+1`)', hi: '`2,3,10,15,26 → 35`; `3,4,6,8,12 → 14`' },
        ],
        [
          { en: '**Zigzag / Equal adjacent / Unexplained drop**', hi: '**जिगज़ैग / समान पड़ोसी / विचित्र गिरावट**' },
          { en: 'Alternate, Triplets, Fibonacci, or Illogical (`rev sq`, `mid²`, `months`)', hi: 'एकांतर, त्रिक, फिबोनाची या अतार्किक पैटर्न' },
          { en: '`61, 52, 63, 94, 46 → 18`; `255, 366, 479, 684 → 891`', hi: '`61, 52, 63, 94, 46 → 18`; `255..684 → 891`' },
        ],
      ],
    },
    {
      id: 't2',
      title: { en: 'Essential Primes, Squares (1–20) & Cubes (1–12) Speed Reference', hi: 'अभाज्य संख्याएँ, वर्ग (1–20) एवं घन (1–12) त्वरित संदर्भ तालिका' },
      headers: {
        en: ['Category', 'Key Reference Values'],
        hi: ['श्रेणी', 'महत्वपूर्ण मान (याद रखें)'],
      },
      rows: [
        [
          { en: '**Primes (`p`)**', hi: '**अभाज्य (`p`)**' },
          { en: '`2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47` (`2` is ONLY even prime; `9` & `15` are NOT prime!)', hi: '`2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47` (`2` एकमात्र सम अभाज्य; `9` अभाज्य नहीं!)' },
        ],
        [
          { en: '**Squares (`1²–20²`)**', hi: '**वर्ग (`1²–20²`)**' },
          { en: '`1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 196, 225, 256, 289, 324, 361, 400`', hi: '`1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144, 169, 196, 225, 256, 289, 324, 361, 400`' },
        ],
        [
          { en: '**Cubes (`1³–12³`)**', hi: '**घन (`1³–12³`)**' },
          { en: '`1, 8, 27, 64, 125, 216, 343, 512, 729, 1000, 1331, 1728`', hi: '`1, 8, 27, 64, 125, 216, 343, 512, 729, 1000, 1331, 1728`' },
        ],
      ],
    },
  ],
  flashcards: [
    {
      front: { en: 'What is the 5-level Master Priority Order for Number Series?', hi: 'संख्या श्रृंखला हल करने का 5-स्तरीय प्राथमिकता क्रम क्या है?' },
      back: { en: '`1. × ± / ÷ ±` → `2. Step Form (Δ₁/Δ₂)` → `3. Mixed / Alternate / Triplet / Fibonacci` → `4. Powers & Primes` → `5. Illogical`.', hi: '`1. गुणा/भाग ±` → `2. स्टेप फॉर्म (Δ₁/Δ₂)` → `3. मिश्रित/एकांतर/फिबोनाची` → `4. वर्ग/घन/अभाज्य` → `5. अतार्किक`।' },
    },
    {
      front: { en: 'What does a slight dip (`b ≤ a < c`) followed by rapid growth signal?', hi: 'दूसरा पद कम/बराबर होकर (`b ≤ a < c`) आगे तेजी से बढ़े तो कौन-सा पैटर्न होता है?' },
      back: { en: 'Test **`×0.5 + c`** (`×0.5, ×1, ×1.5, ×2...`) or **`÷2 + 2^k`** immediately!', hi: 'तुरंत **`×0.5, ×1, ×1.5, ×2...`** या **`÷2 + 2^k`** जाँचें!' },
    },
    {
      front: { en: 'How do you pinpoint the exact Wrong Number in a series?', hi: 'किसी श्रृंखला में ठीक गलत संख्या (Wrong Term) कैसे पकड़ें?' },
      back: { en: 'One wrong number corrupts **TWO consecutive gaps** (before AND after it). Pick the junction term and re-verify forward!', hi: 'एक गलत संख्या अपने **पहले और बाद दोनों अंतरों** को बिगाड़ती है — हमेशा जंक्शन वाले पद की पुष्टि आगे से करें!' },
    },
    {
      front: { en: 'Spot the hidden logic in `61, 52, 63, 94, 46, ?` and `255, 366, 479, 684, ?`.', hi: '`61, 52, 63, 94, 46, ?` और `255, 366, 479, 684, ?` का पैटर्न क्या है?' },
      back: { en: '`61..46` = reversed squares (`16..64` → `81` rev = `18`); `255..684` = middle digit squared into 1st & 3rd digits (`9²=81` → `891`).', hi: '`61..46` = उल्टे वर्ग (`81` → `18`); `255..684` = मध्य अंक का वर्ग पहले व तीसरे अंक में (`9²=81` → `891`)।' },
    },
    {
      front: { en: 'What is the Prime Trap in `2, 3, 5, 7, ?` and `3, 4, 6, 8, 12, ?`?', hi: '`2, 3, 5, 7, ?` और `3, 4, 6, 8, 12, ?` में अभाज्य संख्या का जाल क्या है?' },
      back: { en: '`2,3,5,7` → **`11`** (NOT `9`!); `3,4,6,8,12` = `primes + 1` (`2+1,3+1,5+1,7+1,11+1`) → `13+1` = **`14`**.', hi: '`2,3,5,7` → **`11`** (`9` नहीं!); `3,4,6,8,12` = `अभाज्य + 1` ⇒ `13+1` = **`14`**।' },
    },
    {
      front: { en: 'How does Banking Number Series differ from SSC/Railway exams?', hi: 'बैंकिंग बनाम SSC/रेलवे में संख्या श्रृंखला का मुख्य अंतर क्या है?' },
      back: { en: 'Banking almost always solves via **Logic 1 (`× ±` / `÷ ±`)** or **Logic 2 (`Step Form`)**; SSC/Railway exams test **all 5 logics**!', hi: 'बैंकिंग मुख्यतः **लॉजिक 1 व 2** से हल हो जाती है; SSC/रेलवे में **सभी 5 लॉजिक** पूछे जाते हैं!' },
    },
  ],
};
