/**
 * RailwayPrep PRO — Chapter 19: Statements & Arguments (कथन एवं तर्क)
 * Bilingual Classroom Notes + Strong vs Weak Decision Matrix + 2–3 Curated Qs per Type
 */

export const CH19_STATEMENTS_ARGUMENTS_DATA = {
  id: 'reasoning-ch19-statements-arguments',
  chapterNumber: 19,
  trackId: 'track_syllogism_critical',
  labKey: 'syllogism_venn_critical',
  pyqHits: 8,
  hero: {
    imageUrl: '/reasoning-notes/track-syllogism-critical.webp',
    caption: {
      en: 'Ch 19 Statements & Arguments: Separate Strong Policy Logic from Weak "Only Way" & Blind Comparison Traps.',
      hi: 'अध्याय 19 कथन व तर्क: प्रबल नीतिगत तर्क को दुर्बल "एकमात्र तरीका" व अंध-तुलना जाल से अलग करना सीखें।',
    },
  },
  title: {
    en: 'Ch 19: Statements & Arguments (Strong vs Weak Logic Filter)',
    hi: 'अध्याय 19: कथन एवं तर्क (प्रबल बनाम दुर्बल तर्क मूल्यांकन)',
  },
  subtitle: {
    en: 'Complete Strong vs Weak Decision Matrix, 6 Rejection Red-Flags, Flowchart & 9 Type-Wise Bilingual Questions',
    hi: 'संपूर्ण प्रबल बनाम दुर्बल निर्णय मैट्रिक्स, 6 अस्वीकृति संकेत, फ़्लोचार्ट व 9 टाइप-वाइज सॉल्व्ड प्रश्न',
  },
  weightageBars: [
    {
      label: { en: '"Only Way" & Blind Comparison Rejection Traps', hi: '"एकमात्र तरीका" व अंध-तुलना (Comparison) अस्वीकृति जाल' },
      pct: 40,
      targetSectionId: 'mod-19-2-weak-flags',
      targetPyqTypeId: 'type-19a-only-comparison',
    },
    {
      label: { en: 'Universal, Scientific & Socio-Legal Debates (Both Strong Cases)', hi: 'सार्वभौमिक/वैज्ञानिक तथ्य व सामाजिक-विधिक तर्क' },
      pct: 35,
      targetSectionId: 'mod-19-1-strong-criteria',
      targetPyqTypeId: 'type-19b-universal-social',
    },
    {
      label: { en: 'Practical Feasibility, Speculation & Self-Defeating Logic', hi: 'व्यावहारिकता, कोरा अनुमान व आत्म-विरोधी तर्क' },
      pct: 25,
      targetSectionId: 'mod-19-3-feasibility',
      targetPyqTypeId: 'type-19c-feasibility',
    },
  ],
  quickRevision60Sec: [
    {
      title: { en: 'What Makes an Argument STRONG (✓)', hi: 'तर्क को प्रबल (Strong ✓) बनाने वाले 4 आधार' },
      targetSectionId: 'mod-19-1-strong-criteria',
      points: {
        en: '• **Universal / Scientific / Biological Fact** (e.g., <18 min maturity, gender ratio risk).\n• **Direct Analysed Socio-Economic Effect** (fuel burden on masses, lack of energy alternatives).\n• **Authoritative Decision** by Govt / Supreme Court / UN.\n• **Balanced Framing**: Uses =="one way"== (`एक तरीका`), never claiming exclusivity.',
        hi: '• **सार्वभौमिक / वैज्ञानिक / जैविक सत्य** (जैसे 18 वर्ष से कम अपरिपक्वता, लिंगानुपात संकट)।\n• **ठोस सामाजिक-आर्थिक विश्लेषण** (महँगाई का भार, ऊर्जा विकल्प की कमी)।\n• **सरकार / सुप्रीम कोर्ट / UN का आधिकारिक निर्णय**।\n• **संतुलित भाषा**: इसे =="एक तरीका (one way)"== बताए, एकमात्र विकल्प नहीं।',
      },
    },
    {
      title: { en: 'What Makes an Argument WEAK (✗)', hi: 'तर्क को दुर्बल (Weak ✗) करने वाले 6 लाल झंडे' },
      targetSectionId: 'mod-19-2-weak-flags',
      points: {
        en: '• **`"Only way"`** (`एकमात्र तरीका`) claiming no other solution exists.\n• **Blind Imitation / Comparison** ("Foreign countries / EU do it").\n• **Unsupported Speculation** ("Management will not agree").\n• **Self-Defeating Logic / Superstition / Minor Private Interest**.',
        hi: '• **`"एकमात्र तरीका (Only way)"`** — दूसरे विकल्पों को नकारना।\n• **अंध-तुलना** ("अन्य देश / यूरोपीय संघ ऐसा करते हैं")।\n• **कोरा अनुमान** ("निजी प्रबंधन तैयार नहीं होगा")।\n• **आत्म-विरोधी तर्क, अंधविश्वास या गंभीर हानि के मुकाबले तुच्छ निजी लाभ**।',
      },
    },
    {
      title: { en: 'Neutrality Gold Rule (Yes & No Both Strong!)', hi: 'तटस्थता नियम (हाँ और नहीं दोनों सही हो सकते हैं!)' },
      targetSectionId: 'mod-19-1-strong-criteria',
      points: {
        en: '• NEVER judge based on your personal YES/NO opinion on the topic!\n• If `Yes` cites real urban development need AND `No` cites slum livelihood loss → **Both Arguments are Strong**.',
        hi: '• विषय पर अपनी निजी `हाँ / नहीं` राय से फैसला न करें!\n• यदि पक्ष में **शहरी विकास की जरूरत** और विपक्ष में **आजीविका छिनने का ठोस दर्द** हो → **दोनों तर्क प्रबल (Both Strong)** होंगे।',
      },
    },
  ],
  flowchart: {
    title: { en: 'Exam-Hall Argument Strength Decision Flowchart', hi: 'एग्ज़ाम-हॉल तर्क जाँच फ़्लोचार्ट' },
    subtitle: { en: 'Run every argument (I & II) through this 3-stage filter independently', hi: 'कथन I और II दोनों को स्वतंत्र रूप से इन 3 चरणों से गुज़ारें' },
    rootLabel: { en: 'Question: Should Policy X be adopted? → Check Argument I & II separately', hi: 'प्रश्न: क्या नीति X लागू हो? → तर्क I व II को अलग-अलग जांचें' },
    nodes: [
      {
        id: 'f19-1',
        step: 'RED FLAG CHECK',
        trigger: { en: 'Contains "Only way", Country Comparison, or Speculation?', hi: 'क्या "एकमात्र तरीका", अन्य देश से तुलना या कोरा अनुमान है?' },
        action: { en: 'Immediately reject as **WEAK Argument (✗)** regardless of Yes/No side', hi: 'हाँ या नहीं किसी भी पक्ष में हो, तुरंत **दुर्बल (✗)** चिह्नित करें' },
        formulaChip: { en: 'Only way / Foreign copy / Guess = WEAK', hi: 'एकमात्र / अंध-तुलना / अनुमान = कमजोर' },
        targetSectionId: 'mod-19-2-weak-flags',
        targetPyqTypeId: 'type-19a-only-comparison',
        tone: 'saffron',
      },
      {
        id: 'f19-2',
        step: 'FACT & REASON TEST',
        trigger: { en: 'Gives Proven Scientific, Social, or Legal Fact?', hi: 'क्या वैज्ञानिक, सामाजिक या विधिक सिद्ध तथ्य दिया गया है?' },
        action: { en: 'Accept as **STRONG Argument (✓)** even if opposing side has another strong point', hi: 'यदि तर्क ठोस व सीधे समस्या से जुड़ा है तो **प्रबल (✓)** मानें' },
        formulaChip: { en: 'Proven Impact + Direct Cause = STRONG', hi: 'सिद्ध प्रभाव + प्रत्यक्ष कारण = ठोस' },
        targetSectionId: 'mod-19-1-strong-criteria',
        targetPyqTypeId: 'type-19b-universal-social',
        tone: 'emerald',
      },
      {
        id: 'f19-3',
        step: 'SELF-DEFEAT CHECK',
        trigger: { en: 'Solution destroys what it tries to preserve (or vague advice)?', hi: 'क्या समाधान आज ही लाभ खत्म कर रहा है या सिर्फ कोरी सलाह है?' },
        action: { en: 'Test practical consequence: banning coal today gives 0 coal today → **WEAK (✗)**', hi: 'व्यावहारिक परिणाम जांचें: आज खनन रोकने से कोयला आज ही शून्य होगा → **दुर्बल (✗)**' },
        formulaChip: { en: 'Self-Defeating / Irrelevant = WEAK', hi: 'आत्म-विरोधी / असंगत = कमजोर' },
        targetSectionId: 'mod-19-3-feasibility',
        targetPyqTypeId: 'type-19c-feasibility',
        tone: 'violet',
      },
    ],
  },
  decisionMatrix: {
    title: { en: '5 Standard Option Codes & Rapid Decision Rules', hi: '5 मानक विकल्प और त्वरित निर्णय तालिका' },
    rows: [
      {
        trigger: { en: 'Strong I + Weak II (or Weak I + Strong II)', hi: 'एक तर्क ठोस व दूसरा कमजोर' },
        firstCheck: { en: 'Look for ==universal social/economic fact== vs =="only way" / blind imitation==.', hi: 'ठोस वैज्ञानिक/आर्थिक तथ्य (✓) के सामने एकमात्र/तुलना वाला तर्क (✗) काटें।' },
        avoid: { en: 'Do not pick Weak just because it sounds polite.', hi: 'अच्छी लगने वाली सलाह को बिना ठोस कारण के प्रबल न मानें।' },
      },
      {
        trigger: { en: 'Both I & II cite genuine competing real-world impacts', hi: 'दोनों पक्ष वास्तविक जीवन के अलग-अलग ठोस प्रभाव बताएँ' },
        firstCheck: { en: 'Mark **Both I and II are strong** (opposite stands do not contradict argument strength!).', hi: '**दोनों तर्क प्रबल** चुनें — अलग-अलग पक्ष होना दोनों के सही होने से नहीं रोकता!' },
        avoid: { en: 'Do not force one Strong argument to be Weak due to personal bias.', hi: 'निजी राय के कारण दोनों में से एक सही तर्क को न काटें।' },
      },
      {
        trigger: { en: 'Both I & II fail Red Flag filters', hi: 'दोनों तर्क लाल झंडों (Only Way + Comparison / Irrelevant) में फँसें' },
        firstCheck: { en: 'Mark **Neither I nor II / None is strong**.', hi: 'सीधे **कोई भी तर्क ठोस नहीं** चुनें।' },
        avoid: { en: 'Never mark "Either I or II" in policy debates unless purely mutually exclusive mathematical conditions appear.', hi: 'नीतिगत बहसों में बिना पूरक शर्त के "या तो I या II" न चुनें।' },
      },
    ],
  },
  trapAlerts: [
    {
      title: { en: '"Only Way" vs `"One Way"` Wordplay Trap', hi: '"एकमात्र तरीका (Only Way)" बनाम `"एक तरीका (One Way)"` शब्द-जाल' },
      detail: {
        en: '==`"This is the only way"`== is **ALWAYS WEAK** because real-world problems have multiple solutions. Saying ==`"This is one way to..."`== is **VALID & STRONG** if logically sound!',
        hi: '==`"यही एकमात्र तरीका है (Only way)"`== हमेशा **दुर्बल** होता है। इसके विपरीत ==`"यह एक तरीका है (One way)"`== तार्किक होने पर **प्रबल** माना जाता है!',
      },
    },
    {
      title: { en: 'Blind Foreign Country Comparison Trap', hi: 'विदेशी देशों से अंध-तुलना का जाल' },
      detail: {
        en: 'Arguments citing *"European Union did it"* or *"No other country does this"* are **WEAK** because local socio-economic conditions differ.',
        hi: '*"यूरोपीय संघ ने इसे बंद किया"* या *"कोई अन्य देश ऐसा नहीं करता"* जैसे तर्क स्थानीय परिस्थितियों की अनदेखी करने के कारण **दुर्बल** होते हैं।',
      },
    },
    {
      title: { en: 'Personal Belief Override Trap', hi: 'व्यक्तिगत सहमति-असहमति का जाल' },
      detail: {
        en: 'Judge how well an argument is **supported**, not whether `Yes` or `No` feels morally nicer to you.',
        hi: 'यह मत सोचें कि मुद्दा अच्छा है या बुरा — केवल यह जाँचें कि दिया गया कारण तार्किक, व्यावहारिक और ठोस है या नहीं।',
      },
    },
  ],
  sections: [
    {
      id: 'mod-19-1-strong-criteria',
      number: '19.1',
      shortLabel: '19.1 Strong ✓',
      pyqTypeId: 'type-19b-universal-social',
      title: { en: 'Module 1: 4 Pillars of a Strong Argument (ठोस तर्क के 4 आधार)', hi: 'मॉड्यूल 1: प्रबल (Strong) तर्क के 4 स्तंभ' },
      summaryTag: { en: 'Facts, Experience, Authoritative Rules & Balanced `"One Way"` Logic', hi: 'तथ्य, व्यावहारिक अनुभव, आधिकारिक निर्णय व संतुलित तर्क' },
      boardCards: [
        {
          id: 'c19-1',
          title: { en: '4 Valid Pillars of a Strong Argument', hi: 'तर्क को ठोस (Strong ✓) मानने के 4 नियम' },
          formula: 'Universal\\;Fact \\;\\cup\\; Analysed\\;Consequence \\;\\cup\\; Govt/SC\\;Rule \\;\\cup\\; "One\\;Way" \\;=\\; STRONG',
          points: [
            {
              en: '**1. Universal / Scientific / Biological Fact**: Established realities (e.g., minors below 18 lack full maturity; prenatal sex selection skews gender ratio).',
              hi: '**1. सार्वभौमिक / वैज्ञानिक सत्य**: सिद्ध जैविक या सामाजिक तथ्य (जैसे 18 वर्ष से कम उम्र में अपरिपक्वता, भ्रूण हत्या से सामाजिक असंतुलन)।',
            },
            {
              en: '**2. Experience / Analysed Consequence**: Grounded socio-economic outcomes (fuel price deregulation burdens essential goods; coal ban leaves no adequate substitute).',
              hi: '**2. विश्लेषित व्यावहारिक परिणाम**: ठोस आर्थिक/सामाजिक प्रभाव (ईंधन महँगा होने से आवश्यक वस्तुओं पर बोझ; वैकल्पिक ऊर्जा की कमी)।',
            },
            {
              en: '**3. Authoritative / Legal Directive**: Policies backed by Constitution, Government, Supreme Court, or UN charters.',
              hi: '**3. आधिकारिक / विधिक आदेश**: सरकार, सुप्रीम कोर्ट या संयुक्त राष्ट्र द्वारा मान्य नीति।',
            },
            {
              en: '**4. `"One Way"` Framing (एक तरीका)**: Presenting a step as one valid measure (unlike rigid `"Only Way"`).',
              hi: '**4. `"एक तरीका (One Way)"` प्रस्तुति**: किसी उपाय को एक कारगर तरीका बताना (न कि एकमात्र)।',
            },
          ],
          trap: {
            en: 'Both Yes & No arguments can simultaneously be **Strong** when each highlights a genuine competing truth (e.g., Urban Development vs Slum Livelihood).',
            hi: 'जब पक्ष व विपक्ष दोनों ठोस वास्तविक प्रभाव दिखाएँ (जैसे विकास की भूमि बनाम गरीबों की आजीविका), तब **दोनों प्रबल** सही होता है!',
          },
        },
      ],
    },
    {
      id: 'mod-19-2-weak-flags',
      number: '19.2',
      shortLabel: '19.2 Weak ✗',
      pyqTypeId: 'type-19a-only-comparison',
      title: { en: 'Module 2: 6 Automatic Rejection Red-Flags (`Weak ✗`)', hi: 'मॉड्यूल 2: दुर्बल (Weak ✗) तर्क पहचानने के 6 लाल झंडे' },
      summaryTag: { en: 'Spot "Only way", Blind Comparison & Ambiguous traps in 3 seconds', hi: '"एकमात्र तरीका", तुलना व अस्पष्टता को 3 सेकंड में काटें' },
      boardCards: [
        {
          id: 'c19-2',
          title: { en: 'Instant Weak-Argument Elimination Checklist', hi: 'कमजोर तर्क को तुरंत काटने की चेकलिस्ट' },
          points: [
            {
              en: '**1. `"Only Way"` (`एकमात्र तरीका`)**: Claims no other remedy exists (`"This is the only way to check population"` → ✗).',
              hi: '**1. `"एकमात्र तरीका"`**: अन्य सभी विकल्पों (शिक्षा, जागरूकता आदि) को नकारना (`✗`)।',
            },
            {
              en: '**2. Comparison / Blind Imitation (`तुलना`)**: Copies another country without evaluating India’s context (`"European Union abolished it"` → ✗).',
              hi: '**2. अंध-तुलना (`Comparison`)**: बिना स्थानीय परिस्थिति देखे अन्य देशों की नकल करना (`✗`)।',
            },
            {
              en: '**3. Ambiguous / Trivial Interest (`अस्पष्ट / तुच्छ`)**: Puts minor company expense or idle curiosity above major public welfare.',
              hi: '**3. असंगत / तुच्छ तर्क**: गंभीर जनस्वास्थ्य या सुरक्षा के आगे निजी खर्च/जिज्ञासा रखना (`✗`)।',
            },
          ],
          example: {
            title: { en: 'Spot the Pair: Population 1-Child Mandate', hi: 'उदाहरण: एक-बच्चा नीति पर तुरंत जाँच' },
            basic: {
              en: 'Arg I: "Yes, ONLY way to control population" (ignores awareness/education → Weak).\nArg II: "No, no other country does this" (blind comparison → Weak).',
              hi: 'तर्क I: "यही एकमात्र तरीका है" (विकल्पों की अनदेखी → कमजोर)।\nतर्क II: "कोई अन्य देश ऐसा नहीं करता" (तुलना → कमजोर)।',
            },
            smart: {
              en: '`Only way` (✗) + `Other country comparison` (✗) = **Neither Strong (None)** in 3 seconds!',
              hi: '`एकमात्र` (✗) + `तुलना` (✗) = 3 सेकंड में **कोई भी तर्क ठोस नहीं**!',
            },
          },
        },
      ],
    },
    {
      id: 'mod-19-3-feasibility',
      number: '19.3',
      shortLabel: '19.3 Feasibility',
      pyqTypeId: 'type-19c-feasibility',
      title: { en: 'Module 3: Speculation, Superstition & Self-Defeating Logic', hi: 'मॉड्यूल 3: कोरा अनुमान, अंधविश्वास व आत्म-विरोधी तर्क' },
      summaryTag: { en: 'Separate unsupported predictions from hard ground feasibility', hi: 'असमर्थित भविष्यवाणी बनाम ठोस व्यावहारिक वास्तविकता' },
      boardCards: [
        {
          id: 'c19-3',
          title: { en: '3 Subtle Weak Traps in Policy Questions', hi: 'नीतिगत प्रश्नों के 3 सूक्ष्म जाल' },
          points: [
            {
              en: '**Speculation (`अनुमान`)**: Guessing what private groups *"would not agree"* to without evidence → **WEAK (✗)**.',
              hi: '**कोरा अनुमान**: बिना प्रमाण मान लेना कि *"निजी प्रबंधन तैयार नहीं होगा"* → **दुर्बल (✗)**।',
            },
            {
              en: '**Self-Defeating Logic**: Banning coal mining today just so future reserves last means usable coal becomes **ZERO today** → **WEAK (✗)**.',
              hi: '**आत्म-विरोधी तर्क**: भविष्य के लिए आज ही कोयला खनन बंद करना यानी आज ही कोयला खत्म कर देना → **दुर्बल (✗)**।',
            },
            {
              en: '**Superstition (`अंधविश्वास`)**: Unscientific or fatalistic beliefs are automatically **WEAK (✗)**.',
              hi: '**अंधविश्वास**: बिना वैज्ञानिक आधार के मिथक हमेशा **दुर्बल (✗)** होते हैं।',
            },
          ],
        },
      ],
    },
  ],
  typeWiseGroups: [
    {
      typeId: 'type-19a-only-comparison',
      typeNumber: 1,
      title: { en: 'Type 1: "Only Way" & Comparison Traps (`एकमात्र तरीका` व `तुलना`)', hi: 'टाइप 1: "एकमात्र तरीका" और तुलना आधारित तर्क' },
      conceptHint: { en: 'Reject "only way" & blind foreign comparisons; accept `"one way"` & direct economic ripple.', hi: '"एकमात्र तरीका" व विदेशी तुलना काटें; "एक तरीका" व प्रत्यक्ष आर्थिक प्रभाव चुनें।' },
      questionIds: ['ch19-q1', 'ch19-q2', 'ch19-q3'],
    },
    {
      typeId: 'type-19b-universal-social',
      typeNumber: 2,
      title: { en: 'Type 2: Universal, Scientific & Socio-Legal Debates', hi: 'टाइप 2: सार्वभौमिक, वैज्ञानिक एवं सामाजिक तर्क' },
      conceptHint: { en: 'Real scientific facts beat trivial wishes; two competing socio-economic realities make BOTH Strong.', hi: 'सिद्ध वैज्ञानिक तथ्य जीतते हैं; दो वास्तविक सामाजिक पक्ष हों तो दोनों प्रबल होते हैं।' },
      questionIds: ['ch19-q4', 'ch19-q5', 'ch19-q6'],
    },
    {
      typeId: 'type-19c-feasibility',
      typeNumber: 3,
      title: { en: 'Type 3: Practical Feasibility, Self-Defeating & Speculation Traps', hi: 'टाइप 3: व्यावहारिकता, आत्म-विरोधी व अनुमान जाल' },
      conceptHint: { en: 'Reject unsupported `"will not agree"` guesses and self-defeating immediate bans.', hi: '"तैयार नहीं होगा" जैसे अनुमान और आत्म-विरोधी प्रतिबंधों को खारिज करें।' },
      questionIds: ['ch19-q7', 'ch19-q8', 'ch19-q9'],
    },
  ],
  pyqBank: [
    {
      id: 'ch19-q1',
      examTag: 'PDF Concept • Type 1 (Red Flags)',
      level: 'level1_basic',
      question: {
        en: 'Statement: Should parents in India in future be forced to opt for only one child as against two or many at present?\nArguments:\nI. Yes, this is the only way to check the ever-increasing population of India.\nII. No, this type of pressure tactic is not adopted by any other country in the world.',
        hi: 'कथन: क्या भारत में भविष्य में माता-पिता को वर्तमान में दो या कई बच्चों के मुकाबले एक बच्चे के लिए ही बाध्य किया जाना चाहिए?\nतर्क:\nI. हाँ, भारत की लगातार बढ़ती जनसंख्या को नियंत्रित करने का यही एकमात्र तरीका है।\nII. नहीं, इस तरह की दबाव डालने की युक्ति विश्व में किसी भी अन्य देश द्वारा नहीं अपनाई जाती है।',
      },
      options: {
        en: ['Only I is strong', 'Only II is strong', 'Either I or II is strong', 'Neither I nor II (None) is strong', 'Both I and II are strong'],
        hi: ['केवल तर्क I ठोस है', 'केवल तर्क II ठोस है', 'या तो I या II ठोस है', 'न तो I न II (कोई भी ठोस नहीं)', 'दोनों I और II ठोस हैं'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: '"Only Way" + Blind Comparison Trap', hi: '"एकमात्र तरीका" + तुलना जाल' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Decision Matrix Analysis', hi: 'विधि 1: नियम विश्लेषण' },
            steps: {
              en: '• **Arg I**: Uses the absolutist phrase `"only way"`, ignoring education, healthcare, and voluntary planning → **Weak (✗)**.\n• **Arg II**: Relies merely on comparing with other countries (each country has unique demographics) → **Weak (✗)**.',
              hi: '• **तर्क I**: `"एकमात्र तरीका"` शब्द अन्य सभी कारगर विकल्पों (शिक्षा, जागरूकता) की अनदेखी करता है → **कमजोर (✗)**।\n• **तर्क II**: दूसरे देशों से तुलना को आधार बनाता है जो भारत के संदर्भ में ठोस नहीं है → **कमजोर (✗)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Red-Flag Keyword Trick', hi: 'विधि 2: कीवर्ड शॉर्टकट' },
            steps: {
              en: '`I` has **`"only way"`** (`✗`) and `II` has **`"other country"` comparison** (`✗`) ⇒ **None Strong** immediately!',
              hi: '`I` में **`"एकमात्र तरीका"`** (`✗`) और `II` में **`"अन्य देश"` तुलना** (`✗`) → सीधे **कोई भी ठोस नहीं**!',
            },
          },
        ],
      },
    },
    {
      id: 'ch19-q2',
      examTag: 'PDF Concept • Type 1 (Economic Ripple)',
      level: 'level1_basic',
      question: {
        en: 'Statement: Should oil companies be allowed to fix the price of petroleum products depending on market conditions?\nArguments:\nI. Yes, this is the only way to make the oil companies commercially viable.\nII. No, this will put additional burden on the retail prices of essential commodities and will cause lot of hardships to the masses.',
        hi: 'कथन: क्या तेल कंपनियों को बाजार की स्थितियों के आधार पर पेट्रोलियम उत्पादों का मूल्य तय करने की अनुमति देनी चाहिए?\nतर्क:\nI. हाँ, तेल कंपनियों को व्यावसायिक रूप से सफल बनाने का यही एकमात्र तरीका है।\nII. नहीं, इससे आवश्यक वस्तुओं के खुदरा दामों पर अतिरिक्त बोझ पड़ेगा और आम जनता को भारी कठिनाई होगी।',
      },
      options: {
        en: ['Only I is strong', 'Only II is strong', 'Either I or II is strong', 'Neither I nor II is strong', 'Both I and II are strong'],
        hi: ['केवल तर्क I ठोस है', 'केवल तर्क II ठोस है', 'या तो I या II ठोस है', 'न तो I न II ठोस है', 'दोनों I और II ठोस हैं'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Market Policy Impact', hi: 'आर्थिक प्रभाव बनाम एकमात्र जाल' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक विश्लेषण' },
            steps: {
              en: '• **Arg I**: Invalid because of `"only way"` — efficiency improvement and targeted subsidies are other routes (`✗`).\n• **Arg II**: Direct, verified economic impact: transport/fuel hikes raise retail prices of essentials for masses (`✓`).',
              hi: '• **तर्क I**: `"एकमात्र तरीका"` होने से अमान्य (अन्य वित्तीय सुधार भी संभव हैं) (`✗`)।\n• **तर्क II**: प्रत्यक्ष आर्थिक सत्य: ईंधन दर बढ़ने से ढुलाई व आम जरूरत की चीजें महँगी होंगी (`✓`)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Filter Trick', hi: 'विधि 2: स्मार्ट फ़िल्टर' },
            steps: {
              en: '`I` (`only way` ✗) vs `II` (Direct impact on masses ✓) ⇒ **Only II is strong**.',
              hi: '`I` (`एकमात्र` ✗) बनाम `II` (जनता पर सीधा आर्थिक असर ✓) ⇒ **केवल तर्क II ठोस**।',
            },
          },
        ],
      },
    },
    {
      id: 'ch19-q3',
      examTag: 'PDF Concept • Type 1 ("One Way" Rule)',
      level: 'level2_mod',
      question: {
        en: 'Statement: Should capital punishment be abolished altogether in India?\nArguments:\nI. Yes, countries belonging to European Union have abolished capital punishment.\nII. No, this is one way to instill fear in the mind of the criminals which will restrain them from committing heinous crimes.',
        hi: 'कथन: क्या भारत में मृत्युदंड को पूरी तरह समाप्त कर दिया जाना चाहिए?\nतर्क:\nI. हाँ, यूरोपीय संघ के सभी देशों ने मृत्युदंड समाप्त कर दिया है।\nII. नहीं, अपराधियों के मन में भय बनाए रखने का यह एक तरीका है, जो उन्हें जघन्य अपराध करने से रोकता है।',
      },
      options: {
        en: ['Only I is strong', 'Only II is strong', 'Either I or II is strong', 'Neither I nor II is strong', 'Both I and II are strong'],
        hi: ['केवल तर्क I ठोस है', 'केवल तर्क II ठोस है', 'या तो I या II ठोस है', 'न तो I न II ठोस है', 'दोनों I और II ठोस हैं'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Comparison vs "One Way"', hi: 'तुलना बनाम "एक तरीका"' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक विश्लेषण' },
            steps: {
              en: '• **Arg I**: Blindly imitates EU laws (`Comparison = Weak ✗`).\n• **Arg II**: Carefully states deterrence is **`one way`** (`✓`) rather than `"the only way"`, giving a coherent criminological rationale.',
              hi: '• **तर्क I**: यूरोपीय देशों की अंध-नकल करने के कारण कमजोर (`✗`)।\n• **तर्क II**: स्पष्ट रूप से इसे **`एक तरीका (one way)`** (`✓`) बताकर जघन्य अपराध रोकने का ठोस कारण देता है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Filter Trick', hi: 'विधि 2: स्मार्ट ट्रिक' },
            steps: {
              en: '`Comparison (EU)` = **✗** vs `"one way"` (`एक तरीका`) + deterrence = **✓** ⇒ **Only II strong**.',
              hi: '`यूरोपीय तुलना` (**✗**) बनाम `"एक तरीका"` (**✓**) ⇒ **केवल तर्क II ठोस**।',
            },
          },
        ],
      },
    },
    {
      id: 'ch19-q4',
      examTag: 'PDF Concept • Type 2 (Social Balance)',
      level: 'level1_basic',
      question: {
        en: 'Statement: Should sex determination test during pregnancy be completely banned?\nArguments:\nI. Yes, this leads to indiscriminate female foeticide and eventually will lead to social imbalance.\nII. No, people have a right to know about their unborn child.',
        hi: 'कथन: क्या गर्भावस्था के दौरान लिंग निर्धारण परीक्षण पर पूरी तरह प्रतिबंध लगा दिया जाना चाहिए?\nतर्क:\nI. हाँ, इससे मादा भ्रूण हत्या बढ़ती है और अंततः गंभीर सामाजिक असंतुलन पैदा होता है।\nII. नहीं, लोगों को अपने अजन्मे बच्चे के बारे में जानने का अधिकार है।',
      },
      options: {
        en: ['Only I is strong', 'Only II is strong', 'Either I or II is strong', 'Neither I nor II is strong', 'Both I and II are strong'],
        hi: ['केवल तर्क I ठोस है', 'केवल तर्क II ठोस है', 'या तो I या II ठोस है', 'न तो I न II ठोस है', 'दोनों I और II ठोस हैं'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Grave Social Harm vs Curiosity', hi: 'गंभीर सामाजिक हानि बनाम निजी जिज्ञासा' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Analysis', hi: 'विधि 1: बेसिक विश्लेषण' },
            steps: {
              en: '• **Arg I**: Documented social truth — prenatal sex testing drives female foeticide & gender imbalance (`Strong ✓`).\n• **Arg II**: Minor curiosity ("right to know") fails against preventing a severe social/humanitarian harm (`Weak ✗`).',
              hi: '• **तर्क I**: सिद्ध सामाजिक सत्य — भ्रूण हत्या व लिंगानुपात संकट रोकना अनिवार्य (`प्रबल ✓`)।\n• **तर्क II**: निजी जिज्ञासा गंभीर अपराध की रोकथाम के आगे नगण्य है (`दुर्बल ✗`)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Filter', hi: 'विधि 2: स्मार्ट ट्रिक' },
            steps: {
              en: 'Proven social harm (`✓`) overrides minor personal curiosity (`✗`) ⇒ **Only I strong**.',
              hi: 'गंभीर सामाजिक नुकसान (`✓`) के सामने तुच्छ निजी इच्छा (`✗`) नहीं टिकती ⇒ **केवल I ठोस**।',
            },
          },
        ],
      },
    },
    {
      id: 'ch19-q5',
      examTag: 'PDF Concept • Type 2 (Scientific Fact)',
      level: 'level1_basic',
      question: {
        en: 'Statement: Should persons below the age of 18 years be allowed to join armed forces?\nArguments:\nI. No, persons below the age of 18 do not have physical and mental maturity to shoulder such burden.\nII. Yes, this will help the country to develop such armed forces which will serve the country for a longer time.',
        hi: 'कथन: क्या 18 वर्ष से कम उम्र के लोगों को सेना में भर्ती करने की अनुमति दी जानी चाहिए?\nतर्क:\nI. नहीं, 18 वर्ष से कम उम्र के लोगों में ऐसा भार उठाने की शारीरिक व मानसिक परिपक्वता नहीं होती।\nII. हाँ, इससे देश को ऐसे सैनिक मिलेंगे जो अधिक समय तक सेवा कर सकेंगे।',
      },
      options: {
        en: ['Only I is strong', 'Only II is strong', 'Either I or II is strong', 'Neither I nor II is strong', 'Both I and II are strong'],
        hi: ['केवल तर्क I ठोस है', 'केवल तर्क II ठोस है', 'या तो I या II ठोस है', 'न तो I न II ठोस है', 'दोनों I और II ठोस हैं'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Biological / Psychological Fact', hi: 'जैविक व मानसिक परिपक्वता तथ्य' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Analysis', hi: 'विधि 1: बेसिक विश्लेषण' },
            steps: {
              en: '• **Arg I**: Established biological & psychological reality — minors below 18 are not mature enough for armed combat (`✓`).\n• **Arg II**: Longer tenure cannot justify sacrificing combat readiness or recruiting minors (`✗`).',
              hi: '• **तर्क I**: सार्वभौमिक वैज्ञानिक/मनोवैज्ञानिक तथ्य — 18 से कम आयु सैन्य बोझ के लिए परिपक्व नहीं होती (`✓`)।\n• **तर्क II**: लंबी सेवा की चाह में अवयस्क सुरक्षा से समझौता गलत है (`✗`)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Filter', hi: 'विधि 2: स्मार्ट ट्रिक' },
            steps: {
              en: 'Scientific/developmental fact (`I` ✓) directly defeats tenure-only wish (`II` ✗) ⇒ **Only I strong**.',
              hi: 'वैज्ञानिक परिपक्वता तथ्य (`I` ✓) बनाम केवल लंबी सेवा तर्क (`II` ✗) ⇒ **केवल I ठोस**।',
            },
          },
        ],
      },
    },
    {
      id: 'ch19-q6',
      examTag: 'PDF Concept • Type 2 (Both Strong!)',
      level: 'level2_mod',
      question: {
        en: 'Statement: Should all the slums in big cities be demolished and the people living in such slums be relocated outside city limits?\nArguments:\nI. No, all these people will lose their home and livelihood and hence they should not be relocated.\nII. Yes, the big cities need more spaces to carry out developmental activities and hence these slums should be removed.',
        hi: 'कथन: क्या बड़े शहरों की सभी झुग्गी-झोपड़ियों को हटाकर निवासियों को शहर की सीमा से बाहर बसाया जाना चाहिए?\nतर्क:\nI. नहीं, इन सभी लोगों का घर और आजीविका छिन जाएगी, अतः इन्हें विस्थापित नहीं किया जाना चाहिए।\nII. हाँ, बड़े शहरों को विकास कार्यों के लिए अधिक स्थान की आवश्यकता है, अतः इन्हें हटाया जाना चाहिए।',
      },
      options: {
        en: ['Only I is strong', 'Only II is strong', 'Either I or II is strong', 'Neither I nor II is strong', 'Both I and II are strong'],
        hi: ['केवल तर्क I ठोस है', 'केवल तर्क II ठोस है', 'या तो I या II ठोस है', 'न तो I न II ठोस है', 'दोनों I और II ठोस हैं'],
      },
      correctIndex: 4,
      solution: {
        pyqType: { en: 'Balanced Competing Realities', hi: 'दोनों पक्ष प्रबल (Both Strong)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Analysis', hi: 'विधि 1: बेसिक विश्लेषण' },
            steps: {
              en: '• **Arg I**: Solid socioeconomic impact — moving workers far outside cuts off jobs and livelihoods (`Strong ✓`).\n• **Arg II**: Solid urban infrastructure fact — big cities face acute space shortages for public projects (`Strong ✓`).',
              hi: '• **तर्क I**: शहर से बाहर भेजने पर गरीब कामगारों की रोज़ी-रोटी संकट में पड़ेगी (`प्रबल ✓`)।\n• **तर्क II**: बड़े शहरों में बुनियादी विकास परियोजनाओं हेतु भूमि की वास्तविक कमी है (`प्रबल ✓`)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Neutrality Check', hi: 'विधि 2: तटस्थता ट्रिक' },
            steps: {
              en: 'Both `No` (Livelihood loss ✓) and `Yes` (Urban land shortage ✓) use real, non-extreme practical facts ⇒ **Both I and II are strong**!',
              hi: 'पक्ष व विपक्ष दोनों बिना किसी लाल झंडे के वास्तविक कारण दे रहे हैं ⇒ **दोनों तर्क प्रबल**!',
            },
          },
        ],
      },
    },
    {
      id: 'ch19-q7',
      examTag: 'PDF Concept • Type 3 (Self-Defeating)',
      level: 'level2_mod',
      question: {
        en: 'Statement: Should there be a complete ban on mining coal in India?\nArguments:\nI. Yes, the present stock of coal will not last long if we continue mining at the present rate.\nII. No, we do not have alternate energy source of sufficient quantity.',
        hi: 'कथन: क्या भारत में कोयला खनन पर पूर्ण प्रतिबंध लगा देना चाहिए?\nतर्क:\nI. हाँ, यदि मौजूदा रफ्तार से खनन चलता रहा तो कोयले का वर्तमान भंडार अधिक दिन नहीं रहेगा।\nII. नहीं, हमारे पास पर्याप्त मात्रा में वैकल्पिक ऊर्जा स्रोत उपलब्ध नहीं हैं।',
      },
      options: {
        en: ['Only I is strong', 'Only II is strong', 'Either I or II is strong', 'Neither I nor II is strong', 'Both I and II are strong'],
        hi: ['केवल तर्क I ठोस है', 'केवल तर्क II ठोस है', 'या तो I या II ठोस है', 'न तो I न II ठोस है', 'दोनों I और II ठोस हैं'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Self-Defeating Logic vs Ground Reality', hi: 'आत्म-विरोधी तर्क बनाम व्यावहारिक स्थिति' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Analysis', hi: 'विधि 1: बेसिक विश्लेषण' },
            steps: {
              en: '• **Arg I**: Self-defeating! If coal mining is banned *today* out of fear stocks might finish later, usable coal becomes **zero today itself** (`✗`).\n• **Arg II**: Practical energy feasibility reality — India lacks sufficient substitute energy to replace coal immediately (`✓`).',
              hi: '• **तर्क I**: आत्म-विरोधी! यदि भविष्य में खत्म होने के डर से *आज ही* खनन बंद कर दें, तो कोयला आज ही समाप्त हो जाएगा (`✗`)।\n• **तर्क II**: ठोस वास्तविकता — अभी पर्याप्त वैकल्पिक ऊर्जा स्रोत उपलब्ध नहीं हैं (`✓`)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Filter', hi: 'विधि 2: स्मार्ट ट्रिक' },
            steps: {
              en: 'Banning today = zero supply today (`I` ✗) vs Missing alternate energy (`II` ✓) ⇒ **Only II is strong**.',
              hi: 'आत्म-विरोधी प्रतिबंध (`I` ✗) बनाम वैकल्पिक ऊर्जा की कमी (`II` ✓) ⇒ **केवल II ठोस**।',
            },
          },
        ],
      },
    },
    {
      id: 'ch19-q8',
      examTag: 'PDF Concept • Type 3 (Irrelevant Expense)',
      level: 'level1_basic',
      question: {
        en: 'Statement: Should all the surrogate advertisements released by companies manufacturing tobacco products be banned?\nArguments:\nI. Yes, this is the only way to prevent the use of tobacco products by people.\nII. No, these companies spend a lot of money for preparing these advertisements and hence they should not be banned.',
        hi: 'कथन: क्या तंबाकू उत्पाद बनाने वाली कंपनियों के सरोगेट (छद्म) विज्ञापनों पर रोक लगाई जानी चाहिए?\nतर्क:\nI. हाँ, लोगों को तंबाकू प्रयोग से रोकने का यही एकमात्र तरीका है।\nII. नहीं, ये कंपनियाँ इन विज्ञापनों पर काफी धन खर्च करती हैं, इसलिए रोक नहीं लगानी चाहिए।',
      },
      options: {
        en: ['Only I is strong', 'Only II is strong', 'Either I or II is strong', 'Neither I nor II is strong', 'Both I and II are strong'],
        hi: ['केवल तर्क I ठोस है', 'केवल तर्क II ठोस है', 'या तो I या II ठोस है', 'न तो I न II ठोस है', 'दोनों I और II ठोस हैं'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Only Way + Irrelevant Private Cost', hi: 'एकमात्र तरीका + असंगत निजी खर्च' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Analysis', hi: 'विधि 1: बेसिक विश्लेषण' },
            steps: {
              en: '• **Arg I**: Invalid due to `"only way"` — taxes, health warnings, and counseling are also effective (`✗`).\n• **Arg II**: Irrelevant private ad spend cannot justify continuing harmful surrogate tobacco promotion (`✗`).',
              hi: '• **तर्क I**: `"एकमात्र तरीका"` कहने से अमान्य (`✗`)।\n• **तर्क II**: निजी कंपनी के विज्ञापन खर्च का बहाना जनस्वास्थ्य के मुद्दे के सामने असंगत है (`✗`)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Filter', hi: 'विधि 2: स्मार्ट ट्रिक' },
            steps: {
              en: '`Only way` (✗) + `Irrelevant private ad cost` (✗) ⇒ **Neither I nor II is strong**.',
              hi: '`एकमात्र तरीका` (✗) + `निजी विज्ञापन खर्च` (✗) ⇒ **कोई भी तर्क ठोस नहीं**।',
            },
          },
        ],
      },
    },
    {
      id: 'ch19-q9',
      examTag: 'PDF Concept • Type 3 (Speculation Trap)',
      level: 'level2_mod',
      question: {
        en: 'Statement: Should the reservation of jobs for weaker sections of society be extended to private sectors also?\nArguments:\nI. No, the management of the private sector undertakings would not agree to such compulsions.\nII. Yes, this will significantly improve the economic conditions of the weaker sections of society.',
        hi: 'कथन: क्या समाज के कमजोर वर्गों के लिए नौकरी में आरक्षण को निजी क्षेत्रों तक भी बढ़ाया जाना चाहिए?\nतर्क:\nI. नहीं, निजी क्षेत्र का प्रबंधन ऐसी बाध्यता पर तैयार नहीं होगा।\nII. हाँ, इससे कमजोर वर्गों की आर्थिक स्थिति में काफी हद तक सुधार होगा।',
      },
      options: {
        en: ['Only I is strong', 'Only II is strong', 'Either I or II is strong', 'Neither I nor II is strong', 'Both I and II are strong'],
        hi: ['केवल तर्क I ठोस है', 'केवल तर्क II ठोस है', 'या तो I या II ठोस है', 'न तो I न II ठोस है', 'दोनों I और II ठोस हैं'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Unsupported Speculation vs Direct Benefit', hi: 'कोरा अनुमान बनाम प्रत्यक्ष लाभ' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Analysis', hi: 'विधि 1: बेसिक विश्लेषण' },
            steps: {
              en: '• **Arg I**: Pure speculation (`"would not agree"`) rather than a valid economic/efficiency reason (`✗`).\n• **Arg II**: Direct, factual socio-economic benefit for weaker sections (`✓`).',
              hi: '• **तर्क I**: बिना ठोस आर्थिक कारण के केवल प्रबंधन की असहमति का अनुमान लगाना कमजोर है (`✗`)।\n• **तर्क II**: कमजोर वर्गों के आर्थिक उत्थान का सीधा व वास्तविक लाभ बताता है (`✓`)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Filter', hi: 'विधि 2: स्मार्ट ट्रिक' },
            steps: {
              en: '**Speculation** (`"not agree"` ✗) vs **Direct Upliftment** (`✓`) ⇒ **Only II is strong**.',
              hi: '**अनुमान** (`तैयार नहीं होगा` ✗) बनाम **आर्थिक सुधार** (`✓`) ⇒ **केवल II ठोस**।',
            },
          },
        ],
      },
    },
  ],
  tables: [
    {
      id: 't19-1',
      title: { en: 'Strong vs Weak Argument Complete Reference Matrix', hi: 'प्रबल बनाम दुर्बल तर्क संपूर्ण तुलना तालिका' },
      headers: {
        en: ['Evaluation Parameter', 'STRONG Argument (✓)', 'WEAK Argument (✗)'],
        hi: ['मूल्यांकन आधार', 'प्रबल तर्क (Strong ✓)', 'दुर्बल तर्क (Weak ✗)'],
      },
      rows: [
        [
          { en: 'Solution Framing', hi: 'समाधान की भाषा' },
          { en: '"`One way`" (`एक तरीका`), balanced remedy', hi: '"`एक तरीका (One way)`" — संतुलित सुझाव' },
          { en: '"`Only way`" (`एकमात्र तरीका`) — extremist', hi: '"`एकमात्र तरीका (Only way)`" — अतिवादी दावा' },
        ],
        [
          { en: 'Evidence Source', hi: 'प्रमाण का आधार' },
          { en: 'Universal/Scientific fact, Govt/Court order', hi: 'वैज्ञानिक/सार्वभौमिक सत्य, सरकार/सुप्रीम कोर्ट आदेश' },
          { en: 'Foreign comparison, superstition, guess', hi: 'विदेशी देश की नकल, अंधविश्वास, कोरा अनुमान' },
        ],
        [
          { en: 'Consequence Check', hi: 'परिणाम जाँच' },
          { en: 'Direct, analysed socio-economic outcome', hi: 'प्रत्यक्ष व विश्लेषित सामाजिक-आर्थिक असर' },
          { en: 'Self-defeating (`Zero coal today`) or trivial', hi: 'आत्म-विरोधी (`आज ही शून्य लाभ`) या असंगत खर्च' },
        ],
      ],
    },
  ],
  flashcards: [
    {
      front: { en: '"Only way" vs `"One way"` — Which is Strong?', hi: '"एकमात्र तरीका" बनाम `"एक तरीका"` — कौन प्रबल है?' },
      back: { en: '`"One way"` = **STRONG (✓)** | `"Only way"` = **WEAK (✗)**', hi: '`"एक तरीका"` = **प्रबल (✓)** | `"एकमात्र तरीका"` = **दुर्बल (✗)**' },
    },
    {
      front: { en: 'Can BOTH Yes and No arguments be Strong in one question?', hi: 'क्या "हाँ" और "नहीं" दोनों तर्क एक साथ प्रबल हो सकते हैं?' },
      back: { en: 'YES — whenever both give genuine, independent practical facts without red flags!', hi: 'हाँ — जब दोनों पक्ष बिना किसी लाल झंडे के अलग-अलग ठोस कारण दें!' },
    },
    {
      front: { en: 'Why is citing EU/Foreign countries marked Weak?', hi: 'यूरोपीय या विदेशी देश का उदाहरण दुर्बल क्यों माना जाता है?' },
      back: { en: 'Blind Comparison: ignores India’s distinct socio-economic reality.', hi: 'अंध-तुलना: यह हमारे देश की अलग सामाजिक-आर्थिक स्थिति की अनदेखी करता है।' },
    },
    {
      front: { en: 'Why is "management will not agree" a Weak argument?', hi: '"प्रबंधन सहमत नहीं होगा" दुर्बल तर्क क्यों है?' },
      back: { en: 'Unsupported speculation/guess, not an objective policy or economic consequence.', hi: 'यह ठोस कारण न होकर सिर्फ एक कोरा अनुमान (Speculation) है।' },
    },
  ],
};
