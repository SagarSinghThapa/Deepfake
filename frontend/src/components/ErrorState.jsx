import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="rounded-2xl bg-rose-950/20 border border-rose-900/40 p-5 flex items-start justify-between gap-4 text-left animate-fade-in">
      <div className="flex items-start space-x-3">
        <div className="p-2 rounded-xl bg-rose-900/30 text-rose-400 shrink-0 mt-0.5 border border-rose-800/40">
          <AlertCircle className="w-5 h-5" />
        </div>
        <div>
          <h5 className="text-sm font-semibold text-rose-200">Operation Error</h5>
          <p className="text-xs text-rose-300/90 mt-1 leading-relaxed">{message}</p>
        </div>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-200 bg-rose-900/40 hover:bg-rose-900/70 border border-rose-700/50 transition-colors shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
}
