import React from 'react';
import HomeExactA from './HomeExactA';
import AndroidAppBanner from './AndroidAppBanner';

// Homepage = approved Stitch Option A picture only (hero + snapshot, exam
// cards, live card, feature cards, popular tests + continue learning,
// Pass Pro banner), followed by the free Android app download banner
// (hidden inside the app itself). All other former homepage sections were
// removed from the homepage composition at the user's request; their
// components remain in the codebase for other routes.
export default function HomePageView(props) {
  return (
    <>
      <HomeExactA {...props} />
      <AndroidAppBanner />
    </>
  );
}
