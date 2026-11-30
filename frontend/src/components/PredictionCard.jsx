import React from 'react';
import { ShieldCheck, AlertTriangle, RefreshCw, Cpu, Layers, HelpCircle, Terminal } from 'lucide-react';
import ScoreMeter from './ScoreMeter';

export default function PredictionCard({ prediction, onReset }) {
  const isAi = prediction.label === 'ai_generated';

  return (
    <div
      className={`rounded-2xl p-6 sm:p-8 border transition-all duration-300 shadow-xl ${
        isAi
          ? 'bg-[#181524]/90 border-amber-500/30 shadow-amber-500/5'
          : 'bg-[#111C24]/90 border-emerald-500/30 shadow-emerald-500/5'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">
            Detection Result
          </span>
          <div className="flex items-center gap-3 mt-1.5">
            <div
              className={`p-2.5 rounded-xl flex items-center justify-center ${
                isAi
                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              }`}
            >
              {isAi ? (
                <AlertTriangle className="w-6 h-6" />
              ) : (
                <ShieldCheck className="w-6 h-6" />
              )}
            </div>
            <div>
              <h2
                className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                  isAi ? 'text-amber-300' : 'text-emerald-300'
                }`}
              >
                {prediction.display_label}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {isAi
                  ? 'Features closely align with synthetic generative artifacts.'
                  : 'Features closely align with natural photograph distributions.'}
              </p>
            </div>
          </div>
        </div>

        {/* Primary Action: Reset */}
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 transition-all duration-200 shrink-0 shadow-sm"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Analyze Another Image</span>
        </button>
      </div>

      {/* Model Score Meter */}
      <div className="py-6 border-b border-slate-800">
        <ScoreMeter score={prediction.score} threshold={prediction.threshold || 0.5} />
      </div>

      {/* Technical Model Metadata */}
      <div className="py-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <span className="text-slate-500 block text-[11px] font-medium flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" /> Model
          </span>
          <span className="font-semibold text-slate-200 mt-1 block">
            {prediction.model || 'UniversalFakeDetect'}
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <span className="text-slate-500 block text-[11px] font-medium flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-indigo-400" /> Architecture
          </span>
          <span className="font-semibold text-slate-200 mt-1 block truncate" title={prediction.architecture}>
            CLIP ViT-L/14 + Head
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <span className="text-slate-500 block text-[11px] font-medium flex items-center gap-1">
            <Terminal className="w-3.5 h-3.5 text-indigo-400" /> Raw Logit
          </span>
          <span className="font-mono font-semibold text-slate-200 mt-1 block">
            {prediction.raw_logit !== undefined ? prediction.raw_logit.toFixed(4) : 'N/A'}
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <span className="text-slate-500 block text-[11px] font-medium flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" /> Compute Device
          </span>
          <span className="font-semibold text-slate-200 mt-1 block uppercase font-mono">
            {prediction.device || 'CPU'}
          </span>
        </div>
      </div>

      {/* Ethical / Scientific Disclaimer */}
      <div className="mt-4 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-start gap-2.5 text-xs text-slate-400">
        <HelpCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
        <p>
          <strong className="text-slate-300 font-medium">Disclaimer:</strong>{' '}
          {prediction.disclaimer ||
            'This result is model-based evidence, not definitive proof of image authenticity.'}
        </p>
      </div>
    </div>
  );
}
