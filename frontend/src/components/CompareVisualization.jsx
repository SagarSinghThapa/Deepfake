import React from 'react';
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  Maximize2,
  Minimize2,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Cpu
} from 'lucide-react';
import ScoreMeter from './ScoreMeter';

const CNN_BRANCH = [
  'Input (224×224×3)',
  'High-Pass Stem (x−blur)',
  'ResStage 1 (32ch)',
  'ResStage 2 (64ch)',
  'ResStage 3 (128ch)',
  'ResStage 4 (256ch)',
  'GAP Feature Vector (256-D)',
  'Linear Classifier (256→1)',
  'Actual Result',
];

const UNIV_BRANCH = [
  'Input Image',
  'CenterCrop(224) + CLIP Norm',
  '16×16 Image Patches',
  'Patch Embeddings + Pos',
  'Conceptual Self-Attention',
  '24 ViT-L/14 Transformer Blocks',
  '768-D CLIP Features',
  'UnivFD Linear Head (768→1)',
  'Actual Result',
];

export default function CompareVisualization({
  activeStage = 0,
  isPlaying = false,
  isWaitingInference = false,
  speed = 1,
  onPlay,
  onPause,
  onStep,
  onRestart,
  onSpeedChange,
  comparisonResult = null,
  previewUrl = null,
  reducedMotion = false,
  presentationMode = false,
  onTogglePresentation,
  hasImage = false,
}) {
  const cnn = comparisonResult?.custom_cnn;
  const univ = comparisonResult?.univfd;
  const agrees = comparisonResult?.agreement;

  return (
    <div
      className={`rounded-2xl bg-slate-900/75 border border-slate-800 shadow-2xl space-y-6 transition-all ${
        presentationMode ? 'p-6 sm:p-8 ring-1 ring-indigo-500/40' : 'p-5 sm:p-6'
      }`}
    >
      {/* Header + Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              COMPARE MODE
            </span>
            <span className="text-[11px] font-mono text-slate-400">
              Dual Simultaneous Execution
            </span>
          </div>
          <h3 className={`font-bold text-white mt-1.5 ${presentationMode ? 'text-2xl' : 'text-lg'}`}>
            Custom CNN V2 vs. UniversalFakeDetect
          </h3>
          {!presentationMode && (
            <p className="text-xs text-slate-400 mt-0.5">
              Schematic architecture visualization — final predictions use real backend inference on the same image.
            </p>
          )}
        </div>

        {/* Playback Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {!isPlaying ? (
            <button
              type="button"
              onClick={onPlay}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-md transition-colors"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{hasImage && !comparisonResult && activeStage === 0 ? 'Run Visualization' : 'Play'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onPause}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white shadow-md transition-colors"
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
          >
            <SkipForward className="w-3.5 h-3.5" />
            <span>Step</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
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
          >
            {presentationMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">Presentation Mode</span>
          </button>
        </div>
      </div>

      {/* Top Center: SAME INPUT IMAGE + Branching SVG */}
      <div className="flex flex-col items-center">
        <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-700/80 flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-800 border border-slate-700 shrink-0 flex items-center justify-center">
            {previewUrl ? (
              <img src={previewUrl} alt="Shared input" className="w-full h-full object-cover" />
            ) : (
              <span className="text-[9px] font-mono text-slate-400">224²</span>
            )}
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400 block font-bold">
              SAME INPUT IMAGE
            </span>
            <span className="text-xs text-slate-300">Branched identically to both models</span>
          </div>
        </div>

        {/* Branching SVG */}
        <svg viewBox="0 0 400 44" className="w-full max-w-md h-10 hidden md:block">
          <path
            d="M 200 0 L 200 18 L 80 18 L 80 44"
            fill="none"
            stroke={activeStage >= 1 ? '#818cf8' : '#334155'}
            strokeWidth={activeStage >= 1 ? '2' : '1.5'}
          />
          <path
            d="M 200 0 L 200 18 L 320 18 L 320 44"
            fill="none"
            stroke={activeStage >= 1 ? '#a78bfa' : '#334155'}
            strokeWidth={activeStage >= 1 ? '2' : '1.5'}
          />
          {!reducedMotion && activeStage >= 1 && activeStage < 9 && (
            <>
              <circle r="3" fill="#a5b4fc">
                <animateMotion path="M 200 0 L 200 18 L 80 18 L 80 44" dur={`${1.0 / speed}s`} repeatCount="indefinite" />
              </circle>
              <circle r="3" fill="#ddd6fe">
                <animateMotion path="M 200 0 L 200 18 L 320 18 L 320 44" dur={`${1.0 / speed}s`} repeatCount="indefinite" />
              </circle>
            </>
          )}
        </svg>
      </div>

      {/* Dual Branches: Custom CNN V2 first on mobile, side-by-side on desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Branch: Custom CNN V2 */}
        <div className="rounded-2xl bg-slate-950/75 border border-indigo-500/30 p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                EXPERIMENTAL BASELINE
              </span>
              <h4 className="text-base font-bold text-white mt-1 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-400" />
                CUSTOM CNN V2
              </h4>
            </div>
            <span className="text-[11px] font-mono text-slate-400">2.8M params</span>
          </div>

          <div className="space-y-1.5">
            {CNN_BRANCH.map((step, i) => {
              const stepNum = i + 1;
              const isAct = activeStage === stepNum;
              const isDone = activeStage > stepNum;
              return (
                <div
                  key={step}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono border flex items-center justify-between transition-all ${
                    isAct
                      ? 'bg-indigo-600/25 border-indigo-400 text-white font-bold'
                      : isDone
                      ? 'bg-indigo-950/30 border-indigo-800/50 text-indigo-300'
                      : 'bg-slate-900/50 border-slate-800/70 text-slate-500'
                  }`}
                >
                  <span>0{stepNum}. {step}</span>
                  {isAct && !reducedMotion && (
                    <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Branch: UniversalFakeDetect */}
        <div className="rounded-2xl bg-slate-950/75 border border-violet-500/30 p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-violet-500/15 text-violet-300 border border-violet-500/30">
                PRETRAINED BASELINE
              </span>
              <h4 className="text-base font-bold text-white mt-1 flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-violet-400" />
                UNIVERSALFAKEDETECT
              </h4>
            </div>
            <span className="text-[11px] font-mono text-slate-400">CLIP ViT-L/14</span>
          </div>

          <div className="space-y-1.5">
            {UNIV_BRANCH.map((step, i) => {
              const stepNum = i + 1;
              const isAct = activeStage === stepNum;
              const isDone = activeStage > stepNum;
              return (
                <div
                  key={step}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono border flex items-center justify-between transition-all ${
                    isAct
                      ? 'bg-violet-600/25 border-violet-400 text-white font-bold'
                      : isDone
                      ? 'bg-violet-950/30 border-violet-800/50 text-violet-300'
                      : 'bg-slate-900/50 border-slate-800/70 text-slate-500'
                  }`}
                >
                  <span>0{stepNum}. {step}</span>
                  {isAct && !reducedMotion && (
                    <span className="w-2 h-2 rounded-full bg-violet-400 animate-ping" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Stage 9 Compare Result */}
      {activeStage >= 9 && (
        <div className="space-y-4">
          {isWaitingInference && !comparisonResult ? (
            <div className="p-5 rounded-xl bg-slate-950/90 border border-indigo-500/30 text-center text-xs font-mono text-indigo-300 animate-pulse">
              WAITING FOR MODEL INFERENCE...
            </div>
          ) : cnn && univ ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-950/90 border border-indigo-500/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-indigo-300">CUSTOM CNN V2</span>
                    <span className="text-[11px] font-mono text-slate-400">{cnn.inference_ms} ms</span>
                  </div>
                  <div className={`text-lg font-extrabold ${cnn.label === 'ai_generated' ? 'text-amber-300' : 'text-emerald-300'}`}>
                    {cnn.display_label}
                  </div>
                  <ScoreMeter score={cnn.score} threshold={cnn.threshold || 0.5} />
                  <div className="text-[11px] font-mono text-slate-400">
                    Raw Logit: {cnn.raw_logit?.toFixed(4)} • Device: {cnn.device}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/90 border border-violet-500/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-violet-300">UNIVERSALFAKEDETECT</span>
                    <span className="text-[11px] font-mono text-slate-400">{univ.inference_ms} ms</span>
                  </div>
                  <div className={`text-lg font-extrabold ${univ.label === 'ai_generated' ? 'text-amber-300' : 'text-emerald-300'}`}>
                    {univ.display_label}
                  </div>
                  <ScoreMeter score={univ.score} threshold={univ.threshold || 0.5} />
                  <div className="text-[11px] font-mono text-slate-400">
                    Raw Logit: {univ.raw_logit?.toFixed(4)} • Device: {univ.device}
                  </div>
                </div>
              </div>

              {/* Agreement / Disagreement Banner (never average scores) */}
              <div
                className={`p-4 rounded-xl border flex items-center gap-3 ${
                  agrees
                    ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                    : 'bg-amber-950/30 border-amber-500/40 text-amber-300'
                }`}
              >
                {agrees ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
                <div className="text-xs">
                  <strong className="uppercase tracking-wider block">
                    {agrees ? '✓ MODELS AGREE' : '! MODELS DISAGREE'}
                  </strong>
                  <span className="text-slate-200">
                    {agrees
                      ? `Both models classify this image as ${cnn.display_label}.`
                      : 'Different architectures can respond differently to the same image. Predictions should be treated as evidence rather than definitive proof of authenticity.'}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 text-center text-xs text-slate-400">
              Schematic walkthrough complete. Upload an image above and click <strong>Run Visualization</strong> to compare real backend Model Scores.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
