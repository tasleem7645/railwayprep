/**
 * RailwayPrep PRO • Reasoning Mastery • Chapter 11
 * Blood Relation (रक्त सम्बन्ध)
 * Bilingual Smart Board Edition (Hindi + English)
 * Covers: Tree Symbols (△/○/+), Golden Vertical Rule, 10 Core Patterns, Paternal vs Maternal,
 * Who vs And Rule, Statement Trees, Family Riddles, Coded Gen-Gap (+2/+1/0/-1) & Reverse (@),
 * and Direct vs Indirect Pointing Backward Chain (1→2→3).
 */

export const CH11_BLOOD_RELATION_DATA = {
  id: 'reasoning-ch11-blood-relation',
  chapterNumber: 11,
  trackId: 'track_spatial_puzzle',
  labKey: 'blood_age_compare',
  pyqHits: 631,
  hero: {
    imageUrl: '/reasoning-notes/track-spatial-puzzle.webp',
    caption: {
      en: 'Ch 11 Smart Board: Family Tree Symbols (△/○/+), Golden Vertical Rule, Gen-Gap (+2/+1/0/−1) Coded Elimination & Pointing Backward Chain.',
      hi: 'अध्याय 11 स्मार्ट बोर्ड: ट्री प्रतीक (△/○/+), ऊर्ध्वाधर नियम, कोडेड पीढ़ी-अंतर (+2/+1/0/−1) व इशारे वाले प्रश्नों की 1→2→3 श्रृंखला।',
    },
  },
  title: {
    en: 'Ch 11: Blood Relation (Family Tree, Coded Logic & Pointing Form)',
    hi: 'अध्याय 11: रक्त सम्बन्ध (परिवार ट्री, कोडेड कूट एवं इशारा आधारित प्रश्न)',
  },
  subtitle: {
    en: '631+ Railway PYQ Track • 10 Foundational Patterns, Reverse-Coding Traps, Gender/Gen-Gap Shortcuts & 15 Multi-Method Questions',
    hi: '631+ रेलवे PYQ ट्रैक • 10 आधार पैटर्न, उल्टी कोडिंग जाल, लिंग/पीढ़ी-अंतर ट्रिक व 15 द्विभाषी हल प्रश्न',
  },
  weightageBars: [
    {
      label: { en: 'Coded Relationship (Forward, Reverse @, Choose Expr & ?)', hi: 'कूट आधारित रक्त सम्बन्ध (सीधा, उल्टा @ व प्रश्नवाचक ?)' },
      pct: 35,
      targetSectionId: 'mod-3-coded-relations',
      targetPyqTypeId: 'type-3-coded-forward-reverse',
    },
    {
      label: { en: 'Pointing / Photo Form (Direct & Indirect Chain)', hi: 'इशारा / तस्वीर आधारित (प्रत्यक्ष एवं अप्रत्यक्ष)' },
      pct: 30,
      targetSectionId: 'mod-4-pointing-form',
      targetPyqTypeId: 'type-5-pointing-form',
    },
    {
      label: { en: 'Puzzle / Statement Family Tree & Connector Traps', hi: 'कथन / पहेली आधारित परिवार ट्री व कनेक्टर जाल' },
      pct: 20,
      targetSectionId: 'mod-2-puzzle-riddles',
      targetPyqTypeId: 'type-1-puzzle-tree',
    },
    {
      label: { en: 'Family Count, Gender Parity & Sibling Riddles', hi: 'परिवार सदस्य संख्या, लिंग समता व भाई-बहन पहेलियाँ' },
      pct: 15,
      targetSectionId: 'mod-2-puzzle-riddles',
      targetPyqTypeId: 'type-2-count-riddles',
    },
  ],
  quickRevision60Sec: [
    {
      title: { en: 'Tree Symbols & Golden Vertical Rule', hi: 'ट्री प्रतीक व ऊर्ध्वाधर स्वर्णिम नियम' },
      targetSectionId: 'mod-1-symbols-generations',
      points: {
        en: '• Male = `△` (or `□`/`+`) | Female = `○` (or `−`) | Unknown = plain letter.\n• Married Couple = `+` between spouses (`△A + ○B`); Siblings = horizontal, NO `+`.\n• Golden Rule: Directly above any person, ONLY Father or Mother goes — place Uncle/Aunt horizontally beside parents!',
        hi: '• पुरुष = `△` (या `□`/`+`) | महिला = `○` (या `−`) | अज्ञात लिंग = बिना चिह्न अक्षर।\n• विवाहित जोड़ा = `+` चिह्न (`△A + ○B`); भाई-बहन = क्षैतिज रेखा (बिना `+`)।\n• स्वर्णिम नियम: किसी व्यक्ति के ठीक ऊपर सिर्फ पिता या माता रखें — चाचा/मामा/बुआ हमेशा माता-पिता के बगल में रखें!',
      },
    },
    {
      title: { en: 'Connector Rule & Paternal vs Maternal', hi: 'कनेक्टर नियम व पैतृक बनाम मातृक पक्ष' },
      targetSectionId: 'mod-1-symbols-generations',
      points: {
        en: '• `Who / Which (जो)` → Immediate preceding (2nd) person.\n• `And / But / While / , (और/जबकि)` → First person (Subject).\n• Paternal (Father\'s side): Dada/Dadi, Chacha/Tau, Bua.\n• Maternal (Mother\'s side): Nana/Nani, Mama, Mausi.',
        hi: '• `Who / Which (जो)` → पास वाला (दूसरा) व्यक्ति।\n• `And / But / While / , (और/जबकि)` → पहला व्यक्ति (कर्ता)।\n• पैतृक / ददिहाल (पिता पक्ष): दादा, दादी, चाचा/ताऊ, बुआ।\n• मातृक / ननिहाल (माँ पक्ष): नाना, नानी, मामा, मौसी।',
      },
    },
    {
      title: { en: 'Coded Gen-Gap (+2/+1/0/−1) Trick', hi: 'कोडेड पीढ़ी-अंतर (+2/+1/0/−1) शॉर्टकट' },
      targetSectionId: 'mod-3-coded-relations',
      points: {
        en: '• Values (`A op B` when A→B): GP = `+2` | Parent = `+1` | Sibling/Spouse = `0` | Child = `−1`.\n• Reverse-code (`P @ Q` = Q is wife of P): Flip direction/sign!\n• Check Target Gender + Total Gen-Gap to kill 3 options in 2 seconds.\n• Trailing symbol in forward code (`... ÷ U`) NEVER defines `U`\'s gender!',
        hi: '• पीढ़ी मान (`A→B`): दादा/नाना = `+2` | माता/पिता = `+1` | भाई/बहन/पति/पत्नी = `0` | संतान = `−1`।\n• उल्टा कोड (`P @ Q` = Q पत्नी है P की): दिशा व चिह्न पलटें!\n• पहले लक्ष्य का लिंग + कुल पीढ़ी अंतर जांचकर बिना ट्री बनाए विकल्प काटें।\n• अंतिम अक्षर (`... ÷ U`) का लिंग कभी ज्ञात नहीं होता!',
      },
    },
    {
      title: { en: 'Pointing Backward Chain (1 → 2 → 3)', hi: 'इशारा प्रश्न: 1 → 2 → 3 श्रृंखला ट्रिक' },
      targetSectionId: 'mod-4-pointing-form',
      points: {
        en: '• Start numbering `1 = My / मेरे` and move outward (`2, 3, 4...`).\n• Direct Pointing ("She/He is..."): Target IS the final node (`4`).\n• Indirect Pointing ("Her mother/His father is..."): Final node (`4`) is relative of Target — shift 1 step!\n• Min Sibling Formula: `(Req Brothers + 1) + (Req Sisters + 1)`.',
        hi: '• हमेशा `1 = मेरा / My` मानकर बाहर की ओर `2, 3, 4...` गिनें।\n• प्रत्यक्ष इशारा ("वह मेरे..."): लक्षित व्यक्ति स्वयं अंतिम नोड (`4`) होता है।\n• अप्रत्यक्ष ("उसकी माँ / उसके पिता..."): अंतिम नोड (`4`) लक्षित व्यक्ति का रिश्तेदार होता है!\n• न्यूनतम बच्चे सूत्र: `(आवश्यक भाई + 1) + (आवश्यक बहनें + 1)`।',
      },
    },
  ],
  flowchart: {
    title: {
      en: 'Exam-Hall Blood Relation Decision Flowchart',
      hi: 'एग्ज़ाम-हॉल रक्त सम्बन्ध डिसीजन फ़्लोचार्ट',
    },
    subtitle: {
      en: 'Identify format → pick exact notation or elimination shortcut → tap node to jump',
      hi: 'प्रश्न का प्रकार पहचानें → सटीक ट्री या शॉर्टकट चुनें → मॉड्यूल पर जाने को टैप करें',
    },
    rootLabel: {
      en: 'STEP 1: रक्त सम्बन्ध प्रश्न का प्रकार पहचानें',
      hi: 'STEP 1: रक्त सम्बन्ध प्रश्न का प्रकार पहचानें',
    },
    nodes: [
      {
        id: 'f1',
        step: 'TYPE 1',
        trigger: { en: 'Statement / Paragraph Family Tree', hi: 'कथन / पहेली आधारित परिवार ट्री' },
        action: { en: 'Draw vertical levels (Gen +2..0), use △/○/+, obey Golden Vertical Rule', hi: 'ऊर्ध्वाधर पीढ़ियाँ बनाएं, △/○/+ लगाएं, ऊपरी पंक्ति में सिर्फ माता-पिता रखें' },
        formulaChip: { en: 'Parent Above | Uncle Beside', hi: 'माता-पिता ऊपर | चाचा-मामा बगल' },
        targetSectionId: 'mod-2-puzzle-riddles',
        targetPyqTypeId: 'type-1-puzzle-tree',
        tone: 'saffron',
      },
      {
        id: 'f2',
        step: 'TYPE 2',
        trigger: { en: 'Family Count / Gender Parity / Sibling Riddle', hi: 'परिवार सदस्य गिनती / लिंग समता पहेली' },
        action: { en: 'Lock known males/females or build 3-gen core [2+2+3=7] / (B+1)+(S+1)', hi: 'ज्ञात पुरुष/महिला गिनें या 3-पीढ़ी कोर [2+2+3=7] व (B+1)+(S+1) लगाएं' },
        formulaChip: { en: 'Min = (B+1) + (S+1) | Core = 7', hi: 'न्यूनतम = (भाई+1)+(बहन+1)' },
        targetSectionId: 'mod-2-puzzle-riddles',
        targetPyqTypeId: 'type-2-count-riddles',
        tone: 'emerald',
      },
      {
        id: 'f3',
        step: 'TYPE 3',
        trigger: { en: 'Coded Expression → Find Relation', hi: 'कोडेड व्यंजक दिया हो → संबंध निकालें' },
        action: { en: 'Check forward vs reverse (@) coding first; watch unknown last letter', hi: 'सीधा बनाम उल्टा (@) कोड जांचें; अंतिम अक्षर का अज्ञात लिंग पहचानें' },
        formulaChip: { en: 'Last Letter = Unknown Gender', hi: 'अंतिम अक्षर = अज्ञात लिंग' },
        targetSectionId: 'mod-3-coded-relations',
        targetPyqTypeId: 'type-3-coded-forward-reverse',
        tone: 'sky',
      },
      {
        id: 'f4',
        step: 'TYPE 4',
        trigger: { en: 'Relation Given → Choose Expr or Missing (?)', hi: 'संबंध दिया हो → सही व्यंजक या `?` चुनें' },
        action: { en: 'Eliminate wrong options using Target Gender + Sum of Gen-Gaps (+2/+1/0/−1)', hi: 'लक्ष्य का लिंग + पीढ़ी-अंतर योग (+2/+1/0/−1) से विकल्प 2 सेकंड में काटें' },
        formulaChip: { en: 'Filter: Gender + Gen-Gap Sum', hi: 'फ़िल्टर: लिंग + पीढ़ी अंतर योग' },
        targetSectionId: 'mod-3-coded-relations',
        targetPyqTypeId: 'type-4-coded-choose-missing',
        tone: 'violet',
      },
      {
        id: 'f5',
        step: 'TYPE 5',
        trigger: { en: 'Pointing to Photo / Person (Direct / Indirect)', hi: 'तस्वीर / व्यक्ति की ओर इशारा (प्रत्यक्ष/अप्रत्यक्ष)' },
        action: { en: 'Number 1 = My/मेरा outward (2, 3, 4); distinguish "She=" vs "Her mother="', hi: '1 = मेरा से बाहर (2, 3, 4) गिनें; "वह=" और "उसकी माँ=" में अंतर रखें' },
        formulaChip: { en: '1=My → 2 → 3 → 4 (Direct vs Indirect)', hi: '1=मेरा → 2 → 3 → 4 श्रृंखला' },
        targetSectionId: 'mod-4-pointing-form',
        targetPyqTypeId: 'type-5-pointing-form',
        tone: 'saffron',
      },
    ],
  },
  decisionMatrix: {
    title: {
      en: 'Exam-Hall Blood Relation Decision Matrix',
      hi: 'एग्ज़ाम-हॉल रक्त सम्बन्ध निर्णय मैट्रिक्स',
    },
    rows: [
      {
        trigger: {
          en: 'Clue says "A is paternal uncle / maternal aunt of B"',
          hi: 'क्लू में "A, B का चाचा / मामा / बुआ है" दिया हो',
        },
        firstCheck: {
          en: 'Place a blank parent (`△` or `○`) directly above `B`, and draw `A` beside that parent.',
          hi: '`B` के ठीक ऊपर पिता (`△`) या माता (`○`) का रिक्त स्थान बनाएं और `A` को उनके बगल रखें।',
        },
        avoid: {
          en: 'NEVER place an Uncle or Aunt directly above `B` on the vertical parent line!',
          hi: 'चाचा, मामा या बुआ को कभी `B` के ठीक ऊपर सीधी रेखा में न रखें!',
        },
      },
      {
        trigger: {
          en: 'Name sounds gendered (e.g., Kiran, Suman) or appears at end of forward code (`S ÷ U`)',
          hi: 'नाम से लिंग लगे (जैसे किरण) या अक्षर अंतिम स्थान पर हो (`S ÷ U`)',
        },
        firstCheck: {
          en: 'Keep gender blank unless explicitly proven by Father/Mother/Wife/Husband/Son/Daughter.',
          hi: 'जब तक पिता/माता/पति/पत्नी/पुत्र/पुत्री न लिखा हो, लिंग खाली छोड़ें — "OR" उत्तर देखें।',
        },
        avoid: {
          en: 'Never assume gender from a person\'s name or treat `Cousin/Sibling` as gendered!',
          hi: 'किसी नाम से अपने-आप पुरुष या महिला मान लेने की गलती न करें!',
        },
      },
      {
        trigger: {
          en: 'Coded rule flips operand order: `P @ Q` means "`Q` is wife of `P`"',
          hi: 'कोडेड नियम उल्टा हो: `P @ Q` का अर्थ "`Q`, `P` की पत्नी है"',
        },
        firstCheck: {
          en: 'Circle the reverse operator (`@`) in red: here `P` becomes Male (`△`) and `Q` becomes Female (`○`)!',
          hi: 'उल्टे चिह्न (`@`) को तुरंत अलग मार्क करें: यहाँ `P` पुरुष (`△`) और `Q` महिला (`○`) बनता है!',
        },
        avoid: {
          en: 'Reading `P @ Q` left-to-right as "`P` is wife of `Q`" reverses every link!',
          hi: 'जल्दबाजी में `P` को पत्नी मान लिया तो पूरा ट्री गलत हो जाएगा!',
        },
      },
      {
        trigger: {
          en: 'Pointing prompt uses `"Her mother is..."` vs `"She is..."`',
          hi: 'इशारा वाक्य में `"उसकी माँ..."` बनाम `"वह..."` आए',
        },
        firstCheck: {
          en: 'Solve the `"my..."` RHS chain first (`node 4`), then attach Target below/beside `node 4` for Indirect!',
          hi: 'पहले `"मेरे..."` वाली दाईं श्रृंखला (`नोड 4`) निकालें, फिर अप्रत्यक्ष होने पर 1 पीढ़ी नीचे/बगल जोड़ें!',
        },
        avoid: {
          en: 'Stopping at `"Man\'s wife"` when the prompt asked about `"Her"` (the Daughter)!',
          hi: '"उसकी माँ = मेरी पत्नी" निकलने पर उत्तर "पत्नी" टिक न करें — सही उत्तर "पुत्री" होगा!',
        },
      },
    ],
  },
  trapAlerts: [
    {
      title: { en: 'Trap 1: Golden Vertical Rule Violation', hi: 'जाल 1: ऊर्ध्वाधर नियम तोड़ना (ऊपर चाचा/मामा रख देना)' },
      detail: {
        en: 'Directly above any person in a tree, **ONLY Father or Mother** can sit. Putting `Chacha` or `Mama` vertically above `B` destroys sibling/cousin generation links.',
        hi: 'किसी भी व्यक्ति के ठीक ऊपर केवल पिता या माँ आ सकते हैं — चाचा, मामा या बुआ को हमेशा माता-पिता के बगल (क्षैतिज) में रखें।',
      },
    },
    {
      title: { en: 'Trap 2: Reverse-Coded Operator (`P @ Q` = Q is wife of P)', hi: 'जाल 2: उल्टा कोड (`P @ Q` = Q, P की पत्नी है)' },
      detail: {
        en: 'Exams mix 1 reverse operator (`P @ Q` defining `Q`) inside 3 forward operators (`P $ Q`, `P # Q`, `P % Q` defining `P`). Always check which side gets the gender!',
        hi: 'तीन सीधे कोड के बीच एक उल्टा कोड (`@`) छिपा होता है — हमेशा देखें कि परिभाषा `P` की दी है या `Q` की!',
      },
    },
    {
      title: { en: 'Trap 3: Trailing Unknown Gender in Forward Code (`... S ÷ U`)', hi: 'जाल 3: अंतिम अक्षर का अज्ञात लिंग (`... S ÷ U`)' },
      detail: {
        en: 'In forward coding (`A op B` defines `A`), the rightmost letter `U` NEVER has an operator after it — so `U`' + "'" + 's gender cannot be known unless `U` is a spouse (`husband/wife`)!',
        hi: 'सीधी कोडिंग में अंतिम अक्षर `U` के आगे कोई चिह्न नहीं होता, अतः (पति/पत्नी को छोड़कर) `U` का लिंग सदैव अज्ञात रहता है — उत्तर `OR` में जाता है!',
      },
    },
    {
      title: { en: 'Trap 4: Option-Resolved Ambiguity ("Only Sister" / "Maternal Uncle")', hi: 'जाल 4: विकल्प-आधारित संदिग्ध संबंध ("इकलौती बहन" / "मामा")' },
      detail: {
        en: 'When clues permit 2 cases (e.g., `A` could be `Son` or `Daughter`, or `T` could be `Wife` or `Brother-in-law`), check the 4 options immediately instead of freezing!',
        hi: 'जब कथन से दो संभावनाएं बनें (जैसे `A` पुत्र या पुत्री; `T` पत्नी या साला), तो तुरंत दिए गए 4 विकल्प देखकर अद्वितीय उत्तर लॉक करें!',
      },
    },
  ],
  sections: [
    {
      id: 'mod-1-symbols-generations',
      number: '11.1',
      shortLabel: '11.1 Symbols & Rules',
      pyqTypeId: 'type-1-puzzle-tree',
      title: {
        en: 'Module 1: Tree Symbols, Golden Vertical Rule, 10 Patterns & Connector Rule',
        hi: 'मॉड्यूल 1: परिवार ट्री प्रतीक, स्वर्णिम नियम, 10 आधार पैटर्न व कनेक्टर नियम',
      },
      summaryTag: {
        en: '△ Male • ○ Female • + Couple • Horizontal Sibling • Paternal vs Maternal • 10 Diagram Patterns',
        hi: '△ पुरुष • ○ महिला • + जोड़ा • भाई-बहन (बिना +) • ददिहाल बनाम ननिहाल • 10 मुख्य आरेख',
      },
      boardCards: [
        {
          id: 'c11-1-1',
          title: {
            en: '1. Standard Family Tree Symbols & The Golden Vertical Rule',
            hi: '1. मानक परिवार ट्री प्रतीक और ऊर्ध्वाधर स्वर्णिम नियम',
          },
          formula: {
            en: 'Male = △ (or □/+)  |  Female = ○ (−)  |  Couple = △A + ○B  |  Siblings = △A — ○B',
            hi: 'पुरुष = △ (या □/+)  |  महिला = ○ (−)  |  पति-पत्नी = △A + ○B  |  भाई-बहन = △A — ○B',
          },
          points: [
            {
              en: '**Male (`△` / `□` / `+`)** & **Female (`○` / `−`)**: Enclose confirmed males in `△` and females in `○`; leave **Unknown Gender** as a plain letter (`X`).',
              hi: '**पुरुष (`△` / `□` / `+`)** व **महिला (`○` / `−`)**: पक्का लिंग पता होने पर ही चिह्न लगाएं; **अज्ञात लिंग** को सादा अक्षर (`X`) छोड़ें।',
            },
            {
              en: '**Married Couple (`+`) vs Siblings (`—`)**: Always put `+` between spouses (`△A + ○B`) so you never confuse husband-wife with brother-sister (`△A — ○B`, NO `+`).',
              hi: '**पति-पत्नी (`+`) बनाम भाई-बहन (`—`)**: हम पति-पत्नी के बीच `+` चिह्न लगाते हैं ताकि भाई-बहन और पति-पत्नी के बीच अंतर स्पष्ट रहे।',
            },
            {
              en: '**Golden Vertical Rule (`किसी भी व्यक्ति के ऊपर सिर्फ पिता या माँ`)**: Directly above any person in a tree, ONLY their Father or Mother can sit — NEVER an Uncle or Aunt! Place Uncles/Aunts horizontally beside the parent.',
              hi: '**स्वर्णिम ऊर्ध्वाधर नियम**: किसी भी व्यक्ति के ठीक ऊपर **सिर्फ पिता या माँ** आ सकते हैं — चाचा, मामा या बुआ को हमेशा माता-पिता के बगल वाली पंक्ति में रखें!',
            },
            {
              en: '**Paternal (`पैतृक / ददिहाल`) vs Maternal (`मातृक / ननिहाल`)**: Father\'s side = `Dada, Dadi, Chacha/Tau, Bua`. Mother\'s side = `Nana, Nani, Mama, Mausi`.',
              hi: '**पैतृक (पिता पक्ष)**: दादा, दादी, चाचा/ताऊ, बुआ। **मातृक (माँ पक्ष)**: नाना, नानी, मामा, मौसी।',
            },
          ],
          trap: {
            en: 'Never guess gender from a name (`A`, `Kiran`, `R`) or from `"Sibling"` / `"Cousin"` unless explicitly specified.',
            hi: 'नाम (`किरण`, `सुमन`) या `"कज़िन / सहोदर"` शब्द से कभी अपने-आप लिंग तय न करें।',
          },
        },
        {
          id: 'c11-1-2',
          title: {
            en: '2. All 10 Foundational Patterns & Blood Relation Connector Rule',
            hi: '2. सभी 10 आधार आरेख पैटर्न और रक्त सम्बन्ध कनेक्टर नियम',
          },
          formula: {
            en: '"Who / Which (जो)" → 2nd Person  |  "And / But / While / , (और / जबकि)" → 1st Person',
            hi: '"Who / Which (जो कि)" → दूसरा (पास वाला) व्यक्ति  |  "And / But / While / ," → पहला व्यक्ति',
          },
          points: [
            {
              en: '**Patterns 1–5**: (1) `A` father of `B` → `△A` above `B` | (2) `A` mother of `B` → `○A` above `B` | (3) `A` son of `B` → `B` above `△A` | (4) `A, B` brothers → `[△A — △B]` | (5) `A` sister of `B`, `B` brother of `A` → `[○A — △B]`.',
              hi: '**पैटर्न 1–5**: (1) पिता: `△A` ऊपर, `B` नीचे | (2) माँ: `○A` ऊपर, `B` नीचे | (3) पुत्र: `B` ऊपर, `△A` नीचे | (4) भाई-भाई: `[△A — △B]` | (5) बहन-भाई: `[○A — △B]`।',
            },
            {
              en: '**Patterns 6–10**: (6) Wife → `○A + △B` | (7) Paternal Uncle → `[△Father — △A]` above `B` | (8) Grandfather → Dada: `△A → △ → B`; Nana: `△A → ○ → B` | (9) Son-in-law → `B` above `[○ + △A]` | (10) Daughter-in-law → `B` above `[△ + ○A]`.',
              hi: '**पैटर्न 6–10**: (6) पत्नी: `○A + △B` | (7) चाचा: `[△पिता — △A]` ऊपर, `B` नीचे | (8) दादा: `△A → △ → B`; नाना: `△A → ○ → B` | (9) दामाद: `B` ऊपर `[○ + △A]` | (10) बहू: `B` ऊपर `[△ + ○A]`।',
            },
            {
              en: '**Connector Rule Example**: *"A is brother of B, **who** (जो कि) is father of C"* → **`B`** is father of `C` (`[△A — △B]` above `C`). *"A is brother of B, **and / ,** is father of C"* → **`A`** is father of `C` (`C` below `△A`).',
              hi: '**कनेक्टर उदाहरण**: *"A, B का भाई है, **जो कि** C का पिता है"* → **`B`**, `C` का पिता है। *"A, B का भाई है **और / ,** C का पिता है"* → **`A`**, `C` का पिता है।',
            },
          ],
        },
      ],
    },
    {
      id: 'mod-2-puzzle-riddles',
      number: '11.2',
      shortLabel: '11.2 Tree & Riddles',
      pyqTypeId: 'type-1-puzzle-tree',
      title: {
        en: 'Module 2: Statement Family Trees, Gender Parity & Sibling/Family Riddles',
        hi: 'मॉड्यूल 2: कथन परिवार ट्री, लिंग समता और भाई-बहन / परिवार संख्या पहेलियाँ',
      },
      summaryTag: {
        en: 'Multi-Gen Chains • Option-Resolved Ambiguity • Parity Split • (B+1)+(S+1) & 3-Gen Core (7)',
        hi: '4-पीढ़ी चेन • विकल्प-आधारित स्पष्टीकरण • पुरुष=महिला समता • (B+1)+(S+1) व 7-सदस्य कोर',
      },
      boardCards: [
        {
          id: 'c11-2-1',
          title: {
            en: '1. Multi-Generation Chains & Option-Resolved Ambiguity',
            hi: '1. बहु-पीढ़ी श्रृंखला व विकल्पों से संदिग्ध प्रश्न हल करना',
          },
          formula: {
            en: 'Gen Jumps: T (+3) → S (+2) → R (+1) → [P, Q] (0)  ⇒  −3 Gen + △ = Great Grandson',
            hi: 'पीढ़ी अंतर: T (+3) → S (+2) → R (+1) → [P, Q] (0)  ⇒  −3 पीढ़ी + △ = पड़पोता',
          },
          points: [
            {
              en: '**Generation Jump Counting**: Count each step upward (`+1`) or downward (`−1`) and combine with target gender: `-1` = Son/Daughter, `-2` = Grandson/Granddaughter, `-3` = Great-grandson/Great-granddaughter.',
              hi: '**पीढ़ी छलांग विधि**: हर पीढ़ी ऊपर (`+1`) या नीचे (`−1`) गिनें और लक्ष्य के लिंग से जोड़ें: `-1` = संतान, `-2` = पोता/पोती, `-3` = पड़पोता/पड़पोती।',
            },
            {
              en: '**Option-Resolved Ambiguity**: In *"B is brother of A, whose only sister is mother of C; D is maternal grandmother of C"*, if `A` were Male, `A` = **Son** of `D` (absent from options `{Daughter-in-law, Daughter, Aunt, Nephew}`!), forcing Case 2 (`A` = Female `○`) → **Daughter**!',
              hi: '**विकल्प-निर्देशित जाँच**: *"A का भाई B है, जिसकी इकलौती बहन C की माता है; D, C की नानी है"* में यदि `A` पुरुष होता तो उत्तर **पुत्र** होता जो 4 विकल्पों में नहीं है! इसलिए `A` = महिला (`○`) → **पुत्री** सही होता है।',
            },
          ],
        },
        {
          id: 'c11-2-2',
          title: {
            en: '2. Gender-Parity Deduction & Minimum Family/Sibling Formulas',
            hi: '2. लिंग समता निष्कासन व न्यूनतम बच्चे / परिवार सदस्य सूत्र',
          },
          formula: {
            en: 'Min Siblings = (Req Brothers + 1) + (Req Sisters + 1)  |  Min Classic Core = 2 + 2 + 3 = 7',
            hi: 'न्यूनतम बच्चे = (आवश्यक भाई + 1) + (आवश्यक बहनें + 1)  |  न्यूनतम 3-पीढ़ी कोर = 2 + 2 + 3 = 7',
          },
          points: [
            {
              en: '**Gender-Parity Shortcut**: If 6 family members have `Males = Females` (`3M + 3F`) and you identify 3 Males (`A, E, B`), the remaining 3 letters (`C, D, F`) MUST ALL be **Females** immediately!',
              hi: '**लिंग-समता ट्रिक**: यदि 6 सदस्यों में `पुरुष = महिलाएँ` (`3M + 3F`) हों और 3 पुरुष (`A, E, B`) मिल जाएं, तो बचे हुए तीनों (`C, D, F`) स्वतः **महिलाएँ** बन जाती हैं!',
            },
            {
              en: '**Minimum Sibling Formula**: For each child to have at least `4` brothers and `3` sisters, a boy needs `1 + 4 = 5` boys and a girl needs `1 + 3 = 4` girls → `Min = 5 + 4 = 9` children.',
              hi: '**न्यूनतम संतान सूत्र**: प्रत्येक बच्चे के कम से कम `4` भाई और `3` बहनें होने के लिए `1 + 4 = 5` लड़के और `1 + 3 = 4` लड़कियाँ चाहिए → कुल = `9`।',
            },
            {
              en: '**Classic Overlapping Family Riddle (`7` persons)**: Build a minimal **3-generation core**: Gen +2 `[△+○]` (`2`) → Gen +1 `[△+○]` (`2`) → Gen 0 `[○, ○, △]` (`3`) = **`7` persons** satisfying 2 fathers, 2 mothers, 4 children, 3 grandchildren, 1 FIL, 1 MIL, 1 DIL!',
              hi: '**न्यूनतम परिवार पहेली (`7` लोग)**: 3-पीढ़ी कोर `[दादा+दादी] → [पुत्र+बहू] → [2 पोती, 1 पोता]` = `2 + 2 + 3 = 7` लोग सभी 13 भूमिकाओं को पूरा करते हैं!',
            },
          ],
        },
      ],
    },
    {
      id: 'mod-3-coded-relations',
      number: '11.3',
      shortLabel: '11.3 Coded Tricks',
      pyqTypeId: 'type-3-coded-forward-reverse',
      title: {
        en: 'Module 3: Coded Relationships (Gen-Gap Elimination, Reverse @ & Missing ?)',
        hi: 'मॉड्यूल 3: कूट आधारित रक्त सम्बन्ध (पीढ़ी-अंतर, उल्टा @ कोड व प्रश्नवाचक ?)',
      },
      summaryTag: {
        en: 'Gen Values (+2/+1/0/−1) • 2-Sec Gender+Gap Elimination • Reverse Code Flip • Missing Operator ?',
        hi: 'पीढ़ी मान (+2/+1/0/−1) • 2-सेकंड विकल्प कटाई • उल्टा @ कोड • अज्ञात अंतिम लिंग',
      },
      boardCards: [
        {
          id: 'c11-3-1',
          title: {
            en: '1. The 2-Second Generation-Gap & Gender Elimination Method',
            hi: '1. कोडेड प्रश्नों में 2-सेकंड लिंग एवं पीढ़ी-अंतर (Gen-Gap) शॉर्टकट',
          },
          formula: {
            en: 'GP = +2  |  Father/Mother = +1  |  Brother/Sister/Spouse = 0  |  Son/Daughter = −1',
            hi: 'दादा/नाना = +2  |  पिता/माता = +1  |  भाई/बहन/पति/पत्नी = 0  |  पुत्र/पुत्री = −1',
          },
          points: [
            {
              en: '**Assign Numeric Values** (`A op B` when `A` is related to `B`): Grandparent = `+2`, Parent = `+1`, Sibling/Spouse = `0`, Child = `−1`. (**Flip the sign** if reverse-coded like `P @ Q` = `Q` is wife of `P`!)',
              hi: '**पीढ़ी अंक दें** (`A op B` जब `A` का `B` से संबंध हो): दादा/दादी = `+2`, माता/पिता = `+1`, भाई/बहन/पति/पत्नी = `0`, पुत्र/पुत्री = `−1`। (उल्टे कोड में चिह्न पलटें!)',
            },
            {
              en: '**2-Second Elimination**: To find an expression where `X` is `Y`\'s specific relation (e.g., `C` is Grandson of `A`, or `A` is Daughter-in-law of `B`), check **(1) `X`\'s required gender (`△`/`○`)** AND **(2) Total Gen-Gap between `X` & `Y`**. Eliminate invalid options WITHOUT drawing a tree!',
              hi: '**2-सेकंड कटाई नियम**: जब सही व्यंजक चुनना हो, पहले **(1) लक्ष्य का आवश्यक लिंग (`△`/`○`)** और **(2) दोनों के बीच कुल पीढ़ी-अंतर** जांचें — 3 गलत विकल्प बिना ट्री बनाए तुरंत कट जाते हैं!',
            },
            {
              en: '**Reverse-Coding Trap (`P @ Q` = `Q` is wife of `P`)**: In `P @ Q $ M # T` (`$` = Mother `+1`, `#` = Father `+1`, `@` = reverse wife `0`), `@` makes `P` Male (`△P + ○Q`), and Gen-Gap `P → T = 0 + 1 + 1 = +2` → **`P` = Grandfather (दादा)**!',
              hi: '**उल्टा कोड ट्रैप (`P @ Q` = `Q`, `P` की पत्नी)**: `P @ Q $ M # T` में `@` से `P` पुरुष (`△`) व `Q` पत्नी (`○`) बनती है, और अंतर `0 + 1 + 1 = +2` → `P` = **दादा**!',
            },
          ],
          example: {
            title: {
              en: 'Code Set 3 Elimination: Show `A` is Daughter-in-law (`पुत्र-वधु`) of `B` (`+` Brother `0`, `×` Husband `0`, `÷` Daughter `−1`, `@` Mother `+1`)',
              hi: 'कोड सेट 3 उदाहरण: `○A`, `B` की पुत्र-वधु (`Daughter-in-law`) दर्शाने वाला व्यंजक चुनें',
            },
            basic: {
              en: 'Test Opt 2 `B @ C × A @ D`: `B @ C` (`○B` mother of `C`), `C × A` (`△C` husband of `○A`), `A @ D` (`○A` mother of `D`) → `B` is mother of `C`, and `A(○)` is `C`\'s wife → **`A` is Daughter-in-law of `B`** ✓!',
              hi: 'विकल्प `B @ C × A @ D` जांचें: `B @ C` (`○B`, `C` की माँ), `C × A` (`△C`, `○A` का पति), `A @ D` (`○A`, `D` की माँ) → `A`, `B` के पुत्र `C` की पत्नी = **पुत्र-वधु** ✓!',
            },
            smart: {
              en: 'Pure Gen-Gap Filter across all 4 options:\n• `A @ C × D @ B` (`A→B = +2` ✗)\n• `A @ C × B @ D` (`A→B = +1` reversed: `B` DIL of `A` ✗)\n• `A ÷ C ÷ D ÷ B` (`−3` ✗)\n• **`B @ C × A @ D`** (`B→A = +1` & `○A` ✓)!',
              hi: 'केवल पीढ़ी-अंतर फ़िल्टर से:\n• `A @ C × D @ B` (`+2` ✗)\n• `A @ C × B @ D` (`A→B = +1` उल्टी दिशा ✗)\n• `A ÷ C ÷ D ÷ B` (`−3` ✗)\n• **`B @ C × A @ D`** (`B→A = +1` व `○A` ✓)!',
            },
          },
        },
      ],
    },
    {
      id: 'mod-4-pointing-form',
      number: '11.4',
      shortLabel: '11.4 Pointing Form',
      pyqTypeId: 'type-5-pointing-form',
      title: {
        en: 'Module 4: Pointing / Photo Form — Direct vs Indirect Backward Chain (1 → 2 → 3)',
        hi: 'मॉड्यूल 4: इशारा / तस्वीर वाले प्रश्न — प्रत्यक्ष बनाम अप्रत्यक्ष (1 → 2 → 3 ट्रिक)',
      },
      summaryTag: {
        en: 'Number 1 = My/मेरा outward • Direct ("She is...") vs Indirect ("Her mother/father is...") • Double In-Law',
        hi: '1 = मेरा से बाहर श्रृंखला • प्रत्यक्ष ("वह मेरे...") बनाम अप्रत्यक्ष ("उसकी माँ/पिता...") • सास-ससुर तुलना',
      },
      boardCards: [
        {
          id: 'c11-4-1',
          title: {
            en: '1. Backward Chain-Numbering Method (`1 → 2 → 3 → 4`)',
            hi: '1. बैकवर्ड चेन-नंबरिंग विधि (`1 → 2 → 3 → 4`)',
          },
          formula: {
            en: '1 = Speaker ("My / मेरे") → 2 → 3 → 4  |  Direct: Target = Node 4  |  Indirect: Target\'s relative = Node 4',
            hi: '1 = वक्ता ("मेरे") → 2 → 3 → 4  |  प्रत्यक्ष: तस्वीर = नोड 4  |  अप्रत्यक्ष: तस्वीर का रिश्तेदार = नोड 4',
          },
          points: [
            {
              en: '**Step 1 (Anchor `"My / मेरे"`)**: Always assign `1` to the speaker (`"My"`) and number every relation outward (`2 = My son`, `3 = Grandfather of 2 = My father`, `4 = Only daughter-in-law of 3 = My wife`).',
              hi: '**चरण 1 (`"मेरे / My"` से गिनती)**: वक्ता को `1` मानकर बाहर की ओर गिनें (`2 = मेरा पुत्र`, `3 = 2 के दादा = मेरे पिता`, `4 = 3 की इकलौती बहू = मेरी पत्नी`)।',
            },
            {
              en: '**Step 2 (Direct vs Indirect Split)**: In **Direct Pointing** (`"She is..."` / `"वह मेरे..."`), the pointed person **IS node 4 (`Wife`)**. In **Indirect Pointing** (`"Her mother is..."` / `"उसकी माँ, मेरे..."`), node 4 (`Wife`) IS **her mother** — so the pointed woman is **1 step down (`Daughter`)**!',
              hi: '**चरण 2 (प्रत्यक्ष बनाम अप्रत्यक्ष)**: **प्रत्यक्ष** (`"वह मेरे..."`) में लक्षित महिला स्वयं **नोड 4 (`पत्नी`)** है। **अप्रत्यक्ष** (`"उसकी माँ, मेरे..."`) में नोड 4 (`पत्नी`) **उस महिला की माँ** है — अतः वह महिला **पुत्री** होगी!',
            },
          ],
          example: {
            title: {
              en: 'Indirect Pointing Mini-Example ("Her father is the grandfather of my son")',
              hi: 'अप्रत्यक्ष इशारा उदाहरण ("उसके पिता, मेरे पुत्र के दादा हैं")',
            },
            basic: {
              en: '`1 = Man`, `2 = Man\'s son`, `3 = Grandfather of 2` (= Man\'s father). Since node `3` IS `"Her father"` (`महिला के पिता`), both share the same father `3` → Woman = **Sister (बहन)**!',
              hi: '`1 = आदमी`, `2 = आदमी का पुत्र`, `3 = 2 के दादा` (= आदमी के पिता)। चूँकि नोड `3` ही `"महिला के पिता"` हैं, अतः महिला = **बहन (Sister)**!',
            },
            smart: {
              en: '1-Line Match: `Her father = My son\'s grandfather (= My father)` ⇒ **`Sister`** in 3 seconds!',
              hi: '1-लाइन समीकरण: `महिला के पिता = मेरे पुत्र के दादा (= मेरे पिता)` ⇒ **बहन**!',
            },
          },
        },
      ],
    },
  ],
  typeWiseGroups: [
    {
      typeId: 'type-1-puzzle-tree',
      typeNumber: 1,
      title: {
        en: 'Type 1: Statement / Puzzle-Based Family Tree',
        hi: 'टाइप 1: कथन एवं पहेली आधारित परिवार ट्री',
      },
      conceptHint: {
        en: 'Build vertical generations first; use options to resolve "only sister" or "maternal uncle" ambiguities',
        hi: 'पहले ऊर्ध्वाधर पीढ़ियाँ बनाएं; संदिग्ध संबंधों में दिए गए 4 विकल्पों से पुष्टि करें',
      },
      questionIds: ['q1', 'q2', 'q3'],
    },
    {
      typeId: 'type-2-count-riddles',
      typeNumber: 2,
      title: {
        en: 'Type 2: Family Count, Gender Parity & Sibling Riddles',
        hi: 'टाइप 2: परिवार सदस्य संख्या, लिंग समता एवं पहेलियाँ',
      },
      conceptHint: {
        en: 'Count confirmed Males/Females first | Siblings: (B+1)+(S+1) | Classic 3-Gen Core = 7',
        hi: 'पहले निश्चित पुरुष/महिला गिनें | न्यूनतम बच्चे: (B+1)+(S+1) | 3-पीढ़ी कोर = 7',
      },
      questionIds: ['q4', 'q5', 'q6'],
    },
    {
      typeId: 'type-3-coded-forward-reverse',
      typeNumber: 3,
      title: {
        en: 'Type 3: Coded Expression → Find Relation (Forward, Reverse @ & Unknown Gender)',
        hi: 'टाइप 3: कोडेड व्यंजक → संबंध ज्ञात करें (सीधा, उल्टा @ व अज्ञात लिंग)',
      },
      conceptHint: {
        en: 'Watch reverse definitions (`P @ Q` = Q is wife of P) and trailing symbols with undefined gender',
        hi: 'उल्टी परिभाषा (`P @ Q`) और अंतिम अक्षर के अज्ञात लिंग पर पैनी नज़र रखें',
      },
      questionIds: ['q7', 'q8', 'q9'],
    },
    {
      typeId: 'type-4-coded-choose-missing',
      typeNumber: 4,
      title: {
        en: 'Type 4: Relation Given → Choose Expression & Missing Operator (?)',
        hi: 'टाइप 4: संबंध से सही व्यंजक चुनें एवं प्रश्नवाचक चिह्न (?) भरें',
      },
      conceptHint: {
        en: 'Check Target Gender + Generation-Gap Sum (+2 / +1 / 0 / −1) before drawing any tree',
        hi: 'ट्री बनाने से पहले लक्ष्य लिंग + पीढ़ी-अंतर योग (+2 / +1 / 0 / −1) से विकल्प काटें',
      },
      questionIds: ['q10', 'q11', 'q12'],
    },
    {
      typeId: 'type-5-pointing-form',
      typeNumber: 5,
      title: {
        en: 'Type 5: Pointing / Photo Form (Direct, Indirect & Double In-Law)',
        hi: 'टाइप 5: इशारा / तस्वीर आधारित (प्रत्यक्ष, अप्रत्यक्ष व सास-ससुर तुलना)',
      },
      conceptHint: {
        en: 'Number 1 = "My" outward (2, 3, 4); separate "She is" (Direct) from "Her mother is" (Indirect)',
        hi: '"मेरे (1)" से बाहर गिनें; "वह..." (प्रत्यक्ष) और "उसकी माँ..." (अप्रत्यक्ष) को अलग पहचानें',
      },
      questionIds: ['q13', 'q14', 'q15'],
    },
  ],
  pyqBank: [
    {
      id: 'q1',
      examTag: 'Blood Concept • Type 2A (4-Gen Chain)',
      level: 'level1_basic',
      question: {
        en: 'P is Q\'s brother. R is Q\'s mother. S is R\'s father. T is S\'s mother. How is P related to T?',
        hi: 'P, Q का भाई है। R, Q की माँ है। S, R का पिता है। T, S की माँ है। यह बताइए कि P का T से क्या संबंध है?',
      },
      options: {
        en: ['Granddaughter', 'Great grandson', 'Grandson', 'Grandmother'],
        hi: ['पोती (Granddaughter)', 'पड़पोता (Great grandson)', 'पोता (Grandson)', 'दादी (Grandmother)'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Statement Family Tree — 4 Generations', hi: 'कथन परिवार ट्री — 4 पीढ़ियाँ' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. `P(△)` is brother of `Q` (`[△P — Q]`, Gen 0).\n2. `R(○)` is mother of `Q` and `P` (Gen +1).\n3. `S(△)` is father of `R` (Gen +2).\n4. `T(○)` is mother of `S` (Gen +3).\n5. `P` is a Male (`△`) 3 generations below `T` → **Great grandson (पड़पोता)**!',
              hi: '1. `P(△)`, `Q` का भाई है (`[△P — Q]`, पीढ़ी 0)।\n2. `R(○)`, `Q` व `P` की माँ है (पीढ़ी +1)।\n3. `S(△)`, `R` का पिता है (पीढ़ी +2)।\n4. `T(○)`, `S` की माँ है (पीढ़ी +3)।\n5. `P` पुरुष (`△`) है और `T` से 3 पीढ़ी नीचे है → **पड़पोता (Great grandson)**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Generation Jump Count', hi: 'विधि 2: पीढ़ी छलांग शॉर्टकट' },
            steps: {
              en: 'Count downward jumps from `T` to `P`: `T → S (−1) → R (−1) → P (−1)` = **`−3` generations + Male (`△`)** ⇒ immediately **Great grandson**!',
              hi: '`T` से `P` तक पीढ़ी अंतर: `T → S (−1) → R (−1) → P (−1)` = **`−3` पीढ़ी + पुरुष (`△`)** ⇒ तुरंत **पड़पोता**!',
            },
          },
        ],
        trap: {
          en: 'Don\'t stop at `Grandson` (`−2` gap) — `T` is `S`\'s mother, making `T → S → R → P` three steps down (`−3`). Also check direction: `"P related to T"` asks about `P` (male), not `T`!',
          hi: '3 पीढ़ी नीचे होने से उत्तर `पोता` नहीं बल्कि **पड़पोता** होगा — साथ ही `P` का संबंध पूछा है (`T` का नहीं)।',
        },
        takeaway: {
          en: 'Chain `○T → △S → ○R → [△P — Q]` → `P` is `T`\'s Great grandson.',
          hi: 'श्रृंखला `○T → △S → ○R → [△P — Q]` → `P`, `T` का पड़पोता है।',
        },
      },
    },
    {
      id: 'q2',
      examTag: 'Blood Concept • Type 2A (Only Sister Trap)',
      level: 'level2_mod',
      question: {
        en: 'B is the brother of A, whose only sister is mother of C. D is maternal grandmother of C. How is A related to D?',
        hi: 'A का भाई है B, जिसकी इकलौती बहन C की माता है। D, माँ की ओर से \'C\' की नानी है। D के साथ A का क्या संबंध है?',
      },
      options: {
        en: ['Daughter-in-law', 'Daughter', 'Aunt', 'Nephew'],
        hi: ['बहू (Daughter-in-law)', 'पुत्री (Daughter)', 'चाची (Aunt)', 'भतीजा (Nephew)'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Statement Tree — Option-Forced Case', hi: 'कथन ट्री — विकल्प-निर्धारित केस' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. `B(△)` is brother of `A`, and `D(○)` is maternal grandmother of `C` (`D` is mother of `C`\'s mother).\n2. Case 1 (`A` is Male `△` with 3 siblings `[○, △B, △A]` under `○D`): `A` would be **Son** of `D` — NOT in the 4 options!\n3. Case 2 (`[△B — ○A]` under `○D`, where `○A` is `C`\'s mother): `A` is **Daughter (पुत्री)** of `D` → **Option B matches**!',
              hi: '1. `B(△)`, `A` का भाई है और `D(○)`, `C` की नानी (`C` की माँ की माँ) है।\n2. केस 1 (`A` पुरुष मानें): `A`, `D` का **पुत्र** बनेगा — जो किसी विकल्प में नहीं है!\n3. केस 2 (`[△B — ○A]` में `○A`, `C` की माँ हो): `A`, `D` की **पुत्री (Daughter)** है → **विकल्प B सही**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Option-First Check', hi: 'विधि 2: विकल्प-पहला शॉर्टकट' },
            steps: {
              en: 'Check the 4 options immediately: `{Daughter-in-law, Daughter, Aunt, Nephew}` — `Son` is absent! Therefore `A` MUST be Female (`○`) and **Daughter** of `D`.',
              hi: 'विकल्पों में `पुत्र (Son)` है ही नहीं! इसलिए तुरंत `A` को महिला (`○`) मानकर **पुत्री** चुनें।',
            },
          },
        ],
        trap: {
          en: 'In standard Hindi/English exam translations of `"whose only sister is mother of C"`, strict phrasing suggests 3 siblings unless `Son` is omitted from options — always verify options before assuming "Data Inadequate"!',
          hi: 'यदि strict व्याख्या से उत्तर "पुत्र" बने और वह विकल्प में न हो, तो दूसरे वैध केस (`पुत्री`) को तुरंत चुनना चाहिए।',
        },
        takeaway: {
          en: 'Top `○D` → Middle `[△B — ○A]` → Bottom `C` below `○A` → `A = Daughter`.',
          hi: 'ऊपर `○D` → मध्य `[△B — ○A]` → नीचे `C` → `A = पुत्री`।',
        },
      },
    },
    {
      id: 'q3',
      examTag: 'Blood Concept • Type 2A (Ambiguity Check)',
      level: 'level2_mod',
      question: {
        en: 'X and Y are brothers. R is the father of Y. S is the brother of T and maternal uncle of X. What is T to R?',
        hi: 'X और Y भाई-भाई हैं। R, Y का पिता है। S, T का भाई है और X का मामा है। T का R से क्या संबंध है?',
      },
      options: {
        en: ['Mother', 'Wife', 'Sister', 'Brother'],
        hi: ['माता (Mother)', 'पत्नी (Wife)', 'बहन (Sister)', 'भाई (Brother)'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Statement Tree — Maternal Uncle Link', hi: 'कथन ट्री — मामा लिंक स्पष्टीकरण' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. `X(△)` and `Y(△)` are brothers; `R(△)` is their father.\n2. `S(△)` is maternal uncle (`मामा`, mother\'s brother) of `X` and brother of `T`.\n3. Thus `T` could be `R`\'s **Wife (`○T + △R`)**, OR `R`\'s sister-in-law (`साली`), OR `R`\'s brother-in-law (`साला`).\n4. Out of `(Mother, Wife, Sister, Brother)`, ONLY **Wife (पत्नी)** fits!',
              hi: '1. `X(△)` व `Y(△)` भाई हैं; `R(△)` उनके पिता हैं।\n2. `S(△)`, `X` का मामा (माँ का भाई) है और `T` का भाई है।\n3. अतः `T`, `R` की **पत्नी** हो सकती है (या साली / साला)।\n4. विकल्प `(माता, पत्नी, बहन, भाई)` में केवल **पत्नी (Wife)** संभव है!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Maternal-Side Option Filter', hi: 'विधि 2: मातृक पक्ष विकल्प फ़िल्टर' },
            steps: {
              en: '`T` is on `X`\'s maternal uncle (`S`)\'s level (`Gen +1`, same as father `R`), eliminating `Mother` (`Gen +2`) and `Sister/Brother` (paternal siblings of `R`), locking **Wife**!',
              hi: '`T` मामा `S` की पीढ़ी (`Gen +1`, पिता `R` की समकक्ष) में है, जिससे माता, बहन व भाई तीनों कट जाते हैं → **पत्नी**!',
            },
          },
        ],
        trap: {
          en: 'Don\'t pick `Sister` or `Brother` thinking of `S` — the question asks `"What is T to R?"`, and `T` belongs to `R`\'s in-law/maternal side, NOT `R`\'s blood sibling!',
          hi: '`S` को `T` का भाई पढ़कर गलती से `भाई` या `बहन` टिक न करें — `R` से `T` का संबंध पूछा गया है!',
        },
        takeaway: {
          en: 'Top `[○T + △R  —  △S]` → Bottom `[△X — △Y]` → `T = Wife of R`.',
          hi: 'ऊपर `[○T + △R — △S]` → नीचे `[△X — △Y]` → `T`, `R` की पत्नी है।',
        },
      },
    },
    {
      id: 'q4',
      examTag: 'Blood Concept • Type 2B (Gender Parity)',
      level: 'level2_mod',
      question: {
        en: 'Six family members A, B, C, D, E & F have Males = Females. A and E are sons of F. D is the mother of two children, one boy and one girl. B is a son of A. How is C related to A?',
        hi: 'एक परिवार में छः सदस्य A, B, C, D, E एवं F हैं जिनमें पुरुषों की संख्या महिलाओं के बराबर है। A और E, F के पुत्र हैं। D दो बच्चों (एक लड़का और एक लड़की) की माँ है। B, A का पुत्र है। C का A से क्या संबंध है?',
      },
      options: {
        en: ['Wife', 'Sister', 'Daughter', 'Mother'],
        hi: ['पत्नी (Wife)', 'बहन (Sister)', 'पुत्री (Daughter)', 'माता (Mother)'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Family Puzzle — Equal Gender Parity', hi: 'परिवार पहेली — समान लिंग संख्या' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Total = `6` with `Males = Females` → **`3 Males + 3 Females`**.\n2. `A(△)` and `E(△)` are sons of `F` (`2` Males found). `B(△)` is son of `A` (`3rd` Male found!).\n3. Since all `3` Males are `{A, E, B}`, the remaining `{C, D, F}` MUST all be **Females (`○`)**!\n4. `D(○)` is mother of 1 boy (`B`, since `A` & `E` have mother `F`) and 1 girl (`C`). Thus `△A + ○D` is the couple, and **`C(○)` is Daughter of `A`**!',
              hi: '1. कुल `6` सदस्य (`पुरुष = महिला`) → **`3 पुरुष + 3 महिलाएँ`**।\n2. `A(△)` व `E(△)`, `F` के पुत्र हैं (`2` पुरुष) और `B(△)`, `A` का पुत्र है (`3rd` पुरुष)!। \n3. चूँकि तीनों पुरुष `{A, E, B}` मिल गए, अतः बचे `{C, D, F}` तीनों पक्का **महिलाएँ (`○`)** हैं!\n4. `D(○)` 1 लड़के (`B`) और 1 लड़की (`C`) की माँ है। अतः `△A + ○D` पति-पत्नी हैं और **`C`, `A` की पुत्री** है!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 3-Male Saturation Trick', hi: 'विधि 2: 3-पुरुष संतृप्ति ट्रिक' },
            steps: {
              en: 'Spot all 3 Males (`A, E, B`) in 5 seconds → `{C, D, F}` are automatically Female (`○`). Only `B` & `C` sit in the child generation under `D + A` → **`C = Daughter of A`**!',
              hi: '`A, E, B` से 3 पुरुषों का कोटा पूरा होते ही `C, D, F` तीनों महिला हो जाती हैं — इसलिए `C` पक्का `A` की पुत्री है!',
            },
          },
        ],
        trap: {
          en: 'Don\'t think `F` is Male! Once `A, E, B` take all 3 Male slots, `F` MUST be Female (mother of `A` & `E`), NOT father!',
          hi: '`F` को पुरुष न मानें! `A, E, B` से 3 पुरुष पूरे होते ही `F` स्वतः महिला (दादी) बन जाती है।',
        },
        takeaway: {
          en: 'Tree: `○F` → `[○D + △A — △E]` → `[○C — △B]` → `C = Daughter of A`.',
          hi: 'ट्री: `○F` → `[○D + △A — △E]` → `[○C — △B]` → `C, A की पुत्री है`।',
        },
      },
    },
    {
      id: 'q5',
      examTag: 'Blood Concept • Type 2B (Sibling Riddle)',
      level: 'level1_basic',
      question: {
        en: 'Each child in a family has at least 4 brothers and 3 sisters. What is the smallest possible number of children in the family?',
        hi: 'एक परिवार में प्रत्येक बच्चे के कम से कम 4 भाई और 3 बहनें हैं। तो बताइए परिवार में कम से कम बच्चों की संख्या कितनी है?',
      },
      options: {
        en: ['7', '8', '9', '12'],
        hi: ['7', '8', '9', '12'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Minimum Children Sibling Riddle', hi: 'न्यूनतम बच्चे भाई-बहन पहेली' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Pick any **Boy**: for him to have at least `4` brothers (excluding himself!), there must be `1 + 4 = 5` boys.\n2. Pick any **Girl**: for her to have at least `3` sisters (excluding herself!), there must be `1 + 3 = 4` girls.\n3. Verify both: every boy has `4` brothers and `4` sisters (`≥ 3` ✓); every girl has `5` brothers (`≥ 4` ✓) and `3` sisters.\n4. Smallest total = `5 + 4 = 9`!',
              hi: '1. किसी **लड़के** को लें: उसके कम से कम `4` भाई होने के लिए (स्वयं को छोड़कर) `1 + 4 = 5` लड़के होने चाहिए।\n2. किसी **लड़की** को लें: उसकी कम से कम `3` बहनें होने के लिए (स्वयं को छोड़कर) `1 + 3 = 4` लड़कियाँ होनी चाहिए।\n3. जांच: हर लड़के के `4` भाई व `4` बहनें (`≥ 3` ✓); हर लड़की के `5` भाई (`≥ 4` ✓) व `3` बहनें।\n4. न्यूनतम बच्चे = `5 + 4 = 9`!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 1-Line Formula', hi: 'विधि 2: 1-लाइन सूत्र' },
            steps: {
              en: '`Min Total = (Required Brothers + 1) + (Required Sisters + 1) = (4 + 1) + (3 + 1) = 9`!',
              hi: '`न्यूनतम कुल = (आवश्यक भाई + 1) + (आवश्यक बहनें + 1) = (4 + 1) + (3 + 1) = 9`!',
            },
          },
        ],
        trap: {
          en: 'Never add `4 + 3 = 7`! Remember each child does NOT count themselves as their own brother or sister!',
          hi: 'सीधे `4 + 3 = 7` कभी न जोड़ें! कोई भी बच्चा स्वयं का भाई या बहन नहीं होता — दोनों में `+1` करना आवश्यक है।',
        },
        takeaway: {
          en: '`5` Boys + `4` Girls = `9` Children minimum.',
          hi: '`5` लड़के + `4` लड़कियाँ = न्यूनतम `9` बच्चे।',
        },
      },
    },
    {
      id: 'q6',
      examTag: 'Blood Concept • Type 2B (Family Count Riddle)',
      level: 'level2_mod',
      question: {
        en: 'In a family there are: 1 grandfather, 1 grandmother, 2 fathers, 2 mothers, 4 children, 3 grandchildren, 1 brother, 2 sisters, 2 sons, 2 daughters, 1 father-in-law, 1 mother-in-law, and 1 daughter-in-law. How many minimum persons are in the family?',
        hi: 'एक परिवार में 1 दादा, 1 दादी, 2 पिता, 2 माता, 4 बच्चे, 3 नाती-पोते, 1 भाई, 2 बहनें, 2 पुत्र, 2 पुत्री, 1 ससुर, 1 सास और 1 बहू हैं। तो परिवार में कम से कम कुल कितने लोग हैं?',
      },
      options: {
        en: ['14', '7', '11', '9'],
        hi: ['14', '7', '11', '9'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Minimum Overlapping Family Count', hi: 'न्यूनतम परिवार सदस्य गणना पहेली' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. **Gen +2**: `1 Grandfather(△) + 1 Grandmother(○)` = `2` persons (also counts as 1 FIL, 1 MIL, 1st Father, 1st Mother).\n2. **Gen +1**: Their `1 Son(△) + his Wife(○)` = `+2` persons (`4` total — adds 2nd Father, 2nd Mother, 1 Daughter-in-law, 1st Son).\n3. **Gen 0**: Their `3 Children (○, ○, △)` = `+3` persons (**`7` total** — gives 3 grandchildren, `1+3=4` children, 1 brother, 2 sisters, 2nd son, and 2 daughters!).',
              hi: '1. **पीढ़ी +2**: `1 दादा(△) + 1 दादी(○)` = `2` व्यक्ति (यही 1 ससुर, 1 सास, 1st पिता व 1st माता भी हैं)।\n2. **पीढ़ी +1**: उनका `1 पुत्र(△) + उसकी पत्नी(○)` = `+2` व्यक्ति (कुल `4` — यही 2nd पिता, 2nd माता, 1 बहू व 1st पुत्र)।\n3. **पीढ़ी 0**: उनके `3 बच्चे (○, ○, △)` = `+3` व्यक्ति (**कुल `7`** — 3 पोते-पोती, `1+3=4` बच्चे, 1 भाई, 2 बहनें, 2nd पुत्र व 2 पुत्री पूरे हो जाते हैं!)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 3-Gen Core [2+2+3] Shortcut', hi: 'विधि 2: 3-पीढ़ी कोर [2+2+3] ट्रिक' },
            steps: {
              en: 'Build a minimal 3-generation core `[△+○] → [△+○] → [○, ○, △]` (`2 + 2 + 3 = 7`) and verify every overlapping role count is satisfied!',
              hi: 'हमेशा न्यूनतम 3-पीढ़ी कोर `[△+○] → [△+○] → [○, ○, △]` (`2 + 2 + 3 = 7`) बनाएं और सभी भूमिकाएं गिनकर पुष्टि करें!',
            },
          },
        ],
        trap: {
          en: 'Never sum the list of roles (`1+1+2+2+...`) — one person holds multiple overlapping roles (e.g., the grandfather is also father and father-in-law)!',
          hi: 'सभी संबंध संख्याओं को आपस में कभी न जोड़ें — एक ही व्यक्ति दादा, पिता व ससुर तीनों भूमिकाएं निभाता है!',
        },
        takeaway: {
          en: 'Minimal 3-Gen Core = `2 + 2 + 3 = 7` persons.',
          hi: 'न्यूनतम 3-पीढ़ी परिवार = `2 + 2 + 3 = 7` सदस्य।',
        },
      },
    },
    {
      id: 'q7',
      examTag: 'Blood Concept • Type 2C-i (Forward Code)',
      level: 'level1_basic',
      question: {
        en: 'If `A + B` means A is father of B; `A - B` means A is daughter of B; `A × B` means A is sister of B; `A ÷ B` means A is husband of B, then in `P × Q - R + S`, how is P related to S?',
        hi: 'यदि `A + B` का अर्थ A, B का पिता है; `A - B` का अर्थ A, B की पुत्री है; `A × B` का अर्थ A, B की बहन है; `A ÷ B` का अर्थ A, B का पति है, तो `P × Q - R + S` में P का S से क्या संबंध है?',
      },
      options: {
        en: ['Mother', 'Sister', 'Daughter', 'Aunt'],
        hi: ['माता (Mother)', 'बहन (Sister)', 'पुत्री (Daughter)', 'चाची (Aunt)'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Coded Relationship — Forward Expression', hi: 'कोडेड रक्त सम्बन्ध — सीधा व्यंजक' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. `P × Q`: `P(○)` is sister of `Q`.\n2. `Q - R`: `Q(○)` is daughter of `R`.\n3. `R + S`: `R(△)` is father of `S`.\n4. `P, Q, S` are all children of `R(△)`, and `P` is Female (`○`) → `P` is **Sister (बहन)** of `S`!',
              hi: '1. `P × Q`: `P(○)`, `Q` की बहन है।\n2. `Q - R`: `Q(○)`, `R` की पुत्री है।\n3. `R + S`: `R(△)`, `S` का पिता है।\n4. `P, Q, S` सभी `R(△)` की संतान हैं और `P` महिला (`○`) है → `P`, `S` की **बहन** है!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Gen-Gap + Gender Trick', hi: 'विधि 2: पीढ़ी-अंतर + लिंग ट्रिक' },
            steps: {
              en: 'Sum Gen-Gap `P → S`: `× (0) + - (−1) + + (+1) = 0` (same generation, non-spouse under `R`) + `P = ○` (Female) ⇒ **Sister**!',
              hi: 'पीढ़ी-अंतर योग `P → S`: `× (0) + - (−1) + + (+1) = 0` (समान पीढ़ी) और `P = ○` (महिला) ⇒ **बहन**!',
            },
          },
        ],
        trap: {
          en: 'Notice `S`\'s gender is unknown, yet `P`' + "'" + 's gender (`○`) IS known from `P × Q` — since the question asks `"How is P related to S?"`, `P` = **Sister** is 100% definite!',
          hi: '`S` का लिंग अज्ञात होने पर भी `P` का लिंग (`○`) ज्ञात है और प्रश्न `P` का संबंध पूछता है — इसलिए उत्तर निश्चित **बहन** है!',
        },
        takeaway: {
          en: 'Tree: `△R` → `[○P — ○Q — S]` → `P = Sister of S`.',
          hi: 'ट्री: `△R` → `[○P — ○Q — S]` → `P, S की बहन है`।',
        },
      },
    },
    {
      id: 'q8',
      examTag: 'Blood Concept • Type 2C-i (Reverse @ Trap)',
      level: 'level2_mod',
      question: {
        en: 'If `P $ Q` means P is mother of Q; `P # Q` means P is father of Q; `P @ Q` means Q is wife of P; `P % Q` means P is daughter of Q, then in `P @ Q $ M # T`, how is P related to T?',
        hi: 'यदि `P $ Q` का अर्थ P, Q की माता है; `P # Q` का अर्थ P, Q का पिता है; `P @ Q` का अर्थ Q, P की पत्नी है; `P % Q` का अर्थ P, Q की पुत्री है, तो `P @ Q $ M # T` में P का T से क्या संबंध है?',
      },
      options: {
        en: ['Father', 'Grandfather', 'Maternal Grandfather', 'Husband'],
        hi: ['पिता (Father)', 'दादा (Grandfather)', 'नाना (Maternal Grandfather)', 'पति (Husband)'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Coded Relationship — Reverse Coding Trap', hi: 'कोडेड रक्त सम्बन्ध — उल्टा कोड जाल' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. `P @ Q` (**Reverse-coded!**): `Q(○)` is wife of `P(△)` → `△P + ○Q`.\n2. `Q $ M`: `Q(○)` is mother of `M`.\n3. `M # T`: `M(△)` is father of `T`.\n4. `P` is the father of `T`\'s father `M` → **Paternal Grandfather / दादा**!',
              hi: '1. `P @ Q` (**उल्टा कोड!**): `Q(○)`, `P(△)` की पत्नी है → `△P + ○Q`।\n2. `Q $ M`: `Q(○)`, `M` की माता है।\n3. `M # T`: `M(△)`, `T` का पिता है।\n4. `P`, `T` के पिता `M` के पिता हैं → **दादा (Paternal Grandfather)**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Reverse Sign + Gen-Gap', hi: 'विधि 2: उल्टा चिह्न + पीढ़ी-अंतर' },
            steps: {
              en: 'Watch `@` (`Q` is wife of `P` ⇒ `P = △`). Sum Gen-Gap `P → T`: `@ (0) + $ (+1) + # (+1) = +2` (`M` is father `△`) ⇒ **Grandfather (दादा)**!',
              hi: '`@` से `P = △` तय होता है; अंतर `@ (0) + $ (+1) + # (+1) = +2` व पिता पक्ष से जुड़ने के कारण **दादा**!',
            },
          },
        ],
        trap: {
          en: 'Missing the reverse direction of `@` (`Q is wife of P`) turns `P` into a Female (`Grandmother`!) — always check whether `P` or `Q` is the subject!',
          hi: '`@` के उल्टे क्रम को न देखने पर `P` को महिला मानने की गलती हो सकती है!',
        },
        takeaway: {
          en: 'Tree: `△P + ○Q` → `△M` → `T` → `P = Grandfather (दादा)` of `T`.',
          hi: 'ट्री: `△P + ○Q` → `△M` → `T` → `P, T का दादा है`।',
        },
      },
    },
    {
      id: 'q9',
      examTag: 'Blood Concept • Type 2C-i (Unknown Gender Trap)',
      level: 'level3_hard',
      question: {
        en: 'If `M + N` = M is brother of N; `M × N` = M is husband of N; `M ÷ N` = M is daughter of N; `M @ N` = M is mother of N, then in `P × R ÷ T + S ÷ U`, how is U related to P?',
        hi: 'यदि `M + N` = M, N का भाई है; `M × N` = M, N का पति है; `M ÷ N` = M, N की पुत्री है; `M @ N` = M, N की माता है, तो `P × R ÷ T + S ÷ U` में U का P से क्या संबंध है?',
      },
      options: {
        en: ['Grandfather-in-law', 'Grandmother-in-law', 'Grandfather-in-law or Grandmother-in-law', 'Father-in-law'],
        hi: ['दादा ससुर', 'दादी सास', 'दादा ससुर या दादी सास', 'ससुर'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Coded Relationship — Undefined Trailing Gender', hi: 'कोडेड संबंध — अंतिम अक्षर का अज्ञात लिंग' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. `P × R`: `△P + ○R` (`P` is husband of `R`).\n2. `R ÷ T`: `R(○)` is daughter of `T` (`T` is parent of `P`\'s wife `R`).\n3. `T + S`: `T(△)` is brother of `S`.\n4. `S ÷ U`: `S(○)` is daughter of `U` → both `T` & `S` are children of `U`, while **`U`\'s gender is NEVER defined**!\n5. Since `U` is parent of `T` (who is father of `P`\'s wife `R`), `U` is **Grandfather-in-law or Grandmother-in-law (दादा ससुर या दादी सास)**!',
              hi: '1. `P × R`: `△P + ○R` (`P`, `R` का पति है)।\n2. `R ÷ T`: `R(○)`, `T` की पुत्री है।\n3. `T + S`: `T(△)`, `S` का भाई है।\n4. `S ÷ U`: `S(○)`, `U` की पुत्री है — दोनों `T` व `S`, `U` की संतान हैं पर **`U` का लिंग अज्ञात है**!\n5. `U`, `P` की पत्नी `R` के दादा या दादी हैं → **दादा ससुर या दादी सास**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Trailing-Symbol Shortcut', hi: 'विधि 2: अंतिम-अक्षर शॉर्टकट' },
            steps: {
              en: '`U` is the **last letter** in a forward-coded string (`A op B` defines `A`, never `B`) and `÷` is non-spouse, so `U`\'s gender can NEVER be known → answer MUST be the **OR pair** (`Option C`)!',
              hi: 'सीधी कोडिंग में अंतिम अक्षर `U` के बाद कोई चिह्न नहीं है (`÷` पत्नी/पति नहीं), इसलिए `U` का लिंग कभी ज्ञात नहीं हो सकता → उत्तर पक्का **"या (OR)" विकल्प** होगा!',
            },
          },
        ],
        trap: {
          en: 'Beware picking `Grandfather-in-law` alone! Because `U` appears only on the right of `S ÷ U`, `U` can equally be Male or Female.',
          hi: 'केवल `दादा ससुर` न चुनें — अंतिम अक्षर `U` पुरुष या महिला कुछ भी हो सकता है!',
        },
        takeaway: {
          en: 'Tree: `U` → `[△T — ○S]` → `[△P + ○R]` → `Grandfather-in-law or Grandmother-in-law`.',
          hi: 'ट्री: `U` → `[△T — ○S]` → `[△P + ○R]` → `दादा ससुर या दादी सास`।',
        },
      },
    },
    {
      id: 'q10',
      examTag: 'Blood Concept • Type 2C-ii (Choose Expr)',
      level: 'level2_mod',
      question: {
        en: 'Using `P $ Q` = P is mother of Q; `P # Q` = P is father of Q; `P @ Q` = Q is wife of P; `P % Q` = P is daughter of Q, which expression shows `C` (Male) is a grandson of `A`?',
        hi: 'कूट `P $ Q` = P, Q की माता; `P # Q` = P, Q का पिता; `P @ Q` = Q, P की पत्नी; `P % Q` = P, Q की पुत्री के आधार पर कौन दर्शाता है कि `C` (पुरुष), `A` का पोता है?',
      },
      options: {
        en: ['A $ B # C % D $ E', 'A $ B $ C $ D $ E', 'A # B # C @ D $ E', 'A # B # D # C @ E'],
        hi: ['A $ B # C % D $ E', 'A $ B $ C $ D $ E', 'A # B # C @ D $ E', 'A # B # D # C @ E'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Coded Relationship — Choose Expression', hi: 'कोडेड संबंध — सही व्यंजक चुनें' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Option A (`C % D`): `C` is daughter (`○`) → Eliminated.\n2. Option B (`C $ D`): `C` is mother (`○`) → Eliminated.\n3. Option C (`A # B # C @ D $ E`): `A(△)` father of `B`, `B(△)` father of `C`, `C @ D` (`D` wife of **`C(△)`**!). So `C` is son of `B`, who is son of `A` → **`C` is grandson of `A`** ✓!\n4. Option D (`A # B # D # C`): 3 generations down = Great-grandson → Eliminated.',
              hi: '1. विकल्प A (`C % D`): `C` पुत्री (`○`) है → गलत।\n2. विकल्प B (`C $ D`): `C` माता (`○`) है → गलत।\n3. विकल्प C (`A # B # C @ D $ E`): `A(△)`, `B(△)` का पिता, `B`, `C` का पिता और `C @ D` (`D`, `C(△)` की पत्नी) → **`C`, `A` का पोता है** ✓!\n4. विकल्प D: 3 पीढ़ी (`पड़पोता`) → गलत।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Gender + Gen-Gap 2-Sec Elimination', hi: 'विधि 2: लिंग + पीढ़ी-अंतर 2-सेकंड ट्रिक' },
            steps: {
              en: 'Need `C = Male (△)` and `A → C = +2`. Gender check kills A (`%`) & B (`$`). Gen-gap check kills D (`# + # + # = +3` ✗), leaving ONLY **`C`** (`# + # = +2` and `C @ D` gives `△C`) ✓!',
              hi: '`C = पुरुष (△)` व `A→C = +2` चाहिए। लिंग से A व B कटे; पीढ़ी अंतर `+3` से D कटा → बिना ट्री बनाए **`C`** पक्का ✓!',
            },
          },
        ],
        trap: {
          en: 'Notice `C @ D` proves `C` is Male (`△`) ONLY because `@` is reverse-coded (`D` is wife of `C`)!',
          hi: '`C @ D` में `D`, `C` की पत्नी होने से ही `C` का लिंग पुरुष (`△`) सिद्ध होता है — उल्टे कोड का ध्यान रखें!',
        },
        takeaway: {
          en: '`A # B # C @ D $ E` → `△A → △B → △C + ○D` (`C` = Grandson of `A`).',
          hi: '`A # B # C @ D $ E` → `△A → △B → △C + ○D` (`C`, `A` का पोता है)।',
        },
      },
    },
    {
      id: 'q11',
      examTag: 'Blood Concept • Type 2C-ii (Choose Expr)',
      level: 'level2_mod',
      question: {
        en: 'Using the same codes (`$` Mother, `#` Father, `P @ Q` = Q is wife of P, `%` Daughter), which expression means `A` is a sister of `D`?',
        hi: 'समान कूट (`$` माता, `#` पिता, `P @ Q` = Q, P की पत्नी, `%` पुत्री) के आधार पर कौन दर्शाता है कि `A`, `D` की बहन है?',
      },
      options: {
        en: ['A @ B $ C # D $ E', 'A # B $ C # D $ E', 'A % B @ C $ D', 'A $ B $ C $ D $ E'],
        hi: ['A @ B $ C # D $ E', 'A # B $ C # D $ E', 'A % B @ C $ D', 'A $ B $ C $ D $ E'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Coded Relationship — Sibling Expression', hi: 'कोडेड संबंध — बहन व्यंजक पहचान' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Opt A (`A @ B`): `B` is wife of `A` → `A` is Male (`△`) → Eliminated.\n2. Opt B (`A # B`): `A` is father (`△`) → Eliminated.\n3. Opt C (`A % B @ C $ D`): `A(○)` is daughter of `B`, `B @ C` (`C(○)` is wife of `B(△)` → `△B + ○C`), `C $ D` (`○C` is mother of `D`). Thus `A(○)` and `D` are children of `△B + ○C` → **`A` is Sister of `D`** ✓!\n4. Opt D (`A $ B $ C $ D`): `A` is `+3` Great-grandmother → Eliminated.',
              hi: '1. विकल्प A (`A @ B`): `B`, `A` की पत्नी ⇒ `A` पुरुष (`△`) → गलत।\n2. विकल्प B (`A # B`): `A` पिता (`△`) → गलत।\n3. विकल्प C (`A % B @ C $ D`): `A(○)`, `B` की पुत्री है; `B @ C` (`C(○)`, `B(△)` की पत्नी); `C $ D` (`C`, `D` की माँ) → `A(○)` व `D` दोनों `B + C` की संतान हैं ⇒ **`A`, `D` की बहन है** ✓!\n4. विकल्प D: `+3` पीढ़ी (`परदादी`) → गलत।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Gender + 0 Gen-Gap Trick', hi: 'विधि 2: लिंग + 0 पीढ़ी-अंतर ट्रिक' },
            steps: {
              en: 'Need `A = Female (○)` and Gen-Gap `A → D = 0`. Opt A (`@`) & Opt B (`#`) make `A` Male `✗`; Opt D gives `+3` `✗`; ONLY **Opt C (`% (−1) + @ (0) + $ (+1) = 0`, `○A`)** works!',
              hi: 'हमें `A = महिला (○)` व अंतर `0` चाहिए। A (`@`) व B (`#`) से `A` पुरुष `✗`; D में `+3` `✗` — सिर्फ **विकल्प C** (`−1 + 0 + 1 = 0`, `○A`) सही है!',
            },
          },
        ],
        trap: {
          en: 'Don\'t miss `A @ B` making `A` **Male** (`B` is wife of `A`) — students who forget `@` is reversed keep Opt A alive unnecessarily!',
          hi: '`A @ B` उल्टा कोड होने के कारण `A` पुरुष बनता है — इसे न समझने पर विकल्प A में समय बर्बाद होता है!',
        },
        takeaway: {
          en: '`A % B @ C $ D` → `△B + ○C` above `[○A — D]` → `A` is Sister of `D`.',
          hi: '`A % B @ C $ D` → `△B + ○C` के नीचे `[○A — D]` → `A`, `D` की बहन है।',
        },
      },
    },
    {
      id: 'q12',
      examTag: 'Blood Concept • Type 2C-iii (Missing ?)',
      level: 'level2_mod',
      question: {
        en: 'Given `M + N` = M is brother of N; `M × N` = M is husband of N; `M ÷ N` = M is daughter of N; `M @ N` = M is mother of N. In `P × R ÷ T ? U`, what should replace `?` so that `P` becomes brother-in-law of `U`?',
        hi: 'दिया गया है `M + N` = M, N का भाई; `M × N` = M, N का पति; `M ÷ N` = M, N की पुत्री; `M @ N` = M, N की माता। `P × R ÷ T ? U` में `?` के स्थान पर क्या आएगा कि `P`, `U` का जीजा (Brother-in-law) बन जाए?',
      },
      options: {
        en: ['+', '×', '÷', '@'],
        hi: ['+', '×', '÷', '@'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Coded Relationship — Missing Operator (?)', hi: 'कोडेड संबंध — लुप्त संकारक (?)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. `P × R`: `△P + ○R` (`P` is husband of `R`).\n2. `R ÷ T`: `R(○)` is daughter of `T` (`T` is parent of `R`).\n3. For `P` to be **brother-in-law (`जीजा`)** of `U`, `U` must be a **sibling of `R`**, meaning `T` MUST be parent (father or mother) of `U`.\n4. Among the given symbols `{+, ×, ÷, @}`, only **`@`** (`T` is mother of `U`) creates a parent link from `T` to `U` → `P × R ÷ T @ U`!',
              hi: '1. `P × R`: `△P + ○R` (`P`, `R` का पति है)।\n2. `R ÷ T`: `R(○)`, `T` की पुत्री है (`T`, `R` का अभिभावक है)।\n3. `P` को `U` का **जीजा** बनाने के लिए `U` को `R` का भाई/बहन होना होगा — यानी `T` को `U` का माता या पिता होना चाहिए।\n4. दिए गए चिह्नों में केवल **`@`** (`T`, `U` की माता है) यह संबंध बनाता है → उत्तर **`@`**!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Gen-Gap Balance (`0` Total)', hi: 'विधि 2: पीढ़ी-अंतर संतुलन (`0` योग)' },
            steps: {
              en: '`P` (husband of `R`) needs `0` net Gen-Gap to `U`. Currently `× (0) + ÷ (−1) = −1` → `?` MUST add **`+1`** (parent link) to bring sum back to `0` ⇒ **`@` (`+1`)**!',
              hi: '`P` व `U` के बीच कुल पीढ़ी-अंतर `0` होना चाहिए: अभी `×(0) + ÷(−1) = −1` है → शून्य करने को `+1` (माता/पिता) चिह्न **`@`** चाहिए!',
            },
          },
        ],
        trap: {
          en: 'Don\'t put `+` (`T` is brother of `U`) — that would make `U` an uncle/aunt of `R`, making `P` the nephew/son-in-law\'s side rather than brother-in-law (`जीजा`)!',
          hi: 'गलती से `+` (भाई) न लगाएं — तब `U`, `R` की बुआ/चाचा की पीढ़ी में चला जाएगा, बहन/भाई की पीढ़ी में नहीं!',
        },
        takeaway: {
          en: '`P × R ÷ T @ U` → Top `○T` → Bottom `[△P + ○R — U]` → `P` is brother-in-law of `U`.',
          hi: '`P × R ÷ T @ U` → ऊपर `○T` → नीचे `[△P + ○R — U]` → `P`, `U` का जीजा है।',
        },
      },
    },
    {
      id: 'q13',
      examTag: 'Blood Concept • Type 2D-i (Direct Pointing)',
      level: 'level1_basic',
      question: {
        en: 'Pointing to a woman\'s photograph, a man says, "She is the only daughter-in-law of the grandfather of my son." How is the woman related to the man?',
        hi: 'एक महिला के चित्र की ओर इशारा करते हुए एक आदमी कहता है कि "वह मेरे पुत्र के दादा की इकलौती पुत्र-वधु है।" तब महिला का आदमी से क्या संबंध है?',
      },
      options: {
        en: ['Mother', 'Sister', 'Wife', 'Daughter'],
        hi: ['माता (Mother)', 'बहन (Sister)', 'पत्नी (Wife)', 'पुत्री (Daughter)'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Direct Pointing — Self-Chain', hi: 'प्रत्यक्ष इशारा — वक्ता श्रृंखला' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Backward Chain Numbering', hi: 'विधि 1: 1 → 2 → 3 → 4 श्रृंखला' },
            steps: {
              en: '1. Number outward from `"my"`: `1 = Man`, `2 = Man\'s son`, `3 = Grandfather of 2` (= Man\'s father), `4 = Only daughter-in-law of 3` (= Man\'s wife).\n2. Because this is **Direct Pointing** (`"She is..."`), the woman IS node `4` → **Wife (पत्नी)**!',
              hi: '1. `"मेरे"` से गिनती: `1 = आदमी`, `2 = आदमी का पुत्र`, `3 = 2 के दादा` (= आदमी के पिता), `4 = 3 की इकलौती बहू` (= आदमी की पत्नी)।\n2. यहाँ **प्रत्यक्ष इशारा** (`"वह मेरे..."`) है, इसलिए तस्वीर वाली महिला स्वयं नोड `4` = **पत्नी (Wife)** है!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 3-Sec Reduction', hi: 'विधि 2: 3-सेकंड संक्षिप्तिकरण' },
            steps: {
              en: '`My son\'s grandfather = My father` → `only daughter-in-law of my father` = **`My Wife`**!',
              hi: '`मेरे पुत्र के दादा = मेरे पिता` → `मेरे पिता की इकलौती बहू` = **`मेरी पत्नी`**!',
            },
          },
        ],
        trap: {
          en: 'Wait on `"only daughter-in-law"` — if the man had a brother whose wife was meant, `"only"` could not apply to someone else when it points to his own household link (`Wife`).',
          hi: '"इकलौती पुत्र-वधु" हमेशा वक्ता की स्वयं की पत्नी को इंगित करती है (क्योंकि अन्य किसी भाई की बहू नहीं बताई गई)।',
        },
        takeaway: {
          en: 'Direct `"She is node 4"` = `Wife` (contrast with Q14 Indirect `"Her mother is node 4"` = `Daughter`!).',
          hi: 'प्रत्यक्ष `"वह = नोड 4"` = `पत्नी` (अगले प्रश्न की अप्रत्यक्ष शर्त से तुलना करें!)।',
        },
      },
    },
    {
      id: 'q14',
      examTag: 'Blood Concept • Type 2D-ii (Indirect Pointing)',
      level: 'level2_mod',
      question: {
        en: 'Pointing to a woman\'s photograph, a man says, "Her mother is the only daughter-in-law of the grandfather of my son." How is the woman related to the man?',
        hi: 'एक महिला के चित्र की ओर इशारा करते हुए एक आदमी कहता है कि "उसकी माँ, मेरे पुत्र के दादा की इकलौती पुत्र-वधु है।" तो महिला का आदमी से क्या संबंध है?',
      },
      options: {
        en: ['Wife', 'Daughter', 'Sister', 'Mother'],
        hi: ['पत्नी (Wife)', 'पुत्री (Daughter)', 'बहन (Sister)', 'माता (Mother)'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Indirect Pointing — 1-Step Down', hi: 'अप्रत्यक्ष इशारा — 1 पीढ़ी नीचे' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Backward Chain Numbering', hi: 'विधि 1: 1 → 2 → 3 → 4 श्रृंखला' },
            steps: {
              en: '1. Solve the RHS chain (`1 = Man`, `2 = Man\'s son`, `3 = Man\'s father`, `4 = Only daughter-in-law of 3` = **Man\'s wife**).\n2. Notice `"Her mother"` (`उसकी माँ`) equals node `4` (`Man\'s wife`)!\n3. Since the pointed woman\'s mother is the Man\'s wife, the pointed woman is the **Daughter (पुत्री)** of the man!',
              hi: '1. दाईं श्रृंखला (`1 = आदमी`, `2 = आदमी का पुत्र`, `3 = आदमी के पिता`, `4 = 3 की इकलौती बहू` = **आदमी की पत्नी**)।\n2. यहाँ **अप्रत्यक्ष इशारा** है: नोड `4` (आदमी की पत्नी) उस `"महिला की माँ"` है।\n3. अतः वह महिला उस आदमी की **पुत्री (Daughter)** है!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Direct-vs-Indirect Shift', hi: 'विधि 2: प्रत्यक्ष-अप्रत्यक्ष शिफ्ट ट्रिक' },
            steps: {
              en: 'Exact same core as Q13 (`node 4 = Wife`), shifted 1 generation down because `"Her mother = Wife"` ⇒ **Daughter**!',
              hi: 'Q13 वाली ही श्रृंखला (`नोड 4 = पत्नी`), बस `"उसकी माँ = पत्नी"` होने से 1 कदम नीचे ⇒ **पुत्री**!',
            },
          },
        ],
        trap: {
          en: 'Biggest speed-reading trap: solving `"only daughter-in-law of grandfather of my son = Wife"` and carelessly clicking Option A (`Wife`) instead of reading `"Her mother is..."`!',
          hi: 'सबसे आम गलती: "उसकी माँ" शब्द छोड़े बिना जल्दबाजी में `पत्नी` उत्तर टिक कर देना — जबकि पत्नी उस महिला की **माँ** है!',
        },
        takeaway: {
          en: '`△3` → `△M(1) + ○4(Wife)` → `[△2(Son) — ○W(Daughter)]` → `Daughter`.',
          hi: '`△3` → `△M(1) + ○4(पत्नी)` → `[△2(पुत्र) — ○W(पुत्री)]` → `पुत्री`।',
        },
      },
    },
    {
      id: 'q15',
      examTag: 'Blood Concept • Type 2D-ii (Double In-Law)',
      level: 'level3_hard',
      question: {
        en: 'A man\'s mother-in-law and a woman\'s mother-in-law are mother and daughter respectively. How is the man related to the woman?',
        hi: 'एक आदमी की सास और एक महिला की सास आपस में क्रमशः माँ-पुत्री हैं। आदमी का महिला से क्या संबंध है?',
      },
      options: {
        en: ['Husband', 'Father-in-law', 'Brother-in-law', 'Son-in-law'],
        hi: ['पति (Husband)', 'ससुर (Father-in-law)', 'देवर/जीजा (Brother-in-law)', 'दामाद (Son-in-law)'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Indirect Comparison — Double Mother-in-Law', hi: 'अप्रत्यक्ष तुलना — दोहरी सास पहेली' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Named-Role Tree', hi: 'विधि 1: नामकरण ट्री विधि' },
            steps: {
              en: '1. Name both MILs: Man\'s mother-in-law (`Kiran`) is the **Mother** of Woman\'s mother-in-law (`Indu`).\n2. Since the Man (`△`) is married to `Kiran`\'s daughter, the Man is married to **`Indu(○)`** (`△Man + ○Indu`)!\n3. Since `Indu` is the **Woman\'s mother-in-law**, the Woman is married to `Man & Indu`\'s son (`△`).\n4. Therefore, the Man is the **Father-in-law (ससुर)** of the Woman!',
              hi: '1. मान लें आदमी की सास (`किरण`), महिला की सास (`इंदु`) की **माँ** है।\n2. आदमी `किरण` की पुत्री से विवाहित है — जो **`इंदु(○)`** है (`△आदमी + ○इंदु`)!\n3. चूँकि `इंदु` उस **महिला की सास** है, अतः महिला `आदमी और इंदु` के पुत्र की पत्नी (बहू) है।\n4. इसलिए आदमी उस महिला का **ससुर (Father-in-law)** है!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 1-Line Equation', hi: 'विधि 2: 1-लाइन समीकरण' },
            steps: {
              en: '`Woman\'s MIL = Daughter of Man\'s MIL = Man\'s Wife` ⇒ Man = Husband of Woman\'s MIL = **Father-in-law**!',
              hi: '`महिला की सास = आदमी की सास की पुत्री = आदमी की पत्नी` ⇒ आदमी = महिला की सास का पति = **ससुर**!',
            },
          },
        ],
        trap: {
          en: 'Notice the word **`"respectively (क्रमशः)"`** — Man\'s MIL = Mother (`Gen +2`) and Woman\'s MIL = Daughter (`Gen +1`), NOT the other way around!',
          hi: '**"क्रमशः (`respectively`)"** शब्द बहुत महत्वपूर्ण है: आदमी की सास = माँ (`पीढ़ी +2`) और महिला की सास = पुत्री (`पीढ़ी +1`) है!',
        },
        takeaway: {
          en: 'Tree: `○Kiran` → `△Man + ○Indu` → `△Son + ○Woman` → `Father-in-law`.',
          hi: 'ट्री: `○किरण` → `△आदमी + ○इंदु` → `△पुत्र + ○महिला` → `ससुर`।',
        },
      },
    },
  ],
  tables: [
    {
      id: 't1',
      title: {
        en: 'Family Tree Symbols & All 10 Foundational Diagram Patterns',
        hi: 'परिवार ट्री प्रतीक व सभी 10 आधार आरेख पैटर्न',
      },
      headers: {
        en: ['#', 'Statement Pattern', 'Tree Diagram Convention'],
        hi: ['क्र.', 'कथन पैटर्न', 'ट्री आरेख नियम'],
      },
      rows: [
        [
          { en: '1–2', hi: '1–2' },
          { en: 'A is Father / Mother of B', hi: 'A, B का पिता / माता है' },
          { en: 'Father: `△A` vertically above `B` | Mother: `○A` above `B`', hi: 'पिता: `△A` ऊपर `B` नीचे | माता: `○A` ऊपर `B` नीचे' },
        ],
        [
          { en: '3', hi: '3' },
          { en: 'A is Son of B', hi: 'A, B का पुत्र है' },
          { en: '`B` (plain/unknown) above `△A`', hi: '`B` (अज्ञात लिंग) ऊपर और `△A` नीचे' },
        ],
        [
          { en: '4–5', hi: '4–5' },
          { en: 'A & B Brothers / A Sister, B Brother', hi: 'A-B भाई / A बहन व B भाई' },
          { en: 'Horizontal same row, NO `+`: `[△A — △B]` or `[○A — △B]`', hi: 'समान पंक्ति, बिना `+`: `[△A — △B]` या `[○A — △B]`' },
        ],
        [
          { en: '6', hi: '6' },
          { en: 'A is Wife of B', hi: 'A, B की पत्नी है' },
          { en: 'Horizontal with `+`: `○A + △B`', hi: 'पति-पत्नी `+` से जोड़ें: `○A + △B`' },
        ],
        [
          { en: '7', hi: '7' },
          { en: 'A is Paternal Uncle of B', hi: 'A, B का चाचा / ताऊ है' },
          { en: 'Horizontal `[△(Father) — △A]` above `B` (NEVER A directly above B!)', hi: '`[△(पिता) — △A]` ऊपर `B` नीचे (`A` कभी ठीक ऊपर नहीं!)' },
        ],
        [
          { en: '8', hi: '8' },
          { en: 'A is Grandfather of B (Dada / Nana)', hi: 'A, B का दादा / नाना है' },
          { en: 'Dada: `△A → △ → B` | Nana: `△A → ○ → B`', hi: 'दादा: `△A → △ → B` | नाना: `△A → ○ → B`' },
        ],
        [
          { en: '9–10', hi: '9–10' },
          { en: 'A is Son-in-law / Daughter-in-law of B', hi: 'A, B का दामाद / बहू है' },
          { en: 'Son-in-law: `B` above `[○ + △A]` | DIL: `B` above `[△ + ○A]`', hi: 'दामाद: `B` के नीचे `[○ + △A]` | बहू: `B` के नीचे `[△ + ○A]`' },
        ],
      ],
    },
    {
      id: 't2',
      title: {
        en: 'Generation-Gap Values & Paternal vs Maternal Vocabulary',
        hi: 'कोडेड पीढ़ी-अंतर मान व पैतृक बनाम मातृक शब्दावली',
      },
      headers: {
        en: ['Generation Level', 'Gen Value', 'Paternal (पिता पक्ष)', 'Maternal (माँ पक्ष)'],
        hi: ['पीढ़ी स्तर', 'पीढ़ी मान', 'पैतृक / ददिहाल', 'मातृक / ननिहाल'],
      },
      rows: [
        [
          { en: '2 Generations Above', hi: '2 पीढ़ी ऊपर' },
          { en: '+2', hi: '+2' },
          { en: 'Dada / Dadi (Paternal GP)', hi: 'दादा / दादी' },
          { en: 'Nana / Nani (Maternal GP)', hi: 'नाना / नानी' },
        ],
        [
          { en: '1 Generation Above', hi: '1 पीढ़ी ऊपर' },
          { en: '+1', hi: '+1' },
          { en: 'Father, Chacha/Tau, Bua, Fufa', hi: 'पिता, चाचा/ताऊ, बुआ, फूफा' },
          { en: 'Mother, Mama, Mami, Mausi, Mausa', hi: 'माता, मामा, मामी, मौसी, मौसा' },
        ],
        [
          { en: 'Same Generation', hi: 'समान पीढ़ी (स्वयं)' },
          { en: '0', hi: '0' },
          { en: 'Brother, Sister, Spouse, Cousin, BIL/SIL', hi: 'भाई, बहन, पति-पत्नी, साला/साली/जीजा/देवर' },
          { en: 'Maternal Cousins (ममेरा/मौसेरा भाई-बहन)', hi: 'ममेरा / मौसेरा भाई-बहन' },
        ],
        [
          { en: '1–2 Generations Below', hi: '1–2 पीढ़ी नीचे' },
          { en: '−1 / −2', hi: '−1 / −2' },
          { en: 'Son/Daughter (−1), Grandson/Granddaughter (−2)', hi: 'पुत्र/पुत्री (−1), पोता/पोती (−2)' },
          { en: 'Bhanja/Bhanji (−1), Nati/Natin (−2)', hi: 'भांजा/भांजी (−1), नाती/नातिन (−2)' },
        ],
      ],
    },
    {
      id: 't3',
      title: {
        en: 'Coded Reverse Trap & Pointing Direct vs Indirect Comparison',
        hi: 'उल्टी कोडिंग जाल व प्रत्यक्ष बनाम अप्रत्यक्ष इशारा तुलना',
      },
      headers: {
        en: ['Concept', 'Rule / Pattern', 'Exam Verification Check'],
        hi: ['नियम / अवधारणा', 'पैटर्न', 'एग्ज़ाम सत्यापन जांच'],
      },
      rows: [
        [
          { en: 'Forward vs Reverse Code', hi: 'सीधा बनाम उल्टा कोड' },
          { en: '`P # Q` (P is...) vs `P @ Q` (Q is...)', hi: '`P # Q` (P पिता है) बनाम `P @ Q` (Q पत्नी है)' },
          { en: 'Flip arrow & gen sign whenever `Q` is defined first', hi: 'जहाँ `Q` पहले परिभाषित हो वहाँ तीर व चिह्न पलटें' },
        ],
        [
          { en: 'Trailing Symbol Gender', hi: 'अंतिम अक्षर का लिंग' },
          { en: '`... S ÷ U` (forward code, non-spouse)', hi: '`... S ÷ U` (सीधा कोड, संतान/भाई)' },
          { en: '`U` gender is UNKNOWN → expect an OR answer!', hi: '`U` का लिंग अज्ञात → उत्तर "या (OR)" में होगा!' },
        ],
        [
          { en: 'Direct vs Indirect Pointing', hi: 'प्रत्यक्ष बनाम अप्रत्यक्ष इशारा' },
          { en: '"She is [chain]" vs "Her mother is [chain]"', hi: '"वह [श्रृंखला] है" बनाम "उसकी माँ [श्रृंखला] है"' },
          { en: 'Direct = `node 4` | Indirect = `node 4` is relative of target', hi: 'प्रत्यक्ष = `नोड 4` | अप्रत्यक्ष = `नोड 4` लक्षित का रिश्तेदार' },
        ],
      ],
    },
  ],
  flashcards: [
    {
      front: { en: 'How do you distinguish Married Couple vs Siblings in a Family Tree?', hi: 'ट्री में पति-पत्नी और भाई-बहन के बीच अंतर कैसे दिखाते हैं?' },
      back: { en: 'Put `+` between spouses (`△A + ○B`); keep siblings horizontal with NO `+` (`△A — ○B`)!', hi: 'पति-पत्नी के बीच `+` चिह्न (`△A + ○B`) लगाते हैं और भाई-बहन में `+` नहीं लगाते (`△A — ○B`)!' },
    },
    {
      front: { en: 'What is the Golden Vertical Rule (`स्वर्णिम ऊर्ध्वाधर नियम`)?', hi: 'परिवार ट्री का स्वर्णिम ऊर्ध्वाधर नियम क्या है?' },
      back: { en: 'Directly above any person, ONLY Father or Mother goes — place Uncles/Aunts beside parents!', hi: 'किसी व्यक्ति के ठीक ऊपर सिर्फ पिता या माता रखें — चाचा/मामा/बुआ हमेशा माता-पिता के बगल में आते हैं!' },
    },
    {
      front: { en: 'Minimum children if every child has ≥4 brothers and ≥3 sisters?', hi: 'यदि हर बच्चे के ≥4 भाई और ≥3 बहनें हों, तो कम से कम कितने बच्चे होंगे?' },
      back: { en: '`(4 + 1) + (3 + 1) = 9` children (`5` boys + `4` girls) — a child cannot be their own sibling!', hi: '`(4 + 1) + (3 + 1) = 9` बच्चे (`5` लड़के + `4` लड़कियाँ) — कोई स्वयं का भाई/बहन नहीं होता!' },
    },
    {
      front: { en: 'Generation-Gap numeric values for Coded Blood Relations?', hi: 'कोडेड रक्त संबंध शॉर्टकट में पीढ़ी-अंतर (Gen-Gap) मान क्या हैं?' },
      back: { en: 'Grandparent = `+2` | Parent = `+1` | Sibling/Spouse = `0` | Child = `−1` (flip on reverse codes!)', hi: 'दादा/नाना = `+2` | माता/पिता = `+1` | भाई/बहन/पति/पत्नी = `0` | संतान = `−1`!' },
    },
    {
      front: { en: 'In `P × R ÷ T + S ÷ U` (forward coded), why is U\'s answer an OR pair?', hi: 'सीधी कोडिंग `P × R ÷ T + S ÷ U` में U का उत्तर "या (OR)" क्यों होता है?' },
      back: { en: 'Because `U` is the trailing symbol with no operator after it (`÷` is daughter, not spouse), so `U`\'s gender is unknown!', hi: 'क्योंकि `U` अंतिम स्थान पर है और `÷` (पुत्री) से `U` का लिंग (दादा ससुर या दादी सास) तय नहीं होता!' },
    },
    {
      front: { en: 'Direct `"She is X\'s father\'s only DIL"` vs Indirect `"Her mother is X\'s father\'s only DIL"`?', hi: '"वह मेरे पिता की इकलौती बहू है" बनाम "उसकी माँ मेरे पिता की इकलौती बहू है" में अंतर?' },
      back: { en: 'Direct = `Wife` (target IS node 4) | Indirect = `Daughter` (target\'s mother IS node 4)!', hi: 'प्रत्यक्ष = `पत्नी` (वह स्वयं नोड 4) | अप्रत्यक्ष = `पुत्री` (उसकी माँ नोड 4 = पत्नी)!' },
    },
  ],
};
