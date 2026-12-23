// Shared Email Log writer: har mail bhejne ke baad email_log me entry.
// Preview design (2026-12-23): log fail ho to mail flow kabhi nahi rukega.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

export type EmailLogType = 'offer' | 'winner' | 'otp' | 'activation' | 'abandoned' | 'support' | 'welcome' | 'other';

export async function logSentEmail(opts: {
  to: string;
  subject: string;
  type: EmailLogType;
  providerId?: string | null;
  userId?: string | null;
  recipientName?: string | null;
}): Promise<void> {
  try {
    const url = Deno.env.get('SUPABASE_URL');
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !key || !opts.to) return;
    const admin = createClient(url, key);
    await admin.from('email_log').insert({
      user_id: opts.userId || null,
      recipient_name: opts.recipientName || null,
      recipient_email: opts.to,
      email_type: opts.type,
      subject: opts.subject,
      provider_id: opts.providerId || null,
      status: 'sent',
      sent_at: new Date().toISOString(),
    });
  } catch {
    // Log entry best-effort hai; mail already ja chuka hai.
  }
}

export async function providerIdFrom(res: Response): Promise<string | null> {
  try {
    const data = await res.clone().json();
    return data?.id || null;
  } catch {
    return null;
  }
}
