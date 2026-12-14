/**
 * Lightweight bilingual RRB PYQs (~3-4 KB) for the inline 30-Second Prep Check
 * embedded on SEO landing pages (Zone pages, Exam-Info pages, NTPC Post pages).
 * Keeps SEO chunks small while giving quick-search visitors an instant interactive hook.
 */

const SETS = {
  ntpc: [
    {
      id: 'mini_ntpc_1',
      tag: 'RRB NTPC • Polity',
      q: {
        en: 'The procedure for amendment of the Indian Constitution is borrowed from which country?',
        hi: 'भारतीय संविधान में संशोधन की प्रक्रिया किस देश के संविधान से ली गई है?',
      },
      options: {
        en: ['United Kingdom', 'Canada', 'South Africa', 'Japan'],
        hi: ['यूनाइटेड किंगडम', 'कनाडा', 'दक्षिण अफ्रीका', 'जापान'],
      },
      correctIndex: 2,
      explain: {
        en: 'Article 368 (Constitutional Amendment) was borrowed from South Africa.',
        hi: 'अनुच्छेद 368 (संविधान संशोधन की प्रक्रिया) दक्षिण अफ्रीका के संविधान से ली गई है।',
      },
    },
    {
      id: 'mini_ntpc_2',
      tag: 'RRB NTPC • Current GK',
      q: {
        en: 'Vizhinjam International Deepwater Seaport is located in which Indian state?',
        hi: 'विझिनजम इंटरनेशनल डीपवॉटर सीपोर्ट किस भारतीय राज्य में स्थित है?',
      },
      options: {
        en: ['Kerala', 'Tamil Nadu', 'Karnataka', 'Andhra Pradesh'],
        hi: ['केरल', 'तमिलनाडु', 'कर्नाटक', 'आंध्र प्रदेश'],
      },
      correctIndex: 0,
      explain: {
        en: 'Vizhinjam International Seaport is in Thiruvananthapuram district, Kerala.',
        hi: 'विझिनजम बंदरगाह केरल के तिरुवनंतपुरम जिले में स्थित है।',
      },
    },
    {
      id: 'mini_ntpc_3',
      tag: 'RRB NTPC • Railways GK',
      q: {
        en: 'Where is the headquarters of the East Central Railway (ECR) zone located?',
        hi: 'पूर्व मध्य रेलवे (ECR) ज़ोन का मुख्यालय कहाँ स्थित है?',
      },
      options: {
        en: ['Patna', 'Hajipur', 'Kolkata', 'Bilaspur'],
        hi: ['पटना', 'हाजीपुर', 'कोलकाता', 'बिलासपुर'],
      },
      correctIndex: 1,
      explain: {
        en: 'East Central Railway (ECR) is headquartered at Hajipur, Bihar.',
        hi: 'पूर्व मध्य रेलवे (ECR) का मुख्यालय हाजीपुर (बिहार) में स्थित है।',
      },
    },
  ],
  alp: [
    {
      id: 'mini_alp_1',
      tag: 'RRB ALP • Science & Engg',
      q: {
        en: 'Which type of lever has the load positioned between the fulcrum and the effort?',
        hi: 'किस प्रकार के उत्तोलक में भार (Load), आलंब (Fulcrum) और आयास (Effort) के बीच होता है?',
      },
      options: {
        en: ['First class lever', 'Second class lever', 'Third class lever', 'Fourth class lever'],
        hi: ['प्रथम श्रेणी उत्तोलक', 'द्वितीय श्रेणी उत्तोलक', 'तृतीय श्रेणी उत्तोलक', 'चतुर्थ श्रेणी उत्तोलक'],
      },
      correctIndex: 1,
      explain: {
        en: 'In a Second Class lever (e.g. wheelbarrow, nutcracker), Load lies between Fulcrum and Effort.',
        hi: 'द्वितीय श्रेणी के उत्तोलक (जैसे सरोता, एक पहिया ठेला) में भार बीच में होता है।',
      },
    },
    {
      id: 'mini_alp_2',
      tag: 'RRB ALP • Physics',
      q: {
        en: 'Which statement about the speed of sound is correct?',
        hi: 'ध्वनि की चाल के संबंध में कौन-सा कथन सही है?',
      },
      options: {
        en: [
          'Speed increases as temperature rises',
          'Temperature has no effect on speed',
          'Speed is equal in solids and gases',
          'Speed is highest in vacuum',
        ],
        hi: [
          'तापमान बढ़ने पर ध्वनि की चाल बढ़ती है',
          'तापमान का चाल पर कोई प्रभाव नहीं पड़ता',
          'ठोस और गैस में चाल समान होती है',
          'निर्वात में चाल अधिकतम होती है',
        ],
      },
      correctIndex: 0,
      explain: {
        en: 'Sound travels faster when medium temperature increases; it cannot travel in vacuum.',
        hi: 'माध्यम का तापमान बढ़ने पर ध्वनि की चाल बढ़ती है; निर्वात में ध्वनि नहीं चलती।',
      },
    },
    {
      id: 'mini_alp_3',
      tag: 'RRB ALP • Medical A-1',
      q: {
        en: 'What distant vision is required without glasses for RRB ALP A-1 medical standard?',
        hi: 'RRB ALP के A-1 मेडिकल मानक में बिना चश्मे के दूर की दृष्टि कितनी होनी चाहिए?',
      },
      options: {
        en: ['6/6 in both eyes', '6/9 and 6/12 with glasses', '6/12 in better eye only', '6/18 in both eyes'],
        hi: ['दोनों आँखों में 6/6', 'चश्मे के साथ 6/9 व 6/12', 'केवल बेहतर आँख में 6/12', 'दोनों आँखों में 6/18'],
      },
      correctIndex: 0,
      explain: {
        en: 'ALP requires strict A-1 medical fitness: 6/6 distant vision in both eyes without glasses.',
        hi: 'ALP (A-1 मेडिकल) के लिए बिना चश्मे दोनों आँखों में 6/6 दृष्टि अनिवार्य है।',
      },
    },
  ],
  groupd: [
    {
      id: 'mini_gd_1',
      tag: 'RRB Group D • Biology',
      q: {
        en: 'Which type of joint is present in the human knee, allowing it to bend and straighten?',
        hi: 'मनुष्य के घुटने में किस प्रकार की संधि होती है जो उसे मोड़ने और सीधा करने देती है?',
      },
      options: {
        en: ['Ball and socket joint', 'Pivot joint', 'Hinge joint', 'Fixed joint'],
        hi: ['कन्दुक-खल्लिका संधि', 'धुराग्र संधि (Pivot)', 'हिंज संधि (Hinge)', 'अचल संधि (Fixed)'],
      },
      correctIndex: 2,
      explain: {
        en: 'The knee and elbow are Hinge joints, allowing movement in one plane.',
        hi: 'घुटना और कोहनी हिंज संधि (Hinge joint) के उदाहरण हैं।',
      },
    },
    {
      id: 'mini_gd_2',
      tag: 'RRB Group D • Biology',
      q: {
        en: 'Where does gametogenesis occur in human males and females, respectively?',
        hi: 'पुरुष और स्त्री जनन अंगों में क्रमशः युग्मकजनन (Gametogenesis) कहाँ होता है?',
      },
      options: {
        en: ['Testes and fallopian tube', 'Urethra and cervix', 'Testes and ovaries', 'Urethra and ovaries'],
        hi: ['वृषण और डिम्बवाहिनी नलिका में', 'मूत्रमार्ग और गर्भाशय ग्रीवा में', 'वृषण और अंडाशय में', 'मूत्रमार्ग और अंडाशय में'],
      },
      correctIndex: 2,
      explain: {
        en: 'Spermatogenesis occurs in the testes and oogenesis occurs in the ovaries.',
        hi: 'शुक्राणुजनन वृषण (Testes) में और अंडाणुजनन अंडाशय (Ovaries) में होता है।',
      },
    },
    {
      id: 'mini_gd_3',
      tag: 'RRB Group D • Chemistry',
      q: {
        en: 'Why are gangue impurities removed from metal ores before extraction?',
        hi: 'धातु निष्कर्षण से पहले अयस्कों से अशुद्धियाँ (Gangue) क्यों दूर की जाती हैं?',
      },
      options: {
        en: [
          'To obtain pure metal efficiently',
          'To make the ore colourful',
          'To increase the weight of ore',
          'To stop oxidation permanently',
        ],
        hi: [
          'अयस्क से शुद्ध धातु प्राप्त करने के लिए',
          'अयस्क को रंगीन बनाने के लिए',
          'अयस्क का भार बढ़ाने के लिए',
          'ऑक्सीकरण को हमेशा रोकने के लिए',
        ],
      },
      correctIndex: 0,
      explain: {
        en: 'Ore dressing / concentration removes rocky impurities (gangue) to extract pure metal.',
        hi: 'सांद्रण द्वारा अवांछित अशुद्धियाँ हटाकर शुद्ध धातु का निष्कर्षण आसान बनाया जाता है।',
      },
    },
  ],
};

export function getInlineMiniPyqs(examKey = 'ntpc') {
  const k = String(examKey || '').toLowerCase();
  if (k.includes('alp') || k.includes('tech')) return SETS.alp;
  if (k.includes('group')) return SETS.groupd;
  if (k.includes('zone')) {
    return [SETS.ntpc[2], SETS.groupd[0], SETS.alp[1]];
  }
  return SETS.ntpc;
}
