import React, { useState } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  Maximize2,
  Minimize2,
  Info,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Cpu
} from 'lucide-react';
import ScoreMeter from './ScoreMeter';

export const UNIVFD_STAGES = [
  {
    id: 1,
    short: 'IMAGE',
    name: 'Input Image',
    type: 'RGB Image',
    inputShape: 'Upload (H × W × 3)',
    outputShape: 'RGB PIL Image',
    details: 'Original image before CenterCrop(224).',
    purpose: 'Receives the uploaded image for reference-exact UniversalFakeDetect preprocessing.',
  },
  {
    id: 2,
    short: 'PREPROCESS',
    name: 'CenterCrop(224) + CLIP Norm',
    type: 'UnivFDReferencePreprocess',
    inputShape: 'RGB Image',
    outputShape: '3 × 224 × 224',
    details: 'CLIP mean/std normalization',
    purpose: 'Takes a 224×224 center crop (upscaling only if shorter side < 224) and applies OpenAI CLIP normalization.',
  },
  {
    id: 3,
    short: 'PATCHES',
    name: 'ViT-L/14 Patch Extraction',
    type: '14×14 Patch Grid (16×16 = 256 patches)',
    inputShape: '3 × 224 × 224',
    outputShape: '256 patches (14×14×3)',
    details: 'Patch size = 14×14 px',
    purpose: 'Splits the 224×224 image into a 16×16 grid of non-overlapping 14×14 visual patches.',
  },
  {
    id: 4,
    short: 'EMBEDDINGS',
    name: 'Patch Embeddings + Position',
    type: 'Linear Projection + Positional Embedding',
    inputShape: '256 patches + [CLS]',
    outputShape: '257 × 1024 tokens',
    details: '1024-D ViT-L width',
    purpose: 'Projects each patch to a 1024-D token and adds learned 2D positional information (+).',
  },
  {
    id: 5,
    short: 'ATTENTION',
    name: 'Multi-Head Self-Attention',
    type: 'Conceptual Self-Attention (16 heads)',
    inputShape: '257 × 1024',
    outputShape: '257 × 1024',
    details: '4 representative head groups shown',
    purpose: 'Allows every image patch token to exchange global context with all other patches across the image.',
  },
  {
    id: 6,
    short: 'TRANSFORMER',
    name: '24 CLIP ViT-L/14 Transformer Blocks',
    type: 'Repeated Residual Transformer Stack',
    inputShape: '257 × 1024',
    outputShape: '257 × 1024',
    details: '24 Transformer blocks (frozen)',
    purpose: 'Refines global semantic and structural representations through 24 frozen OpenAI CLIP Transformer layers.',
  },
  {
    id: 7,
    short: 'CLIP FEATURES',
    name: '768-D Visual Feature Representation',
    type: 'Projected [CLS] Embedding (Un-normalized)',
    inputShape: '[CLS] 1024-D',
    outputShape: '768-D Visual Vector',
    details: 'No L2 normalization (matches UnivFD)',
    purpose: 'Extracts the raw 768-dimensional CLIP visual feature vector used by UniversalFakeDetect.',
  },
  {
    id: 8,
    short: 'UNIVFD HEAD',
    name: 'UniversalFakeDetect Linear Head',
    type: 'Linear(768, 1) — fc_weights.pth',
    inputShape: '768-D Feature Vector',
    outputShape: '1 Scalar Logit',
    details: 'Ojha et al. (CVPR 2023)',
    purpose: 'Applies the pretrained UnivFD linear classification boundary to map the 768-D CLIP vector to a logit.',
  },
  {
    id: 9,
    short: 'RESULT',
    name: 'Model Score & Decision',
    type: 'Sigmoid(logit) ≥ 0.5',
    inputShape: '1 Scalar Logit',
    outputShape: 'Score ∈ [0, 1]',
    details: 'Threshold = 0.5',
    purpose: 'Outputs Likely Real (< 0.5) or Likely AI-generated (≥ 0.5) from real backend inference.',
  },
];

export default function UnivFDVisualization({
  activeStage = 0,
  isPlaying = false,
  isWaitingInference = false,
  speed = 1,
  onPlay,
  onPause,
  onStep,
  onRestart,
  onSpeedChange,
  prediction = null,
  previewUrl = null,
  reducedMotion = false,
  presentationMode = false,
  onTogglePresentation,
  hasImage = false,
}) {
  const [inspectedId, setInspectedId] = useState(null);
  const currentInspectId = inspectedId || (activeStage >= 1 ? activeStage : 5);
  const inspectedStage = UNIVFD_STAGES.find((s) => s.id === currentInspectId) || UNIVFD_STAGES[4];

  return (
    <div
      className={`rounded-2xl bg-slate-900/75 border border-slate-800 shadow-2xl space-y-6 transition-all ${
        presentationMode ? 'p-6 sm:p-8 ring-1 ring-violet-500/40' : 'p-5 sm:p-6'
      }`}
    >
      {/* Header + Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-violet-500/20 text-violet-300 border border-violet-500/30">
              UNIVERSALFAKEDETECT
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-slate-300 border border-slate-700">
              PRETRAINED BASELINE • CLIP ViT-L/14
            </span>
          </div>
          <h3 className={`font-bold text-white mt-1.5 ${presentationMode ? 'text-2xl' : 'text-lg'}`}>
            Vision Transformer Patch-Attention &amp; Linear Probe Pipeline
          </h3>
          {!presentationMode && (
            <p className="text-xs text-slate-400 mt-0.5">
              Schematic architecture visualization — final prediction uses real UniversalFakeDetect backend inference.
            </p>
          )}
        </div>

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {!isPlaying ? (
            <button
              type="button"
              onClick={onPlay}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-violet-600 hover:bg-violet-500 text-white shadow-md transition-colors"
              aria-label="Play visualization"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{hasImage && !prediction && activeStage === 0 ? 'Run Visualization' : 'Play'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onPause}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow-md transition-colors"
              aria-label="Pause visualization"
            >
              <Pause className="w-3.5 h-3.5 fill-current" />
              <span>Pause</span>
            </button>
          )}

          <button
            type="button"
            onClick={onStep}
            disabled={activeStage >= 9}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 transition-colors"
            aria-label="Step forward one stage"
          >
            <SkipForward className="w-3.5 h-3.5" />
            <span>Step</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            aria-label="Restart visualization"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>

          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-0.5 text-[11px] font-mono">
            {[0.5, 1, 1.5, 2].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSpeedChange(s)}
                className={`px-2 py-1 rounded-lg transition-colors ${
                  speed === s ? 'bg-violet-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {s}×
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onTogglePresentation}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
              presentationMode
                ? 'bg-violet-600 text-white border-violet-500'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
            aria-label="Toggle Presentation Mode"
          >
            {presentationMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">Presentation Mode</span>
          </button>
        </div>
      </div>

      {/* 9-Stage Progress Strip */}
      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-1.5">
        {UNIVFD_STAGES.map((stage) => {
          const isActive = activeStage === stage.id;
          const isPassed = activeStage > stage.id;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setInspectedId(stage.id)}
              className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-bold border text-left transition-all ${
                isActive
                  ? 'bg-violet-600/30 border-violet-400 text-white shadow-sm'
                  : isPassed
                  ? 'bg-violet-950/40 border-violet-800/60 text-violet-300'
                  : 'bg-slate-950/60 border-slate-800 text-slate-500 hover:text-slate-300'
              }`}
            >
              <span className="block text-[9px] opacity-75">0{stage.id}</span>
              <span className="truncate block">{stage.short}</span>
            </button>
          );
        })}
      </div>

      {/* Main Transformer Pipeline Canvas */}
      <div className="rounded-2xl bg-slate-950/80 border border-slate-800/90 p-4 sm:p-6 overflow-x-auto">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4 min-w-0 lg:min-w-[860px]">
          {/* 1-3. IMAGE + PREPROCESS + PATCH EXTRACTION */}
          <button
            type="button"
            onClick={() => setInspectedId(3)}
            className={`p-3 rounded-xl border text-center transition-all shrink-0 ${
              activeStage >= 1 && activeStage <= 3
                ? 'border-violet-400 bg-violet-950/25 ring-2 ring-violet-500/25'
                : activeStage > 3
                ? 'border-violet-800/50 bg-slate-900/70'
                : 'border-slate-800 bg-slate-900/40 opacity-65'
            }`}
          >
            <div className="w-20 h-20 mx-auto rounded-lg overflow-hidden bg-slate-800 border border-slate-700 relative">
              {previewUrl ? (
                <img src={previewUrl} alt="ViT Patches" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-violet-900/40 to-indigo-900/40" />
              )}
              {/* 4x4 representative grid overlay */}
              <div
                className={`absolute inset-0 grid grid-cols-4 grid-rows-4 transition-opacity duration-300 ${
                  activeStage >= 3 ? 'opacity-100' : 'opacity-30'
                }`}
              >
                {Array.from({ length: 16 }).map((_, i) => (
                  <div
                    key={i}
                    className={`border border-violet-300/40 ${
                      activeStage === 3 && !reducedMotion && i % 5 === 0 ? 'bg-violet-400/25' : ''
                    }`}
                  />
                ))}
              </div>
            </div>
            <span className="block text-[10px] font-mono font-bold text-slate-200 mt-2">
              {activeStage <= 2 ? 'CENTER CROP 224' : '16×16 PATCHES'}
            </span>
            <span className="block text-[9px] font-mono text-violet-300">256 × (14×14)</span>
          </button>

          {/* 4. PATCH EMBEDDINGS + POSITIONAL INFO */}
          <button
            type="button"
            onClick={() => setInspectedId(4)}
            className={`p-3 rounded-xl border text-center transition-all shrink-0 ${
              activeStage === 4
                ? 'border-violet-400 bg-violet-950/30 ring-2 ring-violet-500/30'
                : activeStage > 4
                ? 'border-violet-800/50 bg-slate-900/70'
                : 'border-slate-800 bg-slate-900/40 opacity-65'
            }`}
          >
            <div className="grid grid-cols-2 gap-1.5 py-1">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center gap-1">
                  <span
                    className={`w-3 h-3 rounded-full ${
                      activeStage >= 4 ? 'bg-violet-400' : 'bg-slate-700'
                    }`}
                  />
                  <span className="text-[9px] font-mono text-emerald-400 font-bold">+p{i + 1}</span>
                </div>
              ))}
            </div>
            <span className="block text-[10px] font-mono font-bold text-slate-200 mt-1.5">PATCH EMBED + POS</span>
            <span className="block text-[9px] font-mono text-slate-400">257 × 1024</span>
          </button>

          {/* 5. CONCEPTUAL SELF-ATTENTION VISUALIZATION */}
          <button
            type="button"
            onClick={() => setInspectedId(5)}
            className={`p-3 rounded-xl border text-center transition-all shrink-0 ${
              activeStage === 5
                ? 'border-violet-400 bg-violet-950/30 ring-2 ring-violet-500/30'
                : activeStage > 5
                ? 'border-violet-800/50 bg-slate-900/70'
                : 'border-slate-800 bg-slate-900/40 opacity-65'
            }`}
          >
            <svg width="160" height="72" viewBox="0 0 160 72" className="mx-auto">
              {/* Curved attention arcs between representative token nodes */}
              {[
                'M 16 54 Q 48 12 80 54',
                'M 16 54 Q 72 6 128 54',
                'M 38 54 Q 72 18 106 54',
                'M 58 54 Q 96 14 144 54',
              ].map((d, idx) => (
                <g key={idx}>
                  <path
                    d={d}
                    fill="none"
                    stroke={activeStage === 5 ? '#a78bfa' : activeStage > 5 ? '#5b21b6' : '#334155'}
                    strokeWidth={activeStage === 5 ? '1.6' : '1'}
                    opacity={activeStage >= 5 ? 0.85 : 0.45}
                  />
                  {!reducedMotion && activeStage === 5 && (
                    <circle r="2.5" fill="#ddd6fe">
                      <animateMotion path={d} dur={`${1.1 / speed}s`} repeatCount="indefinite" />
                    </circle>
                  )}
                </g>
              ))}
              {/* 8 representative token nodes */}
              {[16, 38, 58, 80, 106, 128, 144].map((x, i) => (
                <circle
                  key={i}
                  cx={x}
                  cy="54"
                  r="4"
                  fill={activeStage >= 5 ? '#8b5cf6' : '#475569'}
                  stroke="#ddd6fe"
                  strokeWidth="1"
                />
              ))}
            </svg>
            <span className="block text-[10px] font-mono font-bold text-violet-300 mt-1">
              CONCEPTUAL SELF-ATTENTION
            </span>
            <span className="block text-[9px] font-mono text-slate-400">
              4 Head Groups (16 ViT Heads)
            </span>
          </button>

          {/* 6. 24 TRANSFORMER BLOCKS STACK */}
          <button
            type="button"
            onClick={() => setInspectedId(6)}
            className={`p-3 rounded-xl border text-center transition-all shrink-0 ${
              activeStage === 6
                ? 'border-violet-400 bg-violet-950/30 ring-2 ring-violet-500/30'
                : activeStage > 6
                ? 'border-violet-800/50 bg-slate-900/70'
                : 'border-slate-800 bg-slate-900/40 opacity-65'
            }`}
          >
            <div className="space-y-1 w-28 mx-auto">
              <div className="px-2 py-1 rounded bg-violet-950/60 border border-violet-500/40 text-[9px] font-mono text-violet-200">
                LN → MSA → MLP
              </div>
              <div className="h-1.5 rounded bg-slate-800 border border-slate-700 mx-1" />
              <div className="h-1.5 rounded bg-slate-800 border border-slate-700 mx-2" />
              <div className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[9px] font-mono text-slate-300">
                ×24 ViT Blocks
              </div>
            </div>
            <span className="block text-[10px] font-mono font-bold text-slate-200 mt-2">TRANSFORMER</span>
            <span className="block text-[9px] font-mono text-slate-400">Frozen CLIP ViT-L/14</span>
          </button>

          {/* 7. 768-D CLIP REPRESENTATION */}
          <button
            type="button"
            onClick={() => setInspectedId(7)}
            className={`p-3 rounded-xl border text-center transition-all shrink-0 ${
              activeStage === 7
                ? 'border-violet-400 bg-violet-950/30 ring-2 ring-violet-500/30'
                : activeStage > 7
                ? 'border-violet-800/50 bg-slate-900/70'
                : 'border-slate-800 bg-slate-900/40 opacity-65'
            }`}
          >
            <div className="grid grid-cols-3 gap-1 w-10 mx-auto py-1">
              {Array.from({ length: 12 }).map((_, i) => (
                <span
                  key={i}
                  className={`w-2 h-2 rounded-full ${
                    activeStage >= 7 ? 'bg-violet-400' : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>
            <span className="block text-[10px] font-mono font-bold text-violet-300 mt-1">CLIP FEATURES</span>
            <span className="block text-[9px] font-mono text-slate-400">768-D Vector</span>
          </button>

          {/* 8. UNIVFD LINEAR HEAD */}
          <button
            type="button"
            onClick={() => setInspectedId(8)}
            className={`p-3 rounded-xl border text-center transition-all shrink-0 ${
              activeStage === 8
                ? 'border-violet-400 bg-violet-950/30 ring-2 ring-violet-500/30'
                : activeStage > 8
                ? 'border-violet-800/50 bg-slate-900/70'
                : 'border-slate-800 bg-slate-900/40 opacity-65'
            }`}
          >
            <svg width="64" height="52" viewBox="0 0 64 52" className="mx-auto">
              {[8, 20, 32, 44].map((y, idx) => (
                <g key={idx}>
                  <line x1="10" y1={y} x2="52" y2="26" stroke={activeStage >= 8 ? '#a78bfa' : '#334155'} strokeWidth="1.4" />
                  <circle cx="10" cy={y} r="3" fill={activeStage >= 8 ? '#c4b5fd' : '#475569'} />
                </g>
              ))}
              <circle cx="52" cy="26" r="6" fill={activeStage >= 8 ? '#7c3aed' : '#334155'} stroke="#ede9fe" strokeWidth="1.5" />
            </svg>
            <span className="block text-[10px] font-mono font-bold text-slate-200 mt-1">UNIVFD HEAD</span>
            <span className="block text-[9px] font-mono text-slate-400">Linear(768→1)</span>
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-slate-400 border-t border-slate-800/70 pt-2">
          <span>Schematic self-attention visualization (not measured attention weights)</span>
          <span>Raw 768-D CLIP embedding → fc_weights.pth</span>
        </div>
      </div>

      {/* Stage Inspector */}
      <div className="rounded-xl p-4 bg-slate-950/60 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-violet-400" />
            Stage Inspector: {inspectedStage.name}
          </span>
          <span className="text-[10px] font-mono text-violet-300 bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/20">
            {inspectedStage.type}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] font-mono">
          <div className="p-2 rounded bg-slate-900/70 border border-slate-800">
            <span className="text-slate-500 block text-[9px]">Input Shape</span>
            <span className="text-slate-200">{inspectedStage.inputShape}</span>
          </div>
          <div className="p-2 rounded bg-slate-900/70 border border-slate-800">
            <span className="text-slate-500 block text-[9px]">Output Shape</span>
            <span className="text-violet-300">{inspectedStage.outputShape}</span>
          </div>
          <div className="p-2 rounded bg-slate-900/70 border border-slate-800">
            <span className="text-slate-500 block text-[9px]">Specification</span>
            <span className="text-slate-200">{inspectedStage.details}</span>
          </div>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">{inspectedStage.purpose}</p>
      </div>

      {/* Stage 9 Output Node */}
      {activeStage >= 9 && (
        <div className="rounded-xl p-5 bg-slate-950/90 border border-violet-500/40 space-y-4">
          {isWaitingInference && !prediction ? (
            <div className="py-4 text-center text-xs font-mono text-violet-300 animate-pulse">
              WAITING FOR MODEL INFERENCE...
            </div>
          ) : prediction ? (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-xl border ${
                      prediction.label === 'ai_generated'
                        ? 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                        : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                    }`}
                  >
                    {prediction.label === 'ai_generated' ? (
                      <AlertTriangle className="w-5 h-5" />
                    ) : (
                      <ShieldCheck className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-violet-400">
                      ANALYSIS COMPLETE • UNIVERSALFAKEDETECT
                    </span>
                    <h4
                      className={`text-xl font-extrabold ${
                        prediction.label === 'ai_generated' ? 'text-amber-300' : 'text-emerald-300'
                      }`}
                    >
                      {prediction.display_label}
                    </h4>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs font-mono text-slate-300">
                  <span>Raw Logit: <strong className="text-white">{prediction.raw_logit?.toFixed(4)}</strong></span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-violet-400" />
                    {prediction.inference_ms} ms
                  </span>
                  <span className="flex items-center gap-1 uppercase">
                    <Cpu className="w-3.5 h-3.5 text-violet-400" />
                    {prediction.device}
                  </span>
                </div>
              </div>

              <ScoreMeter score={prediction.score} threshold={prediction.threshold || 0.5} />
            </div>
          ) : (
            <div className="text-center text-xs text-slate-400 py-2">
              Schematic walkthrough complete. Upload an image above and click <strong>Run Visualization</strong> to display a real UniversalFakeDetect Model Score.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
