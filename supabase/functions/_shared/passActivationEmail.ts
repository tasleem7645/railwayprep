// Pass Pro activation email — sent from RailwayPrep's own domain via the
// existing Resend setup, so the student gets a RailwayPrep receipt instead
// of only Razorpay's "Payments <no-reply@razorpay.com>" mail.
// PREVIEW branch: deploy (verify-razorpay-payment + razorpay-webhook) and
// apply the activation_email_sent_at migration only after owner approval.
//
// Duplicate guard: the caller claims the email by setting
// pass_pro_payments.activation_email_sent_at where it is still null.
// Verify and webhook can race for the same payment — only the claim winner
// sends, so the student never receives two activation emails.

import { logSentEmail, providerIdFrom } from './emailLog.ts';

const FROM = 'RailwayPrep <no-reply@railwayprep.com>';
const REPLY_TO = 'support@railwayprep.com';

export interface ActivationEmailData {
  studentName?: string;
  amountInr: number;
  planLabel: string;
  planDuration: string;
  expiryIso: string;
  paymentId: string;
}

function esc(v: string): string {
  return String(v || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function planLabelFor(planKey: string): { label: string; duration: string } {
  if (planKey === 'maha_pack_vip') {
    return { label: 'Maha Pack VIP', duration: '18 months (547 days)' };
  }
  return { label: 'RailwayPrep Pass Pro', duration: '18 months (547 days)' };
}

export function buildActivationEmail(data: ActivationEmailData): {
  subject: string;
  html: string;
  text: string;
} {
  const expiryLabel = new Date(data.expiryIso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
  const amount = `₹${Number(data.amountInr || 0).toLocaleString('en-IN')}`;
  const greeting = data.studentName ? `Hello ${data.studentName},` : 'Hello,';
  const subject = 'Your RailwayPrep Pass Pro is now active';

  const text = [
    greeting,
    '',
    'Your payment was successful and your RailwayPrep Pass Pro is now active.',
    '',
    `Plan: ${data.planLabel} — ${data.planDuration}`,
    `Amount paid: ${amount}`,
    `Pass valid until: ${expiryLabel}`,
    `Payment ID: ${data.paymentId}`,
    '',
    'Please do not pay again. If your UPI app (PhonePe, GPay or Paytm) still shows a Pay button, that is only the old payment screen — close the UPI app. Tapping Pay again can charge you twice.',
    '',
    'Start practising: https://railwayprep.com/mock-tests',
    'Need help with this payment? Contact us: https://railwayprep.com/support?cat=payment',
    '',
    'RailwayPrep',
    'One-time payment. No auto-debit. Your pass will not renew automatically.',
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#ffffff;font-family:-apple-system,'Segoe UI',Roboto,Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;padding:40px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;">
        <tr><td align="center" style="padding-bottom:24px;">
          <span style="display:inline-block;width:72px;height:72px;line-height:72px;border-radius:50%;background:#15803D;color:#ffffff;font-size:34px;font-weight:bold;text-align:center;">&#10003;</span>
          <div style="margin-top:24px;color:#111827;font-size:34px;font-weight:800;letter-spacing:-0.5px;">${esc(amount)}.00</div>
          <div style="margin-top:4px;color:#64748B;font-size:15px;">Paid successfully</div>
          <p style="margin:18px 0 0;color:#111827;font-size:15px;line-height:1.6;">
            ${esc(greeting)} Your ${esc(data.planLabel)} is active until ${esc(expiryLabel)}.
          </p>
        </td></tr>
        <tr><td>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #E5E7EB;">
            <tr><td style="padding:16px 0;color:#64748B;font-size:14px;border-bottom:1px solid #E5E7EB;">Plan</td>
                <td align="right" style="padding:16px 0;color:#111827;font-size:14px;font-weight:600;border-bottom:1px solid #E5E7EB;">${esc(data.planLabel)} (${esc(data.planDuration)})</td></tr>
            <tr><td style="padding:16px 0;color:#64748B;font-size:14px;border-bottom:1px solid #E5E7EB;">Valid until</td>
                <td align="right" style="padding:16px 0;color:#111827;font-size:14px;font-weight:600;border-bottom:1px solid #E5E7EB;">${esc(expiryLabel)}</td></tr>
            <tr><td style="padding:16px 0;color:#64748B;font-size:14px;border-bottom:1px solid #E5E7EB;">Payment ID</td>
                <td align="right" style="padding:16px 0;color:#111827;font-size:13px;font-weight:600;font-family:ui-monospace,Menlo,Consolas,monospace;border-bottom:1px solid #E5E7EB;">${esc(data.paymentId)}</td></tr>
            <tr><td style="padding:16px 0;color:#64748B;font-size:14px;border-bottom:1px solid #E5E7EB;">Status</td>
                <td align="right" style="padding:16px 0;color:#15803D;font-size:14px;font-weight:700;border-bottom:1px solid #E5E7EB;">Active</td></tr>
          </table>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;background:#FFF4E8;border-radius:12px;">
            <tr><td style="padding:18px 20px;color:#7C4A2D;font-size:14px;line-height:1.65;">
              Please do not pay again. If your UPI app still shows a Pay button, that is only the old payment screen. Close the UPI app and return to RailwayPrep. Paying again can charge you twice.
            </td></tr>
          </table>
          <p style="margin:28px 0 0;">
            <a href="https://railwayprep.com/mock-tests" style="display:block;background:#0F1B2D;color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;text-align:center;padding:16px 28px;border-radius:12px;">Start Practising</a>
          </p>
          <p style="margin:18px 0 0;color:#64748B;font-size:13px;line-height:1.6;text-align:center;">
            Need help with this payment?
            <a href="https://railwayprep.com/support?cat=payment" style="color:#0F1B2D;font-weight:600;text-decoration:underline;">Contact us</a>
            and share your Payment ID.
          </p>
          <p style="margin:32px 0 0;padding-top:20px;border-top:1px solid #EEF0F3;color:#94A3B8;font-size:12px;line-height:1.6;text-align:center;">
            RailwayPrep &middot; One-time payment. No auto-debit &mdash; your pass will not renew automatically.
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  return { subject, html, text };
}

// Claim-then-send. Returns true only if this call sent the email.
// Never throws: an email failure must not fail payment activation.
// If the send fails after claiming, the claim is released so a later
// verify/webhook retry can send it.
export async function sendPassActivationEmailOnce(
  adminClient: any,
  paymentRowId: string,
  expiryIso: string,
): Promise<boolean> {
  try {
    const resendKey = Deno.env.get('RESEND_API_KEY');
    if (!resendKey || !paymentRowId) return false;

    const { data: claimed, error: claimErr } = await adminClient
      .from('pass_pro_payments')
      .update({ activation_email_sent_at: new Date().toISOString() })
      .eq('id', paymentRowId)
      .eq('status', 'approved')
      .is('activation_email_sent_at', null)
      .select('id, user_id, user_email, amount, plan_key, utr_or_payment_id')
      .maybeSingle();
    if (claimErr || !claimed?.user_email) {
      if (claimErr) console.error('activation email claim failed', claimErr);
      return false;
    }

    let studentName = '';
    try {
      const { data: prof } = await adminClient
        .from('profiles')
        .select('full_name')
        .eq('id', claimed.user_id)
        .maybeSingle();
      studentName = String(prof?.full_name || '').trim().split(/\s+/)[0] || '';
    } catch {}

    const plan = planLabelFor(String(claimed.plan_key || ''));
    const { subject, html, text } = buildActivationEmail({
      studentName,
      amountInr: Number(claimed.amount || 0),
      planLabel: plan.label,
      planDuration: plan.duration,
      expiryIso,
      paymentId: String(claimed.utr_or_payment_id || ''),
    });

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        reply_to: REPLY_TO,
        to: [claimed.user_email],
        subject,
        html,
        text,
      }),
    });
    if (!res.ok) {
      console.error('activation email send failed', res.status, await res.text());
      await adminClient
        .from('pass_pro_payments')
        .update({ activation_email_sent_at: null })
        .eq('id', paymentRowId);
      return false;
    }
    await logSentEmail({ to: claimed.user_email, subject, type: 'activation', providerId: await providerIdFrom(res), userId: claimed.user_id, recipientName: studentName || null });
    return true;
  } catch (err) {
    console.error('activation email failed', err);
    return false;
  }
}
