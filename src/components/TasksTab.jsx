import React, { useState, useEffect } from 'react';
import {
  Plus,
  Play,
  CheckCircle2,
  Clock,
  Sparkles,
  FileSpreadsheet,
  BookOpen,
  FileText,
  Download,
  Layers,
  XCircle,
} from 'lucide-react';
import { TEMPLATES } from '../lib/taskGenerator';
import { downloadStarterWorkbook } from '../lib/xlsxExporter';
import { downloadTaskGuidePdf } from '../lib/pdfExporter';

const TIER_STYLES = {
  Beginner: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Intermediate: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Pro: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

export default function TasksTab({
  tasks,
  userTaskMap,
  initialTierFilter,
  onClearTierFilter,
  onStartTask,
  onCancelTask,
  onGenerateNewTask,
  onOpenMyTasks,
  onViewGuide,
  generating,
}) {
  const [tierFilter, setTierFilter] = useState(initialTierFilter || 'All');
  const [selectedTemplate, setSelectedTemplate] = useState('random');
  const [confirmCancelId, setConfirmCancelId] = useState(null);

  useEffect(() => {
    if (initialTierFilter) {
      setTierFilter(initialTierFilter);
      onClearTierFilter?.();
    }
  }, [initialTierFilter, onClearTierFilter]);

  const filteredTasks =
    tierFilter === 'All'
      ? tasks
      : tasks.filter((t) => t.tier === tierFilter);

  return (
    <div className="space-y-6">
      {/* Header + On-Demand Task Generator */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-900/70 border border-slate-800 rounded-2xl p-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5 tracking-tight">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            Excel Practice Tasks
          </h1>
          <p className="text-sm text-slate-400">
            Every task includes a styled .xlsx starter workbook, a 2-page PDF guide, and instant Auto-Grader feedback.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            aria-label="Choose template for new task"
            className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 text-sm focus:outline-none focus:border-emerald-500 max-w-full"
          >
            <option value="random">Any Template (Random)</option>
            {TEMPLATES.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                [{tpl.tier}{tpl.multiTab ? ' • Multi-Tab' : ''}] {tpl.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => onGenerateNewTask(selectedTemplate)}
            disabled={generating}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            {generating ? 'Generating...' : 'New Task'}
          </button>
        </div>
      </div>

      {/* Tier Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Beginner', 'Intermediate', 'Pro'].map((tier) => (
            <button
              key={tier}
              onClick={() => setTierFilter(tier)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                tierFilter === tier
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-400">
          Showing {filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'}
        </span>
      </div>

      {/* Task Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredTasks.map((task) => {
          const userTask = userTaskMap[task.id];
          const isDone = userTask?.status === 'done';
          const isInProgress = userTask?.status === 'in_progress';
          const isMultiTab = (task.grading_spec?.sheetNames?.length || 1) > 1;
          const isConfirmingCancel = confirmCancelId === task.id;

          return (
            <div
              key={task.id}
              className={`rounded-2xl bg-slate-900 border p-6 flex flex-col justify-between transition-all ${
                isDone
                  ? 'border-emerald-500/40 bg-emerald-950/10'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                        TIER_STYLES[task.tier] || TIER_STYLES.Beginner
                      }`}
                    >
                      {task.tier}
                    </span>
                    {isMultiTab && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                        <Layers className="w-3 h-3" />
                        Multi-Tab
                      </span>
                    )}
                  </div>

                  {isDone ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                      Done ✓
                    </span>
                  ) : isInProgress ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-400 shrink-0">
                      <Clock className="w-3.5 h-3.5" />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 shrink-0">
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      {task.grading_spec?.expectedCells?.length || 0} cells
                    </span>
                  )}
                </div>

                <h3 className="text-base font-semibold text-white leading-snug mb-2">
                  {task.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  {task.description}
                </p>

                <div className="flex flex-wrap gap-1.5 mb-5">
                  {(task.required_functions || []).map((fn) => (
                    <span
                      key={fn}
                      className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-emerald-300"
                    >
                      {fn}()
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
                {/* Clean 2x2 Button Grid — No Truncation */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onViewGuide(task)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>View Guide</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => downloadTaskGuidePdf(task)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <FileText className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>PDF Guide</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => downloadStarterWorkbook(task)}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>.xlsx File</span>
                  </button>

                  {userTask ? (
                    <button
                      type="button"
                      onClick={onOpenMyTasks}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>{isDone ? 'My Tasks ✓' : 'Open Task'}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onStartTask(task)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                      <span>Start Task</span>
                    </button>
                  )}
                </div>

                {/* Subtle Cancel Task option on active started tasks */}
                {isInProgress && !isConfirmingCancel && (
                  <button
                    type="button"
                    onClick={() => setConfirmCancelId(task.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-500/30 text-rose-300 hover:bg-rose-500/10 text-xs font-medium transition-colors cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Cancel Task
                  </button>
                )}

                {isInProgress && isConfirmingCancel && (
                  <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/30 space-y-2">
                    <p className="text-[11px] text-rose-200 leading-relaxed">
                      Cancel this task and pick another? Your completed task count stays safe.
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmCancelId(null);
                          onCancelTask(task);
                        }}
                        className="flex-1 py-1.5 px-2.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
                      >
                        Yes, Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmCancelId(null)}
                        className="flex-1 py-1.5 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs transition-colors cursor-pointer"
                      >
                        Keep Task
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
