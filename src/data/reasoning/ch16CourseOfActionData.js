/**
 * RailwayPrep PRO — Reasoning Mastery Notes
 * Chapter 16: Course of Action (कथन एवं कार्यवाही)
 * Track: Syllogism, Venn & Critical Reasoning
 */

export const CH16_COURSE_OF_ACTION_DATA = {
  id: 'reasoning-ch16-course-of-action',
  chapterNumber: 16,
  trackId: 'track_syllogism_critical',
  labKey: 'syllogism_venn_critical',
  pyqHits: 17,
  hero: {
    imageUrl: '/reasoning-notes/track-syllogism-critical.webp',
    caption: {
      en: 'Ch 16 Master Playbook: Problem-to-Solution Proportionality, 5-Dimension Accept/Reject Filter & Trap Elimination.',
      hi: 'अध्याय 16 मास्टर नोट्स: समस्या-समाधान अनुपात नियम, 5-आयामी स्वीकार/अस्वीकार मैट्रिक्स व जाल पहचान।',
    },
  },
  title: {
    en: 'Ch 16: Course of Action (Problem-Solution Proportionality & Fit)',
    hi: 'अध्याय 16: कथन एवं कार्यवाही (व्यावहारिक समाधान व प्रशासनिक नियम)',
  },
  subtitle: {
    en: 'Statement = Problem ⟹ Course of Action = Practical, Lawful, Proportionate Solution. Reject extreme, escapist & unproven steps.',
    hi: 'कथन = समस्या ⟹ कार्यवाही = व्यावहारिक, वैध और संतुलित समाधान। कठोर, पलायनवादी और बिना प्रमाण वाले कदम अस्वीकार करें।',
  },
  weightageBars: [
    {
      label: { en: '5-Dimension Accept / Reject Matrix & Core Traps', hi: '5-आयामी स्वीकार/अस्वीकार मैट्रिक्स व मुख्य जाल' },
      pct: 25,
      targetSectionId: 'mod-1-coa-decision-filter',
      targetPyqTypeId: 'all',
    },
    {
      label: { en: 'Type 2A: Crisis, Health & Public Safety Management', hi: 'टाइप 2A: संकट, स्वास्थ्य एवं जन-सुरक्षा कार्यवाही' },
      pct: 25,
      targetSectionId: 'mod-2-coa-crisis-safety',
      targetPyqTypeId: 'type-1-coa-crisis-safety',
    },
    {
      label: { en: 'Type 2B: Administrative, Legal & Policy Regulation', hi: 'टाइप 2B: प्रशासनिक, विधिक एवं नीतिगत कार्यवाही' },
      pct: 25,
      targetSectionId: 'mod-3-coa-admin-legal',
      targetPyqTypeId: 'type-2-coa-admin-legal',
    },
    {
      label: { en: 'Type 2C: Institutional, Consumer & Capacity Issues', hi: 'टाइप 2C: संस्थागत, उपभोक्ता एवं क्षमता समस्याएँ' },
      pct: 25,
      targetSectionId: 'mod-4-coa-institutional',
      targetPyqTypeId: 'type-3-coa-institutional',
    },
  ],
  quickRevision60Sec: [
    {
      title: { en: '1. Core Problem → Solution Equation', hi: '1. मूल सूत्र: समस्या → व्यावहारिक समाधान' },
      targetSectionId: 'mod-1-coa-decision-filter',
      points: {
        en: '• **Statement** = Problem / Situation; **Course of Action** = Step that directly solves, reduces, or investigates it.\n• Valid actions are **practical, lawful, feasible**, and matched to the severity of the problem.\n• Complementary actions (e.g. **Relief + Prevention**) BOTH follow!',
        hi: '• **कथन** = समस्या / स्थिति; **कार्यवाही** = ऐसा कदम जो समस्या को सीधे सुलझाए, कम करे या जाँचे।\n• सही कार्यवाही सदैव **व्यावहारिक, वैध, संभव** और समस्या की गंभीरता के अनुरूप होती है।\n• पूरक उपाय (जैसे **तत्काल राहत + दीर्घकालिक रोकथाम**) दोनों सही होते हैं!',
      },
    },
    {
      title: { en: '2. 4 Instant Reject Traps (Always ✗)', hi: '2. 4 तत्काल अस्वीकार जाल (सदैव ✗)' },
      targetSectionId: 'mod-1-coa-decision-filter',
      points: {
        en: '• **Extreme / Harsh / Violent**: Rusticate on 1st dress-code breach; teargas on grieving crowd; shut down entire company.\n• **Impractical / Unviable**: Open a whole new school for overflow; police checking every highway car personally.\n• **Escapist / Defiant**: Shifting BPO elsewhere; appealing a Supreme Court transparency order.\n• **Unstated Cause**: Blaming pipeline water when statement only says "water-borne diseases".',
        hi: '• **अतिवादी / कठोर / हिंसक**: पहली गलती पर निकाल देना; शोकाकुल भीड़ पर आँसू गैस; पूरी कंपनी बंद करना।\n• **अव्यावहारिक / असंभव**: अतिरिक्त छात्रों हेतु नया स्कूल खोलना; हर हाइवे गाड़ी की व्यक्तिगत जाँच।\n• **पलायनवादी / अवहेलना**: BPO को कहीं और शिफ्ट करना; सुप्रीम कोर्ट के पारदर्शिता आदेश को टालना।\n• **अप्रमाणित कारण**: बिना जाँच पाइपलाइन पानी पर दोष मढ़ना।',
      },
    },
    {
      title: { en: '3. Crisis & Lawful Enforcement Patterns', hi: '3. संकट प्रबंधन व वैध न्यायिक पैटर्न' },
      targetSectionId: 'mod-2-coa-crisis-safety',
      points: {
        en: '• **Health Outbreak**: Send medical team (`✓`) + special isolation ward (`✓`) + put local hospitals on high alert (`✓`).\n• **Crime / Accident**: Arrest & prosecute culprit (`✓`); NEVER punish homeless victims via blanket ban without shelter (`✗`).',
        hi: '• **स्वास्थ्य संकट**: विशेषज्ञ दल भेजना (`✓`) + विशेष वार्ड में इलाज (`✓`) + स्थानीय अस्पतालों को हाई अलर्ट (`✓`)।\n• **दुर्घटना / अपराध**: दोषी चालक पर न्यायिक कार्यवाही (`✓`); बिना आश्रय दिए पीड़ितों पर प्रतिबंध (`✗`)।',
      },
    },
    {
      title: { en: '4. Business, School & Policy Patterns', hi: '4. संस्थागत, उपभोक्ता व नीतिगत पैटर्न' },
      targetSectionId: 'mod-4-coa-institutional',
      points: {
        en: '• **Customer Drop**: Set up inquiry committee (`✓`) + offer new value-added schemes (`✓`).\n• **Admission Overflow**: Frame transparent **objective criteria** (`✓`), NOT open a second school (`✗`).\n• **Choice-College Frustration**: Counsel students/parents to be flexible (`✓`).',
        hi: '• **ग्राहक गिरावट**: कारण जाँच समिति बनाना (`✓`) + नई आकर्षक योजनाएँ लाना (`✓`)।\n• **प्रवेश भीड़**: पारदर्शी **वस्तुनिष्ठ मापदंड** लागू करना (`✓`), दूसरा स्कूल खोलना (`✗`)।\n• **पसंदीदा कॉलेज निराशा**: छात्रों व अभिभावकों को लचीलेपन की काउंसलिंग (`✓`)।',
      },
    },
  ],
  flowchart: {
    title: { en: 'Course of Action 5-Gate Accept / Reject Flowchart', hi: 'कथन एवं कार्यवाही: 5-द्वार स्वीकृति फ़्लोचार्ट' },
    subtitle: { en: 'Pass each proposed action through Relevance, Proportionality, Feasibility & Authority checks', hi: 'प्रत्येक कार्यवाही को प्रासंगिकता, अनुपात, व्यावहारिकता और अधिकार-क्षेत्र की कसौटी पर परखें' },
    rootLabel: { en: 'Read Statement (Problem) → Evaluate Action I & Action II Independently', hi: 'कथन (समस्या) पढ़ें → कार्यवाही I और कार्यवाही II को स्वतंत्र रूप से परखें' },
    nodes: [
      {
        id: 'coa-f1',
        step: 'GATE 1 • RELEVANCE',
        trigger: { en: 'Does the action rely on an unstated cause or go off-topic?', hi: 'क्या कार्यवाही किसी अनकहे कारण पर आधारित या विषय से भटकी है?' },
        action: { en: 'If it blames unmentioned causes (e.g. pipeline water) → REJECT immediately', hi: 'बिना उल्लेख किए किसी कारण (जैसे पाइपलाइन जल) को दोष दे → तुरंत अस्वीकार (✗)' },
        formulaChip: { en: 'No Unstated Blame!', hi: 'अप्रमाणित दोष = ✗' },
        targetSectionId: 'mod-2-coa-crisis-safety',
        targetPyqTypeId: 'type-1-coa-crisis-safety',
        tone: 'saffron',
      },
      {
        id: 'coa-f2',
        step: 'GATE 2 • FORCE',
        trigger: { en: 'Is the punishment/force extreme, violent, or disproportionate?', hi: 'क्या दंड या बल-प्रयोग अत्यधिक कठोर, हिंसक या असंतुलित है?' },
        action: { en: 'Reject teargas/rustication/company closure; accept warning, counseling & lawful trial', hi: 'आँसू गैस/निष्कासन/कंपनी बंदी अस्वीकार; चेतावनी, शांत संवाद व कानूनी जाँच स्वीकार' },
        formulaChip: { en: 'Warn 1st • Try Culprit ✓', hi: 'पहले चेतावनी • दोषी पर केस ✓' },
        targetSectionId: 'mod-3-coa-admin-legal',
        targetPyqTypeId: 'type-2-coa-admin-legal',
        tone: 'emerald',
      },
      {
        id: 'coa-f3',
        step: 'GATE 3 • FEASIBILITY',
        trigger: { en: 'Does it require impossible budget/manpower or escape the issue?', hi: 'क्या इसमें असंभव संसाधन लगते हैं या यह समस्या से भागने वाला उपाय है?' },
        action: { en: 'Reject opening new school / shifting BPO / blanket bans; accept committee & objective criteria', hi: 'नया स्कूल खोलना / BPO शिफ्ट करना अस्वीकार; समिति व वस्तुनिष्ठ नियम स्वीकार' },
        formulaChip: { en: 'Practical + Root Fix ✓', hi: 'व्यावहारिक + मूल सुधार ✓' },
        targetSectionId: 'mod-4-coa-institutional',
        targetPyqTypeId: 'type-3-coa-institutional',
        tone: 'sky',
      },
      {
        id: 'coa-f4',
        step: 'GATE 4 • COMBO',
        trigger: { en: 'Both Action I (Immediate Relief) & Action II (Prevention/Fix) pass', hi: 'जब कार्यवाही I (तत्काल राहत) और कार्यवाही II (रोकथाम/सुधार) दोनों सही हों' },
        action: { en: 'Mark BOTH I and II follow — complementary solutions strengthen each other!', hi: 'दोनों I और II सही चुनें — पूरक समाधान एक साथ मान्य होते हैं!' },
        formulaChip: { en: 'Curative + Preventive = Both ✓', hi: 'उपचार + रोकथाम = दोनों ✓' },
        targetSectionId: 'mod-1-coa-decision-filter',
        targetPyqTypeId: 'all',
        tone: 'violet',
      },
    ],
  },
  decisionMatrix: {
    title: { en: '5-Dimension Course of Action Decision Matrix', hi: '5-आयामी कार्यवाही निर्णय मैट्रिक्स' },
    rows: [
      {
        trigger: { en: '1. Relevance & Impact (प्रासंगिकता एवं प्रभाव)', hi: '1. प्रासंगिकता एवं प्रभाव (Relevance & Impact)' },
        firstCheck: { en: 'Directly mitigates or investigates the stated problem using only stated facts.', hi: 'कथन के तथ्यों के भीतर रहकर मूल या तात्कालिक समस्या को सीधे कम/जाँच करे।' },
        avoid: { en: 'Blaming an unstated cause (e.g., banning pipeline water when source isn’t stated).', hi: 'अप्रमाणित कारण मान लेना (जैसे स्रोत न लिखे होने पर भी पाइपलाइन पानी रोकना)।' },
      },
      {
        trigger: { en: '2. Proportionality & Force (संतुलित दंड एवं बल)', hi: '2. अनुपात एवं बल (Proportionality & Force)' },
        firstCheck: { en: 'Graded, lawful response: 1st-time warning, de-escalation, arresting culpable driver.', hi: 'संतुलित व वैध कदम: पहली गलती पर चेतावनी, भीड़ को शांत करना, दोषी पर केस।' },
        avoid: { en: 'Extreme reactions: rusticating on 1st breach, firing teargas on peaceful mourners, closing firm.', hi: 'अतिवादी कदम: निष्कासन, आँसू गैस चलाना या पूरी कंपनी बंद करने का आदेश देना।' },
      },
      {
        trigger: { en: '3. Practicality & Resources (व्यावहारिकता एवं संसाधन)', hi: '3. व्यावहारिकता एवं संसाधन (Practicality & Resources)' },
        firstCheck: { en: 'Realistic steps: objective admission criteria, hospital alert, counseling, advance railway notice.', hi: 'संभव उपाय: वस्तुनिष्ठ प्रवेश मानदंड, अस्पताल अलर्ट, काउंसलिंग, रेलवे की पूर्व सूचना।' },
        avoid: { en: 'Unviable burden: opening a 2nd school for overflow, personal police check of every car, night curfew.', hi: 'असंभव बोझ: नया स्कूल खोलना, हर गाड़ी की व्यक्तिगत जाँच, नागरिकों के रात्रि निकलने पर रोक।' },
      },
      {
        trigger: { en: '4. Preventive + Curative Mix (निवारक + उपचारात्मक)', hi: '4. निवारक + उपचारात्मक मिश्रण (Preventive + Curative)' },
        firstCheck: { en: 'Relief + Prevention: medical team + special ward; withdraw spoiled ration + refund; hygiene + hospital prep.', hi: 'राहत + बचाव: डॉक्टर दल + विशेष वार्ड; खराब राशन वापस + रिफंड; स्वच्छता शिक्षा + अस्पताल तैयारी।' },
        avoid: { en: 'Escapist / Defiant steps: shifting BPO elsewhere or appealing a Supreme Court transparency directive.', hi: 'पलायनवादी / टालमटोल: BPO अन्यत्र ले जाना या सुप्रीम कोर्ट के पारदर्शिता निर्देश के विरुद्ध अपील।' },
      },
      {
        trigger: { en: '5. Scope of Authority (अधिकार-क्षेत्र एवं वैधता)', hi: '5. अधिकार-क्षेत्र एवं वैधता (Scope of Authority)' },
        firstCheck: { en: 'Legitimate governance: speed-detection cameras & penalties, regular patrolling, task force for modalities.', hi: 'वैध प्रशासन: स्पीड-जाँच व जुर्माना तंत्र, नियमित पुलिस गश्त, नियम बनाने हेतु टास्क फोर्स।' },
        avoid: { en: 'Arbitrary overreach: Govt capping player/cricket-board earnings; banning roadside sleeping without shelter.', hi: 'मनमाना हस्तक्षेप: क्रिकेट बोर्ड/खिलाड़ियों की आय सीमा तय करना; आश्रय बिना सड़क किनारे सोने पर रोक।' },
      },
    ],
  },
  trapAlerts: [
    {
      title: { en: 'Trap 1: Unstated Cause Assumption Trap', hi: 'जाल 1: अनकहा कारण मान लेने का जाल' },
      detail: {
        en: 'If the statement only mentions **"water-borne diseases"**, advising people to stop drinking **pipeline water** assumes pipeline contamination without evidence and triggers needless panic!',
        hi: 'यदि कथन सिर्फ **"जल-जनित रोग"** कहे, तो **पाइपलाइन पानी** बंद करने की सलाह बिना जाँच के दोष मढ़ती है और अनावश्यक घबराहट फैलाती है → **गलत**!',
      },
    },
    {
      title: { en: 'Trap 2: Extreme Punishment / First-Resort Force', hi: 'जाल 2: अतिवादी दंड या पहले ही हिंसक बल-प्रयोग' },
      detail: {
        en: 'Words like **rusticate immediately**, **fire teargas shells**, **close down entire company**, or **complete ban on citizens** fail Proportionality unless violence/life-threat is explicitly stated.',
        hi: '**तत्काल कॉलेज से निकालना**, **आँसू गैस दागना**, **पूरी कंपनी बंद करना** या **आम लोगों पर पूर्ण प्रतिबंध** — ये सभी अनुपात नियम तोड़ते हैं!',
      },
    },
    {
      title: { en: 'Trap 3: Escapist & Victim-Blaming Solutions', hi: 'जाल 3: पलायनवादी और पीड़ित-दोषी उपाय' },
      detail: {
        en: 'Shifting a BPO to another city avoids fixing employee abuse (`✗`), and banning poor sleepers from roadsides without shelter punishes victims instead of the speeding truck driver (`✗`).',
        hi: 'कर्मचारी उत्पीड़न रोकने के बजाय BPO दूसरी जगह शिफ्ट करना (`✗`) और तेज ट्रक चालक के बजाय फुटपाथ पर सोए गरीबों पर रोक लगाना (`✗`) दोनों अमान्य हैं।',
      },
    },
    {
      title: { en: 'Trap 4: Resource-Impossible & Over-Broad Mandates', hi: 'जाल 4: संसाधन-असंभव व अति-व्यापक आदेश' },
      detail: {
        en: 'Asking one school to open another school for rejected applicants, or expecting Govt seat-expansion alone to guarantee everyone their **"choice"** of college, fails Practicality.',
        hi: 'अतिरिक्त छात्रों के लिए एक स्कूल से दूसरा नया स्कूल खुलवाना या "मनपसंद कॉलेज" के लिए अंधाधुंध सीटें बढ़ाना व्यावहारिक नहीं है।',
      },
    },
  ],
  sections: [
    {
      id: 'mod-1-coa-decision-filter',
      number: '16.1',
      shortLabel: '16.1 5-Gate Filter',
      pyqTypeId: 'all',
      title: {
        en: 'Module 1: Core Problem-Solution Equation & 5-Dimension Filter',
        hi: 'मॉड्यूल 1: समस्या-समाधान समीकरण और 5-आयामी निर्णय फ़िल्टर',
      },
      summaryTag: {
        en: 'Statement = Problem ⟹ Action = Practical Solution • 5 Criteria • Classic Reject Checklist',
        hi: 'कथन = समस्या ⟹ कार्यवाही = व्यावहारिक समाधान • 5 कसौटियाँ • तुरंत अस्वीकार सूची',
      },
      boardCards: [
        {
          id: 'c16-1-1',
          title: {
            en: '1. The Fundamental Course-of-Action Equation & Standard 5 Options',
            hi: '1. कथन एवं कार्यवाही का मूल सूत्र और मानक 5 विकल्प',
          },
          formula: 'Statement (Problem)  ⟹  Course of Action (Practical, Lawful, Proportionate Solution)',
          points: [
            {
              en: 'Treat the **Statement** as a real administrative, social, or institutional problem. A valid **Course of Action** is a step an official/authority should reasonably take to **cure, contain, investigate, or prevent** that problem.',
              hi: '**कथन** को एक वास्तविक समस्या मानें। सही **कार्यवाही** वह व्यावहारिक कदम है जिसे जिम्मेदार प्रशासन या संस्था को उस समस्या के **उपचार, नियंत्रण, जाँच या रोकथाम** हेतु उठाना चाहिए।',
            },
            {
              en: 'Never confuse **Course of Action** with **Conclusion**: an action proposes *what should be done next* (`should`), whereas a conclusion states *what must already be true*.',
              hi: '**कार्यवाही** को **निष्कर्ष** न समझें: कार्यवाही बताती है कि *आगे क्या कदम उठाना चाहिए*, जबकि निष्कर्ष बताता है कि *कथन से क्या निश्चित सत्य निकलता है*।',
            },
            {
              en: 'Standard 5 Options: `(1) Only I follows`, `(2) Only II follows`, `(3) Either I or II follows`, `(4) Neither I nor II / None follows`, `(5) Both I and II follow`.',
              hi: 'मानक 5 विकल्प: `(1) केवल I`, `(2) केवल II`, `(3) या तो I या II`, `(4) कोई भी नहीं`, `(5) दोनों I और II अनुसरण करते हैं`।',
            },
          ],
          trap: {
            en: 'Do NOT judge an action by personal anger! Even if a truck killed 5 people, teargas on grieving non-violent villagers is still REJECTED (`✗`).',
            hi: 'अपनी व्यक्तिगत भावना या गुस्से से निर्णय न लें! दुर्घटना से क्रोधित शोकाकुल भीड़ पर भी बिना हिंसा के आँसू गैस चलाना सदैव अस्वीकार (`✗`) होता है।',
          },
        },
        {
          id: 'c16-1-2',
          title: {
            en: '2. High-Yield Accept vs Reject Checklist (From Real Exam Patterns)',
            hi: '2. परीक्षा-सिद्ध स्वीकार (✓) बनाम अस्वीकार (✗) पैटर्न चेकलिस्ट',
          },
          points: [
            {
              en: '**Accept Preventive + Curative Pairs (`✓`)**: Withdraw spoiled ration + refund buyers; educate on hygiene + equip hospitals; issue advance railway notice for disruptions; deploy speed-detection cameras + enforce penalties; form task force to frame modalities.',
              hi: '**स्वीकार्य संयोजन (`✓`)**: खराब राशन वापस लेकर कीमत लौटाना; स्वच्छता जागरूकता + अस्पताल तैयार रखना; रेल बाधा की अग्रिम सूचना देना; स्पीड-जाँच व जुर्माना तंत्र; कार्यप्रणाली हेतु टास्क फोर्स बनाना।',
            },
            {
              en: '**Reject Arbitrary / Escapist / Defiant Steps (`✗`)**: Police personally checking every vehicle on highways; banning citizens from leaving homes at night; Govt capping cricket-board/player earnings; appealing a Supreme Court transparency directive instead of complying.',
              hi: '**अस्वीकार्य कदम (`✗`)**: पुलिस द्वारा हाइवे के हर वाहन की व्यक्तिगत निगरानी; रात में नागरिकों के घर से निकलने पर रोक; क्रिकेट बोर्ड/खिलाड़ियों की आय सीमा तय करना; सुप्रीम कोर्ट के पारदर्शिता आदेश को लागू करने की बजाय अपील करना।',
            },
          ],
        },
      ],
    },
    {
      id: 'mod-2-coa-crisis-safety',
      number: '16.2',
      shortLabel: '16.2 Crisis/Health',
      pyqTypeId: 'type-1-coa-crisis-safety',
      title: {
        en: 'Module 2: Crisis, Health Outbreak & Public Safety Actions',
        hi: 'मॉड्यूल 2: स्वास्थ्य संकट, महामारी व जन-सुरक्षा कार्यवाही',
      },
      summaryTag: {
        en: 'Medical Relief + Containment ✓ • Hospital Alert ✓ • Peaceful De-escalation ✓ • No Unstated Blame ✗',
        hi: 'चिकित्सा दल + विशेष वार्ड ✓ • अस्पताल हाई अलर्ट ✓ • शांत संवाद ✓ • आँसू गैस / अप्रमाणित दोष ✗',
      },
      boardCards: [
        {
          id: 'c16-2-1',
          title: {
            en: '1. Public Health Crisis vs Highway Protest Decision Rules',
            hi: '1. जन-स्वास्थ्य संकट और हाइवे विरोध प्रदर्शन नियम',
          },
          formula: 'Outbreak = Medical Team (✓) + Special Ward / Hospital Alert (✓)   |   Protest = Dialogue + Culprit Action (✓), Teargas (✗)',
          points: [
            {
              en: '**Disease Outbreak**: Deploying specialist health professionals (`✓`), isolating & treating patients in special wards (`✓`), and putting local hospitals on high alert (`✓`) are directly curative and containment-focused.',
              hi: '**रोग प्रकोप**: स्वास्थ्य विशेषज्ञों का दल भेजना (`✓`), विशेष वार्ड में उपचार (`✓`), व क्षेत्रीय अस्पतालों को हाई अलर्ट पर रखना (`✓`) — सभी व्यावहारिक व प्रभावी उपाय हैं।',
            },
            {
              en: '**Unstated-Source Trap**: Advising citizens to boycott **pipeline drinking water** when the statement only mentions "water-borne diseases" without identifying the source (`pipeline` vs `ponds/wells`) is **Invalid (✗)**.',
              hi: '**अप्रमाणित स्रोत जाल**: कथन में केवल "जल-जनित रोग" लिखा हो और पाइपलाइन का जिक्र न हो, तो पाइपलाइन जल रोकने की सलाह बिना प्रमाण घबराहट फैलाने वाली मानी जाती है (`✗`)।',
            },
            {
              en: '**Crowd / Traffic Blockade after Accident**: Firing teargas shells on grieving locals (`✗`) escalates violence; calming public sentiment, assuring legal action against the guilty driver, and deploying police (`✓`) restores peace lawfully.',
              hi: '**दुर्घटना बाद चक्काजाम**: शोकाकुल भीड़ पर आँसू गैस दागना (`✗`) गलत है; जन-भावना शांत करना, दोषी पर कार्यवाही का आश्वासन देना और पुलिस बल तैनात करना (`✓`) सही है।',
            },
          ],
          example: {
            title: { en: 'Mini-Check: Northern city faces water-borne diseases — I: Stop pipeline drinking water | II: Put hospitals on high alert', hi: 'मिनी-उदाहरण: जल-जनित रोग प्रकोप — I: पाइपलाइन पानी बंद करने की सलाह | II: अस्पतालों को हाई अलर्ट' },
            basic: {
              en: 'I blames **pipeline water** which is never stated as the contaminated source → **Reject (✗)**.\nII prepares local hospitals for incoming patient surge → **Accept (✓)**.',
              hi: 'I में **पाइपलाइन पानी** के दूषित होने का कोई प्रमाण कथन में नहीं → **अस्वीकार (✗)**।\nII से अस्पतालों की तैयारी बढ़ती है → **स्वीकार (✓)**।',
            },
            smart: {
              en: '**Unstated Cause Trap**: "Water-borne" ≠ "Pipeline water" (`I` ✗); "Hospital readiness" = universal crisis buffer (`II` ✓) → **Only II follows**!',
              hi: '**अनकहा कारण जाल**: "जल-जनित" ≠ "पाइपलाइन जल" (`I` ✗); अस्पताल अलर्ट सार्वभौमिक संकट तैयारी है (`II` ✓) → **केवल II सही**!',
            },
          },
        },
      ],
    },
    {
      id: 'mod-3-coa-admin-legal',
      number: '16.3',
      shortLabel: '16.3 Admin/Legal',
      pyqTypeId: 'type-2-coa-admin-legal',
      title: {
        en: 'Module 3: Administrative, Legal & Disciplinary Actions',
        hi: 'मॉड्यूल 3: प्रशासनिक, विधिक एवं अनुशासनात्मक कार्यवाही',
      },
      summaryTag: {
        en: 'Prosecute Culprit ✓ • Warn First-Time Offenders ✓ • No Victim Ban / Rustication / Escapist Shift ✗',
        hi: 'दोषी पर मुकदमा ✓ • पहली गलती पर चेतावनी ✓ • पीड़ित पर रोक / निष्कासन / कंपनी बंदी ✗',
      },
      boardCards: [
        {
          id: 'c16-3-1',
          title: {
            en: '1. Graded Discipline, Lawful Prosecution & Anti-Escapism Rules',
            hi: '1. क्रमिक अनुशासन, विधिक दंड और पलायनवाद-रोधी नियम',
          },
          formula: 'Minor 1st Breach → Reprimand & Warn (✓) | Rusticate (✗)   •   Accident → Try Driver (✓) | Ban Victims (✗)',
          points: [
            {
              en: '**Victim-Punishing Blanket Ban (`✗`)**: After a speeding truck injures roadside sleepers, banning poor people from sleeping on roadsides without alternative shelter punishes victims; nabbing and trying the speeding driver (`✓`) delivers real justice.',
              hi: '**पीड़ित-दोषी प्रतिबंध (`✗`)**: तेज ट्रक द्वारा फुटपाथ पर सोए लोगों को कुचलने पर बिना आश्रय दिए सोने पर रोक लगाना गलत है; दोषी ट्रक चालक को पकड़कर न्यायिक कार्यवाही करना (`✓`) सही है।',
            },
            {
              en: '**Proportionality in Discipline**: Rusticating students for violating a college dress code (`✗`) destroys careers disproportionately; reprimanding and warning **first-time** offenders (`✓`) reforms behavior fairly.',
              hi: '**अनुशासनात्मक अनुपात**: ड्रेस कोड उल्लंघन पर सीधे कॉलेज से निकालना (`✗`) अतिवादी है; पहली बार उल्लंघन करने वालों को चेतावनी व समझाइश देना (`✓`) संतुलित कार्यवाही है।',
            },
            {
              en: '**Extreme Closure vs Escapist Relocation**: When employees quit a BPO over inhuman treatment, neither shutting down the company (`✗` — destroys jobs) nor shifting it to another city (`✗` — escapes fixing abuse) solves the problem → **None follows**!',
              hi: '**बंदी बनाम पलायन**: अमानवीय व्यवहार के विरोध में कर्मचारियों के नौकरी छोड़ने पर कंपनी बंद करवाना (`✗`) व दूसरी जगह शिफ्ट करना (`✗`) — दोनों मूल समस्या नहीं सुलझाते → **कोई नहीं**!',
            },
          ],
          example: {
            title: { en: 'Mini-Check: BPO employees resign over inhuman treatment — I: Govt closes BPO | II: BPO shifts elsewhere', hi: 'मिनी-उदाहरण: अमानवीय व्यवहार पर BPO कर्मियों का इस्तीफा — I: सरकार बंद कराए | II: दूसरी जगह शिफ्ट हो' },
            basic: {
              en: 'I (Total closure) is extreme and kills livelihoods (`✗`).\nII (Shifting city) avoids reforming workplace treatment (`✗`).\nBoth fail → **Neither I nor II follows**.',
              hi: 'I (पूर्ण बंदी) अतिवादी कदम है और रोजगार छीनता है (`✗`)।\nII (जगह बदलना) मूल व्यवहार सुधारे बिना भागना है (`✗`)।\nअतः **कोई भी कार्यवाही सही नहीं**।',
            },
            smart: {
              en: '**Extreme Closure (`I` ✗) + Escapist Relocation (`II` ✗)** — neither reforms employee treatment → instant **None follows**!',
              hi: '**कठोर बंदी (`I` ✗) + पलायनवादी शिफ्ट (`II` ✗)** — किसी में भी कार्य-व्यवहार सुधार नहीं → **कोई नहीं**!',
            },
          },
        },
      ],
    },
    {
      id: 'mod-4-coa-institutional',
      number: '16.4',
      shortLabel: '16.4 Capacity/Org',
      pyqTypeId: 'type-3-coa-institutional',
      title: {
        en: 'Module 4: Institutional, Consumer & Capacity-Demand Actions',
        hi: 'मॉड्यूल 4: संस्थागत, उपभोक्ता एवं सीट-क्षमता समस्याएँ',
      },
      summaryTag: {
        en: 'Inquiry Committee + New Schemes ✓ • Objective Criteria ✓ • Counseling Flexibility ✓ • New School ✗',
        hi: 'जांच समिति + नई योजनाएँ ✓ • वस्तुनिष्ठ मापदंड ✓ • लचीलापन काउंसलिंग ✓ • नया स्कूल ✗',
      },
      boardCards: [
        {
          id: 'c16-4-1',
          title: {
            en: '1. Diagnosis + Corrective Offer & Realistic Capacity Solutions',
            hi: '1. कारण-जांच + सुधारात्मक योजना और व्यावहारिक क्षमता समाधान',
          },
          formula: 'Drop in Clients → Committee (✓) + Value Schemes (✓)   |   Seat Crunch → Objective Criteria / Counseling (✓), Open 2nd School (✗)',
          points: [
            {
              en: '**Declining Customer Demand**: Setting up an inquiry committee (`✓`) diagnoses *why* customers stopped subscribing, while launching value-added schemes (`✓`) attracts clients back — classic valid **Both follow** pair!',
              hi: '**ग्राहक घटने की समस्या**: कारण जानने हेतु समिति गठित करना (`✓`) और नए ग्राहक खींचने हेतु मूल्यवर्धित योजनाएँ लाना (`✓`) — दोनों मिलकर **दोनों सही** बनाते हैं!',
            },
            {
              en: '**School Admission Surge (`Std 1`)**: Framing transparent, **objective selection criteria** (`✓`) resolves parents’ fairness doubts; demanding that a single school immediately open a whole second school (`✗`) is financially and logistically impossible.',
              hi: '**प्रवेश आवेदनों में भारी उछाल**: चयन हेतु पारदर्शी **वस्तुनिष्ठ मापदंड** बनाना (`✓`) अभिभावकों को संतुष्ट करता है; तुरंत एक नया स्कूल खोलने को कहना (`✗`) अव्यावहारिक है।',
            },
            {
              en: '**Preference Frustration (`Choice College`)**: When the problem is students failing to enter *colleges of their choice* after Class X, counseling students & parents to stay flexible (`✓`) directly tackles preference rigidity, whereas blanket seat expansion (`✗`) ignores infrastructure/faculty limits and still can’t fit everyone into top choices.',
              hi: '**मनपसंद कॉलेज न मिलने की निराशा**: छात्रों व माता-पिता को विकल्पों में लचीला होने की सलाह/काउंसलिंग (`✓`) सीधे समस्या सुलझाती है; बिना संसाधन जांचे सीटें बढ़ाने की अनुमति (`✗`) पर्याप्त समाधान नहीं।',
            },
          ],
          example: {
            title: { en: 'Mini-Check: Unprecedented surge in Std 1 applicants — I: Objective criteria | II: Open another school', hi: 'मिनी-उदाहरण: पहली कक्षा में आवेदनों की बाढ़ — I: वस्तुनिष्ठ मापदंड | II: दूसरा स्कूल खोलना' },
            basic: {
              en: 'I establishes fair, transparent selection rules to convince parents → **Valid (✓)**.\nII forces an unrealistic capital/land burden to absorb overflow → **Impractical (✗)**.',
              hi: 'I से निष्पक्ष चयन का आधार स्पष्ट होता है → **मान्य (✓)**।\nII में हर अतिरिक्त भीड़ हेतु नया स्कूल खोलना संसाधन-असंभव है → **अव्यावहारिक (✗)**।',
            },
            smart: {
              en: '**Transparent Merit Filter (`I` ✓)** vs **Impossible Infrastructure (`II` ✗)** → **Only I follows**!',
              hi: '**वस्तुनिष्ठ नियम (`I` ✓)** बनाम **असंभव विस्तार (`II` ✗)** → **केवल I सही**!',
            },
          },
        },
      ],
    },
  ],
  typeWiseGroups: [
    {
      typeId: 'type-1-coa-crisis-safety',
      typeNumber: 1,
      title: { en: 'Type 2A: Crisis, Health & Public Safety Management', hi: 'टाइप 2A: संकट, स्वास्थ्य एवं जन-सुरक्षा कार्यवाही' },
      conceptHint: {
        en: 'Accept medical relief + hospital readiness + peaceful dialogue; reject teargas & unstated-source blame!',
        hi: 'चिकित्सा दल, अस्पताल अलर्ट व शांत संवाद स्वीकारें; आँसू गैस और बिना प्रमाण दोष मढ़ना अस्वीकार करें!',
      },
      questionIds: ['ch16-q1', 'ch16-q2', 'ch16-q3'],
    },
    {
      typeId: 'type-2-coa-admin-legal',
      typeNumber: 2,
      title: { en: 'Type 2B: Administrative, Legal & Policy Regulation', hi: 'टाइप 2B: प्रशासनिक, विधिक एवं नीतिगत कार्यवाही' },
      conceptHint: {
        en: 'Check proportionality: warn first-time rule-breakers, prosecute culprits, reject closure/escapist shifts!',
        hi: 'संतुलन जांचें: पहली गलती पर चेतावनी, अपराधी पर केस, परंतु कंपनी बंदी या पलायनवादी शिफ्टिंग अस्वीकार!',
      },
      questionIds: ['ch16-q4', 'ch16-q5', 'ch16-q6'],
    },
    {
      typeId: 'type-3-coa-institutional',
      typeNumber: 3,
      title: { en: 'Type 2C: Institutional, Consumer & Capacity Issues', hi: 'टाइप 2C: संस्थागत, उपभोक्ता एवं क्षमता समस्याएँ' },
      conceptHint: {
        en: 'Pair committee + schemes for business drops; prefer objective rules & counseling over impossible expansion.',
        hi: 'ग्राहक गिरावट में समिति + नई योजना जोड़ें; प्रवेश भीड़ में वस्तुनिष्ठ मानदंड व काउंसलिंग चुनें।',
      },
      questionIds: ['ch16-q7', 'ch16-q8', 'ch16-q9'],
    },
  ],
  pyqBank: [
    {
      id: 'ch16-q1',
      examTag: 'Concept Mastery • Type 2A (Health)',
      level: 'level1_basic',
      question: {
        en: 'Statement: Many people in the coastal town have been suffering from respiratory diseases during past few months.\nCourses of Action:\nI. The Govt. should immediately send a team of health professionals to provide medical care to the affected people.\nII. The people suffering from such diseases should be kept in a special ward and put through proper medication.',
        hi: 'कथन: पिछले कुछ महीनों के दौरान तटीय शहर के बहुत से लोग श्वास सम्बन्धी रोगों से पीड़ित हैं।\nकार्यवाहियाँ:\nI. प्रभावित लोगों को चिकित्सा सुविधा उपलब्ध कराने के लिए सरकार को तत्काल स्वास्थ्य व्यवसाय का एक दल भेजना चाहिए।\nII. ऐसे रोगों से पीड़ित लोगों को एक विशेष वार्ड में रखा जाना चाहिए और उनका उचित इलाज किया जाना चाहिए।',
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
          'केवल I कार्यवाही अनुसरण करती है',
          'केवल II कार्यवाही अनुसरण करती है',
          'या तो I या II कार्यवाही अनुसरण करती है',
          'कोई भी कार्यवाही अनुसरण नहीं करती है',
          'दोनों ही कार्यवाहियाँ अनुसरण करती हैं',
        ],
      },
      correctIndex: 4,
      solution: {
        pyqType: { en: 'Health Outbreak • Complementary Relief + Treatment', hi: 'स्वास्थ्य संकट • राहत दल + विशेष उपचार' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Action I**: Immediately dispatching a team of health professionals addresses the urgent shortage of medical care in the affected coastal town → **Valid (✓)**.\n• **Action II**: Keeping respiratory patients in a special ward with proper medication ensures focused treatment and containment → **Valid (✓)**.\n• Both are practical, humane, and mutually supportive.',
              hi: '• **कार्यवाही I**: तत्काल स्वास्थ्य विशेषज्ञों का दल भेजने से पीड़ित शहर को तुरंत चिकित्सा सहायता मिलेगी → **सही (✓)**।\n• **कार्यवाही II**: रोगियों को विशेष वार्ड में रखकर उचित इलाज करने से संक्रमण नियंत्रण व सटीक उपचार होगा → **सही (✓)**।\n• दोनों व्यावहारिक और पूरक हैं।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Public health outbreak formula: **Medical Relief Team (`I` ✓) + Isolation & Proper Treatment (`II` ✓)** ⇒ **Both I and II follow**!',
              hi: 'स्वास्थ्य प्रकोप सूत्र: **मेडिकल टीम भेजना (`I` ✓) + विशेष वार्ड में इलाज (`II` ✓)** ⇒ **दोनों अनुसरण करती हैं**!',
            },
          },
        ],
        takeaway: {
          en: 'When two non-conflicting actions cover immediate relief and structured treatment/containment, both are valid together.',
          hi: 'जब दो उपाय क्रमशः तत्काल सहायता और व्यवस्थित उपचार दें, तो वे दोनों एक साथ मान्य होते हैं।',
        },
      },
    },
    {
      id: 'ch16-q2',
      examTag: 'Concept Mastery • Type 2A (Unstated Cause)',
      level: 'level2_mod',
      question: {
        en: 'Statement: Very large numbers of people from northern part of the city are suffering from water borne diseases.\nCourses of Action:\nI. The municipal authority should advise people living in the area not to use water supplied through pipeline for drinking purpose.\nII. The local hospitals should be put on high alert to tackle the emerging crisis.',
        hi: 'कथन: शहर के उत्तरी क्षेत्र से बहुत से लोग जल से उत्पन्न होने वाली बीमारियों से ग्रसित हो रहे हैं।\nकार्यवाहियाँ:\nI. नगर निगम को क्षेत्र में रहने वाले लोगों को सलाह देनी चाहिए कि पाइपलाइन द्वारा प्रवाहित किये गए जल का प्रयोग पीने के लिए न करें।\nII. त्रासदी से बचने के लिए क्षेत्रीय अस्पतालों में हाई अलर्ट लगा देना चाहिए।',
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
          'केवल I कार्यवाही अनुसरण करती है',
          'केवल II कार्यवाही अनुसरण करती है',
          'या तो I या II कार्यवाही अनुसरण करती है',
          'कोई भी कार्यवाही अनुसरण नहीं करती है',
          'दोनों ही कार्यवाहियाँ अनुसरण करती हैं',
        ],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Crisis Management • Unstated Cause Trap', hi: 'संकट प्रबंधन • अप्रमाणित कारण जाल' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Action I**: The statement says people suffer from "water borne diseases", NOT that **pipeline supply** is contaminated. Telling citizens to avoid pipeline water without testing or proof creates baseless panic and cuts off the primary water source → **Invalid (✗)**.\n• **Action II**: Putting local hospitals on high alert prepares beds, doctors, and medicines for the emerging surge → **Valid (✓)**.',
              hi: '• **कार्यवाही I**: कथन में केवल "जल-जनित रोग" कहा गया है, यह कहीं नहीं लिखा कि **पाइपलाइन का पानी** दूषित है। बिना जाँच के पाइपलाइन पानी रोकने की सलाह अनावश्यक घबराहट व जल संकट खड़ा करेगी → **गलत (✗)**।\n• **कार्यवाही II**: अस्पतालों को हाई अलर्ट पर रखने से आपात चिकित्सा तैयारी सुनिश्चित होती है → **सही (✓)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '**Unstated Cause Trap**: `"Water-borne diseases"` ≠ `"Pipeline water"` (`I` ✗); `"Hospital high alert"` = direct crisis readiness (`II` ✓) ⇒ **Only II follows**!',
              hi: '**अप्रमाणित कारण जाल**: `"जल-जनित रोग"` ≠ `"पाइपलाइन जल"` (`I` ✗); अस्पताल अलर्ट सीधे संकट तैयारी है (`II` ✓) ⇒ **केवल II सही**!',
            },
          },
        ],
        trap: {
          en: 'Never assume a specific culprit (`pipeline`) when the statement keeps the source generic (`water borne`) — unless Action I says "test pipeline samples"!',
          hi: 'यदि कथन में स्रोत स्पष्ट न हो, तो किसी एक स्रोत (`पाइपलाइन`) पर प्रतिबंध की बजाय पहले जाँच होनी चाहिए!',
        },
        takeaway: {
          en: 'Preparedness actions (hospital alert, medical team) are safe and valid; unverified bans on essential supplies are rejected.',
          hi: 'आपात तैयारी वाले कदम मान्य होते हैं, पर बिना जाँच आवश्यक आपूर्ति रोकने वाली सलाह अमान्य होती है।',
        },
      },
    },
    {
      id: 'ch16-q3',
      examTag: 'Concept Mastery • Type 2A (Crowd Safety)',
      level: 'level2_mod',
      question: {
        en: 'Statement: A large number of people gathered on the highway blocking the traffic movement to protest the killing of five locals by a speeding vehicle.\nCourses of Action:\nI. The police should fire teargas shells to disperse the crowd.\nII. The police authority should calm down the sentiment of the crowd assuring action against the culprit and deploy police personnel at the spot.',
        hi: 'कथन: तेजगति से आ रहे वाहन ने पांच व्यक्तियों को कुचल दिया जिसके कारण विरोध प्रदर्शन के लिए लोग हाइवे पर एकत्रित हो गए और यातायात के आवागमन पर रोक लगा दी।\nकार्यवाहियाँ:\nI. भीड़ को हटाने के लिए पुलिस को आंसू गैस का प्रयोग करना चाहिए।\nII. पुलिस अधिकारियों को चाहिए कि जन भावनाओं को शांत करें, अपराधियों के खिलाफ कार्यवाही का आश्वासन दें और उस स्थान पर पुलिस बल तैनात करें।',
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
          'केवल I कार्यवाही अनुसरण करती है',
          'केवल II कार्यवाही अनुसरण करती है',
          'या तो I या II कार्यवाही अनुसरण करती है',
          'कोई भी कार्यवाही अनुसरण नहीं करती है',
          'दोनों ही कार्यवाहियाँ अनुसरण करती हैं',
        ],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Public Order • Force vs De-escalation', hi: 'जन-व्यवस्था • बल-प्रयोग बनाम शांत संवाद' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Action I**: Firing teargas shells on grieving locals (not described as violent/armed) is an extreme, provocative escalation that can trigger riots and injuries → **Invalid (✗)**.\n• **Action II**: Calming public sentiment, promising strict legal action against the guilty driver, and deploying police personnel at the spot restores peace and traffic lawfully → **Valid (✓)**.',
              hi: '• **कार्यवाही I**: अपनों की मौत से दुखी प्रदर्शनकारियों पर (बिना हिंसा के) सीधे आँसू गैस चलाना अत्यधिक कठोर व स्थिति भड़काने वाला कदम है → **गलत (✗)**।\n• **कार्यवाही II**: लोगों की भावनाओं को शांत करना, दोषी पर कार्यवाही का भरोसा देना और पुलिस तैनात करना मानवीय व वैध समाधान है → **सही (✓)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Reject **first-resort violent force** (`teargas/lathi-charge` in `I` ✗) when **peaceful de-escalation + legal assurance** (`II` ✓) is available ⇒ **Only II follows**!',
              hi: 'जहाँ **शांत संवाद व कानूनी आश्वासन (`II` ✓)** मौजूद हो, वहाँ पहले ही **हिंसक बल-प्रयोग (`आँसू गैस` in `I` ✗)** अस्वीकार ⇒ **केवल II सही**!',
            },
          },
        ],
        trap: {
          en: 'Traffic blockade is serious, but police force (`teargas/firing`) is NEVER a valid first course of action against bereaved citizens.',
          hi: 'यातायात जाम होने पर भी शोकाकुल नागरिकों पर तुरंत आँसू गैस या लाठीचार्ज कभी पहली मान्य कार्यवाही नहीं होती।',
        },
        takeaway: {
          en: 'Always prefer persuasion, lawful assurance, and preventive deployment over coercive force.',
          hi: 'दमनकारी बल की अपेक्षा संवाद, न्यायिक भरोसा और शांति व्यवस्था बनाए रखने वाले उपाय चुनें।',
        },
      },
    },
    {
      id: 'ch16-q4',
      examTag: 'Concept Mastery • Type 2B (Legal)',
      level: 'level1_basic',
      question: {
        en: 'Statement: A speeding truck has seriously injured many persons sleeping on the roadside early in the morning.\nCourses of Action:\nI. The local administration should immediately put a complete ban on people sleeping on the roadsides.\nII. The driver of the speeding truck should be nabbed and tried for the crime he committed.',
        hi: 'कथन: तेज गति से जाते हुए एक ट्रक ने प्रातःकाल सड़क के किनारे सोए हुए बहुत से लोगों को गंभीर रूप से घायल कर दिया है।\nकार्यवाहियाँ:\nI. स्थानीय प्रशासन के द्वारा सड़क के किनारे सोने पर तत्काल प्रतिबंध लगा दिया जाना चाहिए।\nII. तेज गति से चलने वाले ट्रक के ड्राइवर को पकड़कर उस पर किए गए अपराध हेतु न्यायिक कार्यवाही की जानी चाहिए।',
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
          'केवल I कार्यवाही अनुसरण करती है',
          'केवल II कार्यवाही अनुसरण करती है',
          'या तो I या II कार्यवाही अनुसरण करती है',
          'कोई भी कार्यवाही अनुसरण नहीं करती है',
          'दोनों ही कार्यवाहियाँ अनुसरण करती हैं',
        ],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Legal Justice • Blanket Ban vs Prosecution', hi: 'विधिक न्याय • प्रतिबंध बनाम दंडात्मक कार्यवाही' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Action I**: Immediately imposing a blanket ban on sleeping on roadsides without arranging night shelters is impractical and punishes homeless victims instead of fixing reckless driving → **Invalid (✗)**.\n• **Action II**: Catching and prosecuting the driver of the speeding truck is direct, lawful justice and creates road-safety deterrence → **Valid (✓)**.',
              hi: '• **कार्यवाही I**: बिना रैन-बसेरे/आश्रय की व्यवस्था किए सड़क किनारे सोने पर तुरंत पूर्ण प्रतिबंध लगाना अव्यावहारिक है और पीड़ितों को ही दंडित करता है → **गलत (✗)**।\n• **कार्यवाही II**: तेज ट्रक के दोषी ड्राइवर को पकड़कर मुकदमा चलाना सीधे न्याय व भविष्य की रोकथाम सुनिश्चित करता है → **सही (✓)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '**Blanket Ban without Shelter = Reject (`I` ✗)**; **Lawful Prosecution of Culprit = Accept (`II` ✓)** ⇒ **Only II follows**!',
              hi: '**बिना विकल्प पूर्ण प्रतिबंध = गलत (`I` ✗)**; **अपराधी पर न्यायिक कार्यवाही = सही (`II` ✓)** ⇒ **केवल II सही**!',
            },
          },
        ],
        trap: {
          en: 'Don’t treat "preventing roadside sleeping" as practical when no shelter alternative is mentioned — instant blanket bans on helpless people are always invalid.',
          hi: 'बिना वैकल्पिक आवास के गरीबों पर प्रतिबंध को सुरक्षा उपाय समझ बैठने की गलती न करें!',
        },
        takeaway: {
          en: 'Hold the negligent offender accountable under law rather than penalizing vulnerable victims.',
          hi: 'पीड़ितों पर पाबंदी लगाने की बजाय दोषी व्यक्ति पर कानूनी कार्यवाही ही वैध मार्ग है।',
        },
      },
    },
    {
      id: 'ch16-q5',
      examTag: 'Concept Mastery • Type 2B (Discipline)',
      level: 'level1_basic',
      question: {
        en: 'Statement: The local college principal has ordered that all the students must strictly adhere to the dress code stipulated by the college authority in the admission brochure.\nCourses of Action:\nI. Those students who are found to violate the dress code should be rusticated from the college.\nII. Those students who are found to violate the dress code for the first time should be reprimanded and be warned against further violation.',
        hi: 'कथन: स्थानीय कॉलेज के प्राचार्य ने आदेश दिया है कि प्रवेश विवरणिका में कॉलेज प्राधिकरण द्वारा तय किए गए ड्रेस कोड का सभी छात्रों द्वारा सख्ती से पालन किया जाना चाहिए।\nकार्यवाहियाँ:\nI. ड्रेस कोड का उल्लंघन करने वाले छात्रों को कॉलेज से निकाल दिया जाना चाहिए।\nII. पहली बार ड्रेस कोड का उल्लंघन करने वाले छात्रों को डांटा जाना चाहिए और आगे उल्लंघन न करने की चेतावनी देनी चाहिए।',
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
          'केवल I कार्यवाही अनुसरण करती है',
          'केवल II कार्यवाही अनुसरण करती है',
          'या तो I या II कार्यवाही अनुसरण करती है',
          'कोई भी कार्यवाही अनुसरण नहीं करती है',
          'दोनों ही कार्यवाहियाँ अनुसरण करती हैं',
        ],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Disciplinary Proportionality • Warn vs Rusticate', hi: 'अनुशासन अनुपात • चेतावनी बनाम निष्कासन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Action I**: Rusticating (expelling) students solely for violating a dress code is disproportionately harsh and ruins academic futures → **Invalid (✗)**.\n• **Action II**: Reprimanding first-time violators and issuing a formal warning against repeat violations is balanced, corrective, and proportionate → **Valid (✓)**.',
              hi: '• **कार्यवाही I**: केवल ड्रेस कोड तोड़ने पर छात्रों को कॉलेज से निकाल देना अत्यधिक कठोर दंड है → **गलत (✗)**।\n• **कार्यवाही II**: पहली बार उल्लंघन पर डांटना व भविष्य हेतु चेतावनी देना संतुलित व सुधारात्मक कार्यवाही है → **सही (✓)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '**Proportionality Rule**: `"Rusticated"` for a minor dress-code breach = **Extreme Trap (`I` ✗)**; `"First-time warning"` = **Balanced (`II` ✓)** ⇒ **Only II follows**!',
              hi: '**संतुलन नियम**: मामूली गलती पर `"निष्कासन"` = **अतिवादी जाल (`I` ✗)**; `"पहली बार चेतावनी"` = **संतुलित (`II` ✓)** ⇒ **केवल II सही**!',
            },
          },
        ],
        takeaway: {
          en: 'In institutional discipline questions, graded steps (warning/fine) always beat irreversible expulsion (`rustication/termination`).',
          hi: 'संस्थागत अनुशासन में पहले चेतावनी/सुधार के कदम सही होते हैं, सीधे बर्खास्तगी या निष्कासन नहीं।',
        },
      },
    },
    {
      id: 'ch16-q6',
      examTag: 'Concept Mastery • Type 2B (Escapism)',
      level: 'level3_hard',
      question: {
        en: 'Statement: Majority of the city employees in the renowned BPO company have left their jobs to protest against inhuman treatment meted out to them by the company.\nCourses of Action:\nI. The Govt. should immediately order the BPO company to close down its operation.\nII. The BPO company should shift its operations to some other place to continue its operations.',
        hi: 'कथन: एक प्रसिद्ध BPO कंपनी में कार्यरत शहर के कर्मचारियों ने कंपनी द्वारा किए गए अमानवीय व्यवहार के खिलाफ विरोध स्वरूप अपनी नौकरियां छोड़ दी हैं।\nकार्यवाहियाँ:\nI. सरकार को BPO कंपनी को अपने परिचालन बंद करने का आदेश तत्काल देना चाहिए।\nII. BPO कंपनी को उनके परिचालनों को जारी रखने के लिए तत्काल अपने परिचालनों को किसी दूसरी जगह ले जाना चाहिए।',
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
          'केवल I कार्यवाही अनुसरण करती है',
          'केवल II कार्यवाही अनुसरण करती है',
          'या तो I या II कार्यवाही अनुसरण करती है',
          'कोई भी कार्यवाही अनुसरण नहीं करती है',
          'दोनों ही कार्यवाहियाँ अनुसरण करती हैं',
        ],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Workplace Policy • Extreme Closure + Escapism', hi: 'कार्यस्थल नीति • कठोर बंदी + पलायनवाद' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Action I**: Ordering total shutdown of the company immediately is extreme — it kills jobs and economic activity instead of investigating/reforming employee treatment → **Invalid (✗)**.\n• **Action II**: Shifting operations elsewhere is an escapist tactic that tries to dodge local protest without correcting the inhuman treatment → **Invalid (✗)**.\n• Neither action solves the core problem (inhuman treatment).',
              hi: '• **कार्यवाही I**: जाँच या सुधार के बजाय कंपनी को सीधे बंद करने का सरकारी आदेश अतिवादी है व रोजगार नष्ट करता है → **गलत (✗)**।\n• **कार्यवाही II**: अमानवीय व्यवहार सुधारे बिना कंपनी को दूसरे शहर ले जाना पलायनवादी रवैया है → **गलत (✗)**।\n• दोनों में से कोई भी मूल समस्या नहीं सुलझाती।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '**Extreme Closure (`I` ✗) + Escapist Relocation (`II` ✗)** — neither fixes workplace abuse ⇒ **Neither I nor II follows**!',
              hi: '**अतिवादी बंदी (`I` ✗) + पलायनवादी स्थानांतरण (`II` ✗)** — दोनों मूल दोष से भाग रहे हैं ⇒ **कोई भी कार्यवाही सही नहीं**!',
            },
          },
        ],
        trap: {
          en: 'A valid action here would be Govt investigating abuse + directing BPO to reform HR policy — since neither option does that, pick **Neither**!',
          hi: 'सही कार्यवाही मानव-अधिकार जाँच व कार्य-संस्कृति सुधार होती; दोनों में वह न होने से "कोई नहीं" चुनें!',
        },
        takeaway: {
          en: 'Never pick `I` or `II` out of sympathy for the statement if BOTH given actions are flawed.',
          hi: 'यदि दिए गए दोनों विकल्प दोषपूर्ण हों, तो जबरदस्ती किसी एक को सही न मानें — "कोई नहीं" चुनें।',
        },
      },
    },
    {
      id: 'ch16-q7',
      examTag: 'Concept Mastery • Type 2C (Business)',
      level: 'level1_basic',
      question: {
        en: 'Statement: There has been a substantial drop in the number of people opting for new telephone connection from the public sector telephone company in the recent months.\nCourses of Action:\nI. The public sector telephone company should immediately set up a committee to identify the reasons for the drop.\nII. The public sector telephone company should offer new schemes with value added services to woo the new clients.',
        hi: 'कथन: हाल के महीनों में सरकारी क्षेत्र की टेलीफोन कम्पनी से नया टेलीफोन कनेक्शन लेने के इच्छुक लोगों की संख्या में भारी गिरावट आई है।\nकार्यवाहियाँ:\nI. सरकारी क्षेत्र की टेलीफोन कम्पनी को इस गिरावट के कारणों का पता लगाने के लिए तत्काल एक समिति स्थापित करनी चाहिए।\nII. नये ग्राहकों को आकर्षित करने के लिए सरकारी क्षेत्र की टेलीफोन कम्पनी को योजित मूल्यावली से बनी नई योजनाएं पेश करनी चाहिए।',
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
          'केवल I कार्यवाही अनुसरण करती है',
          'केवल II कार्यवाही अनुसरण करती है',
          'या तो I या II कार्यवाही अनुसरण करती है',
          'कोई भी कार्यवाही अनुसरण नहीं करती है',
          'दोनों ही कार्यवाहियाँ अनुसरण करती हैं',
        ],
      },
      correctIndex: 4,
      solution: {
        pyqType: { en: 'Consumer Strategy • Diagnosis + New Offer', hi: 'उपभोक्ता रणनीति • कारण जाँच + नई योजना' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Action I**: Setting up a committee immediately diagnoses the exact operational, service, or pricing reasons behind the drop in new connections → **Valid (✓)**.\n• **Action II**: Offering fresh schemes with value-added services constructively boosts attractiveness to regain new subscribers → **Valid (✓)**.',
              hi: '• **कार्यवाही I**: समिति बनाने से ग्राहकों की गिरावट के वास्तविक सेवा/मूल्य कारणों का पता चलेगा → **सही (✓)**।\n• **कार्यवाही II**: मूल्यवर्धित सेवाओं वाली नई योजनाएँ लाने से नए ग्राहक आकर्षित होंगे → **सही (✓)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '**Diagnosis (`Committee`, `I` ✓) + Corrective Offer (`New Schemes`, `II` ✓)** = Classic valid double-action pattern ⇒ **Both I and II follow**!',
              hi: '**कारण-खोज (`समिति`, `I` ✓) + आकर्षक सुधार (`नई योजना`, `II` ✓)** = मानक दोहरी सही कार्यवाही ⇒ **दोनों अनुसरण करती हैं**!',
            },
          },
        ],
        takeaway: {
          en: 'Combining root-cause inquiry (`committee/survey`) with practical market improvement (`value-added plans`) is textbook valid administration.',
          hi: 'समस्या की जाँच समिति के साथ व्यावहारिक सेवा सुधार एक आदर्श दोहरी कार्यवाही बनाते हैं।',
        },
      },
    },
    {
      id: 'ch16-q8',
      examTag: 'Concept Mastery • Type 2C (Capacity)',
      level: 'level2_mod',
      question: {
        en: 'Statement: There has been an unprecedented increase in the number of students applying for admission to first Std. in a local school, making it difficult for the school authority to convince the parents of rejected applicants.\nCourses of Action:\nI. The school authority should immediately put in place objective criteria for admitting students to select the required number.\nII. The school authority should open another school in the area to accommodate the remaining students.',
        hi: 'कथन: एक स्थानीय स्कूल में पहली कक्षा में प्रवेश के लिए आवेदन करने वाले विद्यार्थियों की संख्या में अभूतपूर्व वृद्धि हुई है, जिससे अस्वीकृत आवेदकों के माता-पिता को यह विश्वास दिलाने में स्कूल प्राधिकारियों को कठिनाई हुई है।\nकार्यवाहियाँ:\nI. स्कूल प्राधिकारियों को आवश्यक संख्या के चयन हेतु विद्यार्थियों को प्रवेश देने सम्बन्धी वस्तुनिष्ठ मापदण्ड तत्काल दर्शाने चाहिए।\nII. शेष विद्यार्थियों के समावेश के लिए स्कूल प्राधिकारियों को उस क्षेत्र में दूसरा स्कूल खोलना चाहिए।',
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
          'केवल I कार्यवाही अनुसरण करती है',
          'केवल II कार्यवाही अनुसरण करती है',
          'या तो I या II कार्यवाही अनुसरण करती है',
          'कोई भी कार्यवाही अनुसरण नहीं करती है',
          'दोनों ही कार्यवाहियाँ अनुसरण करती हैं',
        ],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Institutional Selection • Fair Criteria vs Impossible Build', hi: 'संस्थागत चयन • वस्तुनिष्ठ नियम बनाम नया स्कूल' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Action I**: Putting transparent, objective admission criteria in place directly explains why certain applicants are selected and convinces rejected parents of fairness → **Valid (✓)**.\n• **Action II**: Requiring a single local school to immediately open a whole second school just to absorb surplus applicants is financially, legally, and logistically unviable → **Invalid (✗)**.',
              hi: '• **कार्यवाही I**: स्पष्ट व वस्तुनिष्ठ प्रवेश मानदंड लागू करने से चयन प्रक्रिया पारदर्शी बनती है और अस्वीकृत छात्रों के अभिभावकों को संतुष्ट करना संभव होता है → **सही (✓)**।\n• **कार्यवाही II**: अतिरिक्त आवेदकों के लिए तुरंत एक नया स्कूल खोल देना संसाधन व समय की दृष्टि से अव्यावहारिक है → **गलत (✗)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '**Objective Selection (`I` ✓)** vs **Resource-Impossible Expansion (`II` ✗)** ⇒ **Only I follows**!',
              hi: '**पारदर्शी चयन मापदंड (`I` ✓)** बनाम **असंभव नया स्कूल निर्माण (`II` ✗)** ⇒ **केवल I सही**!',
            },
          },
        ],
        takeaway: {
          en: 'When seats are fixed, transparency (`objective criteria`) is realistic; building a brand-new school on demand is not.',
          hi: 'सीमित सीटों में पारदर्शी मापदंड बनाना व्यावहारिक है, न कि हर मांग पर तुरंत नई इमारत/स्कूल खोलना।',
        },
      },
    },
    {
      id: 'ch16-q9',
      examTag: 'Concept Mastery • Type 2C (Policy)',
      level: 'level3_hard',
      question: {
        en: 'Statement: More number of students passing Xth class examination has resulted into frustration among children for not getting admissions in colleges of their choice.\nCourses of Action:\nI. Govt. should permit the colleges to increase the number of seats.\nII. Children and their parents should be counseled for being flexible on the choice of college.',
        hi: 'कथन: अधिक संख्या में विद्यार्थियों द्वारा दसवीं की परीक्षा पास करने के परिणाम स्वरूप बच्चे निराश हो गए हैं क्योंकि उन्हें अपनी पसंद के कॉलेजों में प्रवेश नहीं मिल पाया है।\nकार्यवाहियाँ:\nI. सरकार को कॉलेजों को सीटों की संख्या बढ़ाने की अनुमति देनी चाहिए।\nII. बच्चों और उनके माता-पिताओं को कॉलेज की पसंदगी में लचीला होने की सलाह दी जानी चाहिए।',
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
          'केवल I कार्यवाही अनुसरण करती है',
          'केवल II कार्यवाही अनुसरण करती है',
          'या तो I या II कार्यवाही अनुसरण करती है',
          'कोई भी कार्यवाही अनुसरण नहीं करती है',
          'दोनों ही कार्यवाहियाँ अनुसरण करती हैं',
        ],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Education Capacity • Choice Rigidity vs Counseling', hi: 'शैक्षिक समस्या • पसंद की कठोरता बनाम काउंसलिंग' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• **Action I**: Simply permitting colleges to add seats ignores classroom/faculty infrastructure limits and still cannot fit every student into a few "top choice" colleges → **Invalid (✗)**.\n• **Action II**: The core problem stated is frustration from *not getting colleges of their choice* (not zero education access). Counseling students and parents to remain flexible directly eases this frustration practically → **Valid (✓)**.',
              hi: '• **कार्यवाही I**: कॉलेजों को सीट बढ़ाने की अनुमति दे देने से भी सभी छात्रों को चुनिंदा "पसंदीदा" कॉलेज नहीं मिल सकते और इसमें संसाधन-क्षमता की अनदेखी है → **गलत (✗)**।\n• **कार्यवाही II**: समस्या "अपनी पसंद के कॉलेज" न मिलने से उपजी निराशा है; छात्रों और अभिभावकों को विकल्पों में लचीला होने की सलाह देना सीधे व्यावहारिक समाधान है → **सही (✓)**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Keyword check: Problem = **"not getting colleges of their choice"** (rigidity), NOT "no colleges at all" → Realistic **counseling (`II` ✓)** beats blanket seat inflation (`I` ✗) ⇒ **Only II follows**!',
              hi: 'मुख्य शब्द: समस्या **"पसंदीदा कॉलेज न मिलना"** है, न कि कॉलेजों का पूर्ण अभाव → व्यावहारिक **काउंसलिंग (`II` ✓)** सही, सीट वृद्धि (`I` ✗) नहीं ⇒ **केवल II सही**!',
            },
          },
        ],
        trap: {
          en: 'Many students mistakenly mark "Both follow" thinking more seats help — read closely: the problem is specifically about **colleges of their choice**!',
          hi: 'सीट बढ़ाने को आसान मानकर "दोनों सही" न लगाएं — कथन में विशेष रूप से **"अपनी पसंद के कॉलेज"** की समस्या लिखी है!',
        },
        takeaway: {
          en: 'Always align the solution to the exact phrasing of the bottleneck (`choice rigidity` → `counseling`).',
          hi: 'हमेशा कथन के सटीक अवरोध (`पसंद की जिद` → `काउंसलिंग`) से मेल खाती कार्यवाही चुनें।',
        },
      },
    },
  ],
  tables: [
    {
      id: 't1',
      title: { en: 'Table 16.1: Complete 5-Dimension Accept vs Reject Decision Matrix', hi: 'तालिका 16.1: संपूर्ण 5-आयामी स्वीकार बनाम अस्वीकार निर्णय मैट्रिक्स' },
      headers: {
        en: ['Criteria Dimension', 'ACCEPT (Valid Course of Action ✓)', 'REJECT (Invalid / Trap ✗)'],
        hi: ['मानदंड आयाम', 'स्वीकार (सही कार्यवाही ✓)', 'अस्वीकार (गलत / जाल ✗)'],
      },
      rows: [
        [
          { en: 'Relevance & Impact', hi: 'प्रासंगिकता एवं प्रभाव' },
          { en: 'Directly addresses, mitigates, or investigates the stated root/immediate problem.', hi: 'कथन में दी गई मूल/तात्कालिक समस्या को सीधे कम करे या जाँचे।' },
          { en: 'Off-topic or relies on unstated assumptions (e.g. blaming pipeline water when source isn’t stated).', hi: 'विषय से भटकाव या अनकहा कारण मानना (जैसे स्रोत न होने पर पाइपलाइन पानी रोकना)।' },
        ],
        [
          { en: 'Proportionality & Force', hi: 'संतुलित अनुपात व बल' },
          { en: 'Balanced, lawful, graded action (1st-time warning; arresting & trying culpable driver).', hi: 'संतुलित, वैध दंड (पहली बार चेतावनी; दोषी चालक पर न्यायिक कार्यवाही)।' },
          { en: 'Extreme / Harsh / Violent (rusticating on 1st breach; firing teargas on mourners; closing firm).', hi: 'अतिवादी / हिंसक (पहली गलती पर निकालना; शोकाकुल भीड़ पर आँसू गैस; कंपनी बंदी)।' },
        ],
        [
          { en: 'Practicality & Resources', hi: 'व्यावहारिकता व संसाधन' },
          { en: 'Feasible steps (objective admission criteria; counseling flexibility; hospital alert; advance rail notice).', hi: 'संभव उपाय (वस्तुनिष्ठ प्रवेश नियम; काउंसलिंग; अस्पताल अलर्ट; रेल की पूर्व सूचना)।' },
          { en: 'Impractical burden (opening a 2nd school for overflow; police checking every car; night curfew).', hi: 'अव्यावहारिक बोझ (नया स्कूल खोलना; हर हाइवे गाड़ी की जाँच; रात बाहर निकलने पर रोक)।' },
        ],
        [
          { en: 'Preventive + Curative', hi: 'रोकथाम + उपचार' },
          { en: 'Medical team + special ward; withdraw spoiled ration + refund; educate hygiene + equip hospitals.', hi: 'मेडिकल दल + विशेष वार्ड; खराब राशन वापस + रिफंड; स्वच्छता शिक्षा + अस्पताल तैयारी।' },
          { en: 'Escapist / Defiant (shifting BPO elsewhere; appealing a Supreme Court transparency directive).', hi: 'पलायनवादी / अवहेलना (BPO अन्यत्र ले जाना; सुप्रीम कोर्ट पारदर्शिता आदेश पर अपील)।' },
        ],
        [
          { en: 'Scope of Authority', hi: 'अधिकार-क्षेत्र व वैधता' },
          { en: 'Legitimate enforcement (speed-detection & fines; regular patrolling; task force for modalities).', hi: 'वैध नियंत्रण (स्पीड-जाँच व जुर्माना; नियमित गश्त; नियम हेतु टास्क फोर्स)।' },
          { en: 'Arbitrary overreach (Govt capping cricket board/player pay; banning roadside sleeping without shelter).', hi: 'मनमाना हस्तक्षेप (क्रिकेट बोर्ड आय सीमा तय करना; आश्रय बिना सोने पर रोक)।' },
        ],
      ],
    },
    {
      id: 't2',
      title: { en: 'Table 16.2: Instant Pattern Recognition Cheat Sheet', hi: 'तालिका 16.2: त्वरित पैटर्न पहचान तालिका' },
      headers: {
        en: ['Problem Pattern', 'Expected Valid Action (✓)', 'Common Exam Trap (✗)'],
        hi: ['समस्या का प्रकार', 'अपेक्षित सही कार्यवाही (✓)', 'सामान्य परीक्षा जाल (✗)'],
      },
      rows: [
        [
          { en: 'Disease / Outbreak', hi: 'रोग / महामारी प्रकोप' },
          { en: 'Send health team + special ward + hospital alert', hi: 'स्वास्थ्य दल + विशेष वार्ड + अस्पताल अलर्ट' },
          { en: 'Banning pipeline water when source isn’t stated', hi: 'बिना प्रमाण पाइपलाइन पानी बंद करने की सलाह' },
        ],
        [
          { en: 'Highway Accident Protest', hi: 'दुर्घटना बाद चक्काजाम' },
          { en: 'Calm crowd + assure culprit action + deploy police', hi: 'भीड़ शांत करना + दोषी पर कार्यवाही का भरोसा + बल तैनाती' },
          { en: 'Firing teargas / lathi-charge as first resort', hi: 'पहली ही कार्यवाही में आँसू गैस या लाठीचार्ज' },
        ],
        [
          { en: 'Rule Breach / Workplace Abuse', hi: 'नियम उल्लंघन / दुर्व्यवहार' },
          { en: 'First-time warning / HR reform & probe', hi: 'पहली बार चेतावनी / नीति सुधार व जाँच' },
          { en: 'Rustication / company closure / shifting city', hi: 'सीधे निष्कासन / कंपनी बंदी / अन्यत्र शिफ्ट' },
        ],
        [
          { en: 'Drop in PSU Clients / Seat Surge', hi: 'ग्राहक गिरावट / प्रवेश भीड़' },
          { en: 'Inquiry committee + value schemes / objective criteria + counseling', hi: 'जाँच समिति + नई योजनाएँ / वस्तुनिष्ठ नियम + काउंसलिंग' },
          { en: 'Opening a new school / blind seat inflation', hi: 'नया स्कूल खोलना / बिना संसाधन सीटें बढ़ाना' },
        ],
      ],
    },
  ],
  flashcards: [
    {
      front: { en: 'What is the core Problem → Solution rule in Course of Action?', hi: 'कथन एवं कार्यवाही में समस्या → समाधान का मूल नियम क्या है?' },
      back: { en: 'Statement = Problem; Valid Course of Action = Practical, lawful, proportionate step that directly reduces/solves/investigates it.', hi: 'कथन = समस्या; सही कार्यवाही = व्यावहारिक, वैध और संतुलित कदम जो समस्या को सीधे कम करे, सुलझाए या जाँचे।' },
    },
    {
      front: { en: 'Why is "advise people not to drink pipeline water" invalid for "water-borne diseases"?', hi: '"जल-जनित रोग" होने पर "पाइपलाइन का पानी न पिएँ" क्यों गलत माना जाता है?' },
      back: { en: 'Unstated Cause Trap! The statement never proved pipeline water is the source — banning it without testing creates panic.', hi: 'अप्रमाणित कारण जाल! कथन में पाइपलाइन जल के दूषित होने का कोई प्रमाण नहीं है।' },
    },
    {
      front: { en: 'Should police fire teargas to clear grieving villagers blocking a highway after 5 deaths?', hi: '5 मौतों से दुखी ग्रामीणों का चक्काजाम हटाने हेतु पुलिस को आँसू गैस दागनी चाहिए?' },
      back: { en: 'NO! First-resort violence on non-violent mourners is extreme; calm sentiment, assure action against culprit & deploy police.', hi: 'नहीं! शांत/दुखी भीड़ पर पहले ही आँसू गैस गलत है; जन-भावना शांत कर दोषी पर कार्यवाही का भरोसा दें।' },
    },
    {
      front: { en: 'Rusticate students for dress code vs warn first-time offenders — which follows?', hi: 'ड्रेस कोड तोड़ने पर निष्कासन बनाम पहली गलती पर चेतावनी — कौन-सा सही?' },
      back: { en: 'Warning first-time offenders (Proportionality Rule)! Immediate rustication for minor rules is disproportionately harsh.', hi: 'पहली बार चेतावनी (अनुपात नियम)! मामूली उल्लंघन पर तुरंत कॉलेज से निकालना अतिवादी है।' },
    },
    {
      front: { en: 'Employees resign over BPO inhuman treatment: close BPO or shift city?', hi: 'अमानवीय व्यवहार से BPO कर्मियों के इस्तीफे पर कंपनी बंद करें या दूसरे शहर ले जाएँ?' },
      back: { en: 'NEITHER follows! Closure is extreme and kills jobs; shifting elsewhere is escapist and avoids fixing employee abuse.', hi: 'दोनों गलत (कोई नहीं)! बंदी अतिवादी है और शहर बदलना समस्या से भागने वाला पलायनवादी उपाय है।' },
    },
    {
      front: { en: 'Std 1 applicants surge overwhelmingly: put objective criteria or open a 2nd school?', hi: 'पहली कक्षा में आवेदनों की बाढ़: वस्तुनिष्ठ मापदंड रखें या दूसरा स्कूल खोलें?' },
      back: { en: 'Only objective criteria follows! Opening an entire second school for overflow is financially & logistically impractical.', hi: 'केवल वस्तुनिष्ठ मापदंड सही! अतिरिक्त भीड़ के लिए नया स्कूल खोलना अव्यावहारिक है।' },
    },
  ],
};
