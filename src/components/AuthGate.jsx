import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Users,
  Sparkles,
  ShieldCheck,
  X,
  MailCheck,
  KeyRound,
  RefreshCw,
  ArrowLeft,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import PasswordInput from './PasswordInput';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import {
  signInWithEmail,
  signUpWithEmail,
  signInDemoMode,
  resendSignupVerification,
  sendPasswordResetEmail,
  updateAccountPassword,
} from '../lib/dataService';

export default function AuthGate({
  initialMode = 'signin',
  onAuthenticated,
  onPasswordUpdated,
  onNotify,
  onClose,
}) {
  // 'signin' | 'signup' | 'verify' | 'forgot' | 'recovery'
  const [mode, setMode] = useState(initialMode);
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  // 60-second cooldown for verification resend & password reset resend
  const [cooldown, setCooldown] = useState(0);
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  useEffect(() => {
    if (!onClose) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);

    try {
      // Recovery mode: Set New Password
      if (mode === 'recovery') {
        if (password.length < 6) {
          throw new Error('New password must be at least 6 characters.');
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        await updateAccountPassword(password);
        onNotify?.('Password updated! You are signed in.', 'success');
        onPasswordUpdated?.();
        return;
      }

      // Forgot Password mode: Request Reset Link
      if (mode === 'forgot') {
        if (!email.trim()) {
          throw new Error('Please enter your account email address.');
        }
        await sendPasswordResetEmail(email);
        setResetSent(true);
        setCooldown(60);
        setInfo(
          `Password reset link sent to ${email.trim()}. Check your inbox (and spam folder).`
        );
        onNotify?.('Password reset link sent!', 'success');
        return;
      }

      // Local Demo Mode fallback
      if (!isSupabaseConfigured) {
        if (!displayName.trim()) {
          throw new Error('Please enter your display name to join.');
        }
        const profile = await signInDemoMode(displayName, email);
        onAuthenticated(profile);
        return;
      }

      // Sign Up
      if (mode === 'signup') {
        if (!displayName.trim()) {
          throw new Error('Please enter your name for the Friends Leaderboard.');
        }
        const res = await signUpWithEmail(email, password, displayName);
        if (res.needsEmailConfirmation) {
          setMode('verify');
          setCooldown(60);
          setInfo(
            `We sent a confirmation link to ${email.trim()}. Confirm your email to activate your account.`
          );
          onNotify?.('Verification email sent!', 'success');
        } else if (res.profile) {
          onAuthenticated(res.profile);
        }
        return;
      }

      // Sign In
      const profile = await signInWithEmail(email, password);
      onAuthenticated(profile);
    } catch (err) {
      const msg = err?.message || 'Authentication failed. Please try again.';
      // Detect unconfirmed email on login and route straight to Verification Resend view
      if (
        mode === 'signin' &&
        /email not confirmed|not confirmed/i.test(msg)
      ) {
        setMode('verify');
        setInfo(
          `Your email (${email.trim()}) isn't confirmed yet. Click "Resend Email" below to get a fresh verification link.`
        );
        setError('');
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleResendVerification() {
    if (cooldown > 0 || !email.trim()) return;
    setError('');
    setInfo('');
    setLoading(true);
    try {
      await resendSignupVerification(email);
      setCooldown(60);
      setInfo(`A fresh verification email has been sent to ${email.trim()}.`);
      onNotify?.('Verification email resent!', 'success');
    } catch (err) {
      setError(err?.message || 'Could not resend verification email.');
    } finally {
      setLoading(false);
    }
  }

  async function handleResendResetLink() {
    if (cooldown > 0 || !email.trim()) return;
    setError('');
    setInfo('');
    setLoading(true);
    try {
      await sendPasswordResetEmail(email);
      setCooldown(60);
      setInfo(`Password reset link resent to ${email.trim()}.`);
      onNotify?.('Password reset link resent!', 'success');
    } catch (err) {
      setError(err?.message || 'Could not resend reset link.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Sign in or join Excel Tasks"
    >
      <div
        className="relative w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="absolute -top-3 -right-3 z-10 p-2 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white shadow-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Left Brand Panel */}
        <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/60 border border-slate-800 p-8 flex flex-col justify-between">
          <div>
            <div className="mb-6">
              <BrandLogo size="lg" subtitle="Excel Practice & Auto-Grader" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white mb-3">
              Master Excel with friends, graded automatically.
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed mb-8">
              Generate randomized .xlsx practice workbooks, follow 2-page PDF guides,
              and get instant cell-by-cell grading on a shared Friends Leaderboard.
            </p>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-200">
                    Styled .xlsx Workbooks + 2-Page PDFs
                  </p>
                  <p className="text-xs text-slate-400">
                    Beginner to Pro multi-tab templates with worked examples and Plan &amp; Checklist tabs.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-200">
                    Instant Formula Auto-Grader
                  </p>
                  <p className="text-xs text-slate-400">
                    Verifies live formulas, required functions, zero errors, and exact values.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-200">
                    Live Leaderboard &amp; Community Lounge
                  </p>
                  <p className="text-xs text-slate-400">
                    Score 80%+ to auto-tick Done ✓ and chat live with friends learning together.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-800/80 flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            {isSupabaseConfigured ? (
              <span>Connected to live Supabase backend</span>
            ) : (
              <span>Running in Local Demo Mode (saved in this browser)</span>
            )}
          </div>
        </div>

        {/* Right Auth Panel */}
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-8 flex flex-col justify-center">
          {/* VERIFICATION RESEND VIEW */}
          {mode === 'verify' && (
            <div className="space-y-5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                <MailCheck className="w-6 h-6" />
              </div>

              <div>
                <h2 className="text-xl font-semibold text-white">
                  Confirm your email address
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Open the verification email sent to{' '}
                  <strong className="text-slate-200">{email}</strong> and click the link to activate your account.
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                  {error}
                </div>
              )}
              {info && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
                  {info}
                </div>
              )}

              <button
                type="button"
                disabled={loading || cooldown > 0}
                onClick={handleResendVerification}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                {cooldown > 0 ? `Resend in ${cooldown}s...` : 'Resend Email'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError('');
                  setInfo('');
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Sign In
              </button>
            </div>
          )}

          {/* FORGOT PASSWORD VIEW */}
          {mode === 'forgot' && (
            <div className="space-y-5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                <KeyRound className="w-6 h-6" />
              </div>

              <div>
                <h2 className="text-xl font-semibold text-white">
                  Reset your password
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Enter your account email and we&apos;ll send a secure password reset link via Brevo.
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                  {error}
                </div>
              )}
              {info && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
                  {info}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Account Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                {!resetSent ? (
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
                  >
                    {loading ? 'Sending...' : 'Send Reset Link'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={loading || cooldown > 0}
                    onClick={handleResendResetLink}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    {cooldown > 0 ? `Resend in ${cooldown}s...` : 'Resend Reset Link'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setResetSent(false);
                    setError('');
                    setInfo('');
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Sign In
                </button>
              </form>
            </div>
          )}

          {/* PASSWORD RECOVERY VIEW (Set New Password) */}
          {mode === 'recovery' && (
            <div className="space-y-5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                <KeyRound className="w-6 h-6" />
              </div>

              <div>
                <h2 className="text-xl font-semibold text-white">
                  Set New Password
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Choose a strong new password for your Excel Tasks account.
                </p>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    New Password
                  </label>
                  <PasswordInput
                    id="recovery-new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    autoComplete="new-password"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Confirm New Password
                  </label>
                  <PasswordInput
                    id="recovery-confirm-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    autoComplete="new-password"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
                >
                  {loading ? 'Updating Password...' : 'Save New Password'}
                </button>
              </form>
            </div>
          )}

          {/* SIGN IN & SIGN UP VIEWS */}
          {(mode === 'signin' || mode === 'signup') && (
            <>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-white">
                  {!isSupabaseConfigured
                    ? 'Enter Local Demo Mode'
                    : mode === 'signin'
                    ? 'Sign in to Excel Tasks'
                    : 'Create your friend account'}
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  {!isSupabaseConfigured
                    ? 'Pick a display name to save your progress in this browser.'
                    : mode === 'signin'
                    ? 'Log in to save your Done ✓ ticks and join the Friends Leaderboard.'
                    : 'Sign up with your name and email to track progress across laptops.'}
                </p>
              </div>

              {isSupabaseConfigured && (
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800 mb-6">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      setError('');
                      setInfo('');
                    }}
                    className={`py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                      mode === 'signin'
                        ? 'bg-emerald-500 text-slate-950'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setError('');
                      setInfo('');
                    }}
                    className={`py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                      mode === 'signup'
                        ? 'bg-emerald-500 text-slate-950'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>
              )}

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                  {error}
                </div>
              )}
              {info && (
                <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
                  {info}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {(!isSupabaseConfigured || mode === 'signup') && (
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Display Name
                    </label>
                    <input
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="e.g. Alex"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Email {!isSupabaseConfigured && <span className="text-slate-500">(optional)</span>}
                  </label>
                  <input
                    type="email"
                    required={isSupabaseConfigured}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                {isSupabaseConfigured && (
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Password
                    </label>
                    <PasswordInput
                      id="auth-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    />
                    {mode === 'signin' && (
                      <div className="mt-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setMode('forgot');
                            setResetSent(false);
                            setError('');
                            setInfo('');
                          }}
                          className="text-xs font-medium text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                        >
                          Forgot Password?
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
                >
                  {loading
                    ? 'Please wait...'
                    : !isSupabaseConfigured
                    ? 'Start Practicing'
                    : mode === 'signin'
                    ? 'Sign In'
                    : 'Create Account'}
                </button>

                {onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-2 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-medium text-xs transition-colors cursor-pointer"
                  >
                    Continue Browsing as Guest
                  </button>
                )}
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
