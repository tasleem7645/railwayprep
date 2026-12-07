/**
 * Curated & Verified 2026/27 Next-Exam Pattern Unseen Questions Bank
 * Feeds Gear-2 (Hybrid 60% PYQ + 40% New) & Gear-3 (Topper 100% Unseen Tough)
 * alongside community-verified `ai_predicted_questions` from Supabase.
 */

export const PREDICTED_QUESTIONS_BANK = [
  {
    id: 'pred_math_train_01',
    examTags: ['alp', 'ntpc', 'groupd', 'rpf', 'technician', 'all'],
    section: 'Mathematics',
    subject: 'Mathematics',
    topic: 'Time, Speed & Trains',
    difficulty: 'hard',
    question: {
      hi: 'एक ट्रेन 220 मीटर लंबे प्लेटफॉर्म को 20 सेकंड में और उसी दिशा में 18 km/h की चाल से साइकिल चला रहे व्यक्ति को 12 सेकंड में पार करती है। ट्रेन की लंबाई क्या है?',
      en: 'A train crosses a 220 m long platform in 20 seconds and overtakes a cyclist riding at 18 km/h in the same direction in 12 seconds. Find the length of the train.',
    },
    options: {
      hi: ['150 m', '180 m', '200 m', '240 m'],
      en: ['150 m', '180 m', '200 m', '240 m'],
    },
    correctIndex: 1,
    solution: {
      hi: '18 km/h = 5 m/s. माना ट्रेन की चाल V m/s और लंबाई L है। L + 220 = 20V और L = 12(V - 5)। हल करने पर 20V - 220 = 12V - 60 ⇒ 8V = 160 ⇒ V = 20 m/s, अतः L = 12 × 15 = 180 m।',
      en: '18 km/h = 5 m/s. Let train speed = V m/s and length = L. Then L + 220 = 20V and L = 12(V - 5). Solving: 20V - 220 = 12V - 60 => 8V = 160 => V = 20 m/s. So L = 12 × (20 - 5) = 180 m.',
    },
  },
  {
    id: 'pred_math_profit_02',
    examTags: ['alp', 'ntpc', 'groupd', 'rpf', 'all'],
    section: 'Mathematics',
    subject: 'Mathematics',
    topic: 'Profit, Loss & Discount',
    difficulty: 'hard',
    question: {
      hi: 'एक व्यापारी वस्तुओं का अंकित मूल्य क्रय मूल्य से 40% अधिक रखता है, 15% की छूट देता है, और 1 kg के बजाय 850 g बाट का उपयोग करता है। उसका कुल लाभ प्रतिशत कितना है?',
      en: 'A trader marks his goods 40% above cost price, gives a 15% discount, and uses an 850 g weight instead of 1 kg. What is his overall profit percentage?',
    },
    options: {
      hi: ['25%', '35%', '40%', '45%'],
      en: ['25%', '35%', '40%', '45%'],
    },
    correctIndex: 2,
    solution: {
      hi: 'मान लें 1000g का CP = ₹100 है। MP = ₹140, 15% छूट पर SP = 140 × 0.85 = ₹119। पर वह केवल 850g दे रहा है जिसका वास्तविक CP = ₹85 है। लाभ = (119 - 85)/85 × 100 = 34/85 × 100 = 40%।',
      en: 'Let CP of 1000g = ₹100. MP = ₹140; after 15% discount SP = 140 × 0.85 = ₹119. Since he weighs only 850g, effective CP = ₹85. Profit% = (119 - 85)/85 × 100 = 40%.',
    },
  },
  {
    id: 'pred_math_ci_03',
    examTags: ['ntpc', 'alp', 'je', 'all'],
    section: 'Mathematics',
    subject: 'Mathematics',
    topic: 'Compound & Simple Interest',
    difficulty: 'hard',
    question: {
      hi: 'यदि 12% वार्षिक ब्याज दर पर 1 वर्ष के लिए अर्धवार्षिक संयोजित चक्रवृद्धि ब्याज (CI) और साधारण ब्याज (SI) का अंतर ₹108 है, तो मूलधन ज्ञात करें।',
      en: 'If the difference between Compound Interest (compounded half-yearly) and Simple Interest on a sum for 1 year at 12% p.a. is ₹108, find the principal.',
    },
    options: {
      hi: ['₹25,000', '₹30,000', '₹36,000', '₹40,000'],
      en: ['₹25,000', '₹30,000', '₹36,000', '₹40,000'],
    },
    correctIndex: 1,
    solution: {
      hi: 'अर्धवार्षिक दर = 6%, समय = 2 छमाही। 2 अवधि का CI-SI अंतर = P × (r/100)² = P × (0.06)² = 0.0036P = 108 ⇒ P = 108 / 0.0036 = ₹30,000।',
      en: 'Half-yearly rate = 6% for 2 cycles. CI - SI difference = P × (6/100)² = 0.0036P = ₹108 => P = 108 / 0.0036 = ₹30,000.',
    },
  },
  {
    id: 'pred_math_pipe_04',
    examTags: ['alp', 'ntpc', 'groupd', 'technician', 'all'],
    section: 'Mathematics',
    subject: 'Mathematics',
    topic: 'Pipes & Cisterns',
    difficulty: 'moderate',
    question: {
      hi: 'पाइप A एक टंकी को 12 घंटे में और B 15 घंटे में भर सकता है। एक रिसाव C के साथ तीनों मिलकर टंकी को 10 घंटे में भरते हैं। यदि रिसाव C 12 लीटर/मिनट पानी बाहर निकालता है, तो टंकी की क्षमता क्या है?',
      en: 'Pipe A fills a tank in 12 h and Pipe B in 15 h. With a leak C open, all three fill it in 10 h. If C drains 12 litres/minute, find the capacity of the tank.',
    },
    options: {
      hi: ['10,800 L', '12,000 L', '14,400 L', '18,000 L'],
      en: ['10,800 L', '12,000 L', '14,400 L', '18,000 L'],
    },
    correctIndex: 2,
    solution: {
      hi: 'LCM(12,15,10)=60 इकाई। A=+5, B=+4, A+B-C=+6 ⇒ C की खाली दर = 9 - 6 = 3 इकाई/घंटा। पूरा खाली समय = 60/3 = 20 घंटे। क्षमता = 20 × 60 × 12 = 14,400 लीटर।',
      en: 'Take tank capacity = 60 units. A = +5, B = +4, Net(A+B-C) = +6 => Leak C = 3 units/h => C empties full tank in 60/3 = 20 h. Volume = 20 × 60 × 12 = 14,400 L.',
    },
  },
  {
    id: 'pred_math_mixture_05',
    examTags: ['ntpc', 'alp', 'je', 'all'],
    section: 'Mathematics',
    subject: 'Mathematics',
    topic: 'Mixture & Replacement',
    difficulty: 'hard',
    question: {
      hi: '125 लीटर शुद्ध दूध वाले बर्तन से 25 लीटर दूध निकालकर पानी भरा जाता है। यह प्रक्रिया कुल 3 बार दोहराई जाती है। अंत में दूध और पानी का अनुपात क्या होगा?',
      en: 'From a vessel containing 125 L pure milk, 25 L is withdrawn and replaced with water. This operation is performed 3 times in total. What is the final ratio of milk to water?',
    },
    options: {
      hi: ['64 : 125', '64 : 61', '81 : 44', '27 : 37'],
      en: ['64 : 125', '64 : 61', '81 : 44', '27 : 37'],
    },
    correctIndex: 1,
    solution: {
      hi: 'बचा हुआ दूध = 125 × (1 - 25/125)³ = 125 × (4/5)³ = 64 L। पानी = 125 - 64 = 61 L। ध्यान दें प्रश्न दूध:पानी पूछ रहा है = 64 : 61 (न कि 64 : 125)।',
      en: 'Milk left = 125 × (1 - 25/125)³ = 125 × 64/125 = 64 L. Water = 125 - 64 = 61 L. Ratio of milk to water = 64 : 61 (beware of 64:125 trap!).',
    },
  },
  {
    id: 'pred_math_trig_06',
    examTags: ['alp', 'ntpc', 'je', 'technician', 'all'],
    section: 'Mathematics',
    subject: 'Mathematics',
    topic: 'Heights & Distances',
    difficulty: 'hard',
    question: {
      hi: '60 m ऊँचे टावर के शीर्ष से एक ऊर्ध्वाधर खंभे के शीर्ष और तल के अवनमन कोण क्रमशः 30° और 60° हैं। खंभे की ऊँचाई कितनी है?',
      en: 'From the top of a 60 m high tower, the angles of depression of the top and bottom of a vertical pole are 30° and 60° respectively. Find the height of the pole.',
    },
    options: {
      hi: ['20 m', '30 m', '40 m', '20√3 m'],
      en: ['20 m', '30 m', '40 m', '20√3 m'],
    },
    correctIndex: 2,
    solution: {
      hi: 'क्षैतिज दूरी d = 60 / tan60° = 60/√3 = 20√3 m। अब (60 - h)/d = tan30° = 1/√3 ⇒ 60 - h = 20√3/√3 = 20 ⇒ h = 40 m।',
      en: 'Horizontal distance d = 60 / tan60° = 20√3 m. Also (60 - h)/d = tan30° = 1/√3 => 60 - h = 20 => Pole height h = 40 m.',
    },
  },
  {
    id: 'pred_math_mens_07',
    examTags: ['alp', 'groupd', 'ntpc', 'technician', 'all'],
    section: 'Mathematics',
    subject: 'Mathematics',
    topic: 'Mensuration 3D',
    difficulty: 'moderate',
    question: {
      hi: '6 cm त्रिज्या वाले एक ठोस धातु के गोले को पिघलाकर 3 cm त्रिज्या और 4 cm ऊँचाई वाले छोटे शंकु बनाए जाते हैं। कितने शंकु बनेंगे?',
      en: 'A solid metallic sphere of radius 6 cm is melted and recast into small right circular cones of radius 3 cm and height 4 cm. How many cones are formed?',
    },
    options: {
      hi: ['16', '18', '24', '32'],
      en: ['16', '18', '24', '32'],
    },
    correctIndex: 2,
    solution: {
      hi: 'शंकुओं की संख्या = गोले का आयतन / एक शंकु का आयतन = [(4/3)π(6)³] / [(1/3)π(3)²(4)] = (4 × 216) / 36 = 4 × 6 = 24।',
      en: 'Count = Volume(Sphere)/Volume(Cone) = (4/3 × π × 216) / (1/3 × π × 9 × 4) = (4 × 216) / 36 = 24 cones.',
    },
  },
  {
    id: 'pred_math_ratio_08',
    examTags: ['ntpc', 'alp', 'groupd', 'rpf', 'all'],
    section: 'Mathematics',
    subject: 'Mathematics',
    topic: 'Ratio & Proportion',
    difficulty: 'moderate',
    question: {
      hi: 'A और B की आय का अनुपात 5 : 4 है तथा उनके खर्च का अनुपात 3 : 2 है। यदि A ₹4,000 और B ₹6,000 बचाता है, तो दोनों की कुल आय कितनी है?',
      en: 'The incomes of A and B are in the ratio 5 : 4 and their expenditures are in the ratio 3 : 2. If A saves ₹4,000 and B saves ₹6,000, find their combined income.',
    },
    options: {
      hi: ['₹36,000', '₹40,000', '₹45,000', '₹54,000'],
      en: ['₹36,000', '₹40,000', '₹45,000', '₹54,000'],
    },
    correctIndex: 2,
    solution: {
      hi: 'क्रॉस-गुणन विधि: (5×2 - 4×3) = -2 इकाई और (4000×2 - 6000×3) = -10,000 ⇒ 1 इकाई = 5,000। कुल आय = (5 + 4) × 5,000 = ₹45,000।',
      en: 'Cross-ratio method: |5×2 - 4×3| = 2 units corresponds to |4000×2 - 6000×3| = ₹10,000 => 1 unit = ₹5,000. Total income = 9 × 5,000 = ₹45,000.',
    },
  },
  {
    id: 'pred_reas_syllog_09',
    examTags: ['alp', 'ntpc', 'groupd', 'rpf', 'technician', 'all'],
    section: 'General Intelligence & Reasoning',
    subject: 'Reasoning',
    topic: 'Syllogism (Only a Few)',
    difficulty: 'statement',
    question: {
      hi: 'कथन: केवल कुछ ट्रेनें एक्सप्रेस हैं। सभी एक्सप्रेस इलेक्ट्रिक हैं। कोई इलेक्ट्रिक डीज़ल नहीं है।\nनिष्कर्ष:\nI. कुछ ट्रेनें इलेक्ट्रिक नहीं हैं।\nII. कोई एक्सप्रेस डीज़ल नहीं है।',
      en: 'Statements: Only a few Trains are Express. All Express are Electric. No Electric is Diesel.\nConclusions:\nI. Some Trains are not Electric.\nII. No Express is Diesel.',
    },
    options: {
      hi: ['केवल I अनुसरण करता है', 'केवल II अनुसरण करता है', 'I और II दोनों अनुसरण करते हैं', 'न तो I और न ही II'],
      en: ['Only Conclusion I follows', 'Only Conclusion II follows', 'Both I and II follow', 'Neither I nor II follows'],
    },
    correctIndex: 1,
    solution: {
      hi: '"केवल कुछ ट्रेनें एक्सप्रेस हैं" का अर्थ है कुछ ट्रेनें एक्सप्रेस नहीं हैं, परंतु सभी ट्रेनें बड़े वृत्त "इलेक्ट्रिक" के अंदर आ सकती हैं—अतः निष्कर्ष I निश्चित नहीं है। चूँकि सभी एक्सप्रेस इलेक्ट्रिक हैं और कोई इलेक्ट्रिक डीज़ल नहीं, निष्कर्ष II निश्चित सही है।',
      en: '"Only a few Trains are Express" guarantees some Trains are not Express, yet all non-Express Trains could still lie inside the larger Electric circle—so I is uncertain. Since Express ⊂ Electric and Electric ∩ Diesel = ∅, II definitely follows.',
    },
  },
  {
    id: 'pred_reas_coding_10',
    examTags: ['alp', 'ntpc', 'groupd', 'rpf', 'all'],
    section: 'General Intelligence & Reasoning',
    subject: 'Reasoning',
    topic: 'Coding-Decoding',
    difficulty: 'hard',
    question: {
      hi: 'एक निश्चित कूट में RAIL को 18-26-9-15 और LOCO को 12-12-3-12 लिखा जाता है। उसी कूट में TRAIN को कैसे लिखा जाएगा?',
      en: 'In a certain code language, RAIL is coded as 18-26-9-15 and LOCO is coded as 12-12-3-12. How will TRAIN be coded in that language?',
    },
    options: {
      hi: ['20-18-1-9-14', '20-9-1-18-14', '7-9-26-18-13', '20-9-26-18-14'],
      en: ['20-18-1-9-14', '20-9-1-18-14', '7-9-26-18-13', '20-9-26-18-14'],
    },
    correctIndex: 1,
    solution: {
      hi: 'विषम स्थान पर सीधा मान (R=18, I=9) और सम स्थान पर विपरीत अक्षर मान (A↔Z=26, L↔O=15)। TRAIN: T(20), R↔I(9), A(1), I↔R(18), N(14) ⇒ 20-9-1-18-14।',
      en: 'Odd positions take forward rank and even positions take opposite-letter rank (27 - rank). TRAIN => T(20), R->I(9), A(1), I->R(18), N(14) => 20-9-1-18-14.',
    },
  },
  {
    id: 'pred_reas_series_11',
    examTags: ['alp', 'ntpc', 'groupd', 'technician', 'all'],
    section: 'General Intelligence & Reasoning',
    subject: 'Reasoning',
    topic: 'Number Series',
    difficulty: 'moderate',
    question: {
      hi: 'दी गई संख्या श्रृंखला में प्रश्नवाचक चिन्ह (?) के स्थान पर क्या आएगा?\n2, 10, 30, 68, 130, ?',
      en: 'What should come in place of the question mark (?) in the following series?\n2, 10, 30, 68, 130, ?',
    },
    options: {
      hi: ['210', '216', '222', '236'],
      en: ['210', '216', '222', '236'],
    },
    correctIndex: 2,
    solution: {
      hi: 'पैटर्न n³ + n है: 1³+1=2, 2³+2=10, 3³+3=30, 4³+4=68, 5³+5=130, अतः 6³+6 = 216 + 6 = 222।',
      en: 'Pattern follows n³ + n: 1³+1=2, 2³+2=10, 3³+3=30, 4³+4=68, 5³+5=130, next = 6³+6 = 222.',
    },
  },
  {
    id: 'pred_reas_clock_12',
    examTags: ['ntpc', 'groupd', 'alp', 'rpf', 'all'],
    section: 'General Intelligence & Reasoning',
    subject: 'Reasoning',
    topic: 'Clocks & Angles',
    difficulty: 'moderate',
    question: {
      hi: 'घड़ी में 4 बजकर 24 मिनट (4:24) पर घंटे की सुई और मिनट की सुई के बीच का न्यून कोण कितना होगा?',
      en: 'What is the acute angle between the hour hand and the minute hand of a clock at 4:24?',
    },
    options: {
      hi: ['6°', '12°', '18°', '24°'],
      en: ['6°', '12°', '18°', '24°'],
    },
    correctIndex: 1,
    solution: {
      hi: 'कोण = |30H - 5.5M| = |30×4 - 5.5×24| = |120 - 132| = 12°।',
      en: 'Angle = |30H - 5.5M| = |30(4) - 5.5(24)| = |120 - 132| = 12°.',
    },
  },
  {
    id: 'pred_reas_blood_13',
    examTags: ['alp', 'ntpc', 'groupd', 'rpf', 'all'],
    section: 'General Intelligence & Reasoning',
    subject: 'Reasoning',
    topic: 'Coded Blood Relations',
    difficulty: 'moderate',
    question: {
      hi: 'यदि P * Q का अर्थ P, Q की माँ है; P $ Q का अर्थ P, Q का पिता है; और P # Q का अर्थ P, Q की बहन है; तो व्यंजक A * B $ C # D में A का D से क्या संबंध है?',
      en: 'If P * Q means P is the mother of Q; P $ Q means P is the father of Q; and P # Q means P is the sister of Q, then in A * B $ C # D, how is A related to D?',
    },
    options: {
      hi: ['माता (Mother)', 'नानी (Maternal Grandmother)', 'दादी (Paternal Grandmother)', 'बुआ (Aunt)'],
      en: ['Mother', 'Maternal Grandmother', 'Paternal Grandmother', 'Aunt'],
    },
    correctIndex: 2,
    solution: {
      hi: 'C, D की बहन है; B, C (और अतः D) का पिता है; तथा A, B की माँ है। पिता की माँ = दादी (Paternal Grandmother)।',
      en: 'C is sister of D; B is father of C (so father of D); A is mother of B. Father’s mother is Paternal Grandmother.',
    },
  },
  {
    id: 'pred_reas_stat_14',
    examTags: ['alp', 'ntpc', 'technician', 'all'],
    section: 'General Intelligence & Reasoning',
    subject: 'Reasoning',
    topic: 'Statement & Inference',
    difficulty: 'statement',
    question: {
      hi: 'कथन: रेलवे स्टेशन पर स्मार्ट QR टिकट मशीनें लगाने के बावजूद 88% यात्री अब भी 35 मिनट लंबी मैनुअल कतार में खड़े रहते हैं।\nनिष्कर्ष:\nI. यात्रियों में QR पास के प्रति जागरूकता या भरोसा कम हो सकता है।\nII. स्टेशन से सभी मैनुअल काउंटर तुरंत बंद कर दिए जाने चाहिए।',
      en: 'Statement: Despite installing smart QR ticket kiosks, 88% of railway passengers still wait in 35-minute manual counter queues.\nCourses/Inferences:\nI. Lack of passenger awareness or digital trust in QR kiosks may be a contributing factor.\nII. All manual counters must be permanently shut immediately.',
    },
    options: {
      hi: ['केवल I तर्कसंगत है', 'केवल II तर्कसंगत है', 'दोनों I और II सही हैं', 'न I न II'],
      en: ['Only I is logically reasonable', 'Only II is logically reasonable', 'Both I and II', 'Neither I nor II'],
    },
    correctIndex: 0,
    solution: {
      hi: '88% यात्रियों के लिए काउंटर बंद करना अव्यावहारिक और अराजक कदम होगा (II गलत)। जागरूकता/भरोसा बढ़ाना संभावित कारण और तार्किक अनुमान I सही है।',
      en: 'Shutting manual counters when 88% rely on them is extreme and impractical (II invalid). Passenger awareness/trust deficit is a valid logical inference (Only I).',
    },
  },
  {
    id: 'pred_sci_phys_15',
    examTags: ['alp', 'technician', 'groupd', 'je', 'all'],
    section: 'General Science',
    subject: 'Physics',
    topic: 'Electricity & Resistors',
    difficulty: 'hard',
    question: {
      hi: '16 Ω प्रतिरोध वाले एक तार को खींचकर उसकी लंबाई दोगुनी कर दी जाती है, और फिर उसे 4 बराबर टुकड़ों में काटकर समानांतर क्रम (parallel) में जोड़ा जाता है। समतुल्य प्रतिरोध क्या होगा?',
      en: 'A wire of resistance 16 Ω is uniformly stretched to double its length, then cut into 4 equal parts connected in parallel. Find the net equivalent resistance.',
    },
    options: {
      hi: ['1 Ω', '4 Ω', '16 Ω', '64 Ω'],
      en: ['1 Ω', '4 Ω', '16 Ω', '64 Ω'],
    },
    correctIndex: 1,
    solution: {
      hi: 'दोगुना खींचने पर R_new = n²R = 2² × 16 = 64 Ω। 4 बराबर टुकड़ों में प्रत्येक का R = 64/4 = 16 Ω। 4 को समानांतर जोड़ने पर R_eq = 16/4 = 4 Ω।',
      en: 'Stretching to 2L gives R_new = n²R = 4 × 16 = 64 Ω. Cutting into 4 equal segments gives 16 Ω each. 4 segments of 16 Ω in parallel => 16/4 = 4 Ω.',
    },
  },
  {
    id: 'pred_sci_phys_16',
    examTags: ['alp', 'technician', 'groupd', 'je', 'all'],
    section: 'General Science',
    subject: 'Physics',
    topic: 'Optics & Lens Power',
    difficulty: 'hard',
    question: {
      hi: '+25 cm फोकस दूरी वाले उत्तल लेंस को -20 cm फोकस दूरी वाले अवतल लेंस के संपर्क में रखा गया है। संयुक्त लेंस की क्षमता (Power) क्या होगी?',
      en: 'A convex lens of focal length +25 cm is placed in contact with a concave lens of focal length -20 cm. What is the net power of the combination?',
    },
    options: {
      hi: ['+1 D (उत्तल)', '-1 D (अवतल)', '+9 D (उत्तल)', '-9 D (अवतल)'],
      en: ['+1 D (Convex)', '-1 D (Concave)', '+9 D (Convex)', '-9 D (Concave)'],
    },
    correctIndex: 1,
    solution: {
      hi: 'P₁ = 100/+25 = +4 D, P₂ = 100/(-20) = -5 D। कुल P = +4 + (-5) = -1 D (अवतल लेंस की भाँति व्यवहार करेगा)।',
      en: 'P₁ = 100/25 = +4 D and P₂ = 100/(-20) = -5 D. Combined Power = +4 - 5 = -1 D (behaves as a diverging concave lens).',
    },
  },
  {
    id: 'pred_sci_phys_17',
    examTags: ['alp', 'groupd', 'technician', 'ntpc', 'all'],
    section: 'General Science',
    subject: 'Physics',
    topic: 'Work, Energy & Momentum',
    difficulty: 'hard',
    question: {
      hi: 'यदि किसी वस्तु के रेखीय संवेग (linear momentum) में 50% की वृद्धि कर दी जाए, तो उसकी गतिज ऊर्जा (Kinetic Energy) में कितने प्रतिशत की वृद्धि होगी?',
      en: 'If the linear momentum of a body is increased by 50%, by what percentage will its kinetic energy increase?',
    },
    options: {
      hi: ['50%', '100%', '125%', '225%'],
      en: ['50%', '100%', '125%', '225%'],
    },
    correctIndex: 2,
    solution: {
      hi: 'KE = p²/(2m) ⇒ नया संवेग 1.5p होने पर KE_new = (1.5)² KE = 2.25 KE। प्रतिशत वृद्धि = (2.25 - 1) × 100 = 125% (ध्यान: 225% नहीं!)।',
      en: 'Since KE = p²/(2m), p becoming 1.5p makes KE = (1.5)²KE = 2.25 KE. Percentage increase = (2.25 - 1)×100 = 125%.',
    },
  },
  {
    id: 'pred_sci_phys_18',
    examTags: ['alp', 'technician', 'je', 'groupd', 'all'],
    section: 'General Science',
    subject: 'Physics',
    topic: 'Kinematics & Equations of Motion',
    difficulty: 'hard',
    question: {
      hi: 'विरामावस्था से चलकर 2 m/s² के एकसमान त्वरण से गतिशील ट्रेन द्वारा केवल 10वें सेकंड में तय की गई दूरी कितनी होगी?',
      en: 'A train starts from rest with uniform acceleration of 2 m/s². What distance does it cover exclusively in the 10th second?',
    },
    options: {
      hi: ['19 m', '20 m', '81 m', '100 m'],
      en: ['19 m', '20 m', '81 m', '100 m'],
    },
    correctIndex: 0,
    solution: {
      hi: 'n-वें सेकंड की दूरी S_n = u + (a/2)(2n - 1) = 0 + (2/2)(2×10 - 1) = 1 × 19 = 19 m। (100 m कुल 10 सेकंड की दूरी है!)।',
      en: 'Distance in nth second: S_n = u + (a/2)(2n - 1) = 0 + (2/2)(19) = 19 m. (100 m is total distance in 10 s — classic CBT trap).',
    },
  },
  {
    id: 'pred_sci_chem_19',
    examTags: ['alp', 'technician', 'groupd', 'je', 'all'],
    section: 'General Science',
    subject: 'Chemistry',
    topic: 'Periodic Properties (Assertion-Reason)',
    difficulty: 'statement',
    question: {
      hi: 'अभिकथन (A): नाइट्रोजन की प्रथम आयनन एन्थैल्पी ऑक्सीजन से अधिक होती है।\nकारण (R): नाइट्रोजन में ठीक अर्ध-भरा हुआ 2p³ कक्षक होता है जो अतिरिक्त स्थिरता देता है।',
      en: 'Assertion (A): First ionization enthalpy of Nitrogen is higher than that of Oxygen.\nReason (R): Nitrogen has an exact half-filled stable 2p³ subshell configuration.',
    },
    options: {
      hi: ['A और R दोनों सत्य हैं और R, A की सही व्याख्या है', 'A और R दोनों सत्य हैं पर R व्याख्या नहीं है', 'A सत्य है पर R असत्य है', 'A असत्य है पर R सत्य है'],
      en: ['Both A and R are true, and R correctly explains A', 'Both A and R are true, but R does not explain A', 'A is true, R is false', 'A is false, R is true'],
    },
    correctIndex: 0,
    solution: {
      hi: 'N (Z=7: 1s² 2s² 2p³) का अर्ध-भरा 2p³ विन्यास O (2p⁴) की तुलना में अधिक स्थिर होता है, इसलिए इलेक्ट्रॉन निकालने में अधिक ऊर्जा लगती है।',
      en: 'N (2p³ half-filled symmetry & exchange energy) resists electron removal more strongly than O (2p⁴ pairing repulsion). Both A & R are true and R explains A.',
    },
  },
  {
    id: 'pred_sci_chem_20',
    examTags: ['alp', 'groupd', 'technician', 'ntpc', 'all'],
    section: 'General Science',
    subject: 'Chemistry',
    topic: 'Acids, Bases & pH Scale',
    difficulty: 'moderate',
    question: {
      hi: 'यदि किसी विलयन में H⁺ आयन की सांद्रता 10⁻⁵ M से बढ़कर 10⁻² M हो जाती है, तो इसके pH मान में क्या परिवर्तन होगा?',
      en: 'If the H⁺ ion concentration of an aqueous solution increases from 10⁻⁵ M to 10⁻² M, how does its pH value change?',
    },
    options: {
      hi: ['pH 3 इकाई बढ़ जाएगा', 'pH 3 इकाई घट जाएगा', 'pH 1000 इकाई घट जाएगा', 'pH अपरिवर्तित रहेगा'],
      en: ['Increases by 3 units', 'Decreases by 3 units', 'Decreases by 1000 units', 'Remains unchanged'],
    },
    correctIndex: 1,
    solution: {
      hi: 'pH = -log₁₀[H⁺]। प्रारंभिक pH = 5, नया pH = 2। अतः अम्लता 1000 गुना बढ़ने पर pH 3 इकाई घट जाता है।',
      en: 'pH = -log₁₀[H⁺]. Initial pH = 5 -> Final pH = 2. So pH decreases by 3 units (while H⁺ rises 1000×).',
    },
  },
  {
    id: 'pred_sci_bio_21',
    examTags: ['alp', 'groupd', 'ntpc', 'rpf', 'all'],
    section: 'General Science',
    subject: 'Biology',
    topic: 'Human Heart Circulation',
    difficulty: 'statement',
    question: {
      hi: 'फेफड़ों से ऑक्सीजन युक्त (शुद्ध) रक्त के शरीर की ओर प्रवाहित होने का सही क्रम चुनें:',
      en: 'Identify the exact anatomical sequence of oxygenated blood returning from the lungs to systemic circulation:',
    },
    options: {
      hi: [
        'फुफ्फुस धमनी → दायाँ आलिंद → त्रिवलनी कपाट → दायाँ निलय',
        'फुफ्फुस शिरा → बायाँ आलिंद → द्विवलनी (माइट्रल) कपाट → बायाँ निलय → महाधमनी',
        'महाशिरा → बायाँ निलय → बायाँ आलिंद → फुफ्फुस शिरा',
        'फुफ्फुस शिरा → दायाँ आलिंद → द्विवलनी कपाट → महाधमनी',
      ],
      en: [
        'Pulmonary Artery -> Right Atrium -> Tricuspid Valve -> Right Ventricle',
        'Pulmonary Vein -> Left Atrium -> Bicuspid (Mitral) Valve -> Left Ventricle -> Aorta',
        'Vena Cava -> Left Ventricle -> Left Atrium -> Pulmonary Vein',
        'Pulmonary Vein -> Right Atrium -> Bicuspid Valve -> Aorta',
      ],
    },
    correctIndex: 1,
    solution: {
      hi: 'फुफ्फुस शिरा एकमात्र शिरा है जो शुद्ध रक्त फेफड़ों से बाएँ आलिंद में लाती है → माइट्रल (द्विवलनी) कपाट से बायाँ निलय → महाधमनी।',
      en: 'Pulmonary Vein brings oxygenated blood to Left Atrium -> passes through Bicuspid/Mitral Valve to Left Ventricle -> pumped into Aorta.',
    },
  },
  {
    id: 'pred_sci_bio_22',
    examTags: ['groupd', 'ntpc', 'alp', 'rpf', 'all'],
    section: 'General Science',
    subject: 'Biology',
    topic: 'Plant Hormones & Enzymes',
    difficulty: 'statement',
    question: {
      hi: 'निम्नलिखित में से कौन-सा युग्म गलत सुमेलित है?',
      en: 'Which of the following hormone / enzyme pairs is INCORRECTLY matched?',
    },
    options: {
      hi: [
        'एब्सिसिक एसिड — रंध्र बंद करना / वृद्धि अवरोधक',
        'साइटोकाइनिन — कोशिका विभाजन को बढ़ावा',
        'पेप्सिन — छोटी आँत में वसा का पाचन',
        'ट्रिप्सिन — क्षारीय माध्यम में प्रोटीन का पाचन',
      ],
      en: [
        'Abscisic Acid — Growth inhibitor & stomatal closure',
        'Cytokinin — Promotes rapid cell division',
        'Pepsin — Digests fats in the small intestine',
        'Trypsin — Digests proteins in alkaline medium',
      ],
    },
    correctIndex: 2,
    solution: {
      hi: 'पेप्सिन आमाशय (Stomach) के अम्लीय माध्यम (HCl) में प्रोटीन का पाचन करता है, न कि छोटी आँत में वसा का (वसा लाइपेज द्वारा पचता है)।',
      en: 'Pepsin acts in acidic stomach (gastric juice) to digest proteins—NOT fats in the small intestine (that role belongs to Lipase).',
    },
  },
  {
    id: 'pred_gk_polity_23',
    examTags: ['ntpc', 'groupd', 'rpf', 'alp', 'all'],
    section: 'General Awareness',
    subject: 'Indian Polity',
    topic: 'Parliament & Bills',
    difficulty: 'statement',
    question: {
      hi: 'भारतीय संविधान के अनुच्छेद 108 के तहत संसद की संयुक्त बैठक (Joint Sitting) निम्नलिखित में से किस विधेयक के संबंध में बुलाई जा सकती है?\n1. साधारण विधेयक\n2. धन विधेयक (Art. 110)\n3. संविधान संशोधन विधेयक (Art. 368)',
      en: 'Under Article 108 of the Constitution of India, a Joint Sitting of Parliament can be summoned for deadlock over which of the following?\n1. Ordinary Bill\n2. Money Bill (Art. 110)\n3. Constitutional Amendment Bill (Art. 368)',
    },
    options: {
      hi: ['केवल 1', 'केवल 1 और 2', 'केवल 1 और 3', '1, 2 और 3 सभी'],
      en: ['1 only', '1 and 2 only', '1 and 3 only', 'All 1, 2 and 3'],
    },
    correctIndex: 0,
    solution: {
      hi: 'अनुच्छेद 108 की संयुक्त बैठक केवल साधारण विधेयक (Ordinary Bill) और वित्त विधेयक के कुछ मामलों पर होती है—धन विधेयक और संविधान संशोधन विधेयक (Art. 368) पर कभी नहीं।',
      en: 'Joint Sitting (Art. 108) applies only to Ordinary Bills & certain Financial Bills—never to Money Bills (Lok Sabha final) or Constitutional Amendment Bills (separate special majorities).',
    },
  },
  {
    id: 'pred_tech_elec_24',
    examTags: ['alp', 'technician', 'je', 'all'],
    section: 'Basic Science & Engineering',
    subject: 'Basic Science & Engineering',
    topic: 'Series Power Dissipation',
    difficulty: 'hard',
    question: {
      hi: '220V सप्लाई के लिए रेटेड तीन एक जैसे 60W बल्बों को 220V सप्लाई के साथ श्रेणीक्रम (Series) में जोड़ा गया है। कुल खपत शक्ति कितनी होगी?',
      en: 'Three identical bulbs each rated 60 W, 220 V are connected in series across a 220 V supply. Total power consumed by the combination is:',
    },
    options: {
      hi: ['180 W', '60 W', '20 W', '10 W'],
      en: ['180 W', '60 W', '20 W', '10 W'],
    },
    correctIndex: 2,
    solution: {
      hi: 'रेटेड वोल्टेज पर n समान बल्बों को श्रेणीक्रम में जोड़ने पर कुल शक्ति P_total = P / n = 60 / 3 = 20 W। (समानांतर में 180 W होती)।',
      en: 'For n identical rated bulbs in series across rated voltage, P_total = P / n = 60 / 3 = 20 W (in parallel it would be 180 W).',
    },
  },
  {
    id: 'pred_gk_rail_25',
    examTags: ['ntpc', 'groupd', 'rpf', 'alp', 'all'],
    section: 'General Awareness',
    subject: 'Static & Railway GK',
    topic: 'Railway Zones & Systems',
    difficulty: 'moderate',
    question: {
      hi: 'भारतीय रेलवे के ज़ोन और मुख्यालय का निम्नलिखित में से कौन-सा युग्म गलत सुमेलित है?',
      en: 'Which of the following Indian Railway Zone — Headquarters pairs is INCORRECTLY matched?',
    },
    options: {
      hi: [
        'उत्तर-पश्चिम रेलवे — जयपुर',
        'पश्चिम-मध्य रेलवे — जबलपुर',
        'पूर्व-मध्य रेलवे — पटना',
        'दक्षिण-पूर्व मध्य रेलवे — बिलासपुर',
      ],
      en: [
        'North Western Railway — Jaipur',
        'West Central Railway — Jabalpur',
        'East Central Railway — Patna',
        'South East Central Railway — Bilaspur',
      ],
    },
    correctIndex: 2,
    solution: {
      hi: 'पूर्व-मध्य रेलवे (East Central Railway) का मुख्यालय पटना नहीं बल्कि हाजीपुर (Hajipur) है।',
      en: 'East Central Railway is headquartered at Hajipur (Vaishali, Bihar), NOT Patna.',
    },
  },
  {
    id: 'pred_sci_chem_26',
    examTags: ['alp', 'groupd', 'technician', 'ntpc', 'all'],
    section: 'General Science',
    subject: 'Chemistry',
    topic: 'Chemical Reactions & Compounds',
    difficulty: 'moderate',
    question: {
      hi: 'औद्योगिक स्तर पर विरंजक चूर्ण (Bleaching Powder) बनाने के लिए क्लोरीन गैस की अभिक्रिया किससे कराई जाती है?',
      en: 'Industrially, Bleaching Powder is manufactured by passing chlorine gas over which compound?',
    },
    options: {
      hi: [
        'नम चूना पत्थर (Wet CaCO₃)',
        'शुष्क बुझा हुआ चूना (Dry Ca(OH)₂)',
        'बिना बुझा चूना (CaO) + जल',
        'सोडियम बाइकार्बोनेट (NaHCO₃)',
      ],
      en: [
        'Wet limestone (CaCO₃)',
        'Dry slaked lime (Ca(OH)₂)',
        'Quick lime (CaO) with excess acid',
        'Sodium bicarbonate (NaHCO₃)',
      ],
    },
    correctIndex: 1,
    solution: {
      hi: 'NCERT कक्षा 10 अभिक्रिया: Ca(OH)₂ (शुष्क बुझा चूना) + Cl₂ → Ca(ClO)₂ / CaOCl₂ + H₂O।',
      en: 'Standard NCERT reaction: Dry slaked lime Ca(OH)₂ + Cl₂ -> Bleaching powder (CaOCl₂) + H₂O.',
    },
  },
];
