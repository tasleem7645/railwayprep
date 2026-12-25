import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEO_ROUTES } from '../src/utils/seoConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('AuthModal implements clean 1-Page 1-Step Minimalist UI (Light + Dark) with Mobile Bottom Sheet and zero clutter', () => {
  const src = fs.readFileSync(path.join(rootDir, 'src', 'components', 'AuthModal.jsx'), 'utf8');

  // Single-page, 1-step (must NOT mount multi-chip ExamPreferencePicker or 2-step wizard)
  assert.equal(src.includes('ExamPreferencePicker'), false, 'AuthModal must not embed bulky 25-chip ExamPreferencePicker');
  assert.equal(src.includes('Step 1 of 2'), false, 'AuthModal must stay strict 1-step single page');

  // Zero emojis / loud neon green pills / fake counts / welcome gift banners
  for (const noise of ['🔥', '🎁', '🔒', '⚡', '🚀', 'Welcome gift', '1-TAP', 'FASTEST', 'bg-[#7cf994]']) {
    assert.equal(src.includes(noise), false, `AuthModal must stay calm & minimalist without "${noise}"`);
  }

  // Clean 1-line Target Exam dropdown + Referral toggle + Minimalist Google CTA
  assert.ok(src.includes('id="auth-target-exam"'), 'AuthModal missing single clean Target Exam dropdown');
  assert.ok(src.includes('Continue with Google'), 'AuthModal missing clean Google CTA');
  assert.ok(src.includes('Have a referral code?'), 'AuthModal missing collapsible referral code toggle');

  // Responsive Mobile Bottom Sheet + Desktop Centered Card + Cool Midnight Dark Mode
  assert.ok(src.includes('rounded-t-3xl sm:rounded-2xl'), 'AuthModal missing Mobile Bottom Sheet framing');
  assert.ok(src.includes('dark:bg-[#141822]'), 'AuthModal missing Cool Midnight dark card background');
  assert.ok(src.includes('dark:bg-[#0B0E14]'), 'AuthModal missing Cool Midnight dark canvas/input background');
  assert.ok(src.includes('bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white'), 'AuthModal missing Saffron CTA with rp-keep-white');

  // Dedicated /login and /signup page mode (asPage kept as alias alongside pageMode)
  assert.ok(
    src.includes('asPage: asPageProp = false') && src.includes('const asPage = asPageProp || pageMode'),
    'AuthModal must support dedicated asPage/pageMode route rendering'
  );
});

test('Dedicated /login and /signup routes build cleanly as noindex app shells excluded from sitemap', () => {
  const loginRoute = SEO_ROUTES.find((r) => r.routeKey === 'login');
  const signupRoute = SEO_ROUTES.find((r) => r.routeKey === 'signup');
  assert.equal(loginRoute?.noindex, true, 'login route must be noindex');
  assert.equal(loginRoute?.excludeFromSitemap, true, 'login must stay out of sitemap.xml');
  assert.equal(signupRoute?.noindex, true, 'signup route must be noindex');
  assert.equal(signupRoute?.excludeFromSitemap, true, 'signup must stay out of sitemap.xml');

  const appSrc = fs.readFileSync(path.join(rootDir, 'src', 'App.jsx'), 'utf8');
  assert.ok(appSrc.includes("activeTab === 'login' || activeTab === 'signup'"), 'App.jsx missing dedicated /login & /signup page mount');
  assert.ok(appSrc.includes("_activeTab === 'login'"), 'App.jsx missing auth hydration trigger for /login');
});
