// Supabase Edge Function: Resend webhook -> email_log status updates
// Deploy: supabase functions deploy resend-webhook --no-verify-jwt
// Required Secrets: RESEND_WEBHOOK_SECRET (whsec_... from Resend dashboard),
//                   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
// Events: email.sent, email.delivered, email.opened, email.clicked,
//         email.bounced, email.complained

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

async function verifySvix(secret: string, id: string, timestamp: string, signature: string, rawBody: string): Promise<boolean> {
  try {
    const keyBytes = Uint8Array.from(atob(secret.replace(/^whsec_/, '')), (c) => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const signed = `${id}.${timestamp}.${rawBody}`;
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signed));
    const expected = btoa(String.fromCharCode(...new Uint8Array(sig)));
    return signature.split(' ').some((part) => part.replace(/^v1,/, '') === expected);
  } catch {
    return false;
  }
}

const EVENT_MAP: Record<string, { status: string; column: string }> = {
  'email.sent': { status: 'sent', column: 'sent_at' },
  'email.delivered': { status: 'delivered', column: 'delivered_at' },
  'email.opened': { status: 'opened', column: 'opened_at' },
  'email.clicked': { status: 'clicked', column: 'clicked_at' },
  'email.bounced': { status: 'bounced', column: 'bounced_at' },
  'email.complained': { status: 'complained', column: 'bounced_at' },
};
// Status sirf aage badhega, peeche nahi (clicked ke baad opened aaye to clicked hi rahe)
const RANK: Record<string, number> = { sent: 0, delivered: 1, opened: 2, clicked: 3, bounced: 4, complained: 4 };

Deno.serve(async (req) => {
  try {
    const secret = Deno.env.get('RESEND_WEBHOOK_SECRET') || '';
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    if (!secret || !supabaseUrl || !serviceKey) return new Response('Webhook not configured', { status: 503 });

    const rawBody = await req.text();
    const ok = await verifySvix(
      secret,
      req.headers.get('svix-id') || '',
      req.headers.get('svix-timestamp') || '',
      req.headers.get('svix-signature') || '',
      rawBody,
    );
    if (!ok) return new Response('Invalid webhook signature', { status: 400 });

    const event = JSON.parse(rawBody);
    const mapped = EVENT_MAP[event?.type];
    if (!mapped) return new Response('Ignored', { status: 200 });

    const data = event.data || {};
    const providerId = data.email_id || null;
    const recipient = Array.isArray(data.to) ? data.to[0] : data.to;
    const when = data.created_at || event.created_at || new Date().toISOString();
    const supabase = createClient(supabaseUrl, serviceKey);

    let query = supabase.from('email_log').select('id,status').order('sent_at', { ascending: false }).limit(1);
    query = providerId ? query.eq('provider_id', providerId) : query.eq('recipient_email', recipient);
    const { data: rows } = await query;
    const row = rows?.[0];

    const patch: Record<string, unknown> = { [mapped.column]: when };
    if (event.type === 'email.clicked' && data.click?.link) patch.clicked_url = data.click.link;

    if (row) {
      if ((RANK[mapped.status] ?? 0) >= (RANK[row.status] ?? 0)) patch.status = mapped.status;
      await supabase.from('email_log').update(patch).eq('id', row.id);
    } else if (recipient) {
      // Log entry nahi thi (jaise OTP mail) — nayi entry bana do
      const { data: profile } = await supabase.from('profiles').select('id,full_name').ilike('email', recipient).maybeSingle();
      await supabase.from('email_log').insert({
        user_id: profile?.id || null,
        recipient_name: profile?.full_name || null,
        recipient_email: recipient,
        email_type: 'other',
        subject: data.subject || null,
        provider_id: providerId,
        status: mapped.status,
        sent_at: when,
        ...patch,
      });
    }
    return new Response('OK', { status: 200 });
  } catch (err) {
    return new Response(`Error: ${err?.message || err}`, { status: 500 });
  }
});
