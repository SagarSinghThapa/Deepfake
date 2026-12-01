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

export const CNN_STAGES = [
  {
    id: 1,
    short: 'INPUT',
    name: 'Input Image',
    type: 'RGB Tensor',
    inputShape: 'Upload (H × W × 3)',
    outputShape: '3 × 224 × 224',
    channels: 3,
    kernel: 'CenterCrop(224)',
    stride: '—',
    params: '0',
    purpose: 'Converts uploaded RGB image to normalized 224×224 tensor.',
  },
  {
    id: 2,
    short: 'HIGH-PASS STEM',
    name: 'High-Pass Stem + Conv3×3',
    type: 'HighPassStem + Conv-BN-ReLU',
    inputShape: '3 × 224 × 224',
    outputShape: '32 × 224 × 224',
    channels: '6 → 32',
    kernel: '3×3 avg blur residual + 3×3 Conv',
    stride: '1',
    params: '1,792',
    purpose: 'Emphasizes high-frequency residual patterns (hp = x − blur(x)) concatenated with RGB that may contain image-generation artifacts.',
  },
  {
    id: 3,
    short: 'RES STAGE 1',
    name: 'Residual Stage 1 (2 BasicBlocks)',
    type: 'Residual Blocks (Main + Skip)',
    inputShape: '32 × 224 × 224',
    outputShape: '32 × 224 × 224',
    channels: 32,
    kernel: '3×3 (×2 per block)',
    stride: '1',
    params: '37,120',
    purpose: 'Extracts local edge and noise-residual textures while preserving gradient flow via identity skip connections.',
  },
  {
    id: 4,
    short: 'RES STAGE 2',
    name: 'Residual Stage 2 (2 BasicBlocks)',
    type: 'Downsampling Residual Stage',
    inputShape: '32 × 224 × 224',
    outputShape: '64 × 112 × 112',
    channels: 64,
    kernel: '3×3 + 1×1 projection',
    stride: '2 (block 1), 1 (block 2)',
    params: '131,840',
    purpose: 'Reduces spatial resolution (224→112) while doubling feature depth to 64 channels.',
  },
  {
    id: 5,
    short: 'RES STAGE 3',
    name: 'Residual Stage 3 (2 BasicBlocks)',
    type: 'Downsampling Residual Stage',
    inputShape: '64 × 112 × 112',
    outputShape: '128 × 56 × 56',
    channels: 128,
    kernel: '3×3 + 1×1 projection',
    stride: '2 (block 1), 1 (block 2)',
    params: '525,824',
    purpose: 'Captures mid-level spatial patterns across 128 feature maps at 56×56 resolution.',
  },
  {
    id: 6,
    short: 'RES STAGE 4',
    name: 'Residual Stage 4 (2 BasicBlocks)',
    type: 'Downsampling Residual Stage',
    inputShape: '128 × 56 × 56',
    outputShape: '256 × 28 × 28',
    channels: 256,
    kernel: '3×3 + 1×1 projection',
    stride: '2 (block 1), 1 (block 2)',
    params: '2,099,328',
    purpose: 'Builds high-level 256-channel representations at 28×28 spatial resolution.',
  },
  {
    id: 7,
    short: 'FEATURE VECTOR',
    name: 'Global Average Pooling (GAP)',
    type: 'AdaptiveAvgPool2d(1)',
    inputShape: '256 × 28 × 28',
    outputShape: '256-D Vector',
    channels: 256,
    kernel: '28×28 global pool',
    stride: '—',
    params: '0',
    purpose: 'Reduces spatial resolution to 1×1 while preserving channel-wise learned features.',
  },
  {
    id: 8,
    short: 'CLASSIFIER',
    name: 'Dropout + Linear Head',
    type: 'Dropout(0.3) → Linear(256, 1)',
    inputShape: '256-D Vector',
    outputShape: '1 Scalar Logit',
    channels: '256 → 1',
    kernel: 'Fully Connected',
    stride: '—',
    params: '257',
    purpose: 'Projects the 256-D representation to a scalar logit, then applies sigmoid to produce the Model Score.',
  },
  {
    id: 9,
    short: 'RESULT',
    name: 'Model Score & Decision',
    type: 'Sigmoid(logit) ≥ 0.5',
    inputShape: '1 Scalar Logit',
    outputShape: 'Score ∈ [0, 1]',
    channels: '1',
    kernel: 'Threshold = 0.5',
    stride: '—',
    params: '—',
    purpose: 'Outputs Likely Real (< 0.5) or Likely AI-generated (≥ 0.5) from real backend inference.',
  },
];

function FeatureStack({ count, sizeClass, active, passed, color = 'indigo', label }) {
  const planes = Math.min(count, 6);
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative flex items-center justify-center" style={{ width: sizeClass + 18, height: sizeClass + 18 }}>
        {Array.from({ length: planes }).map((_, i) => {
          const offset = i * 3;
          return (
            <div
              key={i}
              style={{
                width: sizeClass,
                height: sizeClass,
                transform: `translate(${offset - (planes * 1.5)}px, ${offset - (planes * 1.5)}px)`,
              }}
              className={`absolute rounded border transition-all duration-300 ${
                active
                  ? `bg-${color}-500/25 border-${color}-400 shadow-sm shadow-${color}-500/30`
                  : passed
                  ? `bg-${color}-950/50 border-${color}-700/60`
                  : 'bg-slate-900/70 border-slate-700/60 opacity-60'
              }`}
            />
          );
        })}
        {active && (
          <div
            className="absolute w-3.5 h-3.5 rounded-sm border border-amber-400 bg-amber-400/30 pointer-events-none animate-pulse"
            title="3×3 Convolution Kernel"
          />
        )}
      </div>
      <span className="text-[10px] font-mono text-slate-300 font-semibold">{label}</span>
    </div>
  );
}

export default function CNNVisualization({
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
  const currentInspectId = inspectedId || (activeStage >= 1 ? activeStage : 2);
  const inspectedStage = CNN_STAGES.find((s) => s.id === currentInspectId) || CNN_STAGES[1];

  const getAct = (layerName) =>
    prediction?.activations?.find((a) => a.layer === layerName);

  const isResidualActive = activeStage >= 3 && activeStage <= 6;

  return (
    <div
      className={`rounded-2xl bg-slate-900/75 border border-slate-800 shadow-2xl space-y-6 transition-all ${
        presentationMode ? 'p-6 sm:p-8 ring-1 ring-indigo-500/40' : 'p-5 sm:p-6'
      }`}
    >
      {/* Header + Playback Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              CUSTOM CNN V2
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-slate-300 border border-slate-700">
              FROM-SCRATCH EXPERIMENT
            </span>
            <span className="text-[11px] font-mono text-slate-400">2,796,161 params</span>
          </div>
          <h3 className={`font-bold text-white mt-1.5 ${presentationMode ? 'text-2xl' : 'text-lg'}`}>
            High-Pass Stem + 4-Stage Residual CNN Pipeline
          </h3>
          {!presentationMode && (
            <p className="text-xs text-slate-400 mt-0.5">
              Schematic architecture visualization — final prediction uses real CustomCNNV2 backend inference.
            </p>
          )}
        </div>

        {/* Viva & Playback Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {!isPlaying ? (
            <button
              type="button"
              onClick={onPlay}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md transition-colors"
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
                  speed === s ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:text-white'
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
        {CNN_STAGES.map((stage) => {
          const isActive = activeStage === stage.id;
          const isPassed = activeStage > stage.id;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setInspectedId(stage.id)}
              className={`px-2 py-1.5 rounded-lg text-[10px] font-mono font-bold border text-left transition-all ${
                isActive
                  ? 'bg-indigo-600/30 border-indigo-400 text-white shadow-sm'
                  : isPassed
                  ? 'bg-indigo-950/40 border-indigo-800/60 text-indigo-300'
                  : 'bg-slate-950/60 border-slate-800 text-slate-500 hover:text-slate-300'
              }`}
            >
              <span className="block text-[9px] opacity-75">0{stage.id}</span>
              <span className="truncate block">{stage.short}</span>
            </button>
          );
        })}
      </div>

      {/* Main Dynamic Pipeline Canvas (Horizontal on desktop, Vertical/Compact on mobile) */}
      <div className="rounded-2xl bg-slate-950/80 border border-slate-800/90 p-4 sm:p-6 overflow-x-auto">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4 min-w-0 lg:min-w-[820px]">
          {/* 1. INPUT */}
          <button
            type="button"
            onClick={() => setInspectedId(1)}
            className={`p-3 rounded-xl border text-center transition-all shrink-0 ${
              activeStage === 1
                ? 'border-indigo-400 bg-indigo-950/30 ring-2 ring-indigo-500/30'
                : activeStage > 1
                ? 'border-indigo-800/50 bg-slate-900/70'
                : 'border-slate-800 bg-slate-900/40 opacity-65'
            }`}
          >
            <div className="w-16 h-16 mx-auto rounded-lg overflow-hidden bg-slate-800 border border-slate-700 flex items-center justify-center">
              {previewUrl ? (
                <img src={previewUrl} alt="Input" className="w-full h-full object-cover" />
              ) : (
                <div className="grid grid-cols-3 gap-0.5 w-10 h-10 p-1">
                  <div className="bg-rose-500/60 rounded-sm" />
                  <div className="bg-emerald-500/60 rounded-sm" />
                  <div className="bg-sky-500/60 rounded-sm" />
                </div>
              )}
            </div>
            <span className="block text-[10px] font-mono font-bold text-slate-200 mt-2">INPUT</span>
            <span className="block text-[9px] font-mono text-slate-400">224×224×3</span>
          </button>

          {/* Connector */}
          <svg className="w-6 h-4 hidden lg:block shrink-0" viewBox="0 0 24 16">
            <line x1="0" y1="8" x2="24" y2="8" stroke={activeStage >= 2 ? '#818cf8' : '#334155'} strokeWidth={activeStage >= 2 ? '2' : '1'} />
            {!reducedMotion && activeStage === 2 && (
              <circle r="3" cy="8" fill="#a5b4fc">
                <animate attributeName="cx" from="0" to="24" dur={`${0.7 / speed}s`} repeatCount="indefinite" />
              </circle>
            )}
          </svg>

          {/* 2. HIGH-PASS STEM */}
          <button
            type="button"
            onClick={() => setInspectedId(2)}
            title="Emphasizes high-frequency residual patterns that may contain image-generation artifacts."
            className={`p-3 rounded-xl border text-center transition-all shrink-0 ${
              activeStage === 2
                ? 'border-amber-400 bg-amber-950/20 ring-2 ring-amber-500/30'
                : activeStage > 2
                ? 'border-indigo-800/50 bg-slate-900/70'
                : 'border-slate-800 bg-slate-900/40 opacity-65'
            }`}
          >
            <div className="w-16 h-16 mx-auto rounded-lg overflow-hidden bg-slate-900 border border-amber-500/40 relative flex items-center justify-center">
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="High-pass residual"
                  className="w-full h-full object-cover opacity-50 contrast-200 saturate-0 invert"
                />
              )}
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-mono font-bold text-amber-300 bg-slate-950/40">
                x−blur(x)
              </span>
            </div>
            <span className="block text-[10px] font-mono font-bold text-amber-300 mt-2">HIGH-PASS STEM</span>
            <span className="block text-[9px] font-mono text-slate-400">6→32ch • 224²</span>
          </button>

          {/* 3-6. SPATIAL RESOLUTION ↓ | FEATURE DEPTH ↑ */}
          <div className="flex flex-wrap lg:flex-nowrap items-center justify-center gap-3 p-3 rounded-xl bg-slate-900/40 border border-slate-800/80">
            <button type="button" onClick={() => setInspectedId(3)} className="text-center focus:outline-none">
              <FeatureStack count={4} sizeClass={44} active={activeStage === 3} passed={activeStage > 3} label="Res1 ×32 (224²)" />
            </button>
            <button type="button" onClick={() => setInspectedId(4)} className="text-center focus:outline-none">
              <FeatureStack count={5} sizeClass={36} active={activeStage === 4} passed={activeStage > 4} label="Res2 ×64 (112²)" />
            </button>
            <button type="button" onClick={() => setInspectedId(5)} className="text-center focus:outline-none">
              <FeatureStack count={6} sizeClass={28} active={activeStage === 5} passed={activeStage > 5} label="Res3 ×128 (56²)" />
            </button>
            <button type="button" onClick={() => setInspectedId(6)} className="text-center focus:outline-none">
              <FeatureStack count={6} sizeClass={22} active={activeStage === 6} passed={activeStage > 6} label="Res4 ×256 (28²)" />
            </button>
          </div>

          {/* 7. GAP FEATURE VECTOR */}
          <button
            type="button"
            onClick={() => setInspectedId(7)}
            className={`p-3 rounded-xl border text-center transition-all shrink-0 ${
              activeStage === 7
                ? 'border-indigo-400 bg-indigo-950/30 ring-2 ring-indigo-500/30'
                : activeStage > 7
                ? 'border-indigo-800/50 bg-slate-900/70'
                : 'border-slate-800 bg-slate-900/40 opacity-65'
            }`}
          >
            <div className="flex flex-col gap-1 items-center py-1">
              {Array.from({ length: 6 }).map((_, i) => (
                <span
                  key={i}
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    activeStage >= 7 ? 'bg-indigo-400' : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>
            <span className="block text-[10px] font-mono font-bold text-slate-200 mt-1">GAP POOL</span>
            <span className="block text-[9px] font-mono text-indigo-300">256-D Vector</span>
          </button>

          {/* 8. CLASSIFIER NEURON FAN-IN */}
          <button
            type="button"
            onClick={() => setInspectedId(8)}
            className={`p-3 rounded-xl border text-center transition-all shrink-0 ${
              activeStage === 8
                ? 'border-indigo-400 bg-indigo-950/30 ring-2 ring-indigo-500/30'
                : activeStage > 8
                ? 'border-indigo-800/50 bg-slate-900/70'
                : 'border-slate-800 bg-slate-900/40 opacity-65'
            }`}
          >
            <svg width="72" height="58" viewBox="0 0 72 58" className="mx-auto">
              {[8, 20, 32, 44, 52].map((y, idx) => (
                <g key={idx}>
                  <line
                    x1="10"
                    y1={y}
                    x2="58"
                    y2="29"
                    stroke={activeStage >= 8 ? '#818cf8' : '#334155'}
                    strokeWidth={activeStage === 8 ? '1.8' : '1'}
                  />
                  <circle cx="10" cy={y} r="3" fill={activeStage >= 8 ? '#a5b4fc' : '#475569'} />
                </g>
              ))}
              <circle cx="58" cy="29" r="6" fill={activeStage >= 8 ? '#6366f1' : '#334155'} stroke="#c7d2fe" strokeWidth="1.5" />
            </svg>
            <span className="block text-[10px] font-mono font-bold text-slate-200 mt-1">CLASSIFIER</span>
            <span className="block text-[9px] font-mono text-slate-400">Linear(256→1)</span>
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-slate-400 border-t border-slate-800/70 pt-2">
          <span>SPATIAL RESOLUTION ↓ (224² → 112² → 56² → 28²)</span>
          <span>FEATURE DEPTH ↑ (3 → 32 → 64 → 128 → 256)</span>
        </div>
      </div>

      {/* Residual BasicBlock Anatomy (Main Path + Skip/Identity Path) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div
          className={`rounded-xl p-4 border transition-all ${
            isResidualActive
              ? 'bg-indigo-950/20 border-indigo-500/40'
              : 'bg-slate-950/60 border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
              Residual BasicBlock Anatomy (Main + Skip Path)
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              {isResidualActive ? `Active: Stage ${activeStage - 2}` : '2 Blocks / Stage'}
            </span>
          </div>

          <svg viewBox="0 0 420 115" className="w-full h-28">
            {/* Main Path */}
            <path
              d="M 20 75 L 385 75"
              fill="none"
              stroke={isResidualActive ? '#818cf8' : '#334155'}
              strokeWidth={isResidualActive ? '2.5' : '1.5'}
            />
            {/* Skip / Identity Path */}
            <path
              d="M 55 75 L 55 24 L 330 24 L 330 63"
              fill="none"
              stroke={isResidualActive ? '#34d399' : '#334155'}
              strokeWidth={isResidualActive ? '2.5' : '1.5'}
              strokeDasharray="4 3"
            />
            <text x="192" y="16" textAnchor="middle" fill={isResidualActive ? '#6ee7b7' : '#64748b'} fontSize="10" fontFamily="monospace">
              Skip / Identity Path
            </text>

            {/* Moving particles */}
            {!reducedMotion && isResidualActive && (
              <>
                <circle r="3.5" cy="75" fill="#a5b4fc">
                  <animate attributeName="cx" from="20" to="330" dur={`${1.2 / speed}s`} repeatCount="indefinite" />
                </circle>
                <circle r="3.5" fill="#6ee7b7">
                  <animateMotion path="M 55 75 L 55 24 L 330 24 L 330 63" dur={`${1.2 / speed}s`} repeatCount="indefinite" />
                </circle>
              </>
            )}

            {/* Main path nodes */}
            {[
              { x: 35, label: 'IN' },
              { x: 105, label: 'Conv' },
              { x: 165, label: 'BN' },
              { x: 220, label: 'ReLU' },
              { x: 275, label: 'Conv+BN' },
            ].map((n) => (
              <g key={n.label}>
                <rect x={n.x - 22} y="60" width="44" height="28" rx="6" fill="#0f172a" stroke={isResidualActive ? '#6366f1' : '#334155'} />
                <text x={n.x} y="78" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontFamily="monospace">
                  {n.label}
                </text>
              </g>
            ))}

            {/* ADD node */}
            <circle cx="330" cy="75" r="12" fill="#0f172a" stroke={isResidualActive ? '#34d399' : '#475569'} strokeWidth="2" />
            <text x="330" y="79" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="bold">
              +
            </text>

            {/* Final ReLU */}
            <rect x="358" y="60" width="44" height="28" rx="6" fill="#0f172a" stroke={isResidualActive ? '#818cf8' : '#334155'} />
            <text x="380" y="78" textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontFamily="monospace">
              ReLU
            </text>
          </svg>
        </div>

        {/* Layer Inspector */}
        <div className="rounded-xl p-4 bg-slate-950/60 border border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-indigo-400" />
              Layer Inspector: {inspectedStage.name}
            </span>
            <span className="text-[10px] font-mono text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
              {inspectedStage.type}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-mono">
            <div className="p-2 rounded bg-slate-900/70 border border-slate-800">
              <span className="text-slate-500 block text-[9px]">Input Shape</span>
              <span className="text-slate-200">{inspectedStage.inputShape}</span>
            </div>
            <div className="p-2 rounded bg-slate-900/70 border border-slate-800">
              <span className="text-slate-500 block text-[9px]">Output Shape</span>
              <span className="text-indigo-300">{inspectedStage.outputShape}</span>
            </div>
            <div className="p-2 rounded bg-slate-900/70 border border-slate-800">
              <span className="text-slate-500 block text-[9px]">Parameters</span>
              <span className="text-slate-200">{inspectedStage.params}</span>
            </div>
            <div className="p-2 rounded bg-slate-900/70 border border-slate-800">
              <span className="text-slate-500 block text-[9px]">Kernel / Op</span>
              <span className="text-slate-200">{inspectedStage.kernel}</span>
            </div>
            <div className="p-2 rounded bg-slate-900/70 border border-slate-800">
              <span className="text-slate-500 block text-[9px]">Stride</span>
              <span className="text-slate-200">{inspectedStage.stride}</span>
            </div>
            <div className="p-2 rounded bg-slate-900/70 border border-slate-800">
              <span className="text-slate-500 block text-[9px]">Measured Mean Act</span>
              <span className="text-emerald-300">
                {inspectedStage.id === 2 && getAct('Stem')
                  ? getAct('Stem').mean_activation
                  : inspectedStage.id >= 3 && inspectedStage.id <= 6 && getAct(`ResStage ${inspectedStage.id - 2}`)
                  ? getAct(`ResStage ${inspectedStage.id - 2}`).mean_activation
                  : 'On inference'}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">{inspectedStage.purpose}</p>
        </div>
      </div>

      {/* Stage 9 Output Node */}
      {activeStage >= 9 && (
        <div className="rounded-xl p-5 bg-slate-950/90 border border-indigo-500/40 space-y-4">
          {isWaitingInference && !prediction ? (
            <div className="py-4 text-center text-xs font-mono text-indigo-300 animate-pulse">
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
                    <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400">
                      ANALYSIS COMPLETE • CUSTOM CNN V2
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
                    <Clock className="w-3.5 h-3.5 text-indigo-400" />
                    {prediction.inference_ms} ms
                  </span>
                  <span className="flex items-center gap-1 uppercase">
                    <Cpu className="w-3.5 h-3.5 text-indigo-400" />
                    {prediction.device}
                  </span>
                </div>
              </div>

              <ScoreMeter score={prediction.score} threshold={prediction.threshold || 0.5} />
            </div>
          ) : (
            <div className="text-center text-xs text-slate-400 py-2">
              Schematic walkthrough complete. Upload an image above and click <strong>Run Visualization</strong> to display a real Custom CNN V2 Model Score.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
