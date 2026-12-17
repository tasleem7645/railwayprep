import React, { useMemo } from 'react';
import PassProModal from './PassProModal';

/**
 * PassProPageView — full-page Pass Pro checkout for the /pass-pro route.
 *
 * Signup → payment is a proper page flow, not a popup: order summary first,
 * plan → wallet/coupon → one primary Pay button, referral as a secondary
 * section below, back link to /pricing. Success / failure / pending render
 * as page states. Only the Razorpay checkout window itself opens as an
 * overlay (standard Razorpay behaviour).
 *
 * Props the router (coordinator) must pass:
 * - user, profile, hasPassPro, campaignStatus, sitePricing: same objects
 *   PassProModal received before.
 * - initialTab / initialPlanKey (optional): 'paid' (default) | 'referral';
 *   'pass_pro_annual' (default) | 'maha_pack_vip'. When omitted, this page
 *   reads ?tab=referral and ?plan=maha_pack_vip from the URL itself, so
 *   plain anchors like href="/pass-pro?plan=maha_pack_vip" just work.
 * - onOpenAuth(message): open sign-in/sign-up AND return the student to
 *   /pass-pro (same plan/tab) after auth succeeds — buy intent must survive
 *   login. This page cannot do that itself; the router owns auth state.
 * - onUnlockSuccess(): refresh the profile after payment; it is awaited
 *   before the success state settles, so return a promise.
 * - onNavigateRoute(routeKey): SPA navigation for policy/pricing links
 *   ('pricing', 'refund-policy', 'shipping-policy', 'terms-and-conditions').
 * - onBack / onClose: where "Start Practising" goes after success (mock
 *   tests / home). onBack wins when both are passed.
 */
export default function PassProPageView({
  user = null,
  profile = null,
  hasPassPro = false,
  campaignStatus = null,
  sitePricing = null,
  initialTab = null,
  initialPlanKey = null,
  onOpenAuth,
  onUnlockSuccess,
  onNavigateRoute,
  onBack,
  onClose,
}) {
  const { tabFromUrl, planFromUrl } = useMemo(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      return {
        tabFromUrl: params.get('tab') === 'referral' ? 'referral' : null,
        planFromUrl:
          params.get('plan') === 'maha_pack_vip' ? 'maha_pack_vip' : null,
      };
    } catch {
      return { tabFromUrl: null, planFromUrl: null };
    }
  }, []);

  return (
    <PassProModal
      variant="page"
      user={user}
      profile={profile}
      hasPassPro={hasPassPro}
      campaignStatus={campaignStatus}
      sitePricing={sitePricing}
      initialTab={initialTab || tabFromUrl}
      initialPlanKey={initialPlanKey || planFromUrl || 'pass_pro_annual'}
      onOpenAuth={onOpenAuth}
      onUnlockSuccess={onUnlockSuccess}
      onNavigateRoute={onNavigateRoute}
      onClose={onBack || onClose}
    />
  );
}
