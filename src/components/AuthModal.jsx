import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  X,
  Mail,
  Lock,
  User,
  LogIn,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  Gift,
  ShieldCheck,
  Eye,
  EyeOff,
  KeyRound,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import {
  buildSupabaseIdTokenPayload,
  clampGoogleButtonWidth,
  initializeGoogleIdentityClient,
  loadGoogleIdentityScript,
  shouldUseGoogleIdentityServices,
} from '../utils/googleIdentityAuth';
import { trackEvent } from '../analytics';

const isPasswordRecoveryUrl = () => {
  try {
    return /type=recovery/i.test(`${window.location.search || ''}${window.location.hash || ''}`);
  } catch {
    return false;
  }
};

export default function AuthModal({ onClose, onAuthSuccess, initialMessage = '' }) {
  // 'login' | 'signup' | 'forgot' | 'reset' (reset = set new password after
  // opening the Supabase recovery email link, which lands with type=recovery)
  const [mode, setMode] = useState(() => (isPasswordRecoveryUrl() ? 'reset' : 'login'));
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [refCode, setRefCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const useGis = useMemo(() => shouldUseGoogleIdentityServices(), []);
  const [gisState, setGisState] = useState(() => (useGis ? 'loading' : 'fallback'));
  const googleBtnContainerRef = useRef(null);
  const rawNonceRef = useRef('');
  const onAuthSuccessRef = useRef(onAuthSuccess);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onAuthSuccessRef.current = onAuthSuccess;
    onCloseRef.current = onClose;
  }, [onAuthSuccess, onClose]);

  useEffect(() => {
    try {
      const pendingRef = localStorage.getItem('railwayprep_pending_ref');
      if (pendingRef) {
        setRefCode(pendingRef);
        setMode((prev) => (prev === 'reset' ? prev : 'signup'));
      }
    } catch (e) {}
  }, []);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setMode('reset');
    });
    return () => data?.subscription?.unsubscribe();
  }, []);

  const handleGisCredential = useCallback(async (response) => {
    if (!response?.credential) {
      setErrorMsg('Google sign-in did not return a credential. Please try again.');
      return;
    }
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const payload = buildSupabaseIdTokenPayload(response.credential, rawNonceRef.current);
      const { data, error } = await supabase.auth.signInWithIdToken(payload);
      if (error) throw error;
      // Google sign-in covers both new and returning users; GA4 'login'
      // with method=google (sign_up is only distinguishable for email).
      if (data?.session) trackEvent('login', { method: 'google' });
      if (onAuthSuccessRef.current && data?.session) {
        onAuthSuccessRef.current(data.session);
      }
      if (onCloseRef.current) onCloseRef.current();
    } catch (err) {
      setErrorMsg(
        err?.message ||
          'Google sign-in failed. Aap niche diye alternate Google login se bhi try kar sakte hain.'
      );
      setLoading(false);
      try {
        const initRes = await initializeGoogleIdentityClient({ callback: handleGisCredential });
        if (initRes) rawNonceRef.current = initRes.rawNonce;
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (!useGis) {
      setGisState('fallback');
      return undefined;
    }

    let cancelled = false;

    async function setupGoogleIdentityButton() {
      try {
        const ok = await loadGoogleIdentityScript(5000);
        if (cancelled) return;
        const container = googleBtnContainerRef.current;
        if (!ok || !window.google?.accounts?.id || !container) {
          setGisState('fallback');
          return;
        }

        const initRes = await initializeGoogleIdentityClient({
          callback: handleGisCredential,
          shouldAbort: () => cancelled,
        });
        if (!initRes || cancelled) return;
        rawNonceRef.current = initRes.rawNonce;

        container.innerHTML = '';
        const btnWidth = clampGoogleButtonWidth(
          container.parentElement?.clientWidth || container.clientWidth
        );
        window.google.accounts.id.renderButton(container, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          logo_alignment: 'left',
          width: btnWidth,
        });
        setGisState('ready');
      } catch {
        if (!cancelled) setGisState('fallback');
      }
    }

    setupGoogleIdentityButton();
    return () => {
      cancelled = true;
    };
  }, [useGis, handleGisCredential]);

  const handleGoogleOAuthFallback = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) throw error;
    } catch (err) {
      setErrorMsg(err.message || 'Google login failed. Check Supabase Google Auth settings.');
      setLoading(false);
    }
  };

  // Free-tier substitute for leaked-password protection: basic strength
  // check on signup/reset (min 8 chars, letter + number, common list).
  const validatePassword = (pw) => {
    const common = ['password', 'password123', '12345678', '123456789', 'qwerty123', 'railway123', 'india123', 'admin123'];
    if (!pw || pw.length < 8) return 'Password kam se kam 8 akshar ka rakhein.';
    if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) return 'Password mein akshar aur number dono rakhein, jaise Ram2026@rail.';
    if (common.includes(pw.toLowerCase())) return 'Ye password bahut aam hai, kuch alag rakhein.';
    return '';
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        if (!fullName.trim()) {
          throw new Error('कृपया अपना पूरा नाम लिखें (Please enter your full name)');
        }
        const pwError = validatePassword(password);
        if (pwError) throw new Error(pwError);
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              referred_by_code: refCode.trim() ? refCode.trim().toUpperCase() : null,
            },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        trackEvent('sign_up', { method: 'email' });
        if (data?.session) {
          if (onAuthSuccess) onAuthSuccess(data.session);
          onClose();
        } else {
          setSuccessMsg(
            '✅ Account ban gaya hai! Apne Gmail inbox mein verification link check karke click karein, ya sidha login karein.'
          );
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        trackEvent('login', { method: 'email' });
        if (onAuthSuccess) onAuthSuccess(data.session);
        onClose();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please check email & password.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    if (!email.trim()) {
      setErrorMsg('Pehle apna registered email likhein, phir reset link bhejein.');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: window.location.origin,
      });
      if (error) throw error;
      setSuccessMsg(
        'Password reset link bhej diya gaya hai. Apne email inbox (aur spam folder) mein link kholkar naya password set karein.'
      );
    } catch (err) {
      setErrorMsg(err.message || 'Reset link nahi bheja ja saka. Email check karke dobara try karein.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    const pwError = validatePassword(password);
    if (pwError) {
      setErrorMsg(pwError);
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setPassword('');
      setSuccessMsg('Password update ho gaya hai. Ab aap naye password se login kar sakte hain.');
      setMode('login');
      if (onAuthSuccess && data?.user) {
        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData?.session) onAuthSuccess(sessionData.session);
      }
    } catch (err) {
      setErrorMsg(
        err.message ||
          'Password update nahi ho paya. Reset link expire ho sakta hai — naya link mangwayein.'
      );
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (next) => {
    setMode(next);
    setErrorMsg('');
    setSuccessMsg('');
    setShowPassword(false);
  };

  return (
    <div className="fixed inset-0 z-[70] bg-[#0D2238]/60 flex items-center justify-center p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4 overflow-y-auto overscroll-contain">
      <div className="max-w-md w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain bg-[var(--rp-surface)] border border-[var(--rp-border)] rounded-lg p-5 pt-12 sm:p-8 shadow-xl relative my-auto">
        <div className="hidden" />

        <button
          onClick={onClose}
          className="absolute top-2.5 right-2.5 z-10 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-md bg-[var(--rp-surface)] text-[var(--rp-text-muted)] hover:text-[var(--rp-text)] hover:bg-[var(--rp-surface-elevated)] transition-colors cursor-pointer"
          aria-label="Close login modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <img
            src="/logo.webp"
            alt="RailwayPrep PRO"
            width="56"
            height="56"
            className="w-14 h-14 rounded-md object-cover mx-auto mb-3 border border-[var(--rp-border)]"
          />
          <h2 className="text-xl font-bold text-[var(--rp-text)]">
            {mode === 'login'
              ? 'Welcome Back, Aspirant!'
              : mode === 'signup'
              ? 'Create Free Student Account'
              : mode === 'forgot'
              ? 'Reset Your Password'
              : 'Set a New Password'}
          </h2>
          <p className="text-xs text-[var(--rp-text-muted)] mt-1">
            {initialMessage || 'Keep your test scores, progress and Pass Pro synced securely in the cloud'}
          </p>
          <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--rp-surface-elevated)] text-[#102A43] border border-[var(--rp-border)] text-[11px] font-bold">
            <Gift className="w-3.5 h-3.5 shrink-0" />
            <span>Welcome gift: ₹10 Study Wallet credit towards Pass Pro checkout, plus Shifts 2 &amp; 3 free.</span>
          </div>
          {refCode && (
            <div className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--rp-surface-elevated)] text-[#1E7A46] border border-[var(--rp-border)] text-[11px] font-bold">
              <Gift className="w-3.5 h-3.5" />
              <span>Invite code {refCode} applied — Shifts 2 &amp; 3 unlock after sign-up.</span>
            </div>
          )}
        </div>

        {/* Google Sign-In Section (Branded GIS on railwayprep.com + OAuth Fallback) */}
        <div className={(mode === 'login' || mode === 'signup') ? 'w-full space-y-2' : 'hidden'}>
          <div
            ref={googleBtnContainerRef}
            className={
              gisState === 'ready'
                ? `w-full flex justify-center min-h-[44px] ${loading ? 'opacity-60 pointer-events-none' : ''}`
                : 'w-full h-0 overflow-hidden'
            }
          />

          {gisState !== 'ready' && (
            <button
              type="button"
              onClick={handleGoogleOAuthFallback}
              disabled={loading}
              className="w-full py-3 rounded-md bg-[var(--rp-surface)] hover:bg-[var(--rp-surface-elevated)] text-[var(--rp-text)] border border-[var(--rp-border)] font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer disabled:opacity-60"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
              </svg>
              <span>Continue with Google</span>
            </button>
          )}

          {gisState === 'ready' && (
            <div className="text-center">
              <button
                type="button"
                onClick={handleGoogleOAuthFallback}
                disabled={loading}
                className="text-[11px] text-[#1D6FB8] hover:underline underline underline-offset-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                Popup blocked or in-app browser? Use alternate Google sign-in
              </button>
            </div>
          )}
        </div>

        {(mode === 'login' || mode === 'signup') && (
        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-[var(--rp-border)]" />
          <span className="text-[11px] font-semibold text-[var(--rp-text-muted)] uppercase">or via Email</span>
          <div className="flex-1 h-px bg-[var(--rp-border)]" />
        </div>
        )}

        {/* Mode Toggle */}
        {(mode === 'login' || mode === 'signup') && (
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-md bg-[var(--rp-canvas)] border border-[var(--rp-border)] mb-4 text-xs font-bold">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`py-2 rounded-md transition-all cursor-pointer ${mode === 'login' ? 'bg-[#102A43] text-white' : 'text-[var(--rp-text-muted)] hover:text-[var(--rp-text)]'}`}
          >
            Login (Sign In)
          </button>
          <button
            type="button"
            onClick={() => switchMode('signup')}
            className={`py-2 rounded-md transition-all cursor-pointer ${mode === 'signup' ? 'bg-[#102A43] text-white' : 'text-[var(--rp-text-muted)] hover:text-[var(--rp-text)]'}`}
          >
            New Account
          </button>
        </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3 rounded-md bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] text-rose-600 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-md bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] text-[#1E7A46] text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Email Form */}
        <form onSubmit={mode === 'forgot' ? handleForgotPassword : mode === 'reset' ? handleResetPassword : handleEmailAuth} className="space-y-3.5">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-[11px] font-bold text-[var(--rp-text-muted)] mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-[var(--rp-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Apna pura naam likhein"
                    autoComplete="name"
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-md bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] text-xs text-[var(--rp-text)] placeholder:text-[#9AA5B1] placeholder:font-normal focus:outline-none focus:border-[#1D6FB8]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[var(--rp-text-muted)] mb-1">Referral Code (Optional)</label>
                <div className="relative">
                  <Gift className="w-4 h-4 text-[#102A43] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={refCode}
                    onChange={(e) => setRefCode(e.target.value.toUpperCase())}
                    placeholder="Referral code likhein (optional)"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-md bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] text-xs text-[var(--rp-text)] placeholder:text-[#9AA5B1] placeholder:font-normal font-mono uppercase focus:outline-none focus:border-[#1D6FB8]"
                  />
                </div>
              </div>
            </>
          )}

          {mode !== 'reset' && (
          <div>
            <label className="block text-[11px] font-bold text-[var(--rp-text-muted)] mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[var(--rp-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Apna email likhein"
                autoComplete="email"
                required
                className="w-full pl-10 pr-3.5 py-2.5 rounded-md bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] text-xs text-[var(--rp-text)] placeholder:text-[#9AA5B1] placeholder:font-normal focus:outline-none focus:border-[#1D6FB8]"
              />
            </div>
          </div>

          )}
          {mode !== 'forgot' && (
          <div>
            <label className="block text-[11px] font-bold text-[var(--rp-text-muted)] mb-1">
              {mode === 'reset' ? 'New Password' : 'Password'}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[var(--rp-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password likhein (kam se kam 6 characters)"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                minLength={6}
                required
                className="w-full pl-10 pr-11 py-2.5 rounded-md bg-[var(--rp-surface-elevated)] border border-[var(--rp-border)] text-xs text-[var(--rp-text)] placeholder:text-[#9AA5B1] placeholder:font-normal focus:outline-none focus:border-[#1D6FB8]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[var(--rp-text-muted)] hover:text-[var(--rp-text)] hover:bg-[var(--rp-surface)] transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          )}

          {mode === 'login' && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => switchMode('forgot')}
                className="text-[11px] font-semibold text-[#1D6FB8] hover:underline underline-offset-2 cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-md bg-[#F06414] hover:opacity-90 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
          >
            {mode === 'login' ? (
              <LogIn className="w-4 h-4" />
            ) : mode === 'signup' ? (
              <UserPlus className="w-4 h-4" />
            ) : (
              <KeyRound className="w-4 h-4" />
            )}
            <span>
              {loading
                ? 'Processing...'
                : mode === 'login'
                ? 'Login to Dashboard'
                : mode === 'signup'
                ? 'Create Free Account'
                : mode === 'forgot'
                ? 'Send Password Reset Link'
                : 'Set New Password'}
            </span>
          </button>
        </form>

        {(mode === 'forgot' || mode === 'reset') && (
          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="text-[11px] font-semibold text-[#1D6FB8] hover:underline underline-offset-2 cursor-pointer"
            >
              Back to Login
            </button>
          </div>
        )}

        {/* Official HTTPS Domain & Policy Trust Footer */}
        <div className="mt-5 pt-4 border-t border-[var(--rp-border)] flex flex-col items-center gap-1.5 text-[11px] text-[var(--rp-text-muted)] text-center">
          <div className="inline-flex items-center gap-1.5 text-[#1E7A46] font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verified HTTPS Portal • railwayprep.com</span>
          </div>
          <div>
            By continuing, you agree to our{' '}
            <a
              href="/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1D6FB8] hover:underline underline"
            >
              Privacy Policy
            </a>{' '}
            &amp;{' '}
            <a
              href="/terms-and-conditions"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1D6FB8] hover:underline underline"
            >
              Terms
            </a>
            .
          </div>
        </div>
      </div>
    </div>
  );
}
