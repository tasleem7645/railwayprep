/**
 * RailwayPrep Notes v2 — scratch structure (preview).
 * Hierarchy: Subject -> Class/Track -> Chapter -> Topic cards.
 * Every chapter follows the same complete template:
 * concept cards, formula box, worked examples, NCERT activities,
 * did-you-know, box content, mobile-safe tables, flowchart, diagram,
 * trap alerts, practice questions and a 60-second revision strip.
 */
export const NOTES_V2_STRUCTURE = [
  {
    id: 'science',
    name: { en: 'Science (NCERT)', hi: 'विज्ञान (NCERT)' },
    groups: [
      {
        id: 'class9',
        name: { en: 'Class 9', hi: 'कक्षा 9' },
        chapters: [
          'Entering the World of Secondary Science',
          'The Fundamental Unit of Life — Cell',
          'Tissues in Action',
          'Describing Motion Around Us',
          'Exploring Mixtures and Their Separation',
          'Effect of Forces on Motion',
          'Work, Energy and Simple Machines',
          'A Journey Inside the Atom',
          'Particulate Nature of Matter',
          'Sound Waves',
          'Reproduction — Continuity of Life',
          'Diversity in the Living World',
          'Earth as a System',
        ].map((title, i) => ({ n: i + 1, title, status: 'queued' })),
      },
      {
        id: 'class10',
        name: { en: 'Class 10', hi: 'कक्षा 10' },
        chapters: [
          'Chemical Reactions and Equations',
          'Acids, Bases and Salts',
          'Metals and Non-metals',
          'Carbon and Its Compounds',
          'Life Processes',
          'Control and Coordination',
          'How Do Organisms Reproduce?',
          'Heredity',
          'Light — Reflection and Refraction',
          'The Human Eye and the Colourful World',
          'Electricity',
          'Magnetic Effects of Electric Current',
          'Our Environment',
        ].map((title, i) => ({
          n: i + 1,
          title,
          status: i === 10 ? 'sample' : 'queued',
        })),
      },
    ],
  },
  {
    id: 'maths',
    name: { en: 'Mathematics', hi: 'गणित' },
    groups: [
      {
        id: 'arithmetic',
        name: { en: 'Arithmetic', hi: 'अंकगणित' },
        chapters: [
          'Number System',
          'Percentage',
          'Profit, Loss and Discount',
          'Simple and Compound Interest',
          'Ratio, Proportion and Mixture',
          'Average',
          'Time and Work',
          'Time, Speed, Distance and Trains',
        ].map((title, i) => ({ n: i + 1, title, status: 'queued' })),
      },
      {
        id: 'advanced',
        name: { en: 'Advanced Mathematics', hi: 'उच्च गणित' },
        chapters: [
          'Algebra',
          'Geometry',
          'Mensuration',
          'Trigonometry and Heights and Distances',
          'Statistics and Data Interpretation',
        ].map((title, i) => ({ n: i + 9, title, status: 'queued' })),
      },
    ],
  },
  {
    id: 'reasoning',
    name: { en: 'Reasoning', hi: 'रीज़निंग' },
    groups: [
      {
        id: 'reasoning-core',
        name: { en: 'Core Reasoning', hi: 'मुख्य रीज़निंग' },
        chapters: [
          'Number and Letter Series',
          'Coding–Decoding',
          'Blood Relations',
          'Direction Sense',
          'Syllogism',
          'Analogy and Classification',
          'Calendar and Clock',
          'Mirror and Water Images',
          'Paper Cutting and Folding',
          'Venn Diagrams',
        ].map((title, i) => ({ n: i + 1, title, status: 'planned' })),
      },
    ],
  },
  {
    id: 'gk',
    name: { en: 'General Awareness', hi: 'सामान्य जागरूकता' },
    groups: [
      {
        id: 'gk-core',
        name: { en: 'Static GK', hi: 'स्टैटिक GK' },
        chapters: [
          'Indian Polity and Constitution',
          'Indian History',
          'Geography of India',
          'Indian Economy',
          'Railway GK — Zones, History and Records',
          'Awards, Books and Important Days',
          'Sports',
          'Current Affairs Capsule',
        ].map((title, i) => ({ n: i + 1, title, status: 'planned' })),
      },
    ],
  },
];

export const NOTES_V2_TEMPLATE = [
  { en: 'Topic cards — one card per topic', hi: 'टॉपिक कार्ड — हर टॉपिक का अलग कार्ड' },
  { en: 'Concept in simple words, then formula', hi: 'पहले आसान भाषा में कॉन्सेप्ट, फिर सूत्र' },
  { en: 'Worked examples from NCERT', hi: 'NCERT के हल किए उदाहरण' },
  { en: 'Every NCERT activity with its conclusion', hi: 'हर NCERT क्रियाकलाप, निष्कर्ष सहित' },
  { en: 'Did-you-know and box content', hi: 'क्या आप जानते हैं और बॉक्स सामग्री' },
  { en: 'Diagrams and flowcharts on every topic', hi: 'हर टॉपिक पर आरेख और फ्लोचार्ट' },
  { en: 'Mobile-safe tables — never cut off', hi: 'मोबाइल-सुरक्षित तालिकाएँ — कभी कटें नहीं' },
  { en: 'Trap alerts and practice questions', hi: 'ट्रैप अलर्ट और अभ्यास प्रश्न' },
  { en: '60-second revision at the end', hi: 'अंत में 60-सेकंड रिवीज़न' },
];
