// Owner reporting for abandoned-checkout follow-up (21 Dec 2026 preview).
// Instant Telegram alerts to the owner + a section for the nightly digest.
// Owner-facing copy is Hinglish/English mix like the existing admin bot.
// NEVER include student email/phone in an alert — name, exam, event, IST
// time only.

export type OwnerAlertEventType =
  | 'new_lead'
  | 'message_sent'
  | 'student_reply'
  | 'converted';

export interface OwnerAlertEvent {
  event_key: string;
  event_type: OwnerAlertEventType;
  full_name?: string | null;
  target_exam?: string | null;
  amount?: number | string | null;
  stage?: number | null;
  failure_reason?: string | null;
  event_at?: string | null; // ISO timestamp of the event
}

function escHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function istString(iso: string | null | undefined): string {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).replace(',', '');
}

// Owner ne kaha hai language ekdum asaan ho: har alert me saaf likho
// "kya hua" aur "tumhe kya karna hai". Technical shabd (lead, convert,
// digest, cron) owner-facing copy me nahi aane chahiye.
const HEADLINE: Record<OwnerAlertEventType, string> = {
  new_lead: '🆕 <b>Ek student ne payment adhoora chhod diya</b>',
  message_sent: '📩 <b>Student ko reminder bhej diya gaya hai</b>',
  student_reply: '💬 <b>Student ne reply kiya hai</b>',
  converted: '🎉 <b>Sale ho gayi! Pass active ho gaya</b>',
};

// Razorpay ke technical failure code ko asaan shabdon me badlo, taaki
// owner ko "payment_method_not_enabled" jaisa kuch na dikhe.
function easyFailureReason(reason: string): string {
  const r = reason.toLowerCase();
  if (r.includes('method_not_enabled') || r.includes('instrument')) {
    return 'uske UPI ka type humare account par chalta nahi hai, isliye payment ruk gaya';
  }
  if (r.includes('insufficient')) return 'uske account me paise kam the';
  if (r.includes('pin')) return 'usne galat UPI PIN dala tha';
  if (r.includes('cancel')) return 'usne payment beech me band kar diya tha';
  if (r.includes('timeout') || r.includes('expired')) return 'payment ka time khatm ho gaya tha';
  return 'payment poora nahi ho paya';
}

export function buildOwnerAlert(ev: OwnerAlertEvent): string {
  const name = escHtml(ev.full_name || 'Student');
  const exam = ev.target_exam ? ` • ${escHtml(ev.target_exam)}` : '';
  const amount = ev.amount ? ` • ₹${escHtml(ev.amount)}` : '';
  const lines = [HEADLINE[ev.event_type], `${name}${exam}${amount}`];
  if (ev.event_type === 'new_lead') {
    lines.push(
      ev.failure_reason
        ? `Kya hua: Student Pass Pro kharidne aaya tha, lekin ${easyFailureReason(ev.failure_reason)}.`
        : 'Kya hua: Student Pass Pro kharidne aaya tha, lekin payment poora kiye bina chala gaya.',
    );
    lines.push(
      'Tumhe kya karna hai: Kuch nahi. System apne aap use reminder bhejega, aur kuch hua toh yahin bata dunga.',
    );
  } else if (ev.event_type === 'message_sent') {
    lines.push(
      ev.stage === 2
        ? 'Kya hua: Student ko aakhri reminder email aur website notification se bhej diya gaya hai. Ab use aur message nahi jayega.'
        : 'Kya hua: Student ko pehla reminder email aur website notification se bhej diya gaya hai.',
    );
    lines.push(
      'Tumhe kya karna hai: Kuch nahi. Student ne reply kiya ya payment kar diya toh yahin bata dunga.',
    );
  } else if (ev.event_type === 'student_reply') {
    lines.push(
      'Kya hua: Student ne support me message bheja hai. System ne apne aap reminder bhejna band kar diya hai.',
    );
    lines.push(
      'Tumhe kya karna hai: Admin panel kholkar student ka message padho aur use jawab do.',
    );
  } else if (ev.event_type === 'converted') {
    lines.push(
      'Kya hua: Student ne payment kar diya hai aur uska Pass Pro active ho gaya hai. Reminder bhejna band kar diya gaya hai.',
    );
    lines.push('Tumhe kya karna hai: Kuch nahi, sab ho gaya hai. 🎉');
  }
  lines.push(`🕒 <i>${escHtml(istString(ev.event_at))} IST</i>`);
  lines.push('👉 https://railwayprep.com/#admin');
  return lines.join('\n');
}

export interface DigestDayStats {
  newLeads: number;
  messagesSent: number;
  replies: number;
  conversions: number;
}

// Section appended to the existing nightly digest (9 PM IST) and /stats.
// Shows today so far + yesterday complete + leads still open, so the owner
// sees the full scene in the same message he already receives.
export function buildAbandonedDigestSection(
  today: DigestDayStats,
  yesterday: DigestDayStats,
  openLeads: number,
): string {
  const row = (label: string, s: DigestDayStats) =>
    `• ${label}: <b>${s.newLeads}</b> student ne payment adhoora chhoda, ` +
    `<b>${s.messagesSent}</b> reminder ${s.messagesSent === 1 ? 'gaya' : 'gaye'}, ` +
    `<b>${s.replies}</b> reply ${s.replies === 1 ? 'aaya' : 'aaye'}, ` +
    `<b>${s.conversions}</b> sale hui`;
  return (
    `\n\n📋 <b>Adhoore payment ka hisaab</b>\n` +
    `${row('Aaj abhi tak', today)}\n` +
    `${row('Kal', yesterday)}\n` +
    `• Abhi <b>${openLeads}</b> student ka follow-up chal raha hai, system khud reminder bhej raha hai.\n` +
    `Tumhe kya karna hai: Kisi student ka reply aaya ho toh admin panel me jawab do, baaki sab system sambhal raha hai.`
  );
}
