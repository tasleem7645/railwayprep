import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

/**
 * Paid referral count for the checkout tier (Rs49 / Rs39 / Rs29).
 * Counts only friends who actually bought Pass Pro for Rs49+ — one
 * referral_credits row each (status earned/redeemed; a full refund
 * reverses the credit and the tier drops back). Signup invites
 * (profiles.referral_count) no longer unlock the cheaper tier.
 * Mirrors create-razorpay-order, which is authoritative at payment time.
 * Returns 0 while loading / for guests, so the quote never promises a
 * cheaper tier before the real count is known.
 */
export function usePaidReferralCount(user) {
  const [paidReferralCount, setPaidReferralCount] = useState(0);
  useEffect(() => {
    let live = true;
    if (!user?.id) {
      setPaidReferralCount(0);
      return undefined;
    }
    supabase
      .from('referral_credits')
      .select('id', { count: 'exact', head: true })
      .eq('referrer_id', user.id)
      .in('status', ['earned', 'redeemed'])
      .then(({ count, error }) => {
        if (live && !error) setPaidReferralCount(Math.max(0, Number(count || 0)));
      })
      .catch(() => {});
    return () => { live = false; };
  }, [user?.id]);
  return paidReferralCount;
}
