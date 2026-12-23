// Rule-based Help Assistant knowledge base. No AI, no limit: quick buttons
// and keyword matching (English + Hinglish) give instant, exact answers.
// Admin can add more Q&A from Admin Panel > Content CMS (kind: help_faq,
// title = question, body text = answer); published rows merge at runtime.

export const HELP_TOPICS = [
  {
    id: 'pass-price',
    label: 'Pass Pro price',
    keywords: ['pass pro', 'price', 'kitne ka', 'kitna', 'cost', '99', 'plan', 'premium', 'pro lena', 'pro chahiye', 'subscription'],
    answer:
      'Limited-Time Offer: Pass Pro pay ₹49 (base ₹99, cut from ₹350) for 1 Year + 6 Months FREE (18 months full access). You also earn ₹40 Welcome Bonus discount on signup. When a friend buys Pass Pro for ₹49 or more through your link, you earn a ₹40 referral credit for a free 3-month Pass, no limit. No auto-debit.',
    answerHi:
      'Limited-Time Offer: Pass Pro sirf ₹49 mein (base ₹99, ₹350 ki jagah) poore 1 saal + 6 mahine FREE (18 months) ke liye mil raha hai. Signup par ₹40 bonus discount milta hai. Dost aapke link se ₹49 ya zyada ka Pass Pro buy kare to aapko ₹40 referral credit milta hai, jisse 3-month Pass free milta hai, koi limit nahi. Koi auto-debit nahi hai.',
    actions: [{ label: 'View Pass Pro', type: 'pass' }, { label: 'Pricing page', route: 'pricing' }],
  },
  {
    id: 'payment-upi',
    label: 'How to pay (Razorpay / UPI / Cards)',
    keywords: ['payment', 'pay', 'upi', 'razorpay', 'card', 'paisa', 'paise', 'kaise karu payment', 'activate', 'paid', 'qr'],
    answer:
      'Open Pass Pro checkout and click Pay via Razorpay — you can pay instantly with GPay, PhonePe, Paytm, any UPI ID, Debit/Credit Card, or NetBanking. Pass Pro unlocks automatically right after payment verification.',
    answerHi:
      'Pass Pro screen par "Pay Instantly via Razorpay" par click kijiye — aap GPay, PhonePe, Paytm, kisi bhi UPI, Card ya NetBanking se turant payment kar sakte hain. Payment verify hote hi Pass Pro apne aap activate ho jayega.',
    actions: [{ label: 'Open Pass Pro payment', type: 'pass' }],
  },
  {
    id: 'free-tests',
    label: 'Free tests',
    keywords: ['free test', 'free mock', 'muft', 'bina paise', 'free hai', 'trial', 'demo'],
    answer:
      'Yes — many mock tests, the Daily Quiz, Live Tests and the Answer Key Checker are completely free, and you can start a free mock without logging in. Pass Pro only removes the limits and ads.',
    answerHi:
      'Haan, bahut saare mock test, Daily Quiz, Live Test aur Answer Key Checker bilkul free hain. Bina login kiye bhi free mock shuru kar sakte hain. Pass Pro sirf limits aur ads hatata hai.',
    actions: [{ label: 'Start a free mock', route: 'mock-tests' }, { label: 'Daily Quiz', route: 'daily-quiz' }],
  },
  {
    id: 'signup-login',
    label: 'Sign up / log in',
    keywords: ['signup', 'sign up', 'login', 'log in', 'account', 'register', 'password', 'forgot', 'otp', 'google login'],
    answer:
      'Tap Log In and continue with Google in one tap, or create a free account with email and password. Choose every exam you are preparing for during sign-up — your homepage will be designed around them. Forgot your password? Use "Forgot password" on the login screen.',
    answerHi:
      'Log In par tap karke Google se ek tap mein judiye, ya email aur password se free account banaiye. Sign up ke samay apne saare exam chuniye, homepage unhi ke hisaab se banega. Password bhool gaye hain to login screen par Forgot password use kijiye.',
    actions: [{ label: 'Log in / Sign up', type: 'auth' }],
  },
  {
    id: 'answer-key',
    label: 'Answer Key Checker',
    keywords: ['answer key', 'checker', 'score check', 'rank check', 'digialm', 'response sheet', 'normalisation', 'normalization', 'cutoff'],
    answer:
      'Open the Answer Key Checker, choose your board, exam and CBT stage, then paste your official answer-key link. Your score, normalised marks, rank and zone-wise cutoff chance appear instantly. Toppers and shift-wise data are public — no link or login needed for those.',
    answerHi:
      'Answer Key Checker kholiye, apna board, exam aur CBT stage chuniye, phir apna official answer key link paste kijiye. Aapka score, normalised marks, rank aur zone-wise cutoff chance turant dikhega. Toppers aur shift-wise data sabke liye khula hai, uske liye link ya login nahi chahiye.',
    actions: [{ label: 'Open Answer Key Checker', route: 'tools/rrb-answer-key-calculator' }],
  },
  {
    id: 'group-test',
    label: 'Friends Group Test',
    keywords: ['group test', 'friend', 'dost', 'challenge', 'beat', 'room', 'invite'],
    answer:
      'Create a group room, pick any mock test, and share the invite link on WhatsApp or Telegram. Friends can attempt together at the same time with a countdown, or anytime before the deadline. Everyone sees the group leaderboard, All India ranks, and who has won how many times.',
    answerHi:
      'Group room banaiye, koi bhi mock test chuniye, aur invite link WhatsApp ya Telegram par bhejiye. Dost ek hi samay countdown ke saath, ya deadline se pehle kabhi bhi test de sakte hain. Sabko group leaderboard, All India rank aur kaun kitni baar jeeta, ye sab dikhega.',
    actions: [{ label: 'Create a group test', route: 'group-test' }],
  },
  {
    id: 'points-referral',
    label: 'Points & referral',
    keywords: ['points', 'referral', 'refer', 'earn', 'reward', 'wallet', 'coupon', 'redeem'],
    answer:
      'Earn points from your daily streak, fixing question errors, and referring friends. 100 points redeem for 7 days of PRO (once a month). Coupons can be applied from your account panel. Note: points/referral PRO still shows ads — only paid Pass Pro is ad-free.',
    answerHi:
      'Daily streak, galat sawal theek karne aur doston ko bulane se points milte hain. 100 points par 7 din ka PRO milta hai, mahine mein ek baar. Coupon account panel se lag sakta hai. Dhyan dijiye, points ya referral wale PRO mein ads dikhte hain, sirf paid Pass Pro ad-free hai.',
    actions: [{ label: 'View pricing & points', route: 'pricing' }],
  },
  {
    id: 'notes',
    label: 'Smart Notes',
    keywords: ['notes', 'note', 'chapter', 'padhai', 'study material', 'ncert', 'formula'],
    answer:
      'Smart Notes are organised subject-wise and chapter-wise, with progress bars and Continue Reading — you resume exactly where you left off. Every chapter also has its PYQ MCQs for practice.',
    answerHi:
      'Smart Notes subject-wise aur chapter-wise bane hain, progress bar aur Continue Reading ke saath. Jahan chhoda tha wahi se aage padh sakte hain. Har chapter mein uske PYQ sawal bhi practice ke liye hain.',
    actions: [{ label: 'Open Smart Notes', route: 'notes' }],
  },
  {
    id: 'live-test',
    label: 'Live Test timing',
    keywords: ['live test', 'live mock', 'timing', 'kab hota', '9 am', 'all india test'],
    answer:
      'The All India Live Mock runs every day from 9 AM to 9 PM IST, rotating between NTPC, ALP, Group D and Technician, plus a daily subject test. Register before it starts, attempt during the window, and see the real leaderboard after.',
    answerHi:
      'All India Live Mock roz subah 9 baje se raat 9 baje tak chalta hai, NTPC, ALP, Group D aur Technician bari-bari se aate hain, saath mein roz ka subject test bhi hota hai. Shuru hone se pehle register kijiye, samay ke andar test dijiye, aur baad mein asal leaderboard dekhiye.',
    actions: [{ label: 'Open Live Tests', route: 'live-tests' }],
  },
  {
    id: 'refund-support',
    label: 'Refund / support',
    keywords: ['refund', 'support', 'help', 'problem', 'issue', 'complaint', 'contact', 'galat', 'error', 'not working', 'kaam nahi'],
    answer:
      'For payment or account problems, open Help & Support and send a ticket with your Payment ID (it starts with pay_) or registered email — we reply on your ticket and by email. If a question looks wrong, use the report option on that question so it can be fixed and earn you points.',
    answerHi:
      'Payment ya account ki samasya ke liye Help & Support mein ticket bhejiye, apne Payment ID (pay_ se shuru hota hai) ya registered email ke saath. Jawab ticket aur email par milega. Koi sawal galat lage to us sawal par report kijiye, wo theek bhi hoga aur points bhi milenge.',
    actions: [{ label: 'Send a support ticket', type: 'support' }],
  },
  {
    id: 'exam-dates',
    label: 'Exam dates & vacancy',
    keywords: ['exam date', 'vacancy', 'notification', 'admit card', 'result', 'kab aayega', 'form', 'apply'],
    answer:
      'Vacancy, notification, admit card and result updates for every exam are on the exam pages, with pattern, syllabus and eligibility. Always confirm final dates on the official RRB/SSC website before applying.',
    answerHi:
      'Har exam ki vacancy, notification, admit card aur result ki jaankari exam pages par hai, pattern, syllabus aur eligibility ke saath. Form bharne se pehle final date official RRB ya SSC website par zaroor confirm kijiye.',
    actions: [{ label: 'RRB ALP updates', route: 'rrb-alp' }, { label: 'RRB NTPC updates', route: 'rrb-ntpc' }],
  },
];

const normalise = (s) =>
  String(s || '').toLowerCase().replace(/[^a-z0-9₹\s]/g, ' ').replace(/\s+/g, ' ').trim();

/** Best topic for free text, or null when nothing matches confidently. */
export function matchHelpTopic(text, extraTopics = []) {
  const q = ` ${normalise(text)} `;
  if (q.trim().length < 2) return null;
  let best = null;
  let bestScore = 0;
  for (const topic of [...HELP_TOPICS, ...extraTopics]) {
    let score = 0;
    for (const kw of topic.keywords || []) {
      if (q.includes(` ${normalise(kw)}`) || q.includes(normalise(kw))) {
        score += normalise(kw).includes(' ') ? 3 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = topic;
    }
  }
  return bestScore >= 2 ? best : null;
}
