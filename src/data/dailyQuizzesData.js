// Daily quiz pool for /daily-quiz (and the embed widget).
//
// PIPELINE — HOW TOMORROW'S QUIZ APPEARS
// ---------------------------------------
// 1. Dated sets live in datedDailyQuizzes.js, one per day, each with
//    id 'daily-YYYY-MM-DD' and date 'YYYY-MM-DD' (IST). A set may be
//    committed in advance: getVisibleDailyQuizzes() below hides it until
//    00:00 IST on its date, shows it FIRST with tag TODAY LIVE on that
//    date, and moves it to ARCHIVE automatically from the next day.
//    Sets for 12–19 Dec 2026 are already scheduled this way.
// 2. To publish a fresh set, append it in datedDailyQuizzes.js (full
//    instructions in that file's header) and add the matching entry in
//    currentAffairsData.js. No UI or tagging change is needed.
// 3. The undated subject sets below (Science / Maths / Reasoning / GK /
//    CBT-2) are the evergreen pool: they stay listed under TODAY LIVE /
//    CBT-2 SPECIAL below the dated set, with two ARCHIVE sets. Do not
//    edit their tags to simulate a new day — add a dated set instead.
// 4. Streaks: completing any set (dated or subject) records local stats
//    and, for logged-in students, a test_attempts row with
//    test_id `daily_quiz_<quiz id>` — see DailyQuizView.saveStats. New
//    dated ids therefore work with the streak with no extra wiring.
// 5. Verify before publishing: node scripts/check-daily-content.mjs
//    (optionally with a YYYY-MM-DD date to preview a future day).
//
// Consumers must use getVisibleDailyQuizzes() — never render DAILY_QUIZZES
// directly, or future-dated sets would leak before their date.

import { DATED_DAILY_QUIZZES } from './datedDailyQuizzes.js';

const SUBJECT_QUIZZES = [
  {
    "id": "daily-science-today",
    "title": "Daily Science Rapid Speed Quiz",
    "subTitle": "Physics Numericals, Chemistry Reactions & Biology Concepts",
    "subject": "General Science",
    "questionsCount": 10,
    "durationMins": 10,
    "maxMarks": 10,
    "tag": "TODAY LIVE",
    "tagColor": "emerald",
    "attemptsCount": "14,280+",
    "questions": [
      {
        "id": 1,
        "shiftQuestionNo": 1,
        "section": "General Science",
        "subject": "General Science",
        "topic": "Human Anatomy & Life Processes",
        "question": {
          "en": "Which type of joint is present in the knee, enabling it to bend and straighten?",
          "hi": "घुटने में किस प्रकार की संधि उपस्थित होती है, जो उसे मुड़ ने और सीधा होने देती है?"
        },
        "options": {
          "en": [
            "Ball and socket joint",
            "Pivot joint",
            "Hinge joint",
            "Fixed joint"
          ],
          "hi": [
            "कन्दुक खल्लिका संधि (Ball and socket joint)",
            "धुराग्र संधि (Pivot joint)",
            "हिंज संधि (Hinge joint)",
            "अचल संधि (Fixed joint)"
          ]
        },
        "correctIndex": 2,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option C is the verified correct answer.",
          "keyConcept": "Key Concept: Human Anatomy & Life Processes (General Science)",
          "en": "Correct Answer: Option C (Hinge joint). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प C (हिंज संधि (Hinge joint))। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 2,
        "shiftQuestionNo": 2,
        "section": "General Science",
        "subject": "General Science & Current Affairs",
        "topic": "Indian Polity & Current Affairs",
        "question": {
          "en": "The procedure for amendment of the Indian Constitution is borrowed from which of the following countries constitutions?",
          "hi": "भारतीय संविधान में संशोधन की प्रक्रिया निम्नलिखित में से किस देश के संविधान से ली गई है?"
        },
        "options": {
          "en": [
            "United Kingdom",
            "Canada",
            "South Africa",
            "Japan"
          ],
          "hi": [
            "दक्षिण अफ्रीका",
            "यूनाइटेड किं गडम",
            "कनाडा",
            "जापान"
          ]
        },
        "correctIndex": 2,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option C is the verified correct answer.",
          "keyConcept": "Key Concept: Indian Polity & Current Affairs (General Awareness)",
          "en": "Correct Answer: Option C (South Africa). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प C (कनाडा)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 16,
        "shiftQuestionNo": 16,
        "section": "General Science",
        "subject": "General Science",
        "topic": "Acoustics & Sound Waves",
        "question": {
          "en": "Which of the following statements about the speed of sound is correct?",
          "hi": "ध्वनि की चाल के संबंध में निम्नलिखित में से कौन-सा कथन सही है?"
        },
        "options": {
          "en": [
            "The speed of sound in a medium increases as its temperature rises.",
            "Temperature has no effect on the speed of sound in any medium.",
            "The speed of sound is the same in solids, liquids, and gases.",
            "The speed of sound increases when a substance changes from solid to gas."
          ],
          "hi": [
            "जैसे-जैसे किसी माध्यम का तापमान बढ़ता है, ध्वनि की चाल बढ़ती जाती है।",
            "ध्वनि की चाल तब बढ़ती है जब कोई पदार्थ ठोस से गैस में बदल जाता है।",
            "किसी भी माध्यम में ध्वनि की चाल पर तापमान का कोई प्रभाव नहीं पड़ ता है।",
            "ध्वनि की चाल ठोस, द्रव और गैसों में समान होती है।"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option A is the verified correct answer.",
          "keyConcept": "Key Concept: Acoustics & Sound Waves (General Science)",
          "en": "Correct Answer: Option A (The speed of sound in a medium increases as its temperature rises.). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प A (जैसे-जैसे किसी माध्यम का तापमान बढ़ता है, ध्वनि की चाल बढ़ती जाती है।)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 24,
        "shiftQuestionNo": 24,
        "section": "General Science",
        "subject": "General Science",
        "topic": "Motion, Force & Work",
        "question": {
          "en": "Which type of lever has the load positioned between the fulcrum and the effort?",
          "hi": "किस प्रकार के उत्तोलक में भार (लोड), आलंब और आयास के बीच स्थित होता है?"
        },
        "options": {
          "en": [
            "Third class lever",
            "Fourth class lever",
            "First class lever",
            "Second class lever"
          ],
          "hi": [
            "चतुर्थ श्रेणी उत्तोलक",
            "प्रथम श्रेणी उत्तोलक",
            "द्वितीय श्रेणी उत्तोलक",
            "तृतीय श्रेणी उत्तोलक"
          ]
        },
        "correctIndex": 3,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option D is the verified correct answer.",
          "keyConcept": "Key Concept: Motion, Force & Work (General Science)",
          "en": "Correct Answer: Option D (Second class lever). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प D (तृतीय श्रेणी उत्तोलक)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 46,
        "shiftQuestionNo": 46,
        "section": "General Science",
        "subject": "General Science & Current Affairs",
        "topic": "Indian Polity & Current Affairs",
        "question": {
          "en": "The Vizhinjam International Deepwater Multipurpose Seaport, highlighted in 2026 government releases as part of the Maritime Amrit Kaal Vision 2047, is located in which state?",
          "hi": "मैरीटाइम अमृत काल विजन (Maritime Amrit Kaal Vision) 2047 के तहत, 2026 की सरकारी विज्ञप्तियों में प्रमुखता से शामिल विझिनजम इंटरनेशनल डीपवॉटर मल्टीपर्पस सीपोर्ट (Vizhinjam International Deepwater Multipurpose Seaport), किस राज्य में स्थित है?"
        },
        "options": {
          "en": [
            "Kerala",
            "Tamil Nadu",
            "Karnataka",
            "Andhra Pradesh"
          ],
          "hi": [
            "कर्नाटक",
            "तमिलनाडु",
            "के रल",
            "आंध्र प्रदेश"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option A is the verified correct answer.",
          "keyConcept": "Key Concept: Indian Polity & Current Affairs (General Awareness)",
          "en": "Correct Answer: Option A (Kerala). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प A (कर्नाटक)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 47,
        "shiftQuestionNo": 47,
        "section": "General Science",
        "subject": "General Science",
        "topic": "Elements, Compounds & Reactions",
        "question": {
          "en": "Why are the impurities removed from ores, before extraction?",
          "hi": "निष्कर्षण से पहले, अयस्कों से अशुद्धियां क्यों दूर की जाती हैं?"
        },
        "options": {
          "en": [
            "obtain pure metal from it",
            "make ore colorful",
            "improve ore taste",
            "increase ore weight"
          ],
          "hi": [
            "अयस्क से शुद्ध धातु प्राप्त करने के लिए",
            "अयस्क को रंगीन बनाने के लिए",
            "अयस्क का स्वाद सुधारने के लिए",
            "अयस्क का भार बढ़ाने के लिए"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option A is the verified correct answer.",
          "keyConcept": "Key Concept: Elements, Compounds & Reactions (General Science)",
          "en": "Correct Answer: Option A (obtain pure metal from it). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प A (अयस्क से शुद्ध धातु प्राप्त करने के लिए)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 57,
        "shiftQuestionNo": 57,
        "section": "General Science",
        "subject": "General Science",
        "topic": "Human Anatomy & Life Processes",
        "question": {
          "en": "Where does gametogenesis occur in the human male and female reproductive organs, respectively?",
          "hi": "पुरुष और स्‍त्री जनन अंगों में, क्रमशः युग्मकजनन (gametogenesis) कहाँ होता है?"
        },
        "options": {
          "en": [
            "In the testes and the fallopian tube",
            "In the urethra and the cervix",
            "In the testes and the ovaries",
            "In the urethra and the ovaries"
          ],
          "hi": [
            "वृषण और अंडाशय में",
            "मूत्रमार्ग और गर्भाशय ग्रीवा में",
            "वृषण और डिम्बवाहिनी नलिका में",
            "मूत्रमार्ग और अंडाशय में"
          ]
        },
        "correctIndex": 2,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option C is the verified correct answer.",
          "keyConcept": "Key Concept: Human Anatomy & Life Processes (General Science)",
          "en": "Correct Answer: Option C (In the testes and the ovaries). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प C (वृषण और डिम्बवाहिनी नलिका में)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 58,
        "shiftQuestionNo": 58,
        "section": "General Science",
        "subject": "General Science",
        "topic": "Elements, Compounds & Reactions",
        "question": {
          "en": "Given below are two statements. Read the statements carefully and select the correct option. Statement I: Mixtures that contain physically distinct parts and have non-uniform compositions are called heterogeneous mixtures. Statement II: Mixtures of sodium chloride and iron filings, salt and sulphur, and oil and water are examples of heterogeneous mixtures.",
          "hi": "नीचे दो कथन दिए गए हैं। कथनों को ध्यानपूर्वक पढ़ि‍ए और सही विकल्प चुनिए। कथन I: मिश्रण जिसमें भौतिक रूप से अलग-अलग भाग होते हैं और असमान संघटन होता है, विषमांग मिश्रण कहलाते हैं। कथन II: सोडियम क्लोराइड और लोहे के बुरादे, नमक और सल्फर, और तेल और जल के मिश्रण विषमांग मिश्रण के उदाहरण हैं।"
        },
        "options": {
          "en": [
            "Both Statements I and II are false.",
            "Statement I is true but Statement II is false.",
            "Statement I is false but Statement II is true.",
            "Both Statements I and II are true."
          ],
          "hi": [
            "कथन I सत्य है लेकिन कथन II असत्य है।",
            "कथन I असत्य है लेकिन कथन II सत्य है।",
            "कथन I और II दोनों सत्य हैं।",
            "कथन I और II दोनों असत्य हैं।"
          ]
        },
        "correctIndex": 3,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option D is the verified correct answer.",
          "keyConcept": "Key Concept: Elements, Compounds & Reactions (General Science)",
          "en": "Correct Answer: Option D (Both Statements I and II are true.). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प D (कथन I और II दोनों असत्य हैं।)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 62,
        "shiftQuestionNo": 62,
        "section": "General Science",
        "subject": "General Science",
        "topic": "Human Anatomy & Life Processes",
        "question": {
          "en": "Which of the following categories includes organisms that break down dead and waste matter?",
          "hi": "निम्नलिखित में से किस वर्ग में वे जीव शामिल हैं जो मृत और अपशिष्ट पदार्थों का विघटन करते हैं?"
        },
        "options": {
          "en": [
            "Producers",
            "Decomposers",
            "Consumers",
            "Herbivores"
          ],
          "hi": [
            "उत्पादक (Producers)",
            "अपघटक (Decomposers)",
            "उपभोक्ता (Consumers)",
            "शाकाहारी (Herbivores)"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option B is the verified correct answer.",
          "keyConcept": "Key Concept: Human Anatomy & Life Processes (General Science)",
          "en": "Correct Answer: Option B (Decomposers). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प B (अपघटक (Decomposers))। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 66,
        "shiftQuestionNo": 66,
        "section": "General Science",
        "subject": "General Science",
        "topic": "Trigonometry",
        "question": {
          "en": "In uniform circular motion, the acceleration is:",
          "hi": "एकसमान वृत्तीय गति में, त्वरण _____ होता है।"
        },
        "options": {
          "en": [
            "Zero",
            "Tangential to the path",
            "Along the radius outward",
            "Along the radius inward"
          ],
          "hi": [
            "त्रिज्या के अनुदिश बाहर की ओर",
            "शून्य",
            "त्रिज्या के अनुदिश अंदर की ओर",
            "पथ के स्पर्शरेखीय"
          ]
        },
        "correctIndex": 3,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option D is the verified correct answer.",
          "keyConcept": "Key Concept: Trigonometry (Mathematics)",
          "en": "Correct Answer: Option D (Along the radius inward). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प D (पथ के स्पर्शरेखीय)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      }
    ]
  },
  {
    "id": "daily-maths-today",
    "title": "Daily Mathematics Shortcuts Quiz",
    "subTitle": "Speed Math, Time-Work, Trigonometry & Mensuration",
    "subject": "Mathematics",
    "questionsCount": 10,
    "durationMins": 10,
    "maxMarks": 10,
    "tag": "TODAY LIVE",
    "tagColor": "teal",
    "attemptsCount": "11,840+",
    "questions": [
      {
        "id": 5,
        "shiftQuestionNo": 5,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Simple & Compound Interest",
        "question": {
          "en": "₹ A person invested 56,500 at a rate of 8% per annum simple interest for 4 years. Find ₹ the amount (in ) that he will receive after 4 years.6675",
          "hi": "एक व्यक्ति ने 4 वर्षों के लिए 8% वार्षिक साधारण ब्याज की दर से ₹56,500 का निवेश किया। 4 वर्षों के बाद उसे प्राप्त होने वाली राशि (₹ में) ज्ञात कीजिए।"
        },
        "options": {
          "en": [
            "74,580",
            "72,580",
            "75,580",
            "73,580"
          ],
          "hi": [
            "74,580",
            "72,580",
            "75,580",
            "73,580"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option A is the verified correct answer.",
          "keyConcept": "Key Concept: Simple & Compound Interest (Mathematics)",
          "en": "Correct Answer: Option A (74,580). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प A (74,580)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 7,
        "shiftQuestionNo": 7,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Trigonometry",
        "question": {
          "en": "If 15 sin y + cos y = √15 sin y, find the value of tan y.",
          "hi": "यदि 15 sin y + cos y = √15 sin y हो, तो tan y का मान ज्ञात कीजिए।"
        },
        "options": {
          "en": [
            "(-15 - √15) / 210",
            "(-16 - √15) / 210",
            "(-15 - √15) / 215",
            "(-15 - √15) / 220"
          ],
          "hi": [
            "(-15 - √15) / 210",
            "(-16 - √15) / 210",
            "(-15 - √15) / 215",
            "(-15 - √15) / 220"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option A is the verified correct answer.",
          "keyConcept": "Key Concept: Trigonometry (Mathematics)",
          "en": "Correct Answer: Option A ((-15 - √15) / 210). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प A ((-15 - √15) / 210)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 9,
        "shiftQuestionNo": 9,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Profit, Loss & Discount",
        "question": {
          "en": "₹ A wholesale fruit merchant purchased a crate of apples for 8,000 and sold it at a 25% ₹ profit. How much profit (in ) did the merchant earn?",
          "hi": "एक थोक फल व्यापारी ने सेबों का एक क्रे ट ₹8,000 में खरीदा और उसे 25% के लाभ पर बेच दिया। व्यापारी को कितना लाभ (₹ में) अर्जित हुआ?"
        },
        "options": {
          "en": [
            "1,600",
            "2,500",
            "3,000",
            "2,000"
          ],
          "hi": [
            "1,600",
            "2,500",
            "3,000",
            "2,000"
          ]
        },
        "correctIndex": 3,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option D is the verified correct answer.",
          "keyConcept": "Key Concept: Profit, Loss & Discount (Mathematics)",
          "en": "Correct Answer: Option D (2,000). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प D (2,000)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 10,
        "shiftQuestionNo": 10,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Trigonometry",
        "question": {
          "en": "The sum of the present ages of Stan and Benedict is 74 years. Four years ago from now, Benedict's age was half of Stan's then age. How old (in years) is Stan at present?",
          "hi": "स्टेन और बेनेडिक्ट की वर्तमान आयु का योगफल 74 वर्ष है। अब से चार वर्ष पूर्व , बेनेडिक्ट की आयु उस समय स्टेन की आयु की आधी थी। वर्तमान में स्टेन की आयु (वर्ष में) ज्ञात कीजिए।"
        },
        "options": {
          "en": [
            "42",
            "48",
            "50",
            "44"
          ],
          "hi": [
            "42",
            "48",
            "50",
            "44"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option B is the verified correct answer.",
          "keyConcept": "Key Concept: Trigonometry (Mathematics)",
          "en": "Correct Answer: Option B (48). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प B (48)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 23,
        "shiftQuestionNo": 23,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Profit, Loss & Discount",
        "question": {
          "en": "₹ A shopkeeper allows a trade discount of 20% on an article with marked price of 5000. He further offers an extra cash discount of 5% on the reduced price for cash payment. What is the final amount to be paid in cash?",
          "hi": "एक दुकानदार ₹5000 अंकित मूल्य वाली वस्तु पर 20% की व्यापारिक छू ट प्रदान करता है। नकद भुगतान करने पर वह घटे हुए मूल्य पर 5% की एक अतिरिक्त नकद छू ट प्रदान करता है। नकद में भुगतान की जाने वाली अंतिम राशि कितनी है?"
        },
        "options": {
          "en": [
            "₹4200",
            "₹4000",
            "₹3500",
            "₹3800"
          ],
          "hi": [
            "₹4200",
            "₹4000",
            "₹3500",
            "₹3800"
          ]
        },
        "correctIndex": 3,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option D is the verified correct answer.",
          "keyConcept": "Key Concept: Profit, Loss & Discount (Mathematics)",
          "en": "Correct Answer: Option D (₹3800). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प D (₹3800)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 26,
        "shiftQuestionNo": 26,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Simple & Compound Interest",
        "question": {
          "en": "A sum is invested in two education savings schemes that both provide 10% compound interest per annum. Scheme A compounds annually, whereas Scheme B compounds half-yearly. After one year, the maturity amount under Scheme B exceeds that of ₹ Scheme A by 12.50. Find the principal amount (in ). ₹",
          "hi": "कोई धनराशि दो शिक्षा बचत योजनाओं में निवेश की जाती है, जिसमें दोनों योजनाएँ 10% वार्षिक दर से चक्रवृद्धि ब्याज प्रदान करती हैं। योजना A में ब्याज वार्षिक रूप से संयोजित होता है, जबकि योजना B में ब्याज अर्धवार्षिक रूप से संयोजित होता है। एक वर्ष के बाद, योजना B के अंतर्गत प्राप्त परिपक्वता राशि, योजना A की परिपक्वता राशि से ₹12.50 अधिक है। मूलधन (₹ में) ज्ञात कीजिए।"
        },
        "options": {
          "en": [
            "5,000",
            "10,000",
            "12,500",
            "2,500"
          ],
          "hi": [
            "5,000",
            "10,000",
            "12,500",
            "2,500"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option A is the verified correct answer.",
          "keyConcept": "Key Concept: Simple & Compound Interest (Mathematics)",
          "en": "Correct Answer: Option A (5,000). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प A (5,000)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 28,
        "shiftQuestionNo": 28,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Geometry & Mensuration",
        "question": {
          "en": "The slant height of a right circular cone is 40 cm and its height is 32 cm. Find the area (in cm2) of its curved surface. (Use π = 3.14)",
          "hi": "एक लंब वृत्तीय शंकु की तिर्यक ऊँ चाई 40 cm है और इसकी ऊँ चाई 32 cm है। इसका वक्र पृष्ठीय क्षेत्रफल (cm2 में) ज्ञात कीजिए। (π = 3.14 का उपयोग कीजिए)"
        },
        "options": {
          "en": [
            "3044.4",
            "3014.4",
            "3034.4",
            "3024.4"
          ],
          "hi": [
            "3044.4",
            "3014.4",
            "3034.4",
            "3024.4"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option B is the verified correct answer.",
          "keyConcept": "Key Concept: Geometry & Mensuration (Mathematics)",
          "en": "Correct Answer: Option B (3014.4). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प B (3014.4)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 30,
        "shiftQuestionNo": 30,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Logical & Analytical Reasoning",
        "question": {
          "en": "A car's radiator should contain a solution of 83% antifreeze. A motorist has 13 litres of 33% antifreeze. How many litres (rounded off to 2 decimal places) of 95% antifreeze liquid should he add to his solution to produce a 83% antifreeze?",
          "hi": "एक कार के रेडिएटर में 83% एंटीफ्रीज विलयन होना चाहिए। एक मोटरचालक के पास 33% एंटीफ्रीज का 13 लीटर विलयन है। 83% एंटीफ्रीज वाला विलयन प्राप्त करने के लिए उसे अपने विलयन में कितने लीटर (दशमलव के दो स्थानों तक पूर्णांकित) 95% एंटीफ्रीज वाला द्रव मिलाना चाहिए?"
        },
        "options": {
          "en": [
            "49.14",
            "54.17",
            "56.14",
            "50.39"
          ],
          "hi": [
            "49.14",
            "54.17",
            "56.14",
            "50.39"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option B is the verified correct answer.",
          "keyConcept": "Key Concept: Logical & Analytical Reasoning (General Intelligence & Reasoning)",
          "en": "Correct Answer: Option B (54.17). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प B (54.17)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 33,
        "shiftQuestionNo": 33,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Logical & Analytical Reasoning",
        "question": {
          "en": "The 7-digit number 33A292B is divisible by 12. What is the minimum value of (A + B)? 1144",
          "hi": "7-अंकीय संख्या 33A292B, 12 से विभाज्य है। (A + B) का न्यूनतम मान कितना होगा?"
        },
        "options": {
          "en": [
            "2",
            "4",
            "3",
            "5"
          ],
          "hi": [
            "2",
            "4",
            "3",
            "5"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option A is the verified correct answer.",
          "keyConcept": "Key Concept: Logical & Analytical Reasoning (General Intelligence & Reasoning)",
          "en": "Correct Answer: Option A (2). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प A (2)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 34,
        "shiftQuestionNo": 34,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Logical & Analytical Reasoning",
        "question": {
          "en": "A tap fills a tank in 7 hours. Another tap empties the full tank in 56 hours. How long (in hours) will it take to fill half of the tank, if the tank is empty initially and both the taps are opened together?1565",
          "hi": "एक नल, किसी टंकी को 7 घंटे में भरता है। दूसरा नल पूरी टंकी को 56 घंटे में खाली करता है। यदि टंकी शुरू में खाली हो और दोनों नल एक साथ खोले जाएं, तो टंकी के आधे भाग को भरने में कितना समय (घंटे में) लगेगा?"
        },
        "options": {
          "en": [
            "5",
            "8",
            "4",
            "9"
          ],
          "hi": [
            "5",
            "8",
            "4",
            "9"
          ]
        },
        "correctIndex": 2,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option C is the verified correct answer.",
          "keyConcept": "Key Concept: Logical & Analytical Reasoning (General Intelligence & Reasoning)",
          "en": "Correct Answer: Option C (4). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प C (4)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      }
    ]
  },
  {
    "id": "daily-reasoning-today",
    "title": "Daily Reasoning Booster Quiz",
    "subTitle": "Puzzles, Coding-Decoding, Syllogisms & Analogy",
    "subject": "Reasoning",
    "questionsCount": 10,
    "durationMins": 10,
    "maxMarks": 10,
    "tag": "TODAY LIVE",
    "tagColor": "purple",
    "attemptsCount": "9,950+",
    "questions": [
      {
        "id": 3,
        "shiftQuestionNo": 3,
        "section": "General Intelligence & Reasoning",
        "subject": "General Intelligence & Reasoning",
        "topic": "Elements, Compounds & Reactions",
        "question": {
          "en": "A, B, C, D, E and F each scored different marks. E was the second lowest scorer. B scored less than F but more than C. D did not score more than E. A did not score less than F. How many people scored less than B?",
          "hi": "A, B, C, D, E के प्राप्तांक से कम लेकिन C से अधिक हैं। D के प्राप्तांक E से अधिक नहीं हैं। A के प्राप्तांक F से कम नहीं हैं। कितने F व्यक्तियों के प्राप्तांक B से कम हैं?"
        },
        "options": {
          "en": [
            "Three",
            "Two",
            "One",
            "Four"
          ],
          "hi": [
            "दो",
            "एक",
            "चार",
            "तीन"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option A is the verified correct answer.",
          "keyConcept": "Key Concept: Elements, Compounds & Reactions (General Science)",
          "en": "Correct Answer: Option A (Three). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प A (दो)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 4,
        "shiftQuestionNo": 4,
        "section": "General Intelligence & Reasoning",
        "subject": "General Intelligence & Reasoning",
        "topic": "Seating Arrangement & Puzzles",
        "question": {
          "en": "In a certain code language, ‘fight your fear’ is coded as ‘pw vq em’ and ‘fear blocks growth’ is coded as ‘hj bk pw’. How is ‘fear’ coded in the given language?",
          "hi": "एक निश्चित कू ट भाषा में, ‘fight your fear’ को ‘pw vq em’ के रूप में कू टबद्ध किया गया है और ‘fear blocks growth’ को ‘hj bk pw’ के रूप में कू टबद्ध किया गया है। दी गई भाषा में ‘fear’ को कै से कू टबद्ध किया जाएगा?"
        },
        "options": {
          "en": [
            "hj",
            "vq",
            "em",
            "pw"
          ],
          "hi": [
            "hjp",
            "em",
            "pw",
            "vq"
          ]
        },
        "correctIndex": 3,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option D is the verified correct answer.",
          "keyConcept": "Key Concept: Seating Arrangement & Puzzles (General Intelligence & Reasoning)",
          "en": "Correct Answer: Option D (pw). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प D (vq)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 6,
        "shiftQuestionNo": 6,
        "section": "General Intelligence & Reasoning",
        "subject": "General Intelligence & Reasoning",
        "topic": "Seating Arrangement & Puzzles",
        "question": {
          "en": "A, B, C, D, E and F live on six different floors of the same building. The lowermost floor in the building is numbered 1, the floor above it is numbered 2 and so on, till the topmost floor is numbered 6. Only three people live between C and F. A lives immediately above F. A lives on an even-numbered floor. C does not live on the lowermost floor. B lives immediately above D. On which floor does E live?",
          "hi": "B, E, G, R, U और V एक ही इमारत के छह अलग-अलग तलों पर रहते हैं। इमारत में सबसे नीचे वाले तल का क्रमांक 1 है उसके ऊपर वाले तल का क्रमांक 2 है और इसी तरह सबसे ऊपर वाले तल का क्रमांक 6 है। E, विषम क्रमांक वाले , किसी तल पर रहता है लेकिन तल क्रमांक 5 पर नहीं रहता है। E और R के तलों के क्रमांकों का योगफल 5 है। R और के बीच के वल 3 व्यक्ति रहते हैं। B, V के ठीक ऊपर वाले तल पर रहता है। R से नीचे कितने व्यक्ति रहते हैं?"
        },
        "options": {
          "en": [
            "Floor number 2",
            "Floor number 6",
            "Floor number 1",
            "Floor number 5"
          ],
          "hi": [
            "4",
            "3",
            "2",
            "1"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option B is the verified correct answer.",
          "keyConcept": "Key Concept: Seating Arrangement & Puzzles (General Intelligence & Reasoning)",
          "en": "Correct Answer: Option B (Floor number 6). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प B (3)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 8,
        "shiftQuestionNo": 8,
        "section": "General Intelligence & Reasoning",
        "subject": "General Intelligence & Reasoning",
        "topic": "Elements, Compounds & Reactions",
        "question": {
          "en": "Based on the English alphabetical order, three of the following four letter-cluster pairs are alike in a certain way and thus form a group. Which letter-cluster pair DOES NOT belong to that group? (Note: The odd one out is not based on the number of consonants/vowels or their position in the letter-cluster.)",
          "hi": "अंग्रेज़ी वर्णमाला क्रम पर आधारित, निम्नलिखित चार अक्षर-समूह युग्मों में से तीन एक निश्चित रूप से समान हैं और इस प्रकार वे एक ग्रुप बनाते हैं। कौन-सा अक्षर-समूह युग्म, उस ग्रुप से संबंधित नहीं है? (नोट: असंगत अक्षर-समूह युग्म, व्यंजनों/स्वरों की संख्या या उनकी स्थिति पर आधारित नहीं है।)"
        },
        "options": {
          "en": [
            "PL – GC",
            "EA – VR",
            "LH – CZ",
            "VR – MI"
          ],
          "hi": [
            "PL – GC",
            "EA – VR",
            "LH – CZ",
            "VR – MI"
          ]
        },
        "correctIndex": 2,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option C is the verified correct answer.",
          "keyConcept": "Key Concept: Elements, Compounds & Reactions (General Science)",
          "en": "Correct Answer: Option C (LH – CZ). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प C (LH – CZ)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 11,
        "shiftQuestionNo": 11,
        "section": "General Intelligence & Reasoning",
        "subject": "General Intelligence & Reasoning",
        "topic": "Coding & Decoding",
        "question": {
          "en": "In this question, a group of numbers/symbols is coded using letter codes as per the codes given below and the conditions which follow. The correct combination of codes following the conditions is your answer. If none of the conditions follow, then the codes for the respective number/symbol are to be followed directly as given in the table. Number/Symbol * ? + # 3 6 5 % @ 9 Code MEFDXZBV P U Conditions – (i) If the first element is a symbol and the last element is a number, interchange the codes for the first and last elements. (ii) If the second and third elements are odd numbers, code the third element as the code of the second element. (iii) If the fourth element is a symbol and the fifth element is a number, code both fourth and fifth elements as ©. How is the following group of number-symbols coded? *?+63",
          "hi": "इस प्रश्न में, संख्याओं/प्रतीकों के समूह को निम्नलिखित कू ट और दी गई शर्तों के अनुसार अक्षर कू ट का उपयोग करके कू टबद्ध किया जाता है। शर्तों का अनुसरण करने वाले कू टों का सही संयोजन ही आपका उत्तर है। यदि एक भी शर्त का अनुसरण नहीं किया जाता है, तो संबंधित संख्या/प्रतीक के लिए कू ट का सीधे उसी प्रकार अनुसरण किया जाना चाहिए जैसा कि तालिका में दिया गया है। संख्या/प्रतीक * ? + # 3 6 5 % @ 9 कू ट MEFDXZBV P U शर्तें – (i) यदि पहला अवयव एक प्रतीक है और अंतिम अवयव एक संख्या है, तो पहले और अंतिम अवयवों के कू ट परस्पर बदल दीजिए। (ii) यदि दूसरा और तीसरा अवयव, विषम संख्याएं हैं, तो तीसरे अवयव को दूसरे अवयव के कू ट के रूप में कू टबद्ध कीजिए। (iii) यदि चौथा अवयव एक प्रतीक है और पांचवां अवयव एक संख्या है, तो चौथे और पांचवें दोनों अवयवों को © के रूप में कू टबद्ध कीजिए। निम्नलिखित संख्‍या-प्रतीक को किस प्रकार कू टबद्ध किया जाएगा? *?+63"
        },
        "options": {
          "en": [
            "MEFZX",
            "MEYDX",
            "XEFZM",
            "PEFDX"
          ],
          "hi": [
            "MEFZX",
            "MEYDX",
            "XEFZM",
            "PEFDX"
          ]
        },
        "correctIndex": 2,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option C is the verified correct answer.",
          "keyConcept": "Key Concept: Coding & Decoding (General Intelligence & Reasoning)",
          "en": "Correct Answer: Option C (XEFZM). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प C (XEFZM)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 12,
        "shiftQuestionNo": 12,
        "section": "General Intelligence & Reasoning",
        "subject": "General Intelligence & Reasoning",
        "topic": "Alphabet & Word Sequence",
        "question": {
          "en": "The position(s) of how many letters will remain unchanged if each letter in the word BLASTED is arranged in the English alphabetical order?",
          "hi": "यदि शब्द BLASTED के प्रत्येक अक्षर को अंग्रेजी वर्णमाला क्रम में व्यवस्थित किया जाए, तो कितने अक्षरों का स्थान अपरिवर्तित रहेगा?"
        },
        "options": {
          "en": [
            "One",
            "None",
            "Two",
            "Three"
          ],
          "hi": [
            "एक का भी नहीं",
            "दो",
            "तीन",
            "एक"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option B is the verified correct answer.",
          "keyConcept": "Key Concept: Alphabet & Word Sequence (General Intelligence & Reasoning)",
          "en": "Correct Answer: Option B (None). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प B (दो)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 13,
        "shiftQuestionNo": 13,
        "section": "General Intelligence & Reasoning",
        "subject": "General Intelligence & Reasoning",
        "topic": "Trigonometry",
        "question": {
          "en": "If ‘A’ stands for ‘÷’, ‘B’ stands for ‘×’, ‘C’ stands for ‘+’ and ‘D’ stands for ‘−’, what will come in place of the question mark (?) in the following equation? 2 D 19 C 48 A 27 B 45 = ?",
          "hi": "यदि ‘A’ का अर्थ ‘÷’ है, ‘B’ का अर्थ ‘×’ है, ‘C’ का अर्थ ‘+’ है और ‘D’ का अर्थ ‘−’ है, तो निम्नलिखित समीकरण में प्रश्न- चिह्न (?) के स्थान पर क्या आएगा? 2 D 19 C 48 A 27 B 45 = ?"
        },
        "options": {
          "en": [
            "63",
            "61",
            "65",
            "64"
          ],
          "hi": [
            "63",
            "61",
            "65",
            "64"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option A is the verified correct answer.",
          "keyConcept": "Key Concept: Trigonometry (Mathematics)",
          "en": "Correct Answer: Option A (63). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प A (63)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 14,
        "shiftQuestionNo": 14,
        "section": "General Intelligence & Reasoning",
        "subject": "General Intelligence & Reasoning",
        "topic": "Series & Analogy",
        "question": {
          "en": "Which of the following letter-number clusters will replace the question mark (?) in the given series to make it logically complete? QLH36 PKG47 OJF58 NIE69 ?",
          "hi": "दी गई श्रृंखला को तार्कि क रूप से पूर्ण बनाने के लिए, निम्नलिखित में से कौन-सा अक्षर-संख्या समूह प्रश्न-चिह्न (?) के स्थान पर आएगा? QLH36 PKG47 OJF58 NIE69 ?"
        },
        "options": {
          "en": [
            "MHD80",
            "MHD81",
            "MGD81",
            "MGD80"
          ],
          "hi": [
            "MHD80",
            "MHD81",
            "MGD81",
            "MGD80"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option A is the verified correct answer.",
          "keyConcept": "Key Concept: Series & Analogy (General Intelligence & Reasoning)",
          "en": "Correct Answer: Option A (MHD80). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प A (MHD80)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 15,
        "shiftQuestionNo": 15,
        "section": "General Intelligence & Reasoning",
        "subject": "General Intelligence & Reasoning",
        "topic": "Logical & Analytical Reasoning",
        "question": {
          "en": "Vanraj is three times as old as his son, and his daughter is 3 years younger than the son. If the sum of the ages of these three people 3 years ago was 123 years, then Vanraj's present age (in years) is:",
          "hi": "वनराज की आयु उसके पुत्र की आयु की तीन गुनी है, और उसकी पुत्री, उसके पुत्र से 3 वर्ष छोटी है। यदि 3 वर्ष पूर्व इन तीनों व्यक्तियों की आयु का योगफल 123 वर्ष था, तो वनराज की वर्तमान आयु (वर्ष में) ज्ञात कीजिए।"
        },
        "options": {
          "en": [
            "81",
            "78",
            "48",
            "41"
          ],
          "hi": [
            "81",
            "78",
            "48",
            "41"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option A is the verified correct answer.",
          "keyConcept": "Key Concept: Logical & Analytical Reasoning (General Intelligence & Reasoning)",
          "en": "Correct Answer: Option A (81). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प A (81)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 17,
        "shiftQuestionNo": 17,
        "section": "General Intelligence & Reasoning",
        "subject": "General Intelligence & Reasoning",
        "topic": "Arithmetic & Numerical Ability",
        "question": {
          "en": "11 is related to 120 following a certain logic. Following the same logic, 12 is related to 143. which of the following is 8 related, following the same logic? (NOTE : Operations should be performed on the whole numbers, without breaking down the numbers into its constituent digits. E.g. 13 – Operations on 13 such as adding / subtracting /multiplying etc. to 13 can be performed. Breaking down 13 into 1 and 3 and then performing mathematical operations on 1 and 3 is not allowed)",
          "hi": "किसी निश्चित तर्क के अनुसार, 11 का संबंध 120 से है। उसी तर्क के अनुसार, 12 का संबंध 143 से है। समान तर्क का अनुसरण हुए, 8 का संबंध निम्‍नलिखित में से किससे है? (नोट: संख्याओं को उनके घटक अंकों में तोड़े बिना, पूर्ण संख्याओं पर संक्रियाएं की जानी चाहिए। उदाहरण के लिए 13 लीजिए, 13 पर संक्रियाएं जैसे कि 13 में जोड़ ना / घटाना / गुणा करना आदि किया जा सकता है। 13 को 1 और 3 में तोड़ ना तथा फिर 1 और 3 पर गणितीय संक्रियाएं करने की अनुमति नहीं है।)"
        },
        "options": {
          "en": [
            "63",
            "64",
            "65",
            "68"
          ],
          "hi": [
            "63",
            "64",
            "65",
            "68"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option A is the verified correct answer.",
          "keyConcept": "Key Concept: Arithmetic & Numerical Ability (Mathematics)",
          "en": "Correct Answer: Option A (63). Verified by Railway Recruitment Board official answer key.",
          "hi": "सही उत्तर: विकल्प A (63)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      }
    ]
  },
  {
    "id": "daily-ga-today",
    "title": "Daily Railway GK & Current Affairs",
    "subTitle": "Indian Railways, Science Tech, Sports & Static GK",
    "subject": "General Awareness",
    "questionsCount": 10,
    "durationMins": 10,
    "maxMarks": 10,
    "tag": "TODAY LIVE",
    "tagColor": "amber",
    "attemptsCount": "12,120+",
    "questions": [
      {
        "id": 15,
        "shiftQuestionNo": 15,
        "section": "General Awareness",
        "subject": "General Awareness & Current Affairs",
        "topic": "General Awareness & Current Affairs (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "Which of the following scenarios best demonstrates the conversion of chemical energy to mechanical energy?",
          "hi": "निम्नलिखित में से कौन-सा परिदृश्य, रासायनिक ऊर्जा के यांत्रिक ऊर्जा में रूपांतरण को सटीक रूप से प्रदर्शित करता है?"
        },
        "options": {
          "en": [
            "A flashlight turns on after inserting new batteries",
            "A stone falls off a table to the ground",
            "A stretched rubber band snaps back to its original shape",
            "A runner uses stored energy from food to sprint forward"
          ],
          "hi": [
            "एक तानित रबर बैंड वापस अपनी मूल आकृ ति में आ जाता है।",
            "नई बैटरी डालने के बाद टॉर्च चालू हो जाती है।",
            "एक पत्थर मेज से जमीन पर गिर जाता है।",
            "एक धावक आगे की ओर तेज दौड़ने के लिए भोजन से प्राप्त संचित ऊर्जा का उपयोग करता है।"
          ]
        },
        "correctIndex": 3,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option D is the verified correct answer.",
          "keyConcept": "General Awareness & Current Affairs • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option D (A runner uses stored energy from food to sprint forward). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प D (एक धावक आगे की ओर तेज दौड़ने के लिए भोजन से प्राप्त संचित ऊर्जा का उपयोग करता है।)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 27,
        "shiftQuestionNo": 27,
        "section": "General Awareness",
        "subject": "General Awareness & Current Affairs",
        "topic": "General Awareness & Current Affairs (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "An engineer is tasked with creating the front view of a mechanical part. The part has a rectangular base with a vertical\n circular hole passing through it and a triangular prism attached on top. Which of the following best describes what will be\n visible in the front view?",
          "hi": "किसी इंजीनियर को एक यांत्रिक पुर्जे का फ्रं ट व्यू (front view) बनाने का कार्य सौंपा गया है। पुर्जे का आधार आयताकार है, जिसके बीच से\n एक ऊर्ध्वाधर वृत्तीय छिद्र गुजरता है, और उसके ऊपर एक त्रिकोणीय प्रिज्म संलग्न है। नीचे दिए गए विकल्पों में से कौन-सा विकल्प सर्वोत्‍तम\n रूप से बताता है कि फ्रं ट व्यू में क्या दिखाई देगा?"
        },
        "options": {
          "en": [
            "Only the rectangular base outline will be visible in the front view drawing",
            "The outline of rectangular base and triangular prism will be visible but hole is not shown",
            "The outline of triangular prism and circular hole will be visible in front view only",
            "Only the triangular prism will be clearly visible in the front view drawing"
          ],
          "hi": [
            "फ्रं ट व्यू ड्राइंग पर केवल त्रिभुजाकार प्रिज्म ही स्पष्ट रूप से दृश्यमान होगा",
            "आयताकार आधार और त्रिकोणीय प्रिज्म की आउटलाइन दृश्यमान होगी, लेकिन छिद्र दृश्यमान नहीं होगा",
            "फ्रं ट व्यू ड्राइंग पर केवल आयताकार आधार की आउटलाइन दृश्यमान होगी",
            "केवल फ्रं ट व्यू पर ही त्रिकोणीय प्रिज्म और वृत्तीय छिद्र की आउटलाइन दृश्यमान होगी"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option B is the verified correct answer.",
          "keyConcept": "General Awareness & Current Affairs • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option B (The outline of rectangular base and triangular prism will be visible but hole is not shown). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प B (आयताकार आधार और त्रिकोणीय प्रिज्म की आउटलाइन दृश्यमान होगी, लेकिन छिद्र दृश्यमान नहीं होगा)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 29,
        "shiftQuestionNo": 29,
        "section": "General Awareness",
        "subject": "General Awareness & Current Affairs",
        "topic": "General Awareness & Current Affairs (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "If (x + 1/x) = 3, find the value of (x³ + 1/x³).",
          "hi": "यदि (x + 1/x) = 3 है, तो (x³ + 1/x³) का मान ज्ञात कीजिए।"
        },
        "options": {
          "en": [
            "20",
            "16",
            "18",
            "15"
          ],
          "hi": [
            "20",
            "15",
            "18",
            "16"
          ]
        },
        "correctIndex": 2,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option C is the verified correct answer.",
          "keyConcept": "General Awareness & Current Affairs • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option C (18). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प C (18)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 35,
        "shiftQuestionNo": 35,
        "section": "General Awareness",
        "subject": "General Awareness & Current Affairs",
        "topic": "General Awareness & Current Affairs (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "If a scooter travels at a constant speed of 25 km per hour, how far will it travel in 4 hours?",
          "hi": "यदि एक स्कू टर 25 km प्रति घंटे की नियत चाल से यात्रा करता है, तो वह 4 घंटे में कितनी दूरी तय करेगा?"
        },
        "options": {
          "en": [
            "120 km",
            "100 km",
            "75 km",
            "80 km"
          ],
          "hi": [
            "80 km",
            "100 km",
            "75 km",
            "120 km"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option B is the verified correct answer.",
          "keyConcept": "General Awareness & Current Affairs • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option B (100 km). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प B (100 km)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 45,
        "shiftQuestionNo": 45,
        "section": "General Awareness",
        "subject": "General Awareness & Current Affairs",
        "topic": "General Awareness & Current Affairs (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "Seven boxes, P, Q, S, T, U, V, and W, are kept one over the other, but not necessarily in the same order. Only three boxes are\n kept above S. Exactly one box is kept between T and S. Exactly three boxes are kept between T and U, and U is kept\n somewhere above S. V is kept immediately below U. W is kept at one of the places above P. Q is not kept immediately above\n or below T. Based on the given information, which box is kept at the lowermost position?",
          "hi": "सात बॉक्स, P, Q, S, T, U, V, और W, एक के ऊपर एक रखे गए हैं, लेकिन जरूरी नहीं कि वे इसी क्रम में रखे गए हों। S के ऊपर केवल तीन\n बॉक्स रखे गए हैं। T और S के बीच ठीक एक बॉक्स रखा गया है। T और U के बीच ठीक तीन बॉक्स रखे गए हैं, और U को S के ऊपर किसी\n स्थान पर रखा गया है। V को U के ठीक नीचे रखा गया है। W को P के ऊपर किसी स्थान पर रखा गया है। Q को T के ठीक ऊपर या नीचे नहीं\n रखा गया है। दी गई जानकारी के आधार पर, किस बॉक्स को सबसे नीचे रखा गया है?"
        },
        "options": {
          "en": [
            "V",
            "S",
            "P",
            "Q"
          ],
          "hi": [
            "V",
            "S",
            "Q",
            "P"
          ]
        },
        "correctIndex": 2,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option C is the verified correct answer.",
          "keyConcept": "General Awareness & Current Affairs • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option C (P). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प C (Q)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 51,
        "shiftQuestionNo": 51,
        "section": "General Awareness",
        "subject": "General Awareness & Current Affairs",
        "topic": "General Awareness & Current Affairs (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "Find the LCM of 72, 78, and 90.",
          "hi": "72, 78 और 90 का LCM ज्ञात कीजिए।"
        },
        "options": {
          "en": [
            "4250",
            "4680",
            "4280",
            "4120"
          ],
          "hi": [
            "4250",
            "4120",
            "4680",
            "4280"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option B is the verified correct answer.",
          "keyConcept": "General Awareness & Current Affairs • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option B (4680). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प B (4120)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 52,
        "shiftQuestionNo": 52,
        "section": "General Awareness",
        "subject": "General Awareness & Current Affairs",
        "topic": "General Awareness & Current Affairs (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "If ‘A’ stands for ‘+’, ‘B’ stands for ‘−’, ‘C’ stands for ‘×’ and ‘D’ stands for ‘÷’, then what will come in place of the question\n mark (?) in the following equation?\n 28 A 16 C 3 B 12 D 4 = ?",
          "hi": "यदि ‘A’ का अर्थ ‘+’ है, ‘B’ का अर्थ ‘−’ है, ‘C’ का अर्थ ‘×’ है तथा ‘D’ का अर्थ ‘÷’ है, तो निम्नलिखित समीकरण में प्रश्न-चिह्न (?) के स्थान\n पर क्या आएगा?\n\n 28 A 16 C 3 B 12 D 4 = ?"
        },
        "options": {
          "en": [
            "72",
            "73",
            "70",
            "71"
          ],
          "hi": [
            "71",
            "70",
            "73",
            "72"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option B is the verified correct answer.",
          "keyConcept": "General Awareness & Current Affairs • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option B (73). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प B (70)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 56,
        "shiftQuestionNo": 56,
        "section": "General Awareness",
        "subject": "General Awareness & Current Affairs",
        "topic": "General Awareness & Current Affairs (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "A tangent PQ at a point P of a circle of radius 5 cm meets a line through the center O at a point Q such that OQ = 12 cm. What is the length of PQ?",
          "hi": "5 cm त्रिज्या वाले वृत्त के बिंदु P पर एक स्पर्श रेखा PQ, केंद्र O से होकर जाने वाली एक रेखा से बिंदु Q पर इस प्रकार मिलती है कि OQ = 12 cm है। PQ की लंबाई कितनी है?"
        },
        "options": {
          "en": [
            "√117 cm",
            "√119 cm",
            "√97 cm",
            "√107 cm"
          ],
          "hi": [
            "√117 cm",
            "√119 cm",
            "√97 cm",
            "√107 cm"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option B is the verified correct answer.",
          "keyConcept": "General Awareness & Current Affairs • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option B (√119 cm). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प B (√119 cm)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 59,
        "shiftQuestionNo": 59,
        "section": "General Awareness",
        "subject": "General Awareness & Current Affairs",
        "topic": "General Awareness & Current Affairs (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "If ‘A’ stands for ‘÷’, ‘B’ stands for ‘×’, ‘C’ stands for ‘+’ and ‘D’ stands for ‘−’, what will come in place of the question mark ‘?’\n in the following equation?\n 14 A 30 B 45 C 15 D 9 = ?",
          "hi": "यदि ‘A’ का अर्थ ‘÷’ है, ‘B’ का अर्थ ‘×’ है, ‘C’ का अर्थ ‘+’ है और ‘D’ का अर्थ ‘−’ है, तो निम्नलिखित समीकरण में प्रश्नवाचक चिह्न (‘?’) के\n स्थान पर क्या आएगा?\n\n 14 A 30 B 45 C 15 D 9 = ?"
        },
        "options": {
          "en": [
            "27",
            "29",
            "25",
            "28"
          ],
          "hi": [
            "28",
            "29",
            "27",
            "25"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option A is the verified correct answer.",
          "keyConcept": "General Awareness & Current Affairs • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option A (27). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प A (28)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 61,
        "shiftQuestionNo": 61,
        "section": "General Awareness",
        "subject": "General Awareness & Current Affairs",
        "topic": "General Awareness & Current Affairs (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "A conical tent has a base radius of 14 m and a height of 48 m. How many cubic meters of air can it hold? (Use π = )",
          "hi": "एक शंक्वाकार तंबू के आधार की त्रिज्या 14 m और ऊं चाई 48 m है। यह कितनी घन मीटर वायु धारण कर सकता है? (π = का उपयोग\n करें)"
        },
        "options": {
          "en": [
            "8956",
            "9856",
            "9865",
            "9568"
          ],
          "hi": [
            "9568",
            "9856",
            "8956",
            "9865"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option B is the verified correct answer.",
          "keyConcept": "General Awareness & Current Affairs • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option B (9856). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प B (9856)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      }
    ]
  },
  {
    "id": "daily-bse-today",
    "title": "Daily ALP CBT-2 BS&E Special Quiz",
    "subTitle": "Heat & Temp, Work-Power-Energy, Engineering Drawing & Levers",
    "subject": "Basic Science & Engg",
    "questionsCount": 10,
    "durationMins": 10,
    "maxMarks": 10,
    "tag": "CBT-2 SPECIAL",
    "tagColor": "rose",
    "attemptsCount": "8,730+",
    "questions": [
      {
        "id": 2,
        "shiftQuestionNo": 2,
        "section": "Basic Science & Engineering",
        "subject": "Basic Science & Engineering",
        "topic": "Basic Science & Engineering (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "Which feature is a requirement of the BIS drawing standard in engineering drawings?",
          "hi": "निम्नलिखित में से कौन-सा अभिलक्षण, इंजीनियरिंग ड्राइंग में BIS ड्राइंग मानक की आवश्यकता है?"
        },
        "options": {
          "en": [
            "Freehand sketches without scale",
            "Margin lines of random width",
            "Title block with specific information",
            "Use of colored pencils for clarity"
          ],
          "hi": [
            "बिना पैमाने के मुक्तहस्त रेखाचित्र (Freehand sketches)",
            "स्पष्टता (clarity) के लिए रंगीन पेंसिलों का उपयोग",
            "विशिष्ट जानकारी वाला शीर्षक ब्लॉक (Title block)",
            "यादृच्छिक चौड़ाई की सीमा रेखाएं (Margin lines)"
          ]
        },
        "correctIndex": 2,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option C is the verified correct answer.",
          "keyConcept": "Basic Science & Engineering • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option C (Title block with specific information). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प C (विशिष्ट जानकारी वाला शीर्षक ब्लॉक (Title block))। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 5,
        "shiftQuestionNo": 5,
        "section": "Basic Science & Engineering",
        "subject": "Basic Science & Engineering",
        "topic": "Basic Science & Engineering (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "Which property of a fuse wire ensures it melts quickly when excess current flows?",
          "hi": "फ्यूज तार का कौन-सा गुणधर्म यह सुनिश्चित करता है कि अतिरिक्त धारा प्रवाहित होने पर यह शीघ्र पिघल जाए?"
        },
        "options": {
          "en": [
            "High electrical resistance",
            "High melting point",
            "Thick wire",
            "Low melting point"
          ],
          "hi": [
            "उच्च गलनांक",
            "निम्न गलनांक",
            "उच्च विद्युत प्रतिरोध",
            "मोटा तार"
          ]
        },
        "correctIndex": 3,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option D is the verified correct answer.",
          "keyConcept": "Basic Science & Engineering • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option D (Low melting point). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प D (मोटा तार)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 6,
        "shiftQuestionNo": 6,
        "section": "Basic Science & Engineering",
        "subject": "Basic Science & Engineering",
        "topic": "Basic Science & Engineering (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "There are two types of silver–copper alloys. The first alloy contains 93 (1/3)% silver, while the second alloy contains 86 (2/3)% silver. Find the amount of the first alloy that should be mixed with some quantity of the second alloy to obtain a 100 kg mixture containing 90% silver.",
          "hi": "चाँदी-ताँबे की दो प्रकार की मिश्रधातुएँ हैं। पहली मिश्रधातु में 93 (1/3)% चाँदी है, जबकि दूसरी मिश्रधातु में 86 (2/3)% चाँदी है। पहली मिश्रधातु की वह मात्रा ज्ञात कीजिए जिसे दूसरी मिश्रधातु की कुछ मात्रा के साथ मिलाने पर 90% चाँदी वाला 100 kg मिश्रण प्राप्त हो।"
        },
        "options": {
          "en": [
            "48 kg",
            "52 kg",
            "50 kg",
            "45 kg"
          ],
          "hi": [
            "48 kg",
            "52 kg",
            "50 kg",
            "45 kg"
          ]
        },
        "correctIndex": 2,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option C is the verified correct answer.",
          "keyConcept": "Basic Science & Engineering • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option C (50 kg). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प C (50 kg)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 8,
        "shiftQuestionNo": 8,
        "section": "Basic Science & Engineering",
        "subject": "Basic Science & Engineering",
        "topic": "Basic Science & Engineering (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "A car travels on a highway, and its odometer records a reading of 180 km at 8:00 am and 240 km at 9:30 am. Based on this\n information, which statement best describes the car's average speed during this interval?",
          "hi": "एक कार राजमार्ग पर चल रही है और उसका ओडोमीटर 8:00 am पर 180 km और 9:30 am पर 240 km रीडिंग रिकॉर्ड करता है। इस\n जानकारी के आधार पर, कौन-सा कथन इस अंतराल के दौरान कार की औसत चाल का सबसे सटीक वर्णन करता है?"
        },
        "options": {
          "en": [
            "The car's average speed is 240 km per hour since that was the odometer reading at 9:30 am.",
            "The car's average speed is 60 km per hour based only on the change in odometer readings.",
            "The car's average speed is 40 km per hour as calculated from the odometer readings and time interval.",
            "The car's average speed is 180 km per hour since that was the odometer reading at 8:00 am."
          ],
          "hi": [
            "कार की औसत चाल 240 km प्रति घंटा है क्योंकि 9:30 am पर ओडोमीटर पर यही रीडिंग थी।",
            "कार की औसत चाल 180 km प्रति घंटा है क्योंकि 8:00 am पर ओडोमीटर पर यही रीडिंग थी।",
            "कार की औसत चाल 60 km प्रति घंटा है, यह केवल ओडोमीटर रीडिंग में हुए परिवर्तन पर आधारित है।",
            "कार की औसत चाल 40 km प्रति घंटा है, जिसकी गणना ओडोमीटर रीडिंग और समय अंतराल के आधार पर की जाती है।"
          ]
        },
        "correctIndex": 2,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option C is the verified correct answer.",
          "keyConcept": "Basic Science & Engineering • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option C (The car's average speed is 40 km per hour as calculated from the odometer readings and time interval.). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प C (कार की औसत चाल 60 km प्रति घंटा है, यह केवल ओडोमीटर रीडिंग में हुए परिवर्तन पर आधारित है।)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 9,
        "shiftQuestionNo": 9,
        "section": "Basic Science & Engineering",
        "subject": "Basic Science & Engineering",
        "topic": "Basic Science & Engineering (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "A cyclist covers 120 meters in 16 seconds on a straight road, then immediately covers 180 meters in 24 seconds on a similar\n road segment. What is the average speed of the cyclist during the entire journey?",
          "hi": "एक साइकिल चालक एक सीधी सड़क पर 16 सेकं ड में 120 मीटर की दूरी तय करता है, फिर तुरंत एक समान सड़क खंड पर 24 सेकं ड में 180\n मीटर की दूरी तय करता है। संपूर्ण यात्रा के दौरान साइकिल चालक की औसत चाल क्या है?"
        },
        "options": {
          "en": [
            "7.5 meters per second",
            "7.0 meters per second",
            "6.5 meters per second",
            "8.0 meters per second"
          ],
          "hi": [
            "8.0 मीटर प्रति सेकं ड",
            "7.0 मीटर प्रति सेकं ड",
            "6.5 मीटर प्रति सेकं ड",
            "7.5 मीटर प्रति सेकं ड"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option A is the verified correct answer.",
          "keyConcept": "Basic Science & Engineering • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option A (7.5 meters per second). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प A (8.0 मीटर प्रति सेकं ड)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 10,
        "shiftQuestionNo": 10,
        "section": "Basic Science & Engineering",
        "subject": "Basic Science & Engineering",
        "topic": "Basic Science & Engineering (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "What do touch gestures in Microsoft Windows allow users to do?",
          "hi": "माइक्रोसॉफ्ट विंडोज (Microsoft Windows) में टच जेस्चर यूजर्स को क्या करने की सुविधा देते है?"
        },
        "options": {
          "en": [
            "Type faster on the keyboard",
            "Connect external devices",
            "Perform actions using finger movements",
            "Increase screen brightness"
          ],
          "hi": [
            "बाह्य डिवाइस को कनेक्ट करने",
            "कीबोर्ड पर तेजी से टाइप करने",
            "स्क्रीन की ब्राइटनेस बढ़ाने",
            "उंगलियों के गतिविधि का उपयोग करके क्रियाएं करने"
          ]
        },
        "correctIndex": 2,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option C is the verified correct answer.",
          "keyConcept": "Basic Science & Engineering • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option C (Perform actions using finger movements). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प C (स्क्रीन की ब्राइटनेस बढ़ाने)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 11,
        "shiftQuestionNo": 11,
        "section": "Basic Science & Engineering",
        "subject": "Basic Science & Engineering",
        "topic": "Basic Science & Engineering (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "Which of the following is both, an input and output device?",
          "hi": "निम्नलिखित में से कौन-सा, इनपुट और आउटपुट डिवाइस दोनों है?"
        },
        "options": {
          "en": [
            "Keyboard",
            "Touchscreen monitor",
            "Projector",
            "Printer"
          ],
          "hi": [
            "टचस्क्रीन मॉनिटर",
            "प्रिंटर",
            "प्रोजेक्टर",
            "कीबोर्ड"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option B is the verified correct answer.",
          "keyConcept": "Basic Science & Engineering • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option B (Touchscreen monitor). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प B (प्रिंटर)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 12,
        "shiftQuestionNo": 12,
        "section": "Basic Science & Engineering",
        "subject": "Basic Science & Engineering",
        "topic": "Basic Science & Engineering (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "In third angle projection, where is the object placed relative to the plane of projection?",
          "hi": "तृतीय कोणीय प्रक्षेपण (Third Angle Projection) में, वस्तु (object) को प्रक्षेप तल के सापेक्ष कहाँ रखा जाता है?"
        },
        "options": {
          "en": [
            "The object is placed in the third quadrant",
            "The object is placed in the second quadrant",
            "The object is placed in the first quadrant",
            "The object is placed in the fourth quadrant"
          ],
          "hi": [
            "वस्तु को तृतीय चतुर्थांश में रखा जाता है",
            "वस्तु को द्वितीय चतुर्थांश में रखा जाता है",
            "वस्तु को प्रथम चतुर्थांश में रखा जाता है",
            "वस्तु को चतुर्थ चतुर्थांश में रखा जाता है"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option A is the verified correct answer.",
          "keyConcept": "Basic Science & Engineering • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option A (The object is placed in the third quadrant). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प A (वस्तु को तृतीय चतुर्थांश में रखा जाता है)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 13,
        "shiftQuestionNo": 13,
        "section": "Basic Science & Engineering",
        "subject": "Basic Science & Engineering",
        "topic": "Basic Science & Engineering (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "An engineer uses fault tree analysis to assess a machine-related injury in a factory. Which step should be taken first\n according to standard procedure?",
          "hi": "एक इंजीनियर, कारखाने में मशीन से संबंधित क्षति का आकलन करने के लिए भ्रंश वृक्ष विश्लेषण (fault tree analysis) का उपयोग करता\n है। मानक प्रक्रिया के अनुसार सर्वप्रथम कौन-सा कदम उठाया जाना चाहिए?"
        },
        "options": {
          "en": [
            "Establish preventive measures to control risks",
            "List all possible causes of failures",
            "Validate the analysis using workplace data",
            "Define the top event representing the injury"
          ],
          "hi": [
            "जोखिमों को नियंत्रित करने के लिए निवारक उपाय स्थापित करना",
            "कार्यस्थल डेटा का उपयोग करके विश्लेषण को मान्य करना",
            "क्षति का कारण बनने वाली शीर्ष घटना को परिभाषित करना",
            "विफलताओं के सभी संभावित कारणों को सूचीबद्ध करना"
          ]
        },
        "correctIndex": 3,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option D is the verified correct answer.",
          "keyConcept": "Basic Science & Engineering • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option D (Define the top event representing the injury). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प D (विफलताओं के सभी संभावित कारणों को सूचीबद्ध करना)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 14,
        "shiftQuestionNo": 14,
        "section": "Basic Science & Engineering",
        "subject": "Basic Science & Engineering",
        "topic": "Basic Science & Engineering (28 Jul 2026 Shift 1 • CBT-2 Part A)",
        "question": {
          "en": "In a certain code language,\n A + B means ‘A is the mother of B’,\n A − B means ‘A is the brother of B’,\n A × B means ‘A is the wife of B’ and\n A % B means ‘A is the father of B’.\n How is Shreya related to Mahak if ‘Shreya + Dev − Taran × Harshit % Mahak’?",
          "hi": "एक निश्चित कू ट भाषा में,\n A + B का अर्थ है कि, ‘A, B की माता है’,\n A − B का अर्थ है कि, ‘A, B का भाई है’,\n A × B का अर्थ है कि, ‘A, B की पत्नी है’ और\n A % B का अर्थ है कि, ‘A, B का पिता है’।\n\n\n\n\n \n यदि ‘श्रेया + देव − तरण × हर्षित % महक’ है, तो श्रेया का महक से क्या संबंध है?"
        },
        "options": {
          "en": [
            "Father's sister",
            "Mother's sister",
            "Father's mother",
            "Mother's mother"
          ],
          "hi": [
            "पिता की माता",
            "पिता की बहन",
            "माता की बहन",
            "माता की माता"
          ]
        },
        "correctIndex": 3,
        "solution": {
          "approach": "Official RRB ALP CBT-2 Part A Answer Key: Option D is the verified correct answer.",
          "keyConcept": "Basic Science & Engineering • CEN 01/2025 CBT-2 Part A (28 Jul 2026 Shift 1)",
          "en": "Correct Answer: Option D (Mother's mother). Verified by Railway Recruitment Board official CBT-2 answer key.",
          "hi": "सही उत्तर: विकल्प D (माता की माता)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक CBT-2 उत्तर कुंजी द्वारा प्रमाणित।"
        }
      }
    ]
  },
  {
    "id": "daily-science-archive-1",
    "title": "Yesterday Science Speed Quiz (Day -1)",
    "subTitle": "Electricity & Magnetism, Periodic Table & Optics",
    "subject": "General Science",
    "questionsCount": 10,
    "durationMins": 10,
    "maxMarks": 10,
    "tag": "ARCHIVE",
    "tagColor": "slate",
    "attemptsCount": "18,500+",
    "questions": [
      {
        "id": 8,
        "shiftQuestionNo": 8,
        "section": "General Science",
        "subject": "General Science & Current Affairs",
        "topic": "General Science - Shift 2",
        "question": {
          "en": "If an epithelial tissue is damaged and the underlying tissues become exposed, what is a likely immediate consequence?",
          "hi": "यदि उपकला ऊतक क्षतिग्रस्त हो जाए और अधःस्थ ऊतक (underlying tissues) अनावृत हो जाएं, तो इसका संभावित तत्कालिक परिणाम क्या होगा?"
        },
        "options": {
          "en": [
            "Increased secretion of hormones",
            "Increased risk of germ entry and infection",
            "Immediate healing of damaged tissue",
            "Enhanced absorption of substances"
          ],
          "hi": [
            "पदार्थों का वर्धित अवशोषण",
            "रोगाणुओं के प्रवेश और संक्रमण का अधिक जोखिम",
            "हार्मोन का अधिक स्राव",
            "क्षतिग्रस्त ऊतक का तत्काल विरोहण"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option B is the verified correct answer.",
          "keyConcept": "General Science (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option B (Increased risk of germ entry and infection). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प B (रोगाणुओं के प्रवेश और संक्रमण का अधिक जोखिम)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 19,
        "shiftQuestionNo": 19,
        "section": "General Science",
        "subject": "General Science & Current Affairs",
        "topic": "General Science - Shift 2",
        "question": {
          "en": "The species name in binomial nomenclature indicates a group of organisms capable of ______ and producing offspring.",
          "hi": "द्विपद नामपद्धति में प्रजातियों का नाम ऐसे जीव समूहों को इंगित करता है, जो _____________ संतान उत्पन्न करने में सक्षम होते हैं।"
        },
        "options": {
          "en": [
            "competing",
            "hibernating",
            "migrating",
            "interbreeding"
          ],
          "hi": [
            "शीत निष्क्रिय होकर",
            "प्रवास करके",
            "अंतःप्रजनन करके",
            "प्रतिस्पर्धा करके"
          ]
        },
        "correctIndex": 3,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option D is the verified correct answer.",
          "keyConcept": "General Science (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option D (interbreeding). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प D (प्रतिस्पर्धा करके)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 23,
        "shiftQuestionNo": 23,
        "section": "General Science",
        "subject": "General Science & Current Affairs",
        "topic": "General Science - Shift 2",
        "question": {
          "en": "Why might a classroom with bare walls and a tiled floor have more reverberation compared to one with carpets and curtains?",
          "hi": "कालीनों और पर्दों वाले कक्षा-कक्ष की तुलना में नंगी दीवारों और टाइल वाले फर्श वाले कक्षा-कक्ष में अधिक अनुरणन (reverberation) क्यों हो सकता है?"
        },
        "options": {
          "en": [
            "Thicker walls trap more sound, causing echoes",
            "Hard surfaces reflect more sound, increasing reverberation",
            "Larger rooms always cause more reverberation",
            "Student noise is amplified by the room"
          ],
          "hi": [
            "मोटी दीवारें अधिक ध्वनि को रोकती हैं जिससे प्रतिध्वनि उत्पन्न होती है",
            "कठोर सतहें अधिक ध्वनि परावर्तित करती हैं, जिससे अनुरणन बढ़ जाता है",
            "बड़े कमरे हमेशा अधिक अनुरणन उत्पन्न करते हैं",
            "कमरे द्वारा विद्यार्थियों का शोर बढ़ जाता है"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option B is the verified correct answer.",
          "keyConcept": "General Science (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option B (Hard surfaces reflect more sound, increasing reverberation).",
          "hi": "सही उत्तर: विकल्प B (कठोर सतहें अधिक ध्वनि परावर्तित करती हैं, जिससे अनुरणन बढ़ जाता है)।"
        }
      },
      {
        "id": 24,
        "shiftQuestionNo": 24,
        "section": "General Science",
        "subject": "General Science & Current Affairs",
        "topic": "General Science - Shift 2",
        "question": {
          "en": "Which gas is released when dilute hydrochloric acid reacts with sodium carbonate?",
          "hi": "तनु हाइड्रोक्लोरिक अम्ल की सोडियम कार्बोनेट के साथ अभिक्रिया होने पर कौन-सी गैस मुक्त होती है?"
        },
        "options": {
          "en": [
            "Chlorine gas is released",
            "Carbon dioxide is released",
            "Sulfur dioxide is released",
            "Hydrogen gas is released"
          ],
          "hi": [
            "हाइड्रोजन गैस मुक्त होती है",
            "क्लोरीन गैस मुक्त होती है",
            "सल्फर डाइऑक्साइड मुक्त होती है",
            "कार्बन डाइऑक्साइड मुक्त होती है"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option B is the verified correct answer.",
          "keyConcept": "General Science (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option B (Carbon dioxide is released). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प B (क्लोरीन गैस मुक्त होती है)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 28,
        "shiftQuestionNo": 28,
        "section": "General Science",
        "subject": "General Science & Current Affairs",
        "topic": "General Science - Shift 2",
        "question": {
          "en": "The relative strength of the magnetic field is indicated by the degree of _________.",
          "hi": "चुंबकीय क्षेत्र की आपेक्षिक प्रबलता को ____________ की कोटि द्वारा दर्शाया जाता है।"
        },
        "options": {
          "en": [
            "Closeness of the field lines",
            "Number of poles involved",
            "Length of the field lines",
            "Colour of the filings"
          ],
          "hi": [
            "लौह चूर्ण के रंग",
            "शामिल ध्रुवों की संख्या",
            "क्षेत्र रेखाओं की निकटता",
            "क्षेत्र रेखाओं की लंबाई"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option A is the verified correct answer.",
          "keyConcept": "General Science (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option A (Closeness of the field lines). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प A (लौह चूर्ण के रंग)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 30,
        "shiftQuestionNo": 30,
        "section": "General Science",
        "subject": "General Science & Current Affairs",
        "topic": "General Science - Shift 2",
        "question": {
          "en": "In May 2026, which Kerala-based fabless semiconductor startup launched India's first indigenous AI system-on-chip (SoC) designed for smart surveillance cameras, edge AI boxes, and video gateways?",
          "hi": "मई 2026 में, के रल आधारित फै बलेस सेमीकं डक्टर स्टार्टअप ने भारत का पहला स्वदेशी AI सिस्टम-ऑन-चिप (SoC) लॉन्च किया, जिसे स्मार्ट सर्विलांस कै मरा, एज AI बॉक्स और वीडियो गेटवे के लिए डिजाइन किया गया है?"
        },
        "options": {
          "en": [
            "InCore Semiconductors",
            "Saankhya Labs",
            "Netrasemi",
            "Mindgrove Technologies"
          ],
          "hi": [
            "इनकोर सेमीकं डक्टर्स (InCore Semiconductors)",
            "सांख्य लैब्स (Saankhya Labs)",
            "नेट्रासेमी (Netrasemi)",
            "माइंडग्रोव टेक्नोलॉजीज (Mindgrove Technologies)"
          ]
        },
        "correctIndex": 2,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option C is the verified correct answer.",
          "keyConcept": "General Science (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option C (Netrasemi). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प C (नेट्रासेमी (Netrasemi))। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 31,
        "shiftQuestionNo": 31,
        "section": "General Science",
        "subject": "General Science & Current Affairs",
        "topic": "General Science - Shift 2",
        "question": {
          "en": "Why do food chains generally consist of only three or four steps?",
          "hi": "खाद्य श्रृंखलाओं में सामान्यतः के वल तीन या चार चरण क्‍यों होते हैं?"
        },
        "options": {
          "en": [
            "Only a few species exist in ecosystems",
            "Herbivores outnumber carnivores",
            "Significant energy loss occurs at each trophic level",
            "Producers cannot make enough food"
          ],
          "hi": [
            "मांसाहारी की तुलना में शाकाहारी की संख्या अधिक होती है",
            "प्रत्येक पोषी स्तर पर ऊर्जा का काफी ह्रास होता है",
            "पारिस्थितिकी तंत्र में के वल कु छ ही प्रजातियां मौजूद होती हैं",
            "उत्पादक पर्याप्त भोजन नहीं बना पाते हैं"
          ]
        },
        "correctIndex": 2,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option C is the verified correct answer.",
          "keyConcept": "General Science (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option C (Significant energy loss occurs at each trophic level). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प C (पारिस्थितिकी तंत्र में के वल कु छ ही प्रजातियां मौजूद होती हैं)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 35,
        "shiftQuestionNo": 35,
        "section": "General Science",
        "subject": "General Science & Current Affairs",
        "topic": "General Science - Shift 2",
        "question": {
          "en": "A sound wave has a frequency of 500 Hz and travels at a speed of 340 meters per second. What would the wavelength be if the frequency is reduced to 250 Hz, assuming the speed remains unchanged?",
          "hi": "एक ध्वनि तरंग की आवृत्ति 500 ​Hz है और यह 340 मीटर प्रति सेकं ड की चाल से यात्रा करती है। यदि आवृत्ति को घटाकर 250 Hz कर दिया जाए, और चाल अपरिवर्तित रहे, तो तरंगदैर्घ्य क्या होगा?"
        },
        "options": {
          "en": [
            "It becomes zero",
            "It is halved",
            "It remains the same",
            "It is doubled"
          ],
          "hi": [
            "यह समान रहेगा।",
            "यह शून्य हो जाएगा।",
            "यह दोगुना हो जाएगा।",
            "यह आधा हो जाएगा।"
          ]
        },
        "correctIndex": 3,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option D is the verified correct answer.",
          "keyConcept": "General Science (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option D (It is doubled). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प D (यह आधा हो जाएगा।)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 50,
        "shiftQuestionNo": 50,
        "section": "General Science",
        "subject": "General Science & Current Affairs",
        "topic": "General Science - Shift 2",
        "question": {
          "en": "Ethanol oxidises in the presence of hot alkaline KMnO4 to form _________.",
          "hi": "गर्म क्षारीय KMnO4 की उपस्थिति में, एथेनॉल ऑक्सीकृ त होकर _______ का निर्माण करता है।"
        },
        "options": {
          "en": [
            "Ethanal",
            "Ethanoic acid",
            "Ethyl acetate",
            "Acetone"
          ],
          "hi": [
            "ऐथेनल (Ethanal)",
            "एथेनोइक अम्ल (Ethanoic acid)",
            "एथिल ऐसीटेट (Ethyl acetate)",
            "ऐसीटोन (Acetone)"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option B is the verified correct answer.",
          "keyConcept": "General Science (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option B (Ethanoic acid). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प B (एथेनोइक अम्ल (Ethanoic acid))। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 62,
        "shiftQuestionNo": 62,
        "section": "General Science",
        "subject": "General Science & Current Affairs",
        "topic": "General Science - Shift 2",
        "question": {
          "en": "Which Article of the Indian Constitution directs the state to promote cottage industries?",
          "hi": "भारतीय संविधान का कौन-सा अनुच्छेद, राज्य को कु टीर उद्योगों को बढ़ावा देने का निर्देश देता है?"
        },
        "options": {
          "en": [
            "Article 44",
            "Article 40",
            "Article 48",
            "Article 43"
          ],
          "hi": [
            "अनुच्छेद 44",
            "अनुच्छेद 40",
            "अनुच्छेद 48",
            "अनुच्छेद 43"
          ]
        },
        "correctIndex": 3,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option D is the verified correct answer.",
          "keyConcept": "General Science (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option D (Article 43). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प D (अनुच्छेद 43)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      }
    ]
  },
  {
    "id": "daily-maths-archive-1",
    "title": "Yesterday Maths Speed Quiz (Day -1)",
    "subTitle": "Percentages, Profit & Loss, SI-CI & Ratio",
    "subject": "Mathematics",
    "questionsCount": 10,
    "durationMins": 10,
    "maxMarks": 10,
    "tag": "ARCHIVE",
    "tagColor": "slate",
    "attemptsCount": "16,200+",
    "questions": [
      {
        "id": 7,
        "shiftQuestionNo": 7,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Mathematics - Shift 2",
        "question": {
          "en": "PQ || RS and AB is the transversal that touches PQ at X and RS at Y. If ∠PXA = 120°, then find ∠PXY.",
          "hi": "PQ || RS और AB एक तिर्यक् छेदी रेखा है, जो PQ को X पर तथा RS को Y पर स्‍पर्श करती है। यदि ∠PXA = 120° है, तो ∠PXY का मान ज्ञात कीजिए।"
        },
        "options": {
          "en": [
            "120°",
            "60°",
            "90°",
            "30°"
          ],
          "hi": [
            "120°",
            "60°",
            "90°",
            "30°"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option B is the verified correct answer.",
          "keyConcept": "Mathematics (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option B (60°). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प B (60°)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 12,
        "shiftQuestionNo": 12,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Mathematics - Shift 2",
        "question": {
          "en": "Given that 750.58 = x, 750.76 = y and xz = y9, then the value of z is: (Round off to the nearest integer)",
          "hi": "दिया गया है कि 750.58 = x, 750.76 = y और xz = y9 है, तो z का मान ज्ञात कीजिए। (निकटतम पूर्णांक तक पूर्णांकित करें)"
        },
        "options": {
          "en": [
            "12",
            "14",
            "11",
            "13"
          ],
          "hi": [
            "12",
            "14",
            "11",
            "13"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option A is the verified correct answer.",
          "keyConcept": "Mathematics (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option A (12). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प A (12)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 16,
        "shiftQuestionNo": 16,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Mathematics - Shift 2",
        "question": {
          "en": "If 4x + 5y = 174 and (3x)/(2y) = 12/11, then what is the value of y² − x²?",
          "hi": "यदि 4x + 5y = 174 है और (3x)/(2y) = 12/11 है, तो y² − x² का मान ज्ञात कीजिए।"
        },
        "options": {
          "en": [
            "228",
            "208",
            "168",
            "154"
          ],
          "hi": [
            "228",
            "208",
            "168",
            "154"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option A is the verified correct answer.",
          "keyConcept": "Mathematics (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option A (228). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प A (228)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 17,
        "shiftQuestionNo": 17,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Mathematics - Shift 2",
        "question": {
          "en": "A freelancer spends 72% of his monthly income and saves the rest. If his monthly ₹ income is 25,000, then how much does he save each month (in )? ₹",
          "hi": "एक फ्रीलांसर अपनी मासिक आय का 72% खर्च कर देता है और शेष राशि की बचत करता है। यदि उसकी मासिक आय ₹25,000 है, तो वह प्रति माह कितनी बचत (₹ में) करता है?"
        },
        "options": {
          "en": [
            "6,500",
            "7,500",
            "8,000",
            "7,000"
          ],
          "hi": [
            "6,500",
            "7,500",
            "8,000",
            "7,000"
          ]
        },
        "correctIndex": 3,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option D is the verified correct answer.",
          "keyConcept": "Mathematics (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option D (7,000). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प D (7,000)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 18,
        "shiftQuestionNo": 18,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Mathematics - Shift 2",
        "question": {
          "en": "You want to design a cube-based art sculpture with a total visible surface area of 150 square centimeters. If only three faces of the cube will be visible, what should be the edge length of the cube (in centimeters)?",
          "hi": "150 वर्ग सेंटीमीटर के कुल दृश्य पृष्ठीय क्षेत्रफल वाली एक घनाकार कलाकृति का निर्माण किया जाना है। यदि घन के केवल तीन फलक ही दृश्य हों, तो घन के कोर की लंबाई (सेंटीमीटर में) क्या होनी चाहिए?"
        },
        "options": {
          "en": [
            "5",
            "2√5",
            "5√2",
            "7√2"
          ],
          "hi": [
            "5",
            "2√5",
            "5√2",
            "7√2"
          ]
        },
        "correctIndex": 2,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option C is the verified correct answer.",
          "keyConcept": "Mathematics (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option C (5√2). Total visible area of 3 faces = 3a² = 150 => a² = 50 => a = √50 = 5√2 cm.",
          "hi": "सही उत्तर: विकल्प C (5√2)। 3 फलकों का क्षेत्रफल = 3a² = 150 => a² = 50 => a = 5√2 cm।"
        }
      },
      {
        "id": 21,
        "shiftQuestionNo": 21,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Mathematics - Shift 2",
        "question": {
          "en": "₹ A shopkeeper bought six identical mobile phones for 75,000. He sold two of them for ₹66,000. What was his gain percentage on the two mobile phones sold?",
          "hi": "किसी दुकानदार ने ₹75,000 में छह एक जैसे मोबाइल फोन खरीदे। उसने उनमें से दो को ₹66,000 में बेच दिया। बेचे गए दो मोबाइल फोन पर उसका लाभ प्रतिशत कितना था?"
        },
        "options": {
          "en": [
            "167%",
            "164%",
            "165%",
            "166%"
          ],
          "hi": [
            "167%",
            "164%",
            "165%",
            "166%"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option B is the verified correct answer.",
          "keyConcept": "Mathematics (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option B (164%). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प B (164%)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 26,
        "shiftQuestionNo": 26,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Mathematics - Shift 2",
        "question": {
          "en": "A cylindrical pillar is 140 cm in diameter and 50 m in height. Find the cost of painting ₹ the curved surface of the pillar at the rate of 17 per m2.",
          "hi": "एक बेलनाकार स्तंभ का व्यास 140 cm है और इसकी ऊं चाई 50 m है। ₹17 प्रति m2 की दर से स्तंभ के वक्र पृष्ठ को पेंट कराने की लागत ज्ञात कीजिए। ( का उपयोग कीजिए।)"
        },
        "options": {
          "en": [
            "₹3,697",
            "₹3,740",
            "₹3,761",
            "₹3,786"
          ],
          "hi": [
            "₹3,697",
            "₹3,740",
            "₹3,761",
            "₹3,786"
          ]
        },
        "correctIndex": 1,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option B is the verified correct answer.",
          "keyConcept": "Mathematics (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option B (₹3,740). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प B (₹3,740)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 27,
        "shiftQuestionNo": 27,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Mathematics - Shift 2",
        "question": {
          "en": "A tap fills a tank in 6 hours. Another tap empties the full tank in 12 hours. How long (in hours) will it take to fill three-fourths of the tank, if the tank is empty initially and both the taps are opened together?",
          "hi": "कोई नल किसी टैंक को 6 घंटे में भरता है। एक अन्य नल भरे हुए टैंक को 12 घंटे में खाली कर देता है। यदि टैंक शुरू में खाली है और दोनों नल एक-साथ चालू किए जाते हैं, तो टैंक का तीन-चौथाई हिस्सा भरने में कितना समय (घंटे में) लगेगा?"
        },
        "options": {
          "en": [
            "18",
            "36",
            "27",
            "9"
          ],
          "hi": [
            "18",
            "36",
            "27",
            "9"
          ]
        },
        "correctIndex": 3,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option D is the verified correct answer.",
          "keyConcept": "Mathematics (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option D (9). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प D (9)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 32,
        "shiftQuestionNo": 32,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Mathematics - Shift 2",
        "question": {
          "en": "Find the value of: [√(sec² A - 1)] / (1 - cot A) + [√(cosec² A - 1)] / (1 - tan A) - 1 - √(sec² A - 1) - √(cosec² A - 1) + 4(sec² A - tan² A).",
          "hi": "निम्नलिखित का मान ज्ञात कीजिए: [√(sec² A - 1)] / (1 - cot A) + [√(cosec² A - 1)] / (1 - tan A) - 1 - √(sec² A - 1) - √(cosec² A - 1) + 4(sec² A - tan² A)."
        },
        "options": {
          "en": [
            "4",
            "tan A + cot A",
            "tan A",
            "3"
          ],
          "hi": [
            "4",
            "tan A + cot A",
            "tan A",
            "3"
          ]
        },
        "correctIndex": 0,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option A is the verified correct answer.",
          "keyConcept": "Mathematics (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option A (4). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प A (4)। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      },
      {
        "id": 34,
        "shiftQuestionNo": 34,
        "section": "Mathematics",
        "subject": "Mathematics",
        "topic": "Mathematics - Shift 2",
        "question": {
          "en": "₹ A person invested 56,500 at a rate of 6% per annum simple interest for 4 years. Find ₹ the amount (in ) he will receive after 4 years.6678",
          "hi": "एक व्यक्ति ने 4 वर्षों के लिए 6% वार्षिक साधारण ब्याज की दर से ₹56,500 का निवेश किया। 4 वर्षों के बाद उसे प्राप्त होने वाली राशि (₹ में) ज्ञात कीजिए।"
        },
        "options": {
          "en": [
            "72,060",
            "70,600",
            "70,060",
            "72,600"
          ],
          "hi": [
            "72,060",
            "70,600",
            "70,060 \"",
            "72,600"
          ]
        },
        "correctIndex": 2,
        "solution": {
          "approach": "Official RRB ALP Answer Key 2026: Option C is the verified correct answer.",
          "keyConcept": "Mathematics (03 Nov 2026 Shift 2)",
          "en": "Correct Answer: Option C (70,060). Verified by official RRB ALP answer key.",
          "hi": "सही उत्तर: विकल्प C (70,060 \")। रेलवे भर्ती बोर्ड (RRB) की आधिकारिक उत्तर कुंजी द्वारा प्रमाणित।"
        }
      }
    ]
  }
];

// Raw pool, including future-dated sets. Rendering code must use
// getVisibleDailyQuizzes() instead (see header).
export const DAILY_QUIZZES = [...DATED_DAILY_QUIZZES, ...SUBJECT_QUIZZES];

export function istTodayIso(now = new Date()) {
  return now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); // YYYY-MM-DD
}

// Quizzes visible on the given IST date, with effective tags applied:
// today's dated set first (TODAY LIVE), then the evergreen subject sets,
// then past dated sets newest-first (ARCHIVE) ahead of the old archive.
// Future-dated sets are excluded entirely.
export function getVisibleDailyQuizzes(dateIso = istTodayIso()) {
  const dated = DATED_DAILY_QUIZZES.filter((quiz) => quiz.date <= dateIso).map((quiz) => ({
    ...quiz,
    tag: quiz.date === dateIso ? 'TODAY LIVE' : 'ARCHIVE',
  }));
  const todayDated = dated.filter((quiz) => quiz.date === dateIso);
  const pastDated = dated
    .filter((quiz) => quiz.date < dateIso)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const liveSubjects = SUBJECT_QUIZZES.filter(
    (quiz) => quiz.tag === 'TODAY LIVE' || quiz.tag === 'CBT-2 SPECIAL'
  );
  const archiveSubjects = SUBJECT_QUIZZES.filter((quiz) => quiz.tag === 'ARCHIVE');
  return [...todayDated, ...liveSubjects, ...pastDated, ...archiveSubjects];
}

// Dated sets still scheduled after the given IST date (for freshness checks).
export function getScheduledDailyQuizzes(dateIso = istTodayIso()) {
  return DATED_DAILY_QUIZZES.filter((quiz) => quiz.date > dateIso)
    .slice()
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
}
