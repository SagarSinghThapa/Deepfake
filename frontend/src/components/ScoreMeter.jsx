import React from 'react';

export default function ScoreMeter({ score, threshold = 0.5 }) {
  // score is between 0.0 and 1.0
  const clampedScore = Math.max(0, Math.min(1, score));
  const percent = (clampedScore * 100).toFixed(1);
  const isAi = clampedScore >= threshold;

  return (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-400 font-medium">Model score</span>
        <span className="font-mono text-sm font-bold text-slate-100">
          {score.toFixed(4)}
        </span>
      </div>

      {/* Meter Bar */}
      <div className="relative h-3 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800 p-0.5">
        {/* Threshold indicator line at 50% */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-slate-600 z-10"
          style={{ left: `${threshold * 100}%` }}
          title={`Classification threshold (${threshold})`}
        />

        {/* Filled bar */}
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${
            isAi
              ? 'bg-gradient-to-r from-amber-500 to-rose-500'
              : 'bg-gradient-to-r from-emerald-500 to-teal-400'
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Scale markers */}
      <div className="flex justify-between text-[11px] text-slate-500 font-mono">
        <span>0.0 (Likely Real)</span>
        <span className="text-slate-400">0.5 Threshold</span>
        <span>1.0 (Likely AI)</span>
      </div>
    </div>
  );
}
