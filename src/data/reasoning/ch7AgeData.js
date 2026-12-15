/**
 * RailwayPrep PRO — Chapter 7: Age (आयु संबंधी प्रश्न)
 * Strictly aligned to CHAPTER_SCHEMA.md and extracted master notes (Chapter 5: Age).
 * Bilingual { en, hi } • Zero third-party branding • Verified 4-option arrays & correctIndex.
 */

export const CH7_AGE_DATA = {
  id: 'reasoning-ch7-age',
  chapterNumber: 7,
  trackId: 'track_logic_number',
  labKey: 'blood_age_compare',
  pyqHits: 18,
  hero: {
    imageUrl: '/reasoning-notes/track-logic-number.webp',
    caption: {
      en: 'Ch 7 Age Mastery: Constant Age Difference Law, Ratio Cross-Balancing & Family Average Shifts.',
      hi: 'अध्याय 7 आयु संबंधी प्रश्न: नियत आयु अंतर सिद्धांत, अनुपात क्रॉस-बैलेंसिंग व परिवार औसत शिफ्ट ट्रिक्स।',
    },
  },
  title: {
    en: 'Age Reasoning (Constant Gap Ratio Method & Family Average Shifts)',
    hi: 'आयु संबंधी प्रश्न (अनुपात संतुलन व परिवार औसत शॉर्टकट)',
  },
  subtitle: {
    en: 'Average Shifts, Ratio Balancing (Types A–D), Fraction-to-Ratio & Classic Age Shortcuts',
    hi: 'औसत शिफ्ट नियम, अनुपात के 4 प्रकार (A–D), भिन्न से अनुपात व समीकरण-मुक्त शॉर्टकट',
  },
  weightageBars: [
    {
      label: { en: 'Ratio-Based Problems (Types A, B, C & D)', hi: 'अनुपात आधारित प्रश्न (प्रकार A, B, C व D)' },
      pct: 40,
      targetSectionId: 'mod-2-ratio-age',
      targetPyqTypeId: 'type-2-ratio-age',
    },
    {
      label: { en: 'Average-Based Family, Marriage & Baby Shifts', hi: 'औसत आधारित परिवार, विवाह व शिशु प्रश्न' },
      pct: 35,
      targetSectionId: 'mod-1-average-age',
      targetPyqTypeId: 'type-1-average-age',
    },
    {
      label: { en: 'Equations, Fractions, Option Check & Classic A:B=4:3', hi: 'समीकरण, भिन्न, विकल्प जाँच व क्लासिक A:B=4:3 ट्रिक' },
      pct: 25,
      targetSectionId: 'mod-3-equation-fraction-age',
      targetPyqTypeId: 'type-3-equation-fraction-age',
    },
  ],
  quickRevision60Sec: [
    {
      title: { en: 'Average Age Shift & Baby/Bride Rule', hi: 'औसत आयु शिफ्ट व शिशु/विवाह नियम' },
      targetSectionId: 'mod-1-average-age',
      points: {
        en: '• **Present Sum** of $N$ members = $(\\text{Avg } t \\text{ yrs ago} + t) \\times N$.\n• Marriage $T$ yrs ago & baby born $k$ yrs after marriage ⇒ Baby\'s present age = $T - k$.\n• Always update member count (`+1` for baby, `+2` for bride + baby) before multiplying!',
        hi: '• $N$ सदस्यों का **वर्तमान कुल योग** = $(t \\text{ वर्ष पूर्व औसत} + t) \\times N$।\n• शादी $T$ वर्ष पहले व बच्चा $k$ वर्ष बाद जन्मा ⇒ बच्चे की वर्तमान आयु = $T - k$।\n• गुणा करने से पहले परिवार के सदस्यों की कुल संख्या (`+1` या `+2`) अवश्य जोड़ें!',
      },
    },
    {
      title: { en: 'Constant Gap & Cross-Balancing Trick', hi: 'नियत अंतर व अनुपात क्रॉस-बैलेंसिंग ट्रिक' },
      targetSectionId: 'mod-2-ratio-age',
      points: {
        en: '• **Constant Difference Law:** $|A - B|$ NEVER changes across past, present, or future!\n• **Cross-Balancing:** If ratios $a:b$ and $c:d$ have unequal vertical gaps, multiply 1st by $(d - c)$ and 2nd by $(b - a)$.\n• Once vertical gaps match, equate `units = total time gap` directly!',
        hi: '• **नियत अंतर नियम:** भूत, वर्तमान व भविष्य में $|A - B|$ **कभी नहीं बदलता**!\n• **क्रॉस-बैलेंसिंग:** अनुपात $a:b$ व $c:d$ में ऊर्ध्वाधर अंतर असमान हो, तो पहले में $(d - c)$ और दूसरे में $(b - a)$ से गुणा करें।\n• अंतर बराबर होते ही `यूनिट = कुल समय अंतराल` रखें!',
      },
    },
    {
      title: { en: 'Past-to-Future Span Trap (−t₁ to +t₂)', hi: 'भूत से भविष्य कुल अंतराल जाल (−t₁ से +t₂)' },
      targetSectionId: 'mod-2-ratio-age',
      points: {
        en: '• From **$t_1$ years ago** to **$t_2$ years hence**, total time shift is **$t_1 + t_2$** (NOT $t_2 - t_1$!).\n• Example: `4 years ago` to `4 years later` = `4 + 4 = 8 years` total jump.\n• After solving ratio units at `-4 yrs`, remember to **add +4** for present age!',
        hi: '• **$t_1$ वर्ष पूर्व** से **$t_2$ वर्ष बाद** तक कुल समय अंतराल **$t_1 + t_2$** होता है ($t_2 - t_1$ नहीं!)।\n• उदाहरण: `4 वर्ष पूर्व` से `4 वर्ष बाद` = कुल `4 + 4 = 8 वर्ष`।\n• `-4 वर्ष` की यूनिट से आयु निकालने के बाद वर्तमान आयु हेतु **+4 जोड़ना** न भूलें!',
      },
    },
    {
      title: { en: 'Fractions, Options & Classic 4:3 Shortcut', hi: 'भिन्न-अनुपात, विकल्प जाँच व क्लासिक 4:3 ट्रिक' },
      targetSectionId: 'mod-3-equation-fraction-age',
      points: {
        en: '• Convert mixed fractions into ratios immediately: $1\\frac{1}{4} = \\frac{5}{4} \\Rightarrow \\text{Present : Marriage} = 5 : 4$.\n• **"Twice as old as you were when I was..."** ($k=2$): $A = 2(2B - A) \\implies \\mathbf{A : B = 4 : 3}$.\n• Verify conditions like `B = 2A` & `C − A = 17` directly on options to skip algebra!',
        hi: '• मिश्र भिन्न को तुरंत अनुपात बनाएँ: $1\\frac{1}{4} = \\frac{5}{4} \\Rightarrow \\text{वर्तमान : विवाह} = 5 : 4$।\n• **"मैं तुम्हारी वर्तमान उम्र का तब..."** ($k=2$): $A = 2(2B - A) \\implies \\mathbf{A : B = 4 : 3}$।\n• `B = 2A` व `C − A = 17` जैसी शर्तें सीधे विकल्पों पर जाँचकर समीकरण से बचें!',
      },
    },
  ],
  flowchart: {
    title: {
      en: 'Age Problem Exam-Hall Decision Flowchart (Tap to Jump)',
      hi: 'आयु प्रश्न एग्ज़ाम-हॉल डिसीजन फ़्लोचार्ट (क्लिक करके खोलें)',
    },
    subtitle: {
      en: 'Spot Average, Ratio (Types A–D), or Fraction/Equation clue → apply one-step shortcut',
      hi: 'औसत, अनुपात (प्रकार A–D) या भिन्न/समीकरण पहचानें → सीधे 1-स्टेप शॉर्टकट लगाएँ',
    },
    rootLabel: {
      en: 'STEP 1: Check What Data the Age Problem Gives (Average / Ratio / Equation-Fraction)',
      hi: 'STEP 1: प्रश्न का मुख्य डेटा पहचानें (औसत / अनुपात / समीकरण-भिन्न)',
    },
    nodes: [
      {
        id: 'f1',
        step: 'TYPE 1',
        trigger: {
          en: 'Family / Group Average at past, marriage, or after baby birth',
          hi: 'परिवार या समूह की औसत आयु (भूतकाल, विवाह या शिशु जन्म सहित)',
        },
        action: {
          en: 'Shift old average to present: (Avg + t) × Old N, then subtract from Present Avg × New N',
          hi: 'पुरानी औसत को वर्तमान में लाएँ: (औसत + t) × पुराने सदस्य, फिर वर्तमान कुल योग से घटाएँ',
        },
        formulaChip: { en: 'Sum = (Avg + t) × N', hi: 'वर्तमान योग = (औसत + t) × N' },
        targetSectionId: 'mod-1-average-age',
        targetPyqTypeId: 'type-1-average-age',
        tone: 'saffron',
      },
      {
        id: 'f2',
        step: 'TYPE 2',
        trigger: {
          en: 'Two Ratios across time (Past/Present/Future) OR 1 Ratio + Age Difference',
          hi: 'दो समय के अनुपात (भूत/वर्तमान/भविष्य) या 1 अनुपात + आयु अंतर',
        },
        action: {
          en: 'Equalize horizontal gap via Cross-Balancing ×(d−c) & ×(b−a); sum −t₁ and +t₂ spans',
          hi: 'क्रॉस-बैलेंसिंग ×(d−c) व ×(b−a) से अंतर समान करें; −t₁ से +t₂ अंतराल जोड़ें (t₁+t₂)',
        },
        formulaChip: { en: '|A−B| Constant | Span = t₁+t₂', hi: '|A−B| नियत | अंतराल = t₁+t₂' },
        targetSectionId: 'mod-2-ratio-age',
        targetPyqTypeId: 'type-2-ratio-age',
        tone: 'emerald',
      },
      {
        id: 'f3',
        step: 'TYPE 3',
        trigger: {
          en: 'Fractional multiple (1¼ times), multi-person sums, or "Twice as old when I was..."',
          hi: 'भिन्न गुणज (1¼ गुना), बहु-व्यक्ति योग या "जब मैं तुम्हारी उम्र का था..."',
        },
        action: {
          en: 'Convert fraction to ratio (5:4), test options directly, or use A = k(2B−A) ⇒ A:B = 4:3',
          hi: 'भिन्न को अनुपात (5:4) बनाएँ, विकल्प जाँचें, या A = k(2B−A) ⇒ A:B = 4:3 लगाएँ',
        },
        formulaChip: { en: '1¼ = 5:4 | k=2 ⇒ 4:3', hi: '1¼ = 5:4 | k=2 ⇒ 4:3' },
        targetSectionId: 'mod-3-equation-fraction-age',
        targetPyqTypeId: 'type-3-equation-fraction-age',
        tone: 'sky',
      },
    ],
  },
  decisionMatrix: {
    title: {
      en: 'Exam-Hall Trigger & Shortcut Matrix',
      hi: 'परीक्षा हॉल पहचान व शॉर्टकट निर्णय मैट्रिक्स',
    },
    rows: [
      {
        trigger: {
          en: 'Average $t$ yrs ago given for $N$ members + baby born later',
          hi: '$t$ वर्ष पहले $N$ सदस्यों का औसत दिया हो और शिशु जुड़ जाए',
        },
        firstCheck: {
          en: 'Compute `(Avg + t) × N` first, then subtract from `(New Avg) × (N + 1)`',
          hi: 'पहले `(औसत + t) × N` निकालें, फिर `(नई औसत) × (N + 1)` से घटाएँ',
        },
        avoid: {
          en: 'Avoid multiplying by `N` instead of `N + 1` (or `N + 2` if bride + baby both added)',
          hi: 'नए योग में `N + 1` (या दुल्हन+शिशु पर `N + 2`) की जगह `N` से गुणा न करें',
        },
      },
      {
        trigger: {
          en: 'Two ratios `a : b` and `c : d` with unequal vertical differences (`6:1` → `4:1`)',
          hi: 'दो अनुपात `a : b` व `c : d` में ऊर्ध्वाधर अंतर असमान हो (`6:1` → `4:1`)',
        },
        firstCheck: {
          en: 'Multiply 1st ratio by `(d − c)` and 2nd by `(b − a)` so horizontal gaps become identical',
          hi: 'पहले अनुपात में `(d − c)` और दूसरे में `(b − a)` से गुणा कर अंतर बराबर करें',
        },
        avoid: {
          en: 'Avoid equating `6 − 4 = 2` directly without balancing horizontal gaps first!',
          hi: 'बिना क्षैतिज अंतर बराबर किए सीधे `6 − 4 = 2` मान लेने की भूल न करें!',
        },
      },
      {
        trigger: {
          en: 'One ratio is `$t_1$ years ago` and second ratio is `$t_2$ years later`',
          hi: 'एक अनुपात `$t_1$ वर्ष पहले` और दूसरा `$t_2$ वर्ष बाद` का हो',
        },
        firstCheck: {
          en: 'Add the two time shifts: `Total Gap = t₁ + t₂`',
          hi: 'दोनों समय अंतराल जोड़ें: `कुल अंतराल = t₁ + t₂`',
        },
        avoid: {
          en: 'Avoid subtracting `t₂ − t₁` or forgetting `+t₁` when converting past unit back to present',
          hi: '`t₂ − t₁` घटाने या भूतकाल की आयु से वर्तमान लाने हेतु `+t₁` जोड़ने से न चूकें',
        },
      },
      {
        trigger: {
          en: 'Question asks `"I am twice as old as you were when I was as old as you are"`',
          hi: 'प्रश्न पूछे `"मैं तुम्हारी उस आयु का दोगुना हूँ जब मैं तुम्हारी वर्तमान आयु का था"`',
        },
        firstCheck: {
          en: 'Use $A = 2(2B - A) \\implies 3A = 4B \\implies A : B = 4 : 3$ directly',
          hi: 'सीधे सूत्र लगाएँ: $A = 2(2B - A) \\implies 3A = 4B \\implies A : B = 4 : 3$',
        },
        avoid: {
          en: 'Avoid setting up multi-step verbal equations during a 30-second CBT slot',
          hi: 'एग्ज़ाम में लंबे समीकरण बनाने के बजाय सीधे `A : B = 4 : 3` उपयोग करें',
        },
      },
    ],
  },
  trapAlerts: [
    {
      title: {
        en: 'Trap 1: Reporting Bride\'s Present Age Instead of Marriage-Time Age',
        hi: 'ट्रैप 1: विवाह के समय की आयु की जगह दुल्हन की वर्तमान आयु टिक कर देना',
      },
      detail: {
        en: 'In marriage + baby problems (`Q3`), solving `144 + W + 5 = 180` gives `W = 31` (**present age**). Because marriage occurred **6 years ago**, always subtract `6` to get `31 − 6 = 25 years`!',
        hi: 'शादी + शिशु वाले प्रश्नों (`Q3`) में `144 + W + 5 = 180` से `W = 31` दुल्हन की **वर्तमान आयु** आती है। यदि शादी 6 साल पहले हुई थी, तो `31 − 6 = 25 वर्ष` निकालना न भूलें!',
      },
    },
    {
      title: {
        en: 'Trap 2: Subtracting Instead of Adding Past-to-Future Years',
        hi: 'ट्रैप 2: भूत से भविष्य अंतराल को जोड़ने के बजाय घटा देना',
      },
      detail: {
        en: 'Between `4 years ago (−4)` and `4 years later (+4)`, the calendar gap is `4 + 4 = 8 years`, NOT `4 − 4 = 0` or `4`. Also never stop at A\'s past age (`44`) when **present age (`44 + 4 = 48`)** is asked!',
        hi: '`4 वर्ष पहले (−4)` से `4 वर्ष बाद (+4)` के बीच कुल अंतर `4 + 4 = 8 वर्ष` होता है (`4` नहीं!)। साथ ही `-4` वर्ष वाली आयु (`44`) पर न रुकें — वर्तमान आयु `44 + 4 = 48` है!',
      },
    },
    {
      title: {
        en: 'Trap 3: Ignoring Member Count Change After Baby / Bride Joins',
        hi: 'ट्रैप 3: शिशु या दुल्हन जुड़ने पर कुल सदस्यों की संख्या न बढ़ाना',
      },
      detail: {
        en: 'When a baby is born to a family of 5 (`Q2`), today\'s average applies to **6 members**, not 5! And when a son gets married + has a baby (`Q3`), family of 3 grows to **5 members**.',
        hi: 'जब 5 लोगों के परिवार में बच्चा जन्म ले (`Q2`), तो आज की औसत **6 सदस्यों** पर लागू होती है, 5 पर नहीं! और बेटे की शादी + बच्चे के बाद 3 का परिवार **5 सदस्यों** का हो जाता है।',
      },
    },
    {
      title: {
        en: 'Trap 4: Equating Unbalanced Ratio Units Directly',
        hi: 'ट्रैप 4: असमान अंतर वाले अनुपातों की यूनिट सीधे घटा देना',
      },
      detail: {
        en: 'In `6 : 1` (diff `5`) and `4 : 1` (diff `3`), horizontal gaps differ! You MUST cross-multiply (`6:1 × 3 = 18:3` and `4:1 × 5 = 20:5`) before equating vertical unit change (`+2 units = 4 yrs`).',
        hi: '`6 : 1` (अंतर `5`) और `4 : 1` (अंतर `3`) में पहले अंतर समान करें (`18:3` व `20:5`), तभी `+2 यूनिट = 4 वर्ष` रखना सही होगा!',
      },
    },
  ],
  sections: [
    {
      id: 'mod-1-average-age',
      number: '7.1',
      shortLabel: '7.1 Average Shifts',
      pyqTypeId: 'type-1-average-age',
      title: {
        en: 'Average-Based Age Problems & Baby / Marriage Shifts',
        hi: 'औसत आधारित आयु प्रश्न एवं शिशु / विवाह समय नियम',
      },
      summaryTag: {
        en: 'Present Sum = (Avg + t) × N • Baby Age = T − k • Member Count (+1 / +2)',
        hi: 'वर्तमान योग = (औसत + t) × N • शिशु आयु = T − k • कुल सदस्य (+1 / +2)',
      },
      boardCards: [
        {
          id: 'c7-1-1',
          title: {
            en: '1. Average Age Shift Formula (Past to Present)',
            hi: '1. औसत आयु रूपांतरण सूत्र (भूतकाल से वर्तमान)',
          },
          formula: '$$\\text{Present Sum of } N \\text{ members} = (\\text{Average } t \\text{ years ago} + t) \\times N$$',
          points: [
            {
              en: 'If $t$ years pass, **every person\'s age increases by $+t$**, so the group\'s average itself also increases by $+t$!',
              hi: 'यदि $t$ वर्ष बीत जाएँ, तो **प्रत्येक व्यक्ति की आयु $+t$ बढ़ती है**, इसलिए पूरी टीम की औसत आयु भी सीधे $+t$ बढ़ जाती है!',
            },
            {
              en: 'To find a newly added member (baby/bride), simply compute: **New Member Age = New Total Sum − Present Sum of Old Members**.',
              hi: 'नए सदस्य (शिशु/दुल्हन) की आयु = **वर्तमान कुल योग − पुराने सदस्यों का वर्तमान योग**।',
            },
          ],
          example: {
            title: { en: '5 yrs ago H+W avg = 23; Today H+W+C avg = 20. Child age?', hi: '5 साल पहले पति+पत्नी औसत = 23; आज पति+पत्नी+बच्चा औसत = 20। बच्चा?' },
            basic: {
              en: '• 5 yrs ago `H + W` = `23 × 2 = 46` yrs.\n• Present `H + W` = `46 + 5 + 5 = 56` yrs.\n• Present `H + W + C` = `20 × 3 = 60` yrs ⇒ Child = `60 − 56 = 4 years`.',
              hi: '• 5 वर्ष पूर्व `H + W` = `23 × 2 = 46` वर्ष।\n• वर्तमान `H + W` = `46 + 5 + 5 = 56` वर्ष।\n• वर्तमान `H + W + C` = `20 × 3 = 60` वर्ष ⇒ बच्चा = `60 − 56 = 4 वर्ष`।',
            },
            smart: {
              en: '`H+W = (23 + 5) × 2 = 56`; `H+W+C = 20 × 3 = 60` ⇒ Child = `60 − 56 = 4 years`.',
              hi: '`H+W = (23 + 5) × 2 = 56`; `H+W+C = 20 × 3 = 60` ⇒ बच्चा = `60 − 56 = 4 वर्ष`।',
            },
          },
        },
        {
          id: 'c7-1-2',
          title: {
            en: '2. Baby & Marriage Time Trap (Child Age = T − k)',
            hi: '2. शिशु व विवाह समय जाल (शिशु आयु = T − k)',
          },
          formula: 'Child Present Age = T − k  |  Bride at Marriage = Bride Present Age − T',
          points: [
            {
              en: 'If marriage happened $T$ years ago and a child was born $k$ years after marriage, the child\'s **present age is $T - k$** (NOT $k$!).',
              hi: 'यदि विवाह $T$ वर्ष पहले हुआ और शिशु विवाह के $k$ वर्ष बाद जन्मा, तो शिशु की **वर्तमान आयु $T - k$** होती है ($k$ नहीं!)।',
            },
            {
              en: 'Update total headcount accurately (`+1` if only baby joined; `+2` if bride + baby both joined).',
              hi: 'सदस्यों की नई संख्या सही गिनें (केवल शिशु पर `+1`; दुल्हन + शिशु दोनों पर `+2`)।',
            },
            {
              en: 'Read the final question carefully: *"age of bride **at the time of marriage**"* means **subtract $T$** from her present age!',
              hi: 'अंतिम प्रश्न ध्यान से पढ़ें: *"शादी के समय दुल्हन की उम्र"* पूछे तो वर्तमान आयु में से **$T$ घटाना** न भूलें!',
            },
          ],
          trap: {
            en: 'For `T = 6` yrs since marriage and baby born `k = 1` yr after marriage, baby is `6 − 1 = 5 yrs` old today, and bride\'s marriage age = `Present − 6`!',
            hi: 'शादी के `6` वर्ष बाद और शादी के `1` वर्ष बाद जन्म लेने पर शिशु आज `6 − 1 = 5 वर्ष` का होगा, तथा दुल्हन की शादी के समय आयु = `वर्तमान − 6`!',
          },
          example: {
            title: { en: 'M+F+S avg 42 at marriage; baby after 1 yr; after 6 yrs 5-member avg = 36', hi: 'शादी पर M+F+S औसत 42; 1 वर्ष बाद शिशु; 6 वर्ष बाद 5 सदस्यों की औसत = 36' },
            basic: {
              en: '• 6 yrs later, `M + F + S` = `(42 + 6) × 3 = 144` yrs.\n• Baby present age = `6 − 1 = 5` yrs.\n• Total 5 members = `36 × 5 = 180` yrs.\n• Wife present = `180 − 144 − 5 = 31` yrs ⇒ At marriage = `31 − 6 = 25 years`.',
              hi: '• 6 साल बाद `M + F + S` = `(42 + 6) × 3 = 144` वर्ष।\n• शिशु की वर्तमान आयु = `6 − 1 = 5` वर्ष।\n• 5 सदस्यों का कुल योग = `36 × 5 = 180` वर्ष।\n• दुल्हन की वर्तमान आयु = `180 − 144 − 5 = 31` ⇒ शादी के समय = `31 − 6 = 25 वर्ष`।',
            },
            smart: {
              en: '`(42+6)×3 = 144`; `144 + W + 5 = 180` ⇒ `W = 31 (now) − 6 = 25 years`.',
              hi: '`(42+6)×3 = 144`; `144 + W + 5 = 180` ⇒ `W = 31 − 6 = 25 वर्ष`।',
            },
          },
        },
      ],
    },
    {
      id: 'mod-2-ratio-age',
      number: '7.2',
      shortLabel: '7.2 Ratio & Gap',
      pyqTypeId: 'type-2-ratio-age',
      title: {
        en: 'Ratio-Based Age Problems (Types A, B, C & D)',
        hi: 'अनुपात आधारित आयु प्रश्न (प्रकार A, B, C एवं D)',
      },
      summaryTag: {
        en: 'Type A Equal Gap • Type B Cross-Balancing • Type C Constant Difference • Type D Span = t₁ + t₂',
        hi: 'प्रकार A समान अंतर • B क्रॉस-बैलेंसिंग • C नियत अंतर सिद्धांत • D अंतराल = t₁ + t₂',
      },
      boardCards: [
        {
          id: 'c7-2-1',
          title: {
            en: '1. Constant Age Difference Law & Cross-Difference Balancing (Types A, B, C)',
            hi: '1. नियत आयु अंतर सिद्धांत व क्रॉस-बैलेंसिंग ट्रिक (प्रकार A, B, C)',
          },
          formula: 'Ratio 1: a:b  →  ×(d − c)   |   Ratio 2: c:d  →  ×(b − a)',
          points: [
            {
              en: '**Constant Age Difference Law (Type C):** The difference $|A - B|$ between two people\'s ages **never changes** across past, present, or future! (`19:6`, diff `26` ⇒ `13 units = 26`).',
              hi: '**नियत आयु अंतर सिद्धांत (प्रकार C):** दो व्यक्तियों की आयु का अंतर भूत, वर्तमान और भविष्य में **हमेशा समान रहता है** (`19:6`, अंतर `26` ⇒ `13 यूनिट = 26`)।',
            },
            {
              en: '**Type A (Equal Vertical Gap):** If `11:14` changes to `13:16`, both move by `+2 units` automatically — equate `2 units = years` directly!',
              hi: '**प्रकार A (समान ऊर्ध्वाधर अंतर):** यदि `11:14` से `13:16` हो रहा है (दोनों `+2 यूनिट`), तो सीधे `2 यूनिट = वर्ष` रखें!',
            },
            {
              en: '**Type B (Unequal Vertical Gap → Cross-Balancing):** Multiply 1st ratio $a:b$ by $(d - c)$ and 2nd ratio $c:d$ by $(b - a)$ so horizontal differences match, making vertical jumps identical.',
              hi: '**प्रकार B (असमान अंतर संतुलन):** पहले अनुपात $a:b$ को $(d - c)$ से व दूसरे $c:d$ को $(b - a)$ से गुणा करें — दोनों अंतर तुरंत बराबर हो जाते हैं!',
            },
          ],
          example: {
            title: { en: 'Present F:S = 6:1; after 4 yrs F:S = 4:1. Son\'s present age?', hi: 'वर्तमान पिता:पुत्र = 6:1; 4 साल बाद = 4:1। पुत्र की वर्तमान आयु?' },
            basic: {
              en: 'Let present ages be $6x$ and $x$:\n$\\frac{6x + 4}{x + 4} = \\frac{4}{1} \\implies 6x + 4 = 4x + 16 \\implies 2x = 12 \\implies x = 6\\text{ years}$.',
              hi: 'माना वर्तमान आयु $6x$ और $x$ है:\n$\\frac{6x + 4}{x + 4} = \\frac{4}{1} \\implies 6x + 4 = 4x + 16 \\implies 2x = 12 \\implies x = 6\\text{ वर्ष}$।',
            },
            smart: {
              en: '• Present `6 : 1` (diff `5`) $\\xrightarrow{\\times 3}$ **`18 : 3`**\n• +4 yrs `4 : 1` (diff `3`) $\\xrightarrow{\\times 5}$ **`20 : 5`**\nVertical jump `+2 units = 4 yrs` ⇒ `1 unit = 2 yrs` ⇒ Son = `3 × 2 = 6 years`.',
              hi: '• वर्तमान `6 : 1` (अंतर `5`) $\\xrightarrow{\\times 3}$ **`18 : 3`**\n• +4 वर्ष `4 : 1` (अंतर `3`) $\\xrightarrow{\\times 5}$ **`20 : 5`**\nदोनों तरफ `+2 यूनिट = 4 वर्ष` ⇒ `1 यूनिट = 2 वर्ष` ⇒ पुत्र = `3 × 2 = 6 वर्ष`।',
            },
          },
        },
        {
          id: 'c7-2-2',
          title: {
            en: '2. Past-to-Future Combined Span Trap (Type D: −t₁ to +t₂)',
            hi: '2. भूत से भविष्य कुल अंतराल नियम (प्रकार D: −t₁ से +t₂)',
          },
          formula: 'Total Time Span (−t₁ to +t₂) = t₁ + t₂ years',
          points: [
            {
              en: 'Whenever one ratio is **$t_1$ years ago** and the second ratio is **$t_2$ years later**, the total elapsed span between them is **$t_1 + t_2$** (NEVER subtract!).',
              hi: 'जब एक अनुपात **$t_1$ वर्ष पूर्व** का और दूसरा **$t_2$ वर्ष बाद** का हो, तो दोनों अनुपातों के बीच कुल समय अंतराल **$t_1 + t_2$** होता है!',
            },
            {
              en: 'Check which point in time your ratio units represent (`-t₁` vs `Present` vs `+t₂`), and shift back to **Present** (`+t₁` or `-t₂`) as the last step.',
              hi: 'यह जाँचें कि निकली हुई आयु किस समय की है (`-t₁`, `वर्तमान` या `+t₂`), और अंत में **वर्तमान आयु** पर आना न भूलें।',
            },
          ],
          example: {
            title: { en: '4 yrs ago A:B = 11:14; 4 yrs later = 13:16. A\'s present age?', hi: '4 वर्ष पूर्व A:B = 11:14; 4 वर्ष बाद = 13:16। A की वर्तमान आयु?' },
            basic: {
              en: 'Total span from `−4` to `+4` = `4 + 4 = 8` yrs.\n$\\frac{11x + 8}{14x + 8} = \\frac{13}{16} \\implies 176x + 128 = 182x + 104 \\implies 6x = 24 \\implies x = 4$.\nA (`−4 yrs`) = `44` ⇒ Present = `44 + 4 = 48 years`.',
              hi: '`−4` से `+4` तक कुल अंतराल = `4 + 4 = 8` वर्ष।\n$\\frac{11x + 8}{14x + 8} = \\frac{13}{16} \\implies 6x = 24 \\implies x = 4$।\n`−4 वर्ष` पर A = `44` ⇒ वर्तमान = `44 + 4 = 48 वर्ष`।',
            },
            smart: {
              en: '`11:14` → `13:16` has equal jump `+2 units = 8 yrs` (`4+4`) ⇒ `1 unit = 4 yrs`.\n`A(−4) = 11×4 = 44` ⇒ Present = `44 + 4 = 48 years`.',
              hi: '`11:14` → `13:16` में सीधा अंतर `+2 यूनिट = 8 वर्ष` (`4+4`) ⇒ `1 यूनिट = 4 वर्ष`।\n`A(−4) = 44` ⇒ वर्तमान = `44 + 4 = 48 वर्ष`।',
            },
          },
        },
      ],
    },
    {
      id: 'mod-3-equation-fraction-age',
      number: '7.3',
      shortLabel: '7.3 Fractions & Tricks',
      pyqTypeId: 'type-3-equation-fraction-age',
      title: {
        en: 'Fractions, Option Elimination & Classic Age Shortcuts',
        hi: 'भिन्न से अनुपात, विकल्प जाँच व क्लासिक आयु शॉर्टकट',
      },
      summaryTag: {
        en: 'Mixed Fraction → Ratio • Direct Option Filtering • "Twice as old when I was..." (A:B = 4:3)',
        hi: 'मिश्र भिन्न → अनुपात • विकल्प जांच ट्रिक • "जब मैं तुम्हारी उम्र का था..." (A:B = 4:3)',
      },
      boardCards: [
        {
          id: 'c7-3-1',
          title: {
            en: '1. Fraction-to-Ratio Trick & Option Verification',
            hi: '1. भिन्न-से-अनुपात ट्रिक व विकल्प सत्यापन विधि',
          },
          formula: '1¼ times = 5/4 ⇒ Now : Marriage = 5 : 4  |  Test conditions on Options directly',
          points: [
            {
              en: '**Fraction to Ratio:** Convert *"today age is $1\\frac{1}{4}$ times marriage age"* directly into `Present : Marriage = 5 : 4`. Their `1-unit` difference equals the years since marriage!',
              hi: '**भिन्न से अनुपात:** *"वर्तमान आयु शादी के समय की $1\\frac{1}{4}$ गुना है"* को सीधे `वर्तमान : विवाह = 5 : 4` लिखें — `1 यूनिट` अंतर ही शादी के वर्ष होते हैं!',
            },
            {
              en: '**Option Verification:** For multi-person relations (`A+B+C = 185`, `B = 2A`, `C = A+17`), verify `B = 2A` across options in 2 seconds to eliminate wrong choices without algebra.',
              hi: '**विकल्प सत्यापन:** `A+B+C = 185`, `B = 2A`, `C = A+17` जैसे प्रश्नों में समीकरण के बजाय सीधे विकल्पों पर `B = 2A` और `C − A = 17` जाँचें।',
            },
            {
              en: '**3-Variable Elimination:** If 3 linear equations appear (`Q9`), isolate and substitute the variable absent from the target question (`Q = 108 − 3R`) to collapse to 2 variables immediately.',
              hi: '**3-चर समीकरण (`Q9`):** जो चर प्रश्न में नहीं पूछा गया हो (जैसे `Q`), उसे तुरंत प्रतिस्थापित करें (`Q = 108 − 3R`) ताकि सीधे `P` निकले।',
            },
          ],
          example: {
            title: { en: 'Kamla married 6 yrs ago; now 1¼ times marriage age; son = 1/10 her age', hi: 'कमला की शादी 6 वर्ष पूर्व हुई; अब 1¼ गुना आयु; पुत्र = उसकी आयु का 1/10' },
            basic: {
              en: 'Let age at marriage = $x$. Then $x + 6 = \\frac{5}{4}x \\implies \\frac{1}{4}x = 6 \\implies x = 24$.\nPresent = `24 + 6 = 30` yrs ⇒ Son = `30 / 10 = 3 years`.',
              hi: 'माना शादी के समय आयु = $x$। तब $x + 6 = \\frac{5}{4}x \\implies \\frac{1}{4}x = 6 \\implies x = 24$।\nवर्तमान = `24 + 6 = 30` वर्ष ⇒ पुत्र = `30 / 10 = 3 वर्ष`।',
            },
            smart: {
              en: '$1\\frac{1}{4} = \\frac{5}{4} \\Rightarrow$ `Now : Marriage = 5 : 4`.\n`1 unit = 6 yrs` ⇒ Present = `5 × 6 = 30 yrs` ⇒ Son = `30 × 1/10 = 3 years`.',
              hi: '$1\\frac{1}{4} = \\frac{5}{4} \\Rightarrow$ `वर्तमान : शादी = 5 : 4`।\n`1 यूनिट = 6 वर्ष` ⇒ वर्तमान = `5 × 6 = 30 वर्ष` ⇒ पुत्र = `30 × 1/10 = 3 वर्ष`।',
            },
          },
        },
        {
          id: 'c7-3-2',
          title: {
            en: '2. Classic Shortcut: "I am k times as old as you were when I was..."',
            hi: '2. क्लासिक शॉर्टकट: "मैं तुम्हारी उस आयु का k गुना हूँ जब मैं तुम्हारी वर्तमान आयु का था"',
          },
          formula: '$$A = k(2B - A) \\quad\\xrightarrow{\\text{For } k=2}\\quad 3A = 4B \\implies A : B = 4 : 3$$',
          points: [
            {
              en: 'When A says to B: *"I am $k$ times as old as you were when I was as old as you are"*, the time elapsed since then is $(A - B)$ years.',
              hi: 'जब A, B से कहता है: *"जब मैं तुम्हारी वर्तमान आयु का था, तब तुम्हारी जो आयु थी मैं आज उसका $k$ गुना हूँ"*, तो तब से बीता समय $(A - B)$ वर्ष होता है।',
            },
            {
              en: 'At that earlier time, B\'s age was $B - (A - B) = 2B - A$. Setting $A = k(2B - A)$ solves any $k$ in 1 line!',
              hi: 'उस समय B की आयु $B - (A - B) = 2B - A$ थी। इसलिए $A = k(2B - A)$ हर प्रश्न को 1 लाइन में हल करता है!',
            },
            {
              en: 'For the classic **$k = 2$ ("twice")** case: $A = 2(2B - A) = 4B - 2A \\implies 3A = 4B \\implies \\mathbf{A : B = 4 : 3}$.',
              hi: 'सबसे प्रसिद्ध **$k = 2$ ("दोगुना")** केस में: $A = 2(2B - A) \\implies 3A = 4B \\implies \\mathbf{A : B = 4 : 3}$ सीधे याद रखें!',
            },
          ],
          example: {
            title: { en: 'If A + B = 49 and A is twice as old as B was when A was B\'s present age, find A & B', hi: 'यदि A + B = 49 व A की आयु B की उस समय की आयु की दोगुनी है जब A, B की उम्र का था, तो A व B?' },
            basic: {
              en: 'Time back when A was $B$ = $(A - B)$ yrs ago. Then B was $B - (A - B) = 2B - A$.\nGiven $A = 2(2B - A) \\implies 3A = 4B \\implies A:B = 4:3$.\nWith sum `49`: `7 units = 49` (`1 unit = 7`) ⇒ `A = 28, B = 21`.',
              hi: 'जब A, B की उम्र का था वह $(A - B)$ वर्ष पहले की बात है; तब B की आयु $= 2B - A$ थी।\nअतः $A = 2(2B - A) \\implies 3A = 4B \\implies A:B = 4:3$।\nयोग `49` होने पर `7 यूनिट = 49` (`1 यूनिट = 7`) ⇒ `A = 28, B = 21`।',
            },
            smart: {
              en: 'Memorized ratio `A : B = 4 : 3` for $k=2$: `7 units = 49` ⇒ `A = 28, B = 21` in 3 seconds!',
              hi: '$k=2$ के लिए सीधे `A : B = 4 : 3` रखें: `7 यूनिट = 49` ⇒ `A = 28, B = 21`!',
            },
          },
        },
      ],
    },
  ],
  typeWiseGroups: [
    {
      typeId: 'type-1-average-age',
      typeNumber: 1,
      title: {
        en: 'Average-Based Age Problems (Past Shift, Baby & Marriage)',
        hi: 'औसत आधारित आयु प्रश्न (भूतकाल शिफ्ट, शिशु व विवाह)',
      },
      conceptHint: {
        en: 'Present Sum = (Avg + t) × N; update headcount (+1 / +2) and subtract marriage years T if asked',
        hi: 'वर्तमान योग = (औसत + t) × N; नए सदस्य (+1 / +2) जोड़ें और शादी के समय हेतु T घटाएँ',
      },
      questionIds: ['q1', 'q2', 'q3'],
    },
    {
      typeId: 'type-2-ratio-age',
      typeNumber: 2,
      title: {
        en: 'Ratio-Based Age Problems (Cross-Balancing, Constant Gap & Span)',
        hi: 'अनुपात आधारित आयु प्रश्न (क्रॉस-बैलेंसिंग, नियत अंतर व समय अंतराल)',
      },
      conceptHint: {
        en: 'Equalize horizontal diffs via Cross-Balancing; |A−B| never changes; −t₁ to +t₂ span = t₁ + t₂',
        hi: 'क्रॉस-बैलेंसिंग से अंतर बराबर करें; |A−B| अटल रहता है; −t₁ से +t₂ अंतराल = t₁ + t₂',
      },
      questionIds: ['q4', 'q5', 'q6'],
    },
    {
      typeId: 'type-3-equation-fraction-age',
      typeNumber: 3,
      title: {
        en: 'Equation, Fraction & Option-Based Age Problems',
        hi: 'समीकरण, भिन्न एवं विकल्प आधारित आयु प्रश्न',
      },
      conceptHint: {
        en: 'Convert fractions to ratios (1¼ = 5:4), test conditions on options first, eliminate extra variables',
        hi: 'भिन्न को अनुपात (1¼ = 5:4) बनाएँ, पहले विकल्प जाँचें, अनावश्यक चर सीधे हटाएँ',
      },
      questionIds: ['q7', 'q8', 'q9'],
    },
  ],
  pyqBank: [
    {
      id: 'q1',
      examTag: 'Age • Type 1 (Average Shift)',
      level: 'level1_basic',
      question: {
        en: 'Five years ago, the average age of a husband and wife was 23 years. Today, the average age of the husband, wife and child is 20 years. How old is the child?',
        hi: 'पाँच साल पहले पति और पत्नी की औसत आयु 23 वर्ष थी। आज पति, पत्नी और बच्चे की औसत आयु 20 वर्ष है। बच्चे की उम्र कितनी है?',
      },
      options: {
        en: ['3 yrs', '4 yrs', '12 yrs', '2 yrs'],
        hi: ['3 वर्ष', '4 वर्ष', '12 वर्ष', '2 वर्ष'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Average Shift + New Member', hi: 'औसत शिफ्ट + नया सदस्य' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• Total age of `H + W` 5 years ago = `23 × 2 = 46` yrs.\n• Present total of `H + W` = `46 + 5 + 5 = 56` yrs.\n• Present total of `H + W + C` = `20 × 3 = 60` yrs.\n• Child\'s age `C` = `60 − 56 = 4 yrs`.',
              hi: '• 5 साल पहले `H + W` की कुल आयु = `23 × 2 = 46` वर्ष।\n• `H + W` की वर्तमान कुल आयु = `46 + 5 + 5 = 56` वर्ष।\n• `H + W + C` की वर्तमान कुल आयु = `20 × 3 = 60` वर्ष।\n• बच्चे की आयु `C` = `60 − 56 = 4 वर्ष`।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`H+W = (23 + 5) × 2 = 56`; `H+W+C = 20 × 3 = 60` ⇒ `C = 60 − 56 = 4 yrs`.',
              hi: '`H+W = (23 + 5) × 2 = 56`; `H+W+C = 20 × 3 = 60` ⇒ `C = 60 − 56 = 4 वर्ष`।',
            },
          },
        ],
      },
    },
    {
      id: 'q2',
      examTag: 'Age • Type 1 (Baby Born)',
      level: 'level1_basic',
      question: {
        en: '3 years ago, the average age of a family of 5 members was 17 years. A baby having been born, the average age of the family is the same today. The present age of the baby is:',
        hi: '3 साल पहले, 5 सदस्यों के एक परिवार की औसत आयु 17 वर्ष थी। एक बच्चा जन्म लेने के बाद, परिवार की औसत आयु आज भी समान है। शिशु की वर्तमान आयु है:',
      },
      options: {
        en: ['3 years', '2 years', '1.5 years', '1 year'],
        hi: ['3 वर्ष', '2 वर्ष', '1.5 वर्ष', '1 वर्ष'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Family Average After Baby Birth', hi: 'शिशु जन्म के बाद परिवार औसत' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• Present sum of the 5 older members = `(17 × 5) + (3 × 5) = 85 + 15 = 100` yrs.\n• Today, 6 members (`5 + baby`) have the same average `17` ⇒ Total = `17 × 6 = 102` yrs.\n• Baby\'s present age = `102 − 100 = 2 years`.',
              hi: '• 5 पुराने सदस्यों का वर्तमान योग = `(17 × 5) + (3 × 5) = 85 + 15 = 100` वर्ष।\n• आज 6 सदस्यों (`5 + शिशु`) का औसत भी `17` है ⇒ कुल योग = `17 × 6 = 102` वर्ष।\n• शिशु की वर्तमान आयु = `102 − 100 = 2 वर्ष`।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`5 members = (17 + 3) × 5 = 100`; `6 members = 17 × 6 = 102` ⇒ `Baby = 102 − 100 = 2 years`.',
              hi: '`5 सदस्य = (17 + 3) × 5 = 100`; `6 सदस्य = 17 × 6 = 102` ⇒ `शिशु = 102 − 100 = 2 वर्ष`।',
            },
          },
        ],
        trap: {
          en: 'Never forget to multiply today\'s average (`17`) by **6** (not 5) because the baby added +1 to family size.',
          hi: 'आज की औसत (`17`) को **6** (5 नहीं) से गुणा करें क्योंकि शिशु के जन्म से सदस्य 6 हो गए हैं।',
        },
      },
    },
    {
      id: 'q3',
      examTag: 'Age • Type 1 (Marriage + Baby Trap)',
      level: 'level3_hard',
      question: {
        en: 'The average age of mother, father and son was 42 years at the time of the marriage of the son. After one year an infant was born in the family and after 6 years of marriage the average age of the family became 36 years. What was the age of the bride at the time of marriage?',
        hi: 'माता, पिता और पुत्र की औसत आयु शादी के समय 42 वर्ष थी। बेटे की शादी के एक वर्ष बाद परिवार में एक शिशु का जन्म हुआ और शादी के 6 साल बाद परिवार की औसत आयु 36 वर्ष हो गई। शादी के समय दुल्हन की उम्र क्या थी?',
      },
      options: {
        en: ['25 years', '31 years', '22 years', '24 years'],
        hi: ['25 वर्ष', '31 वर्ष', '22 वर्ष', '24 वर्ष'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Marriage + Baby Dual Shift', hi: 'विवाह + शिशु दोहरा शिफ्ट' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '• 6 years after marriage, present sum of `M + F + S` = `(42 + 6) × 3 = 48 × 3 = 144` yrs.\n• Infant was born 1 year after marriage ⇒ baby\'s present age = `6 − 1 = 5` yrs.\n• Total of all 5 members (`M + F + S + Wife + Baby`) = `36 × 5 = 180` yrs.\n• `144 + Wife + 5 = 180` ⇒ Wife\'s present age = `180 − 149 = 31` yrs.\n• Age of bride **at marriage (6 yrs ago)** = `31 − 6 = 25 years`.',
              hi: '• शादी के 6 साल बाद `M + F + S` का योग = `(42 + 6) × 3 = 48 × 3 = 144` वर्ष।\n• शिशु शादी के 1 साल बाद जन्मा ⇒ शिशु की वर्तमान आयु = `6 − 1 = 5` वर्ष।\n• सभी 5 सदस्यों (`M + F + S + दुल्हन + शिशु`) का योग = `36 × 5 = 180` वर्ष।\n• `144 + दुल्हन + 5 = 180` ⇒ दुल्हन की वर्तमान आयु = `31` वर्ष।\n• **शादी के समय (6 वर्ष पूर्व)** दुल्हन की आयु = `31 − 6 = 25 वर्ष`।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`(42+6)×3 = 144`; `144 + W + 5 = 180` ⇒ `W = 31 (present)` ⇒ `31 − 6 = 25 years`.',
              hi: '`(42+6)×3 = 144`; `144 + W + 5 = 180` ⇒ `W = 31 (वर्तमान)` ⇒ `31 − 6 = 25 वर्ष`।',
            },
          },
        ],
        trap: {
          en: 'Option B (`31 years`) is the Bride\'s **present** age — always subtract `6` to find her age at marriage!',
          hi: 'विकल्प B (`31 वर्ष`) दुल्हन की **वर्तमान** आयु है — शादी के समय की उम्र के लिए `6` घटाना न भूलें!',
        },
      },
    },
    {
      id: 'q4',
      examTag: 'Age • Type 2 (Cross-Balancing)',
      level: 'level2_mod',
      question: {
        en: 'Present ages of father and son are in the ratio `6 : 1` respectively. Four years hence the ratio of their ages will become `4 : 1` respectively. What is the present age of son?',
        hi: 'पिता और पुत्र की वर्तमान आयु क्रमशः `6 : 1` के अनुपात में है। चार साल बाद उनकी आयु का अनुपात क्रमशः `4 : 1` हो जाएगा। पुत्र की वर्तमान आयु क्या है?',
      },
      options: {
        en: ['10 years', '6 years', '4 years', '8 years'],
        hi: ['10 वर्ष', '6 वर्ष', '4 वर्ष', '8 वर्ष'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Ratio Cross-Difference Balancing', hi: 'असमान अनुपात क्रॉस-बैलेंसिंग' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Let present ages of father and son be $6x$ and $x$.\n$\\frac{6x + 4}{x + 4} = \\frac{4}{1} \\implies 6x + 4 = 4x + 16 \\implies 2x = 12 \\implies x = \\mathbf{6\\text{ years}}$.',
              hi: 'माना पिता व पुत्र की वर्तमान आयु $6x$ व $x$ है।\n$\\frac{6x + 4}{x + 4} = \\frac{4}{1} \\implies 6x + 4 = 4x + 16 \\implies 2x = 12 \\implies x = \\mathbf{6\\text{ वर्ष}}$।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '• Present: `6 : 1` (diff = `5`) $\\xrightarrow{\\times 3}$ **`18 : 3`**\n• After 4 yrs: `4 : 1` (diff = `3`) $\\xrightarrow{\\times 5}$ **`20 : 5`**\n• Equal vertical jump: `+2 units = 4 yrs` ⇒ `1 unit = 2 yrs`.\n• Son\'s present age = `3 units = 3 × 2 = 6 years`.',
              hi: '• वर्तमान: `6 : 1` (अंतर = `5`) $\\xrightarrow{\\times 3}$ **`18 : 3`**\n• 4 वर्ष बाद: `4 : 1` (अंतर = `3`) $\\xrightarrow{\\times 5}$ **`20 : 5`**\n• समान ऊर्ध्वाधर बदलाव: `+2 यूनिट = 4 वर्ष` ⇒ `1 यूनिट = 2 वर्ष`।\n• पुत्र की वर्तमान आयु = `3 × 2 = 6 वर्ष`।',
            },
          },
        ],
      },
    },
    {
      id: 'q5',
      examTag: 'Age • Type 2 (Past-to-Future Span)',
      level: 'level2_mod',
      question: {
        en: 'Four years ago, the ratio of A\'s age to B\'s age was `11 : 14` and four years later their ages will be in the ratio `13 : 16`. The present age of A is:',
        hi: 'चार वर्ष पूर्व A और B की आयु का अनुपात `11 : 14` था और चार वर्ष बाद उनकी आयु का अनुपात `13 : 16` होगा। A की वर्तमान आयु है:',
      },
      options: {
        en: ['48 years', '26 years', '44 years', '28 years'],
        hi: ['48 वर्ष', '26 वर्ष', '44 वर्ष', '28 वर्ष'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Equal Gap + Combined Time Span', hi: 'समान अंतर + संयुक्त समय अंतराल' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Let ages 4 years ago be $11x$ and $14x$. Total gap from `-4` to `+4` = `4 + 4 = 8` years:\n$\\frac{11x + 8}{14x + 8} = \\frac{13}{16} \\implies 176x + 128 = 182x + 104 \\implies 6x = 24 \\implies x = 4$.\nA\'s age 4 yrs ago = `11 × 4 = 44` ⇒ Present age = `44 + 4 = 48 years`.',
              hi: 'माना 4 वर्ष पूर्व आयु $11x$ व $14x$ थी। `-4` से `+4` तक कुल अंतर = `4 + 4 = 8` वर्ष:\n$\\frac{11x + 8}{14x + 8} = \\frac{13}{16} \\implies 176x + 128 = 182x + 104 \\implies 6x = 24 \\implies x = 4$।\n4 वर्ष पूर्व A = `44` ⇒ वर्तमान आयु = `44 + 4 = 48 वर्ष`।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '• `−4 yrs`: `11 : 14` | `+4 yrs`: `13 : 16`.\n• Vertical diff is already equal (`+2 units`) across total gap `4 + 4 = 8 yrs`.\n• `2 units = 8 yrs` ⇒ `1 unit = 4 yrs` ⇒ `11 × 4 = 44` (`-4 yrs`) ⇒ Present = `44 + 4 = 48 years`.',
              hi: '• `−4 वर्ष`: `11 : 14` | `+4 वर्ष`: `13 : 16`।\n• दोनों ओर समान वृद्धि `+2 यूनिट = 8 वर्ष` (`4 + 4`) ⇒ `1 यूनिट = 4 वर्ष`।\n• `11 × 4 = 44` (`−4 वर्ष`) ⇒ वर्तमान = `44 + 4 = 48 वर्ष`।',
            },
          },
        ],
        trap: {
          en: 'Do not pick Option C (`44 years`) — that was A\'s age 4 years ago, not present age!',
          hi: 'विकल्प C (`44 वर्ष`) न चुनें — वह 4 वर्ष पहले की आयु है, वर्तमान आयु `48 वर्ष` है!',
        },
      },
    },
    {
      id: 'q6',
      examTag: 'Age • Type 2 (Constant Difference)',
      level: 'level1_basic',
      question: {
        en: 'The ratio between the ages of a father and his son four years ago was `19 : 6`. If the difference between the ages of the father and son is 26 years, what will be the ratio of their present ages?',
        hi: 'चार साल पहले पिता और पुत्र की आयु का अनुपात `19 : 6` था। यदि पिता और पुत्र की आयु का अंतर 26 वर्ष है, तो उनकी वर्तमान आयु का अनुपात क्या होगा?',
      },
      options: {
        en: ['21 : 8', '23 : 8', '23 : 10', '27 : 17'],
        hi: ['21 : 8', '23 : 8', '23 : 10', '27 : 17'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Constant Age Difference Law', hi: 'नियत आयु अंतर सिद्धांत' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Let ages 4 yrs ago be $19x$ and $6x$. Since age difference never changes:\n$19x - 6x = 26 \\implies 13x = 26 \\implies x = 2$.\n4 yrs ago: Father = `38`, Son = `12`.\nPresent ages: Father = `38 + 4 = 42`, Son = `12 + 4 = 16` ⇒ Ratio = `42 : 16 = 21 : 8`.',
              hi: 'माना 4 वर्ष पूर्व आयु $19x$ व $6x$ थी। आयु अंतर हमेशा नियत रहता है:\n$19x - 6x = 26 \\implies 13x = 26 \\implies x = 2$।\n4 वर्ष पूर्व: पिता = `38`, पुत्र = `12`।\nवर्तमान आयु: पिता = `42`, पुत्र = `16` ⇒ अनुपात = `42 : 16 = 21 : 8`।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '`19 − 6 = 13 units = 26 yrs` ⇒ `1 unit = 2 yrs` ⇒ `38 & 12` $\\xrightarrow{+4}$ `42 : 16 = 21 : 8`.',
              hi: '`19 − 6 = 13 यूनिट = 26 वर्ष` ⇒ `1 यूनिट = 2 वर्ष` ⇒ `38 व 12` $\\xrightarrow{+4}$ `42 : 16 = 21 : 8`।',
            },
          },
        ],
      },
    },
    {
      id: 'q7',
      examTag: 'Age • Type 3 (Option Verification)',
      level: 'level1_basic',
      question: {
        en: 'The sum of the ages of A, B and C together is 185 years. B is twice as old as A whereas C is 17 years older than A. The respective ages of A, B and C are:',
        hi: 'A, B और C की कुल आयु 185 वर्ष है। B, A से दोगुना बड़ा है जबकि C, A से 17 वर्ष बड़ा है। A, B और C की क्रमशः आयु है:',
      },
      options: {
        en: ['40, 86 and 59 years', '42, 84 and 59 years', '40, 80 and 65 years', '42, 88 and 58 years'],
        hi: ['40, 86 और 59 वर्ष', '42, 84 और 59 वर्ष', '40, 80 और 65 वर्ष', '42, 88 और 58 वर्ष'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Multi-Person Linear Relation', hi: 'बहु-व्यक्ति रैखिक संबंध' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Let $A = x$, then $B = 2x$ and $C = x + 17$.\n$x + 2x + (x + 17) = 185 \\implies 4x = 168 \\implies x = 42$.\nThus $A = 42$, $B = 84$, and $C = 42 + 17 = 59$ years.',
              hi: 'माना $A = x$, तो $B = 2x$ तथा $C = x + 17$।\n$x + 2x + (x + 17) = 185 \\implies 4x = 168 \\implies x = 42$।\nअतः $A = 42$, $B = 84$, व $C = 59$ वर्ष।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '**Option Verification:** Check `B = 2A` first — eliminates (A) (`86≠80`) and (D) (`88≠84`). Between (B) and (C), check `C − A = 17`: `59 − 42 = 17` ⇒ **(B) 42, 84 and 59 years**!',
              hi: '**विकल्प सत्यापन:** पहले `B = 2A` जाँचें — (A) व (D) तुरंत कटते हैं। अब (B) व (C) में `C − A = 17` जाँचें: `59 − 42 = 17` ⇒ **(B) 42, 84 और 59 वर्ष**!',
            },
          },
        ],
      },
    },
    {
      id: 'q8',
      examTag: 'Age • Type 3 (Fraction-to-Ratio)',
      level: 'level2_mod',
      question: {
        en: 'Kamla got married 6 years ago. Today her age is $1\\frac{1}{4}$ times her age at the time of marriage. Her son\'s age is $\\frac{1}{10}$ times her present age. The age of her son is:',
        hi: 'कमला की शादी 6 साल पहले हुई थी। आज उसकी उम्र उसकी शादी के समय की उम्र का $1\\frac{1}{4}$ गुना है। उसके बेटे की उम्र उसकी वर्तमान उम्र का $\\frac{1}{10}$ गुना है। उसके बेटे की उम्र है:',
      },
      options: {
        en: ['2 years', '3 years', '4 years', '5 years'],
        hi: ['2 वर्ष', '3 वर्ष', '4 वर्ष', '5 वर्ष'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Fraction-to-Ratio Conversion', hi: 'भिन्न-से-अनुपात रूपांतरण' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: 'Let Kamla\'s age at marriage = $x$. Then $x + 6 = \\frac{5}{4}x \\implies \\frac{1}{4}x = 6 \\implies x = 24$.\nKamla\'s present age = `24 + 6 = 30` yrs.\nSon\'s age = $\\frac{1}{10} \\times 30 = \\mathbf{3\\text{ years}}$.',
              hi: 'माना शादी के समय कमला की आयु = $x$। तब $x + 6 = \\frac{5}{4}x \\implies \\frac{1}{4}x = 6 \\implies x = 24$।\nकमला की वर्तमान आयु = `24 + 6 = 30` वर्ष।\nपुत्र की आयु = $\\frac{1}{10} \\times 30 = \\mathbf{3\\text{ वर्ष}}$।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: '$1\\frac{1}{4} = \\frac{5}{4} \\Rightarrow$ `Present : Marriage = 5 : 4`.\n`1 unit = 6 yrs` ⇒ Kamla\'s present age = `5 × 6 = 30 yrs` ⇒ Son = `30 / 10 = 3 years`.',
              hi: '$1\\frac{1}{4} = \\frac{5}{4} \\Rightarrow$ `वर्तमान : विवाह = 5 : 4`।\n`1 यूनिट = 6 वर्ष` ⇒ कमला की वर्तमान आयु = `5 × 6 = 30 वर्ष` ⇒ पुत्र = `30 / 10 = 3 वर्ष`।',
            },
          },
        ],
      },
    },
    {
      id: 'q9',
      examTag: 'Age • Type 3 (3-Variable Elimination)',
      level: 'level3_hard',
      question: {
        en: 'If the ages of P and R are added to twice the age of Q, the total becomes 59. If the ages of Q and R are added to thrice the age of P, the total becomes 68. And if the age of Q and thrice the age of R are added, the total becomes 108. What is the age of P?',
        hi: 'यदि P और R की आयु को Q की आयु के दोगुने में जोड़ा जाए, तो योग 59 हो जाता है। यदि Q और R की आयु को P की आयु के तीन गुने में जोड़ा जाए, तो योग 68 हो जाता है। और यदि Q की आयु और R की आयु का तीन गुना जोड़ा जाए, तो योग 108 हो जाता है। P की आयु क्या है?',
      },
      options: {
        en: ['15 years', '19 years', '17 years', 'None of these'],
        hi: ['15 वर्ष', '19 वर्ष', '17 वर्ष', 'इनमें से कोई नहीं'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: '3-Variable Linear System', hi: 'तीन-चर रैखिक समीकरण' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Basic Step-by-Step', hi: 'विधि 1: बेसिक स्टेप-बाय-स्टेप' },
            steps: {
              en: '1) $P + R + 2Q = 59$\n2) $3P + R + Q = 68$\n3) $Q + 3R = 108 \\implies Q = 108 - 3R$\nSubstitute $Q$ into (1) and (2):\n• From (1): $P + R + 2(108 - 3R) = 59 \\implies 5R - P = 157$\n• From (2): $3P + R + (108 - 3R) = 68 \\implies 2R - 3P = 40$\nMultiply first by `2` and second by `5`: `10R − 2P = 314` and `10R − 15P = 200`.\nSubtract: `13P = 114` ⇒ $P = \\mathbf{\\frac{114}{13}\\text{ years}}$ (≈ 8.77 yrs) ⇒ **None of these**.',
              hi: '1) $P + R + 2Q = 59$\n2) $3P + R + Q = 68$\n3) $Q + 3R = 108 \\implies Q = 108 - 3R$\n$Q$ का मान (1) और (2) में रखें:\n• (1) से: $5R - P = 157$\n• (2) से: $2R - 3P = 40$\nपहले में `2` और दूसरे में `5` से गुणा करें: `10R − 2P = 314` व `10R − 15P = 200`।\nघटाने पर: `13P = 114` ⇒ $P = \\mathbf{\\frac{114}{13}\\text{ वर्ष}}$ ⇒ **इनमें से कोई नहीं**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Smart Shortcut Trick', hi: 'विधि 2: स्मार्ट शॉर्टकट ट्रिक' },
            steps: {
              en: 'Eliminate $Q$ immediately using $Q = 108 - 3R$ to collapse into `(P, R)` and solve directly for $P = \\frac{114}{13}$ without wasting time finding $Q$ or $R$.',
              hi: 'सीधे $Q = 108 - 3R$ रखकर दो-चर प्रणाली बनाएँ और बिना $Q, R$ निकाले सीधे $P = \\frac{114}{13}$ प्राप्त करें ⇒ **इनमें से कोई नहीं**।',
            },
          },
        ],
        takeaway: {
          en: 'Exact calculated age of $P = \\frac{114}{13}$ years, so do not hesitate to pick "None of these" when integer options fail verification.',
          hi: 'सटीक मान $P = \\frac{114}{13}$ वर्ष है — पूर्णांक विकल्प न मिलने पर बेझिझक "इनमें से कोई नहीं" चुनें।',
        },
      },
    },
  ],
  tables: [
    {
      id: 't1',
      title: {
        en: 'Master Formula & Shortcut Reference for Age Problems',
        hi: 'आयु संबंधी प्रश्नों के मास्टर सूत्र एवं शॉर्टकट तालिका',
      },
      headers: {
        en: ['Problem Pattern', 'Golden Formula / Rule', 'Watch Out (Trap)'],
        hi: ['प्रश्न पैटर्न', 'स्वर्णिम सूत्र / नियम', 'सावधानी (ट्रैप)'],
      },
      rows: [
        [
          { en: '**Average Shift (Past → Present)**', hi: '**औसत शिफ्ट (भूत → वर्तमान)**' },
          { en: '$\\text{Present Sum} = (\\text{Avg } t \\text{ yrs ago} + t) \\times N$', hi: '$\\text{वर्तमान योग} = (t \\text{ वर्ष पूर्व औसत} + t) \\times N$' },
          { en: 'Add $+t$ to **every** member; use $N+1$ (or $N+2$) for new total', hi: 'हर सदस्य में $+t$ जोड़ें; नए योग हेतु $N+1$ (या $N+2$) लें' },
        ],
        [
          { en: '**Baby After Marriage**', hi: '**शादी के बाद शिशु जन्म**' },
          { en: 'Child Present Age = $T - k$ (married $T$ yrs ago, born $k$ yrs later)', hi: 'शिशु की वर्तमान आयु = $T - k$ (शादी $T$ वर्ष पूर्व, जन्म $k$ वर्ष बाद)' },
          { en: 'Subtract $T$ from bride\'s present age if asked age **at marriage**', hi: '**शादी के समय** आयु पूछने पर वर्तमान से $T$ घटाएँ' },
        ],
        [
          { en: '**Constant Age Difference**', hi: '**नियत आयु अंतर सिद्धांत**' },
          { en: '$|A - B|$ remains identical in Past, Present & Future', hi: '$|A - B|$ भूत, वर्तमान व भविष्य में समान रहता है' },
          { en: 'Shift unit ages back to present (`+t₁` or `−t₂`) before final ratio', hi: 'अंतिम अनुपात से पहले आयु को वर्तमान समय पर लाएँ' },
        ],
        [
          { en: '**Unequal Ratio Gap (Cross-Balance)**', hi: '**असमान अनुपात अंतर (क्रॉस-बैलेंस)**' },
          { en: 'Multiply $a:b$ by $(d - c)$ and $c:d$ by $(b - a)$', hi: '$a:b$ में $(d - c)$ से व $c:d$ में $(b - a)$ से गुणा करें' },
          { en: 'Do not equate vertical units before horizontal gaps match!', hi: 'बिना क्षैतिज अंतर बराबर किए ऊर्ध्वाधर यूनिट न जोड़ें/घटाएँ!' },
        ],
        [
          { en: '**Past-to-Future Combined Span**', hi: '**भूत से भविष्य कुल अंतराल**' },
          { en: 'Time gap from `−t₁` to `+t₂` = $t_1 + t_2$ years', hi: '`−t₁` से `+t₂` तक कुल अंतराल = $t_1 + t_2$ वर्ष' },
          { en: 'NEVER compute $t_2 - t_1$ across past and future!', hi: 'भूत और भविष्य के बीच कभी $t_2 - t_1$ न निकालें!' },
        ],
        [
          { en: '**"Twice as old when I was..."**', hi: '**"जब मैं तुम्हारी उम्र का था..."**' },
          { en: '$A = k(2B - A) \\implies$ for $k=2$: **$A : B = 4 : 3$**', hi: '$A = k(2B - A) \\implies k=2$ हेतु: **$A : B = 4 : 3$**' },
          { en: 'Verify who is older (`A > B`) and match sum/difference to `4:3`', hi: 'सुनिश्चित करें कौन बड़ा है (`A > B`), फिर `4:3` से हल करें' },
        ],
      ],
    },
    {
      id: 't2',
      title: {
        en: 'Four Sub-Types of Ratio-Based Age Problems',
        hi: 'अनुपात आधारित आयु प्रश्नों के 4 उप-प्रकार',
      },
      headers: {
        en: ['Sub-Type', 'Signature Clue', '1-Line Execution'],
        hi: ['उप-प्रकार', 'पहचान संकेत', '1-लाइन समाधान'],
      },
      rows: [
        [
          { en: '**Type A**', hi: '**प्रकार A**' },
          { en: 'Vertical unit gaps already equal (`11:14` → `13:16`)', hi: 'ऊर्ध्वाधर अंतर पहले से समान (`11:14` → `13:16`)' },
          { en: 'Equate `vertical diff = calendar yrs` immediately', hi: 'सीधे `ऊर्ध्वाधर अंतर = वर्ष` रखकर 1 यूनिट निकालें' },
        ],
        [
          { en: '**Type B**', hi: '**प्रकार B**' },
          { en: 'Vertical unit gaps unequal (`6:1` → `4:1`)', hi: 'ऊर्ध्वाधर अंतर असमान (`6:1` → `4:1`)' },
          { en: 'Cross-Balance (`×3`, `×5`) → `18:3` & `20:5` (`+2 units = 4 yrs`)', hi: 'क्रॉस-बैलेंस (`×3`, `×5`) → `18:3` व `20:5` (`+2 यूनिट = 4 वर्ष`)' },
        ],
        [
          { en: '**Type C**', hi: '**प्रकार C**' },
          { en: 'One ratio + Age Difference given (`19:6`, diff `26`)', hi: 'एक अनुपात + आयु अंतर दिया हो (`19:6`, अंतर `26`)' },
          { en: 'Equate `(19 − 6) = 13 units = 26`, then shift `+4` to present', hi: '`(19 − 6) = 13 यूनिट = 26`, फिर `+4` जोड़ें' },
        ],
        [
          { en: '**Type D**', hi: '**प्रकार D**' },
          { en: 'Ratios span Past (`-t₁`) to Future (`+t₂`)', hi: 'अनुपात भूत (`-t₁`) से भविष्य (`+t₂`) तक हों' },
          { en: 'Set total jump = $t_1 + t_2$ (`4 + 4 = 8 yrs`)', hi: 'कुल समय अंतर = $t_1 + t_2$ (`4 + 4 = 8 वर्ष`) रखें' },
        ],
      ],
    },
  ],
  flashcards: [
    {
      front: {
        en: 'What is the Present Sum formula if $N$ members had average age $A$ exactly $t$ years ago?',
        hi: 'यदि $t$ वर्ष पहले $N$ सदस्यों की औसत आयु $A$ थी, तो उनका वर्तमान कुल योग क्या होगा?',
      },
      back: {
        en: '$\\text{Present Sum} = (A + t) \\times N$ (each member ages by $+t$ years).',
        hi: '$\\text{वर्तमान कुल योग} = (A + t) \\times N$ (प्रत्येक सदस्य $t$ वर्ष बड़ा हो जाता है)।',
      },
    },
    {
      front: {
        en: 'How do you equalize two ratios $a:b$ and $c:d$ when vertical differences are unequal?',
        hi: 'जब दो अनुपातों $a:b$ और $c:d$ का ऊर्ध्वाधर अंतर असमान हो, तो उन्हें बराबर कैसे करते हैं?',
      },
      back: {
        en: '**Cross-Difference Balancing:** Multiply 1st ratio by $(d - c)$ and 2nd ratio by $(b - a)$ (`6:1 × 3 = 18:3`; `4:1 × 5 = 20:5`).',
        hi: '**क्रॉस-बैलेंसिंग:** पहले अनुपात में $(d - c)$ से व दूसरे में $(b - a)$ से गुणा करें (`6:1 × 3 = 18:3`; `4:1 × 5 = 20:5`)।',
      },
    },
    {
      front: {
        en: 'What is the total time span between $t_1$ years ago and $t_2$ years hence?',
        hi: '$t_1$ वर्ष पूर्व और $t_2$ वर्ष बाद के बीच कुल समय अंतराल कितना होता है?',
      },
      back: {
        en: '$t_1 + t_2$ years (NEVER subtract $t_2 - t_1$!).',
        hi: '$t_1 + t_2$ वर्ष (कभी भी $t_2 - t_1$ न घटाएँ!)।',
      },
    },
    {
      front: {
        en: 'If a couple married $T$ years ago and a baby was born $k$ years after marriage, what is the baby\'s present age?',
        hi: 'यदि शादी $T$ वर्ष पहले हुई और शिशु शादी के $k$ वर्ष बाद जन्मा, तो शिशु की वर्तमान आयु क्या होगी?',
      },
      back: {
        en: 'Baby\'s present age $= T - k$ years (and don\'t forget `+1` or `+2` when updating family member count!).',
        hi: 'शिशु की वर्तमान आयु $= T - k$ वर्ष (और परिवार की कुल संख्या में `+1` या `+2` बढ़ाना न भूलें!)।',
      },
    },
    {
      front: {
        en: 'What is the instant ratio for *"I am twice as old as you were when I was as old as you are"*?',
        hi: '*"मैं तुम्हारी उस आयु का दोगुना हूँ जब मैं तुम्हारी वर्तमान आयु का था"* का सीधा अनुपात क्या होता है?',
      },
      back: {
        en: '$A = 2(2B - A) \\implies 3A = 4B \\implies \\mathbf{A : B = 4 : 3}$.',
        hi: '$A = 2(2B - A) \\implies 3A = 4B \\implies \\mathbf{A : B = 4 : 3}$।',
      },
    },
    {
      front: {
        en: 'Why does the Age Difference $|A - B|$ method solve Type C questions in 3 seconds?',
        hi: 'आयु अंतर $|A - B|$ नियम टाइप C प्रश्नों को 3 सेकंड में कैसे हल करता है?',
      },
      back: {
        en: 'Because age difference **never changes** across time — equate `|ratio₁ − ratio₂| units = given age difference` directly!',
        hi: 'क्योंकि दो व्यक्तियों की आयु का अंतर समय के साथ **कभी नहीं बदलता** — सीधे `अनुपात अंतर यूनिट = आयु अंतर` रख दें!',
      },
    },
  ],
};
