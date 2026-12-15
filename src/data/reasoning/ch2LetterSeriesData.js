/**
 * RailwayPrep PRO — Reasoning Mastery • Chapter 2
 * Letter Series (Continuous Pattern / Repeating Block Series)
 * Complete bilingual Smart Board notes (from Ch 6) + 3 curated worked PYQs per type.
 */

export const CH2_LETTER_SERIES_DATA = {
  id: 'reasoning-ch2-letter-series',
  chapterNumber: 2,
  trackId: 'track_alphabet_coding',
  labKey: 'alphabet_coding',
  pyqHits: 131,
  hero: {
    imageUrl: '/reasoning-notes/track-alphabet-coding.webp',
    caption: {
      en: 'Master Continuous Letter Series using the Total-Count Factoring Trick, Factor-Swap Rule, Cyclic Rotation & Growing Runs.',
      hi: 'कुल पद गिनती गुणनखंड विधि, फैक्टर-स्वैप नियम, चक्रीय घूर्णन और बढ़ती अक्षर श्रृंखला पर संपूर्ण स्मार्ट नोट्स।',
    },
  },
  title: {
    en: 'Letter & Repeating Block Series (Continuous Pattern)',
    hi: 'अक्षर श्रृंखला एवं सतत पैटर्न (Letter & Block Series)',
  },
  subtitle: {
    en: '4 Smart Board Modules • 7 Pattern Archetypes • Factor Grouping Engine • 9 Curated Dual-Method Questions',
    hi: '4 स्मार्ट बोर्ड मॉड्यूल • 7 पैटर्न प्रकार • गुणनखंड समूह ट्रिक • 9 चयनित प्रश्न (बेसिक + शॉर्टकट ट्रिक)',
  },
  weightageBars: [
    {
      label: { en: 'Direct Repeating Equal Groups (12, 16, 20 chars: 3×4, 4×4, 5×4)', hi: 'समान आवर्ती समूह (12, 16, 20 पद: 3×4, 4×4, 5×4)' },
      pct: 40,
      targetSectionId: 'mod-2-direct-groups',
      targetPyqTypeId: 'type-1-direct-repeating',
    },
    {
      label: { en: 'Alternating, Cyclic Rotation & Factor-Swap Blocks (3×6, 5×4, 4×4)', hi: 'एकांतर, चक्रीय घूर्णन व फैक्टर-स्वैप समूह (3×6, 5×4, 4×4)' },
      pct: 35,
      targetSectionId: 'mod-3-cyclic-alternating',
      targetPyqTypeId: 'type-2-alternating-cyclic',
    },
    {
      label: { en: 'Prime / Irregular Length (14, 17) & Progressive Growing Series', hi: 'अभाज्य/असमान लंबाई (14, 17) और बढ़ती श्रृंखला (विकल्प विधि)' },
      pct: 25,
      targetSectionId: 'mod-4-progressive-irregular',
      targetPyqTypeId: 'type-3-progressive-irregular',
    },
  ],
  quickRevision60Sec: [
    {
      title: { en: 'Step 1: Total Count (N) & Factor Table', hi: 'चरण 1: कुल स्थान N व गुणनखंड तालिका' },
      targetSectionId: 'mod-1-grouping-archetypes',
      points: {
        en: '• **Count EVERYTHING (`letters + blanks = N`)** — never guess option-by-option first!\n• **Composite `N` Splits**: `12 → 3×4 / 4×3` | `15 → 3×5 / 5×3` | `16 → 4×4` | `18 → 3×6 / 6×3` | `20 → 4×5 / 5×4`.\n• Check **first & last letters** across sliced blocks to spot repetition or shift immediately.',
        hi: '• **सभी अक्षर + खाली स्थान गिनें (`कुल = N`)** — कभी सीधे अंधाधुंध विकल्प न भरें!\n• **मानक विभाजन**: `12 → 3×4 / 4×3` | `15 → 3×5 / 5×3` | `16 → 4×4` | `18 → 3×6 / 6×3` | `20 → 4×5 / 5×4`।\n• प्रत्येक समूह के **पहले व अंतिम अक्षर** की तुलना से पैटर्न तुरंत दिख जाता है।',
      },
    },
    {
      title: { en: '7 Core Pattern Archetypes', hi: 'नोट्स के 7 मुख्य पैटर्न प्रकार' },
      targetSectionId: 'mod-1-grouping-archetypes',
      points: {
        en: '• **Direct Repeat**: `ab|ab|ab`, `abc|abc|abc`, `abcd|abcd|abcd`.\n• **Alternating Blocks**: `abc | zyz | abc | zyz | abc` (or `lub | tub`).\n• **Cyclic Rotation**: `abc | bca | cab` or `abcd | dabc | cdab | bcda`.\n• **Progressive Growth**: `ab | abc | abcd | abcde` or `ab | abb | abbb | abbbb`.',
        hi: '• **सीधा दोहराव**: `ab|ab`, `abc|abc`, `abcd|abcd`।\n• **एकांतर ब्लॉक**: `abc | zyz | abc | zyz` (या `lub | tub`)।\n• **चक्रीय घूर्णन**: `abc | bca | cab` या `abcd | dabc | cdab`।\n• **बढ़ती श्रृंखला**: `ab | abc | abcd` या `ab | abb | abbb | abbbb`।',
      },
    },
    {
      title: { en: 'Factor-Swap & Prime/Irregular Rules', hi: 'फैक्टर-स्वैप व अभाज्य संख्या नियम' },
      targetSectionId: 'mod-3-cyclic-alternating',
      points: {
        en: '• **Factor-Swap Trap**: If `4 × 5` (`N=20`) or `3 × 5` (`N=15`) gives no clear pattern, immediately re-slice into **`5 × 4`** or **`5 × 3`**!\n• **Prime / Irregular `N` (`14, 17, 19`)**: Expect cyclic blocks with incomplete tail (`5+5+5+2 = 17`) or growing runs (`2,3,4,5 = 14`).\n• **Solve-by-Option Rule**: Plug options into blanks when `N` resists equal factoring.',
        hi: '• **फैक्टर-स्वैप नियम**: यदि `4 × 5` (`N=20`) या `3 × 5` (`N=15`) से पैटर्न न मिले, तो तुरंत **`5 × 4`** या **`5 × 3`** में बाँटें!\n• **अभाज्य/असमान `N` (`14, 17`)**: अपूर्ण अंतिम ब्लॉक (`5+5+5+2 = 17`) या बढ़ते ब्लॉक (`2,3,4,5 = 14`) जाँचें।\n• **विकल्प विधि**: जब समान समूह न बने, तो विकल्प भरकर पैटर्न पढ़ें।',
      },
    },
  ],
  flowchart: {
    title: {
      en: 'Continuous Letter Series Grouping Flowchart',
      hi: 'अक्षर श्रृंखला समूह-विभाजन फ़्लोचार्ट',
    },
    subtitle: {
      en: 'Count total N → slice by factor → verify block symmetry or swap factors → tap any branch',
      hi: 'कुल पद N गिनें → गुणनखंड में काटें → समूह की समानता या घूर्णन जाँचें → मॉड्यूल खोलें',
    },
    rootLabel: {
      en: 'STEP 1: Count Total Characters (Letters + Blanks = N)',
      hi: 'चरण 1: कुल स्थान गिनें (अक्षर + रिक्त स्थान = N)',
    },
    nodes: [
      {
        id: 'f1',
        step: 'TYPE 1 (6A)',
        trigger: { en: 'Composite `N` (`12, 16, 20`) with identical blocks', hi: 'भाज्य `N` (`12, 16, 20`) जिसमें समान समूह दोहराएँ' },
        action: { en: 'Slice equally (`3×4`, `4×4`, `5×4`) and copy missing letters from complete blocks.', hi: 'समान भागों (`3×4`, `4×4`, `5×4`) में बाँटकर पूर्ण ब्लॉक से खाली स्थान भरें।' },
        formulaChip: { en: 'baab | baab  or  tst | tst', hi: 'baab | baab  या  tst | tst' },
        targetSectionId: 'mod-2-direct-groups',
        targetPyqTypeId: 'type-1-direct-repeating',
        tone: 'saffron',
      },
      {
        id: 'f2',
        step: 'TYPE 2 (6B)',
        trigger: { en: 'Blocks alternate (`A | B | A | B`) or rotate cyclically', hi: 'समूह एकांतर (`A|B|A|B`) हों या चक्रीय घूमते हों' },
        action: { en: 'Compare odd vs even groups, check cyclic shift, and swap `4×5 ↔ 5×4` if first split fails!', hi: 'विषम/सम समूह मिलाएँ, चक्रीय घूर्णन देखें, और जरूरत पड़ने पर `4×5 ↔ 5×4` बदलें!' },
        formulaChip: { en: 'abcd → dabc  |  4×5 failed → 5×4', hi: 'abcd → dabc  |  4×5 असफल → 5×4' },
        targetSectionId: 'mod-3-cyclic-alternating',
        targetPyqTypeId: 'type-2-alternating-cyclic',
        tone: 'emerald',
      },
      {
        id: 'f3',
        step: 'TYPE 3 (6C)',
        trigger: { en: 'Prime / Irregular `N` (`14, 17, 18`) or growing runs', hi: 'अभाज्य/असमान `N` (`14, 17`) या बढ़ती हुई श्रृंखला' },
        action: { en: 'Test growing widths (`2,3,4,5` or `3,4,5,6`), truncated cyclic tail (`5+5+5+2`), or **Solve by Options**.', hi: 'बढ़ते आकार (`2,3,4,5` / `3,4,5,6`), अधूरा अंतिम ब्लॉक (`5+5+5+2`) या **विकल्प विधि** लगाएँ।' },
        formulaChip: { en: 'ab|abb|abbb  or  mno|nopq|opqrs', hi: 'ab|abb|abbb  या  mno|nopq|opqrs' },
        targetSectionId: 'mod-4-progressive-irregular',
        targetPyqTypeId: 'type-3-progressive-irregular',
        tone: 'sky',
      },
    ],
  },
  decisionMatrix: {
    title: {
      en: 'Exam-Hall Grouping & Elimination Matrix',
      hi: 'परीक्षा-हॉल त्वरित समूह-विभाजन तालिका',
    },
    rows: [
      {
        trigger: { en: '`N = 12, 16, 18, 20` (Clean Composite Length)', hi: '`N = 12, 16, 18, 20` (मानक भाज्य लंबाई)' },
        firstCheck: { en: 'Slice by standard group size (`12→3×4`, `16→4×4`, `18→3×6`, `20→4×5` or `5×4`).', hi: 'समान स्लाइस (`12→3×4`, `16→4×4`, `18→3×6`, `20→4×5` / `5×4`) में काटें।' },
        avoid: { en: 'Don’t test options one by one before slicing — slicing solves in half the time!', hi: 'बिना स्लाइस किए चारों विकल्प रखकर समय बर्बाद न करें!' },
      },
      {
        trigger: { en: 'First Factor Grouping Gives Random/Broken Letters', hi: 'पहले गुणनखंड (जैसे `4×5` या `3×5`) से कोई लॉजिक न बने' },
        firstCheck: { en: 'Immediately **swap factors** (`4×5 → 5×4` or `3×5 → 5×3`) and re-check group boundaries!', hi: 'तुरंत **बड़ा गुणनखंड** (`4×5 → 5×4` या `3×5 → 5×3`) चुनकर दोबारा काटें!' },
        avoid: { en: 'Never assume the series is irregular until you have tested both factor orders!', hi: 'दोनों गुणनखंड जाँचे बिना श्रृंखला को असमान न मानें!' },
      },
      {
        trigger: { en: '`N = 13, 14, 17, 19` OR Alphabetical Run (`m n o | n o p q ...`)', hi: '`N = 13, 14, 17, 19` या बढ़ती अक्षर श्रृंखला (`m n o | n o p q ...`)' },
        firstCheck: { en: 'Check progressive length (`2,3,4,5` or `3,4,5,6`), incomplete final cycle (`5+5+5+2`), or plug options.', hi: 'बढ़ते हुए ब्लॉक (`2,3,4,5`), अपूर्ण अंतिम चक्र (`5+5+5+2`) या विकल्प जाँचें।' },
        avoid: { en: 'Don’t force `7×2` equal blocks on `N=14` if `ab | abb | abbb | abbbb` is growing!', hi: '`N=14` में बढ़ती श्रृंखला दिखे तो जबरदस्ती `7×2` समान ब्लॉक न खोजें!' },
      },
    ],
  },
  trapAlerts: [
    {
      title: { en: 'Factor-Swap Trap (4 × 5 vs 5 × 4 and 3 × 5 vs 5 × 3)', hi: 'फैक्टर-स्वैप जाल (4 × 5 बनाम 5 × 4 और 3 × 5 बनाम 5 × 3)' },
      detail: { en: 'For `N = 20` or `N = 15`, grouping by `4` or `3` often yields no visible logic. Always switch to **`5`** (`5 × 4` or `5 × 3`) immediately when the smaller factor fails!', hi: '`N = 20` या `N = 15` में छोटे समूह (`4` या `3`) से पैटर्न न मिले तो तुरंत **`5`** के समूह (`5×4` या `5×3`) बनाकर देखें!' },
    },
    {
      title: { en: 'Miscounting Blanks Inside Total N', hi: 'कुल संख्या N गिनने में रिक्त स्थान की गिनती की चूक' },
      detail: { en: 'Consecutive blanks (e.g., `_ _`) count as **separate individual positions**, NOT one blank! Always count `letters + every single underscore = N` before factoring.', hi: 'लगातार दो खाली स्थान (`_ _`) **दो अलग स्थान** गिने जाते हैं! हमेशा प्रत्येक अक्षर व प्रत्येक `_` को गिनकर सटीक `N` निकालें।' },
    },
    {
      title: { en: 'Incomplete Tail & Progressive Growth Trap (N = 14, 17)', hi: 'अपूर्ण अंतिम समूह व बढ़ती लंबाई वाला जाल (N = 14, 17)' },
      detail: { en: 'A 17-character series can be three 5-letter cyclic blocks plus 2 leftover letters (`5 + 5 + 5 + 2`), and a 14-character series can grow `2 + 3 + 4 + 5`! Use **Solve-by-Option** when equal slicing fails.', hi: '17 स्थानों में `5+5+5+2` का अपूर्ण अंतिम चक्र और 14 स्थानों में `2+3+4+5` का बढ़ता पैटर्न हो सकता है — समान विभाजन असफल होने पर सीधे **विकल्प विधि** अपनाएँ!' },
    },
  ],
  sections: [
    {
      id: 'mod-1-grouping-archetypes',
      number: '2.1',
      shortLabel: '2.1 Grouping & 7 Types',
      title: {
        en: 'Module 1: Grouping Method & All 7 Core Pattern Archetypes',
        hi: 'मॉड्यूल 1: समूह-विभाजन विधि और सभी 7 मुख्य पैटर्न प्रकार',
      },
      summaryTag: {
        en: 'Standard N-factorization blueprint and every repeating, alternating, cyclic & progressive archetype',
        hi: 'कुल लंबाई N के मानक गुणनखंड तथा सभी 7 समरूप, एकांतर, चक्रीय व बढ़ते पैटर्न की रूपरेखा',
      },
      boardCards: [
        {
          id: 'c1-1',
          title: { en: 'The 5-Step Grouping Method (`कुल स्थान → गुणनखंड`)', hi: '5-चरणीय समूह-विभाजन विधि (Total-Count Factoring)' },
          formula: '12 -> 3x4 / 4x3 | 15 -> 3x5 / 5x3 | 16 -> 4x4 | 18 -> 3x6 / 6x3 | 20 -> 4x5 / 5x4',
          points: [
            { en: '**Step 1**: Count total positions **`N` = Given Letters + All Underscores (`_`)**.', hi: '**चरण 1**: कुल स्थान **`N` = दिए गए अक्षर + सभी खाली स्थान (`_`)** गिनें।' },
            { en: '**Step 2**: Slice `N` with vertical bars `|` into equal factor groups (`2, 3, 4, 5, 6`).', hi: '**चरण 2**: `N` को समान गुणनखंड समूहों (`3, 4, 5, 6`) में `|` से विभाजित करें।' },
            { en: '**Step 3**: Compare the **start, middle, and end** characters across groups to spot repetition or shift.', hi: '**चरण 3**: समूहों के **पहले, मध्य व अंतिम** अक्षरों की तुलना कर नियम पहचानें।' },
          ],
        },
        {
          id: 'c1-2',
          title: { en: 'All 7 Core Pattern Archetypes Taught in Notes', hi: 'नोट्स के सभी 7 मूलभूत पैटर्न प्रकार' },
          formula: 'ab|ab  |  abc|abc  |  abcd|abcd  |  abc|zyz|abc  |  abc|bca|cab  |  ab|abc|abcd',
          points: [
            { en: '**1–3. Direct Repeating**: 2-letter (`ab | ab | ab`), 3-letter (`abc | abc | abc`), or 4-letter (`abcd | abcd | abcd`) identical blocks.', hi: '**1–3. समान दोहराव**: 2-अक्षर (`ab|ab`), 3-अक्षर (`abc|abc`), या 4-अक्षर (`abcd|abcd`) के एक जैसे ब्लॉक।' },
            { en: '**4. Alternating Blocks**: Two distinct blocks alternate (`abc | zyz | abc | zyz | abc`).', hi: '**4. एकांतर ब्लॉक**: दो अलग ब्लॉक बारी-बारी से आते हैं (`abc | zyz | abc | zyz`)।' },
            { en: '**5. Cyclic Rotation**: Same letters shift order inside each block (`abc | bca | cab` or end-to-front `abcd → dabc`).', hi: '**5. चक्रीय घूर्णन**: समान अक्षर क्रम बदलकर घूमते हैं (`abc | bca | cab` या अंतिम अक्षर आगे आना)।' },
            { en: '**6–7. Progressive & Irregular**: Blocks grow in length (`ab | abc | abcd | abcde`) or follow option-driven irregular growth.', hi: '**6–7. बढ़ती व असमान श्रृंखला**: ब्लॉक की लंबाई बढ़ती जाती है (`ab | abc | abcd`) या विकल्प से जाँची जाती है।' },
          ],
        },
      ],
    },
    {
      id: 'mod-2-direct-groups',
      number: '2.2',
      shortLabel: '2.2 Direct Repeat',
      pyqTypeId: 'type-1-direct-repeating',
      title: {
        en: 'Module 2: Direct Repeating Equal Groups (`3×4`, `4×4`, `5×4`)',
        hi: 'मॉड्यूल 2: समान आवर्ती समूह (`3×4`, `4×4`, `5×4` — Type 1)',
      },
      summaryTag: {
        en: 'Align partial groups against complete anchor blocks to lock blanks in seconds',
        hi: 'अधूरे समूहों को पूर्ण समूह से मिलाकर कुछ ही सेकंड में सभी रिक्त स्थान भरना',
      },
      boardCards: [
        {
          id: 'c2-1',
          title: { en: 'Template-Matching Across Equal Slices', hi: 'समान स्लाइस में पूर्ण ब्लॉक से मिलान विधि' },
          formula: 'Find the most-filled group -> Lock template -> Copy missing positions',
          points: [
            { en: 'After slicing (`3×4`, `4×4`, `5×4`), locate the group with the **most given letters** (e.g., `b _ a b` & `b a _ _`).', hi: 'स्लाइस (`3×4`, `4×4`, `5×4`) बनाने के बाद वह समूह चुनें जिसमें **सबसे ज्यादा अक्षर** दिए हों।' },
            { en: 'Overlap the remaining letters from neighboring groups to discover the exact repeating word (`baab`, `tst`, `gfeii`).', hi: 'अन्य समूहों के अक्षर मिलाकर मूल ब्लॉक (जैसे `baab`, `tst`, `gfeii`) तय करें।' },
            { en: 'Match the **1st and last blanks** directly against MCQ options for instant elimination!', hi: 'केवल **पहले और अंतिम** रिक्त स्थान का अक्षर देखकर ही 2–3 विकल्प तुरंत काट दें!' },
          ],
        },
      ],
    },
    {
      id: 'mod-3-cyclic-alternating',
      number: '2.3',
      shortLabel: '2.3 Cyclic & Swap',
      pyqTypeId: 'type-2-alternating-cyclic',
      title: {
        en: 'Module 3: Alternating, Cyclic Rotation & Factor-Swap Trap',
        hi: 'मॉड्यूल 3: एकांतर, चक्रीय घूर्णन एवं फैक्टर-स्वैप नियम (Type 2)',
      },
      summaryTag: {
        en: 'Handle alternating pairs, end-to-front cyclic shifts, and switching 4×5 to 5×4 when smaller grouping fails',
        hi: 'एकांतर समूह, अंतिम-से-प्रथम चक्रीय घूर्णन और 4×5 असफल होने पर 5×4 में बदलने की ट्रिक',
      },
      boardCards: [
        {
          id: 'c3-1',
          title: { en: 'Alternating Blocks & End-to-Front Cyclic Shift', hi: 'एकांतर ब्लॉक और अंतिम-से-प्रारंभ चक्रीय घूर्णन' },
          formula: 'Odd Groups = Block A, Even Groups = Block B  |  abcd -> dabc -> cdab -> bcda',
          points: [
            { en: '**Alternating Pattern**: In `18 = 3 × 6`, check Groups `1, 3, 5` together (`lub`) and Groups `2, 4, 6` together (`tub`).', hi: '**एकांतर पैटर्न**: जैसे `18 = 3×6` में समूह `1, 3, 5` (`lub`) और समूह `2, 4, 6` (`tub`) बारी-बारी आते हैं।' },
            { en: '**Cyclic Shift**: Notice if the **last letter** of one group jumps to the **front** of the next (`a b c d` → `d a b c` → `c d a b` → `b c d a`).', hi: '**चक्रीय घूर्णन**: देखें कि क्या एक समूह का **अंतिम अक्षर** अगले समूह के **शुरू** में आ रहा है (`abcd → dabc → cdab`)।' },
          ],
          trap: { en: '**Factor-Swap Trap (`N = 20`)**: If `4 × 5` produces no matching structure (`b _ c c | a c c a...`), immediately switch to **`5 × 4`**: `bbcca | ccaab | aabbc | bbcca`!', hi: '**फैक्टर-स्वैप जाल (`N = 20`)**: यदि `4 × 5` से कोई लॉजिक न मिले, तो तुरंत **`5 × 4`** करें (`bbcca | ccaab | aabbc | bbcca`)!' },
        },
      ],
    },
    {
      id: 'mod-4-progressive-irregular',
      number: '2.4',
      shortLabel: '2.4 Irregular & Grow',
      pyqTypeId: 'type-3-progressive-irregular',
      title: {
        en: 'Module 4: Prime/Irregular Lengths, Growing Runs & Option Method',
        hi: 'मॉड्यूल 4: अभाज्य/असमान लंबाई, बढ़ती श्रृंखला व विकल्प विधि (Type 3)',
      },
      summaryTag: {
        en: 'Solve N = 14, 17, truncated cyclic tails, and progressive growing series (ab, abb, abbb / mno, nopq)',
        hi: 'N = 14, 17, अपूर्ण अंतिम चक्र व बढ़ती अक्षर श्रृंखला (ab, abb, abbb / mno, nopq) को हल करने के नियम',
      },
      boardCards: [
        {
          id: 'c4-1',
          title: { en: 'Truncated Cycles, Progressive Runs & Solve-by-Option', hi: 'अपूर्ण चक्र, बढ़ती श्रृंखला व विकल्प-आधारित विधि' },
          formula: 'N = 17: 5 + 5 + 5 + 2 (Cyclic)  |  N = 14: 2 + 3 + 4 + 5 (Growing)  |  3 -> 4 -> 5 -> 6',
          points: [
            { en: '**Prime `N` (e.g., `17`)**: Cannot divide into equal groups (`> 1`). Look for a 5-letter rotating block truncated after 2 letters (`abcab | bcabc | cabca | ab`).', hi: '**अभाज्य `N` (जैसे `17`)**: बराबर भाग नहीं बनते — 5-अक्षर का चक्रीय पैटर्न 2 अक्षरों पर पूरा रुकता है (`5+5+5+2`)।' },
            { en: '**Progressive Growth**: Either one letter repeats more (`ab | abb | abbb | abbbb`) or consecutive alphabet runs lengthen (`mno | nopq | opqrs | pqrstu`).', hi: '**बढ़ती श्रृंखला**: अक्षर की आवृत्ति बढ़ती है (`ab|abb|abbb`) या क्रमिक अक्षर बढ़ते हैं (`mno|nopq|opqrs`)।' },
            { en: '**Solve-by-Option Rule**: When `N` gives no clean equal grouping (like `14`), substitute each option and read chunks aloud to verify rhythm.', hi: '**विकल्प द्वारा हल**: जब `N` (जैसे `14`) में समान समूह न बने, तो सीधे विकल्प रखकर लयबद्ध पैटर्न जाँचें।' },
          ],
        },
      ],
    },
  ],
  typeWiseGroups: [
    {
      typeId: 'type-1-direct-repeating',
      typeNumber: 1,
      title: { en: 'Direct Repeating Equal Groups (`3×4`, `4×4`, `5×4`)', hi: 'समान आवर्ती समूह (`3×4`, `4×4`, `5×4`)' },
      conceptHint: { en: 'Count `N`, factor into equal groups, and match the template across all blocks.', hi: 'कुल `N` गिनकर समान समूह बनाएँ और पूर्ण समूह से खाली स्थान भरें।' },
      questionIds: ['q1', 'q2', 'q3'],
    },
    {
      typeId: 'type-2-alternating-cyclic',
      typeNumber: 2,
      title: { en: 'Alternating, Cyclic Rotation & Factor-Swap Series', hi: 'एकांतर, चक्रीय घूर्णन एवं फैक्टर-स्वैप श्रृंखला' },
      conceptHint: { en: 'Check `1,3,5` vs `2,4,6` alternation, end-to-front shift, or swap `4×5 → 5×4`.', hi: 'विषम/सम एकांतर समूह, अंतिम-से-प्रथम शिफ्ट या `4×5 → 5×4` बदलाव जाँचें।' },
      questionIds: ['q4', 'q5', 'q6'],
    },
    {
      typeId: 'type-3-progressive-irregular',
      typeNumber: 3,
      title: { en: 'Prime/Irregular Length & Progressive Growing Series', hi: 'अभाज्य/असमान लंबाई और बढ़ती हुई श्रृंखला' },
      conceptHint: { en: 'Test truncated cyclic blocks (`5+5+5+2`), growing runs (`2,3,4,5` / `3,4,5,6`), or plug options.', hi: 'अपूर्ण चक्र (`5+5+5+2`), बढ़ते ब्लॉक (`2,3,4,5` / `3,4,5,6`) या विकल्प विधि लगाएँ।' },
      questionIds: ['q7', 'q8', 'q9'],
    },
  ],
  pyqBank: [
    // Type 1
    {
      id: 'q1',
      examTag: 'Master Concept • Type 6A (16 = 4×4)',
      level: 'level1_basic',
      question: {
        en: 'Find the missing letters to complete the series:\n`_ a a _ b a _ b b _ a b _ a a b`',
        hi: 'दी गई श्रृंखला को पूरा करने वाले अक्षरों का सही क्रम चुनिए:\n`_ a a _ b a _ b b _ a b _ a a b`',
      },
      options: { en: ['babab', 'aaabb', 'bbaab', 'bbbaa'], hi: ['babab', 'aaabb', 'bbaab', 'bbbaa'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Direct Repeating Block (16 = 4 × 4)', hi: 'समान आवर्ती ब्लॉक (16 = 4 × 4)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Total positions = `16` (`4 × 4`).\n2. Slice into 4 groups of 4: `_ a a _ | b a _ b | b _ a b | _ a a b`.\n3. Repeating block = `b a a b`:\n   `[b] a a [b] | b a [a] b | b [a] a b | [b] a a b`.\n4. Blanks = **bbaab**.',
              hi: '1. कुल स्थान = `16` (`4 × 4`)।\n2. 4–4 में बाँटें: `_ a a _ | b a _ b | b _ a b | _ a a b`।\n3. प्रत्येक समूह `b a a b` है:\n   `[b] a a [b] | b a [a] b | b [a] a b | [b] a a b`।\n4. रिक्त स्थान = **bbaab**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Group 3 (`b _ a b`) starts/ends with `b`; Group 2 (`b a _ b`) has `a` at 2nd → `baab`. Blanks start `b, b...` and end `...b` → **bbaab**.',
              hi: '`16 → 4 × 4`: तीसरे समूह `b _ a b` और पहले `_ a a _` से ब्लॉक `baab` तुरंत तय होता है → **bbaab**।',
            },
          },
        ],
      },
    },
    {
      id: 'q2',
      examTag: 'Master Concept • Type 6A (12 = 3×4)',
      level: 'level1_basic',
      question: {
        en: 'Find the missing letters to complete the series:\n`_ s t t _ t t _ t t s _`',
        hi: 'दी गई श्रृंखला को पूरा करने वाले अक्षर चुनिए:\n`_ s t t _ t t _ t t s _`',
      },
      options: { en: ['tsst', 'sstt', 'ttst', 'tsts'], hi: ['tsst', 'sstt', 'ttst', 'tsts'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Direct Repeating Block (12 = 3 × 4)', hi: 'समान आवर्ती ब्लॉक (12 = 3 × 4)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Total positions = `12` (`3 × 4`).\n2. Slice into 4 groups of 3: `_ s t | t _ t | t _ t | t s _`.\n3. Every triplet = `t s t`: `[t] s t | t [s] t | t [s] t | t s [t]`.\n4. Blanks = **tsst**.',
              hi: '1. कुल स्थान = `12` (`3 × 4`)।\n2. 3–3 के 4 समूह बनाएँ: `_ s t | t _ t | t _ t | t s _`।\n3. प्रत्येक समूह `t s t` बनता है: `[t] s t | t [s] t | t [s] t | t s [t]` → **tsst**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Group 1 starts with blank (`t`) and Group 4 ends with blank (`t`) → `t _ _ t`, leaving `tsst` and `ttst`. Middle blanks fill `s` → **tsst**.',
              hi: 'पहला व अंतिम रिक्त स्थान `t` है (`t _ _ t`) और बीच के दोनों स्थान `s` हैं → **tsst**।',
            },
          },
        ],
      },
    },
    {
      id: 'q3',
      examTag: 'Master Concept • Type 6A (20 = 5×4)',
      level: 'level2_mod',
      question: {
        en: 'Find the missing letters to complete the series:\n`g f e _ i g _ e i i _ f e _ i g f _ i i`',
        hi: 'दी गई श्रृंखला को पूरा करने वाले अक्षर चुनिए:\n`g f e _ i g _ e i i _ f e _ i g f _ i i`',
      },
      options: { en: ['ifgie', 'igife', 'fgiie', 'egfie'], hi: ['ifgie', 'igife', 'fgiie', 'egfie'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Direct Repeating Block (20 = 5 × 4)', hi: 'समान आवर्ती ब्लॉक (20 = 5 × 4)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Total positions = `20` (`5 × 4`).\n2. Slice into 4 groups of 5: `g f e _ i | g _ e i i | _ f e _ i | g f _ i i`.\n3. Every 5-letter block = `g f e i i`:\n   `g f e [i] i | g [f] e i i | [g] f e [i] i | g f [e] i i`.\n4. Blanks = **ifgie**.',
              hi: '1. कुल स्थान = `20` (`5 × 4`)।\n2. 5–5 में बाँटें: `g f e _ i | g _ e i i | _ f e _ i | g f _ i i`।\n3. प्रत्येक समूह `g f e i i` है:\n   `g f e [i] i | g [f] e i i | [g] f e [i] i | g f [e] i i` → **ifgie**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Group 1 gives `g f e _ i` and Group 2 ends `_ i i` → block is `gfeii`. 1st blank = `i`, 2nd = `f` → only **ifgie** matches `if...`!',
              hi: 'पहला समूह `gfe_i` व अंतिम `_ii` से ब्लॉक `gfeii` मिला; पहले दो रिक्त स्थान `i, f` केवल **ifgie** में हैं!',
            },
          },
        ],
      },
    },

    // Type 2
    {
      id: 'q4',
      examTag: 'Master Concept • Type 6B (18 = 3×6)',
      level: 'level2_mod',
      question: {
        en: 'Find the missing letters to complete the series:\n`l _ b _ u b _ u b t _ b l u _ t u b`',
        hi: 'दी गई श्रृंखला को पूरा करने वाले अक्षर चुनिए:\n`l _ b _ u b _ u b t _ b l u _ t u b`',
      },
      options: { en: ['ubtlu', 'utlub', 'tulbu', 'butlu'], hi: ['ubtlu', 'utlub', 'tulbu', 'butlu'] },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Alternating Blocks (18 = 3 × 6)', hi: 'एकांतर समूह (18 = 3 × 6)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Total positions = `18` (`3 × 6`).\n2. Slice into 6 triplets: `l _ b | _ u b | _ u b | t _ b | l u _ | t u b`.\n3. Alternating blocks `l u b` and `t u b`:\n   `l [u] b | [t] u b | [l] u b | t [u] b | l u [b] | t u b`.\n4. Blanks = **utlub**.',
              hi: '1. कुल स्थान = `18` (`3 × 6`)।\n2. 3–3 के 6 समूह: `l _ b | _ u b | _ u b | t _ b | l u _ | t u b`।\n3. एकांतर पैटर्न `l u b | t u b` से:\n   `l [u] b | [t] u b | [l] u b | t [u] b | l u [b] | t u b` → **utlub**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Last triplet is complete (`t u b`), preceding triplet starts `l u _` (`l u b`). Alternating `lub | tub` fills `u, t, l, u, b` → **utlub**.',
              hi: 'अंतिम पूर्ण त्रिक `t u b` और 5वाँ `l u _` से एकांतर `lub | tub` पक्का होता है → **utlub**।',
            },
          },
        ],
      },
    },
    {
      id: 'q5',
      examTag: 'Master Concept • Type 6B (Factor-Swap)',
      level: 'level3_hard',
      question: {
        en: 'Find the missing letters to complete the series:\n`b _ c c a c c a _ b a _ b b c _ b c _ a`',
        hi: 'दी गई श्रृंखला को पूरा करने वाले अक्षर चुनिए:\n`b _ c c a c c a _ b a _ b b c _ b c _ a`',
      },
      options: { en: ['baabc', 'abaaa', 'acbca', 'bacab'], hi: ['baabc', 'abaaa', 'acbca', 'bacab'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Factor-Swap Trap (20: 4×5 Fails → 5×4)', hi: 'फैक्टर-स्वैप जाल (20: 4×5 असफल → 5×4)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Total positions = `20`. Slicing `4 × 5` (`b_cc | acca | ...`) fails, so swap to **`5 × 4`**!\n2. Slice into 4 groups of 5:\n   • `b [b] c c a` (2b, 2c, 1a)\n   • `c c a [a] b` (2c, 2a, 1b)\n   • `a [a] b b c` (2a, 2b, 1c)\n   • `[b] b c [c] a` (2b, 2c, 1a)\n3. Blanks = **baabc**.',
              hi: '1. कुल स्थान = `20`। `4×5` से लॉजिक नहीं बना, इसलिए **`5 × 4`** में बाँटें!\n2. 5–5 के 4 समूह:\n   • `b [b] c c a` → `c c a [a] b` → `a [a] b b c` → `[b] b c [c] a`।\n3. रिक्त स्थान = **baabc**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'When `4`-grouping fails on `20`, immediately slice by `5`! Notice `2-2-1` doubled-pair cycle (`bbcca → ccaab → aabbc`) → **baabc**.',
              hi: '20 में 4 की ग्रुपिंग फेल होते ही 5 की ग्रुपिंग लगाएँ: `bbcca → ccaab → aabbc` → **baabc**।',
            },
          },
        ],
        trap: { en: 'Key Factor-Swap Rule: if 4-grouping yields no logic, switch to 5-grouping immediately!', hi: 'मुख्य नियम: 4 की ग्रुपिंग से लॉजिक न मिले तो तुरंत 5 की ग्रुपिंग करें!' },
      },
    },
    {
      id: 'q6',
      examTag: 'Master Concept • Type 6B (Cyclic)',
      level: 'level2_mod',
      question: {
        en: 'Find the missing letters to complete the series:\n`a b _ d d a _ c c d _ b b _ d _`',
        hi: 'दी गई श्रृंखला को पूरा करने वाले अक्षर चुनिए:\n`a b _ d d a _ c c d _ b b _ d _`',
      },
      options: { en: ['cbaca', 'cbbed', 'ebeba', 'eeaae'], hi: ['cbaca', 'cbbed', 'ebeba', 'eeaae'] },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'End-to-Front Cyclic Rotation (16 = 4 × 4)', hi: 'अंतिम-से-प्रारंभ चक्रीय घूर्णन (16 = 4 × 4)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Total positions = `16` (`4 × 4`).\n2. Slice into 4 groups of 4: `a b _ d | d a _ c | c d _ b | b _ d _`.\n3. Last letter of each block moves to the front of the next:\n   `a b [c] d | d a [b] c | c d [a] b | b [c] d [a]`.\n4. Blanks = **cbaca**.',
              hi: '1. कुल स्थान = `16` (`4 × 4`)।\n2. 4–4 में बाँटें: `a b _ d | d a _ c | c d _ b | b _ d _`।\n3. प्रत्येक समूह का अंतिम अक्षर अगले के शुरू में आता है: `abcd → dabc → cdab → bcda`।\n4. रिक्त स्थान = **cbaca**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Group 1 `a b _ d` → `c`; Group 2 `d a _ c` → `b`; Group 3 `c d _ b` → `a` (`cba...`) → only **cbaca** matches!',
              hi: 'पहले 3 समूहों में `c, b, a` भरते ही `cba...` केवल **cbaca** में मिलता है!',
            },
          },
        ],
      },
    },

    // Type 3
    {
      id: 'q7',
      examTag: 'Master Concept • Type 6C (N=17)',
      level: 'level3_hard',
      question: {
        en: 'Find the missing letters to complete the series:\n`_ b c a b _ c a b c _ a b c a _ b`',
        hi: 'दी गई श्रृंखला को पूरा करने वाले अक्षर चुनिए:\n`_ b c a b _ c a b c _ a b c a _ b`',
      },
      options: { en: ['aabc', 'bbca', 'abac', 'abca'], hi: ['aabc', 'bbca', 'abac', 'abca'] },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Prime Length Cyclic Series (N = 17 = 5+5+5+2)', hi: 'अभाज्य लंबाई चक्रीय श्रृंखला (N = 17 = 5+5+5+2)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Total positions = `17` (prime — no equal factors `> 1`).\n2. Spot 5-letter cyclic rotation shifting `a → b → c → a`:\n   `[a] b c a b | [b] c a b c | [c] a b c a | [a] b`.\n3. Blanks = **abca**.',
              hi: '1. कुल स्थान = `17` (अभाज्य संख्या)।\n2. 5–5 के चक्रीय समूह (`5+5+5+2`) बनाएँ जो `a → b → c → a` से शुरू हों:\n   `[a] b c a b | [b] c a b c | [c] a b c a | [a] b` → **abca**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Notice repeating `bcab`, `cabc`, `abca` shifted by 1 letter each 5 steps → starting letters go `a, b, c, a` → **abca**.',
              hi: 'हर 5 कदम पर श्रृंखला एक अक्षर आगे खिसकती है (`a, b, c, a`) → **abca**।',
            },
          },
        ],
      },
    },
    {
      id: 'q8',
      examTag: 'Master Concept • Type 6C (N=14)',
      level: 'level2_mod',
      question: {
        en: 'Find the missing letters to complete the series:\n`_ b a _ b a b _ b a b b _ b`',
        hi: 'दी गई श्रृंखला को पूरा करने वाले अक्षर चुनिए:\n`_ b a _ b a b _ b a b b _ b`',
      },
      options: { en: ['baaa', 'babb', 'abbb', 'abab'], hi: ['baaa', 'babb', 'abbb', 'abab'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Irregular Length / Solve-by-Option (N = 14)', hi: 'बढ़ती श्रृंखला / विकल्प विधि (N = 14)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1. Total positions = `14` (`7 × 2` yields no equal repeat).\n2. Test option (C) **`abbb`**:\n   `[a] b | a [b] b | a b [b] b | a b b [b] b`.\n3. Clear growing blocks: `ab | abb | abbb | abbbb` (`2, 3, 4, 5` letters)!',
              hi: '1. कुल स्थान = `14` (समान समूह संभव नहीं)।\n2. विकल्प **(C) `abbb`** रखने पर:\n   `[a] b | a [b] b | a b [b] b | a b b [b] b`।\n3. स्पष्ट बढ़ती श्रृंखला `ab | abb | abbb | abbbb` (`2, 3, 4, 5`) बनती है!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`14` positions → **Solve by Option**: notice `a` starts each new chunk while `b` count grows (`1b, 2b, 3b, 4b`) → **abbb**.',
              hi: '`14` स्थान देखते ही **विकल्प विधि** लगाएँ: हर खंड `a` से शुरू होकर `b` की गिनती बढ़ाता है → **abbb**।',
            },
          },
        ],
      },
    },
    {
      id: 'q9',
      examTag: 'Master Concept • Type 6C (Growing Run)',
      level: 'level1_basic',
      question: {
        en: 'Find the missing letters to complete the series:\n`m n o n o p q o p q r s _ _ _ _ _ _`',
        hi: 'दी गई श्रृंखला को पूरा करने वाले अक्षर चुनिए:\n`m n o n o p q o p q r s _ _ _ _ _ _`',
      },
      options: { en: ['mnopqr', 'opqrst', 'pqrstu', 'oqrstu'], hi: ['mnopqr', 'opqrst', 'pqrstu', 'oqrstu'] },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Progressive Alphabetical Runs (3, 4, 5, 6)', hi: 'बढ़ती क्रमिक अक्षर श्रृंखला (3, 4, 5, 6)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Block lengths increase by `+1` starting from consecutive letters:\n• From `m` (len 3): `m n o`\n• From `n` (len 4): `n o p q`\n• From `o` (len 5): `o p q r s`\n• From `p` (len 6): **p q r s t u**.',
              hi: 'समूह की लंबाई `+1` बढ़ती है और शुरुआती अक्षर भी `+1` बढ़ता है:\n`m n o` (3) | `n o p q` (4) | `o p q r s` (5) | **p q r s t u** (6)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Block starts go `m, n, o, p`; only **pqrstu** starts with `p` and runs 6 consecutive letters!',
              hi: 'प्रारंभिक अक्षर `m, n, o, p` जाते हैं — केवल **pqrstu** `p` से शुरू होता है!',
            },
          },
        ],
      },
    },
  ],
  tables: [
    {
      id: 't1',
      title: { en: 'Standard Total-Count (N) Factorization & Pattern Map', hi: 'कुल स्थान (N) के मानक गुणनखंड एवं पैटर्न तालिका' },
      headers: {
        en: ['Total Characters (N)', 'Primary & Swap Splits', 'Expected Pattern / Action'],
        hi: ['कुल स्थान (N)', 'प्राथमिक व वैकल्पिक विभाजन', 'संभावित पैटर्न / रणनीति'],
      },
      rows: [
        [
          { en: '**N = 12**', hi: '**N = 12**' },
          { en: '`3 × 4` or `4 × 3`', hi: '`3 × 4` या `4 × 3`' },
          { en: 'Direct repeating triplet (`tst | tst`) or 4-letter block', hi: '3-अक्षर या 4-अक्षर का समान दोहराव' },
        ],
        [
          { en: '**N = 15**', hi: '**N = 15**' },
          { en: '`3 × 5` ↔ `5 × 3`', hi: '`3 × 5` ↔ `5 × 3`' },
          { en: 'Swap `3 → 5` immediately if 3-letter groups show no rule', hi: '3 के समूह से लॉजिक न मिले तो तुरंत 5 के समूह बनाएँ' },
        ],
        [
          { en: '**N = 16**', hi: '**N = 16**' },
          { en: '`4 × 4`', hi: '`4 × 4`' },
          { en: 'Identical 4-letter (`baab`) or end-to-front cyclic (`abcd → dabc`)', hi: '4-अक्षर समान (`baab`) या चक्रीय (`abcd → dabc`)' },
        ],
        [
          { en: '**N = 18**', hi: '**N = 18**' },
          { en: '`3 × 6` or `6 × 3`', hi: '`3 × 6` या `6 × 3`' },
          { en: 'Alternating pairs (`lub | tub | lub | tub`) or 6-letter repeat', hi: 'एकांतर त्रिक (`lub | tub`) या 6-अक्षर ब्लॉक' },
        ],
        [
          { en: '**N = 20**', hi: '**N = 20**' },
          { en: '`4 × 5` ↔ `5 × 4`', hi: '`4 × 5` ↔ `5 × 4`' },
          { en: 'Test `4×5`; if broken, **swap to `5×4`** (`gfeii`, `bbcca→ccaab`)', hi: '`4×5` असफल हो तो तुरंत **`5×4`** लगाएँ' },
        ],
        [
          { en: '**N = 14, 17, 19** (Prime/Irregular)', hi: '**N = 14, 17, 19** (अभाज्य/असमान)' },
          { en: 'Growing (`2+3+4+5`) or Truncated (`5+5+5+2`)', hi: 'बढ़ता क्रम (`2+3+4+5`) या अधूरा अंत (`5+5+5+2`)' },
          { en: 'Look for `ab|abb|abbb`, rotating cyclic tail, or **Solve by Option**', hi: 'बढ़ती श्रृंखला या सीधे **विकल्प रखकर** जाँचें' },
        ],
      ],
    },
  ],
  flashcards: [
    {
      front: { en: 'What is Step 1 in every Continuous Letter Series question?', hi: 'अक्षर श्रृंखला के प्रत्येक प्रश्न में पहला कदम क्या होता है?' },
      back: { en: 'Count **ALL positions (`Letters + Blanks = N`)**, then factor `N` into equal slices (`12→3×4`, `16→4×4`, `18→3×6`, `20→4×5/5×4`).', hi: 'सभी **अक्षर + रिक्त स्थान (`N`)** गिनें, फिर समान गुणनखंडों में काटें (`12→3×4`, `16→4×4`, `18→3×6`, `20→4×5/5×4`)।' },
    },
    {
      front: { en: 'What is the Factor-Swap Rule for N = 20 or N = 15?', hi: 'N = 20 या N = 15 में फैक्टर-स्वैप नियम क्या है?' },
      back: { en: 'If grouping by the smaller factor (`4` or `3`) gives no consistent pattern, immediately re-slice by **`5`** (`5×4` or `5×3`)!', hi: 'यदि छोटे गुणनखंड (`4` या `3`) से पैटर्न न बने, तो तुरंत बड़े गुणनखंड **`5`** (`5×4` या `5×3`) में बाँटें!' },
    },
    {
      front: { en: 'How do you solve prime or irregular lengths like N = 14 or N = 17?', hi: 'N = 14 या N = 17 जैसी लंबाई वाली श्रृंखला कैसे हल करें?' },
      back: { en: 'Check **truncated cyclic blocks** (`5+5+5+2 = 17`), **progressive growing runs** (`2+3+4+5 = 14`), or **plug options directly**.', hi: 'अपूर्ण चक्रीय ब्लॉक (`5+5+5+2 = 17`), बढ़ती लंबाई (`2+3+4+5 = 14`), या सीधे **विकल्प रखकर** जाँचें।' },
    },
    {
      front: { en: 'What are the 7 core Letter Series pattern archetypes?', hi: 'अक्षर श्रृंखला के 7 मुख्य पैटर्न प्रकार कौन-से हैं?' },
      back: { en: '1) `ab|ab`, 2) `abc|abc`, 3) `abcd|abcd`, 4) Alternating `abc|zyz`, 5) Cyclic `abc|bca|cab`, 6) Growing `ab|abc|abcd`, 7) Irregular option-driven.', hi: '1) `ab|ab`, 2) `abc|abc`, 3) `abcd|abcd`, 4) एकांतर `abc|zyz`, 5) चक्रीय `abc|bca|cab`, 6) बढ़ता `ab|abc|abcd`, 7) असमान विकल्प-आधारित।' },
    },
  ],
};
