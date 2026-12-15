/**
 * RailwayPrep PRO • Reasoning Mastery • Chapter 12
 * Puzzle (पहेली)
 * Bilingual Smart Board Edition (Hindi + English)
 * Covers: Column/Table Method (Base Priority + Positive/Negative Split + Parallel Branching),
 * Linking, Grouping, Comparison/Ranking, Floor & 2D Floor-Flat Matrix, and Vertical Box Stacks.
 */

export const CH12_PUZZLE_DATA = {
  id: 'reasoning-ch12-puzzle',
  chapterNumber: 12,
  trackId: 'track_spatial_puzzle',
  labKey: 'sitting_puzzle_3d',
  pyqHits: 311,
  hero: {
    imageUrl: '/reasoning-notes/track-spatial-puzzle.webp',
    caption: {
      en: 'Ch 12 Smart Board: Column Method (Dates→Days→Floors→Persons), Left Negative/Right Positive Split, 4×3 Floor-Flat Compass & Floating Box Blocks.',
      hi: 'अध्याय 12 स्मार्ट बोर्ड: कॉलम विधि (तिथि→दिन→मंजिल→व्यक्ति), बाएँ निषेध/दाएँ सकारात्मक नियम, 2D फ़्लोर-फ़्लैट व बॉक्स पहेली ट्रिक्स।',
    },
  },
  title: {
    en: 'Ch 12: Puzzle (Linking, Grouping, Comparison, Floor-Flat & Box Stack)',
    hi: 'अध्याय 12: पहेली (मिलान, समूह, तुलनात्मक, मंजिल-फ़्लैट व बॉक्स व्यवस्था)',
  },
  subtitle: {
    en: '311+ Railway PYQ Track • Column Method Golden Rules, Parallel Case Branching & 15 Multi-Method Master Puzzles',
    hi: '311+ रेलवे PYQ ट्रैक • कॉलम विधि के स्वर्णिम नियम, समानांतर केस ब्रांचिंग व सभी 5 प्रकार के 15 संपूर्ण हल प्रश्न',
  },
  weightageBars: [
    {
      label: { en: 'Linking & Scheduling (Days, OFF-Day, Classes, Colours)', hi: 'मिलान एवं समय-सारणी (दिन, अवकाश दिवस, कक्षा व रंग)' },
      pct: 25,
      targetSectionId: 'mod-2-linking-grouping',
      targetPyqTypeId: 'type-1-linking',
    },
    {
      label: { en: 'Grouping & Comparison / Ranking (Cars, Height, Weight, Age)', hi: 'समूह वर्गीकरण व तुलनात्मक क्रम (कार, बंगला, ऊँचाई, भार, आयु)' },
      pct: 25,
      targetSectionId: 'mod-3-comparison-ranking',
      targetPyqTypeId: 'type-3-comparison',
    },
    {
      label: { en: 'Floor & 2D Floor-Flat Matrix Puzzles', hi: 'मंजिल एवं 2D मंजिल-फ़्लैट मैट्रिक्स पहेलियाँ' },
      pct: 25,
      targetSectionId: 'mod-4-floor-flat',
      targetPyqTypeId: 'type-4-floor-flat',
    },
    {
      label: { en: 'Vertical Box Stack & Parcel Destinations', hi: 'ऊर्ध्वाधर बॉक्स स्टैक व पार्सल शहर पहेलियाँ' },
      pct: 25,
      targetSectionId: 'mod-5-box-stack',
      targetPyqTypeId: 'type-5-box-stack',
    },
  ],
  quickRevision60Sec: [
    {
      title: { en: 'Column Method Golden Rules', hi: 'कॉलम विधि के 4 स्वर्णिम नियम' },
      targetSectionId: 'mod-1-column-method',
      points: {
        en: '• Base Column Priority: `Dates → Months → Days → Floors → Persons` (ordered beats random!).\n• Right-Hand Side = Positive/Definite clues | Left-Hand Side = Negative/✗ exclusions.\n• 2 possible seats? Immediately run 2 parallel columns (Case 1 | Case 2) — never erase!\n• Put floating relative blocks (`[A — E — F(3) — OFF]`) in a side box first.',
        hi: '• आधार कॉलम प्राथमिकता: `तिथि → माह → दिन → मंजिल → व्यक्ति` (क्रमबद्ध आधार पहले लें!)।\n• दायाँ भाग = सकारात्मक/पक्के क्लू | बायाँ भाग = नकारात्मक/✗ निषेध (बिना दुबारा पढ़े कटेंगे)।\n• दो संभावनाएं दिखें तो तुरंत 2 समानांतर कॉलम (Case 1 | Case 2) बनाएं!\n• तैरते ब्लॉक (`[A — E — F(3) — OFF]`) साइड बॉक्स में लिखकर फिर मेन टेबल में बैठाएं।',
      },
    },
    {
      title: { en: 'Linking & Grouping Shortcuts', hi: 'मिलान व समूह पहेली शॉर्टकट्स' },
      targetSectionId: 'mod-2-linking-grouping',
      points: {
        en: '• Days + OFF-Day: Fuse rigid super-blocks (`[A — E — F(3) — OFF]`) before placing days.\n• Grouping (Cars/Bungalows): Lock closed 2-person groups (`W & P only`) and Min/Max + Gender quotas first.\n• Multi-Family Cars: "No 2 same family in 1 car" + "≥1 Male & ≥1 Female per car" locks remaining pairs instantly.',
        hi: '• दिन + अवकाश: पहले बड़ा ब्लॉक (`[A — E — F(3) — OFF]`) जोड़कर सप्ताह में बैठाएं।\n• समूह (कार/बंगला): पहले बंद 2-सदस्यीय जोड़े (`केवल W और P`) व महिला-कोटा लॉक करें।\n• परिवार-कार: "एक परिवार के दो साथ नहीं" + "हर कार में 1 पुरुष व 1 महिला" नियम से कॉलम भरें।',
      },
    },
    {
      title: { en: 'Comparison "Only" Anchors', hi: 'तुलनात्मक पहेली के "केवल (Only)" एंकर' },
      targetSectionId: 'mod-3-comparison-ranking',
      points: {
        en: '• `"Taller than only P"` → `2nd from bottom` (`5th` of `6`).\n• `"Lighter than S only"` → `2nd from top` (`2nd` of `6`).\n• `"Heavier than only T & V"` → `3rd from bottom` (`4th` of `6`).\n• Dual-attribute tie (`"Tallest ≠ Youngest"`): Solve the tighter rank first, then break the tie!',
        hi: '• `"केवल P से लंबा"` → `नीचे से दूसरा` (`6` में `5वाँ`)।\n• `"केवल S से हल्का"` → `ऊपर से दूसरा` (`6` में `2रा`)।\n• `"केवल T व V से भारी"` → `नीचे से तीसरा` (`6` में `4था`)।\n• दो गुणों वाला नियम (`"सबसे लंबा ≠ सबसे छोटा"`): पहले पक्का क्रम हल कर दूसरे की टाई तोड़ें!',
      },
    },
    {
      title: { en: 'Floor-Flat 2D & Box Stack Rules', hi: 'मंजिल-फ़्लैट 2D व बॉक्स स्टैक नियम' },
      targetSectionId: 'mod-5-box-stack',
      points: {
        en: '• Floor-Flat 2D (`4×3`): North = +Floor, East = +Flat (`NW` = higher floor & lower flat!).\n• Box Stack: NEVER write fixed numbers `1..8` first — chain relative gaps (`D _ _ _ _ C G`).\n• 7-Box Extreme Lock: `"More than 4 boxes between X & Y"` = `5` between ⇒ Top (`1`) & Bottom (`7`)!\n• Alphabetical Non-Adjacency: List all 7 forbidden pairs (`A✗B .. G✗H`) before testing slots.',
        hi: '• मंजिल-फ़्लैट 2D: उत्तर = ऊपर की मंजिल, पूर्व = अगला फ़्लैट (`NW` = ऊँची मंजिल व बायाँ फ़्लैट)।\n• बॉक्स पहेली: कभी पहले `1..8` नंबर न लिखें — सापेक्ष ब्लॉक (`D _ _ _ _ C G`) जोड़ें।\n• 7 बॉक्स: `"X व Y के बीच 4 से ज्यादा"` = `5` का अंतर ⇒ पक्का शीर्ष (`1`) व तल (`7`)!\n• वर्णमाला निषेध: सभी 7 वर्जित जोड़े (`A✗B .. G✗H`) पहले ही लिख लें।',
      },
    },
  ],
  flowchart: {
    title: {
      en: 'Exam-Hall Puzzle Decision Flowchart',
      hi: 'एग्ज़ाम-हॉल पहेली डिसीजन फ़्लोचार्ट',
    },
    subtitle: {
      en: 'Pick the right base structure → split positive/negative clues → tap to open module',
      hi: 'सही आधार कॉलम चुनें → सकारात्मक/नकारात्मक क्लू बांटें → मॉड्यूल खोलने को टैप करें',
    },
    rootLabel: {
      en: 'STEP 1: पहेली का प्रकार व मुख्य आधार (Base Column) चुनें',
      hi: 'STEP 1: पहेली का प्रकार व मुख्य आधार (Base Column) चुनें',
    },
    nodes: [
      {
        id: 'f1',
        step: 'TYPE 1',
        trigger: { en: 'Linking / Scheduling (Days, OFF, Classes)', hi: 'मिलान / सारणी पहेली (दिन, अवकाश, कक्षा)' },
        action: { en: 'Fix Days/Dates as central column; put negatives (`✗`) on Left, positives on Right', hi: 'दिन/तिथि को केंद्र कॉलम बनाएं; बाएँ निषेध (`✗`) व दाएँ पक्के क्लू लिखें' },
        formulaChip: { en: 'Days/Dates > Persons | Left ✗ / Right ✓', hi: 'दिन > व्यक्ति | बायाँ ✗ / दायाँ ✓' },
        targetSectionId: 'mod-2-linking-grouping',
        targetPyqTypeId: 'type-1-linking',
        tone: 'saffron',
      },
      {
        id: 'f2',
        step: 'TYPE 2',
        trigger: { en: 'Grouping (Cars, Bungalows, Families)', hi: 'समूह पहेली (कारें, बंगले, परिवार)' },
        action: { en: 'Lock closed 2-member groups first; enforce group size (2–3) & gender quota', hi: 'बंद 2-सदस्यीय समूह पहले लॉक करें; न्यूनतम आकार व महिला कोटा जांचें' },
        formulaChip: { en: '1 Woman / Group | No Same Family', hi: '1 महिला/समूह | परिवार अलग-अलग' },
        targetSectionId: 'mod-2-linking-grouping',
        targetPyqTypeId: 'type-2-grouping',
        tone: 'emerald',
      },
      {
        id: 'f3',
        step: 'TYPE 3',
        trigger: { en: 'Comparison / Ranking (Height, Weight, Age, Time)', hi: 'तुलनात्मक / क्रम (ऊँचाई, भार, आयु, समय)' },
        action: { en: 'Lock `"only"` clues immediately; solve tighter ladder before tie-breaker', hi: '"केवल (only)" क्लू तुरंत स्थान पर बैठाएं; अलग-अलग ऊर्ध्वाधर कॉलम रखें' },
        formulaChip: { en: '"Only X" = 2nd End | Dual Ladder', hi: '"केवल X" = छोर से 2nd | दोहरी सीढ़ी' },
        targetSectionId: 'mod-3-comparison-ranking',
        targetPyqTypeId: 'type-3-comparison',
        tone: 'sky',
      },
      {
        id: 'f4',
        step: 'TYPE 4',
        trigger: { en: 'Floor & 2D Floor-Flat Matrix (4×2 / 4×3)', hi: 'मंजिल एवं 2D मंजिल-फ़्लैट मैट्रिक्स' },
        action: { en: 'Fix numbered floors (`7→1`) & Flats (`1..3` W→E); run parallel Case 1 / Case 2', hi: 'मंजिल (`7→1`) व फ़्लैट (`1..3` प→पू) फिक्स करें; समानांतर केस चलाएं' },
        formulaChip: { en: 'Floors Fixed | NW = +Flr, −Flat', hi: 'मंजिल फिक्स | NW = ऊपर+बायाँ' },
        targetSectionId: 'mod-4-floor-flat',
        targetPyqTypeId: 'type-4-floor-flat',
        tone: 'violet',
      },
      {
        id: 'f5',
        step: 'TYPE 5',
        trigger: { en: 'Vertical Box Stack & Parcel Cities', hi: 'बॉक्स स्टैक व पार्सल गंतव्य पहेली' },
        action: { en: 'NEVER fix 1–8 first! Chain relative floating blocks; check `"More than 4"` extreme', hi: 'पहले `1–8` न लिखें! सापेक्ष ब्लॉक जोड़ें व "4 से अधिक" छोर नियम लगाएं' },
        formulaChip: { en: 'No Fixed # | >4 of 7 = Top & Bot', hi: 'बिना नंबर चेन | 7 में >4 = शीर्ष-तल' },
        targetSectionId: 'mod-5-box-stack',
        targetPyqTypeId: 'type-5-box-stack',
        tone: 'saffron',
      },
    ],
  },
  decisionMatrix: {
    title: {
      en: 'Exam-Hall Puzzle Decision Matrix (Spot Clues → Pick Fastest Structure)',
      hi: 'एग्ज़ाम-हॉल पहेली निर्णय मैट्रिक्स (संकेत पहचानें → सबसे तेज़ तालिका चुनें)',
    },
    rows: [
      {
        trigger: {
          en: 'Puzzle contains Days (`Mon–Sun`), Months, or Dates alongside Persons',
          hi: 'पहेली में व्यक्तियों के साथ दिन (`सोम–रवि`), माह या तिथियाँ दी हों',
        },
        firstCheck: {
          en: 'ALWAYS use `Dates → Months → Days` as the fixed base column so consecutive blocks snap cleanly!',
          hi: 'हमेशा `तिथि → माह → दिन` को ही आधार कॉलम बनाएं ताकि लगातार 2–4 दिनों के ब्लॉक तुरंत फिट हों!',
        },
        avoid: {
          en: 'Never make Persons the base column when Days or Dates are present!',
          hi: 'दिन या तारीख होने पर कभी भी व्यक्तियों को मुख्य कॉलम न बनाएं!',
        },
      },
      {
        trigger: {
          en: 'Floor vs Box puzzle (7 floors vs 7–8 boxes stacked vertically)',
          hi: 'मंजिल पहेली बनाम बॉक्स पहेली (दोनों ऊर्ध्वाधर हैं, पर हल अलग!)',
        },
        firstCheck: {
          en: 'Floors: write fixed `7..1` first. Boxes: do NOT write `1..8` — chain relative floating blocks!',
          hi: 'मंजिल में `7..1` नंबर पहले लिखें; बॉक्स में बिना नंबर लिखे सापेक्ष ब्लॉक जोड़ें!',
        },
        avoid: {
          en: 'Locking fixed numbers `1..8` prematurely in a pure Box stack makes simple blocks look ambiguous.',
          hi: 'बॉक्स पहेली में पहले `1..8` लिखने से सापेक्ष ब्लॉक `[H _ _ A B]` बैठने में उलझन होती है।',
        },
      },
      {
        trigger: {
          en: 'Clue allows 2 branches (e.g. `[F=3, E=2]` or `[F=6, E=5]`)',
          hi: 'जब कोई प्रमुख क्लू दो जगह संभव दिखे (जैसे `F=3,E=2` या `F=6,E=5`)',
        },
        firstCheck: {
          en: 'Immediately draw 2 parallel columns side-by-side (`Case 1 | Case 2`) and cross out the invalid one (`✗`).',
          hi: 'तुरंत बगल-बगल 2 कॉलम (`केस 1 | केस 2`) बनाएं और जो नियम तोड़े उसे काट दें (`✗`)!',
        },
        avoid: {
          en: 'Never try to hold Case 2 in your head or erase inside a single crowded table!',
          hi: 'दूसरा केस दिमाग में रखकर एक ही कॉलम में काट-पीठ न करें!',
        },
      },
      {
        trigger: {
          en: '7-Box stack says `"More than 4 boxes between A and R"`',
          hi: '7-बॉक्स में कहा जाए `"A व R के बीच 4 से अधिक बॉक्स हैं"`',
        },
        firstCheck: {
          en: '`> 4` out of `7` means `5` boxes between ⇒ `A` and `R` MUST be Top (`1`) and Bottom (`7`)!',
          hi: '`7` में `4 से अधिक` = `5` बॉक्स बीच में ⇒ `A` व `R` पक्का शीर्ष (`1`) व तल (`7`) पर होंगे!',
        },
        avoid: {
          en: 'Testing `A` or `R` on middle slots `2..6` is mathematically impossible!',
          hi: 'बीच की किसी भी स्थिति (`2..6`) को टेस्ट करने में समय न गँवाएं!',
        },
      },
    ],
  },
  trapAlerts: [
    {
      title: { en: 'Trap 1: Making Persons the Base When Days/Dates Exist', hi: 'जाल 1: दिन होने पर भी व्यक्तियों को आधार कॉलम बनाना' },
      detail: {
        en: 'If you list `P, Q, R, S, T, U, V` as rows instead of `Mon → Sun`, consecutive day clues (`Q teaches Maths the day before Physics`) become invisible!',
        hi: 'यदि `Mon–Sun` के बजाय `P, Q, R...` की पंक्तियाँ बना लीं, तो "ठीक पहले दिन" वाले क्लू सीधे सेट नहीं हो पाते!',
      },
    },
    {
      title: { en: 'Trap 2: "2 Floors Below" vs "2 Boxes Between"', hi: 'जाल 2: "दो मंजिल नीचे" बनाम "बीच में दो बॉक्स"' },
      detail: {
        en: '`"Parvez lives two floors below Nargis"` means `Nargis (4) − 2 = Parvez (2)` (**1 floor gap** between them). `"2 boxes between B and G"` means `B _ _ G` (**2 boxes gap**, `3` positions apart)!',
        hi: '"दो मंजिल नीचे" = `4 − 2 = 2` (बीच में **1** मंजिल), जबकि "बीच में 2 बॉक्स" = `B _ _ G` (**3** स्थान की दूरी)!',
      },
    },
    {
      title: { en: 'Trap 3: 2D Floor-Flat Compass vs Same-Flat', hi: 'जाल 3: 2D फ़्लोर-फ़्लैट में दिशा (NW/SW) बनाम ठीक नीचे' },
      detail: {
        en: '`North/South` without East/West (`Amar lives North of Yuvi`) means **same Flat column** (`Flat 3`), whereas `Northwest/Southwest` (`Varun NW of Charlie`) means **higher/lower floor AND shifted Flat column**!',
        hi: 'केवल `उत्तर/दक्षिण` एक ही फ़्लैट कॉलम में होते हैं, जबकि `उत्तर-पश्चिम (NW)` / `दक्षिण-पश्चिम (SW)` में मंजिल के साथ फ़्लैट नंबर भी बदलता है!',
      },
    },
    {
      title: { en: 'Trap 4: Alphabetical Non-Adjacency Blind Spots', hi: 'जाल 4: वर्णमाला असन्निकटता (`A✗B .. G✗H`) की अनदेखी' },
      detail: {
        en: 'In non-adjacent box puzzles, `C` cannot touch `B` OR `D`! Write all 7 forbidden pairs (`A✗B, B✗C, C✗D, D✗E, E✗F, F✗G, G✗H`) visibly beside your column before placing `E`.',
        hi: '`C` न तो `B` को छू सकता है न `D` को! प्रश्न शुरू करते ही सभी 7 वर्जित जोड़े (`A✗B..G✗H`) ऊपर लिख लें।',
      },
    },
  ],
  sections: [
    {
      id: 'mod-1-column-method',
      number: '12.1',
      shortLabel: '12.1 Column Method',
      pyqTypeId: 'type-1-linking',
      title: {
        en: 'Module 1: The 5 Puzzle Categories & Column Method Golden Rules',
        hi: 'मॉड्यूल 1: पहेली के 5 प्रकार एवं कॉलम / तालिका विधि के स्वर्णिम नियम',
      },
      summaryTag: {
        en: 'Base Priority (`Dates→Months→Days→Floors→Persons`) • Left ✗ vs Right ✓ Split • Parallel Branching',
        hi: 'आधार प्राथमिकता क्रम • बायाँ निषेध बनाम दायाँ पक्का कॉलम • समानांतर केस ब्रांचिंग व ब्लॉक एंकरिंग',
      },
      boardCards: [
        {
          id: 'c12-1-1',
          title: {
            en: '1. The 4 Golden Rules of the Column / Table Method',
            hi: '1. कॉलम / सारणी विधि (Column Method) के 4 स्वर्णिम नियम',
          },
          formula: {
            en: 'Base Priority: Dates → Months → Days → Floors → Persons  |  Left = Negative (✗) | Right = Positive (✓)',
            hi: 'आधार क्रम: तिथि → माह → दिन → मंजिल → व्यक्ति  |  बायाँ = निषेध (✗) | दायाँ = पक्का (✓)',
          },
          points: [
            {
              en: '**Rule 1 — Base Column Priority**: Always make the naturally ordered / sequential variable (`Dates → Months → Days → Floors → Persons`) your fixed central column! Only make `Persons` the base when NO ordered scale exists.',
              hi: '**नियम 1 — आधार कॉलम प्राथमिकता**: हमेशा प्राकृतिक क्रम वाले चर (`तिथि → माह → दिन → मंजिल → व्यक्ति`) को ही मुख्य कॉलम बनाएं। व्यक्ति कॉलम तभी बनाएं जब दिन/मंजिल न हों।',
            },
            {
              en: '**Rule 2 — Positive vs Negative Clue Split**: Write **Positive / Definite clues** (`जो condition favor में है`) on the **Right-Hand Side** of the base column, and **Negative / Elimination clues** (`जो favor में नहीं है`) on the **Left-Hand Side** (`✗ Green, ✗ IV`) so you never re-read the paragraph!',
              hi: '**नियम 2 — सकारात्मक व नकारात्मक विभाजन**: पक्के सकारात्मक क्लू मुख्य कॉलम के **दाईं ओर** और नकारात्मक (`✗ हरा, ✗ कक्षा IV`) **बाईं ओर** लिखें ताकि दोबारा पैराग्राफ न पढ़ना पड़े।',
            },
            {
              en: '**Rule 3 — Parallel Case Branching**: Whenever a key clue allows 2 placements (like Floor `2` or `6`), immediately draw 2 side-by-side columns and cross out (`✗`) whichever branch breaks a rule.',
              hi: '**नियम 3 — समानांतर केस ब्रांचिंग**: दो संभावनाएं आते ही बगल में दूसरा कॉलम खोलें — गलत केस अपने-आप कट जाएगा।',
            },
            {
              en: '**Rule 4 — Side-Box Block Anchoring**: Collect floating relative blocks (like `[A — E — F(3) — OFF]` or `[F — 2 gap — C]`) in a side box before dropping them into the main table.',
              hi: '**नियम 4 — साइड-बॉक्स ब्लॉक एंकरिंग**: लगातार जुड़ने वाले छोटे ब्लॉक अलग साइड बॉक्स में जोड़कर फिर मुख्य तालिका में फिट करें।',
            },
          ],
        },
      ],
    },
    {
      id: 'mod-2-linking-grouping',
      number: '12.2',
      shortLabel: '12.2 Linking & Group',
      pyqTypeId: 'type-1-linking',
      title: {
        en: 'Module 2: Linking / Scheduling Puzzles & Grouping (Cars / Bungalows / Families)',
        hi: 'मॉड्यूल 2: मिलान / समय-सारणी पहेली एवं समूह वर्गीकरण (कार, बंगले, परिवार)',
      },
      summaryTag: {
        en: 'Persons vs Days Base • OFF-Day 4-Day Super-Block • Closed Pair Groups & 1-Girl-Per-Group Quota',
        hi: 'दिन आधार + अवकाश सुपर-ब्लॉक • बंद 2-सदस्यीय जोड़े • कार/बंगला में महिला व परिवार कोटा',
      },
      boardCards: [
        {
          id: 'c12-2-1',
          title: {
            en: '1. Linking Strategy: Left-Side Negative Elimination & OFF-Day Super-Block',
            hi: '1. मिलान रणनीति: बाईं ओर निषेध निष्कासन और अवकाश-दिन सुपर-ब्लॉक',
          },
          formula: {
            en: 'A immediately before E + F(3h) just before OFF + 2 days between A & OFF  ⇒  [A — E — F(3) — OFF]',
            hi: 'E से ठीक पहले A + OFF से ठीक पहले F(3h) + A व OFF के बीच 2 दिन  ⇒  [A — E — F(3) — OFF]',
          },
          points: [
            {
              en: '**Negative Split Example**: With 7 friends `{M,V,K,D,T,J,R}`, once `J=V`, `R=III`, `M=VIII`, `D=VI` are filled, writing `K (✗ VII, IV)` and `T (✗ IV)` on the Left immediately leaves ONLY `V` eligible for `Class IV` and `T` for `Green`!',
              hi: '**निषेध कटाई उदाहरण**: दाईं ओर पक्के मान भरने के बाद बाईं ओर `K (✗ VII, IV)` व `T (✗ IV)` लिखते ही कक्षा `IV` के लिए सिर्फ `V` व रंग `हरा` के लिए सिर्फ `T` बचता है!',
            },
            {
              en: '**Days Base + Consecutive Blocks**: Fix `Mon → Sun` first; 2-day consecutive blocks like `[S(Eco) → U]` and `[Q(Math) → Physics]` only fit into single empty pairs (`Wed–Thu` and `Sat–Sun`).',
              hi: '**दिन आधार + लगातार ब्लॉक**: `सोम → रवि` में `[S(Eco) → U]` व `[Q(Math) → Physics]` जैसे 2-दिन ब्लॉक केवल एक-एक खाली जोड़े (`बुध–गुरु` व `शनि–रवि`) में ही बैठते हैं।',
            },
            {
              en: '**OFF-Day Super-Block**: Testing `Mon–Thu`, `Tue–Fri`, `Wed–Sat` for `[A — E — F(3) — OFF]` immediately locks `Tue–Fri` because `Sun = ½ hr` and `D(2) ✗ Mon` fail the other two!',
              hi: '**अवकाश सुपर-ब्लॉक**: `[A — E — F(3) — OFF]` केवल `मंगल–शुक्र` पर ही सही बैठता है क्योंकि `रवि = ½ घंटा` और `D(2) ✗ सोम` बाकी दोनों स्थितियां काट देते हैं!',
            },
          ],
        },
        {
          id: 'c12-2-2',
          title: {
            en: '2. Grouping Strategy: Closed Groups, Gender Quotas & Multi-Family Rules',
            hi: '2. समूह वर्गीकरण रणनीति: बंद समूह, महिला कोटा व बहु-परिवार नियम',
          },
          formula: {
            en: 'Total 7 across 3 Groups (min 2 each) = {2, 2, 3}  |  Total 8 across 3 Cars = {2, 3, 3}',
            hi: '3 समूहों में 7 व्यक्ति (न्यूनतम 2 प्रति समूह) = {2, 2, 3}  |  3 कारों में 8 व्यक्ति = {2, 3, 3}',
          },
          points: [
            {
              en: '**Closed 2-Member Group First**: Clues like `"T travels ONLY with Q in Car B"` or `"W lives in Y with ONLY P"` permanently seal Group B / Bungalow Y with 2 members (including its 1 woman!).',
              hi: '**बंद 2-सदस्य समूह**: `"T केवल Q के साथ कार B में"` या `"W केवल P के साथ Y में"` सुनते ही वह समूह 2 लोगों पर सील हो जाता है!',
            },
            {
              en: '**Exclusion Funnel**: Once `B` is closed, `"D and W do not travel in Car C"` forces both straight into `Car A`! Similarly, `"R & L ✗ X"` forces `{M, R, L}` into `Z` and `{K, B}` into `X`.',
              hi: '**निष्कासन फ़नल**: एक समूह बंद होते ही दूसरे समूह के लिए मना किए गए सभी सदस्य (`D, W ✗ C`) स्वतः तीसरे समूह (`Car A`) में गिर जाते हैं!',
            },
            {
              en: '**Multi-Family Gender Balance**: Build the 3 mini family trees (`X, Y, Z`) FIRST (`4M + 4F`), then assign Cars using `"1 Female + 1 Male minimum per car"` and `"No two from same family together"`.',
              hi: '**बहु-परिवार कार नियम**: पहले तीनों परिवार ट्री (`X, Y, Z`) बनाएं, फिर `"हर कार में ≥1 पुरुष व ≥1 महिला"` और `"समान परिवार अलग कार में"` नियम से कारें भरें।',
            },
          ],
        },
      ],
    },
    {
      id: 'mod-3-comparison-ranking',
      number: '12.3',
      shortLabel: '12.3 Comparison',
      pyqTypeId: 'type-3-comparison',
      title: {
        en: 'Module 3: Comparison & Multi-Attribute Ranking Puzzles',
        hi: 'मॉड्यूल 3: तुलनात्मक एवं बहु-चर रैंकिंग पहेलियाँ (ऊँचाई, भार, आयु, समय)',
      },
      summaryTag: {
        en: 'The "Only" Anchor Trick • Numeric Scale Splitting • Dual-Attribute Tie-Breaker ("Tallest ≠ Youngest")',
        hi: '"केवल (Only)" शब्द एंकर ट्रिक • संख्यात्मक पैमाना विभाजन • दोहरी सीढ़ी ("सबसे लंबा ≠ सबसे छोटा")',
      },
      boardCards: [
        {
          id: 'c12-3-1',
          title: {
            en: '1. Instant Anchor Locks for "Only" & Multi-Variable Ladders',
            hi: '1. "केवल (Only)" वाक्यांश व दो-चर ऊर्ध्वाधर सीढ़ी नियम',
          },
          formula: {
            en: '"Taller than ONLY k persons" = Rank (N − k)  |  "Lighter than k ONLY" = Rank (k + 1)',
            hi: '"केवल k से बड़ा" = नीचे से (k+1)वाँ  |  "केवल k से छोटा" = ऊपर से (k+1)वाँ',
          },
          points: [
            {
              en: '**Read `"Only"` Carefully**: In `6` students, `"T is taller than only P"` locks `5: T > 6: P`. `"P is lighter than S only"` locks `1: S > 2: P`. `"Q is heavier than only T & V"` locks `4: Q` above `{5, 6}`!',
              hi: '**`"केवल (Only)"` शब्द की शक्ति**: 6 छात्रों में `"T केवल P से लंबा"` ⇒ `5: T, 6: P`; `"P केवल S से हल्का"` ⇒ `1: S, 2: P`; `"Q केवल T व V से भारी"` ⇒ `4: Q` और नीचे `5, 6` पर `T, V`!',
            },
            {
              en: '**Numeric Midpoint Split**: Fixing `A = 30` out of `{10, 20, 30, 40, 50, 60}` splits the scale cleanly into `2` slots below (`E=10 < D=20 < 30`) and `3` slots above (`40 < 50 < 60`).',
              hi: '**मध्य बिंदु विभाजन**: `A = 30` लॉक होते ही `{10, 20}` नीचे (`E < D`) और `{40, 50, 60}` ऊपर की 3 सीटों में अलग बंट जाते हैं!',
            },
            {
              en: '**Cross-Variable Tie Breaker**: In 2-attribute puzzles (`Height` vs `Weight` or `Height` vs `Age`), ALWAYS draw two numbered columns side by side and solve the more constrained column first to unlock `"Tallest ≠ Heaviest"` or `"Tallest ≠ Youngest"`.',
              hi: '**दो-चर टाई ब्रेकर**: ऊँचाई और आयु/भार के दो कॉलम बगल में बनाएं — पहले ज्यादा पक्की वाली सूची भरकर `"सबसे लंबा ≠ सबसे छोटा"` से शीर्ष स्थान की टाई तोड़ें!',
            },
          ],
        },
      ],
    },
    {
      id: 'mod-4-floor-flat',
      number: '12.4',
      shortLabel: '12.4 Floor & Flat',
      pyqTypeId: 'type-4-floor-flat',
      title: {
        en: 'Module 4: Single-Tower Floor & 2D Floor-Flat Matrix Puzzles',
        hi: 'मॉड्यूल 4: एकल-टावर मंजिल एवं 2D मंजिल-फ़्लैट मैट्रिक्स पहेलियाँ',
      },
      summaryTag: {
        en: 'Fixed Floor Column (7→1) • Parallel Case Cancellation • 4×2 Flat Parity • 4×3 2D Compass Grid',
        hi: 'फिक्स्ड मंजिल कॉलम (7→1) • समानांतर केस कटाई • 4×2 सम-विषम फ़्लैट • 4×3 2D दिशा ग्रिड',
      },
      boardCards: [
        {
          id: 'c12-4-1',
          title: {
            en: '1. Floor Tower Branching & 2D Floor-Flat Compass Rules',
            hi: '1. मंजिल टावर ब्रांचिंग व 2D फ़्लैट दिशा नियम',
          },
          formula: {
            en: '2D Grid: North = +Floor  |  South = −Floor  |  East = +Flat (Flat 1→2→3)  |  West = −Flat',
            hi: '2D ग्रिड: उत्तर = ऊँची मंजिल | दक्षिण = निचली मंजिल | पूर्व = दायाँ फ़्लैट (1→2→3) | पश्चिम = बायाँ फ़्लैट',
          },
          points: [
            {
              en: '**Single-Tower Floor Rule**: Write Floors `7` (Top) down to `1` (Ground). Even/Odd constraints (`C ✗ odd`) and adjacent blocks (`[F immediately above E]` with `F ✗ 2, 7`) reduce cases to just 2 branches — test both side by side!',
              hi: '**एकल-टावर नियम**: ऊपर से नीचे `7→1` लिखें। सम-विषम शर्त व `[F ठीक ऊपर E]` जैसे ब्लॉक से बचे दोनों केस साथ चलाकर गलत केस तुरंत काट दें।',
            },
            {
              en: '**2D Floor-Flat Parity (`4 × 2`)**: When a puzzle gives `Flat 1 (left)` & `Flat 2 (right)` with `"lives in even flat"` / `"same flat number"`, build a `4×2` grid and lock all Flat-2 clues first (`Parvez 2,2`, `Usman 3,2`, `Nadeem 1,2`).',
              hi: '**2D मंजिल-फ़्लैट (`4 × 2`)**: ग्रिड बनाकर पहले एक साइड के सभी निश्चित फ़्लैट (`2-2, 3-2, 1-2`) लॉक करें, जिससे बाकी क्लू 1D स्तंभ बन जाते हैं!',
            },
            {
              en: '**2D Compass (`4 × 3` West-to-East)**: `Amar North of Yuvi & South of Manish` forms a 3-floor vertical column inside ONE Flat (`Manish → Amar → Yuvi`), while `Balram West of Yuvi & North of Waqar` shifts columns horizontally and pins Floor `1`!',
              hi: '**2D दिशा (`4 × 3` ग्रिड)**: केवल `उत्तर/दक्षिण` एक ही फ़्लैट कॉलम में ऊर्ध्वाधर चेन (`Manish→Amar→Yuvi`) बनाते हैं, जबकि `पश्चिम/उत्तर-पश्चिम (NW)` दूसरे फ़्लैट कॉलम को जोड़ते हैं!',
            },
          ],
        },
      ],
    },
    {
      id: 'mod-5-box-stack',
      number: '12.5',
      shortLabel: '12.5 Box Stack',
      pyqTypeId: 'type-5-box-stack',
      title: {
        en: 'Module 5: Vertical Box Stacking, Parcel Cities & Alphabetical Non-Adjacency',
        hi: 'मॉड्यूल 5: ऊर्ध्वाधर बॉक्स स्टैक, पार्सल गंतव्य और वर्णमाला असन्निकटता',
      },
      summaryTag: {
        en: 'Never Fix Numbers 1–8 First • Relative Floating Span • >4 Gap in 7 Boxes = Top & Bottom • A✗B..G✗H',
        hi: 'पहले नंबर 1–8 न लिखें • सापेक्ष ब्लॉक चेन • 7 में >4 अंतर = शीर्ष व तल • वर्जित जोड़े A✗B..G✗H',
      },
      boardCards: [
        {
          id: 'c12-5-1',
          title: {
            en: '1. Why Box Puzzles Differ from Floor Puzzles + 3 High-Yield Tricks',
            hi: '1. बॉक्स पहेली मंजिल पहेली से अलग क्यों है + 3 मुख्य ट्रिक्स',
          },
          formula: {
            en: 'Box Rule: Chain Relative Gaps First (`D _ _ _ _ C G` = 7 boxes!) — NEVER fix 1..8 prematurely!',
            hi: 'बॉक्स नियम: पहले सापेक्ष अंतर जोड़ें (`D _ _ _ _ C G` = 7 बॉक्स!) — पहले से `1..8` नंबर न लिखें!',
          },
          points: [
            {
              en: '**Trick 1 — Floating Span + Symmetry Count**: In an 8-box stack, `[C immediately above G]` + `[4 between D & G]` already spans **7 of 8 slots** (`D _ _ _ _ C G`). Then `"boxes between A & G = boxes between H & B"` (`n = 3`) snaps `[H _ _ A B]` around the top!',
              hi: '**ट्रिक 1 — सापेक्ष स्पैन + सममिति**: `[C ठीक ऊपर G]` व `[D–G के बीच 4]` अकेले ही 8 में से **7 स्थान** (`D _ _ _ _ C G`) भर देते हैं, फिर `A(3)G = H(3)B` से पूरा स्टैक बंद हो जाता है!',
            },
            {
              en: '**Trick 2 — Extreme Gap Lock (7 Boxes)**: `"More than 4 boxes between A and R"` means at least `5` boxes sit between them — out of `7` total boxes, that forces **`A` & `R` to Top (`1`) and Bottom (`7`)** immediately!',
              hi: '**ट्रिक 2 — छोर अंतर लॉक (7 बॉक्स)**: `"A व R के बीच 4 से अधिक"` अर्थात बीच में `5` बॉक्स ⇒ कुल `7` में से दोनों पक्का **शीर्ष (`1`) व तल (`7`)** पर होंगे!',
            },
            {
              en: '**Trick 3 — Alphabetical Non-Adjacency**: Immediately jot down the `7` forbidden adjacent pairs: `A✗B, B✗C, C✗D, D✗E, E✗F, F✗G, G✗H`. Testing `E` at `pos 7` wraps `[C — E — G]` at `6, 7, 8` cleanly!',
              hi: '**ट्रिक 3 — वर्णमाला निषेध**: पहले ही `7` वर्जित जोड़े (`A✗B, B✗C, C✗D, D✗E, E✗F, F✗G, G✗H`) लिख लें — इससे गलत स्थान सेकंडों में कट जाते हैं!',
            },
          ],
          trap: {
            en: 'Notice `[A _ _ _ B]` means `3` boxes between `A` & `B`, NOT `B` is 3 places below `A`! Count gap blanks (`_`) carefully.',
            hi: '`3` बॉक्स बीच में होने पर `3` खाली डिब्बे (`_ _ _`) गिनें, यानी दूरी `4` कदम होती है!',
          },
        },
      ],
    },
  ],
  typeWiseGroups: [
    {
      typeId: 'type-1-linking',
      typeNumber: 1,
      title: {
        en: 'Type 1: Linking & Scheduling Puzzles (Class, Colour, Days & OFF-Day)',
        hi: 'टाइप 1: मिलान एवं समय-सारणी पहेली (कक्षा, रंग, दिन व अवकाश दिवस)',
      },
      conceptHint: {
        en: 'Use Days as fixed base when days exist; put negative exclusions (✗) on the Left of the column',
        hi: 'दिन दिए हों तो दिन (Mon–Sun) को आधार बनाएं; नकारात्मक शर्तें (✗) कॉलम के बाईं ओर लिखें',
      },
      questionIds: ['q1', 'q2', 'q3'],
    },
    {
      typeId: 'type-2-grouping',
      typeNumber: 2,
      title: {
        en: 'Type 2: Grouping / Classification Puzzles (Cars, Families & Bungalows)',
        hi: 'टाइप 2: समूह / वर्गीकरण पहेली (कारें, परिवार व बंगले)',
      },
      conceptHint: {
        en: 'Lock 2-member closed groups ("only with X") first; enforce Min-Max count & 1-woman-per-group quota',
        hi: 'बंद 2-सदस्यीय समूह पहले लॉक करें; फिर प्रत्येक समूह का न्यूनतम आकार व महिला कोटा मिलाएं',
      },
      questionIds: ['q4', 'q5', 'q6'],
    },
    {
      typeId: 'type-3-comparison',
      typeNumber: 3,
      title: {
        en: 'Type 3: Comparison & Multi-Attribute Ranking Puzzles',
        hi: 'टाइप 3: तुलनात्मक एवं बहु-चर रैंकिंग पहेली (ऊँचाई, भार, समय व आयु)',
      },
      conceptHint: {
        en: 'Anchor "only" statements immediately; draw parallel vertical ladders for 2-variable tie-breakers',
        hi: '"केवल (only)" वाक्यांश सबसे पहले बैठाएं; दो गुणों वाले प्रश्नों में दो ऊर्ध्वाधर सीढ़ियाँ साथ रखें',
      },
      questionIds: ['q7', 'q8', 'q9'],
    },
    {
      typeId: 'type-4-floor-flat',
      typeNumber: 4,
      title: {
        en: 'Type 4: Floor Tower & 2D Floor-Flat Matrix Puzzles',
        hi: 'टाइप 4: मंजिल एवं 2D मंजिल-फ़्लैट मैट्रिक्स पहेली',
      },
      conceptHint: {
        en: 'Write Floors top-to-bottom; branch dual cases in parallel columns & use 2D compass (NW/SW/N/W)',
        hi: 'मंजिलें ऊपर से नीचे लिखें; 2 केस साथ चलाएं व 2D ग्रिड में N/S (समान फ़्लैट) व NW/SW पहचानें',
      },
      questionIds: ['q10', 'q11', 'q12'],
    },
    {
      typeId: 'type-5-box-stack',
      typeNumber: 5,
      title: {
        en: 'Type 5: Vertical Box Stacking, Parcel Cities & Alphabetical Non-Adjacency',
        hi: 'टाइप 5: ऊर्ध्वाधर बॉक्स स्टैक, पार्सल शहर व वर्णमाला असन्निकटता',
      },
      conceptHint: {
        en: 'Chain floating relative blocks without fixed 1–8 numbers first; list A✗B..G✗H forbidden pairs',
        hi: 'पहले 1–8 नंबर लिखे बिना सापेक्ष ब्लॉक चेन जोड़ें; वर्णमाला पहेली में सभी 7 वर्जित जोड़े लिखें',
      },
      questionIds: ['q13', 'q14', 'q15'],
    },
  ],
  pyqBank: [
    {
      id: 'q1',
      examTag: 'Puzzle Concept • Type 3A (Negative Split)',
      level: 'level1_basic',
      question: {
        en: 'Seven friends M, V, K, D, T, J and R study in Classes III to IX and like Yellow, Sky-blue, Red, White, Black, Green and Violet (not in same order). J likes Red and studies in V. R likes Violet and studies in III. M studies in VIII and likes neither Green nor Yellow. K likes White and studies in neither VII nor IV. D studies in VI and likes Black. T doesn\'t study in IV. V doesn\'t like Green.\nWhich colour does M like and in which class does K study?',
        hi: 'सात मित्र M, V, K, D, T, J और R कक्षा III से IX में पढ़ते हैं और उन्हें पीला, आसमानी, लाल, सफेद, काला, हरा और बैंगनी रंग पसंद हैं। J को लाल पसंद है और V में पढ़ता है। R को बैंगनी पसंद है और III में पढ़ता है। M कक्षा VIII में है और उसे न हरा न पीला पसंद है। K को सफेद पसंद है और वह न VII न IV में पढ़ता है। D कक्षा VI में है और काला पसंद है। T कक्षा IV में नहीं है। V को हरा पसंद नहीं है।\nM को कौन-सा रंग पसंद है और K किस कक्षा में पढ़ता है?',
      },
      options: {
        en: ['Yellow and Class VII', 'Sky-blue and Class IX', 'Green and Class IX', 'Sky-blue and Class IV'],
        hi: ['पीला और कक्षा VII', 'आसमानी और कक्षा IX', 'हरा और कक्षा IX', 'आसमानी और कक्षा IV'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Linking Puzzle — Left-Side Negative Split', hi: 'मिलान पहेली — बाईं ओर निषेध निष्कासन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Column Method', hi: 'विधि 1: बेसिक कॉलम विधि' },
            steps: {
              en: '1. List Persons `M, V, K, D, T, J, R` in the base column.\n2. Right side (Positive): `J → Red → V`, `R → Violet → III`, `M → VIII`, `K → White`, `D → Black → VI`.\n3. Left side (Negative): `M (✗ Green, Yellow)`, `K (✗ VII, IV)`, `T (✗ IV)`, `V (✗ Green)`.\n4. Remaining classes `{IV, VII, IX}` for `{V, K, T}`: since `K ✗ IV, VII` → **`K = IX`**; `T ✗ IV` → **`T = VII`**; leaving **`V = IV`**.\n5. Remaining colours `{Yellow, Sky-blue, Green}` for `{M, V, T}`: `M ✗ Green, Yellow` → **`M = Sky-blue`**; `V ✗ Green` → **`V = Yellow`**, **`T = Green`**.\n6. Answer: **`M = Sky-blue` and `K = Class IX`**!',
              hi: '1. मुख्य कॉलम में `M, V, K, D, T, J, R` लिखें।\n2. दाईं ओर पक्के मान: `J → लाल → V`, `R → बैंगनी → III`, `M → VIII`, `K → सफेद`, `D → काला → VI`।\n3. बाईं ओर निषेध: `M (✗ हरा, पीला)`, `K (✗ VII, IV)`, `T (✗ IV)`, `V (✗ हरा)`।\n4. बची कक्षाएं `{IV, VII, IX}`: `K ✗ VII, IV` ⇒ **`K = IX`**; `T ✗ IV` ⇒ **`T = VII`**; **`V = IV`**।\n5. बचे रंग `{पीला, आसमानी, हरा}`: `M ✗ हरा, पीला` ⇒ **`M = आसमानी`**; `V ✗ हरा` ⇒ **`V = पीला`**, **`T = हरा`**।\n6. उत्तर: **`आसमानी और कक्षा IX`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Left-Exclusion Funnel', hi: 'विधि 2: बायाँ-निषेध फ़नल ट्रिक' },
            steps: {
              en: 'Left markers `K ✗ VII, IV` + `T ✗ IV` leave `V` as the ONLY eligible slot for `Class IV`, and `M ✗ Green` + `V ✗ Green` leave `T` as the ONLY slot for `Green` — solving the table without re-reading!',
              hi: 'बाईं ओर `K ✗ VII, IV` व `T ✗ IV` लिखते ही `IV` केवल `V` के लिए और `हरा` केवल `T` के लिए बचता है — बिना पैराग्राफ दुबारा पढ़े हल!',
            },
          },
        ],
        trap: {
          en: 'Don\'t hunt back through the paragraph for negative clues like `V doesn\'t like Green` — always jot them on the Left of the person\'s row on first read!',
          hi: 'नकारात्मक शर्तों को पैराग्राफ में दोबारा ढूँढने के बजाय पहली ही बार में व्यक्ति के बाईं ओर `✗` लिख लें!',
        },
        takeaway: {
          en: '`M-Sky-blue-VIII | V-Yellow-IV | K-White-IX | D-Black-VI | T-Green-VII | J-Red-V | R-Violet-III`.',
          hi: '`M-आसमानी-VIII | V-पीला-IV | K-सफेद-IX | D-काला-VI | T-हरा-VII | J-लाल-V | R-बैंगनी-III`।',
        },
      },
    },
    {
      id: 'q2',
      examTag: 'Puzzle Concept • Type 3A (Days Base)',
      level: 'level2_mod',
      question: {
        en: 'Seven professors P, Q, R, S, T, U and V teach Physics, Chemistry, Biology, English, Mathematics, Economics and Geography, one day each from Monday to Sunday. R teaches Biology on Friday. Q teaches Mathematics on the day previous to Physics. V teaches on Sunday but not Chemistry or English. S teaches Economics on the day previous to U. P teaches Geography on Tuesday. T does not teach English.\nWho teaches on Thursday and which subject?',
        hi: 'P, Q, R, S, T, U और V सात प्रोफेसर सोमवार से रविवार तक भिन्न दिन भौतिक, रसायन, जीव विज्ञान, अंग्रेजी, गणित, अर्थशास्त्र और भूगोल पढ़ाते हैं। शुक्रवार को R जीव विज्ञान पढ़ाता है। भौतिक विज्ञान के पूर्व दिन Q गणित पढ़ाते हैं। V रविवार को पढ़ाते हैं पर रसायन या अंग्रेजी नहीं। U के पूर्व दिन S अर्थशास्त्र पढ़ाते हैं। मंगलवार को P भूगोल पढ़ाते हैं। T अंग्रेजी नहीं पढ़ाते।\nगुरुवार को कौन और कौन-सा विषय पढ़ाते हैं?',
      },
      options: {
        en: ['T — Chemistry', 'S — Economics', 'U — English', 'V — Physics'],
        hi: ['T — रसायन विज्ञान', 'S — अर्थशास्त्र', 'U — अंग्रेजी', 'V — भौतिक विज्ञान'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Days-Indexed Schedule Puzzle', hi: 'दिन-आधारित समय-सारणी पहेली' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Day-Column Method', hi: 'विधि 1: दिन-कॉलम विधि' },
            steps: {
              en: '1. Fix Days `Mon → Sun` as the base column.\n2. Anchors: `Tue → P (Geography)`, `Fri → R (Biology)`, `Sun → V (✗ Chemistry, English)`.\n3. Consecutive block `[S (Economics) followed by U]` needs 2 blank consecutive days → only **`Wed: S (Eco)` & `Thu: U`** fit!\n4. Consecutive block `[Q (Maths) followed by Physics]` needs 2 consecutive blank subject slots (`Sat` & `Sun`) → **`Sat: Q (Maths)`** & **`Sun: V (Physics)`**.\n5. Remaining person for `Mon` is `T`. Since `T ✗ English`, **`Thu: U (English)`** and **`Mon: T (Chemistry)`**!',
              hi: '1. मुख्य कॉलम में `सोम → रवि` लिखें।\n2. पक्के दिन: `मंगल → P (भूगोल)`, `शुक्र → R (जीव विज्ञान)`, `रवि → V (✗ रसायन, अंग्रेजी)`।\n3. लगातार ब्लॉक `[S (अर्थशास्त्र) के ठीक बाद U]` केवल **`बुध: S (अर्थशास्त्र)` व `गुरु: U`** में ही बैठ सकता है!\n4. लगातार विषय ब्लॉक `[Q (गणित) के ठीक बाद भौतिक]` केवल **`शनि: Q (गणित)` व `रवि: V (भौतिक)`** में ही आता है!\n5. सोमवार को `T` बचा: `T ✗ अंग्रेजी` ⇒ **`गुरु: U (अंग्रेजी)`** व **`सोम: T (रसायन)`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Consecutive-Block Snap', hi: 'विधि 2: लगातार-ब्लॉक स्नैप ट्रिक' },
            steps: {
              en: 'With `Mon–Sun` fixed, `[S→U]` has ONLY 1 open 2-day slot (`Wed–Thu`) and `[Q(Math)→Physics]` has ONLY 1 open 2-subject slot (`Sat–Sun`) — snapping the table shut in 15 seconds!',
              hi: '`सोम–रवि` फिक्स करते ही `[S→U]` के लिए सिर्फ `बुध–गुरु` और `[Q(गणित)→भौतिक]` के लिए सिर्फ `शनि–रवि` बचते हैं — पहेली तुरंत लॉक!',
            },
          },
        ],
        trap: {
          en: 'Never build the table by Professor names (`P, Q, R...`) — Days (`Mon → Sun`) MUST be the base column so `"previous day"` blocks drop right in!',
          hi: 'यदि प्रोफेसर के नामों को आधार कॉलम बना लिया तो `"पूर्व दिवस"` वाले ब्लॉक आसानी से नहीं बैठते!',
        },
        takeaway: {
          en: 'Mon: T(Chem) | Tue: P(Geog) | Wed: S(Eco) | Thu: U(Eng) | Fri: R(Bio) | Sat: Q(Math) | Sun: V(Phy).',
          hi: 'सोम: T(रसायन) | मंगल: P(भूगोल) | बुध: S(अर्थ) | गुरु: U(अंग्रेजी) | शुक्र: R(जीव) | शनि: Q(गणित) | रवि: V(भौतिक)।',
        },
      },
    },
    {
      id: 'q3',
      examTag: 'Puzzle Concept • Type 3A (OFF-Day & Durations)',
      level: 'level3_hard',
      question: {
        en: 'Six plays A, B, C, D, E and F are staged from Monday to Sunday with one OFF day. Durations are `½, 1, 1½, 2, 2½, 3` hrs. Sunday is not OFF and has a `½ hr` play. A is immediately before E. Two plays are staged between F (3 hrs) and C (`1½` hrs). OFF day is after E with two days between OFF and A. D (2 hrs) is not on Monday. Play immediately before OFF is 3 hrs. A is less than `2½` hrs.\nWhich day is OFF and what is Play E\'s duration?',
        hi: 'छह नाटक A, B, C, D, E व F सोमवार से रविवार खेले जाते हैं और एक दिन अवकाश है। अवधि `½, 1, 1½, 2, 2½, 3` घंटे हैं। रविवार अवकाश नहीं और उस दिन `½` घंटा का नाटक है। E से एकदम पहले A है। F (3 घंटे) और C (`1½` घंटे) के बीच दो नाटक हैं। अवकाश दिन E के बाद है व अवकाश तथा A के बीच दो दिन हैं। D (2 घंटे) सोमवार को नहीं है। अवकाश से ठीक पहले वाला नाटक 3 घंटे का है। A `2½` घंटे से कम है।\nअवकाश किस दिन है और नाटक E की अवधि कितनी है?',
      },
      options: {
        en: ['Thursday and 1 hour', 'Friday and 2½ hours', 'Saturday and 2½ hours', 'Friday and 1 hour'],
        hi: ['गुरुवार और 1 घंटा', 'शुक्रवार और 2½ घंटे', 'शनिवार और 2½ घंटे', 'शुक्रवार और 1 घंटा'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Scheduling Puzzle — OFF-Day Super-Block', hi: 'समय-सारणी — अवकाश दिवस सुपर-ब्लॉक' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Branching', hi: 'विधि 1: बेसिक केस जांच' },
            steps: {
              en: '1. Fuse 4-day block: `A` just before `E`, `OFF` after `E` with `2` days between `A` & `OFF` (so `E` + 1 play between them), and play right before `OFF` = `3 hrs` (`F`) ⇒ **`[A — E — F(3) — OFF]`**.\n2. `Sun = ½ hr` (not OFF). Test start of `[A—E—F—OFF]`:\n   • `A = Mon` → `OFF = Thu`; `2` plays between `F(Wed)` & `C(1½)` puts `C(1½)` on `Sun` (`✗` vs `½ hr`).\n   • `A = Wed` → `OFF = Sat`; `2` plays between `F(Fri)` & `C(1½)` puts `C` on `Tue`, leaving `Mon` & `Sun(½)` for `D(2)` (`D ✗ Mon` `✗`).\n   • **`A = Tue`** → `Wed = E`, `Thu = F(3)`, **`Fri = OFF`**, and **`Mon = C(1½)`** (`2` plays `A, E` between `C` & `F` ✓)!\n3. Remaining `Sat = D(2 hrs)` and `Sun = B(½ hr)`.\n4. Durations `{1, 2½}` for `A, E`: since `A < 2½`, **`A = 1 hr`** and **`E = 2½ hrs`**!',
              hi: '1. 4-दिन का ब्लॉक जोड़ें: `A` ठीक पहले `E`, `A–OFF` के बीच 2 दिन व `OFF` से ठीक पहले `3 घंटे` (`F`) ⇒ **`[A — E — F(3) — OFF]`**।\n2. `रवि = ½ घंटा`। ब्लॉक के 3 केस जांचें:\n   • `A = सोम` → `C(1½)` रविवार को चला जाएगा (`✗`)।\n   • `A = बुध` → `D(2)` सोमवार को मजबूर होगा (`✗`)।\n   • **`A = मंगल`** → `बुध = E`, `गुरु = F(3)`, **`शुक्र = OFF`**, व **`सोम = C(1½)`** (बीच में `A, E` दो नाटक ✓)!\n3. शेष **`शनि = D(2 घंटे)`** व **`रवि = B(½ घंटा)`**।\n4. अवधि `{1, 2½}` में `A < 2½` ⇒ `A = 1 घंटा` व **`E = 2½ घंटे`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Super-Block Anchor', hi: 'विधि 2: सुपर-ब्लॉक एंकर ट्रिक' },
            steps: {
              en: 'Lock **`[A — E — F(3) — OFF]`** in a side box first! Among the 3 possible positions (`Mon`, `Tue`, `Wed`), only **`Tue–Fri`** leaves `Sun = ½ hr` intact and avoids putting `D(2)` on `Mon`!',
              hi: 'साइड में **`[A — E — F(3) — OFF]`** लॉक करने पर केवल **`मंगल–शुक्र`** ही `रवि = ½` व `D ✗ सोम` दोनों शर्तों को बचाता है!',
            },
          },
        ],
        trap: {
          en: 'Remember an OFF day is NOT counted as a "play staged"! Between `Mon: C(1½)` and `Thu: F(3)` sit `2` plays (`A, E`) — whereas if `OFF` sat between two plays, `OFF` would NOT count as a play!',
          hi: 'अवकाश (`OFF`) को नाटक में नहीं गिना जाता — "दो नाटक बीच में" और "दो दिन बीच में" का बारीक अंतर हमेशा ध्यान रखें!',
        },
        takeaway: {
          en: 'Mon: C(1½) | Tue: A(1) | Wed: E(2½) | Thu: F(3) | Fri: OFF | Sat: D(2) | Sun: B(½).',
          hi: 'सोम: C(1½) | मंगल: A(1) | बुध: E(2½) | गुरु: F(3) | शुक्र: OFF | शनि: D(2) | रवि: B(½)।',
        },
      },
    },
    {
      id: 'q4',
      examTag: 'Puzzle Concept • Type 3B (3 Cars + Gender)',
      level: 'level1_basic',
      question: {
        en: 'M, T, J, R, D, W and Q are 7 friends travelling in 3 cars A, B and C (at least 2 in each car). There are 3 women, one in each car. T travels with ONLY his best friend Q (a woman) in Car B. M travels by Car A. D and W do not travel by Car C. J is not a woman whereas W is a woman.\nWho are the 3 women and which car does D travel in?',
        hi: 'M, T, J, R, D, W और Q सात मित्र A, B व C तीन कारों में सफर कर रहे हैं (प्रत्येक कार में कम से कम 2)। इनमें 3 महिलाएं हैं, प्रत्येक कार में एक-एक। T केवल अपनी महिला दोस्त Q के साथ कार B में सवारी करता है। M कार A में है। D तथा W कार C में नहीं जाते। J महिला नहीं है जबकि W महिला है।\nतीनों महिलाएं कौन हैं और D किस कार में सफर करता है?',
      },
      options: {
        en: ['W, Q, R and Car A', 'W, Q, J and Car C', 'M, Q, R and Car A', 'W, D, R and Car B'],
        hi: ['W, Q, R और कार A', 'W, Q, J और कार C', 'M, Q, R और कार A', 'W, D, R और कार B'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Grouping Puzzle — Closed Car & Gender Quota', hi: 'समूह पहेली — बंद कार व महिला कोटा' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Grouping Table', hi: 'विधि 1: बेसिक समूह तालिका' },
            steps: {
              en: '1. `Car B` has ONLY `△T` & `○Q` (sealed at `2` members; `1` woman `Q` placed).\n2. `M` is in `Car A`. Since `D` & `W(○)` do NOT travel in `Car C` (and `Car B` is closed), both **`D` and `W` MUST travel in `Car A`** (`M, D, W`).\n3. `Car A` already has its 1 woman (`○W`), so `△M` & `△D` are Male.\n4. Remaining `J(△)` & `R` go to **`Car C`**. Since `Car C` needs the 3rd woman and `J` is not a woman, **`○R` is a Woman**!\n5. Women = **`W, Q, R`** and `D` is in **`Car A`**!',
              hi: '1. `कार B` में केवल `△T` व `○Q` हैं (`2` लोग पर लॉक, 1 महिला `Q`)।\n2. `M` कार A में है। `D` व `W(○)` कार C में नहीं जाते और B बंद है → **`D` व `W` पक्का कार A** में हैं (`M, D, W`)।\n3. `कार A` की 1 महिला `○W` है, अतः `M` व `D` पुरुष (`△`) हैं।\n4. बचे `J(△)` व `R` **`कार C`** में गए: `J` पुरुष है, तो **`○R` कार C की महिला** होगी!\n5. महिलाएं = **`W, Q, R`** और `D` = **`कार A`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Closed-Group Funnel', hi: 'विधि 2: बंद-समूह फ़नल ट्रिक' },
            steps: {
              en: '`Car B = closed (T, Q)` + `D, W ✗ Car C` forces `D & W` straight into `Car A`, leaving `{J, R}` for `Car C` — locking all 3 women `{W, Q, R}` in 10 seconds!',
              hi: '`B` बंद होते ही `D, W ✗ C` दोनों को सीधे `कार A` में डाल देता है, जिससे `J, R` `कार C` में और `W, Q, R` तीनों महिलाएं तुरंत पक्की हो जाती हैं!',
            },
          },
        ],
        trap: {
          en: 'Don\'t assume `R` is male from the letter — each of the 3 cars MUST have 1 woman, and `J` is explicitly not a woman, forcing `R` to be Female!',
          hi: '`R` को नाम से पुरुष न मानें — हर कार में 1 महिला होना जरूरी है और `J` पुरुष होने से `R` पक्का महिला है!',
        },
        takeaway: {
          en: '`Car A: △M, △D, ○W | Car B: △T, ○Q | Car C: △J, ○R`.',
          hi: '`कार A: △M, △D, ○W | कार B: △T, ○Q | कार C: △J, ○R`।',
        },
      },
    },
    {
      id: 'q5',
      examTag: 'Puzzle Concept • Type 3B (3 Families × 3 Cars)',
      level: 'level3_hard',
      question: {
        en: 'Eight members A, B, C, D, E, F, G and H from 3 families X, Y, Z travel in 3 cars I, II, III. Four are females. Members of same family travel in different cars. Each car has at least 1 male & 1 female; each family has at least 2 members. A (family Y) travels in Car III. D is wife of E and they travel in Cars I & II respectively. H is son of B (wife of G), belonging to family Z. C is daughter of F (wife of A) and travels in Car II. G does not travel with F.\nWhich members travel together in Car I?',
        hi: 'तीन परिवार X, Y, Z के 8 सदस्य A, B, C, D, E, F, G और H तीन कार I, II, III में जाते हैं। 4 महिलाएं हैं। एक परिवार के सदस्य अलग-अलग कारों में बैठते हैं। हर कार में ≥1 पुरुष व ≥1 महिला है और हर परिवार में ≥2 सदस्य हैं। A (परिवार Y) कार III में है। D, E की पत्नी है और वे क्रमशः कार I व II में हैं। H, B (G की पत्नी) का पुत्र है और परिवार Z से है। C, F (A की पत्नी) की पुत्री है और कार II में है। G, F के साथ नहीं जाता।\nकार I में कौन-कौन से सदस्य सफर करते हैं?',
      },
      options: {
        en: ['E, C and G', 'D, F and H', 'A, B and F', 'D, G and H'],
        hi: ['E, C और G', 'D, F और H', 'A, B और F', 'D, G और H'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Grouping — 3 Families × 3 Cars × Gender Parity', hi: 'समूह — 3 परिवार × 3 कारें × लिंग समता' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Family Tree + Car Matrix', hi: 'विधि 1: परिवार ट्री + कार मैट्रिक्स' },
            steps: {
              en: '1. Build 3 Families: `Y = {△A + ○F, ○C}` (`3`), `Z = {○B + △G, △H}` (`3`), `X = {○D + △E}` (`2`). Females = `D, F, C, B (4)`; Males = `E, A, G, H (4)` ✓.\n2. Fixed Cars: `D(X) → I`, `E(X) → II`, `C(Y) → II`, `A(Y) → III`.\n3. `F(Y)` cannot share with `C(II)` or `A(III)` → **`F → Car I`**.\n4. Family `Z` (`○B, △G, △H`) puts 1 member in each car (`I, II, III`). Since `Car III` currently has ONLY `△A` (Male), `Car III` needs a Female from `Z` → **`○B → Car III`**!\n5. Since `G ✗ F` (`Car I`), **`△G → Car II`**, leaving **`△H → Car I`**!\n6. Car I = **`D, F and H`** (`2F + 1M` ✓)!',
              hi: '1. 3 परिवार बनाएं: `Y = {△A + ○F, ○C}`, `Z = {○B + △G, △H}`, `X = {○D + △E}` (4 महिला व 4 पुरुष)।\n2. पक्की कारें: `D → I`, `E → II`, `C → II`, `A → III`।\n3. `F` (परिवार Y) `C(II)` या `A(III)` के साथ नहीं जा सकती → **`F → कार I`**।\n4. परिवार `Z` के तीनों `{○B, △G, △H}` एक-एक कार में जाएंगे: `कार III` में केवल `△A` है, अतः वहाँ महिला चाहिए → **`○B → कार III`**!\n5. `G`, `F(कार I)` के साथ नहीं है → **`△G → कार II`**, अतः **`△H → कार I`**!\n6. कार I = **`D, F और H`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Car-III Gender Bottleneck', hi: 'विधि 2: कार-III लिंग बॉटलनेक ट्रिक' },
            steps: {
              en: 'Car III has only `△A`, and Family `Z` must place one of `{○B, △G, △H}` in each car. Thus Car III\'s mandatory Female MUST be `○B`, forcing `△G → II` (`G ✗ I`) and `△H → I`!',
              hi: '`कार III` में अकेला पुरुष `△A` होने से परिवार `Z` की इकलौती महिला `○B` पक्का कार III में जाएगी — फिर `G ✗ I` से `G → II` और `H → I` लॉक!',
            },
          },
        ],
        trap: {
          en: 'Don\'t ignore `"Each car has at least 1 male & 1 female"` — that single condition is what separates `B` (`Car III`) from `G` and `H`!',
          hi: '"प्रत्येक कार में ≥1 पुरुष व ≥1 महिला" शर्त के बिना `B, G, H` तय नहीं होते — इसे हमेशा चेक करें!',
        },
        takeaway: {
          en: '`Car I: D, F, H | Car II: E, C, G | Car III: A, B`.',
          hi: '`कार I: D, F, H | कार II: E, C, G | कार III: A, B`।',
        },
      },
    },
    {
      id: 'q6',
      examTag: 'Puzzle Concept • Type 3B (3 Bungalows × Fruits)',
      level: 'level2_mod',
      question: {
        en: 'Seven friends R, M, K, P, L, W and B live in 3 Bungalows X, Y, Z (2 or 3 per bungalow) and like Apple, Fig, Watermelon, Orange, Grapes, Pineapple and Mango. Three girls live one in each bungalow. W likes Orange and lives in Y with ONLY P. M lives in Z and likes Fig. Those in X like neither Apple nor Grapes. R and L do not live in X. K is a fast friend of R and she doesn\'t like Watermelon. L likes Pineapple. No girl likes Orange and one girl likes Apple. R doesn\'t like Grapes.\nWho likes Grapes and which bungalow does R live in?',
        hi: 'सात मित्र R, M, K, P, L, W और B तीन बंगलों X, Y व Z में रहते हैं (प्रति बंगला 2 या 3 व्यक्ति) और सेब, अंजीर, तरबूज, संतरा, अंगूर, अनानास व आम पसंद करते हैं। इनमें 3 लड़कियाँ हैं (प्रत्येक बंगले में एक)। W को संतरा पसंद है और केवल P के साथ Y में रहता है। M, Z में है और अंजीर पसंद करता है। X वालों को न सेब न अंगूर पसंद है। R व L, X में नहीं रहते। K, R की सहेली है और तरबूज पसंद नहीं करती। L को अनानास पसंद है। किसी लड़की को संतरा पसंद नहीं और एक को सेब पसंद है। R को अंगूर पसंद नहीं है।\nअंगूर किसे पसंद है और R किस बंगले में रहता है?',
      },
      options: {
        en: ['K likes Grapes; R in Bungalow X', 'P likes Grapes; R in Bungalow Z', 'R likes Grapes; P in Bungalow Y', 'P likes Apple; R in Bungalow Z'],
        hi: ['K को अंगूर; R बंगला X में', 'P को अंगूर; R बंगला Z में', 'R को अंगूर; P बंगला Y में', 'P को सेब; R बंगला Z में'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Grouping — 3 Bungalows × 7 Fruits × Girl Quota', hi: 'समूह — 3 बंगले × 7 फल × लड़की कोटा' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Partition + Fruit Negatives', hi: 'विधि 1: बंगला विभाजन + फल निषेध' },
            steps: {
              en: '1. `W(Orange)` lives in `Y` with ONLY `P` (2 persons). Since no girl likes Orange, **`△W` = Boy** & **`○P` = Girl of Y**.\n2. `M(Fig)`, `R`, `L(Pineapple)` all avoid `X` (and `Y` is sealed) → **`M, R, L` live in `Z`** (3 persons), leaving **`K, B` in `X`** (2 persons).\n3. `K` ("she") is **`○K` = Girl of X** (`△B` = Boy).\n4. Unassigned fruits `{Apple, Grapes, Mango, Watermelon}`: `X` (`K, B`) likes neither Apple nor Grapes, and `K ✗ Watermelon` → **`K = Mango`**, **`B = Watermelon`**.\n5. Remaining `{Apple, Grapes}` go to `P` & `R`. Since `R ✗ Grapes`, **`R = Apple`** (`○R` = Girl of Z!) and **`P = Grapes`**!',
              hi: '1. `W(संतरा)` केवल `P` के साथ `Y` में है (`2` लोग)। कोई लड़की संतरा नहीं पसंद करती ⇒ **`△W` लड़का** व **`○P` लड़की**।\n2. `M(अंजीर)`, `R`, `L(अनानास)` तीनों `X` में नहीं हैं व `Y` भरा है → **`M, R, L` = बंगला Z**, तथा **`K, B` = बंगला X**।\n3. `K` ("वह तरबूज पसंद नहीं करती") = **`○K` (X की लड़की)** व `△B` लड़का।\n4. बचे फल `{सेब, अंगूर, आम, तरबूज}`: `X` में सेब-अंगूर निषेध व `K ✗ तरबूज` ⇒ **`K = आम`**, **`B = तरबूज`**।\n5. बचे `{सेब, अंगूर}` में `R ✗ अंगूर` ⇒ **`R = सेब`** (`○R` Z की लड़की) व **`P = अंगूर`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Instant 2-2-3 Partition', hi: 'विधि 2: 2-2-3 त्वरित विभाजन' },
            steps: {
              en: '`Y: W,P` (sealed) + `R,L ✗ X` splits all 7 people in 10 seconds (`Y:2 | Z:3 | X:2`), and `X ✗ Apple, Grapes` instantly traps `{Apple, Grapes}` between `P` & `R`!',
              hi: '`Y(W,P)` सील होते ही `R,L ✗ X` से `Z(M,R,L)` और `X(K,B)` 10 सेकंड में बन जाते हैं; फिर `R ✗ अंगूर` सीधे `P=अंगूर, R=सेब` तय कर देता है!',
            },
          },
        ],
        trap: {
          en: 'Remember `"K is a fast friend of R and she doesn\'t like Watermelon"` establishes `K`\'s gender (`○K`) as the girl of Bungalow `X`!',
          hi: '`K` के लिए स्त्रीलिंग (`she / करती है`) से `X` की लड़की `K` सिद्ध होती है और `Z` में लड़की के लिए `R` लॉक होती है!',
        },
        takeaway: {
          en: '`X: ○K(Mango), △B(Watermelon) | Y: △W(Orange), ○P(Grapes) | Z: △M(Fig), ○R(Apple), △L(Pineapple)`.',
          hi: '`X: K(आम), B(तरबूज) | Y: W(संतरा), P(अंगूर) | Z: M(अंजीर), R(सेब), L(अनानास)`।',
        },
      },
    },
    {
      id: 'q7',
      examTag: 'Puzzle Concept • Type 3C (Height & Weight)',
      level: 'level1_basic',
      question: {
        en: 'P, Q, R, S, T and V are 6 students of different heights and weights. The tallest is not the heaviest. T is taller than only P and lighter than R. Q is taller than S and P, and heavier than only T and V. P is lighter than S only. T is heavier than V. S is taller than V and Q is not the tallest.\nWho is the tallest and who is the heaviest respectively?',
        hi: 'P, Q, R, S, T और V छह छात्रों की लंबाई व वजन अलग-अलग हैं। सबसे लंबा सबसे भारी नहीं है। T केवल P से लंबा है और R से हल्का है। Q, S व P से लंबा है और केवल T व V से भारी है। P केवल S से हल्का है। T, V से भारी है। S, V से लंबा है और Q सबसे लंबा नहीं है।\nक्रमशः सबसे लंबा और सबसे भारी कौन है?',
      },
      options: {
        en: ['Q and S', 'R and P', 'R and S', 'S and R'],
        hi: ['Q और S', 'R और P', 'R और S', 'S और R'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Comparison — 2-Variable Height & Weight', hi: 'तुलनात्मक — 2-चर ऊँचाई व वजन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Dual Vertical Ladders', hi: 'विधि 1: दोहरी ऊर्ध्वाधर सीढ़ी' },
            steps: {
              en: '1. **Height (`1..6`)**: `"T taller than only P"` → `5: T, 6: P`. `"Q > S > V"` and `"Q not tallest"` → **`1: R`**, `2: Q`, `3: S`, `4: V` (`R > Q > S > V > T > P`).\n2. **Weight (`1..6`)**: `"P lighter than S only"` → **`1: S`**, `2: P`. `"Q heavier than only T & V"` and `"T > V"` → `4: Q`, `5: T`, `6: V`. Remaining slot `3` = `R` (`S > P > R > Q > T > V`).\n3. Check `"Tallest (R) ≠ Heaviest (S)"` ✓ → Tallest = **`R`**, Heaviest = **`S`**!',
              hi: '1. **ऊँचाई (`1..6`)**: `"T केवल P से लंबा"` ⇒ `5: T, 6: P`। `"Q > S > V"` व `"Q सबसे लंबा नहीं"` ⇒ **`1: R`**, `2: Q, 3: S, 4: V` (`R > Q > S > V > T > P`)।\n2. **वजन (`1..6`)**: `"P केवल S से हल्का"` ⇒ **`1: S`**, `2: P`। `"Q केवल T व V से भारी"` व `"T > V"` ⇒ `4: Q, 5: T, 6: V`, व `3: R` (`S > P > R > Q > T > V`)।\n3. `"सबसे लंबा (R) ≠ सबसे भारी (S)"` ✓ → **`R और S`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: "Only" Anchor Lock', hi: 'विधि 2: "केवल (Only)" एंकर शॉर्टकट' },
            steps: {
              en: 'Lock all 3 `"only"` phrases first: `5: T > 6: P` (Height), `1: S > 2: P` (Weight), `4: Q > {T, V}` (Weight) — 5 of 6 positions lock in 10 seconds!',
              hi: 'तीनों `"केवल"` वाक्यांश पहले बैठाएं: ऊँचाई `5:T, 6:P` तथा वजन `1:S, 2:P` व `4:Q` — एक बार में दोनों सूचियाँ खुल जाती हैं!',
            },
          },
        ],
        trap: {
          en: 'Notice the difference between `"lighter than S only"` (`1: S, 2: P`) and `"taller than only P"` (`5: T, 6: P`) — `"only"` before the name vs after changes top vs bottom!',
          hi: '`"केवल P से लंबा"` (नीचे से 2nd) और `"केवल S से हल्का"` (ऊपर से 2nd) के बीच शब्द-क्रम का अंतर ध्यान से पढ़ें!',
        },
        takeaway: {
          en: 'Height: `R > Q > S > V > T > P` | Weight: `S > P > R > Q > T > V`.',
          hi: 'ऊँचाई: `R > Q > S > V > T > P` | वजन: `S > P > R > Q > T > V`।',
        },
      },
    },
    {
      id: 'q8',
      examTag: 'Puzzle Concept • Type 3C (Numeric Time Scale)',
      level: 'level1_basic',
      question: {
        en: 'Six friends A, B, C, D, E and F take different times (multiples of 10 min, from 10 to 60 min) to reach office. D takes more time than E but less than A. A reaches in 30 minutes. B takes less time than only F.\nWho takes exactly 40 minutes to reach office?',
        hi: 'छह मित्र A, B, C, D, E और F कार्यालय पहुंचने में 10 से 60 मिनट (10 के गुणक) तक अलग-अलग समय लेते हैं। D को E से ज्यादा लेकिन A से कम समय लगता है। A 30 मिनट में पहुंचता है। B को केवल F से कम समय लगता है।\n40 मिनट में कार्यालय कौन पहुंचता है?',
      },
      options: {
        en: ['D', 'B', 'C', 'E'],
        hi: ['D', 'B', 'C', 'E'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Numeric Time Scale Ranking', hi: 'संख्यात्मक समय क्रम पहेली' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Scale Slot', hi: 'विधि 1: बेसिक स्लॉट विधि' },
            steps: {
              en: '1. Fixed slots: `10, 20, 30, 40, 50, 60`. Fix **`A = 30`**.\n2. `E < D < A (30)`: only `10` & `20` sit below `30` → **`E = 10`**, **`D = 20`**.\n3. `"B takes less time than only F"` → **`F = 60`**, **`B = 50`**, leaving **`C = 40`**!',
              hi: '1. स्लॉट: `10, 20, 30, 40, 50, 60`। **`A = 30`** रखें।\n2. `E < D < 30` ⇒ **`E = 10`**, **`D = 20`**।\n3. `"B केवल F से कम"` ⇒ **`F = 60`**, **`B = 50`**, अतः शेष **`C = 40`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Midpoint Split', hi: 'विधि 2: मध्य-बिंदु विभाजन' },
            steps: {
              en: '`30` splits the 6-slot scale into `2` below (`E < D`) and `3` above (`C < B < F`), locking `C = 40` immediately!',
              hi: '`A=30` पैमाने को नीचे 2 (`E, D`) और ऊपर 3 (`C, B, F`) में बाँटकर `C = 40` तुरंत लॉक कर देता है!',
            },
          },
        ],
        trap: {
          en: '`"Less time than only F"` means `B` is 2nd from the TOP (`50` min), NOT 2nd from the bottom!',
          hi: '`"केवल F से कम समय"` का अर्थ `B` ऊपर से दूसरा (`50` मिनट) है, नीचे से दूसरा नहीं!',
        },
        takeaway: {
          en: 'Order: `10:E < 20:D < 30:A < 40:C < 50:B < 60:F`.',
          hi: 'क्रम: `10:E < 20:D < 30:A < 40:C < 50:B < 60:F`।',
        },
      },
    },
    {
      id: 'q9',
      examTag: 'Puzzle Concept • Type 3C (Height & Age)',
      level: 'level2_mod',
      question: {
        en: 'Five men Anuj, Kunal, Sourav, Rahul and Harish have different heights and ages. The tallest is not the youngest. Kunal is older than only Harish. Sourav is older than Rahul but shorter than him. Only one person is taller than Rahul. Anuj is the shortest while younger than only Sourav and Rahul. Only two men are shorter than Sourav.\nWho is the tallest and who is the oldest respectively?',
        hi: 'अनुज, कुणाल, सौरभ, राहुल और हरीश पांच पुरुष हैं। जो कद में सबसे लंबा है वह उम्र में सबसे छोटा नहीं है। कुणाल उम्र में सिर्फ हरीश से बड़ा है। सौरभ उम्र में राहुल से बड़ा लेकिन कद में छोटा है। कद में राहुल से केवल एक व्यक्ति लंबा है। अनुज का कद सबसे कम है जबकि उम्र में सिर्फ सौरभ और राहुल से छोटा है। केवल दो पुरुष कद में सौरभ से छोटे हैं।\nक्रमशः सबसे लंबा और उम्र में सबसे बड़ा कौन है?',
      },
      options: {
        en: ['Rahul and Sourav', 'Harish and Rahul', 'Kunal and Sourav', 'Kunal and Rahul'],
        hi: ['राहुल और सौरभ', 'हरीश और राहुल', 'कुणाल और सौरभ', 'कुणाल और राहुल'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Comparison — Height vs Age Tie-Breaker', hi: 'तुलनात्मक — कद बनाम आयु टाई-ब्रेकर' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Solve Age Then Break Height Tie', hi: 'विधि 1: पहले आयु हल कर कद टाई तोड़ें' },
            steps: {
              en: '1. **Age (`1..5`)**: `Kunal older than only Harish` → `4: Kunal, 5: Harish`. `Anuj younger than only Sourav & Rahul` → `3: Anuj`. Since `Sourav > Rahul` → **`1: Sourav > 2: Rahul > 3: Anuj > 4: Kunal > 5: Harish`**.\n2. **Height (`1..5`)**: `Only 1 taller than Rahul` → `2: Rahul`; `Only 2 shorter than Sourav` → `3: Sourav`; `Anuj shortest` → `5: Anuj`.\n3. Remaining `{1, 4}` go to `Kunal` & `Harish`: since **Harish is the youngest (Age #5)** and **tallest ≠ youngest**, Harish CANNOT be #1 → **`1: Kunal`** and `4: Harish`!\n4. Tallest = **`Kunal`**, Oldest = **`Sourav`**!',
              hi: '1. **आयु (`1..5`)**: `कुणाल सिर्फ हरीश से बड़ा` ⇒ `4: कुणाल, 5: हरीश`। `अनुज सिर्फ सौरभ व राहुल से छोटा` ⇒ `3: अनुज`। `सौरभ > राहुल` ⇒ **`1: सौरभ > 2: राहुल > 3: अनुज > 4: कुणाल > 5: हरीश`**।\n2. **कद (`1..5`)**: `2: राहुल`, `3: सौरभ`, `5: अनुज`।\n3. बचे `{1, 4}` पर `कुणाल` व `हरीश`: चूँकि `हरीश` सबसे छोटा (आयु #5) है और सबसे लंबा ≠ सबसे छोटा, अतः **`1: कुणाल`**, `4: हरीश`!\n4. उत्तर: **`कुणाल और सौरभ`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Age-First Tie Breaker', hi: 'विधि 2: आयु-पहली टाई ट्रिक' },
            steps: {
              en: 'Solve Age completely first (`S > R > A > K > H`), spotting `Harish = youngest` (`#5`), which instantly blocks `Harish` from Height `#1` and locks `Kunal` at `#1`!',
              hi: 'पहले आयु सूची (`S > R > A > K > H`) बनाते ही `हरीश = सबसे छोटा` मिलता है — जिससे कद `#1` स्वतः `कुणाल` के लिए लॉक हो जाता है!',
            },
          },
        ],
        trap: {
          en: 'Don\'t stop before applying `"The tallest is not the youngest"` — without checking Age `#5`, `{Kunal, Harish}` looks ambiguous on Height!',
          hi: '"सबसे लंबा सबसे छोटा नहीं" शर्त लगाए बिना `{कुणाल, हरीश}` के बीच कद की टाई नहीं टूटती!',
        },
        takeaway: {
          en: 'Height: `Kunal > Rahul > Sourav > Harish > Anuj` | Age: `Sourav > Rahul > Anuj > Kunal > Harish`.',
          hi: 'कद: `कुणाल > राहुल > सौरभ > हरीश > अनुज` | आयु: `सौरभ > राहुल > अनुज > कुणाल > हरीश`।',
        },
      },
    },
    {
      id: 'q10',
      examTag: 'Puzzle Concept • Type 3D (7-Floor Tower)',
      level: 'level2_mod',
      question: {
        en: 'A building has 7 floors numbered 1 to 7 (ground = 1, top = 7). Seven people A, B, C, D, E, F and G live on one floor each. A lives on the 4th floor. E lives immediately below F. F does not live on the 2nd or 7th floor. C does not live on an odd floor. B does not live immediately above or below C. D does not live on the topmost floor. G does not live on any floor below E.\nWho lives on the 7th floor and who on the 5th floor?',
        hi: 'एक बिल्डिंग में 1 से 7 मंजिलें हैं (भूतल = 1, शीर्ष = 7)। A, B, C, D, E, F व G में से प्रत्येक एक मंजिल पर रहता है। A चौथी मंजिल पर है। E, F के ठीक नीचे रहता है। F दूसरी या सातवीं मंजिल पर नहीं है। C किसी विषम मंजिल पर नहीं है। B, C के ठीक ऊपर या नीचे नहीं है। D सबसे ऊपरी मंजिल पर नहीं है। G, E से नीचे किसी भी मंजिल पर नहीं रहता।\n7वीं और 5वीं मंजिल पर क्रमशः कौन रहते हैं?',
      },
      options: {
        en: ['C (7th) and D (5th)', 'G (7th) and D (5th)', 'G (7th) and C (5th)', 'D (7th) and F (5th)'],
        hi: ['C (7वीं) और D (5वीं)', 'G (7वीं) और D (5वीं)', 'G (7वीं) और C (5वीं)', 'D (7वीं) और F (5वीं)'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Floor Puzzle — 2-Case Parallel Branching', hi: 'मंजिल पहेली — 2-केस समानांतर जांच' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Parallel Case Columns', hi: 'विधि 1: समानांतर केस कॉलम' },
            steps: {
              en: '1. Fix Floors `7 → 1` and place **`4: A`**. `C` (even, `≠ 4`) can only be `6` or `2`.\n2. `[F immediately above E]` with `F ✗ 2, 7` allows ONLY two pairs: `(3, 2)` or `(6, 5)`.\n   • **Case 2 (`F=6, E=5`)**: `C` = `2`. `B` cannot touch `C(2)` (`✗ 3, 1`) → `B = 7`, leaving `{3, 1}` for `D, G`. Both `3` & `1` are below `E(5)`, violating `"G not below E"` `✗`!\n   • **Case 1 (`F=3, E=2`)**: `C` = `6`. `B` cannot touch `C(6)` (`✗ 7, 5`) → **`B = 1`**. Since `D ✗ 7` → **`D = 5`**, **`G = 7`** (above `E` ✓)!\n3. Order `7→1`: `7: G | 6: C | 5: D | 4: A | 3: F | 2: E | 1: B` → **`G (7th) and D (5th)`**!',
              hi: '1. मंजिल `7 → 1` लिखकर **`4: A`** रखें। `C` (सम संख्या, `≠ 4`) के लिए केवल `6` या `2` बचे।\n2. `[F ठीक ऊपर E]` (`F ✗ 2, 7`) के दो केस:\n   • **केस 2 (`F=6, E=5`)**: `C=2`, `B=7` (`3,1` निषेध), और बचे `D, G` को `3, 1` मिलता है — पर `G`, `E(5)` से नीचे नहीं रह सकता `✗`!\n   • **केस 1 (`F=3, E=2`)**: `C=6`, `B=1` (`7,5` निषेध), `D ✗ 7` ⇒ **`D=5`** व **`G=7`** ✓!\n3. क्रम `7→1`: `7:G, 6:C, 5:D, 4:A, 3:F, 2:E, 1:B` → **`G (7वीं) व D (5वीं)`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Immediate Case-2 Kill', hi: 'विधि 2: तुरंत केस-2 कटाई ट्रिक' },
            steps: {
              en: 'As soon as `(F=6, E=5)` puts `C=2` and forces `B=7`, notice ZERO floors remain above `E(5)` for `G` — killing Case 2 in 5 seconds!',
              hi: '`(F=6, E=5)` में `C=2` से `B=7` होते ही `E(5)` के ऊपर `G` के लिए कोई मंजिल नहीं बचती — केस 2 तुरंत खत्म!',
            },
          },
        ],
        trap: {
          en: 'Notice `"G does not live on any floor below E"` simply means **`G` lives above `E`** (anywhere above, not necessarily immediately above)!',
          hi: '"G, E से नीचे किसी मंजिल पर नहीं है" का अर्थ `G`, `E` से ऊपर कहीं भी रह सकता है (`ठीक ऊपर` जरूरी नहीं)!',
        },
        takeaway: {
          en: 'Floors `7→1`: `7:G | 6:C | 5:D | 4:A | 3:F | 2:E | 1:B`.',
          hi: 'मंजिल `7→1`: `7:G | 6:C | 5:D | 4:A | 3:F | 2:E | 1:B`।',
        },
      },
    },
    {
      id: 'q11',
      examTag: 'Puzzle Concept • Type 3D (4×2 Floor-Flat)',
      level: 'level2_mod',
      question: {
        en: 'Eight persons Ahmed, Parvez, Sameer, Nargis, Nadeem, Shirazi, Usman and Mishra live on 4 floors (`1` bottom to `4` top), with 2 flats per floor: Flat 1 (left) and Flat 2 (right). Sameer lives 1 floor above Parvez. Shirazi lives with Parvez who lives 2 floors below Nargis. Parvez lives on the 2nd floor in an even-numbered flat. Nadeem lives in Flat 2 of Floor 1. Usman lives on Floor 3 but not in Flat 1. Mishra does not live on Floor 4 but lives in Flat 1. Ahmed and Sameer live in Flat 1 on different floors.\nWho lives in Flat 1 of Floor 4 and Flat 1 of Floor 1 respectively?',
        hi: 'आठ व्यक्ति अहमद, परवेज़, समीर, नरगिस, नदीम, शिराज़ी, उस्मान और मिश्रा 4 मंजिलों (`1` से `4`) पर रहते हैं, जहाँ हर मंजिल पर 2 फ़्लैट हैं: फ़्लैट 1 (बायाँ) व फ़्लैट 2 (दायाँ)। समीर, परवेज़ से 1 मंजिल ऊपर रहता है। शिराज़ी, परवेज़ के साथ रहता है जो नरगिस से 2 मंजिल नीचे है। परवेज़ दूसरी मंजिल के सम-संख्या वाले फ़्लैट में रहता है। नदीम पहली मंजिल के फ़्लैट 2 में है। उस्मान तीसरी मंजिल पर है पर फ़्लैट 1 में नहीं। मिश्रा चौथी मंजिल पर नहीं पर फ़्लैट 1 में है। अहमद व समीर अलग मंजिलों पर फ़्लैट 1 में हैं।\nक्रमशः चौथी मंजिल के फ़्लैट 1 और पहली मंजिल के फ़्लैट 1 में कौन रहते हैं?',
      },
      options: {
        en: ['Nargis and Nadeem', 'Sameer and Shirazi', 'Ahmed and Mishra', 'Ahmed and Nadeem'],
        hi: ['नरगिस और नदीम', 'समीर और शिराज़ी', 'अहमद और मिश्रा', 'अहमद और नदीम'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: '2D Matrix — 4 Floors × 2 Flats', hi: '2D मैट्रिक्स — 4 मंजिल × 2 फ़्लैट' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: 4×2 Grid Fill', hi: 'विधि 1: 4×2 ग्रिड विधि' },
            steps: {
              en: '1. Draw a `4×2` grid (`Floors 4..1` × `Flat 1 | Flat 2`).\n2. Lock direct flats: `Parvez = (2, Flat 2)`, `Shirazi = (2, Flat 1)`, `Nadeem = (1, Flat 2)`, `Usman = (3, Flat 2)`.\n3. `Sameer` is 1 floor above `Parvez` (`Floor 3`) & in Flat 1 → **`Sameer = (3, Flat 1)`**.\n4. `Ahmed` is in Flat 1 (only `4, Flat 1` is open above!) → **`Ahmed = (4, Flat 1)`**, forcing `Mishra` (`Flat 1`, not Floor 4) → **`Mishra = (1, Flat 1)`**.\n5. `Parvez` (`Floor 2`) is 2 floors below `Nargis` (`Floor 4`) → **`Nargis = (4, Flat 2)`**.\n6. Answer: **`Ahmed and Mishra`**!',
              hi: '1. `4×2` ग्रिड बनाएं (`मंजिल 4..1` × `फ़्लैट 1 | फ़्लैट 2`)।\n2. पक्के फ़्लैट भरें: `परवेज़ = (2,2)`, `शिराज़ी = (2,1)`, `नदीम = (1,2)`, `उस्मान = (3,2)`।\n3. `समीर` परवेज़ से 1 मंजिल ऊपर (`मंजिल 3`) व फ़्लैट 1 में → **`समीर = (3,1)`**।\n4. `अहमद` फ़्लैट 1 में → केवल **`(4,1)`** खाली है, और `मिश्रा` (`फ़्लैट 1`, मंजिल 4 नहीं) → **`मिश्रा = (1,1)`**।\n5. `परवेज़` (`2`) से 2 मंजिल ऊपर `नरगिस` → **`नरगिस = (4,2)`**।\n6. उत्तर: **`अहमद और मिश्रा`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Right-Column Lock First', hi: 'विधि 2: दायाँ-कॉलम लॉक ट्रिक' },
            steps: {
              en: '`Nadeem(1,2)`, `Parvez(2,2)`, and `Usman(3,2)` immediately fill 3 of 4 Flat-2 slots, collapsing the remaining clues into a simple 1D Flat-1 column!',
              hi: '`नदीम(1,2)`, `परवेज़(2,2)` व `उस्मान(3,2)` से फ़्लैट-2 की 3 सीटें भरते ही फ़्लैट-1 एक सरल 1D कॉलम बन जाता है!',
            },
          },
        ],
        trap: {
          en: '`"Two floors below"` means `Floor 4 − 2 = Floor 2` (`1` floor between them), NOT `2` empty floors between them!',
          hi: '"2 मंजिल नीचे" का अर्थ `4 − 2 = 2` (बीच में केवल `1` मंजिल) होता है!',
        },
        takeaway: {
          en: '4: Ahmed|Nargis | 3: Sameer|Usman | 2: Shirazi|Parvez | 1: Mishra|Nadeem.',
          hi: '4: अहमद|नरगिस | 3: समीर|उस्मान | 2: शिराज़ी|परवेज़ | 1: मिश्रा|नदीम।',
        },
      },
    },
    {
      id: 'q12',
      examTag: 'Puzzle Concept • Type 3D (4×3 Compass Grid)',
      level: 'level3_hard',
      question: {
        en: '12 persons live on 4 floors (`1` bottom to `4` top), 3 flats per floor (`Flat-1, Flat-2, Flat-3` West to East). Varun lives Northwest of Charlie. Balram lives Southwest of Eshwar. Balram lives West of Yuvi and North of Waqar. Firoz lives below Zuber in the same flat number. Amar lives North of Yuvi and South of Manish. Daman and Zuber live on the same odd-numbered floor. Gautam lives above Varun (who is not on Floor 4).\nWho lives on Floor 4 Flat-2 and Floor 1 Flat-2 respectively?',
        hi: '12 व्यक्ति 4 मंजिलों (`1` से `4`) पर रहते हैं, जहाँ प्रति मंजिल पश्चिम से पूर्व 3 फ़्लैट (`फ़्लैट-1, फ़्लैट-2, फ़्लैट-3`) हैं। वरुण, चार्ली के उत्तर-पश्चिम में रहता है। बलराम, ईश्वर के दक्षिण-पश्चिम में रहता है। बलराम, युवी के पश्चिम और वकार के उत्तर में है। फ़िरोज़, ज़ुबैर के नीचे समान फ़्लैट नंबर में रहता है। अमर, युवी के उत्तर और मनीष के दक्षिण में है। दमन और ज़ुबैर एक ही विषम मंजिल पर हैं। गौतम, वरुण के ऊपर रहता है (वरुण चौथी मंजिल पर नहीं है)।\nक्रमशः मंजिल 4 के फ़्लैट-2 और मंजिल 1 के फ़्लैट-2 में कौन रहते हैं?',
      },
      options: {
        en: ['Gautam and Waqar', 'Eshwar and Firoz', 'Zuber and Varun', 'Manish and Charlie'],
        hi: ['गौतम और वकार', 'ईश्वर और फ़िरोज़', 'ज़ुबैर और वरुण', 'मनीष और चार्ली'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: '2D Compass Matrix — 4 Floors × 3 Flats', hi: '2D दिशा मैट्रिक्स — 4 मंजिल × 3 फ़्लैट' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Vertical + Compass Grid', hi: 'विधि 1: ऊर्ध्वाधर + दिशा ग्रिड' },
            steps: {
              en: '1. Vertical East column (`Flat 3`): `Manish (North of Amar)` → `Amar (North of Yuvi)` → `Yuvi` spans 3 floors (`4-3-2` or `3-2-1`).\n2. Since `Balram` is West of `Yuvi` AND North of `Waqar`, `Yuvi` cannot be Floor `1` → **`Manish(4,3) — Amar(3,3) — Yuvi(2,3)`**, **`Balram(2,1)`**, **`Waqar(1,1)`** (`Balram` SW of `Eshwar`).\n3. `"Daman & Zuber on same odd floor"`: Floor `1` has `Waqar` and Floor `3` has `Amar(3,3)` → **`Daman(3,1)`** & **`Zuber(3,2)`**!\n4. `Firoz` below `Zuber` (`Flat 2`): `Varun` (`≠ 4`) is **NW of Charlie** → **`Charlie(1,3)`**, **`Varun(2,2)`**, **`Firoz(1,2)`**.\n5. Floor `4`: `Balram(2,1)` is SW of `Eshwar` → **`Eshwar(4,2)`** & **`Gautam(4,1)`** (above `Varun` ✓)!\n6. Answer: **`Eshwar and Firoz`**!',
              hi: '1. ऊर्ध्वाधर श्रृंखला (`फ़्लैट 3`): `मनीष → अमर → युवी` (`3` मंजिलें)।\n2. `बलराम`, `युवी` के पश्चिम व `वकार` के उत्तर में है → `युवी` मंजिल `1` पर नहीं हो सकता → **`मनीष(4,3), अमर(3,3), युवी(2,3)`**, **`बलराम(2,1)`**, **`वकार(1,1)`**।\n3. `दमन व ज़ुबैर` एक ही विषम मंजिल पर: मंजिल `3` खाली है → **`दमन(3,1)`** व **`ज़ुबैर(3,2)`**।\n4. `वरुण` (`≠ 4`) `चार्ली` के उत्तर-पश्चिम (NW) में है → **`चार्ली(1,3)`**, **`वरुण(2,2)`**, और `ज़ुबैर` के नीचे **`फ़िरोज़(1,2)`**।\n5. `बलराम(2,1)`, `ईश्वर` के SW में है → **`ईश्वर(4,2)`** व **`गौतम(4,1)`**।\n6. उत्तर: **`ईश्वर और फ़िरोज़`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 3-Floor Chain + Odd-Floor Lock', hi: 'विधि 2: 3-मंजिल चेन व विषम-मंजिल लॉक' },
            steps: {
              en: 'Spotting the 3-floor chain `[Manish → Amar → Yuvi]` + `[Balram → Waqar]` + `[Charlie below Yuvi]` fills **Flat 3 completely** and leaves Floor 3 as the ONLY odd floor with 2 open flats for `Daman & Zuber`!',
              hi: '`[मनीष→अमर→युवी]` + `[बलराम→वकार]` + `[चार्ली]` से **फ़्लैट-3 पूरा भरता है** और `दमन-ज़ुबैर` के लिए केवल मंजिल `3` बचती है!',
            },
          },
        ],
        trap: {
          en: '`"North of Yuvi"` means strictly the **same Flat column** (`Flat 3`), whereas `"Northwest of Charlie"` shifts both up (`+Floor`) and left (`−Flat`)!',
          hi: '`"युवी के उत्तर"` = ठीक उसी फ़्लैट कॉलम (`फ़्लैट 3`) में ऊपर; `"चार्ली के NW"` = ऊपर + बाईं ओर के फ़्लैट में!',
        },
        takeaway: {
          en: '4: Gautam|Eshwar|Manish | 3: Daman|Zuber|Amar | 2: Balram|Varun|Yuvi | 1: Waqar|Firoz|Charlie.',
          hi: '4: गौतम|ईश्वर|मनीष | 3: दमन|ज़ुबैर|अमर | 2: बलराम|वरुण|युवी | 1: वकार|फ़िरोज़|चार्ली।',
        },
      },
    },
    {
      id: 'q13',
      examTag: 'Puzzle Concept • Type 3E (8-Box Stack)',
      level: 'level3_hard',
      question: {
        en: 'Eight boxes A, B, C, D, E, F, G and H are placed one above another. Four boxes are placed between D and G. Two boxes are between B and G. Number of boxes between A and G equals number of boxes between H and B. Box A is above G. Two boxes are between A and H. Box C is immediately above G. At least two boxes are between E and B.\nWhich box is at the topmost position and which lies directly between B and C?',
        hi: '8 बक्से A, B, C, D, E, F, G और H एक के ऊपर एक रखे गए हैं। D और G के बीच चार बॉक्स हैं। B और G के बीच दो बॉक्स हैं। A व G के बीच बॉक्स की संख्या H व B के बीच बॉक्स की संख्या के समान है। A, G से ऊपर है। A व H के बीच दो बॉक्स हैं। C, G के ठीक ऊपर है। E और B के बीच कम से कम 2 बॉक्स हैं।\nसबसे ऊपर कौन-सा बॉक्स है और B व C के ठीक बीच कौन-सा बॉक्स है?',
      },
      options: {
        en: ['D (Top) and A', 'H (Top) and F', 'E (Top) and F', 'H (Top) and A'],
        hi: ['D (शीर्ष) और A', 'H (शीर्ष) और F', 'E (शीर्ष) और F', 'H (शीर्ष) और A'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Box Stack — Relative Floating Span', hi: 'बॉक्स स्टैक — सापेक्ष फ्लोटिंग ब्लॉक' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Relative Block Fusion', hi: 'विधि 1: सापेक्ष ब्लॉक जोड़ विधि' },
            steps: {
              en: '1. Fuse `[C immediately above G]` + `[4 between D & G]` → `D _ _ _ _ C G` (`7` slots already!).\n2. `2` between `B` & `G` places `B` inside: `D _ B _ C G`.\n3. Let `n` = boxes between `A & G` = boxes between `H & B`. Placing `A` right above `B` (`A B _ C G`) gives `n = 3` between `A` & `G`.\n4. Now `H` needs `2` boxes to `A` AND `3` boxes to `B` → **`H _ _ A B`** (`H` sits above `A` with `D` inside: `H — _ — D — A — B — _ — C — G` = `8` boxes!).\n5. Remaining `{E, F}`: `"at least 2 between E & B"` forces **`E`** below `H` and **`F`** between `B` & `C`.\n6. Stack Top → Bottom: **`H — E — D — A — B — F — C — G`** → Top = **`H`**, between `B & C` = **`F`**!',
              hi: '1. `[C ठीक ऊपर G]` + `[D–G के बीच 4]` ⇒ `D _ _ _ _ C G` (`7` स्थान तुरंत बने!)।\n2. `B–G` के बीच `2` ⇒ `D _ B _ C G`।\n3. `A` को `B` के ठीक ऊपर (`A B _ C G`) रखने पर `A–G` के बीच `n = 3` बॉक्स मिलते हैं।\n4. अब `H–A` के बीच `2` व `H–B` के बीच `3` ⇒ **`H _ _ A B`** (`D` बीच में: `H — _ — D — A — B — _ — C — G` = `8` बॉक्स!)।\n5. `"E व B के बीच कम से कम 2"` ⇒ **`E`** दूसरे स्थान पर और **`F`**, `B` व `C` के बीच!\n6. ऊपर से नीचे: **`H — E — D — A — B — F — C — G`** → शीर्ष = **`H`**, `B–C` के बीच = **`F`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: No-Number Symmetry Trick', hi: 'विधि 2: बिना-नंबर सममिति ट्रिक' },
            steps: {
              en: 'NEVER write fixed `1..8` numbers first! Notice `D _ _ _ _ C G` (`7`) + `A(3)G = H(3)B` (`H _ _ A B`) snaps all `6` anchor letters into an 8-slot spine in one sweep!',
              hi: 'पहले `1..8` नंबर न लिखें! `D _ _ _ _ C G` और सममिति `H _ _ A B` मिलकर बिना किसी भ्रम के पूरा 8-बॉक्स ढांचा बना देते हैं!',
            },
          },
        ],
        trap: {
          en: 'Avoid putting `D` below `G` (`C G _ _ _ _ D`): combined with `B` 2 above `G`, `A` above `G`, and `H` 2 from `A` with `n` matching, the stack exceeds 8 or fails `E(≥2)B`!',
          hi: 'यदि `D` को `G` के नीचे रखा गया तो कुल बॉक्स `8` से पार हो जाएंगे — हमेशा ऊर्ध्वाधर स्पैन गिनें!',
        },
        takeaway: {
          en: 'Top to Bottom: `H — E — D — A — B — F — C — G` (`Top = H`, `Between B & C = F`).',
          hi: 'ऊपर से नीचे: `H — E — D — A — B — F — C — G` (`शीर्ष = H`, `B–C बीच = F`)।',
        },
      },
    },
    {
      id: 'q14',
      examTag: 'Puzzle Concept • Type 3E (7-Box Parcel Cities)',
      level: 'level3_hard',
      question: {
        en: 'Seven boxes A, B, C, D, E, G and F stacked vertically are parceled to M, N, O, P, Q, S and R. Box for O is just above G. Three boxes are between G and A. More than 4 boxes are between A and box for R. Box B goes to N and is just above F. One box is between F and C. E is not going to R. Three boxes are between M and S. Box for S is just above box for P. E is not going to P. Box for Q is not F.\nWhich box goes to Q and which box sits at the very top?',
        hi: 'सात बक्से A, B, C, D, E, G और F एक के ऊपर एक रखे हैं और सात जगहों M, N, O, P, Q, S और R को पार्सल किए जाते हैं। O वाला बॉक्स G से ठीक ऊपर है। A और G के बीच तीन बॉक्स हैं। A और R वाले बॉक्स के बीच 4 से ज्यादा बॉक्स हैं। बॉक्स B, N को जाता है और F के ठीक ऊपर है। F और C के बीच केवल एक बॉक्स है। E, R को नहीं जाता। M और S के बीच तीन बॉक्स हैं। S वाला बॉक्स P वाले बॉक्स के ठीक ऊपर है। E, P को नहीं जाता। Q के लिए बॉक्स F नहीं है।\nQ शहर को कौन-सा बॉक्स जाता है और सबसे ऊपर कौन-सा बॉक्स रखा है?',
      },
      options: {
        en: ['Box D → Q, Box A at top', 'Box E → Q, Box A at top', 'Box G → Q, Box D at top', 'Box E → Q, Box C at top'],
        hi: ['बॉक्स D → Q, शीर्ष पर A', 'बॉक्स E → Q, शीर्ष पर A', 'बॉक्स G → Q, शीर्ष पर D', 'बॉक्स E → Q, शीर्ष पर C'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Box Stack — Extreme Gap & Parcel Matching', hi: 'बॉक्स स्टैक — छोर अंतर व पार्सल मिलान' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Two-Case Stack Analysis', hi: 'विधि 1: दो-केस स्टैक विश्लेषण' },
            steps: {
              en: '1. `"More than 4 boxes between A & R"` out of `7` (`5` boxes between!) forces `A` and `R` to **Top (1) & Bottom (7)**.\n2. **Valid Case (`A = 1`, `R = 7`)**: `3` boxes between `A(1)` & `G` → **`G = 5`**. Just above `G` = **`4 (O)`**. Since `B(N)` is just above `F` and `4` already holds `O`, **`F = 4 (O)`** and **`B = 3 (N)`**! `1` between `F(4)` & `C` → **`C = 2`**.\n3. Remaining `{D, E}` for `6, 7`: `E ✗ R` → **`D = 7 (R)`** & **`E = 6`**.\n4. Cities: `S` just above `P` & `3` between `S & M` → **`A(1) = S`**, **`C(2) = P`**, **`G(5) = M`**, leaving **`E(6) = Q`**!\n5. *(Reverse `R = 1, A = 7` fails placing `S` just above `P` with `3` between `S` & `M` `✗`.)*\n6. Answer: **`Box E → Q` and `Box A` at top**!',
              hi: '1. `7` में `"4 से अधिक बॉक्स बीच"` (`5` बॉक्स बीच) ⇒ `A` व `R` पक्का **शीर्ष (1) व तल (7)** पर होंगे।\n2. **सही केस (`A=1, R=7`)**: `A(1)–G` के बीच `3` ⇒ **`G=5`**, ठीक ऊपर **`4(O)`**। `B(N)` ठीक ऊपर `F` ⇒ **`B=3(N)`**, **`F=4(O)`**, तथा `F(4)–C` के बीच `1` ⇒ **`C=2`**।\n3. `E ✗ R` ⇒ **`D=7(R)`**, **`E=6`**।\n4. शहर: `S` ठीक ऊपर `P` व `S–M` के बीच `3` ⇒ **`A(1)=S`, `C(2)=P`, `G(5)=M`**, अतः **`E(6)=Q`**!\n5. उत्तर: **`बॉक्स E → Q` और शीर्ष पर `बॉक्स A`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: ">4 of 7 = Top & Bottom" Lock', hi: 'विधि 2: "7 में >4 = 1 व 7" ट्रिक' },
            steps: {
              en: 'In `7` boxes, `"more than 4 between A & R"` ONLY allows `(1, 7)`. With `A = 1`, `G = 5` & `O = 4` force `B(N) = 3, F(O) = 4` immediately — leaving zero guesswork!',
              hi: '`7` में `>4` अंतर सिर्फ `(1, 7)` पर संभव है! `A=1` रखते ही `G=5`, `F=4(O)`, `B=3(N)` स्वतः बैठ जाते हैं!',
            },
          },
        ],
        trap: {
          en: 'Notice Box `F` itself IS the box going to city `O` (`4th` slot) — two different clue lines (`O just above G` and `B just above F`) describe the SAME 4th box!',
          hi: 'ध्यान दें कि चौथे स्थान पर एक ही बॉक्स `F` को दो अलग-अलग क्लू (`G के ठीक ऊपर O` व `B के ठीक नीचे F`) द्वारा बताया गया है!',
        },
        takeaway: {
          en: '`1.A→S | 2.C→P | 3.B→N | 4.F→O | 5.G→M | 6.E→Q | 7.D→R`.',
          hi: '`1.A→S | 2.C→P | 3.B→N | 4.F→O | 5.G→M | 6.E→Q | 7.D→R`।',
        },
      },
    },
    {
      id: 'q15',
      examTag: 'Puzzle Concept • Type 3E (Alphabetical Non-Adjacent)',
      level: 'level3_hard',
      question: {
        en: 'Eight boxes A, B, C, D, E, G, H and F are placed one above another. No two boxes adjacent in alphabetical order are placed next to each other (e.g., A is not just above or below B). Box E is 2nd from either top or bottom. Only 2 boxes are between F and C. D is just below F. B is above C but not at the top. Only 1 box is between C and G.\nWhich box sits immediately between D and C, and which box sits at the very top?',
        hi: '8 बक्से A, B, C, D, E, G, H और F एक के ऊपर एक रखे हैं। वर्णमाला क्रम में कोई भी दो पड़ोसी अक्षर एक साथ नहीं रखे हैं (जैसे A के ठीक ऊपर या नीचे B नहीं)। बॉक्स E ऊपर या नीचे से दूसरे स्थान पर है। F और C के बीच केवल 2 बॉक्स हैं। D, F के ठीक नीचे है। B, C से ऊपर है पर शीर्ष पर नहीं। C और G के बीच केवल 1 बॉक्स है।\nD और C के ठीक बीच कौन-सा बॉक्स है और सबसे ऊपर कौन-सा बॉक्स है?',
      },
      options: {
        en: ['E and H', 'A and H', 'A and B', 'F and H'],
        hi: ['E और H', 'A और H', 'A और B', 'F और H'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Box Stack — Alphabetical Non-Adjacency', hi: 'बॉक्स स्टैक — वर्णमाला असन्निकटता' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Forbidden-Pair Testing', hi: 'विधि 1: वर्जित-जोड़ी परीक्षण' },
            steps: {
              en: '1. Write all 7 forbidden pairs: `A✗B, B✗C, C✗D, D✗E, E✗F, F✗G, G✗H`.\n2. Test `E` at **2nd from bottom (`pos 7`)**:\n   • `1` between `C` & `G` puts **`C = 6`** & **`G = 8`** (neither touches `F` or `H` ✓).\n   • `2` between `F` & `C(6)` + `D` just below `F` → **`F = 3`**, **`D = 4`** (`F — D — _ — C — E — G`).\n   • `B` above `C(6)` and not at top (`1`) → **`B = 2`** (does not touch `A` or `C` ✓).\n   • Remaining `pos 1` & `pos 5` for `{A, H}`: `A ✗ B(2)` → **`A = 5`** (between `D` & `C` ✓!) & **`H = 1`** (top)!\n3. *(Testing `E` at `pos 2` violates alphabetical adjacency `✗`.)*\n4. Top → Bottom: **`H — B — F — D — A — C — E — G`** → **`A` and `H`**!',
              hi: '1. सभी 7 वर्जित जोड़े लिखें: `A✗B, B✗C, C✗D, D✗E, E✗F, F✗G, G✗H`।\n2. `E` को **नीचे से दूसरे (`स्थान 7`)** पर जांचें:\n   • `C–G` के बीच `1` ⇒ **`C = 6`**, **`G = 8`**।\n   • `F–C(6)` के बीच `2` व `F` के ठीक नीचे `D` ⇒ **`F = 3`**, **`D = 4`**।\n   • `B`, `C` से ऊपर पर शीर्ष पर नहीं ⇒ **`B = 2`**।\n   • बचे `1` व `5` पर `{A, H}`: `A`, `B(2)` को नहीं छू सकता ⇒ **`A = 5`** (`D` व `C` के बीच ✓) व **`H = 1`** (शीर्ष)!\n3. क्रम: **`H — B — F — D — A — C — E — G`** → **`A और H`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: [C — E — G] Bottom Wrap', hi: 'विधि 2: [C — E — G] तल लॉक ट्रिक' },
            steps: {
              en: 'Writing `A✗B..G✗H` upfront shows `E = pos 7` wraps `[C — E — G]` cleanly at `6, 7, 8`, locking `F=3, D=4, B=2, A=5, H=1` in one straight cascade!',
              hi: 'वर्जित जोड़े लिखते ही `E=7` के साथ `[C — E — G]` नीचे (`6, 7, 8`) पर फिट होता है और बाकी 5 बॉक्स बिना रुकावट बैठ जाते हैं!',
            },
          },
        ],
        trap: {
          en: 'Beware placing `A` at `pos 1`! Since `B` is at `pos 2`, `A` at `pos 1` breaks `A ✗ B` — whereas `A` at `pos 5` sits harmlessly between `D(4)` and `C(6)`!',
          hi: '`A` को स्थान 1 पर रख देने से `A` और `B(2)` पड़ोसी हो जाएंगे (`✗`)! `A(5)`, `D(4)` और `C(6)` के बीच पूरी तरह सुरक्षित है।',
        },
        takeaway: {
          en: 'Top to Bottom: `H — B — F — D — A — C — E — G` (`Between D & C = A`, `Top = H`).',
          hi: 'ऊपर से नीचे: `H — B — F — D — A — C — E — G` (`D–C बीच = A`, `शीर्ष = H`)।',
        },
      },
    },
  ],
  tables: [
    {
      id: 't1',
      title: {
        en: 'Column Method Base Priority & Table Design Blueprint',
        hi: 'कॉलम विधि आधार प्राथमिकता व तालिका निर्माण तालिका',
      },
      headers: {
        en: ['Puzzle Category', 'Recommended Base Column', 'Left vs Right Split', 'Key Trick'],
        hi: ['पहेली प्रकार', 'सर्वश्रेष्ठ आधार कॉलम', 'बायाँ बनाम दायाँ विभाजन', 'मुख्य ट्रिक'],
      },
      rows: [
        [
          { en: 'Schedule / Days + OFF-Day', hi: 'सप्ताह / दिन + अवकाश पहेली' },
          { en: 'Fixed Days (`Mon → Sun`)', hi: 'फिक्स्ड दिन (`सोम → रवि`)' },
          { en: 'Left = `✗` exclusions | Right = Prof / Subject / Play', hi: 'बायाँ = निषेध (`✗`) | दायाँ = व्यक्ति / विषय' },
          { en: 'Fuse super-blocks (`[A—E—F(3)—OFF]`) first', hi: 'बड़े ब्लॉक अलग जोड़कर फिट करें' },
        ],
        [
          { en: 'Linking (Persons + Multi-Attr)', hi: 'मिलान (व्यक्ति + कक्षा + रंग)' },
          { en: 'Persons (`M, V, K, D...`)', hi: 'व्यक्ति (`M, V, K, D...`)' },
          { en: 'Left = `✗` colour/class | Right = Definite pairs', hi: 'बायाँ = `✗` रंग/कक्षा | दायाँ = पक्के मान' },
          { en: 'Left `✗` column reveals unique open slots', hi: 'बायाँ `✗` कॉलम सीधे बचा हुआ स्लॉट दिखाता है' },
        ],
        [
          { en: 'Floor / Floor-Flat Matrix', hi: 'मंजिल व 2D फ़्लैट मैट्रिक्स' },
          { en: 'Fixed Floors (`7→1` or `4→1 × Flats`)', hi: 'फिक्स्ड मंजिल (`7→1` या `4×2` / `4×3`)' },
          { en: 'Side columns: Case 1 | Case 2 (`✗`)', hi: 'समानांतर कॉलम: केस 1 | केस 2 (`✗`)' },
          { en: 'Never overwrite Case 1 — branch side by side', hi: 'एक ही टेबल न मिटाएं — केस अलग चलाएं' },
        ],
        [
          { en: 'Vertical Box Stack', hi: 'ऊर्ध्वाधर बॉक्स स्टैक' },
          { en: 'Relative Floating Blocks (NO 1–8 first!)', hi: 'सापेक्ष फ्लोटिंग ब्लॉक (पहले 1–8 नहीं!)' },
          { en: 'Side hints: `A(n)G = H(n)B`, `A✗B..G✗H`', hi: 'साइड संकेत: `A(n)G = H(n)B`, `A✗B..G✗H`' },
          { en: '"`>4` between" in 7 boxes locks Top `1` & Bot `7`', hi: '`7` में `>4` अंतर से `1` व `7` तुरंत लॉक' },
        ],
      ],
    },
    {
      id: 't2',
      title: {
        en: 'High-Trap Phrasing Decoder for Comparison, Floor & Box Puzzles',
        hi: 'तुलनात्मक, मंजिल व बॉक्स पहेली के जटिल शब्दों का सटीक अर्थ',
      },
      headers: {
        en: ['Exam Phrasing', 'Exact Mathematical Meaning', 'Common Mistake to Avoid'],
        hi: ['परीक्षा वाक्यांश', 'सटीक गणितीय अर्थ', 'सामान्य गलती जिससे बचें'],
      },
      rows: [
        [
          { en: '"Taller than ONLY P" (out of 6)', hi: '"केवल P से लंबा" (6 में)' },
          { en: 'Rank `5` (`P` = Rank `6`, bottom)', hi: 'नीचे से 2nd (`5: T > 6: P`)' },
          { en: 'Putting `T` anywhere higher than Rank `5`', hi: '`T` को 5 से ऊपर मान लेना' },
        ],
        [
          { en: '"Lighter than S ONLY" (out of 6)', hi: '"केवल S से हल्का" (6 में)' },
          { en: 'Rank `2` (`S` = Rank `1`, heaviest)', hi: 'ऊपर से 2nd (`1: S > 2: P`)' },
          { en: 'Confusing with `"lighter than only S"` bottom rank', hi: 'ऊपर से 2nd और नीचे से 2nd में भ्रम' },
        ],
        [
          { en: '"2 floors below Nargis"', hi: '"नरगिस से 2 मंजिल नीचे"' },
          { en: 'Floor `(N − 2)` → **1 floor gap** between them', hi: 'मंजिल `(N − 2)` → बीच में **1** मंजिल' },
          { en: 'Leaving 2 empty floors (`N − 3`)', hi: 'गलती से 2 मंजिल खाली छोड़ना (`N − 3`)' },
        ],
        [
          { en: '"2 boxes between B & G"', hi: '"B व G के बीच 2 बॉक्स"' },
          { en: 'Positions differ by `3` (`B _ _ G`)', hi: 'स्थान अंतर = `3` (`B _ _ G`)' },
          { en: 'Leaving only 1 box between them', hi: 'बीच में 1 बॉक्स छोड़कर गिनना' },
        ],
        [
          { en: '"More than 4 boxes between A & R" (7 total)', hi: '"A व R के बीच 4 से ज्यादा" (कुल 7)' },
          { en: '`5` boxes between ⇒ Top (`1`) & Bottom (`7`)', hi: 'बीच में `5` बॉक्स ⇒ पक्का शीर्ष (`1`) व तल (`7`)' },
          { en: 'Testing slots `2..6` unnecessarily', hi: 'बीच के स्लॉट चेक करने में समय गंवाना' },
        ],
      ],
    },
    {
      id: 't3',
      title: {
        en: '2D Floor-Flat Compass Directions & Grouping Quota Rules',
        hi: '2D मंजिल-फ़्लैट दिशा नियम एवं समूह कोटा तालिका',
      },
      headers: {
        en: ['Direction / Rule in 2D Grid', 'Floor Change (Vertical)', 'Flat Change (Horizontal W→E)'],
        hi: ['2D ग्रिड दिशा / नियम', 'मंजिल बदलाव (ऊर्ध्वाधर)', 'फ़्लैट बदलाव (क्षैतिज प→पू)'],
      },
      rows: [
        [
          { en: 'North of X / South of X', hi: 'X के उत्तर / X के दक्षिण' },
          { en: 'Higher Floor (`+`) / Lower Floor (`−`)', hi: 'ऊपर की मंजिल (`+`) / नीचे (`−`)' },
          { en: 'SAME Flat number (`Flat_A = Flat_X`)', hi: 'समान फ़्लैट नंबर (उसी कॉलम में)' },
        ],
        [
          { en: 'East of X / West of X', hi: 'X के पूर्व / X के पश्चिम' },
          { en: 'SAME Floor (`Floor_A = Floor_X`)', hi: 'समान मंजिल पर' },
          { en: 'Higher Flat (`+`) / Lower Flat (`−`)', hi: 'दायाँ फ़्लैट (`+`) / बायाँ फ़्लैट (`−`)' },
        ],
        [
          { en: 'Northwest (NW) / Southwest (SW)', hi: 'उत्तर-पश्चिम (NW) / दक्षिण-पश्चिम (SW)' },
          { en: 'NW: Higher Floor | SW: Lower Floor', hi: 'NW: ऊपर मंजिल | SW: नीचे मंजिल' },
          { en: 'Both shift to LOWER Flat (`< Flat_X`)', hi: 'दोनों बाईं ओर के फ़्लैट (`< X`) में जाते हैं' },
        ],
        [
          { en: 'Grouping Quota Check', hi: 'समूह कोटा नियम' },
          { en: 'Enforce Min/Max size (`≥2` or `2–3`)', hi: 'न्यूनतम व अधिकतम सदस्य गिनें' },
          { en: 'Check `1 Female / group` & no same family', hi: 'हर समूह में महिला कोटा व परिवार अलगाव जांचें' },
        ],
      ],
    },
  ],
  flashcards: [
    {
      front: { en: 'What is the Base Column Priority order in the Column Method?', hi: 'कॉलम विधि में आधार कॉलम चुनने का प्राथमिकता क्रम क्या है?' },
      back: { en: '`Dates → Months → Days → Floors → Persons` (ordered sequential variables always come first!)', hi: '`तिथि → माह → दिन → मंजिल → व्यक्ति` (क्रमबद्ध चर हमेशा पहले आते हैं!)' },
    },
    {
      front: { en: 'Where do you write Positive vs Negative clues around the base column?', hi: 'आधार कॉलम के किस ओर सकारात्मक और किस ओर नकारात्मक क्लू लिखते हैं?' },
      back: { en: 'Positive / Definite clues on the **Right** | Negative / Exclusion (`✗`) clues on the **Left**!', hi: 'सकारात्मक (पक्के) क्लू **दाईं ओर** | नकारात्मक (`✗`) निषेध **बाईं ओर** लिखते हैं!' },
    },
    {
      front: { en: 'Out of 6 items, what rank does `"T is taller than only P"` lock?', hi: '6 वस्तुओं में `"T केवल P से लंबा है"` किस रैंक को लॉक करता है?' },
      back: { en: '`Rank 5` (`2nd from bottom`), with `P` locked at `Rank 6` (shortest)!', hi: 'नीचे से दूसरा (`रैंक 5`), और `P` सबसे नीचे (`रैंक 6`) पर लॉक!' },
    },
    {
      front: { en: 'Why should you NEVER write fixed numbers `1..8` first in a pure Box Stack puzzle?', hi: 'बॉक्स स्टैक पहेली में पहले `1..8` नंबर क्यों नहीं लिखने चाहिए?' },
      back: { en: 'Because boxes lack fixed floors — chain floating relative blocks (`D _ _ _ _ C G` & `H _ _ A B`) first!', hi: 'क्योंकि बॉक्स की मंजिलें फिक्स नहीं होतीं — पहले सापेक्ष ब्लॉक (`D _ _ _ _ C G`) जोड़ना तेज़ होता है!' },
    },
    {
      front: { en: 'In a 7-Box puzzle, what does `"More than 4 boxes between A & R"` prove immediately?', hi: '7-बॉक्स पहेली में `"A व R के बीच 4 से अधिक बॉक्स हैं"` क्या सिद्ध करता है?' },
      back: { en: '`5` boxes between ⇒ `A` and `R` MUST occupy **Top (`1`)** and **Bottom (`7`)**!', hi: 'बीच में `5` बॉक्स ⇒ `A` और `R` पक्का **शीर्ष (`1`)** व **तल (`7`)** पर होंगे!' },
    },
    {
      front: { en: 'In a 2D Floor-Flat grid (`Flat 1..3` West→East), what does `"Varun is NW of Charlie"` mean?', hi: '2D मंजिल-फ़्लैट (`फ़्लैट 1..3` पश्चिम→पूर्व) में `"वरुण, चार्ली के उत्तर-पश्चिम में है"` का अर्थ?' },
      back: { en: '`Varun` lives on a **higher Floor** (`> Charlie`) AND in a **smaller Flat number** (`< Charlie`)!', hi: '`वरुण`, `चार्ली` से **ऊपरी मंजिल** पर और उससे **छोटे फ़्लैट नंबर (बाईं ओर)** में रहता है!' },
    },
  ],
};
