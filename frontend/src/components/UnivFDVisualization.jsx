import React from 'react';
import { Cpu, Layers, Sparkles, Network } from 'lucide-react';
import ScoreMeter from './ScoreMeter';

export default function UnivFDVisualization({ isAnimating, activeStage, prediction, previewUrl }) {
  // Stages: 1: Image Input, 2: Preprocessing, 3: Patch Extraction (16x16), 4: Vision Transformer (24 layers), 5: 768-dim Visual Embedding, 6: Linear Classification Head, 7: Output
  const stages = [
    { id: 1, name: 'Image Input', spec: '224×224 RGB', desc: 'Raw camera photograph or synthetic frame' },
    { id: 2, name: 'Preprocessing', spec: 'Bicubic 224', desc: 'Bicubic resize & CLIP normalization' },
    { id: 3, name: 'Patch Extraction', spec: '16×16 Patches (256 tokens)', desc: 'Image decomposed into a sequence of non-overlapping visual tokens' },
    { id: 4, name: 'CLIP ViT-L/14', spec: '24 Transformer Layers', desc: 'Frozen multi-head self-attention extracting universal representations' },
    { id: 5, name: 'Feature Vector', spec: '768-dim Representation', desc: 'Dense visual embedding capturing global semantics and micro-patterns' },
    { id: 6, name: 'UnivFD Head', spec: 'Linear(768 -> 1)', desc: 'Pretrained linear classifier trained across ProGAN benchmark distributions' },
    { id: 7, name: 'Model Score', spec: 'Sigmoid Activated', desc: 'Real-valued scalar score (<0.5 Real, >=0.5 AI)' },
  ];

  const getStageStatus = (stageId) => {
    if (!isAnimating && !prediction) return 'idle';
    if (activeStage === stageId) return 'active';
    if (activeStage > stageId || prediction) return 'completed';
    return 'pending';
  };

  return (
    <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-6 space-y-6">
      {/* Title & Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-violet-400" />
              UniversalFakeDetect (UnivFD) Pipeline Flow
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-violet-500/10 text-violet-400 border border-violet-500/20 uppercase tracking-wider">
              Pretrained Baseline (CLIP ViT-L/14)
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Patch-based tokenization followed by 24 Vision Transformer blocks and linear classification.
          </p>
        </div>

        <div className="text-[11px] text-slate-400 font-mono bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800 shrink-0">
          Backbone: 304M Params | Head: 769 Params
        </div>
      </div>

      {/* Visual Pipeline Container */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3 relative py-2">
        {stages.map((stg) => {
          const status = getStageStatus(stg.id);

          return (
            <div
              key={stg.id}
              className={`relative flex flex-col items-center justify-between p-3.5 rounded-xl border text-center transition-all duration-300 ${
                status === 'active'
                  ? 'bg-violet-600/20 border-violet-500 shadow-lg shadow-violet-500/20 scale-[1.03]'
                  : status === 'completed'
                  ? 'bg-slate-900/90 border-slate-700/80 text-slate-200'
                  : 'bg-slate-950/40 border-slate-800/60 text-slate-500 opacity-60'
              }`}
            >
              {/* Connector pulse highlight */}
              {status === 'active' && (
                <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-violet-400 animate-ping" />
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

              {/* Middle: Schematic Representation */}
              <div className="my-3 py-2 w-full flex items-center justify-center">
                {stg.id === 1 ? (
                  <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-700 bg-slate-800 flex items-center justify-center">
                    {previewUrl ? (
                      <img src={previewUrl} alt="Input" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] text-slate-400">RGB</span>
                    )}
                  </div>
                ) : stg.id === 2 ? (
                  <div className="w-10 h-10 rounded border border-dashed border-violet-400/80 bg-violet-500/10 flex items-center justify-center text-[10px] font-mono text-violet-300">
                    224px
                  </div>
                ) : stg.id === 3 ? (
                  /* 4x4 mini-grid illustrating 16x16 patch extraction */
                  <div className="w-11 h-11 grid grid-cols-4 gap-0.5 p-1 rounded bg-slate-950 border border-slate-800">
                    {Array.from({ length: 16 }).map((_, i) => (
                      <div
                        key={i}
                        className={`rounded-xs transition-colors ${
                          status === 'active'
                            ? 'bg-violet-400'
                            : status === 'completed'
                            ? 'bg-violet-600/70'
                            : 'bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                ) : stg.id === 4 ? (
                  /* Conceptual Self-Attention Network */
                  <div className="relative w-11 h-11 flex items-center justify-center">
                    <Network
                      className={`w-8 h-8 transition-colors ${
                        status === 'active'
                          ? 'text-violet-400 animate-pulse'
                          : status === 'completed'
                          ? 'text-violet-500'
                          : 'text-slate-700'
                      }`}
                    />
                  </div>
                ) : stg.id === 5 ? (
                  /* 768-dim embedding bar */
                  <div className="h-10 w-full flex items-center justify-center gap-0.5 px-2">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div
                        key={i}
                        className={`h-8 w-1 rounded-full ${
                          status === 'active'
                            ? 'bg-violet-400'
                            : status === 'completed'
                            ? 'bg-violet-500/70'
                            : 'bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                ) : stg.id === 6 ? (
                  /* Linear Head Weight Matrix representation */
                  <div className="w-10 h-10 rounded-lg border border-violet-500/40 bg-violet-950/30 flex items-center justify-center font-mono text-[10px] font-bold text-violet-300">
                    768×1
                  </div>
                ) : (
                  /* Sigmoid node */
                  <div
                    className={`w-9 h-9 rounded-full border-2 flex items-center justify-center font-bold text-xs ${
                      status === 'active'
                        ? 'border-violet-400 bg-violet-500/20 text-violet-300'
                        : status === 'completed'
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                        : 'border-slate-800 bg-slate-900 text-slate-600'
                    }`}
                  >
                    σ
                  </div>
                )}
              </div>

              {/* Bottom: Specs */}
              <div className="w-full text-[11px] font-mono">
                <span className="font-semibold text-slate-300 block">{stg.spec}</span>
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
                UniversalFakeDetect Output (Actual Inference)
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
        Attention connections and patch tokens are an architecture visualization. Classification score and inference time are directly measured from the local PyTorch model.
      </p>
    </div>
  );
}
