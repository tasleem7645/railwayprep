export const CH13_SYLLOGISM_DATA = {
  id: 'reasoning-ch13-syllogism',
  chapterNumber: 13,
  trackId: 'track_syllogism_critical',
  labKey: 'syllogism_venn_critical',
  pyqHits: 938,
  hero: {
    imageUrl: '/reasoning-notes/track-syllogism-critical.webp',
    caption: {
      en: 'Master the 100–50 Income/Expense Method, Venn validation, 3 Either–Or conditions, Possibility matrices, and "Only / Only a few" traps.',
      hi: '100–50 आय-व्यय विधि, वेन आरेख सत्यापन, Either–Or की 3 अनिवार्य शर्तें, संभावना मैट्रिक्स और "केवल / केवल कुछ" ट्रैप्स में पूर्ण महारत।',
    },
  },
  title: {
    en: 'Syllogism (100–50 Rulebook, Venn, Either–Or & Possibility)',
    hi: 'न्याय निगमन (100–50 नियम, वेन आरेख, या तो I/II व संभावना)',
  },
  subtitle: {
    en: 'Complete deductive logic system: +/− polarity rules, 100–50 value limits, Common Term 100 bridge, Negative+Negative blocks, Either–Or exceptions, Possibility & Coded/Inverse formats.',
    hi: 'पूर्ण तार्किक प्रणाली: +/− चिह्न नियम, 100–50 मान सीमा, उभयनिष्ठ पद 100 सेतु, (−)+(−) नियम, Either–Or अपवाद, संभावना तथा व्युत्क्रम/कूटबद्ध प्रश्न।',
  },
  weightageBars: [
    {
      label: { en: 'Single & Multi-Statement 100–50 Chains', hi: 'एकल व बहु-कथन 100–50 शृंखला' },
      pct: 35,
      targetSectionId: 'mod-2-positive-chaining',
      targetPyqTypeId: 'type-2-positive-chaining',
    },
    {
      label: { en: 'Negative Rules & Either–Or Complementary Pairs', hi: 'नकारात्मक नियम व Either–Or (या तो) जोड़े' },
      pct: 25,
      targetSectionId: 'mod-4-either-or-rules',
      targetPyqTypeId: 'type-4-either-or',
    },
    {
      label: { en: 'Possibility (संभावना) & Definite False Checks', hi: 'संभावना व 100% असत्य (Does Not Follow)' },
      pct: 25,
      targetSectionId: 'mod-6-possibility-definite-false',
      targetPyqTypeId: 'type-6-possibility',
    },
    {
      label: { en: 'Only / Only a Few, %, Can Never Be & Coded', hi: 'Only / Only a Few, %, Can Never Be व कूटबद्ध' },
      pct: 15,
      targetSectionId: 'mod-5-special-exceptions',
      targetPyqTypeId: 'type-5-special-cases',
    },
  ],
  quickRevision60Sec: [
    {
      title: { en: '100–50 Base Values & Income Rule', hi: '100–50 आधार मान व आय-व्यय नियम' },
      targetSectionId: 'mod-1-foundations-100-50',
      points: {
        en: '• All (100, 50) [+] | No (100, 100) [−] | Some (50, 50) [+] | Some not (50, 100) [−].\n• Golden Rule: Value in Conclusion ≤ Value in Statement (100→50 ✓, 50→100 ✗).',
        hi: '• सभी (100, 50) [+] | कोई नहीं (100, 100) [−] | कुछ (50, 50) [+] | कुछ नहीं (50, 100) [−]।\n• सुनहरा नियम: निष्कर्ष का मान ≤ कथन का मान (100→50 ✓, 50→100 ✗)।',
      },
    },
    {
      title: { en: 'Chaining, Common 100 & (−)+(−) Block', hi: 'कथन जोड़ना, Common 100 व (−)+(−) ब्लॉक' },
      targetSectionId: 'mod-3-negative-combinations',
      points: {
        en: '• (+)+(+)=(+), (+)+(−)=(−), (−)+(−) = No Relation (never combines!).\n• Common middle term MUST be 100 in ≥1 statement; 50–50 = No Relation.',
        hi: '• (+)+(+)=(+), (+)+(−)=(−), (−)+(−) = कोई संबंध नहीं (कभी नहीं जुड़ते!)।\n• उभयनिष्ठ पद का कम से कम एक कथन में 100 होना अनिवार्य; 50–50 = कोई संबंध नहीं।',
      },
    },
    {
      title: { en: '3 Mandatory Either–Or Checks', hi: 'Either–Or (या तो) की 3 अनिवार्य शर्तें' },
      targetSectionId: 'mod-4-either-or-rules',
      points: {
        en: '• (1) Both wrong individually + (2) Same Subject & Object + (3) One + & one −.\n• Swap works for Some+No ✓, FAILS for All+Some not ✗; All+No is NEVER Either–Or!',
        hi: '• (1) दोनों व्यक्तिगत रूप से गलत + (2) समान Subject व Object + (3) एक + व एक −।\n• Some+No में अदला-बदली वैध ✓, All+Some not में अवैध ✗; All+No कभी Either–Or नहीं!',
      },
    },
    {
      title: { en: 'Only, Only a Few & Possibility Law', hi: 'Only, Only a Few व संभावना का नियम' },
      targetSectionId: 'mod-6-possibility-definite-false',
      points: {
        en: '• Only A is B = All B(100) are A(50) | Only a few A are B = Some + Some not.\n• 100% True or 100% False → Possibility ✗ | Uncertain / No Relation → ALL 4 Possibilities ✓.',
        hi: '• Only A is B = All B(100) are A(50) | Only a few = Some + Some not।\n• 100% सत्य/असत्य → संभावना ✗ | अनिश्चित / No Relation → सभी 4 संभावनाएँ ✓।',
      },
    },
  ],
  flowchart: {
    title: {
      en: 'Exam-Hall Syllogism Solving Pipeline (100–50 + Venn Verification)',
      hi: 'एग्ज़ाम-हॉल न्याय निगमन डिसीजन फ़्लोचार्ट (100–50 + वेन सत्यापन)',
    },
    subtitle: {
      en: 'Assign polarity & 100–50 values first → check bridge → filter Either–Or or Possibility',
      hi: 'पहले +/− और 100–50 मान लिखें → उभयनिष्ठ पद जाँचें → Either–Or या संभावना फ़िल्टर लगाएँ',
    },
    rootLabel: {
      en: 'STEP 1: Tag Every Statement with (+ / −) Polarity & (100 / 50) Values',
      hi: 'चरण 1: प्रत्येक कथन पर (+ / −) चिह्न और (100 / 50) मान अंकित करें',
    },
    nodes: [
      {
        id: 'f1',
        step: 'STEP 2A',
        trigger: { en: 'Single-Statement Conclusion', hi: 'एकल कथन से सीधा निष्कर्ष' },
        action: {
          en: 'Check Polarity Match (+→+, −→−) and Expense ≤ Income (50→100 forbidden).',
          hi: 'चिह्न मिलान (+→+, −→−) और व्यय ≤ आय (50→100 अवैध) जाँचें।',
        },
        formulaChip: { en: '100→50 ✓ | 50→100 ✗', hi: '100→50 ✓ | 50→100 ✗' },
        targetSectionId: 'mod-1-foundations-100-50',
        targetPyqTypeId: 'type-1-single-statement',
        tone: 'saffron',
      },
      {
        id: 'f2',
        step: 'STEP 2B',
        trigger: { en: '2, 3 or 4-Statement Link', hi: '2, 3 या 4 कथनों को जोड़ना' },
        action: {
          en: 'Ensure Common Term has ≥1 value of 100 and at most ONE (−) along the chain.',
          hi: 'सुनिश्चित करें उभयनिष्ठ पद में ≥1 जगह 100 हो और शृंखला में अधिक से अधिक एक (−) हो।',
        },
        formulaChip: { en: '50–50 or (−)+(−) → No Relation', hi: '50–50 या (−)+(−) → कोई संबंध नहीं' },
        targetSectionId: 'mod-3-negative-combinations',
        targetPyqTypeId: 'type-3-negative-combinations',
        tone: 'sky',
      },
      {
        id: 'f3',
        step: 'STEP 3',
        trigger: { en: '2+ Conclusions Fail Individually', hi: 'जब दो निष्कर्ष अलग-अलग गलत हों' },
        action: {
          en: 'Test all 3 Either–Or rules: Both Wrong + Same Terms + Complementary (+ / −) pair.',
          hi: 'Either–Or की तीनों शर्तें जाँचें: दोनों गलत + समान पद + पूरक (+ / −) जोड़ा।',
        },
        formulaChip: { en: 'All + No ≠ Either–Or', hi: 'All + No ≠ Either–Or' },
        targetSectionId: 'mod-4-either-or-rules',
        targetPyqTypeId: 'type-4-either-or',
        tone: 'violet',
      },
      {
        id: 'f4',
        step: 'STEP 4',
        trigger: { en: '"Only", "Only a few", "%", "Can never be"', hi: '"Only", "Only a few", "%", "Can never be"' },
        action: {
          en: 'Convert Only→All(swap), Only a few→Some + Some not, Can never be→Some not.',
          hi: 'Only→All(पलटें), Only a few→Some + Some not, Can never be→Some not में बदलें।',
        },
        formulaChip: { en: 'Only a few = (+, −) Dual', hi: 'Only a few = (+, −) दोहरा मान' },
        targetSectionId: 'mod-5-special-exceptions',
        targetPyqTypeId: 'type-5-special-cases',
        tone: 'emerald',
      },
      {
        id: 'f5',
        step: 'STEP 5',
        trigger: { en: '"Possibility" or "Definitely False"', hi: '"संभावना (Possibility)" या "100% असत्य"' },
        action: {
          en: 'Possibility is TRUE only if uncertain; No Relation makes all 4 possibilities TRUE.',
          hi: 'संभावना केवल अनिश्चित होने पर सत्य; No Relation में सभी 4 संभावनाएँ सत्य होती हैं।',
        },
        formulaChip: { en: 'Definite T/F → Possibility ✗', hi: 'निश्चित T/F → संभावना ✗' },
        targetSectionId: 'mod-6-possibility-definite-false',
        targetPyqTypeId: 'type-6-possibility',
        tone: 'saffron',
      },
      {
        id: 'f6',
        step: 'STEP 6',
        trigger: { en: 'Inverse or Coded ($ # @ %)', hi: 'व्युत्क्रम या कूटबद्ध ($ # @ %)' },
        action: {
          en: 'Tag symbol polarities directly on coded chain or eliminate sets by 100–50 values.',
          hi: 'कोड पर सीधे +/− व 100–50 लिखें या व्युत्क्रम विकल्पों को 100–50 से तुरंत काटें।',
        },
        formulaChip: { en: '$:All | #:No | @:Some | %:Some not', hi: '$:All | #:No | @:Some | %:Some not' },
        targetSectionId: 'mod-7-inverse-coded',
        targetPyqTypeId: 'type-7-inverse-coded',
        tone: 'sky',
      },
    ],
  },
  decisionMatrix: {
    title: {
      en: 'Exam-Hall Fast Decision Matrix',
      hi: 'परीक्षा कक्ष त्वरित निर्णय तालिका',
    },
    rows: [
      {
        trigger: {
          en: 'All statements are Positive (+) or mixed (+, −)',
          hi: 'सभी कथन Positive (+) हों या (+, −) मिश्रित हों',
        },
        firstCheck: {
          en: 'Reject opposite-polarity conclusions immediately, then verify Common Term ≥ 100 and Conclusion ≤ Statement.',
          hi: 'विपरीत चिह्न वाले निष्कर्ष तुरंत काटें, फिर उभयनिष्ठ पद ≥ 100 व निष्कर्ष ≤ कथन जाँचें।',
        },
        avoid: {
          en: 'Never link two terms when the common middle term is 50 in BOTH statements.',
          hi: 'यदि उभयनिष्ठ पद दोनों कथनों में 50 हो, तो कभी भी बाहरी पदों को न जोड़ें।',
        },
      },
      {
        trigger: {
          en: 'Two Negative (−) statements share a common term',
          hi: 'दो Negative (−) कथनों में कोई उभयनिष्ठ पद हो',
        },
        firstCheck: {
          en: 'Mark No Relation between non-common terms; check single-statement deductions, Either–Or, or Possibilities instead.',
          hi: 'असमान पदों में No Relation मानें; केवल एकल निष्कर्ष, Either–Or या संभावना जाँचें।',
        },
        avoid: {
          en: 'Never derive any definite combined (+) or (−) conclusion from (−) + (−).',
          hi: '(−) + (−) से कभी भी कोई निश्चित संयुक्त (+) या (−) निष्कर्ष न निकालें।',
        },
      },
      {
        trigger: {
          en: 'Pair of failed conclusions with same terms',
          hi: 'समान पदों वाले दो गलत निष्कर्षों का जोड़ा दिखे',
        },
        firstCheck: {
          en: 'Check if pair is Some+No (swap OK), All+Some not (same order only), or Some+Some not (same order).',
          hi: 'देखें जोड़ा Some+No (क्रम बदलना वैध), All+Some not (केवल समान क्रम), या Some+Some not है।',
        },
        avoid: {
          en: 'NEVER mark Either–Or for All + No or swapped All A are B + Some B are not A.',
          hi: 'All + No या पलटे हुए All A are B + Some B are not A पर कभी Either–Or न लगाएँ।',
        },
      },
      {
        trigger: {
          en: 'Keywords: "Only", "Only a few", "%", "Can never be"',
          hi: 'कीवर्ड: "Only", "Only a few", "%", "Can never be"',
        },
        firstCheck: {
          en: 'Only A is B → All B are A; Only a few → Some + Some not; Can never be → Some not (definite −).',
          hi: 'Only A is B → All B are A; Only a few → Some + Some not; Can never be → Some not (निश्चित −)।',
        },
        avoid: {
          en: 'Do NOT treat "All A can never be B" as a Possibility or convert "Some" into a fixed "%".',
          hi: '"All A can never be B" को संभावना न समझें और "Some" से निश्चित "%" न निकालें।',
        },
      },
    ],
  },
  trapAlerts: [
    {
      title: {
        en: 'All + No Complementary Trap',
        hi: 'All + No कभी Either–Or नहीं बनाता',
      },
      detail: {
        en: 'Even when both `All A are B` and `No A is B` fail with the same terms, **BOTH can be false at once** (when `Some A are B` & `Some A are not B`). Answer is **Neither / None follows**, NEVER Either–Or!',
        hi: 'यदि `All A are B` और `No A is B` दोनों गलत हों, तब भी **दोनों एक साथ असत्य हो सकते हैं** (जब कुछ A, B हों और कुछ न हों)। उत्तर **न तो I न ही II** होगा, Either–Or कभी नहीं!',
      },
    },
    {
      title: {
        en: 'All + Some Not Order-Swap Trap',
        hi: 'All + Some Not में Subject–Object अदला-बदली जाल',
      },
      detail: {
        en: '`Some + No` allows swapping (`Some Dogs are Cats` + `No Cat is Dog` → Either–Or ✓), whereas `All Dogs are Cats` + `Some Cats are not Dogs` is **NOT** Either–Or because `Cats ⊂ Dogs` makes both false simultaneously!',
        hi: '`Some + No` में क्रम बदलना वैध है, पर `All Dogs are Cats` + `Some Cats are not Dogs` Either–Or **नहीं** है क्योंकि `Cats ⊂ Dogs` होने पर दोनों एक साथ गलत हो जाते हैं!',
      },
    },
    {
      title: {
        en: '"Can Never Be" Is Definite (−), Not Possibility',
        hi: '"Can Never Be" संभावना नहीं, निश्चित (−) निष्कर्ष है',
      },
      detail: {
        en: 'Despite the word `"can"`, `All A can never be B` means **`Some A are not B`** (`A=50, B=100, −`), a 100% definite negative statement—NOT a possibility!',
        hi: '`"can"` शब्द होने के बावजूद `All A can never be B` का अर्थ **`Some A are not B`** (`A=50, B=100, −`) होता है—यह 100% निश्चित नकारात्मक निष्कर्ष है, संभावना नहीं!',
      },
    },
    {
      title: {
        en: 'Exact Restatement Nuance (Railway vs Strict Banking)',
        hi: 'हूबहू पुनर्कथन (Restatement) नियम अंतर',
      },
      detail: {
        en: 'Repeating a statement verbatim (e.g., `Some Rains are not Water` → `Some Rains are not Water`) satisfies polarity & `≤` limits in the **100–50 method** (marked **Follows ✓** in Railway/SSC papers). Note: some strict banking papers reject exact restatements.',
        hi: 'कथन को हूबहू दोहराना **100–50 विधि** में चिह्न व मान शर्त पूरी करता है, अतः रेलवे/SSC में यह **Follows ✓** माना जाता है (कुछ बैंकिंग परीक्षाएँ इसे अमान्य मानती हैं)।',
      },
    },
  ],
  sections: [
    {
      id: 'mod-1-foundations-100-50',
      number: '13.1',
      shortLabel: '13.1 Base 100-50',
      pyqTypeId: 'type-1-single-statement',
      title: {
        en: 'Foundations, Keyword Synonyms & 100–50 Single-Statement Rules',
        hi: 'मूल आधार, समानार्थी कीवर्ड्स व 100–50 एकल कथन नियम',
      },
      summaryTag: {
        en: 'Follow vs Does Not Follow vs Possibility • 4 Standard Types • Polarity & Income–Expense Check',
        hi: 'निष्कर्ष के 3 परिणाम • 4 मानक कथन • चिह्न व आय-व्यय नियम',
      },
      boardCards: [
        {
          id: 'c1',
          title: {
            en: 'Conclusion Outcomes & 4 Core Statement Types',
            hi: 'निष्कर्ष के 3 परिणाम व 4 मुख्य कथन प्रकार',
          },
          formula: 'All (100, 50) [+] | No (100, 100) [−] | Some (50, 50) [+] | Some not (50, 100) [−]',
          points: [
            {
              en: '**3 Evaluation Outcomes**: `Follow (अनुसरण करता है)` = **100% True**; `Does Not Follow` = **100% False** (in standard MCQs, uncertain conclusions also fail a definite "Follows" check, whereas "Definitely Does Not Follow" strictly tests **100% False**); `Possibility (संभावना)` = **< 100% Uncertain**.',
              hi: '**निष्कर्ष के 3 परिणाम**: `अनुसरण करता है (Follow)` = **100% सत्य**; `अनुसरण नहीं करता` = **100% असत्य** (सामान्य प्रश्नों में अनिश्चित निष्कर्ष भी Follow नहीं होते, जबकि "निश्चित रूप से असत्य" में 100% असत्य जाँचते हैं); `संभावना` = **< 100% अनिश्चित**।',
            },
            {
              en: '**Quantity & Quality**: `Universal (100% complete info)` covers `All (+)` & `No (−)`; `Particular (<100% partial info)` covers `Some (+)` & `Some not (−)`. Special forms: `Only A is B` and `Only a few A are B`.',
              hi: '**मात्रा व गुण**: `Universal (100% पूरी जानकारी)` में `सभी (+)` व `कोई नहीं (−)` आते हैं; `Particular (<100% अधूरी जानकारी)` में `कुछ (+)` व `कुछ नहीं (−)`। विशेष रूप: `केवल A, B है` तथा `केवल कुछ ही A, B हैं`।',
            },
            {
              en: '**Keyword Synonyms**: Words meaning `All (100, +)`: `Each`, `Every`, `100%`, `All`, `Any` (positive) — e.g., `"Every Student is Dr."` ≡ `"All Students are Dr."`. Words meaning `Some (50, +)`: `At least`, `At most`, `Most of`, `Many`, `More`, `70%`, `60%`, `A few`, `Generally`, `Almost` — e.g., `"70% Students are Dr."` ≡ `"Some Students are Dr."`.',
              hi: '**समानार्थी शब्द**: `All (100, +)` के लिए `Each`, `Every`, `100%`, `All`, `Any` (सकारात्मक); `Some (50, +)` के लिए `At least`, `At most`, `Most of`, `Many`, `More`, `70%`, `60%`, `A few`, `Generally`, `Almost`। उदा. `"70% छात्र डॉ. हैं"` ≡ `"कुछ छात्र डॉ. हैं"`।',
            },
          ],
        },
        {
          id: 'c2',
          title: {
            en: '100–50 Allocation Shortcut & Single-Statement Laws (Rule 1 & Rule 2)',
            hi: '100–50 मान याद रखने की ट्रिक व एकल कथन नियम (Rule 1 व 2)',
          },
          formula: 'Rule 1: (+) → (+) only, (−) → (−) only  |  Rule 2: Conclusion Value ≤ Statement Value',
          points: [
            {
              en: '**Allocation Shortcut**: **Subject (`कर्ता`)** gets `100` for Universal (`All`, `No`) and `50` for Particular (`Some`, `Some not`). **Object (`कर्म`)** gets `50` in **Positive (`+`)** sentences and `100` in **Negative (`−`)** sentences.',
              hi: '**मान याद रखने की ट्रिक**: **Subject (कर्ता)** = Universal (`All`, `No`) में `100`, Particular (`Some`, `Some not`) में `50`। **Object (कर्म)** = **Positive (+)** वाक्य में `50` और **Negative (−)** वाक्य में `100`।',
            },
            {
              en: '**Rule 1 (Polarity Rule / चिह्न नियम)**: A Positive (`+`) statement yields ONLY Positive (`+`) definite conclusions; a Negative (`−`) statement yields ONLY Negative (`−`) definite conclusions.',
              hi: '**Rule 1 (चिह्न नियम)**: यदि कथन Positive (+) है तो निश्चित निष्कर्ष भी Positive (+) ही होगा; यदि कथन Negative (−) है तो निश्चित निष्कर्ष Negative (−) ही होगा।',
            },
            {
              en: '**Rule 2 (Income–Expense Rule)**: Think of Statement value as Income and Conclusion value as Expense. `100 → 50` is **VALID (✓)** (`All` can become `Some`), while `50 → 100` is **INVALID (✗)** (`Some` cannot become `All`).',
              hi: '**Rule 2 (आय-व्यय नियम)**: कथन का मान = आय, निष्कर्ष का मान = व्यय। `100 → 50` **वैध (✓)** है, पर `50 → 100` **अवैध (✗)** है (`व्यय ≤ आय`)।',
            },
          ],
          trap: {
            en: 'Exact restatement (`Some Rains are not Water` → `Some Rains are not Water`) gives `50 ≤ 50` and `100 ≤ 100`, so it is marked **Follows ✓** under Railway/SSC 100–50 rules (though strict banking exams treat restatements as invalid).',
            hi: 'हूबहू पुनर्कथन (`Some Rains are not Water` → `Some Rains are not Water`) में `50 ≤ 50` व `100 ≤ 100` वैध होने से रेलवे/SSC 100–50 नियम में **Follows ✓** माना जाता है (कठोर बैंकिंग पेपर इसे अमान्य मानते हैं)।',
          },
          example: {
            title: {
              en: 'Single Statement: "All Mangoes are Apples."',
              hi: 'एकल कथन: "सभी आम सेब हैं।"',
            },
            basic: {
              en: 'Draw `Mangoes` circle inside `Apples` circle.\n• `Some Mangoes are Apples` & `Some Apples are Mangoes` = TRUE.\n• `All Apples are Mangoes` = Uncertain (outer Apples may exist) → ✗.\n• Any negative conclusion (`No / Some not`) = ✗.',
              hi: '`आम` का वृत्त `सेब` के वृत्त के भीतर बनाएँ।\n• `कुछ आम सेब हैं` व `कुछ सेब आम हैं` = सत्य (✓)।\n• `सभी सेब आम हैं` = अनिश्चित → ✗।\n• सभी नकारात्मक निष्कर्ष (`कोई नहीं / कुछ नहीं`) = ✗।',
            },
            smart: {
              en: '`All Mangoes(100) are Apples(50)` [`+`].\n• Rule 1 drops all `−` conclusions.\n• `Some Apples(50) are Mangoes(50)` → `50≤50, 50≤100` ✓.\n• `All Apples(100) are Mangoes(50)` → Apples `50→100` ✗!\n• `Some Mangoes(50) are Apples(50)` → `50≤100, 50≤50` ✓.',
              hi: '`सभी आम(100) सेब(50) हैं` [`+`]।\n• Rule 1 से सभी `−` निष्कर्ष कटे।\n• `कुछ सेब(50) आम(50) हैं` → `50≤50, 50≤100` ✓।\n• `सभी सेब(100) आम(50) हैं` → सेब `50→100` ✗!\n• `कुछ आम(50) सेब(50) हैं` → `50≤100, 50≤50` ✓।',
            },
          },
        },
      ],
    },
    {
      id: 'mod-2-positive-chaining',
      number: '13.2',
      shortLabel: '13.2 Positive Chain',
      pyqTypeId: 'type-2-positive-chaining',
      title: {
        en: 'Multi-Statement Positive Chaining & Common Term 100 Rule',
        hi: 'बहु-कथन सकारात्मक शृंखला व उभयनिष्ठ पद 100 नियम',
      },
      summaryTag: {
        en: '(+) + (+) = (+) • Common Term ≥ 100 Check • 50–50 Trap • 3 & 4-Statement Chains',
        hi: '(+) + (+) = (+) • उभयनिष्ठ पद ≥ 100 • 50–50 जाल • 3 व 4-कथन शृंखला',
      },
      boardCards: [
        {
          id: 'c3',
          title: {
            en: 'Common Term (Middle Term) 100 Rule & 50–50 No-Relation Trap',
            hi: 'उभयनिष्ठ पद 100 नियम व 50–50 कोई-संबंध-नहीं जाल',
          },
          formula: 'Link X–Z via Y: Y must be 100 in ≥ 1 statement  |  If Y = (50, 50) → No Relation',
          points: [
            {
              en: '**Joining Two Positive Statements**: `(+)` + `(+)` yields **`(+)`** ONLY IF the common term **Y** has value **`100`** in at least one of the two statements (`(100, 50)`, `(50, 100)`, or `(100, 100)`).',
              hi: '**दो (+) कथनों को जोड़ना**: `(+)` + `(+)` से **`(+)`** निष्कर्ष तभी निकलेगा जब उभयनिष्ठ पद **Y** का मान कम से कम एक कथन में **`100`** हो।',
            },
            {
              en: '**The `50–50` Trap**: If common term **Y** has **`50` in BOTH statements**, the statements **CANNOT combine** → **No Relation** between non-common terms `X` and `Z` (ALL definite conclusions between `X` and `Z` fail!).',
              hi: '**`50–50` जाल**: यदि उभयनिष्ठ पद **Y दोनों कथनों में `50`** हो, तो कथन **नहीं जुड़ सकते** → `X` और `Z` में **कोई संबंध नहीं** (दोनों के बीच हर निश्चित निष्कर्ष गलत!)।',
            },
            {
              en: '**Multi-Statement Chains (3 or 4 Statements)**: Direct single-statement conclusions use only that statement (`1`, `2`, `3`, `4`). End-to-end conclusions (`1+2+3+4`) require EVERY intermediate bridge along the path to have at least one `100`!',
              hi: '**3 या 4 कथनों की शृंखला**: एकल कथन निष्कर्ष सिर्फ उसी कथन से जाँचें; पूरे सिरे से सिरे (`1+2+3+4`) तक जुड़ने के लिए रास्ते के हर मध्यवर्ती पद में कम से कम एक `100` होना जरूरी है!',
            },
          ],
          example: {
            title: {
              en: 'Common 50–50 Trap: "All Trees are Plants" + "All Green are Plants"',
              hi: '50–50 जाल: "सभी पेड़ पौधे हैं" + "सभी हरे पौधे हैं"',
            },
            basic: {
              en: 'Both `Trees` and `Green` sit inside `Plants`, so they may stay completely separate or overlap. No definite link between `Trees` and `Green`! Only `Some Green are Plants` (from St. 2 alone) holds.',
              hi: '`पेड़` व `हरे` दोनों `पौधे` के भीतर हैं—वे अलग भी रह सकते हैं और मिल भी सकते हैं। अतः `पेड़` व `हरे` में कोई निश्चित संबंध नहीं; केवल `कुछ हरे पौधे हैं` (कथन 2 से) सत्य है।',
            },
            smart: {
              en: '1. `All Trees(100) are Plants(50)` [`+`]\n2. `All Green(100) are Plants(50)` [`+`]\nCommon `Plants` = `(50, 50)` → **No Relation** between `Trees` & `Green`! Only single-statement `Some Green(50) are Plants(50)` ✓.',
              hi: '1. `सभी पेड़(100) पौधे(50) हैं` [`+`]\n2. `सभी हरे(100) पौधे(50) हैं` [`+`]\nउभयनिष्ठ `पौधे` = `(50, 50)` → `पेड़` व `हरे` में **कोई संबंध नहीं**! केवल एकल `कुछ हरे(50) पौधे(50) हैं` ✓।',
            },
          },
        },
      ],
    },
    {
      id: 'mod-3-negative-combinations',
      number: '13.3',
      shortLabel: '13.3 Negative Rules',
      pyqTypeId: 'type-3-negative-combinations',
      title: {
        en: 'Negative + Negative Block & Positive–Negative Combinations',
        hi: 'नकारात्मक + नकारात्मक ब्लॉक व (+, −) संयोजन नियम',
      },
      summaryTag: {
        en: '(−) + (−) = No Relation • (+) + (−) = (−) • 3-Statement Mixed Chain (+, +, −)',
        hi: '(−) + (−) = कोई संबंध नहीं • (+) + (−) = (−) • 3-कथन मिश्रित शृंखला',
      },
      boardCards: [
        {
          id: 'c4',
          title: {
            en: 'Polarity Matrix for Combining Statements',
            hi: 'कथन जोड़ने की चिह्न (Polarity) तालिका',
          },
          formula: '(+) + (−) = (−)  |  (−) + (+) = (−)  |  (−) + (−) = No Relation (Never Combines)',
          points: [
            {
              en: '**Positive + Negative (`+` and `−`)**: Combines into a **Negative (`−`)** result PROVIDED the common term has `100` in at least one statement. All positive (`+`) conclusions between the outer terms automatically FAIL.',
              hi: '**सकारात्मक + नकारात्मक (`+` और `−`)**: यदि उभयनिष्ठ पद ≥ 100 हो, तो संयुक्त निष्कर्ष **नकारात्मक (`−`)** होता है। बाहरी पदों के बीच कोई भी सकारात्मक (`+`) निष्कर्ष स्वतः गलत हो जाता है।',
            },
            {
              en: '**Negative + Negative (`−` and `−`) Rule**: **NEVER combines!** Even if the common term is `100` in both (e.g., `No Tea is Hot` + `No Hot is Cold`), NO combined conclusion—neither `+` nor `−`—follows between `Tea` and `Cold`.',
              hi: '**नकारात्मक + नकारात्मक (`−` और `−`) नियम**: **कभी नहीं जुड़ते!** भले ही उभयनिष्ठ पद दोनों में `100` हो (`कोई चाय गर्म नहीं` + `कोई गर्म ठंडा नहीं`), `चाय` व `ठंडा` के बीच कोई भी संयुक्त निष्कर्ष (`+` या `−`) नहीं निकलता।',
            },
            {
              en: '**Don\'t Forget Single-Statement Deductions**: Even when `St. 1 (−)` + `St. 2 (−)` gives No Relation between `Tea` & `Cold`, conclusions using ONLY St. 1 (`Some Hot are not Tea`) or ONLY St. 2 (`No Cold is Hot`) still **Follow ✓**!',
              hi: '**एकल कथन निष्कर्ष न भूलें**: `(−) + (−)` में `चाय` व `ठंडा` का संबंध न होने पर भी केवल कथन 1 (`कुछ गर्म चाय नहीं हैं`) या कथन 2 (`कोई ठंडा गर्म नहीं है`) वाले निष्कर्ष **सही ✓** रहते हैं!',
            },
            {
              en: '**3-Statement Mixed Chain (`+, +, −`)**: As long as **exactly ONE** statement in the chain is Negative (`−`) and every bridge has `100`, the end-to-end result is **`−`** (`+` + `−` + `+` = `−`). If **two `−`** statements lie on the path, the chain breaks (`No Relation`).',
              hi: '**3-कथन मिश्रित शृंखला (`+, +, −`)**: यदि रास्ते में **केवल एक** कथन `−` हो और हर सेतु पर `100` हो, तो अंतिम परिणाम **`−`** होगा। रास्ते में **दो `−`** आते ही शृंखला टूट जाती है।',
            },
          ],
          example: {
            title: {
              en: '3-Statement (+, +, −): All Keys are Locks; All Doors are Windows; No Window is Lock',
              hi: '3-कथन (+, +, −): सभी चाबियाँ ताले; सभी दरवाजे खिड़कियाँ; कोई खिड़की ताला नहीं',
            },
            basic: {
              en: '`Keys` inside `Locks`; `Doors` inside `Windows`; `Locks` & `Windows` completely disjoint → `Keys` & `Doors` are completely disjoint (`No Door is Key`, `No Key is Door`, `Some Doors/Keys are not...` all TRUE).',
              hi: '`चाबियाँ ⊂ ताले` व `दरवाजे ⊂ खिड़कियाँ`; `ताले` व `खिड़कियाँ` पूर्णतः अलग → `चाबियाँ` व `दरवाजे` भी पूर्णतः अलग (चारों नकारात्मक निष्कर्ष सत्य)।',
            },
            smart: {
              en: '1. `All Keys(100) are Locks(50)` [`+`]\n2. `All Doors(100) are Windows(50)` [`+`]\n3. `No Window(100) is Lock(100)` [`−`]\nChain `1+3+2`: `Locks(50,100)✓`, `Windows(100,50)✓`, one `−` → Result `−` with `Keys=100, Doors=100`! All 4 negative conclusions ✓.',
              hi: '1. `सभी चाबियाँ(100) ताले(50)` [`+`]\n2. `सभी दरवाजे(100) खिड़कियाँ(50)` [`+`]\n3. `कोई खिड़की(100) ताला(100) नहीं` [`−`]\nशृंखला `1+3+2`: सेतु `100✓`, एक `−` → परिणाम `−` (`चाबियाँ=100, दरवाजे=100`)! चारों `−` निष्कर्ष ✓।',
            },
          },
        },
      ],
    },
    {
      id: 'mod-4-either-or-rules',
      number: '13.4',
      shortLabel: '13.4 Either–Or',
      pyqTypeId: 'type-4-either-or',
      title: {
        en: 'Either–Or (या तो I या II) 3 Mandatory Conditions & Complementary Pairs',
        hi: 'Either–Or (या तो I या II) की 3 अनिवार्य शर्तें व पूरक जोड़े',
      },
      summaryTag: {
        en: 'Both Wrong + Same Terms + (+ / −) • Some+No Swap ✓ vs All+Some Not Swap ✗ • All+No Exception',
        hi: 'दोनों गलत + समान पद + (+ / −) • अदला-बदली नियम • All+No अपवाद',
      },
      boardCards: [
        {
          id: 'c5',
          title: {
            en: 'Three Mandatory Conditions & Complementary Pair Rules',
            hi: 'Either–Or की 3 अनिवार्य शर्तें व पूरक जोड़ों के नियम',
          },
          formula: 'Either–Or ⟺ (1) Both Individually Wrong + (2) Same Sub/Obj + (3) Complementary (+, −) Pair',
          points: [
            {
              en: '**Condition 1**: Both conclusions individually MUST be **Wrong / Unverified** (if even one is 100% True, Either–Or cannot apply!).',
              hi: '**शर्त 1**: दोनों निष्कर्ष व्यक्तिगत रूप से **गलत / अनिश्चित** होने चाहिए (यदि एक भी 100% सत्य हुआ तो Either–Or नहीं लगेगा)।',
            },
            {
              en: '**Condition 2**: **Subject and Object MUST be the Same** in both conclusions (watch whether Subject–Object swapping is allowed!).',
              hi: '**शर्त 2**: दोनों निष्कर्षों में **Subject और Object समान** होने चाहिए (क्रम बदलने का नियम जरूर जाँचें)।',
            },
            {
              en: '**Condition 3 (Polarity & Pair Types)**: One conclusion must be **`+`** and the other **`−`**, forming a valid complementary pair:',
              hi: '**शर्त 3 (चिह्न व पूरक जोड़े)**: एक निष्कर्ष **`+`** और दूसरा **`−`** होना चाहिए:',
            },
            {
              en: '• **`Some A are B` + `No A is B`**: **Valid Either–Or ✓**, and **Subject–Object swap IS ALLOWED ✓** (`Some A are B` + `No B is A` is valid because internal values `50,50` & `100,100` are symmetric).',
              hi: '• **`Some A are B` + `No A is B`**: **वैध Either–Or ✓**, तथा **क्रम बदलना वैध ✓** (`Some A are B` + `No B is A` भी मान्य क्योंकि मान `50,50` व `100,100` सममित हैं)।',
            },
            {
              en: '• **`All A are B` + `Some A are not B`**: **Valid Either–Or ✓**, but **Swap is NOT ALLOWED ✗** (`100,50` vs `50,100` are asymmetric!). Swapped `All Dogs are Cats` + `Some Cats are not Dogs` gives **Neither / None follows**.',
              hi: '• **`All A are B` + `Some A are not B`**: **वैध Either–Or ✓**, पर **क्रम बदलना अवैध ✗** (`100,50` बनाम `50,100` असममित हैं!)। पलटने पर **न तो I न ही II** उत्तर होगा।',
            },
            {
              en: '• **`Some A are B` + `Some A are not B`**: **Valid Either–Or ✓** in Railway/SSC notes when terms appear in the **exact same order** (Swap **NOT allowed ✗**).',
              hi: '• **`Some A are B` + `Some A are not B`**: **समान क्रम** में रहने पर रेलवे/SSC नियमों में **वैध Either–Or ✓** (क्रम बदलना **अवैध ✗**)।',
            },
          ],
          trap: {
            en: '**NEVER Either–Or for `All A are B` + `No A is B`**: When `Some A are B` and `Some A are not B` is true, BOTH `All` and `No` become false simultaneously → Always **Neither 1 nor 2 (None follows)**!',
            hi: '**`All A are B` + `No A is B` कभी Either–Or नहीं बनता**: बीच की स्थिति (`कुछ हैं व कुछ नहीं`) में दोनों एक साथ गलत हो जाते हैं → हमेशा **न तो I न ही II** चुनें!',
          },
        },
      ],
    },
    {
      id: 'mod-5-special-exceptions',
      number: '13.5',
      shortLabel: '13.5 Only / Few / %',
      pyqTypeId: 'type-5-special-cases',
      title: {
        en: 'Special Statements: Percentage, "Can Never Be", "Only" & "Only a Few"',
        hi: 'विशेष कथन: प्रतिशत (%), "Can Never Be", "Only" व "Only a Few"',
      },
      summaryTag: {
        en: '% → Some (Not reverse) • Can never be = Some not • Only A is B = All B are A • Only a few = Some + Some not',
        hi: '% → Some • Can never be = Some not • Only A is B = All B are A • Only a few = Some + Some not',
      },
      boardCards: [
        {
          id: 'c6',
          title: {
            en: 'Percentage (%) & "Can Never Be" Rules',
            hi: 'प्रतिशत (%) व "कभी नहीं हो सकता (Can Never Be)" नियम',
          },
          formula: '60% / 70% = Some (50, 50, +)  |  "All A can never be B" ≡ "Some A are not B" (50, 100, −)',
          points: [
            {
              en: '**`% → Some` (VALID ✓) vs `Some ↛ %` (INVALID ✗)**: `"60% Boys are Er."` is treated as `"Some Boys are Er."` (`50, 50, +`), `100%` as `All`, and `0%` as `No`. Conversely, `"Some Boys are Dr."` CANNOT definitively conclude `"60% Boys are Dr."` (an exact percentage is only a **Possibility**!).',
              hi: '**`% → Some` (वैध ✓) बनाम `Some ↛ %` (अवैध ✗)**: `"60% लड़के Er. हैं"` = `"कुछ लड़के Er. हैं"` (`50, 50, +`), `100%` = `All`, `0%` = `No`। पर `"कुछ लड़के डॉ. हैं"` से निश्चित `"60% लड़के डॉ. हैं"` नहीं निकलता (यह केवल **संभावना** है)।',
            },
            {
              en: '**`"Can Never Be"` Trap**: `"All A can never be B"` (`सभी A कभी भी B नहीं हो सकते`) is **100% equivalent to `"Some A are not B"`** (`−`, `A=50, B=100`). It is a **Definite Negative Conclusion**, NOT a possibility!',
              hi: '**`"Can Never Be"` जाल**: `"सभी A कभी भी B नहीं हो सकते"` वास्तव में **`"कुछ A, B नहीं हैं"`** (`−`, `A=50, B=100`) के बराबर है—यह **निश्चित नकारात्मक निष्कर्ष** है, संभावना नहीं!',
            },
          ],
        },
        {
          id: 'c7',
          title: {
            en: '"Only A is B" & "Only a Few A are B" Conversion Rules',
            hi: '"Only A is B" व "Only a few A are B" रूपांतरण नियम',
          },
          formula: 'Only A(50) is B(100) → All B(100) are A(50) (+)  |  Only a few A(50) are B(50/100) → Some + Some not',
          points: [
            {
              en: '**`"Only A is B"` (`केवल A, B है`)**: Subject and Object **swap places** → converts to **`All B(100) are A(50)` (`+`)**! *(Exam nuance: in strict banking reasoning, `B` is exclusive to `A` and cannot touch a third element `C`; in Railway/SSC 100–50 rules, convert directly to `All B(100) are A(50)`.)*',
              hi: '**`"केवल A, B है" (Only A is B)`**: कर्ता और कर्म **पलट जाते हैं** → **`All B(100) are A(50)` (`+`)** बन जाता है! *(नोट: रेलवे/SSC 100–50 नियम में सीधे `All B are A` में बदलें; बैंकिंग में `B` किसी तीसरे `C` से नहीं जुड़ सकता।)*',
            },
            {
              en: '**`"Only a few A are B"` (`केवल कुछ ही A, B हैं`) / `"Only a few A are not B"`**: Carries **BOTH** meanings simultaneously: **(1)** `Some A(50) are B(50)` (`+`) AND **(2)** `Some A(50) are not B(100)` (`−`).',
              hi: '**`"केवल कुछ ही A, B हैं"` (या `"केवल कुछ ही A, B नहीं हैं"`)**: इसके **दोनों** अर्थ एक साथ सत्य होते हैं: **(1)** `Some A(50) are B(50)` (`+`) तथा **(2)** `Some A(50) are not B(100)` (`−`)।',
            },
            {
              en: '**Dual Value `A(50), B(50/100)` Combining Rule**: When combining `Only a few A are B` with another **`+`** statement, BOTH the `+` branch (`B=50`) and `−` branch (`B=100`) combine. When combining with a **`−`** statement, ONLY the `+` branch combines (`+`+`−`=`−`), because `−` + `−` = No Relation!',
              hi: '**दोहरे मान `A(50), B(50/100)` जोड़ने का नियम**: दूसरे **`+`** कथन के साथ इसके `+` व `−` दोनों भाग जुड़ते हैं, पर **`−`** कथन के साथ केवल `+` भाग जुड़ता है (`+`+`−`=`−`), क्योंकि `−` + `−` = कोई संबंध नहीं!',
            },
          ],
          example: {
            title: {
              en: 'Only a Few + All: "Only a few Books are Copies" + "All Books are Pens"',
              hi: 'Only a Few + All: "केवल कुछ ही किताबें कॉपियाँ हैं" + "सभी किताबें पेन हैं"',
            },
            basic: {
              en: '`Books` inside `Pens`; part of `Books` overlaps `Copies` AND part of `Books` stays strictly outside `Copies`. Therefore `Pens` gets BOTH `Some Pens are Copies` and `Some Pens are not Copies` → `Only a few Pens are Copies` follows!',
              hi: '`किताबें` पूरी तरह `पेन` में हैं; `किताबों` का कुछ हिस्सा `कॉपियों` में और कुछ बाहर है → `पेन` में भी दोनों गुण आ जाते हैं (`कुछ पेन कॉपी हैं` व `कुछ नहीं हैं`), अतः `केवल कुछ पेन कॉपियाँ हैं` सत्य है!',
            },
            smart: {
              en: '1. `Only a few Books(50) are Copies(50/100)` (`+, −`)\n2. `All Books(100) are Pens(50)` (`+`)\nCommon `Books` has `100` ✓:\n• `+` branch → `Some Pens(50) are Copies(50)` ✓\n• `−` branch → `Some Pens(50) are not Copies(100)` ✓\nBoth hold → `Only a few Pens are Copies` ✓!',
              hi: '1. `केवल कुछ किताबें(50) कॉपियाँ(50/100)` (`+, −`)\n2. `सभी किताबें(100) पेन(50)` (`+`)\nउभयनिष्ठ `किताबें` = `100✓`:\n• `+` भाग → `कुछ पेन कॉपी हैं` ✓\n• `−` भाग → `कुछ पेन कॉपी नहीं हैं` ✓\nदोनों सत्य → `केवल कुछ ही पेन कॉपियाँ हैं` ✓!',
            },
          },
        },
      ],
    },
    {
      id: 'mod-6-possibility-definite-false',
      number: '13.6',
      shortLabel: '13.6 Possibility',
      pyqTypeId: 'type-6-possibility',
      title: {
        en: 'Possibility Cases (संभावना) & 100% False (Definitely Does Not Follow)',
        hi: 'संभावना (Possibility) व 100% असत्य (Definitely Does Not Follow)',
      },
      summaryTag: {
        en: 'Definite True/False → Possibility ✗ • Uncertain → Possibility ✓ • No Relation → All 4 True',
        hi: 'निश्चित सत्य/असत्य → संभावना ✗ • अनिश्चित → संभावना ✓ • No Relation → चारों सत्य',
      },
      boardCards: [
        {
          id: 'c8',
          title: {
            en: 'Core Possibility Law & Complete 4-Result Matrix',
            hi: 'संभावना का मूल सिद्धांत व पूर्ण 4-परिणाम मैट्रिक्स',
          },
          formula: '100% True → Possibility ✗  |  100% False → Possibility ✗  |  Uncertain / No Relation → Possibility ✓',
          points: [
            {
              en: '**Golden Possibility Law**: What is already **100% True** is a certainty (not a possibility → **✗**). What is **100% False** directly contradicts the statements (impossible → **✗**). Only what is **Uncertain (<100%)** is a valid Possibility (**✓**).',
              hi: '**संभावना का सुनहरा नियम**: जो पहले से **100% सत्य** है वह निश्चित है (संभावना नहीं → **✗**); जो **100% असत्य** है वह असंभव है (**✗**); केवल **अनिश्चित (<100%)** बातें ही वैध संभावना (**✓**) होती हैं।',
            },
            {
              en: '**No Relation Shortcut**: Whenever two terms have **No Relation** (`50–50` or `−` + `−`), **ALL 4 possibilities (`All`, `Some`, `No`, `Some not`) are TRUE (✓)**!',
              hi: '**No Relation शॉर्टकट**: जब दो पदों में **No Relation** (`50–50` या `−` + `−`) हो, तो उनके बीच **सभी 4 संभावनाएँ (`All`, `Some`, `No`, `Some not`) सत्य (✓)** होती हैं!',
            },
            {
              en: '**Read Direction Carefully**: From `All Mangoes are Apples`, `Some Apples are Mangoes` is 100% True (so `Some Apples are Mangoes` possibility is ✗), BUT `Some Apples are not Mangoes` is uncertain — so `"Some Apples are not Mangoes is a possibility"` is **TRUE ✓**!',
              hi: '**दिशा ध्यान से पढ़ें**: `सभी आम सेब हैं` से `कुछ सेब आम हैं` 100% सत्य है, पर `कुछ सेब आम नहीं हैं` अनिश्चित है — अतः `"कुछ सेब के आम नहीं होने की संभावना"` **सत्य ✓** है!',
            },
            {
              en: '**Definitely Does Not Follow (`100% False`)**: Unlike normal "Does not follow", a `"Definitely Does Not Follow"` question looks ONLY for a statement that **directly contradicts** a 100% True deduction (e.g., if `Some Grapes are not Oranges` is definite, then `All Grapes are Oranges` is **100% False**!).',
              hi: '**निश्चित रूप से असत्य (100% False)**: जब प्रश्न पूछे `"कौन-सा 100% असत्य है?"`, तो वह कथन चुनें जो निश्चित निष्कर्ष का सीधा विरोध करे (जैसे `कुछ अंगूर संतरे नहीं हैं` निश्चित होने पर `सभी अंगूर संतरे हैं` **100% असत्य** है)।',
            },
          ],
        },
      ],
    },
    {
      id: 'mod-7-inverse-coded',
      number: '13.7',
      shortLabel: '13.7 Inverse/Coded',
      pyqTypeId: 'type-7-inverse-coded',
      title: {
        en: 'Inverse Syllogism & Coded Syllogism ($ # @ %)',
        hi: 'व्युत्क्रम न्याय निगमन व कूटबद्ध न्याय निगमन ($ # @ %)',
      },
      summaryTag: {
        en: 'Eliminate Statement Sets in 5 Seconds • Tag 100–50 Directly Over Symbols',
        hi: '5 सेकंड में विकल्प एलिमिनेशन • प्रतीकों पर सीधे 100–50 मान लिखना',
      },
      boardCards: [
        {
          id: 'c9',
          title: {
            en: 'Inverse Syllogism Elimination & Direct Symbol Tagging',
            hi: 'व्युत्क्रम एलिमिनेशन व कूटबद्ध प्रतीकों पर सीधे 100–50 टैगिंग',
          },
          formula: 'Inverse: Polarity Filter → Common 100 Filter → 100–50 Check  |  Coded: Tag Values Over Symbols Directly',
          points: [
            {
              en: '**Inverse Syllogism Strategy**: Given conclusions, eliminate statement sets in 3 rapid passes: **(1)** Positive conclusions need `+` paths; Negative conclusions need a `−` statement; **(2)** Every required bridge needs Common Term = `100`; **(3)** Verify `Conclusion ≤ Statement` values.',
              hi: '**व्युत्क्रम (Inverse) रणनीति**: दिए गए निष्कर्षों से कथन सेट 3 चरण में छांटें: **(1)** `+` व `−` चिह्न मिलान; **(2)** उभयनिष्ठ पद `100` जाँच; **(3)** `निष्कर्ष ≤ कथन` मान सत्यापन।',
            },
            {
              en: '**Coded Syllogism Shortcut**: Never rewrite full English sentences! Map each symbol once (e.g., `$ = All (100,50,+)`, `# = No (100,100,−)`, `@ = Some (50,50,+)`, `% = Some not (50,100,−)`), then write `100/50` values directly above the coded letters and apply standard 100–50 rules.',
              hi: '**कूटबद्ध (Coded) शॉर्टकट**: पूरे वाक्य लिखने में समय न गँवाएँ! हर प्रतीक का मान लिखें (जैसे `$ = All (100,50,+)`, `# = No (100,100,−)`, `@ = Some (50,50,+)`, `% = Some not (50,100,−)`), फिर सीधे अक्षरों पर `100/50` बैठाकर जाँचें।',
            },
          ],
        },
      ],
    },
  ],
  typeWiseGroups: [
    {
      typeId: 'type-1-single-statement',
      typeNumber: 1,
      title: {
        en: 'Type 1A: Single-Statement Direct Deductions (All / No / Some Not)',
        hi: 'टाइप 1A: एकल कथन आधारित प्रत्यक्ष निष्कर्ष (All / No / Some Not)',
      },
      conceptHint: {
        en: 'Apply Polarity Rule (+→+, −→−) first, then Expense ≤ Income (50→100 is always invalid).',
        hi: 'पहले चिह्न नियम (+→+, −→−) लगाएँ, फिर व्यय ≤ आय (50→100 अवैध) जाँचें।',
      },
      questionIds: ['q1', 'q2', 'q3'],
    },
    {
      typeId: 'type-2-positive-chaining',
      typeNumber: 2,
      title: {
        en: 'Type 1B: Positive + Positive & Common Term 100 Chaining',
        hi: 'टाइप 1B: सकारात्मक संयोजन व उभयनिष्ठ पद 100 (50–50 जाल सहित)',
      },
      conceptHint: {
        en: 'Common term must have 100 in ≥1 statement; 50–50 means No Relation between outer terms.',
        hi: 'उभयनिष्ठ पद में कम से कम एक 100 आवश्यक; 50–50 होने पर बाहरी पदों में कोई संबंध नहीं।',
      },
      questionIds: ['q4', 'q5', 'q6'],
    },
    {
      typeId: 'type-3-negative-combinations',
      typeNumber: 3,
      title: {
        en: 'Type 1C: Negative + Negative & Mixed (+, −) Combinations',
        hi: 'टाइप 1C: नकारात्मक + नकारात्मक व मिश्रित (+, −) शृंखला',
      },
      conceptHint: {
        en: '(−) + (−) never combines; (+, −) yields (−); check single-statement deductions separately.',
        hi: '(−) + (−) कभी नहीं जुड़ते; (+, −) से (−) मिलता है; एकल कथन निष्कर्ष अलग से जाँचें।',
      },
      questionIds: ['q7', 'q8', 'q9'],
    },
    {
      typeId: 'type-4-either-or',
      typeNumber: 4,
      title: {
        en: 'Type 1D: Either–Or Conditions, Swap Rules & All+No Exception',
        hi: 'टाइप 1D: Either–Or शर्तें, अदला-बदली नियम व All+No अपवाद',
      },
      conceptHint: {
        en: 'Verify Both Wrong + Same Sub/Obj + Complementary (+/−). All+No is NEVER Either–Or.',
        hi: 'दोनों गलत + समान पद + पूरक (+/−) जाँचें। All+No कभी Either–Or नहीं बनाता।',
      },
      questionIds: ['q10', 'q11', 'q12'],
    },
    {
      typeId: 'type-5-special-cases',
      typeNumber: 5,
      title: {
        en: 'Type 1E: Only, Only a Few, Percentage (%) & "Can Never Be"',
        hi: 'टाइप 1E: Only, Only a Few, प्रतिशत (%) व "Can Never Be"',
      },
      conceptHint: {
        en: 'Only A is B → All B are A; Only a few → Some + Some not; Can never be → Some not.',
        hi: 'Only A is B → All B are A; Only a few → Some + Some not; Can never be → Some not।',
      },
      questionIds: ['q13', 'q14', 'q15'],
    },
    {
      typeId: 'type-6-possibility',
      typeNumber: 6,
      title: {
        en: 'Type 1F: Possibility (संभावना) & 100% False (Does Not Follow)',
        hi: 'टाइप 1F: संभावना (Possibility) व 100% असत्य निष्कर्ष',
      },
      conceptHint: {
        en: '100% True or 100% False kills Possibility; No Relation makes all 4 possibilities True.',
        hi: '100% सत्य/असत्य पर संभावना गलत; No Relation में सभी 4 संभावनाएँ सत्य होती हैं।',
      },
      questionIds: ['q16', 'q17', 'q18'],
    },
    {
      typeId: 'type-7-inverse-coded',
      typeNumber: 7,
      title: {
        en: 'Type 1G: Inverse Syllogism & Coded Syllogism ($ # @ %)',
        hi: 'टाइप 1G: व्युत्क्रम व कूटबद्ध न्याय निगमन ($ # @ %)',
      },
      conceptHint: {
        en: 'Eliminate sets via polarity & bridge-100; decode symbols straight into 100–50 values.',
        hi: 'चिह्न व सेतु-100 से विकल्प काटें; प्रतीकों के ऊपर सीधे 100–50 मान लिखकर हल करें।',
      },
      questionIds: ['q19', 'q20'],
    },
  ],
  pyqBank: [
    {
      id: 'q1',
      examTag: 'Concept Type 1A • Universal Positive (All)',
      level: 'level1_basic',
      question: {
        en: 'Statement:\nAll Mangoes are Apples.\n\nConclusions:\n1. Some Apples are Mangoes.\n2. All Apples are Mangoes.\n3. Some Mangoes are Apples.\n4. Some Mangoes are not Apples.\n5. No Mango is Apple.\n6. Some Apples are not Mangoes.\n7. No Apple is Mango.',
        hi: 'कथन:\nसभी आम सेब हैं।\n\nनिष्कर्ष:\n1. कुछ सेब आम हैं।\n2. सभी सेब आम हैं।\n3. कुछ आम सेब हैं।\n4. कुछ आम सेब नहीं हैं।\n5. कोई भी आम सेब नहीं है।\n6. कुछ सेब आम नहीं हैं।\n7. कोई भी सेब आम नहीं है।',
      },
      options: {
        en: ['Only 1 and 3 follow', 'Only 1 and 2 follow', 'Only 2 and 3 follow', 'None follows'],
        hi: ['केवल 1 और 3 अनुसरण करते हैं', 'केवल 1 और 2 अनुसरण करते हैं', 'केवल 2 और 3 अनुसरण करते हैं', 'कोई अनुसरण नहीं करता'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Type 1A • Single-Statement (All)', hi: 'टाइप 1A • एकल कथन (सभी)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Diagram', hi: 'विधि 1: वेन आरेख' },
            steps: {
              en: 'Draw concentric `Mangoes` inside `Apples`. Moving inward (`Some Apples are Mangoes`, `1`) and partial outward (`Some Mangoes are Apples`, `3`) are both 100% True. `All Apples are Mangoes` (`2`) is uncertain because outer Apples may exist. Negative conclusions `4–7` contradict the complete overlap.',
              hi: '`आम` को `सेब` के भीतर बनाएँ। इसलिए `कुछ सेब आम हैं` (1) और `कुछ आम सेब हैं` (3) निश्चित रूप से सत्य हैं। `सभी सेब आम हैं` (2) अनिश्चित है (बाहरी सेब हो सकते हैं), और सभी नकारात्मक निष्कर्ष `4–7` गलत हैं।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Shortcut', hi: 'विधि 2: 100–50 शॉर्टकट' },
            steps: {
              en: 'Statement: `All Mangoes(100) are Apples(50)` [`+`].\n• Rule 1 drops negative `4, 5, 6, 7` immediately.\n• `1`: `Some Apples(50) are Mangoes(50)` → `50≤50, 50≤100` ==✓ Follows==.\n• `2`: `All Apples(100) are Mangoes(50)` → Apples `50→100` **✗ Fails**.\n• `3`: `Some Mangoes(50) are Apples(50)` → `50≤100, 50≤50` ==✓ Follows==.',
              hi: 'कथन: `सभी आम(100) सेब(50) हैं` [`+`]।\n• Rule 1 से नकारात्मक `4, 5, 6, 7` सीधे कट जाते हैं।\n• `1`: `कुछ सेब(50) आम(50) हैं` → `50≤50, 50≤100` ==✓ सत्य==।\n• `2`: `सभी सेब(100) आम(50) हैं` → सेब `50→100` **✗ गलत**।\n• `3`: `कुछ आम(50) सेब(50) हैं` → `50≤100, 50≤50` ==✓ सत्य==।',
            },
          },
        ],
        takeaway: {
          en: '`All A are B` directly guarantees `Some A are B` and `Some B are A`, NEVER `All B are A`.',
          hi: '`सभी A, B हैं` से हमेशा `कुछ A, B हैं` व `कुछ B, A हैं` निकलता है, कभी `सभी B, A हैं` नहीं।',
        },
      },
    },
    {
      id: 'q2',
      examTag: 'Concept Type 1A • Universal Negative (No)',
      level: 'level1_basic',
      question: {
        en: 'Statement:\nNo Chair is Table.\n\nConclusions:\n1. All Chairs are Tables.\n2. Some Chairs are Tables.\n3. Some Tables are Chairs.\n4. All Tables are Chairs.\n5. No Table is Chair.\n6. Some Tables are not Chairs.\n7. Some Chairs are not Tables.',
        hi: 'कथन:\nकोई भी कुर्सी मेज नहीं है।\n\nनिष्कर्ष:\n1. सभी कुर्सियाँ मेज हैं।\n2. कुछ कुर्सियाँ मेज हैं।\n3. कुछ मेज कुर्सियाँ हैं।\n4. सभी मेज कुर्सियाँ हैं।\n5. कोई भी मेज कुर्सी नहीं है।\n6. कुछ मेज कुर्सियाँ नहीं हैं।\n7. कुछ कुर्सियाँ मेज नहीं हैं।',
      },
      options: {
        en: ['Only 5 follows', 'Only 5 and 6 follow', 'Only 5, 6 and 7 follow', 'None follows'],
        hi: ['केवल 5 अनुसरण करता है', 'केवल 5 और 6 अनुसरण करते हैं', 'केवल 5, 6 और 7 अनुसरण करते हैं', 'कोई अनुसरण नहीं करता'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 1A • Single-Statement (No)', hi: 'टाइप 1A • एकल कथन (कोई नहीं)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Diagram', hi: 'विधि 1: वेन आरेख' },
            steps: {
              en: '`Chair` and `Table` are completely disjoint circles. Since zero elements overlap, `No Table is Chair` (`5`) holds, and consequently every partial negative (`Some Tables are not Chairs` `6`, `Some Chairs are not Tables` `7`) is also 100% True.',
              hi: '`कुर्सी` व `मेज` पूरी तरह अलग वृत्त हैं। कोई भी हिस्सा न मिलने से `कोई भी मेज कुर्सी नहीं है` (5) तथा दोनों तरफ से `कुछ ... नहीं हैं` (6 व 7) 100% सत्य हैं।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Shortcut', hi: 'विधि 2: 100–50 शॉर्टकट' },
            steps: {
              en: 'Statement: `No Chair(100) is Table(100)` [`−`].\n• Rule 1 drops positive `1, 2, 3, 4` immediately.\n• Both terms have `100`, so ALL negative conclusions (`5: 100,100`, `6: 50,100`, `7: 50,100`) satisfy `≤ 100` → ==✓ Only 5, 6 and 7 follow==.',
              hi: 'कथन: `कोई कुर्सी(100) मेज(100) नहीं है` [`−`]।\n• Rule 1 से सकारात्मक `1–4` सीधे कटे।\n• दोनों के पास `100` आय होने से सभी नकारात्मक (`5, 6, 7`) ≤ 100 शर्त पूरी करते हैं → ==✓ केवल 5, 6 और 7==।',
            },
          },
        ],
        takeaway: {
          en: '`No A is B` gives both terms `100`, making all 3 reverse/partial negative deductions valid.',
          hi: '`कोई A, B नहीं` दोनों पदों को `100` देता है, जिससे `No B is A` व दोनों `Some not` सत्य होते हैं।',
        },
      },
    },
    {
      id: 'q3',
      examTag: 'Concept Type 1A • Particular Negative (Some Not)',
      level: 'level2_mod',
      question: {
        en: 'Statement:\nSome Rains are not Water.\n\nConclusions:\n1. Some Water are not Rains.\n2. No Rain is Water.\n3. No Water is Rain.\n4. Some Rains are not Water.',
        hi: 'कथन:\nकुछ बारिश पानी नहीं है।\n\nनिष्कर्ष:\n1. कुछ पानी बारिश नहीं है।\n2. कोई भी बारिश पानी नहीं है।\n3. कोई भी पानी बारिश नहीं है।\n4. कुछ बारिश पानी नहीं है।',
      },
      options: {
        en: ['Only 1 follows', 'Only 4 follows', 'Only 1 and 4 follow', 'None follows'],
        hi: ['केवल 1 अनुसरण करता है', 'केवल 4 अनुसरण करता है', 'केवल 1 और 4 अनुसरण करते हैं', 'कोई अनुसरण नहीं करता'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 1A • Particular Negative + Restatement', hi: 'टाइप 1A • कुछ नहीं व पुनर्कथन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Diagram', hi: 'विधि 1: वेन आरेख' },
            steps: {
              en: 'Only a specific sub-part of `Rains` is locked outside `Water`. `Water` could even sit wholly inside the remaining part of `Rains`! Thus `Some Water are not Rains` (`1`), `No Rain is Water` (`2`), and `No Water is Rain` (`3`) all fail. Conclusion `4` is an exact restatement of the given truth.',
              hi: '`बारिश` का केवल कुछ भाग `पानी` से बाहर है; पूरा `पानी` `बारिश` के बचे हिस्से में आ सकता है! अतः `1, 2, 3` असत्य हैं। निष्कर्ष `4` दिए गए कथन का सीधा पुनर्कथन है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Shortcut', hi: 'विधि 2: 100–50 शॉर्टकट' },
            steps: {
              en: 'Statement: `Some Rains(50) are not Water(100)` [`−`]. Notice `Rains` only has `50`!\n• `1`: `Some Water(50) are not Rains(100)` → Rains `50→100` **✗**.\n• `2` & `3`: `No ... (100, 100)` → Rains `50→100` **✗**.\n• `4`: `Some Rains(50) are not Water(100)` → `50≤50, 100≤100` ==✓ Follows== (Railway/SSC 100–50 restatement rule).',
              hi: 'कथन: `कुछ बारिश(50) पानी(100) नहीं है` [`−`]। यहाँ `बारिश = 50` है!\n• `1`: `कुछ पानी(50) बारिश(100) नहीं` → बारिश `50→100` **✗**।\n• `2, 3`: `कोई नहीं` में भी बारिश `50→100` **✗**।\n• `4`: `कुछ बारिश(50) पानी(100) नहीं` → `50≤50, 100≤100` ==✓ सत्य== (रेलवे/SSC 100–50 नियम)।',
            },
          },
        ],
        trap: {
          en: '`Some A are not B` NEVER converts into `Some B are not A` because `A` only has `50` in the statement.',
          hi: '`कुछ A, B नहीं हैं` कभी भी `कुछ B, A नहीं हैं` में नहीं बदलता, क्योंकि कथन में `A = 50` होता है।',
        },
      },
    },
    {
      id: 'q4',
      examTag: 'Concept Type 1B • Valid 100 Bridge (All + All)',
      level: 'level1_basic',
      question: {
        en: 'Statements:\n1. All Keys are Doors.\n2. All Doors are Locks.\n\nConclusions:\n1. All Keys are Locks.\n2. Some Keys are Locks.\n3. Some Locks are Keys.\n4. All Locks are Keys.\n5. Some Keys are not Locks.',
        hi: 'कथन:\n1. सभी चाबियाँ दरवाजे हैं।\n2. सभी दरवाजे ताले हैं।\n\nनिष्कर्ष:\n1. सभी चाबियाँ ताले हैं।\n2. कुछ चाबियाँ ताले हैं।\n3. कुछ ताले चाबियाँ हैं।\n4. सभी ताले चाबियाँ हैं।\n5. कुछ चाबियाँ ताले नहीं हैं।',
      },
      options: {
        en: ['Only 1 and 2 follow', 'Only 1, 2 and 3 follow', 'Only 2, 3 and 4 follow', 'All follow'],
        hi: ['केवल 1 और 2 अनुसरण करते हैं', 'केवल 1, 2 और 3 अनुसरण करते हैं', 'केवल 2, 3 और 4 अनुसरण करते हैं', 'सभी अनुसरण करते हैं'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 1B • Valid Common Term 100', hi: 'टाइप 1B • वैध उभयनिष्ठ पद 100' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Diagram', hi: 'विधि 1: वेन आरेख' },
            steps: {
              en: 'Concentric circles: `Keys ⊂ Doors ⊂ Locks`. Hence `All Keys are Locks` (`1`), `Some Keys are Locks` (`2`), and `Some Locks are Keys` (`3`) follow; `All Locks are Keys` (`4`) and negative (`5`) fail.',
              hi: 'संकेंद्रीय वृत्त: `चाबियाँ ⊂ दरवाजे ⊂ ताले`। अतः `1, 2, 3` सत्य हैं, जबकि `4` व `5` गलत हैं।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Shortcut', hi: 'विधि 2: 100–50 शॉर्टकट' },
            steps: {
              en: '1. `All Keys(100) are Doors(50)` [`+`]\n2. `All Doors(100) are Locks(50)` [`+`]\nCommon `Doors` has `50` & `100` (`≥100 ✓`). Combined `+` gives `Keys=100, Locks=50`:\n• `1, 2, 3` satisfy limits ==✓== | `4` (`Locks 50→100`) **✗** | `5` (`−`) **✗**.',
              hi: '1. `सभी चाबियाँ(100) दरवाजे(50)` [`+`]\n2. `सभी दरवाजे(100) ताले(50)` [`+`]\nउभयनिष्ठ `दरवाजे` में एक `100 ✓`। परिणाम `+` (`चाबियाँ=100, ताले=50`):\n• `1, 2, 3` वैध ==✓== | `4` (`ताले 50→100`) **✗** | `5` (`−`) **✗**।',
            },
          },
        ],
      },
    },
    {
      id: 'q5',
      examTag: 'Concept Type 1B • Common Term 50–50 Trap',
      level: 'level2_mod',
      question: {
        en: 'Statements:\n1. All Trees are Plants.\n2. All Green are Plants.\n\nConclusions:\n1. All Trees are Green.\n2. Some Trees are Green.\n3. Some Green are Plants.\n4. All Green are Trees.',
        hi: 'कथन:\n1. सभी पेड़ पौधे हैं।\n2. सभी हरे पौधे हैं।\n\nनिष्कर्ष:\n1. सभी पेड़ हरे हैं।\n2. कुछ पेड़ हरे हैं।\n3. कुछ हरे पौधे हैं।\n4. सभी हरे पेड़ हैं।',
      },
      options: {
        en: ['Only 2 and 3 follow', 'Only 3 follows', 'Only 1 and 3 follow', 'None follows'],
        hi: ['केवल 2 और 3 अनुसरण करते हैं', 'केवल 3 अनुसरण करता है', 'केवल 1 और 3 अनुसरण करते हैं', 'कोई अनुसरण नहीं करता'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 1B • Common Term 50–50 Trap', hi: 'टाइप 1B • उभयनिष्ठ पद 50–50 जाल' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Diagram', hi: 'विधि 1: वेन आरेख' },
            steps: {
              en: 'Both `Trees` and `Green` are inner circles inside `Plants`, with no rule forcing them to touch. Thus all links between `Trees` & `Green` (`1, 2, 4`) fail. Only `Some Green are Plants` (`3`, directly from St. 2) follows.',
              hi: '`पेड़` व `हरे` दोनों `पौधे` के अंदर हैं पर आपस में जुड़ना निश्चित नहीं। अतः `1, 2, 4` गलत हैं; केवल `कुछ हरे पौधे हैं` (`3`) कथन 2 से सत्य है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Shortcut', hi: 'विधि 2: 100–50 शॉर्टकट' },
            steps: {
              en: '1. `All Trees(100) are Plants(50)` [`+`]\n2. `All Green(100) are Plants(50)` [`+`]\nCommon `Plants` is **`50` in BOTH (`50–50`)** → **No Relation** between `Trees` & `Green` (`1, 2, 4` **✗**). Only `3` (`Some Green(50) are Plants(50)` from St. 2) ==✓ Follows==.',
              hi: '1. `सभी पेड़(100) पौधे(50)` [`+`]\n2. `सभी हरे(100) पौधे(50)` [`+`]\nउभयनिष्ठ `पौधे` **दोनों में `50` (`50–50`)** → `पेड़` व `हरे` में **कोई संबंध नहीं** (`1, 2, 4` **✗**)। केवल `3` (कथन 2 से) ==✓ सत्य==।',
            },
          },
        ],
      },
    },
    {
      id: 'q6',
      examTag: 'Concept Type 1B • 4-Statement Chaining',
      level: 'level3_hard',
      question: {
        en: 'Statements:\n1. All Cars are Buses.\n2. All Trains are Planes.\n3. All Cycles are Trains.\n4. Some Cars are Cycles.\n\nConclusions:\n1. All Buses are Planes.\n2. Some Buses are Planes.\n3. No Bus is Plane.',
        hi: 'कथन:\n1. सभी कारें बसें हैं।\n2. सभी ट्रेनें हवाई जहाज हैं।\n3. सभी साइकिलें ट्रेनें हैं।\n4. कुछ कारें साइकिलें हैं।\n\nनिष्कर्ष:\n1. सभी बसें हवाई जहाज हैं।\n2. कुछ बसें हवाई जहाज हैं।\n3. कोई भी बस हवाई जहाज नहीं है।',
      },
      options: {
        en: ['Only 1 follows', 'Only 2 follows', 'Only 1 and 2 follow', 'None follows'],
        hi: ['केवल 1 अनुसरण करता है', 'केवल 2 अनुसरण करता है', 'केवल 1 और 2 अनुसरण करते हैं', 'कोई अनुसरण नहीं करता'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 1B • 4-Statement Chain', hi: 'टाइप 1B • 4-कथन शृंखला' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Diagram', hi: 'विधि 1: वेन आरेख' },
            steps: {
              en: '`Cycles ⊂ Trains ⊂ Planes`. `Some Cars are Cycles` intersects `Planes`, and `All Cars are Buses` encloses `Cars`, forcing `Buses` to intersect `Planes`. Thus `Some Buses are Planes` (`2`) is definitely true.',
              hi: '`साइकिल ⊂ ट्रेन ⊂ हवाई जहाज`। `कुछ कारें साइकिल हैं` व `सभी कारें बसें हैं` के कारण `बसें` निश्चित ही `हवाई जहाज` को काटती हैं → `कुछ बसें हवाई जहाज हैं` (2) सत्य।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Chain', hi: 'विधि 2: 100–50 शृंखला' },
            steps: {
              en: 'Chain `1 ↔ 4 ↔ 3 ↔ 2`:\n• `Cars` (`100` in 1, `50` in 4) ✓\n• `Cycles` (`50` in 4, `100` in 3) ✓\n• `Trains` (`50` in 3, `100` in 2) ✓\nAll `+` → `Buses(50)` & `Planes(50)`. Thus `1` (`Buses 50→100`) **✗**, `2` ==✓ Follows==, `3` (`−`) **✗**.',
              hi: 'शृंखला `1 ↔ 4 ↔ 3 ↔ 2`:\n• `कारें(100,50)✓`, `साइकिल(50,100)✓`, `ट्रेन(50,100)✓`।\nसभी `+` → `बसें=50, हवाई जहाज=50`। अतः `1` (`50→100`) **✗**, `2` ==✓ सत्य==, `3` (`−`) **✗**।',
            },
          },
        ],
      },
    },
    {
      id: 'q7',
      examTag: 'Concept Type 1C • Negative + Negative Rule',
      level: 'level1_basic',
      question: {
        en: 'Statements:\n1. No Tea is Hot.\n2. No Hot is Cold.\n\nConclusions:\n1. Some Hot are not Tea.\n2. No Cold is Hot.\n3. No Tea is Cold.\n4. Some Tea are not Cold.\n5. Some Tea are Cold.',
        hi: 'कथन:\n1. कोई भी चाय गर्म नहीं है।\n2. कोई भी गर्म ठंडा नहीं है।\n\nनिष्कर्ष:\n1. कुछ गर्म चाय नहीं हैं।\n2. कोई भी ठंडा गर्म नहीं है।\n3. कोई भी चाय ठंडा नहीं है।\n4. कुछ चाय ठंडे नहीं हैं।\n5. कुछ चाय ठंडे हैं।',
      },
      options: {
        en: ['Only 1 and 2 follow', 'Only 1, 2 and 3 follow', 'Only 3 and 4 follow', 'None follows'],
        hi: ['केवल 1 और 2 अनुसरण करते हैं', 'केवल 1, 2 और 3 अनुसरण करते हैं', 'केवल 3 और 4 अनुसरण करते हैं', 'कोई अनुसरण नहीं करता'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Type 1C • (−) + (−) No Relation', hi: 'टाइप 1C • (−) + (−) नियम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Diagram', hi: 'विधि 1: वेन आरेख' },
            steps: {
              en: '`Tea` is disjoint from `Hot`, and `Hot` is disjoint from `Cold`, leaving `Tea` and `Cold` completely free to overlap or stay separate. Hence `3, 4, 5` fail. Only single-statement deductions `1` (from St. 1) and `2` (from St. 2) hold.',
              hi: '`चाय` और `ठंडा` दोनों `गर्म` से अलग हैं पर आपस में मिल भी सकते हैं या अलग भी रह सकते हैं। अतः `3, 4, 5` गलत; केवल एकल निष्कर्ष `1` व `2` सत्य हैं।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Shortcut', hi: 'विधि 2: 100–50 शॉर्टकट' },
            steps: {
              en: 'St. 1 (`−`) + St. 2 (`−`) = **No Relation** between `Tea` & `Cold` (`3, 4, 5` **✗**).\n• `1`: `Some Hot(50) are not Tea(100)` from St. 1 ==✓==.\n• `2`: `No Cold(100) is Hot(100)` from St. 2 ==✓==.',
              hi: 'कथन 1 (`−`) + कथन 2 (`−`) = `चाय` व `ठंडा` में **कोई संबंध नहीं** (`3, 4, 5` **✗**)।\n• `1` (कथन 1 से) ==✓== व `2` (कथन 2 से) ==✓==।',
            },
          },
        ],
      },
    },
    {
      id: 'q8',
      examTag: 'Concept Type 1C • Positive + Negative Combination',
      level: 'level2_mod',
      question: {
        en: 'Statements:\n1. No Chair is Table.\n2. All Desks are Tables.\n\nConclusions:\n1. No Desk is Chair.\n2. Some Desks are not Chairs.\n3. No Chair is Desk.\n4. Some Chairs are not Desks.\n5. Some Chairs are Desks.',
        hi: 'कथन:\n1. कोई भी कुर्सी मेज नहीं है।\n2. सभी डेस्क मेज हैं।\n\nनिष्कर्ष:\n1. कोई भी डेस्क कुर्सी नहीं है।\n2. कुछ डेस्क कुर्सियाँ नहीं हैं।\n3. कोई भी कुर्सी डेस्क नहीं है।\n4. कुछ कुर्सियाँ डेस्क नहीं हैं।\n5. कुछ कुर्सियाँ डेस्क हैं।',
      },
      options: {
        en: ['Only 1 and 3 follow', 'Only 1, 2, 3 and 4 follow', 'Only 2 and 4 follow', 'All follow'],
        hi: ['केवल 1 और 3 अनुसरण करते हैं', 'केवल 1, 2, 3 और 4 अनुसरण करते हैं', 'केवल 2 और 4 अनुसरण करते हैं', 'सभी अनुसरण करते हैं'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 1C • (−) + (+) Combination', hi: 'टाइप 1C • (−) + (+) संयोजन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Diagram', hi: 'विधि 1: वेन आरेख' },
            steps: {
              en: '`Desks ⊂ Tables`, and `Tables` is completely disjoint from `Chair`. Therefore `Desks` and `Chair` have zero overlap (`1–4` all follow, positive `5` fails).',
              hi: '`डेस्क ⊂ मेज` और `मेज` व `कुर्सी` पूरी तरह अलग हैं। अतः `डेस्क` व `कुर्सी` में कोई मिलान नहीं (`1–4` सत्य, `5` गलत)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Shortcut', hi: 'विधि 2: 100–50 शॉर्टकट' },
            steps: {
              en: '1. `No Chair(100) is Table(100)` [`−`]\n2. `All Desks(100) are Tables(50)` [`+`]\nCommon `Table` has `100` ✓ → Result `−` with `Chair=100, Desk=100`. Thus ALL four negative conclusions `1, 2, 3, 4` ==✓ Follow==; positive `5` **✗**.',
              hi: '1. `कोई कुर्सी(100) मेज(100) नहीं` [`−`]\n2. `सभी डेस्क(100) मेज(50)` [`+`]\nउभयनिष्ठ `मेज` = `100 ✓` → परिणाम `−` (`कुर्सी=100, डेस्क=100`)। चारों `−` निष्कर्ष `1, 2, 3, 4` ==✓ सत्य==; `5` (`+`) **✗**।',
            },
          },
        ],
      },
    },
    {
      id: 'q9',
      examTag: 'Concept Type 1C • 3-Statement (+, +, −) Chain',
      level: 'level2_mod',
      question: {
        en: 'Statements:\n1. All Keys are Locks.\n2. All Doors are Windows.\n3. No Window is Lock.\n\nConclusions:\n1. All Keys are Doors.\n2. Some Keys are Doors.\n3. No Door is Key.\n4. Some Doors are not Keys.\n5. Some Keys are not Doors.\n6. No Key is Door.',
        hi: 'कथन:\n1. सभी चाबियाँ ताले हैं।\n2. सभी दरवाजे खिड़कियाँ हैं।\n3. कोई भी खिड़की ताला नहीं है।\n\nनिष्कर्ष:\n1. सभी चाबियाँ दरवाजे हैं।\n2. कुछ चाबियाँ दरवाजे हैं।\n3. कोई भी दरवाजा चाबी नहीं है।\n4. कुछ दरवाजे चाबियाँ नहीं हैं।\n5. कुछ चाबियाँ दरवाजे नहीं हैं।\n6. कोई भी चाबी दरवाजा नहीं है।',
      },
      options: {
        en: ['Only 3 and 6 follow', 'Only 4 and 5 follow', 'Only 3, 4, 5 and 6 follow', 'None follows'],
        hi: ['केवल 3 और 6 अनुसरण करते हैं', 'केवल 4 और 5 अनुसरण करते हैं', 'केवल 3, 4, 5 और 6 अनुसरण करते हैं', 'कोई अनुसरण नहीं करता'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 1C • 3-Statement (+, +, −)', hi: 'टाइप 1C • 3-कथन (+, +, −)' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Diagram', hi: 'विधि 1: वेन आरेख' },
            steps: {
              en: '`Keys ⊂ Locks` on the left, `Doors ⊂ Windows` on the right, and outer circles `Locks` & `Windows` are disjoint → `Keys` & `Doors` are completely disjoint (`3, 4, 5, 6` follow).',
              hi: '`चाबियाँ ⊂ ताले` और `दरवाजे ⊂ खिड़कियाँ` तथा `ताले` व `खिड़कियाँ` पूर्णतः अलग हैं → `चाबियाँ` व `दरवाजे` अलग (`3, 4, 5, 6` सत्य)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Shortcut', hi: 'विधि 2: 100–50 शॉर्टकट' },
            steps: {
              en: 'Chain `1 + 3 + 2`: `Locks(50, 100)✓` and `Windows(100, 50)✓`, polarity `+` + `−` + `+` = **`−`**, with `Keys=100, Doors=100`. Positive `1, 2` **✗**; all negative `3, 4, 5, 6` ==✓ Follow==.',
              hi: 'शृंखला `1 + 3 + 2`: `ताले(50,100)✓` व `खिड़कियाँ(100,50)✓`, चिह्न `−`, `चाबियाँ=100, दरवाजे=100`। `1, 2` (`+`) **✗**; चारों `−` निष्कर्ष `3, 4, 5, 6` ==✓ सत्य==।',
            },
          },
        ],
      },
    },
    {
      id: 'q10',
      examTag: 'Concept Type 1D • Either–Or Swap Comparison',
      level: 'level2_mod',
      question: {
        en: 'Statements:\n1. Some Dogs are Birds.\n2. Some Birds are Cats.\n\nEvaluate Case A and Case B:\nCase A Conclusions: (1) Some Dogs are Cats. (2) No Cat is Dog.\nCase B Conclusions: (1) All Dogs are Cats. (2) Some Cats are not Dogs.',
        hi: 'कथन:\n1. कुछ कुत्ते पक्षी हैं।\n2. कुछ पक्षी बिल्ली हैं।\n\nकेस A व केस B का मूल्यांकन करें:\nकेस A: (1) कुछ कुत्ते बिल्ली हैं। (2) कोई भी बिल्ली कुत्ता नहीं है।\nकेस B: (1) सभी कुत्ते बिल्ली हैं। (2) कुछ बिल्ली कुत्ते नहीं हैं।',
      },
      options: {
        en: [
          'Case A: Either 1 or 2; Case B: Either 1 or 2',
          'Case A: Either 1 or 2; Case B: Neither 1 nor 2 (None follows)',
          'Case A: None follows; Case B: Either 1 or 2',
          'Both None follow',
        ],
        hi: [
          'केस A: या तो 1 या 2; केस B: या तो 1 या 2',
          'केस A: या तो 1 या 2; केस B: न तो 1 न ही 2 (कोई नहीं)',
          'केस A: कोई नहीं; केस B: या तो 1 या 2',
          'दोनों में कोई अनुसरण नहीं करता',
        ],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 1D • Either–Or Swap Rule', hi: 'टाइप 1D • Either–Or अदला-बदली नियम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Counterexample', hi: 'विधि 1: वेन प्रतिउदाहरण' },
            steps: {
              en: '`Birds` overlaps both `Dogs` and `Cats` (`Dogs` & `Cats` have No Relation).\n• **Case A**: Either `Dogs ∩ Cats ≠ ∅` (`1`) OR `Dogs ∩ Cats = ∅` (`2`) → ==Either 1 or 2==.\n• **Case B**: Place `Cats` wholly inside `Dogs` (`Cats ⊂ Dogs` with extra `Dogs`): then `All Dogs are Cats` is **False** AND `Some Cats are not Dogs` is ALSO **False** → ==Neither 1 nor 2==!',
              hi: '`कुत्ते` व `बिल्ली` में No Relation है।\n• **केस A**: या तो वे मिलेंगे (`1`) या अलग रहेंगे (`2`) → ==या तो 1 या 2==।\n• **केस B**: यदि `बिल्ली ⊂ कुत्ते` बना दें, तो `सभी कुत्ते बिल्ली हैं` **गलत** और `कुछ बिल्ली कुत्ते नहीं हैं` भी **गलत**! अतः ==न तो 1 न ही 2==।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Swap Rule', hi: 'विधि 2: 100–50 क्रम नियम' },
            steps: {
              en: 'Common `Birds` is `50–50` → No Relation.\n• **Case A (`Some + No`)**: Symmetric values (`50,50` & `100,100`) → Subject–Object swap IS valid → ==Either 1 or 2==.\n• **Case B (`All + Some not`)**: Asymmetric (`100,50` vs `50,100`) → Swap is **NOT allowed** → ==Neither 1 nor 2==.',
              hi: 'उभयनिष्ठ `पक्षी` `50–50` → कोई संबंध नहीं।\n• **केस A (`Some + No`)**: मान सममित (`50,50` व `100,100`) → क्रम बदलना वैध → ==या तो 1 या 2==।\n• **केस B (`All + Some not`)**: असममित (`100,50` बनाम `50,100`) → क्रम बदलना **अवैध** → ==न तो 1 न ही 2==।',
            },
          },
        ],
      },
    },
    {
      id: 'q11',
      examTag: 'Concept Type 1D • All + No Exception Trap',
      level: 'level2_mod',
      question: {
        en: 'Statements:\n1. Some Dogs are Birds.\n2. Some Birds are Cats.\n\nConclusions:\n1. All Dogs are Cats.\n2. No Dog is Cat.',
        hi: 'कथन:\n1. कुछ कुत्ते पक्षी हैं।\n2. कुछ पक्षी बिल्ली हैं।\n\nनिष्कर्ष:\n1. सभी कुत्ते बिल्ली हैं।\n2. कोई भी कुत्ता बिल्ली नहीं है।',
      },
      options: {
        en: ['Only 1 follows', 'Only 2 follows', 'Either 1 or 2 follows', 'Neither 1 nor 2 follows (None follows)'],
        hi: ['केवल 1 अनुसरण करता है', 'केवल 2 अनुसरण करता है', 'या तो 1 या 2 अनुसरण करता है', 'न तो 1 न ही 2 अनुसरण करता है (कोई नहीं)'],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Type 1D • All + No Exception', hi: 'टाइप 1D • All + No अपवाद' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Diagram', hi: 'विधि 1: वेन आरेख' },
            steps: {
              en: 'Draw `Dogs` and `Cats` partially overlapping (`Some Dogs are Cats` & `Some Dogs are not Cats`). In this valid diagram, **BOTH** `All Dogs are Cats` and `No Dog is Cat` are False simultaneously!',
              hi: 'यदि केवल *कुछ* कुत्ते बिल्ली हों (`कुछ हैं व कुछ नहीं`), तो **दोनों** `सभी कुत्ते बिल्ली हैं` और `कोई कुत्ता बिल्ली नहीं है` एक साथ गलत हो जाते हैं।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Exception', hi: 'विधि 2: 100–50 अपवाद नियम' },
            steps: {
              en: '`Dogs` & `Cats` have No Relation (`Birds` is `50–50`). Both conclusions are wrong, same terms, one `+` and one `−`, **BUT** the pair is **`All + No`** → Exception rule: `All + No` NEVER forms Either–Or → ==Neither 1 nor 2 follows==.',
              hi: '`पक्षी` `50–50` → कोई संबंध नहीं। तीनों सतही शर्तें दिखने पर भी **`All + No`** कभी Either–Or नहीं बनाता → ==न तो 1 न ही 2 अनुसरण करता है==।',
            },
          },
        ],
      },
    },
    {
      id: 'q12',
      examTag: 'Concept Type 1D • Mixed Direct + Either–Or',
      level: 'level2_mod',
      question: {
        en: 'Statements:\n1. No Pen is Copy.\n2. No Copy is Book.\n\nConclusions:\n1. No Pen is Book.\n2. Some Pens are Books.\n3. Some Copies are not Books.',
        hi: 'कथन:\n1. कोई भी पेन कॉपी नहीं है।\n2. कोई भी कॉपी किताब नहीं है।\n\nनिष्कर्ष:\n1. कोई भी पेन किताब नहीं है।\n2. कुछ पेन किताबें हैं।\n3. कुछ कॉपियाँ किताबें नहीं हैं।',
      },
      options: {
        en: ['Only 3 follows', 'Only 3 and Either 1 or 2 follow', 'Either 1 or 2 follows', 'None follows'],
        hi: ['केवल 3 अनुसरण करता है', 'केवल 3 और या तो 1 या 2 अनुसरण करते हैं', 'या तो 1 या 2 अनुसरण करता है', 'कोई अनुसरण नहीं करता'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 1D • Direct + Either–Or Combo', hi: 'टाइप 1D • सीधा निष्कर्ष + Either–Or' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Diagram', hi: 'विधि 1: वेन आरेख' },
            steps: {
              en: 'From St. 2 (`No Copy is Book`), `Some Copies are not Books` (`3`) is 100% True. Between `Pen` and `Book`, there is no constraint—they are either completely disjoint (`1`) or overlapping (`2`).',
              hi: 'कथन 2 (`कोई कॉपी किताब नहीं`) से `कुछ कॉपियाँ किताबें नहीं हैं` (`3`) निश्चित सत्य है। `पेन` व `किताब` के बीच या तो कोई मिलान नहीं (`1`) या कुछ मिलान (`2`) होगा।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Shortcut', hi: 'विधि 2: 100–50 शॉर्टकट' },
            steps: {
              en: 'St. 1 (`−`) + St. 2 (`−`) → **No Relation** between `Pen` & `Book`, so `1` (`−`) and `2` (`+`) both fail individually.\n• Check Either–Or on `1 & 2`: Both wrong ✓, Same terms ✓, `No + Some` complementary pair ✓ → **Either 1 or 2**.\n• `3` (`Some Copy(50) are not Book(100)` from St. 2) ==✓ Follows==.',
              hi: '`−` + `−` → `पेन` व `किताब` में No Relation (`1` व `2` दोनों अलग-अलग गलत)।\n• `1 & 2` (`No + Some`): समान पद, एक `−` व एक `+` → **या तो 1 या 2**।\n• `3` (कथन 2 से) ==✓ सत्य== → ==केवल 3 और या तो 1 या 2==।',
            },
          },
        ],
      },
    },
    {
      id: 'q13',
      examTag: 'Concept Type 1E • "Only A is B" Conversion',
      level: 'level2_mod',
      question: {
        en: 'Statements:\n1. Only Boys are Doctors.\n2. Some Doctors are Engineers.\n\nConclusions:\n1. Only Boys are Engineers.\n2. Some Boys are Engineers.\n3. All Boys are Engineers.',
        hi: 'कथन:\n1. केवल लड़के डॉक्टर हैं।\n2. कुछ डॉक्टर इंजीनियर हैं।\n\nनिष्कर्ष:\n1. केवल लड़के इंजीनियर हैं।\n2. कुछ लड़के इंजीनियर हैं।\n3. सभी लड़के इंजीनियर हैं।',
      },
      options: {
        en: ['Only 1 follows', 'Only 2 follows', 'Only 1 and 2 follow', 'None follows'],
        hi: ['केवल 1 अनुसरण करता है', 'केवल 2 अनुसरण करता है', 'केवल 1 और 2 अनुसरण करते हैं', 'कोई अनुसरण नहीं करता'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 1E • "Only A is B"', hi: 'टाइप 1E • "Only A is B"' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Diagram', hi: 'विधि 1: वेन आरेख' },
            steps: {
              en: '`Only Boys are Doctors` converts to `All Doctors are Boys` (`Doctors ⊂ Boys`). Since `Some Doctors are Engineers`, the `Engineers` circle intersects `Doctors` and hence `Boys` → `Some Boys are Engineers` (`2`). Neither `All Engineers are Boys` (`1`) nor `All Boys are Engineers` (`3`) is forced.',
              hi: '`केवल लड़के डॉक्टर हैं` = `सभी डॉक्टर लड़के हैं` (`डॉक्टर ⊂ लड़के`)। `कुछ डॉक्टर इंजीनियर हैं` से `इंजीनियर` वृत्त `लड़के` को भी काटेगा → `कुछ लड़के इंजीनियर हैं` (`2`) सत्य।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Conversion', hi: 'विधि 2: 100–50 रूपांतरण' },
            steps: {
              en: '1. `Only Boys(50) are Dr.(100)` → `All Dr.(100) are Boys(50)` [`+`]\n2. `Some Dr.(50) are Er.(50)` [`+`]\nCommon `Dr.` has `100` ✓ → `Boys=50, Er.=50`:\n• `1`: `Only Boys are Er.` ≡ `All Er.(100) are Boys(50)` (`Er. 50→100` **✗**)\n• `2`: `Some Boys(50) are Er.(50)` ==✓ Follows==\n• `3`: `All Boys(100) are Er.(50)` (`Boys 50→100` **✗**).',
              hi: '1. `केवल लड़के(50) डॉ.(100)` → `सभी डॉ.(100) लड़के(50)` [`+`]\n2. `कुछ डॉ.(50) इंजी.(50)` [`+`]\nउभयनिष्ठ `डॉ.` = `100✓` → `लड़के=50, इंजी.=50`।\n• `1` (`इंजी. 50→100` **✗**), `2` ==✓ सत्य==, `3` (`लड़के 50→100` **✗**)।',
            },
          },
        ],
      },
    },
    {
      id: 'q14',
      examTag: 'Concept Type 1E • "Only a Few" Dual Behavior',
      level: 'level3_hard',
      question: {
        en: 'Statements:\n1. Only a few Books are Copies.\n2. All Books are Pens.\n\nConclusions:\n1. Some Pens are Copies.\n2. Some Pens are not Copies.\n3. Some Copies are Pens.\n4. Only a few Pens are Copies.',
        hi: 'कथन:\n1. केवल कुछ ही किताबें कॉपियाँ हैं।\n2. सभी किताबें पेन हैं।\n\nनिष्कर्ष:\n1. कुछ पेन कॉपियाँ हैं।\n2. कुछ पेन कॉपियाँ नहीं हैं।\n3. कुछ कॉपियाँ पेन हैं।\n4. केवल कुछ ही पेन कॉपियाँ हैं।',
      },
      options: {
        en: ['Only 1 and 3 follow', 'Only 1, 2 and 3 follow', 'All 1, 2, 3 and 4 follow', 'Only 2 and 4 follow'],
        hi: ['केवल 1 और 3 अनुसरण करते हैं', 'केवल 1, 2 और 3 अनुसरण करते हैं', 'सभी 1, 2, 3 और 4 अनुसरण करते हैं', 'केवल 2 और 4 अनुसरण करते हैं'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 1E • "Only a Few" Dual Rule', hi: 'टाइप 1E • "Only a Few" नियम' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Diagram', hi: 'विधि 1: वेन आरेख' },
            steps: {
              en: '`Only a few Books are Copies` locks part of `Books` inside `Copies` AND part of `Books` outside `Copies`. Since `Books ⊂ Pens`, `Pens` inherits both a shared part with `Copies` (`1, 3`) and a non-shared part outside `Copies` (`2`). Because both `Some Pens are Copies` and `Some Pens are not Copies` hold, `Only a few Pens are Copies` (`4`) also holds!',
              hi: '`किताबें ⊂ पेन` होने से `पेन` में `किताबों` के दोनों हिस्से आ जाते हैं—कुछ `कॉपियों` के भीतर (`1, 3`) और कुछ `कॉपियों` से बाहर (`2`)। दोनों होने से `केवल कुछ ही पेन कॉपियाँ हैं` (`4`) भी सत्य है!',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Dual Check', hi: 'विधि 2: 100–50 दोहरा मान' },
            steps: {
              en: '1. `Only a few Books(50) are Copies(50/100)` (`+, −`)\n2. `All Books(100) are Pens(50)` (`+`)\nCommon `Books` has `100` ✓:\n• `+` branch (`Copies=50`) + St. 2 (`+`) → `1` ==✓== and `3` ==✓==.\n• `−` branch (`Copies=100`) + St. 2 (`+`) → `Some Pens(50) are not Copies(100)` → `2` ==✓==.\n• Since `1` + `2` both hold → `4` (`Only a few`) ==✓ Follows==!',
              hi: '1. `किताबें(50) कॉपियाँ(50/100)` (`+, −`) + 2. `किताबें(100) पेन(50)` (`+`):\n• `+` भाग से `1` व `3` ==✓==।\n• `−` भाग से `2` (`कुछ पेन कॉपी नहीं`) ==✓==।\n• `1 + 2` दोनों सत्य होने से `4` (`Only a few`) भी ==✓ सत्य==!',
            },
          },
        ],
      },
    },
    {
      id: 'q15',
      examTag: 'Concept Type 1E • Percentage & "Can Never Be"',
      level: 'level2_mod',
      question: {
        en: 'Statements:\n1. Some Apples are Oranges.\n2. No Orange is Grapes.\n\nConclusions:\n1. All Apples can never be Grapes.\n2. 60% Apples are Oranges.',
        hi: 'कथन:\n1. कुछ सेब संतरे हैं।\n2. कोई भी संतरा अंगूर नहीं है।\n\nनिष्कर्ष:\n1. सभी सेब कभी भी अंगूर नहीं हो सकते।\n2. 60% सेब संतरे हैं।',
      },
      options: {
        en: ['Only 1 follows', 'Only 2 follows', 'Both 1 and 2 follow', 'Neither 1 nor 2 follows'],
        hi: ['केवल 1 अनुसरण करता है', 'केवल 2 अनुसरण करता है', '1 और 2 दोनों अनुसरण करते हैं', 'न तो 1 न ही 2 अनुसरण करता है'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Type 1E • % & "Can Never Be"', hi: 'टाइप 1E • % व "Can Never Be"' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Diagram', hi: 'विधि 1: वेन आरेख' },
            steps: {
              en: 'The portion `Apples ∩ Oranges` can never enter `Grapes` (as `Oranges` & `Grapes` are disjoint). Thus `Some Apples are not Grapes` is 100% True, which equals `"All Apples can never be Grapes"` (`1`). `Some` does not fix the proportion at `60%` (`2` fails).',
              hi: '`सेब ∩ संतरे` वाला भाग कभी `अंगूर` में नहीं जा सकता, अतः `कुछ सेब अंगूर नहीं हैं` (अर्थात् `"सभी सेब कभी अंगूर नहीं हो सकते"`, `1`) सत्य है। `"कुछ"` से ठीक `60%` निश्चित नहीं होता (`2` गलत)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Shortcut', hi: 'विधि 2: 100–50 शॉर्टकट' },
            steps: {
              en: '1. `Some Apples(50) are Oranges(50)` [`+`]; 2. `No Orange(100) is Grapes(100)` [`−`]. Common `Oranges` = `100✓` → Result `−` (`Apples=50, Grapes=100`).\n• `1`: `"All Apples can never be Grapes"` ≡ `Some Apples(50) are not Grapes(100)` ==✓ Follows==.\n• `2`: `Some ↛ %` (`60%` is only a possibility) **✗ Fails**.',
              hi: 'उभयनिष्ठ `संतरे` = `100✓` → परिणाम `−` (`सेब=50, अंगूर=100`)।\n• `1`: `"All ... can never be"` ≡ `Some Apples(50) are not Grapes(100)` ==✓ सत्य==।\n• `2`: `Some ↛ %` **✗ गलत**।',
            },
          },
        ],
      },
    },
    {
      id: 'q16',
      examTag: 'Concept Type 1F • Multi-Case Possibility',
      level: 'level3_hard',
      question: {
        en: 'Statements:\n1. All Mangoes are Apples.\n2. No Apple is Grapes.\n3. Some Grapes are not Oranges.\n\nConclusions:\n1. Some Mangoes are not Apples is a possibility.\n2. Some Apples are not Mangoes is a possibility.\n3. All Mangoes are Grapes is a possibility.\n4. All Grapes are Oranges is a possibility.\n5. All Apples are Oranges is a possibility.\n6. All Oranges are Grapes is a possibility.',
        hi: 'कथन:\n1. सभी आम सेब हैं।\n2. कोई भी सेब अंगूर नहीं है।\n3. कुछ अंगूर संतरे नहीं हैं।\n\nनिष्कर्ष:\n1. कुछ आम के सेब नहीं होने की संभावना है।\n2. कुछ सेब के आम नहीं होने की संभावना है।\n3. सभी आम के अंगूर होने की संभावना है।\n4. सभी अंगूर के संतरे होने की संभावना है।\n5. सभी सेब के संतरे होने की संभावना है।\n6. सभी संतरों के अंगूर होने की संभावना है।',
      },
      options: {
        en: ['Only 2, 5 and 6 follow', 'Only 2 and 5 follow', 'Only 5 and 6 follow', 'Only 1, 2 and 6 follow'],
        hi: ['केवल 2, 5 और 6 अनुसरण करते हैं', 'केवल 2 और 5 अनुसरण करते हैं', 'केवल 5 और 6 अनुसरण करते हैं', 'केवल 1, 2 और 6 अनुसरण करते हैं'],
      },
      correctIndex: 0,
      solution: {
        pyqType: { en: 'Type 1F • Possibility Matrix', hi: 'टाइप 1F • संभावना मैट्रिक्स' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Consistency', hi: 'विधि 1: वेन संगति जाँच' },
            steps: {
              en: '`Mangoes ⊂ Apples`; `Grapes` disjoint from `Apples`; `Grapes` has a part outside `Oranges`, leaving `Oranges` free to sit inside `Apples` (`5` ✓) or inside `Grapes` (`6` ✓), and `Apples` free to extend beyond `Mangoes` (`2` ✓). `1, 3, 4` directly violate definite truths.',
              hi: '`आम ⊂ सेब` व `अंगूर` अलग हैं; `संतरे` पूरी तरह `सेब` में (`5` ✓) या `अंगूर` में (`6` ✓) बैठ सकते हैं और `सेब` `आम` से बड़े हो सकते हैं (`2` ✓)। `1, 3, 4` कथनों का सीधा विरोध करते हैं।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Matrix Check', hi: 'विधि 2: मैट्रिक्स शॉर्टकट' },
            steps: {
              en: '• `1`: `All Mangoes are Apples` → `Some not` is 100% False → **✗**.\n• `2`: `Some Apples are Mangoes` (Row 1) → `Some not` is uncertain → ==✓==.\n• `3`: `No Mango is Grapes` (1+2) → `All` is 100% False → **✗**.\n• `4`: `Some Grapes are not Oranges` (Row 3) → `All` is 100% False → **✗**.\n• `5`: `Apples` (`−`) & `Oranges` (`−`) = No Relation → All 4 possibilities True → ==✓==.\n• `6`: Reverse of `Some Grapes are not Oranges` allows `All Oranges are Grapes` → ==✓==.',
              hi: '• `1`: `All` सत्य होने से `Some not` 100% असत्य → **✗**।\n• `2`: `Some Apples are Mangoes` से `Some not` अनिश्चित → ==✓==।\n• `3`: `No Mango is Grapes` से `All` 100% असत्य → **✗**।\n• `4`: `Some Grapes are not Oranges` से `All` 100% असत्य → **✗**।\n• `5`: `सेब` व `संतरे` (`−`+`−`) = No Relation → ==✓==।\n• `6`: `All Oranges are Grapes` संभव है → ==✓==।',
            },
          },
        ],
      },
    },
    {
      id: 'q17',
      examTag: 'Concept Type 1F • Definitely False (100% False)',
      level: 'level2_mod',
      question: {
        en: 'Statements:\n1. All Mangoes are Grapes.\n2. No Mango is Orange.\n\nWhich of the following conclusions definitely does NOT follow (100% False)?',
        hi: 'कथन:\n1. सभी आम अंगूर हैं।\n2. कोई भी आम संतरा नहीं है।\n\nनिम्न में से कौन-सा निष्कर्ष निश्चित रूप से अनुसरण नहीं करता (100% असत्य है)?',
      },
      options: {
        en: [
          'Some Grapes are not Mangoes',
          'Some Grapes are Oranges',
          'All Grapes are Oranges',
          'All Oranges are Grapes',
        ],
        hi: [
          'कुछ अंगूर आम नहीं हैं',
          'कुछ अंगूर संतरे हैं',
          'सभी अंगूर संतरे हैं',
          'सभी संतरे अंगूर हैं',
        ],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 1F • Definite False Check', hi: 'टाइप 1F • 100% असत्य जाँच' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Diagram', hi: 'विधि 1: वेन आरेख' },
            steps: {
              en: '`Mangoes ⊂ Grapes` and `Orange` is completely disjoint from `Mangoes`. Hence the `Mangoes` portion inside `Grapes` can NEVER enter `Orange`, making `All Grapes are Oranges` impossible (**100% False**). The other three options remain possible.',
              hi: '`आम ⊂ अंगूर` और `संतरा` व `आम` अलग हैं, अतः `अंगूर` के भीतर का `आम` वाला भाग कभी `संतरा` नहीं हो सकता → `सभी अंगूर संतरे हैं` **100% असत्य** है। बाकी तीनों की संभावना बन सकती है।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Contradiction', hi: 'विधि 2: 100–50 विरोधाभास' },
            steps: {
              en: 'Combine St. 1 (`All Mangoes(100) are Grapes(50)`) + St. 2 (`No Mango(100) is Orange(100)`): Common `Mangoes` = `100✓` → Definite result `−`: **`Some Grapes are not Oranges`** (100% True). Therefore its direct contradiction **`All Grapes are Oranges`** is ==100% False==!',
              hi: 'कथन 1 + 2 से उभयनिष्ठ `आम = 100✓` → निश्चित परिणाम: **`कुछ अंगूर संतरे नहीं हैं`**। इसका सीधा विरोध **`सभी अंगूर संतरे हैं`** ==100% असत्य== है!',
            },
          },
        ],
      },
    },
    {
      id: 'q18',
      examTag: 'Concept Type 1F • Possibility with "Only a Few"',
      level: 'level3_hard',
      question: {
        en: 'Statements:\n1. Only a few Cars are Buses.\n2. All Cars are Trains.\n\nConclusions:\n1. All Trains are Buses is a possibility.\n2. No Train is Bus is a possibility.\n3. All Buses are Trains is a possibility.\n4. No Bus is Train is a possibility.',
        hi: 'कथन:\n1. केवल कुछ ही कारें बसें हैं।\n2. सभी कारें ट्रेनें हैं।\n\nनिष्कर्ष:\n1. सभी ट्रेनों के बस होने की संभावना है।\n2. किसी भी ट्रेन के बस नहीं होने की संभावना है।\n3. सभी बसों के ट्रेन होने की संभावना है।\n4. किसी भी बस के ट्रेन नहीं होने की संभावना है।',
      },
      options: {
        en: ['Only 1 and 3 follow', 'Only 3 follows', 'Only 1 follows', 'None follows'],
        hi: ['केवल 1 और 3 अनुसरण करते हैं', 'केवल 3 अनुसरण करता है', 'केवल 1 अनुसरण करता है', 'कोई अनुसरण नहीं करता'],
      },
      correctIndex: 1,
      solution: {
        pyqType: { en: 'Type 1F • Only a Few + Possibility', hi: 'टाइप 1F • Only a Few + संभावना' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Diagram', hi: 'विधि 1: वेन आरेख' },
            steps: {
              en: '`Cars ⊂ Trains`; `Buses` overlaps part of `Cars` and leaves part of `Cars` outside `Buses`. Thus `Trains` has both a shared part and a non-shared part with `Buses` (killing `1, 2, 4`), while `Buses` can easily shrink wholly inside `Trains` (`3` ✓).',
              hi: '`कारें ⊂ ट्रेनें`; `बसें` `कारों` के कुछ भाग से मिलती हैं व कुछ से बाहर रहती हैं (अतः `1, 2, 4` असंभव), पर पूरी `बसें` `ट्रेन` के अंदर आ सकती हैं (`3` ✓)।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Possibility Check', hi: 'विधि 2: 100–50 संभावना जाँच' },
            steps: {
              en: 'From `Only a few Cars(50) are Buses(50/100)` + `All Cars(100) are Trains(50)`:\nDefinite truths: `Some Trains are Buses` AND `Some Trains are not Buses`.\n• `1` (`All Trains are Buses`) contradicts `Some Trains are not Buses` → **✗**.\n• `2` & `4` (`No`) contradict `Some Trains are Buses` → **✗**.\n• `3` (`All Buses are Trains`): permitted by `Some Trains are not Buses` → ==✓ Only 3 follows==.',
              hi: 'निश्चित निष्कर्ष: `कुछ ट्रेन बस हैं` तथा `कुछ ट्रेन बस नहीं हैं`।\n• `1` (`All Trains are Buses`) `Some not` का विरोधी → **✗**।\n• `2, 4` (`No`) `Some` के विरोधी → **✗**।\n• `3` (`All Buses are Trains`) वैध है → ==✓ केवल 3 अनुसरण करता है==।',
            },
          },
        ],
      },
    },
    {
      id: 'q19',
      examTag: 'Concept Type 1G • Inverse Syllogism',
      level: 'level3_hard',
      question: {
        en: 'Conclusions:\n1. All Rains are Water.\n2. No Rain is Blue.\n\nWhich set of Statements definitely produces BOTH conclusions?',
        hi: 'निष्कर्ष:\n1. सभी बारिश पानी हैं।\n2. कोई भी बारिश नीला नहीं है।\n\nकथनों का कौन-सा सेट निश्चित रूप से दोनों निष्कर्ष देता है?',
      },
      options: {
        en: [
          '1. All Rains are Water. 2. All Water are Clouds. 3. All Clouds are Blue.',
          '1. All Rains are Clouds. 2. Some Clouds are Water. 3. No Water is Blue.',
          '1. All Rains are Clouds. 2. All Clouds are Water. 3. Some Water are not Blue.',
          '1. All Rains are Clouds. 2. All Clouds are Water. 3. No Blue is Water.',
        ],
        hi: [
          '1. सभी बारिश पानी हैं। 2. सभी पानी बादल हैं। 3. सभी बादल नीले हैं।',
          '1. सभी बारिश बादल हैं। 2. कुछ बादल पानी हैं। 3. कोई पानी नीला नहीं है।',
          '1. सभी बारिश बादल हैं। 2. सभी बादल पानी हैं। 3. कुछ पानी नीले नहीं हैं।',
          '1. सभी बारिश बादल हैं। 2. सभी बादल पानी हैं। 3. कोई नीला पानी नहीं है।',
        ],
      },
      correctIndex: 3,
      solution: {
        pyqType: { en: 'Type 1G • Inverse Syllogism', hi: 'टाइप 1G • व्युत्क्रम न्याय निगमन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Venn Elimination', hi: 'विधि 1: वेन एलिमिनेशन' },
            steps: {
              en: '• (A): All `+` statements cannot produce `No Rain is Blue` (`−`).\n• (B): `Clouds` bridge leaves `All Rains are Water` uncertain.\n• (C): `Some Water are not Blue` does not exclude `Rains` from `Blue`.\n• (D): `Rains ⊂ Clouds ⊂ Water` gives `All Rains are Water`, and `Water ∩ Blue = ∅` gives `No Rain is Blue` ==✓==.',
              hi: '• (A): सभी `+` से `−` नहीं बनेगा।\n• (B): `कुछ बादल पानी` से `सभी बारिश पानी` नहीं बनेगा।\n• (C): `कुछ पानी नीले नहीं` से `कोई बारिश नीला नहीं` नहीं बनेगा।\n• (D): `बारिश ⊂ बादल ⊂ पानी` व `नीला` अलग होने से दोनों सिद्ध ==✓==।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: 100–50 Elimination', hi: 'विधि 2: 100–50 शॉर्टकट' },
            steps: {
              en: 'Need `All Rains(100) are Water(50)` [`+`] & `No Rain(100) is Blue(100)` [`−`].\n• Polarity drops (A) (no `−`).\n• Common `Clouds` `50–50` drops (B).\n• Common `Water` `50–50` drops (C) (`Some Water(50) are not Blue`).\n• (D) gives `Clouds(50,100)✓` and `Water(50,100)✓` with `Rain=100, Blue=100` → ==Option D==!',
              hi: 'चाहिए `All Rains(100) are Water(50)` [`+`] और `No Rain(100) is Blue(100)` [`−`]।\n• चिह्न से (A) कटा; `बादल 50–50` से (B) कटा; `पानी 50–50` से (C) कटा।\n• (D) में `बादल(50,100)✓` व `पानी(50,100)✓` → ==विकल्प D==!',
            },
          },
        ],
      },
    },
    {
      id: 'q20',
      examTag: 'Concept Type 1G • Coded Syllogism',
      level: 'level3_hard',
      question: {
        en: 'Directions: `A $ B` = All A are B; `A # B` = No A is B; `A @ B` = Some A are B; `A % B` = Some A are not B.\n\nStatement:\n`M $ N ; N # R ; R @ T`\n\nConclusions:\n1. `M $ R`\n2. `M # R`\n3. `N % T`\n4. `T % N`',
        hi: 'निर्देश: `A $ B` = सभी A, B हैं; `A # B` = कोई A, B नहीं है; `A @ B` = कुछ A, B हैं; `A % B` = कुछ A, B नहीं हैं।\n\nकथन:\n`M $ N ; N # R ; R @ T`\n\nनिष्कर्ष:\n1. `M $ R`\n2. `M # R`\n3. `N % T`\n4. `T % N`',
      },
      options: {
        en: ['Only 2 follows', 'Only 2 and 3 follow', 'Only 2 and 4 follow', 'Only 1 and 4 follow'],
        hi: ['केवल 2 अनुसरण करता है', 'केवल 2 और 3 अनुसरण करते हैं', 'केवल 2 और 4 अनुसरण करते हैं', 'केवल 1 और 4 अनुसरण करते हैं'],
      },
      correctIndex: 2,
      solution: {
        pyqType: { en: 'Type 1G • Coded Syllogism', hi: 'टाइप 1G • कूटबद्ध न्याय निगमन' },
        methods: [
          {
            id: 'basic',
            label: { en: 'Method 1: Decode + Venn', hi: 'विधि 1: डिकोड + वेन आरेख' },
            steps: {
              en: 'Decode: `All M are N`; `No N is R`; `Some R are T`.\n• `M ⊂ N` & `N ∩ R = ∅` → `No M is R` (`M # R`, `2` ✓).\n• `T ∩ R` overlap cannot enter `N` → `Some T are not N` (`T % N`, `4` ✓). Meanwhile, `N` and `R` are disjoint and `T` overlaps `R`, so `T` could enclose `N` completely, making `Some N are not T` (`3`) uncertain → **✗**.',
              hi: 'डिकोड: `सभी M, N हैं`; `कोई N, R नहीं`; `कुछ R, T हैं`।\n• `M ⊂ N` व `R` अलग → `M # R` (`2` ✓)।\n• `T ∩ R` वाला भाग `N` में नहीं जा सकता → `T % N` (`4` ✓), जबकि `T` पूरे `N` को घेर सकता है अतः `N % T` (`3`) अनिश्चित है → **✗**।',
            },
          },
          {
            id: 'smart',
            label: { en: 'Method 2: Direct Symbol 100–50', hi: 'विधि 2: सीधे प्रतीक पर 100–50' },
            steps: {
              en: 'Tag values directly: `M(100) $ N(50) [+] ; N(100) # R(100) [−] ; R(50) @ T(50) [+]`.\n• `1`: `M $ R` (`+` from `+` & `−`) → **✗**.\n• `2`: `M(100) # R(100)` (`−`, common `N=100 ✓`) → ==✓ Follows==.\n• `3`: `N(50) % T(100)` (`−`, common `R=100 ✓`, `N=100, T=50`) → `T` needs `100`, only has `50` → **✗**!\n• `4`: `T(50) % N(100)` → `50≤50, 100≤100` → ==✓ Follows==!',
              hi: 'सीधे मान लिखें: `M(100) $ N(50) [+] ; N(100) # R(100) [−] ; R(50) @ T(50) [+]`।\n• `1`: (`+` व `−` से `+`) **✗**।\n• `2`: `M(100) # R(100)` (`N=100✓`) → ==✓ सत्य==।\n• `3`: `N(50) % T(100)` में `T=50→100` → **✗**!\n• `4`: `T(50) % N(100)` → `50≤50, 100≤100` → ==✓ सत्य==!',
            },
          },
        ],
      },
    },
  ],
  tables: [
    {
      id: 't1',
      title: {
        en: '100–50 Allocation & Polarity Combination Reference',
        hi: '100–50 मान व चिह्न संयोजन मास्टर तालिका',
      },
      headers: {
        en: ['Statement Form', 'Polarity', 'Subject', 'Object', 'Keyword Equivalents'],
        hi: ['कथन रूप', 'चिह्न', 'Subject (कर्ता)', 'Object (कर्म)', 'समानार्थी कीवर्ड्स'],
      },
      rows: [
        [
          { en: 'All A are B', hi: 'सभी A, B हैं' },
          { en: '+', hi: '+' },
          { en: '100', hi: '100' },
          { en: '50', hi: '50' },
          { en: '`Each`, `Every`, `100%`, `Any` (+)', hi: '`Each`, `Every`, `100%`, `Any` (+)' },
        ],
        [
          { en: 'No A is B', hi: 'कोई भी A, B नहीं है' },
          { en: '−', hi: '−' },
          { en: '100', hi: '100' },
          { en: '100', hi: '100' },
          { en: '`0%`, `None`, `Never` (universal)', hi: '`0%`, `None`, `कोई नहीं`' },
        ],
        [
          { en: 'Some A are B', hi: 'कुछ A, B हैं' },
          { en: '+', hi: '+' },
          { en: '50', hi: '50' },
          { en: '50', hi: '50' },
          { en: '`At least`, `At most`, `Most of`, `Many`, `More`, `70%`, `A few`, `Generally`, `Almost`', hi: '`At least`, `At most`, `Most of`, `Many`, `More`, `70%`, `A few`, `Generally`, `Almost`' },
        ],
        [
          { en: 'Some A are not B', hi: 'कुछ A, B नहीं हैं' },
          { en: '−', hi: '−' },
          { en: '50', hi: '50' },
          { en: '100', hi: '100' },
          { en: '`All A can never be B`', hi: '`All A can never be B`' },
        ],
        [
          { en: 'Only A is B', hi: 'केवल A, B है' },
          { en: '+', hi: '+' },
          { en: 'B = 100', hi: 'B = 100' },
          { en: 'A = 50', hi: 'A = 50' },
          { en: 'Converts to `All B are A` (swap!)', hi: '`All B are A` में बदलें (क्रम पलटें!)' },
        ],
        [
          { en: 'Only a few A are B', hi: 'केवल कुछ ही A, B हैं' },
          { en: '+ and −', hi: '+ व −' },
          { en: 'A = 50', hi: 'A = 50' },
          { en: 'B = 50 / 100', hi: 'B = 50 / 100' },
          { en: 'Both `Some A are B` + `Some A are not B`', hi: '`Some A are B` + `Some A are not B` दोनों' },
        ],
      ],
    },
    {
      id: 't2',
      title: {
        en: 'Either–Or Complementary Pairs & Swap Rules',
        hi: 'Either–Or पूरक जोड़े व क्रम बदलने के नियम',
      },
      headers: {
        en: ['Pair Type', 'Valid Either–Or?', 'Swap (A..B & B..A)?', 'Exam Note'],
        hi: ['जोड़े का प्रकार', 'वैध Either–Or?', 'क्रम बदलना वैध?', 'एग्ज़ाम नोट'],
      },
      rows: [
        [
          { en: '`Some A are B` + `No A is B`', hi: '`Some A are B` + `No A is B`' },
          { en: 'YES ✓', hi: 'हाँ ✓' },
          { en: 'YES ✓', hi: 'हाँ ✓' },
          { en: 'Symmetric (`50,50` & `100,100`)', hi: 'सममित मान (`50,50` व `100,100`)' },
        ],
        [
          { en: '`All A are B` + `Some A are not B`', hi: '`All A are B` + `Some A are not B`' },
          { en: 'YES ✓', hi: 'हाँ ✓' },
          { en: 'NO ✗', hi: 'नहीं ✗' },
          { en: 'Swapped form becomes Neither/None!', hi: 'पलटने पर न तो I न ही II!' },
        ],
        [
          { en: '`Some A are B` + `Some A are not B`', hi: '`Some A are B` + `Some A are not B`' },
          { en: 'YES ✓', hi: 'हाँ ✓' },
          { en: 'NO ✗', hi: 'नहीं ✗' },
          { en: 'Valid in same term order', hi: 'समान क्रम में मान्य' },
        ],
        [
          { en: '`All A are B` + `No A is B`', hi: '`All A are B` + `No A is B`' },
          { en: 'NEVER ✗', hi: 'कभी नहीं ✗' },
          { en: 'NO ✗', hi: 'नहीं ✗' },
          { en: 'Both can be false at once → None follows', hi: 'दोनों एक साथ गलत संभव → कोई नहीं' },
        ],
      ],
    },
    {
      id: 't3',
      title: {
        en: 'Complete 4-Result Possibility Matrix (for Subject A → Object B)',
        hi: 'पूर्ण 4-परिणाम संभावना मैट्रिक्स (A → B दिशा में)',
      },
      headers: {
        en: ['100% Definite Result', 'All A are B?', 'Some A are B?', 'No A is B?', 'Some A are not B?'],
        hi: ['100% निश्चित परिणाम', 'All A are B?', 'Some A are B?', 'No A is B?', 'Some A are not B?'],
      },
      rows: [
        [
          { en: 'Some A are B', hi: 'Some A are B' },
          { en: '✓ True', hi: '✓ सत्य' },
          { en: '✗ False (True)', hi: '✗ असत्य (निश्चित)' },
          { en: '✗ False (Contradiction)', hi: '✗ असत्य (विरोध)' },
          { en: '✓ True', hi: '✓ सत्य' },
        ],
        [
          { en: 'All A are B', hi: 'All A are B' },
          { en: '✗ False (True)', hi: '✗ असत्य (निश्चित)' },
          { en: '✗ False (True)', hi: '✗ असत्य (निश्चित)' },
          { en: '✗ False (Contradiction)', hi: '✗ असत्य (विरोध)' },
          { en: '✗ False (Contradiction)', hi: '✗ असत्य (विरोध)' },
        ],
        [
          { en: 'Some A are not B', hi: 'Some A are not B' },
          { en: '✗ False (Contradiction)', hi: '✗ असत्य (विरोध)' },
          { en: '✓ True', hi: '✓ सत्य' },
          { en: '✓ True', hi: '✓ सत्य' },
          { en: '✗ False (True)', hi: '✗ असत्य (निश्चित)' },
        ],
        [
          { en: 'No A is B', hi: 'No A is B' },
          { en: '✗ False (Contradiction)', hi: '✗ असत्य (विरोध)' },
          { en: '✗ False (Contradiction)', hi: '✗ असत्य (विरोध)' },
          { en: '✗ False (True)', hi: '✗ असत्य (निश्चित)' },
          { en: '✗ False (True)', hi: '✗ असत्य (निश्चित)' },
        ],
        [
          { en: 'No Relation', hi: 'No Relation' },
          { en: '✓ True', hi: '✓ सत्य' },
          { en: '✓ True', hi: '✓ सत्य' },
          { en: '✓ True', hi: '✓ सत्य' },
          { en: '✓ True', hi: '✓ सत्य' },
        ],
      ],
    },
  ],
  flashcards: [
    {
      front: {
        en: 'What are the 100–50 values & polarities of All, No, Some, Some not?',
        hi: 'All, No, Some, Some not के 100–50 मान व चिह्न क्या हैं?',
      },
      back: {
        en: '`All = (100, 50) [+]` | `No = (100, 100) [−]` | `Some = (50, 50) [+]` | `Some not = (50, 100) [−]`.',
        hi: '`सभी = (100, 50) [+]` | `कोई नहीं = (100, 100) [−]` | `कुछ = (50, 50) [+]` | `कुछ नहीं = (50, 100) [−]`।',
      },
    },
    {
      front: {
        en: 'When do two statements give "No Relation"?',
        hi: 'दो कथनों के बीच "No Relation" कब बनता है?',
      },
      back: {
        en: 'Whenever **(1)** both statements are Negative `(−) + (−)`, OR **(2)** the common middle term is `50` in BOTH statements (`50–50`).',
        hi: 'जब **(1)** दोनों कथन Negative `(−) + (−)` हों, या **(2)** उभयनिष्ठ पद दोनों कथनों में `50` (`50–50`) हो।',
      },
    },
    {
      front: {
        en: 'In Either–Or, which pair allows Subject–Object swap and which pair NEVER forms Either–Or?',
        hi: 'Either–Or में किस जोड़े में क्रम बदल सकते हैं और कौन-सा जोड़ा कभी Either–Or नहीं बनाता?',
      },
      back: {
        en: '`Some + No` allows swap (`✓`); `All + Some not` does NOT allow swap (`✗`); `All + No` **NEVER** forms Either–Or (`None follows`).',
        hi: '`Some + No` में क्रम बदलना वैध (`✓`); `All + Some not` में अवैध (`✗`); `All + No` **कभी भी** Either–Or नहीं बनाता।',
      },
    },
    {
      front: {
        en: 'How do you convert "Only A is B", "Only a few A are B", and "All A can never be B"?',
        hi: '"Only A is B", "Only a few A are B" और "All A can never be B" को कैसे बदलते हैं?',
      },
      back: {
        en: '`Only A is B` → `All B(100) are A(50)` | `Only a few A are B` → `Some A are B` + `Some A are not B` | `All A can never be B` → `Some A are not B` (definite `−`).',
        hi: '`Only A is B` → `All B(100) are A(50)` | `Only a few` → `Some` + `Some not` | `All A can never be B` → `Some A are not B` (निश्चित `−`)।',
      },
    },
    {
      front: {
        en: 'What is the Probability/Possibility status when two terms have "No Relation" vs "Some A are B"?',
        hi: '"No Relation" और "Some A are B" होने पर कौन-सी संभावनाएँ सत्य होती हैं?',
      },
      back: {
        en: 'In `No Relation`, **ALL 4** possibilities (`All`, `Some`, `No`, `Some not`) are **True ✓**. From `Some A are B`, ONLY `All A are B` and `Some A are not B` are possible (**True ✓**).',
        hi: '`No Relation` में **सभी 4** संभावनाएँ **सत्य ✓** होती हैं। `Some A are B` होने पर केवल `All` और `Some not` की संभावना **सत्य ✓** होती है।',
      },
    },
    {
      front: {
        en: 'What is the difference between "% → Some" and "Some → %"?',
        hi: '"% → Some" और "Some → %" में क्या अंतर है?',
      },
      back: {
        en: '`60% / 70%` in a statement converts validly to `Some` (`✓`), whereas `Some` in a statement does NOT guarantee `60%` (`✗`, only a Possibility).',
        hi: 'कथन के `60% / 70%` से निश्चित `Some` निकलता है (`✓`), पर `Some` से निश्चित `60%` नहीं निकलता (`✗`, केवल संभावना)।',
      },
    },
  ],
};
