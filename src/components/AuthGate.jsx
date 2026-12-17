import React, { useState } from 'react';
import { FileSpreadsheet, CheckCircle2, Users, Sparkles, ShieldCheck } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import {
  signInWithEmail,
  signUpWithEmail,
  signInDemoMode,
} from '../lib/dataService';

export default function AuthGate({ onAuthenticated }) {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* Left Brand Panel */}
        <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/50 border border-slate-800 p-8 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold mb-6">
              <FileSpreadsheet className="w-4 h-4" />
              SheetTrack Excel Practice
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white mb-3">
              Master Excel with friends, graded automatically.
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed mb-8">
              Generate randomized .xlsx practice workbooks, write real formulas,
              and get instant cell-by-cell grading with a shared Friends Leaderboard.
            </p>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-200">
                    Randomized .xlsx Workbooks
                  </p>
                  <p className="text-xs text-slate-400">
                    Beginner to Pro templates with worked Row 2 examples and Instructions tabs.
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
              <span>Running in Local Demo Mode (add Supabase keys in .env to sync across laptops)</span>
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
                ? 'Pick a display name to practice right away. Your progress saves in this browser.'
                : mode === 'signin'
                ? 'Log in to sync your tasks and Friends Leaderboard.'
                : 'Sign up with your name and email to join the shared leaderboard.'}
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
                className={`py-2 text-sm font-medium rounded-lg transition-colors ${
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
                className={`py-2 text-sm font-medium rounded-lg transition-colors ${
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
          </form>
        </div>
      </div>
    </div>
  );
}
