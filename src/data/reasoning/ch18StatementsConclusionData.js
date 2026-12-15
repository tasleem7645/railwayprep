/**
 * RailwayPrep PRO — Reasoning Mastery Notes
 * Chapter 18: Statements and Conclusion (कथन और निष्कर्ष)
 * Track: Syllogism, Venn & Critical Reasoning
 */

export const CH18_STATEMENTS_CONCLUSION_DATA = {
  id: 'reasoning-ch18-statements-conclusion',
  chapterNumber: 18,
  trackId: 'track_syllogism_critical',
  labKey: 'syllogism_venn_critical',
  pyqHits: 5,
  hero: {
    imageUrl: '/reasoning-notes/track-syllogism-critical.webp',
    caption: {
      en: 'Ch 18 Master Playbook: 100% Deductive Certainty, Extreme-Keyword Traps, Metric Leaps & Demand-Supply Either-Or.',
      hi: 'अध्याय 18 मास्टर नोट्स: 100% निश्चित निष्कर्ष नियम, अतिवादी शब्द जाल, मापन छलांग व मांग-पूर्ति Either-Or।',
    },
  },
  title: {
    en: 'Ch 18: Statements & Conclusion (100% Certainty vs Extreme Traps)',
    hi: 'अध्याय 18: कथन एवं निष्कर्ष (निश्चित सत्य बनाम अतिशयोक्ति जाल)',
  },
  subtitle: {
    en: 'Accept ONLY what follows with 100% certainty from the statement text. Reject outside GK, psychological guesses & unstated extremes.',
    hi: 'केवल वही निष्कर्ष मानें जो कथन से 100% निश्चित निकले। बाहरी ज्ञान, मनोवैज्ञानिक अटकलें और बिना आधार अतिवादी शब्द अस्वीकार करें।',
  },
  weightageBars: [
    {
      label: { en: '6-Rule Certainty Matrix & Boundary Discipline', hi: '6-नियम निश्चितता मैट्रिक्स व कथन-सीमा अनुशासन' },
      pct: 25,
      targetSectionId: 'mod-1-sc-certainty-matrix',
      targetPyqTypeId: 'all',
    },
    {
      label: { en: 'Type 4A: Direct Deductive, Quantitative & Proverbial', hi: 'टाइप 4A: प्रत्यक्ष तार्किक, आंकड़ा एवं लोकोक्ति निष्कर्ष' },
      pct: 25,
      targetSectionId: 'mod-2-sc-deductive-quant',
      targetPyqTypeId: 'type-1-sc-deductive-quant',
    },
    {
      label: { en: 'Type 4B: Extreme Keyword, Assumption & Metric Traps', hi: 'टाइप 4B: अतिवादी शब्द, भावना व अनपेक्षित तुलना जाल' },
      pct: 25,
      targetSectionId: 'mod-3-sc-extreme-traps',
      targetPyqTypeId: 'type-2-sc-extreme-traps',
    },
    {
      label: { en: 'Type 4C: Complementary Either-Or & Policy Inference', hi: 'टाइप 4C: पूरक "या तो-या" (D↑, S↓) एवं नीतिगत निष्कर्ष' },
      pct: 25,
      targetSectionId: 'mod-4-sc-either-or-policy',
      targetPyqTypeId: 'type-3-sc-either-or-policy',
    },
  ],
  quickRevision60Sec: [
    {
      title: { en: '1. The 100% Certainty Boundary Law', hi: '1. 100% निश्चितता और कथन-सीमा नियम' },
      targetSectionId: 'mod-1-sc-certainty-matrix',
      points: {
        en: '• A valid **Conclusion** must follow **100% strictly** from the given statement alone — ignore outside GK!\n• Stay inside the **exact timeframe, place, and metric**: Book Z *"only book 1950–1980"* tells NOTHING about *before 1950* (`✗`), and *fuel saving* does NOT prove *total transport is cheaper* (`✗`).',
        hi: '• वैध **निष्कर्ष** वह है जो केवल दिए गए कथन से **100% निश्चित** रूप से निकले — बाहरी ज्ञान न जोड़ें!\n• **सटीक समय, स्थान और मापदंड** के भीतर रहें: *1950–1980* की एकमात्र पुस्तक होने से *1950 से पहले* का निष्कर्ष नहीं निकलता (`✗`), और *ईंधन बचत* से *कुल परिवहन सस्ता* सिद्ध नहीं होता (`✗`)।',
      },
    },
    {
      title: { en: '2. Extreme Quantifier Rule (`Only / All / No / Never`)', hi: '2. अतिवादी शब्द नियम (`केवल / सभी / कोई नहीं / कभी नहीं`)' },
      targetSectionId: 'mod-3-sc-extreme-traps',
      points: {
        en: '• **REJECT** `All / Always / Never / Every / No / Any` when added without basis (*"ALL others benefited"` ✗, `"NO efforts for ANY section"` ✗).\n• **ACCEPT** `"no other"` ONLY when the statement itself asserts exclusivity (`"ONLY book 1950–1980"` ⇒ `"No other book 1950–1980"` ✓)!',
        hi: '• कथन के आधार बिना `सभी / हमेशा / कभी नहीं / प्रत्येक / कोई नहीं` जोड़ा जाए तो **गलत (✗)** (*"अन्य सभी को लाभ मिला"` ✗, `"किसी भी वर्ग हेतु कोई प्रयास नहीं"` ✗)।\n• यदि कथन स्वयं `"एकमात्र"` कहे, तभी `"कोई अन्य नहीं"` **सही (✓)** होता है!',
      },
    },
    {
      title: { en: '3. Math Proportions & Synonymous Proverbs', hi: '3. गणितीय अनुपात व समानार्थी लोकोक्तियाँ' },
      targetSectionId: 'mod-2-sc-deductive-quant',
      points: {
        en: '• `Top 10% hold 35% income` (`10% ≠ 35%`) mathematically proves **uneven distribution** (`✓`), NOT *"fast economic growth"* (`✗`).\n• Proverb equivalence: `"Constancy of purpose"` = `"Single-minded devotion"` (`✓`) = `"Constant dripping wears the stone"` (`✓`).',
        hi: '• `शीर्ष 10% के पास 35% आय` (`10% ≠ 35%`) से **असमान वितरण** 100% सिद्ध होता है (`✓`), पर *"तेज़ आर्थिक विकास"* नहीं (`✗`)।\n• समानार्थी कहावत: `"उद्देश्य की निरंतरता"` = `"एकांगी भक्ति"` (`✓`) = `"रोज टपकने से पत्थर घिस जाता है"` (`✓`)।',
      },
    },
    {
      title: { en: '4. Demand-Supply Either-Or (`D↑, S↓`) & Intent', hi: '4. मांग-पूर्ति "या तो-या" (`D↑, S↓`) व नीतिगत संकेत' },
      targetSectionId: 'mod-4-sc-either-or-policy',
      points: {
        en: '• When **Demand > Supply** (`D↑, S↓`), closing the gap allows *either* raising supply (`S↑`: import) *or* cutting demand (`D↓`) ⇒ **Either I or II follows**!\n• Concrete policy action (`several concessions + attractive tours`) validly signals **serious intent** (`✓`) + expected visitor rise (`✓`).',
        hi: '• जब **मांग > उत्पादन** (`D↑, S↓`) हो, तो संतुलन हेतु *या तो* आपूर्ति बढ़ाएं (`आयात`) *या* मांग घटाएं (`कमी`) ⇒ **या तो I या II अनुसरण करता है**!\n• ठोस रियायतें (`कई छूट + आकर्षक टूर`) सरकार की **गंभीरता** (`✓`) व पर्यटक वृद्धि (`✓`) को दर्शाती हैं।',
      },
    },
  ],
  flowchart: {
    title: { en: 'Statements & Conclusion 4-Gate Verification Flowchart', hi: 'कथन एवं निष्कर्ष: 4-द्वार सत्यापन फ़्लोचार्ट' },
    subtitle: { en: 'Test each Conclusion (I & II) strictly against the Statement boundaries', hi: 'निष्कर्ष I और II को कथन की सीमाओं पर रखकर 100% निश्चितता परखें' },
    rootLabel: { en: 'Read Statement as 100% True Fact → Test Conclusion I & Conclusion II Separately', hi: 'कथन को 100% सत्य मानें → निष्कर्ष I और II की अलग-अलग जाँच करें' },
    nodes: [
      {
        id: 'sc-f1',
        step: 'GATE 1 • DIRECT / MATH',
        trigger: { en: 'Exact restatement, proportional inequality (`10%→35%`), or exact proverb', hi: 'सीधा पुनर्लेखन, गणितीय असमानता (`10%→35%`), या समानार्थी लोकोक्ति' },
        action: { en: 'Confirm exact match inside stated boundaries (`1950–1980` ONLY) → VALID (✓)', hi: 'कथन की सीमाओं के भीतर सटीक मिलान जांचें → निश्चित सत्य (✓)' },
        formulaChip: { en: '10% ≠ 35% ⇒ Uneven ✓', hi: '10% ≠ 35% ⇒ असमान ✓' },
        targetSectionId: 'mod-2-sc-deductive-quant',
        targetPyqTypeId: 'type-1-sc-deductive-quant',
        tone: 'saffron',
      },
      {
        id: 'sc-f2',
        step: 'GATE 2 • EXTREME / TIME',
        trigger: { en: 'Uses `All/Always/Never/Any`, jumps outside timeframe, or guesses feelings', hi: '`सभी/कोई नहीं/किसी भी` का उपयोग, समय-सीमा से बाहर जाना, या भावना-अनुमान' },
        action: { en: 'REJECT immediately (`before 1950`, `did not like`, `total cost cheaper`) → INVALID (✗)', hi: 'तुरंत अस्वीकार करें (`1950 से पहले`, `पसंद नहीं था`, `कुल खर्च सस्ता`) → गलत (✗)' },
        formulaChip: { en: 'Added Extreme / Emotion = ✗', hi: 'बिना आधार अतिवाद/भावना = ✗' },
        targetSectionId: 'mod-3-sc-extreme-traps',
        targetPyqTypeId: 'type-2-sc-extreme-traps',
        tone: 'emerald',
      },
      {
        id: 'sc-f3',
        step: 'GATE 3 • EITHER-OR',
        trigger: { en: 'Statement shows deficit (`D↑, S↓`); I says `S↑` & II says `D↓`', hi: 'कथन में मांग > आपूर्ति (`D↑, S↓`); I कहे `आपूर्ति बढ़ाएं` व II कहे `मांग घटाएं`' },
        action: { en: 'Neither alone is mandatory — both bridge the same gap → EITHER I OR II follows!', hi: 'दोनों में से कोई एक भी कमी पूरी कर सकता है → या तो I या II अनुसरण करता है!' },
        formulaChip: { en: 'D↑, S↓ ⇒ S↑ OR D↓', hi: 'D↑, S↓ ⇒ S↑ या D↓' },
        targetSectionId: 'mod-4-sc-either-or-policy',
        targetPyqTypeId: 'type-3-sc-either-or-policy',
        tone: 'sky',
      },
      {
        id: 'sc-f4',
        step: 'GATE 4 • POLICY / GLUT',
        trigger: { en: 'Concrete incentives (`concessions`) or surplus (`milk glut, failed to use`)', hi: 'ठोस प्रोत्साहन (`कई रियायतें`) या अधिशेष स्थिति (`मिल्क ग्लूट, उपयोग में विफल`)' },
        action: { en: 'Extract direct meaning (`S > D` + unequipped dairies; serious intent + more tourists)', hi: 'सीधे निहितार्थ निकालें (`उत्पादन > मांग` + संसाधन कमी; गंभीर प्रयास + वृद्धि)' },
        formulaChip: { en: 'Glut = S > D (✓) + Gap (✓)', hi: 'ग्लूट = अधिशेष (✓) + क्षमता कमी (✓)' },
        targetSectionId: 'mod-1-sc-certainty-matrix',
        targetPyqTypeId: 'all',
        tone: 'violet',
      },
    ],
  },
  decisionMatrix: {
    title: { en: '6-Category Statements & Conclusion Decision Matrix', hi: '6-श्रेणी कथन एवं निष्कर्ष निर्णय मैट्रिक्स' },
    rows: [
      {
        trigger: { en: '1. Extreme Quantifiers (`Only / All / Never / No / Any`)', hi: '1. अतिवादी शब्द (`केवल / सभी / कभी नहीं / कोई नहीं / किसी भी`)' },
        firstCheck: { en: 'Accept `"no other"` ONLY if statement explicitly states `"only"` (e.g. Book Z 1950–1980).', hi: '`"कोई अन्य नहीं"` तभी स्वीकारें जब कथन स्वयं `"एकमात्र"` कहे (पुस्तक Z 1950–1980)।' },
        avoid: { en: 'Accepting unstated `"ALL others benefited"` or `"NO efforts for ANY section"`.', hi: 'कथन से बाहर `"अन्य सभी को लाभ"` या `"किसी भी वर्ग हेतु कोई प्रयास नहीं"` मानना।' },
      },
      {
        trigger: { en: '2. Timeline & Condition Scope (`before 1950`, `if voice not good`, `grows fast`)', hi: '2. समय-सीमा व शर्त (`1950 से पहले`, `यदि आवाज़ अच्छी न हो`, `तेज़ विकास`)' },
        firstCheck: { en: 'Stay strictly inside the stated dates, conditions, and domain of the statement.', hi: 'कथन में वर्णित सटीक समय, स्थिति और विषय के भीतर ही निष्कर्ष रखें।' },
        avoid: { en: 'Extrapolating before/after stated years or inventing opposite conditional outcomes.', hi: 'दी गई अवधि के पहले/बाद का अनुमान लगाना या विपरीत स्थिति की कल्पना करना।' },
      },
      {
        trigger: { en: '3. Quantitative Data & Metric Shifts (`10% → 35%`, `fuel saved`)', hi: '3. संख्यात्मक आंकड़े व मापदंड परिवर्तन (`10% → 35%`, `ईंधन बचत`)' },
        firstCheck: { en: 'Accept direct arithmetic truth (`10% ≠ 35%` ⇒ uneven distribution ✓; fuel saving ⇒ conserve fuel ✓).', hi: 'सीधे गणितीय अनुपात स्वीकारें (`10% ≠ 35%` ⇒ असमान वितरण ✓; ईंधन बचत महत्व ✓)।' },
        avoid: { en: 'Jumping from `fuel cost saved` to `"total sea transport is cheaper than road"`.', hi: '`ईंधन बचत` से यह छलांग लगाना कि `"समुद्री परिवहन कुल मिलाकर सड़क से सस्ता है"`।' },
      },
      {
        trigger: { en: '4. Demand-Supply Imbalance (`D↑, S↓`)', hi: '4. मांग-आपूर्ति असंतुलन (`मांग↑, उत्पादन↓`)' },
        firstCheck: { en: 'Test if Conclusion I raises Supply (`import`) and II lowers Demand (`reduce consumption`).', hi: 'देखें कि क्या I आपूर्ति बढ़ाता है (`आयात`) और II मांग घटाता है (`खपत कम करना`)।' },
        avoid: { en: 'Marking only one mandatory or both mandatory when EITHER closes the gap.', hi: 'एक को या दोनों को अनिवार्य मान लेना जबकि दोनों में से कोई एक पर्याप्त है (`Either-Or`)।' },
      },
      {
        trigger: { en: '5. Assumptions & Personal Emotions (`humiliated Sachin`)', hi: '5. पूर्वधारणा एवं व्यक्तिगत भावना (`सचिन को अपमानित किया`)' },
        firstCheck: { en: 'Accept concrete policy intent (`several concessions` ⇒ serious intent ✓).', hi: 'ठोस नीतिगत कदमों से प्रकट इरादा स्वीकारें (`कई रियायतें` ⇒ सरकार गंभीर ✓)।' },
        avoid: { en: 'Guessing unstated emotions (`manager disliked him` or `not popular with colleagues`).', hi: 'मन के भाव का अनुमान (`प्रबंधक नापसंद करते थे` या `सहयोगियों में अलोकप्रिय`)।' },
      },
      {
        trigger: { en: '6. Conceptual Equivalence & Proverbs (`constancy of purpose`)', hi: '6. वैचारिक समानता व लोकोक्ति (`उद्देश्य की निरंतरता`)' },
        firstCheck: { en: 'Match exact core meaning (`single-minded devotion`, `constant dripping wears the stone`).', hi: 'मूल भाव की सटीक समानता देखें (`एकांगी भक्ति`, `रोज टपकने से पत्थर घिसना`)।' },
        avoid: { en: 'Rejecting a valid synonymous proverb or accepting an exaggerated twist.', hi: 'समानार्थी कहावत को बाहरी समझकर खारिज करना या अतिरंजित रूप मान लेना।' },
      },
    ],
  },
  trapAlerts: [
    {
      title: { en: 'Trap 1: Metric Jump (`Fuel Saved` ≠ `Overall Transport Cheaper`)', hi: 'जाल 1: मापदंड की छलांग (`ईंधन बचत` ≠ `संपूर्ण परिवहन सस्ता`)' },
      detail: {
        en: 'Shorter sea distance saves **Rs. 7.92 crore/yr on fuel**, but ships also carry port charges, docking fees, vessel cost, and maintenance. So *"sea transport is cheaper overall"* NEVER follows!',
        hi: 'समुद्री मार्ग से दूरी घटने पर **ईंधन पर 7.92 करोड़ रु.** बचते हैं, पर जहाज, बंदरगाह शुल्क और रखरखाव का खर्च अज्ञात है — अतः *"समुद्री परिवहन सस्ता है"* नहीं निकलता!',
      },
    },
    {
      title: { en: 'Trap 2: Extreme-Keyword Bomb (`All others` / `No... any section`)', hi: 'जाल 2: अतिवादी शब्द जाल (`अन्य सभी` / `किसी भी वर्ग हेतु कोई नहीं`)' },
      detail: {
        en: 'When a leader pledges to uplift *poor farmers*, concluding `"Except poor farmers, ALL others benefited"` or `"NO serious efforts made for ANY section"` fails immediately on extreme quantifiers (`All / No / Any`).',
        hi: 'गरीब किसानों के उत्थान के वादे से `"गरीब किसानों को छोड़कर अन्य सभी को लाभ मिला"` या `"अतीत में किसी भी वर्ग हेतु कोई प्रयास नहीं हुआ"` — अतिवादी शब्दों के कारण सीधे गलत!',
      },
    },
    {
      title: { en: 'Trap 3: Unverified Emotion & Popularity Guesses', hi: 'जाल 3: अप्रमाणित भावना और लोकप्रियता का अनुमान' },
      detail: {
        en: 'If a manager humiliated Sachin before colleagues, he could be angry over a mistake — NOT necessarily *"disliking Sachin"* (`I` ✗), nor does witnessing it mean Sachin was *"not popular"* (`II` ✗).',
        hi: 'सहयोगियों के सामने अपमानित करने की वजह कार्य-त्रुटि या गुस्सा हो सकता है — इससे यह नहीं निकलता कि *"प्रबंधक सचिन को नापसंद करते थे"* (`I` ✗) या वह *"लोकप्रिय नहीं था"* (`II` ✗)!',
      },
    },
    {
      title: { en: 'Trap 4: Timeframe & Conditional Extrapolation', hi: 'जाल 4: समय-सीमा व अलिखित शर्त से बाहर निकलना' },
      detail: {
        en: 'Saying Book Z is the only book on poverty *between 1950–1980* does NOT mean poverty didn’t exist *before 1950* (`I` ✗). Likewise, never extrapolate `"what if voice is NOT good"` or `"economy grows fast"` if unstated!',
        hi: '*1950–1980* के बीच एकमात्र पुस्तक होने से यह सिद्ध नहीं होता कि *1950 से पहले* गरीबी नहीं थी (`I` ✗)। वैसे ही कथन से बाहर *"आवाज़ अच्छी न हो तो"* या *"तेज़ विकास"* भी अमान्य हैं!',
      },
    },
  ],
  sections: [
    {
      id: 'mod-1-sc-certainty-matrix',
      number: '18.1',
      shortLabel: '18.1 Certainty Law',
      pyqTypeId: 'all',
      title: {
        en: 'Module 1: The 100% Certainty Standard & 6-Category Accept/Reject Filter',
        hi: 'मॉड्यूल 1: 100% निश्चितता सिद्धांत और 6-श्रेणी स्वीकार/अस्वीकार फ़िल्टर',
      },
      summaryTag: {
        en: 'Only Pure Deduction Inside Statement • No Outside GK • No Unstated Extremes or Emotions',
        hi: 'केवल कथन से 100% निश्चित निगमन • बाहरी ज्ञान वर्जित • अनकहे अतिवादी शब्द व भावनाएँ अस्वीकार',
      },
      boardCards: [
        {
          id: 'c18-1-1',
          title: {
            en: '1. What Defines a 100% Valid Conclusion (vs Assumption / Course of Action)',
            hi: '1. 100% मान्य निष्कर्ष की परिभाषा (पूर्वधारणा और कार्यवाही से अंतर)',
          },
          formula: 'Statement (100% True Premise)  ⟹  Conclusion (Must Follow with 100% Logical Certainty)',
          points: [
            {
              en: 'Treat the **Statement** as the complete universe of truth. Never verify it against outside newspapers or general knowledge.',
              hi: 'दिए गए **कथन** को ही पूर्ण सत्य मानें। बाहर के सामान्य ज्ञान या अपनी निजी जानकारी से उसकी जांच न करें।',
            },
            {
              en: 'A **Conclusion** is NOT an opinion (`"sounds good"`) or an unstated prerequisite; it is what MUST be true if the statement is true.',
              hi: '**निष्कर्ष** कोई सुझाव या मन की कल्पना नहीं है — वह कथन के सत्य होने पर अनिवार्यतः सत्य होने वाला परिणाम है।',
            },
            {
              en: 'Standard 5 Options: `(1) Only I follows`, `(2) Only II follows`, `(3) Either I or II follows`, `(4) Neither I nor II / None follows`, `(5) Both I and II follow`.',
              hi: 'मानक 5 विकल्प: `(1) केवल I`, `(2) केवल II`, `(3) या तो I या II`, `(4) कोई भी नहीं`, `(5) दोनों I और II अनुसरण करते हैं`।',
            },
          ],
          trap: {
            en: 'If a conclusion only *might* be true (`possibility`) rather than *must* be true (`100% certainty`), reject it immediately!',
            hi: 'यदि कोई निष्कर्ष केवल *संभावित* हो (100% निश्चित न हो), तो उसे तुरंत गलत (✗) मानें!',
          },
        },
      ],
    },
    {
      id: 'mod-2-sc-deductive-quant',
      number: '18.2',
      shortLabel: '18.2 Direct/Math',
      pyqTypeId: 'type-1-sc-deductive-quant',
      title: {
        en: 'Module 2: Direct Deductive, Quantitative & Proverbial Conclusions',
        hi: 'मॉड्यूल 2: प्रत्यक्ष तार्किक, गणितीय आंकड़ा व लोकोक्ति आधारित निष्कर्ष',
      },
      summaryTag: {
        en: '"Only" → "No Other" Inside Same Dates • 10% ≠ 35% Inequality • Synonymous Proverb Match',
        hi: '"एकमात्र" → समान अवधि में "कोई अन्य नहीं" • 10% ≠ 35% असमानता • समानार्थी लोकोक्ति मिलान',
      },
      boardCards: [
        {
          id: 'c18-2-1',
          title: {
            en: '1. Exact Boundary Exclusivity, Ratio Inequality & Proverb Equivalence',
            hi: '1. सटीक अवधि में अनन्यता, प्रतिशत असमानता व समानार्थी कहावतें',
          },
          formula: '"Only X in [1950–1980]" ⇒ "No other in [1950–1980]" ✓  |  10% share = 35% ⇒ Uneven ✓',
          points: [
            {
              en: '**Legitimate `"No other"`**: `"Only"` is extreme when *invented* in a conclusion, yet **100% valid** when the statement explicitly says `"the ONLY book... between 1950 and 1980"` ⇒ `"No other book... during 1950 to 1980"` (`✓`). Jumping *before 1950* breaks the timeframe (`✗`).',
              hi: '**वैध `"कोई अन्य नहीं"`**: यदि कथन स्वयं कहे कि पुस्तक Z *1950 से 1980 के बीच एकमात्र पुस्तक* है, तो उसी अवधि में *"कोई अन्य पुस्तक नहीं"* **100% सही (`✓`)** है! पर *1950 से पहले* का दावा समय-सीमा से बाहर है (`✗`)।',
            },
            {
              en: '**Proportional Math Inference**: Under equal distribution, `10%` of households would hold `10%` of national income. Since the top `10%` hold `35%`, national income is mathematically **unevenly distributed** (`✓`), even without mentioning *"fast economic growth"* (`✗`).',
              hi: '**प्रतिशत असमानता**: समान वितरण में `10%` परिवारों के पास `10%` आय होती, पर यहाँ `35%` है ⇒ आय **असमान रूप से वितरित** है (`✓`)। *"अर्थव्यवस्था तेज़ी से बढ़ती है"* कथन में नहीं है (`✗`)।',
            },
            {
              en: '**Synonymous Proverb Equivalence**: `"The secret of success is constancy of purpose"` directly translates to both `"Constant dripping wears the stone"` (`रस्सी आवत जात ते सिल पें पड़त निसान`) and `"Single-minded devotion is necessary for achieving success"` (`✓`).',
              hi: '**समानार्थी लोकोक्तियाँ**: `"सफलता का रहस्य उद्देश्य की निरंतरता है"` का ठीक वही अर्थ है जो `"रोज के टपकने से पत्थर घिस जाता है"` (`रस्सी आवत जात ते सिल पें पड़त निसान`) और `"सफलता हेतु एकांगी भक्ति आवश्यक है"` का है (`✓`)।',
            },
          ],
          example: {
            title: { en: 'Mini-Check: Top 10% households share 35% of national income — I: Economy grows fast | II: Unevenly distributed', hi: 'मिनी-उदाहरण: शीर्ष 10% के पास 35% राष्ट्रीय आय — I: तेज़ विकास से धन संचय | II: आय असमान वितरित है' },
            basic: {
              en: 'Static share `10% → 35%` says nothing about *growth speed* (`I` ✗).\nEqual share would be `10%`; `35% > 10%` proves unequal distribution (`II` ✓).',
              hi: '`10% → 35%` केवल वर्तमान हिस्सा बताता है, *तेज़ विकास* का जिक्र नहीं (`I` ✗)।\n`35% ≠ 10%` सीधे असमान वितरण सिद्ध करता है (`II` ✓)।',
            },
            smart: {
              en: '`10% ≠ 35%` = mathematical proof of inequality (`II` ✓); `"grows fast"` = missing keyword (`I` ✗) ⇒ **Only II follows**!',
              hi: '`10% ≠ 35%` असमानता का गणितीय प्रमाण है (`II` ✓); `"तेज़ी से बढ़ना"` अनुपस्थित (`I` ✗) ⇒ **केवल II सही**!',
            },
          },
        },
      ],
    },
    {
      id: 'mod-3-sc-extreme-traps',
      number: '18.3',
      shortLabel: '18.3 Extreme Traps',
      pyqTypeId: 'type-2-sc-extreme-traps',
      title: {
        en: 'Module 3: Extreme Keywords, Psychological Guesses & Metric Leap Traps',
        hi: 'मॉड्यूल 3: अतिवादी शब्द, मनोवैज्ञानिक अटकलें और मापदंड छलांग जाल',
      },
      summaryTag: {
        en: 'Fuel Saving ≠ Total Cost Cheaper • "All Others / No Any" = Trap • Humiliation ≠ Dislike/Unpopular',
        hi: 'ईंधन बचत ≠ कुल खर्च सस्ता • "अन्य सभी / किसी भी नहीं" = जाल • अपमान ≠ नापसंदगी/अलोकप्रियता',
      },
      boardCards: [
        {
          id: 'c18-3-1',
          title: {
            en: '1. Spotting 3 High-Frequency Negative-Marking Traps',
            hi: '1. तीन सर्वाधिक पूछे जाने वाले नेगेटिव-मार्किंग जाल की पहचान',
          },
          formula: 'Reject: Unstated Extremes (All/No/Any)  |  Metric Jumps (Fuel → Total Cost)  |  Mind-Reading (Dislike/Unpopular)',
          points: [
            {
              en: '**Metric Leap Trap**: Reducing road distance `900 km` to sea distance `280 km` saves `Rs. 7.92 crore` *on fuel* — which underscores why fuel must be saved (`✓`), but does **NOT** prove total sea transport cost (port dues, ship upkeep, crew) is cheaper than road (`✗`).',
              hi: '**मापदंड छलांग**: `900 किमी` सड़क की जगह `280 किमी` समुद्री मार्ग से `7.92 करोड़ रु.` का *ईंधन* बचता है (अतः ईंधन बचाना महत्वपूर्ण है `✓`), पर कुल समुद्री किराया/खर्च सड़क से सस्ता है यह नहीं कहा जा सकता (`✗`)।',
            },
            {
              en: '**Extreme Quantifier Trap**: Promising every effort for poor farmers does NOT mean *"Except poor farmers, ALL others got benefits"* (`I` ✗) or *"NO serious efforts made for ANY section in the past"* (`II` ✗).',
              hi: '**अतिवादी शब्द जाल**: गरीब किसानों के उत्थान के संकल्प से न तो *"अन्य सभी को लाभ मिल चुका है"* (`I` ✗) निकलता है, न ही *"किसी भी वर्ग के लिए कोई प्रयास नहीं हुआ"* (`II` ✗)!',
            },
            {
              en: '**Psychological Assumption Trap**: Humiliating Sachin before colleagues could stem from a work lapse or temper — never conclude `"manager did not like Sachin"` (`I` ✗) or `"Sachin was not popular with colleagues"` (`II` ✗).',
              hi: '**भावनात्मक अनुमान जाल**: सहयोगियों के सामने अपमानित करने से यह सिद्ध नहीं होता कि *"प्रबंधक को सचिन पसंद नहीं था"* (`I` ✗) या *"सचिन सहयोगियों में अलोकप्रिय था"* (`II` ✗)!',
            },
          ],
          example: {
            title: { en: 'Mini-Check: 900 km road → 280 km sea saves Rs 7.92 Cr fuel — I: Sea transport cheaper | II: Fuel must be saved', hi: 'मिनी-उदाहरण: समुद्री मार्ग से 7.92 करोड़ का ईंधन बचेगा — I: समुद्री परिवहन सस्ता | II: ईंधन बचाना आवश्यक' },
            basic: {
              en: 'Total sea transport cost involves ships, port fees, maintenance (`I` unstated ✗).\nHighlighting massive Rs 7.92 Cr annual fuel conservation validates `II` (✓).',
              hi: 'कुल परिवहन लागत में जहाज व बंदरगाह शुल्क शामिल नहीं बताए गए (`I` अमान्य ✗)।\nवार्षिक 7.92 करोड़ रु. ईंधन बचत की महत्ता सीधे `II` को पुष्ट करती है (`✓`)।',
            },
            smart: {
              en: '`Fuel saved ≠ Total cost cheaper` (`I` ✗); highlighting Rs 7.92 Cr fuel saving directly backs `II` (✓) ⇒ **Only II follows**!',
              hi: '`ईंधन बचत ≠ कुल परिवहन सस्ता` (`I` ✗); ईंधन संरक्षण पर जोर `II` को सही ठहराता है (`✓`) ⇒ **केवल II सही**!',
            },
          },
        },
      ],
    },
    {
      id: 'mod-4-sc-either-or-policy',
      number: '18.4',
      shortLabel: '18.4 Either-Or',
      pyqTypeId: 'type-3-sc-either-or-policy',
      title: {
        en: 'Module 4: Complementary "Either-Or" (D↑, S↓) & Policy Inference',
        hi: 'मॉड्यूल 4: पूरक "या तो-या" (मांग > पूर्ति) व नीतिगत निष्कर्ष',
      },
      summaryTag: {
        en: 'D↑, S↓ ⇒ Import (S↑) OR Cut Demand (D↓) • Milk Glut = S>D + Gap • Concessions = Intent + Rise',
        hi: 'D↑, S↓ ⇒ आयात (S↑) या मांग कम (D↓) • मिल्क ग्लूट = अधिशेष + कमी • छूट = गंभीरता + वृद्धि',
      },
      boardCards: [
        {
          id: 'c18-4-1',
          title: {
            en: '1. Demand-Supply Complementary Pair & Concrete Policy Intent Rules',
            hi: '1. मांग-आपूर्ति पूरक जोड़ा और ठोस नीतिगत निष्कर्ष नियम',
          },
          formula: 'Demand ↑ > Domestic Supply ↓  ⇒  (1) Increase Supply (Import)  OR  (2) Reduce Demand  ⇒  Either I or II',
          points: [
            {
              en: '**Complementary Either-Or (`D↑, S↓`)**: When domestic demand outgrows indigenous crude production, closing the shortfall requires *either* importing crude oil (`S↑`) *or* cutting domestic demand (`D↓`). Because either action alone fixes the imbalance, neither is singly mandatory ⇒ **Either I or II follows**!',
              hi: '**पूरक "या तो-या" (`D↑, S↓`)**: जब घरेलू मांग स्वदेशी उत्पादन से तेज़ी से बढ़े, तो घाटा पाटने हेतु *या तो* कच्चा तेल आयात करें (`S↑`) *या* घरेलू मांग घटाएं (`D↓`)। दोनों में से कोई एक विकल्प समस्या पूरी कर सकता है ⇒ **या तो I या II सही**!',
            },
            {
              en: '**Surplus / Glut Deductions**: A `"milk glut"` explicitly means production exceeds local need (`S > D` → `I` ✓), and `"cooperatives & govt dairies failed to use available milk"` directly proves they lacked adequate resources/technology (`II` ✓).',
              hi: '**अधिशेष (`मिल्क ग्लूट`) निगमन**: `"मिल्क ग्लूट"` का स्पष्ट अर्थ है उत्पादन आवश्यकता से अधिक है (`I` ✓), और `"डेयरियां उपलब्ध दूध का उपयोग करने में विफल रहीं"` साबित करता है कि उनके पास पर्याप्त संसाधन/तकनीक नहीं थे (`II` ✓)।',
            },
            {
              en: '**Concrete Incentive Signal**: Announcing *several* concessions and attractive tour packages directly proves the government’s serious intent (`II` ✓) and logically projects higher foreign tourist arrivals (`I` ✓).',
              hi: '**ठोस प्रोत्साहन संकेत**: *कई* रियायतों व आकर्षक पैकेज टूर की घोषणा से सरकार की गंभीरता (`II` ✓) और विदेशी पर्यटकों की संख्या बढ़ने की अपेक्षा (`I` ✓) दोनों अनुसरण करते हैं।',
            },
          ],
          example: {
            title: { en: 'Mini-Check: Domestic demand grows faster than indigenous crude output — I: Must import | II: Reduce demand', hi: 'मिनी-उदाहरण: स्वदेशी कच्चे तेल उत्पादन से तेज घरेलू मांग — I: आयात करना चाहिए | II: घरेलू मांग कम करें' },
            basic: {
              en: 'Demand exceeds supply (`D > S`). Importing (`I`) bridges the gap without cutting demand; cutting demand (`II`) bridges the gap without importing.\nNeither is exclusively necessary → **Either I or II follows**.',
              hi: 'मांग > आपूर्ति होने पर आयात (`I`) से पूर्ति बढ़ाई जा सकती है, या मांग घटाने (`II`) से भी संतुलन बन सकता है।\nदोनों में से किसी एक की आवश्यकता होने से → **या तो I या II अनुसरण करता है**।',
            },
            smart: {
              en: '`D ↑, S ↓` ⇒ `✓ 1. S ↑` **OR** `✓ 2. D ↓` ⇒ classic **Either I or II follows**!',
              hi: '`D ↑, S ↓` ⇒ `✓ 1. S ↑` **या** `✓ 2. D ↓` ⇒ सीधा **या तो 1 या 2 अनुसरण करता है**!',
            },
          },
        },
      ],
    },
  ],
  typeWiseGroups: [
    {
      typeId: 'type-1-sc-deductive-quant',
      typeNumber: 1,
      title: { en: 'Type 4A: Direct Deductive, Quantitative & Proverbial Conclusions', hi: 'टाइप 4A: प्रत्यक्ष तार्किक, आंकड़ा एवं लोकोक्ति निष्कर्ष' },
      conceptHint: {
        en: 'Stay inside stated dates (`1950–1980`), verify arithmetic (`10% ≠ 35%`), and recognize synonymous proverbs.',
        hi: 'दी गई अवधि (`1950–1980`) के भीतर रहें, गणितीय असमानता (`10% ≠ 35%`) व समानार्थी कहावत पहचानें।',
      },
      questionIds: ['ch18-q1', 'ch18-q2', 'ch18-q3'],
    },
    {
      typeId: 'type-2-sc-extreme-traps',
      typeNumber: 2,
      title: { en: 'Type 4B: Extreme Keyword, Assumption & Metric Traps', hi: 'टाइप 4B: अतिवादी शब्द, भावना व अनपेक्षित तुलना जाल' },
      conceptHint: {
        en: 'Eliminate metric leaps (`fuel` → `total cost`), `All/No/Any` extremes, and personal-feeling guesses.',
        hi: 'मापदंड छलांग (`ईंधन` → `कुल लागत`), `सभी/कोई नहीं/किसी भी` जैसे अतिवादी शब्द व भावना-अनुमान काटें।',
      },
      questionIds: ['ch18-q4', 'ch18-q5', 'ch18-q6'],
    },
    {
      typeId: 'type-3-sc-either-or-policy',
      typeNumber: 3,
      title: { en: 'Type 4C: Complementary "Either-Or" & Policy Inference', hi: 'टाइप 4C: पूरक "या तो-या" एवं नीतिगत निष्कर्ष' },
      conceptHint: {
        en: 'Spot `D↑, S↓ → S↑ or D↓` Either-Or pairs and decode surplus/concession policy statements cleanly.',
        hi: '`मांग↑, पूर्ति↓` पर `आपूर्ति↑ या मांग↓` वाला Either-Or जोड़ा और अधिशेष/रियायत नीति संकेत पहचानें।',
      },
      questionIds: ['ch18-q7', 'ch18-q8', 'ch18-q9'],
    },
  ],
  pyqBank: [
    {
      id: 'ch18-q1',
      examTag: 'Concept Mastery • Type 4A (Boundary)',
      level: 'level1_basic',
      question: {
        en: "Statement: This book 'Z' is the only book which focuses its attention to the problem of poverty in India between 1950 and 1980.\nConclusions:\nI. There was no question of poverty before 1950.\nII. No other book deals with poverty in India during 1950 to 1980.",
        hi: "कथन: यह पुस्तक 'Z' एकमात्र पुस्तक है जो 1950 और 1980 के बीच भारत में गरीबी की समस्या पर अपना ध्यान केंद्रित करती है।\nनिष्कर्ष:\nI. 1950 से पहले गरीबी का कोई सवाल नहीं था।\nII. 1950 से 1980 के दौरान भारत में गरीबी से संबंधित कोई अन्य पुस्तक नहीं है।",
      },
      options: {
        en: [
          'Only I follows',
          'Only II follows',
          'Either I or II follows',
          'Neither I nor II follows',
          'Both I and II follow',
        ],
        hi: [
          'केवल I निष्कर्ष अनुसरण करता है',
          'केवल II निष्कर्ष अनुसरण करता है',
          'या तो I या II निष्कर्ष अनुसरण करता है',
          'कोई भी निष्कर्ष अनुसरण नहीं करता है',
          'दोनों ही निष्कर्ष अनुसरण करते हैं',
        ],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Deductive Boundary • "Only" Inside Timeframe', hi: 'तार्किक सीमा • अवधि के भीतर अनन्यता' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Conclusion I**: Jumps outside the `1950–1980` boundary — having no book in that window never proves poverty didn’t exist *before 1950* → **Invalid (✗)**.\n• **Conclusion II**: Stays inside `1950–1980` and directly restates `"the only book which focuses... on poverty in India"` ⇒ `"No other book deals with poverty in India during 1950 to 1980"` → **100% Certain (✓)**.',
              hi: '• **निष्कर्ष I**: `1950–1980` की समय-सीमा से बाहर जाता है — इस अवधि की एकमात्र पुस्तक होने से यह सिद्ध नहीं होता कि *1950 से पहले* गरीबी नहीं थी → **गलत (✗)**।\n• **निष्कर्ष II**: सटीक `1950–1980` अवधि में `"एकमात्र पुस्तक"` का 100% निश्चित रूप है कि इस दौरान कोई अन्य पुस्तक इस विषय पर नहीं है → **सही (✓)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Statement states `"ONLY"` for `1950–1980` ⇒ `"No other"` for `1950–1980` (`II`) = **100% ✓**; `before 1950` (`I`) = **Out-of-scope ✗** ⇒ **Only II follows**!',
              hi: 'कथन में `1950–1980` के लिए `"एकमात्र"` ⇒ उसी अवधि हेतु `"कोई अन्य नहीं"` (`II`) = **100% ✓**; `1950 से पहले` (`I`) = **सीमा से बाहर ✗** ⇒ **केवल II सही**!',
            },
          },
        ],
        trap: {
          en: 'Don’t reject `II` reflexively just for containing `"No other"` — `"No/Only"` is valid when the statement itself explicitly declares `"the only"`!',
          hi: '`"कोई अन्य नहीं"` देखकर `II` को आँख बंद करके न काटें — जब कथन खुद `"एकमात्र"` कहे, तब `"कोई अन्य नहीं"` 100% वैध होता है!',
        },
      },
    },
    {
      id: 'ch18-q2',
      examTag: 'Concept Mastery • Type 4A (Quantitative)',
      level: 'level1_basic',
      question: {
        en: 'Statement: The percentage of the national income shared by the top 10 per cent of households in India is 35.\nConclusions:\nI. When an economy grows fast, concentration of wealth in certain pockets of population takes place.\nII. The national income is unevenly distributed in India.',
        hi: 'कथन: भारत में शीर्ष 10 प्रतिशत परिवारों द्वारा साझा राष्ट्रीय आय का प्रतिशत 35 है।\nनिष्कर्ष:\nI. जब कोई अर्थव्यवस्था तेजी से बढ़ती है, तो आबादी के कुछ हिस्सों में धन की एकाग्रता होती है।\nII. भारत में राष्ट्रीय आय असमान रूप से वितरित की जाती है।',
      },
      options: {
        en: [
          'Only I follows',
          'Only II follows',
          'Either I or II follows',
          'Neither I nor II follows',
          'Both I and II follow',
        ],
        hi: [
          'केवल I निष्कर्ष अनुसरण करता है',
          'केवल II निष्कर्ष अनुसरण करता है',
          'या तो I या II निष्कर्ष अनुसरण करता है',
          'कोई भी निष्कर्ष अनुसरण नहीं करता है',
          'दोनों ही निष्कर्ष अनुसरण करते हैं',
        ],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Quantitative Inference • Ratio Inequality', hi: 'आंकड़ा निष्कर्ष • अनुपात असमानता' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Conclusion I**: The statement gives a static snapshot (`10% households → 35% income`) and says nothing about how fast the economy is growing → **Out-of-scope (✗)**.\n• **Conclusion II**: Under even distribution, `10%` of households would receive `10%` of income; receiving `35%` mathematically proves **uneven distribution** → **Valid (✓)**.',
              hi: '• **निष्कर्ष I**: कथन केवल स्थिर आंकड़ा (`10% परिवार → 35% आय`) देता है, अर्थव्यवस्था के *तेज़ विकास* की कोई बात नहीं करता → **गलत (✗)**।\n• **निष्कर्ष II**: समान वितरण में `10%` परिवारों का हिस्सा `10%` होता; `35%` हिस्सा होना राष्ट्रीय आय के **असमान वितरण** को गणितीय रूप से सिद्ध करता है → **सही (✓)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`10% ≠ 35%` mathematically proves unequal distribution (`II` ✓); `"grows fast"` (`I`) is absent from the statement (`✗`) ⇒ **Only II follows**!',
              hi: '`10% ≠ 35%` असमानता का पक्का गणितीय प्रमाण है (`II` ✓); `"तेज़ी से बढ़ना"` (`I`) कथन में अनुपस्थित (`✗`) ⇒ **केवल II सही**!',
            },
          },
        ],
        takeaway: {
          en: 'Any mismatch between population share (`10%`) and income share (`35%`) strictly implies uneven distribution.',
          hi: 'जनसंख्या प्रतिशत (`10%`) और आय प्रतिशत (`35%`) में अंतर सीधे असमान वितरण सिद्ध करता है।',
        },
      },
    },
    {
      id: 'ch18-q3',
      examTag: 'Concept Mastery • Type 4A (Proverb)',
      level: 'level2_mod',
      question: {
        en: 'Statement: The secret of success is constancy of purpose.\nConclusions:\nI. Constant dripping wears the stone.\nII. Single-minded devotion is necessary for achieving success.',
        hi: 'कथन: सफलता का रहस्य उद्देश्य की निरंतरता है।\nनिष्कर्ष:\nI. रोज के टपकने से पत्थर भी घिस जाते हैं। (रस्सी आवत जात ते सिल पें पड़त निसान।)\nII. सफलता पाने के लिए एकांगी भक्ति आवश्यक है।',
      },
      options: {
        en: [
          'Only I follows',
          'Only II follows',
          'Either I or II follows',
          'Neither I nor II follows',
          'Both I and II follow',
        ],
        hi: [
          'केवल I निष्कर्ष अनुसरण करता है',
          'केवल II निष्कर्ष अनुसरण करता है',
          'या तो I या II निष्कर्ष अनुसरण करता है',
          'कोई भी निष्कर्ष अनुसरण नहीं करता है',
          'दोनों ही निष्कर्ष अनुसरण करते हैं',
        ],
      },
      correctIndex: 4,
      solution: {
        pyqType: { en: 'Conceptual Equivalence • Proverb & Paraphrase', hi: 'वैचारिक समानता • लोकोक्ति व भावार्थ' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Conclusion I**: The classic proverb *"Constant dripping wears the stone"* expresses the exact same universal principle as `"constancy of purpose"` — persistent, steady effort achieves tough goals → **Valid (✓)**.\n• **Conclusion II**: Directly paraphrases `"secret of success is constancy of purpose"` as single-minded devotion being necessary for success → **Valid (✓)**.',
              hi: '• **निष्कर्ष I**: *"रोज के टपकने से पत्थर भी घिस जाते हैं"* (`रस्सी आवत जात ते सिल पें पड़त निसान`) ठीक उसी सिद्धांत को दर्शाती है कि निरंतर प्रयास कठिन लक्ष्य भी भेद देता है → **सही (✓)**।\n• **निष्कर्ष II**: `"सफलता का रहस्य उद्देश्य की निरंतरता"` का ही सीधा पुनर्लेखन है कि सफलता हेतु एकांगी निष्ठा आवश्यक है → **सही (✓)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Both `I` (synonymous proverb) and `II` (exact paraphrase) match `"constancy of purpose → success"` 1:1 ⇒ **Both I and II follow**!',
              hi: '`I` (समानार्थी कहावत) और `II` (सटीक भावार्थ) दोनों `"निरंतरता → सफलता"` से शत-प्रतिशत मेल खाते हैं ⇒ **दोनों अनुसरण करते हैं**!',
            },
          },
        ],
        takeaway: {
          en: 'Established proverbs whose core meaning identically mirrors a philosophical statement are accepted as valid conclusions.',
          hi: 'प्रसिद्ध कहावतें जो कथन के मूल दार्शनिक भाव से शत-प्रतिशत मेल खाएँ, वैध निष्कर्ष मानी जाती हैं।',
        },
      },
    },
    {
      id: 'ch18-q4',
      examTag: 'Concept Mastery • Type 4B (Metric Leap)',
      level: 'level2_mod',
      question: {
        en: 'Statement: The distance of 900 km by road between Bombay and Jafra will be reduced to 280 km by sea. This will lead to a saving of Rs. 7.92 crores per annum on fuel.\nConclusions:\nI. Transportation by sea is cheaper than that by road.\nII. Fuel must be saved to the greatest extent.',
        hi: 'कथन: बोम्बे और जाफरा के बीच की दूरी सड़क द्वारा 900 किमी है जो समुद्र द्वारा 280 किमी घट जायेगी। यह साल में 7.92 करोड़ रु. के ईंधन की बचत करने का मार्गदर्शन करेगा।\nनिष्कर्ष:\nI. सड़क की तुलना में समुद्र द्वारा परिवहन सस्ता है।\nII. ईंधन को बहुत बड़ी मात्रा में बचाना आवश्यक है।',
      },
      options: {
        en: [
          'Only I follows',
          'Only II follows',
          'Either I or II follows',
          'Neither I nor II follows',
          'Both I and II follow',
        ],
        hi: [
          'केवल I निष्कर्ष अनुसरण करता है',
          'केवल II निष्कर्ष अनुसरण करता है',
          'या तो I या II निष्कर्ष अनुसरण करता है',
          'कोई भी निष्कर्ष अनुसरण नहीं करता है',
          'दोनों ही निष्कर्ष अनुसरण करते हैं',
        ],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Metric Leap Trap • Fuel vs Total Cost', hi: 'मापदंड छलांग जाल • ईंधन बनाम कुल खर्च' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Conclusion I**: The statement ONLY mentions saving `Rs. 7.92 crores` on **fuel**; total transport cost (port dues, vessel procurement, crew, maintenance) is never compared with road → **Unwarranted Leap (✗)**.\n• **Conclusion II**: Highlighting massive annual fuel savings (`Rs. 7.92 crores/year`) directly underscores the necessity of conserving fuel to the greatest extent → **Valid (✓)**.',
              hi: '• **निष्कर्ष I**: कथन में केवल **ईंधन पर** `7.92 करोड़ रु.` बचने की बात है; जहाज खरीद, बंदरगाह शुल्क व रखरखाव मिलाकर कुल परिवहन सड़क से सस्ता है या नहीं, यह अज्ञात है → **गलत (✗)**।\n• **निष्कर्ष II**: सालाना 7.92 करोड़ रु. ईंधन बचत का उल्लेख सीधे दर्शाता है कि ईंधन को अधिकतम संभव सीमा तक बचाना आवश्यक है → **सही (✓)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`Fuel saving ≠ Total transport cheaper` (`I` ✗); highlighting Rs. 7.92 crore fuel saving supports `II` (✓) ⇒ **Only II follows**!',
              hi: '`ईंधन बचत ≠ कुल परिवहन सस्ता` (`I` ✗); भारी ईंधन बचत का उद्देश्य `II` को सिद्ध करता है (`✓`) ⇒ **केवल II सही**!',
            },
          },
        ],
        trap: {
          en: 'Classic metric jump: never equate savings in **one input (`fuel`)** with cheaper **overall cost (`transportation`)**!',
          hi: 'किसी एक मद (`ईंधन`) की बचत को कभी **संपूर्ण परिवहन लागत** के सस्ता होने का प्रमाण न मानें!',
        },
      },
    },
    {
      id: 'ch18-q5',
      examTag: 'Concept Mastery • Type 4B (Extreme Words)',
      level: 'level1_basic',
      question: {
        en: 'Statement: The Prime Minister emphatically stated that his government will make every possible effort for the upliftment of poor farmers and farmhands.\nConclusions:\nI. Except poor farmers and farmhands, all others have got benefits of fruits of development.\nII. No serious efforts have been made in the past for upliftment of any section of the society.',
        hi: 'कथन: प्रधानमंत्री ने जोर देकर कहा कि उनकी सरकार गरीब किसानों और कृषि श्रमिकों के उत्थान के लिए हर संभव प्रयास करेगी।\nनिष्कर्ष:\nI. गरीब किसानों और कृषि श्रमिकों को छोड़कर अन्य सभी को विकास के फलों का लाभ मिला है।\nII. समाज के किसी भी वर्ग के उत्थान के लिए अतीत में कोई गंभीर प्रयास नहीं किए गए हैं।',
      },
      options: {
        en: [
          'Only I follows',
          'Only II follows',
          'Either I or II follows',
          'Neither I nor II follows',
          'Both I and II follow',
        ],
        hi: [
          'केवल I निष्कर्ष अनुसरण करता है',
          'केवल II निष्कर्ष अनुसरण करता है',
          'या तो I या II निष्कर्ष अनुसरण करता है',
          'कोई भी निष्कर्ष अनुसरण नहीं करता है',
          'दोनों ही निष्कर्ष अनुसरण करते हैं',
        ],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Extreme-Keyword Trap • All / No / Any', hi: 'अतिवादी शब्द जाल • सभी / कोई नहीं' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Conclusion I**: Promising efforts for poor farmers and farmhands does NOT imply that **all others** without exception have already received development benefits → **Invalid (✗)**.\n• **Conclusion II**: Likewise, pledging future efforts for farmers does NOT mean **no** serious efforts were ever made in the past for **any** section of society → **Invalid (✗)**.',
              hi: '• **निष्कर्ष I**: गरीब किसानों के उत्थान के प्रयास की घोषणा से यह बिल्कुल नहीं निकलता कि उनके सिवाय **अन्य सभी** को विकास का लाभ मिल चुका है → **गलत (✗)**।\n• **निष्कर्ष II**: न ही इससे यह सिद्ध होता है कि अतीत में समाज के **किसी भी वर्ग** के लिए **कोई** गंभीर प्रयास नहीं किए गए → **गलत (✗)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '**Extreme-Keyword Alert**: `I` adds `"all others"` (`✗`) and `II` adds `"No... any section"` (`✗`) without basis ⇒ instant **Neither I nor II follows**!',
              hi: '**अतिवादी शब्द अलर्ट**: `I` में `"अन्य सभी"` (`✗`) और `II` में `"किसी भी... कोई नहीं"` (`✗`) कथन से बाहर हैं ⇒ सीधे **कोई भी निष्कर्ष नहीं**!',
            },
          },
        ],
        takeaway: {
          en: 'Unwarranted universal quantifiers (`all`, `every`, `no`, `any`, `always`, `never`) fail almost every time in Critical Reasoning.',
          hi: 'कथन से बाहर जोड़े गए सार्वभौमिक शब्द (`सभी`, `प्रत्येक`, `कोई नहीं`, `हमेशा`) लगभग हमेशा गलत निष्कर्ष बनाते हैं।',
        },
      },
    },
    {
      id: 'ch18-q6',
      examTag: 'Concept Mastery • Type 4B (Assumptions)',
      level: 'level2_mod',
      question: {
        en: 'Statement: The manager humiliated Sachin in the presence of his colleagues.\nConclusions:\nI. The manager did not like Sachin.\nII. Sachin was not popular with his colleagues.',
        hi: 'कथन: प्रबंधक ने अपने सहयोगियों की उपस्थिति में सचिन को अपमानित किया।\nनिष्कर्ष:\nI. प्रबंधक को सचिन पसंद नहीं था।\nII. सचिन अपने सहयोगियों के साथ लोकप्रिय नहीं थे।',
      },
      options: {
        en: [
          'Only I follows',
          'Only II follows',
          'Either I or II follows',
          'Neither I nor II follows',
          'Both I and II follow',
        ],
        hi: [
          'केवल I निष्कर्ष अनुसरण करता है',
          'केवल II निष्कर्ष अनुसरण करता है',
          'या तो I या II निष्कर्ष अनुसरण करता है',
          'कोई भी निष्कर्ष अनुसरण नहीं करता है',
          'दोनों ही निष्कर्ष अनुसरण करते हैं',
        ],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Psychological Guess Trap • Unstated Feelings', hi: 'मनोवैज्ञानिक अनुमान जाल • अनकही भावनाएँ' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Conclusion I**: Scolding or humiliating an employee in public might be triggered by a serious error, missed deadline, or temporary anger — it does NOT prove personal dislike (`did not like`) → **Invalid (✗)**.\n• **Conclusion II**: Colleagues merely being *present* during the incident reveals nothing about whether Sachin was popular or unpopular with them → **Invalid (✗)**.',
              hi: '• **निष्कर्ष I**: किसी कर्मचारी को अपमानित करने का कारण काम की कोई गलती या तात्कालिक क्रोध हो सकता है — इससे यह निश्चित नहीं कि प्रबंधक उसे *नापसंद* करते थे → **गलत (✗)**।\n• **निष्कर्ष II**: सहयोगियों की केवल उपस्थिति से सचिन की लोकप्रियता या अलोकप्रियता के बारे में कुछ भी सिद्ध नहीं होता → **गलत (✗)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Reject **mind-reading / unstated-opinion guesses** (`did not like` ✗, `not popular` ✗) ⇒ **Neither I nor II follows**!',
              hi: '**मन की भावना/पसंद-नापसंद के अनुमान** (`पसंद नहीं था` ✗, `लोकप्रिय नहीं` ✗) सदैव अस्वीकार ⇒ **कोई भी निष्कर्ष नहीं**!',
            },
          },
        ],
        takeaway: {
          en: 'Never infer internal personal feelings (`likes/dislikes`, `popularity`) from a single isolated incident.',
          hi: 'किसी एक घटना से किसी व्यक्ति के मन की भावना (`पसंद/नापसंद`) या सामाजिक लोकप्रियता का निष्कर्ष न निकालें।',
        },
      },
    },
    {
      id: 'ch18-q7',
      examTag: 'Concept Mastery • Type 4C (Either-Or)',
      level: 'level3_hard',
      question: {
        en: 'Statement: Domestic demand has been increasing faster than the production of indigenous crude oil.\nConclusions:\nI. Crude oil must be imported.\nII. Domestic demand should be reduced.',
        hi: 'कथन: स्वदेशी कच्चे तेल के उत्पादन की तुलना में घरेलू मांग तेजी से बढ़ रही है।\nनिष्कर्ष:\nI. कच्चे तेल का आयात करना चाहिए।\nII. घरेलू मांग को कम किया जाना चाहिए।',
      },
      options: {
        en: [
          'Only I follows',
          'Only II follows',
          'Either I or II follows',
          'Neither I nor II follows',
          'Both I and II follow',
        ],
        hi: [
          'केवल I निष्कर्ष अनुसरण करता है',
          'केवल II निष्कर्ष अनुसरण करता है',
          'या तो I या II निष्कर्ष अनुसरण करता है',
          'कोई भी निष्कर्ष अनुसरण नहीं करता है',
          'दोनों ही निष्कर्ष अनुसरण करते हैं',
        ],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Demand-Supply Balance • Complementary Either-Or', hi: 'मांग-आपूर्ति संतुलन • पूरक या तो-या' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• Domestic demand is growing faster than domestic production (`D ↑, S ↓`), creating a deficit.\n• To bridge a `Demand > Supply` deficit, a country can **either** increase supply via imports (**Conclusion I**) **or** curb domestic demand (**Conclusion II**).\n• Since fulfilling one removes the need for the other, neither is strictly necessary alone ⇒ **Either I or II follows**.',
              hi: '• घरेलू मांग स्वदेशी उत्पादन से तेज़ बढ़ रही है (`D ↑, S ↓`), जिससे कमी की स्थिति बनती है।\n• इस अंतर को पाटने के दो पूरक मार्ग हैं: **या तो** कच्चा तेल आयात करके आपूर्ति बढ़ाई जाए (**निष्कर्ष I**), **या** घरेलू मांग कम की जाए (**निष्कर्ष II**)।\n• चूँकि इनमें से कोई एक भी संतुलन बना सकता है, इसलिए **या तो I या II अनुसरण करता है**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`D ↑, S ↓` ⇒ `1. S ↑ (Import)` **OR** `2. D ↓ (Reduce demand)` ⇒ **Either I or II follows** in 2 seconds!',
              hi: '`मांग ↑, आपूर्ति ↓` ⇒ `1. आपूर्ति ↑ (आयात)` **या** `2. मांग ↓ (कमी)` ⇒ सीधे **या तो I या II सही**!',
            },
          },
        ],
        trap: {
          en: 'Avoid picking `"Neither"` here thinking `"import"` and `"reduce"` sound like advice — in Demand-Supply imbalance questions, complementary balancing levers form a classic **Either I or II** pair!',
          hi: '"चाहिए" शब्द देखकर यहाँ "कोई नहीं" न चुनें — मांग-आपूर्ति असंतुलन में `आयात (S↑)` और `खपत कमी (D↓)` मानक **या तो I या II** जोड़ा बनाते हैं!',
        },
      },
    },
    {
      id: 'ch18-q8',
      examTag: 'Concept Mastery • Type 4C (Surplus)',
      level: 'level2_mod',
      question: {
        en: 'Statement: The Cabinet of State X took certain steps to tackle the milk glut in the state as the cooperatives and government dairies failed to use the available milk. — A news report.\nConclusions:\nI. The milk production of State X is more than its need.\nII. The Government and co-operative dairies in State X are not equipped in terms of resources and technology to handle such excess milk.',
        hi: 'कथन: राज्य की कैबिनेट ने राज्य में मिल्क ग्लूट (अत्यधिक दूध अधिशेष) से निपटने के लिए कुछ कदम उठाए, क्योंकि सहकारी समितियां और सरकारी डेयरियां उपलब्ध दूध का उपयोग करने में विफल रहीं — एक समाचार विवरण।\nनिष्कर्ष:\nI. राज्य X का दूध उत्पादन उसकी आवश्यकता से अधिक है।\nII. राज्य X में सरकारी और सहकारी डेयरियां इस तरह के अतिरिक्त दूध को संभालने के लिए संसाधनों और प्रौद्योगिकी के मामले में सुसज्जित नहीं हैं।',
      },
      options: {
        en: [
          'Only I follows',
          'Only II follows',
          'Either I or II follows',
          'Neither I nor II follows',
          'Both I and II follow',
        ],
        hi: [
          'केवल I निष्कर्ष अनुसरण करता है',
          'केवल II निष्कर्ष अनुसरण करता है',
          'या तो I या II निष्कर्ष अनुसरण करता है',
          'कोई भी निष्कर्ष अनुसरण नहीं करता है',
          'दोनों ही निष्कर्ष अनुसरण करते हैं',
        ],
      },
      correctIndex: 4,
      solution: {
        pyqType: { en: 'Economic Surplus • Glut & Capacity Gap', hi: 'आर्थिक अधिशेष • ग्लूट व क्षमता अंतर' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Conclusion I**: The term `"milk glut"` (`अधिशेष`) explicitly means milk supply/production exceeds consumption need → **Valid (✓)**.\n• **Conclusion II**: The statement states cooperatives and government dairies *"failed to use the available milk"*, which directly implies they lacked the resources and processing technology to absorb the excess → **Valid (✓)**.',
              hi: '• **निष्कर्ष I**: `"मिल्क ग्लूट"` (दूध की भरमार/अधिशेष) का सीधा अर्थ है कि दूध उत्पादन राज्य की आवश्यकता से अधिक है → **सही (✓)**।\n• **निष्कर्ष II**: सहकारी व सरकारी डेयरियां उपलब्ध दूध का उपयोग करने में *"विफल रहीं"*, जो स्पष्ट करता है कि वे इतने अतिरिक्त दूध को संभालने हेतु संसाधन और तकनीक से सुसज्जित नहीं हैं → **सही (✓)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`"Milk glut"` = `S > D` (`I` ✓) + `"failed to use available milk"` = unequipped dairies (`II` ✓) ⇒ **Both I and II follow**!',
              hi: '`"मिल्क ग्लूट"` = उत्पादन > जरूरत (`I` ✓) + `"उपयोग करने में विफल"` = संसाधन/तकनीक की कमी (`II` ✓) ⇒ **दोनों अनुसरण करते हैं**!',
            },
          },
        ],
        takeaway: {
          en: 'Decode domain terms precisely (`glut = excess supply > need`; `failed to use = lack of capacity/resources`).',
          hi: 'मुख्य शब्दों का ठीक अर्थ पकड़ें (`ग्लूट = आवश्यकता से अधिक आपूर्ति`; `उपयोग में विफल = संसाधन/तकनीक अभाव`)।',
        },
      },
    },
    {
      id: 'ch18-q9',
      examTag: 'Concept Mastery • Type 4C (Policy Intent)',
      level: 'level1_basic',
      question: {
        en: 'Statement: The Government of country X has recently announced several concessions and offered attractive package tours for foreign visitors.\nConclusions:\nI. Now, more number of foreign tourists will visit the country.\nII. The Government of country X seems to be serious in attracting tourists.',
        hi: 'कथन: X देश की सरकार ने हाल ही में कई रियायतों की घोषणा की है और विदेशी आगंतुकों के लिए आकर्षक पैकेज टूर की पेशकश की है।\nनिष्कर्ष:\nI. अब, अधिक संख्या में विदेशी पर्यटक देश का दौरा करेंगे।\nII. X देश की सरकार पर्यटकों को आकर्षित करने में गंभीर प्रतीत होती है।',
      },
      options: {
        en: [
          'Only I follows',
          'Only II follows',
          'Either I or II follows',
          'Neither I nor II follows',
          'Both I and II follow',
        ],
        hi: [
          'केवल I निष्कर्ष अनुसरण करता है',
          'केवल II निष्कर्ष अनुसरण करता है',
          'या तो I या II निष्कर्ष अनुसरण करता है',
          'कोई भी निष्कर्ष अनुसरण नहीं करता है',
          'दोनों ही निष्कर्ष अनुसरण करते हैं',
        ],
      },
      correctIndex: 4,
      solution: {
        pyqType: { en: 'Policy Inference • Concrete Incentives', hi: 'नीतिगत निष्कर्ष • ठोस प्रोत्साहन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Conclusion I**: Offering *several* concessions and attractive package tours makes visiting cheaper and more appealing, logically leading to increased foreign tourist arrivals → **Valid (✓)**.\n• **Conclusion II**: Taking concrete multi-step incentives (`concessions + package tours`) clearly demonstrates that the government is serious about attracting tourists → **Valid (✓)**.',
              hi: '• **निष्कर्ष I**: कई रियायतें और आकर्षक पैकेज टूर मिलने से देश घूमना सस्ता व आकर्षक होगा, जिससे अधिक विदेशी पर्यटकों का आना स्वाभाविक परिणाम है → **सही (✓)**।\n• **निष्कर्ष II**: एक साथ कई छूट व पैकेज योजनाओं की घोषणा स्पष्ट दिखाती है कि सरकार पर्यटकों को आकर्षित करने के प्रति गंभीर है → **सही (✓)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Concrete policy incentives (`several concessions + attractive tours`) = Serious Intent (`II` ✓) + Expected Rise (`I` ✓) ⇒ **Both I and II follow**!',
              hi: 'ठोस सरकारी प्रोत्साहन (`कई रियायतें + आकर्षक टूर`) = गंभीर प्रयास (`II` ✓) + अपेक्षित पर्यटक वृद्धि (`I` ✓) ⇒ **दोनों अनुसरण करते हैं**!',
            },
          },
        ],
        takeaway: {
          en: 'Notice the moderate phrasing (`seems to be serious`, `more number`) — concrete multi-part government initiatives justify both intent and expected outcome.',
          hi: 'संतुलित भाषा (`प्रतीत होती है`, `अधिक संख्या`) और ठोस सरकारी कदम दोनों निष्कर्षों को वैध बनाते हैं।',
        },
      },
    },
  ],
  tables: [
    {
      id: 't1',
      title: { en: 'Table 18.1: 6-Category Accept vs Reject Conclusion Matrix', hi: 'तालिका 18.1: 6-श्रेणी स्वीकार बनाम अस्वीकार निष्कर्ष मैट्रिक्स' },
      headers: {
        en: ['Rule Category', 'ACCEPT (100% Certainty ✓)', 'REJECT (Trap / Invalid ✗)'],
        hi: ['नियम श्रेणी', 'स्वीकार (100% निश्चित ✓)', 'अस्वीकार (जाल / अमान्य ✗)'],
      },
      rows: [
        [
          { en: 'Extreme Quantifiers', hi: 'अतिवादी शब्द' },
          { en: 'Use `"only"` / `"no"` ONLY when the statement explicitly asserts total exclusivity (`Book Z is ONLY book 1950–1980` ⇒ `No other book 1950–1980` ✓).', hi: '`"केवल"` / `"कोई नहीं"` तभी मानें जब कथन स्वयं स्पष्ट अनन्यता कहे (`1950–1980 की एकमात्र पुस्तक` ⇒ `कोई अन्य पुस्तक नहीं` ✓)।' },
          { en: 'Extreme traps (`All / Always / Never / Every / No / Any`) added without basis (`all others benefited` ✗; `no efforts for any section` ✗).', hi: 'कथन के बाहर से जोड़े गए अतिवादी शब्द (`अन्य सभी को लाभ` ✗; `किसी भी वर्ग हेतु कोई प्रयास नहीं` ✗)।' },
        ],
        [
          { en: 'Timeline & Scope', hi: 'समय-सीमा व शर्त' },
          { en: 'Strict deductions staying inside the statement’s stated time, place, and subject.', hi: 'कथन में वर्णित सटीक समय, स्थान और विषय के भीतर ही सीमित निगमन।' },
          { en: 'Extrapolation outside timeframe/condition (`before 1950` ✗; `if voice is NOT good` ✗; `economy grows fast` ✗).', hi: 'दिए गए समय/शर्त से बाहर की कल्पना (`1950 से पहले` ✗; `यदि आवाज़ अच्छी न हो` ✗; `अर्थव्यवस्था तेज़ी से बढ़े` ✗)।' },
        ],
        [
          { en: 'Quantitative Data', hi: 'संख्यात्मक आंकड़े' },
          { en: 'Direct mathematical/proportional inference (`Top 10% hold 35% income` ⇒ `unevenly distributed` ✓).', hi: 'प्रत्यक्ष गणितीय अनुपात (`शीर्ष 10% के पास 35% आय` ⇒ `असमान वितरण` ✓)।' },
          { en: 'Jumping from one metric (`distance / fuel saving`) to a broader unstated metric (`total sea transport is cheaper` ✗).', hi: 'एक मापदंड (`ईंधन बचत`) से अनकहे समग्र मापदंड (`कुल समुद्री परिवहन सस्ता`) पर छलांग लगाना ✗।' },
        ],
        [
          { en: 'Demand-Supply Balance', hi: 'मांग-आपूर्ति संतुलन' },
          { en: 'Complementary Either-Or (`D↑, S↓`): raise supply (`S↑`: import) OR cut demand (`D↓`).', hi: 'पूरक या तो-या (`D↑, S↓`): आपूर्ति बढ़ाएं (`आयात`) या मांग घटाएं (`कमी`)।' },
          { en: 'Treating one lever alone as mandatory when the complementary option also closes the deficit.', hi: 'जब दूसरा पूरक उपाय भी कमी पाट सकता हो तब किसी एक को अकेले अनिवार्य मान लेना।' },
        ],
        [
          { en: 'Assumptions & Emotions', hi: 'पूर्वधारणा व भावनाएँ' },
          { en: 'Direct policy intent signaled by concrete actions (`several concessions` ⇒ `serious in attracting tourists` ✓).', hi: 'ठोस कदमों से प्रकट इरादा (`कई रियायतें` ⇒ `पर्यटकों को आकर्षित करने में गंभीर` ✓)।' },
          { en: 'Unverified psychological guesses (`manager did not like Sachin` ✗; `not popular with colleagues` ✗).', hi: 'अप्रमाणित मानसिक अनुमान (`प्रबंधक को सचिन पसंद नहीं था` ✗; `सहयोगियों में अलोकप्रिय` ✗)।' },
        ],
        [
          { en: 'Conceptual Equivalence', hi: 'वैचारिक समानता' },
          { en: 'Exact restatement or synonymous proverb (`constancy of purpose` ↔ `single-minded devotion` / `constant dripping wears the stone` ✓).', hi: 'सटीक भावार्थ या समानार्थी कहावत (`उद्देश्य की निरंतरता` ↔ `एकांगी भक्ति` / `पत्थर घिसना` ✓)।' },
          { en: 'Distortion or exaggeration of the original claim.', hi: 'मूल कथन का विकृत या अतिरंजित रूप।' },
        ],
      ],
    },
  ],
  flashcards: [
    {
      front: { en: 'When is "No other" valid in a Conclusion?', hi: 'निष्कर्ष में "कोई अन्य नहीं" कब मान्य होता है?' },
      back: { en: 'ONLY when the Statement itself asserts exclusivity (`"ONLY book between 1950–1980"` ⇒ `"No other book during 1950–1980"` ✓).', hi: 'केवल तभी जब कथन स्वयं स्पष्ट रूप से `"एकमात्र"` कहे, और वह भी उसी समय/सीमा के भीतर!' },
    },
    {
      front: { en: 'Top 10% households share 35% of national income — what follows with 100% certainty?', hi: 'शीर्ष 10% परिवार 35% राष्ट्रीय आय साझा करते हैं — 100% निश्चित निष्कर्ष क्या है?' },
      back: { en: 'National income is unevenly distributed (`10% ≠ 35%`), NOT that the economy grows fast!', hi: 'राष्ट्रीय आय असमान रूप से वितरित है (`10% ≠ 35%`), न कि अर्थव्यवस्था तेज़ी से बढ़ती है!' },
    },
    {
      front: { en: 'Sea route saves Rs. 7.92 Cr/yr on fuel over road. Does "sea transport is cheaper" follow?', hi: 'समुद्री मार्ग से सालाना 7.92 करोड़ रु. ईंधन बचता है — क्या "समुद्री परिवहन सस्ता है" निकलेगा?' },
      back: { en: 'NO! Fuel is only one cost component; port fees, vessel cost & maintenance are unknown (Metric Leap Trap).', hi: 'नहीं! ईंधन केवल एक खर्च है; जहाज व बंदरगाह लागत अज्ञात है (मापदंड छलांग जाल)!' },
    },
    {
      front: { en: 'Manager humiliated Sachin before colleagues. What can we conclude about likes or popularity?', hi: 'प्रबंधक ने सहयोगियों के सामने सचिन को अपमानित किया — पसंद या लोकप्रियता पर क्या निष्कर्ष?' },
      back: { en: 'NEITHER follows! Never deduce personal dislike or unpopularity from a single reprimand.', hi: 'कोई भी नहीं! एक घटना से व्यक्तिगत नापसंदगी या अलोकप्रियता का अनुमान नहीं लगाया जा सकता।' },
    },
    {
      front: { en: 'Domestic demand increases faster than crude production: I. Import oil | II. Cut demand — Answer?', hi: 'स्वदेशी उत्पादन से तेज घरेलू मांग बढ़े: I. तेल आयात करें | II. मांग कम करें — सही उत्तर?' },
      back: { en: 'Either I or II follows! Either raising supply (`S↑`) or cutting demand (`D↓`) closes the deficit.', hi: 'या तो I या II अनुसरण करता है! आपूर्ति बढ़ाने (`S↑`) या मांग घटाने (`D↓`) में से कोई एक कमी पूरी कर सकता है।' },
    },
    {
      front: { en: 'State X faced a "milk glut" as dairies failed to use milk — what 2 conclusions follow?', hi: 'राज्य X में डेयरियों के विफल होने से "मिल्क ग्लूट" हुआ — कौन-से 2 निष्कर्ष निकलते हैं?' },
      back: { en: 'Both follow: (I) Milk production > need (`glut`), and (II) Dairies lacked resources/tech to handle excess.', hi: 'दोनों सही: (I) उत्पादन आवश्यकता से अधिक (`ग्लूट`), व (II) डेयरियों के पास अतिरिक्त दूध संभालने के संसाधन/तकनीक नहीं।' },
    },
  ],
};
