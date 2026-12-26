import React, { lazy, Suspense } from 'react';
import HomeExactA from './HomeExactA';
import AndroidAppBanner from './AndroidAppBanner';
import { lazyWithRetry } from '../utils/chunkRecovery';

const HomeFaqSection = lazyWithRetry(() => import('./HomeFaqSection'), lazy);

export default function HomePageView(props) {
  const handleOpenRoute = (routeKey) => {
    if (props.onNavigate) props.onNavigate({ tab: routeKey });
    else if (props.onNavigateTab) props.onNavigateTab(routeKey, '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return (
    <>
      <HomeExactA {...props} />
      <Suspense fallback={null}>
        <HomeFaqSection onOpenRoute={handleOpenRoute} />
      </Suspense>
      <AndroidAppBanner
        onInstallApp={props.onInstallApp}
        canInstallApp={props.canInstallApp}
      />
    </>
  );
}
