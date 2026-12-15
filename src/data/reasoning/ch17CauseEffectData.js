/**
 * RailwayPrep PRO — Reasoning Mastery Notes
 * Chapter 17: Cause and Effect (कारण और परिणाम)
 * Track: Syllogism, Venn & Critical Reasoning
 */

export const CH17_CAUSE_EFFECT_DATA = {
  id: 'reasoning-ch17-cause-effect',
  chapterNumber: 17,
  trackId: 'track_syllogism_critical',
  labKey: 'syllogism_venn_critical',
  pyqHits: 6,
  hero: {
    imageUrl: '/reasoning-notes/track-syllogism-critical.webp',
    caption: {
      en: 'Ch 17 Master Playbook: Chronology 3 PM→5 PM Test, Direct vs Common vs Independent Effects & "Both Causes" Trap Elimination.',
      hi: 'अध्याय 17 मास्टर नोट्स: समय-क्रम (3 PM→5 PM) नियम, प्रत्यक्ष बनाम उभयनिष्ठ व स्वतंत्र कारणों के परिणाम की पहचान।',
    },
  },
  title: {
    en: 'Ch 17: Cause & Effect (Direct Link, Common vs Independent Causes)',
    hi: 'अध्याय 17: कारण और परिणाम (प्रत्यक्ष, उभयनिष्ठ व स्वतंत्र कारण)',
  },
  subtitle: {
    en: 'Earlier event (3 PM) = Cause → Later event (5 PM) = Effect. Never pick "Both are independent causes" — every event is an effect!',
    hi: 'पहले घटित घटना (3 PM) = कारण → बाद वाली (5 PM) = परिणाम। कभी "दोनों स्वतंत्र कारण हैं" न चुनें — हर कथन स्वयं एक परिणाम होता है!',
  },
  weightageBars: [
    {
      label: { en: 'Chronology Rule, 5 Models & Invalid Option-3 Trap', hi: 'समय-क्रम नियम, 5 मॉडल व अमान्य "दोनों कारण" जाल' },
      pct: 25,
      targetSectionId: 'mod-1-ce-models-chronology',
      targetPyqTypeId: 'all',
    },
    {
      label: { en: 'Type 3A: Direct Cause-Effect (A → B or B → A)', hi: 'टाइप 3A: प्रत्यक्ष कारण-परिणाम संबंध (A → B या B → A)' },
      pct: 25,
      targetSectionId: 'mod-2-ce-direct-link',
      targetPyqTypeId: 'type-1-ce-direct-link',
    },
    {
      label: { en: 'Type 3B: Effects of a Common Cause (C → A & B)', hi: 'टाइप 3B: एक ही उभयनिष्ठ कारण के दो परिणाम (C → A, B)' },
      pct: 25,
      targetSectionId: 'mod-3-ce-common-cause',
      targetPyqTypeId: 'type-2-ce-common-cause',
    },
    {
      label: { en: 'Type 3C: Effects of Independent Causes (C₁→A, C₂→B)', hi: 'टाइप 3C: अलग-अलग कारणों के अलग परिणाम (C₁→A, C₂→B)' },
      pct: 25,
      targetSectionId: 'mod-4-ce-independent-causes',
      targetPyqTypeId: 'type-3-ce-independent-causes',
    },
  ],
  quickRevision60Sec: [
    {
      title: { en: '1. The Golden "Never Both Causes" Law', hi: '1. गोल्डन नियम: "दोनों स्वतंत्र कारण" असंभव!' },
      targetSectionId: 'mod-1-ce-models-chronology',
      points: {
        en: '• Every standalone statement describes an event that is itself an **effect** of some prior cause.\n• *"अकेला कथन कभी भी कारण नहीं होता, वह स्वयं किसी कारण का परिणाम होता है!"*\n• Therefore **Option 3 ("Both A and B are independent causes")** is **NEVER valid** — unrelated events are always **Effects of Independent Causes**!',
        hi: '• हर कथन एक ऐसी घटना बताता है जो स्वयं किसी पिछले कारण का **परिणाम** होती है।\n• **नियम**: *"अकेला कथन कभी भी कारण नहीं होता है, हमेशा परिणाम होता है अपने आप में।"*\n• अतः **विकल्प 3 ("दोनों स्वतंत्र कारण हैं")** **कभी सही नहीं होता** — असंबंधित घटनाएँ सदैव **अलग-अलग कारणों के परिणाम** होती हैं!',
      },
    },
    {
      title: { en: '2. 3:00 PM → 5:00 PM Chronology Test', hi: '2. 3:00 PM → 5:00 PM समय-क्रम परीक्षण' },
      targetSectionId: 'mod-2-ce-direct-link',
      points: {
        en: '• Check **time order + logical trigger** together:\n  - **Earlier event** (`3:00 PM`) = **Cause (कारण)**\n  - **Later event** (`5:00 PM`) = **Effect (परिणाम)**\n• Example: Quadruple murder happens FIRST (`B`) → Govt announces reward AFTER (`A`) ⇒ **`B` is Cause, `A` is Effect**.',
        hi: '• **समय-क्रम + तार्किक संबंध** एक साथ जांचें:\n  - **पहले घटित घटना** (`3:00 PM`) = **कारण**\n  - **बाद में घटित घटना** (`5:00 PM`) = **परिणाम**\n• उदाहरण: पहले हत्या (`B`) → बाद में पुलिस इनाम घोषणा (`A`) ⇒ **`B` कारण, `A` परिणाम**।',
      },
    },
    {
      title: { en: '3. Common Cause Detector (Same Root Trigger)', hi: '3. उभयनिष्ठ कारण (Common Cause) पहचान' },
      targetSectionId: 'mod-3-ce-common-cause',
      points: {
        en: '• Two **parallel / simultaneous reactions** in the same domain, place, or timeframe with zero `A↔B` causation:\n• Schools + Colleges declare holiday on same day (`major festival`).\n• Road + Rail traffic disrupted between same 2 towns (`flood/strike`).\n• Petrol hike + Crude output boost (`global oil crunch`).',
        hi: '• जब दो घटनाएँ **एक ही स्थान/क्षेत्र/समय** में समानांतर प्रतिक्रियाएँ हों पर आपस में एक-दूसरे का कारण न बनें:\n• स्कूल + कॉलेज दोनों की छुट्टी (`त्यौहार`)।\n• दो नगरों के बीच सड़क + रेल दोनों ठप (`बाढ़/हड़ताल`)।\n• पेट्रोल मूल्य वृद्धि + कच्चा तेल उत्पादन वृद्धि (`तेल संकट`)।',
      },
    },
    {
      title: { en: '4. Independent Causes Detector (Opposite/Unrelated)', hi: '4. स्वतंत्र कारणों के परिणाम (विपरीत/अलग दिशा)' },
      targetSectionId: 'mod-4-ce-independent-causes',
      points: {
        en: '• **Opposite directions / contradictions**:\n  - Fruits price **↓** vs Foodgrains price **↑**\n  - Residents **left** city vs Tourists **entered** city\n  - Students **enrolled** for tour vs School **cancelled** tour\n• None causes the other, and no single trigger explains opposite moves ⇒ **Effects of Independent Causes**!',
        hi: '• **विपरीत प्रवृत्तियाँ या विरोधाभासी घटनाएँ**:\n  - फलों की कीमत **↓** बनाम खाद्यान्न की कीमत **↑**\n  - निवासी शहर से **गए** बनाम पर्यटक शहर में **आए**\n  - छात्रों ने टूर में **नाम लिखवाए** बनाम स्कूल ने टूर **रद्द** किया\n• एक कारण दोनों विपरीत काम नहीं कर सकता ⇒ **अलग-अलग कारणों के परिणाम**!',
      },
    },
  ],
  flowchart: {
    title: { en: 'Cause & Effect 4-Branch Decision Flowchart', hi: 'कारण और परिणाम: 4-शाखा निर्णय फ़्लोचार्ट' },
    subtitle: { en: 'Test direct logical causation first, then separate Common vs Independent causes', hi: 'पहले प्रत्यक्ष कारण-परिणाम जांचें, फिर उभयनिष्ठ और स्वतंत्र कारण अलग करें' },
    rootLabel: { en: 'Read Statements A & B → Ask: Does A trigger B, or B trigger A?', hi: 'कथन A और B पढ़ें → क्या A से B हुआ, या B से A हुआ?' },
    nodes: [
      {
        id: 'ce-f1',
        step: 'CASE 1 & 2 • DIRECT',
        trigger: { en: 'One event logically necessitates/triggers the other', hi: 'एक घटना तार्किक रूप से दूसरी घटना को जन्म देती है' },
        action: { en: 'Use 3 PM → 5 PM Chronology: Earlier = Cause, Later = Effect (A→B or B→A)', hi: '3 PM → 5 PM समय-क्रम लगाएँ: पहले वाली = कारण, बाद वाली = परिणाम' },
        formulaChip: { en: 'Crime (3 PM) → Reward (5 PM)', hi: 'अपराध (पहले) → इनाम (बाद)' },
        targetSectionId: 'mod-2-ce-direct-link',
        targetPyqTypeId: 'type-1-ce-direct-link',
        tone: 'saffron',
      },
      {
        id: 'ce-f2',
        step: 'CASE 3 • COMMON CAUSE',
        trigger: { en: 'No direct A↔B link, yet both share same place/time/sector', hi: 'सीधा A↔B संबंध नहीं, पर दोनों एक ही स्थान/समय/क्षेत्र की समानांतर घटनाएँ हैं' },
        action: { en: 'Find single hidden trigger C (festival, flood, global oil shortage) → Effects of Common Cause', hi: 'एक साझा मूल कारण C खोजें (त्यौहार, बाढ़, तेल संकट) → एक ही कारण के परिणाम' },
        formulaChip: { en: 'C → E₁(A) & E₂(B)', hi: 'साझा कारण C → A व B' },
        targetSectionId: 'mod-3-ce-common-cause',
        targetPyqTypeId: 'type-2-ce-common-cause',
        tone: 'emerald',
      },
      {
        id: 'ce-f3',
        step: 'CASE 4 • INDEPENDENT',
        trigger: { en: 'Opposite trends (↓ vs ↑), contradictions, or unrelated domains', hi: 'विपरीत रुझान (↓ बनाम ↑), विरोधाभास या बिल्कुल अलग विषय' },
        action: { en: 'Mark "Both A & B are EFFECTS of independent causes" (Option 4)', hi: '"दोनों अलग-अलग कारणों के परिणाम हैं" चुनें (विकल्प 4)' },
        formulaChip: { en: 'C₁→A  &  C₂→B (Effects!)', hi: 'C₁→A  व  C₂→B (परिणाम!)' },
        targetSectionId: 'mod-4-ce-independent-causes',
        targetPyqTypeId: 'type-3-ce-independent-causes',
        tone: 'sky',
      },
      {
        id: 'ce-f4',
        step: 'TRAP • OPTION 3',
        trigger: { en: 'Option says "Both A & B are independent CAUSES"', hi: 'विकल्प कहे "दोनों A और B स्वतंत्र कारण हैं"' },
        action: { en: 'ELIMINATE IMMEDIATELY! Every statement is an effect of some prior cause', hi: 'तुरंत काटें (✗)! अकेला कथन हमेशा किसी पूर्व कारण का परिणाम होता है' },
        formulaChip: { en: 'Both = Causes ⇒ IMPOSSIBLE ✗', hi: 'दोनों कारण = असंभव ✗' },
        targetSectionId: 'mod-1-ce-models-chronology',
        targetPyqTypeId: 'all',
        tone: 'violet',
      },
    ],
  },
  decisionMatrix: {
    title: { en: 'Cause & Effect Exam-Hall Decision Matrix', hi: 'कारण और परिणाम — परीक्षा हॉल निर्णय मैट्रिक्स' },
    rows: [
      {
        trigger: { en: 'Event X clearly precedes and logically triggers Event Y', hi: 'जब घटना X पहले घटे और तार्किक रूप से घटना Y को जन्म दे' },
        firstCheck: { en: 'Verify both chronological order (`Earlier → Later`) AND real causal necessity.', hi: 'समय-क्रम (`पहले → बाद`) और वास्तविक कार्य-कारण संबंध दोनों की पुष्टि करें।' },
        avoid: { en: 'Reversing `Cause` and `Effect` when Effect is written first as Statement A!', hi: 'कथन A में परिणाम और B में कारण लिखा होने पर दिशा उलटी पढ़ लेना!' },
      },
      {
        trigger: { en: 'Both statements share same location, festival, or sector (`Schools` & `Colleges`)', hi: 'दोनों कथनों में समान स्थान, त्यौहार या क्षेत्र हो (`स्कूल` व `कॉलेज`)' },
        firstCheck: { en: 'Check whether one caused the other OR both react together to a single event `C`.', hi: 'देखें कि क्या दोनों किसी एक ही साझा कारण `C` की समानांतर प्रतिक्रियाएँ हैं।' },
        avoid: { en: 'Assuming `Schools closed` caused `Colleges closed` without causal link.', hi: 'बिना संबंध के मान लेना कि स्कूल की छुट्टी से कॉलेज की छुट्टी हुई।' },
      },
      {
        trigger: { en: 'Statements show opposite movements (`Fruits ↓` vs `Grains ↑`, `Outflow` vs `Inflow`)', hi: 'दोनों कथनों में विपरीत गति हो (`फल ↓` बनाम `अनाज ↑`, `जाना` बनाम `आना`)' },
        firstCheck: { en: 'Confirm one cannot trigger its opposite and no single factor explains both.', hi: 'पुष्टि करें कि कोई एक साझा कारण दो विपरीत परिणाम नहीं दे सकता।' },
        avoid: { en: 'Forcing a Common Cause just because both mention "summer" or "last few days".', hi: 'केवल "गर्मी" या "पिछले कुछ दिन" समान शब्द देखकर उभयनिष्ठ कारण मान लेना।' },
      },
      {
        trigger: { en: 'Option 3 reads "Both A and B are independent causes"', hi: 'विकल्प 3 में लिखा हो "A और B दोनों स्वतंत्र कारण हैं"' },
        firstCheck: { en: 'Always skip Option 3 and choose "Effects of independent causes" instead!', hi: 'विकल्प 3 हमेशा छोड़ें और "स्वतंत्र कारणों के परिणाम हैं" वाला विकल्प चुनें!' },
        avoid: { en: 'Confusing "independent causes" (✗) with "EFFECTS of independent causes" (✓).', hi: '"स्वतंत्र कारण हैं" (✗) और "स्वतंत्र कारणों के परिणाम हैं" (✓) में भ्रमित होना।' },
      },
    ],
  },
  trapAlerts: [
    {
      title: { en: 'Trap 1: The "Both Are Independent Causes" Option (अकेला कथन कभी कारण नहीं)', hi: 'जाल 1: "दोनों स्वतंत्र कारण हैं" विकल्प (सबसे बड़ा जाल)' },
      detail: {
        en: 'Option 3 (*"Both statements A and B are independent causes"*) is a classic decoy! Every standalone factual statement describes an **effect** of some prior cause — never mark "both are causes".',
        hi: 'विकल्प 3 (*"कथन A और B दोनों स्वतंत्र कारण हैं"*) एक जाल है! *"अकेला कथन कभी भी कारण नहीं होता, हमेशा परिणाम होता है अपने आप में"* — इसलिए हमेशा **"स्वतंत्र कारणों के परिणाम"** चुनें!',
      },
    },
    {
      title: { en: 'Trap 2: Reversed Statement Order (`Effect` in A, `Cause` in B)', hi: 'जाल 2: उल्टा कथन क्रम (कथन A में परिणाम, कथन B में कारण)' },
      detail: {
        en: 'Students often assume Statement A happens before B! Always apply the **3 PM → 5 PM Chronology Test**: if A is *"Govt reward scheme"* and B is *"Family murdered"*, B (`3 PM`) caused A (`5 PM`)!',
        hi: 'कभी यह न मानें कि कथन A पहले हुआ और B बाद में! हमेशा **समय-क्रम नियम** लगाएँ: हत्या (`B`, 3 PM) पहले हुई और इनाम घोषणा (`A`, 5 PM) बाद में ⇒ `B` कारण, `A` परिणाम!',
      },
    },
    {
      title: { en: 'Trap 3: Shared Keyword Trap (`Summer Months` ≠ Common Cause)', hi: 'जाल 3: समान शब्द देखकर गलत उभयनिष्ठ कारण मान लेना' },
      detail: {
        en: 'Both statements mentioning *"during summer months"* or *"next month’s tour"* does NOT automatically make them Common Cause! Opposite flows (`residents left` vs `tourists came`) or contradictions (`enrolled` vs `cancelled`) require **Independent Causes**.',
        hi: 'दोनों कथनों में *"गर्मी के महीनों"* या *"अगले महीने का दौरा"* लिखा होने भर से उभयनिष्ठ कारण नहीं होता! विपरीत गति (`जाना` बनाम `आना`) या विरोध (`नाम लिखवाना` बनाम `रद्द करना`) **अलग-अलग कारणों के परिणाम** होते हैं।',
      },
    },
    {
      title: { en: 'Trap 4: Time Order Without Logical Connection', hi: 'जाल 4: केवल समय पहले होने से कारण मान लेना' },
      detail: {
        en: 'Even if Event A occurred earlier than Event B, A is the Cause ONLY if A **logically triggers or motivates** B. Verify the real-world mechanism (`report → search`, `forecast → cancel`).',
        hi: 'केवल एक घटना का पहले होना पर्याप्त नहीं — जाँचें कि क्या पहली घटना ने वास्तव में दूसरी को **प्रेरित या उत्पन्न** किया (`रिपोर्ट → तलाशी`, `मौसम चेतावनी → मैच रद्द`)।',
      },
    },
  ],
  sections: [
    {
      id: 'mod-1-ce-models-chronology',
      number: '17.1',
      shortLabel: '17.1 5 Models',
      pyqTypeId: 'all',
      title: {
        en: 'Module 1: The 5 Relationship Models, Chronology Test & Invalid Option-3 Rule',
        hi: 'मॉड्यूल 1: 5 संबंध मॉडल, समय-क्रम नियम और अमान्य विकल्प-3 सिद्धांत',
      },
      summaryTag: {
        en: 'A→B • B→A • C→(A,B) • (C₁→A, C₂→B) • Never "Both Causes" • 3 PM → 5 PM Order',
        hi: 'A→B • B→A • C→(A,B) • (C₁→A, C₂→B) • कभी "दोनों कारण" नहीं • 3 PM → 5 PM क्रम',
      },
      boardCards: [
        {
          id: 'c17-1-1',
          title: {
            en: '1. Why "Both A and B are Independent Causes" is Always Invalid',
            hi: '1. "दोनों A और B स्वतंत्र कारण हैं" सदैव अमान्य क्यों होता है?',
          },
          formula: 'Valid Models: (1) A→B  |  (2) B→A  |  (3) C₁→A & C₂→B (Effects)  |  (4) C→A & B (Common)  |  ✗ Both=Causes',
          points: [
            {
              en: 'Two statements A and B describe two observed events/outcomes. Any standalone observed event in the real world is itself an **effect** of some prior cause (*"अकेला कथन कभी भी कारण नहीं होता है, हमेशा परिणाम होता है अपने आप में"*).',
              hi: 'दोनों कथन A और B दो घटित घटनाओं को बताते हैं। कोई भी अकेली स्वतंत्र घटना स्वयं किसी पूर्व कारण का **परिणाम** होती है (*"अकेला कथन कभी भी कारण नहीं होता है, हमेशा परिणाम होता है अपने आप में"*)।',
            },
            {
              en: 'Therefore, if A and B have no causal link with each other and no shared root cause, they are **both EFFECTS of independent causes (`C₁ → A`, `C₂ → B`)**, NEVER "both independent causes".',
              hi: 'अतः जब A और B में कोई सीधा या साझा संबंध न हो, तो वे दोनों **अलग-अलग कारणों के अलग-अलग परिणाम (`C₁ → A`, `C₂ → B`)** होते हैं — कभी "दोनों स्वतंत्र कारण" नहीं!',
            },
          ],
          trap: {
            en: 'Exam papers keep Option (3) *"Both statements A and B are independent causes"* purely to trap careless candidates — differentiate Option 3 vs Option 4 (*"Effects of independent causes"*).',
            hi: 'परीक्षा में विकल्प (3) *"दोनों स्वतंत्र कारण हैं"* केवल उलझाने के लिए रखा जाता है — हमेशा विकल्प (4) *"स्वतंत्र कारणों के परिणाम हैं"* से अंतर पहचानें!',
          },
        },
        {
          id: 'c17-1-2',
          title: {
            en: '2. The 3:00 PM → 5:00 PM Chronology Shortcut & 3-Way Classifier',
            hi: '2. 3:00 PM → 5:00 PM समय-क्रम शॉर्टकट और 3-तरफ़ा वर्गीकरण',
          },
          formula: 'Earlier Event (3:00 PM) = Cause   ⟹   Later Event (5:00 PM) = Effect',
          points: [
            {
              en: '**Step 1 (Time-Order Check)**: Place the two events on a clock (`3:00 PM` vs `5:00 PM`). A Cause MUST precede (or logically prompt) its Effect (`Report at 3 PM → Police search at 5 PM`; `Forecast → Match called off`). Caution: also confirm a real logical link!',
              hi: '**चरण 1 (समय-क्रम जाँच)**: दोनों घटनाओं को घड़ी पर रखें (`3:00 PM` बनाम `5:00 PM`)। कारण हमेशा परिणाम से **पहले** होता है और तार्किक रूप से उसे उत्पन्न करता है!',
            },
            {
              en: '**Step 2 (Common Cause Check)**: If neither triggers the other, check whether both are **parallel reactions** in the same domain/place/time (`Schools & Colleges closed`, `Road & Rail disrupted`, `Fuel hike & Crude boost`).',
              hi: '**चरण 2 (उभयनिष्ठ कारण जाँच)**: यदि A और B में सीधा संबंध नहीं, तो देखें कि क्या दोनों एक ही स्थान/क्षेत्र/स्थिति की **समानांतर प्रतिक्रियाएँ** हैं।',
            },
            {
              en: '**Step 3 (Independent Causes Check)**: If they show **opposite trends, contradictions, or unrelated domains** (`Fruits ↓` vs `Foodgrains ↑`; `Enrolled` vs `Cancelled`), they are **Effects of Independent Causes**.',
              hi: '**चरण 3 (स्वतंत्र कारण जाँच)**: यदि दोनों में **विपरीत दिशा, विरोधाभास या असंबद्ध क्षेत्र** दिखे (`फल ↓` बनाम `अनाज ↑`; `नामांकन` बनाम `रद्द`), तो **अलग-अलग कारणों के परिणाम** चुनें।',
            },
          ],
        },
      ],
    },
    {
      id: 'mod-2-ce-direct-link',
      number: '17.2',
      shortLabel: '17.2 Direct A↔B',
      pyqTypeId: 'type-1-ce-direct-link',
      title: {
        en: 'Module 2: Direct Cause-Effect Relationship (A → B or B → A)',
        hi: 'मॉड्यूल 2: प्रत्यक्ष कारण-परिणाम संबंध (A → B या B → A)',
      },
      summaryTag: {
        en: 'Crime Report → Arrests • Brutal Murder → Reward Scheme • Rain Forecast → Match Cancelled',
        hi: 'अपराध रिपोर्ट → गिरफ्तारी • हत्या → इनाम घोषणा • बारिश पूर्वानुमान → मैच रद्द',
      },
      boardCards: [
        {
          id: 'c17-2-1',
          title: {
            en: '1. Locking Direction (`A → B` vs `B → A`) with Zero Reversal Errors',
            hi: '1. बिना दिशा उलटे सटीक पहचान (`A → B` बनाम `B → A`)',
          },
          formula: 'Ask "Which happened first & forced the second?"  ⇒  That statement is Cause!',
          points: [
            {
              en: '**Action → Police Response (`A → B`)**: Residents first reported rising crime (`A`); acting on those complaints, police searched homes and arrested criminals (`B`).',
              hi: '**शिकायत → पुलिस कार्यवाही (`A → B`)**: पहले निवासियों ने अपराध बढ़ने की रिपोर्ट लिखवाई (`A`); उसी आधार पर पुलिस ने तलाशी लेकर गिरफ्तारी की (`B`)।',
            },
            {
              en: '**Crime → Reward (`B → A`)**: Brutal murder by unidentified gunmen happened first (`B`, 3 PM); to catch the unknown killers, Govt announced a high-stake reward scheme (`A`, 5 PM) ⇒ **`B` is Cause, `A` is Effect**!',
              hi: '**अपराध → इनाम योजना (`B → A`)**: अज्ञात बंदूकधारियों द्वारा हत्या पहले हुई (`B`, 3 PM); संदिग्धों को पकड़ने हेतु सरकार ने बाद में इनाम घोषित किया (`A`, 5 PM) ⇒ **`B` कारण, `A` परिणाम**!',
            },
            {
              en: '**Forecast → Cancellation (`A → B`)**: Forecast of heavy showers for 48 hours (`A`) directly caused organizers to call off the scheduled cricket tournament (`B`).',
              hi: '**मौसम चेतावनी → आयोजन रद्द (`A → B`)**: अगले 48 घंटों में भारी बारिश की संभावना (`A`) के कारण ही क्रिकेट टूर्नामेंट रद्द किया गया (`B`)।',
            },
          ],
          example: {
            title: { en: 'Mini-Check: A: Govt announces reward for suspect info | B: Four family members murdered by gunmen', hi: 'मिनी-उदाहरण: A: संदिग्ध की सूचना पर बड़ा इनाम | B: अज्ञात बंदूकधारियों द्वारा 4 लोगों की हत्या' },
            basic: {
              en: 'Murder (`B`) happened **first**. Because attackers were unidentified, Govt subsequently announced a reward scheme (`A`). So **`B` is Cause, `A` is Effect**.',
              hi: 'हत्या (`B`) **पहले** घटित हुई। हमलावर अज्ञात थे, इसलिए बाद में सरकार ने इनाम योजना (`A`) घोषित की। अतः **`B` कारण और `A` उसका परिणाम** है।',
            },
            smart: {
              en: '**3 PM → 5 PM Clock**: `Crime (B, 3 PM)` triggers `Reward (A, 5 PM)` ⇒ **Option 2 (`B` cause, `A` effect)** in 2 seconds!',
              hi: '**3 PM → 5 PM घड़ी**: `हत्या (B, 3 PM)` → `इनाम (A, 5 PM)` ⇒ **विकल्प 2 (`B` कारण, `A` परिणाम)**!',
            },
          },
        },
      ],
    },
    {
      id: 'mod-3-ce-common-cause',
      number: '17.3',
      shortLabel: '17.3 Common Cause',
      pyqTypeId: 'type-2-ce-common-cause',
      title: {
        en: 'Module 3: Effects of a Common Cause (C → E₁(A), E₂(B))',
        hi: 'मॉड्यूल 3: एक ही उभयनिष्ठ कारण के अलग परिणाम (C → E₁(A), E₂(B))',
      },
      summaryTag: {
        en: 'Schools & Colleges Closed • Road & Rail Disrupted • Petrol Hike & Crude Output Boost',
        hi: 'स्कूल-कॉलेज अवकाश • सड़क-रेल यातायात बाधित • ईंधन वृद्धि व कच्चा तेल उत्पादन वृद्धि',
      },
      boardCards: [
        {
          id: 'c17-3-1',
          title: {
            en: '1. Spotting Parallel Reactions Driven by One Hidden Cause `C`',
            hi: '1. एक छिपे हुए कारण `C` से उत्पन्न दो समानांतर परिणामों को पहचानना',
          },
          formula: 'Same Trigger / Same Place / Same Timeframe + Zero Direct Link  ⇒  Effects of a Common Cause',
          points: [
            {
              en: '**Pattern 1 (Festival / Holiday)**: Both *schools* (`A`) and *colleges* (`B`) declared a holiday on the day after the major festival. Neither forced the other — both reacted to the **same festival (`C`)**.',
              hi: '**पैटर्न 1 (समान अवसर)**: प्रमुख त्यौहार के अगले दिन *सभी स्कूलों* (`A`) व *सभी कॉलेजों* (`B`) ने छुट्टी घोषित की — दोनों का एक ही कारण **त्यौहार (`C`)** है।',
            },
            {
              en: '**Pattern 2 (Same Place & Duration Disruption)**: Both *road traffic* (`A`) and *rail traffic* (`B`) between the **exact same two towns** were disrupted **since last week** ⇒ points to one shared event `C` (e.g. heavy floods, landslide, or regional bandh).',
              hi: '**पैटर्न 2 (समान स्थान व समय बाधा)**: राज्य के उन्हीं **दो नगरों** के बीच *सड़क* (`A`) व *रेल* (`B`) यातायात **पिछले सप्ताह से** बाधित है ⇒ साझा कारण `C` (बाढ़, भूस्खलन या हड़ताल)।',
            },
            {
              en: '**Pattern 3 (Global Economic Sector)**: Govt hiked domestic petrol/diesel prices by 10% (`A`), while oil-producing nations decided to boost crude output by 20% next quarter (`B`). Neither caused the other; both react to a **global crude oil supply shortage & price surge (`C`)**!',
              hi: '**पैटर्न 3 (समान आर्थिक क्षेत्र)**: सरकार ने पेट्रोल-डीजल 10% बढ़ाया (`A`) और तेल उत्पादक देशों ने कच्चा तेल उत्पादन 20% बढ़ाने का फैसला किया (`B`) — दोनों वैश्विक **तेल आपूर्ति संकट (`C`)** के समानांतर परिणाम हैं!',
            },
          ],
          example: {
            title: { en: 'Mini-Check: A: Petrol/diesel prices raised 10% now | B: Oil nations to hike crude production 20% next quarter', hi: 'मिनी-उदाहरण: A: पेट्रोल-डीजल कीमत +10% | B: तेल देशों द्वारा कच्चा तेल उत्पादन +20% का निर्णय' },
            basic: {
              en: 'Domestic fuel hike (`A`) did not force OPEC to raise global output (`B`), nor did next-quarter output cause today’s hike. Both respond to an acute **international crude oil shortage**.',
              hi: 'भारत में 10% बढ़ोतरी से तेल देश उत्पादन नहीं बढ़ाते, और न ही अगले तिमाही के उत्पादन से आज कीमत बढ़ी। दोनों एक **उभयनिष्ठ वैश्विक तेल संकट** के परिणाम हैं।',
            },
            smart: {
              en: '**Immediate price ↑ (`A`) + Planned output ↑ (`B`)** in the same oil sector = Dual reactions to a **Common Global Shortage**!',
              hi: 'एक ही तेल क्षेत्र में **तत्काल मूल्य ↑ (`A`) + आगामी उत्पादन ↑ (`B`)** = **एक ही कारण (वैश्विक कमी) के दो परिणाम**!',
            },
          },
        },
      ],
    },
    {
      id: 'mod-4-ce-independent-causes',
      number: '17.4',
      shortLabel: '17.4 Independent',
      pyqTypeId: 'type-3-ce-independent-causes',
      title: {
        en: 'Module 4: Effects of Independent Causes (C₁→A, C₂→B)',
        hi: 'मॉड्यूल 4: अलग-अलग स्वतंत्र कारणों के परिणाम (C₁→A, C₂→B)',
      },
      summaryTag: {
        en: 'Opposite Flows (Out vs In) • Contradictions (Enroll vs Cancel) • Opposite Price Moves (↓ vs ↑)',
        hi: 'विपरीत आवागमन (बाहर vs अंदर) • विरोधाभास (नामांकन vs रद्द) • विपरीत मूल्य (↓ vs ↑)',
      },
      boardCards: [
        {
          id: 'c17-4-1',
          title: {
            en: '1. Three Classic Signatures of Effects of Independent Causes',
            hi: '1. स्वतंत्र कारणों के परिणाम पहचानने के 3 पक्के संकेत',
          },
          formula: 'Opposite Flows (← vs →)   |   Contradiction (Pro vs Cancel)   |   Opposite Prices (↓ vs ↑)  ⇒  C₁→A, C₂→B',
          points: [
            {
              en: '**Signature 1 (Opposite Movements)**: Residents *left* the city for native places in summer (`A`) vs Tourists *gathered* in the city in summer (`B`). One common factor wouldn’t make residents flee and tourists rush in — distinct personal/seasonal reasons!',
              hi: '**संकेत 1 (विपरीत आवागमन)**: गर्मी में निवासियों का शहर *छोड़कर जाना* (`A`) बनाम पर्यटकों का शहर में *आना* (`B`) — एक ही कारण दो विपरीत पलायन नहीं करा सकता ⇒ स्वतंत्र कारण!',
            },
            {
              en: '**Signature 2 (Contradictory Actions)**: *Most* students enrolled for next month’s tour (`A`) vs School cancelled next month’s tour (`B`). High enrollment supports a tour rather than cancelling it, so cancellation stems from a separate administrative/safety/weather cause!',
              hi: '**संकेत 2 (विरोधाभासी घटनाएँ)**: अधिकांश छात्रों ने टूर हेतु *नाम लिखवाए* (`A`) बनाम स्कूल ने टूर *रद्द कर दिया* (`B`) — अधिक नामांकन से टूर रद्द नहीं होता, अतः दोनों के कारण अलग हैं!',
            },
            {
              en: '**Signature 3 (Opposite Commodity Price Trends)**: Fruit prices *dropped substantially* (`A` ↓) vs Foodgrain prices *increased substantially* (`B` ↑). Opposite moves across separate crops indicate independent supply/harvest causes!',
              hi: '**संकेत 3 (विपरीत मूल्य दिशा)**: फलों की कीमतों में *भारी कमी* (`A` ↓) बनाम खाद्यान्न की कीमतों में *भारी वृद्धि* (`B` ↑) — अलग फसलों की विपरीत चाल स्वतंत्र कारण दर्शाती है!',
            },
          ],
          example: {
            title: { en: 'Mini-Check: A: Most students enrolled for tour | B: School authority cancelled the tour', hi: 'मिनी-उदाहरण: A: अधिकांश छात्रों ने टूर हेतु नाम लिखवाए | B: स्कूल ने टूर रद्द किया' },
            basic: {
              en: 'High student enrollment (`A`) encourages running the tour, not cancelling it (`B`). Therefore `A` did not cause `B`, and no single trigger produces both enthusiasm and cancellation → **Effects of Independent Causes**.',
              hi: 'अधिकांश छात्रों का जुड़ना (`A`) टूर को सफल बनाता है, रद्द (`B`) नहीं करवाता। अतः `A` कारण नहीं है — दोनों अलग-अलग कारणों के परिणाम हैं।',
            },
            smart: {
              en: 'Enrollment (`+`) **contradicts** Cancellation (`−`) ⇒ Never direct, never common cause ⇒ instant **Effects of Independent Causes**!',
              hi: 'उत्साहपूर्ण नामांकन (`+`) व टूर रद्दीकरण (`−`) में **विरोधाभास** है ⇒ सीधे **अलग-अलग कारणों के परिणाम**!',
            },
          },
        },
      ],
    },
  ],
  typeWiseGroups: [
    {
      typeId: 'type-1-ce-direct-link',
      typeNumber: 1,
      title: { en: 'Type 3A: Direct Cause-Effect Relationship (A → B or B → A)', hi: 'टाइप 3A: प्रत्यक्ष कारण-परिणाम संबंध (A → B या B → A)' },
      conceptHint: {
        en: 'Apply the 3:00 PM → 5:00 PM Chronology Rule and verify direct logical motivation.',
        hi: '3:00 PM → 5:00 PM समय-क्रम लगाएँ और जांचें कि क्या पहली घटना ने दूसरी को उत्पन्न किया।',
      },
      questionIds: ['ch17-q1', 'ch17-q2', 'ch17-q3'],
    },
    {
      typeId: 'type-2-ce-common-cause',
      typeNumber: 2,
      title: { en: 'Type 3B: Effects of a Common Cause (C → E₁, E₂)', hi: 'टाइप 3B: उभयनिष्ठ कारण के परिणाम (C → E₁, E₂)' },
      conceptHint: {
        en: 'Look for parallel reactions in the exact same place, event, or economic sector without A↔B causation.',
        hi: 'एक ही स्थान, अवसर या क्षेत्र में घटने वाली दो समानांतर प्रतिक्रियाएँ देखें जिनका आपसी सीधा संबंध न हो।',
      },
      questionIds: ['ch17-q4', 'ch17-q5', 'ch17-q6'],
    },
    {
      typeId: 'type-3-ce-independent-causes',
      typeNumber: 3,
      title: { en: 'Type 3C: Effects of Independent Causes (C₁→A, C₂→B)', hi: 'टाइप 3C: स्वतंत्र कारणों के अलग परिणाम (C₁→A, C₂→B)' },
      conceptHint: {
        en: 'Watch for opposite trends (↓ vs ↑), opposite flows (out vs in), or contradictions — never pick "Both independent causes"!',
        hi: 'विपरीत रुझान (↓ vs ↑), विपरीत प्रवाह या विरोधाभास पहचानें — कभी "दोनों स्वतंत्र कारण" न चुनें!',
      },
      questionIds: ['ch17-q7', 'ch17-q8', 'ch17-q9'],
    },
  ],
  pyqBank: [
    {
      id: 'ch17-q1',
      examTag: 'Concept Mastery • Type 3A (A → B)',
      level: 'level1_basic',
      question: {
        en: 'Read both statements carefully and choose the correct causal relation:\nA. The residents reported of increased criminal activities in the area to the local police station.\nB. Many criminals were arrested by searching the residence of the suspected individuals.',
        hi: 'दोनों कथनों को ध्यान से पढ़ें और सही संबंध चुनें:\nA. अपने इलाके में बढ़ी हुई आपराधिक गतिविधियों के बारे में निवासियों ने स्थानीय पुलिस थाने में रिपोर्ट लिखवाई।\nB. संदिग्ध व्यक्तियों के निवास स्थान की तलाशी द्वारा बहुत-से अपराधी गिरफ्तार किए गए थे।',
      },
      options: {
        en: [
          'Statement A is the cause and Statement B is its effect.',
          'Statement B is the cause and Statement A is its effect.',
          'Both statements A and B are independent causes.',
          'Both statements A and B are effects of independent causes.',
          'Both statements A and B are effects of some common cause.',
        ],
        hi: [
          'कथन A कारण है और कथन B उसका परिणाम है।',
          'कथन B कारण है और कथन A उसका परिणाम है।',
          'कथन A और B दोनों स्वतंत्र कारण हैं।',
          'कथन A और B दोनों अलग-अलग कारणों के अलग-अलग परिणाम हैं।',
          'कथन A और B दोनों एक ही कारण के अलग-अलग परिणाम हैं।',
        ],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Direct Cause-Effect • A → B', hi: 'प्रत्यक्ष कारण-परिणाम • A → B' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• First, residents lodged formal reports about rising crime in the locality (**Statement A**).\n• Acting upon those police reports, law enforcement searched suspects’ residences and arrested many criminals (**Statement B**).\n• Thus **A is the Cause and B is its Effect**.',
              hi: '• पहले स्थानीय निवासियों ने पुलिस थाने में बढ़ते अपराध की रिपोर्ट दर्ज करवाई (**कथन A**)।\n• उन्हीं शिकायतों पर कार्यवाही करते हुए पुलिस ने संदिग्धों के घरों की तलाशी ली और अपराधियों को पकड़ा (**कथन B**)।\n• अतः **कथन A कारण है और B उसका परिणाम है**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Chronology chain: `Police Report (3 PM, A) → Raid & Arrest (5 PM, B)` ⇒ **`A` = Cause, `B` = Effect**!',
              hi: 'समय-क्रम श्रृंखला: `पुलिस रिपोर्ट (पहले, A) → तलाशी व गिरफ्तारी (बाद में, B)` ⇒ **`A` कारण, `B` परिणाम**!',
            },
          },
        ],
        takeaway: {
          en: 'Complaint/report precedes police search and arrest; follow the natural operational order.',
          hi: 'शिकायत दर्ज होना हमेशा पुलिस छापे और गिरफ्तारी से पहले आता है।',
        },
      },
    },
    {
      id: 'ch17-q2',
      examTag: 'Concept Mastery • Type 3A (B → A)',
      level: 'level2_mod',
      question: {
        en: 'Read both statements carefully and choose the correct causal relation:\nA. Govt. has awarded a high stake reward scheme for such persons who may provide any information about the suspect.\nB. Four members of a family were brutally murdered by unidentified gunmen.',
        hi: 'दोनों कथनों को ध्यान से पढ़ें और सही संबंध चुनें:\nA. संदिग्ध व्यक्ति के बारे में जानकारी देने वाले व्यक्तियों के लिए सरकार ने बड़ी पुरस्कार योजना की घोषणा की है।\nB. अज्ञात बंदूकधारियों ने एक परिवार के चार सदस्यों की निर्दयता से हत्या कर दी।',
      },
      options: {
        en: [
          'Statement A is the cause and Statement B is its effect.',
          'Statement B is the cause and Statement A is its effect.',
          'Both statements A and B are independent causes.',
          'Both statements A and B are effects of independent causes.',
          'Both statements A and B are effects of some common cause.',
        ],
        hi: [
          'कथन A कारण है और कथन B उसका परिणाम है।',
          'कथन B कारण है और कथन A उसका परिणाम है।',
          'कथन A और B दोनों स्वतंत्र कारण हैं।',
          'कथन A और B दोनों अलग-अलग कारणों के अलग-अलग परिणाम हैं।',
          'कथन A और B दोनों एक ही कारण के अलग-अलग परिणाम हैं।',
        ],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Direct Cause-Effect • Reversed Order B → A', hi: 'प्रत्यक्ष कारण-परिणाम • उल्टा क्रम B → A' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• A brutal quadruple murder by *unidentified* gunmen occurred first (**Statement B**).\n• Because the suspects were unidentified and at large, the government subsequently announced a high-value reward scheme for tips (**Statement A**).\n• Hence **Statement B is the Cause and Statement A is its Effect**.',
              hi: '• पहले *अज्ञात* बंदूकधारियों द्वारा एक परिवार के चार सदस्यों की निर्मम हत्या हुई (**कथन B**)।\n• संदिग्धों का सुराग पाने के लिए सरकार ने बाद में भारी इनाम योजना की घोषणा की (**कथन A**)।\n• अतः **कथन B कारण है और A उसका परिणाम है**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`3:00 PM Murder (B) → 5:00 PM Reward Scheme (A)` ⇒ **`B` = Cause, `A` = Effect** (Option 2)!',
              hi: '`3:00 PM हत्या (B) → 5:00 PM इनाम घोषणा (A)` ⇒ **`B` कारण, `A` परिणाम** (विकल्प 2)!',
            },
          },
        ],
        trap: {
          en: 'Never assume the first statement (`A`) is always the Cause — always test time sequence (`B` before `A`)!',
          hi: 'यह गलती न करें कि पहला कथन (`A`) ही हमेशा कारण होगा — सदैव समय-क्रम (`B` पहले, `A` बाद में) जांचें!',
        },
        takeaway: {
          en: 'Police/government reward schemes for suspects always come AFTER an unsolved crime.',
          hi: 'संदिग्धों पर इनाम की घोषणा हमेशा अनसुलझे अपराध के बाद की जाती है।',
        },
      },
    },
    {
      id: 'ch17-q3',
      examTag: 'Concept Mastery • Type 3A (A → B)',
      level: 'level1_basic',
      question: {
        en: 'Read both statements carefully and choose the correct causal relation:\nA. Heavy showers are expected in the city areas during next forty-eight hours.\nB. The inter-club cricket tournament scheduled for the week was called off.',
        hi: 'दोनों कथनों को ध्यान से पढ़ें और सही संबंध चुनें:\nA. अगले अड़तालीस घंटों के दौरान शहरी क्षेत्रों में भारी बौछार की आशा है।\nB. सप्ताह में होने वाला इंटर-क्लब क्रिकेट टूर्नामेंट रद्द कर दिया गया है।',
      },
      options: {
        en: [
          'Statement A is the cause and Statement B is its effect.',
          'Statement B is the cause and Statement A is its effect.',
          'Both statements A and B are independent causes.',
          'Both statements A and B are effects of independent causes.',
          'Both statements A and B are effects of some common cause.',
        ],
        hi: [
          'कथन A कारण है और कथन B उसका परिणाम है।',
          'कथन B कारण है और कथन A उसका परिणाम है।',
          'कथन A और B दोनों स्वतंत्र कारण हैं।',
          'कथन A और B दोनों अलग-अलग कारणों के अलग-अलग परिणाम हैं।',
          'कथन A और B दोनों एक ही कारण के अलग-अलग परिणाम हैं।',
        ],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Direct Cause-Effect • Weather Trigger A → B', hi: 'प्रत्यक्ष कारण-परिणाम • मौसम चेतावनी A → B' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• The meteorological forecast warning of heavy showers over the next 48 hours (**Statement A**) makes outdoor cricket unplayable.\n• Consequently, organizers cancelled the inter-club cricket tournament scheduled for that week (**Statement B**).\n• Thus **A is the Cause and B is its Effect**.',
              hi: '• अगले 48 घंटों में भारी बारिश का मौसम पूर्वानुमान (**कथन A**) आउटडोर क्रिकेट मैच असंभव बना देता है।\n• इसी कारण सप्ताह का इंटर-क्लब क्रिकेट टूर्नामेंट रद्द कर दिया गया (**कथन B**)।\n• अतः **A कारण और B परिणाम है**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Weather forecast (`A`) directly forces outdoor match cancellation (`B`) ⇒ **`A` = Cause, `B` = Effect**!',
              hi: 'भारी बारिश की चेतावनी (`A`) सीधे टूर्नामेंट रद्द होने (`B`) की वजह है ⇒ **`A` कारण, `B` परिणाम**!',
            },
          },
        ],
        takeaway: {
          en: 'Official weather warnings (`A`) directly trigger cancellation of outdoor events (`B`).',
          hi: 'खराब मौसम की चेतावनी (`A`) सीधे आउटडोर आयोजनों के रद्दीकरण (`B`) का कारण बनती है।',
        },
      },
    },
    {
      id: 'ch17-q4',
      examTag: 'Concept Mastery • Type 3B (Common Cause)',
      level: 'level1_basic',
      question: {
        en: 'Read both statements carefully and choose the correct causal relation:\nA. All the schools declared holiday on the next day of the major festival.\nB. All the colleges declared holiday on the next day of the major festival.',
        hi: 'दोनों कथनों को ध्यान से पढ़ें और सही संबंध चुनें:\nA. प्रमुख त्यौहार के अगले दिन सभी स्कूलों ने छुट्टी की घोषणा की।\nB. प्रमुख त्यौहार के अगले दिन सभी कॉलेजों ने छुट्टी की घोषणा की।',
      },
      options: {
        en: [
          'Statement A is the cause and Statement B is its effect.',
          'Statement B is the cause and Statement A is its effect.',
          'Both statements A and B are independent causes.',
          'Both statements A and B are effects of independent causes.',
          'Both statements A and B are effects of some common cause.',
        ],
        hi: [
          'कथन A कारण है और कथन B उसका परिणाम है।',
          'कथन B कारण है और कथन A उसका परिणाम है।',
          'कथन A और B दोनों स्वतंत्र कारण हैं।',
          'कथन A और B दोनों अलग-अलग कारणों के अलग-अलग परिणाम हैं।',
          'कथन A और B दोनों एक ही कारण के अलग-अलग परिणाम हैं।',
        ],
      },
      correctIndex: 4,
      solution: {
        pyqType: { en: 'Common Cause • Shared Trigger Event', hi: 'उभयनिष्ठ कारण • साझा अवसर' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• Schools closing (`A`) did NOT force colleges to close (`B`), nor did colleges closing force schools.\n• Both institutions reacted simultaneously to the **exact same underlying event** — the major festival.\n• Hence **both A and B are effects of a common cause**.',
              hi: '• स्कूलों की छुट्टी (`A`) से कॉलेजों की छुट्टी (`B`) नहीं हुई, और न ही कॉलेजों से स्कूलों की छुट्टी हुई।\n• दोनों संस्थानों ने **एक ही मूल घटना** — प्रमुख त्यौहार — के कारण एक साथ अवकाश घोषित किया।\n• अतः **दोनों ही एक ही कारण के अलग-अलग परिणाम हैं**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Same explicit trigger (`major festival`) + parallel institution closures (`schools` & `colleges`) ⇒ **Effects of a Common Cause**!',
              hi: 'समान कारण (`प्रमुख त्यौहार`) + दो संस्थानों (`स्कूल` व `कॉलेज`) की समानांतर छुट्टी ⇒ **एक ही कारण के परिणाम**!',
            },
          },
        ],
        takeaway: {
          en: 'Two parallel institutional decisions responding to the same named occasion always share a Common Cause.',
          hi: 'एक ही अवसर पर दो अलग संस्थानों की एक जैसी प्रतिक्रिया सदैव उभयनिष्ठ कारण दर्शाती है।',
        },
      },
    },
    {
      id: 'ch17-q5',
      examTag: 'Concept Mastery • Type 3B (Common Cause)',
      level: 'level2_mod',
      question: {
        en: 'Read both statements carefully and choose the correct causal relation:\nA. The road traffic between the two towns in the state has been disrupted since last week.\nB. The rail traffic between the two towns in the state has been disrupted since last week.',
        hi: 'दोनों कथनों को ध्यान से पढ़ें और सही संबंध चुनें:\nA. राज्य के दो नगरों के बीच सड़क यातायात पिछले सप्ताह से बाधित रहा है।\nB. राज्य के दो नगरों के बीच रेल यातायात पिछले सप्ताह से बाधित रहा है।',
      },
      options: {
        en: [
          'Statement A is the cause and Statement B is its effect.',
          'Statement B is the cause and Statement A is its effect.',
          'Both statements A and B are independent causes.',
          'Both statements A and B are effects of independent causes.',
          'Both statements A and B are effects of some common cause.',
        ],
        hi: [
          'कथन A कारण है और कथन B उसका परिणाम है।',
          'कथन B कारण है और कथन A उसका परिणाम है।',
          'कथन A और B दोनों स्वतंत्र कारण हैं।',
          'कथन A और B दोनों अलग-अलग कारणों के अलग-अलग परिणाम हैं।',
          'कथन A और B दोनों एक ही कारण के अलग-अलग परिणाम हैं।',
        ],
      },
      correctIndex: 4,
      solution: {
        pyqType: { en: 'Common Cause • Same Corridor & Timeframe', hi: 'उभयनिष्ठ कारण • समान स्थान व अवधि' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• Road disruption (`A`) does not automatically shut down railway tracks (`B`), nor vice versa.\n• Yet BOTH corridors connect the **exact same two towns** and BOTH stopped **since last week** — strongly pointing to a single shared event (e.g. severe floods, bridge/corridor landslide, or regional strike).\n• Thus **both A and B are effects of a common cause**.',
              hi: '• सड़क यातायात रुकने (`A`) से अपने आप रेल पटरियाँ (`B`) बंद नहीं होतीं और न ही इसका उल्टा होता है।\n• लेकिन दोनों घटनाएँ **उन्हीं दो नगरों** के बीच और **पिछले सप्ताह से ही** घटित हो रही हैं — जो किसी एक साझे कारण (जैसे भारी बाढ़, भूस्खलन या क्षेत्रीय बंद) की ओर संकेत करता है।\n• अतः **दोनों ही एक ही कारण के अलग-अलग परिणाम हैं**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`Same Place (two towns) + Same Timeframe (since last week) + Parallel Disruption (Road & Rail)` ⇒ **Effects of a Common Cause**!',
              hi: '`समान स्थान (दो नगर) + समान समय (पिछले सप्ताह से) + समानांतर बाधा (सड़क व रेल)` ⇒ **एक ही कारण के परिणाम**!',
            },
          },
        ],
        takeaway: {
          en: 'Matching place + matching start time + matching disruption across two parallel modes = Common Cause.',
          hi: 'समान स्थान, समान समय-सीमा और दो माध्यमों में एक जैसी बाधा = उभयनिष्ठ कारण।',
        },
      },
    },
    {
      id: 'ch17-q6',
      examTag: 'Concept Mastery • Type 3B (Common Cause)',
      level: 'level3_hard',
      question: {
        en: 'Read both statements carefully and choose the correct causal relation:\nA. The Govt. has increased the prices of petrol and diesel by 10 percent with immediate effect.\nB. The oil producing countries have decided to increase the crude oil production by about 20 percent during the next quarter.',
        hi: 'दोनों कथनों को ध्यान से पढ़ें और सही संबंध चुनें:\nA. सरकार ने तात्कालिक प्रभाव से पेट्रोल एवं डीजल के कीमतों में 10 प्रतिशत की वृद्धि की है।\nB. तेल उत्पादक देशों ने कच्चे तेल के उत्पादन में अगले तिमाही में 20 प्रतिशत की वृद्धि करने का फैसला किया है।',
      },
      options: {
        en: [
          'Statement A is the cause and Statement B is its effect.',
          'Statement B is the cause and Statement A is its effect.',
          'Both statements A and B are independent causes.',
          'Both statements A and B are effects of independent causes.',
          'Both statements A and B are effects of some common cause.',
        ],
        hi: [
          'कथन A कारण है और कथन B उसका परिणाम है।',
          'कथन B कारण है और कथन A उसका परिणाम है।',
          'कथन A और B दोनों स्वतंत्र कारण हैं।',
          'कथन A और B दोनों अलग-अलग कारणों के अलग-अलग परिणाम हैं।',
          'कथन A और B दोनों एक ही कारण के अलग-अलग परिणाम हैं।',
        ],
      },
      correctIndex: 4,
      solution: {
        pyqType: { en: 'Common Cause • Global Supply-Price Shock', hi: 'उभयनिष्ठ कारण • वैश्विक आपूर्ति संकट' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• One domestic government raising retail fuel prices by 10% (`A`) does not force global oil producers to boost crude output by 20% (`B`).\n• Conversely, a *planned* production increase next quarter (`B`) would lower future prices rather than cause an *immediate* 10% hike (`A`).\n• Instead, BOTH `A` (passing higher costs to consumers) and `B` (boosting output) are reactions to a **common cause**: an acute international crude oil shortage and price spike.',
              hi: '• भारत में पेट्रोल-डीजल 10% बढ़ने (`A`) से विश्व के तेल उत्पादक देश अपना उत्पादन नहीं बढ़ाते (`B`)।\n• न ही अगले तिमाही में उत्पादन बढ़ने की घोषणा (`B`) से आज तुरंत कीमतें बढ़ाई गईं (`A`)।\n• वास्तव में दोनों (`A` कीमत वृद्धि व `B` उत्पादन बढ़ाने का निर्णय) **एक ही उभयनिष्ठ कारण** — अंतर्राष्ट्रीय बाजार में कच्चे तेल की भारी कमी व बढ़ती कीमतों — के दो अलग परिणाम हैं।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`Immediate retail fuel hike (A)` + `Future crude output boost (B)` = Dual policy responses in the same oil market to a **Common Global Shortage**!',
              hi: '`तत्काल ईंधन मूल्य वृद्धि (A)` + `आगामी कच्चा तेल उत्पादन वृद्धि (B)` = **एक ही वैश्विक तेल संकट के दो परिणाम**!',
            },
          },
        ],
        trap: {
          en: 'Students often misread `B` as causing `A` or think they are independent — remember both react to an international oil crunch (`S < D`)!',
          hi: 'तेल उत्पादन बढ़ाने (`B`) से कीमत घटती है, बढ़ती नहीं (`A`) — इसलिए दोनों एक साझा वैश्विक संकट के परिणाम हैं!',
        },
        takeaway: {
          en: 'When two global/macro actions occur in the same commodity market (`price hike` + `supply boost`), diagnose the shared supply-demand shock.',
          hi: 'एक ही बाजार (जैसे तेल) में मूल्य वृद्धि और उत्पादन वृद्धि दोनों साझा आपूर्ति-मांग संकट के परिणाम होते हैं।',
        },
      },
    },
    {
      id: 'ch17-q7',
      examTag: 'Concept Mastery • Type 3C (Independent)',
      level: 'level1_basic',
      question: {
        en: 'Read both statements carefully and choose the correct causal relation:\nA. Many people left from the city for their native places during the summer months.\nB. Many tourists gathered in the city during summer months.',
        hi: 'दोनों कथनों को ध्यान से पढ़ें और सही संबंध चुनें:\nA. गर्मी के महीनों में बहुत-से लोग अपने मूल निवास स्थान जाने के लिए शहर से गए।\nB. गर्मी के महीनों में बहुत-से पर्यटक शहर में एकत्रित हुए।',
      },
      options: {
        en: [
          'Statement A is the cause and Statement B is its effect.',
          'Statement B is the cause and Statement A is its effect.',
          'Both statements A and B are independent causes.',
          'Both statements A and B are effects of independent causes.',
          'Both statements A and B are effects of some common cause.',
        ],
        hi: [
          'कथन A कारण है और कथन B उसका परिणाम है।',
          'कथन B कारण है और कथन A उसका परिणाम है।',
          'कथन A और B दोनों स्वतंत्र कारण हैं।',
          'कथन A और B दोनों अलग-अलग कारणों के अलग-अलग परिणाम हैं।',
          'कथन A और B दोनों एक ही कारण के अलग-अलग परिणाम हैं।',
        ],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Independent Causes • Opposite Population Flows', hi: 'स्वतंत्र कारण • विपरीत जनसंख्या प्रवाह' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• City residents leaving for their native hometowns (`A`, e.g., family visits or school summer vacations) neither caused tourists to enter (`B`) nor were they forced out by tourists.\n• Similarly, tourists arriving to visit city attractions (`B`) have completely separate reasons from residents leaving.\n• Opposite movements (`outflow` vs `inflow`) = **Both A and B are effects of independent causes**.',
              hi: '• शहर के लोगों का अपने मूल गाँव/घर जाना (`A`) पर्यटकों के आने (`B`) का कारण नहीं है, और न ही इसका उल्टा है।\n• दोनों विपरीत प्रवाह (`शहर से बाहर जाना` बनाम `शहर में आना`) अलग-अलग कारणों से हो रहे हैं।\n• अतः **दोनों अलग-अलग कारणों के अलग-अलग परिणाम हैं**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`City → Residents (Out)` vs `Tourists → City (In)` = **Opposite flows** ⇒ **Effects of Independent Causes** (Option 4 — never Option 3!).',
              hi: '`शहर → निवासी (बाहर)` बनाम `पर्यटक → शहर (अंदर)` = **विपरीत प्रवाह** ⇒ **अलग-अलग कारणों के परिणाम** (विकल्प 4)!',
            },
          },
        ],
        trap: {
          en: 'Don’t get fooled by `"during summer months"` appearing in both — summer alone does not explain why residents leave AND tourists gather in the same city!',
          hi: 'दोनों में `"गर्मी के महीनों"` लिखा देखकर उभयनिष्ठ कारण न मानें — एक ही मौसम दो विपरीत आवागमन नहीं समझाता!',
        },
        takeaway: {
          en: 'Opposite movements in the same city are classic Effects of Independent Causes.',
          hi: 'एक ही स्थान पर दो विपरीत आवागमन हमेशा अलग-अलग कारणों के परिणाम होते हैं।',
        },
      },
    },
    {
      id: 'ch17-q8',
      examTag: 'Concept Mastery • Type 3C (Independent)',
      level: 'level2_mod',
      question: {
        en: 'Read both statements carefully and choose the correct causal relation:\nA. Most of the students enrolled themselves for educational tour scheduled for next month.\nB. The school authority cancelled the educational tour scheduled for next month.',
        hi: 'दोनों कथनों को ध्यान से पढ़ें और सही संबंध चुनें:\nA. अधिकांश छात्रों ने अगले महीने जाने वाले शैक्षणिक दौरे में शामिल होने के लिए अपने नाम लिखवाए।\nB. स्कूल अधिकारियों ने अगले महीने जाने वाले शैक्षणिक दौरे को रद्द कर दिया।',
      },
      options: {
        en: [
          'Statement A is the cause and Statement B is its effect.',
          'Statement B is the cause and Statement A is its effect.',
          'Both statements A and B are independent causes.',
          'Both statements A and B are effects of independent causes.',
          'Both statements A and B are effects of some common cause.',
        ],
        hi: [
          'कथन A कारण है और कथन B उसका परिणाम है।',
          'कथन B कारण है और कथन A उसका परिणाम है।',
          'कथन A और B दोनों स्वतंत्र कारण हैं।',
          'कथन A और B दोनों अलग-अलग कारणों के अलग-अलग परिणाम हैं।',
          'कथन A और B दोनों एक ही कारण के अलग-अलग परिणाम हैं।',
        ],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Independent Causes • Contradictory Outcomes', hi: 'स्वतंत्र कारण • विरोधाभासी घटनाएँ' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• *Most* students enrolling for the tour (**A**) supports conducting the trip — it certainly wouldn’t cause the school to cancel it!\n• Conversely, cancelling the tour (**B**) could not cause students to enroll, and stems from an unrelated administrative, safety, budget, or weather constraint.\n• Therefore **both A and B are effects of independent causes**.',
              hi: '• *अधिकांश* छात्रों का टूर के लिए नाम लिखवाना (**A**) दौरे के पक्ष में है — इससे स्कूल टूर रद्द नहीं करेगा!\n• और टूर रद्द होने (**B**) के पीछे कोई अलग प्रशासनिक, सुरक्षा या मौसम संबंधी वजह रही होगी।\n• अतः **दोनों अलग-अलग कारणों के अलग-अलग परिणाम हैं**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'High enrollment (`A`, positive) **contradicts** cancellation (`B`, negative) ⇒ separate causes ⇒ **Effects of Independent Causes**!',
              hi: 'अधिक नामांकन (`A`, सकारात्मक) और रद्द होना (`B`, नकारात्मक) **विरोधाभासी** हैं ⇒ **अलग-अलग कारणों के परिणाम**!',
            },
          },
        ],
        trap: {
          en: 'Read `"Most of the students"` carefully! Had it said *"Very few students enrolled"*, `A` would have caused `B`; here *"Most"* reverses causation completely!',
          hi: '`"अधिकांश छात्रों"` शब्द ध्यान से पढ़ें! यदि *"बहुत कम छात्रों"* लिखा होता तब `A → B` बनता; यहाँ *"अधिकांश"* होने से दोनों के कारण स्वतंत्र हैं!',
        },
        takeaway: {
          en: 'Watch quantifiers (`Most` vs `Few`) carefully — they flip Direct Cause into Independent Causes!',
          hi: 'मात्रा-सूचक शब्दों (`अधिकांश` बनाम `बहुत कम`) पर पूरा ध्यान दें — ये पूरा संबंध बदल देते हैं!',
        },
      },
    },
    {
      id: 'ch17-q9',
      examTag: 'Concept Mastery • Type 3C (Independent)',
      level: 'level1_basic',
      question: {
        en: 'Read both statements carefully and choose the correct causal relation:\nA. The prices of fruits have dropped substantially during the last few days.\nB. The prices of foodgrains have increased substantially during the last few days.',
        hi: 'दोनों कथनों को ध्यान से पढ़ें और सही संबंध चुनें:\nA. पिछले कुछ दिनों के दौरान फलों की कीमतों में काफी ज्यादा कमी हुई है।\nB. पिछले कुछ दिनों के दौरान खाद्यान्न की कीमतों में काफी ज्यादा वृद्धि हुई है।',
      },
      options: {
        en: [
          'Statement A is the cause and Statement B is its effect.',
          'Statement B is the cause and Statement A is its effect.',
          'Both statements A and B are independent causes.',
          'Both statements A and B are effects of independent causes.',
          'Both statements A and B are effects of some common cause.',
        ],
        hi: [
          'कथन A कारण है और कथन B उसका परिणाम है।',
          'कथन B कारण है और कथन A उसका परिणाम है।',
          'कथन A और B दोनों स्वतंत्र कारण हैं।',
          'कथन A और B दोनों अलग-अलग कारणों के अलग-अलग परिणाम हैं।',
          'कथन A और B दोनों एक ही कारण के अलग-अलग परिणाम हैं।',
        ],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Independent Causes • Opposite Price Trends', hi: 'स्वतंत्र कारण • विपरीत मूल्य रुझान' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• Fruit prices falling sharply (`A`: e.g. bumper orchard supply) neither caused foodgrain prices to rise (`B`), nor did costly foodgrains pull fruit prices down.\n• Two separate commodity markets moving in opposite directions (`↓` vs `↑`) point to independent supply-demand causes.\n• Hence **both A and B are effects of independent causes**.',
              hi: '• फलों की कीमतें गिरना (`A`) खाद्यान्न के महंगा होने (`B`) का कारण नहीं है, और न ही खाद्यान्न बढ़ने से फल सस्ते हुए।\n• दो अलग कृषि वस्तुओं की विपरीत मूल्य दिशा (`↓` बनाम `↑`) अलग-अलग आपूर्ति-मांग कारण दिखाती है।\n• अतः **दोनों अलग-अलग कारणों के अलग-अलग परिणाम हैं**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Opposite price moves (`Fruits ↓`, `Foodgrains ↑`) ⇒ **Effects of Independent Causes** (Option 4)!',
              hi: 'विपरीत मूल्य गति (`फल ↓`, `खाद्यान्न ↑`) ⇒ **अलग-अलग कारणों के परिणाम** (विकल्प 4)!',
            },
          },
        ],
        takeaway: {
          en: 'Opposite price trends across distinct goods (`↓` vs `↑`) are always Effects of Independent Causes.',
          hi: 'अलग वस्तुओं की कीमतों में विपरीत उतार-चढ़ाव हमेशा स्वतंत्र कारणों के परिणाम होते हैं।',
        },
      },
    },
  ],
  tables: [
    {
      id: 't1',
      title: { en: 'Table 17.1: The 5 Cause & Effect Relationship Models (With Invalid Option Warning)', hi: 'तालिका 17.1: कारण और परिणाम के 5 संबंध मॉडल (अमान्य विकल्प चेतावनी सहित)' },
      headers: {
        en: ['Option Model', 'Causal Structure', 'Rule & Meaning (EN / HI)'],
        hi: ['विकल्प मॉडल', 'तार्किक संरचना', 'नियम व अर्थ'],
      },
      rows: [
        [
          { en: 'Option 1: A Cause, B Effect', hi: 'विकल्प 1: A कारण, B परिणाम' },
          { en: 'A (Cause, 3 PM) → B (Effect, 5 PM)', hi: 'A (कारण, 3 PM) → B (परिणाम, 5 PM)' },
          { en: 'Statement A happens first and directly triggers Statement B (e.g. crime report → arrests).', hi: 'कथन A कारण है और कथन B उसका परिणाम है (जैसे रिपोर्ट लिखवाना → गिरफ्तारी)।' },
        ],
        [
          { en: 'Option 2: B Cause, A Effect', hi: 'विकल्प 2: B कारण, A परिणाम' },
          { en: 'B (Cause, 3 PM) → A (Effect, 5 PM)', hi: 'B (कारण, 3 PM) → A (परिणाम, 5 PM)' },
          { en: 'Statement B happens first and directly triggers Statement A (e.g. murder → reward scheme).', hi: 'कथन B कारण है और कथन A उसका परिणाम है (जैसे हत्या → इनाम घोषणा)।' },
        ],
        [
          { en: 'Option 3: Both Independent Causes ✗', hi: 'विकल्प 3: दोनों स्वतंत्र कारण हैं ✗' },
          { en: 'A = Cause, B = Cause (INVALID!)', hi: 'A = कारण, B = कारण (अमान्य!)' },
          { en: 'IMPOSSIBLE! Every standalone statement is an EFFECT of some prior cause — never mark this!', hi: 'असंभव! अकेला कथन कभी कारण नहीं होता, वह स्वयं परिणाम होता है — इसे कभी न चुनें!' },
        ],
        [
          { en: 'Option 4: Effects of Independent Causes', hi: 'विकल्प 4: स्वतंत्र कारणों के परिणाम' },
          { en: 'C₁ → E₁(A)   &   C₂ → E₂(B)', hi: 'C₁ → E₁(A)   व   C₂ → E₂(B)' },
          { en: 'Opposite trends (↓ vs ↑), contradictions (enroll vs cancel), or unrelated events.', hi: 'दोनों अलग-अलग कारणों के अलग परिणाम हैं (विपरीत मूल्य, विरोधाभास, असंबद्ध घटनाएँ)।' },
        ],
        [
          { en: 'Option 5: Effects of a Common Cause', hi: 'विकल्प 5: एक ही कारण के परिणाम' },
          { en: 'C → E₁(A) & E₂(B)', hi: 'C → E₁(A) व E₂(B)' },
          { en: 'Two parallel reactions to one shared trigger (schools & colleges holiday; road & rail disrupted).', hi: 'दोनों ही एक ही उभयनिष्ठ कारण के अलग-अलग परिणाम हैं (स्कूल-कॉलेज छुट्टी; सड़क-रेल बाधा)।' },
        ],
      ],
    },
    {
      id: 't2',
      title: { en: 'Table 17.2: Common Cause vs Independent Causes Quick Comparator', hi: 'तालिका 17.2: उभयनिष्ठ कारण बनाम स्वतंत्र कारण — त्वरित तुलना' },
      headers: {
        en: ['Feature', 'Common Cause (`C → A & B`)', 'Independent Causes (`C₁→A, C₂→B`)'],
        hi: ['पहचान बिंदु', 'उभयनिष्ठ कारण (`C → A व B`)', 'स्वतंत्र कारण (`C₁→A, C₂→B`)'],
      },
      rows: [
        [
          { en: 'Direction / Alignment', hi: 'दिशा / समानता' },
          { en: 'Parallel / same direction (both closed, both disrupted, both reacting to oil crunch)', hi: 'समानांतर / एक जैसी दिशा (दोनों बंद, दोनों बाधित, दोनों एक संकट से प्रभावित)' },
          { en: 'Opposite / contradictory (`Fruits ↓` vs `Grains ↑`; `Enrolled` vs `Cancelled`)', hi: 'विपरीत / विरोधाभासी (`फल ↓` बनाम `अनाज ↑`; `नामांकन` बनाम `रद्द`)' },
        ],
        [
          { en: 'Shared Context', hi: 'साझा संदर्भ' },
          { en: 'Same festival, same two towns + same week, or same global oil crisis', hi: 'समान त्यौहार, समान दो नगर + समान सप्ताह, या समान वैश्विक संकट' },
          { en: 'Superficial word overlap (`summer months`) cannot explain opposite moves', hi: 'केवल समान शब्द (`गर्मी`) विपरीत घटनाओं का साझा कारण नहीं बन सकता' },
        ],
      ],
    },
  ],
  flashcards: [
    {
      front: { en: 'Why can Option "Both A and B are independent causes" NEVER be correct?', hi: 'विकल्प "दोनों A और B स्वतंत्र कारण हैं" कभी सही क्यों नहीं हो सकता?' },
      back: { en: 'Every standalone statement describes an event that is itself an EFFECT of some prior cause ("अकेला कथन कभी कारण नहीं होता")!', hi: 'अकेला कथन कभी भी कारण नहीं होता — वह हमेशा किसी पूर्व कारण का परिणाम (Effect) होता है!' },
    },
    {
      front: { en: 'What is the 3:00 PM → 5:00 PM Chronology Rule in Cause & Effect?', hi: 'कारण और परिणाम में 3:00 PM → 5:00 PM समय-क्रम नियम क्या है?' },
      back: { en: 'The earlier event (3 PM) is the Cause and the later event (5 PM) is its Effect — provided a real logical link exists!', hi: 'पहले घटित घटना (3 PM) कारण होती है और बाद वाली (5 PM) परिणाम — बशर्ते तार्किक संबंध भी हो!' },
    },
    {
      front: { en: 'Govt announces reward (A) & 4 family members murdered by unknown gunmen (B) — relation?', hi: 'सरकार द्वारा इनाम घोषणा (A) व अज्ञात हमलावरों द्वारा 4 की हत्या (B) — क्या संबंध है?' },
      back: { en: 'B is Cause (3 PM crime), A is Effect (5 PM reward to trace suspects)!', hi: 'B कारण है (अपराध पहले हुआ) और A उसका परिणाम है (संदिग्ध पकड़ने हेतु बाद में इनाम)!' },
    },
    {
      front: { en: 'Road AND rail traffic disrupted between same two towns since last week — relation?', hi: 'एक ही दो नगरों के बीच सड़क और रेल यातायात पिछले सप्ताह से बाधित — क्या संबंध है?' },
      back: { en: 'Effects of a Common Cause! Same corridor + same timeframe = shared trigger (flood/landslide/strike).', hi: 'एक ही कारण के परिणाम! समान स्थान और समान समय-सीमा किसी एक साझे कारण की ओर इशारा करते हैं।' },
    },
    {
      front: { en: 'Most students enrolled for tour (A) vs School cancelled tour (B) — relation?', hi: 'अधिकांश छात्रों ने टूर हेतु नाम लिखवाए (A) बनाम स्कूल ने टूर रद्द किया (B) — संबंध?' },
      back: { en: 'Effects of Independent Causes! High enrollment encourages a tour rather than cancelling it.', hi: 'अलग-अलग कारणों के परिणाम! अधिक नामांकन से टूर रद्द नहीं होता — दोनों के कारण अलग हैं।' },
    },
    {
      front: { en: 'Petrol price +10% (A) & Oil nations hike crude output +20% (B) — relation?', hi: 'पेट्रोल कीमत +10% (A) व तेल देशों द्वारा कच्चा तेल उत्पादन +20% (B) — क्या संबंध है?' },
      back: { en: 'Effects of a Common Cause! Both react to an acute global crude oil shortage and price surge.', hi: 'एक ही कारण के परिणाम! दोनों अंतर्राष्ट्रीय स्तर पर कच्चे तेल की कमी व मूल्य उछाल की प्रतिक्रियाएँ हैं।' },
    },
  ],
};
