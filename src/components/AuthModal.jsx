import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  X,
  Mail,
  Lock,
  User,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  ChevronDown,
  ArrowLeft,
  Phone,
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
import TurnstileWidget from './TurnstileWidget';
import { verifyTurnstileAtEdge } from '../utils/turnstile';
import {
  EXAM_BOARDS,
  EXAM_CATALOG,
  loadExamPreferences,
  saveExamPreferences,
  examById,
} from '../utils/examPreferences';
import { isAndroidApp } from '../utils/appUpdateCheck';
import { startGoogleSignInInApp } from '../utils/androidAppAuth';
import { getStoredTheme, THEME_EVENT } from '../utils/theme';

const normalizeIndianMobileInput = (raw = '') => {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? `+91${d}` : '';
};

// Errors we wrote ourselves are already student-ready copy; anything coming
// raw from Supabase / the network is mapped to professional copy below and
// the raw detail is only logged, never shown.
const userError = (message) => {
  const err = new Error(message);
  err.isUserFacing = true;
  return err;
};

// A slow network / email send must never leave the button stuck on a
// loading label forever (19 Dec signup incident: the account was created
// on the server but the UI never moved). After 20s we stop waiting: for
// signup we move to the OTP step (the code email is usually already on
// its way), for login we show a clear retry message. The underlying
// request itself is not cancelled.
const AUTH_TIMEOUT_MS = 20000;
const withAuthTimeout = (promise) =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => {
        const err = new Error('auth_timeout');
        err.isAuthTimeout = true;
        reject(err);
      }, AUTH_TIMEOUT_MS)
    ),
  ]);

const friendlyAuthError = (err, fallback) => {
  if (err?.isUserFacing) return err.message;
  const raw = String(err?.message || '');
  if (raw) console.warn('Auth error detail:', raw);
  if (/invalid login credentials|invalid email or password/i.test(raw)) {
    return 'Incorrect email/mobile or password. Please check and try again, or tap Forgot password.';
  }
  if (/already registered|already exists|user already/i.test(raw)) {
    return 'An account with this email already exists. Please log in instead.';
  }
  if (/email not confirmed|not confirmed|confirm your email/i.test(raw)) {
    return 'Your email is not verified yet. Please enter the verification code we sent you.';
  }
  if (/password.*(weak|short|at least|characters)|weak password/i.test(raw)) {
    return 'Password must be at least 6 characters long — anything you like.';
  }
  if (/invalid email|email.*invalid|unable to validate email/i.test(raw)) {
    return 'Please enter a valid email address.';
  }
  if (/rate limit|too many|over.*limit|wait.*seconds/i.test(raw)) {
    return 'Too many attempts. Please wait a minute and try again.';
  }
  if (/expired|otp.*invalid|invalid.*token|token.*invalid/i.test(raw)) {
    return 'This code is invalid or has expired. Please tap Resend code to get a new one.';
  }
  if (/captcha|turnstile|security verification/i.test(raw)) {
    return 'Security verification could not be completed. Please try again.';
  }
  if (/failed to fetch|network|load failed|timeout/i.test(raw)) {
    return 'Network problem. Please check your internet connection and try again.';
  }
  if (/signups? (are )?disabled|signup.*not allowed/i.test(raw)) {
    return 'New sign-ups are temporarily unavailable. Please try again in a little while.';
  }
  return fallback;
};

const isPasswordRecoveryUrl = () => {
  try {
    return /type=recovery/i.test(`${window.location.search || ''}${window.location.hash || ''}`);
  } catch {
    return false;
  }
};

// Field-level warning shown directly under the field that has the problem
// (red border on the field + this message), never a generic top banner
// for a field issue. Clears as soon as the student starts fixing it.
function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-1.5 text-[12.5px] font-medium leading-snug text-red-600 dark:text-red-400">
      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-[1px]" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthModal({
  onClose,
  onAuthSuccess,
  initialMessage = '',
  initialMode = 'login',
  asPage: asPageProp = false,
  // Signup -> payment is a page journey: pageMode renders the same form as a
  // proper page card (no overlay/backdrop, back link to home) on /login and
  // /signup. asPage is kept as a legacy alias.
  pageMode = false,
  onSwitchRoute = null,
}) {
  const asPage = asPageProp || pageMode;
  // 'login' | 'signup' | 'forgot' | 'reset' | 'otp'
  const [mode, setMode] = useState(() =>
    isPasswordRecoveryUrl() || initialMode === 'reset'
      ? 'reset'
      : initialMode === 'signup'
        ? 'signup'
        : 'login'
  );
  const [isDark, setIsDark] = useState(() => {
    try {
      return document.documentElement.classList.contains('dark') || getStoredTheme() === 'dark';
    } catch {
      return false;
    }
  });
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [refCode, setRefCode] = useState('');
  const [showRef, setShowRef] = useState(false);
  const [examPreferences, setExamPreferences] = useState(() => loadExamPreferences());
  const [loading, setLoading] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState('');
  const [accountExists, setAccountExists] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileStatus, setTurnstileStatus] = useState({ enabled: false, ready: false, failed: false });
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpEmail, setOtpEmail] = useState('');
  const [resendIn, setResendIn] = useState(0);
  const otpInputRefs = useRef([]);
  const otpVerifyingRef = useRef(false);

  // Google sign-in cannot run inside the app WebView, so in the Android
  // app we skip the GIS button and use the browser + deep-link flow.
  const inAndroidApp = useMemo(() => isAndroidApp(), []);
  const useGis = useMemo(
    () => !inAndroidApp && shouldUseGoogleIdentityServices(),
    [inAndroidApp]
  );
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
    const syncTheme = (e) => {
      const next = e?.detail?.theme || getStoredTheme();
      setIsDark(next === 'dark' || document.documentElement.classList.contains('dark'));
    };
    window.addEventListener(THEME_EVENT, syncTheme);
    return () => window.removeEventListener(THEME_EVENT, syncTheme);
  }, []);

  useEffect(() => {
    if (isPasswordRecoveryUrl()) return;
    if (initialMode === 'signup' || initialMode === 'login') {
      setMode((prev) => (prev === 'reset' || prev === 'forgot' || prev === 'otp' ? prev : initialMode));
    }
  }, [initialMode]);

  useEffect(() => {
    if (asPage) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCloseRef.current?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [asPage]);

  useEffect(() => {
    try {
      const pendingRef = localStorage.getItem('railwayprep_pending_ref');
      if (pendingRef) {
        setRefCode(pendingRef);
        setShowRef(true);
        setMode((prev) => (prev === 'reset' ? prev : 'signup'));
      }
    } catch {}
  }, []);

  useEffect(() => {
    saveExamPreferences(examPreferences, { silent: true });
  }, [examPreferences]);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setMode('reset');
    });
    return () => data?.subscription?.unsubscribe();
  }, []);

  useEffect(() => {
    if (mode !== 'otp' || resendIn <= 0) return undefined;
    const t = setTimeout(() => setResendIn((v) => Math.max(0, v - 1)), 1000);
    return () => clearTimeout(t);
  }, [mode, resendIn]);

  const openOtpStep = (targetEmail, message) => {
    otpVerifyingRef.current = false;
    setOtpEmail(targetEmail);
    setOtpDigits(['', '', '', '', '', '']);
    setResendIn(60);
    setErrorMsg('');
    setSuccessMsg(message || `We sent a 6-digit verification code to ${targetEmail}. Enter it below to verify your account.`);
    setMode('otp');
    setTimeout(() => otpInputRefs.current[0]?.focus(), 80);
  };

  const clearFieldError = (key) =>
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: '' } : prev));

  // Live re-validation while typing: a warning must never outlive the
  // mistake. As soon as the new value is valid the warning and red border
  // disappear; while it is still wrong the warning stays accurate.
  // Server-side errors (already exists, incorrect password) cannot be
  // re-checked locally, so editing the field clears them.
  const fieldErrorFor = (key, value, compareTo = password) => {
    const v = String(value ?? '');
    if (key === 'name') return v.trim() ? '' : 'Please enter your name.';
    if (key === 'email') {
      const id = v.trim();
      if (mode === 'login') {
        if (!id) return 'Please enter your email or mobile number.';
        if (id.includes('@')) return EMAIL_RE.test(id) ? '' : 'Please enter a valid email address.';
        return normalizeIndianMobileInput(id)
          ? ''
          : 'Please enter a valid email address or 10-digit mobile number.';
      }
      return EMAIL_RE.test(id) ? '' : 'Please enter a valid email address.';
    }
    if (key === 'mobile') {
      return !v.trim() || normalizeIndianMobileInput(v)
        ? ''
        : 'Please enter a valid 10-digit mobile number.';
    }
    if (key === 'password') {
      if (mode === 'login') return v ? '' : 'Please enter your password.';
      return v.length >= 6 ? '' : 'Password must be at least 6 characters.';
    }
    if (key === 'confirm') {
      return v === compareTo ? '' : 'Passwords do not match. Please re-enter the same password.';
    }
    return '';
  };

  const revalidateField = (key, value, compareTo) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = fieldErrorFor(key, value, compareTo);
      return next === prev[key] ? prev : { ...prev, [key]: next };
    });
  };

  const focusFirstFieldError = (errors) => {
    const ids = {
      name: 'auth-full-name',
      email: 'auth-email',
      mobile: 'auth-mobile',
      password: 'auth-password',
      confirm: 'auth-confirm-password',
    };
    const first = ['name', 'email', 'mobile', 'password', 'confirm'].find((k) => errors[k]);
    if (!first) return;
    setTimeout(() => {
      const el = document.getElementById(ids[first]);
      if (el) {
        el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        el.focus({ preventScroll: true });
      }
    }, 60);
  };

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
      if (data?.session) trackEvent('login', { method: 'google' });
      if (onAuthSuccessRef.current && data?.session) {
        onAuthSuccessRef.current(data.session);
      }
      if (onCloseRef.current) onCloseRef.current();
    } catch (err) {
      setErrorMsg(
        friendlyAuthError(
          err,
          'Google sign-in failed. Please try again, or log in with your email and password below.'
        )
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
        // Container is w-full inside the card padding, so its own width is
        // the available content width. Measuring the parent (the card)
        // includes padding and made the GIS button overflow the card.
        const btnWidth = clampGoogleButtonWidth(container.clientWidth);
        window.google.accounts.id.renderButton(container, {
          type: 'standard',
          theme: isDark ? 'filled_black' : 'outline',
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
  }, [useGis, handleGisCredential, isDark]);

  const handleGoogleOAuthFallback = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      if (inAndroidApp) {
        await startGoogleSignInInApp();
        setLoading(false);
        return;
      }
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) throw error;
    } catch {
      setErrorMsg('Google sign-in could not be completed. Please try again, or log in with email below.');
      setLoading(false);
    }
  };

  // Password rule (signup/reset): minimum 6 characters, anything the
  // student likes — only letters, only numbers, no special-character rule.
  // Enforced as a field-level error in the submit handlers below.

  const ensureHumanCheck = async (actionName) => {
    const check = await verifyTurnstileAtEdge({
      token: turnstileToken,
      action: actionName,
      scriptFailed: turnstileStatus.failed,
    });
    if (!check.ok) {
      setTurnstileResetKey((k) => k + 1);
      throw userError(check.error || 'Security verification failed. Please retry.');
    }
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setFormError('');
    setAccountExists(false);

    // Field-level validation first: every problem is shown under its own
    // field, and focus moves to the first wrong field.
    const errors = {};
    const identifier = email.trim();
    if (mode === 'signup') {
      if (!fullName.trim()) errors.name = 'Please enter your name.';
      if (!EMAIL_RE.test(identifier)) errors.email = 'Please enter a valid email address.';
      if (mobileNumber.trim() && !normalizeIndianMobileInput(mobileNumber)) {
        errors.mobile = 'Please enter a valid 10-digit mobile number.';
      }
      if (!password || password.length < 6) errors.password = 'Password must be at least 6 characters.';
    } else {
      if (!identifier) {
        errors.email = 'Please enter your email or mobile number.';
      } else if (identifier.includes('@') && !EMAIL_RE.test(identifier)) {
        errors.email = 'Please enter a valid email address.';
      } else if (!identifier.includes('@') && !normalizeIndianMobileInput(identifier)) {
        errors.email = 'Please enter a valid email address or 10-digit mobile number.';
      }
      if (!password) errors.password = 'Please enter your password.';
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      focusFirstFieldError(errors);
      return;
    }

    setLoadingLabel(mode === 'signup' ? 'Creating your account…' : 'Signing you in…');
    setLoading(true);

    try {
      await ensureHumanCheck(`auth_${mode}`);
      if (mode === 'signup') {
        const cleanedMobile = mobileNumber.trim() ? normalizeIndianMobileInput(mobileNumber) : '';
        const cleanEmail = email.trim().toLowerCase();
        const { data, error } = await withAuthTimeout(supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              phone: cleanedMobile || null,
              referred_by_code: refCode.trim() ? refCode.trim().toUpperCase() : null,
              exam_preferences: examPreferences,
              exam_goal: examById(examPreferences[0])?.label || null,
              exam_board: examById(examPreferences[0])?.board || null,
            },
            emailRedirectTo: window.location.origin,
          },
        }));
        if (error) throw error;
        saveExamPreferences(examPreferences);
        trackEvent('sign_up', { method: cleanedMobile ? 'email_mobile' : 'email' });
        if (data?.session) {
          if (onAuthSuccess) onAuthSuccess(data.session, { reason: 'signup' });
          onClose?.();
        } else if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          setAccountExists(true);
          throw userError('already_exists');
        } else {
          openOtpStep(cleanEmail);
        }
      } else {
        const rawIdentifier = email.trim();
        if (rawIdentifier.includes('@')) {
          const cleanEmail = rawIdentifier.toLowerCase();
          const { data, error } = await withAuthTimeout(supabase.auth.signInWithPassword({
            email: cleanEmail,
            password,
          }));
          if (error && /not confirmed|confirm your email|email.*confirm/i.test(error.message || '')) {
            try {
              await supabase.auth.resend({ type: 'signup', email: cleanEmail });
            } catch {}
            openOtpStep(
              cleanEmail,
              `Your email is not verified yet. We sent a new 6-digit verification code to ${cleanEmail}.`
            );
            return;
          }
          if (error) throw error;
          trackEvent('login', { method: 'email' });
          if (onAuthSuccess) onAuthSuccess(data.session);
          onClose?.();
        } else {
          const normalizedMobile = normalizeIndianMobileInput(rawIdentifier);
          const { data: fnData, error: fnErr } = await withAuthTimeout(supabase.functions.invoke('mobile-password-auth', {
            body: { identifier: normalizedMobile, password },
          }));
          if (fnErr || !fnData?.session) {
            let serverMsg = fnData?.error || '';
            if (!serverMsg && fnErr?.context?.json) {
              try {
                const parsed = await fnErr.context.json();
                serverMsg = parsed?.error || '';
              } catch {}
            }
            throw userError(serverMsg || 'Invalid mobile number or password.');
          }
          const { data: sessData, error: sessErr } = await supabase.auth.setSession({
            access_token: fnData.session.access_token,
            refresh_token: fnData.session.refresh_token,
          });
          if (sessErr) throw sessErr;
          trackEvent('login', { method: 'mobile' });
          if (onAuthSuccess) onAuthSuccess(sessData?.session || fnData.session);
          onClose?.();
        }
      }
    } catch (err) {
      if (err?.isAuthTimeout && mode === 'signup') {
        // The account is usually already created server-side and the code
        // email on its way — move forward to the OTP step instead of
        // leaving the student stuck or making them sign up again.
        const targetEmail = email.trim().toLowerCase();
        openOtpStep(
          targetEmail,
          `This is taking longer than usual. Your account may already be created and a 6-digit verification code sent to ${targetEmail}. Please check your inbox and spam folder and enter the code below. If it does not arrive in a minute, tap Resend code.`
        );
      } else if (err?.isAuthTimeout) {
        setFormError('This is taking longer than usual. Please check your internet connection and tap Sign In again.');
      } else {
        const raw = String(err?.message || '');
        if (mode === 'signup' && (raw === 'already_exists' || /already registered|already exists|user already/i.test(raw))) {
          setAccountExists(true);
          setFieldErrors({ email: 'This email already has an account. Please log in instead.' });
          focusFirstFieldError({ email: 'x' });
        } else if (/invalid email|email.*invalid|unable to validate email/i.test(raw)) {
          setFieldErrors({ email: 'Please enter a valid email address.' });
          focusFirstFieldError({ email: 'x' });
        } else if (/password.*(weak|short|at least|characters)|weak password/i.test(raw)) {
          setFieldErrors({
            password:
              password.length >= 6
                ? 'This password was not accepted. Please choose a different password of at least 6 characters.'
                : 'Password must be at least 6 characters.',
          });
          focusFirstFieldError({ password: 'x' });
        } else if (/invalid login credentials|invalid email or password/i.test(raw)) {
          setFieldErrors({ password: 'Incorrect email/mobile or password. Please check and try again, or tap Forgot password.' });
          focusFirstFieldError({ password: 'x' });
        } else {
          setFormError(
            friendlyAuthError(
              err,
              mode === 'signup'
                ? 'Your account could not be created right now. Please check your internet connection and tap Create Free Account again.'
                : 'Sign-in could not be completed right now. Please check your internet connection and tap Sign In again.'
            )
          );
        }
      }
    } finally {
      setLoading(false);
    }
  };

  // Auto-submit as soon as the 6th digit lands (typed, pasted or filled by
  // the keyboard's one-time-code suggestion) — no extra tap in the funnel.
  const maybeAutoSubmitOtp = (digits) => {
    const token = digits.join('');
    if (token.length === 6 && !otpVerifyingRef.current) {
      handleVerifyOtp(null, token);
    }
  };

  const handleOtpChange = (index, raw) => {
    clearFieldError('otp');
    const incoming = String(raw || '').replace(/\D/g, '');
    if (!incoming) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }
    // One-time-code autofill / paste-into-box delivers several digits at
    // once: spread them from this box instead of keeping only the last one.
    const next = [...otpDigits];
    incoming.slice(0, 6 - index).split('').forEach((d, i) => { next[index + i] = d; });
    setOtpDigits(next);
    const focusAt = Math.min(index + incoming.length, 5);
    if (focusAt !== index) otpInputRefs.current[focusAt]?.focus();
    maybeAutoSubmitOtp(next);
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    const text = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (!text) return;
    e.preventDefault();
    const next = ['', '', '', '', '', ''];
    text.split('').forEach((d, i) => { next[i] = d; });
    setOtpDigits(next);
    otpInputRefs.current[Math.min(text.length, 5)]?.focus();
    maybeAutoSubmitOtp(next);
  };

  const handleResendOtp = async () => {
    if (resendIn > 0 || loading || !otpEmail) return;
    setErrorMsg('');
    setSuccessMsg('');
    setLoadingLabel('Sending new code…');
    setLoading(true);
    try {
      const { error } = await supabase.auth.resend({ type: 'signup', email: otpEmail });
      if (error) throw error;
      otpVerifyingRef.current = false;
      setOtpDigits(['', '', '', '', '', '']);
      setResendIn(60);
      setSuccessMsg(`A new verification code has been sent to ${otpEmail}.`);
      setTimeout(() => otpInputRefs.current[0]?.focus(), 80);
    } catch (err) {
      setFieldErrors((prev) => ({
        ...prev,
        otp: /rate|too many|wait/i.test(err?.message || '')
          ? 'Please wait a minute before requesting a new code.'
          : 'Could not resend the code. Please check your email address and try again.',
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e, tokenOverride = '') => {
    e?.preventDefault();
    if (otpVerifyingRef.current) return;
    const token = tokenOverride || otpDigits.join('');
    setErrorMsg('');
    setSuccessMsg('');
    clearFieldError('otp');
    if (token.length !== 6) {
      setFieldErrors((prev) => ({ ...prev, otp: 'Please enter the complete 6-digit verification code.' }));
      return;
    }
    otpVerifyingRef.current = true;
    setLoadingLabel('Verifying code…');
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: otpEmail,
        token,
        type: 'signup',
      });
      if (error) throw error;
      let session = data?.session || null;
      if (!session && password) {
        const { data: loginData } = await supabase.auth.signInWithPassword({
          email: otpEmail,
          password,
        });
        session = loginData?.session || null;
      }
      trackEvent('sign_up_verified', { method: 'email_otp' });
      saveExamPreferences(examPreferences);
      if (session && onAuthSuccess) onAuthSuccess(session, { reason: 'signup' });
      onClose?.();
    } catch (err) {
      setFieldErrors((prev) => ({
        ...prev,
        otp: /expired/i.test(err?.message || '')
          ? 'This code has expired. Please tap Resend code to get a new one.'
          : 'Invalid verification code. Please check the code in your email and try again.',
      }));
      setOtpDigits(['', '', '', '', '', '']);
      setTimeout(() => otpInputRefs.current[0]?.focus(), 80);
    } finally {
      otpVerifyingRef.current = false;
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setFormError('');
    if (!EMAIL_RE.test(email.trim())) {
      setFieldErrors({ email: 'Please enter a valid email address.' });
      focusFirstFieldError({ email: 'x' });
      return;
    }
    setFieldErrors({});
    setLoadingLabel('Sending reset link…');
    setLoading(true);
    try {
      await ensureHumanCheck('auth_forgot');
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
        redirectTo: window.location.origin,
      });
      if (error) throw error;
      setSuccessMsg(
        'Reset link sent. Check your inbox (and spam folder) to set a new password.'
      );
    } catch (err) {
      setFormError(friendlyAuthError(err, 'Could not send reset link. Please check your internet connection and try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setFormError('');
    const resetErrors = {};
    if (!password || password.length < 6) resetErrors.password = 'Password must be at least 6 characters.';
    if (password !== confirmPassword) {
      resetErrors.confirm = 'Passwords do not match. Please re-enter the same password.';
    }
    setFieldErrors(resetErrors);
    if (Object.keys(resetErrors).length > 0) {
      focusFirstFieldError(resetErrors);
      return;
    }
    setLoadingLabel('Updating password…');
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setPassword('');
      setConfirmPassword('');
      setSuccessMsg('Password updated. You can now sign in with your new password.');
      setMode('login');
      if (onAuthSuccess && data?.user) {
        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData?.session) onAuthSuccess(sessionData.session, { reason: 'password-reset' });
      }
    } catch (err) {
      if (/password.*(weak|short|at least|characters)|weak password/i.test(String(err?.message || ''))) {
        setFieldErrors({
            password:
              password.length >= 6
                ? 'This password was not accepted. Please choose a different password of at least 6 characters.'
                : 'Password must be at least 6 characters.',
          });
        focusFirstFieldError({ password: 'x' });
      } else {
        setFormError(
          friendlyAuthError(
            err,
            'Could not update password. The reset link may have expired — please request a new one.'
          )
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (next) => {
    setMode(next);
    setAccountExists(false);
    setFieldErrors({});
    setFormError('');
    setErrorMsg('');
    setSuccessMsg('');
    setShowPassword(false);
    setConfirmPassword('');
    setShowConfirmPassword(false);
    setOtpDigits(['', '', '', '', '', '']);
    setTurnstileToken('');
    setTurnstileResetKey((k) => k + 1);
    if (asPage && onSwitchRoute && (next === 'login' || next === 'signup')) {
      onSwitchRoute(next);
    }
  };

  const handleTargetExamChange = (e) => {
    const val = e.target.value;
    if (!val) {
      setExamPreferences([]);
      return;
    }
    setExamPreferences((prev) => [val, ...prev.filter((id) => id !== val)]);
  };

  const inputClass =
    'w-full h-11 pl-10 pr-3.5 rounded-xl bg-white dark:bg-[#0B0E14] border border-[#CBD5E1] dark:border-[#2E3648] text-[14.5px] text-[#111827] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20 transition';
  const inputClassFor = (key) =>
    fieldErrors[key]
      ? inputClass
          .replace('border-[#CBD5E1]', 'border-red-500')
          .replace('focus:border-[#EA580C]', 'focus:border-red-500')
          .replace('focus:ring-[#EA580C]/20', 'focus:ring-red-500/20')
      : inputClass;
  const labelClass = 'block text-[13px] font-semibold text-[#334155] dark:text-[#CBD5E1] mb-1';
  const iconClass = 'w-4 h-4 text-[#64748B] dark:text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none';

  const selectedExamId = examPreferences[0] || '';

  const googleSlot = (mode === 'login' || mode === 'signup') && (
    <>
      <div
        ref={googleBtnContainerRef}
        className={
          gisState === 'ready'
            ? `w-full flex justify-center min-h-[44px] overflow-hidden ${loading ? 'opacity-60 pointer-events-none' : ''}`
            : 'w-full h-0 overflow-hidden'
        }
      />
      {gisState === 'loading' && (
        <div
          aria-hidden="true"
          className="w-full h-11 rounded-xl bg-[#F8FAFC] dark:bg-[#1C2230] border border-[#E2E8F0] dark:border-[#2E3648] flex items-center justify-center gap-2.5 text-[14px] font-semibold text-[#94A3B8] dark:text-[#64748B] animate-pulse"
        >
          Continue with Google
        </div>
      )}
      {gisState === 'fallback' && (
        <button
          type="button"
          onClick={handleGoogleOAuthFallback}
          disabled={loading}
          className="w-full h-11 rounded-xl bg-white dark:bg-[#1C2230] hover:bg-[#F8FAFC] dark:hover:bg-[#252B3B] text-[#111827] dark:text-[#F8FAFC] border border-[#CBD5E1] dark:border-[#334155] font-semibold text-[14.5px] flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
            <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
          </svg>
          <span>Continue with Google</span>
        </button>
      )}
      {inAndroidApp && (
        <p className="mt-1.5 text-center text-[12px] text-[#64748B] dark:text-[#94A3B8]">
          Opens safely in browser and returns to the app.
        </p>
      )}
      <div className="flex items-center gap-3 my-3.5" aria-hidden="true">
        <div className="flex-1 h-px bg-[#E2E8F0] dark:bg-[#252B3B]" />
        <span className="text-[12px] font-medium text-[#94A3B8] dark:text-[#64748B]">or</span>
        <div className="flex-1 h-px bg-[#E2E8F0] dark:bg-[#252B3B]" />
      </div>
    </>
  );

  const heading =
    mode === 'login'
      ? 'Sign in to RailwayPrep'
      : mode === 'signup'
        ? 'Create your free account'
        : mode === 'forgot'
          ? 'Reset your password'
          : mode === 'otp'
            ? 'Verify your email'
            : 'Set a new password';

  const subtitle =
    initialMessage ||
    (mode === 'forgot'
      ? 'Enter your email address to receive a password reset link.'
      : mode === 'otp'
        ? `Enter the 6-digit code sent to ${otpEmail || 'your email address'}.`
        : mode === 'reset'
          ? 'Choose a new password for your account.'
        : mode === 'signup'
          ? 'Get ₹40 Study Wallet bonus + free mock tests & answer keys.'
          : 'Sign in with Google, Email ID or Mobile Number.');

  const cardContent = (
    <div
      className={
        asPage
          ? 'w-full max-w-[420px] bg-white dark:bg-[#141822] border border-[#E2E8F0] dark:border-[#252B3B] rounded-2xl p-5 sm:p-7 shadow-[0_8px_30px_rgba(15,23,42,0.06)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] relative'
          : 'w-full sm:max-w-[420px] max-h-[94dvh] overflow-y-auto overscroll-contain bg-white dark:bg-[#141822] border-t sm:border border-[#E2E8F0] dark:border-[#252B3B] rounded-t-3xl sm:rounded-2xl px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-7 shadow-[0_-12px_40px_rgba(15,23,42,0.18)] sm:shadow-[0_24px_60px_rgba(15,23,42,0.22)] relative'
      }
    >
      {!asPage && (
        <div
          className="sm:hidden w-10 h-1 rounded-full bg-[#CBD5E1] dark:bg-[#334155] mx-auto mb-3"
          aria-hidden="true"
        />
      )}

      {/* Top Navigation & Close Row (Zero Overlap) */}
      <div className="flex items-center justify-between gap-2 mb-3">
        {(mode === 'forgot' || mode === 'reset' || mode === 'otp' || asPage) ? (
          <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (mode === 'otp') switchMode('signup');
              else if (mode === 'forgot' || mode === 'reset') switchMode('login');
              else onClose?.();
            }}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] cursor-pointer"
            aria-label={mode === 'otp' ? 'Back to sign up' : mode === 'forgot' || mode === 'reset' ? 'Back to login' : 'Back to home'}
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>{mode === 'otp' ? 'Change email' : mode === 'forgot' || mode === 'reset' ? 'Back to login' : 'Home'}</span>
          </button>
          {asPage && mode !== 'otp' && mode !== 'forgot' && mode !== 'reset' && (
            <a
              href="/mock-tests"
              className="inline-flex items-center gap-1 text-[13px] font-bold text-[#C24E0A] dark:text-[#FB923C] hover:underline"
            >
              Mock Tests
            </a>
          )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <img
              src="/logo.webp"
              alt="RailwayPrep"
              width="28"
              height="28"
              className="w-7 h-7 rounded-lg object-cover border border-[#E2E8F0] dark:border-[#252B3B]"
            />
            <span className="text-[15px] font-bold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
              RailwayPrep
            </span>
          </div>
        )}

        {!asPage ? (
          <button
            type="button"
            onClick={onClose}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full bg-[#F8FAFC] dark:bg-[#1C2230] border border-[#E2E8F0] dark:border-[#2E3648] text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] transition-colors cursor-pointer"
            aria-label="Close login modal"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <img
              src="/logo.webp"
              alt="RailwayPrep"
              width="26"
              height="26"
              className="w-6 h-6 rounded-md object-cover border border-[#E2E8F0] dark:border-[#252B3B]"
            />
            <span className="text-[14px] font-bold text-[#111827] dark:text-[#F8FAFC]">RailwayPrep</span>
          </div>
        )}
      </div>

      {/* Calm Institutional Header */}
      <div className="text-center mb-4">
        {asPage ? (
          <h1 className="font-display text-[21px] sm:text-[23px] leading-tight font-extrabold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
            {heading}
          </h1>
        ) : (
          <h2 className="font-display text-[21px] sm:text-[23px] leading-tight font-extrabold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
            {heading}
          </h2>
        )}
        <p className="mt-1 text-[13px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
          {subtitle}
        </p>
      </div>

      {/* Mode Switcher */}
      {(mode === 'login' || mode === 'signup') && (
        <div
          className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F1F5F9] dark:bg-[#0B0E14] border border-[#E2E8F0] dark:border-[#252B3B] mb-4"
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
              className={`min-h-[38px] rounded-lg text-[14px] font-bold cursor-pointer transition ${
                mode === value
                  ? 'bg-white dark:bg-[#1E2433] text-[#111827] dark:text-[#F8FAFC] shadow-xs'
                  : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {/* Primary Google Sign-In */}
      {googleSlot}
      {(mode === 'forgot' || mode === 'reset' || mode === 'otp') && (
        <div ref={googleBtnContainerRef} className="w-full h-0 overflow-hidden" />
      )}

      {errorMsg && (
        <div
          className="mb-3.5 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 text-[12.5px] leading-relaxed flex items-start gap-2"
          role="alert"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div
          className="mb-3.5 p-3 rounded-xl bg-slate-50 dark:bg-[#1C2230] border border-slate-200 dark:border-[#2E3648] text-[#111827] dark:text-[#F8FAFC] text-[12.5px] leading-relaxed flex items-start gap-2"
          role="status"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#C24E0A]" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      <form
        noValidate
        onSubmit={
          mode === 'forgot'
            ? handleForgotPassword
            : mode === 'reset'
              ? handleResetPassword
              : mode === 'otp'
                ? handleVerifyOtp
                : handleEmailAuth
        }
        className="space-y-3"
      >
        {mode === 'otp' && (
          <div>
            <label className={labelClass}>Verification Code</label>
            <div className="grid grid-cols-6 gap-2" onPaste={handleOtpPaste}>
              {otpDigits.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => { otpInputRefs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={i === 0 ? 'one-time-code' : 'off'}
                  aria-label={`Verification code digit ${i + 1}`}
                  maxLength={1}
                  disabled={loading}
                  value={digit}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(i, e)}
                  aria-invalid={Boolean(fieldErrors.otp)}
                  className={`w-full h-12 sm:h-14 rounded-xl bg-white dark:bg-[#0B0E14] border text-center text-[20px] font-bold text-[#111827] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 transition ${fieldErrors.otp ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : 'border-[#CBD5E1] dark:border-[#2E3648] focus:border-[#EA580C] focus:ring-[#EA580C]/20'}`}
                />
              ))}
            </div>
            <FieldError id="auth-otp-error" message={fieldErrors.otp} />
            <p className="mt-2 text-[12px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
              Check your inbox and spam folder. The code is valid for a limited time — please do not share it with anyone.
            </p>
          </div>
        )}

        {mode === 'signup' && (
          <div>
            <label htmlFor="auth-full-name" className={labelClass}>
              Full Name
            </label>
            <div className="relative">
              <User className={iconClass} aria-hidden="true" />
              <input
                id="auth-full-name"
                type="text"
                value={fullName}
                onChange={(e) => { setFullName(e.target.value); revalidateField('name', e.target.value); }}
                placeholder="Enter your full name"
                autoComplete="name"
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'auth-name-error' : undefined}
                className={inputClassFor('name')}
              />
            </div>
            <FieldError id="auth-name-error" message={fieldErrors.name} />
          </div>
        )}

        {mode !== 'reset' && mode !== 'otp' && (
          <div>
            <label htmlFor="auth-email" className={labelClass}>
              {mode === 'login' ? 'Email ID or Mobile Number' : 'Email Address'}
            </label>
            <div className="relative">
              <Mail className={iconClass} aria-hidden="true" />
              <input
                id="auth-email"
                type={mode === 'login' ? 'text' : 'email'}
                inputMode={mode === 'login' ? 'text' : 'email'}
                value={email}
                onChange={(e) => { setEmail(e.target.value); revalidateField('email', e.target.value); setAccountExists(false); }}
                placeholder={mode === 'login' ? 'Email or mobile number' : 'you@example.com'}
                autoComplete={mode === 'login' ? 'username' : 'email'}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'auth-email-error' : undefined}
                className={inputClassFor('email')}
              />
            </div>
            <FieldError id="auth-email-error" message={fieldErrors.email} />
            {accountExists && mode === 'signup' && (
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="mt-2 w-full h-10 rounded-xl bg-white dark:bg-[#1C2230] border border-[#EA580C] text-[#C24E0A] dark:text-[#FB923C] font-bold text-[13.5px] cursor-pointer"
              >
                Log in with this email
              </button>
            )}
          </div>
        )}

        {mode === 'signup' && (
          <div>
            <label htmlFor="auth-mobile" className={labelClass}>
              Mobile Number <span className="font-normal text-[#94A3B8] dark:text-[#64748B]">(Optional · for mobile login)</span>
            </label>
            <div className="relative">
              <Phone className={iconClass} aria-hidden="true" />
              <input
                id="auth-mobile"
                type="tel"
                inputMode="numeric"
                maxLength={14}
                value={mobileNumber}
                onChange={(e) => { setMobileNumber(e.target.value); revalidateField('mobile', e.target.value); }}
                placeholder="10-digit mobile number"
                autoComplete="tel-national"
                aria-invalid={Boolean(fieldErrors.mobile)}
                aria-describedby={fieldErrors.mobile ? 'auth-mobile-error' : undefined}
                className={inputClassFor('mobile')}
              />
            </div>
            <FieldError id="auth-mobile-error" message={fieldErrors.mobile} />
          </div>
        )}

        {mode !== 'forgot' && mode !== 'otp' && (
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label htmlFor="auth-password" className="text-[13px] font-semibold text-[#334155] dark:text-[#CBD5E1]">
                {mode === 'reset' ? 'New Password' : 'Password'}
              </label>
              {mode === 'login' && (
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="text-[12.5px] font-semibold text-[#C24E0A] hover:underline underline-offset-2 cursor-pointer"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <Lock className={iconClass} aria-hidden="true" />
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); revalidateField('password', e.target.value); if (mode === 'reset') revalidateField('confirm', confirmPassword, e.target.value); }}
                placeholder={mode === 'login' ? 'Enter your password' : 'Minimum 6 characters'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'auth-password-error' : undefined}
                className={`${inputClassFor('password')} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <FieldError id="auth-password-error" message={fieldErrors.password} />
            {mode !== 'login' && !fieldErrors.password && (
              <p className="mt-1.5 text-[12px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                At least 6 characters — anything you like. Only letters or only numbers is fine.
              </p>
            )}
          </div>
        )}

        {mode === 'reset' && (
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label htmlFor="auth-confirm-password" className="text-[13px] font-semibold text-[#334155] dark:text-[#CBD5E1]">
                Confirm New Password
              </label>
            </div>
            <div className="relative">
              <Lock className={iconClass} aria-hidden="true" />
              <input
                id="auth-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); revalidateField('confirm', e.target.value); }}
                placeholder="Re-enter your new password"
                autoComplete="new-password"
                aria-invalid={Boolean(fieldErrors.confirm)}
                aria-describedby={fieldErrors.confirm ? 'auth-confirm-error' : undefined}
                className={`${inputClassFor('confirm')} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                aria-pressed={showConfirmPassword}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] cursor-pointer"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <FieldError id="auth-confirm-error" message={fieldErrors.confirm} />
          </div>
        )}

        {mode === 'signup' && (
          <>
            <div>
              <label htmlFor="auth-target-exam" className={labelClass}>
                Target Exam <span className="font-normal text-[#94A3B8] dark:text-[#64748B]">(Optional)</span>
              </label>
              <div className="relative">
                <select
                  id="auth-target-exam"
                  value={selectedExamId}
                  onChange={handleTargetExamChange}
                  className="w-full h-11 pl-3.5 pr-9 rounded-xl bg-white dark:bg-[#0B0E14] border border-[#CBD5E1] dark:border-[#2E3648] text-[14px] text-[#111827] dark:text-[#F8FAFC] focus:outline-none focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/20 appearance-none cursor-pointer transition"
                >
                  <option value="">Select exam (optional)</option>
                  {EXAM_BOARDS.map((board) => (
                    <optgroup key={board} label={board}>
                      {EXAM_CATALOG.filter((item) => item.board === board).map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.label} — {item.sub}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <ChevronDown
                  className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={() => setShowRef((v) => !v)}
                aria-expanded={showRef}
                className="text-[12.5px] font-medium text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] underline underline-offset-2 cursor-pointer"
              >
                {showRef ? 'Hide referral code' : 'Have a referral code?'}
              </button>
              {showRef && (
                <div className="mt-2">
                  <input
                    id="auth-ref-code"
                    type="text"
                    value={refCode}
                    onChange={(e) => setRefCode(e.target.value.toUpperCase())}
                    placeholder="Referral code (optional)"
                    className="w-full h-10 px-3.5 rounded-xl bg-white dark:bg-[#0B0E14] border border-[#CBD5E1] dark:border-[#2E3648] text-[13.5px] font-mono uppercase text-[#111827] dark:text-[#F8FAFC] placeholder:text-[#94A3B8] dark:placeholder:text-[#64748B] focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
              )}
            </div>
          </>
        )}

        {mode !== 'reset' && mode !== 'otp' && (
          <TurnstileWidget
            action={`auth_${mode}`}
            theme={isDark ? 'dark' : 'light'}
            resetKey={turnstileResetKey}
            onTokenChange={setTurnstileToken}
            onStatusChange={setTurnstileStatus}
          />
        )}

        {formError && (
          <div
            className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 text-[12.5px] leading-relaxed flex items-start gap-2"
            role="alert"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 sm:h-12 rounded-xl bg-[#EA580C] hover:bg-[#C24E0A] text-white rp-keep-white font-bold text-[15px] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60"
        >
          {loading
            ? loadingLabel ||
              (mode === 'signup'
                ? 'Creating your account…'
                : mode === 'login'
                  ? 'Signing you in…'
                  : mode === 'otp'
                    ? 'Verifying code…'
                    : 'Please wait…')
            : mode === 'login'
              ? 'Sign In'
              : mode === 'signup'
                ? 'Create Free Account'
                : mode === 'forgot'
                  ? 'Send Reset Link'
                  : mode === 'otp'
                    ? 'Verify & Continue'
                    : 'Update Password'}
        </button>
      </form>

      {mode === 'otp' && (
        <div className="mt-3 text-center text-[13px] text-[#64748B] dark:text-[#94A3B8]">
          Did not receive the code?{' '}
          {resendIn > 0 ? (
            <span className="font-semibold">Resend in {resendIn}s</span>
          ) : (
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={loading}
              className="font-semibold text-[#C24E0A] hover:underline underline-offset-2 cursor-pointer disabled:opacity-50"
            >
              Resend code
            </button>
          )}
        </div>
      )}

      {(mode === 'forgot' || mode === 'reset') && (
        <div className="mt-3 text-center">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className="text-[13px] font-semibold text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F8FAFC] underline underline-offset-2 cursor-pointer"
          >
            Back to login
          </button>
        </div>
      )}

      <p className="mt-3.5 text-center text-[11.5px] leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
        By continuing, you agree to our{' '}
        <a
          href="/terms-and-conditions"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-[#111827] dark:hover:text-[#F8FAFC]"
        >
          Terms of Service
        </a>{' '}
        and{' '}
        <a
          href="/privacy-policy"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-[#111827] dark:hover:text-[#F8FAFC]"
        >
          Privacy Policy
        </a>
        .
      </p>
    </div>
  );

  if (asPage) {
    return (
      <section
        aria-label={heading}
        className="min-h-[calc(100dvh-10rem)] bg-[#FAF9F6] dark:bg-[#0B0E14] px-4 py-8 sm:py-12 flex items-center justify-center transition-colors"
      >
        {cardContent}
      </section>
    );
  }

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      className="fixed inset-0 z-[var(--rp-z-modal)] bg-[#0F172A]/55 dark:bg-black/75 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto overscroll-contain"
    >
      {cardContent}
    </div>
  );
}
