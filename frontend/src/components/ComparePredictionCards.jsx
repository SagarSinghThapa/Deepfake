import React, { useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Clock,
  CheckCircle2,
  Eye,
  ChevronDown,
  ChevronUp,
  Zap,
  FlaskConical
} from 'lucide-react';
import ScoreMeter from './ScoreMeter';
import { Link } from 'react-router-dom';

export function getSpeedComparisonSummary(cnnMs, univfdMs) {
  if (typeof cnnMs !== 'number' || typeof univfdMs !== 'number' || cnnMs <= 0 || univfdMs <= 0) {
    return 'Single-image inference latency measured on active device.';
  }
  const faster = Math.min(cnnMs, univfdMs);
  const slower = Math.max(cnnMs, univfdMs);
  const ratio = slower / faster;

  if (ratio < 1.05) {
    return 'Inference times were similar.';
  }
  const factor = ratio.toFixed(2);
  if (cnnMs < univfdMs) {
    return `Custom CNN V2 was ${factor}× faster on this inference.`;
  }
  return `UniversalFakeDetect was ${factor}× faster on this inference.`;
}

export default function ComparePredictionCards({ result, onReset }) {
  const [showExperimental, setShowExperimental] = useState(false);
  const [showActivations, setShowActivations] = useState(false);

  const { agreement, custom_cnn, univfd } = result;
  const univIsAi = univfd.label === 'ai_generated';
  const cnnIsAi = custom_cnn.label === 'ai_generated';

  const cnnTime = custom_cnn.inference_ms ?? custom_cnn.inference_time_ms ?? null;
  const univTime = univfd.inference_ms ?? univfd.inference_time_ms ?? null;
  const speedSummary = getSpeedComparisonSummary(cnnTime, univTime);

  return (
    <div className="space-y-5">
      {/* 1. PRIMARY DETECTION RESULT: UNIVERSALFAKEDETECT */}
      <div
        className={`rounded-2xl p-6 sm:p-8 border transition-all duration-300 shadow-2xl ${
          univIsAi
            ? 'bg-[#181426]/95 border-amber-500/40 shadow-amber-500/5'
            : 'bg-[#101c22]/95 border-emerald-500/40 shadow-emerald-500/5'
        }`}
      >
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wide bg-violet-500/20 text-violet-300 border border-violet-500/30">
                PRIMARY PRETRAINED DETECTOR
              </span>
              <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-slate-900 text-slate-300 border border-slate-700">
                CLIP ViT-L/14
              </span>
              <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3 text-violet-400" />
                {univTime !== null ? `${univTime.toFixed(1)} ms` : 'N/A'}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              UNIVERSALFAKEDETECT
            </h2>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-slate-200 bg-slate-800/90 hover:bg-slate-700 hover:text-white border border-slate-700 transition-all shrink-0 self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Analyze Another Image</span>
          </button>
        </div>

        {/* Primary Prediction Display */}
        <div className="py-5 flex items-center gap-4 border-b border-slate-800/80">
          <div
            className={`p-3 rounded-xl flex items-center justify-center shrink-0 ${
              univIsAi
                ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
            }`}
          >
            {univIsAi ? <AlertTriangle className="w-7 h-7" /> : <ShieldCheck className="w-7 h-7" />}
          </div>
          <div>
            <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 block">
              Primary Detection Result
            </span>
            <h3
              className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                univIsAi ? 'text-amber-300' : 'text-emerald-300'
              }`}
            >
              {univfd.display_label}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              CLIP ViT-L/14-based pretrained detector (Ojha et al., CVPR 2023). Evidence only, not definitive proof.
            </p>
          </div>
        </div>

        {/* Primary Model Score Meter */}
        <div className="py-5 border-b border-slate-800/80">
          <ScoreMeter score={univfd.score} threshold={univfd.threshold || 0.5} />
        </div>

        {/* Primary Technical Metadata */}
        <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-slate-500 block text-[10px] font-sans">Model Score</span>
            <span className="font-bold text-white">{univfd.score?.toFixed(4)}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-slate-500 block text-[10px] font-sans">Raw Logit</span>
            <span className="font-semibold text-slate-200">
              {univfd.raw_logit !== undefined ? univfd.raw_logit.toFixed(4) : 'N/A'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-slate-500 block text-[10px] font-sans">Inference Time</span>
            <span className="font-semibold text-violet-300">
              {univTime !== null ? `${univTime.toFixed(1)} ms` : 'N/A'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-slate-500 block text-[10px] font-sans">Compute Device</span>
            <span className="font-semibold text-slate-200 uppercase">
              {univfd.device || 'CPU'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. EXPANDABLE SECTION: EXPERIMENTAL COMPARISON (CUSTOM CNN V2) */}
      <div className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden">
        <button
          type="button"
          onClick={() => setShowExperimental((v) => !v)}
          className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-800/40 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 shrink-0">
              <FlaskConical className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                  EXPERIMENTAL COMPARISON
                </span>
                <span className="text-[11px] text-slate-400">
                  Custom CNN V2 (From-Scratch Experimental Baseline)
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Result: <strong className={cnnIsAi ? 'text-amber-300' : 'text-emerald-300'}>{custom_cnn.display_label}</strong>
                {' '}• Model Score: <span className="font-mono text-slate-200">{custom_cnn.score?.toFixed(4)}</span>
                {' '}• {agreement ? 'Agrees with primary detector' : 'Differs from primary detector'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-400 shrink-0">
            <span>{showExperimental ? 'Hide' : 'Inspect'}</span>
            {showExperimental ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {showExperimental && (
          <div className="px-5 pb-5 pt-3 border-t border-slate-800/80 space-y-4">
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-300">
              Custom CNN V2 achieved <strong>57.57%</strong> best validation accuracy and is included as an experimental baseline rather than the primary detector.
            </div>

            <div className="p-4 rounded-xl bg-slate-950/50 border border-indigo-500/20 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    From-Scratch Experimental Baseline
                  </span>
                  <h4 className="text-base font-bold text-white mt-1.5">Custom CNN V2</h4>
                </div>
                <div
                  className={`text-sm font-bold px-3 py-1 rounded-lg border ${
                    cnnIsAi
                      ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                      : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                  }`}
                >
                  {custom_cnn.display_label}
                </div>
              </div>

              <ScoreMeter score={custom_cnn.score} threshold={custom_cnn.threshold || 0.5} />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800">
                  <span className="text-slate-500 block text-[10px] font-sans">Model Score</span>
                  <span className="font-semibold text-white">{custom_cnn.score?.toFixed(4)}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800">
                  <span className="text-slate-500 block text-[10px] font-sans">Raw Logit</span>
                  <span className="font-semibold text-slate-200">
                    {custom_cnn.raw_logit !== undefined ? custom_cnn.raw_logit.toFixed(4) : 'N/A'}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800">
                  <span className="text-slate-500 block text-[10px] font-sans">Inference Time</span>
                  <span className="font-semibold text-indigo-300">
                    {cnnTime !== null ? `${cnnTime.toFixed(1)} ms` : 'N/A'}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-900/70 border border-slate-800">
                  <span className="text-slate-500 block text-[10px] font-sans">Device</span>
                  <span className="font-semibold text-slate-200 uppercase">
                    {custom_cnn.device || 'CPU'}
                  </span>
                </div>
              </div>

              {/* Secondary Research Agreement & Speed Note */}
              <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 flex flex-col gap-1.5 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  {agreement ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  )}
                  <span>
                    <strong>Secondary Research Comparison:</strong>{' '}
                    {agreement
                      ? `Custom CNN V2 agrees with UniversalFakeDetect (${univfd.display_label}).`
                      : `Custom CNN V2 (${custom_cnn.display_label}) disagrees with UniversalFakeDetect (${univfd.display_label}).`}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>
                    {speedSummary} Single-image inference latency may vary between runs.
                  </span>
                </div>
              </div>

              {/* Activations Toggle */}
              {custom_cnn.activations && custom_cnn.activations.length > 0 && (
                <div>
                  <button
                    type="button"
                    onClick={() => setShowActivations((v) => !v)}
                    className="flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-indigo-300 transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{showActivations ? 'Hide Layer Activations' : 'Inspect Layer Activations'}</span>
                  </button>

                  {showActivations && (
                    <div className="mt-2 p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1.5 text-[11px] font-mono">
                      {custom_cnn.activations.map((item) => (
                        <div key={item.layer} className="flex items-center justify-between p-1.5 rounded bg-slate-900/80 border border-slate-800/60">
                          <span className="font-semibold text-slate-300">{item.layer}</span>
                          <span className="text-slate-400 text-[10px]">
                            [{item.shape ? item.shape.join('×') : `${item.channels}ch`}] • mean: <span className="text-indigo-300">{item.mean_activation}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <Link
                to="/models"
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
              >
                Explore Both Architectures &rarr;
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
