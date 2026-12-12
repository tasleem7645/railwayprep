// Rule-based Help Assistant knowledge base. No AI, no limit: quick buttons
// and keyword matching (English + Hinglish) give instant, exact answers.
// Admin can add more Q&A from Admin Panel > Content CMS (kind: help_faq,
// title = question, body text = answer); published rows merge at runtime.

export const HELP_TOPICS = [
  {
    id: 'pass-price',
    label: 'Pass Pro price',
    keywords: ['pass pro', 'price', 'kitne ka', 'kitna', 'cost', '49', 'plan', 'premium', 'pro lena', 'pro chahiye', 'subscription'],
    answer:
      'Pass Pro is ₹49 for a full year. It unlocks all mock tests and PYQs, removes ads, and raises the AI Saarthi limit to 15 questions a day. There is no auto-debit — you renew only if you choose to.',
    actions: [{ label: 'View Pass Pro', type: 'pass' }, { label: 'Pricing page', route: 'pricing' }],
  },
  {
    id: 'payment-upi',
    label: 'How to pay (UPI)',
    keywords: ['payment', 'pay', 'upi', 'utr', 'paisa', 'paise', 'kaise karu payment', 'activate', 'paid', 'qr'],
    answer:
      'Pay by UPI on the Pass Pro screen, then enter your UTR (transaction reference) number there. Your Pass is activated after verification, usually within a few hours. Keep the UTR safe until activation is confirmed.',
    actions: [{ label: 'Open Pass Pro payment', type: 'pass' }],
  },
  {
    id: 'free-tests',
    label: 'Free tests',
    keywords: ['free test', 'free mock', 'muft', 'bina paise', 'free hai', 'trial', 'demo'],
    answer:
      'Yes — many mock tests, the Daily Quiz, Live Tests and the Answer Key Checker are completely free, and you can start a free mock without logging in. Pass Pro only removes the limits and ads.',
    actions: [{ label: 'Start a free mock', route: 'mock-tests' }, { label: 'Daily Quiz', route: 'daily-quiz' }],
  },
  {
    id: 'signup-login',
    label: 'Sign up / log in',
    keywords: ['signup', 'sign up', 'login', 'log in', 'account', 'register', 'password', 'forgot', 'otp', 'google login'],
    answer:
      'Tap Log In and continue with Google in one tap, or create a free account with email and password. Choose every exam you are preparing for during sign-up — your homepage will be designed around them. Forgot your password? Use "Forgot password" on the login screen.',
    actions: [{ label: 'Log in / Sign up', type: 'auth' }],
  },
  {
    id: 'answer-key',
    label: 'Answer Key Checker',
    keywords: ['answer key', 'checker', 'score check', 'rank check', 'digialm', 'response sheet', 'normalisation', 'normalization', 'cutoff'],
    answer:
      'Open the Answer Key Checker, choose your board, exam and CBT stage, then paste your official answer-key link. Your score, normalised marks, rank and zone-wise cutoff chance appear instantly. Toppers and shift-wise data are public — no link or login needed for those.',
    actions: [{ label: 'Open Answer Key Checker', route: 'tools/rrb-answer-key-calculator' }],
  },
  {
    id: 'group-test',
    label: 'Friends Group Test',
    keywords: ['group test', 'friend', 'dost', 'challenge', 'beat', 'room', 'invite'],
    answer:
      'Create a group room, pick any mock test, and share the invite link on WhatsApp or Telegram. Friends can attempt together at the same time with a countdown, or anytime before the deadline. Everyone sees the group leaderboard, All India ranks, and who has won how many times.',
    actions: [{ label: 'Create a group test', route: 'group-test' }],
  },
  {
    id: 'points-referral',
    label: 'Points & referral',
    keywords: ['points', 'referral', 'refer', 'earn', 'reward', 'wallet', 'coupon', 'redeem'],
    answer:
      'Earn points from your daily streak, fixing question errors, and referring friends. 100 points redeem for 7 days of PRO (once a month). Coupons can be applied from your account panel. Note: points/referral PRO still shows ads — only paid Pass Pro is ad-free.',
    actions: [{ label: 'View pricing & points', route: 'pricing' }],
  },
  {
    id: 'notes',
    label: 'Smart Notes',
    keywords: ['notes', 'note', 'chapter', 'padhai', 'study material', 'ncert', 'formula'],
    answer:
      'Smart Notes are organised subject-wise and chapter-wise, with progress bars and Continue Reading — you resume exactly where you left off. Every chapter also has its PYQ MCQs for practice.',
    actions: [{ label: 'Open Smart Notes', route: 'notes' }],
  },
  {
    id: 'live-test',
    label: 'Live Test timing',
    keywords: ['live test', 'live mock', 'timing', 'kab hota', '9 am', 'all india test'],
    answer:
      'The All India Live Mock runs every day from 9 AM to 9 PM IST, rotating between NTPC, ALP, Group D and Technician, plus a daily subject test. Register before it starts, attempt during the window, and see the real leaderboard after.',
    actions: [{ label: 'Open Live Tests', route: 'live-tests' }],
  },
  {
    id: 'refund-support',
    label: 'Refund / support',
    keywords: ['refund', 'support', 'help', 'problem', 'issue', 'complaint', 'contact', 'galat', 'error', 'not working', 'kaam nahi'],
    answer:
      'For payment or account problems, send a support ticket below with your UTR or registered email — we reply inside your account. If a question looks wrong, use the report option on that question so it can be fixed and earn you points.',
    actions: [{ label: 'Send a support ticket', type: 'support' }],
  },
  {
    id: 'exam-dates',
    label: 'Exam dates & vacancy',
    keywords: ['exam date', 'vacancy', 'notification', 'admit card', 'result', 'kab aayega', 'form', 'apply'],
    answer:
      'Vacancy, notification, admit card and result updates for every exam are on the exam pages, with pattern, syllabus and eligibility. Always confirm final dates on the official RRB/SSC website before applying.',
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
