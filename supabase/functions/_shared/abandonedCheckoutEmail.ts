// Abandoned Pass Pro checkout follow-up email — RailwayPrep's own domain
// via the existing Resend setup. Professional English only, no extra
// discount, no fake urgency. The advice line changes with the Razorpay
// failure reason so a student whose UPI instrument was rejected is told
// to retry with a bank-account UPI instead of repeating the same mistake.

export interface AbandonedEmailData {
  studentName?: string;
  amountInr: number;
  stage: 1 | 2;
  failureReason?: string | null;
}

const PASS_URL = 'https://railwayprep.com/pass-pro';
const SUPPORT_URL = 'https://railwayprep.com/support?cat=payment';

function esc(v: string): string {
  return String(v || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Returns the specific, honest advice for a failure reason, or null when
// the checkout was simply left incomplete.
export function failureAdvice(reason?: string | null): string | null {
  const r = String(reason || '').toLowerCase();
  if (!r) return null;
  if (
    r.includes('payment_method_not_enabled') ||
    r.includes('instrument') ||
    r.includes('not_enabled') ||
    r.includes('card_network_not_enabled') ||
    r.includes('bank_not_enabled')
  ) {
    return 'Your payment did not go through because the payment type you selected is not accepted for this purchase. Please try again and pay with a bank-account UPI (select your bank account in PhonePe, GPay or Paytm), or use a debit card. No money was deducted for the failed attempt.';
  }
  if (r.includes('insufficient')) {
    return 'Your payment did not go through because of insufficient balance in the selected account. No money was deducted. You can complete your purchase whenever you are ready.';
  }
  if (r.includes('incorrect_pin') || r.includes('authentication')) {
    return 'Your payment did not go through because the UPI PIN or verification was not completed. No money was deducted. You can try again whenever you are ready.';
  }
  return 'Your payment attempt did not go through and no money was deducted. You can try again whenever you are ready.';
}

export function buildAbandonedCheckoutEmail(data: AbandonedEmailData): {
  subject: string;
  html: string;
  text: string;
  notificationTitle: string;
  notificationBody: string;
} {
  const amount = `₹${Number(data.amountInr || 49).toLocaleString('en-IN')}`;
  const firstName = String(data.studentName || '').trim().split(/\s+/)[0];
  const greeting = firstName ? `Hello ${firstName},` : 'Hello,';
  const advice = failureAdvice(data.failureReason);
  const subject =
    data.stage === 1
      ? 'Your RailwayPrep Pass Pro payment is incomplete'
      : 'Your RailwayPrep Pass Pro is still waiting for you';

  const lead =
    data.stage === 1
      ? `You started buying RailwayPrep Pass Pro (${amount} for 18 months), but the payment was not completed, so your Pass Pro is not active yet.`
      : `Just a gentle reminder: your RailwayPrep Pass Pro purchase (${amount} for 18 months) is still incomplete, so your Pass Pro is not active yet. This is our last reminder about this payment.`;

  const text = [
    greeting,
    '',
    lead,
    ...(advice ? ['', advice] : []),
    '',
    'Your price is unchanged: ₹99 − ₹40 Study Wallet − ₹10 offer = ₹49 payable for 18 months. One-time payment, no auto-debit.',
    '',
    `Complete your purchase: ${PASS_URL}`,
    '',
    `If money was deducted from your account or you need any help, reply to this email or contact us: ${SUPPORT_URL}`,
    '',
    'RailwayPrep Support',
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#ffffff;font-family:-apple-system,'Segoe UI',Roboto,Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;padding:40px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;">
        <tr><td align="center" style="padding-bottom:8px;">
          <span style="display:inline-block;width:72px;height:72px;line-height:72px;border-radius:50%;background:#FFF7ED;color:#EA580C;font-size:34px;font-weight:bold;text-align:center;">!</span>
        </td></tr>
        <tr><td align="center" style="font-size:24px;font-weight:800;color:#111827;padding:8px 0 4px;">Payment Incomplete</td></tr>
        <tr><td align="center" style="font-size:15px;color:#475569;padding-bottom:24px;">Your Pass Pro is not active yet</td></tr>
        <tr><td style="font-size:15px;line-height:1.6;color:#111827;padding-bottom:12px;">${esc(greeting)}</td></tr>
        <tr><td style="font-size:15px;line-height:1.6;color:#111827;padding-bottom:12px;">${esc(lead)}</td></tr>
        ${
          advice
            ? `<tr><td style="background:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:14px 16px;font-size:14px;line-height:1.6;color:#92400E;">${esc(advice)}</td></tr>
        <tr><td style="height:16px;"></td></tr>`
            : ''
        }
        <tr><td>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #E5E7EB;">
            <tr><td style="padding:12px 0;font-size:14px;color:#64748B;border-bottom:1px solid #E5E7EB;">Plan</td>
                <td align="right" style="padding:12px 0;font-size:14px;font-weight:700;color:#111827;border-bottom:1px solid #E5E7EB;">RailwayPrep Pass Pro — 18 months</td></tr>
            <tr><td style="padding:12px 0;font-size:14px;color:#64748B;border-bottom:1px solid #E5E7EB;">Amount payable</td>
                <td align="right" style="padding:12px 0;font-size:14px;font-weight:700;color:#111827;border-bottom:1px solid #E5E7EB;">${amount}</td></tr>
            <tr><td style="padding:12px 0;font-size:14px;color:#64748B;border-bottom:1px solid #E5E7EB;">Price</td>
                <td align="right" style="padding:12px 0;font-size:14px;font-weight:700;color:#111827;border-bottom:1px solid #E5E7EB;">₹99 − ₹40 wallet − ₹10 offer</td></tr>
          </table>
        </td></tr>
        <tr><td style="height:20px;"></td></tr>
        <tr><td align="center">
          <a href="${PASS_URL}" style="display:block;background:#102A43;color:#ffffff;text-decoration:none;font-size:16px;font-weight:700;padding:14px 24px;border-radius:12px;">Complete Your Purchase</a>
        </td></tr>
        <tr><td align="center" style="font-size:13px;color:#64748B;padding-top:16px;line-height:1.6;">
          Need help with this payment? <a href="${SUPPORT_URL}" style="color:#102A43;font-weight:700;">Contact us</a>
        </td></tr>
        <tr><td align="center" style="font-size:12px;color:#94A3B8;padding-top:20px;line-height:1.6;">
          One-time payment. No auto-debit. Your pass will not renew automatically.<br>RailwayPrep Support
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  return {
    subject,
    html,
    text,
    notificationTitle: 'Your Pass Pro payment is incomplete',
    notificationBody: advice
      ? 'Your payment did not go through. Tap to retry with a bank-account UPI or a debit card.'
      : 'Tap to complete your Pass Pro purchase and activate your pass.',
  };
}
