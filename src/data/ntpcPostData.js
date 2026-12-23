// RRB NTPC post-wise pages (REA batch 1, preview).
//
// Facts: December 2026 cycle figures verified from PIB / official-notice
// reporting and supplied for this batch. Nothing here invents a vacancy
// count, pay figure, date or eligibility rule. Job-profile text is written
// originally for RailwayPrep. Always confirm final details in the official
// CEN notification on your zone RRB website.

export const NTPC_POST_LAST_UPDATED = '11 December 2026';

export const MEDICAL_VISION_NOTES = {
  A2: 'A2 medical standard: distant vision 6/9 and 6/9 without glasses. Candidates who have undergone Lasik or other refractive surgery are not eligible for A2/A3 posts.',
  A3: 'A3 medical standard: distant vision 6/9 and 6/9 with or without glasses, up to 2D. Candidates who have undergone Lasik or other refractive surgery are not eligible for A2/A3 posts.',
  B2: 'B2 medical standard: distant vision 6/9 and 6/12 with or without glasses, up to 4D.',
  C2: 'C2 medical standard: distant vision 6/12 in the better eye, with or without glasses.',
};

const GRADUATE = {
  cen: 'CEN 06/2026',
  cycleLabel: 'RRB NTPC Graduate',
  qualification: 'University degree (graduation) from a recognised university',
  age: '18–33 years as on 1 January 2027',
  applications: '8 October – 6 November 2026 (extended to 8 November 2026)',
  selection: 'CBT-1, CBT-2, document verification and medical examination. The typing skill test has been dispensed with for typist posts in this cycle.',
  selectionShort: 'CBT-1 → CBT-2 → DV → Medical',
};

const UNDERGRADUATE = {
  cen: 'CEN 07/2026',
  cycleLabel: 'RRB NTPC Undergraduate (12th level)',
  qualification: 'Class 12 (10+2) with at least 50% aggregate marks (exemptions as per the official notification)',
  age: null,
  applications: '15 October – 13 November 2026',
  selection: 'CBT-1, CBT-2, document verification and medical examination. The typing skill test has been dispensed with for typist posts in this cycle.',
  selectionShort: 'CBT-1 → CBT-2 → DV → Medical',
};

const STATION_MASTER = {
  cen: 'CEN 08/2026',
  cycleLabel: 'RRB Station Master (separate recruitment)',
  qualification: 'University degree (graduation) from a recognised university',
  age: '20–33 years as on 1 January 2027',
  applications: null,
  selection: 'CBT, CBAT (computer-based aptitude test), document verification and medical examination.',
  selectionShort: 'CBT → CBAT → DV → Medical',
};

function faqsFor(post) {
  const faqs = [
    {
      q: `How many vacancies are there for RRB NTPC ${post.name} in 2026?`,
      a: `${post.cen} has ${post.vacancies.toLocaleString('en-IN')} vacancies for ${post.name}. Vacancy counts can change through corrigenda, so confirm the final figure and the zone-wise breakup in the official notification on your zone RRB website.`,
    },
    {
      q: `What is the salary of ${post.name} in Indian Railways?`,
      a: `${post.name} is a Level ${post.level} post. The initial pay is ₹${post.initialPay.toLocaleString('en-IN')} per month in the pay scale ₹${post.payScale}, plus allowances as applicable under railway rules.`,
    },
    {
      q: `What qualification is needed for ${post.name}?`,
      a: `The qualification for this post under ${post.cen} is: ${post.qualification}.${post.age ? ` The age limit is ${post.age}, with relaxation for reserved categories as per government rules in the official notification.` : ' Check the age limit and category relaxation in the official notification.'}`,
    },
    {
      q: `What is the medical standard for ${post.name}?`,
      a: MEDICAL_VISION_NOTES[post.medical],
    },
    {
      q: `How can I prepare for the ${post.name} exam?`,
      a: `Selection is through ${post.selectionShort.replaceAll(' → ', ', ')}. Practise with free bilingual NTPC mock tests and topic-wise previous-year questions on RailwayPrep — a free mock test can be started after a free signup.`,
    },
  ];
  return faqs;
}

const POSTS = [
  {
    slug: 'rrb-ntpc-chief-commercial-cum-ticket-supervisor',
    name: 'Chief Commercial cum Ticket Supervisor',
    ...GRADUATE,
    level: 6,
    initialPay: 35400,
    payScale: '35,400–1,12,400',
    medical: 'B2',
    vacancies: 127,
    department: 'Traffic (Commercial)',
    jobProfile: [
      'The Chief Commercial cum Ticket Supervisor leads commercial work at a station or in a commercial office: supervising ticket booking and checking staff, overseeing parcel and goods commercial documentation, and handling passenger commercial complaints and refunds as per railway rules.',
      'It is a supervisory desk-and-station role rather than a train-running role. Day-to-day work involves staff rosters, cash and ticket stock accountability, commercial inspections and coordination with the station manager and divisional commercial office.',
    ],
    prefer:
      'Prefer this post high if you want the highest NTPC Graduate pay level (Level 6) with a commercial, largely station/office-based profile and a B2 medical standard. Vacancies are the fewest among graduate posts (127), so the effective cutoff for this preference is usually the most competitive.',
  },
  {
    slug: 'rrb-ntpc-goods-train-manager',
    name: 'Goods Train Manager',
    ...GRADUATE,
    level: 5,
    initialPay: 29200,
    payScale: '29,200–92,300',
    medical: 'A2',
    vacancies: 2750,
    department: 'Traffic (Operating)',
    jobProfile: [
      'The Goods Train Manager (earlier called Goods Guard) is in charge of a goods train on the run: checking wagon documents and load particulars before departure, exchanging signals with the loco pilot, protecting the train during halts and reporting irregularities en route.',
      'The work is operational and shift-based, including night duty and travel over the section. It carries direct responsibility for the safe movement of freight trains along with the loco pilot and station staff.',
    ],
    prefer:
      'Prefer this post high if you meet the strict A2 vision standard without glasses and are comfortable with shift duty and train operations. With 2,750 vacancies it is by far the largest graduate post, so it is also the most realistic route to selection for many candidates.',
  },
  {
    slug: 'rrb-ntpc-junior-accounts-assistant-cum-typist',
    name: 'Junior Accounts Assistant cum Typist',
    ...GRADUATE,
    level: 5,
    initialPay: 29200,
    payScale: '29,200–92,300',
    medical: 'C2',
    vacancies: 300,
    department: 'Accounts',
    jobProfile: [
      'The Junior Accounts Assistant cum Typist works in the railway accounts office: maintaining bills and vouchers, assisting with salary and provident fund accounting, data entry on railway accounting systems and routine correspondence.',
      'It is an office-hours desk job in divisional or workshop accounts offices, with work governed by railway finance and accounts rules.',
    ],
    prefer:
      'Prefer this post high if you want a Level 5 office job with regular hours and the most relaxed C2 medical standard. In this cycle the typing skill test has been dispensed with for typist posts, so selection rests on CBT-1 and CBT-2 merit.',
  },
  {
    slug: 'rrb-ntpc-senior-clerk-cum-typist',
    name: 'Senior Clerk cum Typist',
    ...GRADUATE,
    level: 5,
    initialPay: 29200,
    payScale: '29,200–92,300',
    medical: 'C2',
    vacancies: 371,
    department: 'General (various departments)',
    jobProfile: [
      'The Senior Clerk cum Typist handles establishment and office work across railway departments: maintaining service records and files, preparing letters and statements, data entry and assisting officers with routine administrative work.',
      'Postings are typically in divisional offices, workshops or station offices, with regular office hours and desk-based duties.',
    ],
    prefer:
      'Prefer this post high if you want a Level 5 desk job with the C2 medical standard and do not mind general office work in any department. The typing skill test has been dispensed with for typist posts in this cycle.',
  },
  {
    slug: 'rrb-ntpc-commercial-cum-ticket-clerk',
    name: 'Commercial cum Ticket Clerk',
    ...UNDERGRADUATE,
    level: 3,
    initialPay: 21700,
    payScale: '21,700–69,100',
    medical: 'B2',
    vacancies: 700,
    department: 'Traffic (Commercial)',
    jobProfile: [
      'The Commercial cum Ticket Clerk works at station booking and enquiry counters: issuing tickets and reservations, handling parcel booking, answering passenger enquiries and accounting for daily cash collections.',
      'The role is public-facing and roster-based, including early-morning and late-evening shifts at busy stations.',
    ],
    prefer:
      'Prefer this post high among undergraduate posts if you want the highest pay level in this group (Level 3) and are comfortable with public dealing and shift rosters. It needs the B2 medical standard.',
  },
  {
    slug: 'rrb-ntpc-accounts-clerk-cum-typist',
    name: 'Accounts Clerk cum Typist',
    ...UNDERGRADUATE,
    level: 2,
    initialPay: 19900,
    payScale: '19,900–63,200',
    medical: 'C2',
    vacancies: 200,
    department: 'Accounts',
    jobProfile: [
      'The Accounts Clerk cum Typist assists in the railway accounts office with bill passing support, voucher filing, data entry and routine accounting correspondence under senior accounts staff.',
      'It is a desk job with regular office hours, mainly in divisional accounts offices.',
    ],
    prefer:
      'Prefer this post high if you want an office-hours accounts desk job with the relaxed C2 medical standard. The typing skill test has been dispensed with for typist posts in this cycle.',
  },
  {
    slug: 'rrb-ntpc-junior-clerk-cum-typist',
    name: 'Junior Clerk cum Typist',
    ...UNDERGRADUATE,
    level: 2,
    initialPay: 19900,
    payScale: '19,900–63,200',
    medical: 'C2',
    vacancies: 600,
    department: 'General (various departments)',
    jobProfile: [
      'The Junior Clerk cum Typist does general office work in railway departments: file and record maintenance, data entry, preparing statements and letters, and assisting senior clerks and officers.',
      'Postings are in divisional offices, workshops and station offices with regular working hours.',
    ],
    prefer:
      'Prefer this post high if you want a desk job with the C2 medical standard; at 600 vacancies it is the second-largest undergraduate post. The typing skill test has been dispensed with for typist posts in this cycle.',
  },
  {
    slug: 'rrb-ntpc-trains-clerk',
    name: 'Trains Clerk',
    ...UNDERGRADUATE,
    level: 2,
    initialPay: 19900,
    payScale: '19,900–63,200',
    medical: 'A3',
    vacancies: 188,
    department: 'Traffic (Operating)',
    jobProfile: [
      'The Trains Clerk works in the operating department, mainly in yards and control offices: recording wagon and train movements, preparing train documents and number-taker duties, and assisting station and yard staff with train particulars.',
      'The work is operational and roster-based, often outdoors in yards and at stations, in coordination with station masters and goods train managers.',
    ],
    prefer:
      'Prefer this post high only if you meet the A3 vision standard and are comfortable with yard/station operating work in shifts. Note that Lasik or refractive surgery makes a candidate ineligible for A2/A3 posts.',
  },
  {
    slug: 'rrb-ntpc-station-master',
    name: 'Station Master',
    ...STATION_MASTER,
    level: 6,
    initialPay: 35400,
    payScale: '35,400–1,12,400',
    medical: 'A2',
    vacancies: 1265,
    department: 'Traffic (Operating)',
    separateRecruitment: true,
    jobProfile: [
      'The Station Master is responsible for the safe and punctual working of trains at a station: granting line clear, operating signals and points as per the station working rules, supervising station staff and handling train documents and passenger information during normal and abnormal working.',
      'It is a safety-critical, roster-based post with day and night shifts. Note clearly: in this cycle Station Master is a separate recruitment under CEN 08/2026 with its own CBT and CBAT aptitude test — it is not part of the NTPC Graduate CEN 06/2026 post list.',
    ],
    prefer:
      'Apply for this separately if you are a graduate aged 20–33, meet the strict A2 vision standard without glasses, and want a Level 6 operating post with direct responsibility for train movements. Prepare for the CBAT aptitude test in addition to the CBT.',
  },
];

export const NTPC_POSTS = POSTS.map((post) => ({ ...post, faqs: faqsFor(post) }));

export function ntpcPostTitle(post) {
  return `RRB NTPC ${post.name} 2026: ${post.vacancies.toLocaleString('en-IN')} Vacancies, Salary, Job Profile & Medical Standard`;
}

/** Return a concise <=60-char SERP title focused on salary and job profile. */
export function ntpcPostSeoTitle(post) {
  const candidates = [
    `RRB NTPC ${post.name} 2026: Salary & Job Profile`,
    `RRB NTPC ${post.name}: Salary & Job Profile`,
    `${post.name}: Salary & Job Profile`,
    `${post.name} Salary & Profile`,
  ];
  return candidates.find((t) => t.length <= 60) || candidates[candidates.length - 1];
}

/** Return a concise <=155-char SERP meta description for an NTPC post page. */
export function ntpcPostSeoDescription(post) {
  return `${post.name} (${post.cen}): ${post.vacancies.toLocaleString('en-IN')} vacancies, Level ${post.level} pay (₹${post.initialPay.toLocaleString('en-IN')}), job profile, eligibility & ${post.medical} medical.`;
}

export function getNtpcPost(routeKey = '') {
  const k = String(routeKey || '').toLowerCase();
  return NTPC_POSTS.find((p) => p.slug === k) || null;
}

export function isNtpcPostRoute(routeKey = '') {
  return getNtpcPost(routeKey) !== null;
}
