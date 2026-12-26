import React, { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import PremiumNoticeBoard, {
  isPremiumNoticeBoardVisible,
  shouldPlaceNoticeBoardBelowContent,
} from './components/PremiumNoticeBoard';
import MobileBottomNav from './components/MobileBottomNav';
import BreadcrumbBar from './components/navigation/BreadcrumbBar';
const SidePanel = lazyWithRetry(() => import('./components/SidePanel'), lazy);
const TestSeriesPromo = lazyWithRetry(() => import('./components/TestSeriesPromo'), lazy);
import { NAV_EXAMS, examFromGoal } from './components/navigation/navData';
import { EXAM_PREFERENCES_EVENT, loadExamPreferences, saveExamPreferences, sanitizeExamPreferences, prefIdToMockExamKey, prefIdToPyqExamKey } from './utils/examPreferences';
import UpdateManager from './components/UpdateManager';
import {
  ensureAdSenseScriptLoaded,
  ensureClarityLoaded,
  ensureGtagLoaded,
  ensureSearchConsoleMeta,
  trackEvent,
  trackPageView,
  trackSiteVisit,
} from './utils/googleServices';
import { captureSentryException, ensureSentryLoaded } from './utils/sentryTracker';
import { MONETIZATION_CONFIG } from './config/monetizationConfig';
import { FEATURED_HOME_TESTS, loadFullRailwayTests } from './data/featuredHomeTests';
import { getStudyStreak, recordStudyActivity } from './utils/studyStreak';
import { fetchServerStreak, mergeServerStreak } from './utils/serverStreak';
import { normalizeMistakeCategory } from './utils/mistakeTestBuilder';
import {
  loadSavedSessions,
  saveSavedSession,
  removeSavedSession,
  removeSavedSessions,
  mergeCloudSessions,
  getSavedSession,
  SAVED_SESSIONS_EVENT,
} from './utils/savedTestSessions';
import { STUDY_SYNC_EVENT, notifyStudyStateChanged } from './utils/studySyncEvents';
import { mapTrackKeyToNestedState, normalizeSelection } from './utils/testSeriesHierarchy';
import { isGuestDemoTest, isLoginFreeTest } from './utils/testAccess';
import { computeTestScore } from './utils/testScoring';
import { isLivePortalTest } from './utils/liveClockConfig';
import { parseChallengeParam } from './utils/challengeLinkHelper';
import { normalizeSearchQuery, parseRouteTarget } from './utils/routeNavigation';
import {
  loadAttemptSummaries,
  saveAttemptSummary,
  hydrateAttemptSummariesFromCloud,
} from './utils/testAttemptTracker';
import {
  applyDocumentSeo,
  getSeoMetaForRoute,
  extractGuideSlug,
  extractNcertNoteSlug,
  extractRrbZoneSlug,
  extractToolSubTab,
  isNcertNotesRoute,
  isRrbZoneRoute,
  isStudyGuideRoute,
  isToolRoute,
  isExamLandingRoute,
  isCutoffRoute,
  isPyqTopicRoute,
  extractPyqTopicSlug,
  isNotesCategoryRoute,
  isStudyPlanRoute,
  extractStudyPlanSlug,
  extractNotesCategorySlug,
  ROUTE_ALIASES,
  VALID_ROUTE_KEYS,
  APP_ONLY_ROUTES,
  LEGAL_PAGE_KEYS,
  resolveRouteFromLocation,
  routeKeyToLegalTab,
  toolSubTabToRouteKey,
} from './utils/seoConfig';
import { isExamInfoRoute, isPyqPaperRoute } from './data/examInfoData';
import { isInfoPageRoute } from './data/infoPagesData';
import { getStoredTheme, setTheme, THEME_EVENT } from './utils/theme';
import { isAdFreeUser } from './utils/passType';
import { isAndroidApp } from './utils/appUpdateCheck';
import { isNtpcPostRoute } from './data/ntpcPostData';
import {
  getNcertSeoBySlug,
  getNcertSlugByChapterId,
} from './data/seoExpansionData';
import { lazyWithRetry, forceFreshReload, hasChunkReloaded, isChunkLoadError, triggerOneTimeChunkReload } from './utils/chunkRecovery';
import { isAnswerKeyOrCheckerRoute } from './utils/googleIdentityAuth';
import { useHistoryLayer } from './utils/historyLayers';

let supabasePromise = null;
function getSupabase() {
  if (!supabasePromise) {
    supabasePromise = import('./lib/supabaseClient').then((mod) => mod.supabase);
  }
  return supabasePromise;
}

// Signup -> payment is a page journey (/signup|/login -> /pass-pro), never a
// modal. When checkout sends a guest to auth we remember the intent (also in
// sessionStorage, so a Google redirect round-trip returns to /pass-pro).
const PASS_PRO_INTENT_KEY = 'rp_passpro_intent_v1';
const PASS_PRO_INTENT_TTL_MS = 30 * 60 * 1000;

function savePassProIntent(intent) {
  try {
    sessionStorage.setItem(PASS_PRO_INTENT_KEY, JSON.stringify({ ...intent, at: Date.now() }));
  } catch {}
}
function readPassProIntent() {
  try {
    const raw = sessionStorage.getItem(PASS_PRO_INTENT_KEY);
    if (!raw) return null;
    const intent = JSON.parse(raw);
    if (!intent || Date.now() - Number(intent.at || 0) > PASS_PRO_INTENT_TTL_MS) {
      sessionStorage.removeItem(PASS_PRO_INTENT_KEY);
      return null;
    }
    return {
      tab: intent.tab === 'referral' ? 'referral' : 'paid',
      planKey: intent.planKey || 'pass_pro_annual',
    };
  } catch {
    return null;
  }
}
function clearPassProIntent() {
  try {
    sessionStorage.removeItem(PASS_PRO_INTENT_KEY);
  } catch {}
}

// Login-wall return-to-test intent: when a guest taps Start on any test we
// remember which test (sessionStorage, so a Google OAuth redirect round-trip
// also returns to the same test) and auto-open it right after signup/login.
const PENDING_TEST_INTENT_KEY = 'rp_pending_test_intent_v1';
const PENDING_TEST_INTENT_TTL_MS = 30 * 60 * 1000;

function savePendingTestIntent(intent) {
  try {
    sessionStorage.setItem(PENDING_TEST_INTENT_KEY, JSON.stringify({ ...intent, at: Date.now() }));
  } catch {}
}
function readPendingTestIntent() {
  try {
    const raw = sessionStorage.getItem(PENDING_TEST_INTENT_KEY);
    if (!raw) return null;
    const intent = JSON.parse(raw);
    if (!intent || Date.now() - Number(intent.at || 0) > PENDING_TEST_INTENT_TTL_MS) {
      sessionStorage.removeItem(PENDING_TEST_INTENT_KEY);
      return null;
    }
    return intent;
  } catch {
    return null;
  }
}
function clearPendingTestIntent() {
  try {
    sessionStorage.removeItem(PENDING_TEST_INTENT_KEY);
  } catch {}
}

// Preload funnel chunks on intent (hover / touch / focus / route entry) so
// the first click never waits on a lazy-chunk download.
const preloadedFunnelChunks = new Set();
function preloadFunnelChunk(key, loader) {
  if (preloadedFunnelChunks.has(key)) return;
  preloadedFunnelChunks.add(key);
  try {
    loader().catch(() => preloadedFunnelChunks.delete(key));
  } catch {
    preloadedFunnelChunks.delete(key);
  }
}
const preloadAuthChunk = () =>
  preloadFunnelChunk('auth', () => import('./components/AuthModal'));
const preloadPassProChunk = () =>
  preloadFunnelChunk('pass-pro', () => import('./components/PassProPageView'));
const preloadPricingChunk = () =>
  preloadFunnelChunk('pricing', () => import('./components/PricingPageView'));

function isPasswordRecoveryArrival() {
  if (typeof window === 'undefined') return false;
  try {
    return /type=recovery/i.test(`${window.location.search || ''}${window.location.hash || ''}`);
  } catch {
    return false;
  }
}

function hasStoredSupabaseAuth() {
  if (typeof window === 'undefined') return false;
  try {
    const searchOrHash = `${window.location.search || ''}${window.location.hash || ''}`;
    if (/(access_token|refresh_token|code=|type=recovery)/i.test(searchOrHash)) {
      return true;
    }
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('sb-') && k.endsWith('-auth-token')) {
        return true;
      }
    }
  } catch {}
  return false;
}

// Lazy-loaded homepage, chrome & heavy views/modals with automatic stale-chunk retry
const HomePageView = lazyWithRetry(() => import('./components/HomePageView'), lazy);
const ExploreSheet = lazyWithRetry(() => import('./components/navigation/ExploreSheet'), lazy);
const CoreStrengthsBanner = lazyWithRetry(() => import('./components/CoreStrengthsBanner'), lazy);
const RelatedLinksSection = lazyWithRetry(() => import('./components/RelatedLinksSection'), lazy);
const Footer = lazyWithRetry(() => import('./components/Footer'), lazy);
const CookieConsentBanner = lazyWithRetry(() => import('./components/CookieConsentBanner'), lazy);
const AppDownloadPopup = lazyWithRetry(() => import('./components/AppDownloadPopup'), lazy);
const ReferralWelcomeBanner = lazyWithRetry(() => import('./components/ReferralWelcomeBanner'), lazy);
const AdBanner = lazyWithRetry(() => import('./components/AdBanner'), lazy);
const CBTMockTestModal = lazyWithRetry(() => import('./components/CBTMockTestModal'), lazy);
const TestResultModal = lazyWithRetry(() => import('./components/TestResultModal'), lazy);
const PassProPageView = lazyWithRetry(() => import('./components/PassProPageView'), lazy);
const SuperCoachingView = lazyWithRetry(() => import('./components/SuperCoachingView'), lazy);
const DailyQuizView = lazyWithRetry(() => import('./components/DailyQuizView'), lazy);
const SyllabusView = lazyWithRetry(() => import('./components/SyllabusView'), lazy);
const AffiliateBooksSection = lazyWithRetry(() => import('./components/AffiliateBooksSection'), lazy);
const PaidPdfBundleModal = lazyWithRetry(() => import('./components/PaidPdfBundleModal'), lazy);
const AspirantToolsHub = lazyWithRetry(() => import('./components/AspirantToolsHub'), lazy);
const MistakeNotebookModal = lazyWithRetry(() => import('./components/MistakeNotebookModal'), lazy);
const AuthModal = lazyWithRetry(() => import('./components/AuthModal'), lazy);
const UserDashboardModal = lazyWithRetry(() => import('./components/UserDashboardModal'), lazy);
const SignupOfferScreen = lazyWithRetry(() => import('./components/SignupOfferScreen'), lazy);
const LegalModal = lazyWithRetry(() => import('./components/LegalModal'), lazy);
const LegalCompliancePage = lazyWithRetry(() => import('./components/LegalCompliancePage'), lazy);
const SupportHubView = lazyWithRetry(() => import('./components/SupportHubView'), lazy);
const PricingPageView = lazyWithRetry(() => import('./components/PricingPageView'), lazy);
const TestSeriesExplorer = lazyWithRetry(() => import('./components/TestSeriesExplorer'), lazy);
const MockTestsFaqSection = lazyWithRetry(() => import('./components/MockTestsFaqSection'), lazy);
const PYQExplorerView = lazyWithRetry(() => import('./components/PYQExplorerView'), lazy);
const StudyGuidesView = lazyWithRetry(() => import('./components/StudyGuidesView'), lazy);
const FreePdfHubView = lazyWithRetry(() => import('./components/FreePdfHubView'), lazy);
const DailyAffairsView = lazyWithRetry(() => import('./components/DailyAffairsView'), lazy);
const ChallengeQuestionModal = lazyWithRetry(() => import('./components/ChallengeQuestionModal'), lazy);
const RrbZonePageView = lazyWithRetry(() => import('./components/RrbZonePageView'), lazy);
const ExamLandingView = lazyWithRetry(() => import('./components/ExamLandingView'), lazy);
const AeoAnswerBlock = lazyWithRetry(() => import('./components/AeoAnswerBlock'), lazy);
const CutoffPageView = lazyWithRetry(() => import('./components/CutoffPageView'), lazy);
const ExamInfoPageView = lazyWithRetry(() => import('./components/ExamInfoPageView'), lazy);
const InfoPageView = lazyWithRetry(() => import('./components/InfoPageView'), lazy);
const LatestRailwayUpdatesView = lazyWithRetry(() => import('./components/LatestRailwayUpdatesView'), lazy);
const SscUpdatesView = lazyWithRetry(() => import('./components/SscUpdatesView'), lazy);
const PyqPaperPageView = lazyWithRetry(() => import('./components/PyqPaperPageView'), lazy);
const NtpcPostPageView = lazyWithRetry(() => import('./components/NtpcPostPageView'), lazy);
const LiveTestsView = lazyWithRetry(() => import('./components/LiveTestsView'), lazy);
const GroupTestView = lazyWithRetry(() => import('./components/GroupTestView'), lazy);
const ShiftQuestionsView = lazyWithRetry(() => import('./components/ShiftQuestionsView'), lazy);
const LeaderboardView = lazyWithRetry(() => import('./components/LeaderboardView'), lazy);
const AiPersonalMockView = lazyWithRetry(() => import('./components/AiPersonalMockView'), lazy);
const CutoffPredictorView = lazyWithRetry(() => import('./components/CutoffPredictorView'), lazy);
const ShiftWiseAnalysisView = lazyWithRetry(() => import('./components/ShiftWiseAnalysisView'), lazy);
const ToughestQuestionsView = lazyWithRetry(() => import('./components/ToughestQuestionsView'), lazy);
const PyqTopicView = lazyWithRetry(() => import('./components/PyqTopicView'), lazy);
const NotesCategoryView = lazyWithRetry(() => import('./components/NotesCategoryView'), lazy);
const HindiHomeView = lazyWithRetry(() => import('./components/HindiHomeView'), lazy);
const NotFoundView = lazyWithRetry(() => import('./components/NotFoundView'), lazy);
const FreeToolsContributionView = lazyWithRetry(() => import('./components/FreeToolsContributionView'), lazy);
const ReachExpansionView = lazyWithRetry(() => import('./components/ReachExpansionView'), lazy);
const EmbedDailyQuiz = lazyWithRetry(() => import('./components/EmbedDailyQuiz'), lazy);
const AdminPanel = lazyWithRetry(() => import('./components/AdminPanel'), lazy);

// Free-tools / contribution pages and reach-expansion pages have their own
// views; they must win over the generic tools hub (tools/*) so these URLs
// never render the wrong tool or an empty middle. Hindi variants included.
const FREE_TOOLS_ROUTE_KEYS = [
  'tools/free-railway-tools', 'tools/railway-eligibility-checker',
  'tools/railway-salary-calculator', 'tools/railway-marks-normalisation-calculator',
  'tools/rrb-zone-finder', 'tools/railway-typing-test', 'tools/ssc-cgl-dest-typing-test', 'tools/ssc-chsl-typing-test', 'tools/ssc-stenographer-skill-test', 'tools/ssc-jht-descriptive-practice', 'tools/ssc-dp-head-constable-skill-test',
  'contribute', 'open-question-bank',
];
const REACH_ROUTE_KEYS = ['daily-quiz-widget', 'telegram-daily-question'];
const isFreeToolsRouteKey = (k = '') =>
  FREE_TOOLS_ROUTE_KEYS.includes(String(k).toLowerCase().replace(/^hi\//, ''));
const isReachRouteKey = (k = '') =>
  REACH_ROUTE_KEYS.includes(String(k).toLowerCase().replace(/^hi\//, ''));

// Unknown URLs are a real 404, not a silent home fallback. Known routes,
// aliases and app-only screens resolve exactly as before; the embeddable
// daily quiz is an app-only screen with no site chrome. A bare unknown
// hash on the home page (in-page anchor) still lands on home.
function resolveAppRoute(pathname = '/', hash = '') {
  const cleanPath = String(pathname || '/')
    .replace(/\.html$/i, '')
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase();
  const cleanHash = String(hash || '').replace(/^#\/?/, '').trim().toLowerCase();
  if (cleanPath === 'embed/daily-quiz' || cleanHash === 'embed/daily-quiz') {
    return 'embed/daily-quiz';
  }
  if (cleanPath === 'pass-pro' || cleanHash === 'pass-pro') return 'pass-pro';
  const isKnown = (k) =>
    Boolean(k) && (VALID_ROUTE_KEYS.includes(k) || APP_ONLY_ROUTES[k] || ROUTE_ALIASES[k]);
  if (isKnown(cleanPath)) return resolveRouteFromLocation(pathname, hash);
  if (isKnown(cleanHash)) return resolveRouteFromLocation(pathname, hash);
  if (!cleanPath && !String(hash || '').startsWith('#/')) return 'home';
  return 'not-found';
}

function applySpecialRouteSeo(routeKey) {
  if (typeof document === 'undefined') return;
  if (routeKey === 'pass-pro') {
    document.title = 'Pass Pro Checkout | RailwayPrep PRO';
  } else if (routeKey === 'not-found') {
    document.title = 'Page Not Found | RailwayPrep PRO';
  } else if (routeKey === 'embed/daily-quiz') {
    document.title = 'Railway Daily Quiz Widget | RailwayPrep PRO';
  } else {
    return;
  }
  // pass-pro is a checkout step, not a landing page: keep it out of the index.
  let robots = document.head.querySelector('meta[name="robots"]');
  if (!robots) {
    robots = document.createElement('meta');
    robots.setAttribute('name', 'robots');
    document.head.appendChild(robots);
  }
  robots.setAttribute('content', 'noindex, follow');
}
const StudyPlanView = lazyWithRetry(() => import('./components/StudyPlanView'), lazy);
const FocusPomodoroWidget = lazyWithRetry(() => import('./components/FocusPomodoroWidget'), lazy);
const AiSaarthiWidget = lazyWithRetry(() => import('./components/AiSaarthiWidget'), lazy);
const SupportAccess = lazyWithRetry(() => import('./components/SupportAccess'), lazy);
// Ad slot suspends in its own boundary so its chunk never blocks route paint.
function AdBannerSlot(props) {
  return (
    <Suspense fallback={null}>
      <AdBanner {...props} />
    </Suspense>
  );
}

function RouteLoadingFallback({ route }) {
  if (route === 'home') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-10 sm:pt-8 space-y-6 min-h-[115vh]" aria-busy="true" aria-label="Loading RailwayPrep PRO">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          <div className="lg:col-span-6 lg:pt-2 space-y-4">
            <div className="h-7 w-56 rounded-full rp-shimmer mx-auto lg:mx-0" />
            <div className="h-14 sm:h-20 rounded-2xl rp-shimmer" />
            <div className="h-12 rounded-xl rp-shimmer" />
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="h-12 sm:w-52 rounded-xl rp-shimmer" />
              <div className="h-12 sm:w-48 rounded-xl rp-shimmer" />
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] shadow-xs p-3.5 space-y-3">
              <div className="h-10 w-52 rounded-xl rp-shimmer" />
              <div className="aspect-[16/10] sm:aspect-video rounded-2xl rp-shimmer" />
            </div>
          </div>
        </div>
        <div className="h-[52px] rounded-2xl rp-shimmer" />
        <div className="h-20 rounded-2xl rp-shimmer" />
      </div>
    );
  }

  if (route === 'mock-tests') {
    return (
      <div className="bg-[#F5F8FC] dark:bg-[#0B0E14] min-h-[115vh]" aria-busy="true" aria-label="Loading Mock Tests Catalog">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-8 bg-white dark:bg-[#141822] border border-[#DFE3E8] dark:border-[#252B3B] rounded-2xl p-4 sm:p-5 shadow-xs space-y-3 min-h-[340px]">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h1 className="font-display text-[20px] sm:text-[23px] font-extrabold text-[#111827] dark:text-[#F8FAFC] leading-tight">
                    Mock Tests Catalog
                  </h1>
                  <p className="text-xs sm:text-[13px] text-[#5B6570] dark:text-[#94A3B8] mt-0.5">
                    Select exam, CBT stage, notification year, and paper format — 1-click instant switching
                  </p>
                </div>
                <span className="shrink-0 rounded-lg border border-[#DFE3E8] dark:border-[#252B3B] bg-[#F8FAFC] dark:bg-[#1C2230] px-2.5 py-1 text-[11px] font-extrabold text-[#111827] dark:text-[#E2E8F0] tabular-nums">
                  8,300+ CBT Mocks
                </span>
              </div>
              <div className="space-y-2.5">
                <div className="h-12 rounded-xl rp-shimmer" />
                <div className="h-14 rounded-xl rp-shimmer" />
                <div className="h-11 rounded-xl rp-shimmer" />
                <div className="h-14 rounded-xl rp-shimmer" />
              </div>
            </div>
            <div className="lg:col-span-4 space-y-3">
              <div className="h-44 rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-4 rp-shimmer" />
              <div className="h-40 rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] p-4 rp-shimmer" />
            </div>
          </div>
          <div className="h-14 rounded-2xl bg-[#181B22] border border-[#2A303E]" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 min-h-[480px]">
            <div className="h-52 rounded-2xl rp-shimmer" />
            <div className="h-52 rounded-2xl rp-shimmer" />
            <div className="h-52 rounded-2xl rp-shimmer" />
          </div>
        </div>
      </div>
    );
  }

  const meta = getSeoMetaForRoute(route);
  const heading = String(meta?.title || 'RailwayPrep PRO')
    .replace(/\s*\|\s*RailwayPrep PRO\s*$/i, '')
    .trim();
  const description = String(meta?.description || '').trim();

  if (isToolRoute(route) && route !== 'tools') {
    return (
      <div className="bg-[#F5F8FC] dark:bg-[#0B0E14] min-h-[115vh]" aria-busy="true" aria-label="Loading Railway Utility">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 space-y-6">
          <div className="rounded-3xl rp-keep-dark bg-[#181B22] border border-[#2A303E] p-5 sm:p-7 space-y-3 text-white">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EA580C] text-white text-[11px] font-bold uppercase tracking-wider">
              Free Aspirant Tool • Instant Calculation
            </span>
            <h1 className="font-display text-xl sm:text-3xl font-extrabold text-white tracking-tight">
              {heading}
            </h1>
            {description && <p className="text-xs sm:text-sm text-slate-300 max-w-3xl">{description}</p>}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 h-[360px] rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] rp-shimmer" />
            <div className="lg:col-span-5 h-[360px] rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] rp-shimmer" />
          </div>
        </div>
      </div>
    );
  }

  if (isRrbZoneRoute(route)) {
    return (
      <div className="bg-[#F5F8FC] dark:bg-[#0B0E14] min-h-[115vh]" aria-busy="true" aria-label="Loading RRB Zone Hub">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
          <div className="rounded-3xl rp-keep-dark bg-[#181B22] border border-[#2A303E] p-6 sm:p-8 space-y-4 min-h-[220px] text-white">
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">{heading}</h1>
            {description && <p className="text-xs sm:text-sm text-slate-300 max-w-3xl">{description}</p>}
            <div className="flex flex-wrap gap-2.5 pt-2">
              <div className="h-10 w-44 rounded-xl bg-white/10" />
              <div className="h-10 w-44 rounded-xl bg-white/10" />
            </div>
          </div>
          <div className="h-64 rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] rp-shimmer" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F5F8FC] dark:bg-[#0B0E14] min-h-[115vh]" aria-busy="true" aria-label="Loading module">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
        <div className="rounded-3xl rp-keep-dark bg-[#181B22] border border-[#2A303E] p-6 sm:p-8 space-y-3 text-white">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EA580C] text-white font-bold text-xs uppercase tracking-wider">
            <span>RailwayPrep PRO • Flagship Workspace</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            {heading}
          </h1>
          {description && (
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">
              {description}
            </p>
          )}
        </div>
        <div className="h-44 rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] rp-shimmer" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-44 rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] rp-shimmer" />
          <div className="h-44 rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] rp-shimmer" />
          <div className="h-44 rounded-2xl border border-[#DFE3E8] dark:border-[#252B3B] bg-white dark:bg-[#141822] rp-shimmer" />
        </div>
      </div>
    </div>
  );
}

const QuickSearchModal = lazyWithRetry(() => import('./components/QuickSearchModal'), lazy);

// Eagerly fetch active route chunk in parallel on direct loads (keeps homepage & deep links decoupled)
if (typeof window !== 'undefined') {
  const initialRoute = resolveAppRoute(window.location.pathname, window.location.hash);
  if (initialRoute === 'home') {
    import('./components/HomePageView').catch(() => {});
  } else if (initialRoute === 'mock-tests') {
    import('./components/TestSeriesExplorer').catch(() => {});
  } else if (isFreeToolsRouteKey(initialRoute)) {
    import('./components/FreeToolsContributionView').catch(() => {});
  } else if (isToolRoute(initialRoute)) {
    import('./components/AspirantToolsHub').catch(() => {});
    if (initialRoute.includes('answer-key')) {
      import('./components/AnswerKeyCheckerPanel').catch(() => {});
    }
  } else if (initialRoute === 'pricing') {
    import('./components/PricingPageView').catch(() => {});
  } else if (initialRoute === 'pyq-explorer') {
    import('./components/PYQExplorerView').catch(() => {});
  } else if (initialRoute === 'super-coaching' || isNcertNotesRoute(initialRoute)) {
    import('./components/SuperCoachingView').catch(() => {});
  } else if (isRrbZoneRoute(initialRoute)) {
    import('./components/RrbZonePageView').catch(() => {});
  } else if (isStudyGuideRoute(initialRoute)) {
    import('./components/StudyGuidesView').catch(() => {});
  } else if (isExamLandingRoute(initialRoute)) {
    import('./components/ExamLandingView').catch(() => {});
  } else if (isCutoffRoute(initialRoute)) {
    import('./components/CutoffPageView').catch(() => {});
  } else if (initialRoute === 'syllabus') {
    import('./components/SyllabusView').catch(() => {});
  } else if (initialRoute === 'daily-quiz') {
    import('./components/DailyQuizView').catch(() => {});
  } else if (initialRoute === 'free-pdfs') {
    import('./components/FreePdfHubView').catch(() => {});
  } else if (initialRoute === 'current-affairs' || initialRoute === 'hi/current-affairs') {
    import('./components/DailyAffairsView').catch(() => {});
  } else if (isPyqTopicRoute(initialRoute)) {
    import('./components/PyqTopicView').catch(() => {});
  } else if (isNotesCategoryRoute(initialRoute)) {
    import('./components/NotesCategoryView').catch(() => {});
  } else if (isStudyPlanRoute(initialRoute)) {
    import('./components/StudyPlanView').catch(() => {});
  } else if (LEGAL_PAGE_KEYS.includes(initialRoute)) {
    import('./components/LegalCompliancePage').catch(() => {});
  } else if (isFreeToolsRouteKey(initialRoute)) {
    import('./components/FreeToolsContributionView').catch(() => {});
  } else if (isReachRouteKey(initialRoute)) {
    import('./components/ReachExpansionView').catch(() => {});
  } else if (initialRoute === 'embed/daily-quiz') {
    import('./components/EmbedDailyQuiz').catch(() => {});
  } else if (initialRoute === 'not-found') {
    import('./components/NotFoundView').catch(() => {});
  }
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, recovering: false };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, recovering: isChunkLoadError(error) && !hasChunkReloaded() };
  }
  componentDidCatch(error, errorInfo) {
    // Technical detail goes to the console / error tracking only,
    // never onto the student-facing page.
    console.error('Application error caught:', error, errorInfo);
    const isChunk = isChunkLoadError(error);
    captureSentryException(error, {
      tags: { boundary: 'root_error_boundary', chunk_error: String(isChunk) },
      extra: { componentStack: String(errorInfo?.componentStack || '').slice(0, 1200) },
    });
    if (isChunk && triggerOneTimeChunkReload()) {
      this.setState({ recovering: true });
    } else if (isChunk) {
      this.setState({ recovering: false });
    }
  }
  render() {
    if (!this.state.hasError) return this.props.children;
    if (this.state.recovering) {
      return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
          <p className="text-base font-semibold text-[#102A43]">Updating to the latest version…</p>
          <p className="text-sm text-[#5B6570] mt-2">This will only take a moment.</p>
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-14 h-14 rounded-full bg-[#FFF1E8] text-[#C24E0A] flex items-center justify-center mb-4 text-2xl font-bold" aria-hidden="true">
          !
        </div>
        <h1 className="text-xl font-bold text-[#102A43]">Something went wrong</h1>
        <p className="text-sm text-[#5B6570] mt-2 max-w-md leading-relaxed">
          We could not load this page. Please reload to continue — your progress and saved tests are safe.
        </p>
        <button
          onClick={() => forceFreshReload({ manual: true })}
          className="mt-6 px-8 py-3 rounded-lg bg-[#C24E0A] hover:bg-[#B34A08] text-white font-semibold text-sm cursor-pointer min-h-[44px]"
        >
          Reload
        </button>
        <a href="/" className="mt-4 text-sm font-medium text-[#1D6FB8] hover:underline">
          Go to Home
        </a>
      </div>
    );
  }
}

const ACTIVE_TEST_SESSION_KEY = 'railwayprep_test_open_v1';
const ACTIVE_TEST_RESUME_STORAGE_KEY = 'railwayprep_active_test_resume_v1';
const ACTIVE_TEST_RESUME_TTL_MS = 6 * 60 * 60 * 1000;

function readPendingOpenTest() {
  if (typeof window === 'undefined') return null;
  try {
    const sessId = sessionStorage.getItem(ACTIVE_TEST_SESSION_KEY);
    const raw = localStorage.getItem(ACTIVE_TEST_RESUME_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.testId && Date.now() - Number(parsed.at || 0) < ACTIVE_TEST_RESUME_TTL_MS) {
        return parsed;
      }
    }
    if (sessId) return { testId: sessId, at: Date.now() };
  } catch {}
  return null;
}

function persistPendingOpenTest(test) {
  if (typeof window === 'undefined' || !test?.id) return;
  try {
    sessionStorage.setItem(ACTIVE_TEST_SESSION_KEY, test.id);
    const isEphemeral = Boolean(
      test.isCustomTopicQuiz ||
      test.isMistakeReTest ||
      String(test.id).startsWith('adaptive_') ||
      !test.questionSource
    );
    const payload = {
      testId: test.id,
      exam: test.exam || null,
      at: Date.now(),
      ...(isEphemeral && test.questions?.length ? { testSnapshot: test } : {}),
    };
    localStorage.setItem(ACTIVE_TEST_RESUME_STORAGE_KEY, JSON.stringify(payload));
  } catch {}
}

function clearPendingOpenTest() {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(ACTIVE_TEST_SESSION_KEY);
    localStorage.removeItem(ACTIVE_TEST_RESUME_STORAGE_KEY);
  } catch {}
}

export default function App() {
  const [_activeTab, _setActiveTab] = useState(() =>
    typeof window !== 'undefined'
      ? resolveAppRoute(window.location.pathname, window.location.hash)
      : 'home'
  );
  const activeTab = _activeTab;

  // In-app toast (replaces native alert): Option A card, auto-dismisses.
  const [appToast, setAppToast] = useState(null);
  const appToastTimerRef = useRef(null);
  const showAppToast = useCallback((message) => {
    if (appToastTimerRef.current) clearTimeout(appToastTimerRef.current);
    setAppToast({ id: Date.now(), message });
    appToastTimerRef.current = setTimeout(() => setAppToast(null), 6000);
  }, []);
  const dismissAppToast = useCallback(() => {
    if (appToastTimerRef.current) clearTimeout(appToastTimerRef.current);
    setAppToast(null);
  }, []);
  useEffect(() => () => {
    if (appToastTimerRef.current) clearTimeout(appToastTimerRef.current);
  }, []);

  // Admin User 360 activity tracking (login/device/page journey).
  // Dynamic import + idle start so it never slows first paint or a test.
  useEffect(() => {
    const start = () => { import('./utils/activityTracker').then((m) => m.initActivityTracker()).catch(() => {}); };
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(start, { timeout: 4000 });
      return () => window.cancelIdleCallback?.(id);
    }
    const t = setTimeout(start, 2500);
    return () => clearTimeout(t);
  }, []);

  const setActiveTab = (tab, customSearch = undefined, navOpts = {}) => {
    const { tab: parsedTab, search: parsedSearch, hasExplicitSearch } = parseRouteTarget(tab, customSearch);
    const cleanTab = parsedTab || 'home';
    const nextSearch =
      hasExplicitSearch
        ? parsedSearch
        : cleanTab === 'mock-tests' && typeof window !== 'undefined' && window.location.pathname === '/mock-tests'
        ? normalizeSearchQuery(window.location.search || '')
        : '';
    if (cleanTab === 'pass-pro' && nextSearch) {
      const sp = new URLSearchParams(nextSearch.replace(/^\?/, ''));
      setPassProInitialTab(sp.get('tab') === 'referral' ? 'referral' : 'paid');
      setPassProInitialPlanKey(sp.get('plan') || 'pass_pro_annual');
    }
    try {
      if (cleanTab !== 'home' && cleanTab !== 'not-found') {
        localStorage.setItem('railwayprep_last_section_v1', JSON.stringify({ tab: cleanTab, search: nextSearch, at: Date.now() }));
      }
    } catch {}
    _setActiveTab(cleanTab);
    applyDocumentSeo(cleanTab);
    applySpecialRouteSeo(cleanTab);
    if (typeof window !== 'undefined') {
      const targetPath = cleanTab === 'home' ? '/' : `/${cleanTab}`;
      const targetUrl = `${targetPath}${nextSearch}`;
      const currentUrl = `${window.location.pathname}${window.location.search || ''}`;
      if (currentUrl !== targetUrl || window.location.hash) {
        if (navOpts?.replace) window.history.replaceState({ tab: cleanTab }, '', targetUrl);
        else window.history.pushState({ tab: cleanTab }, '', targetUrl);
      }
      trackPageView(targetUrl, document.title, MONETIZATION_CONFIG.analytics?.gaMeasurementId);
    }
  };

  const [selectedGoal, _setSelectedGoal] = useState(() => {
    try {
      return localStorage.getItem('railwayprep_target_goal_v1') || 'RRB ALP (Loco Pilot 2025–26)';
    } catch {
      return 'RRB ALP (Loco Pilot 2025–26)';
    }
  });
  const setSelectedGoal = (goal) => {
    _setSelectedGoal(goal);
    try {
      localStorage.setItem('railwayprep_target_goal_v1', goal);
    } catch {}
  };
  const [examPreferences, setExamPreferences] = useState(() => loadExamPreferences());
  useEffect(() => {
    const onPrefs = (e) => setExamPreferences(sanitizeExamPreferences(e.detail?.examIds || loadExamPreferences()));
    window.addEventListener(EXAM_PREFERENCES_EVENT, onPrefs);
    return () => window.removeEventListener(EXAM_PREFERENCES_EVENT, onPrefs);
  }, []);
  const [activeExamId, setActiveExamId] = useState(null);
  const [notesInitialHubMode, setNotesInitialHubMode] = useState('home');
  const [challengeParam, setChallengeParam] = useState(() =>
    typeof window !== 'undefined' ? parseChallengeParam(window.location.search) : null
  );

  const [nestedTestSelection, setNestedTestSelection] = useState(() => {
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      const ex = sp.get('exam');
      if (ex) {
        return {
          examKey: ex,
          yearKey: sp.get('year') || null,
          cbtKey: sp.get('cbt') || null,
          modeKey: sp.get('mode') || null,
          sectionKey: sp.get('sec') || null,
          tradeKey: sp.get('trade') || null,
        };
      }
    }
    const prefKey = prefIdToMockExamKey(loadExamPreferences()[0]);
    return prefKey ? normalizeSelection({ examKey: prefKey }) : mapTrackKeyToNestedState(null);
  });

  const handleNestedSelectionChange = (nextSel) => {
    setNestedTestSelection(nextSel);
    if (typeof window !== 'undefined' && activeTab === 'mock-tests') {
      const sp = new URLSearchParams();
      if (nextSel?.examKey) sp.set('exam', nextSel.examKey);
      if (nextSel?.yearKey) sp.set('year', nextSel.yearKey);
      if (nextSel?.cbtKey) sp.set('cbt', nextSel.cbtKey);
      if (nextSel?.modeKey) sp.set('mode', nextSel.modeKey);
      if (nextSel?.sectionKey) sp.set('sec', nextSel.sectionKey);
      if (nextSel?.tradeKey) sp.set('trade', nextSel.tradeKey);
      const qStr = sp.toString();
      const targetUrl = qStr ? `/mock-tests?${qStr}` : '/mock-tests';
      const currentUrl = `${window.location.pathname}${window.location.search || ''}`;
      if (currentUrl !== targetUrl) {
        window.history.pushState({ tab: 'mock-tests' }, '', targetUrl);
      }
    }
  };

  // Sync Clean Path Routing + Legacy Hash Compatibility + Dynamic Document SEO
  useEffect(() => {
    const syncFromBrowserLocation = () => {
      const rawSearch = window.location.search || '';
      const cleanSearch = normalizeSearchQuery(rawSearch);
      if (rawSearch && cleanSearch !== rawSearch) {
        window.history.replaceState(
          window.history.state,
          '',
          `${window.location.pathname}${cleanSearch}${window.location.hash || ''}`
        );
      }
      const resolved = resolveAppRoute(window.location.pathname, window.location.hash);
      const cleanPath = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
      if (ROUTE_ALIASES[cleanPath]) {
        window.history.replaceState({ tab: resolved }, '', `/${resolved}${cleanSearch}`);
      }
      _setActiveTab(resolved);
      applyDocumentSeo(resolved);
      applySpecialRouteSeo(resolved);
      if (resolved === 'pass-pro') {
        const sp = new URLSearchParams(window.location.search);
        setPassProInitialTab(sp.get('tab') === 'referral' ? 'referral' : 'paid');
        setPassProInitialPlanKey(sp.get('plan') || 'pass_pro_annual');
      }
      const nextChallenge = parseChallengeParam(window.location.search);
      if (nextChallenge) setChallengeParam(nextChallenge);
      if (resolved === 'mock-tests') {
        const sp = new URLSearchParams(window.location.search);
        const ex = sp.get('exam');
        if (ex) {
          setNestedTestSelection(normalizeSelection({
            examKey: ex,
            yearKey: sp.get('year') || null,
            cbtKey: sp.get('cbt') || null,
            modeKey: sp.get('mode') || null,
            sectionKey: sp.get('sec') || null,
            tradeKey: sp.get('trade') || null,
          }));
        } else {
          setNestedTestSelection(mapTrackKeyToNestedState(null));
        }
      }
    };

    syncFromBrowserLocation();
    window.addEventListener('popstate', syncFromBrowserLocation);
    window.addEventListener('hashchange', syncFromBrowserLocation);
    return () => {
      window.removeEventListener('popstate', syncFromBrowserLocation);
      window.removeEventListener('hashchange', syncFromBrowserLocation);
    };
  }, []);

  const handleSelectGoal = (goal) => {
    setSelectedGoal(goal);
    if (goal.includes('ALP')) {
      setNestedTestSelection(mapTrackKeyToNestedState('alp'));
      setActiveTab('mock-tests', '?exam=alp');
    } else if (goal.includes('Technician')) {
      setNestedTestSelection(mapTrackKeyToNestedState('tech3'));
      setActiveExamId('tech_02_2026');
      setActiveTab('mock-tests', '?exam=tech3');
    } else if (goal.includes('NTPC') && goal.includes('Graduate')) {
      setNestedTestSelection(mapTrackKeyToNestedState('ntpc-grad'));
      setActiveExamId('rrb-ntpc-grad');
      setActiveTab('mock-tests', '?exam=ntpc-grad');
    } else if (goal.includes('NTPC')) {
      setNestedTestSelection(mapTrackKeyToNestedState('ntpc-ug'));
      setActiveExamId('ntpc_ug_07_2026');
      setActiveTab('mock-tests', '?exam=ntpc-ug');
    } else if (goal.includes('Group D')) {
      setNestedTestSelection(mapTrackKeyToNestedState('groupd'));
      setActiveExamId('groupd_09_2025');
      setActiveTab('mock-tests', '?exam=groupd');
    } else if (goal.includes('RPF')) {
      setActiveExamId('rpf_si_constable');
      setActiveTab('syllabus', '');
    } else if (goal.includes('Station Master')) {
      setActiveExamId('station_master_08_2026');
      setActiveTab('syllabus', '');
    } else if (goal.includes('JE')) {
      setActiveExamId('je_dms_04_2026');
      setActiveTab('syllabus', '');
    }
  };

  const handleNavigateFromFooter = (tab, opts = {}) => {
    const { tab: cleanTab, search: parsedSearch, hasExplicitSearch } = parseRouteTarget(tab, opts);
    const safeOpts = opts && typeof opts === 'object' ? opts : {};
    if (safeOpts.examId) {
      setActiveExamId(safeOpts.examId);
    }
    if (cleanTab === 'pyq-explorer' && parsedSearch) {
      setActiveTab('pyq-explorer', parsedSearch);
      window.dispatchEvent(new PopStateEvent('popstate'));
      return;
    }
    if (cleanTab === 'mock-tests') {
      const spIn = parsedSearch ? new URLSearchParams(parsedSearch.replace(/^\?/, '')) : null;
      const ex = spIn?.get('exam');
      const nextSel = ex
        ? normalizeSelection({
            examKey: ex,
            yearKey: spIn.get('year') || null,
            cbtKey: spIn.get('cbt') || null,
            modeKey: spIn.get('mode') || null,
            sectionKey: spIn.get('sec') || null,
            tradeKey: spIn.get('trade') || null,
          })
        : safeOpts.year
        ? mapTrackKeyToNestedState(safeOpts.year)
        : mapTrackKeyToNestedState(null);
      if (!ex && safeOpts.filter === 'sectional' && nextSel.cbtKey) {
        nextSel.modeKey = 'sectional';
      }
      setNestedTestSelection(nextSel);
      const spOut = new URLSearchParams();
      if (nextSel.examKey) spOut.set('exam', nextSel.examKey);
      if (nextSel.yearKey) spOut.set('year', nextSel.yearKey);
      if (nextSel.cbtKey) spOut.set('cbt', nextSel.cbtKey);
      if (nextSel.modeKey) spOut.set('mode', nextSel.modeKey);
      if (nextSel.sectionKey) spOut.set('sec', nextSel.sectionKey);
      if (nextSel.tradeKey) spOut.set('trade', nextSel.tradeKey);
      setActiveTab('mock-tests', spOut.toString() ? `?${spOut.toString()}` : '');
      return;
    }
    setActiveTab(cleanTab, hasExplicitSearch ? parsedSearch : '');
  };

  // Homepage exam cards: every exam opens its landing page (pattern,
  // syllabus, filtered mock/PYQ links).
  const handleOpenExamCard = (examId) => {
    if (examId === 'alp') {
      setActiveTab('rrb-alp', '');
    } else if (examId === 'ntpc') {
      setActiveTab('rrb-ntpc', '');
    } else if (examId === 'groupd') {
      setActiveTab('rrb-group-d', '');
    } else if (examId === 'technician' || examId === 'tech') {
      setActiveTab('rrb-technician', '');
    } else if (examId === 'je') {
      setActiveTab('rrb-je', '');
    } else if (examId === 'rpf') {
      setActiveTab('rrb-rpf', '');
    } else {
      setActiveTab('mock-tests', '');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Explore selector (desktop dropdowns / mobile sheet / homepage quick
  // selector): one navigation action shape everywhere. Choosing an exam
  // persists it as the target goal so tests/links stay filtered to it.
  const [isExploreOpen, setIsExploreOpen] = useState(false);
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  // Desktop left menu defaults to closed so full workspace stays clean; users open/fold it via the left arrow handle or ≡ button.
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(false);
  const handleOpenMenu = () => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      setDesktopSidebarOpen((v) => !v);
    } else {
      setIsSidePanelOpen(true);
    }
  };
  const handleNavAction = (action) => {
    if (!action?.tab) return;
    if (action.examId) {
      const exam = NAV_EXAMS.find((e) => e.id === action.examId);
      if (exam) setSelectedGoal(exam.goal);
    }
    if (action.hubMode) setNotesInitialHubMode(action.hubMode);
    else if (action.tab === 'super-coaching') setNotesInitialHubMode('home');
    if (action.tab === 'mock-tests') {
      const sp = new URLSearchParams((action.search || '').replace(/^\?/, ''));
      if (sp.get('exam')) {
        setNestedTestSelection(normalizeSelection({
          examKey: sp.get('exam'),
          yearKey: sp.get('year'),
          cbtKey: sp.get('cbt'),
          modeKey: sp.get('mode'),
          sectionKey: sp.get('sec'),
          tradeKey: sp.get('trade'),
        }));
      } else {
        // Generic "Mock Tests": honour only an exam the student pinned
        // themselves. The default goal (ALP) must not silently preselect
        // an exam (Bug 7) — catalog opens on its Railway default instead.
        const prefKey = prefIdToMockExamKey(examPreferences[0]);
        if (prefKey) {
          setNestedTestSelection(normalizeSelection({ examKey: prefKey }));
          action = { ...action, search: `?exam=${prefKey}` };
        } else {
          setNestedTestSelection(mapTrackKeyToNestedState(null));
          action = { ...action, search: '' };
        }
      }
    }
    if (action.tab === 'pyq-explorer' && !action.search) {
      const pyqKey = (Array.isArray(examPreferences) ? examPreferences : [])
        .map((id) => prefIdToPyqExamKey(id))
        .find(Boolean);
      if (pyqKey) {
        action = { ...action, search: `?exam=${pyqKey}` };
      }
    }
    setActiveTab(action.tab, action.search !== undefined ? action.search : '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Content/test language preference (Hindi default for study material).
  // UI/navigation chrome is always professional English and does not use
  // this value; the navbar toggle switches content language only.
  const [selectedLang, _setSelectedLang] = useState(() => {
    try {
      const saved = localStorage.getItem('railwayprep_lang_pref_v1');
      return saved === 'en' ? 'en' : 'hi';
    } catch {
      return 'hi';
    }
  });
  const setSelectedLang = (lang) => {
    const cleanLang = lang === 'en' ? 'en' : 'hi';
    _setSelectedLang(cleanLang);
    try {
      localStorage.setItem('railwayprep_lang_pref_v1', cleanLang);
    } catch {}
  };
  const [theme, setThemeState] = useState(() => getStoredTheme());
  const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');
  useEffect(() => {
    const onTheme = (e) => setThemeState(e.detail?.theme === 'dark' ? 'dark' : 'light');
    window.addEventListener(THEME_EVENT, onTheme);
    return () => window.removeEventListener(THEME_EVENT, onTheme);
  }, []);
  const [isQuickSearchOpen, setIsQuickSearchOpen] = useState(false);
  const [idleWidgetsReady, setIdleWidgetsReady] = useState(false);

  useEffect(() => {
    if (idleWidgetsReady) return undefined;
    let done = false;
    const activate = () => {
      if (done) return;
      done = true;
      setIdleWidgetsReady(true);
    };
    const timer = window.setTimeout(activate, 5000);
    window.addEventListener('pointerdown', activate, { once: true, passive: true });
    window.addEventListener('keydown', activate, { once: true, passive: true });
    window.addEventListener('scroll', activate, { once: true, passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', activate);
      window.removeEventListener('keydown', activate);
      window.removeEventListener('scroll', activate);
    };
  }, [idleWidgetsReady]);

  useEffect(() => {
    const onGlobalSearchKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsQuickSearchOpen((prev) => !prev);
      } else if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !/^(INPUT|TEXTAREA|SELECT)$/i.test(document.activeElement?.tagName || '') &&
        !document.activeElement?.isContentEditable
      ) {
        e.preventDefault();
        setIsQuickSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onGlobalSearchKey);
    return () => window.removeEventListener('keydown', onGlobalSearchKey);
  }, []);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [attemptSummaries, setAttemptSummaries] = useState(() => loadAttemptSummaries());
  const [passProInitialTab, setPassProInitialTab] = useState(null);
  const [passProInitialPlanKey, setPassProInitialPlanKey] = useState('pass_pro_annual');
  const passProReturnTabRef = useRef(null);
  // Derived "funnel page is open" flags: every existing suppression rule
  // (promo bars, app popup, Saarthi, update banner, One-Tap) keeps working
  // unchanged now that these are pages instead of modals.
  const isPassProOpen = activeTab === 'pass-pro';
  const openPassProModal = (tab = null, planKey = 'pass_pro_annual', navOpts = {}) => {
    const nextTab = tab === 'referral' ? 'referral' : 'paid';
    const nextPlan = planKey || 'pass_pro_annual';
    if (!['pass-pro', 'login', 'signup'].includes(activeTab)) passProReturnTabRef.current = activeTab;
    setPassProInitialTab(nextTab);
    setPassProInitialPlanKey(nextPlan);
    preloadPassProChunk();
    preloadAuthChunk();
    const sp = new URLSearchParams();
    if (nextTab === 'referral') sp.set('tab', 'referral');
    if (nextPlan !== 'pass_pro_annual') sp.set('plan', nextPlan);
    setActiveTab('pass-pro', sp.toString() ? `?${sp.toString()}` : '', navOpts);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  };
  const closePassProPage = () => {
    const backTab = passProReturnTabRef.current;
    passProReturnTabRef.current = null;
    // Replace, never push: pushing the return page leaves /pass-pro in
    // history and the next back press reopens checkout.
    setActiveTab(backTab && backTab !== 'pass-pro' ? backTab : 'pricing', '', { replace: true });
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  };
  const [focusTimerOpen, setFocusTimerOpen] = useState(false);
  const [publicStats, setPublicStats] = useState(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [isMistakeModalOpen, setIsMistakeModalOpen] = useState(false);
  const [legalModalTab, setLegalModalTab] = useState(null);
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  // Capture recovery arrival synchronously, before Supabase consumes and
  // cleans the URL hash — otherwise the reset screen never opens and the
  // student lands logged-in on the homepage.
  const isAuthModalOpen = activeTab === 'login' || activeTab === 'signup';
  const [authModalMessage, setAuthModalMessage] = useState(() =>
    isPasswordRecoveryArrival() ? 'Set a new password.' : ''
  );
  const [authModalInitialMode, setAuthModalInitialMode] = useState(() =>
    isPasswordRecoveryArrival() ? 'reset' : 'login'
  );
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [signupOfferOpen, setSignupOfferOpen] = useState(false);
  const [hasPassPro, setHasPassPro] = useState(false);
  const [authResolved, setAuthResolved] = useState(() => !hasStoredSupabaseAuth());
  const [campaignStatus, setCampaignStatus] = useState({ max_seats: 500, seats_claimed: 0, seats_left: 500, is_active: true });
  const [activeTest, setActiveTest] = useState(null);
  const [loadingTestId, setLoadingTestId] = useState(null);
  const [testResult, setTestResult] = useState(null);

  // Back-navigation layers (23 Dec audit): every state-driven modal/drawer
  // gets one history entry, so phone/gesture back closes the top-most
  // layer one step at a time instead of changing the page behind it.
  // Forward re-enters the entry and reopens the layer.
  const lastTestResultRef = useRef(null);
  useEffect(() => { if (testResult) lastTestResultRef.current = testResult; }, [testResult]);
  const lastLegalTabRef = useRef(null);
  useEffect(() => { if (legalModalTab) lastLegalTabRef.current = legalModalTab; }, [legalModalTab]);
  useHistoryLayer(isSidePanelOpen, () => setIsSidePanelOpen(false), () => setIsSidePanelOpen(true));
  useHistoryLayer(isExploreOpen, () => setIsExploreOpen(false), () => setIsExploreOpen(true));
  useHistoryLayer(isQuickSearchOpen, () => setIsQuickSearchOpen(false), () => setIsQuickSearchOpen(true));
  useHistoryLayer(focusTimerOpen, () => setFocusTimerOpen(false), () => setFocusTimerOpen(true));
  useHistoryLayer(isPdfModalOpen, () => setIsPdfModalOpen(false), () => setIsPdfModalOpen(true));
  useHistoryLayer(isMistakeModalOpen, () => setIsMistakeModalOpen(false), () => setIsMistakeModalOpen(true));
  useHistoryLayer(Boolean(legalModalTab), () => setLegalModalTab(null), () => setLegalModalTab(lastLegalTabRef.current));
  useHistoryLayer(Boolean(testResult), () => setTestResult(null), () => { if (lastTestResultRef.current) setTestResult(lastTestResultRef.current); });
  // Dashboard is also a real route (/dashboard?tab=wallet) so refresh and
  // deep links open it; opening it from inside the app stays a layer.
  useHistoryLayer(isDashboardOpen && activeTab !== 'dashboard', () => setIsDashboardOpen(false), () => setIsDashboardOpen(true));
  useEffect(() => {
    if (activeTab === 'dashboard') setIsDashboardOpen(true);
  }, [activeTab]);
  useEffect(() => {
    if (activeTab === 'dashboard' && authResolved && !session?.user) {
      setIsDashboardOpen(false);
      setActiveTab('login', '', { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, authResolved, session?.user?.id]);
  const [savedSessions, setSavedSessions] = useState(() => loadSavedSessions());
  const [activeSavedSession, setActiveSavedSession] = useState(null);
  const [resumeDailyQuizId, setResumeDailyQuizId] = useState(null);
  const savedSession = savedSessions[0] || null;
  const [pendingRefCode, setPendingRefCode] = useState('');
  const [studyStreak, setStudyStreak] = useState(() => getStudyStreak());
  const [serverStreak, setServerStreak] = useState(null);
  const refreshServerStreak = useCallback(async () => {
    const data = await fetchServerStreak();
    if (data) setServerStreak(data);
    return data;
  }, []);
  const [cloudSyncState, setCloudSyncState] = useState({ status: 'idle', syncedAt: null });
  const [reopeningAttemptId, setReopeningAttemptId] = useState(null);
  const [launchingWeakTopicKey, setLaunchingWeakTopicKey] = useState(null);
  const [launchingAdaptive, setLaunchingAdaptive] = useState(false);
  const [launchingPersonalMock, setLaunchingPersonalMock] = useState(false);
  const [mistakeInitialSubject, setMistakeInitialSubject] = useState('all');
  const [railwayTests, setRailwayTests] = useState(FEATURED_HOME_TESTS);
  const railwayTestsRef = useRef(FEATURED_HOME_TESTS);

  const ensureFullCatalogLoaded = useCallback(async () => {
    if (railwayTestsRef.current.length > FEATURED_HOME_TESTS.length) {
      return railwayTestsRef.current;
    }
    const fullTests = await loadFullRailwayTests();
    if (Array.isArray(fullTests) && fullTests.length > 0) {
      railwayTestsRef.current = fullTests;
      setRailwayTests(fullTests);
      return fullTests;
    }
    return railwayTestsRef.current;
  }, []);

  useEffect(() => {
    if (railwayTests.length > FEATURED_HOME_TESTS.length) return undefined;
    let hasChallengeParam = false;
    try {
      hasChallengeParam = new URLSearchParams(window.location.search).has('challenge');
    } catch {}
    if (
      activeTab === 'mock-tests' ||
      activeTab === 'pyq-explorer' ||
      isPdfModalOpen ||
      isQuickSearchOpen ||
      isDashboardOpen ||
      isMistakeModalOpen ||
      isPassProOpen ||
      savedSessions.length > 0 ||
      hasChallengeParam
    ) {
      // Yield a short macrotask on initial /mock-tests & /pyq-explorer route entry so the
      // interactive shell paints cleanly without stalling when rAF is throttled or paused.
      if (activeTab === 'mock-tests' || activeTab === 'pyq-explorer') {
        const timerId = window.setTimeout(() => ensureFullCatalogLoaded(), 25);
        return () => window.clearTimeout(timerId);
      }
      ensureFullCatalogLoaded();
      return undefined;
    }
    return undefined;
  }, [
    activeTab,
    isPdfModalOpen,
    isQuickSearchOpen,
    isDashboardOpen,
    isMistakeModalOpen,
    isPassProOpen,
    savedSessions.length,
    railwayTests.length,
    ensureFullCatalogLoaded,
  ]);

  // Ad-free strictly for verified paid payments (or explicit Admin Ad-Free override).
  // admin_grant (default), points, coupon & referral PRO unlock content WITH ads.
  const isPaidPro = isAdFreeUser(profile, hasPassPro);
  const [siteOverrides, setSiteOverrides] = useState({ pricingConfig: null, maintenance: null, featureFlags: null });
  const hideAdsForUser = isPaidPro || !authResolved;

  // Auth is a full page (/login, /signup). Checkout passes mode:'signup'
  // plus a Pass Pro intent so success returns to /pass-pro (see below).
  const pendingPassProIntentRef = useRef(null);
  const authSuccessNavAtRef = useRef(0);
  const openAuthPrompt = (msg = '', opts = {}) => {
    const mode = opts?.mode === 'signup' ? 'signup' : 'login';
    if (opts?.passProIntent) {
      pendingPassProIntentRef.current = opts.passProIntent;
      savePassProIntent(opts.passProIntent);
    }
    setAuthModalInitialMode(mode);
    setAuthModalMessage(msg || '');
    preloadAuthChunk();
    preloadPassProChunk();
    setActiveTab(mode, '');
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  };

  // After login / signup / OTP / Google success: if the student came from
  // Pass Pro checkout, take them straight back to the /pass-pro page.
  const consumePassProIntent = useCallback(() => {
    const intent = pendingPassProIntentRef.current || readPassProIntent();
    if (!intent) return false;
    pendingPassProIntentRef.current = null;
    clearPassProIntent();
    if (pendingAuthLaunchRef.current) return false; // a pending test wins
    openPassProModal(intent.tab, intent.planKey, { replace: true });
    return true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const handleAuthSuccess = useCallback(
    (newSession, { fromAuthPage = false, reason = '' } = {}) => {
      setSession(newSession);
      if (newSession?.user?.id) fetchUserProfile(newSession.user.id);
      // Password reset stays on the page so the student sees the confirmation.
      if (reason === 'password-reset') return;
      authSuccessNavAtRef.current = Date.now();
      setAuthModalMessage('');
      setAuthModalInitialMode('login');
      if (consumePassProIntent()) return;
      // First-time signup: one-time congratulations offer screen. The
      // per-user flag is set the moment it shows, so a later login (or a
      // refresh) never shows it again. Old accounts never see it.
      if (reason === 'signup' && newSession?.user?.id && (pendingAuthLaunchRef.current || readPendingTestIntent())) {
        // Return-to-test wins: the congratulations offer is deferred until
        // the test the student came for is closed (see effect below).
        try { localStorage.setItem(`rp_signup_offer_pending_${newSession.user.id}`, '1'); } catch (e) {}
      } else if (reason === 'signup' && newSession?.user?.id) {
        const flagKey = `rp_signup_offer_shown_${newSession.user.id}`;
        try {
          if (!localStorage.getItem(flagKey)) {
            localStorage.setItem(flagKey, '1');
            setSignupOfferOpen(true);
          }
        } catch (e) { setSignupOfferOpen(true); }
      }
      if (fromAuthPage) {
        setActiveTab('home', '', { replace: true });
        if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [consumePassProIntent]
  );

  // Google OAuth fallback returns via full-page redirect to the origin:
  // the stored intent survives in sessionStorage and is consumed here.
  useEffect(() => {
    if (!session?.user?.id) return;
    if (activeTab === 'pass-pro') return;
    if (readPassProIntent()) consumePassProIntent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  // Google signup can return via full-page redirect (no AuthModal meta):
  // a brand-new account (created minutes ago) that has not seen the
  // congratulations offer yet gets it once. Old accounts never match.
  useEffect(() => {
    const u = session?.user;
    if (!u?.id || signupOfferOpen || hasPassPro) return;
    const created = Date.parse(u.created_at || '');
    if (!created || Date.now() - created > 15 * 60 * 1000) return;
    if (readPassProIntent()) return;
    if (readPendingTestIntent()) {
      try { localStorage.setItem(`rp_signup_offer_pending_${u.id}`, '1'); } catch (e) {}
      return;
    }
    const flagKey = `rp_signup_offer_shown_${u.id}`;
    try {
      if (localStorage.getItem(flagKey)) return;
      localStorage.setItem(flagKey, '1');
    } catch (e) {}
    setSignupOfferOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  // Owner preview of the signup offer screen: /?offer=preview
  useEffect(() => {
    try {
      if (new URLSearchParams(window.location.search).get('offer') === 'preview') {
        setSignupOfferOpen(true);
      }
    } catch (e) {}
  }, []);

  // Password-recovery arrival lands on the /login page in reset mode.
  useEffect(() => {
    if (isPasswordRecoveryArrival()) setActiveTab('login', '', { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Preload funnel chunks on CTA intent (hover / touch / focus) anywhere in
  // the app, and on entering pricing / auth / pass-pro routes.
  useEffect(() => {
    if (activeTab === 'pricing' || activeTab === 'pass-pro' || isAuthModalOpen) {
      preloadPassProChunk();
      preloadAuthChunk();
    }
    if (activeTab === 'pass-pro') preloadPricingChunk();
  }, [activeTab, isAuthModalOpen]);

  useEffect(() => {
    const onIntent = (e) => {
      const el = e.target?.closest?.('a, button');
      if (!el) return;
      const href = el.getAttribute?.('href') || '';
      const text = (el.textContent || '').slice(0, 80);
      if (/pass-pro|pricing/.test(href) || /pass pro|unlock|buy|₹\s?49|refer/i.test(text)) {
        preloadPassProChunk();
        preloadAuthChunk();
      } else if (/login|signup/.test(href) || /sign in|log ?in|sign up|create.*account/i.test(text)) {
        preloadAuthChunk();
      }
    };
    document.addEventListener('pointerover', onIntent, { passive: true });
    document.addEventListener('touchstart', onIntent, { passive: true });
    document.addEventListener('focusin', onIntent);
    return () => {
      document.removeEventListener('pointerover', onIntent);
      document.removeEventListener('touchstart', onIntent);
      document.removeEventListener('focusin', onIntent);
    };
  }, []);

  // Capture ?ref=CODE referral links & Search Console verification immediately
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get('ref');
      if (ref && ref.trim().length >= 4) {
        const cleanRef = ref.trim().toUpperCase();
        localStorage.setItem('railwayprep_pending_ref', cleanRef);
        setPendingRefCode(cleanRef);
      } else {
        const existingRef = localStorage.getItem('railwayprep_pending_ref');
        if (existingRef) setPendingRefCode(existingRef);
      }
      ensureSearchConsoleMeta(MONETIZATION_CONFIG.analytics?.gscVerification);
    } catch (e) {}

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const onAppInstalled = () => setDeferredInstallPrompt(null);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  // Defer third-party analytics, Sentry, AdSense & public stats until post-LCP idle/interaction
  useEffect(() => {
    if (!idleWidgetsReady) return undefined;
    let cancelled = false;
    const runDeferredTelemetry = () => {
      if (cancelled) return;
      try {
        ensureClarityLoaded(MONETIZATION_CONFIG.analytics?.clarityProjectId);
        ensureSentryLoaded(MONETIZATION_CONFIG.analytics?.sentryDsn);
        const gaId = MONETIZATION_CONFIG.analytics?.gaMeasurementId;
        if (ensureGtagLoaded(gaId)) {
          trackPageView(window.location.pathname + window.location.search, document.title, gaId);
        }
        if (isAndroidApp()) {
          setTimeout(() => {
            import('./utils/nativeAppBridge').then((m) => m.warmOfflineAppPack()).catch(() => {});
          }, 2500);
        }

        const sbUrl = import.meta.env?.VITE_SUPABASE_URL || 'https://xzzupkexiztaustarwff.supabase.co';
        fetch(`${sbUrl}/functions/v1/telegram-notify?mode=public_stats`)
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => {
            if (!cancelled && data && data.ok) setPublicStats(data);
          })
          .catch(() => {});

        Promise.all([import('./lib/supabaseClient'), import('./utils/cmsBridge')])
          .then(async ([{ supabase }, { fetchSiteOverrides }]) => {
            const ov = await fetchSiteOverrides(supabase);
            if (!cancelled && ov) setSiteOverrides(ov);
          })
          .catch(() => {});
      } catch {}
    };

    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(runDeferredTelemetry, { timeout: 1500 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback?.(idleId);
      };
    }
    const tid = window.setTimeout(runDeferredTelemetry, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(tid);
    };
  }, [idleWidgetsReady]);

  // Silent Google One-Tap prompt once per session for unauthenticated web
  // visitors — explicitly disabled on Answer Key Checker routes so peak
  // release-day traffic faces zero friction.
  useEffect(() => {
    if (!idleWidgetsReady || !authResolved || session?.user || isAndroidApp()) return undefined;
    if (isAnswerKeyOrCheckerRoute(activeTab)) return undefined;
    if (['admin', 'login', 'signup', 'pricing', 'not-found', 'embed/daily-quiz'].includes(activeTab)) return undefined;
    if (activeTest || isAuthModalOpen || isPassProOpen || testResult || isDashboardOpen) {
      return undefined;
    }

    const SESSION_KEY = 'rp_onetap_session_v1';
    const DISMISS_KEY = 'rp_onetap_dismissed_at';
    const COOLDOWN_MS = 3 * 24 * 3600 * 1000;
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return undefined;
      const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || 0);
      if (Date.now() - dismissedAt < COOLDOWN_MS) return undefined;
    } catch {
      return undefined;
    }

    let cancelled = false;
    let rawNonce = '';
    const tid = window.setTimeout(async () => {
      if (cancelled) return;
      try {
        sessionStorage.setItem(SESSION_KEY, '1');
      } catch {}
      const { buildSupabaseIdTokenPayload, triggerGoogleOneTapPrompt } = await import(
        './utils/googleIdentityAuth'
      );
      if (cancelled) return;
      const res = await triggerGoogleOneTapPrompt({
        shouldAbort: () => cancelled,
        onCredential: async (response) => {
          if (!response?.credential) return;
          try {
            const sb = await getSupabase();
            const payload = buildSupabaseIdTokenPayload(response.credential, rawNonce);
            const { data, error } = await sb.auth.signInWithIdToken(payload);
            if (!error && data?.session) {
              setSession(data.session);
              fetchUserProfile(data.session.user.id);
              consumePassProIntent();
              trackEvent('login', { method: 'google_onetap' });
              showAppToast('Signed in with Google! Your progress & Shifts 2–3 are unlocked.');
            }
          } catch {}
        },
        onSkippedOrDismissed: () => {
          try {
            localStorage.setItem(DISMISS_KEY, String(Date.now()));
          } catch {}
        },
      });
      rawNonce = res?.rawNonce || '';
    }, 18000);

    return () => {
      cancelled = true;
      window.clearTimeout(tid);
    };
  }, [
    idleWidgetsReady,
    authResolved,
    session?.user,
    activeTab,
    activeTest,
    isAuthModalOpen,
    isPassProOpen,
    testResult,
    isDashboardOpen,
  ]);

  // Load AdSense script only for non-paid web visitors once auth/profile state is known.
  useEffect(() => {
    if (!idleWidgetsReady || !authResolved || isPaidPro) return;
    if (MONETIZATION_CONFIG.adsense?.enabled && !isAndroidApp()) {
      ensureAdSenseScriptLoaded(MONETIZATION_CONFIG.adsense?.publisherId);
    }
  }, [idleWidgetsReady, authResolved, isPaidPro]);

  // Cookieless 1st-party visit ping (runs once shortly after first paint).
  useEffect(() => {
    const tid = window.setTimeout(() => {
      trackSiteVisit(window.location.pathname);
    }, 700);
    return () => window.clearTimeout(tid);
  }, []);

  // Load referral campaign seats only when Pass Pro or Pricing view is open
  useEffect(() => {
    if (!isPassProOpen && activeTab !== 'pricing') return undefined;
    let active = true;
    getSupabase()
      .then((sb) =>
        sb.rpc('get_referral_campaign_status').then(({ data }) => {
          if (active && data && typeof data.seats_left === 'number') {
            setCampaignStatus(data);
          }
        })
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isPassProOpen, activeTab]);

  const fetchUserProfile = async (userId) => {
    if (!userId) {
      setProfile(null);
      setHasPassPro(false);
      return;
    }
    try {
      const sb = await getSupabase();
      const pendingRef = localStorage.getItem('railwayprep_pending_ref');
      let profileData = null;

      // Prefer atomic self-healing RPC (creates missing OAuth profile & syncs referral/admin flags)
      try {
        const { data: ensured, error: rpcErr } = await sb.rpc('ensure_my_profile', {
          p_ref_code: pendingRef || null,
        });
        if (!rpcErr && ensured && ensured.id) {
          profileData = ensured;
          if (pendingRef && ensured.referred_by) {
            localStorage.removeItem('railwayprep_pending_ref');
            setPendingRefCode('');
          }
        }
      } catch (e) {}

      // Fallback if ensure_my_profile RPC isn't deployed yet
      if (!profileData) {
        if (pendingRef) {
          try {
            await sb.rpc('claim_referral', { p_ref_code: pendingRef });
            localStorage.removeItem('railwayprep_pending_ref');
            setPendingRefCode('');
          } catch (e) {}
        }
        const { data } = await sb
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single();
        profileData = data;
      }

      if (profileData) {
        if (!profileData.welcome_gift_claimed) {
          try {
            const { data: giftRes } = await sb.rpc('claim_welcome_wallet_gift', {
              p_source: 'portal_login',
            });
            if (giftRes && typeof giftRes.wallet_balance_inr !== 'undefined') {
              profileData = {
                ...profileData,
                wallet_balance_inr: giftRes.wallet_balance_inr,
                welcome_gift_claimed: true,
              };
            }
          } catch {}
        }
        try {
          const { data: latestPayment } = await sb.from('pass_pro_payments')
            .select('plan_key').eq('user_id', userId)
            .in('status', ['approved', 'verified'])
            .order('created_at', { ascending: false }).limit(1).maybeSingle();
          if (latestPayment?.plan_key) profileData = { ...profileData, plan_key: latestPayment.plan_key };
        } catch {}
        setProfile(profileData);
        setAuthResolved(true);
        // Exam preferences: profile wins when saved there; otherwise push
        // the device selection (chosen at signup) up to the profile.
        try {
          const profilePrefs = sanitizeExamPreferences(profileData.exam_preferences);
          const localPrefs = loadExamPreferences();
          if (profilePrefs.length) {
            saveExamPreferences(profilePrefs);
          } else if (localPrefs.length) {
            sb.from('profiles').update({ exam_preferences: localPrefs }).eq('id', userId).then(() => {}, () => {});
          }
        } catch {}
        const notExpired = !profileData.pass_pro_expires_at || new Date(profileData.pass_pro_expires_at) > new Date();
        setHasPassPro(Boolean(profileData.is_pass_pro && notExpired));
        try {
          const syncMarkerKey = `railwayprep_gsheet_prof_${userId}`;
          if (!sessionStorage.getItem(syncMarkerKey)) {
            sessionStorage.setItem(syncMarkerKey, '1');
            sb.functions.invoke('sheets-sync', { body: { mode: 'profile', user_id: userId } }).catch(() => {});
          }
        } catch {}
      }
      // Restore ALL cloud saved incomplete tests, merged with local ones
      // (newer savedAt wins per test).
      const { data: cloudRows } = await sb
        .from('saved_sessions')
        .select('*')
        .eq('user_id', userId)
        .order('updated_at', { ascending: false });
      if (Array.isArray(cloudRows) && cloudRows.length > 0) {
        setSavedSessions(mergeCloudSessions(cloudRows));
      }
      // Push any local-only saved tests up to the cloud.
      const localOnly = loadSavedSessions().filter(
        (ls) => !(cloudRows || []).some((r) => r.test_id === ls.testId)
      );
      for (const ls of localOnly) {
        sb.from('saved_sessions')
          .upsert(
            { user_id: userId, test_id: ls.testId, session_data: ls, updated_at: new Date(ls.savedAt || Date.now()).toISOString() },
            { onConflict: 'user_id,test_id' }
          )
          .then(() => {}, () => {});
      }

      // Hydrate attempted test scores/accuracies for instant TestCard status pills
      try {
        const { data: attemptRows } = await sb
          .from('test_attempts')
          .select('id, test_id, score, total_marks, correct_count, wrong_count, accuracy, time_taken_seconds, answers_json, created_at')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })
          .limit(80);
        if (attemptRows && attemptRows.length > 0) {
          setAttemptSummaries(hydrateAttemptSummariesFromCloud(attemptRows));
        }
      } catch (attErr) {
        console.warn('Attempt summary sync notice:', attErr);
      }

      // Bidirectional Cloud Sync for Mistakes, PYQ Progress, Streaks & Topic Stats
      setCloudSyncState((prev) => ({ ...prev, status: 'syncing' }));
      const { syncStudyStateOnLogin } = await import('./utils/cloudStudySync');
      const synced = await syncStudyStateOnLogin(userId);
      if (synced) {
        setStudyStreak(getStudyStreak());
        setCloudSyncState({ status: 'synced', syncedAt: synced.syncedAt });
      } else {
        setCloudSyncState((prev) => ({ ...prev, status: 'ready' }));
      }
    } catch (e) {
      console.warn('Profile sync notice:', e);
    } finally {
      setAuthResolved(true);
    }
  };

  // Listen to Supabase Auth State only when Auth modal opens or session/OAuth state already exists
  useEffect(() => {
    const shouldLoadAuthNow =
      isAuthModalOpen ||
      _activeTab === 'login' ||
      _activeTab === 'signup' ||
      hasStoredSupabaseAuth();
    if (!shouldLoadAuthNow) return undefined;

    let active = true;
    let subscription = null;
    getSupabase()
      .then((sb) => {
        if (!active) return;
        sb.auth.getSession().then(({ data: { session: curSession } }) => {
          if (!active) return;
          setSession(curSession);
          if (curSession?.user?.id) {
            fetchUserProfile(curSession.user.id);
          } else {
            setAuthResolved(true);
          }
        }).catch(() => {
          if (active) setAuthResolved(true);
        });

        const { data } = sb.auth.onAuthStateChange((event, newSession) => {
          if (event === 'PASSWORD_RECOVERY') {
            setAuthModalInitialMode('reset');
            setAuthModalMessage('Set a new password.');
            setActiveTab('login', '');
          }
          setSession(newSession);
          if (newSession?.user?.id) {
            fetchUserProfile(newSession.user.id);
          } else {
            setProfile(null);
            setHasPassPro(false);
            setAuthResolved(true);
            setCloudSyncState({ status: 'idle', syncedAt: null });
          }
        });
        subscription = data?.subscription || null;
      })
      .catch(() => {
        if (active) setAuthResolved(true);
      });

    return () => {
      active = false;
      subscription?.unsubscribe?.();
    };
  }, [idleWidgetsReady, isAuthModalOpen, _activeTab]);

  // Auto-push Mistake Notebook, PYQ Progress, Streaks & Topic Stats to Cloud on change
  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) return undefined;
    let timer = null;
    const handleStudyChange = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(async () => {
        setCloudSyncState((prev) => ({ ...prev, status: 'syncing' }));
        const { pushStudyStateToCloud } = await import('./utils/cloudStudySync');
        const ok = await pushStudyStateToCloud(userId);
        setCloudSyncState((prev) => ({
          status: ok ? 'synced' : 'error',
          syncedAt: ok ? Date.now() : prev.syncedAt,
        }));
      }, 900);
    };
    window.addEventListener(STUDY_SYNC_EVENT, handleStudyChange);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener(STUDY_SYNC_EVENT, handleStudyChange);
    };
  }, [session?.user?.id]);

  // Server-verified streak (from recorded attempts) for logged-in students.
  useEffect(() => {
    if (!session?.user?.id) { setServerStreak(null); return undefined; }
    let cancelled = false;
    fetchServerStreak().then((data) => { if (!cancelled && data) setServerStreak(data); });
    return () => { cancelled = true; };
  }, [session?.user?.id]);

  const handleLogout = async () => {
    const sb = await getSupabase();
    await sb.auth.signOut();
    setSession(null);
    setProfile(null);
    setHasPassPro(false);
    setIsDashboardOpen(false);
  };

  // Restore saved test sessions if user refreshes or returns, and stay
  // in sync when the CBT modal / daily quiz autosaves.
  useEffect(() => {
    setSavedSessions(loadSavedSessions());
    const onChange = () => setSavedSessions(loadSavedSessions());
    window.addEventListener(SAVED_SESSIONS_EVENT, onChange);
    return () => window.removeEventListener(SAVED_SESSIONS_EVENT, onChange);
  }, []);

  const handlePauseAndExit = async (sessionData) => {
    clearPendingOpenTest();
    pendingOpenTestRef.current = null;
    setActiveTest(null);
    setActiveSavedSession(null);
    if (!sessionData?.testId) return;
    setSavedSessions(saveSavedSession(sessionData));
    if (session?.user?.id) {
      try {
        const sb = await getSupabase();
        await sb.from('saved_sessions').upsert(
          {
            user_id: session.user.id,
            test_id: sessionData.testId,
            session_data: sessionData,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,test_id' }
        );
      } catch (e) {}
    }
  };

  // Desktop-mode toggle / refresh reloads the page and wipes in-memory activeTest.
  // Persist open test across both sessionStorage & timestamped localStorage, and wait
  // for authResolved before resuming so Shift 2/3 & Pass Pro tests never get rejected.
  const pendingOpenTestRef = useRef(readPendingOpenTest());
  const pendingAuthLaunchRef = useRef(null);
  const testRestoreDoneRef = useRef(false);
  useEffect(() => {
    if (activeTest?.id) {
      pendingOpenTestRef.current = null;
      persistPendingOpenTest(activeTest);
      try {
        localStorage.setItem('railwayprep_last_attempted_v1', JSON.stringify({ testId: activeTest.id, exam: activeTest.exam || null, at: Date.now() }));
      } catch {}
    } else if (testRestoreDoneRef.current && !pendingOpenTestRef.current) {
      clearPendingOpenTest();
    }
  }, [activeTest]);

  const handleResumeTest = async (testId) => {
    if (loadingTestId) return;
    if (!session?.user) {
      // Login wall: resuming any saved test also needs a free account;
      // after signup the same saved test resumes automatically.
      pendingAuthLaunchRef.current = { testId: testId || savedSessions[0]?.testId, isResume: true };
      if (pendingAuthLaunchRef.current.testId) {
        savePendingTestIntent({ testId: pendingAuthLaunchRef.current.testId, isResume: true });
      }
      openAuthPrompt('Create your free account to attempt this test. Your ₹40 Study Wallet is ready.', { mode: 'signup' });
      return;
    }
    const tId = testId || savedSessions[0]?.testId;
    const saved = getSavedSession(tId) || savedSessions.find((x) => x.testId === tId);
    if (!saved) return;
    if (saved.kind === 'daily_quiz') {
      setResumeDailyQuizId(tId);
      setActiveTab('daily-quiz', '');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    // Custom/ephemeral quizzes resume from their stored snapshot.
    if (saved.testSnapshot?.questions?.length) {
      if (isLivePortalTest(saved.testSnapshot) && !session?.user) {
        pendingAuthLaunchRef.current = { testId: tId, isResume: true };
        openAuthPrompt('Free Login Required: Sign in to attempt or resume the All-India Live Test.');
        return;
      }
      setActiveSavedSession(saved);
      setActiveTest(saved.testSnapshot);
      return;
    }
    let catalog = railwayTestsRef.current;
    if (!catalog.some((t) => t.id === tId)) {
      catalog = await ensureFullCatalogLoaded();
    }
    const matchingTest = catalog.find(t => t.id === tId);
    if (matchingTest) {
      if (isLivePortalTest(matchingTest) && !session?.user) {
        pendingAuthLaunchRef.current = { testId: tId, isResume: true };
        openAuthPrompt('Free Login Required: Sign in to enter All-India Live Tests, AIR rankings & Winner Certificates.');
        return;
      }
      if (!isTestFree(matchingTest)) {
        clearPendingOpenTest();
        openPassProModal(null);
        return;
      }
      setLoadingTestId(matchingTest.id);
      try {
        const { hydrateTest } = await import('./data/testQuestionLoader');
        const hydrated = await hydrateTest(matchingTest);
        setActiveSavedSession(saved);
        setActiveTest(hydrated);
      } catch (err) {
        console.error('Failed to load test questions:', err);
        showAppToast('We could not load this test. Please check your internet connection and try again.');
      } finally {
        setLoadingTestId(null);
      }
    }
  };

  // Auto-restore an open test after auth hydrates (handles Desktop-mode reload,
  // rotation-triggered reload, or accidental refresh without losing test access).
  useEffect(() => {
    if (!authResolved || testRestoreDoneRef.current) return undefined;
    testRestoreDoneRef.current = true;
    const pending = pendingOpenTestRef.current;
    pendingOpenTestRef.current = null;
    if (!pending?.testId) return undefined;

    if (getSavedSession(pending.testId)) {
      handleResumeTest(pending.testId);
      return undefined;
    }
    if (pending.testSnapshot?.questions?.length) {
      if (!session?.user) {
        // Login wall: a test left open before the wall does not reopen for
        // a guest after refresh; signup returns to the same test.
        clearPendingOpenTest();
        pendingAuthLaunchRef.current = { test: pending.testSnapshot };
        savePendingTestIntent({ testId: pending.testSnapshot.id || pending.testId });
        openAuthPrompt('Create your free account to attempt this test. Your ₹40 Study Wallet is ready.', { mode: 'signup' });
        return undefined;
      }
      setActiveSavedSession(null);
      setActiveTest(pending.testSnapshot);
      return undefined;
    }
    (async () => {
      let catalog = railwayTestsRef.current;
      if (!catalog.some((t) => t.id === pending.testId)) {
        catalog = await ensureFullCatalogLoaded();
      }
      const match = catalog.find((t) => t.id === pending.testId);
      if (match && isTestFree(match)) {
        handleStartMock(match);
      } else {
        clearPendingOpenTest();
      }
    })();
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authResolved]);

  const handleDiscardSavedSession = async (testId) => {
    const tId = testId || savedSessions[0]?.testId;
    if (!tId) return;
    setSavedSessions(removeSavedSession(tId));
    if (session?.user?.id) {
      try {
        const sb = await getSupabase();
        await sb.from('saved_sessions').delete().eq('user_id', session.user.id).eq('test_id', tId);
      } catch (e) {}
    }
  };

  const handleDiscardAllSavedSessions = async (testIds = null) => {
    const ids = Array.isArray(testIds) && testIds.length
      ? testIds.filter(Boolean)
      : savedSessions.map((s) => s.testId).filter(Boolean);
    if (ids.length === 0) return;
    setSavedSessions(removeSavedSessions(ids));
    if (session?.user?.id) {
      try {
        const sb = await getSupabase();
        await sb.from('saved_sessions').delete().eq('user_id', session.user.id).in('test_id', ids);
      } catch (e) {}
    }
  };

  // Access tiers (login wall, 23 Dec 2026): NO test opens without signup —
  // Shift 1, Shifts 2-3 and daily quiz are free AFTER a free account, the
  // rest is Pass Pro. Content pages (notes, PYQ questions, lists, checker)
  // stay public; only attempting a test needs login. Predicates live in
  // utils/testAccess.js (unit-checked; Group D decided by exact
  // groupDShiftNo only — id substrings like 'shift1' also match
  // shift10-19/100/101 and must never grant free access).
  // Returns: 'open' | 'login_required' | 'pass_pro_required'
  const getTestAccess = (test) => {
    if (!session?.user) {
      // Guests: free tiers show "Free with Login"; Pass Pro tiers keep
      // their Pass Pro label (checkout itself asks for signup first).
      if (isLivePortalTest(test) || isGuestDemoTest(test) || isLoginFreeTest(test)) {
        return 'login_required';
      }
      if (MONETIZATION_CONFIG.payments.enablePaywall) return 'pass_pro_required';
      return 'login_required';
    }
    if (isLivePortalTest(test)) return 'open';
    if (isGuestDemoTest(test) || hasPassPro) return 'open';
    if (isLoginFreeTest(test)) return 'open';
    if (MONETIZATION_CONFIG.payments.enablePaywall) {
      return 'pass_pro_required';
    }
    if (MONETIZATION_CONFIG.payments.requireLoginForRemaining && !session?.user) {
      return 'login_required';
    }
    return 'open';
  };

  const isTestFree = (test) => getTestAccess(test) === 'open';

  const handleStartMock = async (test = railwayTestsRef.current[0], lang = selectedLang) => {
    if (loadingTestId) return;
    const access = getTestAccess(test);
    if (access === 'login_required') {
      // Login wall: remember the exact test so signup returns straight to
      // it (in-memory + sessionStorage for the Google redirect round-trip).
      pendingAuthLaunchRef.current = { test, lang };
      savePendingTestIntent({
        testId: test?.id,
        lang,
        groupRoom: test?.groupRoom || null,
        challengedBy: test?.challengedBy || null,
      });
      if (isLivePortalTest(test)) {
        openAuthPrompt('Free Login Required: Sign in in 1 tap to attempt the All-India Live Test, save your rank, 9 PM Mystery Gift & Certificate.', { mode: 'signup' });
      } else {
        openAuthPrompt('Create your free account to attempt this test. Your ₹40 Study Wallet is ready.', { mode: 'signup' });
      }
      return;
    }
    if (access === 'pass_pro_required') {
      trackEvent('open_pass_pro_gate', { test_id: test.id });
      openPassProModal(null);
      return;
    }
    // Live Test one-official-attempt guard (server-side, any device):
    // already submitted -> Result Awaiting page, never a second start.
    if (isLivePortalTest(test) && session?.user && !test?.isPractice) {
      try {
        const sb = await getSupabase();
        const { data: liveStatus } = await sb.rpc('get_my_live_attempt_status', {
          p_test_id: test.id,
        });
        if (liveStatus?.submitted) {
          if (liveStatus.sealed) {
            setTestResult({
              test,
              answers: {},
              timeTakenSeconds: liveStatus.time_taken_seconds || 0,
              sealedAttempted: liveStatus.attempted,
              isSealedReceipt: true,
            });
          } else {
            showAppToast('You have already submitted this Live Test. Open it from your dashboard to view your scorecard, or use Practice Mode.');
          }
          return;
        }
      } catch {
        // Status check failure must not block a first attempt; the database
        // unique guard still prevents a second official attempt record.
      }
    }
    // A saved session for this exact test resumes instead of restarting.
    const existingSaved = test?.id ? getSavedSession(test.id) : null;
    if (existingSaved && !test?.forceRestart) {
      handleResumeTest(test.id);
      return;
    }
    setLoadingTestId(test.id);
    try {
      const { hydrateTest } = await import('./data/testQuestionLoader');
      const hydrated = await hydrateTest(test);
      if (test?.forceRestart) setSavedSessions(removeSavedSession(test.id));
      setActiveSavedSession(null);
      setSelectedLang(lang);
      setActiveTest(hydrated);
      trackEvent('start_mock_test', { test_id: test.id, exam: test.exam || 'RRB' });
    } catch (err) {
      console.error('Failed to load test questions:', err);
      showAppToast('We could not load this test. Please check your internet connection and try again.');
    } finally {
      setLoadingTestId(null);
    }
  };

  // Auto-launch the pending test right after the guest completes signup/login
  // (return-to-test). Falls back to the sessionStorage intent when signup
  // came back through a Google OAuth full-page redirect.
  useEffect(() => {
    if (!session?.user?.id) return;
    const pending = pendingAuthLaunchRef.current;
    pendingAuthLaunchRef.current = null;
    if (pending?.isResume && pending.testId) {
      clearPendingTestIntent();
      handleResumeTest(pending.testId);
      return;
    }
    if (pending?.test) {
      clearPendingTestIntent();
      handleStartMock(pending.test, pending.lang || selectedLang);
      return;
    }
    const intent = readPendingTestIntent();
    if (!intent?.testId) return;
    clearPendingTestIntent();
    if (intent.isResume) {
      handleResumeTest(intent.testId);
      return;
    }
    (async () => {
      let catalog = railwayTestsRef.current;
      if (!catalog.some((t) => t.id === intent.testId)) {
        catalog = await ensureFullCatalogLoaded();
      }
      const match = catalog.find((t) => t.id === intent.testId);
      if (match) {
        handleStartMock(
          {
            ...match,
            ...(intent.groupRoom ? { groupRoom: intent.groupRoom, forceRestart: true } : {}),
            ...(intent.challengedBy ? { challengedBy: intent.challengedBy } : {}),
          },
          intent.lang || selectedLang
        );
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  // Deferred congratulations offer: shown once the return-to-test attempt
  // is closed, so it never covers the test the student signed up for.
  useEffect(() => {
    const u = session?.user;
    if (!u?.id || activeTest || signupOfferOpen || hasPassPro) return;
    try {
      if (!localStorage.getItem(`rp_signup_offer_pending_${u.id}`)) return;
      if (localStorage.getItem(`rp_signup_offer_shown_${u.id}`)) {
        localStorage.removeItem(`rp_signup_offer_pending_${u.id}`);
        return;
      }
      localStorage.removeItem(`rp_signup_offer_pending_${u.id}`);
      localStorage.setItem(`rp_signup_offer_shown_${u.id}`, '1');
    } catch (e) { return; }
    setSignupOfferOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id, activeTest, signupOfferOpen]);

  // Redirect already signed-in users away from standalone /login and /signup pages
  useEffect(() => {
    if (!session?.user?.id) return;
    if (_activeTab !== 'login' && _activeTab !== 'signup') return;
    const isRecovery = /type=recovery/i.test(`${window.location.search || ''}${window.location.hash || ''}`);
    if (!isRecovery) {
      setActiveTab('home', '', { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id, _activeTab]);

  const handleCloseActiveTest = () => {
    // Closing keeps any autosaved progress resumable on homepage/list, while stopping auto-reopen on reload.
    clearPendingOpenTest();
    pendingOpenTestRef.current = null;
    setActiveSavedSession(null);
    setActiveTest(null);
    setSavedSessions(loadSavedSessions());
  };

  const handleSubmitTest = async (resultData) => {
    clearPendingOpenTest();
    pendingOpenTestRef.current = null;
    if (resultData?.test?.id) setSavedSessions(removeSavedSession(resultData.test.id));
    setActiveSavedSession(null);
    setActiveTest(null);
    setTestResult(resultData);

    if (!resultData?.test) return;

    const { test, answers, timeTakenSeconds } = resultData;
    let correctCount = 0;
    let wrongCount = 0;
    let unattemptedCount = 0;
    test.questions.forEach((q) => {
      const userAns = answers[q.id];
      if (userAns === undefined) {
        unattemptedCount++;
      } else {
        const isCorrect = userAns === q.correctIndex;
        if (isCorrect) correctCount++;
        else wrongCount++;
      }
    });
    const pos = test.positiveMarks ?? 1;
    const scored = computeTestScore(test, answers);
    const rawScore = scored.score;
    const attempted = correctCount + wrongCount;
    const accuracy = attempted > 0 ? Number(((correctCount / attempted) * 100).toFixed(2)) : 0;

    // Record daily consecutive study streak locally for both guests and logged-in students
    setStudyStreak(recordStudyActivity({ questionsCount: test.questions.length, accuracy }));
    // Friends Group Test: submit this attempt to the private group room.
    if (test.groupRoom?.memberId) {
      const subjectStats = {};
      const questionStatus = test.questions.map((q) => {
        const sub = q.subject || q.section || 'General';
        subjectStats[sub] = subjectStats[sub] || { correct: 0, wrong: 0, skipped: 0, total: 0 };
        subjectStats[sub].total += 1;
        const ua = answers[q.id];
        const st = ua === undefined ? 'skipped' : ua === q.correctIndex ? 'correct' : 'wrong';
        subjectStats[sub][st] += 1;
        return st;
      });
      import('./utils/groupTest')
        .then((m) => m.submitGroupAttempt(test.groupRoom, {
          score: rawScore, accuracy, correct: correctCount, wrong: wrongCount,
          skipped: unattemptedCount, timeTakenSeconds: timeTakenSeconds || 0,
          answers, subjectStats, questionStatus,
        }))
        .then(() => showAppToast('Group result submitted. Open Friends Group Test to see the group leaderboard.'))
        .catch((e) => {
          console.error('Group result submission failed:', e);
          showAppToast('Group result could not be submitted right now. Please try again.');
        });
    }
    trackEvent('submit_mock_test', { test_id: test.id, raw_score: rawScore, accuracy });

    // Chapter Mastery (Group D 2024): record per-question latest status for
    // Continue Practice smart sets and Part Tests, then cloud-sync via the
    // existing study-state push (guests keep localStorage progress).
    if (test.examYear === 'groupd-2024' && test.category === 'chapter-wise' && test.chapterSlug) {
      import('./utils/chapterMastery')
        .then((m) => {
          const next = m.recordChapterAttempt(m.loadChapterMastery(), test.chapterSlug, test.questions, answers);
          m.saveChapterMastery(next);
          notifyStudyStateChanged();
        })
        .catch(() => {});
    }

    // Record per-topic accuracy for Smart Weak-Topic Radar & Cloud Sync
    import('./utils/topicPerformance')
      .then((m) => m.recordMockTopicStats(test.questions, answers))
      .catch(() => {});

    // Save per-question time analytics profile for Speed Radar & historical review
    if (!test.isCustomTopicQuiz && resultData.questionTimes) {
      import('./utils/speedAnalytics')
        .then((m) => m.saveTestSpeedProfile(test.id, resultData.questionTimes))
        .catch(() => {});
    }

    // Aggregate anonymous crowd question trap telemetry (`question_telemetry`)
    import('./utils/questionTelemetry')
      .then((m) =>
        m.submitTestQuestionTelemetry(
          test,
          answers,
          resultData.questionTimes || {},
          test.targetExam || test.exam || profile?.target_exam || 'all'
        )
      )
      .catch(() => {});

    // Save attempted score & accuracy locally so TestCards update immediately
    if (!test.isCustomTopicQuiz && !test.isMistakeReTest) {
      setAttemptSummaries(
        saveAttemptSummary({
          testId: test.id,
          score: rawScore,
          totalMarks: scored.maxMarks || test.totalMarks || test.maxMarks || test.questions.length * pos,
          correctCount,
          wrongCount,
          accuracy,
          timeTakenSeconds: timeTakenSeconds || 0,
          answers,
          confidence: resultData.confidence || null,
        })
      );
    }

    // Track Daily All-India Live Test submission locally (score shown on the
    // live card; the leaderboard itself comes from recorded cloud attempts).
    if (test.isLiveDaily) {
      import('./utils/liveTestSchedule')
        .then((m) =>
          m.saveLiveAttemptLocal(test.id, {
            score: rawScore,
            accuracy,
            timeTakenSeconds: timeTakenSeconds || 0,
            answers,
            questionTimes: resultData.questionTimes || {},
          })
        )
        .catch(() => {});
    }

    // Track All-India Live Weekend Mega Mock submission locally for instant rank review
    if (test.isLiveMegaMock) {
      import('./utils/liveMegaMock')
        .then((m) =>
          m.saveLiveMegaAttemptLocal(test.id, {
            score: rawScore,
            timeTakenSeconds: timeTakenSeconds || 0,
            answers,
            questionTimes: resultData.questionTimes || {},
          })
        )
        .catch(() => {});
    }

    // Update SM-2 Spaced Repetition progress if finishing a Mistake Notebook CBT Re-Test
    if (test.isMistakeReTest) {
      try {
        const parsed = JSON.parse(localStorage.getItem('railwayprep_mistake_notebook') || '[]');
        if (Array.isArray(parsed) && parsed.length > 0) {
          const { applySrsBatchFromReTest } = await import('./utils/mistakeSpacedRepetition');
          const updatedSrs = applySrsBatchFromReTest(parsed, test.questions, answers);
          localStorage.setItem('railwayprep_mistake_notebook', JSON.stringify(updatedSrs));
          notifyStudyStateChanged();
        }
      } catch (e) {}
    }

    // Sync test attempt to Supabase Cloud if logged in.
    // Ephemeral quizzes (custom topic drills, mistake re-tests, adaptive
    // mocks) are not recorded, except stable topic quizzes whose fixed ID
    // lets attempts aggregate into a per-quiz leaderboard.
    const testIdStr = String(test.id || '');
    const isStableTopicQuiz = testIdStr.startsWith('pyq_topic_stable_');
    const isEphemeralQuiz =
      !isStableTopicQuiz &&
      !test.isPersonalMock &&
      (test.isCustomTopicQuiz ||
        test.isMistakeReTest ||
        testIdStr.startsWith('pyq_topic_') ||
        testIdStr.startsWith('mistake_retest_') ||
        testIdStr.startsWith('adaptive_'));
    if (session?.user?.id) {
      try {
        const sb = await getSupabase();
        await sb.from('saved_sessions').delete().eq('user_id', session.user.id).eq('test_id', test.id);
        if (!isEphemeralQuiz) {
          const { error: attemptInsertError } = await sb.from('test_attempts').insert({
            user_id: session.user.id,
            test_id: test.id,
            test_title: test.title,
            score: rawScore,
            total_marks: scored.maxMarks || test.maxMarks || test.questions.length * pos,
            correct_count: correctCount,
            wrong_count: wrongCount,
            unattempted_count: unattemptedCount,
            accuracy,
            time_taken_seconds: timeTakenSeconds || 0,
            answers_json: answers,
          });
          if (attemptInsertError) {
            console.warn('Cloud test attempt sync notice:', attemptInsertError);
          } else {
            setTestResult((prev) => (prev ? { ...prev, attemptSyncedAt: Date.now() } : prev));
            refreshServerStreak();
          }
        }
      } catch (e) {
        console.warn('Cloud test attempt sync notice:', e);
      }
    }
  };

  const handleRetakeTest = async () => {
    if (!session?.user) {
      openAuthPrompt('Create your free account to attempt this test. Your ₹40 Study Wallet is ready.', { mode: 'signup' });
      return;
    }
    if (loadingTestId) return;
    const rawBase = testResult?.test || railwayTestsRef.current[0];
    if (!rawBase) return;
    const { isLiveResultLocked } = await import('./utils/liveMixedPaper');
    if (isLiveResultLocked(rawBase)) {
      showAppToast('Live test allows 1 official attempt while active. Practice & scorecard unlock after closing.');
      return;
    }
    const isLivePaper =
      Boolean(rawBase.isLiveDaily || rawBase.isLiveMegaMock) ||
      /^live_(daily|subject|mega)_/.test(String(rawBase.id || ''));
    const baseTest = isLivePaper
      ? {
          ...rawBase,
          id: `live_practice_${rawBase.id}`,
          isPractice: true,
          isLivePractice: true,
          isLiveDaily: false,
          isLiveMegaMock: false,
          liveUnlocksAtMs: null,
          title: `${rawBase.title} — Practice Mode`,
          badge: 'Live Test Paper — Practice Mode',
        }
      : rawBase;
    setLoadingTestId(baseTest.id);
    try {
      const { hydrateTest } = await import('./data/testQuestionLoader');
      const hydrated =
        baseTest.isCustomTopicQuiz && Array.isArray(baseTest.questions)
          ? baseTest
          : await hydrateTest(baseTest);
      setSavedSessions(removeSavedSession(baseTest.id));
      setActiveSavedSession(null);
      setTestResult(null);
      setActiveTest(hydrated);
    } catch (err) {
      console.error('Failed to reload test:', err);
      showAppToast('We could not reload this test. Please try again.');
    } finally {
      setLoadingTestId(null);
    }
  };

  const handleReopenAttempt = async (attempt) => {
    if (!attempt?.test_id || reopeningAttemptId) return;
    const tId = String(attempt.test_id);
    const isMegaAttempt = tId.startsWith('live_mega_');
    const isDailyLiveAttempt =
      tId.startsWith('live_daily_') ||
      tId.startsWith('live_subject_') ||
      tId.startsWith('live_practice_');
    setReopeningAttemptId(attempt.id);
    const catalog = await ensureFullCatalogLoaded();
    let baseTest = catalog.find((t) => t.id === attempt.test_id) || null;
    if (!baseTest && isDailyLiveAttempt) {
      const { reconstructLiveTestById } = await import('./utils/liveTestSchedule');
      baseTest = reconstructLiveTestById(tId, catalog);
    }
    if (!baseTest && isMegaAttempt) {
      const { reconstructMegaLiveTestById } = await import('./utils/liveMegaMock');
      baseTest = reconstructMegaLiveTestById(tId, catalog);
      if (!baseTest) {
        baseTest = catalog.find((t) => attempt.test_title && attempt.test_title.includes(t.title)) || null;
      }
    }
    if (!baseTest) {
      setReopeningAttemptId(null);
      showAppToast('The question paper for this attempt is not available in the catalogue.');
      return;
    }
    try {
      const [{ hydrateTest }, { getTestSpeedProfile }] = await Promise.all([
        import('./data/testQuestionLoader'),
        import('./utils/speedAnalytics'),
      ]);
      const rawHydrated = await hydrateTest(baseTest);
      const hydrated = isMegaAttempt
        ? {
            ...rawHydrated,
            id: attempt.test_id,
            title: attempt.test_title || rawHydrated.title,
            isLiveMegaMock: true,
          }
        : isDailyLiveAttempt
          ? {
              ...rawHydrated,
              id: attempt.test_id,
              title: attempt.test_title || rawHydrated.title,
              isLiveDaily: !tId.startsWith('live_practice_'),
            }
          : rawHydrated;
      const speedProfile = getTestSpeedProfile(attempt.test_id) || getTestSpeedProfile(baseTest.id);
      setIsDashboardOpen(false);
      setTestResult({
        test: hydrated,
        answers: attempt.answers_json || {},
        timeTakenSeconds: attempt.time_taken_seconds || 0,
        questionTimes: speedProfile?.questionTimes || {},
        confidence: attempt.confidence || {},
        attemptSyncedAt: attempt.created_at ? new Date(attempt.created_at).getTime() : Date.now(),
        sealedAttempted: typeof attempt.attempted === 'number' ? attempt.attempted : undefined,
        isHistoricalReview: true,
      });
    } catch (err) {
      console.error('Failed to reopen historical attempt:', err);
      showAppToast('We could not load the solutions for this earlier test. Please try again.');
    } finally {
      setReopeningAttemptId(null);
    }
  };

  const handleViewAttemptResult = async (test, summary) => {
    if (!test || reopeningAttemptId) return;
    if (summary?.answers) {
      await handleReopenAttempt({
        id: summary.attemptId || `local_${test.id}`,
        test_id: test.id,
        test_title: test.title,
        answers_json: summary.answers,
        confidence: summary.confidence || {},
        time_taken_seconds: summary.timeTakenSeconds || 0,
        created_at: summary.timestamp || Date.now(),
      });
      return;
    }
    if (session?.user?.id) {
      try {
        const sb = await getSupabase();
        const { data } = await sb
          .from('test_attempts')
          .select('*')
          .eq('user_id', session.user.id)
          .eq('test_id', test.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        if (data?.answers_json) {
          await handleReopenAttempt(data);
          return;
        }
      } catch (e) {}
    }
    handleStartMock(test);
  };


  // Login wall for custom/generated tests that bypass handleStartMock
  // (topic quiz, personal/adaptive/weak-topic mocks, mistake re-test).
  // Returns true when the launch was blocked and signup was opened; the
  // exact test auto-opens after signup via pendingAuthLaunchRef.
  const blockGuestTestLaunch = (test) => {
    if (session?.user) return false;
    if (test?.questions?.length) {
      pendingAuthLaunchRef.current = { test, lang: selectedLang };
    }
    openAuthPrompt('Create your free account to attempt this test. Your ₹40 Study Wallet is ready.', { mode: 'signup' });
    return true;
  };

  const handleLaunchCustomMock = (test) => {
    if (!test?.questions?.length) return;
    if (blockGuestTestLaunch(test)) return;
    setIsDashboardOpen(false);
    setActiveSavedSession(getSavedSession(test.id));
    setActiveTest(test);
    trackEvent('launch_toughest_mock', { size: test.questions.length, test_id: test.id });
  };

  const handleLaunchPersonalMock = async (size = 25) => {
    if (launchingPersonalMock) return;
    if (blockGuestTestLaunch(null)) return;
    setLaunchingPersonalMock(true);
    try {
      const [{ buildPersonalMock, getPersonalMockProfile }, fullCatalog] = await Promise.all([
        import('./utils/personalMockBuilder'),
        ensureFullCatalogLoaded(),
      ]);
      const personalTest = await buildPersonalMock({
        railwayTests: fullCatalog,
        getTestAccess,
        size: [10, 25, 50].includes(Number(size)) ? Number(size) : 25,
        profile: getPersonalMockProfile(),
      });
      if (!personalTest) {
        showAppToast('Questions for your personal mock could not be loaded. Please try again.');
        return;
      }
      setIsDashboardOpen(false);
      setActiveSavedSession(getSavedSession(personalTest.id));
      setActiveTest(personalTest);
      trackEvent('launch_personal_mock', {
        size: personalTest.questions?.length || size,
        mode: personalTest.personalMockMeta?.mode || 'personal',
      });
      if (session?.user?.id) {
        try {
          const sb = await getSupabase();
          await sb.from('personal_mock_sessions').insert({
            user_id: session.user.id,
            test_id: personalTest.id,
            mode: personalTest.personalMockMeta?.mode || 'personal',
            size: personalTest.questions?.length || size,
            weak_topics: personalTest.personalMockMeta?.weakTopics || [],
            subject_mix: personalTest.personalMockMeta?.subjectMix || {},
          });
        } catch (e) {}
      }
    } catch (err) {
      console.error('Failed to build personal mock:', err);
      showAppToast('We could not generate your personal mock. Please try again.');
    } finally {
      setLaunchingPersonalMock(false);
    }
  };

  const handleLaunchWeakTopicDrill = (weakItem) => {
    setIsDashboardOpen(false);
    const category = normalizeMistakeCategory(weakItem?.subject || '');
    let matchingMistakes = [];
    try {
      const parsed = JSON.parse(localStorage.getItem('railwayprep_mistake_notebook') || '[]');
      const realMistakes = Array.isArray(parsed)
        ? parsed.filter((m) => m && !String(m.id || '').startsWith('sample_'))
        : [];
      matchingMistakes = realMistakes.filter(
        (m) => normalizeMistakeCategory(m.subject) === category
      );
    } catch (e) {}

    if (matchingMistakes.length > 0) {
      setMistakeInitialSubject(category);
      setIsMistakeModalOpen(true);
    } else {
      setActiveTab('pyq-explorer');
    }
  };

  const handleLaunchWeakMiniMock = async (weakItem) => {
    if (!weakItem || launchingWeakTopicKey) return;
    if (blockGuestTestLaunch(null)) return;
    const topicKey = `${weakItem.subject}::${weakItem.topic}`;
    setLaunchingWeakTopicKey(topicKey);
    try {
      const [fullCatalog, { buildWeakTopicMiniTest }] = await Promise.all([
        ensureFullCatalogLoaded(),
        import('./utils/weakTopicQuizBuilder'),
      ]);
      const miniTest = await buildWeakTopicMiniTest({
        weakItem,
        railwayTests: fullCatalog,
        getTestAccess,
        maxQuestions: 15,
      });
      if (!miniTest) {
        showAppToast('Questions for this weak topic could not be loaded right now. Please try again.');
        return;
      }
      setIsDashboardOpen(false);
      setActiveSavedSession(getSavedSession(miniTest.id));
      setActiveTest(miniTest);
    } catch (err) {
      console.error('Failed to build weak-topic mini mock:', err);
      showAppToast('We could not generate the 15-question mini CBT. Please try again.');
    } finally {
      setLaunchingWeakTopicKey(null);
    }
  };

  const handleLaunchAdaptiveMock = async (arg = 30) => {
    if (launchingAdaptive) return;
    if (blockGuestTestLaunch(null)) return;
    setLaunchingAdaptive(true);
    try {
      const opts = typeof arg === 'object' && arg !== null ? arg : { maxQuestions: Number(arg) || 30 };
      const maxQuestions = Math.max(15, Math.min(75, Number(opts.maxQuestions) || 30));
      const [
        { computeExamReadinessScore, normalizeExamKey },
        { buildAdaptivePersonalizedMock },
        { analyzeWeakTopics, readTopicStats },
        { readAllSpeedProfiles },
        { loadPyqProgress },
        fullCatalog,
      ] = await Promise.all([
        import('./utils/questionTelemetry'),
        import('./utils/weakTopicQuizBuilder'),
        import('./utils/topicPerformance'),
        import('./utils/speedAnalytics'),
        import('./utils/pyqProgress'),
        ensureFullCatalogLoaded(),
      ]);

      let savedExam = '';
      try {
        savedExam = localStorage.getItem('railwayprep_target_exam') || '';
      } catch {}
      const targetExam = normalizeExamKey(opts.targetExam || savedExam || profile?.target_exam || 'all');

      let mistakes = [];
      try {
        const parsed = JSON.parse(localStorage.getItem('railwayprep_mistake_notebook') || '[]');
        mistakes = Array.isArray(parsed) ? parsed : [];
      } catch {}
      const pyqProgress = loadPyqProgress();
      const report = analyzeWeakTopics({
        topicStats: readTopicStats(),
        mistakes,
        pyqProgress,
        testAttempts: [],
      });
      const speedProfiles = readAllSpeedProfiles();
      const readiness = computeExamReadinessScore({
        weakTopicsReport: report,
        speedProfiles,
        mistakes,
        pyqProgress,
        targetExam,
      });
      const gear = ['foundation', 'hybrid', 'topper'].includes(opts.gear)
        ? opts.gear
        : readiness.recommendedGear || 'hybrid';

      const adaptiveTest = await buildAdaptivePersonalizedMock({
        weakTopics: report?.weakTopics || [],
        speedProfiles,
        railwayTests: fullCatalog,
        getTestAccess,
        maxQuestions,
        targetExam,
        gear,
      });
      if (!adaptiveTest) {
        showAppToast('Questions for the adaptive mock could not be loaded. Please try again.');
        return;
      }
      setIsDashboardOpen(false);
      setActiveSavedSession(getSavedSession(adaptiveTest.id));
      setActiveTest(adaptiveTest);
      trackEvent('launch_adaptive_mock', {
        max_q: adaptiveTest.totalQuestions,
        target_exam: targetExam,
        gear,
      });
    } catch (err) {
      console.error('Failed to build adaptive mock:', err);
      showAppToast('We could not generate the adaptive AI mock. Please try again.');
    } finally {
      setLaunchingAdaptive(false);
    }
  };

  const handleStartChallengeTest = async (testId, challengerMeta) => {
    let catalog = railwayTestsRef.current;
    if (!catalog.some((t) => t.id === testId)) {
      catalog = await ensureFullCatalogLoaded();
    }
    const matched = catalog.find((t) => t.id === testId) || catalog[0];
    if (!matched) return;
    await handleStartMock({ ...matched, challengedBy: challengerMeta });
  };

  const handleOpenMegaResult = async (megaPayload, attemptSummary) => {
    if (!megaPayload || reopeningAttemptId) return;
    setReopeningAttemptId(megaPayload.id);
    try {
      const { hydrateTest } = await import('./data/testQuestionLoader');
      const hydrated = await hydrateTest(megaPayload);
      setTestResult({
        test: hydrated,
        answers: attemptSummary?.answers || {},
        timeTakenSeconds: attemptSummary?.timeTakenSeconds || 0,
        questionTimes: attemptSummary?.questionTimes || {},
        attemptSyncedAt: attemptSummary?.submittedAt || Date.now(),
        isHistoricalReview: true,
      });
    } catch (err) {
      console.error('Failed to open live mega result:', err);
      showAppToast('We could not load the Weekend Mega Test scorecard. Please try again.');
    } finally {
      setReopeningAttemptId(null);
    }
  };

  const handleInstallPwa = async () => {
    if (!deferredInstallPrompt) return null;
    try {
      deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      trackEvent('pwa_install_prompt', { outcome });
      setDeferredInstallPrompt(null);
      return outcome;
    } catch { return null; }
  };

  // Embeddable daily-quiz widget: bare quiz only, no site chrome, so it can
  // sit inside an iframe on third-party websites.
  if (activeTab === 'embed/daily-quiz') {
    return (
      <ErrorBoundary>
        <Suspense fallback={<div className="min-h-[320px] bg-white" aria-busy="true" aria-label="Loading daily quiz" />}>
          <EmbedDailyQuiz />
        </Suspense>
      </ErrorBoundary>
    );
  }

  const displayStreak = mergeServerStreak(studyStreak, session?.user ? serverStreak : null);

  // One-promo rule: the PremiumNoticeBoard has priority on landing pages;
  // the free TestSeriesPromo must not stack below it before the content.
  const promoSuppressed = Boolean(
    activeTest || isPassProOpen || isAuthModalOpen || signupOfferOpen || loadingTestId || testResult || activeTab === 'pricing'
  );
  const noticeBoardVisible = isPremiumNoticeBoardVisible(activeTab, promoSuppressed);
  const noticeBoardBelow = shouldPlaceNoticeBoardBelowContent(activeTab);
  const cookieBaseRoute = String(activeTab || '').toLowerCase().replace(/^hi\//, '');
  const isHomeRoute = activeTab === 'home' || activeTab === 'hi';
  const noticeBoardNode = (
    <PremiumNoticeBoard
      activeTab={activeTab}
      suppressed={promoSuppressed}
      isPaidPro={isPaidPro}
      placement={noticeBoardBelow ? 'below' : 'top'}
      variant={isHomeRoute ? 'slim' : 'full'}
      onOpenOffer={() => openPassProModal('paid', 'pass_pro_annual')}
      onOpenRefer={() => openPassProModal('referral', 'pass_pro_annual')}
      onOpenLiveTests={() => {
        setActiveTab('live-tests', '');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onNavigateTab={(tab) => {
        handleNavigateFromFooter(tab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
    />
  );
  const homeFullNoticeBoardNode = isHomeRoute ? (
    <PremiumNoticeBoard
      activeTab={activeTab}
      suppressed={promoSuppressed}
      isPaidPro={isPaidPro}
      placement="below"
      variant="notice-only"
      onOpenOffer={() => openPassProModal('paid', 'pass_pro_annual')}
      onOpenRefer={() => openPassProModal('referral', 'pass_pro_annual')}
      onOpenLiveTests={() => {
        setActiveTab('live-tests', '');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onNavigateTab={(tab) => {
        handleNavigateFromFooter(tab);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
    />
  ) : null;

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex overflow-x-clip bg-[#F5F8FC] text-[#1C2733] dark:bg-[#0B0E14] dark:text-[#F8FAFC]">
      {desktopSidebarOpen && !activeTest ? (
        <Suspense fallback={null}>
          <SidePanel
            variant="desktop"
            open
            onOpenDesktop={() => setDesktopSidebarOpen(true)}
            onClose={() => setDesktopSidebarOpen(false)}
            activeTab={activeTab}
            examPreferences={examPreferences}
            user={session?.user || null}
            profile={profile}
            hasPassPro={hasPassPro}
            selectedLang={selectedLang}
            setSelectedLang={setSelectedLang}
            onNavigate={handleNavAction}
            onOpenAuth={() => openAuthPrompt('')}
            onOpenDashboard={() => setIsDashboardOpen(true)}
            onOpenPassPro={(tab) => openPassProModal(tab || null)}
            onOpenMistakes={() => setIsMistakeModalOpen(true)}
            attemptSummaries={attemptSummaries}
            studyStreak={displayStreak}
            savedSessions={savedSessions}
            railwayTests={railwayTests}
            onResumeTest={handleResumeTest}
            onStartMock={handleStartMock}
            loadingTestId={loadingTestId}
            canInstallApp={Boolean(deferredInstallPrompt)}
            onInstallApp={handleInstallPwa}
            onLogout={handleLogout}
          />
        </Suspense>
      ) : null}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
      {/* Top Navigation */}
      {siteOverrides?.maintenance?.enabled && siteOverrides?.maintenance?.message ? (
        <div role="status" className="w-full bg-[#EA580C] text-white text-center px-4 py-2 text-xs sm:text-sm font-extrabold">
          {siteOverrides.maintenance.message}
        </div>
      ) : null}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenPassPro={() => openPassProModal(null)}
        onStartMock={() => handleStartMock(railwayTests[0])}
        onOpenMistakes={() => setIsMistakeModalOpen(true)}
        onOpenPdfModal={() => setIsPdfModalOpen(true)}
        selectedLang={selectedLang}
        setSelectedLang={setSelectedLang}
        selectedGoal={selectedGoal}
        onSelectGoal={setSelectedGoal}
        user={session?.user || null}
        profile={profile}
        hasPassPro={hasPassPro}
        studyStreak={displayStreak}
        onOpenAuth={() => openAuthPrompt('')}
        onOpenDashboard={() => setIsDashboardOpen(true)}
        canInstallApp={Boolean(deferredInstallPrompt)}
        onInstallApp={handleInstallPwa}
        onToggleFocusTimer={() => setFocusTimerOpen((prev) => !prev)}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenSearch={() => setIsQuickSearchOpen(true)}
        onNavigate={handleNavAction}
        onOpenMenu={handleOpenMenu}
      />

      {!noticeBoardBelow && noticeBoardNode}

      {/* Main Content Areas */}
      <main className="rp-main-clearance flex-1 min-w-0">
        <BreadcrumbBar activeTab={activeTab} onNavigate={handleNavAction} />
        {/* Free test-series promo at the top of the landing page only
            (inline card, same design as site cards; not a pop-up). */}
        {activeTab !== 'home' && activeTab !== 'hi' && (
          <Suspense fallback={null}>
            <TestSeriesPromo
              activeTab={activeTab}
              suppressed={promoSuppressed || noticeBoardVisible}
              onNavigateTab={handleNavigateFromFooter}
              onOpenFreeTests={(search) => {
                const esp = new URLSearchParams(String(search || '').replace(/^\?/, ''));
                setNestedTestSelection(mapTrackKeyToNestedState(esp.get('exam')));
                setActiveTab('mock-tests', search || '');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </Suspense>
        )}
        {!session?.user && pendingRefCode && (
          <Suspense fallback={null}>
            <ReferralWelcomeBanner
              refCode={pendingRefCode}
              onClaimSignup={(msg) => openAuthPrompt(msg)}
            />
          </Suspense>
        )}
        <Suspense
          fallback={<RouteLoadingFallback route={activeTab} />}
        >
          {activeTab === 'home' && (
            <HomePageView
              selectedGoal={selectedGoal}
              onSelectGoal={setSelectedGoal}
              examPreferences={examPreferences}
              studyStreak={displayStreak}
              attemptSummaries={attemptSummaries}
              railwayTests={railwayTests}
              savedSession={savedSession}
              savedSessions={savedSessions}
              loadingTestId={loadingTestId}
              selectedLang={selectedLang}
              publicStats={publicStats}
              isPaidPro={isPaidPro}
              onStartMock={handleStartMock}
              onNavigateTab={handleNavigateFromFooter}
              onResumeTest={handleResumeTest}
              onDiscardSavedSession={handleDiscardSavedSession}
              onDiscardAllSavedSessions={handleDiscardAllSavedSessions}
              onViewAttemptResult={handleViewAttemptResult}
              onOpenPassPro={openPassProModal}
              onOpenPdfModal={() => setIsPdfModalOpen(true)}
              onOpenMistakes={() => setIsMistakeModalOpen(true)}
              user={session?.user || null}
              onOpenAuth={(msg) => openAuthPrompt(msg || '')}
              onOpenDashboard={() => setIsDashboardOpen(true)}
              onStreakClaimed={refreshServerStreak}
              onOpenMegaResult={handleOpenMegaResult}
              onOpenSearch={() => setIsQuickSearchOpen(true)}
              onSetNotesHubMode={setNotesInitialHubMode}
              onSetActiveTab={setActiveTab}
              onSetNestedSelection={setNestedTestSelection}
              onOpenExam={handleOpenExamCard}
              onNavigate={handleNavAction}
              getTestAccess={getTestAccess}
              isGuestDemoTest={isGuestDemoTest}
              canInstallApp={Boolean(deferredInstallPrompt)}
              onInstallApp={handleInstallPwa}
            />
          )}
          {activeTab === 'hi' && (
            <>
              <HindiHomeView onNavigateTab={handleNavigateFromFooter} />
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
            </>
          )}
          {isExamLandingRoute(activeTab) && (
            <>
              <AeoAnswerBlock routeKey={activeTab} onNavigateTab={handleNavigateFromFooter} />
              <ExamLandingView routeKey={activeTab} onNavigateTab={handleNavigateFromFooter} />
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
            </>
          )}
          {isCutoffRoute(activeTab) && (
            <>
              <CutoffPageView routeKey={activeTab} onNavigateTab={handleNavigateFromFooter} />
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
            </>
          )}
          {(activeTab === 'railway-updates' || activeTab === 'hi/railway-updates') && (
            <>
              <LatestRailwayUpdatesView
                routeKey={activeTab}
                onNavigateTab={handleNavigateFromFooter}
                user={session?.user || null}
                onOpenAuth={(msg) => openAuthPrompt(msg)}
              />
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
            </>
          )}
          {['ssc-updates', 'hi/ssc-updates', 'ssc-stenographer-result', 'hi/ssc-stenographer-result', 'ssc-mts-result', 'hi/ssc-mts-result', 'ssc-delhi-police-constable-result', 'hi/ssc-delhi-police-constable-result', 'ssc-jht-result', 'hi/ssc-jht-result'].includes(activeTab) && (
            <>
              <SscUpdatesView
                routeKey={activeTab}
                onNavigateTab={handleNavigateFromFooter}
                user={session?.user || null}
                onOpenAuth={(msg) => openAuthPrompt(msg)}
              />
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
            </>
          )}
          {isExamInfoRoute(activeTab) && (
            <>
              <ExamInfoPageView
                routeKey={activeTab}
                onNavigateTab={handleNavigateFromFooter}
                user={session?.user || null}
                onOpenAuth={(msg) => openAuthPrompt(msg)}
                onStartMock={() => handleStartMock(railwayTests[0])}
              />
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
            </>
          )}
          {isInfoPageRoute(activeTab) && (
            <>
              <InfoPageView routeKey={activeTab} onNavigateTab={handleNavigateFromFooter} />
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
            </>
          )}
          {isPyqPaperRoute(activeTab) && (
            <>
              <PyqPaperPageView routeKey={activeTab} onNavigateTab={handleNavigateFromFooter} />
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
            </>
          )}
          {isNtpcPostRoute(activeTab) && (
            <>
              <NtpcPostPageView
                routeKey={activeTab}
                onNavigateTab={handleNavigateFromFooter}
                user={session?.user || null}
                onOpenAuth={(msg) => openAuthPrompt(msg)}
                onStartMock={() => handleStartMock(railwayTests[0])}
              />
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
            </>
          )}
          {(activeTab === 'login' || activeTab === 'signup') && (
            <AuthModal
              pageMode
              initialMode={
                authModalInitialMode === 'reset'
                  ? 'reset'
                  : activeTab === 'signup'
                    ? 'signup'
                    : 'login'
              }
              initialMessage={authModalMessage}
              onClose={() => {
                // AuthModal also calls onClose right after a successful
                // sign-in; handleAuthSuccess has already navigated then.
                if (Date.now() - authSuccessNavAtRef.current < 3000) return;
                pendingPassProIntentRef.current = null;
                clearPassProIntent();
                pendingAuthLaunchRef.current = null;
                setAuthModalMessage('');
                setAuthModalInitialMode('login');
                setActiveTab('home', '', { replace: true });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onSwitchRoute={(nextMode) => {
                setAuthModalInitialMode(nextMode === 'signup' ? 'signup' : 'login');
                setActiveTab(nextMode === 'signup' ? 'signup' : 'login', '', { replace: true });
              }}
              onAuthSuccess={(newSession, meta) =>
                handleAuthSuccess(newSession, { fromAuthPage: true, reason: meta?.reason })
              }
            />
          )}
          {activeTab === 'admin' && (
            <AdminPanel user={session?.user || null} onNavigateTab={handleNavigateFromFooter} />
          )}
          {activeTab === 'leaderboard' && (
            <LeaderboardView
              user={session?.user || null}
              profile={profile}
              attemptSummaries={attemptSummaries}
              onOpenAuth={(msg) => openAuthPrompt(msg || '')}
              onNavigateTab={handleNavigateFromFooter}
            />
          )}
          {activeTab === 'leaderboard' && (
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
              <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
            </div>
          )}
          {activeTab === 'ai-personal-mock' && (
            <AiPersonalMockView
              user={session?.user || null}
              profile={profile}
              launching={launchingPersonalMock}
              onStartPersonalMock={handleLaunchPersonalMock}
              onOpenAuth={(msg) => openAuthPrompt(msg || '')}
              onNavigateTab={handleNavigateFromFooter}
            />
          )}
          {activeTab === 'cutoff-predictor' && (
            <>
              <CutoffPredictorView onNavigateTab={handleNavigateFromFooter} user={session?.user || null} profile={profile} hasPassPro={hasPassPro} onOpenAuth={(msg) => openAuthPrompt(msg || '')} onOpenPassPro={(tab) => openPassProModal(tab)} />
              <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
            </>
          )}
          {activeTab === 'shift-wise-marks-analysis' && (
            <>
              <ShiftWiseAnalysisView onNavigateTab={handleNavigateFromFooter} />
              <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
            </>
          )}
          {activeTab === 'toughest-questions' && (
            <>
              <ToughestQuestionsView
                railwayTests={railwayTests}
                ensureCatalog={ensureFullCatalogLoaded}
                onStartCustomMock={handleLaunchCustomMock}
                onStartShiftMock={handleStartMock}
                onNavigateTab={handleNavigateFromFooter}
              />
              <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
            </>
          )}
          {(activeTab === 'live-tests' || activeTab === 'challenge') && (
            <LiveTestsView
              railwayTests={railwayTests}
              onStartMock={handleStartMock}
              onViewClosedResult={handleViewAttemptResult}
              onNavigateTab={handleNavigateFromFooter}
              loadingTestId={loadingTestId}
              user={session?.user || null}
              profile={profile}
              attemptSummaries={attemptSummaries}
              onOpenAuth={(msg) => openAuthPrompt(msg || '')}
            />
          )}
          {activeTab === 'group-test' && (
            <GroupTestView
              railwayTests={railwayTests}
              ensureCatalog={ensureFullCatalogLoaded}
              onStartMock={handleStartMock}
              profile={profile}
              onNavigateTab={handleNavigateFromFooter}
            />
          )}
          {activeTab === 'shift-questions' && (
            <ShiftQuestionsView profile={profile} onOpenAuth={(msg) => openAuthPrompt(msg || '', { mode: 'signup' })} onNavigateTab={handleNavigateFromFooter} />
          )}
          {activeTab === 'mock-tests' && (
            <>
            <TestSeriesExplorer
              railwayTests={railwayTests}
              examPreferences={examPreferences}
              selection={nestedTestSelection}
              onChangeSelection={handleNestedSelectionChange}
              getTestAccess={getTestAccess}
              isGuestDemoTest={isGuestDemoTest}
              savedSession={savedSession}
              savedSessions={savedSessions}
              attemptSummaries={attemptSummaries}
              loadingTestId={loadingTestId}
              onStartMock={handleStartMock}
              onResumeTest={handleResumeTest}
              onDiscardSavedSession={handleDiscardSavedSession}
              onDiscardAllSavedSessions={handleDiscardAllSavedSessions}
              onViewAttemptResult={handleViewAttemptResult}
              onOpenPassPro={() => openPassProModal(null)}
              onOpenPdfModal={() => setIsPdfModalOpen(true)}
              onOpenCbatSimulator={() => {
                setActiveTab('tools/alp-cbat-psycho-test', '');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenNcertNotes={(targetHub = 'ncert') => {
                setNotesInitialHubMode(targetHub === 'maths' ? 'maths' : 'ncert');
                setActiveTab('super-coaching', '');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenSyllabus={(exId) => {
                if (exId) setActiveExamId(exId);
                setActiveTab('syllabus', '');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onStartTopicQuiz={(customQuiz) => {
                if (blockGuestTestLaunch(customQuiz)) return;
                setSavedSession(null);
                setActiveTest(customQuiz);
              }}
              isPaidPro={isPaidPro}
              lang={selectedLang}
              onNavigateTab={handleNavigateFromFooter}
            />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
              <MockTestsFaqSection />
            </div>
            </>
          )}

          {activeTab === 'pyq-explorer' && (
            <>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
              <PYQExplorerView
                examPreferences={examPreferences}
                savedSessions={savedSessions}
                onResumeTest={handleResumeTest}
                onDiscardSavedSession={handleDiscardSavedSession}
                onDiscardAllSavedSessions={handleDiscardAllSavedSessions}
                loadingTestId={loadingTestId}
                railwayTests={railwayTests}
                getTestAccess={getTestAccess}
                session={session}
                hasPassPro={hasPassPro}
                onOpenAuth={openAuthPrompt}
                onOpenPassPro={(tab, pk) => openPassProModal(tab, pk)}
                onStartTopicQuiz={(customQuiz) => {
                  if (blockGuestTestLaunch(customQuiz)) return;
                  const existing = getSavedSession(customQuiz.id);
                  setActiveSavedSession(existing);
                  setActiveTest(existing?.testSnapshot || customQuiz);
                }}
                onNavigateTab={handleNavigateFromFooter}
              />
            </>
          )}

          {(activeTab === 'super-coaching' || (isNcertNotesRoute(activeTab) && !isNotesCategoryRoute(activeTab))) && (
            <SuperCoachingView 
              user={session?.user || null}
              onOpenAuth={(msg) => openAuthPrompt(msg)}
              onOpenPassPro={(tab = 'paid', pk) => openPassProModal(tab, pk)} 
              hasPassPro={hasPassPro}
              hideAds={hideAdsForUser}
              initialHubMode={activeTab === 'notes' ? 'home' : isNcertNotesRoute(activeTab) ? 'ncert' : notesInitialHubMode}
              initialNcertChapterId={
                isNcertNotesRoute(activeTab)
                  ? getNcertSeoBySlug(extractNcertNoteSlug(activeTab))?.chapterId || null
                  : null
              }
              onNcertChapterChange={(ch) => {
                if (ch?.id) {
                  const slug = getNcertSlugByChapterId(ch.id);
                  if (slug) setActiveTab(`notes/${slug}`, '');
                } else if (isNcertNotesRoute(activeTab)) {
                  setActiveTab('notes', '');
                }
              }}
              onStartChapterQuiz={(quiz, quizLang) => handleStartMock(quiz, quizLang)}
              onNavigateTab={handleNavigateFromFooter}
            />
          )}

          {activeTab === 'syllabus' && (
            <>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
              <SyllabusView
                onStartMock={() => handleStartMock(railwayTests[0])}
                onOpenPassPro={() => openPassProModal(null)}
                activeExamId={activeExamId}
              />
            </>
          )}

          {(activeTab === 'daily-quiz' || activeTab === 'hi/daily-quiz') && (
            <>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
              <DailyQuizView
                savedSessions={savedSessions}
                resumeQuizId={resumeDailyQuizId}
                onResumeConsumed={() => setResumeDailyQuizId(null)}
                onDiscardSavedSession={handleDiscardSavedSession}
                onDiscardAllSavedSessions={handleDiscardAllSavedSessions}
                onSavedSessionsChanged={async () => {
                  const list = loadSavedSessions();
                  setSavedSessions(list);
                  if (session?.user?.id) {
                    try {
                      const sb = await getSupabase();
                      for (const ls of list) {
                        await sb.from('saved_sessions').upsert(
                          { user_id: session.user.id, test_id: ls.testId, session_data: ls, updated_at: new Date(ls.savedAt || Date.now()).toISOString() },
                          { onConflict: 'user_id,test_id' }
                        );
                      }
                    } catch (e) {}
                  }
                }}
                lang={activeTab === 'hi/daily-quiz' ? 'hi' : 'en'}
                onNavigateTab={handleNavigateFromFooter}
                user={session?.user || null}
                hasPassPro={hasPassPro}
                onOpenAuth={(msg) => openAuthPrompt(msg, { mode: 'signup' })}
                onOpenPassPro={(tab = 'paid', pk) => openPassProModal(tab, pk)} 
                onOpenMistakes={() => setIsMistakeModalOpen(true)}
                onRecordStudy={(payload) => { setStudyStreak(recordStudyActivity(payload)); setTimeout(() => refreshServerStreak(), 1200); }}
                studyStreak={displayStreak}
              />
            </>
          )}

          {activeTab === 'books' && (
            <>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
              <AffiliateBooksSection />
            </>
          )}

          {activeTab === 'free-pdfs' && (
            <>
            <FreePdfHubView
              onOpenSuperCoaching={() => {
                setNotesInitialHubMode('ncert');
                setActiveTab('notes');
              }}
              onOpenNcertSlug={(slug) => {
                setActiveTab(slug ? `notes/${slug}` : 'notes', '');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onStartMock={() => handleStartMock(railwayTests[0])}
              onNavigateTab={handleNavigateFromFooter}
            />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
              <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
            </div>
            </>
          )}

          {(activeTab === 'current-affairs' || activeTab === 'hi/current-affairs') && (
            <>
            <DailyAffairsView
              user={session?.user || null}
              onOpenAuth={(msg) => openAuthPrompt(msg)}
              onOpenPassPro={(tab = 'paid', pk) => openPassProModal(tab, pk)}
              onOpenDailyQuiz={() => setActiveTab('daily-quiz')}
              onStartMock={() => handleStartMock(railwayTests[0])}
              onNavigateTab={handleNavigateFromFooter}
              lang={activeTab === 'hi/current-affairs' ? 'hi' : 'en'}
            />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
              <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
            </div>
            </>
          )}

          {isPyqTopicRoute(activeTab) && (
            <>
              <PyqTopicView slug={extractPyqTopicSlug(activeTab)} onNavigateTab={handleNavigateFromFooter} />
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
            </>
          )}

          {isNotesCategoryRoute(activeTab) && (
            <>
              <NotesCategoryView slug={extractNotesCategorySlug(activeTab)} onNavigateTab={handleNavigateFromFooter} />
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
            </>
          )}

          {isStudyPlanRoute(activeTab) && (
            <>
              <StudyPlanView
                slug={extractStudyPlanSlug(activeTab)}
                lang={activeTab.startsWith('hi/') ? 'hi' : 'en'}
                onNavigateTab={handleNavigateFromFooter}
              />
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
            </>
          )}

          {isToolRoute(activeTab) && !isFreeToolsRouteKey(activeTab) && (
            <>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
              <AspirantToolsHub
                initialTool={extractToolSubTab(activeTab)}
                initialRouteKey={activeTab}
                user={session?.user || null}
                profile={profile}
                hasPassPro={hasPassPro}
                onSelectTool={(toolKey) => setActiveTab(toolSubTabToRouteKey(toolKey), '')}
                onStartMock={() => handleStartMock(railwayTests[0])}
                onStartCustomQuiz={(customQuiz) => {
                  if (blockGuestTestLaunch(customQuiz)) return;
                  const existing = getSavedSession(customQuiz.id);
                  setActiveSavedSession(existing);
                  setActiveTest(existing?.testSnapshot || customQuiz);
                }}
                onOpenAuth={(msg) => openAuthPrompt(msg)}
                onOpenPassPro={(tab) => openPassProModal(tab)}
                onNavigateRoute={(routeKey) => {
                  handleNavigateFromFooter(routeKey);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}

          {isFreeToolsRouteKey(activeTab) && (
            <FreeToolsContributionView routeKey={activeTab} onNavigateTab={handleNavigateFromFooter} onOpenAuth={() => openAuthPrompt('')} />
          )}

          {isReachRouteKey(activeTab) && (
            <ReachExpansionView routeKey={activeTab} onNavigateTab={handleNavigateFromFooter} />
          )}

          {activeTab === 'not-found' && (
            <NotFoundView
              onNavigateTab={handleNavigateFromFooter}
              onOpenSearch={() => setIsQuickSearchOpen(true)}
            />
          )}

          {activeTab === 'pricing' && (
            <PricingPageView
              hasPassPro={hasPassPro}
              profile={profile}
              user={session?.user || null}
              sitePricing={siteOverrides?.pricingConfig}
              onOpenPassPro={(tab, planKey) => openPassProModal(tab, planKey)}
              onStartFreeTest={() => handleStartMock(railwayTests[0])}
              onNavigateRoute={setActiveTab}
            />
          )}

          {/* Pass Pro checkout is a proper page step (/pass-pro), not a modal.
              Same props the old PassProModal received, plus page navigation. */}
          {activeTab === 'pass-pro' && (
            <PassProPageView
              user={session?.user || null}
              profile={profile}
              hasPassPro={hasPassPro}
              campaignStatus={campaignStatus}
              sitePricing={siteOverrides?.pricingConfig}
              initialTab={passProInitialTab || 'paid'}
              initialPlanKey={passProInitialPlanKey}
              onClose={closePassProPage}
              onOpenAuth={(msg, opts) =>
                openAuthPrompt(
                  'Create your free account or sign in — the next step is Pass Pro checkout.',
                  {
                    mode: 'signup',
                    passProIntent: {
                      tab:
                        opts?.tab === 'referral' || passProInitialTab === 'referral'
                          ? 'referral'
                          : 'paid',
                      planKey: opts?.planKey || passProInitialPlanKey,
                    },
                  }
                )
              }
              onUnlockSuccess={() => session?.user?.id && fetchUserProfile(session.user.id)}
              onNavigateRoute={setActiveTab}
            />
          )}

          {isStudyGuideRoute(activeTab) && (
            <>
              <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
              <StudyGuidesView
                activeGuideSlug={extractGuideSlug(activeTab)}
                onSelectGuide={(slug) => setActiveTab(slug ? `guides/${slug}` : 'guides', '')}
                onNavigateTab={(tab, customSearch) => {
                  handleNavigateFromFooter(tab, customSearch || '');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}

          {isRrbZoneRoute(activeTab) && (
            <>
              <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
                <AdBannerSlot slot="inFeedNative" onOpenPassPro={() => openPassProModal(null)} onOpenPdfModal={() => setIsPdfModalOpen(true)} hideAds={hideAdsForUser} />
              </div>
              <RrbZonePageView
                activeZoneSlug={extractRrbZoneSlug(activeTab)}
                user={session?.user || null}
                selectedGoal={selectedGoal}
                onSelectZoneSlug={(slug) => setActiveTab(slug ? `rrb/${slug}` : 'rrb', '')}
                onStartMock={() => handleStartMock(railwayTests[0])}
                onOpenAuth={(msg) => openAuthPrompt(msg)}
                onNavigateTab={(tab, customSearch) => {
                  handleNavigateFromFooter(tab, customSearch || '');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}

          {activeTab === 'support' && (
            <SupportHubView
              user={session?.user || null}
              profile={profile}
              onNavigateRoute={setActiveTab}
              onOpenAuth={(msg) => openAuthPrompt(msg)}
              onOpenPassPro={() => openPassProModal(null)}
            />
          )}

          {LEGAL_PAGE_KEYS.includes(activeTab) && (
            <LegalCompliancePage
              activeKey={routeKeyToLegalTab(activeTab)}
              onNavigateRoute={setActiveTab}
              onOpenPassPro={() => openPassProModal(null)}
            />
          )}
        </Suspense>
        {!['login', 'signup', 'pricing', 'admin', 'pass-pro'].includes(activeTab) && (
          <Suspense fallback={null}>
            <RelatedLinksSection routeKey={activeTab} onNavigateTab={handleNavigateFromFooter} />
          </Suspense>
        )}
        {activeTab !== 'home' && activeTab !== 'hi' && (
          <Suspense fallback={null}>
            <CoreStrengthsBanner
              activeTab={activeTab}
              onNavigateTab={handleNavigateFromFooter}
            />
          </Suspense>
        )}
      </main>

      {noticeBoardBelow ? noticeBoardNode : homeFullNoticeBoardNode}

      {/* Footer with Legal & Compliance */}
      <Suspense fallback={<div className="min-h-[420px] bg-[#050811] border-t border-slate-800/80" aria-hidden="true" />}>
        <Footer
          onOpenPassPro={() => openPassProModal(null)}
          onOpenLegalModal={(tab) => setLegalModalTab(tab)}
          onOpenMistakes={() => setIsMistakeModalOpen(true)}
          onNavigateTab={handleNavigateFromFooter}
        />
      </Suspense>
      </div>

      {/* Permanent instant updates: auto-refresh on new deploy, deferred
          while a test, payment, login or result flow is open. */}
      <UpdateManager
        critical={Boolean(activeTest || isPassProOpen || isAuthModalOpen || loadingTestId || testResult || activeTab === 'pricing')}
      />

      {/* Mobile Sticky Bottom Navigation */}
      <MobileBottomNav
        activeTab={activeTab}
        selectedGoal={selectedGoal}
        examPreferences={examPreferences}
        onOpenExplore={() => setIsExploreOpen(true)}
        onSelectTab={(tab) => {
          if (tab === 'super-coaching') {
            setNotesInitialHubMode('home');
            setActiveTab(tab);
            return;
          }
          if (tab === 'mock-tests') {
            const prefKey = prefIdToMockExamKey(examPreferences[0]);
            if (prefKey) {
              setNestedTestSelection(normalizeSelection({ examKey: prefKey }));
              setActiveTab('mock-tests', `?exam=${prefKey}`);
              return;
            }
            const exam = examFromGoal(selectedGoal);
            if (exam.testSearch) {
              const esp = new URLSearchParams(exam.testSearch.replace(/^\?/, ''));
              setNestedTestSelection(mapTrackKeyToNestedState(esp.get('exam')));
              setActiveTab('mock-tests', exam.testSearch);
              return;
            }
            setActiveTab('mock-tests', '');
            return;
          }
          if (tab === 'pyq-explorer') {
            const pyqKey = (Array.isArray(examPreferences) ? examPreferences : [])
              .map((id) => prefIdToPyqExamKey(id))
              .find(Boolean);
            setActiveTab('pyq-explorer', pyqKey ? `?exam=${pyqKey}` : '');
            return;
          }
          setActiveTab(tab);
        }}
      />

      {/* Side panel (Design A): hamburger opens this on all pages */}
      {isSidePanelOpen && (
        <Suspense fallback={null}>
          <SidePanel
            open={isSidePanelOpen}
            onClose={() => setIsSidePanelOpen(false)}
            activeTab={activeTab}
            examPreferences={examPreferences}
            user={session?.user || null}
            profile={profile}
            hasPassPro={hasPassPro}
            selectedLang={selectedLang}
            setSelectedLang={setSelectedLang}
            onNavigate={handleNavAction}
            onOpenAuth={() => openAuthPrompt('')}
            onOpenDashboard={() => setIsDashboardOpen(true)}
            onOpenPassPro={(tab) => openPassProModal(tab || null)}
            onOpenMistakes={() => setIsMistakeModalOpen(true)}
            attemptSummaries={attemptSummaries}
            studyStreak={displayStreak}
            savedSessions={savedSessions}
            railwayTests={railwayTests}
            onResumeTest={handleResumeTest}
            onStartMock={handleStartMock}
            loadingTestId={loadingTestId}
            canInstallApp={Boolean(deferredInstallPrompt)}
            onInstallApp={handleInstallPwa}
            onLogout={handleLogout}
          />
        </Suspense>
      )}

      {/* Full-screen Explore selector: bottom-nav centre button */}
      {isExploreOpen && (
        <Suspense fallback={null}>
          <ExploreSheet
            open={isExploreOpen}
            onClose={() => setIsExploreOpen(false)}
            onNavigate={handleNavAction}
            onOpenSearch={() => setIsQuickSearchOpen(true)}
            selectedGoal={selectedGoal}
            examPreferences={examPreferences}
            onSelectExamGoal={setSelectedGoal}
            user={session?.user || null}
            onOpenAuth={() => openAuthPrompt('')}
            onOpenDashboard={() => setIsDashboardOpen(true)}
          />
        </Suspense>
      )}

      {idleWidgetsReady && (
        <Suspense fallback={null}>
          <CookieConsentBanner
            suppressed={Boolean(
              activeTest || isPassProOpen || isAuthModalOpen || activeTab === 'pricing' ||
              cookieBaseRoute === 'support' || cookieBaseRoute === 'admin' || cookieBaseRoute === 'login'
            )}
            onOpenPrivacy={() => {
              setActiveTab('privacy-policy');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </Suspense>
      )}

      {idleWidgetsReady && (
        <Suspense fallback={null}>
          <AppDownloadPopup
            suppressed={Boolean(
              activeTest || isPassProOpen || isAuthModalOpen || loadingTestId ||
              testResult || activeTab === 'pricing' || activeTab === 'admin' ||
              activeTab === 'login' || activeTab === 'signup' ||
              isAnswerKeyOrCheckerRoute(activeTab)
            )}
            canInstallPwa={Boolean(deferredInstallPrompt)}
            onInstallPwa={handleInstallPwa}
          />
        </Suspense>
      )}

      {/* Instant non-blocking CBT shift loader toast */}
      {loadingTestId && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="px-6 py-4 rounded-2xl bg-slate-900 border border-teal-500/40 shadow-2xl flex items-center gap-3 text-sm font-bold text-white">
            <span className="w-4 h-4 rounded-full border-2 border-teal-400 border-t-transparent animate-spin" />
            <span>Loading TCS iON CBT Exam Paper...</span>
          </div>
        </div>
      )}

      <Suspense fallback={null}>
        {/* CBT Mock Test Simulator Modal (with session persistence & refresh protection) */}
        {activeTest && (
          <CBTMockTestModal
            test={activeTest}
            defaultLang={selectedLang}
            savedSession={activeSavedSession}
            candidateName={profile?.full_name || session?.user?.user_metadata?.full_name || ''}
            onClose={handleCloseActiveTest}
            onSubmitTest={handleSubmitTest}
            onPauseAndExit={handlePauseAndExit}
          />
        )}

        {/* Test Result Scorecard Modal with AdSlot */}
        {testResult && (
          <TestResultModal
            result={testResult}
            defaultLang={testResult.lang || selectedLang}
            user={session?.user || null}
            profile={profile}
            hasPassPro={hasPassPro}
            studyStreak={displayStreak}
            onClose={() => setTestResult(null)}
            onNextMock={() => {
              setTestResult(null);
              handleNavAction({ tab: 'mock-tests', search: '' });
            }}
            onRetake={handleRetakeTest}
            onOpenPassPro={(tab, pk) => openPassProModal(tab, pk)}
            onOpenMistakes={() => setIsMistakeModalOpen(true)}
            onOpenAuth={(msg) => { setTestResult(null); openAuthPrompt(msg); }}
            onRewardClaimed={() => {
              if (session?.user?.id) {
                fetchUserProfile(session.user.id);
                fetchServerStreak().then((d) => { if (d) setServerStreak(d); });
              }
            }}
            hideAds={hideAdsForUser}
          />
        )}

        {/* Mistake Notebook Modal */}
        {isMistakeModalOpen && (
          <MistakeNotebookModal 
            initialSubject={mistakeInitialSubject}
            user={session?.user || null}
            onOpenAuth={(msg) => openAuthPrompt(msg)}
            onOpenPassPro={(tab = 'paid', pk) => openPassProModal(tab, pk)}
            onClose={() => {
              setIsMistakeModalOpen(false);
              setMistakeInitialSubject('all');
            }} 
            onStartCustomTest={(customQuiz) => {
              if (blockGuestTestLaunch(customQuiz)) return;
              setIsMistakeModalOpen(false);
              setMistakeInitialSubject('all');
              const existing = getSavedSession(customQuiz.id);
              setActiveSavedSession(existing);
              setActiveTest(existing?.testSnapshot || customQuiz);
            }}
          />
        )}

        {/* Student Dashboard & Admin Payment Verification Modal */}
        {isDashboardOpen && session?.user && (
          <UserDashboardModal
            user={session.user}
            profile={profile}
            hasPassPro={hasPassPro}
            studyStreak={displayStreak}
            cloudSyncState={cloudSyncState}
            onCloudSyncUpdated={(nextState) => {
              setCloudSyncState(nextState);
              setStudyStreak(getStudyStreak());
            }}
            onReopenAttempt={handleReopenAttempt}
            reopeningAttemptId={reopeningAttemptId}
            onLaunchWeakTopicDrill={handleLaunchWeakTopicDrill}
            onLaunchWeakMiniMock={handleLaunchWeakMiniMock}
            onLaunchAdaptiveMock={handleLaunchAdaptiveMock}
            onNavigateTab={handleNavigateFromFooter}
            launchingWeakTopicKey={launchingWeakTopicKey}
            launchingAdaptive={launchingAdaptive}
            onClose={() => {
              setIsDashboardOpen(false);
              if (activeTab === 'dashboard') setActiveTab('home', '', { replace: true });
            }}
            onLogout={handleLogout}
            onOpenPassPro={(tab = 'paid', planKey = 'pass_pro_annual') => openPassProModal(tab, planKey)}
            onRefreshProfile={() => fetchUserProfile(session.user.id)}
          />
        )}

        {/* Paid PDF Bundle Modal */}
        {isPdfModalOpen && (
          <PaidPdfBundleModal
            railwayTests={railwayTests}
            getTestAccess={getTestAccess}
            hasPassPro={hasPassPro}
            user={session?.user || null}
            onClose={() => setIsPdfModalOpen(false)}
            onOpenPassPro={() => {
              setIsPdfModalOpen(false);
              openPassProModal('paid');
            }}
            onOpenAuth={(msg) => {
              setIsPdfModalOpen(false);
              openAuthPrompt(msg);
            }}
          />
        )}

        {/* Legal & Compliance Modal */}
        {legalModalTab && (
          <LegalModal 
            initialTab={legalModalTab} 
            onClose={() => setLegalModalTab(null)} 
            onNavigateRoute={setActiveTab}
          />
        )}

        {/* Viral 1-Question Friend Challenge Modal */}
        {challengeParam && (
          <ChallengeQuestionModal
            user={session?.user || null}
            onOpenAuth={(msg) => openAuthPrompt(msg, { mode: 'signup' })}
            challengeParam={challengeParam}
            onClose={() => {
              setChallengeParam(null);
              if (typeof window !== 'undefined' && window.location.search.includes('challenge=')) {
                const sp = new URLSearchParams(window.location.search);
                sp.delete('challenge');
                const rest = sp.toString();
                window.history.replaceState({}, '', rest ? `${window.location.pathname}?${rest}` : window.location.pathname);
              }
            }}
            onOpenDailyQuiz={() => setActiveTab('daily-quiz')}
            onOpenRepeatedPyqs={() => setActiveTab('tools/railway-pyq-weightage-repeated')}
            onStartMock={() => handleStartMock(railwayTests[0])}
            onStartChallengeTest={handleStartChallengeTest}
          />
        )}

        {focusTimerOpen && (
          <FocusPomodoroWidget onClose={() => setFocusTimerOpen(false)} />
        )}

        {isQuickSearchOpen && (
          <QuickSearchModal
            isOpen={isQuickSearchOpen}
            onClose={() => setIsQuickSearchOpen(false)}
            railwayTests={railwayTests}
            onSelectTab={(tab, opts) => {
              handleNavigateFromFooter(tab, opts || {});
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onStartMock={(test) => handleStartMock(test)}
            onOpenMistakes={() => setIsMistakeModalOpen(true)}
          />
        )}

        {/* AI Saarthi renders immediately on load (not idle-gated like the
            cookie banner) so help is visible from the first paint. It
            minimises to an icon while a test, Pass Pro or auth is open. */}
        {/* Help pill: every page, hidden on test/payment/auth/overlay screens */}
        {!activeTest && !isPassProOpen && !isAuthModalOpen && !testResult &&
          !signupOfferOpen && !isDashboardOpen && !isExploreOpen && !legalModalTab &&
          !isMistakeModalOpen &&
          !['pricing', 'pass-pro', 'login', 'signup', 'admin', 'support'].includes(_activeTab) && (
          <SupportAccess
            user={session?.user || null}
            activeTab={_activeTab}
            onOpenAuth={(msg) => openAuthPrompt(msg)}
            onNavigateRoute={(r, q) => setActiveTab(r, q || '')}
          />
        )}
        {/* AI pill never covers a test, payment or auth screen (Bug 23) */}
        {!activeTest && !isPassProOpen && !isAuthModalOpen &&
          !['pricing', 'pass-pro', 'login', 'signup', 'admin'].includes(_activeTab) && (
        <AiSaarthiWidget
            minimised={false}
            user={session?.user || null}
            lang={selectedLang}
            activeTab={_activeTab}
            onOpenAuth={(msg) => openAuthPrompt(msg)}
            onOpenPassPro={(tab = 'paid', pk) => openPassProModal(tab, pk)}
            onNavigateRoute={(r) => setActiveTab(r, '')}
            onLaunchWeakMiniMock={handleLaunchWeakMiniMock}
            onLaunchAdaptiveMock={handleLaunchAdaptiveMock}
            onOpenMistakes={(filter) => {
              setMistakeInitialSubject(filter || 'due');
              setIsMistakeModalOpen(true);
            }}
        />
        )}
      </Suspense>

      {appToast && (
        <div
          key={appToast.id}
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 -translate-x-1/2 z-[var(--rp-z-toast)] w-[min(26rem,calc(100vw-24px))] flex items-start gap-3 rounded-3xl bg-white dark:bg-[#141822] border border-[#E3EAF2] dark:border-[#252B3B] shadow-[0_8px_32px_rgba(16,42,67,0.18)] px-4 py-3.5 ${
            isPassProOpen || isAuthModalOpen
              ? 'top-[calc(env(safe-area-inset-top,0px)+12px)]'
              : 'bottom-[calc(var(--rp-bottomnav-h,59px)+14px)] md:bottom-6'
          }`}
        >
          <span className="flex w-8 h-8 shrink-0 items-center justify-center rounded-full bg-[#FFF3EC] dark:bg-[#EA580C]/15 text-[#C24E0A] dark:text-[#FB923C]" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
          </span>
          <p className="min-w-0 flex-1 text-[13.5px] font-semibold leading-relaxed text-[#102A43] dark:text-[#F8FAFC] pt-1">
            {appToast.message}
          </p>
          <button
            type="button"
            onClick={dismissAppToast}
            aria-label="Dismiss notification"
            className="shrink-0 min-w-[36px] min-h-[36px] -mr-1.5 -mt-1 flex items-center justify-center rounded-full text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#102A43] dark:hover:text-[#F8FAFC] hover:bg-[#F7F9FB] dark:hover:bg-[#1B2230] cursor-pointer transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
        </div>
      )}
    </div>
      {signupOfferOpen && (
        <Suspense fallback={null}>
          <SignupOfferScreen
            onClaim={() => { setSignupOfferOpen(false); openPassProModal('paid', 'pass_pro_annual'); }}
            onLater={() => { setSignupOfferOpen(false); setActiveTab('home', ''); setIsDashboardOpen(true); }}
          />
        </Suspense>
      )}
    </ErrorBoundary>
  );
}
