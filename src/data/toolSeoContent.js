// Topical static content for tool pages (SEO Batch 4).
// One shared source: the static generator (scripts/generate-seo-pages.mjs)
// renders this into prerendered HTML + FAQPage schema, and
// ToolSeoSection.jsx renders the same text on screen, so visible FAQ
// always matches schema exactly. Railway and SSC content stay separate:
// SSC tool entries never mention RRB and vice versa.
// mode: 'full' = heading+intro+steps+table+FAQ (page had generic boilerplate)
//       'append' = steps+FAQ only (page already has topical static content)

const T = (heading, intro, steps, table, faqs, mode = 'full') => ({ heading, intro, steps, table, faqs, mode });

export const TOOL_SEO_CONTENT = {
  tools: {
    en: T(
      'Free Exam Tools — Which Tool Should You Use?',
      'RailwayPrep tools are grouped board-wise so marking rules never mix: Railway (RRB) checkers use +1 / -1/3, SSC checkers use their own exam marking, and other-board checkers (UP Police, CTET, Banking, UPSC, state exams) sit in their own group. Answer-key checkers need your official response sheet; calculators and skill tools work without login.',
      [
        'Pick your board first — Railway, SSC, or Other Exams — then open the checker for your exact exam.',
        'For an answer-key checker, keep your official response sheet ready (Digialm URL/HTML for RRB, saved SSC response-sheet HTML for SSC).',
        'For calculators and typing/skill practice, just open the tool and start — no login is required.',
        'Compare your score only with the cutoff basis of your own exam, zone/state and category; cutoffs shown are estimates, never official.',
      ],
      [['Tool group', 'What it does', 'Login needed?'], [
        ['RRB answer-key checkers', 'Digialm URL/HTML score, shift rank, 21-zone cutoff estimate', 'No'],
        ['SSC answer-key checkers', 'Response-sheet score, state/category rank, cutoff estimate', 'No'],
        ['Other-board checkers', 'UP Police, CTET, Banking, UPSC and state exam score checkers', 'No'],
        ['Calculators & skill tools', 'Raw score, normalisation estimate, salary, typing, CBAT practice', 'No'],
      ]],
      [
        ['Are RailwayPrep tools free?', 'Yes. The answer-key checkers, calculators and skill-practice tools on this page are free and work without login.'],
        ['Why are Railway and SSC tools kept separate?', 'Because their marking schemes and cutoff rules are different. RRB CBTs use +1 / -1/3, while SSC exams use their own marking (for example SSC GD +2 / -0.25). Keeping boards separate prevents wrong score and cutoff comparisons.'],
        ['Is the cutoff shown by a checker official?', 'No. Every cutoff figure is a clearly labelled estimate based on students who have checked here. The official cutoff is published only by the conducting board with the result.'],
      ],
    ),
  },
  'tools/rrb-score-calculator': {
    en: T(
      'How the RRB Raw Score Calculator Works',
      'This calculator gives your net raw CBT score under the Railway marking rule: +1 mark for every correct answer and -1/3 (about -0.333) for every wrong answer. Unattempted questions carry no penalty. It works for RRB ALP, NTPC, Technician and Group D papers.',
      [
        'Choose your exam preset so the total questions match your paper (for example ALP CBT-1 has 75 questions, NTPC CBT-1 has 100).',
        'Enter how many questions you attempted and how many were correct.',
        'Read your raw score, accuracy and percentage instantly.',
        'Compare the raw score with your zone and category cutoff estimate — the final merit uses normalised marks, not raw marks.',
      ],
      [['Example', 'Correct', 'Wrong', 'Raw score'], [
        ['NTPC CBT-1 attempt', '70', '20', '70 - 20/3 = 63.33'],
        ['ALP CBT-1 attempt', '52', '18', '52 - 18/3 = 46.00'],
        ['Group D attempt', '65', '25', '65 - 25/3 = 56.67'],
      ]],
      [
        ['What is the negative marking in RRB CBT exams?', 'One-third of a mark (about -0.333) is deducted for every wrong answer, while a correct answer gives +1. Unattempted questions are not penalised.'],
        ['Is raw score the same as normalised score?', 'No. Raw score is your marks before shift normalisation. In multi-shift exams RRB normalises scores across shifts, so your final merit score can be higher or lower than the raw score.'],
        ['How many questions should I attempt in RRB CBT?', 'Attempt questions you are reasonably sure about. With -1/3 negative marking, three wrong guesses cancel one correct answer, so blind guessing usually reduces the score.'],
      ],
    ),
  },
  'tools/rrb-normalization-calculator': {
    en: T(
      'RRB Normalisation — What This Calculator Estimates',
      'When an RRB exam runs in multiple shifts, scores are normalised so that a tougher shift does not punish its candidates. RRB uses a shift mean and top-0.1% benchmark method. This tool gives an estimate of your normalised score from your raw score and shift difficulty, and lets you compare expected cutoffs across all 21 RRB zones. The official normalised score can only be calculated by RRB across all candidates.',
      [
        'Enter your raw score from the answer-key checker or score calculator.',
        'Select how tough your shift felt compared with other shifts.',
        'See the estimated normalised score — treat it as an estimate, not the official figure.',
        'Compare it with the expected cutoff range of your RRB zone and category before deciding your chances.',
      ],
      [['Shift difficulty', 'Typical effect on normalised score'], [
        ['Tough shift', 'Score usually increases after normalisation'],
        ['Moderate shift', 'Small change either way'],
        ['Easy shift', 'Score can decrease after normalisation'],
      ]],
      [
        ['How does RRB normalisation work?', 'RRB adjusts scores using each shift\u2019s mean and the average of the top 0.1% of candidates in that shift, so candidates in a tougher shift are not disadvantaged against an easier shift.'],
        ['Is the normalised score shown here official?', 'No. It is a clearly labelled estimate. The exact normalised score is calculated by RRB across all candidates and published with the result or scorecard.'],
        ['Does normalisation change my rank within my own shift?', 'No. Your order within your own shift stays the same; normalisation only adjusts scores when shifts are combined for the overall merit list.'],
      ],
    ),
  },
  'tools/alp-cbat-psycho-test': {
    en: T(
      'RRB ALP CBAT — The 5 Psychometric Batteries',
      'The ALP Computer Based Aptitude Test (CBAT) is Stage 3 of the Assistant Loco Pilot selection. It has five test batteries — Memory, Following Directions, Depth Perception (Bricks), Concentration and Similarity — run with RDSO-style timing. Each battery needs a minimum T-score of 42 to qualify, and CBAT marks carry weight in the final merit along with CBT-2 Part A.',
      [
        'Practise one battery at a time first to learn its instruction screen and timing.',
        'Then attempt full sets under the same time pressure as the real test.',
        'Watch your T-score per battery — every battery must cross the qualifying level, not just the total.',
        'Repeat the weakest battery daily; CBAT is speed-plus-accuracy, so regular short practice works better than one long session.',
      ],
      [['Battery', 'What it checks'], [
        ['Memory', 'Recall of figures/objects shown briefly'],
        ['Following Directions', 'Applying changing instructions correctly and fast'],
        ['Depth Perception (Bricks)', 'Judging counts in 3D brick structures'],
        ['Concentration', 'Sustained attention on similar symbols'],
        ['Similarity', 'Spotting identical figures among near-identical options'],
      ]],
      [
        ['What is the minimum T-score in ALP CBAT?', 'A candidate must score a T-score of at least 42 in each of the five batteries to qualify. Failing even one battery means not qualifying, whatever the total.'],
        ['Is CBAT qualifying only or does it affect merit?', 'Both. You must qualify every battery, and CBAT performance also carries weight in the final merit together with CBT-2 Part A marks, as per the CEN notification.'],
        ['Is there an answer key for CBAT?', 'No. CBAT has no answer key or response sheet; only marks/T-scores are shown on the scorecard.'],
      ],
    ),
  },
  'tools/rrb-medical-eye-test-simulator': {
    en: T(
      'RRB Medical Eye Standards — A1, A2, B1, B2, C1',
      'Railway posts carry medical categories based mainly on distant vision and colour vision. A1 (for example Assistant Loco Pilot) needs 6/6 vision in both eyes without glasses; A2 and A3 allow slightly lower acuity; B and C categories permit glasses within limits. This simulator gives a rough home check with Ishihara colour plates and a Landolt-C acuity chart — it is not a medical certificate.',
      [
        'Sit at a comfortable distance in good light and keep screen brightness normal.',
        'Read the Ishihara plates and note any number you cannot see — that can indicate colour-vision deficiency.',
        'Use the Landolt-C chart to estimate distant vision in each eye separately.',
        'Match your result with the medical category of your target post, and confirm at a proper eye check-up before applying.',
      ],
      [['Medical category', 'Typical posts', 'Vision idea'], [
        ['A1', 'Assistant Loco Pilot', '6/6 both eyes, no glasses, colour vision essential'],
        ['A2 / A3', 'Goods Train Manager, Trains Clerk', 'High acuity without glasses'],
        ['B1 / B2', 'Technician, JE and similar', 'Glasses permitted within power limits'],
        ['C1 / C2', 'Clerical and office posts', 'Lower acuity requirement, glasses allowed'],
      ]],
      [
        ['Can I apply for ALP if I wear glasses?', 'ALP needs A1 medical standard — 6/6 distant vision in both eyes without glasses — so candidates who need glasses for 6/6 do not meet A1. Always confirm the exact standard in the CEN notification.'],
        ['Does this simulator replace the railway medical examination?', 'No. It is only a rough self-check at home. The official medical examination by railway doctors is final.'],
        ['Is colour blindness checked in RRB medical?', 'Yes, colour vision is tested for safety-category posts. The Ishihara plates here only give an indication; the official test decides.'],
      ],
    ),
  },
  'tools/rrb-document-verification-checker': {
    en: T(
      'RRB Document Verification — OBC-NCL and EWS Crucial Dates',
      'Most DV rejections happen over category certificates: OBC-NCL and EWS certificates must be in the Central Government format and issued within the financial-year window (crucial date) named in the CEN notification. This checker helps you validate your certificate date and keep the full DV document list ready for ALP, NTPC and Group D.',
      [
        'Select your exam and category, then enter your certificate issue date.',
        'Check whether it falls inside the crucial-date window for your CEN.',
        'Keep the Central Government annexure format ready — state-format certificates are a common rejection reason.',
        'Carry originals plus photocopies of every document in the checklist, including photo ID and application printout.',
      ],
      [['Document', 'Common mistake to avoid'], [
        ['OBC-NCL certificate', 'State format or issued outside the crucial-date window'],
        ['EWS certificate', 'Wrong financial year or missing income details'],
        ['Education certificates', 'Name/date-of-birth mismatch with application'],
        ['Photo ID', 'Expired or different name spelling'],
      ]],
      [
        ['What is the crucial date for OBC-NCL/EWS certificates?', 'It is the cut-off date given in the CEN notification; your certificate must be issued within the specified financial-year window ending on that date. The exact window differs by notification, so check your CEN.'],
        ['Is a state-format OBC certificate accepted in RRB DV?', 'No. RRB asks for the Central Government format (Annexure) certificate. A state-list-only or state-format certificate can lead to rejection or UR treatment.'],
        ['What happens if a document is missing at DV?', 'The board may give a short time to produce it or may cancel candidature, depending on the notice. Keeping every original ready before the DV date is the safe approach.'],
      ],
    ),
  },
  'tools/ai-photo-doubt-solver': {
    en: T(
      'AI Photo Doubt Solver — How It Helps in CBT Preparation',
      'Upload or snap a photo of a Maths, Science or Reasoning question and get a bilingual (Hindi + English) step-by-step solution with a quick CBT shortcut. It is meant for clearing a stuck question during practice — the method matters more than the final answer, so read the steps and then solve a similar PYQ yourself.',
      [
        'Take a clear, straight photo of one question with all options visible.',
        'Upload it and wait for the step-by-step solution in Hindi and English.',
        'Note the shortcut trick, then practise 2-3 similar previous-year questions from the PYQ Explorer.',
        'If the photo is blurry or cropped, retake it — unreadable text gives unreliable solutions.',
      ],
      [['Good photo', 'Why it matters'], [
        ['One question per photo', 'Avoids mixing options of two questions'],
        ['All four options visible', 'Solution can eliminate wrong options correctly'],
        ['Straight, well-lit image', 'Numbers and symbols are read correctly'],
      ]],
      [
        ['Which subjects does the photo doubt solver cover?', 'Railway CBT subjects — Mathematics, General Science and Reasoning — with bilingual step-by-step solutions.'],
        ['Is the AI solution always correct?', 'No tool is perfect. Cross-check important answers with the official answer key or NCERT concept, especially for numerical questions.'],
        ['Do I need to log in to use it?', 'No login is required to try the tool.'],
      ],
    ),
  },
};

// SSC skill tools — SSC content only, no Railway references.
Object.assign(TOOL_SEO_CONTENT, {
  'tools/ssc-chsl-typing-test': {
    en: T(
      'SSC CHSL Tier-II Typing & Skill Test — Speed Rules',
      'In SSC CHSL Tier-II, the typing/skill test is qualifying in nature. LDC/JSA candidates type for 10 minutes at 35 words per minute in English or 30 wpm in Hindi (Mangal font). Data Entry Operator (DEO) candidates need a data-entry speed of 8,000 key depressions per hour, and DEO Grade A needs 15,000 key depressions per hour, tested over 15 minutes. This free tool measures your speed and error percentage in the same presets.',
      [
        'Choose your preset first: LDC/JSA English 35 wpm, LDC/JSA Hindi 30 wpm, or DEO 8,000 / 15,000 key depressions per hour.',
        'Type the passage for the full preset time without stopping to correct every mistake.',
        'Check your net speed and error percentage at the end.',
        'Repeat daily and track errors — in the real test, accuracy matters as much as raw speed.',
      ],
      [['Post', 'Speed required', 'Duration'], [
        ['LDC / JSA (English)', '35 words per minute', '10 minutes'],
        ['LDC / JSA (Hindi, Mangal)', '30 words per minute', '10 minutes'],
        ['DEO', '8,000 key depressions per hour', '15 minutes'],
        ['DEO Grade A', '15,000 key depressions per hour', '15 minutes'],
      ]],
      [
        ['Is the SSC CHSL typing test qualifying or merit-based?', 'It is qualifying in nature. Final merit is decided by Tier-II marks; you must still clear the typing/skill speed for the post you opted for.'],
        ['What typing speed is needed for SSC CHSL LDC/JSA?', '35 words per minute in English or 30 words per minute in Hindi (Mangal font), tested over 10 minutes.'],
        ['What is the DEO skill speed in SSC CHSL?', '8,000 key depressions per hour for DEO and 15,000 key depressions per hour for DEO Grade A, tested over 15 minutes.'],
      ],
    ),
    hi: T(
      'SSC CHSL Tier-II टाइपिंग व स्किल टेस्ट — गति नियम',
      'SSC CHSL Tier-II में टाइपिंग/स्किल टेस्ट अर्हक (qualifying) प्रकृति का होता है। LDC/JSA अभ्यर्थियों को 10 मिनट में अंग्रेजी 35 शब्द प्रति मिनट या हिंदी (Mangal फ़ॉन्ट) 30 शब्द प्रति मिनट टाइप करना होता है। Data Entry Operator (DEO) के लिए 8,000 और DEO Grade A के लिए 15,000 की-डिप्रेशन प्रति घंटा की गति चाहिए, जो 15 मिनट में जाँची जाती है। यह मुफ़्त टूल उन्हीं preset में आपकी गति और त्रुटि प्रतिशत मापता है।',
      [
        'पहले अपना preset चुनें: LDC/JSA English 35 wpm, LDC/JSA Hindi 30 wpm, या DEO 8,000 / 15,000 की-डिप्रेशन प्रति घंटा।',
        'पूरे preset समय तक बिना रुके passage टाइप करें, हर गलती सुधारने में समय न लगाएँ।',
        'अंत में अपनी नेट गति और त्रुटि प्रतिशत देखें।',
        'रोज़ अभ्यास करें — असली परीक्षा में गति के साथ सटीकता भी उतनी ही ज़रूरी है।',
      ],
      [['पद', 'आवश्यक गति', 'समय'], [
        ['LDC / JSA (English)', '35 शब्द प्रति मिनट', '10 मिनट'],
        ['LDC / JSA (Hindi, Mangal)', '30 शब्द प्रति मिनट', '10 मिनट'],
        ['DEO', '8,000 की-डिप्रेशन प्रति घंटा', '15 मिनट'],
        ['DEO Grade A', '15,000 की-डिप्रेशन प्रति घंटा', '15 मिनट'],
      ]],
      [
        ['SSC CHSL टाइपिंग टेस्ट अर्हक है या मेरिट आधारित?', 'यह अर्हक प्रकृति का है। अंतिम मेरिट Tier-II अंकों से बनती है, लेकिन चुने गए पद की टाइपिंग/स्किल गति पास करना ज़रूरी है।'],
        ['SSC CHSL LDC/JSA के लिए कितनी टाइपिंग गति चाहिए?', 'अंग्रेजी 35 शब्द प्रति मिनट या हिंदी (Mangal फ़ॉन्ट) 30 शब्द प्रति मिनट, 10 मिनट के टेस्ट में।'],
        ['SSC CHSL में DEO स्किल गति कितनी है?', 'DEO के लिए 8,000 और DEO Grade A के लिए 15,000 की-डिप्रेशन प्रति घंटा, 15 मिनट के टेस्ट में।'],
      ],
    ),
  },
  'tools/ssc-cgl-dest-typing-test': {
    en: T(
      'SSC CGL Tier-II DEST — 2,000 Key Depressions in 15 Minutes',
      'The Data Entry Speed Test (DEST) in SSC CGL Tier-II is qualifying: about 2,000 key depressions in 15 minutes on a computer. Error percentage caps apply category-wise — 20% for UR, 25% for OBC/EWS and 30% for other categories. This free practice tool counts your key depressions and error percentage in the same format.',
      [
        'Start the 15-minute DEST preset and type the passage continuously.',
        'Do not waste time correcting — key depressions and errors are counted together.',
        'At the end, compare your error percentage with your category cap (UR 20%, OBC/EWS 25%, others 30%).',
        'Practise until you cross 2,000 key depressions comfortably inside the error cap.',
      ],
      [['Category', 'Maximum error percentage allowed'], [
        ['UR', '20%'],
        ['OBC / EWS', '25%'],
        ['Other categories', '30%'],
      ]],
      [
        ['Is DEST in SSC CGL qualifying or merit-based?', 'DEST is qualifying in nature. Tier-II merit comes from Paper-I marks; DEST must still be cleared within the error cap.'],
        ['How many key depressions are needed in SSC CGL DEST?', 'About 2,000 key depressions in 15 minutes.'],
        ['What error percentage is allowed in DEST?', 'Up to 20% for UR, 25% for OBC/EWS and 30% for other categories.'],
      ],
    ),
    hi: T(
      'SSC CGL Tier-II DEST — 15 मिनट में 2,000 की-डिप्रेशन',
      'SSC CGL Tier-II का Data Entry Speed Test (DEST) अर्हक होता है: कंप्यूटर पर 15 मिनट में लगभग 2,000 की-डिप्रेशन। त्रुटि प्रतिशत की सीमा श्रेणी अनुसार है — UR 20%, OBC/EWS 25% और अन्य श्रेणियों के लिए 30%। यह मुफ़्त अभ्यास टूल उसी प्रारूप में आपके की-डिप्रेशन और त्रुटि प्रतिशत गिनता है।',
      [
        '15 मिनट का DEST preset शुरू करें और passage लगातार टाइप करें।',
        'सुधारने में समय न लगाएँ — की-डिप्रेशन और त्रुटियाँ साथ गिनी जाती हैं।',
        'अंत में अपना त्रुटि प्रतिशत अपनी श्रेणी की सीमा से मिलाएँ (UR 20%, OBC/EWS 25%, अन्य 30%)।',
        'तब तक अभ्यास करें जब तक त्रुटि सीमा के अंदर 2,000 की-डिप्रेशन आराम से पूरे हों।',
      ],
      [['श्रेणी', 'अधिकतम अनुमत त्रुटि प्रतिशत'], [
        ['UR', '20%'],
        ['OBC / EWS', '25%'],
        ['अन्य श्रेणियाँ', '30%'],
      ]],
      [
        ['SSC CGL में DEST अर्हक है या मेरिट आधारित?', 'DEST अर्हक प्रकृति का है। Tier-II मेरिट Paper-I अंकों से बनती है; DEST त्रुटि सीमा के अंदर पास करना फिर भी ज़रूरी है।'],
        ['SSC CGL DEST में कितने की-डिप्रेशन चाहिए?', '15 मिनट में लगभग 2,000 की-डिप्रेशन।'],
        ['DEST में कितना त्रुटि प्रतिशत अनुमत है?', 'UR के लिए 20%, OBC/EWS के लिए 25% और अन्य श्रेणियों के लिए 30% तक।'],
      ],
    ),
  },
  'tools/ssc-stenographer-skill-test': {
    en: T(
      'SSC Stenographer Skill Test — Grade C 100 wpm, Grade D 80 wpm',
      'After the SSC Stenographer CBE, shortlisted candidates take a qualifying dictation skill test: 10 minutes of dictation at 100 words per minute for Grade C and 80 wpm for Grade D, in English or Hindi. Transcription time on computer is 40 minutes (English) / 55 minutes (Hindi) for Grade C and 50 / 65 minutes for Grade D. This tool practises dictation and transcription with the same presets and error percentage.',
      [
        'Choose your grade and language preset (Grade C 100 wpm or Grade D 80 wpm).',
        'Listen to the 10-minute dictation and take shorthand notes without pausing.',
        'Transcribe on the keyboard within the official time for your grade and language.',
        'Check error percentage and repeat with fresh passages — consistency beats one good attempt.',
      ],
      [['Grade', 'Dictation speed', 'Transcription time'], [
        ['Grade C (English)', '100 wpm, 10 minutes', '40 minutes'],
        ['Grade C (Hindi)', '100 wpm, 10 minutes', '55 minutes'],
        ['Grade D (English)', '80 wpm, 10 minutes', '50 minutes'],
        ['Grade D (Hindi)', '80 wpm, 10 minutes', '65 minutes'],
      ]],
      [
        ['What dictation speed is needed for SSC Stenographer Grade C and D?', '100 words per minute for Grade C and 80 words per minute for Grade D, dictated for 10 minutes.'],
        ['Is the stenographer skill test qualifying?', 'Yes, the dictation skill test is qualifying; final merit is based on the CBE score, grade-wise.'],
        ['How much transcription time is given?', 'Grade C: 40 minutes in English and 55 minutes in Hindi. Grade D: 50 minutes in English and 65 minutes in Hindi.'],
      ],
    ),
    hi: T(
      'SSC Stenographer स्किल टेस्ट — Grade C 100 wpm, Grade D 80 wpm',
      'SSC Stenographer CBE के बाद शॉर्टलिस्ट अभ्यर्थियों का अर्हक dictation skill test होता है: Grade C के लिए 100 शब्द प्रति मिनट और Grade D के लिए 80 शब्द प्रति मिनट की गति से 10 मिनट का dictation, अंग्रेजी या हिंदी में। कंप्यूटर पर transcription का समय Grade C के लिए 40 मिनट (English) / 55 मिनट (Hindi) और Grade D के लिए 50 / 65 मिनट है। यह टूल उन्हीं preset में dictation और transcription का अभ्यास कराता है।',
      [
        'अपना grade और भाषा preset चुनें (Grade C 100 wpm या Grade D 80 wpm)।',
        '10 मिनट का dictation सुनकर बिना रोके shorthand notes लें।',
        'अपने grade और भाषा के आधिकारिक समय में keyboard पर transcription करें।',
        'त्रुटि प्रतिशत देखें और नए passages से दोहराएँ — निरंतरता एक अच्छे प्रयास से बेहतर है।',
      ],
      [['Grade', 'Dictation गति', 'Transcription समय'], [
        ['Grade C (English)', '100 wpm, 10 मिनट', '40 मिनट'],
        ['Grade C (Hindi)', '100 wpm, 10 मिनट', '55 मिनट'],
        ['Grade D (English)', '80 wpm, 10 मिनट', '50 मिनट'],
        ['Grade D (Hindi)', '80 wpm, 10 मिनट', '65 मिनट'],
      ]],
      [
        ['SSC Stenographer Grade C और D के लिए कितनी dictation गति चाहिए?', 'Grade C के लिए 100 शब्द प्रति मिनट और Grade D के लिए 80 शब्द प्रति मिनट, 10 मिनट के dictation में।'],
        ['क्या stenographer skill test अर्हक होता है?', 'हाँ, dictation skill test अर्हक होता है; अंतिम मेरिट CBE स्कोर से grade-wise बनती है।'],
        ['Transcription के लिए कितना समय मिलता है?', 'Grade C: English 40 मिनट, Hindi 55 मिनट। Grade D: English 50 मिनट, Hindi 65 मिनट।'],
      ],
    ),
  },
  'tools/ssc-jht-descriptive-practice': {
    en: T(
      'SSC JHT Paper-II — Descriptive Translation & Essay Practice',
      'SSC Junior Hindi Translator Paper-II is a descriptive paper of 200 marks in 2 hours: translation from Hindi to English and English to Hindi, plus one essay each in Hindi and English. Merit combines 50% of Paper-I with 100% of Paper-II, so descriptive practice directly moves your rank. The 10 sets here are original RailwayPrep practice sets with model translations, key terms and essay outlines — not previous-year papers.',
      [
        'Pick a set and start the 120-minute timer to simulate Paper-II conditions.',
        'Attempt both translations first, then the two essays, keeping time for revision.',
        'Compare with the model translation and key-terms list; note repeated terminology mistakes.',
        'Score yourself with the rubric honestly before moving to the next set.',
      ],
      [['Paper-II part', 'What to practise'], [
        ['Hindi → English translation', 'Official/administrative terminology accuracy'],
        ['English → Hindi translation', 'Natural Hindi sentence flow, correct terms'],
        ['Hindi essay', 'Structure, examples, word limit discipline'],
        ['English essay', 'Structure, vocabulary, grammar accuracy'],
      ]],
      [
        ['What is the SSC JHT Paper-II pattern?', 'A descriptive paper of 200 marks in 2 hours with Hindi-to-English and English-to-Hindi translation plus one essay each in Hindi and English.'],
        ['How is SSC JHT merit calculated?', 'Merit combines 50% of Paper-I marks with 100% of Paper-II marks.'],
        ['Are these previous-year JHT papers?', 'No. These are 10 original RailwayPrep practice sets in the Paper-II pattern, with model translations and essay outlines.'],
      ],
    ),
    hi: T(
      'SSC JHT Paper-II — Descriptive अनुवाद व निबंध अभ्यास',
      'SSC Junior Hindi Translator Paper-II 200 अंकों का descriptive paper है, समय 2 घंटे: हिंदी से अंग्रेजी और अंग्रेजी से हिंदी अनुवाद, साथ में हिंदी और अंग्रेजी में एक-एक निबंध। मेरिट में Paper-I का 50% और Paper-II का 100% जुड़ता है, इसलिए descriptive अभ्यास सीधे rank सुधारता है। यहाँ के 10 sets मूल RailwayPrep अभ्यास sets हैं — model अनुवाद, key terms और निबंध outlines के साथ; ये पिछले वर्ष के papers नहीं हैं।',
      [
        'एक set चुनकर 120 मिनट का timer शुरू करें, Paper-II जैसी स्थिति बनाएँ।',
        'पहले दोनों अनुवाद करें, फिर दोनों निबंध, revision के लिए समय बचाएँ।',
        'Model अनुवाद और key-terms सूची से मिलाएँ; बार-बार की शब्दावली गलतियाँ नोट करें।',
        'अगले set से पहले rubric से ईमानदारी से खुद को अंक दें।',
      ],
      [['Paper-II भाग', 'किसका अभ्यास करें'], [
        ['Hindi → English अनुवाद', 'आधिकारिक/प्रशासनिक शब्दावली की सटीकता'],
        ['English → Hindi अनुवाद', 'स्वाभाविक हिंदी वाक्य प्रवाह, सही शब्द'],
        ['हिंदी निबंध', 'संरचना, उदाहरण, शब्द सीमा अनुशासन'],
        ['English निबंध', 'संरचना, शब्दावली, व्याकरण सटीकता'],
      ]],
      [
        ['SSC JHT Paper-II का pattern क्या है?', '200 अंकों का descriptive paper, 2 घंटे में: Hindi-to-English और English-to-Hindi अनुवाद तथा हिंदी और अंग्रेजी में एक-एक निबंध।'],
        ['SSC JHT मेरिट कैसे बनती है?', 'मेरिट में Paper-I अंकों का 50% और Paper-II अंकों का 100% जुड़ता है।'],
        ['क्या ये पिछले वर्ष के JHT papers हैं?', 'नहीं। ये Paper-II pattern पर बने 10 मूल RailwayPrep अभ्यास sets हैं, model अनुवाद और निबंध outlines के साथ।'],
      ],
    ),
  },
  'tools/ssc-dp-head-constable-skill-test': {
    en: T(
      'SSC Delhi Police Head Constable — Typing & Dictation Practice',
      'After the CBT, Delhi Police Head Constable (Ministerial) candidates face an English/Hindi typing test and AWO/TPO candidates face dictation-based skill checks. This free tool practises Ministerial typing and AWO/TPO dictation with timer, live WPM and accuracy. Passages here are original RailwayPrep practice passages, not official or previous-year passages.',
      [
        'Choose Ministerial typing (English or Hindi) or AWO/TPO dictation practice.',
        'Type or transcribe for the full preset time without stopping.',
        'Watch live WPM and accuracy; aim for steady speed with low errors.',
        'Repeat daily and compare accuracy trend, not just best speed.',
      ],
      [['Track', 'Practice here'], [
        ['Head Constable (Ministerial)', 'English/Hindi typing with timer and WPM'],
        ['Head Constable (AWO/TPO)', 'Dictation listening and transcription practice'],
      ]],
      [
        ['What skill tests follow the Delhi Police Head Constable CBT?', 'Ministerial candidates take a typing test and AWO/TPO candidates take dictation-based skill checks, as per the official notification.'],
        ['Are these official passages?', 'No. Passages here are original RailwayPrep practice passages, not official or previous-year passages.'],
        ['Do I need to log in for this practice?', 'No login is required.'],
      ],
    ),
    hi: T(
      'SSC Delhi Police Head Constable — टाइपिंग व Dictation अभ्यास',
      'CBT के बाद Delhi Police Head Constable (Ministerial) अभ्यर्थियों का English/Hindi typing test और AWO/TPO अभ्यर्थियों का dictation-आधारित skill check होता है। यह मुफ़्त टूल timer, live WPM और accuracy के साथ Ministerial typing और AWO/TPO dictation का अभ्यास कराता है। यहाँ के passages मूल RailwayPrep अभ्यास passages हैं, आधिकारिक या पिछले वर्ष के passages नहीं।',
      [
        'Ministerial typing (English या Hindi) या AWO/TPO dictation अभ्यास चुनें।',
        'पूरे preset समय तक बिना रुके टाइप या transcription करें।',
        'Live WPM और accuracy देखें; कम त्रुटियों के साथ स्थिर गति का लक्ष्य रखें।',
        'रोज़ अभ्यास करें और केवल सर्वश्रेष्ठ गति नहीं, accuracy का trend देखें।',
      ],
      [['Track', 'यहाँ अभ्यास'], [
        ['Head Constable (Ministerial)', 'Timer और WPM के साथ English/Hindi typing'],
        ['Head Constable (AWO/TPO)', 'Dictation सुनकर transcription अभ्यास'],
      ]],
      [
        ['Delhi Police Head Constable CBT के बाद कौन से skill test होते हैं?', 'Ministerial अभ्यर्थियों का typing test और AWO/TPO अभ्यर्थियों का dictation-आधारित skill check होता है, आधिकारिक notification के अनुसार।'],
        ['क्या ये आधिकारिक passages हैं?', 'नहीं। यहाँ के passages मूल RailwayPrep अभ्यास passages हैं, आधिकारिक या पिछले वर्ष के passages नहीं।'],
        ['क्या इस अभ्यास के लिए login चाहिए?', 'Login आवश्यक नहीं है।'],
      ],
    ),
  },
});

// Free railway tools already have topical detail sections; add steps + FAQ.
const appendEn = (heading, steps, faqs) => ({ en: T(heading, '', steps, null, faqs, 'append') });
Object.assign(TOOL_SEO_CONTENT, {
  'tools/free-railway-tools': appendEn('How to Use These Free Railway Tools', [
    'Start with the eligibility checker to confirm which posts you can apply for.',
    'Use the salary calculator to compare pay levels before choosing post preference.',
    'After a mock or answer key, check raw score and normalisation estimate with the marks calculator.',
    'Use the zone finder before applying — one CEN allows only one RRB zone per candidate.',
  ], [
    ['Are these railway tools really free?', 'Yes. Eligibility, salary, marks, zone finder and typing tools are free without login.'],
    ['Which tool should I use before applying?', 'The eligibility checker first, then the zone finder, because age, qualification, medical standard and zone choice decide your application.'],
    ['Do these tools replace the official CEN notification?', 'No. They are preparation aids. Eligibility, dates and rules in the official CEN notification are final.'],
  ]),
  'tools/railway-eligibility-checker': appendEn('How to Check Your Railway Eligibility', [
    'Enter your date of birth, category and qualification.',
    'Select the exam/post to see age window with OBC +3, SC/ST +5 relaxation applied.',
    'Check the medical standard of the post, especially A1/A2 vision for running staff.',
    'Confirm trade/ITI mapping for Technician and ALP posts before applying.',
  ], [
    ['What age relaxation do OBC and SC/ST candidates get in RRB exams?', 'Generally OBC candidates get 3 years and SC/ST candidates 5 years relaxation in the upper age limit, as per the CEN notification.'],
    ['Why does medical standard matter before applying?', 'Posts like ALP need A1 vision (6/6 without glasses). Applying without meeting the medical standard leads to rejection at the medical stage.'],
    ['Is ITI required for ALP and Technician posts?', 'ALP accepts ITI in specified trades or diploma/degree routes, and Technician posts map to specific ITI trades. Check the exact trade list in the CEN.'],
  ]),
  'tools/railway-salary-calculator': appendEn('How to Calculate Railway In-Hand Salary', [
    'Select the pay level of your target post (Level 1 to Level 6).',
    'Choose your posting city tier — X, Y or Z — for HRA calculation.',
    'Add running/kilometre allowance if the post is ALP or Train Manager.',
    'Read gross and estimated in-hand salary after NPS deduction.',
  ], [
    ['What is the basic pay of RRB Group D Level 1?', 'Level 1 basic pay is ₹18,000 under the 7th CPC, with DA, HRA and transport allowance added on top.'],
    ['Why is ALP salary higher than other Level 2 posts?', 'ALP is a running-staff post, so kilometre/running allowance is added over basic pay, DA and HRA.'],
    ['Is the in-hand salary shown exact?', 'No, it is an estimate. Actual salary depends on the current DA rate, posting city tier and deductions like NPS and income tax.'],
  ]),
  'tools/railway-marks-normalisation-calculator': appendEn('How to Use the Marks & Normalisation Calculator', [
    'Enter correct and wrong answer counts from your response sheet or mock.',
    'Read raw score with -1/3 negative marking applied.',
    'Select shift difficulty to see the normalisation estimate range.',
    'Compare with qualifying percentage first, then zone/category cutoff estimate.',
  ], [
    ['What is the raw score formula in RRB CBT?', 'Raw score = correct answers minus one-third of wrong answers. For example 70 correct and 20 wrong gives 63.33.'],
    ['What are minimum qualifying marks in RRB CBT?', 'Generally UR/EWS 40%, OBC/SC 30% and ST 25% of total marks, before zone and category merit cutoffs.'],
    ['Can normalisation reduce my score?', 'Yes. If your shift was easier than others, normalised score can be lower than raw score; in a tougher shift it usually increases.'],
  ]),
  'tools/rrb-zone-finder': appendEn('How to Choose Your RRB Zone', [
    'Compare all 21 RRB zones by competition tier and reference cutoff range.',
    'Check vacancies of your post in each zone from the CEN vacancy table.',
    'Prefer a zone where your expected score is safely above the reference range.',
    'Remember: in one CEN, a candidate can apply to only one RRB zone.',
  ], [
    ['Can I apply to two RRB zones in the same CEN?', 'No. In a single CEN recruitment, one candidate can apply to only one RRB zone. Multiple applications can lead to rejection.'],
    ['Which RRB zone has the lowest cutoff?', 'It changes every cycle with vacancies and applicants. Compare the reference ranges here, but treat them as estimates, not official cutoffs.'],
    ['Does zone choice affect posting location?', 'Yes, selection is zone-wise and posting is generally within that railway zone\u2019s divisions.'],
  ]),
  'tools/railway-typing-test': appendEn('How to Practise for the RRB NTPC Typing Test', [
    'Choose English (30 wpm) or Hindi (25 wpm) and the 10-minute preset.',
    'Type without backspace correction, like the real test screen.',
    'Check net speed after the 5% mistake allowance.',
    'Practise daily; accuracy above the mistake allowance matters more than raw speed.',
  ], [
    ['What typing speed is needed in RRB NTPC?', '30 words per minute in English or 25 words per minute in Hindi, over 10 minutes, for typist posts.'],
    ['How many mistakes are allowed in RRB typing test?', 'Up to 5% of total typed words are ignored; mistakes beyond that reduce net speed.'],
    ['Is the NTPC typing test qualifying?', 'Yes, the Typing Skill Test is qualifying in nature for the posts that require it.'],
  ]),
  // Topical static content already exists for these; add steps + FAQ only.
  'tools/rrb-formula-cheatsheets': appendEn('How to Revise With Formula Cheatsheets', [
    'Pick Physics, Chemistry or Maths and search the chapter you are revising.',
    'Copy the formula set with one click into your notes.',
    'Solve 10 PYQs of that chapter immediately after revising.',
    'Repeat weak chapters weekly instead of reading all sheets at once.',
  ], [
    ['Which subjects do the cheatsheets cover?', 'Physics, Chemistry and Maths formulas most repeated in Railway CBT papers, including trigonometry, mensuration, time and work, and profit and loss.'],
    ['Can I copy the formulas?', 'Yes, each formula set can be copied with one click for your own revision notes.'],
    ['Are formulas enough for RRB Science?', 'Formulas help, but NCERT Class 9-10 concepts decide most questions. Pair cheatsheets with chapter notes and PYQs.'],
  ]),
  'tools/rrb-eligibility-age-checker': appendEn('How to Verify Post Eligibility', [
    'Select your qualification — 10th, ITI trade, diploma, degree or 12th PCM.',
    'Check which ALP, Technician, NTPC and Group D posts accept it.',
    'Verify Part-B trade mapping for ALP/Technician technical posts.',
    'Match the medical vision standard of the post before applying.',
  ], [
    ['Can a diploma holder apply for ALP?', 'Yes, engineering diploma/degree holders are eligible for ALP as per CEN rules, apart from ITI trade routes.'],
    ['What qualification is needed for NTPC Graduate posts?', 'A bachelor\u2019s degree from a recognised university; some posts have specific subject requirements in the CEN.'],
    ['Why check medical standard with eligibility?', 'A candidate can be educationally eligible but fail the medical category, for example A1 vision for ALP. Checking early saves a wasted application.'],
  ]),
  'tools/rrb-photo-signature-resizer': appendEn('How to Resize Photo and Signature for RRB Forms', [
    'Upload your passport photo and choose the RRB photo preset (20-50 KB JPEG).',
    'Upload the signature scan and choose the signature preset (10-40 KB).',
    'Download the resized files and check dimensions before uploading to the form.',
    'Keep the same photo for admit card and DV to avoid mismatch issues.',
  ], [
    ['What photo size does RRB accept?', 'Typically a JPEG passport photo of 20-50 KB with the dimensions given in the CEN, on a light background.'],
    ['What signature size does RRB accept?', 'Typically 10-40 KB JPEG, signed in running hand with black ink on white paper. Capital-letter signatures are rejected.'],
    ['Is my photo uploaded to a server?', 'The resizer works in your browser, so resizing is offline-safe and your photo is not sent for processing.'],
  ]),
  'tools/rrb-age-salary-calculator': appendEn('How to Check Age Eligibility and Salary Together', [
    'Enter your date of birth and category to see age on the CEN cut-off date.',
    'Check relaxation applied — OBC +3, SC/ST +5, PwBD as per rules.',
    'Select pay level and city tier to estimate 7th CPC in-hand salary.',
    'For ALP, include running allowance in the estimate.',
  ], [
    ['On which date is RRB age calculated?', 'Age is calculated as on the cut-off date given in the CEN notification, commonly 1 January or 1 July of the recruitment year.'],
    ['What is Level 6 basic pay in Railways?', 'Level 6 basic pay is ₹35,400 under the 7th CPC, before DA, HRA and other allowances.'],
    ['Is the salary figure exact?', 'No, it is an estimate based on pay level, DA, HRA city tier and NPS deduction. Actual pay varies with posting and current DA.'],
  ]),
  'tools/railway-flashcards': appendEn('How to Memorise With Railway Flashcards', [
    'Flip through one deck — zones HQ, SI units, chemistry, vitamins or polity.',
    'Say the answer aloud before flipping the card.',
    'Mark cards you missed and repeat only those the next day.',
    'Finish with a Daily Quiz to test recall under time.',
  ], [
    ['What topics do the flashcards cover?', 'High-yield bilingual facts: railway zones and headquarters, SI units, alloys, vitamins and constitutional articles.'],
    ['Are flashcards enough for General Awareness?', 'They cover repeated facts, but current affairs and PYQ practice are also needed for GA marks.'],
    ['Are the flashcards bilingual?', 'Yes, cards are designed for Hindi and English revision.'],
  ]),
  'tools/rrb-cutoff-competition-archive': appendEn('How to Compare Zone Cutoffs', [
    'Select your exam — ALP, NTPC or Group D.',
    'Compare category-wise safe score benchmarks across RRB zones.',
    'Keep a margin above the benchmark; cutoffs move with vacancies and paper difficulty.',
    'Use your normalised estimate, not raw score, for comparison.',
  ], [
    ['Are these cutoffs official?', 'No. They are calibrated safe-score estimates. Official cutoffs are published by each RRB with the result.'],
    ['Why do cutoffs differ by zone?', 'Vacancies, applicant count and category mix differ by zone, so the last selected score differs.'],
    ['Should I compare raw or normalised score with cutoff?', 'Normalised score, because merit lists are prepared after shift normalisation.'],
  ]),
  'tools/syllabus-tracker': appendEn('How to Track Syllabus Progress', [
    'Select your exam to load subject sections with weightage.',
    'Tick chapters as you finish notes plus PYQ practice.',
    'Prioritise high-weightage chapters still unticked.',
    'Progress is saved in your browser, so use the same device/browser.',
  ], [
    ['Where is my tracker progress saved?', 'In your browser on this device. Clearing browser data or switching device will not carry it over.'],
    ['How should I use weightage percentages?', 'Give more revision cycles to high-weightage subjects, but do not skip low-weightage chapters completely — cutoffs are decided by a few marks.'],
    ['Which exams does the tracker cover?', 'Railway CBT exams with subject weightage for Maths, Reasoning, Science and General Awareness.'],
  ]),
  'tools/rrb-form-rejection-checker': appendEn('How to Pre-Check Your RRB Application', [
    'Answer the 8 checks honestly — photo, signature, documents and zone rule.',
    'Fix every flagged item before final submission.',
    'Re-check OBC-NCL/EWS certificate format and crucial date.',
    'Submit only after all checks pass; corrections after submission are limited.',
  ], [
    ['What are common RRB form rejection reasons?', 'Wrong photo/signature size or background, capital-letter signature, applying to more than one zone in a CEN, and invalid category certificate format or date.'],
    ['Can I correct my form after submission?', 'Only if RRB opens a modification window for that CEN, usually with a fee. Pre-checking avoids depending on it.'],
    ['Is one-zone rule strict?', 'Yes. In one CEN, applying to multiple RRB zones can lead to rejection of candidature.'],
  ]),
  'tools/rrb-admit-card-links': appendEn('How to Download City Slip and E-Call Letter', [
    'Open the official RRB website link for your CEN from this page.',
    'Log in with registration number and date of birth/password as asked.',
    'Download the city intimation slip first; the e-call letter with centre address comes about 4 days before your exam date.',
    'SC/ST candidates should also download the travel authority from the same login.',
  ], [
    ['Is the city intimation slip the admit card?', 'No. The city slip only tells exam city and date. The e-call letter is the admit card with exact centre address.'],
    ['When is the e-call letter released?', 'Generally about 4 days before your own exam date, phase-wise for multi-date exams.'],
    ['Where do I download it from?', 'Only from the official RRB website login. RailwayPrep links you there; we never ask for your password.'],
  ]),
  'tools/ncert-chapter-quiz': appendEn('How to Use the NCERT Chapter Quizzer', [
    'Pick a Class 9 or 10 science chapter you just revised.',
    'Attempt its Railway PYQs with bilingual solutions.',
    'Note chapters with low accuracy and re-read those NCERT notes.',
    'Repeat mixed chapters weekly to retain formulas and facts.',
  ], [
    ['How many chapters and questions are covered?', 'All 26 NCERT Class 9 and 10 Physics, Chemistry and Biology chapters, with 624+ verified Railway PYQs sorted chapter-wise.'],
    ['Are solutions bilingual?', 'Yes, questions and solutions support Hindi and English.'],
    ['Why NCERT for Railway Science?', 'Most RRB General Science questions are based on Class 9-10 NCERT concepts, so chapter-wise PYQs show exactly what repeats.'],
  ]),
  'tools/railway-pyq-weightage-repeated': appendEn('How to Read PYQ Weightage', [
    'Select your exam profile to see chapter-wise question counts and per-shift average.',
    'Compare recent trend columns to spot rising chapters.',
    'Practise the top repeated PYQs in the mini CBT.',
    'Allocate revision time by weightage, not by chapter size.',
  ], [
    ['How many questions is this weightage based on?', '21,483+ official Railway CBT questions across about 220 analysed shifts.'],
    ['What does questions-per-shift mean?', 'The average number of questions from that chapter in one shift paper — higher means more repeated.'],
    ['Should I skip low-weightage chapters?', 'No. Low weightage still means a few marks across shifts; revise them after high-weightage chapters.'],
  ]),
  'tools/rrb-exam-calendar': appendEn('How to Track RRB Exam Dates', [
    'Find your exam track — ALP, Technician, NTPC or Group D.',
    'Note notification/CEN, vacancies and selection stages.',
    'Treat tentative dates as planning guides until the official notice confirms them.',
    'Check the Latest Railway Updates page for verified date changes.',
  ], [
    ['Are calendar dates official?', 'Confirmed dates come from official notices; tentative schedules are labelled as such and can change. Always verify on the RRB website.'],
    ['Where can I see the latest verified updates?', 'On the Latest Railway Updates page, which lists official notices with source links.'],
    ['Does the calendar include SSC exams?', 'No, this calendar is for Railway Recruitment Board exams. SSC updates are in the separate SSC section.'],
  ]),
});

export function getToolSeoContent(routeKey = '') {
  const k = String(routeKey || '').toLowerCase();
  const entry = TOOL_SEO_CONTENT[k] || TOOL_SEO_CONTENT[k.replace(/^hi\//, '')];
  if (!entry) return null;
  if (k.startsWith('hi/')) return entry.hi || null;
  return entry.en || null;
}
