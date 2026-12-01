import React from 'react';
import { ShieldCheck, AlertTriangle, Layers, Cpu, CheckCircle2, XCircle, ArrowDown } from 'lucide-react';
import ScoreMeter from './ScoreMeter';

export default function CompareVisualization({ comparisonResult, isAnimating, activeStage, previewUrl }) {
  if (!comparisonResult && !isAnimating) return null;

  const cnn = comparisonResult?.custom_cnn;
  const univfd = comparisonResult?.univfd;
  const agreement = comparisonResult?.agreement;

  return (
    <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-6 space-y-8 animate-fade-in">
      {/* Top Header */}
      <div className="text-center space-y-1">
        <h3 className="text-xl font-bold text-white tracking-tight">
          Comparative Dual-Architecture Analysis
        </h3>
        <p className="text-xs text-slate-400 max-w-lg mx-auto">
          One image routed simultaneously through the Custom CNN (trained from scratch) and UniversalFakeDetect (CLIP ViT-L/14 baseline).
        </p>
      </div>

      {/* Shared Input Node */}
      <div className="flex flex-col items-center justify-center">
        <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-950 border border-slate-800 shadow-md">
          {previewUrl && (
            <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-700 shrink-0">
              <img src={previewUrl} alt="Analyzed input" className="w-full h-full object-cover" />
            </div>
          )}
          <div className="pr-3 text-left">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 block">
              Shared Input
            </span>
            <span className="text-xs font-semibold text-slate-200">224×224 RGB Image</span>
          </div>
        </div>

        <div className="my-3 text-slate-600">
          <ArrowDown className="w-4 h-4 animate-bounce" />
        </div>
      </div>

      {/* Split Comparison Columns: Left = CNN, Right = UnivFD */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Custom CNN */}
        <div
          className={`p-6 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
            cnn?.label === 'ai_generated'
              ? 'bg-[#171321] border-amber-500/30'
              : 'bg-[#101923] border-emerald-500/30'
          }`}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
              <div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  OUR MODEL
                </span>
                <h4 className="text-base font-bold text-slate-100 mt-1 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-indigo-400" />
                  Custom CNN
                </h4>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                389K params • From scratch
              </span>
            </div>

            {/* Architecture Path Snapshot */}
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs font-mono space-y-1.5 text-slate-400">
              <div className="flex justify-between">
                <span>Conv1 &rarr; Conv2 &rarr; Conv3 &rarr; Conv4</span>
                <span className="text-indigo-400">256ch</span>
              </div>
              <div className="flex justify-between">
                <span>AdaptiveAvgPool2d &rarr; Dropout</span>
                <span className="text-indigo-400">p=0.4</span>
              </div>
              <div className="flex justify-between">
                <span>Linear Probe &rarr; Sigmoid</span>
                <span className="text-indigo-400">1 Logit</span>
              </div>
            </div>

            {/* Result */}
            {cnn ? (
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">Prediction:</span>
                  <span
                    className={`text-lg font-extrabold ${
                      cnn.label === 'ai_generated' ? 'text-amber-300' : 'text-emerald-300'
                    }`}
                  >
                    {cnn.display_label}
                  </span>
                </div>
                <ScoreMeter score={cnn.score} threshold={cnn.threshold || 0.5} />
                <div className="flex justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-800">
                  <span>Inference: {cnn.inference_ms} ms</span>
                  <span>Device: {cnn.device}</span>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-500 animate-pulse">
                Processing forward convolutional passes...
              </div>
            )}
          </div>
        </div>

        {/* Right Column: UniversalFakeDetect */}
        <div
          className={`p-6 rounded-2xl border transition-all duration-300 flex flex-col justify-between ${
            univfd?.label === 'ai_generated'
              ? 'bg-[#171321] border-amber-500/30'
              : 'bg-[#101923] border-emerald-500/30'
          }`}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
              <div>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-violet-500/10 text-violet-400 border border-violet-500/20">
                  PRETRAINED BASELINE
                </span>
                <h4 className="text-base font-bold text-slate-100 mt-1 flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-violet-400" />
                  UniversalFakeDetect
                </h4>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                304M params • CLIP ViT-L/14
              </span>
            </div>

            {/* Architecture Path Snapshot */}
            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs font-mono space-y-1.5 text-slate-400">
              <div className="flex justify-between">
                <span>16×16 Image Patch Decomposition</span>
                <span className="text-violet-400">256 tokens</span>
              </div>
              <div className="flex justify-between">
                <span>24 Vision Transformer Layers</span>
                <span className="text-violet-400">Multi-Head Attn</span>
              </div>
              <div className="flex justify-between">
                <span>UnivFD Linear Head (fc_weights.pth)</span>
                <span className="text-violet-400">768 &rarr; 1</span>
              </div>
            </div>

            {/* Result */}
            {univfd ? (
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">Prediction:</span>
                  <span
                    className={`text-lg font-extrabold ${
                      univfd.label === 'ai_generated' ? 'text-amber-300' : 'text-emerald-300'
                    }`}
                  >
                    {univfd.display_label}
                  </span>
                </div>
                <ScoreMeter score={univfd.score} threshold={univfd.threshold || 0.5} />
                <div className="flex justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-800">
                  <span>Inference: {univfd.inference_ms} ms</span>
                  <span>Device: {univfd.device}</span>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-500 animate-pulse">
                Extracting CLIP ViT-L/14 token representations...
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Consensus / Agreement Banner */}
      {comparisonResult && (
        <div
          className={`p-5 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fade-in ${
            agreement
              ? 'bg-indigo-950/20 border-indigo-500/40'
              : 'bg-amber-950/20 border-amber-500/40'
          }`}
        >
          <div className="flex items-start sm:items-center space-x-3.5">
            <div
              className={`p-2.5 rounded-xl border shrink-0 ${
                agreement
                  ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
              }`}
            >
              {agreement ? (
                <CheckCircle2 className="w-6 h-6" />
              ) : (
                <AlertTriangle className="w-6 h-6" />
              )}
            </div>
            <div>
              <h4
                className={`text-base font-extrabold ${
                  agreement ? 'text-indigo-200' : 'text-amber-200'
                }`}
              >
                {agreement ? 'Models Agree' : 'Models Disagree'}
              </h4>
              <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                {comparisonResult.agreement_text}
              </p>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 bg-slate-950/60 px-3 py-2 rounded-xl border border-slate-800 shrink-0 max-w-xs">
            {agreement
              ? 'Consensus reached across both local convolution and global foundation representations.'
              : 'Different inductive biases (local receptive fields vs. global patch self-attention) lead to distinct decision boundaries.'}
          </div>
        </div>
      )}
    </div>
  );
}
