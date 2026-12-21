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
    'Need help? https://railwayprep.com/support?cat=payment',
    '',
    'RailwayPrep',
    'One-time payment. No auto-debit. Your pass will not renew automatically.',
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#FAF9F6;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF9F6;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #DFE3E8;border-radius:16px;overflow:hidden;">
        <tr><td style="background:#181B22;padding:18px 24px;">
          <span style="color:#ffffff;font-size:18px;font-weight:bold;">RailwayPrep</span>
          <span style="color:#FDBA74;font-size:12px;font-weight:bold;"> &nbsp;PASS PRO</span>
        </td></tr>
        <tr><td style="padding:24px;">
          <p style="margin:0 0 8px;color:#111827;font-size:16px;">${esc(greeting)}</p>
          <h1 style="margin:0 0 8px;color:#111827;font-size:22px;line-height:1.25;">Your Pass Pro is now active</h1>
          <p style="margin:0 0 18px;color:#475569;font-size:14px;line-height:1.6;">
            Your payment was successful. All mock tests, PYQs and study material included in your plan are now unlocked on your account.
          </p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FAF9F6;border:1px solid #DFE3E8;border-radius:12px;">
            <tr><td style="padding:14px 16px;color:#475569;font-size:13px;">Plan</td>
                <td align="right" style="padding:14px 16px;color:#111827;font-size:13px;font-weight:bold;">${esc(data.planLabel)} — ${esc(data.planDuration)}</td></tr>
            <tr><td style="padding:0 16px 14px;color:#475569;font-size:13px;">Amount paid</td>
                <td align="right" style="padding:0 16px 14px;color:#111827;font-size:13px;font-weight:bold;">${esc(amount)}</td></tr>
            <tr><td style="padding:0 16px 14px;color:#475569;font-size:13px;">Pass valid until</td>
                <td align="right" style="padding:0 16px 14px;color:#15803D;font-size:13px;font-weight:bold;">${esc(expiryLabel)}</td></tr>
            <tr><td style="padding:0 16px 14px;color:#475569;font-size:13px;">Payment ID</td>
                <td align="right" style="padding:0 16px 14px;color:#111827;font-size:12px;font-family:monospace;">${esc(data.paymentId)}</td></tr>
          </table>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;background:#FFF7ED;border:2px solid #FDBA74;border-radius:12px;">
            <tr><td style="padding:14px 16px;color:#9A3412;font-size:13px;line-height:1.6;">
              <strong>Please do not pay again.</strong> If your UPI app (PhonePe, GPay or Paytm) still shows a Pay button, that is only the old payment screen — close the UPI app. Tapping Pay again can charge you twice.
            </td></tr>
          </table>
          <p style="margin:20px 0 0;text-align:center;">
            <a href="https://railwayprep.com/mock-tests" style="display:inline-block;background:#EA580C;color:#ffffff;font-size:14px;font-weight:bold;text-decoration:none;padding:13px 28px;border-radius:12px;">Start Practising</a>
          </p>
          <p style="margin:16px 0 0;color:#64748B;font-size:12px;line-height:1.6;text-align:center;">
            Need help with this payment?
            <a href="https://railwayprep.com/support?cat=payment" style="color:#EA580C;font-weight:bold;">Contact RailwayPrep Support</a>
            and share your Payment ID.
          </p>
        </td></tr>
        <tr><td style="padding:16px 24px;border-top:1px solid #DFE3E8;color:#64748B;font-size:11px;line-height:1.6;">
          RailwayPrep · One-time payment. No auto-debit — your pass will not renew automatically.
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
    return true;
  } catch (err) {
    console.error('activation email failed', err);
    return false;
  }
}
