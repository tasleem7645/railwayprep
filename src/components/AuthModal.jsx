import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  X,
  Mail,
  Lock,
  User,
  AlertCircle,
  Award,
  CheckCircle2,
  Gift,
  Eye,
  EyeOff,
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
          'Google sign-in failed. Please try again, or use the alternate Google sign-in below.'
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
    if (!pw || pw.length < 8) return 'Your password must be at least 8 characters long.';
    if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) return 'Your password must include both letters and numbers, for example Ram2026@rail.';
    if (common.includes(pw.toLowerCase())) return 'That password is too common. Please choose a different one.';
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
          throw new Error('Please enter your full name.');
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
            'Your account has been created. Please open the verification link sent to your email inbox, or log in directly.'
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
      setErrorMsg('Please enter your registered email address first, then request the reset link.');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: window.location.origin,
      });
      if (error) throw error;
      setSuccessMsg(
        'A password reset link has been sent. Open the link in your email inbox (please also check the spam folder) to set a new password.'
      );
    } catch (err) {
      setErrorMsg(err.message || 'The reset link could not be sent. Please check your email address and try again.');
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
      setSuccessMsg('Your password has been updated. You can now log in with your new password.');
      setMode('login');
      if (onAuthSuccess && data?.user) {
        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData?.session) onAuthSuccess(sessionData.session);
      }
    } catch (err) {
      setErrorMsg(
        err.message ||
          'Your password could not be updated. The reset link may have expired — please request a new one.'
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

  const inputClass =
    'w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-[#DCE6F0] text-[15px] text-[#102A43] placeholder:text-[#8CA0B5] focus:outline-none focus:border-[#C24E0A] focus:ring-2 focus:ring-[#C24E0A]/15 transition';
  const labelClass = 'block text-[14px] font-bold text-[#102A43] mb-1.5';
  const iconClass = 'w-5 h-5 text-[#5B6B7C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none';

  return (
    <div className="fixed inset-0 z-[70] bg-[#102A43]/50 backdrop-blur-[2px] flex items-center justify-center p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4 overflow-y-auto overscroll-contain">
      <div className="max-w-md w-full max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain bg-[#F7FAFD] border border-[#E3EAF2] rounded-[28px] p-4 sm:p-7 shadow-[0_24px_60px_rgba(16,42,67,0.28)] relative my-auto">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full bg-white border border-[#E3EAF2] text-[#5B6B7C] hover:text-[#102A43] transition-colors cursor-pointer"
          aria-label="Close login modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center">
          <img
            src="/logo.webp"
            alt="RailwayPrep PRO"
            width="52"
            height="52"
            className="w-[52px] h-[52px] rounded-full object-cover mx-auto border border-[#E3EAF2] bg-white"
          />
          <p className="mt-2 text-[17px] font-extrabold tracking-tight text-[#102A43]">
            RailwayPrep <span className="text-[#C24E0A]">PRO</span>
          </p>
          <h2 className="mt-3 text-[25px] sm:text-[28px] leading-tight font-extrabold tracking-tight text-[#102A43]">
            {mode === 'login'
              ? 'Welcome to RailwayPrep'
              : mode === 'signup'
                ? 'Create Your Free Account'
                : mode === 'forgot'
                  ? 'Reset Your Password'
                  : 'Set a New Password'}
          </h2>
          <p className="mx-auto mt-2 max-w-[340px] text-[14px] leading-relaxed text-[#5B6B7C]">
            {initialMessage ||
              (mode === 'forgot'
                ? 'Enter your registered email address and we will send you a secure reset link.'
                : mode === 'reset'
                  ? 'Choose a new password for your RailwayPrep account.'
                  : 'Prepare for RRB NTPC, ALP, Group D, Technician & JE')}
          </p>
          {mode === 'signup' && (
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF2FB] text-[#33506E] text-[12px] font-bold">
              <Gift className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Welcome gift: ₹10 Study Wallet credit towards Pass Pro, plus Shifts 2 &amp; 3 free.</span>
            </div>
          )}
          {refCode && mode === 'signup' && (
            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E7F8EE] text-[#14532D] text-[12px] font-bold">
              <Gift className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Invite code {refCode} applied — Shifts 2 &amp; 3 unlock after sign-up.</span>
            </div>
          )}
        </div>

        <div className="mt-5 rounded-3xl bg-white border border-[#E3EAF2] shadow-[0_6px_24px_rgba(16,42,67,0.06)] p-4 sm:p-6">
          {/* Login / Sign Up tabs */}
          {(mode === 'login' || mode === 'signup') && (
            <div
              className="grid grid-cols-2 gap-1 p-1.5 rounded-2xl bg-[#EAF2FB] mb-4"
              role="tablist"
              aria-label="Login or sign up"
            >
              {[
                ['login', 'Login'],
                ['signup', 'Sign Up'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  role="tab"
                  aria-selected={mode === value}
                  onClick={() => switchMode(value)}
                  className={`min-h-[42px] rounded-xl text-[15.5px] font-extrabold cursor-pointer transition ${
                    mode === value
                      ? 'bg-white text-[#102A43] shadow-[0_2px_8px_rgba(16,42,67,0.10)]'
                      : 'text-[#5B6B7C] hover:text-[#102A43]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 p-3.5 rounded-2xl bg-[#FDF0F0] border border-[#F3D2D2] text-[#B42318] text-[13px] leading-relaxed flex items-start gap-2" role="alert">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3.5 rounded-2xl bg-[#E7F8EE] border border-[#CBE9D6] text-[#14532D] text-[13px] leading-relaxed flex items-start gap-2" role="status">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Email form */}
          <form
            onSubmit={mode === 'forgot' ? handleForgotPassword : mode === 'reset' ? handleResetPassword : handleEmailAuth}
            className="space-y-3.5"
          >
            {mode === 'signup' && (
              <>
                <div>
                  <label htmlFor="auth-full-name" className={labelClass}>Full Name</label>
                  <div className="relative">
                    <User className={iconClass} aria-hidden="true" />
                    <input
                      id="auth-full-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      autoComplete="name"
                      required
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="auth-ref-code" className={labelClass}>Referral Code <span className="font-semibold text-[#8CA0B5]">(Optional)</span></label>
                  <div className="relative">
                    <Gift className={iconClass} aria-hidden="true" />
                    <input
                      id="auth-ref-code"
                      type="text"
                      value={refCode}
                      onChange={(e) => setRefCode(e.target.value.toUpperCase())}
                      placeholder="Referral code (optional)"
                      className={`${inputClass} font-mono uppercase`}
                    />
                  </div>
                </div>
              </>
            )}

            {mode !== 'reset' && (
              <div>
                <label htmlFor="auth-email" className={labelClass}>Email</label>
                <div className="relative">
                  <Mail className={iconClass} aria-hidden="true" />
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            {mode !== 'forgot' && (
              <div>
                <label htmlFor="auth-password" className={labelClass}>
                  {mode === 'reset' ? 'New Password' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className={iconClass} aria-hidden="true" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'login' ? 'Enter your password' : 'Minimum 8 characters'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    minLength={6}
                    required
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute right-2 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-[#5B6B7C] hover:text-[#102A43] hover:bg-[#F2F6FA] transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'login' && (
              <div className="text-right -mt-1">
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="text-[13.5px] font-bold text-[#C24E0A] hover:underline underline-offset-2 cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[50px] rounded-2xl bg-[#C24E0A] hover:bg-[#B34A08] text-white font-extrabold text-[16px] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60"
            >
              {loading
                ? 'Please wait…'
                : mode === 'login'
                  ? 'Login'
                  : mode === 'signup'
                    ? 'Create Free Account'
                    : mode === 'forgot'
                      ? 'Send Password Reset Link'
                      : 'Set New Password'}
            </button>
          </form>

          {(mode === 'forgot' || mode === 'reset') && (
            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="text-[13.5px] font-bold text-[#C24E0A] hover:underline underline-offset-2 cursor-pointer"
              >
                Back to Login
              </button>
            </div>
          )}

          {/* GIS button mount point: always in the DOM so the Google button
              can initialise even when the modal opens in reset/forgot mode. */}
          <div
            ref={googleBtnContainerRef}
            className={
              gisState === 'ready' && (mode === 'login' || mode === 'signup')
                ? `w-full flex justify-center min-h-[44px] mt-5 ${loading ? 'opacity-60 pointer-events-none' : ''}`
                : 'w-full h-0 overflow-hidden'
            }
          />

          {/* Google sign-in (real GIS button on railwayprep.com, OAuth fallback elsewhere) */}
          {(mode === 'login' || mode === 'signup') && (
            <>
              <div className="flex items-center gap-3 my-4" aria-hidden="true">
                <div className="flex-1 h-px bg-[#DCE6F0]" />
                <span className="text-[13px] font-semibold text-[#8CA0B5]">or</span>
                <div className="flex-1 h-px bg-[#DCE6F0]" />
              </div>


              {gisState !== 'ready' && (
                <button
                  type="button"
                  onClick={handleGoogleOAuthFallback}
                  disabled={loading}
                  className="w-full min-h-[50px] rounded-2xl bg-white hover:bg-[#F7FAFD] text-[#102A43] border border-[#DCE6F0] font-extrabold text-[15.5px] flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
                    <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
                  </svg>
                  <span>Continue with Google</span>
                </button>
              )}

              {gisState === 'ready' && (
                <div className="mt-2.5 text-center">
                  <button
                    type="button"
                    onClick={handleGoogleOAuthFallback}
                    disabled={loading}
                    className="text-[12px] font-semibold text-[#1D6FB8] hover:underline underline-offset-2 cursor-pointer disabled:opacity-50"
                  >
                    Popup blocked or in-app browser? Use alternate Google sign-in
                  </button>
                </div>
              )}

              <p className="mt-3 text-center text-[13px] text-[#5B6B7C]">
                Free account · Sync progress across devices
              </p>
            </>
          )}
        </div>

        {/* Pass Pro strip */}
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#FFF1E8] border border-[#F5CDB2] px-4 py-3.5">
          <Award className="w-6 h-6 shrink-0 text-[#C24E0A]" aria-hidden="true" />
          <p className="text-[14px] leading-snug font-extrabold text-[#102A43]">
            Pass Pro — ₹49/year — All mock tests, PYQs and notes
          </p>
        </div>

        <p className="mt-5 text-center text-[13px] leading-relaxed text-[#5B6B7C]">
          By continuing, you agree to our{' '}
          <a href="/terms-and-conditions" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#33506E] underline underline-offset-2 hover:text-[#102A43]">
            Terms
          </a>{' '}
          &amp;{' '}
          <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#33506E] underline underline-offset-2 hover:text-[#102A43]">
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </div>
  );
}
