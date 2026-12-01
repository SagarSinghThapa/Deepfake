import React, { useState } from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  RefreshCw, 
  Cpu, 
  Layers, 
  Terminal, 
  Clock, 
  HelpCircle, 
  CheckCircle2, 
  XCircle, 
  Eye, 
  ChevronDown, 
  ChevronUp,
  Zap,
  Award,
  Sliders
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
  const [showActivations, setShowActivations] = useState(false);
  const { agreement, custom_cnn, univfd } = result;

  const cnnIsAi = custom_cnn.label === 'ai_generated';
  const univIsAi = univfd.label === 'ai_generated';

  const cnnTime = custom_cnn.inference_ms ?? custom_cnn.inference_time_ms ?? null;
  const univTime = univfd.inference_ms ?? univfd.inference_time_ms ?? null;
  const speedSummary = getSpeedComparisonSummary(cnnTime, univTime);

  return (
    <div className="space-y-6">
      {/* 1. Consensus / Agreement Banner */}
      <div
        className={`p-5 rounded-2xl border transition-all duration-300 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
          agreement
            ? cnnIsAi
              ? 'bg-[#181524]/90 border-amber-500/40 text-amber-300 shadow-amber-500/5'
              : 'bg-[#102019]/90 border-emerald-500/40 text-emerald-300 shadow-emerald-500/5'
            : 'bg-[#1a172e]/90 border-violet-500/40 text-violet-300 shadow-violet-500/5'
        }`}
      >
        <div className="flex items-start sm:items-center gap-3.5">
          <div
            className={`p-2.5 rounded-xl flex items-center justify-center shrink-0 ${
              agreement
                ? cnnIsAi
                  ? 'bg-amber-500/20 text-amber-400'
                  : 'bg-emerald-500/20 text-emerald-400'
                : 'bg-violet-500/20 text-violet-400'
            }`}
          >
            {agreement ? (
              <CheckCircle2 className="w-6 h-6" />
            ) : (
              <AlertTriangle className="w-6 h-6" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-wider font-bold">
                {agreement ? '✓ Models Agree' : '! Models Disagree'}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-900/60 border border-slate-700/60">
                {agreement ? 'Same Classification' : 'Divergent Signals'}
              </span>
            </div>
            <p className="text-sm font-semibold mt-0.5 text-slate-100">
              {agreement
                ? `Both models classify this image as ${custom_cnn.display_label}.`
                : 'Different architectures can respond differently to the same image. Predictions should be treated as evidence rather than definitive proof of authenticity.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-slate-200 bg-slate-800/80 hover:bg-slate-700 hover:text-white border border-slate-700 transition-all shrink-0 self-end sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>New Image</span>
        </button>
      </div>

      {/* 2. Side-by-Side Model Prediction Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Model A: Custom CNN */}
        <div
          className={`rounded-2xl p-6 border transition-all duration-300 shadow-xl flex flex-col justify-between ${
            cnnIsAi
              ? 'bg-[#161324]/80 border-amber-500/30'
              : 'bg-[#0f1d1f]/80 border-emerald-500/30'
          }`}
        >
          <div>
            {/* Header / Badges */}
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wide bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  EXPERIMENTAL BASELINE
                </span>
                <span className="text-xs font-medium text-slate-400">
                  From Scratch
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-400 bg-slate-900/60 px-2 py-0.5 rounded border border-slate-800 flex items-center gap-1">
                <Clock className="w-3 h-3 text-indigo-400" />
                {cnnTime !== null ? `${cnnTime.toFixed(1)} ms` : 'N/A'}
              </span>
            </div>

            {/* Model Name */}
            <div className="mt-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Custom CNN V2</span>
                <span className="text-[10px] px-2 py-0.5 rounded font-mono font-normal bg-slate-800 text-slate-300 border border-slate-700">
                  2.8M params
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                From-scratch model — 57.57% best validation accuracy.
              </p>
            </div>

            {/* Classification Badge & Display */}
            <div className="mt-5 p-4 rounded-xl bg-slate-950/50 border border-slate-800/80">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 block">
                Model Prediction
              </span>
              <div className="flex items-center gap-3 mt-1.5">
                <div
                  className={`p-2 rounded-lg ${
                    cnnIsAi
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  }`}
                >
                  {cnnIsAi ? <AlertTriangle className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                </div>
                <div>
                  <h4
                    className={`text-xl font-black ${
                      cnnIsAi ? 'text-amber-300' : 'text-emerald-300'
                    }`}
                  >
                    {custom_cnn.display_label}
                  </h4>
                  <span className="text-xs text-slate-400 font-mono">
                    Label: {custom_cnn.label}
                  </span>
                </div>
              </div>
            </div>

            {/* Score Meter */}
            <div className="py-4 border-b border-slate-800/80">
              <ScoreMeter score={custom_cnn.score} threshold={custom_cnn.threshold || 0.5} />
            </div>

            {/* Key Metadata Grid */}
            <div className="py-3 grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                <span className="text-slate-500 block text-[10px] font-sans">Raw Logit</span>
                <span className="font-semibold text-slate-200">
                  {custom_cnn.raw_logit !== undefined ? custom_cnn.raw_logit.toFixed(4) : 'N/A'}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                <span className="text-slate-500 block text-[10px] font-sans">Compute Device</span>
                <span className="font-semibold text-indigo-300 uppercase">
                  {custom_cnn.device || 'CPU'}
                </span>
              </div>
            </div>
          </div>

          {/* Activations Expandable Toggle */}
          {custom_cnn.activations && custom_cnn.activations.length > 0 && (
            <div className="mt-4 pt-3 border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => setShowActivations(!showActivations)}
                className="w-full flex items-center justify-between text-xs font-medium text-slate-400 hover:text-indigo-300 transition-colors py-1"
              >
                <span className="flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Inspect Layer Activations</span>
                </span>
                {showActivations ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showActivations && (
                <div className="mt-2.5 p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 text-[11px] font-mono animate-fade-in">
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider font-sans font-semibold">
                    Real Intermediate Feature Maps:
                  </div>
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

        {/* Model B: UniversalFakeDetect */}
        <div
          className={`rounded-2xl p-6 border transition-all duration-300 shadow-xl flex flex-col justify-between ${
            univIsAi
              ? 'bg-[#161324]/80 border-amber-500/30'
              : 'bg-[#0f1d1f]/80 border-emerald-500/30'
          }`}
        >
          <div>
            {/* Header / Badges */}
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wide bg-violet-500/20 text-violet-300 border border-violet-500/30">
                  PRETRAINED BASELINE
                </span>
                <span className="text-xs font-medium text-slate-400">
                  CLIP ViT-L/14
                </span>
              </div>
              <span className="text-[11px] font-mono text-slate-400 bg-slate-900/60 px-2 py-0.5 rounded border border-slate-800 flex items-center gap-1">
                <Clock className="w-3 h-3 text-violet-400" />
                {univTime !== null ? `${univTime.toFixed(1)} ms` : 'N/A'}
              </span>
            </div>

            {/* Model Name */}
            <div className="mt-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span>UniversalFakeDetect</span>
                <span className="text-[10px] px-2 py-0.5 rounded font-mono font-normal bg-violet-950/60 text-violet-300 border border-violet-800/50">
                  CLIP ViT-L/14
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                CLIP ViT-L/14-based pretrained detector (Ojha et al., CVPR 2023).
              </p>
            </div>

            {/* Classification Badge & Display */}
            <div className="mt-5 p-4 rounded-xl bg-slate-950/50 border border-slate-800/80">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 block">
                Model Prediction
              </span>
              <div className="flex items-center gap-3 mt-1.5">
                <div
                  className={`p-2 rounded-lg ${
                    univIsAi
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  }`}
                >
                  {univIsAi ? <AlertTriangle className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                </div>
                <div>
                  <h4
                    className={`text-xl font-black ${
                      univIsAi ? 'text-amber-300' : 'text-emerald-300'
                    }`}
                  >
                    {univfd.display_label}
                  </h4>
                  <span className="text-xs text-slate-400 font-mono">
                    Label: {univfd.label}
                  </span>
                </div>
              </div>
            </div>

            {/* Score Meter */}
            <div className="py-4 border-b border-slate-800/80">
              <ScoreMeter score={univfd.score} threshold={univfd.threshold || 0.5} />
            </div>

            {/* Key Metadata Grid */}
            <div className="py-3 grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                <span className="text-slate-500 block text-[10px] font-sans">Raw Logit</span>
                <span className="font-semibold text-slate-200">
                  {univfd.raw_logit !== undefined ? univfd.raw_logit.toFixed(4) : 'N/A'}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                <span className="text-slate-500 block text-[10px] font-sans">Compute Device</span>
                <span className="font-semibold text-violet-300 uppercase">
                  {univfd.device || 'CPU'}
                </span>
              </div>
            </div>
          </div>

          {/* Theoretical Note */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Representational space:</span>
            <span className="text-slate-300 font-mono">768-dimensional multimodal</span>
          </div>
        </div>
      </div>

      {/* 3. Comparative Takeaway Banner */}
      <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-2.5 text-slate-300">
          <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div>
              <strong>Speed Comparison:</strong> {speedSummary}{' '}
              <span className="text-slate-400">
                (Custom CNN V2:{' '}
                <span className="text-indigo-400 font-mono font-bold">
                  {cnnTime !== null ? `${cnnTime.toFixed(1)} ms` : 'N/A'}
                </span>
                {' '}vs. UnivFD:{' '}
                <span className="text-violet-400 font-mono font-bold">
                  {univTime !== null ? `${univTime.toFixed(1)} ms` : 'N/A'}
                </span>
                )
              </span>
            </div>
            <div className="text-[11px] text-slate-500">
              Single-image inference latency may vary between runs.
            </div>
          </div>
        </div>
        <Link
          to="/models"
          className="text-indigo-400 hover:text-indigo-300 font-semibold inline-flex items-center gap-1 shrink-0"
        >
          <span>Explore Architecture Specs</span>
          <span>&rarr;</span>
        </Link>
      </div>
    </div>
  );
}
