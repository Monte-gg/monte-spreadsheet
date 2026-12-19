import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Download,
  Sparkles,
  ArrowRight,
  FileSpreadsheet,
  Eye,
  EyeOff,
  BookOpen,
  FileText,
} from 'lucide-react';
import { gradeWorkbookBuffer } from '../lib/autoGrader';
import { downloadStarterWorkbook } from '../lib/xlsxExporter';
import { downloadTaskGuidePdf } from '../lib/pdfExporter';
import BackButton from './BackButton';

export default function AutoGraderTab({
  tasks,
  userTaskMap,
  selectedTaskId,
  onSelectTaskId,
  onSubmissionGraded,
  onStartNextTask,
  onChooseAnother,
  onViewGuide,
  onBack,
  backLabel,
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [grading, setGrading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [nextTaskBanner, setNextTaskBanner] = useState(null);
  const [showHints, setShowHints] = useState(false);

  const selectedTask =
    tasks.find((t) => t.id === selectedTaskId) || tasks[0] || null;

  // Sort dropdown: user's active tasks first, then other tasks
  const sortedTasks = [...tasks].sort((a, b) => {
    const aStarted = Boolean(userTaskMap[a.id]);
    const bStarted = Boolean(userTaskMap[b.id]);
    if (aStarted !== bStarted) return aStarted ? -1 : 1;
    return 0;
  });

  async function processFile(file) {
    if (!file || !selectedTask) return;
    if (!file.name.toLowerCase().endsWith('.xlsx')) {
      setError('Please upload a valid .xlsx Excel workbook.');
      return;
    }

    setError('');
    setGrading(true);
    setNextTaskBanner(null);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const gradeResult = gradeWorkbookBuffer(
        arrayBuffer,
        selectedTask,
        file.name
      );
      setResult(gradeResult);

      const { generatedNextTask } = await onSubmissionGraded(
        selectedTask,
        gradeResult
      );
      if (generatedNextTask) {
        setNextTaskBanner(generatedNextTask);
      }
    } catch (err) {
      setError(
        err?.message ||
          'Could not parse this .xlsx file. Make sure it is a standard Excel workbook.'
      );
    } finally {
      setGrading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }

  return (
    <div className="space-y-6">
      <BackButton onBack={onBack} label={backLabel} />

      {/* Task Picker & Upload Zone */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              1. Select Task to Grade
            </label>
            <select
              value={selectedTask?.id || ''}
              onChange={(e) => {
                onSelectTaskId(e.target.value);
                setResult(null);
                setNextTaskBanner(null);
                setError('');
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-emerald-500"
            >
              {sortedTasks.map((t) => {
                const ut = userTaskMap[t.id];
                const prefix =
                  ut?.status === 'done'
                    ? '✓ '
                    : ut?.status === 'in_progress'
                    ? '● '
                    : '';
                return (
                  <option key={t.id} value={t.id}>
                    {prefix}[{t.tier}] {t.title}
                  </option>
                );
              })}
            </select>
          </div>

          {selectedTask && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onViewGuide(selectedTask)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-emerald-400" />
                View Guide
              </button>
              <button
                type="button"
                onClick={() => downloadTaskGuidePdf(selectedTask)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileText className="w-4 h-4 text-emerald-400" />
                PDF Guide
              </button>
              <button
                type="button"
                onClick={() => downloadStarterWorkbook(selectedTask)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                .xlsx File
              </button>
            </div>
          )}
        </div>

        {selectedTask && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span>Target tab(s):</span>
            {(selectedTask.grading_spec.sheetNames || [selectedTask.grading_spec.sheetName]).map((tabName) => (
              <span
                key={tabName}
                className="font-mono px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-slate-200"
              >
                {tabName}
              </span>
            ))}
            <span className="ml-2">Required functions:</span>
            {selectedTask.required_functions.map((fn) => (
              <span
                key={fn}
                className="font-mono px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-emerald-300"
              >
                {fn}()
              </span>
            ))}
          </div>
        )}

        {/* Drag & Drop Uploader */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`rounded-2xl border-2 border-dashed p-10 text-center transition-all cursor-pointer ${
            isDragging
              ? 'border-emerald-400 bg-emerald-500/10'
              : 'border-slate-700 hover:border-emerald-500/60 bg-slate-950/60'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) processFile(file);
            }}
          />

          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 flex items-center justify-center mx-auto mb-3">
            <UploadCloud className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-white">
            {grading
              ? 'Analyzing formulas and cached values...'
              : 'Drop your completed .xlsx workbook here, or click to browse'}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Checks live formulas (cell.f), required functions, zero Excel errors, and exact values.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Endless Task Generation Banner on Pass (80%+ & 0 errors) */}
      {nextTaskBanner && (
        <div className="rounded-2xl bg-gradient-to-r from-emerald-950/90 via-slate-900 to-emerald-950/60 border border-emerald-500/40 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-300 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-emerald-300">
                Task Marked Done ✓ — Fresh {nextTaskBanner.tier} Task Ready!
              </p>
              <p className="text-xs text-slate-300 mt-1">
                We generated a brand-new randomized workbook:{' '}
                <strong className="text-white">{nextTaskBanner.title}</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => {
                onStartNextTask(nextTaskBanner);
                setResult(null);
                setNextTaskBanner(null);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
            >
              Start Next Task
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                onChooseAnother();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium text-sm transition-colors cursor-pointer"
            >
              Choose Another
            </button>
          </div>
        </div>
      )}

      {/* Grading Results Panel */}
      {result && (
        <div className="space-y-5">
          {/* Summary Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div
              className={`rounded-2xl border p-5 ${
                result.passed
                  ? 'bg-emerald-950/25 border-emerald-500/40'
                  : 'bg-slate-900 border-slate-800'
              }`}
            >
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                Accuracy Score
              </p>
              <div className="mt-2 flex items-baseline gap-3">
                <span
                  className={`text-4xl font-extrabold ${
                    result.passed ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {result.score}%
                </span>
                <span className="text-xs text-slate-400">
                  ({result.passedCount}/{result.totalCells} cells passed)
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-2">
                {result.summaryMessage}
              </p>
            </div>

            {/* Formula Errors Card */}
            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                Sheet Formula Errors
              </p>
              <div className="mt-2 flex items-center gap-2">
                {result.formulaErrors.length === 0 ? (
                  <>
                    <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                    <span className="text-xl font-bold text-emerald-400">
                      0 Errors
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-6 h-6 text-rose-400" />
                    <span className="text-xl font-bold text-rose-400">
                      {result.formulaErrors.length} Found
                    </span>
                  </>
                )}
              </div>
              {result.formulaErrors.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {result.formulaErrors.slice(0, 6).map((err, i) => (
                    <span
                      key={i}
                      className="font-mono text-[11px] px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30"
                    >
                      {err.cell}: {err.error}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 mt-2">
                  No #REF!, #NAME?, #VALUE!, #DIV/0!, or #N/A errors anywhere on {result.sheetName}.
                </p>
              )}
            </div>

            {/* Required Functions Card */}
            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
                Required Functions Used
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {result.functionChecks.map((fc) => (
                  <span
                    key={fc.fn}
                    className={`inline-flex items-center gap-1 font-mono text-xs px-2.5 py-1 rounded-lg border ${
                      fc.used
                        ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                        : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                    }`}
                  >
                    {fc.used ? '✓' : '✕'} {fc.fn}()
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-400 mt-3 flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span className="truncate">{result.fileName}</span>
              </p>
            </div>
          </div>

          {/* Cell-by-Cell Pass/Fix Diagnostic Table */}
          <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Cell-by-Cell Pass / Fix Diagnostics
                </h2>
                <p className="text-xs text-slate-400">
                  Every required cell is checked for a live formula, required function, and matching cached value.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowHints((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
              >
                {showHints ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" /> Hide Formula Hints
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" /> Show Formula Hints
                  </>
                )}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950/70 text-slate-400 border-b border-slate-800">
                    <th className="py-3 px-4 font-semibold">Cell</th>
                    <th className="py-3 px-4 font-semibold">Metric</th>
                    <th className="py-3 px-4 font-semibold">Your Formula</th>
                    <th className="py-3 px-4 font-semibold">Your Value</th>
                    <th className="py-3 px-4 font-semibold">Expected</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold">Diagnostic</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {result.diagnostics.map((row) => (
                    <tr
                      key={row.cell}
                      className={
                        row.status === 'PASS'
                          ? 'hover:bg-slate-800/30'
                          : 'bg-rose-950/15 hover:bg-rose-950/25'
                      }
                    >
                      <td className="py-3 px-4 font-mono font-bold text-slate-200">
                        {row.cell}
                      </td>
                      <td className="py-3 px-4 text-slate-300">{row.label}</td>
                      <td className="py-3 px-4 font-mono text-slate-300 max-w-[220px] truncate">
                        {row.formula}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-200">
                        {row.actual}
                      </td>
                      <td className="py-3 px-4 font-mono text-emerald-300">
                        {row.expected}
                      </td>
                      <td className="py-3 px-4">
                        {row.status === 'PASS' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-semibold">
                            <CheckCircle2 className="w-3 h-3" />
                            PASS
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 font-semibold">
                            <XCircle className="w-3 h-3" />
                            FIX
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-400">
                        <div>{row.issue}</div>
                        {showHints && row.status === 'FIX' && row.hint && (
                          <div className="mt-1 font-mono text-[11px] text-emerald-400">
                            Hint: {row.hint}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
