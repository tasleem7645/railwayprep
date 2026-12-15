/**
 * RailwayPrep PRO • Reasoning Mastery • Chapter 9
 * Sitting Arrangement (बैठक व्यवस्था)
 * Bilingual Smart Board Edition (Hindi + English)
 * Covers: Classification, Circular (Centre, Couples & Professions, Mixed In/Out),
 * Square Table, Linear Single Row, Double/Parallel Rows, Opposite vs Facing & Who vs And Rule.
 */

export const CH9_SITTING_ARRANGEMENT_DATA = {
  id: 'reasoning-ch9-sitting-arrangement',
  chapterNumber: 9,
  trackId: 'track_spatial_puzzle',
  labKey: 'sitting_puzzle_3d',
  pyqHits: 1318,
  hero: {
    imageUrl: '/reasoning-notes/track-spatial-puzzle.webp',
    caption: {
      en: 'Ch 9 Smart Board: Inward/Outward Circle L-R Map, Couples & Mixed Facing, Square Corners/Middles, Linear & Parallel Rows + Who vs And Connector Rule.',
      hi: 'अध्याय 9 स्मार्ट बोर्ड: वृत्ताकार (केंद्र/बाहर/जोड़े/मिश्रित), वर्गाकार मेज, एकल व दोहरी पंक्ति नियम तथा "Who बनाम And" कनेक्टर ट्रिक।',
    },
  },
  title: {
    en: 'Ch 9: Sitting Arrangement (Circular, Square, Linear & Double Row)',
    hi: 'अध्याय 9: बैठक व्यवस्था (वृत्ताकार, वर्गाकार, एकल व दोहरी पंक्ति)',
  },
  subtitle: {
    en: '1,318+ Railway PYQ Track • Facing Arrows, Opposite vs Facing Trap, Who/Which vs And/But Rule & 11 Worked Multi-Method Arrangements',
    hi: '1,318+ रेलवे PYQ ट्रैक • केंद्र/बाहर दिशा मानचित्र, विपरीत बनाम सम्मुख जाल, Who/And नियम व 11 हल प्रश्न (Basic + Smart ट्रिक)',
  },
  weightageBars: [
    {
      label: { en: 'Circular — All Facing Centre & Couples', hi: 'वृत्ताकार — केंद्रोन्मुख व विवाहित जोड़े' },
      pct: 40,
      targetSectionId: 'mod-3-circular-centre',
      targetPyqTypeId: 'type-1-circular-centre',
    },
    {
      label: { en: 'Circular — Mixed Inward & Outward Facing', hi: 'वृत्ताकार — केंद्र एवं बाहर मिश्रित मुख' },
      pct: 20,
      targetSectionId: 'mod-4-circular-mixed',
      targetPyqTypeId: 'type-2-circular-couples-mixed',
    },
    {
      label: { en: 'Square Table & Linear Single Row', hi: 'वर्गाकार मेज व एकल सीधी पंक्ति' },
      pct: 22,
      targetSectionId: 'mod-5-square-linear',
      targetPyqTypeId: 'type-3-square-linear',
    },
    {
      label: { en: 'Double / Parallel Facing Rows (5+5 & 6+6)', hi: 'दोहरी / समानांतर पंक्तियाँ (आमने-सामने)' },
      pct: 18,
      targetSectionId: 'mod-6-parallel-rows',
      targetPyqTypeId: 'type-4-double-parallel-rows',
    },
  ],
  quickRevision60Sec: [
    {
      title: { en: 'Facing L/R Map (Circle & Linear)', hi: 'दिशा व बायाँ-दायाँ मानचित्र (वृत्त व पंक्ति)' },
      targetSectionId: 'mod-1-facing-classification',
      points: {
        en: '• Circle Centre: Right = Anticlockwise (ACW) | Left = Clockwise (CW).\n• Circle Outside: Right = Clockwise (CW) | Left = Anticlockwise (ACW).\n• Linear North (↑): Left = ← (West) | Right = → (East).\n• Linear South (↓): Left = → (East) | Right = ← (West).',
        hi: '• केंद्रोन्मुख वृत्त: दायाँ = वामावर्त (ACW) | बायाँ = दक्षिणावर्त (CW)।\n• बाहरोन्मुख वृत्त: दायाँ = दक्षिणावर्त (CW) | बायाँ = वामावर्त (ACW)।\n• उत्तर पंक्ति (↑): बायाँ = ← (पश्चिम) | दायाँ = → (पूर्व)।\n• दक्षिण पंक्ति (↓): बायाँ = → (पूर्व) | दायाँ = ← (पश्चिम)।',
      },
    },
    {
      title: { en: 'Who vs And & Opposite vs Facing', hi: 'Who बनाम And व विपरीत बनाम सम्मुख नियम' },
      targetSectionId: 'mod-2-vocab-connector',
      points: {
        en: '• "Who / Which / That" (जो/जिसे) → Immediate preceding (2nd) person.\n• "And / While / But / Comma (,)" (और/जबकि) → First person (Subject).\n• Opposite (विपरीत) = Diametrically across (any facing direction).\n• Facing (सम्मुख) = Opposite AND BOTH looking inward face-to-face!',
        hi: '• "Who / Which / That (जो/जिसे)" → हमेशा ठीक पहले (2nd) व्यक्ति के लिए।\n• "And / While / But / ," (और/जबकि) → हमेशा पहले व्यक्ति (Subject) के लिए।\n• विपरीत (Opposite) = व्यास के पार आमने-सामने स्थान (मुख कहीं भी हो)।\n• सम्मुख (Facing) = दोनों विपरीत हों AND दोनों का मुख अंदर (एक-दूसरे की ओर) हो!',
      },
    },
    {
      title: { en: 'Couples, Square & Linear Chains', hi: 'जोड़े, वर्गाकार मेज व रेखीय चेन ट्रिक्स' },
      targetSectionId: 'mod-5-square-linear',
      points: {
        en: '• Square (4 Corners + 4 Middles): Seats alternate C–M–C–M.\n• "2nd right of a Middle" in a Square ALWAYS lands on an adjacent Middle!\n• Couples: Mark Male △, Female ○, spouses with +; enforce "only R & V together".\n• Linear Row: Fuse immediate-neighbour blocks (`Al — D — B — F`) first.',
        hi: '• वर्गाकार मेज: कोना—मध्य—कोना—मध्य एकांतर क्रम चलता है।\n• "मध्य सीट के दाएँ दूसरा" हमेशा अगली मध्य (Middle) सीट पर ही जाता है!\n• जोड़े: पुरुष △, महिला ○, पति-पत्नी `+` से चिह्नित करें।\n• सीधी पंक्ति: पहले तुरंत पड़ोसियों की लंबी चेन (`Al — D — B — F`) जोड़ें।',
      },
    },
    {
      title: { en: 'Parallel Rows Flip & 6-Seat Lock', hi: 'दोहरी पंक्ति नियम व 6-सीट यूनिक लॉक' },
      targetSectionId: 'mod-6-parallel-rows',
      points: {
        en: '• Write `← Right | Left →` above South (↓) row before placing anyone.\n• In 6-seat row: "Neither X nor Y at ends AND Y is 3rd right of X" → ONLY `(pos 2, pos 5)`!\n• Mixed Circle: Draw arrows `↑/↓` on every seat and track Outside quota.',
        hi: '• दक्षिण (↓) पंक्ति के ऊपर पहले ही `← दायाँ | बायाँ →` लिख लें।\n• 6-सीट में "न X न Y छोर पर और Y, X के दाएँ 3rd" → केवल `(स्थान 2, स्थान 5)` संभव!\n• मिश्रित वृत्त: हर सीट पर तीर (`↑/↓`) बनाएं व बाहर देख रहे लोगों का कोटा गिनें।',
      },
    },
  ],
  flowchart: {
    title: {
      en: 'Exam-Hall Sitting Arrangement Decision Flowchart',
      hi: 'एग्ज़ाम-हॉल बैठक व्यवस्था डिसीजन फ़्लोचार्ट',
    },
    subtitle: {
      en: 'Identify shape & facing mode → apply exact L/R rule → tap any branch to study',
      hi: 'आकृति व मुख की दिशा पहचानें → सही बायाँ-दायाँ नियम चुनें → मॉड्यूल खोलने को टैप करें',
    },
    rootLabel: {
      en: 'STEP 1: आकृति (Closed vs Open) और मुख की दिशा पहचानें',
      hi: 'STEP 1: आकृति (बंद बनाम खुली) व मुख की दिशा पहचानें',
    },
    nodes: [
      {
        id: 'f1',
        step: 'TYPE 1',
        trigger: { en: 'Circle — All Centre or Married Couples', hi: 'वृत्त — सभी केंद्रोन्मुख या विवाहित जोड़े' },
        action: { en: 'Fix anchor at 6 o\'clock; Right = ACW, Left = CW; fuse "Who/And" chains', hi: '6 बजे से शुरू करें; दायाँ = ACW, बायाँ = CW; जो/और श्रृंखला जोड़ें' },
        formulaChip: { en: 'Centre: R = ACW | L = CW', hi: 'केंद्र: दायाँ = ACW | बायाँ = CW' },
        targetSectionId: 'mod-3-circular-centre',
        targetPyqTypeId: 'type-1-circular-centre',
        tone: 'saffron',
      },
      {
        id: 'f2',
        step: 'TYPE 2',
        trigger: { en: 'Circle — Mixed Inward & Outward Facing', hi: 'वृत्त — कुछ केंद्र की ओर, कुछ बाहर की ओर' },
        action: { en: 'Draw arrowheads per seat first; track exact In/Out count quota', hi: 'हर सीट पर पहले तीर (`↑/↓`) बनाएं; अंदर/बाहर संख्या कोटा गिनें' },
        formulaChip: { en: 'Facing ≠ Opposite | Quota Lock', hi: 'सम्मुख ≠ विपरीत | कोटा नियम' },
        targetSectionId: 'mod-4-circular-mixed',
        targetPyqTypeId: 'type-2-circular-couples-mixed',
        tone: 'emerald',
      },
      {
        id: 'f3',
        step: 'TYPE 3',
        trigger: { en: 'Square Table (4 Corners + 4 Side Middles)', hi: 'वर्गाकार मेज (4 कोने + 4 भुजा मध्य)' },
        action: { en: 'Use Corner-Middle alternation: 2nd right of Middle = next Middle', hi: 'कोना-मध्य एकांतर लगाएं: मध्य का दायाँ दूसरा = अगला मध्य' },
        formulaChip: { en: 'C — M — C — M | 2R(Mid) = Mid', hi: 'कोना-मध्य एकांतर | 2R(मध्य)=मध्य' },
        targetSectionId: 'mod-5-square-linear',
        targetPyqTypeId: 'type-3-square-linear',
        tone: 'sky',
      },
      {
        id: 'f4',
        step: 'TYPE 4',
        trigger: { en: 'Single Linear Row (North / South)', hi: 'एकल सीधी पंक्ति (उत्तर / दक्षिण मुख)' },
        action: { en: 'Fuse immediate-neighbour clues into longest rigid chain before end checks', hi: 'पहले तुरंत पड़ोसियों का बड़ा ब्लॉक (`Al—D—B—F`) बनाकर विस्तार करें' },
        formulaChip: { en: 'North ↑: L← / R→ | Chain First', hi: 'उत्तर ↑: बायाँ← / दायाँ→' },
        targetSectionId: 'mod-5-square-linear',
        targetPyqTypeId: 'type-3-square-linear',
        tone: 'violet',
      },
      {
        id: 'f5',
        step: 'TYPE 5',
        trigger: { en: 'Double / Parallel Facing Rows (5+5 / 6+6)', hi: 'दो समानांतर पंक्तियाँ (5+5 / 6+6)' },
        action: { en: 'Flip L/R header on South row (`← Right | Left →`); lock opposite columns', hi: 'दक्षिण पंक्ति पर `← दायाँ | बायाँ →` पलटें; आमने-सामने कॉलम लॉक करें' },
        formulaChip: { en: 'South ↓: R← / L→ | 6-Seat: 2 & 5', hi: 'दक्षिण ↓: दायाँ← / बायाँ→ | 2 व 5' },
        targetSectionId: 'mod-6-parallel-rows',
        targetPyqTypeId: 'type-4-double-parallel-rows',
        tone: 'saffron',
      },
    ],
  },
  decisionMatrix: {
    title: {
      en: 'Exam-Hall Fast Decision Matrix (Spot Clue → Apply Exact Rule)',
      hi: 'एग्ज़ाम-हॉल त्वरित निर्णय मैट्रिक्स (संकेत देखें → सटीक नियम लगाएं)',
    },
    rows: [
      {
        trigger: {
          en: 'Sentence has `Who / Which / That` vs `And / While / But / ,`',
          hi: 'वाक्य में `जो / जिसे (Who)` बनाम `और / जबकि / , (And/While)` हो',
        },
        firstCheck: {
          en: 'Bind `Who/Which` to the 2nd (nearest) person; bind `And/While/,` to the 1st person (subject).',
          hi: '`जो/जिसे (Who)` को पास वाले (दूसरे) व्यक्ति से जोड़ें; `और/जबकि/,` को पहले व्यक्ति से जोड़ें।',
        },
        avoid: {
          en: 'Never attach "who" back to the opening subject of the sentence!',
          hi: '"जो (Who)" को गलती से वाक्य के पहले व्यक्ति से कभी न जोड़ें!',
        },
      },
      {
        trigger: {
          en: 'Mixed-facing circle asks "Who is Facing X?" vs "Opposite X?"',
          hi: 'मिश्रित वृत्त में "X के सम्मुख (Facing)" बनाम "विपरीत (Opposite)" पूछे',
        },
        firstCheck: {
          en: 'Opposite = any 2 seats diametrically across; Facing = opposite AND BOTH looking inward.',
          hi: 'विपरीत = व्यास के पार कोई भी दो; सम्मुख = विपरीत होने के साथ दोनों का मुख अंदर की ओर हो।',
        },
        avoid: {
          en: 'Do NOT mark two Outward-facing people as "facing each other"!',
          hi: 'बाहर की ओर देख रहे दो विपरीत लोगों को कभी "सम्मुख (Facing)" न मानें!',
        },
      },
      {
        trigger: {
          en: 'Square table clue: "G (at Middle) is 2nd right of D"',
          hi: 'वर्गाकार मेज: "G (मध्य पर) D के दाएं दूसरा है"',
        },
        firstCheck: {
          en: 'Since seats alternate Corner–Middle, `D` MUST also sit at an adjacent Middle seat!',
          hi: 'कोना-मध्य एकांतर के कारण `D` भी पक्का एक मध्य (Middle) सीट पर ही बैठा होगा!',
        },
        avoid: {
          en: 'Testing `D` at Corners wastes time — Corners are 2 steps from other Corners only.',
          hi: 'कोनों पर `D` रखकर समय बर्बाद न करें — मध्य से 2 कदम हमेशा मध्य पर जाता है।',
        },
      },
      {
        trigger: {
          en: '6-seat row: "Neither X nor Y at ends; Y is 3rd right of X"',
          hi: '6-सीट पंक्ति: "न X न Y छोर पर; Y, X के दाएं तीसरा है"',
        },
        firstCheck: {
          en: 'Only ONE slot pair works: `(pos 2, pos 5)` (counting from X facing North)!',
          hi: 'पूरी 6-सीट पंक्ति में केवल एक ही जोड़ी संभव है: `(स्थान 2, स्थान 5)`!',
        },
        avoid: {
          en: 'Drawing 3–4 trial rows when `(pos 1, pos 4)` and `(pos 3, pos 6)` both touch ends!',
          hi: 'अलग-अलग केस बनाने से बचें — `(1,4)` और `(3,6)` दोनों छोर को छूते हैं!',
        },
      },
    ],
  },
  trapAlerts: [
    {
      title: { en: 'Trap 1: "Who" vs "And" Connector Mix-Up', hi: 'जाल 1: "जो (Who)" और "और (And)" का उल्टा अर्थ' },
      detail: {
        en: 'In "R is 2nd right of W, **who** is 2nd right of M", `who` = `W` (NOT `R`). In "C never sits next to A **while** D never sits next to G", both clauses are independent/subject-linked!',
        hi: '"R, W के दाएं दूसरा है, **जो** M के दाएं दूसरा है" में `जो` का अर्थ `W` है (`R` नहीं)! जबकि `और/जबकि/लेकिन` पहले व्यक्ति के लिए आता है।',
      },
    },
    {
      title: { en: 'Trap 2: Opposite (विपरीत) ≠ Facing (सम्मुख)', hi: 'जाल 2: विपरीत (Opposite) और सम्मुख (Facing) एक नहीं' },
      detail: {
        en: 'In a mixed-facing circle, `F` (facing outside) and `B` (facing outside) sit diametrically **opposite**, yet they are **NOT facing each other** because their backs are turned toward each other.',
        hi: 'मिश्रित वृत्त में `F` (बाहर) और `B` (बाहर) एक-दूसरे के **विपरीत** हैं, पर एक-दूसरे के **सम्मुख नहीं** हैं क्योंकि उनकी पीठ आपस में है।',
      },
    },
    {
      title: { en: 'Trap 3: South-Row Left/Right Mirror Mistake', hi: 'जाल 3: दक्षिण मुखी पंक्ति में बायाँ-दायाँ न पलटना' },
      detail: {
        en: 'For people facing South (`↓`), your own page Right (`→`) is their **Left**, and your page Left (`←`) is their **Right**. Always write `← R | L →` above the South row.',
        hi: 'दक्षिण (`↓`) की ओर मुँह होने पर पन्ने का दायाँ (`→`) उनका **बायाँ** और पन्ने का बायाँ (`←`) उनका **दायाँ** होता है। हमेशा ऊपर `← R | L →` लिखें।',
      },
    },
    {
      title: { en: 'Trap 4: Unchecked Outward Count in Mixed Circles', hi: 'जाल 4: मिश्रित वृत्त में बाहर देखने वालों का कोटा भूलना' },
      detail: {
        en: 'When a puzzle specifies "5 facing centre, 2 facing outside" (or "3 In, 5 Out"), check the neighbour-opposite rule (`B` neighbours face opposite directions) and lock all remaining seats once the smaller quota fills.',
        hi: 'जब "5 केंद्र व 2 बाहर" या "3 केंद्र व 5 बाहर" दिया हो, तो छोटा कोटा भरते ही बाकी सभी सीटों का मुख स्वतः तय हो जाता है।',
      },
    },
  ],
  sections: [
    {
      id: 'mod-1-facing-classification',
      number: '9.1',
      shortLabel: '9.1 Facing Map',
      pyqTypeId: 'type-1-circular-centre',
      title: {
        en: 'Module 1: Exam Weightage, Arrangement Tree & Core Facing Rules',
        hi: 'मॉड्यूल 1: परीक्षा वेटेज, वर्गीकरण ट्री और मुख्य दिशा नियम',
      },
      summaryTag: {
        en: 'Railway/SSC 1–2 Qs vs Banking ~15 Qs • Closed (Circle/Square/Triangle) vs Open (Single/Double Row)',
        hi: 'रेलवे/SSC वेटेज • बंद आकृति (वृत्त/वर्ग) बनाम खुली आकृति (एकल/दोहरी पंक्ति) • बायाँ-दायाँ नियम',
      },
      boardCards: [
        {
          id: 'c9-1-1',
          title: {
            en: '1. Classification & Exam Pattern Overview',
            hi: '1. बैठक व्यवस्था का वर्गीकरण व रेलवे परीक्षा पैटर्न',
          },
          formula: {
            en: 'Closed (Circle / Square / Triangle / Hex)  |  Open (Single Row / Double Parallel Rows)',
            hi: 'बंद आकृति (वृत्त / वर्ग / त्रिभुज / षट्भुज)  |  खुली आकृति (एक पंक्ति / दो समानांतर पंक्तियाँ)',
          },
          points: [
            {
              en: '**Railway ALP / NTPC / Group D / SSC**: Typically **1–2 questions** (`1` single-variable Circle, Square, Linear, or Double Row arrangement).',
              hi: '**रेलवे ALP / NTPC / Group D / SSC**: सामान्यतः **1–2 प्रश्न** (`1` वृत्त, वर्ग, सीधी पंक्ति या दोहरी पंक्ति व्यवस्था से)।',
            },
            {
              en: '**Banking Exams**: ~15 questions (`3 arrangements × 5 questions`) with multi-variable, mixed facing, and couple/profession twists.',
              hi: '**बैंकिंग परीक्षाएँ**: ~15 प्रश्न (`3 व्यवस्थाएँ × 5 प्रश्न`) जिनमें मिश्रित मुख व व्यवसाय आधारित पहेलियाँ आती हैं।',
            },
            {
              en: '**Closed Figures**: Circle (Centre / Outside / Mixed), Square or Rectangle (`4` Corners + `4` Side Middles), Triangle / Hexagon.',
              hi: '**बंद आकृतियाँ**: वृत्त (केंद्र / बाहर / मिश्रित), वर्ग या आयत (`4` कोने + `4` भुजाओं के मध्य), त्रिभुज / षट्भुज।',
            },
            {
              en: '**Open Figures**: Single Linear Row (North / South / Mixed) and Double / Parallel Rows facing each other.',
              hi: '**खुली आकृतियाँ**: एकल पंक्ति (उत्तर / दक्षिण / मिश्रित) और आमने-सामने दो समानांतर पंक्तियाँ।',
            },
          ],
        },
        {
          id: 'c9-1-2',
          title: {
            en: '2. Closed & Open Facing Left–Right Golden Map',
            hi: '2. बंद व खुली आकृतियों में बायाँ–दायाँ स्वर्णिम नियम',
          },
          formula: {
            en: 'Centre / North: Right = ACW / →  |  Outside / South: Right = CW / ←',
            hi: 'केंद्र / उत्तर: दायाँ = वामावर्त / →  |  बाहर / दक्षिण: दायाँ = दक्षिणावर्त / ←',
          },
          points: [
            {
              en: '**All Facing Centre (केंद्र की ओर मुख)**: **Right (दायाँ) = Anticlockwise (वामावर्त)**, **Left (बायाँ) = Clockwise (दक्षिणावर्त)** — imagine standing inside facing the centre.',
              hi: '**सभी केंद्र की ओर मुख**: **दायाँ = वामावर्त (ACW)**, **बायाँ = दक्षिणावर्त (CW)** — स्वयं को अंदर केंद्र की ओर देखता हुआ मानें।',
            },
            {
              en: '**All Facing Outside (केंद्र के विपरीत)**: **Right (दायाँ) = Clockwise (दक्षिणावर्त)**, **Left (बायाँ) = Anticlockwise (वामावर्त)** — exact mirror reversal.',
              hi: '**सभी केंद्र के बाहर/विपरीत मुख**: **दायाँ = दक्षिणावर्त (CW)**, **बायाँ = वामावर्त (ACW)** — केंद्रोन्मुख का ठीक उल्टा।',
            },
            {
              en: '**Mixed Facing (मिश्रित दिशा)**: NEVER assume uniform CW/ACW! Draw arrowheads (`↑/↓/←/→`) on every single seat first and evaluate Right/Left per seat.',
              hi: '**मिश्रित दिशा**: कभी एकसमान CW/ACW न मानें! पहले हर सीट पर तीर (`↑/↓/←/→`) बनाएं, फिर अलग-अलग बायाँ-दायाँ गिनें।',
            },
            {
              en: '**Open Linear North (`↑`) vs South (`↓`)**: Facing North (`↑`) → Left = `←` (West), Right = `→` (East). Facing South (`↓`) → Left = `→` (East), Right = `←` (West).',
              hi: '**खुली पंक्ति उत्तर (`↑`) बनाम दक्षिण (`↓`)**: उत्तर (`↑`) → बायाँ `←` (पश्चिम), दायाँ `→` (पूर्व)। दक्षिण (`↓`) → बायाँ `→` (पूर्व), दायाँ `←` (पश्चिम)।',
            },
          ],
          trap: {
            en: 'Always fix the first definite person at the **bottom (6 o\'clock)** facing upward (`↑`) in Centre circles — your own left and right match theirs naturally!',
            hi: 'केंद्रोन्मुख वृत्त में पहले व्यक्ति को हमेशा **नीचे (6 बजे)** बैठाकर ऊपर की ओर (`↑`) दिखाएं — इससे आपका और प्रश्न का बायाँ-दायाँ एक ही रहेगा!',
          },
        },
      ],
    },
    {
      id: 'mod-2-vocab-connector',
      number: '9.2',
      shortLabel: '9.2 Who vs And',
      pyqTypeId: 'type-2-circular-couples-mixed',
      title: {
        en: 'Module 2: Opposite vs Facing Vocabulary & The "Who vs And" Connector Rule',
        hi: 'मॉड्यूल 2: विपरीत बनाम सम्मुख शब्दावली और "Who बनाम And" कनेक्टर नियम',
      },
      summaryTag: {
        en: 'Crucial difference between Opposite & Facing • Who/Which/That (2nd Person) vs And/While/But/, (1st Person)',
        hi: 'विपरीत बनाम सम्मुख अंतर • पड़ोसी/अगला स्थान • जो/जिसे (पास वाला) बनाम और/जबकि/, (पहला व्यक्ति)',
      },
      boardCards: [
        {
          id: 'c9-2-1',
          title: {
            en: '1. Crucial Vocabulary: Opposite (विपरीत) vs Facing (सम्मुख) vs Neighbours',
            hi: '1. महत्वपूर्ण शब्दावली: विपरीत (Opposite) बनाम सम्मुख (Facing) व पड़ोसी',
          },
          formula: {
            en: 'Opposite = Diametrically Across (Any Face)  |  Facing = Opposite + BOTH Facing Inward',
            hi: 'विपरीत = व्यास के पार (दिशा कोई भी)  |  सम्मुख = विपरीत + दोनों का मुँह एक-दूसरे की ओर',
          },
          points: [
            {
              en: 'Consider a Mixed Circle clockwise from top: `E(In) → F(Out) → G(Out) → H(In) → A(In) → B(Out) → C(In) → D(Out)`.',
              hi: 'मिश्रित वृत्त उदाहरण (ऊपर से दक्षिणावर्त): `E(अंदर) → F(बाहर) → G(बाहर) → H(अंदर) → A(अंदर) → B(बाहर) → C(अंदर) → D(बाहर)`।',
            },
            {
              en: '**Opposite (`विपरीत`)**: Any two people sitting **diametrically across** (`N/2` seats apart), regardless of where they look (`E` is opposite `A`; `F` is opposite `B`).',
              hi: '**विपरीत (`Opposite`)**: व्यास के ठीक पार (`N/2` सीट दूर) बैठे कोई भी दो व्यक्ति, चाहे वे कहीं भी देख रहे हों (`E` के विपरीत `A`; `F` के विपरीत `B`)।',
            },
            {
              en: '**Facing (`सम्मुख`)**: Means **face-to-face (`आमने-सामने`)** — both MUST be opposite AND both MUST look inward (`A(In)` faces `E(In)` ✓; `B(Out)` and `F(Out)` are opposite, **NOT facing** `✗`).',
              hi: '**सम्मुख (`Facing`)**: इसका अर्थ **आमने-सामने होना** है — दोनों विपरीत हों और दोनों का मुँह अंदर हो (`A` व `E` सम्मुख हैं ✓; `F` व `B` दोनों बाहर देखते हैं, अतः सम्मुख नहीं `✗`)।',
            },
            {
              en: '**Neighbours / Next to (`पड़ोसी / अगला स्थान`)**: Both seats immediately adjacent on left & right (`B` and `H` are neighbours/next to `A`).',
              hi: '**पड़ोसी / अगला स्थान (`Neighbours / Next to`)**: बाईं और दाईं दोनों ठीक बगल की सीटें (`B` और `H`, `A` के पड़ोसी हैं)।',
            },
          ],
          trap: {
            en: 'In Mixed-Facing questions, NEVER assume "Opposite" means "Facing"! Check both arrowheads point toward the center.',
            hi: 'मिश्रित दिशा वाले प्रश्नों में "विपरीत" को गलती से "सम्मुख" न समझें! दोनों के तीर केंद्र की ओर होने जरूरी हैं।',
          },
        },
        {
          id: 'c9-2-2',
          title: {
            en: '2. The Golden Connector Rule: Who / Which vs And / While / But / Comma',
            hi: '2. सबसे महत्वपूर्ण कनेक्टर नियम: Who / Which बनाम And / While / But / अल्पविराम',
          },
          formula: {
            en: 'Who / Whom / Which / That (जो/जिसे) → 2nd Person  |  And / While / But / , (और/जबकि) → 1st Person',
            hi: 'Who / Which / That (जो/जिसे/जिसका) → पास वाला (दूसरा)  |  And / While / But / , (और/जबकि) → पहला व्यक्ति',
          },
          points: [
            {
              en: '**Rule 1 (`Who / Whom / Which / That` | `जो / जिसे / जिसका`)**: Always refers to the **IMMEDIATE PRECEDING / SECOND PERSON** *(पास वाले व्यक्ति के लिए)*.',
              hi: '**नियम 1 (`Who / Which / That` | `जो / जिसे / जिसका`)**: हमेशा **ठीक पहले आने वाले (पास वाले / दूसरे) व्यक्ति** के लिए प्रयोग होता है।',
            },
            {
              en: '**Rule 2 (`And / While / But / Comma (,)` | `और / जबकि / लेकिन / अल्पविराम`)**: Always refers to the **FIRST PERSON / SUBJECT** *(पहले व्यक्ति के लिए)*.',
              hi: '**नियम 2 (`And / While / But / ,` | `और / जबकि / लेकिन / अल्पविराम`)**: हमेशा वाक्य के **पहले व्यक्ति (कर्ता)** के लिए प्रयोग होता है।',
            },
          ],
          example: {
            title: {
              en: 'Two Classic Connector Clues Side-by-Side',
              hi: 'दोनों कनेक्टर नियमों के सटीक उदाहरण',
            },
            basic: {
              en: '1. "P is 2nd right of **K**, **who** is 3rd left of M."\n→ `who` is next to **K**, so **`K`** (NOT P!) is 3rd left of M.',
              hi: '1. "P, **K** के दाएं दूसरा है, **जो** M के बाएं तीसरा है।"\n→ `जो (who)` पास वाले **K** से जुड़ा है, अतः **`K`** (P नहीं!) M के बाएं तीसरा है।',
            },
            smart: {
              en: '2. "**A** sits 4th right of H **while** 2nd left of F."\n→ `while` links to subject **A**, so **`A`** is BOTH 4th right of H AND 2nd left of F!',
              hi: '2. "**A**, H के दाएं चौथा बैठता है **जबकि** F के बाएं दूसरा है।"\n→ `जबकि (while)` कर्ता **A** के लिए है, अतः **`A`** ही H के दाएं 4th और F के बाएं 2nd है!',
            },
          },
        },
      ],
    },
    {
      id: 'mod-3-circular-centre',
      number: '9.3',
      shortLabel: '9.3 Circle & Couples',
      pyqTypeId: 'type-1-circular-centre',
      title: {
        en: 'Module 3: Circular Facing Centre, Negative Clues & Married Couples',
        hi: 'मॉड्यूल 3: केंद्रोन्मुख वृत्त, नकारात्मक क्लू और विवाहित जोड़े + व्यवसाय',
      },
      summaryTag: {
        en: 'Anchor chaining (`M → 2R = W → 2R = R`) • Coupled blocks `[E—G]` • Couples beside spouses (`+`)',
        hi: 'एंकर चेनिंग • युग्मित ब्लॉक `[E—G]` व नकारात्मक निषेध (`L ✗ K, N`) • विवाहित जोड़े एवं व्यवसाय',
      },
      boardCards: [
        {
          id: 'c9-3-1',
          title: {
            en: '1. Circular Centre Strategy: Anchor Chaining & Negative Elimination',
            hi: '1. केंद्रोन्मुख वृत्त रणनीति: एंकर चेन और नकारात्मक क्लू से कटाई',
          },
          formula: {
            en: '8 Seats: 12:00 → 1:30 → 3:00 → 4:30 → 6:00 → 7:30 → 9:00 → 10:30 (Opposite = +4 seats)',
            hi: '8 सीटें: 12:00 → 1:30 → 3:00 → 4:30 → 6:00 → 7:30 → 9:00 → 10:30 (विपरीत = 4 कदम दूर)',
          },
          points: [
            {
              en: '**Anchor Chaining**: Pick the person appearing in the most clues (`M` in Q1), place at 6:00 facing centre, and chain `Right = ACW` & `Left = CW` outward in one sweep.',
              hi: '**एंकर चेन विधि**: जिस व्यक्ति के बारे में सबसे ज्यादा क्लू हों (जैसे `M`), उसे 6:00 पर रखकर `दायाँ = ACW` व `बायाँ = CW` एक साथ भरें।',
            },
            {
              en: '**Coupled Block (`E & G always sit together`)**: Treat `[E—G]` as a 2-seat brick; if `D` never sits next to `G`, `E` must act as the buffer between `D` and `G`!',
              hi: '**युग्मित ब्लॉक (`E और G साथ बैठते हैं`)**: `[E—G]` को 2-सीट का ब्लॉक मानें; यदि `D`, `G` के पास न बैठे तो `E` को `D` व `G` के बीच बफर बनाएं!',
            },
            {
              en: '**Negative Clue Power (`L not neighbour of K or N`)**: Cross out both seats beside `K` for `L` first — this often locks `L` to the single remaining seat instantly.',
              hi: '**नकारात्मक क्लू शक्ति**: `L, K या N का पड़ोसी नहीं है` — सबसे पहले `K` के दोनों बगल काटने पर अक्सर `L` की इकलौती सीट तुरंत लॉक हो जाती है।',
            },
          ],
          example: {
            title: {
              en: 'Married Couples & Professions Constraint ("Only R & V sit together among males")',
              hi: 'विवाहित जोड़े व व्यवसाय नियम ("पुरुषों में सिर्फ R और V साथ बैठे हैं")',
            },
            basic: {
              en: 'Mark males `△`, females `○`, and spouse pairs `+`. Place `V(△, Sci)` at 6:00, `U(○)` 2nd right (3:00), `T(○)` between them (4:30). Since only `R & V` sit together among males, `R(△, Law)` MUST sit on `V`\'s other side (7:30), making `T` wife of `V` (`V+T`).',
              hi: 'पुरुष `△`, महिला `○` व जोड़े `+` लिखें। `V(△)` 6:00 पर, `U(○)` 3:00 पर, `T(○)` 4:30 पर। पुरुषों में सिर्फ `R & V` साथ हैं, अतः `R(△, वकील)` पक्का 7:30 पर आएगा और `T`, `V` की पत्नी बनेगी।',
            },
            smart: {
              en: '**Alternation Filter**: Remaining males `Q` & `S` CANNOT sit beside any other male! Once `Q(Lect)` sits beside wife `U` (1:30), `S(Dr.)` is blocked from 12:00 → `S` locks at 10:30 with wife `P` at 12:00!',
              hi: '**एकांतर फ़िल्टर**: बचे पुरुष `Q` व `S` किसी भी पुरुष के बगल नहीं बैठ सकते! `Q` के 1:30 (पत्नी `U` के पास) आते ही `S` (डॉक्टर) 12:00 पर नहीं जा सकता → `S` 10:30 पर व पत्नी `P` 12:00 पर लॉक!',
            },
          },
        },
      ],
    },
    {
      id: 'mod-4-circular-mixed',
      number: '9.4',
      shortLabel: '9.4 Mixed Circle',
      pyqTypeId: 'type-2-circular-couples-mixed',
      title: {
        en: 'Module 4: Circular Mixed Facing (Inward & Outward) Mastery',
        hi: 'मॉड्यूल 4: मिश्रित दिशा वृत्त (कुछ अंदर, कुछ बाहर) महारत',
      },
      summaryTag: {
        en: 'Per-seat arrowheads • Quota Lock (`5 In + 2 Out` / `3 In + 5 Out`) • Symmetric Triangle (`1, 4, 7`)',
        hi: 'सीट-अनुसार तीर चिह्न • इन/आउट कोटा लॉक • सममित त्रिभुज (`2 बीच में` = स्थान `1, 4, 7`)',
      },
      boardCards: [
        {
          id: 'c9-4-1',
          title: {
            en: '1. Quota Counting & Symmetric Triangle Anchor in Mixed Circles',
            hi: '1. मिश्रित वृत्त में कोटा गिनती व सममित त्रिभुज नियम',
          },
          formula: {
            en: '8 Seats: "2 between D & A AND 2 between B & A" ⇒ {A, B, D} sit at positions 1, 4, 7!',
            hi: '8 सीटें: "D व A के बीच 2 तथा B व A के बीच 2" ⇒ {A, B, D} स्थान 1, 4, 7 पर तय!',
          },
          points: [
            {
              en: '**Count the Smaller Facing Quota First**: In a 7-person circle (`5 In, 2 Out`), once two seats are proven Out (`A` between `D` & `F`, and `E` as `B`\'s Out-facing neighbour), all remaining 5 seats automatically face Centre!',
              hi: '**छोटे कोटा को पहले गिनें**: 7 लोगों (`5 अंदर, 2 बाहर`) में जैसे ही 2 बाहर देखने वाले तय हों, बाकी सभी 5 स्वतः केंद्र की ओर हो जाते हैं।',
            },
            {
              en: '**Neighbours Face Opposite Directions**: If `B`\'s neighbours are `C(In)` and `N`, and neighbours of `B` face opposite directions to each other, then `N` MUST face **Out** (`✗` same as `C`).',
              hi: '**पड़ोसियों का विपरीत मुख नियम**: यदि `B` के पड़ोसी `C(अंदर)` व `N` हैं और दोनों एक-दूसरे के विपरीत देखते हैं, तो `N` पक्का **बाहर** देखेगा।',
            },
            {
              en: '**Direction Verification Check**: For `O` at 7:30 to have `N` (12:00) 3rd to `O`\'s **Left**, `N` is 3 steps **Clockwise** from `O` → therefore `O` MUST face **Centre (`In`)**, where `Left = CW`!',
              hi: '**दिशा क्रॉस-चेक नियम**: यदि `O` (7:30) के **बाएं तीसरा** `N` (12:00) पर है (जो 3 कदम **दक्षिणावर्त CW** है), तो `O` का मुख पक्का **केंद्र की ओर (`In`)** होगा क्योंकि `In` में `बायाँ = CW` होता है!',
            },
          ],
          trap: {
            en: 'Never confuse Clockwise with Left when someone faces OUT! When facing Outward, **Clockwise = RIGHT** and **Anticlockwise = LEFT**.',
            hi: 'जब व्यक्ति बाहर की ओर देखे तो दक्षिणावर्त (CW) उसका **दायाँ** होता है और वामावर्त (ACW) उसका **बायाँ** — इसे कभी न उलटें!',
          },
        },
      ],
    },
    {
      id: 'mod-5-square-linear',
      number: '9.5',
      shortLabel: '9.5 Square & Linear',
      pyqTypeId: 'type-3-square-linear',
      title: {
        en: 'Module 5: Square Table (Corners + Middles) & Single Linear Row',
        hi: 'मॉड्यूल 5: वर्गाकार मेज (कोने + मध्य) और एकल सीधी पंक्ति',
      },
      summaryTag: {
        en: 'Square Alternation (`C–M–C–M`) • Linear Rigid Chain Fusion (`Al — D — B — F`)',
        hi: 'वर्गाकार एकांतर (`कोना–मध्य–कोना–मध्य`) • सीधी पंक्ति रिजिड चेन ट्रिक',
      },
      boardCards: [
        {
          id: 'c9-5-1',
          title: {
            en: '1. Square Table Alternation Trick (4 Corners + 4 Side Middles)',
            hi: '1. वर्गाकार मेज एकांतर ट्रिक (4 कोने + 4 भुजाओं के मध्य)',
          },
          formula: {
            en: '2nd Left / 2nd Right of a MIDDLE = Adjacent MIDDLE  |  2nd Left / 2nd Right of a CORNER = Adjacent CORNER',
            hi: 'मध्य का बायाँ/दायाँ 2nd = अगला मध्य  |  कोने का बायाँ/दायाँ 2nd = अगला कोना',
          },
          points: [
            {
              en: 'In an 8-seat square (`4 Corners + 4 Middles`), positions strictly alternate: **Corner — Middle — Corner — Middle**.',
              hi: '8 सीटों वाले वर्ग में स्थान हमेशा एकांतर होते हैं: **कोना — मध्य — कोना — मध्य**।',
            },
            {
              en: 'Therefore, jumping **2 steps** (2nd Left or 2nd Right) from ANY Middle seat ALWAYS lands on another **Middle** seat — and jumping 2 steps from a Corner ALWAYS lands on another **Corner**!',
              hi: 'इसलिए किसी भी **मध्य** सीट से 2 कदम (2nd बायाँ या दायाँ) हमेशा अगली **मध्य** सीट पर ही जाता है — और कोने से 2 कदम हमेशा **कोने** पर!',
            },
            {
              en: 'If all face Centre: `Right = ACW` and `Left = CW`, exactly like a circle. Check if Corners face Out and Middles face In in variant questions!',
              hi: 'यदि सभी केंद्र की ओर देखें तो `दायाँ = ACW` और `बायाँ = CW` वृत्त जैसा ही रहता है। (कहीं-कहीं कोने बाहर व मध्य अंदर भी दिए होते हैं, प्रश्न ध्यान से पढ़ें)।',
            },
          ],
          example: {
            title: {
              en: 'Square Side-Middle Lock (Type 1D Clue)',
              hi: 'वर्गाकार मेज मध्य-सीट लॉक उदाहरण',
            },
            basic: {
              en: '`F` is at Bottom-Middle → `A` (2nd right) = Right-Middle. `G` (not corner = Middle) is 2nd right of `D` → `D` MUST be Top-Middle so `G` = Left-Middle. All 4 Middles (`D, G, F, A`) lock first!',
              hi: '`F` निचली मध्य पर → `A` (दायाँ 2nd) = दायाँ मध्य। `G` (कोने पर नहीं = मध्य) `D` के दाएँ 2nd है → `D` ऊपरी मध्य व `G` बायाँ मध्य। सभी 4 मध्य लॉक!',
            },
            smart: {
              en: 'Once all 4 Middles lock, `{B, C, E, H}` ONLY compete for the 4 Corners (`TL, TR, BR, BL`) — cutting possibilities in half immediately!',
              hi: 'चारों मध्य लॉक होते ही बाकी 4 लोग `{B, C, E, H}` केवल चारों कोनों पर ही जा सकते हैं — पहेली 5 सेकंड में आधी हो जाती है!',
            },
          },
        },
        {
          id: 'c9-5-2',
          title: {
            en: '2. Single Linear Row: Rigid Chain Fusion Method',
            hi: '2. एकल सीधी पंक्ति: रिजिड चेन जोड़ने की विधि',
          },
          formula: {
            en: 'North (↑): Left ← [1  2  3  4  5  6  7] → Right  |  "2 between X & Y" ⇒ Distance = 3',
            hi: 'उत्तर (↑): बायाँ ← [1  2  3  4  5  6  7] → दायाँ  |  "X व Y के बीच 2" ⇒ दूरी = 3 कदम',
          },
          points: [
            {
              en: '**Fuse Immediate Neighbours First**: Turn `"Damini is immediate right of Aliya and immediate left of Bushra"` into one unbreakable 3-block `[Al — D — B]`.',
              hi: '**तुरंत पड़ोसियों को पहले जोड़ें**: "दामिनी, आलिया के तुरंत दाहिने और बुशरा के तुरंत बाएं है" को एक साथ `[Al — D — B]` ब्लॉक बना लें।',
            },
            {
              en: '**Attach Gap Clues to the Block**: `"2 between Aliya & Fatima"` extends `[Al — D — B]` directly to `[Al — D — B — F]` (4 seats locked!), then `"2 between Salma & Bushra"` locks `[S — Al — D — B — F]` (5 seats!).',
              hi: '**अंतर क्लू को ब्लॉक से जोड़ें**: "आलिया-फातिमा के बीच 2" से `[Al — D — B — F]` (4 सीटें) और "सलमा-बुशरा के बीच 2" से `[S — Al — D — B — F]` (5 सीटें) तुरंत बन जाती हैं।',
            },
            {
              en: 'Do NOT anchor to left/right ends until your rigid chain reaches `N` seats or a definite end clue is given.',
              hi: 'जब तक छोर (End) का स्पष्ट क्लू न मिले, तब तक चेन को बीच में ही जोड़ते जाएं — अंत में बची सीटें स्वतः जुड़ जाएंगी।',
            },
          ],
        },
      ],
    },
    {
      id: 'mod-6-parallel-rows',
      number: '9.6',
      shortLabel: '9.6 Parallel Rows',
      pyqTypeId: 'type-4-double-parallel-rows',
      title: {
        en: 'Module 6: Double / Parallel Facing Rows (5+5 & 6+6 Matrices)',
        hi: 'मॉड्यूल 6: दोहरी / समानांतर पंक्तियाँ (5+5 एवं 6+6 आमने-सामने)',
      },
      summaryTag: {
        en: 'South Row Flip (`← Right | Left →`) • 6-Seat Unique Lock (`pos 2 & pos 5`) • 5-Column Span Anchor',
        hi: 'दक्षिण पंक्ति उल्टा नियम • 6-सीट पंक्ति अनन्य लॉक (`स्थान 2 व 5`) • 5-कॉलम स्पैन ट्रिक',
      },
      boardCards: [
        {
          id: 'c9-6-1',
          title: {
            en: '1. South-Facing Row Flip & Opposite Column Alignment',
            hi: '1. दक्षिण मुखी पंक्ति में बायाँ-दायाँ पलटना व कॉलम संरेखण',
          },
          formula: {
            en: 'Top Row (South ↓): ← Right | Left →   ↕   Bottom Row (North ↑): ← Left | Right →',
            hi: 'ऊपरी पंक्ति (दक्षिण ↓): ← दायाँ | बायाँ →   ↕   निचली पंक्ति (उत्तर ↑): ← बायाँ | दायाँ →',
          },
          points: [
            {
              en: '**Top Row faces South (`↓`)**: Their Right points **Left (`←`)** on your paper, and their Left points **Right (`→`)** on your paper.',
              hi: '**ऊपरी पंक्ति (दक्षिण `↓`)**: उनका दायाँ आपके पन्ने के **बाएँ (`←`)** और उनका बायाँ आपके पन्ने के **दाएँ (`→`)** होता है।',
            },
            {
              en: '**6-Seat Unique Pair Shortcut**: Whenever a 6-seat row says `"Neither A nor D sits at extreme ends AND A is 3rd right of D (North)"`, ONLY `D = pos 2` and `A = pos 5` is possible (`_ D _ _ A _`)!',
              hi: '**6-सीट अनन्य जोड़ी ट्रिक**: जब 6-सीट पंक्ति में कहा जाए "न तो A न ही D अंतिम छोर पर है और A, D के दाएं 3rd है", तो केवल `D = स्थान 2` व `A = स्थान 5` ही संभव है!',
            },
            {
              en: '**Diagonal vs Exact Opposite**: `"Exactly opposite"` means same vertical column (`col i` top faces `col i` bottom). `"Diagonally opposite"` means extreme corners across rows (`Top-Left` vs `Bottom-Right`).',
              hi: '**ठीक सामने vs विकर्णतः विपरीत**: "ठीक सामने" = एक ही ऊर्ध्वाधर कॉलम; "विकर्णतः विपरीत" = एक पंक्ति का बायाँ छोर और दूसरी का दायाँ छोर।',
            },
          ],
          example: {
            title: {
              en: '5-Column Span Shortcut (Team X North vs Team Y South)',
              hi: '5-कॉलम स्पैन शॉर्टकट (टीम X उत्तर बनाम टीम Y दक्षिण)',
            },
            basic: {
              en: 'In Team X (`North ↑`): `D` is 3rd right of `A` (`A _ _ D`), and `G` faces `D`. In Team Y (`South ↓`): `B` is immediate right (`←`) of `G`, and `H` is 3rd right (`←`) of `B` → `H _ _ B G` spans 5 columns automatically!',
              hi: 'टीम X (`उत्तर ↑`): `D`, `A` के दाएं 3rd (`A _ _ D`) और `G`, `D` के सामने। टीम Y (`दक्षिण ↓`): `B`, `G` के तुरंत दाएं (`←`) और `H`, `B` के दाएं 3rd (`←`) → `H _ _ B G` पूरे 5 कॉलम एक साथ भर देता है!',
            },
            smart: {
              en: 'Notice `H _ _ B G` spans all 5 seats of Team Y at once, instantly locking `G` at East end (col 5) and `H` at West end (col 1), forcing `F` opposite `H` and `A` at col 2!',
              hi: 'क्योंकि `H _ _ B G` में ठीक 5 स्थान हैं, बिना किसी केस के `G` दाएँ छोर (Col 5) और `H` बाएँ छोर (Col 1) पर फिक्स हो जाते हैं!',
            },
          },
        },
      ],
    },
  ],
  typeWiseGroups: [
    {
      typeId: 'type-1-circular-centre',
      typeNumber: 1,
      title: {
        en: 'Type 1: Circular Arrangement — All Facing Centre',
        hi: 'टाइप 1: वृत्ताकार व्यवस्था — सभी केंद्र की ओर मुख (Centre Facing)',
      },
      conceptHint: {
        en: 'Right = Anticlockwise (ACW) | Left = Clockwise (CW) | Check Who vs And connectors',
        hi: 'दायाँ = वामावर्त (ACW) | बायाँ = दक्षिणावर्त (CW) | जो (Who) बनाम और/जबकि का ध्यान रखें',
      },
      questionIds: ['q1', 'q2', 'q3'],
    },
    {
      typeId: 'type-2-circular-couples-mixed',
      typeNumber: 2,
      title: {
        en: 'Type 2: Circular — Couples, Professions & Mixed Facing (In/Out)',
        hi: 'टाइप 2: वृत्ताकार — विवाहित जोड़े, व्यवसाय एवं मिश्रित मुख (अंदर/बाहर)',
      },
      conceptHint: {
        en: 'Mark △ Male / ○ Female / + Couple | Draw ↑/↓ arrowheads per seat & count Out quota',
        hi: 'पुरुष △ / महिला ○ / जोड़ा + लिखें | हर सीट पर ↑/↓ तीर बनाकर बाहर देखने वालों का कोटा गिनें',
      },
      questionIds: ['q4', 'q5', 'q6'],
    },
    {
      typeId: 'type-3-square-linear',
      typeNumber: 3,
      title: {
        en: 'Type 3: Square Table (Corners + Middles) & Linear Single Row',
        hi: 'टाइप 3: वर्गाकार मेज (कोने + मध्य) व एकल सीधी पंक्ति',
      },
      conceptHint: {
        en: 'Square: 2nd right of Middle = next Middle | Linear: Fuse rigid immediate-neighbour chain first',
        hi: 'वर्ग: मध्य का दायाँ दूसरा = अगला मध्य | पंक्ति: पहले तुरंत पड़ोसियों की चेन जोड़ें',
      },
      questionIds: ['q7', 'q8'],
    },
    {
      typeId: 'type-4-double-parallel-rows',
      typeNumber: 4,
      title: {
        en: 'Type 4: Double / Parallel Rows Facing Each Other (5+5 & 6+6)',
        hi: 'टाइप 4: दोहरी / समानांतर पंक्तियाँ (5+5 एवं 6+6 आमने-सामने)',
      },
      conceptHint: {
        en: 'South (↓) row flips L/R (`← Right | Left →`); align top & bottom columns strictly',
        hi: 'दक्षिण (↓) पंक्ति में `← दायाँ | बायाँ →` पलटें व ऊपर-नीचे कॉलम मिलाएं',
      },
      questionIds: ['q9', 'q10', 'q11'],
    },
  ],
  pyqBank: [
    {
      id: 'q1',
      examTag: 'Sitting Concept • Type 1A (Circle Centre)',
      level: 'level1_basic',
      question: {
        en: 'M, N, P, R, T, W, F and H are sitting around a circle facing the centre. P is third to the left of M and second to the right of T. N is second to the right of P. R is second to the right of W who is second to the right of M. F is not an immediate neighbour of P.\nWho sits second to the left of H?',
        hi: 'M, N, P, R, T, W, F और H केंद्र की ओर मुँह किए एक वृत्त के गिर्द बैठे हैं। P, M के बाएं तीसरा और T के दाएं दूसरा है। N, P के दाएं दूसरा है। R, W के दाएं दूसरा है जो M के दाएं दूसरा है। F, P का निकटतम पड़ोसी नहीं है।\nH के बाएं को दूसरे स्थान पर कौन बैठा है?',
      },
      options: {
        en: ['R', 'T', 'F', 'N'],
        hi: ['R', 'T', 'F', 'N'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Circular — All Facing Centre (Who Connector)', hi: 'वृत्ताकार — केंद्रोन्मुख (Who कनेक्टर)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Fix `M` at bottom (6:00, facing centre). `P` is 3rd left (CW) of `M` → 10:30.\n2. `P` is 2nd right (ACW) of `T` → `T` is 2nd left (CW) of `P` → 1:30.\n3. `N` is 2nd right (ACW) of `P` → 7:30.\n4. `W` is 2nd right (ACW) of `M` → 3:00. Since **"who"** refers to `W`, `R` is 2nd right of `W` → 12:00.\n5. Open seats: 4:30 and 9:00 (`P`\'s neighbour). Since `F` is not next to `P`, **`F` = 4:30** and **`H` = 9:00**.\n6. Clockwise from 12:00: **`R — T — W — F — M — N — H — P`**.\n7. 2nd left (CW) of `H` (9:00): `P` (1st) → **`R` (2nd)**!',
              hi: '1. `M` को 6:00 (केंद्र की ओर) रखें। `P`, `M` के बाएं (CW) तीसरा → 10:30।\n2. `P`, `T` के दाएं दूसरा → `T`, `P` के बाएं (CW) दूसरा → 1:30।\n3. `N`, `P` के दाएं (ACW) दूसरा → 7:30।\n4. `W`, `M` के दाएं (ACW) दूसरा → 3:00। यहाँ **"जो (who)"** `W` के लिए है, अतः `R`, `W` के दाएं दूसरा → 12:00।\n5. बची सीटें 4:30 व 9:00: `F`, `P` का पड़ोसी नहीं है → **`F` = 4:30** और **`H` = 9:00**।\n6. 12:00 से दक्षिणावर्त क्रम: **`R — T — W — F — M — N — H — P`**।\n7. `H` (9:00) के बाएं (CW) दूसरा: `P` (1st) → **`R` (2nd)**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Anchor Chain Shortcut', hi: 'विधि 2: एंकर चेन शॉर्टकट' },
            steps: {
              en: 'Chain the `M` anchor both ways at once: `M → 2R = W → 2R = R` (12:00) and `M → 3L = P → 2L = T` (1:30) — filling 5 of 8 seats in 10 seconds before dropping `N, F, H`!',
              hi: '`M` एंकर को दोनों ओर एक साथ बढ़ाएं: `M → 2R = W → 2R = R` व `M → 3L = P → 2L = T` से एक झटके में 5 सीटें भर जाती हैं!',
            },
          },
        ],
        trap: {
          en: 'Wait on `"who"`! `"R is 2nd right of W who is 2nd right of M"` means `W` (not `R`) is 2nd right of `M`.',
          hi: '"जो (who)" का अर्थ पास वाला `W` है (`R` नहीं)! गलती से `R` को `M` के दाएँ दूसरा न बैठा दें।',
        },
        takeaway: {
          en: 'Clockwise ring: `R — T — W — F — M — N — H — P` → 2nd left of `H` = `R`.',
          hi: 'दक्षिणावर्त क्रम: `R — T — W — F — M — N — H — P` → `H` के बाएं दूसरा = `R`।',
        },
      },
    },
    {
      id: 'q2',
      examTag: 'Sitting Concept • Type 1A (Circle Centre)',
      level: 'level1_basic',
      question: {
        en: 'Eight executives J, K, L, M, N, O, P, and Q are sitting around a circular table for a meeting (facing centre). J is second to the right of P who is third to the right of K. M is second to the left of O who sits between P and J. L is not a neighbour of K or N.\nWho sits exactly opposite to O?',
        hi: 'आठ एक्जिक्यूटिव J, K, L, M, N, O, P और Q एक गोल मेज के गिर्द (केंद्रोन्मुख) एक बैठक के लिए बैठे हैं। J, P के दाएं को दूसरा है, जो K के दाएं को तीसरा है। M, O के बाएं को दूसरा है जो P और J के बीच बैठा है। L, K या N का पड़ोसी नहीं है।\nO के ठीक विपरीत कौन बैठा है?',
      },
      options: {
        en: ['Q', 'K', 'N', 'M'],
        hi: ['Q', 'K', 'N', 'M'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Circular Centre — Negative Exclusion', hi: 'वृत्ताकार केंद्रोन्मुख — निषेध निष्कासन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Fix `K` at 10:30. `P` is 3rd right (ACW) of `K` → 6:00.\n2. `J` is 2nd right (ACW) of `P` → 3:00.\n3. `O` sits between `P` (6:00) and `J` (3:00) → 4:30. `M` is 2nd left (CW) of `O` → 7:30.\n4. Remaining seats: 9:00, 12:00, 1:30. `L` is not a neighbour of `K` (eliminates 9:00 & 12:00) → **`L` = 1:30**.\n5. Since `L` (1:30) is also not a neighbour of `N`, `N` cannot take 12:00 → **`N` = 9:00**, leaving **`Q` = 12:00**.\n6. Clockwise from 12:00: **`Q — L — J — O — P — M — N — K`**.\n7. Opposite `O` (4:30) = 10:30 = **`K`**!',
              hi: '1. `K` को 10:30 पर रखें। `P`, `K` के दाएं (ACW) तीसरा → 6:00।\n2. `J`, `P` के दाएं (ACW) दूसरा → 3:00।\n3. `O`, `P` और `J` के बीच → 4:30। `M`, `O` के बाएं (CW) दूसरा → 7:30।\n4. बची सीटें 9:00, 12:00, 1:30: `L`, `K` का पड़ोसी नहीं (9:00 व 12:00 कटे) → **`L` = 1:30**।\n5. `L`, `N` का भी पड़ोसी नहीं → `N` = 12:00 नहीं हो सकता → **`N` = 9:00**, व **`Q` = 12:00**।\n6. दक्षिणावर्त क्रम: **`Q — L — J — O — P — M — N — K`**।\n7. `O` (4:30) के ठीक विपरीत 10:30 = **`K`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Negative Filter Shortcut', hi: 'विधि 2: निषेध फ़िल्टर शॉर्टकट' },
            steps: {
              en: 'Negative clue `"L not neighbour of K"` immediately kills 2 of 3 open slots (9:00 & 12:00), locking `L` at 1:30 and forcing `N` away from `L` to 9:00 in one glance!',
              hi: '"`L`, `K` का पड़ोसी नहीं" सुनते ही 3 में से 2 सीटें कट जाती हैं — `L` (1:30) और `N` (9:00) बिना ट्रायल के लॉक!',
            },
          },
        ],
        trap: {
          en: 'Both `who` clauses appear here (`P` is 3rd right of `K`; `O` sits between `P` and `J`) — attach each to the immediately preceding name.',
          hi: 'यहाँ दो बार "जो (`who`)" आया है — पहला `P` के लिए और दूसरा `O` के लिए! क्रम ध्यान से पढ़ें।',
        },
        takeaway: {
          en: 'Clockwise ring: `Q — L — J — O — P — M — N — K` → Opposite `O` = `K`.',
          hi: 'दक्षिणावर्त क्रम: `Q — L — J — O — P — M — N — K` → `O` के विपरीत = `K`।',
        },
      },
    },
    {
      id: 'q3',
      examTag: 'Sitting Concept • Type 1A (Coupled Block)',
      level: 'level2_mod',
      question: {
        en: 'A, B, C, D, E, F, G and H are sitting around a circle, facing the centre. E and G always sit next to each other. D sits third to the right of C. F sits second to the left of H. C never sits next to A while D never sits next to G. H is not the neighbour of D and C.\nWho sits between C and H?',
        hi: 'A, B, C, D, E, F, G और H केंद्र की ओर मुँह करके एक वृत्त के गिर्द बैठे हैं। E और G हमेशा एक दूसरे के निकट बैठते हैं। D, C के दाएं को तीसरे स्थान पर है। F, H के बाएं को दूसरे स्थान पर है। C कभी भी A के अगले स्थान पर नहीं बैठता है जबकि D कभी भी G के अगले स्थान पर नहीं बैठता है। H, D और C का पड़ोसी नहीं है।\nC और H के बीच कौन बैठा है?',
      },
      options: {
        en: ['A', 'G', 'B', 'E'],
        hi: ['A', 'G', 'B', 'E'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Circular Centre — Coupled Block & Buffer', hi: 'वृत्ताकार — युग्मित ब्लॉक [E—G]' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Fix `C` at 6:00. `D` is 3rd right (ACW) of `C` → 1:30.\n2. `H` is NOT a neighbour of `D` (12:00, 3:00) or `C` (4:30, 7:30) → **`H` = 9:00** or 10:30.\n3. Coupled pair `[E—G]` needs 2 adjacent seats where `G` is NOT next to `D` (1:30). Placing **`E` = 3:00** and **`G` = 4:30** keeps `E` as buffer between `D` and `G`!\n4. Now `H` cannot take 10:30? Test `H` at 9:00 → `F` (2nd left/CW of `H`) = 12:00. (Wait: if `H` were at 10:30, 2nd left = 1:30 = `D`, impossible!). So **`H` = 9:00** and **`F` = 12:00**.\n5. Remaining seats 10:30 & 7:30 for `A` & `B`: since `C` (6:00) never touches `A`, **`A` = 10:30** and **`B` = 7:30**.\n6. Clockwise: **`F — D — E — G — C — B — H — A`** → Between `C` and `H` = **`B`**!',
              hi: '1. `C` को 6:00 पर रखें → `D` (दाएं 3rd, ACW) = 1:30।\n2. `H`, `D` व `C` का पड़ोसी नहीं → `H` के लिए केवल 9:00 या 10:30 बचे।\n3. युग्म `[E—G]` साथ बैठेगा पर `G`, `D` के पास नहीं: **`E` = 3:00** व **`G` = 4:30** रखें (`E` बीच में बफर बनेगा)।\n4. यदि `H` = 10:30 लें, तो बाएं 2nd (1:30) पर पहले से `D` है `✗` → अतः **`H` = 9:00** और **`F` = 12:00**।\n5. बचे 10:30 व 7:30 पर `A` व `B`: `C` (6:00) के बगल `A` नहीं बैठ सकता → **`A` = 10:30**, **`B` = 7:30**।\n6. क्रम: **`F — D — E — G — C — B — H — A`** → `C` व `H` के बीच **`B`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Buffer Block Trick', hi: 'विधि 2: बफर ब्लॉक ट्रिक' },
            steps: {
              en: 'Notice `H` (not next to `D` or `C`) + `F = 2nd left of H` instantly kills 10:30 (since 2nd left hits `D`!), locking `H = 9:00`, `F = 12:00`, and `[E—G]` into `3:00–4:30`!',
              hi: '`H` की संभावित सीट `10:30` पर बाएँ 2nd में `D` टकराता है, इसलिए `H = 9:00` व `F = 12:00` तुरंत तय हो जाते हैं, फिर `[E—G]` अपने-आप `3:00–4:30` में फिट होता है!',
            },
          },
        ],
        trap: {
          en: '"While" in "C never sits next to A while D never sits next to G" introduces a separate negative condition on `D`, not on `A`!',
          hi: '"C कभी A के पास नहीं जबकि D कभी G के पास नहीं" — दोनों अलग-अलग नकारात्मक शर्तें हैं।',
        },
        takeaway: {
          en: 'Clockwise ring: `F — D — E — G — C — B — H — A` → Between `C` & `H` = `B`.',
          hi: 'दक्षिणावर्त क्रम: `F — D — E — G — C — B — H — A` → `C` और `H` के बीच = `B`।',
        },
      },
    },
    {
      id: 'q4',
      examTag: 'Sitting Concept • Type 1B (Couples & Professions)',
      level: 'level3_hard',
      question: {
        en: 'J, P, Q, R, S, T, U and V are 4 married couples sitting in a circle facing the centre. The professions of the males are Lecturer, Lawyer, Doctor and Scientist. Among the males, only R (Lawyer) and V (Scientist) are sitting together. Each man sits beside his wife. U, wife of the Lecturer, is 2nd right of V. T sits between U and V. P is wife of the Doctor. Q is not the Doctor. S is a Male.\nWhich pair represents the Doctor and his wife?',
        hi: 'J, P, Q, R, S, T, U और V चार विवाहित जोड़े केंद्र की ओर मुँह करके एक वृत्त में बैठे हैं। पुरुषों के व्यवसाय लेक्चरर, वकील, डॉक्टर और वैज्ञानिक हैं। पुरुषों में केवल R (वकील) और V (वैज्ञानिक) एक साथ बैठे हैं। प्रत्येक पुरुष अपनी पत्नी के बगल में बैठा है। लेक्चरर की पत्नी U, V के दाएं दूसरे स्थान पर बैठी है। T, U और V के बीच में है। P डॉक्टर की पत्नी है। Q डॉक्टर नहीं है। S एक पुरुष है।\nइनमें से कौन-सा युग्म डॉक्टर और उसकी पत्नी को दर्शाता है?',
      },
      options: {
        en: ['S and P', 'Q and U', 'V and T', 'R and J'],
        hi: ['S और P', 'Q और U', 'V और T', 'R और J'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Circular — Married Couples & Professions', hi: 'वृत्ताकार — विवाहित जोड़े एवं व्यवसाय' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Fix `V(△, Sci)` at 6:00. `U(○, wife of Lect)` is 2nd right (ACW) of `V` → 3:00. `T` sits between `U` & `V` → 4:30.\n2. Only `R` & `V` sit together among males (`△`), so `R(△, Law)` MUST sit on `V`\'s other side (7:30), forcing `T(○)` to be `V`\'s wife (`V+T`).\n3. `U`\'s husband (Lecturer) sits beside `U` at 1:30 (`T` is female). `R`\'s wife sits beside `R` at 9:00. So 10:30 & 12:00 hold the Doctor couple (`S(△, Dr.)` + `P(○)`).\n4. Since `Q` is not Doctor, **`Q(△, Lecturer)` = 1:30** beside `U` (`Q+U`).\n5. Remaining male `S(△, Dr.)` cannot sit at 12:00 (beside male `Q`!), so **`S` = 10:30** and **`P(○)` = 12:00**, leaving **`J(○)` = 9:00** beside `R` (`R+J`).\n6. Doctor & wife = **`S and P`**!',
              hi: '1. `V(△, वैज्ञानिक)` 6:00 पर; `U(○, लेक्चरर की पत्नी)` दाएँ 2nd (3:00) पर; `T` बीच में (4:30) पर।\n2. पुरुषों में केवल `R` और `V` साथ हैं, अतः `R(△, वकील)` पक्का 7:30 पर व `T(○)`, `V` की पत्नी होगी (`V+T`)।\n3. `U` का पति (लेक्चरर) 1:30 पर व `R` की पत्नी 9:00 पर होगी। बची 10:30 व 12:00 पर डॉक्टर जोड़ा होगा (`S` पुरुष है व `P` डॉक्टर की पत्नी)।\n4. चूँकि `Q` डॉक्टर नहीं है → **`Q(△, लेक्चरर)` = 1:30** (`Q+U`)।\n5. पुरुष `S` 12:00 पर (`Q` के बगल) नहीं बैठ सकता → **`S(डॉक्टर)` = 10:30**, **`P` = 12:00**, और **`J` = 9:00** (`R+J`)।\n6. डॉक्टर व उसकी पत्नी = **`S और P`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Male Alternation Filter', hi: 'विधि 2: पुरुष एकांतर फ़िल्टर' },
            steps: {
              en: 'Lock `"Only R & V sit together among males"` as an alternation filter: `Q` at 1:30 immediately blocks 12:00 for `S`, leaving `S` at 10:30 (`S+P`) and `J` at 9:00 (`R+J`)!',
              hi: '"सिर्फ R & V साथ" नियम से `Q(1:30)` के कारण 12:00 पर कोई पुरुष नहीं बैठ सकता — इसलिए `S` पक्का 10:30 पर व `P` 12:00 पर लॉक!',
            },
          },
        ],
        trap: {
          en: 'Wait on genders! Notice `S` & `P` must sit beside each other (`10:30` & `12:00`), and putting `S` at 12:00 would illegally place two males (`S` & `Q`) adjacent!',
          hi: 'यदि `S` को 12:00 पर रख दिया तो `S` और `Q` दो पुरुष साथ आ जाएंगे — जो नियम के विरुद्ध है!',
        },
        takeaway: {
          en: 'Couples: `S(Dr.)+P`, `Q(Lect)+U`, `V(Sci)+T`, `R(Law)+J`.',
          hi: 'विवाहित जोड़े: `S(डॉक्टर)+P`, `Q(लेक्चरर)+U`, `V(वैज्ञानिक)+T`, `R(वकील)+J`।',
        },
      },
    },
    {
      id: 'q5',
      examTag: 'Sitting Concept • Type 1C (7-Seat Mixed)',
      level: 'level2_mod',
      question: {
        en: 'Seven people A, B, C, D, E, F and G are sitting in a circle. Five of them face the centre while two face opposite to the centre. C sits 3rd left of D and both face the centre. E is neither an immediate neighbour of D nor of C. The one sitting exactly between D and F faces opposite to the centre. G sits 3rd right of A and G faces the centre. One of B\'s neighbours faces opposite to the centre.\nWhich two persons are facing opposite to the centre?',
        hi: 'सात व्यक्ति A, B, C, D, E, F और G एक वृत्त में बैठे हैं। पाँच का मुँह केंद्र की ओर जबकि दो का मुँह केंद्र से विपरीत दिशा में है। C, D के बाएं तीसरा है और दोनों केंद्र की ओर देखते हैं। E न तो D का न ही C का पड़ोसी है। जो D व F के ठीक बीच में है उसका मुँह केंद्र से विपरीत दिशा में है। G, A के दाएं तीसरा है और केंद्र की ओर देखता है। B के एक पड़ोसी का मुँह केंद्र से विपरीत दिशा में है।\nकिन दो व्यक्तियों का मुँह केंद्र से विपरीत दिशा में है?',
      },
      options: {
        en: ['A and B', 'A and E', 'E and F', 'C and G'],
        hi: ['A और B', 'A और E', 'E और F', 'C और G'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Circular — 7-Seat Mixed Facing (5 In, 2 Out)', hi: 'वृत्ताकार — 7 सीटें मिश्रित (5 अंदर, 2 बाहर)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Number 7 seats `0..6` clockwise (`3` at bottom = `D(In)`). `C(In)` is 3rd left (CW) of `D` → seat `6`.\n2. `E` is neither next to `D(3)` [seats 2,4] nor `C(6)` [seats 5,0] → **`E` = seat `1`**!\n3. One person sits between `D(3)` and `F`, facing Out. Placing `F` at seat `5` puts seat `4` between `D` and `F` (`A` faces **Out**). (Putting `F` at `1` hits `E` `✗`).\n4. Check `G` (3rd right of `A`) at seat `4` facing **Out**: Right = **CW** → `5(F) → 6(C) → 0(G)`! Thus **`G(In)` = seat `0`**, leaving **`B` = seat `2`**.\n5. One of `B(2)`\'s neighbours (`E(1)` or `D(3)`) faces Out. Since `D` faces In, **`E` faces Out**.\n6. Clockwise from top: **`G(In) — E(Out) — B(In) — D(In) — A(Out) — F(In) — C(In)`** → 2 Out = **`A and E`**!',
              hi: '1. घड़ी की दिशा में 7 सीटें `0..6` लें (`3` नीचे = `D(अंदर)`)। `C(अंदर)` बाएं (CW) 3rd → सीट `6`।\n2. `E`, `D(3)` और `C(6)` किसी के बगल नहीं → **`E` = सीट `1`** पक्की!\n3. `D(3)` व `F` के बीच 1 व्यक्ति (बाहर मुख) है: `F` = सीट `5` व बीच की सीट `4` पर `A(बाहर)` आएगा।\n4. `A(4, बाहर)` से दायाँ = **CW**: `5(F) → 6(C) → 0(G)`! अतः **`G(अंदर)` = सीट `0`** व बची सीट `2` = **`B`**।\n5. `B(2)` के एक पड़ोसी (`E(1)` या `D(3)`) का मुँह बाहर है: `D` अंदर है तो **`E` बाहर** होगा।\n6. क्रम: **`G(अंदर) — E(बाहर) — B(अंदर) — D(अंदर) — A(बाहर) — F(अंदर) — C(अंदर)`** → दोनों बाहर: **`A और E`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Quota-Lock Shortcut', hi: 'विधि 2: कोटा-लॉक शॉर्टकट' },
            steps: {
              en: 'First lock `E` (neither next to `D` nor `C` leaves ONLY 1 seat in a 7-seat ring!). Then count the Out quota (`2`): once `A` (between `D` & `F`) and `E` (neighbour of `B`) take both Out slots, all 5 others (`B, C, D, F, G`) MUST face Centre!',
              hi: '7-सीट में "E न D न C के बगल" से `E` की इकलौती सीट तुरंत लॉक होती है! फिर बाहर-मुख का कोटा (`2`) `A` और `E` पर पूरा होते ही बाकी 5 अपने-आप अंदर हो जाते हैं।',
            },
          },
        ],
        trap: {
          en: 'Remember `A` faces **Outward**, so `3rd right of A` moves **Clockwise** (`A → F → C → G`), NOT Anticlockwise!',
          hi: '`A` का मुँह **बाहर** है, इसलिए `A` के दाएं तीसरा **दक्षिणावर्त (CW)** (`A → F → C → G`) गिना जाएगा!',
        },
        takeaway: {
          en: 'Clockwise 7-ring: `G(In) — E(Out) — B(In) — D(In) — A(Out) — F(In) — C(In)` → Out = `A, E`.',
          hi: '7-सीट क्रम: `G(In) — E(Out) — B(In) — D(In) — A(Out) — F(In) — C(In)` → बाहर = `A, E`।',
        },
      },
    },
    {
      id: 'q6',
      examTag: 'Sitting Concept • Type 1C (8-Seat Mixed)',
      level: 'level3_hard',
      question: {
        en: 'Eight persons L, M, N, O, B, C, A and D sit in a circle: 3 facing centre, 5 facing opposite. Two persons sit between D & A and 2 between B & A. N sits 2nd left of C (who faces centre). M faces centre and sits 3rd right of B. O is not a neighbour of D. N sits 3rd left of O, who is 2nd right of L (who faces opposite to centre). O is not opposite to B or N. Immediate neighbours of B face opposite directions to each other.\nWhich three persons are facing the centre?',
        hi: 'आठ व्यक्ति L, M, N, O, B, C, A और D एक घेरे में बैठे हैं — 3 केंद्र की ओर और 5 केंद्र से विपरीत। D व A के बीच दो और B व A के बीच दो व्यक्ति हैं। N, C के बाएं से दूसरा है (C केंद्र की ओर है)। M केंद्र की ओर है और B के दाएं तीसरा है। O, D का पड़ोसी नहीं है। N, O के बाएं तीसरा है और O, L के दाएं दूसरा है (L केंद्र से विपरीत देखता है)। O, B और N के सामने नहीं है। B के निकटतम पड़ोसियों का मुख एक-दूसरे के विपरीत दिशा में है।\nकिन तीन व्यक्तियों का मुँह केंद्र की ओर है?',
      },
      options: {
        en: ['C, D and M', 'C, M and O', 'L, N and O', 'A, B and D'],
        hi: ['C, D और M', 'C, M और O', 'L, N और O', 'A, B और D'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Circular — 8-Seat Mixed (3 In, 5 Out)', hi: 'वृत्ताकार — 8 सीटें मिश्रित (3 अंदर, 5 बाहर)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. `"2 between D & A and 2 between B & A"` fixes `A` at 6:00, `D` at 1:30, and `B` at 10:30 (mirror case fails `O` constraints).\n2. `M(In)` is 3rd right of `B` (10:30): testing `B(Out)` → Right = CW → `M` = 3:00 (`In`).\n3. `C(In)` has `N` 2nd left (CW) → `C` = 9:00 (`In`), `N` = 12:00.\n4. `O` is not next to `D(1:30)` (rules out 4:30) and not opposite `B(10:30)` or `N(12:00)` → **`O` = 7:30**, **`L(Out)` = 4:30** (`L(Out)` → 2nd right CW = `O` ✓).\n5. Now check `N(12:00)` is **3rd left** of `O(7:30)`: moving 7:30 → 9:00 → 10:30 → 12:00 is **Clockwise (CW)**, so `O` MUST face **Centre (`In`)** (where Left = CW)!\n6. `B(10:30)`\'s neighbours are `C(9:00, In)` and `N(12:00)` → facing opposite means `N` faces **Out**.\n7. Quota `3 In` is now FULL (`C, M, O`), so remaining `D, A, L, B, N` all face **Out**! Clockwise: `N(Out) — D(Out) — M(In) — L(Out) — A(Out) — O(In) — C(In) — B(Out)` → 3 In = **`C, M and O`**!',
              hi: '1. "D व A तथा B व A के बीच 2 व्यक्ति" से `A` = 6:00, `D` = 1:30 व `B` = 10:30 तय होते हैं।\n2. `B(10:30, बाहर)` के दाएं (CW) तीसरा = `M` (3:00, अंदर)।\n3. `C(9:00, अंदर)` के बाएं (CW) दूसरा = `N` (12:00)।\n4. `O`, `D(1:30)` का पड़ोसी नहीं और `B, N` के विपरीत नहीं → **`O` = 7:30**, **`L(बाहर)` = 4:30** (`L` के दाएं 2nd = `O` ✓)।\n5. `N(12:00)`, `O(7:30)` के **बाएं तीसरा** है (7:30 से 12:00 = **दक्षिणावर्त CW**), अतः `O` का मुँह पक्का **केंद्र की ओर (`In`)** है!\n6. `B` के पड़ोसी `C(अंदर)` व `N` विपरीत देखते हैं → `N` = **बाहर**।\n7. `3 केंद्रोन्मुख` का कोटा **`C, M और O`** पर पूरा हो जाता है; शेष `N, D, L, A, B` बाहर देखते हैं!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Triangle + Quota Shortcut', hi: 'विधि 2: त्रिभुज व कोटा शॉर्टकट' },
            steps: {
              en: 'Symmetric clue `"2 between D & A and 2 between B & A"` locks `{A, B, D}` at `(1, 4, 7)` immediately. Then `"N is 3rd left of O"` going clockwise from 7:30 to 12:00 proves **`O` faces In** — filling all 3 In seats (`C, M, O`) cleanly!',
              hi: '"2 व्यक्ति बीच में" से `{A, B, D}` एक त्रिकोण में फिक्स होते हैं, और `O(7:30) → CW → N(12:00)` बायाँ होने से `O` पक्का केंद्र की ओर (`In`) सिद्ध हो जाता है → `C, M, O`!',
            },
          },
        ],
        trap: {
          en: 'Carefully check `O → N` direction! Because `N` is 3 steps Clockwise from `O` and is stated as 3rd **Left** of `O`, `O` MUST face Centre (`In`), NOT Outside!',
          hi: '`O(7:30)` से `N(12:00)` दक्षिणावर्त (CW) है और प्रश्न इसे **बायाँ** कहता है — अतः `O` केंद्र की ओर (`In`) देखता है, बाहर नहीं!',
        },
        takeaway: {
          en: '3 Facing Centre: `C, M, O` | 5 Facing Outside: `N, D, L, A, B`.',
          hi: 'केंद्र की ओर 3: `C, M, O` | बाहर की ओर 5: `N, D, L, A, B`।',
        },
      },
    },
    {
      id: 'q7',
      examTag: 'Sitting Concept • Type 1D (Square Table)',
      level: 'level2_mod',
      question: {
        en: 'A, B, C, D, E, F, G and H sit around a square table facing the centre: 4 at corners, 4 at middles of sides. A sits 2nd right of F; F sits in the middle of a side. G (not at any corner) sits 2nd right of D. Only two people sit between D and B (from one side). C is not an immediate neighbour of G. H sits 2nd left of B. E is not an immediate neighbour of G or F.\nWho sits at the four corners of the table?',
        hi: 'A, B, C, D, E, F, G और H एक वर्गाकार मेज के चारों ओर केंद्र की ओर मुँह करके बैठे हैं — चार कोनों पर और चार भुजाओं के मध्य में। A, F के दाएं दूसरा है; F भुजा के मध्य में है। G (जो किसी कोने पर नहीं है) D के दाएं दूसरा है। D और B के बीच केवल दो व्यक्ति हैं (एक ओर से)। C, G के बगल में नहीं है। H, B के बाएं दूसरा है। E, G या F के बगल में नहीं है।\nमेज के चारों कोनों पर कौन-कौन बैठे हैं?',
      },
      options: {
        en: ['A, D, F, G', 'B, C, E, H', 'A, B, C, D', 'E, F, G, H'],
        hi: ['A, D, F, G', 'B, C, E, H', 'A, B, C, D', 'E, F, G, H'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Square Table — 4 Corners & 4 Side Middles', hi: 'वर्गाकार मेज — 4 कोने व 4 भुजा मध्य' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Fix `F` at Bottom-Middle (facing centre). `A` is 2nd right (ACW) → Right-Middle.\n2. `G` is in a Middle seat (Top or Left) and is 2nd right (ACW) of `D` → `D` must also be a Middle! Putting `D` = Top-Middle gives `G` = Left-Middle.\n3. Thus all 4 Middles are `{D, G, F, A}`, leaving the 4 Corners for **`{B, C, E, H}`**!\n4. Complete check: `2` between `D`(Top) & `B` + `H` 2nd left (CW) of `B` → `B` = Bottom-Left, `H` = Top-Left. `E` not next to `G` or `F` → `E` = Top-Right, leaving `C` = Bottom-Right (away from `G` ✓).',
              hi: '1. `F` को निचली भुजा के मध्य में रखें → `A` (दाएं 2nd, ACW) = दायाँ मध्य।\n2. `G` (मध्य सीट) `D` के दाएं 2nd (ACW) है → `D` भी मध्य सीट पर होगा! `D` = ऊपरी मध्य व `G` = बायाँ मध्य।\n3. चारों मध्य `{D, G, F, A}` भर गए, अतः चारों कोने **`{B, C, E, H}`** के हैं!\n4. पूरा मिलान: `B` = नीचे-बायाँ कोना, `H` = ऊपर-बायाँ कोना, `E` = ऊपर-दायाँ कोना (`G, F` से दूर) व `C` = नीचे-दायाँ कोना।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Alternation 5-Sec Trick', hi: 'विधि 2: कोना-मध्य एकांतर ट्रिक' },
            steps: {
              en: 'A square alternates `Corner–Middle–Corner–Middle`. So `F` (Middle) → `A` (Middle) AND `D` → `G` (Middle) puts `D` on a Middle too! All 4 Middles = `{A, D, F, G}`, so Corners MUST be **`{B, C, E, H}`**!',
              hi: 'कोना-मध्य एकांतर के कारण `F → A` और `D → G` चारों मध्य `{A, D, F, G}` को लॉक कर देते हैं — बचे चारों लोग **`{B, C, E, H}`** पक्का कोनों पर होंगे!',
            },
          },
        ],
        trap: {
          en: 'Don\'t waste time placing Corners before finishing the 4 Middles (`F → A`, `D → G`)!',
          hi: 'चारों मध्य सीटें भरे बिना कोनों पर लोगों को बिठाने से अनावश्यक केस बनते हैं।',
        },
        takeaway: {
          en: 'Corners (CW from Top-Left): `H, E, C, B` | Sides: `D, A, F, G`.',
          hi: 'कोने (TL से CW): `H, E, C, B` | भुजा मध्य: `D, A, F, G`।',
        },
      },
    },
    {
      id: 'q8',
      examTag: 'Sitting Concept • Type 1E (Linear Single Row)',
      level: 'level1_basic',
      question: {
        en: 'Seven players Amanat, Bushra, Tamanna, Aliya, Salma, Fatima and Damini are standing in a line facing North. Salma and Bushra have two players between them. Aliya and Fatima have two players between them. Damini is immediate right of Aliya and immediate left of Bushra. Amanat is immediate right of Tamanna. Amanat and Aliya have one player between them.\nWho stands exactly in the middle of the line?',
        hi: '7 खिलाड़ी अमानत, बुशरा, तमन्ना, आलिया, सलमा, फातिमा और दामिनी उत्तर की ओर मुँह कर एक लाइन में खड़ी हैं। सलमा और बुशरा के बीच दो खिलाड़ी हैं। आलिया और फातिमा के बीच दो खिलाड़ी हैं। दामिनी, आलिया के तुरंत दाहिने और बुशरा के तुरंत बाएं है। अमानत, तमन्ना के तुरंत दाहिने है। अमानत और आलिया के बीच एक खिलाड़ी है।\nपंक्ति के ठीक बीच में कौन खड़ी है?',
      },
      options: {
        en: ['Salma / सलमा', 'Aliya / आलिया', 'Damini / दामिनी', 'Amanat / अमानत'],
        hi: ['सलमा', 'आलिया', 'दामिनी', 'अमानत'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Linear Single Row — Chain Fusion', hi: 'एकल सीधी पंक्ति — चेन जोड़ ट्रिक' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Combine immediate-neighbour clues into a rigid 3-block: **`Aliya — Damini — Bushra`** (`Al — D — B`).\n2. `"2 between Aliya & Fatima"`: `D` & `B` are already right of `Aliya` → put `Fatima` right of `Bushra` → **`Al — D — B — F`** (4 locked).\n3. `"2 between Salma & Bushra"`: place `Salma` left of `Aliya` (`Al, D` sit between `S` & `B`) → **`S — Al — D — B — F`** (5 locked).\n4. `"Amanat immediate right of Tamanna"` (`T — Am`) and `"1 between Amanat & Aliya"` → place `[T — Am]` on far left (`Salma` sits between `Amanat` & `Aliya`) → **`Tamanna — Amanat — Salma — Aliya — Damini — Bushra — Fatima`**.\n5. Position 4 (middle of 7) = **`Aliya`**!',
              hi: '1. तुरंत पड़ोसियों का ब्लॉक: **`आलिया — दामिनी — बुशरा`** (`Al — D — B`)।\n2. "आलिया-फातिमा के बीच 2" → बुशरा के ठीक दाएँ फातिमा: **`Al — D — B — F`** (4 स्थान)।\n3. "सलमा-बुशरा के बीच 2" → आलिया के बाएँ सलमा: **`S — Al — D — B — F`** (5 स्थान)।\n4. "अमानत, तमन्ना के ठीक दाएँ" (`T — Am`) व अमानत-आलिया के बीच 1 (`सलमा`): **`तमन्ना — अमानत — सलमा — आलिया — दामिनी — बुशरा — फातिमा`**।\n5. 7 में ठीक बीच (4th) = **`आलिया`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Longest Chain Lock', hi: 'विधि 2: लॉन्गेस्ट चेन लॉक' },
            steps: {
              en: 'Build `S — Al — D — B — F` (5 seats) first; this instantly rejects placing `[T — Am]` on the right (`D, B, F` would create 3 gaps instead of 1 between `Am` & `Al`), forcing `T — Am` on the left!',
              hi: 'पहले 5 सीटों का ब्लॉक `S — Al — D — B — F` बनाएं; इससे दाईं ओर `[T — Am]` रखना स्वतः कट जाता है और `आलिया` 4th पर पक्की हो जाती है!',
            },
          },
        ],
        trap: {
          en: 'Avoid putting `Fatima` left of `Aliya` without checking `Salma — Bushra` gap: `F _ _ Al D B` leaves nowhere to put `Salma` 2 seats from `Bushra` without colliding with `F` or breaking `T—Am`!',
          hi: '`फातिमा` को `आलिया` के बाईं ओर रखने पर आगे की शर्तें टकरा जाती हैं — हमेशा `Al — D — B` के दाएँ से चेक करें।',
        },
        takeaway: {
          en: 'L to R order: `Tamanna — Amanat — Salma — Aliya — Damini — Bushra — Fatima` (Middle = `Aliya`).',
          hi: 'बाएँ से दाएँ: `तमन्ना — अमानत — सलमा — आलिया — दामिनी — बुशरा — फातिमा` (मध्य = `आलिया`)।',
        },
      },
    },
    {
      id: 'q9',
      examTag: 'Sitting Concept • Type 1F (Double Row 5+5)',
      level: 'level2_mod',
      question: {
        en: 'Ten persons A, B, C, D, E, F, G, H, I and J sit in two rows of 5 each, facing each other. First row members (B, F, G, H, I) face North. B sits immediate right of H who sits exactly opposite D. C is at an extreme end of the second row and is 2nd left of D. A is immediate right of D and opposite F. G is opposite E who is at an end of the second row. J does not sit at any end.\nWho sits opposite to J?',
        hi: 'दस व्यक्ति A, B, C, D, E, F, G, H, I और J, 5-5 की दो पंक्तियों में आमने-सामने बैठे हैं। पहली पंक्ति के सदस्य उत्तर की ओर देख रहे हैं। पहली पंक्ति में B, H के तुरंत दाएं है जो D के ठीक सामने है। C दूसरी पंक्ति के अंतिम छोर पर है और D के बाएं दूसरा है। A, D के तुरंत दाएं और F के ठीक सामने है। G, E के ठीक सामने है जो दूसरी पंक्ति के एक छोर पर है। J किसी किनारे पर नहीं बैठा है।\nJ के ठीक विपरीत कौन बैठा है?',
      },
      options: {
        en: ['F', 'H', 'B', 'I'],
        hi: ['F', 'H', 'B', 'I'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Parallel Rows — 5+5 Opposite Alignment', hi: 'दोहरी समानांतर पंक्तियाँ — 5+5 व्यवस्था' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Row 2 faces **South (`↓`)**: `Left = →`, `Right = ←`.\n2. `C` is at an end and 2nd left (`→`) of `D` → `C` is at the **Right (East) end**: `_ _ D _ C`.\n3. `A` is immediate right (`←`) of `D` → `_ A D _ C`. Since `E` is at the other end, `E` takes Left end and `J` fills the gap: **`E — A — D — J — C`**.\n4. Map opposites in Row 1 (**North `↑`**): `E ↔ G`, `A ↔ F`, `D ↔ H`.\n5. `B` is immediate right (`→`) of `H` (col 4, opposite `J`), leaving `I` opposite `C`: **`G — F — H — B — I`**.\n6. Opposite `J` = **`B`**!',
              hi: '1. दूसरी पंक्ति **दक्षिण (`↓`)** देखती है: `बायाँ = →`, `दायाँ = ←`।\n2. `C` छोर पर है व `D` के बाएं (`→`) 2nd → `C` दाएँ (पूर्व) छोर पर: `_ _ D _ C`।\n3. `A`, `D` के तुरंत दाएं (`←`) → `_ A D _ C`। दूसरे छोर पर `E` और बीच में `J`: **`E — A — D — J — C`**।\n4. पहली पंक्ति (**उत्तर `↑`**) में सामने: `E ↔ G`, `A ↔ F`, `D ↔ H`।\n5. `B`, `H` के तुरंत दाएं (`→`) → `J` के सामने, और `I`, `C` के सामने: **`G — F — H — B — I`**।\n6. `J` के सामने = **`B`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: South-Header Flip Trick', hi: 'विधि 2: दक्षिण-दिशा फ्लिप ट्रिक' },
            steps: {
              en: 'Write `← Right | Left →` above Row 2 (`↓`). Hearing `"C at end and 2nd left of D"` immediately puts `C` at Col 5 and `D` at Col 3 — solving Row 2 in 5 seconds!',
              hi: 'पंक्ति 2 के ऊपर `← दायाँ | बायाँ →` लिखते ही "C छोर पर व D के बाएँ 2nd" से `C` (Col 5) और `D` (Col 3) बिना सोचे फिक्स हो जाते हैं!',
            },
          },
        ],
        trap: {
          en: 'Never forget Row 2 faces **South** — putting `C` on the West end instead of East end flips every single pair!',
          hi: 'पंक्ति 2 दक्षिण की ओर देखती है — यदि `C` को बाएँ छोर पर मान लिया तो पूरा उत्तर उल्टा हो जाएगा!',
        },
        takeaway: {
          en: 'Row 2 (↓): `E — A — D — J — C` | Row 1 (↑): `G — F — H — B — I` (`J ↔ B`).',
          hi: 'पंक्ति 2 (↓): `E — A — D — J — C` | पंक्ति 1 (↑): `G — F — H — B — I` (`J ↔ B`)।',
        },
      },
    },
    {
      id: 'q10',
      examTag: 'Sitting Concept • Type 1F (Double Row 6+6)',
      level: 'level3_hard',
      question: {
        en: 'Twelve people sit in two parallel rows of 6 each. Row-1 (P, Q, R, S, T, V) faces South; Row-2 (A, B, C, D, E, F) faces North. A sits 3rd right of D, and neither sits at ends. T faces D. V neither faces A nor sits at ends nor beside T. B sits at an end with 2 people between B & E. E does not face V. Two people sit between R & Q. R is not beside T. C does not face V. P is not beside R.\nWho sits facing S?',
        hi: 'बारह लोग 6-6 की दो समानांतर पंक्तियों में बैठे हैं। पंक्ति-1 (P, Q, R, S, T, V) का मुँह दक्षिण की ओर है; पंक्ति-2 (A, B, C, D, E, F) का मुँह उत्तर की ओर है। A, D के दाएं तीसरा है और दोनों किसी छोर पर नहीं हैं। T, D के सामने है। V न तो A के सामने है, न छोर पर, और न T के बगल में। B किसी छोर पर है तथा B व E के बीच 2 लोग हैं। E, V के सामने नहीं है। R व Q के बीच 2 लोग हैं। R, T के बगल में नहीं है। C, V के सामने नहीं है। P, R के बगल में नहीं है।\nS के ठीक सामने कौन बैठा है?',
      },
      options: {
        en: ['E', 'F', 'A', 'B'],
        hi: ['E', 'F', 'A', 'B'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Parallel Rows — 6+6 Unique Anchor Lock', hi: 'दोहरी पंक्तियाँ — 6+6 अनन्य लॉक' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. In Row-2 (`↑`), neither `A` nor `D` at ends + `A` 3rd right of `D` → **`D` = pos 2**, **`A` = pos 5** (`_ D _ _ A _`).\n2. `B` at end with `2` between `B & E`: putting `B = pos 6` gives `E = pos 3` (`_ D E _ A B`). (Putting `B = 1, E = 4` fails `E/V` & `C/V` checks).\n3. Row-1 (`↓`): `T` faces `D` (**pos 2**). `V` cannot sit at ends (`1, 6`), beside `T` (`1, 3`), or opposite `A` (`5`) → **`V` = pos 4**!\n4. Neither `C` nor `E` faces `V` (pos 4) → **`C` = pos 1** and **`F` = pos 4** in Row-2 (`C D E F A B`).\n5. `R` not beside `T`(2) + `2` between `R & Q` → **`R` = pos 6**, **`Q` = pos 3**.\n6. `P` not beside `R`(6) → **`P` = pos 1**, leaving **`S` = pos 5** (`P T Q V S R`).\n7. `S` (pos 5) faces **`A`**!',
              hi: '1. पंक्ति-2 (`↑`) में `D, A` छोर पर नहीं और `A`, `D` के दाएं 3rd → **`D` = स्थान 2**, **`A` = स्थान 5** (`_ D _ _ A _`)।\n2. `B` छोर पर व `B–E` के बीच 2 → **`B` = 6**, **`E` = 3** (`_ D E _ A B`)।\n3. पंक्ति-1 (`↓`): `T = 2` (`D` के सामने)। `V` छोर (`1,6`), `T` के बगल (`1,3`) व `A`(`5`) के सामने नहीं → **`V` = 4** पक्का!\n4. `C`, `V(4)` के सामने नहीं → **`C` = 1**, अतः **`F` = 4** (`C D E F A B`)।\n5. `R`, `T(2)` के बगल नहीं व `R–Q` के बीच 2 → **`R` = 6**, **`Q` = 3**।\n6. `P`, `R(6)` के बगल नहीं → **`P` = 1**, अतः **`S` = 5** (`P T Q V S R`)।\n7. `S` (स्थान 5) के सामने = **`A`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 6-Seat Pos-2 & Pos-5 Lock', hi: 'विधि 2: 6-सीट स्थान 2 व 5 ट्रिक' },
            steps: {
              en: 'In 6 seats, `"neither at ends + 3rd right"` ONLY ever allows `(pos 2, pos 5)`! Then `V` (not ends `1,6`, not beside `T=2`, not opposite `A=5`) leaves ONLY `pos 4`, collapsing the entire 12-person grid immediately.',
              hi: '6-सीट पंक्ति में "दोनों छोर पर नहीं + दाएँ 3rd" केवल `(2, 5)` पर ही बैठ सकता है! फिर `V` के लिए सिर्फ `स्थान 4` बचता है और पूरी 12 लोगों की पहेली खुल जाती है।',
            },
          },
        ],
        trap: {
          en: 'Don\'t miss testing `B = pos 1, E = pos 4`: `E` at pos 4 would face `V` at pos 4, violating `"E does not face V"`!',
          hi: 'यदि `B = 1` व `E = 4` लें तो `E` ठीक `V(4)` के सामने आ जाता है, जो गलत है!',
        },
        takeaway: {
          en: 'Row 1 (↓): `P — T — Q — V — S — R` | Row 2 (↑): `C — D — E — F — A — B` (`S ↔ A`).',
          hi: 'पंक्ति 1 (↓): `P — T — Q — V — S — R` | पंक्ति 2 (↑): `C — D — E — F — A — B` (`S ↔ A`)।',
        },
      },
    },
    {
      id: 'q11',
      examTag: 'Sitting Concept • Type 1F (Team X vs Team Y)',
      level: 'level2_mod',
      question: {
        en: 'Ten members A, B, C, D, E, F, G, H, I & J are split into Team X (5 facing North) and Team Y (5 facing South), sitting opposite each other. D is 3rd right of A and opposite G. B is immediate right of G (facing South). H is 3rd right of B and opposite F. C sits between A & E and opposite I.\nWho sits opposite to A?',
        hi: 'A, B, C, D, E, F, G, H, I और J दस सदस्य टीम X (उत्तर की ओर 5) व टीम Y (दक्षिण की ओर 5) में बंटे हैं और आमने-सामने बैठे हैं। D, A के दाएं को तीसरा है और G के एकदम सामने बैठा है। B, G के एकदम दाएं बैठा है और उसका मुँह दक्षिण की ओर है। H, B के दाएं को तीसरा है और F के ठीक सामने है। C, A व E के बीच और I के सामने बैठा है।\nA के ठीक सामने कौन बैठा है?',
      },
      options: {
        en: ['H', 'J', 'I', 'B'],
        hi: ['H', 'J', 'I', 'B'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Parallel Rows — 5-Column Span Lock', hi: 'दोहरी पंक्तियाँ — 5-कॉलम स्पैन ट्रिक' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. In Team X (`North ↑`), `D` is 3rd right (`→`) of `A`, and `C` sits between `A` & `E` → `A — C — E — D` (4 seats!).\n2. In Team Y (`South ↓`), Right = `←`. `G` faces `D`, `B` is immediate right (`←`) of `G`, and `H` is 3rd right (`←`) of `B` → **`H — _ — _ — B — G`** (all 5 columns locked!).\n3. Thus `D` & `G` are at Col 5 (East end), so Team X is **`F — A — C — E — D`** (`F` opposite `H` at Col 1!).\n4. `I` faces `C` (Col 3), leaving **`J`** at Col 2 in Team Y (`H — J — I — B — G`).\n5. Opposite `A` (Col 2) = **`J`**!',
              hi: '1. टीम X (`उत्तर ↑`) में `D`, `A` के दाएं 3rd व `C`, `A–E` के बीच → `A — C — E — D` (4 स्थान)।\n2. टीम Y (`दक्षिण ↓`) में दायाँ = `←`: `B`, `G` के तुरंत दाएं (`←`) व `H`, `B` के दाएं 3rd (`←`) → **`H — _ — _ — B — G`** (पूरे 5 कॉलम तय!)।\n3. अतः `G` (व `D`) 5वें कॉलम पर व `H` (व `F`) 1st कॉलम पर: टीम X = **`F — A — C — E — D`**।\n4. `I`, `C` के सामने (Col 3) और **`J`** Col 2 पर (`H — J — I — B — G`)।\n5. `A` के सामने = **`J`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 5-Column Span Trick', hi: 'विधि 2: 5-कॉलम स्पैन ट्रिक' },
            steps: {
              en: '`B = immediate right of G` + `H = 3rd right of B` creates a rigid 5-seat span `H _ _ B G` covering the entire row — locking every column (`1..5`) with zero guesswork!',
              hi: '`G` से `B` (1 कदम) व `B` से `H` (3 कदम) मिलकर पूरी 5-सीट की पंक्ति `H _ _ B G` एक ही बार में भर देते हैं!',
            },
          },
        ],
        trap: {
          en: 'Don\'t move `H` to the right of `B` on the page! Team Y faces **South**, so `B`' + "'" + 's 3rd Right moves **Left (`←`)** toward `H`.',
          hi: 'टीम Y का मुँह **दक्षिण** की ओर है, इसलिए `B` के दाएं तीसरा पन्ने के **बाएँ (`←`)** की ओर `H` पर जाएगा!',
        },
        takeaway: {
          en: 'Team Y (↓): `H — J — I — B — G` | Team X (↑): `F — A — C — E — D` (`A ↔ J`).',
          hi: 'टीम Y (↓): `H — J — I — B — G` | टीम X (↑): `F — A — C — E — D` (`A ↔ J`)।',
        },
      },
    },
  ],
  tables: [
    {
      id: 't1',
      title: {
        en: 'Master Facing Direction & Left–Right Cheat Table',
        hi: 'मुख्य दिशा व बायाँ–दायाँ मास्टर तालिका',
      },
      headers: {
        en: ['Arrangement Type', 'Right Direction (दायाँ)', 'Left Direction (बायाँ)', 'Key Visual Rule'],
        hi: ['व्यवस्था प्रकार', 'दायाँ (Right)', 'बायाँ (Left)', 'मुख्य नियम'],
      },
      rows: [
        [
          { en: 'Circle / Square — All Centre', hi: 'वृत्त / वर्ग — सभी केंद्रोन्मुख' },
          { en: 'Anticlockwise (ACW / वामावर्त)', hi: 'वामावर्त (ACW)' },
          { en: 'Clockwise (CW / दक्षिणावर्त)', hi: 'दक्षिणावर्त (CW)' },
          { en: 'Anchor 1st person at 6 o\'clock facing ↑', hi: 'पहले व्यक्ति को 6 बजे (↑) रखें' },
        ],
        [
          { en: 'Circle / Square — All Outside', hi: 'वृत्त / वर्ग — सभी बाहर की ओर' },
          { en: 'Clockwise (CW / दक्षिणावर्त)', hi: 'दक्षिणावर्त (CW)' },
          { en: 'Anticlockwise (ACW / वामावर्त)', hi: 'वामावर्त (ACW)' },
          { en: 'Exact mirror reversal of Centre mode', hi: 'केंद्रोन्मुख का ठीक उल्टा' },
        ],
        [
          { en: 'Circle — Mixed In & Out', hi: 'वृत्त — मिश्रित अंदर व बाहर' },
          { en: 'Per seat arrow (In=ACW, Out=CW)', hi: 'सीट के तीर से (अंदर=ACW, बाहर=CW)' },
          { en: 'Per seat arrow (In=CW, Out=ACW)', hi: 'सीट के तीर से (अंदर=CW, बाहर=ACW)' },
          { en: 'Draw ↑/↓ arrowheads & track In/Out quota', hi: 'हर सीट पर तीर बनाएं व कोटा गिनें' },
        ],
        [
          { en: 'Linear Row — Facing North (↑)', hi: 'सीधी पंक्ति — उत्तर मुख (↑)' },
          { en: 'Toward East (→ right of page)', hi: 'पूर्व की ओर (→ दाएँ)' },
          { en: 'Toward West (← left of page)', hi: 'पश्चिम की ओर (← बाएँ)' },
          { en: 'Natural hand orientation matches page', hi: 'आपके अपने हाथों के समान' },
        ],
        [
          { en: 'Linear Row — Facing South (↓)', hi: 'सीधी पंक्ति — दक्षिण मुख (↓)' },
          { en: 'Toward West (← left of page)', hi: 'पश्चिम की ओर (← बाएँ)' },
          { en: 'Toward East (→ right of page)', hi: 'पूर्व की ओर (→ दाएँ)' },
          { en: 'Write `← Right | Left →` above row', hi: 'ऊपर `← दायाँ | बायाँ →` लिखें' },
        ],
      ],
    },
    {
      id: 't2',
      title: {
        en: 'Vocabulary & Connector Rule Reference Matrix',
        hi: 'शब्दावली व कनेक्टर नियम संदर्भ तालिका',
      },
      headers: {
        en: ['Keyword / Term', 'Exact Meaning', 'Exam Example & Trap'],
        hi: ['मुख्य शब्द / कनेक्टर', 'सटीक अर्थ', 'उदाहरण व ट्रैप'],
      },
      rows: [
        [
          { en: 'Who / Whom / Which / That', hi: 'जो / जिसे / जिसका (Who/Which)' },
          { en: 'Immediate preceding / 2nd person', hi: 'ठीक पहले (पास वाले / 2nd) व्यक्ति के लिए' },
          { en: '"P is 2R of K, who is 3L of M" → `K` is 3L of M', hi: '"P, K के 2R, जो M के 3L" → `K` ही M के 3L है' },
        ],
        [
          { en: 'And / While / But / Comma (,)', hi: 'और / जबकि / लेकिन / अल्पविराम (,)' },
          { en: 'First person / Subject of clause', hi: 'वाक्य के पहले व्यक्ति (Subject) के लिए' },
          { en: '"A is 4R of H while 2L of F" → `A` is 2L of F', hi: '"A, H के 4R जबकि F के 2L" → `A` ही F के 2L है' },
        ],
        [
          { en: 'Opposite (विपरीत)', hi: 'Diametrically across (N/2 apart)', hi: 'व्यास के पार सामने स्थान (दिशा कोई भी)' },
          { en: 'Applies even if both look Outside (`B` opp `F`)', hi: 'बाहर देखने पर भी विपरीत मान्य है' },
        ],
        [
          { en: 'Facing (सम्मुख)', hi: 'Opposite AND BOTH looking Inward', hi: 'विपरीत + दोनों का मुख केंद्र की ओर' },
          { en: 'Two Outward seats are NOT facing each other!', hi: 'दो बाहर-मुख वाले व्यक्ति सम्मुख नहीं होते!' },
        ],
        [
          { en: 'Neighbours / Next to', hi: 'पड़ोसी / अगला स्थान', hi: 'Both immediate Left & Right seats' },
          { en: 'Both `B` and `H` are neighbours of `A`', hi: 'दाईं और बाईं दोनों ठीक बगल वाली सीटें' },
        ],
      ],
    },
    {
      id: 't3',
      title: {
        en: 'Structural Shortcuts by Arrangement Shape',
        hi: 'आकृति-अनुसार विशेष समाधान शॉर्टकट्स',
      },
      headers: {
        en: ['Shape / Variant', 'High-Speed Structural Shortcut', 'What Never to Assume'],
        hi: ['आकृति / प्रकार', 'त्वरित संरचना शॉर्टकट', 'क्या कभी न मानें'],
      },
      rows: [
        [
          { en: 'Square (4 Corners + 4 Middles)', hi: 'वर्गाकार (4 कोने + 4 मध्य)' },
          { en: '2 steps from Middle = Middle; 2 steps from Corner = Corner', hi: 'मध्य से 2 कदम = मध्य; कोने से 2 = कोना' },
          { en: 'Don\'t assume Corners always face Inward', hi: 'कोनों का मुख हमेशा अंदर न मानें' },
        ],
        [
          { en: '6-Seat Row (Neither at Ends)', hi: '6-सीट पंक्ति (छोर निषेध)' },
          { en: '"Neither at ends + 3rd right" = ONLY `(pos 2, pos 5)`', hi: '"न छोर पर + दाएँ 3rd" = केवल `(2, 5)`' },
          { en: 'Don\'t waste time testing `(1,4)` or `(3,6)`', hi: '`(1,4)` या `(3,6)` पर समय न गंवाएं' },
        ],
        [
          { en: 'Married Couples Circle', hi: 'विवाहित जोड़ों का वृत्त' },
          { en: 'Use △/○/+ tags; enforce "only R & V together" as male separator', hi: '△/○/+ चिह्न से बाकी पुरुष अलग रखें' },
          { en: 'Never assume gender from letters', hi: 'अक्षर से लिंग स्वतः न मानें' },
        ],
      ],
    },
  ],
  flashcards: [
    {
      front: { en: 'Circle All Facing Centre vs All Outside: Right direction?', hi: 'केंद्रोन्मुख बनाम बाहरोन्मुख वृत्त में दायाँ (Right) किधर?' },
      back: { en: 'Centre: Right = Anticlockwise (ACW) | Outside: Right = Clockwise (CW)', hi: 'केंद्रोन्मुख: दायाँ = वामावर्त (ACW) | बाहरोन्मुख: दायाँ = दक्षिणावर्त (CW)' },
    },
    {
      front: { en: '"P sits 2nd right of K, WHO is 3rd left of M" — Who is 3rd left of M?', hi: '"P, K के दाएं 2nd है, जो (WHO) M के बाएं 3rd है" — M के बाएं 3rd कौन?' },
      back: { en: '`K` (2nd/nearest person) — "Who/Which/That" ALWAYS links to the immediate preceding person!', hi: '`K` (पास वाला व्यक्ति) — "जो/जिसे" हमेशा ठीक पहले वाले नाम के लिए आता है!' },
    },
    {
      front: { en: '"A sits 4th right of H WHILE 2nd left of F" — Who is 2nd left of F?', hi: '"A, H के दाएं 4th है जबकि (WHILE) F के बाएं 2nd है" — F के बाएं 2nd कौन?' },
      back: { en: '`A` (1st person/subject) — "And/While/But/Comma" links to the first person!', hi: '`A` (पहला व्यक्ति) — "और/जबकि/लेकिन/," पहले व्यक्ति के लिए आता है!' },
    },
    {
      front: { en: 'Difference between "Opposite (विपरीत)" and "Facing (सम्मुख)" in a Mixed Circle?', hi: 'मिश्रित वृत्त में "विपरीत (Opposite)" और "सम्मुख (Facing)" में क्या अंतर है?' },
      back: { en: 'Opposite = any two across (`N/2` seats) | Facing = Opposite AND BOTH looking Inward face-to-face!', hi: 'विपरीत = व्यास के पार कोई भी दो | सम्मुख = विपरीत + दोनों का मुँह अंदर एक-दूसरे की ओर!' },
    },
    {
      front: { en: 'In an 8-seat Square Table, "2nd right of a Side Middle" always lands on?', hi: '8-सीट वर्गाकार मेज में "भुजा के मध्य से दाएं दूसरा" हमेशा कहाँ जाता है?' },
      back: { en: 'Another Side Middle! (Because Corner–Middle–Corner–Middle strictly alternates)', hi: 'हमेशा दूसरी भुजा के मध्य (Middle) पर — कोना व मध्य एकांतर चलते हैं!' },
    },
    {
      front: { en: 'In a 6-seat row, "Neither X nor Y at ends AND Y is 3rd right of X (North)" locks which slots?', hi: '6-सीट उत्तर पंक्ति में "न X न Y छोर पर और Y, X के दाएं 3rd" किन सीटों को लॉक करता है?' },
      back: { en: 'ONLY `X = pos 2` and `Y = pos 5` (`_ X _ _ Y _`) — zero other cases exist!', hi: 'केवल `X = स्थान 2` व `Y = स्थान 5` (`_ X _ _ Y _`) — कोई दूसरा केस नहीं!' },
    },
  ],
};
