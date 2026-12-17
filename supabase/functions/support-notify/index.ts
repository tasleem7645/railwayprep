// Supabase Edge Function: support ticket email notifications (Resend).
// PREVIEW branch — deploy only after user approves the support hub preview.
// Deploy: supabase functions deploy support-notify
// Secrets: RESEND_API_KEY (existing Resend key; sender domain railwayprep.com)
// Called by the admin UI after saving a reply: POST { ticket_id, kind: 'reply' }
// Also usable for guest ticket-created mail: POST { ticket_id, kind: 'created' }
// Caller must be a signed-in admin (checked via is_admin_jwt RPC) for 'reply';
// 'created' requires the ticket to be a guest ticket created in the last hour.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { getCorsHeaders, jsonRes } from '../_shared/cors.ts';

const FROM = 'RailwayPrep Support <support@railwayprep.com>';

async function sendEmail(apiKey: string, to: string, subject: string, text: string) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM, to: [to], subject, text }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

Deno.serve(async (req) => {
  const cors = getCorsHeaders(req);
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const { ticket_id, kind } = await req.json();
    if (!ticket_id || !['reply', 'created'].includes(kind)) {
      return jsonRes({ error: 'ticket_id and kind (reply|created) required' }, 400, cors);
    }
    const url = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const resendKey = Deno.env.get('RESEND_API_KEY');
    if (!resendKey) return jsonRes({ error: 'RESEND_API_KEY not configured' }, 500, cors);

    const admin = createClient(url, serviceKey);
    const { data: ticket } = await admin.from('support_tickets')
      .select('id,ticket_no,email,subject,admin_reply,user_id,created_at')
      .eq('id', ticket_id).maybeSingle();
    if (!ticket?.email) return jsonRes({ error: 'Ticket not found' }, 404, cors);
    const no = ticket.ticket_no ? `RP-${ticket.ticket_no}` : `RP-${String(ticket.id).slice(-6).toUpperCase()}`;

    if (kind === 'reply') {
      // Only a signed-in admin may trigger a reply email.
      const authHeader = req.headers.get('Authorization') || '';
      const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
        global: { headers: { Authorization: authHeader } },
      });
      const { data: isAdmin } = await userClient.rpc('is_admin_jwt');
      if (!isAdmin) return jsonRes({ error: 'Admin only' }, 403, cors);
      if (!ticket.admin_reply) return jsonRes({ error: 'No admin reply on ticket' }, 400, cors);
      await sendEmail(
        resendKey, ticket.email,
        `[RailwayPrep] Reply on your ticket ${no}`,
        `Hello,\n\nWe have replied to your support ticket ${no}.\n\n${ticket.admin_reply}\n\nYou can view and reply to your ticket here: https://railwayprep.com/support\n\nRailwayPrep Support`,
      );
    } else {
      // Guest ticket-created confirmation; only for fresh guest tickets.
      const ageMs = Date.now() - new Date(ticket.created_at).getTime();
      if (ticket.user_id || ageMs > 60 * 60 * 1000) {
        return jsonRes({ error: 'Not a fresh guest ticket' }, 400, cors);
      }
      await sendEmail(
        resendKey, ticket.email,
        `[RailwayPrep] Your ticket ${no} is created`,
        `Hello, your support ticket ${no} has been created. We reply within 24–48 business hours (Mon–Sat, 10 AM–6 PM IST). Payment tickets are checked first.\n\nRailwayPrep Support`,
      );
    }
    return jsonRes({ ok: true, ticket: no }, 200, cors);
  } catch (e) {
    return jsonRes({ error: String(e?.message || e) }, 500, cors);
  }
});
