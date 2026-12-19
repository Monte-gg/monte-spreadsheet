import React, { useState } from 'react';
import {
  Download,
  Upload,
  CheckCircle2,
  Clock,
  ClipboardList,
  ArrowRight,
  BookOpen,
  FileText,
  Layers,
  XCircle,
  Sparkles,
} from 'lucide-react';
import { downloadStarterWorkbook } from '../lib/xlsxExporter';
import { downloadTaskGuidePdf } from '../lib/pdfExporter';
import BackButton from './BackButton';

const TIER_STYLES = {
  Beginner: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Intermediate: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Pro: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

export default function MyTasksTab({
  tasks,
  userTasks,
  onGradeTask,
  onCancelTask,
  onPickEasierTask,
  onGenerateAnotherTask,
  onBrowseTasks,
  onViewGuide,
  onBack,
  backLabel,
}) {
  const [filter, setFilter] = useState('all'); // 'all' | 'active' | 'done'
  const [confirmCancelId, setConfirmCancelId] = useState(null);
  const [cancelledTaskTitle, setCancelledTaskTitle] = useState('');

  const taskById = Object.fromEntries(tasks.map((t) => [t.id, t]));
  const items = userTasks
    .map((ut) => ({ ...ut, task: taskById[ut.task_id] }))
    .filter((item) => Boolean(item.task));

  const activeItems = items.filter((i) => i.status !== 'done');
  const doneItems = items.filter((i) => i.status === 'done');

  const visibleItems =
    filter === 'active'
      ? activeItems
      : filter === 'done'
      ? doneItems
      : items;

  async function handleConfirmCancel(task) {
    setConfirmCancelId(null);
    await onCancelTask(task);
    setCancelledTaskTitle(task.title);
  }

  return (
    <div className="space-y-6">
      <BackButton onBack={onBack} label={backLabel} />

      {/* Post-Cancel Helpful Recovery Banner */}
      {cancelledTaskTitle && (
        <div className="rounded-2xl bg-slate-900 border border-emerald-500/30 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">
                Removed &ldquo;{cancelledTaskTitle}&rdquo; from My Tasks
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Your completed task count stays safe. Pick a Beginner task or generate a fresh challenge below.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setCancelledTaskTitle('');
                onPickEasierTask();
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
            >
              Pick an Easier Task
            </button>
            <button
              type="button"
              onClick={() => {
                setCancelledTaskTitle('');
                onGenerateAnotherTask();
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium text-xs transition-colors cursor-pointer"
            >
              Generate Another Task
            </button>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 flex items-center justify-center mx-auto mb-4">
            <ClipboardList className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-semibold text-white mb-2">
            No tasks in your queue yet
          </h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
            Head over to the Tasks section and click <strong>Start Task</strong> on any
            Excel challenge to download its styled .xlsx workbook and 2-page PDF guide.
          </p>
          <button
            onClick={onBrowseTasks}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
          >
            Browse Tasks
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                My Tasks
              </h1>
              <p className="text-sm text-slate-400 mt-0.5">
                View the step-by-step guide, download the PDF or .xlsx starter, and upload in Auto-Grader.
              </p>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800 self-start">
              {[
                { id: 'all', label: `All (${items.length})` },
                { id: 'active', label: `Active (${activeItems.length})` },
                { id: 'done', label: `Done ✓ (${doneItems.length})` },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    filter === f.id
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {visibleItems.map((item) => {
              const { task } = item;
              const isDone = item.status === 'done';
              const isMultiTab = (task.grading_spec?.sheetNames?.length || 1) > 1;
              const isConfirming = confirmCancelId === task.id;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl bg-slate-900 border p-6 flex flex-col gap-4 transition-all ${
                    isDone
                      ? 'border-emerald-500/40 bg-emerald-950/10'
                      : 'border-slate-800'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                          TIER_STYLES[task.tier] || TIER_STYLES.Beginner
                        }`}
                      >
                        {task.tier}
                      </span>

                      {isMultiTab && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                          <Layers className="w-3 h-3" />
                          Multi-Tab
                        </span>
                      )}

                      {isDone ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Done ✓
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-slate-300 border border-slate-700">
                          <Clock className="w-3.5 h-3.5 text-sky-400" />
                          In Progress
                        </span>
                      )}

                      {item.best_score > 0 && (
                        <span className="text-xs font-medium text-slate-400">
                          Best Score:{' '}
                          <strong className="text-slate-200">{item.best_score}%</strong>
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-semibold text-white">
                      {task.title}
                    </h3>
                    <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
                      {task.description}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(task.required_functions || []).map((fn) => (
                        <span
                          key={fn}
                          className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-emerald-300"
                        >
                          {fn}()
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Cancel Confirmation Box */}
                  {isConfirming && !isDone && (
                    <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-xs text-rose-200">
                        <strong>Cancel this task and pick another?</strong> Your completed task count stays safe.
                      </p>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleConfirmCancel(task)}
                          className="px-3.5 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
                        >
                          Confirm Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(null)}
                          className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs transition-colors cursor-pointer"
                        >
                          Keep Task
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Clean Action Row */}
                  <div className="pt-3.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onViewGuide(task)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-100 font-medium text-xs transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-emerald-400" />
                        View Guide
                      </button>

                      <button
                        type="button"
                        onClick={() => downloadTaskGuidePdf(task)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-100 font-medium text-xs transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <FileText className="w-3.5 h-3.5 text-emerald-400" />
                        PDF Guide
                      </button>

                      <button
                        type="button"
                        onClick={() => downloadStarterWorkbook(task)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-medium text-xs transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-400" />
                        .xlsx File
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {!isDone && !isConfirming && (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(task.id)}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-500/40 text-rose-300 hover:bg-rose-500/10 font-medium text-xs transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Cancel Task
                        </button>
                      )}

                      <button
                        onClick={() => onGradeTask(task.id)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        {isDone ? 'Re-Grade .xlsx' : 'Upload & Grade'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
