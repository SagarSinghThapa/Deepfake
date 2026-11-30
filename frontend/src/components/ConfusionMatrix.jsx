import React from 'react';
import { HelpCircle } from 'lucide-react';

export default function ConfusionMatrix({ matrixData }) {
  if (!matrixData) return null;

  const { tn, fp, fn, tp } = matrixData;
  const total = tn + fp + fn + tp;

  return (
    <div className="rounded-2xl bg-slate-900/60 border border-slate-800/80 p-6 flex flex-col justify-between">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h3 className="text-base font-semibold text-slate-100">Confusion Matrix</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            2×2 contingency table of actual vs. predicted classifications
          </p>
        </div>
        <span className="text-xs font-mono text-slate-400 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700/50">
          N = {total}
        </span>
      </div>

      {/* 2x2 Matrix Grid */}
      <div className="mt-6 flex flex-col items-center">
        {/* Top Header: Predicted */}
        <div className="text-center mb-2">
          <span className="text-xs uppercase tracking-wider font-semibold text-indigo-400">
            Predicted Class
          </span>
        </div>

        <div className="grid grid-cols-[100px_1fr_1fr] gap-2 w-full max-w-md">
          {/* Header Row */}
          <div />
          <div className="text-center py-1.5 px-2 text-xs font-semibold text-slate-300 rounded bg-slate-800/50">
            Predicted REAL
          </div>
          <div className="text-center py-1.5 px-2 text-xs font-semibold text-slate-300 rounded bg-slate-800/50">
            Predicted AI
          </div>

          {/* Row 1: Actual REAL */}
          <div className="flex items-center justify-end pr-3 text-xs font-semibold text-slate-300 text-right">
            Actual REAL
          </div>
          <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-800/40 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-bold font-mono text-emerald-400">{tn}</span>
            <span className="text-[11px] font-medium text-emerald-500/90 mt-1">
              True Negative (TN)
            </span>
          </div>
          <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-bold font-mono text-slate-300">{fp}</span>
            <span className="text-[11px] font-medium text-slate-400 mt-1">
              False Positive (FP)
            </span>
          </div>

          {/* Row 2: Actual AI */}
          <div className="flex items-center justify-end pr-3 text-xs font-semibold text-slate-300 text-right">
            Actual AI
          </div>
          <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-bold font-mono text-slate-300">{fn}</span>
            <span className="text-[11px] font-medium text-slate-400 mt-1">
              False Negative (FN)
            </span>
          </div>
          <div className="p-4 rounded-xl bg-indigo-950/20 border border-indigo-800/40 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-bold font-mono text-indigo-400">{tp}</span>
            <span className="text-[11px] font-medium text-indigo-400/90 mt-1">
              True Positive (TP)
            </span>
          </div>
        </div>
      </div>

      {/* Formula Explanations */}
      <div className="mt-6 pt-4 border-t border-slate-800/80 grid grid-cols-2 gap-3 text-[11px] text-slate-400">
        <div>
          <span className="font-semibold text-slate-300">Accuracy:</span> (TP + TN) / Total
        </div>
        <div>
          <span className="font-semibold text-slate-300">Precision:</span> TP / (TP + FP)
        </div>
        <div>
          <span className="font-semibold text-slate-300">Recall:</span> TP / (TP + FN)
        </div>
        <div>
          <span className="font-semibold text-slate-300">F1 Score:</span> 2 × (P × R) / (P + R)
        </div>
      </div>
    </div>
  );
}
