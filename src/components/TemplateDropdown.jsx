import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Sparkles, Layers } from 'lucide-react';
import { TEMPLATES } from '../lib/taskGenerator';

const TIER_BADGES = {
  Beginner: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  Intermediate: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  Pro: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};

export default function TemplateDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    function onOutsideClick(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    }
    function onKeyDown(e) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onOutsideClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onOutsideClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const selectedTemplate = TEMPLATES.find((t) => t.id === value);

  return (
    <div className="relative w-full sm:w-auto" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="w-full sm:w-72 flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 hover:border-emerald-500/60 text-slate-200 text-sm transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2 min-w-0">
          {selectedTemplate ? (
            <>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${
                  TIER_BADGES[selectedTemplate.tier] || TIER_BADGES.Beginner
                }`}
              >
                {selectedTemplate.tier}
              </span>
              <span className="truncate font-medium">
                {selectedTemplate.name}
              </span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="truncate font-medium">Any Template (Random)</span>
            </>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute right-0 left-0 sm:left-auto mt-2 sm:w-96 max-h-80 overflow-y-auto rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl z-40 p-1.5 space-y-1"
        >
          {/* Random Option */}
          <button
            type="button"
            role="option"
            aria-selected={value === 'random'}
            onClick={() => {
              onChange('random');
              setOpen(false);
            }}
            className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
              value === 'random'
                ? 'bg-emerald-500/15 border border-emerald-500/30'
                : 'hover:bg-slate-800/80 border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">
                  Any Template (Random)
                </p>
                <p className="text-[11px] text-slate-400">
                  Surprise challenge from all 5 Kenyan templates
                </p>
              </div>
            </div>
            {value === 'random' && (
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
          </button>

          <div className="my-1 border-t border-slate-800" />

          {TEMPLATES.map((tpl) => {
            const isSelected = value === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(tpl.id);
                  setOpen(false);
                }}
                className={`w-full flex items-start justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-500/15 border border-emerald-500/30'
                    : 'hover:bg-slate-800/80 border border-transparent'
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                        TIER_BADGES[tpl.tier] || TIER_BADGES.Beginner
                      }`}
                    >
                      {tpl.tier}
                    </span>
                    {tpl.multiTab && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                        <Layers className="w-2.5 h-2.5" />
                        Multi-Tab
                      </span>
                    )}
                    <span className="text-[10px] text-slate-400">
                      {tpl.rowCount} rows
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-white leading-snug">
                    {tpl.name}
                  </p>
                </div>

                {isSelected && (
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
