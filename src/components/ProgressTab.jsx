import React from 'react';
import {
  CheckCircle2,
  FileCheck2,
  TrendingUp,
  Trophy,
  History,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import BackButton from './BackButton';
import UserAvatar from './UserAvatar';

function formatTime(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function ProgressTab({
  profile,
  leaderboard,
  submissions,
  onRefresh,
  refreshing,
  onBack,
  backLabel,
}) {
  const tasksCompleted = profile?.tasks_completed ?? 0;
  const totalSubmissions = profile?.total_submissions ?? submissions.length;
  const passedSubmissions =
    profile?.passed_submissions ?? submissions.filter((s) => s.passed).length;
  const passRate =
    totalSubmissions > 0
      ? Math.round((passedSubmissions / totalSubmissions) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <BackButton onBack={onBack} label={backLabel} />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tasks Completed (✓)
            </span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-3">
            {tasksCompleted}
          </p>
          <p className="text-xs text-emerald-400 mt-1">
            Auto-ticked at 80%+ &amp; 0 errors
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Submissions Graded
            </span>
            <div className="p-2 rounded-lg bg-sky-500/10 text-sky-400">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-3">
            {totalSubmissions}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {passedSubmissions} passed attempts
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Pass Rate %
            </span>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-extrabold text-white mt-3">{passRate}%</p>
          <p className="text-xs text-slate-400 mt-1">
            Ranked on Friends Leaderboard
          </p>
        </div>
      </div>

      {/* Shared Friends Leaderboard */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-emerald-400" />
            <div>
              <h2 className="text-base font-semibold text-white">
                Friends Leaderboard
              </h2>
              <p className="text-xs text-slate-400">
                Ranked by Tasks Done (✓) and Pass Rate %
              </p>
            </div>
          </div>

          <button
            onClick={onRefresh}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
            />
            Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-950/70 text-slate-400 text-xs border-b border-slate-800">
                <th className="py-3 px-5 font-semibold w-16">Rank</th>
                <th className="py-3 px-5 font-semibold">Friend</th>
                <th className="py-3 px-5 font-semibold text-right">
                  Tasks Done (✓)
                </th>
                <th className="py-3 px-5 font-semibold text-right">
                  Graded
                </th>
                <th className="py-3 px-5 font-semibold text-right">
                  Pass Rate %
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {leaderboard.map((row, idx) => {
                const isMe = row.id === profile?.id;
                const rate = row.total_submissions
                  ? Math.round(
                      (row.passed_submissions / row.total_submissions) * 100
                    )
                  : 0;
                return (
                  <tr
                    key={row.id}
                    className={
                      isMe
                        ? 'bg-emerald-500/10'
                        : 'hover:bg-slate-800/40 transition-colors'
                    }
                  >
                    <td className="py-3.5 px-5 font-bold">
                      <span
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs ${
                          idx === 0
                            ? 'bg-emerald-500 text-slate-950'
                            : idx === 1
                            ? 'bg-slate-700 text-white'
                            : idx === 2
                            ? 'bg-slate-800 text-emerald-300 border border-emerald-500/30'
                            : 'text-slate-400'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar
                          displayName={row.display_name}
                          avatarUrl={isMe ? profile?.avatar_url : row.avatar_url}
                          size="xs"
                        />
                        <span className="font-semibold text-white">
                          {row.display_name}
                        </span>
                        {isMe && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            You
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-right font-bold text-emerald-400">
                      {row.tasks_completed} ✓
                    </td>
                    <td className="py-3.5 px-5 text-right text-slate-300">
                      {row.total_submissions}
                    </td>
                    <td className="py-3.5 px-5 text-right font-semibold text-slate-200">
                      {rate}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Personal Submission History */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center gap-2.5">
          <History className="w-5 h-5 text-emerald-400" />
          <div>
            <h2 className="text-base font-semibold text-white">
              Personal Submission History
            </h2>
            <p className="text-xs text-slate-400">
              Your graded .xlsx workbook uploads
            </p>
          </div>
        </div>

        {submissions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No graded submissions yet. Upload your first completed .xlsx file in the Auto-Grader tab!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950/70 text-slate-400 border-b border-slate-800">
                  <th className="py-3 px-5 font-semibold">Time</th>
                  <th className="py-3 px-5 font-semibold">Task Title</th>
                  <th className="py-3 px-5 font-semibold">File Name</th>
                  <th className="py-3 px-5 font-semibold text-right">Score %</th>
                  <th className="py-3 px-5 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {submissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-800/30">
                    <td className="py-3 px-5 text-slate-400 whitespace-nowrap">
                      {formatTime(sub.created_at)}
                    </td>
                    <td className="py-3 px-5 font-medium text-slate-200">
                      {sub.task_title}
                    </td>
                    <td className="py-3 px-5 font-mono text-slate-400">
                      {sub.file_name}
                    </td>
                    <td className="py-3 px-5 text-right font-bold text-slate-100">
                      {sub.score}%
                    </td>
                    <td className="py-3 px-5 text-right">
                      {sub.passed ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold">
                          <CheckCircle2 className="w-3 h-3" />
                          Done ✓
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 font-semibold">
                          <XCircle className="w-3 h-3" />
                          Needs Fix
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
