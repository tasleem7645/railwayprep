export const CH15_VENN_DIAGRAM_DATA = {
  id: 'reasoning-ch15-venn-diagram',
  chapterNumber: 15,
  trackId: 'track_syllogism_critical',
  labKey: 'syllogism_venn_critical',
  pyqHits: 15,
  hero: {
    imageUrl: '/reasoning-notes/track-syllogism-critical.webp',
    caption: {
      en: 'Master Type 1 3-Element Relationship Topologies (10 Patterns) & Type 2 Quantitative Geometric/Set-Theory Venn Puzzles.',
      hi: 'टाइप 1: तीन शब्दों के 10 तार्किक संबंध आरेख तथा टाइप 2: ज्यामितीय आकृति व 2/3-वृत्त संख्यात्मक वेन पहेलियों की संपूर्ण महारत।',
    },
  },
  title: {
    en: 'Venn Diagram (Relationship Topologies & Quantitative Overlap)',
    hi: 'वेन आरेख (तार्किक संबंध आकृति व संख्यात्मक विश्लेषण)',
  },
  subtitle: {
    en: 'Complete blueprint: All/Some/No binary circle rules, 10 three-element topologies, polygon intersection rules ("Only" vs "Not"), center-outwards 3-circle filling & Pass/Fail 8-region complements.',
    hi: 'संपूर्ण नियम-पुस्तिका: All/Some/No युग्म नियम, 10 मानक 3-शब्द पैटर्न, बहुभुज ओवरलैप ("केवल" बनाम "नहीं"), केंद्र-से-बाहर 3-वृत्त भराई व पास/फेल पूरक सूत्र।',
  },
  weightageBars: [
    {
      label: { en: 'Type 1: Logical 3-Word Relationship Topologies', hi: 'टाइप 1: 3-शब्द तार्किक संबंध वेन आरेख' },
      pct: 35,
      targetSectionId: 'mod-1-logical-topologies',
      targetPyqTypeId: 'type-1-logical-relations',
    },
    {
      label: { en: 'Type 2A: Geometric Overlapping Polygon Puzzles', hi: 'टाइप 2A: ज्यामितीय आकृति ओवरलैप पहेलियाँ' },
      pct: 30,
      targetSectionId: 'mod-2-geometric-overlaps',
      targetPyqTypeId: 'type-2-geometric-puzzles',
    },
    {
      label: { en: 'Type 2B: Quantitative 2-Circle & 3-Circle Surveys', hi: 'टाइप 2B: 2-वृत्त व 3-वृत्त संख्यात्मक सर्वेक्षण' },
      pct: 20,
      targetSectionId: 'mod-3-quantitative-2-3-sets',
      targetPyqTypeId: 'type-3-quantitative-sets',
    },
    {
      label: { en: 'Type 2C: Pass / Fail 8-Region Complement Problems', hi: 'टाइप 2C: पास / फेल 8-क्षेत्र पूरक प्रश्न' },
      pct: 15,
      targetSectionId: 'mod-4-pass-fail-complements',
      targetPyqTypeId: 'type-4-pass-fail',
    },
  ],
  quickRevision60Sec: [
    {
      title: { en: 'Type 1: Binary Pairwise Check (All / Some / No)', hi: 'टाइप 1: हर जोड़े पर All / Some / No जाँच' },
      targetSectionId: 'mod-1-logical-topologies',
      points: {
        en: '• Test all 3 pairs (A↔B, B↔C, A↔C): All = Nested, Some = Intersecting, No = Disjoint.\n• Watch real-world taxonomy: Bull ≠ Carnivorous, Whale = Mammal (not Fish)!',
        hi: '• तीनों जोड़ों (A↔B, B↔C, A↔C) पर जाँचें: All = अंदर, Some = कटाव, No = अलग।\n• सामान्य ज्ञान जाल: सांड ≠ मांसाहारी, व्हेल = स्तनधारी (मछली नहीं)!',
      },
    },
    {
      title: { en: 'Type 2A: Polygon "Only" vs Without "Only" Rule', hi: 'टाइप 2A: आकृति में "Only" बनाम बिना "Only" नियम' },
      targetSectionId: 'mod-2-geometric-overlaps',
      points: {
        en: '• "A that are B" (NO "only") = Sum ALL numbers in A ∩ B (including 3rd shape!).\n• "A that are ONLY B" = A ∩ B strictly outside all other shapes; "A not B" = A outside B.',
        hi: '• "A जो B हैं" (बिना "केवल") = A ∩ B की सभी संख्याएँ जोड़ें (तीसरे आकार सहित!)।\n• "A जो केवल B हैं" = अन्य आकारों से बाहर का A ∩ B; "A जो B नहीं" = B से बाहर का A।',
      },
    },
    {
      title: { en: 'Type 2B: Center-Outwards 3-Circle Strategy', hi: 'टाइप 2B: केंद्र-से-बाहर 3-वृत्त भराई नियम' },
      targetSectionId: 'mod-3-quantitative-2-3-sets',
      points: {
        en: '• Fill A ∩ B ∩ C first → then Only(A∩B) = (A∩B) − (All 3) → then Only A.\n• EXCEPTION: If data already says "Only A & B", do NOT subtract the triple center!',
        hi: '• पहले A ∩ B ∩ C भरें → फिर Only(A∩B) = (A∩B) − (तीनों) → फिर Only A।\n• अपवाद: यदि प्रश्न में पहले से "केवल A और B" लिखा हो, तो केंद्र न घटाएँ!',
      },
    },
    {
      title: { en: 'Type 2C: Pass/Fail Complement Shortcut', hi: 'टाइप 2C: पास / फेल पूरक शॉर्टकट' },
      targetSectionId: 'mod-4-pass-fail-complements',
      points: {
        en: '• Passed ONLY in M & E ≡ Failed ONLY in Physics! Passed in X = Total − Failed in X.\n• "Passed in M & E" (NO "only") = Passed ONLY in M&E + Passed in All 3!',
        hi: '• केवल M व E में पास ≡ केवल भौतिकी में फेल! X में पास = कुल − X में फेल।\n• "M व E में पास" (बिना "केवल") = केवल M&E में पास + तीनों में पास!',
      },
    },
  ],
  flowchart: {
    title: {
      en: 'Exam-Hall Venn Diagram Decision Flowchart',
      hi: 'एग्ज़ाम-हॉल वेन आरेख डिसीजन फ़्लोचार्ट',
    },
    subtitle: {
      en: 'Identify whether the question asks for Logical Circles, Polygon Regions, or Set Counts',
      hi: 'तार्किक वृत्त संबंध, ज्यामितीय आकृति क्षेत्र या संख्यात्मक समुच्चय गणना पहचानकर सही विधि चुनें',
    },
    rootLabel: {
      en: 'STEP 1: Identify Venn Diagram Type (Logical Circles vs Geometric Figure vs Word Problem)',
      hi: 'चरण 1: प्रश्न का प्रकार पहचानें (तार्किक शब्द-संबंध, ज्यामितीय आकृति या संख्यात्मक पहेली)',
    },
    nodes: [
      {
        id: 'f1',
        step: 'TYPE 1',
        trigger: { en: '3 Words Given → Pick Best Diagram', hi: '3 शब्द दिए हों → सही वेन आरेख चुनें' },
        action: {
          en: 'Classify all 3 pairs as All (⊂), Some (∩), or No (∅) and match the 10-pattern table.',
          hi: 'तीनों जोड़ों को All (⊂), Some (∩), या No (∅) में बाँटकर 10-पैटर्न तालिका से मिलाएँ।',
        },
        formulaChip: { en: 'All (1-sided) | Some (2-sided) | No', hi: 'All (एकतरफा) | Some (दोतरफा) | No' },
        targetSectionId: 'mod-1-logical-topologies',
        targetPyqTypeId: 'type-1-logical-relations',
        tone: 'saffron',
      },
      {
        id: 'f2',
        step: 'TYPE 2A',
        trigger: { en: 'Overlapping Triangle / Circle / Square Numbers', hi: 'त्रिभुज / वृत्त / वर्ग में संख्याएँ भरी हों' },
        action: {
          en: 'Check exact phrasing: "Only", "Not", or unrestricted intersection (include 3rd/4th shape!).',
          hi: '"केवल (Only)", "नहीं (Not)" या बिना "केवल" वाले कॉमन हिस्से ध्यान से जोड़ें।',
        },
        formulaChip: { en: 'No "Only" → Include All Overlap', hi: 'बिना "Only" → सभी कॉमन जोड़ें' },
        targetSectionId: 'mod-2-geometric-overlaps',
        targetPyqTypeId: 'type-2-geometric-puzzles',
        tone: 'sky',
      },
      {
        id: 'f3',
        step: 'TYPE 2B',
        trigger: { en: '2-Set or 3-Set Survey Counts', hi: '2 या 3 विषयों के सर्वेक्षण आँकड़े' },
        action: {
          en: 'Fill innermost A∩B∩C first, subtract outwards (skip subtraction if "Only" is given).',
          hi: 'सबसे भीतर का केंद्र पहले भरें फिर बाहर घटते हुए जाएँ ("Only" दिए होने पर न घटाएँ)।',
        },
        formulaChip: { en: 'Both = n(A)+n(B)−Total', hi: 'दोनों = n(A)+n(B)−कुल' },
        targetSectionId: 'mod-3-quantitative-2-3-sets',
        targetPyqTypeId: 'type-3-quantitative-sets',
        tone: 'emerald',
      },
      {
        id: 'f4',
        step: 'TYPE 2C',
        trigger: { en: 'Pass & Fail Cross-Questions Across 3 Subjects', hi: '3 विषयों के पास / फेल क्रॉस-प्रश्न' },
        action: {
          en: 'Plot one consistent diagram (All Pass OR All Fail) and convert via the 8-region table.',
          hi: 'एक ही प्रकार (सिर्फ पास या सिर्फ फेल) का आरेख बनाएँ और 8-क्षेत्र पूरक तालिका से बदलें।',
        },
        formulaChip: { en: 'Failed All = Total − Passed Union', hi: 'तीनों फेल = कुल − कुल पास' },
        targetSectionId: 'mod-4-pass-fail-complements',
        targetPyqTypeId: 'type-4-pass-fail',
        tone: 'violet',
      },
    ],
  },
  decisionMatrix: {
    title: {
      en: 'Exam-Hall Venn Decision Matrix',
      hi: 'परीक्षा कक्ष वेन आरेख निर्णय तालिका',
    },
    rows: [
      {
        trigger: {
          en: '3-word relation has a two-way "Some" vs one-way "All"',
          hi: '3 शब्दों में दोतरफा "Some" या एकतरफा "All" की जाँच',
        },
        firstCheck: {
          en: 'Test BOTH directions: "All Men are Brothers" is False, "All Brothers are Men" is True → Brother ⊂ Men.',
          hi: 'दोनों दिशा जाँचें: "सभी पुरुष भाई हैं" गलत, पर "सभी भाई पुरुष हैं" सत्य → भाई ⊂ पुरुष।',
        },
        avoid: {
          en: 'Never put Doctors inside Women or Engineers inside Teachers — occupations & gender always intersect ("Some").',
          hi: 'डॉक्टर को महिला के भीतर या इंजीनियर को शिक्षक के भीतर कभी न रखें — दोनों "कुछ" काटते हैं।',
        },
      },
      {
        trigger: {
          en: 'Polygon puzzle asks "How many A are B?" (without "only")',
          hi: 'आकृति पहेली पूछे "कितने A, B हैं?" (बिना "केवल" शब्द के)',
        },
        firstCheck: {
          en: 'Sum EVERY region inside A ∩ B, even numbers that also sit inside a 3rd or 4th shape.',
          hi: 'A ∩ B के भीतर की प्रत्येक संख्या जोड़ें, भले ही वह तीसरे या चौथे आकार में भी आती हो।',
        },
        avoid: {
          en: 'Do NOT omit the triple/quadruple overlap unless "only" or "not [3rd shape]" is explicitly written.',
          hi: 'जब तक "केवल (Only)" या "नहीं (Not)" न लिखा हो, तीसरे आकार वाला कॉमन हिस्सा न छोड़ें।',
        },
      },
      {
        trigger: {
          en: '3-circle survey mixes "M & E = 50" and "ONLY E & H = 30"',
          hi: '3-वृत्त प्रश्न में "M व E = 50" और "केवल E व H = 30" दोनों हों',
        },
        firstCheck: {
          en: 'Subtract center (10) from "M & E" (50−10=40), but write "ONLY E & H = 30" directly without subtracting!',
          hi: '"M व E" से केंद्र (10) घटाएँ (50−10=40), पर "केवल E व H = 30" को बिना घटाए सीधा लिखें!',
        },
        avoid: {
          en: 'Never subtract the triple-intersection value from a region already labeled "Only".',
          hi: 'जिस संख्या के साथ पहले से "केवल (Only)" लिखा हो, उसमें से केंद्र कभी न घटाएँ।',
        },
      },
      {
        trigger: {
          en: 'Pass/Fail question asks "Passed in Math & English" (no "only")',
          hi: 'पास/फेल प्रश्न पूछे "गणित व अंग्रेजी में पास" (बिना "केवल" के)',
        },
        firstCheck: {
          en: 'Add BOTH valid outcomes: (Passed ONLY in M & E) + (Passed in All 3 Subjects).',
          hi: 'दोनों मान्य स्थितियाँ जोड़ें: (केवल गणित व अंग्रेजी में पास) + (तीनों विषयों में पास)।',
        },
        avoid: {
          en: 'Do NOT report just the 2-subject crescent without adding the all-3-passed students.',
          hi: 'तीनों विषयों में पास छात्रों को जोड़े बिना केवल 2-विषय वाला हिस्सा उत्तर न दें।',
        },
      },
    ],
  },
  trapAlerts: [
    {
      title: {
        en: 'Ideal Logic vs Exam-Option Trap (Punjab, Chandigarh, Haryana)',
        hi: 'आदर्श तर्क बनाम परीक्षा विकल्प जाल (पंजाब, चंडीगढ़, हरियाणा)',
      },
      detail: {
        en: 'Logically, Chandigarh sits at the shared capital overlap of Punjab and Haryana (while remaining a separate UT). However, when standard MCQs omit that exact diagram, the **3-circle Chain (Pattern D)** `(Punjab) ∩ (Chandigarh) ∩ (Haryana)` is selected **by option**!',
        hi: 'तार्किक रूप से चंडीगढ़ पंजाब व हरियाणा की साझा राजधानी है, पर मानक परीक्षा विकल्पों में वह आकृति न होने पर **3-वृत्त शृंखला (पैटर्न D)** `(पंजाब) ∩ (चंडीगढ़) ∩ (हरियाणा)` विकल्प के आधार पर चुनी जाती है!',
      },
    },
    {
      title: {
        en: 'Missing "Only" Word in Polygon & Pass/Fail Questions',
        hi: 'आकृति व पास/फेल प्रश्नों में "केवल (Only)" शब्द का न होना',
      },
      detail: {
        en: '`"How many Engineers are Doctors?"` (`1 + 2 = 3`) INCLUDES those who are also Architects (`2`), whereas `"How many Engineers are ONLY Doctors?"` (`1`) excludes Architects! Same in Pass/Fail: `"Passed in M & E"` includes those who passed Physics too!',
        hi: '`"कितने इंजीनियर डॉक्टर हैं?"` (`1 + 2 = 3`) में आर्किटेक्ट (`2`) भी शामिल होते हैं, जबकि `"केवल डॉक्टर"` (`1`) में नहीं! पास/फेल में भी `"M व E में पास"` में भौतिकी पास वाले जुड़ते हैं।',
      },
    },
    {
      title: {
        en: 'Double-Subtraction Error on "Only A & B" Data',
        hi: '"केवल A और B" डेटा से केंद्र दोबारा घटाने की गलती',
      },
      detail: {
        en: 'In 3-circle problems, subtract `(A ∩ B ∩ C)` ONLY from total intersections (`A & B`). If the clue explicitly states **`"Only A & B"`**, that region ALREADY excludes the triple center—never subtract again!',
        hi: '3-वृत्त प्रश्नों में केंद्र (`A ∩ B ∩ C`) केवल सामान्य `A और B` से घटाते हैं। यदि पहले से **`"केवल A और B"`** लिखा हो, तो वह केंद्र को छोड़कर ही दिया है—दोबारा न घटाएँ!',
      },
    },
  ],
  sections: [
    {
      id: 'mod-1-logical-topologies',
      number: '15.1',
      shortLabel: '15.1 10 Patterns',
      pyqTypeId: 'type-1-logical-relations',
      title: {
        en: 'Type 1: Binary Relations & 10-Pattern 3-Element Venn Topologies',
        hi: 'टाइप 1: तीन मूल संबंध व 3-शब्दों के 10 मानक वेन पैटर्न',
      },
      summaryTag: {
        en: 'All (One-Sided) • Some (Two-Sided) • No (Disjoint) • Complete A–J 10-Pattern Taxonomy',
        hi: 'All (एकतरफा) • Some (दोतरफा) • No (अलग) • संपूर्ण 10-पैटर्न वर्गीकरण',
      },
      boardCards: [
        {
          id: 'c1',
          title: {
            en: 'The 3 Fundamental Binary Relations (All / Some / No)',
            hi: 'तीन मूलभूत युग्म संबंध (All / Some / No)',
          },
          formula: 'All (One-sided) → Concentric (⊂)  |  Some (Two-sided) → Intersecting (∩)  |  No → Disjoint (∅)',
          points: [
            {
              en: '**1. `All (सभी)` — One-Sided (`एकतरफा`) → Concentric Circles**: Inner set lies completely inside outer set (`X ⊂ Y`). *Classic examples*: `(Mangoes, Fruits)`, `(Men, Brother)`, `(Vehicles, Cars)`, `(Chairs, Furniture)`, `(Women, Sister)`, `(Wives, Mothers)`, `(India, Delhi)`, `(Student, Class)`, `(Dr., Hospital)`.',
              hi: '**1. `सभी (All)` — एकतरफा → संकेंद्रीय वृत्त**: छोटा समुच्चय बड़े के भीतर (`X ⊂ Y`)। *उदाहरण*: `(आम, फल)`, `(पुरुष, भाई)`, `(वाहन, कार)`, `(कुर्सी, फर्नीचर)`, `(महिला, बहन)`, `(पत्नी, माँ)`, `(भारत, दिल्ली)`, `(छात्र, कक्षा)`, `(डॉक्टर, अस्पताल)`।',
            },
            {
              en: '**2. `Some (कुछ)` — Two-Sided (`दोतरफा`) → Intersecting Circles**: Partial mutual overlap (`X ∩ Y`). *Classic examples*: `(Women, Dr.)`, `(Teacher, Men)`, `(Student, Boys)`, `(Engineer, Teachers)`, `(Brother, Husband)`.',
              hi: '**2. `कुछ (Some)` — दोतरफा → कटते हुए वृत्त**: आंशिक साझा भाग (`X ∩ Y`)। *उदाहरण*: `(महिला, डॉक्टर)`, `(शिक्षक, पुरुष)`, `(छात्र, लड़के)`, `(इंजीनियर, शिक्षक)`, `(भाई, पति)`।',
            },
            {
              en: '**3. `No (कोई नहीं)` → Disjoint Circles**: Zero overlap (`X ∩ Y = ∅`). *Classic examples*: `(Chairs, Tables)`, `(Mangoes, Apples)`, `(Husband, Wives)`, `(Car, Bus)`, `(Copy, Pen)`, `(Book, Copy)`, and **Distinct Proper Names** `(Ram, Shyam)`.',
              hi: '**3. `कोई नहीं (No)` → पूर्णतः अलग वृत्त**: कोई मिलान नहीं (`X ∩ Y = ∅`)। *उदाहरण*: `(कुर्सी, मेज)`, `(आम, सेब)`, `(पति, पत्नी)`, `(कार, बस)`, `(कॉपी, पेन)`, `(किताब, कॉपी)`, तथा **अलग व्यक्तिवाचक नाम** `(राम, श्याम)`।',
            },
          ],
          trap: {
            en: 'Always verify biological/factual classification first: e.g., `Bull` is strictly herbivorous (`No Bull is Carnivorous`), `Whale` is a Mammal (not Fish), and `Punjab, Chandigarh, Haryana` takes the Chain `(D)` by exam option when shared-overlap figures are absent.',
            hi: 'हमेशा वास्तविक वर्गीकरण जाँचें: `सांड` पूर्णतः शाकाहारी है (`कोई सांड मांसाहारी नहीं`), `व्हेल` स्तनधारी है (मछली नहीं), तथा `पंजाब, चंडीगढ़, हरियाणा` में विकल्प न होने पर **शृंखला (D)** चुना जाता है।',
          },
        },
        {
          id: 'c2',
          title: {
            en: 'Complete 10-Pattern Taxonomy for 3-Element Venn Diagrams (Patterns A–J)',
            hi: '3-तत्व वेन आरेख का संपूर्ण 10-पैटर्न वर्गीकरण (पैटर्न A–J)',
          },
          points: [
            {
              en: '**(A) `All, All, All`** → 3 concentric circles (`X ⊂ Y ⊂ Z`): `India, Jaipur, Rajasthan` | `Women, Wives, Mothers` | `Carrot, Food, Vegetables`.',
              hi: '**(A) `All, All, All`** → 3 संकेंद्रीय वृत्त (`X ⊂ Y ⊂ Z`): `भारत, जयपुर, राजस्थान` | `महिला, पत्नी, माँ` | `गाजर, भोजन, सब्जियाँ`।',
            },
            {
              en: '**(B) `No, No, No`** → 3 mutually disjoint circles: `Shirt, Tie, Pant` | `Car, Bus, Plane` | `Sun, Earth, Moon` | `Bus, Trains, Car`.',
              hi: '**(B) `No, No, No`** → 3 पूर्णतः अलग वृत्त: `शर्ट, टाई, पैंट` | `कार, बस, हवाई जहाज` | `सूर्य, पृथ्वी, चंद्रमा`।',
            },
            {
              en: '**(C) `Some, Some, Some`** → 3 mutually intersecting circles (clover): `Females, Doctors, Patients` | `Tennis Fans, Cricket Players, Students`.',
              hi: '**(C) `Some, Some, Some`** → 3 परस्पर कटते वृत्त: `महिलाएँ, डॉक्टर, मरीज` | `टेनिस प्रशंसक, क्रिकेट खिलाड़ी, छात्र`।',
            },
            {
              en: '**(D) `Some, Some, No`** → 3-circle Chain (ends disjoint, each overlaps middle): `Cats, Dogs, Pets` | `Engineer, Teachers, Women` | `Smokers, Men, Non-smokers` | `Teachers, Male, Female` | `Truck, Ship, Goods`.',
              hi: '**(D) `Some, Some, No`** → 3-वृत्त शृंखला (सिरे अलग, दोनों बीच से कटें): `बिल्लियाँ, कुत्ते, पालतू` | `इंजीनियर, शिक्षक, महिलाएँ` | `धूम्रपान करने वाले, पुरुष, गैर-धूम्रपान` | `ट्रक, जहाज, सामान`।',
            },
            {
              en: '**(E) `No, All, All`** → 1 large outer circle enclosing 2 disjoint inner circles: `Husband, Wife, Family` | `Rains, Lakes, Water` | `Grains, Pulse, Wheat` | `Planet, Earth, Mars` | `Class, Teacher, Student`.',
              hi: '**(E) `No, All, All`** → 1 बड़े वृत्त में 2 अलग छोटे वृत्त: `पति, पत्नी, परिवार` | `बारिश, झील, पानी` | `अनाज, दाल, गेहूँ` | `ग्रह, पृथ्वी, मंगल` | `कक्षा, शिक्षक, छात्र`।',
            },
            {
              en: '**(F) `All, No, No`** → 1 concentric pair (`X ⊂ Y`) + 1 separate circle (`Z`): `Sun, Star, Moon` | `UP, Lucknow, MP` | `Pigeons, Birds, Vegetables` | `Judge, Thief, Criminal` | `Liquid, Pizza, Milk` | `Reptiles, Lizard, Lion`.',
              hi: '**(F) `All, No, No`** → 1 संकेंद्रीय जोड़ा + 1 अलग वृत्त: `सूर्य, तारा, चंद्रमा` | `यूपी, लखनऊ, एमपी` | `कबूतर, पक्षी, सब्जियाँ` | `जज, चोर, अपराधी` | `द्रव, पिज़्ज़ा, दूध` | `सरीसृप, छिपकली, शेर`।',
            },
            {
              en: '**(G) `All, Some, No`** → `X ⊂ Y` + `Z` overlaps ONLY outer `Y`: `Female, Mothers, Children` | `Women, Sister, Engineer` | `Bull, Animal, Carnivorous`.',
              hi: '**(G) `All, Some, No`** → `X ⊂ Y` + `Z` केवल बाहरी `Y` को काटे: `महिला, माँ, बच्चे` | `महिला, बहन, इंजीनियर` | `सांड, जानवर, मांसाहारी`।',
            },
            {
              en: '**(H) `Some, All, All`** → 1 outer circle enclosing 2 overlapping inner circles: `Brother, Husband, Men` | `Uncle, Rich, Relatives` (in exam key where Rich & Uncle overlap inside Relatives).',
              hi: '**(H) `Some, All, All`** → 1 बड़े वृत्त में 2 आपस में कटते छोटे वृत्त: `भाई, पति, पुरुष` | `चाचा, अमीर, रिश्तेदार` (परीक्षा पैटर्न अनुसार)।',
            },
            {
              en: '**(I) `All, Some, Some`** → `X ⊂ Y` + `Z` overlaps BOTH `X` & `Y` | **(J) `Some, No, No`** → 2 overlapping circles + 1 completely separate circle.',
              hi: '**(I) `All, Some, Some`** → `X ⊂ Y` + `Z` दोनों `X` व `Y` को काटे | **(J) `Some, No, No`** → 2 कटते वृत्त + 1 पूर्णतः अलग वृत्त।',
            },
          ],
        },
      ],
    },
    {
      id: 'mod-2-geometric-overlaps',
      number: '15.2',
      shortLabel: '15.2 Polygon Puzzles',
      pyqTypeId: 'type-2-geometric-puzzles',
      title: {
        en: 'Type 2A: Geometric / Figure-Based Quantitative Venn Puzzles',
        hi: 'टाइप 2A: ज्यामितीय आकृति (त्रिभुज / वृत्त / वर्ग) आधारित वेन पहेलियाँ',
      },
      summaryTag: {
        en: '5 Golden Reading Rules • "Only A" vs "A that are B" • "A not B" • Multi-Shape Exclusion',
        hi: '5 सुनहरे पठन नियम • "केवल A" बनाम "A जो B हैं" • "A जो B नहीं" • बहु-आकृति बहिष्करण',
      },
      boardCards: [
        {
          id: 'c3',
          title: {
            en: '5 Golden Rules for Interpreting Overlapping Polygons',
            hi: 'परस्पर कटते बहुभुजों (आकृतियों) को पढ़ने के 5 सुनहरे नियम',
          },
          formula: 'No "Only" → Sum ALL regions in A ∩ B  |  "Only" / "Not" → Exclude remaining shapes strictly',
          points: [
            {
              en: '**Rule 1 (`"Only A"`)**: Number inside shape `A` that lies **outside ALL other shapes**.',
              hi: '**नियम 1 (`"केवल A"`)**: आकार `A` के अंदर की वह संख्या जो **बाकी सभी आकारों से बाहर** हो।',
            },
            {
              en: '**Rule 2 (`"A that are B"` — WITHOUT `"only"`)**: Sum of **ALL** numbers inside the intersection `A ∩ B` (whether inside a 3rd or 4th shape or not!).',
              hi: '**नियम 2 (`"A जो B हैं"` — बिना `"केवल"` शब्द के)**: `A ∩ B` के भीतर आने वाली **सभी** संख्याओं का योग (भले ही वे तीसरे/चौथे आकार में भी हों!)।',
            },
            {
              en: '**Rule 3 (`"A that are ONLY B"`)**: Number inside `A ∩ B` that lies **strictly outside all remaining shapes**.',
              hi: '**नियम 3 (`"A जो केवल B हैं"`)**: `A ∩ B` का वह हिस्सा जो **शेष सभी आकारों से पूर्णतः बाहर** हो।',
            },
            {
              en: '**Rule 4 (`"A that are not B"`)**: Sum of all numbers inside shape `A` that lie **outside shape `B`**.',
              hi: '**नियम 4 (`"A जो B नहीं हैं"`)**: आकार `A` के अंदर की उन सभी संख्याओं का योग जो **`B` से बाहर** हों।',
            },
            {
              en: '**Rule 5 (`"Total A"`)**: Sum of **every single number** anywhere within the boundary of shape `A`.',
              hi: '**नियम 5 (`"कुल A"`)**: आकार `A` की सीमा के भीतर मौजूद **हर एक संख्या** का कुल योग।',
            },
          ],
          example: {
            title: {
              en: '3-Shape Drill: Triangle (Er.: 10, 1, 2, 4), Circle (Dr.: 15, 1, 2, 3), Square (Ar.: 20, 4, 2, 3)',
              hi: '3-आकृति अभ्यास: त्रिभुज (Er.: 10, 1, 2, 4), वृत्त (Dr.: 15, 1, 2, 3), वर्ग (Ar.: 20, 4, 2, 3)',
            },
            basic: {
              en: '• Engineers that are ONLY Doctors = `1` (Er. ∩ Dr. excluding Ar.).\n• Engineers that are Doctors = `1 + 2 = 3` (all of Er. ∩ Dr.).\n• Engineers NOT Doctors = `10 + 4 = 14` (Er. outside Dr.).',
              hi: '• इंजीनियर जो केवल डॉक्टर हैं = `1` (वर्ग Ar. से बाहर)।\n• इंजीनियर जो डॉक्टर हैं = `1 + 2 = 3` (क्योंकि "केवल" नहीं लिखा)।\n• इंजीनियर जो डॉक्टर नहीं = `10 + 4 = 14` (वृत्त Dr. से बाहर)।',
            },
            smart: {
              en: '• Only Er. = `10` | Only Dr. = `15` | Only Ar. = `20`.\n• Total Er. = `10 + 1 + 2 + 4 = 17`.\n• Total Dr. = `15 + 1 + 2 + 3 = 21`.',
              hi: '• केवल Er. = `10` | केवल Dr. = `15` | केवल Ar. = `20`।\n• कुल Er. = `10 + 1 + 2 + 4 = 17`।\n• कुल Dr. = `15 + 1 + 2 + 3 = 21`।',
            },
          },
        },
      ],
    },
    {
      id: 'mod-3-quantitative-2-3-sets',
      number: '15.3',
      shortLabel: '15.3 2 & 3 Sets',
      pyqTypeId: 'type-3-quantitative-sets',
      title: {
        en: 'Type 2B: Quantitative 2-Circle & 3-Circle Set-Theory Problems',
        hi: 'टाइप 2B: 2-वृत्त व 3-वृत्त संख्यात्मक समुच्चय (Set-Theory) प्रश्न',
      },
      summaryTag: {
        en: 'Center-Outwards Filling • "Only" vs Non-"Only" Subtraction • Union & At-Least-2 Formulas',
        hi: 'केंद्र-से-बाहर भराई • "Only" अपवाद • कुल संघ व कम-से-कम-2 सूत्र',
      },
      boardCards: [
        {
          id: 'c4',
          title: {
            en: 'Golden Center-Outwards Strategy & Core 2-Circle / 3-Circle Formulas',
            hi: 'केंद्र-से-बाहर भराई विधि व 2-वृत्त / 3-वृत्त सूत्र',
          },
          formula: '2-Set: Both = n(A)+n(B)−Total  |  3-Set Union = n(A) + Only B + Only(B∩C) + Only C',
          points: [
            {
              en: '**Step-by-Step Center-Outwards Fill**: Always draw intersecting (`Some`) circles and fill in strict order: **(1)** Fill triple center `A ∩ B ∩ C` first; **(2)** Fill `Only(A∩B) = (A∩B) − (A∩B∩C)` — **EXCEPT** if the clue already says **`"Only A & B"`** (write directly without subtracting!); **(3)** Subtract inner regions from `n(A)`, `n(B)`, `n(C)` to get `Only A`, `Only B`, `Only C`.',
              hi: '**केंद्र-से-बाहर भराई क्रम**: हमेशा परस्पर कटते वृत्त बनाएँ: **(1)** पहले तीनों का केंद्र `A ∩ B ∩ C` भरें; **(2)** फिर `Only(A∩B) = (A∩B) − (तीनों)` — **अपवाद**: यदि `"केवल A और B"` दिया हो तो केंद्र न घटाएँ!; **(3)** फिर `n(A)`, `n(B)`, `n(C)` में से भीतरी मान घटाकर `Only A`, `Only B`, `Only C` निकालें।',
            },
            {
              en: '**2-Circle Formulas** (when every member belongs to A or B): `n(A ∩ B) = n(A) + n(B) − Total` | `Only A = n(A) − n(A ∩ B)` | `Total = Only A + (A ∩ B) + Only B`.',
              hi: '**2-वृत्त सूत्र** (जब हर सदस्य A या B में हो): `दोनों (A∩B) = n(A) + n(B) − कुल` | `केवल A = n(A) − n(A∩B)` | `कुल = केवल A + (A∩B) + केवल B`।',
            },
            {
              en: '**3-Circle Fast Shortcuts**: `Total Active (Union) = n(A) + Only B + Only(B ∩ C) + Only C` (take ONE complete circle `n(A)` and add just the 3 remaining outer slices outside `A`!). `At least two = Only(A∩B) + Only(B∩C) + Only(C∩A) + (A∩B∩C)`.',
              hi: '**3-वृत्त त्वरित सूत्र**: `कुल यूनियन = n(A) + केवल B + केवल(B∩C) + केवल C` (पूरा एक वृत्त `n(A)` लेकर सिर्फ बाहर बचे 3 हिस्से जोड़ें!)। `कम से कम दो = Only(A∩B) + Only(B∩C) + Only(C∩A) + (A∩B∩C)`।',
            },
          ],
        },
      ],
    },
    {
      id: 'mod-4-pass-fail-complements',
      number: '15.4',
      shortLabel: '15.4 Pass / Fail',
      pyqTypeId: 'type-4-pass-fail',
      title: {
        en: 'Type 2C: Pass / Fail 8-Combination Equivalence & Complement Traps',
        hi: 'टाइप 2C: पास / फेल 8-संयोजन समतुल्यता व पूरक (Complement) जाल',
      },
      summaryTag: {
        en: 'Passed ONLY in E&H ≡ Failed ONLY in M • Passed/Failed in All 3 • "Without Only" 2-Case Sum',
        hi: 'केवल E&H में पास ≡ केवल M में फेल • तीनों में पास/फेल • बिना "केवल" वाला 2-केस जोड़',
      },
      boardCards: [
        {
          id: 'c5',
          title: {
            en: 'Pass / Fail Complement Rules & Critical "Without Only" Trap',
            hi: 'पास / फेल पूरक नियम व बिना "केवल (Only)" वाला बड़ा जाल',
          },
          formula: 'Failed All 3 = Total − Total Passed  |  Passed in X = Total − Failed in X',
          points: [
            {
              en: '**Dual Meaning of Every Region**: Plot ONE consistent diagram (either all **Passed** circles or all **Failed** circles). In a 3-subject `(E, H, M)` diagram: `Passed ONLY in E & H` ≡ `Failed ONLY in Maths`, and `Passed ONLY in E` ≡ `Failed ONLY in H & M`!',
              hi: '**प्रत्येक क्षेत्र का दोहरा अर्थ**: पूरा आरेख एक ही पैमाने पर बनाएँ (या तो **पास** या **फेल**)। 3 विषयों `(E, H, M)` में: `केवल E व H में पास` ≡ `केवल गणित में फेल`, और `केवल E में पास` ≡ `केवल H व M में फेल`!',
            },
            {
              en: '**3 Complement Shortcuts**: `Failed in All 3 = Total Students − Total Passed (Union)` | `Passed in All 3 = Total Students − Total Failed (Union)` | `Passed in Subject X = Total Students − Failed in Subject X` (instant 1-step subtraction!).',
              hi: '**3 पूरक शॉर्टकट**: `तीनों में फेल = कुल − कुल पास` | `तीनों में पास = कुल − कुल फेल` | `विषय X में पास = कुल − विषय X में फेल` (1-स्टेप घटाव!)।',
            },
            {
              en: '**Critical `"Without Only"` Trap**: `"Passed in Math and English"` (NO `"only"`) combines **2 cases**: `(Pass M, Pass E, Fail Phy)` **+** `(Pass M, Pass E, Pass Phy)`! Only `"Passed ONLY in Math and English"` takes the single 2-subject slice.',
              hi: '**`"बिना केवल"` वाला बड़ा जाल**: `"गणित व अंग्रेजी में पास"` (बिना `"केवल"`) में **2 केस** जुड़ते हैं: `(केवल M व E में पास)` **+** `(तीनों M, E, Phy में पास)`!',
            },
          ],
        },
      ],
    },
  ],
  typeWiseGroups: [
    {
      typeId: 'type-1-logical-relations',
      typeNumber: 1,
      title: {
        en: 'Type 2A: Logical 3-Element Relationship Venn Diagrams',
        hi: 'टाइप 2A: 3-शब्द तार्किक संबंध आधारित वेन आरेख',
      },
      conceptHint: {
        en: 'Test all 3 pairs (A↔B, B↔C, A↔C) using All (⊂), Some (∩), No (∅) and factual taxonomy.',
        hi: 'तीनों जोड़ों पर All (⊂), Some (∩), No (∅) तथा वास्तविक वर्गीकरण की जाँच करें।',
      },
      questionIds: ['q1', 'q2', 'q3'],
    },
    {
      typeId: 'type-2-geometric-puzzles',
      typeNumber: 2,
      title: {
        en: 'Type 2B: Geometric Figure-Based Quantitative Venn Puzzles',
        hi: 'टाइप 2B: ज्यामितीय आकृति आधारित संख्यात्मक वेन पहेलियाँ',
      },
      conceptHint: {
        en: 'Include 3rd/4th shape intersections when "only" or "not" is absent; exclude strictly when present.',
        hi: 'यदि "केवल" या "नहीं" न हो तो तीसरे/चौथे आकार का साझा भाग भी जोड़ें।',
      },
      questionIds: ['q4', 'q5', 'q6'],
    },
    {
      typeId: 'type-3-quantitative-sets',
      typeNumber: 3,
      title: {
        en: 'Type 2C: Quantitative 2-Circle & 3-Circle Survey Problems',
        hi: 'टाइप 2C: 2-वृत्त व 3-वृत्त संख्यात्मक सर्वेक्षण प्रश्न',
      },
      conceptHint: {
        en: '2-circle Both = n(A)+n(B)−Total; 3-circle fills innermost A∩B∩C first then outwards.',
        hi: '2-वृत्त दोनों = n(A)+n(B)−कुल; 3-वृत्त में पहले केंद्र भरकर बाहर की ओर घटें।',
      },
      questionIds: ['q7', 'q8'],
    },
    {
      typeId: 'type-4-pass-fail',
      typeNumber: 4,
      title: {
        en: 'Type 2D: Pass / Fail & Complement 3-Circle Problems',
        hi: 'टाइप 2D: पास / फेल व पूरक 3-वृत्त प्रश्न',
      },
      conceptHint: {
        en: 'Convert Pass↔Fail via 8-region complements; watch "Only" vs non-"Only" phrasing.',
        hi: '8-क्षेत्र पूरक तालिका से पास↔फेल बदलें; "केवल" शब्द पर विशेष ध्यान दें।',
      },
      questionIds: ['q9', 'q10'],
    },
  ],
  pyqBank: [
    {
      id: 'q1',
      examTag: 'Concept Type 2A • Pattern G (All + Some + No)',
      level: 'level1_basic',
      question: {
        en: 'Which Venn diagram best represents the relationship among:\nBull, Animal, Carnivorous',
        hi: 'निम्न के बीच संबंध दर्शाने वाला सबसे उपयुक्त वेन आरेख कौन-सा है:\nसांड (Bull), जानवर (Animal), मांसाहारी (Carnivorous)',
      },
      options: {
        en: [
          'Two concentric circles with a third circle overlapping both inner and outer circles',
          'One large outer circle enclosing two overlapping inner circles',
          'Three mutually intersecting circles',
          'Two concentric circles with a third circle overlapping ONLY the outer circle',
        ],
        hi: [
          'दो संकेंद्रीय वृत्त और तीसरा वृत्त दोनों (भीतरी व बाहरी) वृत्तों को काटता है',
          'एक बड़ा बाहरी वृत्त जिसके भीतर दो आपस में कटते छोटे वृत्त हों',
          'तीन परस्पर एक-दूसरे को काटते वृत्त',
          'दो संकेंद्रीय वृत्त और तीसरा वृत्त केवल बाहरी वृत्त को काटता है',
        ],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Type 2A • Pattern G (All, Some, No)', hi: 'टाइप 2A • पैटर्न G (All, Some, No)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Pairwise Classification', hi: 'विधि 1: युग्म वर्गीकरण' },
            steps: {
              en: '• `Bull` ↔ `Animal`: **All** Bulls are Animals (`Bull ⊂ Animal`).\n• `Bull` ↔ `Carnivorous`: **No** Bull is Carnivorous (bulls are strictly herbivorous).\n• `Animal` ↔ `Carnivorous`: **Some** Animals are Carnivorous.',
              hi: '• `सांड` ↔ `जानवर`: **सभी** सांड जानवर हैं (`सांड ⊂ जानवर`)।\n• `सांड` ↔ `मांसाहारी`: **कोई भी** सांड मांसाहारी नहीं (शाकाहारी है)।\n• `जानवर` ↔ `मांसाहारी`: **कुछ** जानवर मांसाहारी हैं।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 10-Pattern Match', hi: 'विधि 2: 10-पैटर्न मिलान' },
            steps: {
              en: 'Triplet `(All, No, Some)` maps uniquely to **Pattern (G)**: outer circle `Animal` encloses `Bull` completely, while `Carnivorous` overlaps ONLY `Animal` without touching `Bull` → ==Option D==.',
              hi: 'संबंध त्रिक `(All, No, Some)` सीधे **पैटर्न (G)** है: बाहरी वृत्त `जानवर` के भीतर `सांड`, और `मांसाहारी` केवल `जानवर` को काटेगा, `सांड` को नहीं → ==विकल्प D==।',
            },
          },
        ],
      },
    },
    {
      id: 'q2',
      examTag: 'Concept Type 2A • Pattern D Chain (Some + Some + No)',
      level: 'level1_basic',
      question: {
        en: 'Which Venn diagram best represents the relationship among:\nTruck, Ship, Goods',
        hi: 'निम्न के बीच संबंध दर्शाने वाला सबसे उपयुक्त वेन आरेख कौन-सा है:\nट्रक (Truck), जहाज (Ship), सामान (Goods)',
      },
      options: {
        en: [
          'Two concentric circles with one separate circle',
          'Three concentric circles',
          'Three circles in a chain: middle overlapping both ends, ends disjoint',
          'Three completely disjoint circles',
        ],
        hi: [
          'दो संकेंद्रीय वृत्त तथा एक पूर्णतः अलग वृत्त',
          'तीन संकेंद्रीय वृत्त',
          'शृंखला में तीन वृत्त: बीच वाला दोनों सिरों को काटे, दोनों सिरे आपस में अलग हों',
          'तीन पूर्णतः अलग-अलग वृत्त',
        ],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 2A • Pattern D Chain', hi: 'टाइप 2A • पैटर्न D शृंखला' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Pairwise Classification', hi: 'विधि 1: युग्म वर्गीकरण' },
            steps: {
              en: '• `Truck` ↔ `Ship`: **No** Truck is a Ship (road vs water vehicle).\n• `Truck` ↔ `Goods`: **Some** (some trucks carry goods; some goods move by truck).\n• `Ship` ↔ `Goods`: **Some** (some ships carry goods; some goods move by ship).',
              hi: '• `ट्रक` ↔ `जहाज`: **कोई नहीं** (सड़क बनाम जल वाहन)।\n• `ट्रक` ↔ `सामान`: **कुछ** (कुछ ट्रक सामान ले जाते हैं)।\n• `जहाज` ↔ `सामान`: **कुछ** (कुछ जहाज सामान ले जाते हैं)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 10-Pattern Match', hi: 'विधि 2: 10-पैटर्न मिलान' },
            steps: {
              en: 'Triplet `(No, Some, Some)` maps directly to **Pattern (D) Chain**: left `Truck` overlaps middle `Goods`, right `Ship` overlaps middle `Goods`, and `Truck` & `Ship` do not touch → ==Option C==.',
              hi: 'त्रिक `(No, Some, Some)` = **पैटर्न (D) शृंखला**: `ट्रक` व `जहाज` अलग रहते हुए बीच के `सामान` वृत्त को काटेंगे → ==विकल्प C==।',
            },
          },
        ],
      },
    },
    {
      id: 'q3',
      examTag: 'Concept Type 2A • Pattern E (All + All + No)',
      level: 'level1_basic',
      question: {
        en: 'Which Venn diagram best represents the relationship among:\nPlanet, Earth, Mars',
        hi: 'निम्न के बीच संबंध दर्शाने वाला सबसे उपयुक्त वेन आरेख कौन-सा है:\nग्रह (Planet), पृथ्वी (Earth), मंगल (Mars)',
      },
      options: {
        en: [
          'Three concentric circles',
          'Three disjoint circles',
          'One large circle enclosing two separate inner circles',
          'Three mutually intersecting circles',
        ],
        hi: [
          'तीन संकेंद्रीय वृत्त',
          'तीन पूर्णतः अलग वृत्त',
          'एक बड़े वृत्त के भीतर दो अलग-अलग छोटे वृत्त',
          'तीन परस्पर कटते हुए वृत्त',
        ],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 2A • Pattern E (No, All, All)', hi: 'टाइप 2A • पैटर्न E (No, All, All)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Pairwise Classification', hi: 'विधि 1: युग्म वर्गीकरण' },
            steps: {
              en: '• `Earth` ↔ `Planet`: **All** (Earth is a Planet).\n• `Mars` ↔ `Planet`: **All** (Mars is a Planet).\n• `Earth` ↔ `Mars`: **No** (two distinct planets).',
              hi: '• `पृथ्वी` ↔ `ग्रह`: **सभी** (`पृथ्वी ⊂ ग्रह`)।\n• `मंगल` ↔ `ग्रह`: **सभी** (`मंगल ⊂ ग्रह`)।\n• `पृथ्वी` ↔ `मंगल`: **कोई नहीं** (दो भिन्न ग्रह)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 10-Pattern Match', hi: 'विधि 2: 10-पैटर्न मिलान' },
            steps: {
              en: 'Triplet `(All, All, No)` maps to **Pattern (E)**: one outer circle `Planet` enclosing two completely separate inner circles `Earth` and `Mars` → ==Option C==.',
              hi: 'त्रिक `(All, All, No)` = **पैटर्न (E)**: बाहरी `ग्रह` वृत्त के अंदर दो अलग छोटे वृत्त `पृथ्वी` व `मंगल` → ==विकल्प C==।',
            },
          },
        ],
      },
    },
    {
      id: 'q4',
      examTag: 'Concept Type 2B • 3-Shape "Without Only" Rule',
      level: 'level2_mod',
      question: {
        en: 'In a 3-shape diagram:\n• Triangle (Engineers): `10` (Er. only), `1` (Er.∩Dr. only), `2` (Er.∩Dr.∩Ar.), `4` (Er.∩Ar. only)\n• Circle (Doctors) also contains `15` (Dr. only) and `3` (Dr.∩Ar. only)\n• Square (Architects) also contains `20` (Ar. only)\n\nHow many Engineers are there that are Doctors?',
        hi: 'एक 3-आकृति वेन आरेख में:\n• त्रिभुज (इंजीनियर): `10` (केवल Er.), `1` (केवल Er.∩Dr.), `2` (तीनों Er.∩Dr.∩Ar.), `4` (केवल Er.∩Ar.)\n• वृत्त (डॉक्टर) में इसके अलावा `15` (केवल Dr.) तथा `3` (केवल Dr.∩Ar.) हैं\n• वर्ग (आर्किटेक्ट) में इसके अलावा `20` (केवल Ar.) है\n\nऐसे कितने इंजीनियर हैं जो डॉक्टर हैं?',
      },
      options: {
        en: ['1', '3', '14', '17'],
        hi: ['1', '3', '14', '17'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 2B • 3-Shape Overlap', hi: 'टाइप 2B • 3-आकृति ओवरलैप' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Step-by-Step Region Scan', hi: 'विधि 1: क्षेत्र-वार जाँच' },
            steps: {
              en: 'Find all regions inside **BOTH Triangle (`Er.`) and Circle (`Dr.`)**:\n• `Er. ∩ Dr.` outside Square = `1`.\n• `Er. ∩ Dr. ∩ Ar.` (triple overlap) = `2`.\n• Because the question does NOT say `"only"` or `"not Architects"`, add BOTH: `1 + 2 =` ==3==.',
              hi: '**त्रिभुज (`Er.`) व वृत्त (`Dr.`)** दोनों के भीतर की सभी संख्याएँ देखें:\n• वर्ग से बाहर `Er. ∩ Dr.` = `1`।\n• तीनों का साझा हिस्सा (`Er. ∩ Dr. ∩ Ar.`) = `2`।\n• प्रश्न में `"केवल"` शब्द नहीं है, अतः दोनों जुड़ेंगे: `1 + 2 =` ==3==।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: All Related Sub-Queries', hi: 'विधि 2: सभी संभावित उप-प्रश्न' },
            steps: {
              en: 'Watch exact wording differences:\n• `"Er. that are Doctors"` (no `"only"`) → `1 + 2 =` ==3==.\n• `"Er. that are ONLY Doctors"` → `1`.\n• `"Er. that are NOT Doctors"` → `10 + 4 = 14`.\n• `"Total Er."` → `10 + 1 + 2 + 4 = 17`.',
              hi: 'सटीक शब्दों का अंतर समझें:\n• `"इंजीनियर जो डॉक्टर हैं"` → `1 + 2 =` ==3==।\n• `"इंजीनियर जो केवल डॉक्टर हैं"` → `1`।\n• `"इंजीनियर जो डॉक्टर नहीं हैं"` → `10 + 4 = 14`।\n• `"कुल इंजीनियर"` → `10 + 1 + 2 + 4 = 17`।',
            },
          },
        ],
        trap: {
          en: 'Choosing `1` is the #1 trap—`1` answers `"ONLY Doctors"`, NOT `"Doctors"`!',
          hi: '`1` चुनना सबसे बड़ी गलती है—`1` उत्तर तब होगा जब `"केवल डॉक्टर"` पूछा जाए!',
        },
      },
    },
    {
      id: 'q5',
      examTag: 'Concept Type 2B • 4-Shape Corporate Role Puzzle',
      level: 'level2_mod',
      question: {
        en: 'In a 4-shape diagram (`Circle = Female`, `Square = Tech. Staff`, `Rectangle = MBA`, `Triangle = Executives`):\n• Inside Circle (`Female`): `2` (Female only), `3` (Female∩Tech. Staff only), `10` (Female∩MBA only), `4` (Female∩Tech. Staff∩MBA), `5` (Female∩MBA∩Executives)\n• Outside Circle: `25` (MBA only), `6` (Tech. Staff∩MBA only), `11` (MBA∩Executives only), `15` (Executives only)\n\nHow many Female Executives are there in the company?',
        hi: 'एक 4-आकृति आरेख में (`वृत्त = महिला`, `वर्ग = टेक स्टाफ`, `आयत = MBA`, `त्रिभुज = अधिकारी/Executives`):\n• वृत्त (`महिला`) के भीतर: `2` (केवल महिला), `3` (महिला∩टेक स्टाफ), `10` (महिला∩MBA), `4` (महिला∩टेक स्टाफ∩MBA), `5` (महिला∩MBA∩अधिकारी)\n• वृत्त के बाहर: `25` (केवल MBA), `6` (टेक स्टाफ∩MBA), `11` (MBA∩अधिकारी), `15` (केवल अधिकारी)\n\nकंपनी में कितनी महिला अधिकारी (Female Executives) हैं?',
      },
      options: {
        en: ['4', '5', '9', '11'],
        hi: ['4', '5', '9', '11'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 2B • 4-Shape Intersection', hi: 'टाइप 2B • 4-आकृति साझा क्षेत्र' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Target Shape Filter', hi: 'विधि 1: लक्षित आकार फ़िल्टर' },
            steps: {
              en: 'Identify the intersection of **Circle (`Female`)** and **Triangle (`Executives`)**.\nCheck every region inside `Female`: `2, 3, 10, 4` lie outside Triangle; ONLY **`5`** lies inside BOTH Circle (`Female`) and Triangle (`Executives`).',
              hi: '**वृत्त (`महिला`)** और **त्रिभुज (`अधिकारी`)** का साझा हिस्सा खोजें।\n`महिला` वृत्त में `2, 3, 10, 4` त्रिभुज से बाहर हैं; केवल **`5`** ही दोनों (`महिला` व `अधिकारी`) के अंदर आता है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: MBA Overlap Check', hi: 'विधि 2: MBA जाल जाँच' },
            steps: {
              en: 'Note that `5` also lies inside the `MBA` Rectangle, which IS permitted because the question asks for `"Female Executives"` without saying `"not MBA"` or `"only"` → Answer = ==5==.',
              hi: 'संख्या `5` `MBA` आयत के भी भीतर है, पर प्रश्न में `"MBA नहीं"` या `"केवल"` नहीं लिखा, अतः यह मान्य है → उत्तर = ==5==।',
            },
          },
        ],
      },
    },
    {
      id: 'q6',
      examTag: 'Concept Type 2B • 4-Shape Exclusion Puzzle',
      level: 'level2_mod',
      question: {
        en: 'In a 4-shape diagram (`Rectangle = Boys`, `Triangle = Educated`, `Circle = Dancers`, `Small Rect = Unemployed`):\n• Inside `Boys`: `3` (Boys only), `3` (Boys∩Educated outside Dancers & Unemployed), `1` (Boys∩Educated∩Dancers)\n• Remaining `Educated`: `5` (Educated only), `4` (Educated∩Dancers outside Boys)\n• Remaining `Dancers` / `Unemployed`: `7` (Dancers only), `8` (Dancers∩Unemployed)\n\nHow many Educated Boys are there that are NOT Dancers?',
        hi: 'एक 4-आकृति आरेख में (`आयत = लड़के`, `त्रिभुज = शिक्षित`, `वृत्त = डांसर`, `छोटा आयत = बेरोजगार`):\n• `लड़के` में: `3` (केवल लड़के), `3` (लड़के∩शिक्षित, डांसर व बेरोजगार से बाहर), `1` (लड़के∩शिक्षित∩डांसर)\n• शेष `शिक्षित` में: `5` (केवल शिक्षित), `4` (शिक्षित∩डांसर, लड़कों से बाहर)\n• शेष `डांसर/बेरोजगार` में: `7` (केवल डांसर), `8` (डांसर∩बेरोजगार)\n\nऐसे कितने शिक्षित लड़के हैं जो डांसर नहीं हैं?',
      },
      options: {
        en: ['1', '3', '4', '8'],
        hi: ['1', '3', '4', '8'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 2B • Exclusion Filter', hi: 'टाइप 2B • बहिष्करण फ़िल्टर' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Intersection Minus Excluded Circle', hi: 'विधि 1: साझा क्षेत्र से बहिष्कृत वृत्त घटाएँ' },
            steps: {
              en: '• Step 1: Intersection `Boys (Rectangle) ∩ Educated (Triangle)` contains `3` and `1`.\n• Step 2: Exclude every region inside `Dancers (Circle)` → removes `1`, leaving ==3==.',
              hi: '• चरण 1: `लड़के ∩ शिक्षित` के भीतर `3` और `1` हैं।\n• चरण 2: `डांसर (वृत्त)` वाला हिस्सा `1` हटा दें → शेष ==3==।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Direct Rule 4 Check', hi: 'विधि 2: सीधा नियम 4 जाँच' },
            steps: {
              en: 'Look for `(Boys ∩ Educated) \\ Dancers`: strictly inside Rectangle + Triangle and outside Circle = ==3==.',
              hi: 'सीधे `(लड़के ∩ शिक्षित)` का वह भाग चुनें जो `डांसर` वृत्त से बाहर है = ==3==।',
            },
          },
        ],
      },
    },
    {
      id: 'q7',
      examTag: 'Concept Type 2C • 2-Circle Survey',
      level: 'level1_basic',
      question: {
        en: 'In a survey of 500 students (all taking at least one subject), 300 take Hindi and 400 take English. Find:\n(i) Both Hindi & English, (ii) Only Hindi, (iii) Only English.',
        hi: '500 छात्रों के सर्वेक्षण में (सभी कम से कम एक विषय लेते हैं), 300 हिंदी और 400 अंग्रेजी लेते हैं। ज्ञात करें:\n(i) हिंदी और अंग्रेजी दोनों, (ii) केवल हिंदी, (iii) केवल अंग्रेजी।',
      },
      options: {
        en: ['200, 200, 100', '100, 200, 200', '200, 100, 200', '150, 150, 200'],
        hi: ['200, 200, 100', '100, 200, 200', '200, 100, 200', '150, 150, 200'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 2C • 2-Circle Overlap', hi: 'टाइप 2C • 2-वृत्त ओवरलैप' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Overlapping 2-Circle Fill', hi: 'विधि 1: 2-वृत्त चित्र भराई' },
            steps: {
              en: 'Draw 2 overlapping circles `H = 300` and `E = 400`.\n• Extra sum over 500 goes into middle lens (`Both`) = `(300 + 400) − 500 = 200`.\n• Left crescent (`Only H`) = `300 − 200 = 100`.\n• Right crescent (`Only E`) = `400 − 200 = 200`.',
              hi: '2 कटते वृत्त `H = 300` व `E = 400` बनाएँ।\n• कुल 500 से अधिक हिस्सा बीच में जाएगा = `(300 + 400) − 500 = 200`।\n• `केवल हिंदी` = `300 − 200 = 100` व `केवल अंग्रेजी` = `400 − 200 = 200`।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Formula Check', hi: 'विधि 2: सूत्र शॉर्टकट' },
            steps: {
              en: '`Both = n(H) + n(E) − Total = 700 − 500 =` ==200==.\n`Only H = 300 − 200 =` ==100==; `Only E = 400 − 200 =` ==200==. Verify sum: `100 + 200 + 200 = 500 ✓`.',
              hi: '`दोनों = 300 + 400 − 500 =` ==200==।\n`केवल H = 100`, `केवल E = 200`। योग जाँच: `100 + 200 + 200 = 500 ✓`।',
            },
          },
        ],
      },
    },
    {
      id: 'q8',
      examTag: 'Concept Type 2C • 3-Circle Center-Outwards Survey',
      level: 'level2_mod',
      question: {
        en: 'In a survey: Maths = 30, English = 50, Reasoning = 80, M & E = 5, E & R = 15, R & M = 10, and E, R & M = 2.\nFind Only R, Only M, Only E, and Total students.',
        hi: 'एक सर्वेक्षण में: Maths = 30, English = 50, Reasoning = 80, M & E = 5, E & R = 15, R & M = 10, तथा तीनों E, R & M = 2 हैं।\nज्ञात करें: Only R, Only M, Only E, और Total छात्र।',
      },
      options: {
        en: [
          'Only R=60, Only M=15, Only E=30, Total=130',
          'Only R=57, Only M=17, Only E=32, Total=132',
          'Only R=57, Only M=15, Only E=32, Total=134',
          'Only R=55, Only M=17, Only E=30, Total=132',
        ],
        hi: [
          'Only R=60, Only M=15, Only E=30, Total=130',
          'Only R=57, Only M=17, Only E=32, Total=132',
          'Only R=57, Only M=15, Only E=32, Total=134',
          'Only R=55, Only M=17, Only E=30, Total=132',
        ],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 2C • 3-Circle Survey', hi: 'टाइप 2C • 3-वृत्त सर्वेक्षण' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Center-Outwards Fill', hi: 'विधि 1: केंद्र-से-बाहर भराई' },
            steps: {
              en: '1. Center (`E & R & M`) = `2`.\n2. Pairwise `"Only"` regions:\n• `Only M & E = 5 − 2 = 3`\n• `Only E & R = 15 − 2 = 13`\n• `Only R & M = 10 − 2 = 8`\n3. Single `"Only"` outer regions:\n• `Only R = 80 − (8 + 2 + 13) =` ==57==\n• `Only M = 30 − (8 + 2 + 3) =` ==17==\n• `Only E = 50 − (13 + 2 + 3) =` ==32==',
              hi: '1. केंद्र (`E, R, M`) = `2`।\n2. दो-विषय `"Only"` हिस्से:\n• `Only M & E = 5 − 2 = 3`, `Only E & R = 15 − 2 = 13`, `Only R & M = 10 − 2 = 8`।\n3. बाहरी `"Only"` हिस्से:\n• `Only R = 80 − 23 =` ==57==, `Only M = 30 − 13 =` ==17==, `Only E = 50 − 18 =` ==32==।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 1-Circle + 3-Slice Union Shortcut', hi: 'विधि 2: 1-वृत्त + 3-हिस्सा योग शॉर्टकट' },
            steps: {
              en: 'Take complete circle `n(R) = 80` and add just the 3 remaining slices outside `R` (`Only M = 17`, `Only M&E = 3`, `Only E = 32`):\n`Total = 80 + 17 + 3 + 32 =` ==132==!',
              hi: 'पूरा वृत्त `n(R) = 80` लें और उसके बाहर बचे सिर्फ 3 हिस्से (`17, 3, 32`) जोड़ें:\n`Total = 80 + 17 + 3 + 32 =` ==132==!',
            },
          },
        ],
      },
    },
    {
      id: 'q9',
      examTag: 'Concept Type 2D • Passed Diagram + Mixed "Only"',
      level: 'level3_hard',
      question: {
        en: 'Out of 700 students:\nPassed in Maths = 200, Eng = 150, Hindi = 300; Passed in M & E = 50, Passed ONLY in E & H = 30, Passed in H & M = 20, Passed in E, H & M = 10.\nFind: (i) Failed in All, (ii) Failed ONLY in Hindi, (iii) Failed ONLY in English, (iv) Failed ONLY in Maths & Hindi.',
        hi: 'कुल 700 छात्रों में से:\nMaths में पास = 200, Eng में पास = 150, Hindi में पास = 300; M & E में पास = 50, केवल E & H में पास = 30, H & M में पास = 20, तीनों E, H & M में पास = 10।\nज्ञात करें: (i) सभी में फेल, (ii) केवल हिंदी में फेल, (iii) केवल अंग्रेजी में फेल, (iv) केवल गणित और हिंदी में फेल।',
      },
      options: {
        en: ['150, 30, 10, 70', '150, 50, 20, 70', '120, 40, 10, 80', '150, 40, 10, 70'],
        hi: ['150, 30, 10, 70', '150, 50, 20, 70', '120, 40, 10, 80', '150, 40, 10, 70'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Type 2D • Passed Venn + Complements', hi: 'टाइप 2D • पास वेन आरेख + पूरक' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Build Passed 3-Circle Diagram', hi: 'विधि 1: पास छात्रों का 3-वृत्त आरेख' },
            steps: {
              en: '• Center (`E, H, M`) = `10`.\n• `Only M & E = 50 − 10 = 40` | `Only E & H = 30` (already `"ONLY"` — do NOT subtract `10`!) | `Only H & M = 20 − 10 = 10`.\n• `Only H = 300 − (30+10+10) = 250` | `Only M = 200 − (10+10+40) = 140` | `Only E = 150 − (30+10+40) = 70`.\n• `Total Passed = 300 + 140 + 40 + 70 = 550`.',
              hi: '• केंद्र = `10`।\n• `Only M & E = 50 − 10 = 40` | `Only E & H = 30` (पहले से `"केवल"` है, `10` न घटाएँ!) | `Only H & M = 20 − 10 = 10`।\n• `Only H = 250`, `Only M = 140`, `Only E = 70`।\n• `कुल पास = 300 + 140 + 40 + 70 = 550`।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Complement Equivalence Table', hi: 'विधि 2: पूरक समतुल्यता तालिका' },
            steps: {
              en: '• (i) `Failed in All = Total − Total Passed = 700 − 550 =` ==150==.\n• (ii) `Failed ONLY in Hindi` ≡ `Passed ONLY in M & E` = ==40==.\n• (iii) `Failed ONLY in English` ≡ `Passed ONLY in H & M` = ==10==.\n• (iv) `Failed ONLY in M & H` ≡ `Passed ONLY in English` = ==70==.',
              hi: '• (i) `तीनों में फेल = 700 − 550 =` ==150==।\n• (ii) `केवल हिंदी में फेल` ≡ `केवल M व E में पास` = ==40==।\n• (iii) `केवल अंग्रेजी में फेल` ≡ `केवल H व M में पास` = ==10==।\n• (iv) `केवल M व H में फेल` ≡ `केवल अंग्रेजी में पास` = ==70==।',
            },
          },
        ],
        trap: {
          en: 'Subtracting `10` from `Only E & H = 30` wrongly turns it into `20` and shifts `Only E` and `Total Passed`. Always respect the word `"ONLY"` in the given clue!',
          hi: '`केवल E & H = 30` से `10` घटाने की भूल न करें—`"केवल"` दिए होने पर `30` ही लिया जाता है!',
        },
      },
    },
    {
      id: 'q10',
      examTag: 'Concept Type 2D • Failed Diagram + "Without Only" Trap',
      level: 'level3_hard',
      question: {
        en: 'Out of 800 students:\nFailed in Maths = 300, Eng = 200, Phy = 200; Failed ONLY in M & E = 50, Failed ONLY in E & P = 60, Failed in P & M = 70, Failed in M, P & E = 5.\nFind: (i) Passed ONLY in Physics, (ii) Passed ONLY in M & E, (iii) Passed in All Subjects, (iv) Passed in Math and English (no "only"), (v) Passed in Physics.',
        hi: 'कुल 800 छात्रों में से:\nMaths में फेल = 300, Eng में फेल = 200, Phy में फेल = 200; केवल M & E में फेल = 50, केवल E & P में फेल = 60, P & M में फेल = 70, तीनों M, P & E में फेल = 5।\nज्ञात करें: (i) केवल भौतिकी में पास, (ii) केवल गणित व अंग्रेजी में पास, (iii) सभी विषयों में पास, (iv) गणित और अंग्रेजी में पास (बिना "केवल"), (v) भौतिकी में पास।',
      },
      options: {
        en: ['50, 65, 285, 70, 600', '60, 70, 285, 355, 580', '50, 70, 285, 355, 600', '50, 70, 290, 355, 600'],
        hi: ['50, 65, 285, 70, 600', '60, 70, 285, 355, 580', '50, 70, 285, 355, 600', '50, 70, 290, 355, 600'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 2D • Failed Venn + Without Only Trap', hi: 'टाइप 2D • फेल वेन + बिना "Only" जाल' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Build Failed 3-Circle Diagram', hi: 'विधि 1: फेल छात्रों का 3-वृत्त आरेख' },
            steps: {
              en: '• Center (`M, P, E`) = `5`.\n• `Only M & E = 50` (given `"only"`); `Only E & P = 60` (given `"only"`); `Only P & M = 70 − 5 = 65`.\n• `Only M = 300 − (50+5+65) = 180` | `Only E = 200 − (50+5+60) = 85` | `Only Phy = 200 − (65+5+60) = 70`.\n• `Total Failed = 300 + 85 + 60 + 70 = 515`.',
              hi: '• केंद्र = `5`।\n• `Only M & E = 50` (केवल दिया है), `Only E & P = 60` (केवल दिया है), `Only P & M = 70 − 5 = 65`।\n• `Only M = 180`, `Only E = 85`, `Only Phy = 70`।\n• `कुल फेल = 300 + 85 + 60 + 70 = 515`।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Complements + Direct Shortcuts', hi: 'विधि 2: पूरक व सीधा शॉर्टकट' },
            steps: {
              en: '• (i) `Passed ONLY in Physics` ≡ `Failed ONLY in M & E` = ==50==.\n• (ii) `Passed ONLY in M & E` ≡ `Failed ONLY in Physics` = ==70==.\n• (iii) `Passed in All 3 = 800 − 515 =` ==285==.\n• (iv) `"Passed in Math & English"` (NO `"only"`): `(P in M, P in E, F in Phy) + (All 3 Passed) = 70 + 285 =` ==355==.\n• (v) `Passed in Physics` = `Total − Failed in Physics = 800 − 200 =` ==600==.',
              hi: '• (i) `केवल भौतिकी में पास` ≡ `केवल M & E में फेल` = ==50==।\n• (ii) `केवल M & E में पास` ≡ `केवल भौतिकी में फेल` = ==70==।\n• (iii) `तीनों में पास = 800 − 515 =` ==285==।\n• (iv) `"गणित व अंग्रेजी में पास"` (बिना `"केवल"`): `70 + 285 =` ==355==।\n• (v) `भौतिकी में पास` = `800 − 200 =` ==600==।',
            },
          },
        ],
        trap: {
          en: 'For `(iv)`, reporting `70` instead of `70 + 285 = 355` misses students who passed all three subjects!',
          hi: '`(iv)` में `70 + 285 = 355` के बजाय केवल `70` लिखने से तीनों विषयों में पास छात्र छूट जाते हैं!',
        },
      },
    },
  ],
  tables: [
    {
      id: 't1',
      title: {
        en: '10-Pattern Taxonomy for 3-Element Logical Venn Diagrams',
        hi: '3-तत्व तार्किक वेन आरेख के 10 मानक पैटर्न',
      },
      headers: {
        en: ['Pattern', '3 Pairwise Relations', 'Visual Geometry', 'Classic Examples'],
        hi: ['पैटर्न', '3 युग्म संबंध', 'आकृति संरचना', 'प्रमुख उदाहरण'],
      },
      rows: [
        [
          { en: '(A)', hi: '(A)' },
          { en: 'All, All, All', hi: 'All, All, All' },
          { en: '3 nested concentric circles (`X ⊂ Y ⊂ Z`)', hi: '3 संकेंद्रीय वृत्त (`X ⊂ Y ⊂ Z`)' },
          { en: 'India, Jaipur, Rajasthan / Women, Wives, Mothers / Carrot, Food, Vegetables', hi: 'भारत, जयपुर, राजस्थान / महिला, पत्नी, माँ / गाजर, भोजन, सब्जियाँ' },
        ],
        [
          { en: '(B)', hi: '(B)' },
          { en: 'No, No, No', hi: 'No, No, No' },
          { en: '3 mutually disjoint circles', hi: '3 पूर्णतः अलग वृत्त' },
          { en: 'Shirt, Tie, Pant / Car, Bus, Plane / Sun, Earth, Moon', hi: 'शर्ट, टाई, पैंट / कार, बस, हवाई जहाज / सूर्य, पृथ्वी, चंद्रमा' },
        ],
        [
          { en: '(C)', hi: '(C)' },
          { en: 'Some, Some, Some', hi: 'Some, Some, Some' },
          { en: '3 mutually intersecting circles (clover)', hi: '3 परस्पर कटते वृत्त' },
          { en: 'Females, Doctors, Patients / Tennis Fans, Cricket Players, Students', hi: 'महिलाएँ, डॉक्टर, मरीज / टेनिस प्रशंसक, क्रिकेट खिलाड़ी, छात्र' },
        ],
        [
          { en: '(D)', hi: '(D)' },
          { en: 'Some, Some, No', hi: 'Some, Some, No' },
          { en: '3-circle Chain (ends disjoint, middle overlaps both)', hi: '3-वृत्त शृंखला (सिरे अलग, बीच वाला दोनों से कटे)' },
          { en: 'Cats, Dogs, Pets / Engineer, Teachers, Women / Truck, Ship, Goods', hi: 'बिल्ली, कुत्ता, पालतू / इंजीनियर, शिक्षक, महिला / ट्रक, जहाज, सामान' },
        ],
        [
          { en: '(E)', hi: '(E)' },
          { en: 'No, All, All', hi: 'No, All, All' },
          { en: '1 outer circle enclosing 2 disjoint inner circles', hi: '1 बड़े वृत्त में 2 अलग छोटे वृत्त' },
          { en: 'Husband, Wife, Family / Planet, Earth, Mars / Class, Teacher, Student', hi: 'पति, पत्नी, परिवार / ग्रह, पृथ्वी, मंगल / कक्षा, शिक्षक, छात्र' },
        ],
        [
          { en: '(F)', hi: '(F)' },
          { en: 'All, No, No', hi: 'All, No, No' },
          { en: '1 concentric pair (`X ⊂ Y`) + 1 separate circle', hi: '1 संकेंद्रीय जोड़ा + 1 अलग वृत्त' },
          { en: 'Sun, Star, Moon / UP, Lucknow, MP / Judge, Thief, Criminal', hi: 'सूर्य, तारा, चंद्रमा / यूपी, लखनऊ, एमपी / जज, चोर, अपराधी' },
        ],
        [
          { en: '(G)', hi: '(G)' },
          { en: 'All, Some, No', hi: 'All, Some, No' },
          { en: '`X ⊂ Y` + `Z` overlaps ONLY `Y`', hi: '`X ⊂ Y` + `Z` केवल `Y` को काटे' },
          { en: 'Bull, Animal, Carnivorous / Female, Mothers, Children / Women, Sister, Engineer', hi: 'सांड, जानवर, मांसाहारी / महिला, माँ, बच्चे / महिला, बहन, इंजीनियर' },
        ],
        [
          { en: '(H)', hi: '(H)' },
          { en: 'Some, All, All', hi: 'Some, All, All' },
          { en: '1 outer circle enclosing 2 overlapping inner circles', hi: '1 बड़े वृत्त में 2 कटते छोटे वृत्त' },
          { en: 'Brother, Husband, Men / Uncle, Rich, Relatives', hi: 'भाई, पति, पुरुष / चाचा, अमीर, रिश्तेदार' },
        ],
        [
          { en: '(I)', hi: '(I)' },
          { en: 'All, Some, Some', hi: 'All, Some, Some' },
          { en: '`X ⊂ Y` + `Z` overlaps BOTH `X` and `Y`', hi: '`X ⊂ Y` + `Z` दोनों `X` व `Y` को काटे' },
          { en: 'Nested sub-class + cross-cutting trait affecting both', hi: 'उपवर्ग + दोनों को काटने वाला गुण' },
        ],
        [
          { en: '(J)', hi: '(J)' },
          { en: 'Some, No, No', hi: 'Some, No, No' },
          { en: '2 overlapping circles + 1 completely disjoint circle', hi: '2 कटते वृत्त + 1 पूर्णतः अलग वृत्त' },
          { en: 'Two overlapping traits + one unrelated class', hi: 'दो साझा गुण + एक असंबंधित वर्ग' },
        ],
      ],
    },
    {
      id: 't2',
      title: {
        en: 'Pass / Fail 8-Combination Equivalence Table (English, Hindi, Maths)',
        hi: 'पास / फेल 8-संयोजन समतुल्यता तालिका (अंग्रेजी, हिंदी, गणित)',
      },
      headers: {
        en: ['#', 'Pattern (E, H, M)', 'Meaning in "Passed" Terms', 'Equivalent Meaning in "Failed" Terms'],
        hi: ['#', 'संयोजन (E, H, M)', '"पास" आरेख में अर्थ', '"फेल" आरेख में समतुल्य अर्थ'],
      },
      rows: [
        [
          { en: '1', hi: '1' },
          { en: '`P, F, F`', hi: '`P, F, F`' },
          { en: 'Passed ONLY in English', hi: 'केवल अंग्रेजी में पास' },
          { en: 'Failed ONLY in Hindi & Maths', hi: 'केवल हिंदी व गणित में फेल' },
        ],
        [
          { en: '2', hi: '2' },
          { en: '`F, P, F`', hi: '`F, P, F`' },
          { en: 'Passed ONLY in Hindi', hi: 'केवल हिंदी में पास' },
          { en: 'Failed ONLY in English & Maths', hi: 'केवल अंग्रेजी व गणित में फेल' },
        ],
        [
          { en: '3', hi: '3' },
          { en: '`F, F, P`', hi: '`F, F, P`' },
          { en: 'Passed ONLY in Maths', hi: 'केवल गणित में पास' },
          { en: 'Failed ONLY in English & Hindi', hi: 'केवल अंग्रेजी व हिंदी में फेल' },
        ],
        [
          { en: '4', hi: '4' },
          { en: '`P, P, F`', hi: '`P, P, F`' },
          { en: 'Passed ONLY in Eng. & Hindi', hi: 'केवल अंग्रेजी व हिंदी में पास' },
          { en: 'Failed ONLY in Maths', hi: 'केवल गणित में फेल' },
        ],
        [
          { en: '5', hi: '5' },
          { en: '`F, P, P`', hi: '`F, P, P`' },
          { en: 'Passed ONLY in Hindi & Maths', hi: 'केवल हिंदी व गणित में पास' },
          { en: 'Failed ONLY in English', hi: 'केवल अंग्रेजी में फेल' },
        ],
        [
          { en: '6', hi: '6' },
          { en: '`P, F, P`', hi: '`P, F, P`' },
          { en: 'Passed ONLY in Eng. & Maths', hi: 'केवल अंग्रेजी व गणित में पास' },
          { en: 'Failed ONLY in Hindi', hi: 'केवल हिंदी में फेल' },
        ],
        [
          { en: '7', hi: '7' },
          { en: '`P, P, P`', hi: '`P, P, P`' },
          { en: 'Passed in All 3 Subjects', hi: 'तीनों विषयों में पास' },
          { en: 'Failed in None (`Total − Total Failed`)', hi: 'किसी में फेल नहीं (`कुल − कुल फेल`)' },
        ],
        [
          { en: '8', hi: '8' },
          { en: '`F, F, F`', hi: '`F, F, F`' },
          { en: 'Failed in All 3 (`Total − Total Passed`)', hi: 'तीनों विषयों में फेल (`कुल − कुल पास`)' },
          { en: 'Complement outside Pass circles', hi: 'पास वृत्तों से बाहर का भाग' },
        ],
      ],
    },
  ],
  flashcards: [
    {
      front: {
        en: 'What is the geometric meaning of "All" (1-sided), "Some" (2-sided), and "No"?',
        hi: '"All" (एकतरफा), "Some" (दोतरफा) और "No" की ज्यामितीय आकृति क्या है?',
      },
      back: {
        en: '`All` = Concentric (`⊂`) | `Some` = Intersecting (`∩`) | `No` = Completely Disjoint (`∅`).',
        hi: '`All` = संकेंद्रीय (`⊂`) | `Some` = कटते हुए (`∩`) | `No` = पूर्णतः अलग (`∅`)।',
      },
    },
    {
      front: {
        en: 'In polygon puzzles, what is the difference between "A that are B" and "A that are ONLY B"?',
        hi: 'आकृति पहेली में "A जो B हैं" और "A जो केवल B हैं" में क्या अंतर है?',
      },
      back: {
        en: '`"A that are B"` sums **ALL** regions in `A ∩ B` (including 3rd/4th shapes), whereas `"A that are ONLY B"` excludes all other shapes.',
        hi: '`"A जो B हैं"` में `A ∩ B` की **सभी** संख्याएँ जुड़ती हैं (तीसरे आकार सहित), जबकि `"केवल B"` में बाकी आकार हटा देते हैं।',
      },
    },
    {
      front: {
        en: 'What is the golden order for filling a 3-circle quantitative Venn diagram?',
        hi: '3-वृत्त संख्यात्मक वेन आरेख भरने का सही क्रम क्या है?',
      },
      back: {
        en: 'Always fill **innermost `A ∩ B ∩ C` first** → pairwise `"Only"` regions (skip subtracting if already labeled `"Only"`) → single outer `"Only"` slices.',
        hi: 'हमेशा **सबसे भीतर `A ∩ B ∩ C` पहले** → दो-वृत्त `"Only"` हिस्से (`"Only"` लिखे होने पर न घटाएँ) → बाहरी `"Only"` हिस्से।',
      },
    },
    {
      front: {
        en: 'In a 3-subject Pass/Fail diagram, what is "Failed ONLY in Hindi" equal to?',
        hi: '3-विषय पास/फेल आरेख में "केवल हिंदी में फेल" किसके बराबर होता है?',
      },
      back: {
        en: '`Failed ONLY in Hindi` ≡ **`Passed ONLY in English & Maths`**! And `Passed in Physics = Total − Failed in Physics`.',
        hi: '`केवल हिंदी में फेल` ≡ **`केवल अंग्रेजी व गणित में पास`**! और `भौतिकी में पास = कुल − भौतिकी में फेल`।',
      },
    },
    {
      front: {
        en: 'Why does "Passed in Math and English" (without "only") require adding TWO regions?',
        hi: '"गणित व अंग्रेजी में पास" (बिना "केवल") में दो क्षेत्र क्यों जोड़ते हैं?',
      },
      back: {
        en: 'Because it includes BOTH `(Passed ONLY in M & E)` AND `(Passed in All 3: M, E & Phy)`!',
        hi: 'क्योंकि इसमें `(केवल M व E में पास)` **तथा** `(तीनों M, E व Phy में पास)` दोनों शामिल होते हैं!',
      },
    },
  ],
};
