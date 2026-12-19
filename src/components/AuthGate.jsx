import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  CheckCircle2,
  Users,
  Sparkles,
  ShieldCheck,
  X,
} from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import {
  signInWithEmail,
  signUpWithEmail,
  signInDemoMode,
} from '../lib/dataService';

export default function AuthGate({ onAuthenticated, onClose }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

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
      if (!isSupabaseConfigured) {
        if (!displayName.trim()) {
          throw new Error('Please enter your display name to join.');
        }
        const profile = await signInDemoMode(displayName, email);
        onAuthenticated(profile);
        return;
      }

      if (mode === 'signup') {
        if (!displayName.trim()) {
          throw new Error('Please enter your name for the Friends Leaderboard.');
        }
        const res = await signUpWithEmail(email, password, displayName);
        if (res.needsEmailConfirmation) {
          setInfo(
            'Account created! Check your inbox to confirm your email, then sign in.'
          );
          setMode('signin');
        } else if (res.profile) {
          onAuthenticated(res.profile);
        }
      } else {
        const profile = await signInWithEmail(email, password);
        onAuthenticated(profile);
      }
    } catch (err) {
      setError(err?.message || 'Authentication failed. Please try again.');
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
      aria-label="Sign in or join SheetTrack"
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
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold mb-6">
              <FileSpreadsheet className="w-4 h-4" />
              SheetTrack Excel Practice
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
                    Shared Friends Leaderboard
                  </p>
                  <p className="text-xs text-slate-400">
                    Score 80%+ to auto-tick Done ✓ and climb the live rankings together.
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

        {/* Right Auth Form */}
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-8 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-white">
              {!isSupabaseConfigured
                ? 'Enter Local Demo Mode'
                : mode === 'signin'
                ? 'Sign in to SheetTrack'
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
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                />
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
        </div>
      </div>
    </div>
  );
}
