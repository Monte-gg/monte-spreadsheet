import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function BackButton({ onBack, label = 'Back' }) {
  if (!onBack) return null;
  return (
    <div className="mb-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5 text-emerald-400" />
        <span>{label}</span>
      </button>
    </div>
  );
}
