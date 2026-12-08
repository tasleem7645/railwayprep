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
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import {
  buildSupabaseIdTokenPayload,
  clampGoogleButtonWidth,
  initializeGoogleIdentityClient,
  loadGoogleIdentityScript,
  shouldUseGoogleIdentityServices,
} from '../utils/googleIdentityAuth';

export default function AuthModal({ onClose, onAuthSuccess, initialMessage = '' }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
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
        setMode('signup');
      }
    } catch (e) {}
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
        if (onAuthSuccess) onAuthSuccess(data.session);
        onClose();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Authentication failed. Please check email & password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="max-w-md w-full bg-[#090D1A] border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden my-auto">
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />

        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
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
            className="w-14 h-14 rounded-2xl object-cover mx-auto mb-3 border border-teal-500/40 shadow-lg shadow-teal-500/20"
          />
          <h2 className="text-xl font-black text-white">
            {mode === 'login' ? 'Welcome Back, Aspirant!' : 'Create Free Student Account'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {initialMessage || 'Apne Test Scores, Progress aur Pass Pro ko Cloud par sync rakhein'}
          </p>
          <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/35 text-[11px] font-bold">
            <Gift className="w-3.5 h-3.5 shrink-0" />
            <span>Welcome Gift: ₹10 Study Wallet + Shifts 2 &amp; 3 Free!</span>
          </div>
          {refCode && (
            <div className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold">
              <Gift className="w-3.5 h-3.5" />
              <span>Invite Code {refCode} Applied • Signup ke baad Shifts 2 & 3 Unlock!</span>
            </div>
          )}
        </div>

        {/* Google Sign-In Section (Branded GIS on railwayprep.com + OAuth Fallback) */}
        <div className="w-full space-y-2">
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
              className="w-full py-3 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs sm:text-sm flex items-center justify-center gap-2.5 shadow-md transition-all cursor-pointer disabled:opacity-60"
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
                className="text-[11px] text-slate-400 hover:text-teal-300 underline underline-offset-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                Popup blocked or in-app browser? Use alternate Google sign-in
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-slate-800" />
          <span className="text-[11px] font-semibold text-slate-500 uppercase">or via Email</span>
          <div className="flex-1 h-px bg-slate-800" />
        </div>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800 mb-4 text-xs font-bold">
          <button
            type="button"
            onClick={() => { setMode('login'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`py-2 rounded-lg transition-all cursor-pointer ${mode === 'login' ? 'bg-teal-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'}`}
          >
            Login (Sign In)
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setErrorMsg(''); setSuccessMsg(''); }}
            className={`py-2 rounded-lg transition-all cursor-pointer ${mode === 'signup' ? 'bg-teal-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'}`}
          >
            New Account
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-300 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Email Form */}
        <form onSubmit={handleEmailAuth} className="space-y-3.5">
          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Rahul Kumar"
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-1">Referral Code (Optional)</label>
                <div className="relative">
                  <Gift className="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={refCode}
                    onChange={(e) => setRefCode(e.target.value.toUpperCase())}
                    placeholder="Friend's Referral Code (e.g. A1B2C3)"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-amber-300 font-mono uppercase focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-400 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@gmail.com"
                required
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                minLength={6}
                required
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-teal-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-teal-950 transition-all cursor-pointer disabled:opacity-60"
          >
            {mode === 'login' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            <span>
              {loading
                ? 'Processing...'
                : mode === 'login'
                ? 'Login to Dashboard'
                : 'Create Free Account'}
            </span>
          </button>
        </form>

        {/* Official HTTPS Domain & Policy Trust Footer */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-col items-center gap-1.5 text-[11px] text-slate-400 text-center">
          <div className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verified HTTPS Portal • railwayprep.com</span>
          </div>
          <div>
            By continuing, you agree to our{' '}
            <a
              href="/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 hover:text-teal-300 underline"
            >
              Privacy Policy
            </a>{' '}
            &amp;{' '}
            <a
              href="/terms-and-conditions"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-300 hover:text-teal-300 underline"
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
