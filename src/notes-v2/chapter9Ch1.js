/**
 * NCERT Class 9 Science (Anveshan, 2026) Chapter 1 — scratch smart notes.
 * Source: user's Drive 2027 > 9th science > ihsc101.pdf (Hindi textbook).
 * Every fact, activity, example, box and Think-and-Tell covered. Original wording.
 */
export const CHAPTER_9_1 = {
  id: 'v2-c9-sci-ch1-anveshan',
  subject: { en: 'Science · Class 9 · Anveshan', hi: 'विज्ञान · कक्षा 9 · अन्वेषण' },
  chapterNumber: 1,
  title: { en: 'Entering the World of Secondary Science', hi: 'अन्वेषण — माध्यमिक विज्ञान के संसार में प्रवेश' },
  intro: {
    en: 'The foundation chapter: how science actually works — models, precise language, SI units, laws vs theories, prediction, testing claims and estimation. Railway exams test these facts directly (SI units, speed of light, scientists) and every later chapter uses this thinking.',
    hi: 'नींव वाला अध्याय: विज्ञान असल में कैसे काम करता है — मॉडल, सटीक भाषा, SI मात्रक, नियम बनाम सिद्धांत, पूर्वानुमान, दावों की जाँच और अनुमान। रेलवे परीक्षा में ये तथ्य सीधे पूछे जाते हैं (SI मात्रक, प्रकाश की गति, वैज्ञानिक) और आगे के हर अध्याय में यही सोच काम आती है।',
  },
  topics: [
    {
      id: 't1-what-is-science', minutes: 5,
      title: { en: 'What Science Really Is', hi: 'विज्ञान असल में क्या है' },
      blocks: [
        { type: 'concept', title: { en: 'Core idea', hi: 'मुख्य विचार' }, points: [
          { en: 'Science begins with **curiosity and wonder** and grows through careful experiments and observation.', hi: 'विज्ञान की शुरुआत **जिज्ञासा और विस्मय** से होती है और सावधानी से किए गए प्रयोगों व अवलोकन से बढ़ती है।' },
          { en: 'Secondary science is not only *what* we know, but *how* we know it: how observations become measurements, patterns become symbols and equations, and complex systems become models.', hi: 'माध्यमिक विज्ञान केवल यह नहीं है कि हम क्या जानते हैं, बल्कि यह भी है कि हम कैसे जानते हैं: अवलोकन मापन कैसे बनते हैं, पैटर्न प्रतीक व समीकरण कैसे बनते हैं और जटिल प्रणालियाँ मॉडल कैसे बनती हैं।' },
          { en: 'Scientific ideas are **tested, revised and sometimes rejected** when new evidence comes. This openness is what makes science trustworthy.', hi: 'वैज्ञानिक विचारों का **परीक्षण होता है, संशोधन होता है और कभी-कभी वे अस्वीकार भी** कर दिए जाते हैं। यही खुलापन विज्ञान को विश्वसनीय बनाता है।' },
          { en: 'Science connects nature, technology and our own existence — it is a human activity shaped by curiosity, creativity, cooperation and careful questioning.', hi: 'विज्ञान प्रकृति, प्रौद्योगिकी और हमारे अस्तित्व को जोड़ता है — यह जिज्ञासा, सृजनात्मकता, सहयोग और सावधानीपूर्ण प्रश्नों से बनी मानवीय गतिविधि है।' },
        ]},
        { type: 'diagram', kind: 'lens-compass', caption: { en: 'Magnifying lens = close observation · Compass = right direction of enquiry', hi: 'आवर्धक लेंस = सूक्ष्म अवलोकन · दिशासूचक = अन्वेषण की सही दिशा' } },
        { type: 'box', title: { en: 'Book symbols — Lens and Compass', hi: 'पुस्तक के प्रतीक — लेंस और दिशासूचक' }, body: {
          en: 'The **magnifying lens** stands for close observation: noticing patterns and small details we usually miss. The **compass** reminds us that enquiry needs the right direction — choosing suitable models, asking the right questions and knowing the limits of our ideas. Exploration in science is not aimless wandering; it is understanding our world carefully and with purpose.',
          hi: '**आवर्धक लेंस** सूक्ष्म अवलोकन का प्रतीक है: पैटर्न समझना और उन छोटी बातों पर ध्यान देना जो सामान्यतः छूट जाती हैं। **दिशासूचक** याद दिलाता है कि अन्वेषण के लिए सही दिशा ज़रूरी है — उपयुक्त मॉडल चुनना, सही प्रश्न पूछना और अपने विचारों की सीमा समझना। विज्ञान में अन्वेषण उद्देश्यहीन भटकना नहीं, संसार को ध्यानपूर्वक व उद्देश्य से समझना है।' } },
        { type: 'trap', body: { en: 'Exam trap: "Science = collection of facts" is WRONG. NCERT defines science as a way of questioning, testing and revising ideas with evidence.', hi: 'ट्रैप: "विज्ञान = तथ्यों का संग्रह" गलत है। NCERT के अनुसार विज्ञान प्रश्न पूछने, परीक्षण करने और प्रमाण से विचार सुधारने की विधि है।' } },
        { type: 'practice', q: { en: 'The magnifying lens in this book symbolises:', hi: 'इस पुस्तक में आवर्धक लेंस किसका प्रतीक है?' },
          options: [{ en: 'Speed of experiments', hi: 'प्रयोगों की गति' }, { en: 'Close observation of patterns and small details', hi: 'पैटर्न और सूक्ष्म बातों का निकट अवलोकन' }, { en: 'Memorising facts', hi: 'तथ्य याद करना' }, { en: 'Drawing diagrams', hi: 'चित्र बनाना' }],
          answer: 1, explain: { en: 'Lens = close observation; compass = right direction of enquiry.', hi: 'लेंस = सूक्ष्म अवलोकन; दिशासूचक = अन्वेषण की सही दिशा।' } },
      ],
    },
    {
      id: 't2-models', minutes: 7,
      title: { en: 'Models — Simplifying the Complex World', hi: 'मॉडल — जटिल संसार को सरल बनाना' },
      blocks: [
        { type: 'concept', title: { en: 'Core idea', hi: 'मुख्य विचार' }, points: [
          { en: 'Nature is complex, so science uses **models**: simplified versions of real systems that focus only on the most important ideas for a given question.', hi: 'प्रकृति जटिल है, इसलिए विज्ञान **मॉडल** उपयोग करता है: वास्तविक प्रणालियों के सरल रूप, जो दिए गए प्रश्न के लिए सबसे महत्वपूर्ण अवधारणाओं पर ध्यान देते हैं।' },
          { en: 'Physics: a moving car can be shown as a **point**. Chemistry: atoms and molecules as **balls and bonds**. Biology: important parts of a cell through diagrams. Earth science: Earth as a sphere divided into **layers**.', hi: 'भौतिकी: गतिशील कार को **बिंदु** से दर्शा सकते हैं। रसायन: परमाणु-अणु **गोलों और आबंधों** से। जीव विज्ञान: कोशिका के महत्वपूर्ण भाग चित्रों से। पृथ्वी विज्ञान: पृथ्वी **परतों** में विभाजित गोले के रूप में।' },
          { en: 'Every model makes **assumptions** and deliberately ignores some details — e.g. ignoring air resistance while studying a falling body, or ignoring single cells while studying the heart as a pump.', hi: 'हर मॉडल कुछ **धारणाएँ** बनाता है और कुछ विवरण जानबूझकर छोड़ देता है — जैसे गिरते पिंड में वायु प्रतिरोध छोड़ना, या हृदय को पंप मानते समय एकल कोशिकाएँ छोड़ना।' },
          { en: 'These choices are **not errors**; they simplify the problem so the needed answer can be found. Better models add details back for more accuracy.', hi: 'ये चयन **त्रुटियाँ नहीं** हैं; ये समस्या सरल बनाते हैं ताकि आवश्यक उत्तर मिल सके। बेहतर मॉडल सटीकता के लिए विवरण वापस जोड़ते हैं।' },
        ]},
        { type: 'flowchart', title: { en: 'How a model is built', hi: 'मॉडल कैसे बनता है' }, steps: [
          { en: 'Ask a clear question', hi: 'स्पष्ट प्रश्न पूछो' },
          { en: 'Keep only the details that matter', hi: 'केवल महत्वपूर्ण विवरण रखो' },
          { en: 'Ignore the rest deliberately', hi: 'बाकी जानबूझकर छोड़ो' },
          { en: 'Test the prediction with evidence', hi: 'प्रमाण से पूर्वानुमान जाँचो' },
          { en: 'Add details back if accuracy is low', hi: 'सटीकता कम हो तो विवरण वापस जोड़ो' },
        ]},
        { type: 'example', title: { en: 'NCERT Example 1.1 — Cricket shot model', hi: 'NCERT उदाहरण 1.1 — क्रिकेट शॉट का मॉडल' }, body: {
          en: 'Question: will the ball cross the boundary without touching the ground? **Important:** mass of ball, its speed and direction of hit. **Ignore:** bat brand, ball colour, amount of grass. **Almost no effect:** air resistance, friction, seam stitching — a simple model can ignore them.',
          hi: 'प्रश्न: क्या गेंद सतह छुए बिना सीमा रेखा पार करेगी? **महत्वपूर्ण:** गेंद का द्रव्यमान, गति और मारने की दिशा। **छोड़ो:** बल्ले का ब्रांड, गेंद का रंग, घास की मात्रा। **लगभग कोई प्रभाव नहीं:** वायु प्रतिरोध, घर्षण, सिलाई — सरल मॉडल इन्हें छोड़ सकता है।' } },
        { type: 'activity', title: { en: 'Activity 1.1 — Make a model', hi: 'क्रियाकलाप 1.1 — आइए, मॉडल बनाएँ' }, body: {
          en: 'Model the time to cycle from school to home. Include: distance, your cycling speed, traffic stops. Ignore: cycle colour, your dress, exact number of trees. **Conclusion:** ignoring some details is useful because the model stays simple and still answers the question.',
          hi: 'विद्यालय से घर साइकिल से पहुँचने के समय का मॉडल बनाओ। शामिल करो: दूरी, साइकिल की गति, ट्रैफिक पर रुकना। छोड़ो: साइकिल का रंग, कपड़े, पेड़ों की exact संख्या। **निष्कर्ष:** कुछ विवरण छोड़ना उपयोगी है क्योंकि मॉडल सरल रहता है और प्रश्न का उत्तर फिर भी मिलता है।' } },
        { type: 'box', title: { en: 'Scientist Profile — Meghnad Saha', hi: 'वैज्ञानिक-परिचय — मेघनाद साहा' }, body: {
          en: 'Physicist **Meghnad Saha** (shown on an Indian postage stamp) studied light from stars without modelling every atom, reaction and motion inside a star. He treated star matter as a **hot gas** and focused only on **temperature, pressure and ionisation** of atoms. This simplified study showed how the **colour of stars is deeply linked to their temperature**.',
          hi: 'भौतिकविद **मेघनाद साहा** (भारतीय डाक टिकट पर अंकित) ने तारे के भीतर हर परमाणु, अभिक्रिया और गति का मॉडल बनाए बिना तारों के प्रकाश का अध्ययन किया। उन्होंने तारे के पदार्थ को **उष्ण गैस** माना और केवल **तापमान, दाब और परमाणुओं के आयन बनने** पर ध्यान दिया। इस सरलीकृत अध्ययन से पता चला कि **तारों का रंग उनके ताप से गहराई से जुड़ा** है।' } },
        { type: 'trap', body: { en: 'Trap: "Ignoring details = wrong science" is false. Deliberate simplification is the strength of a model; the ignored details are added back only when more accuracy is needed.', hi: 'ट्रैप: "विवरण छोड़ना = गलत विज्ञान" झूठ है। जानबूझकर सरल बनाना ही मॉडल की ताकत है; विवरण तभी वापस जुड़ते हैं जब अधिक सटीकता चाहिए।' } },
        { type: 'practice', q: { en: 'In Saha\'s star model, star matter was treated as:', hi: 'साहा के तारा मॉडल में तारे का पदार्थ क्या माना गया?' },
          options: [{ en: 'Cold solid', hi: 'ठंडा ठोस' }, { en: 'Hot gas', hi: 'उष्ण गैस' }, { en: 'Liquid metal', hi: 'द्रव धातु' }, { en: 'Empty space', hi: 'खाली स्थान' }],
          answer: 1, explain: { en: 'Hot gas, focusing on temperature, pressure and ionisation.', hi: 'उष्ण गैस, तापमान, दाब और आयनन पर ध्यान के साथ।' } },
      ],
    },
    {
      id: 't3-language-units', minutes: 8,
      title: { en: 'Language, Symbols and SI Units', hi: 'भाषा, प्रतीक और SI मात्रक' },
      blocks: [
        { type: 'concept', title: { en: 'Core idea', hi: 'मुख्य विचार' }, points: [
          { en: 'Words like force, work, cell and reaction have a **specific meaning** in science, different from daily use — so ideas can be communicated clearly and precisely.', hi: 'बल, कार्य, कोशिका, अभिक्रिया जैसे शब्दों का विज्ञान में **विशिष्ट अर्थ** होता है, रोज़ के अर्थ से अलग — ताकि विचार स्पष्ट व सटीक रूप से बताए जा सकें।' },
          { en: 'Science uses a shared language of terms, symbols and units so scientists worldwide can describe observations, compare results and build ideas together.', hi: 'विज्ञान शब्दों, प्रतीकों और मात्रकों की साझा भाषा उपयोग करता है ताकि विश्व भर के वैज्ञानिक अवलोकन बता सकें, परिणामों की तुलना कर सकें और मिलकर विचार बना सकें।' },
          { en: 'Quantities have symbols: mass **m**, velocity **v**, force **F**, electric current **I** — and each has a fixed unit.', hi: 'राशियों के प्रतीक होते हैं: द्रव्यमान **m**, वेग **v**, बल **F**, विद्युत धारा **I** — और प्रत्येक का निश्चित मात्रक होता है।' },
          { en: 'Mathematics is a language of science: an equation is not just calculation, it is a **short statement of how quantities are related** — e.g. distance, time and velocity tell where a body will be after some time.', hi: 'गणित विज्ञान की भाषा है: समीकरण केवल परिकलन नहीं, **राशियों के संबंध का संक्षिप्त विवरण** है — जैसे दूरी, समय और वेग बताते हैं कि कुछ समय बाद पिंड कहाँ होगा।' },
          { en: 'Learning maths in science does not mean memorising equations; it means understanding the situation, identifying important quantities, then reasoning with the relation.', hi: 'विज्ञान में गणित सीखना समीकरण रटना नहीं है; स्थिति समझना, महत्वपूर्ण राशियाँ पहचानना और फिर संबंध से तर्क देना है।' },
        ]},
        { type: 'table', title: { en: 'Quantity — Symbol — SI Unit', hi: 'राशि — प्रतीक — SI मात्रक' },
          headers: [{ en: 'Quantity', hi: 'राशि' }, { en: 'Symbol', hi: 'प्रतीक' }, { en: 'SI Unit', hi: 'SI मात्रक' }],
          rows: [
            [{ en: 'Mass', hi: 'द्रव्यमान' }, 'm', { en: 'kilogram (kg)', hi: 'किलोग्राम (kg)' }],
            [{ en: 'Velocity', hi: 'वेग' }, 'v', 'm/s'],
            [{ en: 'Force', hi: 'बल' }, 'F', { en: 'newton (N)', hi: 'न्यूटन (N)' }],
            [{ en: 'Electric current', hi: 'विद्युत धारा' }, 'I', { en: 'ampere (A)', hi: 'ऐम्पियर (A)' }],
            [{ en: 'Speed of light', hi: 'प्रकाश की गति' }, 'c', '299792458 m/s'],
          ] },
        { type: 'didYouKnow', title: { en: 'Curiosity Box — Why is light speed "c"?', hi: 'जिज्ञासा-सूत्र — प्रकाश की गति "c" क्यों?' }, body: {
          en: 'Symbols often come from history and international agreement, not convenience. **c** comes from the Latin word **celeritas**, meaning speed. The speed of light is now a fixed physical constant, defined as exactly **299792458 m/s**.',
          hi: 'प्रतीक अक्सर इतिहास और अंतर्राष्ट्रीय सहमति से आते हैं, सुविधा से नहीं। **c** लैटिन शब्द **celeritas (सेलेरिटास)** से आया है, अर्थ गति। प्रकाश की गति अब निश्चित भौतिक स्थिरांक है, ठीक **299792458 m/s** परिभाषित।' } },
        { type: 'box', title: { en: 'Let\'s Go Further — Aeroplane fuel miscalculation', hi: 'आइए, और आगे बढ़ें — वायुयान ईंधन की गलत गणना' }, body: {
          en: 'A passenger plane ran out of fuel mid-flight because of a unit mix-up. It needed **22,300 kg** of fuel, but the ground crew calculated fuel density in **pound per litre instead of kilogram per litre**. The plane was short by **15,000 litres** of fuel. Luckily it glided to an emergency landing — the plane was damaged but **no lives were lost**. Lesson: **SI standard units are essential** in scientific and technical work to avoid errors and conversion problems.',
          hi: 'एक यात्री विमान का ईंधन उड़ान के मध्य में ही समाप्त हो गया, इकाइयों की गड़बड़ी से। कुल **22,300 किलोग्राम** ईंधन चाहिए था, लेकिन ग्राउंड क्रू ने ईंधन घनत्व की गणना **किलोग्राम प्रति लीटर के स्थान पर पाउंड प्रति लीटर** में कर दी। विमान में **15,000 लीटर** ईंधन की कमी हो गई। सौभाग्य से फिसलन के साथ आपातकालीन अवतरण सफल रहा — विमान क्षतिग्रस्त हुआ परंतु **कोई जनहानि नहीं** हुई। सीख: वैज्ञानिक व तकनीकी कार्यों में **मानक इकाइयों (SI) का प्रयोग आवश्यक** है।' } },
        { type: 'didYouKnow', title: { en: 'Curiosity Box — Why kilogram everywhere?', hi: 'जिज्ञासा-सूत्र — किलोग्राम हर जगह क्यों?' }, body: {
          en: 'When we buy rice or vegetables, one kilogram must mean the same quantity everywhere (Fig. 1.1, vegetable seller using a balance). Measurements are not based on local objects or personal opinions but on **international standards**. Standard units make scientific results comparable and ensure fairness in daily life and trade.',
          hi: 'चावल या सब्ज़ियाँ खरीदते समय एक किलोग्राम का अर्थ हर स्थान पर समान होना चाहिए (चित्र 1.1, तराजू उपयोग करता सब्ज़ी विक्रेता)। मापन स्थानीय वस्तुओं या व्यक्तिगत विचारों पर नहीं, **अंतर्राष्ट्रीय मानकों** पर आधारित होते हैं। मानक इकाइयों से वैज्ञानिक परिणामों की तुलना संभव होती है और दैनिक जीवन व व्यापार में निष्पक्षता सुनिश्चित होती है।' } },
        { type: 'trap', body: { en: 'Trap: pound and kilogram are different units. Mixing units is not a small mistake — in the aeroplane case it left the plane 15,000 litres short of fuel.', hi: 'ट्रैप: पाउंड और किलोग्राम अलग-अलग इकाइयाँ हैं। इकाई मिलाना छोटी गलती नहीं — विमान वाले मामले में 15,000 लीटर ईंधन कम पड़ गया।' } },
        { type: 'practice', q: { en: 'Exact defined value of speed of light c is:', hi: 'प्रकाश की गति c का ठीक परिभाषित मान है:' },
          options: ['3 × 10⁸ km/s', '299792458 m/s', '299792 km/h', '186000 m/s'],
          answer: 1, explain: { en: 'c = 299792458 m/s exactly; c from Latin celeritas.', hi: 'c = ठीक 299792458 m/s; c लैटिन celeritas से।' } },
      ],
    },
    {
      id: 't4-law-theory', minutes: 6,
      title: { en: 'Law, Theory and Principle', hi: 'नियम, सिद्धांत और आधारभूत सिद्धांत' },
      blocks: [
        { type: 'concept', title: { en: 'Core idea', hi: 'मुख्य विचार' }, points: [
          { en: 'Repeated observations refine measurements, and experiments test ideas — this is how knowledge of the world develops systematically.', hi: 'प्रेक्षणों की पुनरावृत्ति से मापन परिष्कृत होते हैं और प्रयोगों द्वारा विचारों की पुष्टि होती है — इसी से संसार का ज्ञान व्यवस्थित रूप से विकसित होता है।' },
          { en: 'In science, a **theory is not a guess** or untested idea. It is an explanation based on carefully tested evidence and critical examination.', hi: 'विज्ञान में **सिद्धांत का तात्पर्य अनुमान नहीं** होता। यह सावधानी से किए गए परीक्षण और विवेचनात्मक जाँच पर आधारित स्पष्टीकरण होता है।' },
          { en: 'Scientific ideas are not fixed; with new evidence they keep changing and improving. This is exactly what makes science reliable.', hi: 'वैज्ञानिक विचार स्थिर नहीं माने जाते; नए प्रमाण मिलने पर उनमें परिवर्तन व परिष्करण होता रहता है। यही बात विज्ञान को विश्वसनीय बनाती है।' },
        ]},
        { type: 'table', title: { en: 'Law vs Theory vs Principle', hi: 'नियम बनाम सिद्धांत बनाम आधारभूत सिद्धांत' },
          headers: [{ en: 'Term', hi: 'शब्द' }, { en: 'Meaning', hi: 'अर्थ' }, { en: 'NCERT example', hi: 'NCERT उदाहरण' }],
          rows: [
            [{ en: 'Law (नियम)', hi: 'नियम (Law)' }, { en: 'Describes a regular pattern observed in nature, in words or maths', hi: 'प्रकृति के नियमित पैटर्न का वर्णन, शब्दों या गणित में' }, { en: 'Newton\'s laws of motion — why we jerk when a bus stops suddenly', hi: 'न्यूटन के गति नियम — बस अचानक रुकने पर झटका क्यों लगता है' }],
            [{ en: 'Theory (सिद्धांत)', hi: 'सिद्धांत (Theory)' }, { en: 'Explains WHY the pattern occurs, based on collected evidence', hi: 'बताता है पैटर्न क्यों होता है, एकत्रित प्रमाणों के आधार पर' }, { en: 'Atomic theory — how molecules are formed', hi: 'परमाणु सिद्धांत — अणु कैसे बनते हैं' }],
            [{ en: 'Principle (आधारभूत सिद्धांत)', hi: 'आधारभूत सिद्धांत (Principle)' }, { en: 'Broad idea that helps understand given situations', hi: 'व्यापक विचार जो दी गई परिस्थितियाँ समझने में सहायता करता है' }, { en: 'Conservation of energy while climbing stairs', hi: 'सीढ़ियाँ चढ़ते समय ऊर्जा संरक्षण' }],
          ] },
        { type: 'diagram', kind: 'law-theory', caption: { en: 'Law describes the pattern · Theory explains why', hi: 'नियम पैटर्न बताता है · सिद्धांत कारण बताता है' } },
        { type: 'trap', body: { en: 'Biggest exam trap: "Theory means just a guess" — in science this is completely wrong. A theory is evidence-tested explanation.', hi: 'सबसे बड़ा ट्रैप: "सिद्धांत मतलब सिर्फ अनुमान" — विज्ञान में यह पूरी तरह गलत है। सिद्धांत प्रमाण-परीक्षित स्पष्टीकरण है।' } },
        { type: 'practice', q: { en: 'Atomic theory explaining how molecules form is an example of:', hi: 'अणु कैसे बनते हैं, यह समझाने वाला परमाणु सिद्धांत किसका उदाहरण है?' },
          options: [{ en: 'Law', hi: 'नियम' }, { en: 'Theory', hi: 'सिद्धांत' }, { en: 'Guess', hi: 'अनुमान' }, { en: 'Unit', hi: 'मात्रक' }],
          answer: 1, explain: { en: 'Theory explains why a pattern occurs, based on evidence.', hi: 'सिद्धांत प्रमाणों के आधार पर बताता है कि पैटर्न क्यों होता है।' } },
      ],
    },
    {
      id: 't5-prediction', minutes: 7,
      title: { en: 'Prediction — Science Looks Ahead', hi: 'पूर्वानुमान — विज्ञान आगे देखता है' },
      blocks: [
        { type: 'concept', title: { en: 'Core idea', hi: 'मुख्य विचार' }, points: [
          { en: 'A highly praised feature of science is its strong power of **prediction**: established laws, theories and models tell what will happen in new or different situations, even where experiment is not possible.', hi: 'विज्ञान की अत्यधिक सराहनीय विशेषता इसकी **पूर्वानुमान** करने की सशक्त क्षमता है: स्थापित नियम, सिद्धांत और मॉडल बताते हैं कि नवीन या भिन्न परिस्थितियों में क्या होगा, वहाँ भी जहाँ प्रयोग संभव नहीं।' },
          { en: 'Examples: how far a kicked football will go; how much CO₂ a reaction will produce or how soft baked bread will stay; how breathing changes while running.', hi: 'उदाहरण: किक मारी फुटबॉल कितनी दूर जाएगी; अभिक्रिया में कितनी CO₂ बनेगी या सेंकी ब्रेड कितनी नरम रहेगी; दौड़ते समय श्वास प्रक्रिया कैसे बदलेगी।' },
          { en: 'Predictions are **not mere guesses** — they are reasoned expectations based on evidence and careful thinking.', hi: 'पूर्वानुमान **केवल अनुमान नहीं** होते — ये प्रमाणों और सावधानीपूर्ण चिंतन पर आधारित तर्कयुक्त अपेक्षाएँ हैं।' },
          { en: 'When prediction matches observation, confidence grows. More importantly, when it does **not** match, scientists re-examine their assumptions, model and measurements. Prediction thus drives exploration forward.', hi: 'पूर्वानुमान और अवलोकन मिलें तो विश्वास बढ़ता है। अधिक महत्वपूर्ण: जब **न मिलें**, तो वैज्ञानिक अपनी धारणा, मॉडल और मापन का पुनः परीक्षण करते हैं। पूर्वानुमान अन्वेषण को आगे बढ़ाता है।' },
        ]},
        { type: 'example', title: { en: 'NCERT Example 1.2 — How to predict?', hi: 'NCERT उदाहरण 1.2 — पूर्वानुमान कैसे लगाएँ?' }, body: {
          en: 'Varsha says: "It will rain this afternoon because clouds look dark." Meghna should ask measurable questions: What was the sky like last time it rained? What is today\'s humidity — was it 80% before? What are wind speed and direction? Has temperature fallen like before rain? Good scientific questions are based on **measurable evidence and past patterns**; yes/no questions are not very useful.',
          hi: 'वर्षा कहती है: "आज दोपहर वर्षा होगी क्योंकि बादल काले दिख रहे हैं।" मेघना को मापन योग्य प्रश्न पूछने चाहिए: पिछली वर्षा में आकाश कैसा था? आज आर्द्रता कितनी है — क्या पहले 80 प्रतिशत थी? वायु की गति व दिशा क्या है? क्या तापमान वैसे ही कम हुआ जैसा वर्षा से पहले हुआ था? उत्तम वैज्ञानिक प्रश्न **मापन योग्य प्रमाणों और पिछले पैटर्न** पर आधारित होते हैं; हाँ/ना वाले प्रश्न बहुत उपयोगी नहीं होते।' } },
        { type: 'box', title: { en: 'Let\'s Go Further — Why weather forecasts go wrong', hi: 'आइए, और आगे बढ़ें — मौसम पूर्वानुमान कभी-कभी गलत क्यों?' }, body: {
          en: 'Weather depends on many changing factors: temperature, pressure, humidity and wind. Forecasts use measurements and models, yet small changes over time can grow large and completely change the result. So forecasts stay reliable for some hours to a few days, but reliability **decreases as time increases**.',
          hi: 'मौसम अनेक परिवर्तनशील कारकों पर निर्भर करता है: ताप, दाब, आर्द्रता और वायु। पूर्वानुमान मापन व मॉडल उपयोग करता है, फिर भी समय के साथ सूक्ष्म परिवर्तन बड़े होकर परिणाम पूरी तरह बदल सकते हैं। इसलिए पूर्वानुमान कुछ घंटों से कुछ दिनों तक विश्वसनीय रहते हैं, लेकिन समय बढ़ने पर विश्वसनीयता **कम होती जाती है**।' } },
        { type: 'box', title: { en: 'Think and Tell 1', hi: 'सोचिए और बताइए 1' }, body: {
          en: 'Think of a prediction you or a family member made recently (e.g. a cricket match result). Was it based on evidence and reasoning, or mere guess? How can scientific thinking improve such predictions? — Answer frame: check past pattern, measurable data, then predict.',
          hi: 'उस पूर्वानुमान पर विचार कीजिए जो आपने या परिवार के सदस्य ने हाल में किया हो (जैसे क्रिकेट मैच का परिणाम)। क्या वह प्रमाण व तर्क पर आधारित था या मात्र अनुमान पर? वैज्ञानिक सोच ऐसे पूर्वानुमानों में कैसे सुधार ला सकती है? — उत्तर का ढाँचा: पिछला पैटर्न देखो, मापन योग्य आँकड़े लो, फिर पूर्वानुमान लगाओ।' } },
        { type: 'practice', q: { en: 'Weather forecast reliability with increasing time:', hi: 'समय बढ़ने पर मौसम पूर्वानुमान की विश्वसनीयता:' },
          options: [{ en: 'Increases', hi: 'बढ़ती है' }, { en: 'Decreases', hi: 'कम होती है' }, { en: 'Stays 100%', hi: '100% रहती है' }, { en: 'Becomes zero instantly', hi: 'तुरंत शून्य हो जाती है' }],
          answer: 1, explain: { en: 'Small changes grow large; reliable for hours to a few days only.', hi: 'सूक्ष्म परिवर्तन बड़े हो जाते हैं; केवल घंटों से कुछ दिनों तक विश्वसनीय।' } },
      ],
    },
    {
      id: 't6-testing-claims', minutes: 6,
      title: { en: 'Testing Claims and Limits of Theories', hi: 'दावों की जाँच और सिद्धांतों की सीमाएँ' },
      blocks: [
        { type: 'concept', title: { en: 'Core idea', hi: 'मुख्य विचार' }, points: [
          { en: 'Even very successful theories have **limits** and can fail in new situations or with more precise measurements.', hi: 'अति सफल वैज्ञानिक सिद्धांतों की भी अपनी **सीमाएँ** होती हैं और नई परिस्थितियों या अधिक सटीक मापन पर वे असफल हो सकते हैं।' },
          { en: 'Such failures are **not weaknesses of science but its greatest strength**. When predictions do not match observations, scientists reject ideas on evidence, not on opinion or belief.', hi: 'ऐसी विफलताएँ विज्ञान की **दुर्बलताएँ नहीं, सबसे बड़ी शक्ति** हैं। पूर्वानुमान प्रेक्षणों से न मिलें तो वैज्ञानिक विचार को मत या विश्वास से नहीं, प्रमाणों के आधार पर अस्वीकार करते हैं।' },
          { en: 'No scientific theory is final or beyond questioning. Openness to correction by nature itself helps science understand our world.', hi: 'कोई वैज्ञानिक सिद्धांत अंतिम नहीं है और न ऐसा जिस पर सवाल न उठ सके। प्रकृति द्वारा स्वयं सुधार के प्रति खुलापन ही विज्ञान को संसार समझने में सहायक बनाता है।' },
        ]},
        { type: 'diagram', kind: 'eclipse', caption: { en: 'Fig. 1.2 — Total solar eclipse: only a play of shadows', hi: 'चित्र 1.2 — खग्रास सूर्य ग्रहण: केवल छायाओं का खेल' } },
        { type: 'didYouKnow', title: { en: 'Curiosity Box — Viral claim check: food during eclipse', hi: 'जिज्ञासा-सूत्र — वायरल दावे की जाँच: ग्रहण में भोजन' }, body: {
          en: 'Common belief: "Food should not be eaten during an eclipse because it becomes harmful." Scientific check: an eclipse is only a **play of shadows**. What physical changes actually happen? Any significant temperature change? Does food kept in eclipse shadow spoil? Conclusion: there is **no physical, chemical or biological evidence** supporting this claim.',
          hi: 'प्रचलित धारणा: "ग्रहण के दौरान भोजन नहीं खाना चाहिए, क्योंकि वह हानिकारक हो जाता है।" वैज्ञानिक जाँच: ग्रहण केवल **छायाओं का खेल** है। वास्तव में कौन-से भौतिक परिवर्तन होते हैं? क्या ताप में कोई महत्वपूर्ण परिवर्तन आता है? क्या ग्रहण की छाया में रखा भोजन खराब हो जाता है? निष्कर्ष: इस दावे का समर्थन करने वाला **कोई भौतिक, रासायनिक या जैविक प्रमाण नहीं** है।' } },
        { type: 'flowchart', title: { en: 'How to test any viral claim', hi: 'किसी भी वायरल दावे की जाँच कैसे करें' }, steps: [
          { en: 'State the claim clearly', hi: 'दावा स्पष्ट कहो' },
          { en: 'Ask what physical change should happen', hi: 'पूछो कौन-सा भौतिक परिवर्तन होना चाहिए' },
          { en: 'Measure it', hi: 'उसे मापो' },
          { en: 'Check physical, chemical, biological evidence', hi: 'भौतिक, रासायनिक, जैविक प्रमाण जाँचो' },
          { en: 'Accept or reject on evidence only', hi: 'केवल प्रमाण पर स्वीकार या अस्वीकार करो' },
        ]},
        { type: 'practice', q: { en: 'Food during eclipse becomes harmful — evidence status?', hi: 'ग्रहण में भोजन हानिकारक हो जाता है — प्रमाण की स्थिति?' },
          options: [{ en: 'Proved by physics', hi: 'भौतिकी से सिद्ध' }, { en: 'No physical, chemical or biological evidence', hi: 'कोई भौतिक, रासायनिक या जैविक प्रमाण नहीं' }, { en: 'Proved by chemistry', hi: 'रसायन से सिद्ध' }, { en: 'Temperature rises sharply', hi: 'ताप तेजी से बढ़ता है' }],
          answer: 1, explain: { en: 'Eclipse is only a play of shadows; no evidence supports the claim.', hi: 'ग्रहण केवल छायाओं का खेल है; दावे का कोई प्रमाण नहीं।' } },
      ],
    },
    {
      id: 't7-estimation', minutes: 8,
      title: { en: 'Estimation — Sensible Approximate Answers', hi: 'अनुमान — उचित सन्निकट उत्तर' },
      blocks: [
        { type: 'concept', title: { en: 'Core idea', hi: 'मुख्य विचार' }, points: [
          { en: 'Useful strategy: first understand the situation, identify the needed quantities, then check by **estimated calculation** whether the answer makes sense.', hi: 'सहायक कार्यनीति: पहले स्थिति समझो, आवश्यक राशियाँ पहचानो, फिर **अनुमानित आकलन** से जाँचो कि उत्तर का उचित अर्थ बनता है या नहीं।' },
          { en: 'Exact values are not always needed at the start. An approximate value is enough to judge whether a result is reasonable, unreasonable or impossible.', hi: 'तर्क के प्रारंभिक चरणों में सटीक मान हमेशा आवश्यक नहीं। सन्निकट मान पर्याप्त है यह जानने के लिए कि परिणाम उचित है, अनुचित है या असंभव।' },
          { en: 'Estimation builds intuition that catches errors and builds confidence in your own thinking. In science, **careful reasoning matters more than exact calculation**.', hi: 'अनुमान से सहज प्रज्ञा जागृत होती है जो त्रुटियाँ पहचानती है और आत्मविश्वास बढ़ाती है। विज्ञान में **ध्यानपूर्ण तर्क को सटीक गणनाओं से अधिक महत्व** दिया जाता है।' },
        ]},
        { type: 'box', title: { en: 'Let\'s Go Further — Rice for a family of four', hi: 'आइए, और आगे बढ़ें — चार सदस्यीय परिवार के लिए चावल' }, body: {
          en: 'Assume all energy comes only from rice (Fig. 1.3, rice cooking on gas stove). An average adult needs about **2000–2500 kcal** energy. Find energy from 100 g cooked rice and estimate the family\'s daily need. Aim is not an exact number but checking sense: **100 g rice for a month is far too little, some tonnes far too much**. Estimation connects science to daily questions of food and resources.',
          hi: 'मान लो सारी ऊर्जा केवल चावल से मिलती है (चित्र 1.3, गैस स्टोव पर पकता चावल)। औसत वयस्क को लगभग **2000–2500 kcal** ऊर्जा चाहिए। 100 g पके चावल की ऊर्जा ज्ञात करके परिवार की दैनिक आवश्यकता का अनुमान लगाओ। उद्देश्य सटीक संख्या नहीं, अर्थ जाँचना है: **एक माह के लिए 100 g चावल बहुत कम है, कुछ टन बहुत अधिक**। अनुमान विज्ञान को भोजन व संसाधनों के दैनिक प्रश्नों से जोड़ता है।' } },
        { type: 'example', title: { en: 'NCERT Example 1.3 — Air breathed in one day', hi: 'NCERT उदाहरण 1.3 — एक दिन में श्वास की वायु' }, body: {
          en: 'At rest we breathe **12–15 times per minute**; one day has 60 × 24 = **1440 minutes**, so about **18–22 thousand breaths**, roughly **20,000 breaths/day**. A balloon of about **2 litres** needs 4–5 breaths to fill, so one breath ≈ **0.5 litre**. Total ≈ **10,000 litres of air per day**. Cross-check: filling a balloon takes ~20 seconds, so 3 balloons/minute × 2 L × 1440 min ≈ **8640 litres** — very close to 10,000 L. Continuous balloon-filling would tire us, resting breathing does not.',
          hi: 'विश्राम में हम **12–15 बार प्रति मिनट** श्वास लेते हैं; एक दिन में 60 × 24 = **1440 मिनट**, अर्थात लगभग **18–22 हजार श्वास**, करीब **20 हजार श्वास प्रतिदिन**। लगभग **2 लीटर** का गुब्बारा भरने में 4–5 श्वास लगती हैं, इसलिए एक श्वास ≈ **0.5 लीटर**। कुल ≈ **10,000 लीटर वायु प्रतिदिन**। जाँच: गुब्बारा फुलाने में ~20 सेकंड, अर्थात 3 गुब्बारे/मिनट × 2 L × 1440 मिनट ≈ **8640 लीटर** — 10,000 L के बहुत समीप। लगातार गुब्बारे फुलाने से थक जाएँगे, आराम से श्वास लेने से नहीं।' } },
        { type: 'formula', title: { en: 'Estimation formula box', hi: 'अनुमान सूत्र बॉक्स' }, lines: [
          'Breaths/day ≈ 14 × 1440 ≈ 20,000',
          'Air/day ≈ 20,000 × 0.5 L ≈ 10,000 L',
          'Cross-check: 3 balloons/min × 2 L × 1440 ≈ 8640 L',
          'Adult energy need ≈ 2000–2500 kcal/day',
        ] },
        { type: 'box', title: { en: 'Think and Tell 2', hi: 'सोचिए और बताइए 2' }, body: {
          en: 'Describe one situation where an estimated answer is enough (e.g. rice for a month, air per day) and one where a very precise value is needed (e.g. medicine dose, fuel calculation in SI units).',
          hi: 'एक स्थिति बताइए जहाँ अनुमानित उत्तर पर्याप्त हो (जैसे माह भर का चावल, दिन भर की वायु) और एक जहाँ बहुत सटीक मान चाहिए (जैसे दवा की खुराक, SI इकाई में ईंधन गणना)।' } },
        { type: 'practice', q: { en: 'Approximate air breathed by a person in one day (NCERT estimate):', hi: 'एक व्यक्ति द्वारा एक दिन में श्वास ली गई वायु का अनुमान (NCERT):' },
          options: ['100 litres', '1000 litres', '10,000 litres', '1,00,000 litres'],
          answer: 2, explain: { en: '20,000 breaths × 0.5 L ≈ 10,000 L; cross-check 8640 L.', hi: '20,000 श्वास × 0.5 L ≈ 10,000 L; जाँच 8640 L।' } },
      ],
    },
    {
      id: 't8-branches', minutes: 7,
      title: { en: 'Branches of Science Work Together', hi: 'विज्ञान की शाखाएँ मिलकर काम करती हैं' },
      blocks: [
        { type: 'concept', title: { en: 'Core idea', hi: 'मुख्य विचार' }, points: [
          { en: 'After Class 10, science divides into **Physics, Chemistry, Biology and Earth Science**. Class 9–10 chapters also focus on some of these areas.', hi: 'कक्षा 10 के पश्चात विज्ञान **भौतिकी, रसायन, जीव विज्ञान और पृथ्वी विज्ञान** में विभाजित होता है। कक्षा 9–10 के अध्याय भी इनमें से कुछ क्षेत्रों पर ध्यान देते हैं।' },
          { en: 'But nature has **no dividing lines**. Divisions are made by us only to organise knowledge; they are not independent of each other.', hi: 'परंतु प्रकृति की **कोई विभाजन रेखाएँ नहीं** होतीं। विभाजन केवल ज्ञान व्यवस्थित करने के लिए हमारे द्वारा बनाए गए हैं; ये एक-दूसरे से स्वतंत्र नहीं हैं।' },
          { en: 'Real problems — climate change, developing medicines, designing sustainable technology — need ideas from many subjects together.', hi: 'वास्तविक समस्याएँ — जलवायु परिवर्तन, औषधियाँ विकसित करना, सतत प्रौद्योगिकी अभिकल्पित करना — कई विषयों के विचार एक साथ माँगती हैं।' },
          { en: 'Science is naturally linked with mathematics, technology, art and social science. Understanding the world fully needs many styles of knowledge and expression that complete each other.', hi: 'विज्ञान का गणित, प्रौद्योगिकी, कला और सामाजिक विज्ञान से स्वाभाविक संबंध है। संसार को पूर्णतः समझने के लिए ज्ञान व अभिव्यक्ति की अनेक शैलियाँ जोड़नी होती हैं जो एक-दूसरे को पूर्ण करती हैं।' },
          { en: 'Even if you do not choose science after Class 10, scientific attitude stays useful: understanding technology around you, critically evaluating information, and understanding your world.', hi: 'कक्षा 10 के बाद विज्ञान न भी चुनें, तो भी वैज्ञानिक दृष्टिकोण उपयोगी रहेगा: आस-पास की प्रौद्योगिकी समझना, सूचनाओं का आलोचनात्मक मूल्यांकन और अपने संसार को समझना।' },
        ]},
        { type: 'diagram', kind: 'branches', caption: { en: 'Four branches, one nature — no dividing lines', hi: 'चार शाखाएँ, एक प्रकृति — कोई विभाजन रेखा नहीं' } },
        { type: 'box', title: { en: 'Let\'s Go Further — How does a mask really work?', hi: 'आइए, और आगे बढ़ें — मास्क वास्तव में कैसे कार्य करता है?' }, body: {
          en: 'During COVID-19 we all used masks for protection (Fig. 1.4, collection of surgical masks). Understanding a mask needs **Physics** (particle motion and electrostatic attraction), **Chemistry** (properties of polymer fibres), **Biology** (size and nature of virus) and **Mathematics** (modelling airflow and filtration efficiency).',
          hi: 'कोविड-19 महामारी में हम सभी ने सुरक्षा हेतु मास्क प्रयोग किया (चित्र 1.4, शल्य चिकित्सा मास्कों का संग्रह)। मास्क समझने के लिए **भौतिकी** (कणीय गति व वैद्युत स्थैतिक आकर्षण), **रसायन** (बहुलक रेशों के गुणधर्म), **जीव विज्ञान** (विषाणु की आमाप व प्रकृति) और **गणित** (वायुप्रवाह व निस्यंदन दक्षता का प्रतिरूपण) चाहिए।' } },
        { type: 'table', title: { en: 'Mask — which branch explains what', hi: 'मास्क — कौन-सी शाखा क्या समझाती है' },
          headers: [{ en: 'Branch', hi: 'शाखा' }, { en: 'Role in mask', hi: 'मास्क में भूमिका' }],
          rows: [
            [{ en: 'Physics (भौतिकी)', hi: 'भौतिकी (Physics)' }, { en: 'Particle motion, electrostatic attraction', hi: 'कणीय गति, वैद्युत स्थैतिक आकर्षण' }],
            [{ en: 'Chemistry (रसायन)', hi: 'रसायन (Chemistry)' }, { en: 'Properties of polymer fibres', hi: 'बहुलक रेशों के गुणधर्म' }],
            [{ en: 'Biology (जीव विज्ञान)', hi: 'जीव विज्ञान (Biology)' }, { en: 'Size and nature of virus', hi: 'विषाणु की आमाप व प्रकृति' }],
            [{ en: 'Mathematics (गणित)', hi: 'गणित (Mathematics)' }, { en: 'Airflow and filtration efficiency modelling', hi: 'वायुप्रवाह व निस्यंदन दक्षता प्रतिरूपण' }],
          ] },
        { type: 'box', title: { en: 'Think and Tell 3', hi: 'सोचिए और बताइए 3' }, body: {
          en: 'Choose a daily object (pressure cooker or mobile phone) or a real problem (traffic jam near your school). List what Physics, Chemistry, Biology, Earth Science or Mathematics contribute, and show how at least two branches connect in your example.',
          hi: 'दैनिक वस्तु (प्रेशर कुकर या मोबाइल फोन) अथवा वास्तविक समस्या (विद्यालय के पास ट्रैफिक जाम) चुनिए। सूचीबद्ध कीजिए कि भौतिकी, रसायन, जीव विज्ञान, पृथ्वी विज्ञान या गणित से कौन-से दृष्टिकोण संबंधित हैं, और दिखाइए कि कम-से-कम दो शाखाएँ परस्पर कैसे जुड़ी हैं।' } },
        { type: 'concept', title: { en: 'Chapter closing line', hi: 'अध्याय की अंतिम पंक्ति' }, points: [
          { en: 'Set out on your journey of exploration — observing deeply through the **magnifying lens of evidence** and guided by the **compass of curiosity**. Happy exploring!', hi: 'अन्वेषण की यात्रा पर निकल पड़िए — **प्रमाणों के आवर्धक लेंस** से गहराई से निरीक्षण करते हुए और **जिज्ञासा के दिशा-सूचक** से मार्गदर्शित होते हुए। अन्वेषण की शुभ यात्रा!' },
        ]},
        { type: 'practice', q: { en: 'Mask filtration efficiency modelling belongs to:', hi: 'मास्क निस्यंदन दक्षता का प्रतिरूपण किससे संबंधित है?' },
          options: [{ en: 'Chemistry', hi: 'रसायन' }, { en: 'Biology', hi: 'जीव विज्ञान' }, { en: 'Mathematics', hi: 'गणित' }, { en: 'Earth Science', hi: 'पृथ्वी विज्ञान' }],
          answer: 2, explain: { en: 'Airflow and filtration efficiency modelling = Mathematics.', hi: 'वायुप्रवाह व निस्यंदन दक्षता प्रतिरूपण = गणित।' } },
      ],
    },
  ],
  revision60: [
    'Science = curiosity + evidence + revision (not fact collection)',
    'Model = simplify deliberately · Saha: star = hot gas, colour ↔ temperature',
    'c = 299792458 m/s · celeritas (Latin) · SI units compulsory',
    'Fuel error: 22,300 kg needed, 15,000 L short (pound vs kg)',
    'Law = pattern · Theory = why (NOT a guess) · Principle = broad idea',
    'Prediction = evidence-based · Weather reliable hours–few days only',
    'Eclipse food claim: no physical/chemical/biological evidence',
    'Estimation: 20,000 breaths/day ≈ 10,000 L air · Adult 2000–2500 kcal',
    'Branches: Physics Chemistry Biology Earth Science — nature has no lines',
    'Mask: Physics + Chemistry + Biology + Mathematics together',
  ],
  faq: [
    { q: { en: 'Why start with this chapter first?', hi: 'पहला अध्याय यही क्यों?' }, a: { en: 'It is the foundation: SI units, models, law vs theory and estimation are used in every later chapter and asked directly in railway exams.', hi: 'यह नींव है: SI मात्रक, मॉडल, नियम बनाम सिद्धांत और अनुमान हर अगले अध्याय में काम आते हैं और रेलवे परीक्षा में सीधे पूछे जाते हैं।' } },
    { q: { en: 'Is theory just a guess in science?', hi: 'क्या विज्ञान में सिद्धांत सिर्फ अनुमान है?' }, a: { en: 'No. A theory is an evidence-tested explanation of why a pattern occurs.', hi: 'नहीं। सिद्धांत प्रमाण-परीक्षित स्पष्टीकरण है कि पैटर्न क्यों होता है।' } },
    { q: { en: 'What is the exact value of speed of light?', hi: 'प्रकाश की गति का ठीक मान क्या है?' }, a: { en: '299792458 m/s, symbol c from Latin celeritas.', hi: '299792458 m/s, प्रतीक c लैटिन celeritas से।' } },
  ],
};
