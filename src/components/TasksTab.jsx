import React, { useState } from 'react';
import {
  Plus,
  Play,
  CheckCircle2,
  Clock,
  Sparkles,
  FileSpreadsheet,
} from 'lucide-react';
import { TEMPLATES } from '../lib/taskGenerator';

const TIER_STYLES = {
  Beginner: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Intermediate: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Pro: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

export default function TasksTab({
  tasks,
  userTaskMap,
  onStartTask,
  onGenerateNewTask,
  onOpenMyTasks,
  generating,
}) {
  const [tierFilter, setTierFilter] = useState('All');
  const [selectedTemplate, setSelectedTemplate] = useState('random');

  const filteredTasks =
    tierFilter === 'All'
      ? tasks
      : tasks.filter((t) => t.tier === tierFilter);

  return (
    <div className="space-y-6">
      {/* Header + On-Demand Task Generator */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-900/70 border border-slate-800 rounded-2xl p-5">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            Excel Practice Tasks
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Pick any randomized task below to add it straight to My Tasks, or generate a fresh one on demand.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            aria-label="Choose template for new task"
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 text-sm focus:outline-none focus:border-emerald-500"
          >
            <option value="random">Any Template (Random)</option>
            {TEMPLATES.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                [{tpl.tier}] {tpl.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => onGenerateNewTask(selectedTemplate)}
            disabled={generating}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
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
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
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
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredTasks.map((task) => {
          const userTask = userTaskMap[task.id];
          const isDone = userTask?.status === 'done';
          const isInProgress = userTask?.status === 'in_progress';

          return (
            <div
              key={task.id}
              className={`rounded-2xl bg-slate-900 border p-5 flex flex-col justify-between transition-all ${
                isDone
                  ? 'border-emerald-500/40 bg-emerald-950/10'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                      TIER_STYLES[task.tier] || TIER_STYLES.Beginner
                    }`}
                  >
                    {task.tier}
                  </span>

                  {isDone ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      Done ✓
                    </span>
                  ) : isInProgress ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-400">
                      <Clock className="w-3.5 h-3.5" />
                      In My Tasks
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      {task.grading_spec?.expectedCells?.length || 0} cells
                    </span>
                  )}
                </div>

                <h3 className="text-base font-semibold text-white mb-2">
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

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                {userTask ? (
                  <button
                    onClick={onOpenMyTasks}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium text-sm transition-colors cursor-pointer"
                  >
                    {isDone ? 'View in My Tasks ✓' : 'Open in My Tasks'}
                  </button>
                ) : (
                  <button
                    onClick={() => onStartTask(task)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    Start Task
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
