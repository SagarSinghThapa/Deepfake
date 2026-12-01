import React, { useState, useEffect } from 'react';
import { Layers, ArrowRight, ArrowDown, Activity, Cpu, Sparkles, CheckCircle2 } from 'lucide-react';
import ScoreMeter from './ScoreMeter';

export default function CNNVisualization({ isAnimating, activeStage, prediction, previewUrl }) {
  // Stages: 0: idle, 1: input/preprocess, 2: conv1 (32ch), 3: conv2 (64ch), 4: conv3 (128ch), 5: conv4 (256ch), 6: pooling/dropout, 7: classifier/result
  const stages = [
    { id: 1, name: 'Input & Preprocess', spec: '224×224×3 RGB', desc: 'Bicubic resize & RGB normalization' },
    { id: 2, name: 'Conv Block 1', spec: '112×112 | 32 ch', desc: 'Conv 3×3 -> BN -> ReLU -> MaxPool 2×2' },
    { id: 3, name: 'Conv Block 2', spec: '56×56 | 64 ch', desc: 'Spatial reduction, channel doubling' },
    { id: 4, name: 'Conv Block 3', spec: '28×28 | 128 ch', desc: 'Mid-level structural feature maps' },
    { id: 5, name: 'Conv Block 4', spec: '14×14 | 256 ch', desc: 'High-level synthetic boundary artifacts' },
    { id: 6, name: 'Global Pool & Dropout', spec: '256-dim vector', desc: 'AdaptiveAvgPool2d + Dropout (p=0.4)' },
    { id: 7, name: 'Linear Classification', spec: '1 scalar logit', desc: 'Linear(256->1) -> Sigmoid' },
  ];

  const getStageStatus = (stageId) => {
    if (!isAnimating && !prediction) return 'idle';
    if (activeStage === stageId) return 'active';
    if (activeStage > stageId || prediction) return 'completed';
    return 'pending';
  };

  const getActivationForStage = (stageName) => {
    if (!prediction?.activations) return null;
    return prediction.activations.find((a) => a.layer.toLowerCase().includes(stageName.toLowerCase()));
  };

  return (
    <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-6 space-y-6">
      {/* Title & Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-400" />
              Custom CNN Architecture Flow
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">
              Trained From Scratch
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Hierarchical representation: spatial resolution contracts as feature channel depth expands.
          </p>
        </div>

        <div className="text-[11px] text-slate-400 font-mono bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 shrink-0">
          Total Params: 389,153
        </div>
      </div>

      {/* Visual Pipeline Container */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3 relative py-2">
        {stages.map((stg) => {
          const status = getStageStatus(stg.id);
          const actData = getActivationForStage(`ConvBlock ${stg.id - 1}`);

          return (
            <div
              key={stg.id}
              className={`relative flex flex-col items-center justify-between p-3.5 rounded-xl border text-center transition-all duration-300 ${
                status === 'active'
                  ? 'bg-indigo-600/20 border-indigo-500 shadow-lg shadow-indigo-500/20 scale-[1.03]'
                  : status === 'completed'
                  ? 'bg-slate-900/90 border-slate-700/80 text-slate-200'
                  : 'bg-slate-950/40 border-slate-800/60 text-slate-500 opacity-60'
              }`}
            >
              {/* Connector pulse highlight */}
              {status === 'active' && (
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-indigo-400 animate-ping" />
              )}

              {/* Top: Layer index & title */}
              <div className="w-full">
                <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block mb-1">
                  Step 0{stg.id}
                </span>
                <h4 className="text-xs font-bold tracking-tight text-slate-100 leading-snug">
                  {stg.name}
                </h4>
              </div>

              {/* Middle: Schematic Feature Map Representation */}
              <div className="my-3 py-2 w-full flex items-center justify-center">
                {stg.id === 1 ? (
                  <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-700 bg-slate-800 flex items-center justify-center">
                    {previewUrl ? (
                      <img src={previewUrl} alt="Input" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] text-slate-400">RGB</span>
                    )}
                  </div>
                ) : stg.id <= 5 ? (
                  /* Stacked feature plane representation */
                  <div className="relative flex items-center justify-center h-12 w-full">
                    {Array.from({ length: Math.min(stg.id, 4) }).map((_, i) => (
                      <div
                        key={i}
                        className={`absolute rounded border transition-colors ${
                          status === 'active'
                            ? 'bg-indigo-500/30 border-indigo-400'
                            : status === 'completed'
                            ? 'bg-slate-800 border-slate-600'
                            : 'bg-slate-900 border-slate-800'
                        }`}
                        style={{
                          width: `${Math.max(18, 40 - (stg.id - 2) * 6)}px`,
                          height: `${Math.max(18, 40 - (stg.id - 2) * 6)}px`,
                          transform: `translate(${i * 4 - 6}px, ${i * 3 - 4}px)`,
                        }}
                      />
                    ))}
                  </div>
                ) : stg.id === 6 ? (
                  /* 1D pooled vector */
                  <div className="h-10 w-full flex items-center justify-center gap-0.5 px-2">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div
                        key={i}
                        className={`h-8 w-1 rounded-full ${
                          status === 'active'
                            ? 'bg-indigo-400'
                            : status === 'completed'
                            ? 'bg-indigo-500/60'
                            : 'bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                ) : (
                  /* Single decision node */
                  <div
                    className={`w-9 h-9 rounded-full border-2 flex items-center justify-center font-bold text-xs ${
                      status === 'active'
                        ? 'border-indigo-400 bg-indigo-500/20 text-indigo-300'
                        : status === 'completed'
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                        : 'border-slate-800 bg-slate-900 text-slate-600'
                    }`}
                  >
                    σ
                  </div>
                )}
              </div>

              {/* Bottom: Specs & Live Activation Metrics */}
              <div className="w-full text-[11px] font-mono">
                <span className="font-semibold text-slate-300 block">{stg.spec}</span>
                {actData && (
                  <span className="text-[10px] text-indigo-400 font-mono block mt-1">
                    mean |a|: {actData.mean_activation}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Real Model Prediction Card when complete */}
      {prediction && (
        <div
          className={`p-5 rounded-xl border animate-fade-in ${
            prediction.label === 'ai_generated'
              ? 'bg-amber-950/20 border-amber-500/30'
              : 'bg-emerald-950/20 border-emerald-500/30'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Custom CNN Output (Actual Inference)
              </span>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className={`text-xl font-extrabold ${
                    prediction.label === 'ai_generated' ? 'text-amber-300' : 'text-emerald-300'
                  }`}
                >
                  {prediction.display_label}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  (Score: {prediction.score.toFixed(4)}, Logit: {prediction.raw_logit?.toFixed(4)})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Inference Time</span>
                <span className="font-bold text-slate-200">{prediction.inference_ms} ms</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-slate-500 block text-[10px]">Compute Device</span>
                <span className="font-bold text-slate-200 uppercase">{prediction.device}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800/80">
            <ScoreMeter score={prediction.score} threshold={prediction.threshold || 0.5} />
          </div>
        </div>
      )}

      {/* Explanatory disclosure */}
      <p className="text-[11px] text-slate-500 text-center">
        Visualization represents the 4-stage convolutional downsampling pipeline. Prediction, scores, activations, and timing come from real PyTorch execution.
      </p>
    </div>
  );
}
