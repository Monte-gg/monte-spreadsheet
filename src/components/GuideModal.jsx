import React, { useState, useEffect } from 'react';
import {
  X,
  FileText,
  Download,
  FileSpreadsheet,
  Eye,
  EyeOff,
  Keyboard,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import { getTaskGuide } from '../lib/taskGenerator';
import { downloadTaskGuidePdf } from '../lib/pdfExporter';
import { downloadStarterWorkbook } from '../lib/xlsxExporter';

const TIER_STYLES = {
  Beginner: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Intermediate: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Pro: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

export default function GuideModal({ task, onClose }) {
  const [showQuickCheck, setShowQuickCheck] = useState(false);

  useEffect(() => {
    setShowQuickCheck(false);
  }, [task?.id]);

  useEffect(() => {
    if (!task) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [task, onClose]);

  if (!task) return null;

  const guide = getTaskGuide(task);
  const isMultiTab = (task.grading_spec?.sheetNames?.length || 1) > 1;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Step-by-step guide for ${task.title}`}
    >
      <div
        className="w-full max-w-2xl bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex items-start justify-between gap-4 bg-slate-950/70">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                  TIER_STYLES[task.tier] || TIER_STYLES.Beginner
                }`}
              >
                {task.tier}
              </span>
              {isMultiTab && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                  <Layers className="w-3 h-3" />
                  Multi-Tab Workbook
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold text-white leading-snug">
              {task.title}
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              {guide.overview}
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close guide"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Bar */}
        <div className="px-6 py-3 border-b border-slate-800 bg-slate-900 flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => downloadTaskGuidePdf(task)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition-colors cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            Download 2-Page PDF
          </button>
          <button
            onClick={() => downloadStarterWorkbook(task)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-medium text-xs transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            Download .xlsx Starter
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Workbook Tabs & Required Functions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                Workbook Tabs
              </p>
              <ul className="space-y-1.5">
                {(guide.tabs || []).map((t) => (
                  <li key={t.name} className="text-xs text-slate-300">
                    <span className="font-mono font-semibold text-emerald-300">
                      {t.name}
                    </span>
                    <span className="text-slate-500"> — {t.purpose}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Required Functions
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(task.required_functions || []).map((fn) => (
                  <span
                    key={fn}
                    className="font-mono text-xs px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-emerald-300"
                  >
                    {fn}()
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Numbered Step-by-Step Instructions */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">
              Step-by-Step Guide (WPS Spreadsheets &amp; Excel)
            </h3>

            {(guide.steps || []).map((s) => (
              <div
                key={s.step}
                className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center shrink-0">
                      {s.step}
                    </span>
                    <h4 className="text-sm font-semibold text-white">
                      {s.title}
                    </h4>
                  </div>
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 shrink-0">
                    {s.tab} • {s.targetRange}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed pl-8">
                  {s.instruction}
                </p>

                <div className="pl-8">
                  <div className="font-mono text-[11px] px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-emerald-300 overflow-x-auto">
                    {s.formulaHint}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* WPS & Excel Shortcuts */}
          <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-300 mb-3 flex items-center gap-1.5">
              <Keyboard className="w-4 h-4" />
              WPS Spreadsheets &amp; Excel Shortcuts
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(guide.wpsShortcuts || []).map((sc) => (
                <div
                  key={sc.keys}
                  className="flex items-start gap-2 text-xs text-slate-300"
                >
                  <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-white shrink-0">
                    {sc.keys}
                  </kbd>
                  <span className="text-slate-400">{sc.desc}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Collapsible Quick Check Answers */}
          <div className="rounded-xl bg-emerald-950/20 border border-emerald-500/30 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowQuickCheck((v) => !v)}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-emerald-500/10 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-semibold text-white">
                  Quick Check Totals
                </span>
                <span className="text-xs text-slate-400">
                  (Synced to this task&apos;s randomized numbers)
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                {showQuickCheck ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" /> Hide Quick Check
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" /> Show Quick Check
                  </>
                )}
              </span>
            </button>

            {showQuickCheck && (
              <div className="px-4 pb-4 border-t border-emerald-500/20 pt-3">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-800">
                      <th className="pb-2 font-semibold">Metric</th>
                      <th className="pb-2 font-semibold">Cell</th>
                      <th className="pb-2 font-semibold text-right">
                        Expected Answer
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {(guide.quickCheck || []).map((q, idx) => (
                      <tr key={idx}>
                        <td className="py-2 text-slate-200">{q.label}</td>
                        <td className="py-2 font-mono text-slate-400">
                          {q.sheet}!{q.cell}
                        </td>
                        <td className="py-2 font-mono font-bold text-emerald-300 text-right">
                          {q.formatted}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
