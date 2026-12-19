import React, { useState, useEffect } from 'react';
import {
  UserRound,
  Mail,
  CheckCircle2,
  Trophy,
  Target,
  Pencil,
  Check,
  X,
  LogIn,
  ArrowRight,
  Calendar,
} from 'lucide-react';

const TIER_STYLES = {
  Beginner: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Intermediate: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Pro: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export default function ProfileTab({
  profile,
  isGuest,
  tasks,
  userTasks,
  submissions,
  leaderboard,
  onUpdateDisplayName,
  onOpenAuth,
  onBrowseTasks,
}) {
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(profile?.display_name || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraftName(profile?.display_name || '');
  }, [profile?.display_name]);

  if (isGuest) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl bg-slate-900 border border-slate-800 p-8 sm:p-10 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
          <UserRound className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-white">
            Create Your Excel Tasks Profile
          </h1>
          <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
            You&apos;re currently browsing in Guest Mode. Sign in or create a free account to save your completed tasks, track your average Auto-Grader accuracy %, and appear on the live Friends Leaderboard.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            Sign In / Create Account
          </button>
          <button
            type="button"
            onClick={onBrowseTasks}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium text-sm transition-colors cursor-pointer"
          >
            Browse Tasks
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  const taskById = Object.fromEntries(tasks.map((t) => [t.id, t]));
  const completedTasks = userTasks
    .filter((ut) => ut.status === 'done')
    .map((ut) => ({ ...ut, task: taskById[ut.task_id] }))
    .filter((item) => Boolean(item.task))
    .sort((a, b) => new Date(b.completed_at || 0) - new Date(a.completed_at || 0));

  const avgAccuracy =
    submissions.length > 0
      ? Math.round(
          submissions.reduce((sum, s) => sum + (Number(s.score) || 0), 0) /
            submissions.length
        )
      : 0;

  const rankIdx = leaderboard.findIndex((row) => row.id === profile?.id);
  const rankLabel =
    rankIdx >= 0 ? `#${rankIdx + 1} of ${leaderboard.length}` : 'Unranked';
  const doneCount = profile?.tasks_completed ?? completedTasks.length;

  async function handleSaveName(e) {
    e.preventDefault();
    if (!draftName.trim()) return;
    setSaving(true);
    try {
      await onUpdateDisplayName(draftName.trim());
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Profile Identity Header Card */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-xl font-bold text-emerald-300 uppercase shrink-0">
            {(profile?.display_name || 'U').slice(0, 2)}
          </div>

          <div className="space-y-1.5">
            {editing ? (
              <form
                onSubmit={handleSaveName}
                className="flex flex-wrap items-center gap-2"
              >
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  maxLength={40}
                  autoFocus
                  className="px-3 py-1.5 rounded-xl bg-slate-950 border border-emerald-500 text-white text-sm font-semibold focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={saving || !draftName.trim()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(profile?.display_name || '');
                    setEditing(false);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Cancel
                </button>
              </form>
            ) : (
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold text-white">
                  {profile?.display_name}
                </h1>
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-medium transition-colors cursor-pointer"
                >
                  <Pencil className="w-3 h-3 text-emerald-400" />
                  Edit Name
                </button>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Mail className="w-3.5 h-3.5 text-slate-500" />
              <span>{profile?.email || 'Local Demo Account'}</span>
            </div>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm font-semibold self-start sm:self-center">
          <CheckCircle2 className="w-4 h-4" />
          Done: {doneCount} {doneCount === 1 ? 'Task' : 'Tasks'}
        </div>
      </div>

      {/* 3 Profile Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Tasks Done
            </span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-3">
            {doneCount} ✓
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Completed at 80%+ &amp; 0 errors
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Avg Auto-Grader Accuracy
            </span>
            <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-3">
            {avgAccuracy}%
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Across {submissions.length}{' '}
            {submissions.length === 1 ? 'graded file' : 'graded files'}
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Friends Leaderboard Rank
            </span>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
              <Trophy className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-3">{rankLabel}</p>
          <p className="text-xs text-slate-400 mt-1">
            Ranked by Tasks Done &amp; Pass Rate
          </p>
        </div>
      </div>

      {/* Completed Tasks History */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-white">
              Completed Tasks History
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Every Excel workbook you&apos;ve passed with 80%+ accuracy
            </p>
          </div>
        </div>

        {completedTasks.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-slate-400">
              No completed tasks yet. Start a workbook and upload it in Auto-Grader to earn your first Done ✓ tick!
            </p>
            <button
              type="button"
              onClick={onBrowseTasks}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
            >
              Browse Tasks
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {completedTasks.map((item) => (
              <div
                key={item.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-800/30 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                        TIER_STYLES[item.task.tier] || TIER_STYLES.Beginner
                      }`}
                    >
                      {item.task.tier}
                    </span>
                    <span className="text-sm font-semibold text-white">
                      {item.task.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>Completed {formatDate(item.completed_at)}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-sm font-bold text-emerald-300">
                    {item.best_score}%
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Done ✓
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
