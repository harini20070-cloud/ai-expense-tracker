import React from 'react';
import { Plus, Receipt } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Receipt,
  title = 'No records found',
  description = 'Start tracking by logging your first expense or updating your search filters.',
  actionLabel,
  onAction
}) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-white/60 backdrop-blur-sm rounded-2xl border border-dashed border-slate-300 my-4">
      <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl mb-3 shadow-inner">
        <Icon className="w-8 h-8" />
      </div>
      <h4 className="text-base font-bold text-slate-800">{title}</h4>
      <p className="text-xs text-slate-500 max-w-sm mt-1 mb-4 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 active:bg-brand-800 rounded-xl transition-all shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          {actionLabel}
        </button>
      )}
    </div>
  );
}
