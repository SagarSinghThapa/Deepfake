import React, { useState, useEffect, useRef } from 'react';
import {
  Layers,
  Cpu,
  Play,
  Sparkles,
  ArrowRight,
  GitCompare,
  Info,
  AlertTriangle
} from 'lucide-react';
import { getModelsInfo, predictCustomCNN, predictUnivFD, predictCompare } from '../services/api';
import ImageUploader from '../components/ImageUploader';
import ImagePreview from '../components/ImagePreview';
import CNNVisualization from '../components/CNNVisualization';
import UnivFDVisualization from '../components/UnivFDVisualization';
import CompareVisualization from '../components/CompareVisualization';
import TrainingCharts from '../components/TrainingCharts';
import ErrorState from '../components/ErrorState';

export default function Models() {
  const [modelsData, setModelsData] = useState(null);
  const [activeTab, setActiveTab] = useState('cnn'); // 'cnn', 'univfd', 'compare'
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  // Playback & Presentation state
  const [activeStage, setActiveStage] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isWaitingInference, setIsWaitingInference] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [presentationMode, setPresentationMode] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Real backend predictions
  const [cnnPrediction, setCnnPrediction] = useState(null);
  const [univfdPrediction, setUnivfdPrediction] = useState(null);
  const [compareResult, setCompareResult] = useState(null);
  const [error, setError] = useState(null);

  const inferenceStartedRef = useRef(false);

  useEffect(() => {
    getModelsInfo()
      .then(setModelsData)
      .catch((err) => setError(err.message));

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Playback interval loop (stops cleanly when paused, completed, or unmounted)
  useEffect(() => {
    if (!isPlaying) return;
    if (activeStage >= 9) {
      setIsPlaying(false);
      return;
    }

    const intervalMs = Math.round(700 / speed);
    const timer = setInterval(() => {
      setActiveStage((prev) => {
        if (prev >= 9) {
          setIsPlaying(false);
          return 9;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isPlaying, activeStage, speed]);

  const resetPlaybackOnly = () => {
    setIsPlaying(false);
    setActiveStage(0);
    setIsWaitingInference(false);
    inferenceStartedRef.current = false;
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setError(null);
    resetPlaybackOnly();
  };

  const handleImageSelected = (file) => {
    setError(null);
    setCnnPrediction(null);
    setUnivfdPrediction(null);
    setCompareResult(null);
    resetPlaybackOnly();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setCnnPrediction(null);
    setUnivfdPrediction(null);
    setCompareResult(null);
    resetPlaybackOnly();
  };

  const triggerBackendInferenceIfNeeded = async (tab) => {
    if (!selectedFile || inferenceStartedRef.current) return;
    if (tab === 'cnn' && cnnPrediction) return;
    if (tab === 'univfd' && univfdPrediction) return;
    if (tab === 'compare' && compareResult) return;

    inferenceStartedRef.current = true;
    setIsWaitingInference(true);
    setError(null);

    try {
      if (tab === 'cnn') {
        const res = await predictCustomCNN(selectedFile, true);
        setCnnPrediction(res);
      } else if (tab === 'univfd') {
        const res = await predictUnivFD(selectedFile);
        setUnivfdPrediction(res);
      } else {
        const res = await predictCompare(selectedFile, true);
        setCompareResult(res);
        setCnnPrediction(res.custom_cnn);
        setUnivfdPrediction(res.univfd);
      }
    } catch (err) {
      setError(err.message || 'Inference failed on the backend.');
    } finally {
      setIsWaitingInference(false);
    }
  };

  const handlePlay = () => {
    if (activeStage >= 9) {
      setActiveStage(1);
    } else if (activeStage === 0) {
      setActiveStage(1);
    }
    setIsPlaying(true);
    triggerBackendInferenceIfNeeded(activeTab);
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  const handleStep = () => {
    setIsPlaying(false);
    if (activeStage === 0) {
      triggerBackendInferenceIfNeeded(activeTab);
    }
    setActiveStage((prev) => Math.min(9, prev + 1));
  };

  const handleRestart = () => {
    setIsPlaying(false);
    setActiveStage(1);
    setIsPlaying(true);
    triggerBackendInferenceIfNeeded(activeTab);
  };

  const cnnMeta = modelsData?.custom_cnn;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Top Header */}
      {!presentationMode && (
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold">
            <GitCompare className="w-4 h-4" />
            <span>Dual Architecture Laboratory</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight uppercase">
            Explore the Models
          </h1>
          <p className="text-sm sm:text-base text-slate-300">
            See how two different visual architectures process an image.
          </p>
        </div>
      )}

      {/* Model Cards (Hidden in Presentation Mode) */}
      {!presentationMode && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Model Card A: Custom CNN V2 */}
          <div
            onClick={() => handleTabChange('cnn')}
            className={`cursor-pointer rounded-2xl p-6 border transition-all duration-300 flex flex-col justify-between ${
              activeTab === 'cnn'
                ? 'bg-slate-900/90 border-indigo-500 shadow-xl shadow-indigo-500/10 ring-1 ring-indigo-500'
                : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-extrabold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider">
                    FROM-SCRATCH EXPERIMENT
                  </span>
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700 uppercase tracking-wider">
                    EXPERIMENTAL BASELINE
                  </span>
                </div>
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4" />
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-white">CUSTOM CNN V2</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  A custom residual CNN trained from random initialization to investigate whether real-vs-AI visual artifacts can be learned directly from a limited leakage-free dataset.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs font-mono pt-2 border-t border-slate-800">
                <div>
                  <span className="text-slate-500 block text-[10px]">Architecture</span>
                  <span className="text-slate-200 font-semibold">High-Pass + 4 ResStages</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Parameters</span>
                  <span className="text-indigo-400 font-semibold">
                    {cnnMeta?.parameters ? cnnMeta.parameters.toLocaleString() : '2,796,161'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Train / Val Set</span>
                  <span className="text-slate-200 font-semibold">6,375 / 1,605</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Best Val Acc</span>
                  <span className="text-indigo-300 font-semibold">
                    {cnnMeta?.best_val_acc ? `${(cnnMeta.best_val_acc * 100).toFixed(2)}%` : '57.57%'}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              className={`mt-6 w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 ${
                activeTab === 'cnn'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span>Inspect Custom CNN V2</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Model Card B: UniversalFakeDetect */}
          <div
            onClick={() => handleTabChange('univfd')}
            className={`cursor-pointer rounded-2xl p-6 border transition-all duration-300 flex flex-col justify-between ${
              activeTab === 'univfd'
                ? 'bg-slate-900/90 border-violet-500 shadow-xl shadow-violet-500/10 ring-1 ring-violet-500'
                : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-extrabold bg-violet-500/20 text-violet-300 border border-violet-500/30 uppercase tracking-wider">
                    PRETRAINED BASELINE
                  </span>
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700 uppercase tracking-wider">
                    CLIP ViT-L/14
                  </span>
                </div>
                <div className="w-8 h-8 rounded-lg bg-violet-600/20 text-violet-400 flex items-center justify-center shrink-0">
                  <Cpu className="w-4 h-4" />
                </div>
              </div>

              <div>
                <h3 className="text-xl font-bold text-white">UNIVERSALFAKEDETECT</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Published pretrained detector (Ojha et al., CVPR 2023) using frozen OpenAI CLIP ViT-L/14 visual representations (768-D) and a linear classification head.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs font-mono pt-2 border-t border-slate-800">
                <div>
                  <span className="text-slate-500 block text-[10px]">Architecture</span>
                  <span className="text-slate-200 font-semibold">CLIP ViT-L/14 + Head</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Feature Vector</span>
                  <span className="text-violet-400 font-semibold">768-D Un-normalized</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Backbone Source</span>
                  <span className="text-slate-200 font-semibold">OpenAI Pretrained</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Published In</span>
                  <span className="text-violet-300 font-semibold">CVPR 2023</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              className={`mt-6 w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2 ${
                activeTab === 'univfd'
                  ? 'bg-violet-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span>Inspect UniversalFakeDetect</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Model Selectors */}
      <div className="flex items-center justify-center">
        <div className="inline-flex flex-wrap justify-center p-1.5 rounded-2xl bg-slate-900 border border-slate-800 gap-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => handleTabChange('cnn')}
            className={`px-5 py-2 rounded-xl transition-all duration-200 flex items-center gap-2 ${
              activeTab === 'cnn'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>CUSTOM CNN V2</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('univfd')}
            className={`px-5 py-2 rounded-xl transition-all duration-200 flex items-center gap-2 ${
              activeTab === 'univfd'
                ? 'bg-violet-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>UNIVERSALFAKEDETECT</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('compare')}
            className={`px-5 py-2 rounded-xl transition-all duration-200 flex items-center gap-2 ${
              activeTab === 'compare'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <GitCompare className="w-4 h-4" />
            <span>COMPARE MODE</span>
          </button>
        </div>
      </div>

      {/* Image Upload Sandbox */}
      {!presentationMode && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                {activeTab === 'compare'
                  ? 'Upload Image for Simultaneous Comparison'
                  : activeTab === 'cnn'
                  ? 'Upload Image for Custom CNN V2 Inference'
                  : 'Upload Image for UniversalFakeDetect Inference'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Upload an image to run real backend inference alongside the architecture animation, or use Play/Step below to walk through the architecture.
              </p>
            </div>

            {selectedFile && !isPlaying && (
              <button
                type="button"
                onClick={handlePlay}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-500/20 transition-all shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Run Visualization</span>
              </button>
            )}
          </div>

          {error && <ErrorState message={error} onRetry={selectedFile ? handlePlay : null} />}

          {!selectedFile ? (
            <ImageUploader
              onImageSelected={handleImageSelected}
              onError={(msg) => setError(msg)}
            />
          ) : (
            <ImagePreview
              imageFile={selectedFile}
              previewUrl={previewUrl}
              onReplace={() => {
                const input = document.createElement('input');
                input.type = 'file';
                input.accept = '.jpg,.jpeg,.png,.webp';
                input.onchange = (e) => {
                  if (e.target.files && e.target.files[0]) {
                    handleImageSelected(e.target.files[0]);
                  }
                };
                input.click();
              }}
              onRemove={handleRemoveImage}
              disabled={isPlaying}
            />
          )}
        </section>
      )}

      {/* Dynamic Architecture Visualizer (Always visible for Step/Play viva demos) */}
      <section>
        {activeTab === 'cnn' ? (
          <CNNVisualization
            activeStage={activeStage}
            isPlaying={isPlaying}
            isWaitingInference={isWaitingInference}
            speed={speed}
            onPlay={handlePlay}
            onPause={handlePause}
            onStep={handleStep}
            onRestart={handleRestart}
            onSpeedChange={setSpeed}
            prediction={cnnPrediction}
            previewUrl={previewUrl}
            reducedMotion={reducedMotion}
            presentationMode={presentationMode}
            onTogglePresentation={() => setPresentationMode((p) => !p)}
            hasImage={!!selectedFile}
          />
        ) : activeTab === 'univfd' ? (
          <UnivFDVisualization
            activeStage={activeStage}
            isPlaying={isPlaying}
            isWaitingInference={isWaitingInference}
            speed={speed}
            onPlay={handlePlay}
            onPause={handlePause}
            onStep={handleStep}
            onRestart={handleRestart}
            onSpeedChange={setSpeed}
            prediction={univfdPrediction}
            previewUrl={previewUrl}
            reducedMotion={reducedMotion}
            presentationMode={presentationMode}
            onTogglePresentation={() => setPresentationMode((p) => !p)}
            hasImage={!!selectedFile}
          />
        ) : (
          <CompareVisualization
            activeStage={activeStage}
            isPlaying={isPlaying}
            isWaitingInference={isWaitingInference}
            speed={speed}
            onPlay={handlePlay}
            onPause={handlePause}
            onStep={handleStep}
            onRestart={handleRestart}
            onSpeedChange={setSpeed}
            comparisonResult={compareResult}
            previewUrl={previewUrl}
            reducedMotion={reducedMotion}
            presentationMode={presentationMode}
            onTogglePresentation={() => setPresentationMode((p) => !p)}
            hasImage={!!selectedFile}
          />
        )}
      </section>

      {/* CNN Training Performance & Experiment Summary (Hidden in Presentation Mode) */}
      {!presentationMode && (
        <>
          <section className="space-y-4 pt-4">
            <TrainingCharts
              trainingHistory={cnnMeta?.training_history || []}
              metadata={{
                best_epoch: cnnMeta?.best_epoch || 19,
                best_val_acc: cnnMeta?.best_val_acc || 0.5757,
                parameters: cnnMeta?.parameters || 2796161,
                train_samples: cnnMeta?.training_images || 6375,
                training_duration_seconds: cnnMeta?.training_duration_seconds || 1093.19,
              }}
            />

            {/* CNN Experiment Summary Card */}
            <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="text-base font-bold text-white">
                  Custom CNN V2 Experiment Summary
                </h3>
                <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Experimental Baseline
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs font-mono">
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">Parameters</span>
                  <span className="text-slate-200 font-bold">2,796,161</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">Training / Val</span>
                  <span className="text-slate-200 font-bold">6,375 / 1,605</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">Best Epoch</span>
                  <span className="text-slate-200 font-bold">19</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">Precision / Recall</span>
                  <span className="text-indigo-300 font-bold">58.1% / 54.2%</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">F1 Score</span>
                  <span className="text-indigo-300 font-bold">56.1%</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <span className="text-slate-500 block text-[10px]">Pretrained</span>
                  <span className="text-slate-200 font-bold">No (From Scratch)</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  The from-scratch CNN showed limited validation performance, highlighting the difficulty of learning generalizable synthetic-image artifacts from a relatively limited dataset.
                </span>
              </div>
            </div>
          </section>

          {/* Technical Architecture Specifications */}
          <section className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Info className="w-5 h-5 text-indigo-400" />
              <h3 className="text-base font-bold text-slate-100">
                Technical Architecture Specifications
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/50 text-slate-400 uppercase font-mono font-bold text-[11px]">
                    <th className="py-3 px-4">Attribute</th>
                    <th className="py-3 px-4 text-indigo-300">Custom CNN V2</th>
                    <th className="py-3 px-4 text-violet-300">UniversalFakeDetect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-sans">
                  <tr>
                    <td className="py-3 px-4 font-semibold text-slate-300">Architecture</td>
                    <td className="py-3 px-4 text-slate-200">High-Pass Stem + 4 Residual Stages (2 blocks/stage) + GAP + Linear</td>
                    <td className="py-3 px-4 text-slate-200">CLIP ViT-L/14 (24 Transformer blocks) + Linear Head</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-slate-300">Training</td>
                    <td className="py-3 px-4 text-slate-200">From Scratch (6,375 train / 1,605 val, AdamW, bf16)</td>
                    <td className="py-3 px-4 text-slate-200">Pretrained (Ojha et al., CVPR 2023)</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-slate-300">Feature Type</td>
                    <td className="py-3 px-4 text-slate-300">Local convolutional / high-frequency residual features</td>
                    <td className="py-3 px-4 text-slate-300">768-D Transformer visual representation (un-normalized)</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-slate-300">Role</td>
                    <td className="py-3 px-4 text-indigo-300 font-semibold">Experimental Baseline</td>
                    <td className="py-3 px-4 text-violet-300 font-semibold">Pretrained Detector</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-semibold text-slate-300">Validation / Benchmark</td>
                    <td className="py-3 px-4 font-mono text-slate-200">57.57% val (1,605) | 55.0% (11/20) face benchmark</td>
                    <td className="py-3 px-4 font-mono text-violet-300">60.0% (12/20) | 100% Precision on face benchmark</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
